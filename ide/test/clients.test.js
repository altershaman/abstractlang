import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const require=createRequire(import.meta.url);
test('VS Code uses abstractlang and enables Markdown fence support by default',()=>{
 const {createClientOptions}=require('../vscode/src/options.cjs'),watcher={};
 const options=createClientOptions(watcher);
 assert(options.documentSelector.some(s=>s.language==='abstractlang'));assert(options.documentSelector.some(s=>s.language==='markdown'));assert.equal(options.synchronize.fileEvents,watcher);
 const p=JSON.parse(readFileSync(new URL('../vscode/package.json',import.meta.url)));
 assert(p.activationEvents.includes('onLanguage:markdown'));assert.equal(p.contributes.configuration.properties['abstractlang.markdown.enabled'].default,true);
 assert(createClientOptions(watcher,{markdown:true}).documentSelector.some(s=>s.language==='markdown'&&s.scheme==='file'));
 assert.equal(p.contributes.configurationDefaults['[abstractlang]']['editor.inlayHints.enabled'],'on');
 assert.equal(p.contributes.configurationDefaults['editor.semanticTokenColorCustomizations'].rules['bang:abstractlang'].bold,false);
});
test('reference clients bundle standard LSP and retain configurable server launch',()=>{
 const build=readFileSync(new URL('../build.mjs',import.meta.url),'utf8');assert(build.includes("entryPoints:['lsp/bin/abstractlang-lsp.js']"));
 const zed=readFileSync(new URL('../zed/extension.toml',import.meta.url),'utf8');assert(zed.includes('languages = ["abstractlang", "Markdown"]'));assert(zed.includes('Markdown = "markdown"'));
 assert(readFileSync(new URL('../zed/src/lib.rs',import.meta.url),'utf8').includes('settings.binary'));
 assert(readFileSync(new URL('../vscode/src/extension.cjs',import.meta.url),'utf8').includes("settings.get('server.path')"));
});
