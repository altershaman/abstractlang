'use strict';
const {runTests}=require('@vscode/test-electron');
const {mkdtempSync,writeFileSync,rmSync,existsSync}=require('node:fs');
const {tmpdir}=require('node:os');const path=require('node:path');
(async()=>{
 const directory=mkdtempSync(path.join(tmpdir(),'abstractlang-vscode-'));
 writeFileSync(path.join(directory,'sample.abstract'),'engine.car::part.whole\nengine>title = "Vehicle engine"\n');
 writeFileSync(path.join(directory,'sample.md'),'No association required.\n\n```abstractlang\nengine.car::part.whole\n```\n');
 try{await runTests({vscodeExecutablePath:process.env.VSCODE_EXECUTABLE||(existsSync('/usr/share/code/code')?'/usr/share/code/code':undefined),extensionDevelopmentPath:path.resolve(__dirname,'../vscode'),extensionTestsPath:path.join(__dirname,'integration.cjs'),extensionTestsEnv:{ABSTRACTLANG_VSCODE_FIXTURE:directory},launchArgs:[directory,'--disable-gpu','--skip-welcome','--disable-workspace-trust','--no-sandbox','--user-data-dir',path.join(directory,'user'),'--extensions-dir',path.join(directory,'extensions')]});}
 finally{rmSync(directory,{recursive:true,force:true});}
})().catch(error=>{console.error(error);process.exitCode=1;});
