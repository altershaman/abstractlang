import {test} from 'node:test';
import assert from 'node:assert/strict';
import {markdownSemanticTokens} from '../src/markdown.js';
const decode=source=>markdownSemanticTokens(source).map(t=>({...t,text:source.slice(t.range.start.offset,t.range.end.offset)}));
test('abstractlang fences retain language roles without frontmatter or associated files',()=>{
 const source='Human prose engine.car\n```abstractlang\nengine.car::part.whole\n// comment\n```\n';
 const tokens=decode(source);assert.equal(tokens[0].range.start.line,2);assert.equal(tokens[0].text,'engine');
 assert(tokens.find(t=>t.text==='part').modifiers.includes('rootAbstraction'));assert(tokens.some(t=>t.type==='comment'));assert(tokens.every(t=>t.range.start.line>=2&&t.range.start.line<=3));
});
test('fences are independent and non-abstractlang blocks are excluded',()=>{
 const source='```abstractlang\na.b::c.d\n```\n```abstractlang\nc.d::e.f\n```\n```abstract\nx.y::g.h\n```\n```js\nx.y::g.h\n```';
 const tokens=decode(source);assert(tokens.find(t=>t.text==='c'&&t.range.start.line===1).modifiers.includes('rootAbstraction'));assert(tokens.every(t=>t.range.start.line<6));
 assert.equal(decode('`engine.car::part.whole`').length,0);
});
test('CommonMark containers, UTF-16, CRLF, tildes and unclosed fences map to original source',()=>{
 for(const source of ['> ```abstractlang\r\n> 𐐀.car::part.whole\r\n> ```','- ```abstractlang\n  engine.car::part.whole\n  ```','  ~~~~abstractlang\n  engine.car::part.whole\n  ~~~~','```abstractlang\nengine.car::part.whole']){
  const tokens=decode(source);assert(tokens.length>0,source);assert(tokens.some(t=>t.text==='::'));assert(tokens.some(t=>t.text==='𐐀'||t.text==='engine'));assert(tokens.every(t=>t.range.start.line===1));
 }
});
