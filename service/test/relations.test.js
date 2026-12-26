import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createLanguageService} from '../src/service.js';
const uri='memory:/main.abstract';
const setup=source=>createLanguageService(new Map([[uri,source]]));
const slices=(source,ranges)=>ranges.map(r=>source.slice(r.start.offset,r.end.offset));

test('shared-concept dots select their written fragments; repeated abstractions work',()=>{
 const leading='car\n    .engine::whole.part\n    .wheel::whole.part\ncar.engine::whole.part';
 assert.deepEqual(slices(leading,setup(leading).highlights(uri,{line:1,character:4})),['car','.engine','car.engine']);
 const trailing='car.\n    engine::whole.part\n    wheel::whole.part';
 assert.deepEqual(slices(trailing,setup(trailing).highlights(uri,{line:0,character:3})),['car.','engine','wheel']);
 const repeated='bob.rob::.brother\nalice.dave::brother.brother';
 assert.deepEqual(slices(repeated,setup(repeated).highlights(uri,{line:0,character:9})),['.brother','brother.brother']);
});
test('relation highlights use both orientations and include memberships and attributions',()=>{
 const source='engine:dev.car::part.whole\npart.whole@view\nwhole.part>title = "Parts"\ncar.engine:dev::whole.part';
 const service=setup(source);
 assert.deepEqual(slices(source,service.highlights(uri,10)),['engine:dev.car','car.engine:dev']);
 assert.deepEqual(slices(source,service.highlights(uri,source.indexOf('part.')+4)),['part.whole','part.whole','whole.part','whole.part']);
});
