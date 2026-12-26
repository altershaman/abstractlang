import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const binary=new URL('../bin/abstractlang.js',import.meta.url);
const run=(args,input)=>spawnSync(process.execPath,[binary.pathname,...args],{input,encoding:'utf8'});
test('CLI reports collisions without treating them as syntax errors',()=>{
  const result=run(['validate','--json','-'],'a.b::c.d\na.b!c.d');assert.equal(result.status,0);assert(JSON.parse(result.stdout).files[0].collisions.some(c=>c.kind==='contradiction'));
  assert.equal(run(['validate','--json','-'],'old.title:"legacy"').status,1);
});
test('CLI exposes strict core syntax, stdin, version and usage errors',()=>{
  assert.equal(run(['--version']).stdout.trim(),'1.0.0');assert.equal(run(['validate','--core','-'],'a.b::c.d::e.f').status,1);
  assert.equal(run(['validate','--core','-'],'  a.b::c.d // comment').status,0);
  assert.equal(run(['validate']).status,2);assert.equal(run(['validate','missing-file.abstract']).status,2);
});

test('CLI exposes cycle findings without rejecting syntax',()=>{
 const result=run(['validate','--json','-'],'a.b::c.d\nc.d::a.b');assert.equal(result.status,0,result.stderr);
 const file=JSON.parse(result.stdout).files[0];assert(file.collisions.some(c=>c.kind==='cycle'&&c.judgments.length===2));
});
test('CLI expands and inspects a single file with attributes and selections',()=>{
 const text='#cars\na:x.b::part.whole\n@view\n  part.whole\na>title = "Item"';
 const expanded=run(['expand','-'],text);assert.equal(expanded.status,0);assert.match(expanded.stdout,/part.whole@view/);
 const file=JSON.parse(run(['inspect','--core','--json','-'],expanded.stdout).stdout).files[0];
 assert.equal(file.domains[0].name,'x');assert.equal(file.topics[0].name,'cars');assert.equal(file.ontologies[0].name,'view');assert.equal(file.terms[0].attributes.title,'Item');
 assert.equal(run(['validate','-'],'(a:c.d)!.').status,1);
});
