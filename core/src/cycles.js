/** Strongly connected positive relation components, preserving every authored cyclic edge. */
export function findCycles(judgments){
 const positives=judgments.filter(j=>!j.negated),outgoing=new Map(),incoming=new Map();
 for(const j of positives){
  for(const id of [j.concreteId,j.abstractId]){if(!outgoing.has(id))outgoing.set(id,[]);if(!incoming.has(id))incoming.set(id,[]);}
  outgoing.get(j.concreteId).push(j.abstractId);incoming.get(j.abstractId).push(j.concreteId);
 }
 const visited=new Set(),order=[];
 for(const start of outgoing.keys()){
  if(visited.has(start))continue;visited.add(start);const stack=[{id:start,index:0}];
  while(stack.length){
   const frame=stack.at(-1),targets=outgoing.get(frame.id);
   if(frame.index===targets.length){order.push(frame.id);stack.pop();continue;}
   const id=targets[frame.index++];if(!visited.has(id)){visited.add(id);stack.push({id,index:0});}
  }
 }
 const componentFor=new Map(),components=[];
 for(let i=order.length-1;i>=0;i--){
  const start=order[i];if(componentFor.has(start))continue;
  const index=components.length,members=[],stack=[start];componentFor.set(start,index);
  while(stack.length){const id=stack.pop();members.push(id);for(const previous of incoming.get(id))if(!componentFor.has(previous)){componentFor.set(previous,index);stack.push(previous);}}
  components.push({relationIds:members.sort(),judgments:[]});
 }
 for(const j of positives){
  const component=componentFor.get(j.concreteId);
  if(component===componentFor.get(j.abstractId))components[component].judgments.push(j);
 }
 return components.filter(c=>c.judgments.length&&(c.relationIds.length>1||c.judgments.some(j=>j.concreteId===j.abstractId)));
}
