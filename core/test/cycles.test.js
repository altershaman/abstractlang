import {test} from 'node:test';
import assert from 'node:assert/strict';
import {interpret} from '../src/index.js';
const cycles=source=>interpret(source).collisions.filter(c=>c.kind==='cycle');
test('two-way abstraction is a cycle regardless of endpoint orientation',()=>{
 for(const source of ['a.b::c.d\nc.d::a.b','b.a::c.d\nc.d::a.b']){
  const graph=interpret(source);assert(graph.valid);const cycle=graph.collisions.find(c=>c.kind==='cycle');assert(cycle);assert.equal(cycle.judgments.length,2);assert.equal(cycle.relationIds.length,2);
 }
 const graph=interpret('b.a::c.d\nc.d::a.b');assert(graph.collisions.some(c=>c.kind==='entanglement'));assert(graph.collisions.some(c=>c.kind==='cycle'));
});
test('all overlapping cyclic edges are included; tails, comments and negation are excluded',()=>{
 const source='x.y::a.b\na.b::c.d\nc.d::e.f\ne.f::a.b\nc.d::a.b\ne.f::g.h\ng.h!a.b\n// g.h::a.b';
 const found=cycles(source);assert.equal(found.length,1);assert.deepEqual(found[0].judgments.map(j=>j.range.start.line),[1,2,3,4]);
 assert.equal(cycles('a.b::c.d\nc.d!a.b').length,0);assert.equal(cycles('a.b::c.d\nb.a::d.c').length,0);
});
test('self-loops, repeated endpoints and separate cyclic components are reported without discarding authored claims',()=>{
 assert.equal(cycles('a.b::a.b')[0].judgments.length,1);
 assert.equal(cycles('a.a::b.b\nb.b::a.a')[0].judgments.length,2);
 const graph=interpret('a.b::c.d\nc.d::a.b\na.b::c.d\ne.f::g.h\ng.h::e.f');
 assert.equal(graph.judgments.length,5);const found=graph.collisions.filter(c=>c.kind==='cycle');assert.equal(found.length,2);assert.deepEqual(found.map(c=>c.judgments.length).sort(),[2,3]);
});
