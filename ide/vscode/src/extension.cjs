'use strict';
const vscode=require('vscode');
const {LanguageClient,TransportKind}=require('vscode-languageclient/node');
const {createClientOptions}=require('./options.cjs');
const {extendMarkdownIt}=require('./preview.js');
let client,watcher,queue=Promise.resolve();
async function launch(context){
  if(client){await client.stop();client=undefined;}
  const settings=vscode.workspace.getConfiguration('abstractlang');
  const module=settings.get('server.path')||context.asAbsolutePath('dist/server.cjs');
  const serverOptions={run:{module,transport:TransportKind.stdio},debug:{module,transport:TransportKind.stdio}};
  if(watcher)watcher.dispose();
  const markdown=settings.get('markdown.enabled',true);
  watcher=vscode.workspace.createFileSystemWatcher(markdown?'**/*.{abstract,md,markdown}':'**/*.abstract');context.subscriptions.push(watcher);
  client=new LanguageClient('abstractlang','abstract language server',serverOptions,createClientOptions(watcher,{markdown}));
  await client.start();
}
exports.activate=async function(context){
  const restart=()=>{queue=queue.then(()=>launch(context),()=>launch(context));return queue;};
  context.subscriptions.push(vscode.commands.registerCommand('abstractlang.restartLanguageServer',restart));
  context.subscriptions.push(vscode.workspace.onDidChangeConfiguration(event=>{if(event.affectsConfiguration('abstractlang'))restart().catch(error=>vscode.window.showErrorMessage(error.message));}));
  await restart();
  return {extendMarkdownIt};
};
exports.deactivate=async function(){await queue.catch(()=>{});if(client)await client.stop();if(watcher)watcher.dispose();};
