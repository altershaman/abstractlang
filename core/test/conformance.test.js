import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parse,parseReference,interpret,expand,print} from '@abstractlang/core';

test('published core API rejects legacy statements and preserves source exactly',()=>{
  const source='\uFEFF  引擎.车 :: 部件.整体 // text\r\n\t引擎:柴油.车::部件.整体\r\n';
  const document=parse(source,{syntax:'core'});assert.equal(print(document),source);assert.equal(document.diagnostics.length,0);
  for(const text of ['a.title:"Title"','a..alias','*ontology','@concept a {}','a:b.c','a.b','a.b :: .'])assert(parse(text,{syntax:'core'}).diagnostics.some(d=>d.severity==='error'),text);
  for(const text of ['a.b::c.d::e.f','a.b::.c','a.\n  b::c.d','(a:c.d).b::e.f'])assert(parse(text,{syntax:'core'}).diagnostics.length,text);
});
test('core tokens permit Unicode but never normalize spelling or split atomic operators',()=>{
  assert(interpret('é.x::c.d\ne\u0301.x::c.d').valid);
  const g=interpret('é.x::c.d\ne\u0301.x::c.d');assert.notEqual(g.resolveReference('é').conceptId,g.resolveReference('e\u0301').conceptId);
  for(const bad of ['\u0301a.b::c.d','a.b: :c.d','(a:c.d).(b:c.d):: .'])assert(!interpret(bad).valid);
  assert(interpret('a.b::c.d// comment').valid);assert(interpret('// comment without newline').valid);
});
test('all document and reference examples in the finalized core and sugar parse',()=>{
  for(const file of ['core.md','sugar.md','collisions.md','abstraction.md','../extensions/knowledge-structures/ontology.md','../README.md','../service/docs/markdown.md']){
    const source=readFileSync(new URL('../../docs/'+file,import.meta.url),'utf8');
    for(const match of source.matchAll(/```abstractlang\n([\s\S]*?)```/g)){
      const sample=match[1].trim();assert.equal(parse(sample).diagnostics.length,0,sample);
    }
  }
});
test('malformed editor input recovers with stable UTF-16 ranges',()=>{
  let seed=417;const alphabet='ab.c:!@`={}[]/ \n\t"\'#012';
  for(let sample=0;sample<250;sample++){let text='';for(let i=0;i<90;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;text+=alphabet[seed%alphabet.length];}const document=parse(text);assert.equal(print(document),text);assert.doesNotThrow(()=>interpret(document));}
});

test('core whitespace remains valid when optional sugar is enabled',()=>{
  const source='a.b::c.d\n    x.y::g.h\n  a:one.x:two::g.h';
  assert.equal(parse(source).diagnostics.length,0);assert.equal(parse(source,{syntax:'core'}).diagnostics.length,0);
  assert(parseReference('a:\nc.d').diagnostics.length);assert(!interpret('a.b::c.d\r').valid);
});
