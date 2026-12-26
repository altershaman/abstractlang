import test from 'node:test';
import assert from 'node:assert/strict';
import {parse,interpret,expand,selectDomain,selectTopic,selectOntology} from '../src/index.js';

test('headers scope judgments, chains and blocks; names are explicit and repeatable',()=>{
 const source='root.item::entity.kind\n#cars\nengine.car::part.whole::element.system\nwheel.car\n    ::part.whole\n#cars.motors\npiston.engine::part.whole\n#motors\nrotor.motor::part.whole\n#cars\ndoor.car::part.whole';
 const graph=interpret(source);assert(graph.valid,JSON.stringify(graph.diagnostics));
 assert.deepEqual(graph.topics.map(d=>[d.name,d.parent,d.definitions.length]),[['cars',null,2],['cars.motors','cars',1],['motors',null,1]]);
 assert.deepEqual(graph.judgments.map(j=>j.topic),[null,'cars','cars','cars','cars.motors','motors','cars']);
 const again=interpret(expand(source).text);assert(again.valid);assert.deepEqual(again.judgments.map(j=>j.topic),graph.judgments.map(j=>j.topic));
});

test('topic paths include descendants, preserve negations and do not match similar names',()=>{
 const g=interpret('a.b::p.q\n#spatial.construction.doors\nx.y!p.q\n#other\nk.l::p.q\n#spatial\ns.t::p.q\n#spatial.ownership\nb.h::p.q\n#spatially\ni.j::p.q');
 assert.deepEqual(g.topics.map(t=>t.parent),[null,'spatial','spatial.construction',null,'spatial',null]);
 assert.deepEqual(selectTopic(g,'spatial'),[g.judgments[1],g.judgments[3],g.judgments[4]]);
 assert.deepEqual(selectTopic(g,['spatial','spatial.ownership']),selectTopic(g,'spatial'));
 assert.deepEqual(selectTopic(g,'spatial.construction'),[g.judgments[1]]);
 assert.deepEqual(selectTopic(g,[],{outOfTopics:true}),[g.judgments[0]]);
});

test('domains select shared and nested concept paths across topics, without merging concepts',()=>{
 const g=interpret('x.y::a.b\n#one\nengine:factory:test.car:factory::part.whole\n#two\nengine.shop:factory::item.site\nengine:factory:test.engine:repair::unit.unit');
 assert.deepEqual(g.domains.map(d=>d.name),['factory','factory:test','repair']);
 assert.equal(selectDomain(g,'factory').length,3);
 assert.equal(selectDomain(g,'factory:test').length,2);
 assert.equal(selectDomain(g,[],{outOfDomains:true}).length,1);
 assert.equal(selectTopic(g,'two').length,2);
 assert.equal(selectTopic(g,[],{outOfTopics:true}).length,1);
 assert.notEqual(g.resolveReference('engine').conceptId,g.resolveReference('engine:factory:test').conceptId);
 assert.equal(g.resolveReference('engine:factory:test').occurrences.length,2);
});
test('ontology membership selects downward paths, tolerates cycles and preserves direct membership',()=>{
 const source='a.b::c.d::e.f\nx.y::c.d\nu.v!c.d\ne.f::c.d\n@view\n    f.e\n    c.d\ne.f@view';
 const g=interpret(source);
 assert.deepEqual(g.diagnostics,[]);
 assert.deepEqual(g.ontologies[0].facets,['f.e','c.d']);
 assert.equal(selectOntology(g,'view').length,4);
 const expanded=expand(source);assert(expanded.complete);
 assert.deepEqual(interpret(expanded.text,{syntax:'core'}).ontologies[0].facets,['f.e','c.d']);
 assert.equal(selectOntology(interpret('a.b::c.d::e.f\nc.d@view'),'view').length,1);
 assert.equal(interpret('a.b@view').judgments.length,0);
 assert.equal(interpret('a.b@view').diagnostics[0].code,'unknown-abstraction');
});
test('headers cannot interrupt unfinished blocks and ontology rows are only relations',()=>{
 for(const bad of ['#','##bad','#x.','#x\n  a.b::c.d','a.b\n#x\nc.d::e.f','@cars','@x\n  a','@x\n  a.b::c.d','a@x','a.b@x@y','a.b::\n  #x'])assert(!interpret(bad).valid,bad);
});
