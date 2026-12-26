import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createLanguageService} from '../src/service.js';

test('services rebuild explicitly and collect findings without rejecting collisions',()=>{
 const uri='untitled:one',options={languageIds:new Map([[uri,'abstractlang']])};
 const first=createLanguageService(new Map([[uri,'a.b::c.d\na.b!c.d']]),options);
 assert(first.graphs.get(uri).collisions.length);assert(first.graphs.get(uri).valid);
 const next=createLanguageService(new Map([[uri,'a.b::']]),options);assert(next.diagnostics.get(uri).some(d=>d.severity==='error'));
 assert(first.graphs.get(uri).valid);assert.equal(createLanguageService().graphs.size,0);
});


test('host adapters can supply native interpretations without reparsing or filesystem access',async()=>{
 const {createInterpretationService}=await import('../src/service.js');const {interpret}=await import('@abstractlang/core');
 const uri='memory:/host.abstract',graph=interpret('a.b::c.d\na.b!c.d',{uri});
 const service=createInterpretationService(new Map([[uri,graph]]));assert.equal(service.graphFor(uri),graph);
 assert(service.diagnostics.get(uri).some(d=>d.code==='contradiction'));
 assert(service.highlights(uri,0).length);assert(service.hierarchy(uri,1));assert.equal(createInterpretationService().graphs.size,0);
});
