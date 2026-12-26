import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createLanguageService} from '../src/service.js';
const uri='memory:/cycles.abstract';
test('cycle warnings mark every participating statement and coexist with entanglement',()=>{
 const service=createLanguageService(new Map([[uri,'x.y::a.b\nb.a::c.d\nc.d::a.b\nc.d::e.f']]));
 const warnings=service.diagnostics.get(uri).filter(d=>d.code==='cycle');assert.deepEqual(warnings.map(d=>d.range.start.line),[1,2]);assert(warnings.every(d=>d.severity==='warning'&&d.relatedInformation.length===1));
 assert(service.diagnostics.get(uri).some(d=>d.code==='entanglement'));
});
test('cycle warnings include shared-header source locations without marking acyclic sibling headers',()=>{
 const chain='a.b\n    ::c.d\nc.d::a.b',group='a\nb\n    .c::d.e\nd.e::a.c';
 const first=createLanguageService(new Map([[uri,chain]])).diagnostics.get(uri).filter(d=>d.code==='cycle');
 assert.deepEqual([...new Set(first.map(d=>d.range.start.line))].sort(),[0,1,2]);
 const second=createLanguageService(new Map([[uri,group]])).diagnostics.get(uri).filter(d=>d.code==='cycle');
 assert.deepEqual([...new Set(second.map(d=>d.range.start.line))].sort(),[0,2,3]);
});
