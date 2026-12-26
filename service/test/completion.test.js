import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createLanguageService} from '../src/service.js';
const uri='memory:/main.abstract';
const base='engine.car::part.whole\nwheel.car::part.whole\nengine.car::unit.machine\n';
function complete(tail){const source=base+tail,service=createLanguageService(new Map([[uri,source]]));return {source,service,items:service.completions(uri,source.length)};}
function apply(source,item){return source.slice(0,item.range.start.offset)+item.insertText+source.slice(item.range.end.offset);}

test('second-endpoint completion ranks observed pairings and replaces only the partial word',()=>{
 const {source,items}=complete('engine.ca');assert.equal(items[0].label,'car');
 assert.equal(apply(source,items[0]),base+'engine.car');
 assert.equal(complete('engine.').items[0].label,'car');
 assert(complete('new_word.').items.some(i=>i.label==='car'));
});

test('abstraction completion inserts complete relations and preserves the concrete side',()=>{
 const {source,items}=complete('engine.car::pa');const item=items.find(i=>i.label==='part.whole');
 assert(item);assert.equal(item.kind,'relation');assert.equal(apply(source,item),base+'engine.car::part.whole');
 assert(complete('engine.car::').items.slice(0,2).every(i=>['part.whole','unit.machine'].includes(i.label)));
 assert(complete('engine.car!').items.some(i=>i.label==='part.whole'));
});

test('word and relation proposals include provenance; comments, source paths and identity markers stay untouched',()=>{
 const {source,items}=complete('eng');assert(items.some(i=>i.label==='engine'));assert(items.some(i=>i.label==='engine.car'));
 assert(items.every(i=>i.locations.length&&i.detail.includes('memory:/main.abstract')));
 assert(items.every(i=>apply(source,i).startsWith(base)));
 for(const tail of ['// engine.','{acquire:{external:\'parts.abstract\'}}','engine.motor::.','(engine:part.whole)!.'])assert.deepEqual(complete(tail).items,[]);
});
