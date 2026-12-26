import {parse} from '@abstractlang/core';
import {semanticTokens} from '@abstractlang/service/tokens';
const escape=text=>String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function renderAbstractlang(source){
 let at=0,html='';
 for(const token of semanticTokens(parse(source))){
  const start=token.range.start.offset,end=token.range.end.offset;
  if(start<at)continue;
  html+=escape(source.slice(at,start));
  const classes=['abstractlang-'+token.type,...token.modifiers.map(m=>'abstractlang-'+m)];
  html+='<span class="'+classes.join(' ')+'">'+escape(source.slice(start,end))+'</span>';at=end;
 }
 return '<pre class="abstractlang-code"><code class="language-abstractlang">'+html+escape(source.slice(at))+'</code></pre>\n';
}
export function extendMarkdownIt(md){
 const fallback=md.renderer.rules.fence;
 md.renderer.rules.fence=(tokens,index,options,env,self)=>{
  const token=tokens[index];
  if(token.info.trim().split(/\s+/)[0]==='abstractlang')return renderAbstractlang(token.content);
  return fallback?fallback(tokens,index,options,env,self):self.renderToken(tokens,index,options);
 };
 return md;
};
