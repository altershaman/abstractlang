import {createHash} from 'node:crypto';
import {createConnection,TextDocuments,TextDocumentSyncKind} from 'vscode-languageserver/node';
import {TextDocument} from 'vscode-languageserver-textdocument';
import {createLanguageService,semanticTokens,semanticTokenLegend,hoverContent,rootInterpretations,markdownSemanticTokens} from '@abstractlang/service';
const range=r=>({start:{line:r.start.line,character:r.start.character},end:{line:r.end.line,character:r.end.character}});
const location=l=>({uri:l.uri,range:range(l.range)});

export function startContextLanguageServer({input=process.stdin,output=process.stdout,version='1.0.0',createService=createLanguageService}={}){
  const connection=createConnection(input,output),documents=new TextDocuments(TextDocument);
  let workspace=adapt(createService()),published=new Set(),markdownHover=false,semanticRefresh=false;
  function adapt(service){return {notes:new Map(),attributions:()=>[],...service};}
  function refresh(){
    const snapshots=new Map(documents.all().map(d=>[d.uri,d.getText()]));
    workspace=adapt(createService(snapshots,{languageIds:new Map(documents.all().map(d=>[d.uri,d.languageId]))}));
    for(const doc of documents.all())if(doc.languageId==='markdown'&&!workspace.diagnostics.has(doc.uri))workspace.diagnostics.set(doc.uri,[]);
    for(const uri of new Set([...published,...workspace.diagnostics.keys()]))connection.sendDiagnostics({uri,...(documents.get(uri)?{version:documents.get(uri).version}:{}),diagnostics:(workspace.diagnostics.get(uri)||[]).map(d=>({range:range(d.range),severity:d.severity==='error'?1:2,code:d.code,source:'abstractlang',message:d.message,...(d.relatedInformation?.length?{relatedInformation:d.relatedInformation.map(r=>({...r,location:location(r.location)}))}:{})}))});
    published=new Set(workspace.diagnostics.keys());
    if(semanticRefresh)connection.sendRequest('workspace/semanticTokens/refresh').catch(()=>{});
  }
  const itemFor=p=>workspace.at(p.textDocument.uri,p.position);
  connection.onInitialize(params=>{markdownHover=params.capabilities?.textDocument?.hover?.contentFormat?.find(format=>['markdown','plaintext'].includes(format))==='markdown';semanticRefresh=!!params.capabilities?.workspace?.semanticTokens?.refreshSupport;return {capabilities:{positionEncoding:'utf-16',textDocumentSync:TextDocumentSyncKind.Incremental,hoverProvider:true,definitionProvider:true,referencesProvider:true,documentHighlightProvider:true,
    completionProvider:{triggerCharacters:[':', '.', '>', '@', '#', '!']},semanticTokensProvider:{legend:semanticTokenLegend,full:true}},serverInfo:{name:'abstractlang',version}};});
  documents.onDidChangeContent(refresh);documents.onDidSave(refresh);
  documents.onDidClose(e=>{connection.sendDiagnostics({uri:e.document.uri,diagnostics:[]});refresh();});
  connection.onDidChangeWatchedFiles(refresh);
  connection.onHover(p=>{
    const item=itemFor(p),summary=item?.group?null:workspace.hierarchy?.(p.textDocument.uri,p.position);if(!item&&!summary)return null;
    return {range:range(summary?.range||item.range),contents:{kind:markdownHover?'markdown':'plaintext',value:hoverContent(summary?.kind==='relation'?workspace.relationHover?.(summary,p.textDocument.uri):item?workspace.hover(item):'',summary,{markdown:markdownHover})}};
  });
  connection.onDefinition(p=>{const item=itemFor(p);return item?workspace.locations(item,{definitions:true}).map(location):[];});
  connection.onReferences(p=>{const item=itemFor(p);return item?workspace.locations(item,{includeDeclaration:p.context?.includeDeclaration!==false}).map(location):[];});
  connection.onDocumentHighlight(p=>(workspace.highlights?.(p.textDocument.uri,p.position)||[]).map(r=>({range:range(r),kind:1})));
  connection.onCompletion(p=>{
    const uri=p.textDocument.uri;
    const proposals=workspace.completions?.(uri,p.position)||[];
    if(proposals.length)return proposals.map(c=>({label:c.label,kind:c.kind==='term'?1:18,sortText:c.sortText,filterText:c.filterText,detail:c.detail,
      textEdit:{range:range(c.range),newText:c.insertText},documentation:c.locations.map(l=>l.uri+':'+(l.range.start.line+1)).join('\n')}));
    return [];
  });
  connection.onRequest('abstractlang/hierarchy',p=>workspace.hierarchy?.(p.uri,p.position)||null);
  connection.languages.semanticTokens.on(p=>{
    const uri=p.textDocument.uri,note=workspace.notes.get(uri),data=[];let line=0,character=0;
    const sourceGraph=workspace.graphFor?.(uri)||workspace.graphs.get(uri)||[...workspace.graphs.values()].find(g=>g.documents.some(d=>d.uri===uri));
    const sourceDocument=sourceGraph?.documents.find(d=>d.uri===uri);
    const open=documents.get(uri),isMarkdown=open?.languageId==='markdown'||!!note;
    const baseTokens=note?(note.mentions||[]).map(m=>({range:m.range,type:'term',modifiers:m.explicit?['reference']:[]})):(sourceDocument?semanticTokens(sourceDocument.document,{graph:sourceGraph}):[]);
    const fenced=isMarkdown?markdownSemanticTokens(open?.getText()??note.source):[];
    // Markdown's built-in editor language does not know our custom term token.
    // Use standard LSP categories for fences while retaining semantic role modifiers.
    const tokens=[...baseTokens,...fenced.map(t=>({...t,type:['comment','namespace','property','string','number','keyword'].includes(t.type)?t.type:t.type!=='term'?'operator':t.modifiers.includes('abstraction')?(t.modifiers.includes('concretization')?'function':'type'):'variable'}))];
    const unique=[...new Map(tokens.map(t=>[[t.range.start.line,t.range.start.character,t.range.end.character].join(':'),t])).values()].sort((a,b)=>a.range.start.offset-b.range.start.offset);
    for(const token of unique){const start=token.range.start,end=token.range.end;if(start.line!==end.line)continue;
      const modifiers=token.modifiers.reduce((bits,m)=>bits|(1<<semanticTokenLegend.tokenModifiers.indexOf(m)),0);
      data.push(start.line-line,start.line===line?start.character-character:start.character,end.character-start.character,semanticTokenLegend.tokenTypes.indexOf(token.type),modifiers);line=start.line;character=start.character;
    }return {data};
  });
  connection.onRequest('abstractlang/graph',params=>{const graph=workspace.graphFor?.(params.uri)||workspace.graphs.get(params.uri);if(!graph)return null;const {documents:_,resolveReference:__,...serializable}=graph;return {...serializable,attributions:[...graph.attributions,...workspace.attributions(params.uri)]};});
  // Read-only view data for preview clients; interpretation stays in this server.
  connection.onRequest('abstractlang/preview',params=>{
    const uri=params.uri,note=workspace.notes.get(uri),open=documents.get(uri);
    const graph=workspace.graphFor?.(uri)||workspace.graphs.get(uri)||workspace.graphs.get(note?.abstractUri)||[...workspace.graphs.values()].find(g=>g.documents.some(d=>d.uri===uri));
    const sourceDocument=[...workspace.graphs.values()].flatMap(g=>g.documents).find(d=>d.uri===uri);
    const source=note?.source??sourceDocument?.document.source??open?.getText();
    if(source===undefined)return null;
    const allGraphs=rootInterpretations(workspace.graphs);
    const occurrences=allGraphs.flatMap(g=>g.occurrences).filter(o=>o.uri===uri);
    const items=new Map();
    for(const g of allGraphs)for(const d of g.documents)items.set(d.uri,{uri:d.uri,languageId:'abstractlang'});
    for(const n of workspace.notes.values())items.set(n.uri,{uri:n.uri,languageId:'markdown'});
    items.set(uri,{uri,languageId:note||/\.(md|markdown)$/i.test(uri)?'markdown':'abstractlang'});
    return {uri,source,languageId:items.get(uri).languageId,abstractUri:note?.abstractUri??graph?.uri,
      attributions:note?.attributions??graph?.attributions??[],
      mentions:note?.mentions??occurrences.map(o=>({...o,termIds:[o.termId]})),
      diagnostics:[...(workspace.diagnostics.get(uri)||[]).map(d=>({...d,uri})),...(graph?.diagnostics||[]).filter(d=>d.uri!==uri)],documents:[...items.values()],
      version:createHash('sha256').update(JSON.stringify([allGraphs.flatMap(g=>g.documents.map(d=>[d.uri,d.document.source])),[...workspace.notes.values()].map(n=>[n.uri,n.source])])).digest('hex')};
  });
  documents.listen(connection);connection.listen();return connection;
}
