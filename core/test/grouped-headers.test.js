import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parse,expand,interpret} from '../src/index.js';

test('consecutive bare headers share leading-dot continuations and preserve written source ranges',()=>{
 const source='detachment\nconcedence\nidentity\n    .contexts::part.whole';
 const result=expand(source);assert(result.complete,JSON.stringify(result.diagnostics));
 assert.equal(result.text,'detachment.contexts::part.whole\nconcedence.contexts::part.whole\nidentity.contexts::part.whole');
 const graph=interpret(source);assert(graph.valid);assert.equal(graph.judgments.length,3);
 for(const [line,word] of ['detachment','concedence','identity'].entries()){
  assert(graph.occurrences.some(o=>o.range.start.line===line&&source.slice(o.range.start.offset,o.range.end.offset)===word));
 }
});
test('shared headers apply to sibling children, chains, comments and tabs',()=>{
 const source='a\n// b follows a\nb\n\t.c::d.e\n\t.f::g.h::i.j';
 const result=expand(source);assert(result.complete,JSON.stringify(result.diagnostics));
 assert(result.text.includes('a.c::d.e'));assert(result.text.includes('b.c::d.e'));
 assert(result.text.includes('a.f::g.h'));assert(result.text.includes('b.f::g.h'));
 assert.equal(result.text.split('\n').filter(line=>line==='g.h::i.j').length,1);
 assert.equal(interpret('a.b::c.d\na.b::c.d').judgments.length,2);
});
test('blank lines, complete statements and non-word expressions end or prevent header grouping',()=>{
 for(const source of ['a\n\nb\n    .c::d.e','a\nx.y::g.h\nb\n    .c::d.e','a.b\nc\n    .d::e.f']){
  const result=expand(source);assert(!result.complete);assert(result.diagnostics.some(d=>d.code==='incomplete-expression'));
 }
 assert(!expand('a\nb\n    .c').complete);
 assert(parse('a\nb\n    .c::d.e',{syntax:'core'}).diagnostics.some(d=>d.code==='non-core-syntax'));
});
