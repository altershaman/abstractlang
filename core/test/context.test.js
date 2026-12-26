import {test} from 'node:test';
import assert from 'node:assert/strict';
import {interpret} from '../src/interpretation.js';
import {parseContextDocument,parseReference} from '../src/parser.js';

test('collisions are findings and cycles are permitted',()=>{
  const contradiction=interpret('a.b::c.d\nb.a!d.c');assert(contradiction.valid);assert(contradiction.collisions.some(c=>c.kind==='contradiction'));
  const entangled=interpret('a.b::c.d\na.b::d.c');assert(entangled.valid);assert(entangled.collisions.some(c=>c.kind==='entanglement'));
  assert(interpret('a.b::c.d\nc.d::a.b').valid);
  assert.equal(interpret('alice.bob::.person').collisions.length,0);
});
test('indentation and shorthand expand with source ranges',()=>{
  for(const source of ['car\n\t.engine::whole.part\n\t.wheel::whole.part','car.\n  engine::whole.part\n  wheel::whole.part','car.engine\ncar.wheel\n  ::whole.part']){const g=interpret(source);assert(g.valid,JSON.stringify(g.diagnostics));assert.equal(g.judgments.length,2);}
  const shorthand=interpret('bob.rob::.brother');assert(shorthand.valid);assert(shorthand.resolveReference('bob'));
  const unicode=interpret('发动机.车::部件.整体\r\n');assert.equal(unicode.occurrences[0].range.end.character,3);
});
test('malformed references and statements produce diagnostics rather than throw',()=>{
  for(const source of ['x:part.whole','a.b::','a.b::.','(a:c.d).b::.','a.b::c.d\n  (a:c.d).(b:c.d)::.','a.b::c.d\n@invalid','car\n .engine','a.b::c.d\n  ?'])assert.doesNotThrow(()=>parseContextDocument(source));
  assert(parseContextDocument('a:c.d').diagnostics.length);assert(parseReference('a:c').reference);assert(parseReference('a:c.d trailing').diagnostics.length);
});
