import test from 'node:test';
import assert from 'node:assert/strict';
import {interpret,expand,parse,print} from '@abstractlang/core';

test('five attribution targets survive canonical expansion without altering the taxonomy',()=>{
 const src=`#production
engine:manufacturing.car:manufacturing::part.whole
wheel.car:manufacturing::part.whole
engine:manufacturing:prototype.car:prototype::part.whole
#maintenance
engine:manufacturing.inspection::subject.operation
road.car:manufacturing!part.whole
@structure
    part.whole
subject.operation@service
#production>title = 'Vehicle production'
:manufacturing>title = 'Manufacturing'
:manufacturing:prototype>title = 'Prototype manufacturing'
engine>title = 'Engine'
engine:manufacturing>cost = 1200
engine:manufacturing:prototype>approved = false
part.whole>title = 'Composition'
@structure>title = 'Vehicle structure'`;
 for(const g of [interpret(src),interpret(expand(src).text,{syntax:'core'})]){
  assert.deepEqual(g.diagnostics,[]);assert.equal(g.judgments.length,5);
  assert.equal(g.resolveReference('engine'),null);
  assert.deepEqual({...g.resolveReference('engine:manufacturing:prototype').attributes},{title:'Engine',cost:1200,approved:false});
  assert.equal(g.relations.find(r=>r.label==='part.whole').attributes.title,'Composition');
  assert.equal(g.ontologies[0].attributes.title,'Vehicle structure');
  assert.equal(g.domains[0].attributes.title,'Manufacturing');
  assert.equal(g.topics[0].attributes.title,'Vehicle production');
 }
});
test('membership attributes are scoped, independent of order and preserved in expanded syntax',()=>{
 const source=`a.b::part.whole
c.d::building.address:spatial
part.whole>title = 'Structure'
part.whole@one>mode = 'edge'
part.whole@one
whole.part@one>priority = 2
@two
    part.whole>mode = 'nest>' // block form
    building.address:spatial>visible = false
part.whole@two>note = 'other'`;
 const expanded=expand(source);
 assert(expanded.complete);
 assert.match(expanded.text,/part\.whole@two\npart\.whole@two>mode = "nest>"/);
 for(const graph of [interpret(source),interpret(expanded.text,{syntax:'core'})]){
  assert.deepEqual(graph.diagnostics,[]);
  assert.equal(graph.judgments.length,2);
  const [one,two]=graph.ontologies;
  assert.deepEqual({...one.membershipAttributes['part.whole']},{mode:'edge',priority:2});
  assert.deepEqual({...two.membershipAttributes['part.whole']},{mode:'nest>',note:'other'});
  assert.equal(two.membershipAttributes['building.address:spatial'].visible,false);
  assert.deepEqual({...graph.relations.find(r=>r.label==='part.whole').attributes},{title:'Structure'});
 }
});
test('membership attributes require membership and duplicates retain the first value',()=>{
 const graph=interpret("a.b::c.d\n@one\n    c.d>key = false\nd.c@one>key = 1\nc.d@two>mode = 'edge'");
 assert.deepEqual(graph.diagnostics.map(d=>d.code),['repeated-attribute','unknown-target']);
 assert.equal(graph.ontologies.length,1);
 assert.equal(graph.ontologies[0].membershipAttributes['c.d'].key,false);
 for(const text of ['a@one>key=2','@one\n    a>key=1','@one\n    a.b@two>key=2'])assert(!interpret(text).valid,text);
});

test('typed scalar literals, escaping, nearest overrides, repeated assignments and unknown targets',()=>{
 const src=String.raw`a>title = 'I\'m // "here"' // ignored
a>x = -0.5e2
a:dev>x = 0
a:dev>x = 12
a:dev>__proto__ = true
a:dev:qa.f::z.b
b.z>title = "read\nmore"
missing>key = false`;
 const g=interpret(src);assert(g.valid,JSON.stringify(g.diagnostics));
 const values=g.resolveReference('a:dev:qa').attributes;
 assert.equal(values.title,'I\'m // "here"');assert.equal(values.x,0);assert.equal(values.__proto__,true);
 assert.equal(g.relations[1].attributes.title,'read\nmore');
 assert.deepEqual(g.diagnostics.map(d=>d.code),['repeated-attribute','unknown-target']);
 assert.equal(g.terms.length,4);assert.equal(g.attributions[1].value,-50);
 assert.equal(print(parse(src)),src);assert.deepEqual(interpret(expand(src).text).terms[0].attributes,values);
});
test('old composition syntax, unquoted values, structured data and query operators are outside the language',()=>{
 for(const text of ['a.b::.','a.b!.','(a:c.d)!.','(a:c.d).(x:g.h)::.','(a:c.d).b::e.f','a@parts.b@cars::.','{acquire:{p:"x"}}','*structure','a.b*structure','x.y?','a&b','a|b','a>key = {}','a>key = []','a>key = null','a>key = name','a>key = NaN','a>key = 1e500','a>key = "unfinished','a>key = false extra']){
  const g=interpret(text);assert(!g.valid,text);assert.equal(expand(text).text,null);
 }
 assert.equal(interpret('a>title = "*?&|"').valid,true);
});
