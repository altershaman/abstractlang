import {hierarchyAt,contains} from './hierarchy.js';
import {completeAt} from './completion.js';
import {interpret} from '@abstractlang/core';
import {identityTerms,relationOccurrences,rootInterpretations,interpretationFor} from './navigation.js';

/** Analyze supplied abstract language snapshots. All external access is provided by the caller. */
export function createLanguageService(snapshots=new Map(),{languageIds=new Map()}={}){
  const graphs=new Map();
  for(const [uri,source] of snapshots){
    if(languageIds.has(uri)?languageIds.get(uri)!=='abstractlang':! /\.abstract(?:[?#].*)?$/i.test(uri))continue;
    const graph=interpret(source,{uri});graphs.set(uri,graph);
  }
  return createInterpretationService(graphs);
}

/** Host adapters can supply native core interpretations while owning their own metadata. */
export function createInterpretationService(graphs=new Map()){
  const diagnostics=new Map();
  for(const graph of rootInterpretations(graphs)){
    for(const document of graph.documents)if(!diagnostics.has(document.uri))diagnostics.set(document.uri,[]);
    const findings=[...graph.diagnostics];
    for(const collision of graph.collisions){
      if(!['contradiction','entanglement','cycle'].includes(collision.kind))continue;
      const message=collision.kind==='contradiction'
        ?'Contradiction: this judgment participates in both an assertion and its negation, directly or through abstraction paths.'
        :collision.kind==='cycle'?'Cycle: following positive abstraction judgments returns to the same relation. Every judgment in this cycle is marked.'
        :'Entanglement: abstraction paths give incompatible endpoint correspondences.';
      const witnesses=collision.judgments.filter((j,i,a)=>a.findIndex(x=>x.uri===j.uri&&x.range.start.offset===j.range.start.offset&&x.range.end.offset===j.range.end.offset)===i);
      const markers=[];
      for(const judgment of witnesses){
        const ranges=[judgment.range];
        if(collision.kind==='cycle'){
          const extra=[judgment.concrete.range,judgment.abstract.range,...[judgment.concrete.sourceTerm,judgment.concrete.targetTerm,judgment.abstract.sourceTerm,judgment.abstract.targetTerm].map(t=>t.nameRange||t.range)];
          for(const range of extra)if(range&&!ranges.some(r=>r.start.offset<=range.start.offset&&range.end.offset<=r.end.offset))ranges.push(range);
        }
        for(const range of ranges)if(!markers.some(m=>m.uri===judgment.uri&&m.range.start.offset===range.start.offset&&m.range.end.offset===range.end.offset))markers.push({uri:judgment.uri,range});
      }
      for(const marker of markers)findings.push({code:collision.kind,severity:'warning',message,...marker,
        relatedInformation:markers.filter(m=>m!==marker).map(location=>({location,message:'Related judgment in this '+collision.kind+'.'}))});
    }
    for(const d of findings){const list=diagnostics.get(d.uri)||[];if(!list.some(x=>x.code===d.code&&x.message===d.message&&x.range.start.offset===d.range.start.offset&&x.range.end.offset===d.range.end.offset))list.push(d);diagnostics.set(d.uri,list);}
  }
  function graphFor(uri){return interpretationFor(graphs,uri);}
  function selectionAt(uri,position){
    const graph=graphFor(uri);if(!graph)return null;
    const index=navigation(graph);
    const group=index.find(item=>contains(item.range,position));
    if(group)return {...group,graph,termIds:[]};
    const occurrence=graph.occurrences.find(o=>o.uri===uri&&contains(o.range,position));
    return occurrence?{...occurrence,graph,termIds:[occurrence.termId]}:null;
  }
  function locations(item,{definitions=false,includeDeclaration=true}={}){
    if(item.group){
      const targets=navigation(item.graph).filter(o=>o.group===item.group);
      return targets.filter(o=>definitions?!o.explicit:includeDeclaration||o.explicit).map(o=>({uri:item.uri,range:o.range}));
    }
    const term=identityTerms(item)[0];
    if(!term)return [];
    return (definitions?term.definitions.slice(0,1):term.occurrences.filter(o=>includeDeclaration||o.explicit||o!==term.occurrences[0])).map(({uri,range})=>({uri,range}));
  }
  const at=(uri,position)=>selectionAt(uri,position);
  function highlights(uri,position){
    const graph=graphFor(uri);if(!graph)return [];
    const inside=r=>typeof position==='number'?r.start.offset<=position&&position<r.end.offset:position.offset!==undefined?r.start.offset<=position.offset&&position.offset<r.end.offset:r.start.line===position.line&&r.start.character<=position.character&&position.character<r.end.character;
    const relations=relationOccurrences(graph),selected=relations.filter(r=>r.uri===uri&&inside(r.dotRange));
    if(selected.length){
      const keys=new Set(selected.flatMap(r=>r.keys));
      const ranges=relations.filter(r=>r.uri===uri&&r.keys.some(k=>keys.has(k))).flatMap(r=>r.ranges);
      return [...new Map(ranges.map(r=>[[r.start.offset,r.end.offset].join(':'),r])).values()].sort((a,b)=>a.start.offset-b.start.offset||a.end.offset-b.end.offset);
    }
    const item=selectionAt(uri,position);if(!item)return [];
    return locations(item).filter(l=>l.uri===uri).map(l=>l.range).sort((a,b)=>a.start.offset-b.start.offset);
  }
  function hierarchy(uri,position){const graph=graphFor(uri);return graph?hierarchyAt(graph,uri,position):null;}
  function completions(uri,position){const graph=graphFor(uri);return graph?completeAt(graph,uri,position):[];}
  function hover(item){
    const target=item.group??identityTerms(item)[0];
    return target?describe(target,item.label??target.word):'';
  }
  function relationHover(summary,uri){
    const graph=graphFor(uri),id=summary.selected[0]?.id;
    const relation=graph?.relations.find(r=>r.id===id);
    return relation?describe(relation,relation.label):'';
  }
  return {graphs,diagnostics,graphFor,at,locations,highlights,hierarchy,completions,hover,relationHover};
}

function describe(target,label){
  return [label,...Object.entries(target.attributes||{}).map(([name,value])=>name+' = '+JSON.stringify(value))].join('\n');
}

// Keep topic, ontology and domain references separate from concept occurrences.
const indexes=new WeakMap();
function navigation(graph){
  if(indexes.has(graph))return indexes.get(graph);
  const items=[],doc=graph.documents[0].document,uri=graph.uri;
  const groups=new Map();
  function add(label,range,explicit=false){
    const group=groups.get(label);
    if(group)items.push({group,label,uri,range,explicit});
  }
  for(const [prefix,list] of [['#',graph.topics],['@',graph.ontologies],[':',graph.domains]]){
    for(const group of list){
      const label=prefix+group.name;
      groups.set(label,group);
      if(prefix!==':')for(const def of group.definitions)add(label,def.range);
    }
  }
  for(const o of graph.occurrences){
    const [base,...segments]=o.termId.split(':');
    let label='',offset=base.length;
    const pos=n=>({...o.range.start,offset:o.range.start.offset+n,character:o.range.start.character+n});
    for(const segment of segments){
      label+=':'+segment;
      const start=offset+1;offset=start+segment.length;
      add(label,{start:pos(start),end:pos(offset)},o.explicit);
    }
  }
  for(const node of doc.attributions){
    if(node.ontologyRange)add('@'+node.ontology,node.ontologyRange,true);
    else add(node.target,node.targetRange,true);
  }
  indexes.set(graph,items);return items;
}
