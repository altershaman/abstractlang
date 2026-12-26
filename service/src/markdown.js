import {fromMarkdown} from 'mdast-util-from-markdown';
import {parse,sourceContext} from '@abstractlang/core';
import {semanticTokens} from './tokens.js';

/** Highlight independent abstractlang fences; never import claims or resolve files. */
export function markdownSemanticTokens(source){
  if(typeof source!=='string')throw new TypeError('Markdown source must be text.');
  const lines=source.split('\n'),offsets=[];let offset=0;
  for(const line of lines){offsets.push(offset);offset+=line.length+1;}
  const ctx=sourceContext(source),result=[];
  function visit(node){
    if(node.type==='code'&&node.lang==='abstractlang'){
      const snippet=node.value,local=snippet.split('\n');
      for(const token of semanticTokens(parse(snippet))){
        const line=node.position.start.line+token.range.start.line,raw=lines[line]?.replace(/\r$/,''),content=local[token.range.start.line];
        if(raw===undefined||content===undefined)continue;
        // CommonMark removes fence/container indentation. Preserve UTF-16 columns,
        // including nested list/quote prefixes, rather than inventing source ranges.
        const trimmed=content.trimStart();
        const column=raw.endsWith(content)?raw.length-content.length:raw.endsWith(trimmed)?raw.length-trimmed.length-(content.length-trimmed.length):null;
        if(column===null)continue;
        const start=offsets[line]+column+token.range.start.character,end=offsets[line]+column+token.range.end.character;
        if(source.slice(start,end)!==snippet.slice(token.range.start.offset,token.range.end.offset))continue;
        result.push({...token,range:ctx.range(start,end)});
      }
      return;
    }
    for(const child of node.children||[])visit(child);
  }
  visit(fromMarkdown(source));return result;
}
