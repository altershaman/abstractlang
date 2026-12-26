import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {TextDocument} from 'vscode-languageserver-textdocument';
const binary=fileURLToPath(new URL('../bin/abstractlang-lsp.js',import.meta.url));

async function client(t,{documentChanges=true,standard=true,markdown=false,showDocument=false}={}){
  const child=spawn(process.execPath,[binary,'--stdio'],{stdio:['pipe','pipe','pipe']});
  let buffer=Buffer.alloc(0),nextId=0,stderr='',exited=false;
  const pending=new Map(),notifications=[],waiters=[],serverRequests=[];
  child.stderr.on('data',chunk=>stderr+=chunk.toString());
  const exit=new Promise(resolve=>child.once('exit',(code,signal)=>{exited=true;resolve({code,signal});
    for(const request of pending.values())request.reject(new Error('Server exited: '+stderr));
  }));
  child.on('error',error=>{for(const request of pending.values())request.reject(error);});
  child.stdout.on('data',chunk=>{
    buffer=Buffer.concat([buffer,chunk]);
    while(true){
      const headerEnd=buffer.indexOf('\r\n\r\n');if(headerEnd<0)return;
      const match=/Content-Length:\s*(\d+)/i.exec(buffer.subarray(0,headerEnd).toString());
      assert(match,'stdout must contain only LSP frames');
      const length=Number(match[1]);if(buffer.length<headerEnd+4+length)return;
      const value=JSON.parse(buffer.subarray(headerEnd+4,headerEnd+4+length).toString('utf8'));buffer=buffer.subarray(headerEnd+4+length);
      if(value.id!==undefined&&value.method){serverRequests.push(value);send({jsonrpc:'2.0',id:value.id,result:{success:true}});}
      else if(value.id!==undefined){
        const request=pending.get(value.id);if(request){pending.delete(value.id);clearTimeout(request.timer);value.error?request.reject(Object.assign(new Error(value.error.message),{response:value.error})):request.resolve(value.result);}
      }else{
        notifications.push(value);
        for(const waiter of [...waiters])if(waiter.matches(value)){clearTimeout(waiter.timer);waiters.splice(waiters.indexOf(waiter),1);waiter.resolve(value);}
      }
    }
  });
  function send(value){const payload=JSON.stringify(value);child.stdin.write('Content-Length: '+Buffer.byteLength(payload)+'\r\n\r\n'+payload);}
  const notify=(method,params)=>send({jsonrpc:'2.0',method,params});
  function request(method,params){
    const id=++nextId;return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{pending.delete(id);reject(new Error('Timeout: '+method+' '+stderr));},5000);
      pending.set(id,{resolve,reject,timer});send({jsonrpc:'2.0',id,method,params});
    });
  }
  function diagnostics(uri,version){
    const matches=value=>value.method==='textDocument/publishDiagnostics'&&value.params.uri===uri&&(version===null?value.params.version===undefined:value.params.version===version);
    const existing=notifications.find(matches);if(existing)return Promise.resolve(existing.params.diagnostics);
    return new Promise((resolve,reject)=>{const waiter={matches,resolve:value=>resolve(value.params.diagnostics)};
      waiter.timer=setTimeout(()=>{waiters.splice(waiters.indexOf(waiter),1);reject(new Error('Diagnostics timeout '+stderr));},5000);waiters.push(waiter);
    });
  }
  t.after(async()=>{
    let clean=false;
    if(!exited){try{await request('shutdown',null);clean=true;notify('exit');child.stdin.end();}catch{child.kill();}}
    const timer=setTimeout(()=>child.kill(),1000);const result=await exit;clearTimeout(timer);
    if(clean)assert.equal(result.code,0,stderr);
    for(const waiter of waiters)clearTimeout(waiter.timer);
    for(const value of pending.values())clearTimeout(value.timer);
  });
  const initialized=await request('initialize',{processId:null,capabilities:{workspace:{workspaceEdit:{documentChanges}},...(markdown?{textDocument:{hover:{contentFormat:['markdown','plaintext']}}}:{}),...(showDocument?{window:{showDocument:{support:true}}}:{})},rootUri:null});
  notify('initialized',{});
  const open=(uri,text,version=1)=>notify('textDocument/didOpen',{textDocument:{uri,languageId:uri.endsWith('.md')?'markdown':'abstractlang',version,text}});
  const change=(uri,contentChanges,version)=>notify('textDocument/didChange',{textDocument:{uri,version},contentChanges});
  return {request,notify,diagnostics,open,change,initialized,notifications,serverRequests};
}
function at(uri,line,character){return {textDocument:{uri},position:{line,character}};}
function apply(source,edits){return TextDocument.applyEdits(TextDocument.create('file:///edit.abstract','abstractlang',1,source),edits);}


