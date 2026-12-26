import {spawnSync} from 'node:child_process';
const result=spawnSync(process.execPath,[new URL('node_modules/tree-sitter-cli/cli.js',import.meta.url).pathname,'generate','--abi','14'],{cwd:new URL('grammars/abstractlang/',import.meta.url),stdio:'inherit'});
if(result.status!==0)process.exit(result.status||1);
