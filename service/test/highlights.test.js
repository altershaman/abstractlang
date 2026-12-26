import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createLanguageService} from '../src/service.js';
const uri='memory:/main.abstract';
test('spelling including the domain path controls highlighting across judgments and attributions',()=>{
 const source='a:x.b::c.d\na.b::c.d\na:x.f::g.h\na:x>title = "a:x" // a:x';
 const service=createLanguageService(new Map([[uri,source]]));
 assert.deepEqual(service.highlights(uri,0).map(r=>r.start.line),[0,2,3]);
 assert.equal(service.highlights(uri,source.length-1).length,0);
 assert.equal(service.highlights(uri,source.indexOf('"')+1).length,0);
});
test('independent open documents never combine judgments or vocabulary',()=>{
 const other='memory:/other.abstract',service=createLanguageService(new Map([[uri,'a.b::c.d'],[other,'c.d::a.b\nx.y::c.d']]));
 assert(!service.graphFor(uri).resolveReference('x'));assert(!service.graphFor(uri).collisions.length);
 assert.deepEqual(service.diagnostics.get(other),[]);
});
