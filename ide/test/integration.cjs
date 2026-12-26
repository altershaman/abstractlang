'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),vscode=require('vscode');
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function wait(check,label){for(let i=0;i<120;i++){const result=await check();if(result)return result;await delay(100);}throw new Error('Timed out: '+label);}
exports.run=async()=>{
 const directory=process.env.ABSTRACTLANG_VSCODE_FIXTURE,md=vscode.Uri.file(path.join(directory,'sample.md'));
 const note=await vscode.workspace.openTextDocument(md);await vscode.window.showTextDocument(note);assert.equal(note.languageId,'markdown');
 const extension=vscode.extensions.getExtension('abstractlang.abstractlang');assert(extension);await extension.activate();
 assert.equal(vscode.workspace.getConfiguration('abstractlang').get('server.path'),'');
 const tokens=await wait(async()=>{const t=await vscode.commands.executeCommand('vscode.provideDocumentSemanticTokens',md);return t?.data?.length?t:null;},'standalone Markdown fence highlighting');
 let line=0;for(let i=0;i<tokens.data.length;i+=5){line+=tokens.data[i];assert.equal(line,3);}
 const preview=await vscode.commands.executeCommand('markdown.api.render',note.getText());
 assert(preview.includes('abstractlang-code')&&preview.includes('abstractlang-rootAbstraction'),'built-in Markdown preview receives highlighted fences');
 const uri=vscode.Uri.file(path.join(directory,'sample.abstract')),document=await vscode.workspace.openTextDocument(uri);await vscode.window.showTextDocument(document);assert.equal(document.languageId,'abstractlang');
 await wait(async()=>{const values=await vscode.commands.executeCommand('vscode.executeHoverProvider',uri,new vscode.Position(0,1));return values?.some(h=>h.contents.some(c=>c.value?.includes('Vehicle engine')));},'abstractlang hover');
 console.log('VS Code integration passed: abstractlang file recognition, bundled service hover and Markdown fence tokens without frontmatter or a server override.');
};
