import {findCycles} from './cycles.js';
import {parseContextDocument,termText} from './parser.js';

export const contextKey=pair=>JSON.stringify([pair.sourceTerm.name,pair.targetTerm.name].sort());
const orientation=pair=>pair.sourceTerm.name>pair.targetTerm.name?1:0;
const diagonal=pair=>pair.sourceTerm.name===pair.targetTerm.name;

const members=pair=>[pair.sourceTerm,pair.targetTerm];
const attributes=()=>Object.create(null);

/** One document, one spelling space. Only judgments contribute taxonomy nodes. */
export function interpret(input,options={}){
  const {uri='memory:/document.abstract'}=options;
  const document=typeof input==='string'?parseContextDocument(input,options):input;
  if(document?.kind!=='Document'||!Array.isArray(document.core))throw new TypeError('Expected source or a parsed Document.');
  const diagnostics=document.diagnostics.map(d=>({...d,uri}));
  const warn=(code,message,range)=>diagnostics.push({uri,code,message,range,severity:'warning'});
  const relations=new Map(),terms=new Map(),domains=new Map(),topics=new Map(),ontologies=new Map();
  const occurrences=[],seen=new Set(),judgments=[],outgoing=new Map();
  const groupOffsets=new WeakMap();
  function group(map,name,range,parent=null){
    if(!map.has(name))map.set(name,{name,parent,definitions:[],attributes:attributes()});
    const item=map.get(name);
    if(!range)return item;
    if(!groupOffsets.has(item))groupOffsets.set(item,new Set());
    const offsets=groupOffsets.get(item);
    if(!offsets.has(range.start.offset)){
      offsets.add(range.start.offset);item.definitions.push({uri,range});
    }
    return item;
  }
  function occurrence(entry,range,explicit=false){
    const key=entry.id+'@'+range.start.offset;
    if(seen.has(key))return;
    seen.add(key);
    const item={termId:entry.id,uri,range,explicit};
    occurrences.push(item);entry.occurrences.push(item);
    if(!explicit)entry.definitions.push({uri,range});
  }
  function relation(pair){
    const id=contextKey(pair);
    if(!relations.has(id))relations.set(id,{id,pair,label:termText(pair),definitions:[],attributes:attributes()});
    relations.get(id).definitions.push({pair,uri,range:pair.range});
    for(const atom of members(pair)){
      const word=atom.name;
      if(!terms.has(word))terms.set(word,{id:word,word,reference:word,conceptId:word,definitions:[],occurrences:[],attributes:attributes()});
      occurrence(terms.get(word),atom.nameRange);
    }
    return id;
  }
  // Keep the written topic on each judgment and share its ancestry across the group.
  const topicPaths=new Map([[null,[]]]);
  for(const header of document.topics){
    let parent=null;
    const path=[];
    for(const segment of header.name.split('.')){
      const name=parent?parent+'.'+segment:segment;
      group(topics,name,name===header.name?header.nameRange:null,parent);
      path.push(name);
      parent=name;
    }
    topicPaths.set(header.name,path);
  }
  for(const node of document.expanded){
    const concreteId=relation(node.concrete),abstractId=relation(node.abstract);
    const names=new Set();
    for(const atom of [...members(node.concrete),...members(node.abstract)]){
      let parent=null;
      for(const segment of atom.name.split(':').slice(1)){
        const name=parent?parent+':'+segment:segment;
        group(domains,name,atom.range,parent);
        names.add(name);parent=name;
      }
    }
    const j={...node,uri,concreteId,abstractId,domains:[...names],topicPath:topicPaths.get(node.topic),matching:orientation(node.concrete)^orientation(node.abstract)};
    judgments.push(j);
    if(!node.negated){
      if(!outgoing.has(concreteId))outgoing.set(concreteId,[]);
      outgoing.get(concreteId).push(j);
    }
  }
  function referencePair(pair){
    for(const atom of members(pair)){
      const entry=terms.get(atom.name);
      if(entry)occurrence(entry,atom.range,true);
    }
  }
  const abstractions=new Set(judgments.map(j=>j.abstractId));
  for(const {name,nameRange,pair} of document.memberships){
    const ontology=group(ontologies,name,nameRange),id=contextKey(pair);
    ontology.relationIds??=[];ontology.facets??=[];ontology.membershipAttributes??=Object.create(null);
    if(!ontology.relationIds.includes(id)){
      ontology.relationIds.push(id);ontology.facets.push(termText(pair));
      ontology.membershipAttributes[termText(pair)]=attributes();
    }
    referencePair(pair);
    if(!abstractions.has(id))warn('unknown-abstraction',termText(pair)+' is not used as an abstraction in this document.',pair.range);
  }

  // A base name can supply inherited values even if only its specializations occur.
  const concepts=new Map();
  for(const word of terms.keys()){
    let name=word;
    while(!concepts.has(name)){
      concepts.set(name,attributes());
      if(!name.includes(':'))break;
      name=name.slice(0,name.lastIndexOf(':'));
    }
  }
  const targets={domain:domains,topic:topics,ontology:ontologies};
  for(const node of document.attributions){
    const {target,targetKind,key,value,pair}=node;
    let values;
    if(targetKind==='concept'){
      values=concepts.get(target);
      if(terms.has(target))occurrence(terms.get(target),node.targetRange,true);
    }else if(pair){
      referencePair(pair);
      const id=contextKey(pair);
      if(targetKind==='membership'){
        const ontology=ontologies.get(node.ontology);
        const facet=ontology?.facets[ontology.relationIds.indexOf(id)];
        if(facet)values=ontology.membershipAttributes[facet];
      }else values=relations.get(id)?.attributes;
    }else values=targets[targetKind].get(target.slice(1))?.attributes;
    if(!values)warn('unknown-target','Unknown attribution target '+target+'.',node.targetRange);
    else if(Object.hasOwn(values,key))warn('repeated-attribute','Repeated '+target+'>'+key+'. The first value is retained.',node.keyRange);
    else values[key]=value;
  }
  for(const term of terms.values()){
    const path=term.word.split(':');let prefix=path.shift();
    Object.assign(term.attributes,concepts.get(prefix));
    for(const segment of path){prefix+=':'+segment;Object.assign(term.attributes,concepts.get(prefix));}
  }
  const collisions=[],collisionKeys=new Set();
  function collision(kind,start,end,witness){
    const key=JSON.stringify([kind,start,end,witness.map(j=>[j.uri,j.range.start.offset])]);if(collisionKeys.has(key))return;collisionKeys.add(key);
    collisions.push({kind,concreteId:start,abstractId:end,judgments:witness,range:witness[0]?.range,uri:witness[0]?.uri});
  }
  // Topological cycles are independent of endpoint matching or other collisions.
  // Every edge within a cyclic component lies on a cycle; incoming/outgoing tails do not.
  for(const cycle of findCycles(judgments))collisions.push({kind:'cycle',...cycle,range:cycle.judgments[0].range,uri:cycle.judgments[0].uri});
  // Relative endpoint correspondence is preserved along positive paths.
  // Repeated endpoint relations cannot carry a distinguishable swapped matching.
  const closure=new Map();
  for(const relation of relations.values()){
    const states=new Map(),queue=[{id:relation.id,matching:0,path:[]}];
    while(queue.length){
      const state=queue.pop(),key=JSON.stringify([state.id,state.matching]);if(states.has(key))continue;states.set(key,state);
      if(state.path.length&&!diagonal(relation.pair)&&!diagonal(relations.get(state.id).pair)){
        const opposite=states.get(JSON.stringify([state.id,state.matching^1]));
        if(opposite?.path.length)collision('entanglement',relation.id,state.id,[...opposite.path,...state.path]);
      }
      for(const j of outgoing.get(state.id)||[]){
        const next=state.matching^j.matching;
        if(diagonal(relations.get(state.id).pair)||diagonal(j.abstract)||diagonal(relation.pair)){
          // Repeated endpoints do not establish a unique correspondence.
          // Context reachability is retained above; direct claims are checked separately.
          continue;
        }
        queue.push({id:j.abstractId,matching:next,path:[...state.path,j]});
      }
    }
    closure.set(relation.id,states);
  }
  const positives=new Map();
  for(const j of judgments)if(!j.negated){const match=diagonal(j.concrete)||diagonal(j.abstract)?0:j.matching,key=JSON.stringify([j.concreteId,j.abstractId,match]);if(!positives.has(key))positives.set(key,j);}
  for(const j of judgments)if(j.negated){
    const match=diagonal(j.concrete)||diagonal(j.abstract)?0:j.matching;
    const direct=positives.get(JSON.stringify([j.concreteId,j.abstractId,match]));
    const path=closure.get(j.concreteId)?.get(JSON.stringify([j.abstractId,match]))?.path;
    if(direct||path?.length)collision('contradiction',j.concreteId,j.abstractId,[...(direct?[direct]:path),j]);
  }

  return {valid:!diagnostics.some(d=>d.severity==='error'),uri,documents:[{uri,document}],
    domains:[...domains.values()],topics:[...topics.values()],ontologies:[...ontologies.values()],
    attributions:document.attributions,relations:[...relations.values()],judgments,
    terms:[...terms.values()],occurrences,collisions,diagnostics,resolveReference:text=>terms.get(text)??null};
}
