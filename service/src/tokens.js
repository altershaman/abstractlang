import {sourceContext,contextKey} from '@abstractlang/core';

export const semanticTokenLegend=Object.freeze({
  tokenTypes:Object.freeze(['term','dot','doubleColon','bang','colon','comment','variable','type','function','operator','namespace','property','string','number','keyword']),
  tokenModifiers:Object.freeze(['concretization','abstraction','reference','rootAbstraction'])
});

/** Color written spans only. Expanded blocks can give one span several roles. */
export function semanticTokens(document,{graph}={}){
  const source=document.source,ctx=sourceContext(source),roles=new Map(),typed=new Map();
  const positive=(graph?.judgments||document.expanded).filter(j=>!j.negated);
  const outgoing=new Set(positive.map(j=>j.concreteId||contextKey(j.concrete)));
  const roots=new Set(positive.map(j=>j.abstractId||contextKey(j.abstract)).filter(id=>!outgoing.has(id)));
  function mark(pair,role){
    for(const term of [pair.sourceTerm,pair.targetTerm]){
      const key=term.range.start.offset;
      if(!roles.has(key))roles.set(key,new Set());
      roles.get(key).add(role);
      if(role==='abstraction'&&roots.has(contextKey(pair)))roles.get(key).add('rootAbstraction');
    }
  }
  for(const j of document.expanded){mark(j.concrete,'concretization');mark(j.abstract,'abstraction');}
  for(const m of document.memberships)mark(m.pair,'abstraction');
  for(const a of document.attributions){
    if(a.targetKind==='membership')mark(a.pair,'abstraction');
    typed.set(a.keyRange.start.offset,{range:a.keyRange,type:'property'});
    typed.set(a.valueRange.start.offset,{range:a.valueRange,type:typeof a.value==='boolean'?'keyword':typeof a.value});
  }
  const result=[];
  const tokens=/\/\/[^\r\n]*|"(?:[^"\\\r\n]|\\.)*"|'(?:[^'\\\r\n]|\\.)*'|::|[.:!#@>=]|[\p{L}\p{N}_-][\p{L}\p{N}\p{M}_-]*/gu;
  let m,previous='',end=0;
  while((m=tokens.exec(source))){
    const start=m.index,text=m[0],specific=typed.get(start);
    if(source.slice(end,start).includes('\n'))previous='';
    if(specific){
      result.push({...specific,modifiers:[]});tokens.lastIndex=specific.range.end.offset;
    }else{
      const punctuation={'.':'dot','!':'bang','::':'doubleColon',':':'colon','#':'operator','@':'operator','>':'operator','=':'operator'};
      const type=text.startsWith('//')?'comment':/^["']/.test(text)?'string':Object.hasOwn(punctuation,text)?punctuation[text]:
        ['#','@',':'].includes(previous)?'namespace':'term';
      const modifiers=type==='term'?semanticTokenLegend.tokenModifiers.filter(m=>roles.get(start)?.has(m)):[];
      result.push({range:ctx.range(start,tokens.lastIndex),type,modifiers});
    }
    previous=text;end=tokens.lastIndex;
  }
  return result;
}
