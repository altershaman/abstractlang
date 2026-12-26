import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {Parser,Language,Query} from 'web-tree-sitter';
const wasm=new URL('../.cache/abstractlang.wasm',import.meta.url);
test('Zed preview grammar loads as Wasm and captures words, abstractions, operators and comments',{skip:!existsSync(wasm)},async()=>{
 await Parser.init();const language=await Language.load(wasm.pathname),parser=new Parser();parser.setLanguage(language);
 const source='engine.car::part.whole\nengine:diesel>title = "Engine"\npart.whole@structure\n𐐀.car!part.whole // comment';
 const tree=parser.parse(source);assert(!tree.rootNode.hasError);
 const query=new Query(language,readFileSync(new URL('../zed/languages/abstractlang/highlights.scm',import.meta.url),'utf8'));
 const captures=query.captures(tree.rootNode);
 assert(captures.some(c=>c.name==='type'&&c.node.text==='part'));assert(captures.some(c=>c.name==='type'&&c.node.text==='whole'));
 assert(captures.some(c=>c.name==='operator'&&c.node.text==='::'));assert(captures.some(c=>c.name==='comment'&&c.node.text==='// comment'));
 assert(captures.some(c=>c.name==='variable'&&c.node.text==='𐐀'));
 assert(captures.some(c=>c.name==='namespace'&&c.node.text==='structure'));
 assert(captures.some(c=>c.name==='property'&&c.node.text==='title'));
 query.delete();tree.delete();parser.delete();
});
