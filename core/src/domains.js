function selectedNames(names,items,kind){
  const list=typeof names==='string'?[names]:names;
  if(!Array.isArray(list))throw new TypeError('Expected '+kind+' names.');
  const available=new Set(items.map(item=>item.name));
  for(const name of list)if(!available.has(name))throw new Error('Unknown '+kind+' '+name+'.');
  return new Set(list);
}

/** A concept belongs to every prefix of its domain path. */
export function selectDomain(graph,names=null,{outOfDomains=false}={}){
  if(names==null&&!outOfDomains)return [...graph.judgments];
  const selected=selectedNames(names??[],graph.domains,'domain');
  return graph.judgments.filter(j=>j.domains.some(d=>selected.has(d))||(outOfDomains&&!j.domains.length));
}

/** Selecting a topic includes descendants and preserves each written claim once. */
export function selectTopic(graph,names=null,{outOfTopics=false}={}){
  if(names==null&&!outOfTopics)return [...graph.judgments];
  const selected=selectedNames(names??[],graph.topics,'topic');
  return graph.judgments.filter(j=>j.topicPath.some(name=>selected.has(name))||(outOfTopics&&j.topic===null));
}

/** Follow positive concretization paths once, preserving order and repeated claims. */
export function selectOntology(graph,names=null){
  if(names==null)return [...graph.judgments];
  const selected=selectedNames(names,graph.ontologies,'ontology'),incoming=new Map();
  for(const j of graph.judgments)if(!j.negated){
    if(!incoming.has(j.abstractId))incoming.set(j.abstractId,[]);
    incoming.get(j.abstractId).push(j.concreteId);
  }
  const ids=new Set(graph.ontologies.filter(o=>selected.has(o.name)).flatMap(o=>o.relationIds));
  for(const id of ids)for(const child of incoming.get(id)||[])ids.add(child);
  return graph.judgments.filter(j=>!j.negated&&ids.has(j.abstractId));
}
