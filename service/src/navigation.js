import {sourceContext} from '@abstractlang/core';

/** Contextual terms that denote any of the selected concept identities. */
export function identityTerms(item){
  const selected=new Set(item.termIds),concepts=new Set(item.graph.terms.filter(t=>selected.has(t.id)).map(t=>t.conceptId));
  return item.graph.terms.filter(t=>concepts.has(t.conceptId));
}

export function termOccurrences(graph){return graph.occurrences;}

const relationCache=new WeakMap();
/** Written relation fragments and their unordered endpoint-identity keys. */
export function relationOccurrences(graph){
  if(relationCache.has(graph))return relationCache.get(graph);
  const words=termOccurrences(graph),concepts=new Map(graph.terms.map(t=>[t.id,t.conceptId])),result=[];
  const byRange=new Map();
  const rangeKey=(uri,r)=>JSON.stringify([uri,r.start.offset,r.end.offset]);
  for(const o of words){const key=rangeKey(o.uri,o.range);if(!byRange.has(key))byRange.set(key,new Set());byRange.get(key).add(concepts.get(o.termId));}
  for(const doc of graph.documents){
    const source=doc.document.source,ctx=sourceContext(source);
    function add(pair){
      const a=pair.sourceTerm,b=pair.targetTerm;
      if(!a||!b)return;
      const nameRange=t=>t.nameRange||t.range;
      const left=byRange.get(rangeKey(doc.uri,nameRange(a))),right=byRange.get(rangeKey(doc.uri,nameRange(b)));
      if(!left?.size||!right?.size)return;
      let dot,ranges;
      const gap=source.slice(a.range.end.offset,b.range.start.offset);
      if(a.range.end.offset<=b.range.start.offset&&/^[ \t]*\.[ \t]*$/.test(gap)){
        dot=a.range.end.offset+gap.indexOf('.');ranges=[{start:a.range.start,end:b.range.end}];
      }else if(a.range.start.offset===b.range.start.offset&&a.range.end.offset===b.range.end.offset){
        // .word shorthand has two endpoints but only one written word.
        const lineStart=source.lastIndexOf('\n',a.range.start.offset-1)+1;
        const prefix=source.slice(lineStart,a.range.start.offset),match=/\.[ \t]*$/.exec(prefix);
        if(!match)return;dot=lineStart+match.index;ranges=[ctx.range(dot,a.range.end.offset)];
      }else if(a.range.end.line<b.range.start.line){
        // Shared-concept blocks: highlight only their written fragments.
        const lineStart=source.lastIndexOf('\n',b.range.start.offset-1)+1;
        const prefix=source.slice(lineStart,b.range.start.offset),leading=/^[ \t]*\.[ \t]*$/.exec(prefix);
        if(leading){dot=lineStart+prefix.indexOf('.');ranges=[a.range,ctx.range(dot,b.range.end.offset)];}
        else {
          const lineEnd=source.indexOf('\n',a.range.end.offset),suffix=source.slice(a.range.end.offset,lineEnd<0?source.length:lineEnd),trailing=/^[ \t]*\./.exec(suffix);
          if(!trailing)return;dot=a.range.end.offset+trailing[0].indexOf('.');ranges=[ctx.range(a.range.start.offset,dot+1),b.range];
        }
      }else return;
      const keys=[];for(const x of left)for(const y of right)if(x&&y)keys.push(JSON.stringify([x,y].sort()));
      if(keys.length)result.push({uri:doc.uri,dotRange:ctx.range(dot,dot+1),ranges,keys:[...new Set(keys)]});
    }
    for(const node of [...doc.document.attributions,...doc.document.memberships])if(node.pair)add(node.pair);
    // Expanded pairs supply the endpoints shared through indentation.
    for(const judgment of doc.document.expanded){add(judgment.concrete);add(judgment.abstract);}
  }
  const unique=[...new Map(result.map(o=>[JSON.stringify([o.uri,o.dotRange.start.offset,o.ranges.map(r=>[r.start.offset,r.end.offset]),o.keys]),o])).values()];
  relationCache.set(graph,unique);return unique;
}


export function rootInterpretations(graphs){return [...graphs.values()];}
export function interpretationFor(graphs,uri){return graphs.get(uri);}
