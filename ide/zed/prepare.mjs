import {existsSync,readFileSync,writeFileSync,mkdirSync,rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join} from 'node:path';
const root=fileURLToPath(new URL('./',import.meta.url)),source=join(root,'grammar-source');
if(!existsSync(join(source,'src/parser.c')))throw new Error('Run this script in the extracted Zed dev package; grammar-source/src/parser.c is required.');
function git(args,options={}){const result=spawnSync('git',['-C',source,...args],{encoding:'utf8',...options});if(result.status!==0)throw new Error(result.stderr||result.stdout);return result.stdout.trim();}
if(!existsSync(join(source,'.git')))git(['init','-q']);
git(['add','src']);
const changed=spawnSync('git',['-C',source,'diff','--cached','--quiet']);
if(changed.status!==0)git(['-c','user.name=abstractlang build','-c','user.email=build@abstractlang.invalid','-c','core.hooksPath=/dev/null','commit','-qm','Generated preview grammar'],{env:{...process.env,GIT_AUTHOR_DATE:'2000-01-01T00:00:00Z',GIT_COMMITTER_DATE:'2000-01-01T00:00:00Z'}});
const grammar=join(root,'grammars/abstractlang'),url=pathToFileURL(source).href;
if(!existsSync(join(grammar,'.git'))){
 if(existsSync(grammar))rmSync(grammar,{recursive:true,force:true});
 mkdirSync(join(root,'grammars'),{recursive:true});
 const clone=spawnSync('git',['clone','--quiet',url,grammar],{encoding:'utf8'});if(clone.status!==0)throw new Error(clone.stderr);
}else{
 const update=spawnSync('git',['-C',grammar,'remote','set-url','origin',url],{encoding:'utf8'});if(update.status!==0)throw new Error(update.stderr);
}
const wasm=join(root,'grammars/abstractlang.wasm');
if(existsSync(wasm))writeFileSync(wasm,readFileSync(wasm)); // compiled artifact follows prepared source timestamps
const rev=git(['rev-parse','HEAD']),manifest=join(root,'extension.toml');
const section='[grammars.abstractlang]\nrepository = '+JSON.stringify(pathToFileURL(source).href)+'\nrev = '+JSON.stringify(rev)+'\n';
writeFileSync(manifest,readFileSync(manifest,'utf8').replace(/\[grammars\.abstractlang\][\s\S]*?(?=\n\[|$)/,section));
console.log('Prepared self-contained Zed dev grammar '+rev.slice(0,8));
