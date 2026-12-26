'use strict';
exports.createClientOptions=function(watcher,{markdown=true}={}){
  const documentSelector=[{scheme:'file',language:'abstractlang'},{scheme:'untitled',language:'abstractlang'}];
  if(markdown)documentSelector.push({scheme:'file',language:'markdown'});
  return {documentSelector,synchronize:{fileEvents:watcher},diagnosticCollectionName:'abstractlang'};
};
