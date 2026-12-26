import {spawnSync} from 'node:child_process';
import {createWriteStream,existsSync} from 'node:fs';
import {mkdir,copyFile,cp,readdir,rm,writeFile} from 'node:fs/promises';
import {pipeline} from 'node:stream/promises';
import yazl from 'yazl';
import './build.mjs';
const root=new URL('./',import.meta.url),output=new URL('dist/abstractlang-zed/',root);
const result=spawnSync('cargo',['build','--manifest-path',new URL('zed/Cargo.toml',root).pathname,'--target','wasm32-wasip2','--release'],{stdio:'inherit'});
if(result.status!==0)throw new Error('Zed adapter build failed. Install Rust and wasm32-wasip2.');
await rm(output,{recursive:true,force:true});await mkdir(output,{recursive:true});
for(const file of ['extension.toml','Cargo.toml','Cargo.lock','README.md','settings.example.json','settings.referents.example.json','prepare.mjs'])await copyFile(new URL('zed/'+file,root),new URL(file,output));
for(const folder of ['src','server','languages'])await cp(new URL('zed/'+folder,root),new URL(folder,output),{recursive:true});
await copyFile(new URL('../LICENSE',root),new URL('LICENSE',output));
await copyFile(new URL('zed/target/wasm32-wasip2/release/zed_abstractlang.wasm',root),new URL('extension.wasm',output));
await cp(new URL('grammars/abstractlang/src/',root),new URL('grammar-source/src/',output),{recursive:true});
await mkdir(new URL('grammars/',output),{recursive:true});
if(!existsSync(new URL('.cache/abstractlang.wasm',root)))throw new Error('Build the preview grammar first: WASI_SDK_PATH=/path/to/wasi-sdk npm run grammar:wasm');
await copyFile(new URL('.cache/abstractlang.wasm',root),new URL('grammars/abstractlang.wasm',output));
await writeFile(new URL('INSTALL.md',output),'Run `node prepare.mjs` after extraction, then use Zed Install Dev Extension on this directory. Sources and server are self-contained; Rust/WASI build tools are used by Zed for dev installation. No main abstractlang checkout is needed.\n');
await writeFile(new URL('README.md',output),'# abstractlang for Zed\n\nRun `node prepare.mjs` after extraction, then use Zed Install Dev Extension on this directory. Keep this directory available while installed.\n\nThis package includes the language server and native Markdown preview grammar. Fences use the label `abstractlang`; data files use `.abstract`. No main source checkout or association frontmatter is required for fenced examples. Zed dev installation uses Git/Rust and may download its WASI compiler SDK.\n');
const prepare=spawnSync(process.execPath,[new URL('prepare.mjs',output).pathname],{stdio:'inherit'});if(prepare.status!==0)throw new Error('Failed preparing dev grammar.');
const zip=new yazl.ZipFile();
async function add(directory,prefix='abstractlang/'){
 for(const entry of await readdir(directory,{withFileTypes:true})){
  if(entry.name==='.git'||(prefix==='abstractlang/grammars/'&&entry.name==='abstractlang'))continue;
  const path=new URL(entry.name+(entry.isDirectory()?'/':''),directory);
  if(entry.isDirectory())await add(path,prefix+entry.name+'/');else zip.addFile(path.pathname,prefix+entry.name);
 }
}
await add(output);const done=pipeline(zip.outputStream,createWriteStream(new URL('dist/abstractlang-zed-1.0.0.zip',root)));zip.end();await done;
console.log('Built self-contained dev extension at '+output.pathname);
