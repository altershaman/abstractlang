export {parseContextDocument as parse,parseContextDocument,parseReference,termText} from './parser.js';
export {interpret,contextKey} from './interpretation.js';
export {selectDomain,selectTopic,selectOntology} from './domains.js';
export {sourceContext} from './source.js';
import {parseContextDocument,termText} from './parser.js';

export function expand(input,options={}) {
  const document=typeof input==='string'?parseContextDocument(input,options):input;
  if(document?.kind!=='Document'||!Array.isArray(document.core))throw new TypeError('Expected source or a parsed Document.');
  const lines=document.core.map(node=>{
    switch(node.kind){
      case 'TopicHeader':return '#'+node.name;
      case 'Membership':return termText(node.pair)+'@'+node.name;
      case 'Attribution':return node.target+'>'+node.key+' = '+JSON.stringify(node.value);
      case 'Judgment':return termText(node.concrete)+(node.negated?'!':'::')+termText(node.abstract);
    }
  });
  const complete=!document.diagnostics.some(d=>d.severity==='error');
  return {document,statements:document.core,judgments:document.expanded,diagnostics:document.diagnostics,complete,text:complete?lines.join('\n'):null};
}
export function print(document) {
  if(document?.kind!=='Document')throw new TypeError('Expected a parsed Document.');return document.source;
}
export const VERSION='1.0.0';
