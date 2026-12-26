import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parse,interpret} from '@abstractlang/core';
import {semanticTokens} from '../src/tokens.js';
const tokens=source=>semanticTokens(parse(source)).map(t=>({...t,text:source.slice(t.range.start.offset,t.range.end.offset)}));

test('terms, dots and judgment operators are separate, nonoverlapping tokens',()=>{
 const ts=tokens('engine.car::part.whole\nengine.car!part.whole // engine.car::part.whole');
 assert.deepEqual(ts.slice(0,7).map(t=>[t.text,t.type,t.modifiers]),[
  ['engine','term',['concretization']],['.','dot',[]],['car','term',['concretization']],['::','doubleColon',[]],
  ['part','term',['abstraction','rootAbstraction']],['.','dot',[]],['whole','term',['abstraction','rootAbstraction']]]);
 assert.equal(ts.length,15);assert.equal(ts.at(-1).type,'comment');assert.equal(ts[10].type,'bang');
 for(let i=1;i<ts.length;i++)assert(ts[i].range.start.offset>=ts[i-1].range.end.offset);
});

test('chains merge both roles at the same written term; indentation preserves roles',()=>{
 const chain=tokens('a.b::c.d::e.f');assert.deepEqual(chain.find(t=>t.text==='c').modifiers,['concretization','abstraction']);
 for(const source of ['a.b::\n    c.d','a.b\n    ::c.d','a\n    .b::c.d']){
  const ts=tokens(source);assert(ts.find(t=>t.text==='a').modifiers.includes('concretization'));
  assert(ts.find(t=>t.text==='c').modifiers.includes('abstraction'));
 }
});

test('comments include their text once without classifying embedded abstract language syntax',()=>{
 const ts=tokens('a.b::c.d // a.b!c.d\n// (x:c.d)!.');
 const comments=ts.filter(t=>t.type==='comment');assert.equal(comments.length,2);
 assert.equal(comments[0].text,'// a.b!c.d');assert.deepEqual(comments[0].modifiers,[]);
 assert.equal(ts.filter(t=>t.type==='term').length,4);
 assert(comments.every(t=>t.range.start.line===t.range.end.line));
});


test('root abstractions are terminal positive relations, not words globally',()=>{
 const ts=tokens('a.b::c.d::e.f\nx.y::c.z\na.b!g.h');
 assert(ts.filter(t=>['e','f'].includes(t.text)).every(t=>t.modifiers.includes('rootAbstraction')));
 assert(!ts.find(t=>t.text==='c').modifiers.includes('rootAbstraction'));
 assert(!ts.find(t=>t.text==='g').modifiers.includes('rootAbstraction'));
 assert(ts.find(t=>t.text==='z').modifiers.includes('rootAbstraction'));
 const reversed=tokens('a.b::c.d\nd.c::e.f');assert(!reversed.find(t=>t.text==='c').modifiers.includes('rootAbstraction'));
 const cyclic=tokens('a.b::c.d\nc.d::a.b');assert(!cyclic.some(t=>t.modifiers.includes('rootAbstraction')));
});

test('grouped shared-word headers retain concretization roles on every written header',()=>{
 const ts=tokens('detachment\ncoincidence\nidentity\n    .contexts::part.whole');
 for(const word of ['detachment','coincidence','identity','contexts'])assert(ts.find(t=>t.text===word).modifiers.includes('concretization'));
});
test('domain, group, attribute and scalar tokens keep physical UTF-16 ranges',()=>{
 const ts=tokens('𐐀:工.á::часть.целое\r\n#cars\npart.whole@view\n𐐀>link="https://test" // note\n𐐀>n=-4.5e-2\n𐐀>ok=true');
 assert.equal(ts[0].range.end.character,2);assert(ts[0].modifiers.includes('concretization'));
 assert.deepEqual(ts.filter(t=>t.type==='namespace').map(t=>t.text),['工','cars','view']);
 assert.deepEqual(ts.filter(t=>['string','number','keyword','comment'].includes(t.type)).map(t=>t.text),['"https://test"','// note','-4.5e-2','true']);
});
