import {test} from 'node:test';
import assert from 'node:assert/strict';
import MarkdownIt from 'markdown-it';
import {extendMarkdownIt,renderAbstractlang} from '../vscode/src/preview.js';
test('preview uses core roles, escapes source and retains non-abstractlang rendering',()=>{
 const md=extendMarkdownIt(new MarkdownIt());
 const html=md.render('```abstractlang\nengine.car::part.whole // comment\n<script>alert(1)</script>\n```');
 assert(html.includes('abstractlang-rootAbstraction'));assert(html.includes('abstractlang-comment'));assert(html.includes('&lt;'));assert(!html.includes('<script>'));
 assert(!md.render('```js\nconst x=1;\n```').includes('abstractlang-code'));
 assert(!md.render('```abstract\na.b::c.d\n```').includes('abstractlang-code'));
 assert(renderAbstractlang('a.b!c.d').includes('abstractlang-bang'));
});

test('new Markdown example syntax preserves literal text and marks the attribution key',()=>{
 const html=renderAbstractlang('car:dev>title = "Vehicle // 1"');
 assert(html.includes('abstractlang-property'));assert(html.includes('abstractlang-string'));
 assert(html.includes('abstractlang-namespace'));assert(!html.includes('abstractlang-comment'));
});
