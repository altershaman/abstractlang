import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createLanguageService} from '../src/service.js';
const uri='memory:/main.abstract';
const source='#production\nengine:factory.car:factory::part.whole\npart.whole@structure\nengine>title = "Engine"\n:factory>title = "Manufacturing"\n#production>title = "Production"\n@structure>title = "Structure"';
const setup=source=>createLanguageService(new Map([[uri,source]]));
test('hover, definitions and highlights resolve declarations, attributes and shared domains',()=>{
 const service=setup(source);
 assert.deepEqual(service.diagnostics.get(uri),[]);
 for(const [text,value,count] of [['#production','Production',2],['engine:','Engine',1],[':factory','Manufacturing',3],['@structure','Structure',2]]){
  const pos=source.indexOf(text)+1,item=service.at(uri,pos);
  assert(service.hover(item).includes(value));assert.equal(service.highlights(uri,pos).length,count);
 }
 assert.equal(service.locations(service.at(uri,source.lastIndexOf('structure')),{definitions:true})[0].range.start.line,2);
});
test('completions offer domain, topic, ontology and property names at the corresponding marker',()=>{
 for(const [tail,label] of [['test:fa','factory'],['#pro','production'],['part.whole@st','structure'],['car>ti','title']]){
  const text=source+'\n'+tail;const items=setup(text).completions(uri,text.length);
  assert(items.some(i=>i.label===label),tail);
 }
});