test('standard LSP publish contradiction warnings and clear them after correction',async t=>{
 for(const standard of [true]){
  const c=await client(t,{standard}),uri='untitled:collision-test';
  c.open(uri,'a.b::c.d\na.b!c.d');
  const warnings=(await c.diagnostics(uri,1)).filter(d=>d.code==='contradiction');
  assert.equal(warnings.length,2);assert(warnings.every(d=>d.severity===2));
  assert.equal(warnings[0].relatedInformation[0].location.range.start.line,1);
  c.change(uri,[{text:'a.b::c.d'}],2);assert.deepEqual(await c.diagnostics(uri,2),[]);
  c.change(uri,[{text:'a.b::c.d\na.b::d.c'}],3);
  assert.equal((await c.diagnostics(uri,3)).filter(d=>d.code==='entanglement').length,2);
 }
});


test('standard semantic-token legend and encoded ranges distinguish written roles and operators',async t=>{
 const c=await client(t,{standard:true}),uri='untitled:semantic-tokens';
 const legend=c.initialized.capabilities.semanticTokensProvider.legend;
 assert.deepEqual(legend.tokenTypes,['term','dot','doubleColon','bang','colon','comment','variable','type','function','operator','namespace','property','string','number','keyword']);
 assert.deepEqual(legend.tokenModifiers,['concretization','abstraction','reference','rootAbstraction']);
 const source='a.b::c.d::e.f\na:x.b!c.d // a.b::c.d';c.open(uri,source);
 const response=await c.request('textDocument/semanticTokens/full',{textDocument:{uri}});
 let line=0,character=0;const decoded=[];
 for(let i=0;i<response.data.length;i+=5){
  const [dl,dc,length,type,bits]=response.data.slice(i,i+5);line+=dl;character=dl?dc:character+dc;
  decoded.push({text:source.split('\n')[line].slice(character,character+length),line,type:legend.tokenTypes[type],modifiers:legend.tokenModifiers.filter((_,i)=>bits&(1<<i))});
 }
 assert.deepEqual(decoded.find(t=>t.text==='c').modifiers,['concretization','abstraction']);
 assert(decoded.find(t=>t.text==='e').modifiers.includes('rootAbstraction'));
 assert(decoded.some(t=>t.type==='colon'));assert(decoded.some(t=>t.type==='bang'));
 assert(decoded.filter(t=>t.line===1).every(t=>t.text!=='::'));
 c.change(uri,[{text:'a.b!c.d'}],2);
 const changed=await c.request('textDocument/semanticTokens/full',{textDocument:{uri}});
 assert.equal(changed.data.length/5,7);assert.equal(legend.tokenTypes[changed.data[3*5+3]],'bang');
});


test('standard host expose structured neighborhoods and linked Markdown hovers',async t=>{
 for(const standard of [true]){
  const c=await client(t,{standard,markdown:true}),uri='file:///tmp/abstract-neighborhood-test.abstract';
  c.open(uri,'a.b::c.d\nx.y::c.d\nc.d::e.f\nu.v::a.b\nz.w!c.d');
  const result=await c.request('abstractlang/hierarchy',{uri,position:{line:0,character:1}});
  assert.equal(result.kind,'relation');assert.deepEqual(result.parents.map(i=>i.label),['c.d']);
  assert.deepEqual(result.children.map(i=>i.label),['u.v']);assert.deepEqual(result.siblings[0].items.map(i=>i.label),['x.y']);
  const hover=await c.request('textDocument/hover',at(uri,0,1));assert.equal(hover.contents.kind,'markdown');
  assert.match(hover.contents.value,/Children \(direct\)/);assert.match(hover.contents.value,/Siblings under/);
  assert.match(hover.contents.value,/\[u.v\]\(file:\/\/\/tmp\/abstract-neighborhood-test.abstract#L4,1\)/);
  const word=await c.request('textDocument/hover',at(uri,0,0));assert.match(word.contents.value,/^a/);
  assert.equal(await c.request('textDocument/hover',at(uri,0,3)),null);
  c.change(uri,[{text:'a.b::c.d'}],2);
  assert.equal((await c.request('abstractlang/hierarchy',{uri,position:{line:0,character:1}})).siblings.length,0);
 }
});

test('standalone server highlights Markdown abstractlang fences without creating graph records or diagnostics',async t=>{
 const c=await client(t),uri='untitled:fences.md';
 c.open(uri,'No association.\n```abstractlang\nengine.car::part.whole\n```');
 const legend=c.initialized.capabilities.semanticTokensProvider.legend;
 const response=await c.request('textDocument/semanticTokens/full',{textDocument:{uri}});
 let line=0,character=0;const decoded=[];for(let i=0;i<response.data.length;i+=5){const [dl,dc,length,type]=response.data.slice(i,i+5);line+=dl;character=dl?dc:character+dc;decoded.push({line,character,length,type:legend.tokenTypes[type]});}
 assert(decoded.length>0);assert(decoded.every(t=>t.line===2));assert.equal(decoded[0].type,'variable');assert(decoded.some(t=>t.type==='type'));
 assert.equal(await c.request('abstractlang/graph',{uri}),null);assert.deepEqual(await c.diagnostics(uri,1),[]);
 c.change(uri,[{text:'```js\nengine.car::part.whole\n```'}],2);
 assert.deepEqual((await c.request('textDocument/semanticTokens/full',{textDocument:{uri}})).data,[]);
});


test('LSP warns on all cyclic judgments alongside entanglement and refreshes after edits',async t=>{
 const c=await client(t),uri='untitled:cycle-warnings';
 c.open(uri,'a.b::c.d\nc.d::a.b');let findings=await c.diagnostics(uri,1);
 assert.deepEqual(findings.filter(d=>d.code==='cycle').map(d=>d.range.start.line),[0,1]);assert(findings.filter(d=>d.code==='cycle').every(d=>d.severity===2));
 c.change(uri,[{text:'b.a::c.d\nc.d::a.b'}],2);findings=await c.diagnostics(uri,2);
 assert.equal(findings.filter(d=>d.code==='cycle').length,2);assert(findings.some(d=>d.code==='entanglement'));
 c.change(uri,[{text:'b.a::c.d\nc.d::e.f'}],3);findings=await c.diagnostics(uri,3);assert(!findings.some(d=>d.code==='cycle'));
});


test('LSP rejects identity syntax and clears the error on shorthand completion',async t=>{
 const c=await client(t),uri='untitled:identity-contexts';c.open(uri,'bob.rob::.');
 const errors=(await c.diagnostics(uri,1)).filter(d=>d.severity===1);assert(errors.length);
 c.change(uri,[{text:'bob.rob::.brother'}],2);assert.deepEqual(await c.diagnostics(uri,2),[]);
 c.change(uri,[{text:'bob.rob::person.person\n(bob:person.person).(rob:person.person)::.'}],3);assert((await c.diagnostics(uri,3)).some(d=>d.severity===1));
});

test('single-file server offers hover, highlights, completion, diagnostics and inspection for the new language',async t=>{
 const c=await client(t),uri='untitled:single-file';
 const source='#cars\nengine:dev.car::part.whole\npart.whole@structure\nengine>title = "Engine"\npart.whole>title = "Composition"\n:dev>title = "Development"\n@structure>title = "Structure"';
 c.open(uri,source);
 assert.deepEqual(await c.diagnostics(uri,1),[]);
 assert.equal(c.initialized.capabilities.codeLensProvider,undefined);
 for(const [line,col,value] of [[1,0,'Engine'],[1,8,'Development'],[1,20,'Composition'],[2,12,'Structure']]){
   const hover=await c.request('textDocument/hover',at(uri,line,col));assert(hover.contents.value.includes(value),JSON.stringify(hover));
 }
 assert.equal((await c.request('textDocument/documentHighlight',at(uri,1,20))).length,3);
 const graph=await c.request('abstractlang/graph',{uri});assert.equal(graph.attributions.length,4);assert.equal(graph.topics[0].name,'cars');
 assert.equal((await c.request('abstractlang/preview',{uri})).attributions.length,4);
 c.change(uri,[{text:source+'\ncar:d'}],2);
 const proposals=await c.request('textDocument/completion',at(uri,7,5));assert(proposals.some(p=>p.label==='dev'));
 c.change(uri,[{text:'a.b::c.d\na.b!c.d'}],3);
 assert.equal((await c.diagnostics(uri,3)).filter(d=>d.code==='contradiction').length,2);
});
