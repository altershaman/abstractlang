import {sourceContext} from './source.js';
import {expandStatements} from './expansion.js';

export function termText(term){
  if(term.kind==='Pair')return termText(term.sourceTerm)+'.'+termText(term.targetTerm);
  return term.name;
}
const namePattern=/^[\p{L}\p{N}_-][\p{L}\p{N}\p{M}_-]*/u;
function reader(text,start,ctx,{syntax='sugar'}={}){
  const tokens=[];let i=0;
  while(i<text.length){
    if(/[ \t]/u.test(text[i])){i++;continue;}
    if(text.startsWith('//',i))break;
    const from=i,name=namePattern.exec(text.slice(i));
    if(name){i+=name[0].length;tokens.push({kind:'name',value:name[0],range:ctx.range(start+from,start+i)});continue;}
    if(text.startsWith('::',i)){tokens.push({value:'::',range:ctx.range(start+i,start+i+2)});i+=2;continue;}
    if('.!:@'.includes(text[i])){tokens.push({value:text[i],range:ctx.range(start+i,start+i+1)});i++;continue;}
    ctx.report('unexpected-character','Unexpected character '+JSON.stringify(text[i])+'.',ctx.range(start+i,start+i+1));return null;
  }
  let at=0;
  const fail=(message,range)=>{const error=new Error(message);error.range=range||tokens[at]?.range||ctx.range(start+text.length);throw error;};
  const take=value=>{if(tokens[at]?.value!==value)fail('Expected '+value+'.');return tokens[at++];};
  function atom(){
    const token=tokens[at];
    if(token?.kind!=='name')fail('Expected a concept name.');
    at++;
    const names=[token.value];let end=token.range.end;
    while(tokens[at]?.value===':'){
      if(tokens[at].range.start.offset!==end.offset)fail('A domain must follow its concept without whitespace.');
      take(':');const domain=tokens[at];
      if(domain?.kind!=='name'||domain.range.start.offset!==end.offset+1)fail('Expected a domain immediately after :.');
      at++;names.push(domain.value);end=domain.range.end;
    }
    const range={start:token.range.start,end};
    return {kind:'Reference',name:names.join(':'),nameRange:range,range};
  }
  function relation(){
    if(tokens[at]?.value==='.'){
      if(syntax==='core')fail('Shared abstraction shorthand is not core syntax.');
      take('.');const word=atom();return makePair(word,word);
    }
    const first=atom();
    if(tokens[at]?.value==='.'&&tokens[at+1]?.kind==='name'){take('.');return makePair(first,atom());}
    return first;
  }
  return {tokens,atom,relation,take,fail,get current(){return tokens[at];},get next(){return tokens[at+1];},get done(){return at===tokens.length;}};
}
function makePair(sourceTerm,targetTerm){return {kind:'Pair',sourceTerm,targetTerm,source:termText(sourceTerm),target:termText(targetTerm),range:{start:sourceTerm.range.start,end:targetTerm.range.end}};}

const word=namePattern.source.slice(1);
const qualified=word+'(?::'+word+')*';
const topic=word+'(?:\\.'+word+')*';
const topicLine=new RegExp('^#\\s*('+topic+')\\s*$','u');
const ontologyLine=new RegExp('^@('+word+')\\s*$','u');
const conceptPattern=new RegExp('^'+qualified+'$','u');
const assignment=new RegExp('^('+qualified+'(?:\\.'+qualified+'(?:@'+word+')?)?|:'+qualified+'|#'+topic+'|@'+word+')\\s*>\\s*('+word+')\\s*=\\s*','u');

export function parseReference(source){
  if(typeof source!=='string')throw new TypeError('Reference source must be text.');
  const ctx=sourceContext(source),range=ctx.range(0,source.length);
  const reference=conceptPattern.test(source)?{kind:'Reference',name:source,nameRange:range,range}:null;
  if(!reference)ctx.report('reference-syntax','Expected a word with optional :domain segments.',range);
  return {reference,diagnostics:ctx.diagnostics};
}

function attribution(text,start,ctx){
  const match=assignment.exec(text);
  if(!match){
    ctx.report('attribution-syntax','Expected target>attribute = literal.',ctx.range(start,start+text.length));
    return;
  }
  const [,target,key]=match,rest=text.slice(match[0].length);
  const literal=/^("(?:[^"\\\x00-\x1f]|\\.)*"|'(?:[^'\\\x00-\x1f]|\\.)*'|true|false|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?)\s*(?:\/\/.*)?$/u.exec(rest)?.[1];
  const from=start+match[0].length;
  let value;
  try{
    if(!literal)throw new Error();
    // Normalize single-quoted strings without touching escaped backslashes.
    const normalized=literal[0]==="'"?'"'+literal.slice(1,-1).replace(/\\.|"/g,s=>s==="\\'"?"'":s==='"'?'\\"':s)+'"':literal;
    value=JSON.parse(normalized);
    if(typeof value==='number'&&!Number.isFinite(value))throw new Error();
  }catch{
    ctx.report('invalid-literal','Use a quoted string, a finite number or true or false.',ctx.range(from,start+text.length));
    return;
  }
  const keyStart=start+text.indexOf(key,text.indexOf('>')+1);
  const targetKind=target.startsWith('#')?'topic':target.startsWith('@')?'ontology':target.startsWith(':')?'domain':target.includes('@')?'membership':target.includes('.')?'relation':'concept';
  const node={kind:'Attribution',target,targetKind,key,value,targetRange:ctx.range(start,start+target.length),
    keyRange:ctx.range(keyStart,keyStart+key.length),valueRange:ctx.range(from,from+literal.length)};
  if(targetKind==='relation'||targetKind==='membership')node.pair=reader(target,start,ctx).relation();
  if(targetKind==='membership'){
    const at=target.indexOf('@');
    node.ontology=target.slice(at+1);
    node.ontologyRange=ctx.range(start+at+1,start+target.length);
  }
  return node;
}

export function parseContextDocument(source,options={}){
  if(typeof source!=='string')throw new TypeError('abstract language source must be text.');
  const {syntax='sugar'}=options;
  if(!['core','sugar'].includes(syntax))throw new TypeError('syntax must be core or sugar.');
  const ctx=sourceContext(source),flat=[];let offset=0,blankBefore=false,indentStyle=null;
  for(const raw of source.split('\n')){
    const body=raw.endsWith('\r')&&source[offset+raw.length]==='\n'?raw.slice(0,-1):raw,bom=offset===0&&body.startsWith('\uFEFF')?1:0,line=body.slice(bom),space=/^[ \t]*/.exec(line)[0],text=line.slice(space.length).replace(/[ \t]+$/,''),start=offset+bom+space.length;
    if(!text||text.startsWith('//')){if(!text)blankBefore=true;offset+=raw.length+1;continue;}
    if(space&&syntax!=='core'){const style=space.includes('\t')?'tabs':'spaces';if((style==='tabs'&&space.includes(' '))||(indentStyle&&style!==indentStyle))ctx.report('mixed-indentation','Use spaces or tabs consistently for indentation.',ctx.range(offset+bom,start));else indentStyle=style;}
    let node;
    const code=text.split('//',1)[0].trimEnd();
    if(code.includes('>')||code.includes('=')){
      node=attribution(text,start,ctx);
    }else if(code.startsWith('#')||code.startsWith('@')){
      const isTopic=code.startsWith('#'),match=(isTopic?topicLine:ontologyLine).exec(code);
      if(!match)ctx.report('invalid-header',isTopic?'Expected #topic.':'Expected @ontology.',ctx.range(start,start+code.length));
      else {const from=start+code.indexOf(match[1]);node={kind:isTopic?'TopicHeader':'OntologyBlock',name:match[1],nameRange:ctx.range(from,from+match[1].length)};}
    }else try{
      const r=reader(text,start,ctx,options);if(r&&r.tokens.length){
        let leading=false,leadingDot=false;if(r.current.value==='::'){r.take('::');leading=true;}else if(r.current.value==='.'){r.take('.');leadingDot=true;}
        const first=r.relation(),terms=[first],operators=[];let trailing=false;
        if(!leading&&!leadingDot&&first.kind==='Pair'&&r.current?.value==='@'){
          r.take('@');const name=r.current;
          if(name?.kind!=='name')r.fail('Expected an ontology name.');
          r.take(name.value);if(!r.done)r.fail('Unexpected text after ontology membership.');
          node={kind:'Membership',name:name.value,nameRange:name.range,pair:first};
        }else if(!leading&&!leadingDot&&first.kind==='Reference'&&r.current?.value==='.'&&!r.next){r.take('.');node={kind:'Prefix',concept:first,name:first.name,nameRange:first.range,dotPosition:'trailing'};}
        else {
          while(!r.done){
            const op=r.current;if(!['::','!'].includes(op.value))r.fail('Expected :: or ! between relation expressions.');r.take(op.value);
            if(r.done){if(op.value==='!')r.fail('Negation does not open an indentation block.');trailing=true;break;}
            operators.push({value:op.value,range:op.range});terms.push(r.relation());
          }
          if(!node){if(operators.some(o=>o.value==='!')&&(leading||trailing||terms.length!==2||operators.length!==1))r.fail('A negative judgment has exactly two relation expressions.');node={kind:'Expression',terms,operators,leading,leadingDot,trailing};}
        }
      }
    }catch(error){ctx.report('judgment-syntax',error.message,error.range||ctx.range(start,start+text.length));}
    flat.push({...node,kind:node?.kind||'Invalid',range:ctx.range(start,offset+body.length),indent:space.length,blankBefore,children:[]});blankBefore=false;offset+=raw.length+1;
  }
  const baseIndent=syntax==='core'?0:flat.reduce((min,n)=>Math.min(min,n.indent),flat[0]?.indent??0);
  for(const node of flat)node.indent=syntax==='core'?0:node.indent-baseIndent;
  const statements=[],stack=[{indent:-1,children:statements}];
  for(const node of flat){
    const complete=n=>(n.kind==='Expression'&&n.operators.length&&!n.leading&&!n.trailing);
    // Whitespace around complete core statements does not create sugar blocks.
    if(complete(node)&&stack.slice(1).every(complete))node.indent=0;
    while(stack.length>1&&node.indent<=stack.at(-1).indent)stack.pop();
    if(stack.length>128){ctx.report('nesting-limit','Indentation exceeds 128 levels.',node.range);continue;}
    const parent=stack.at(-1);if(parent.indent===-1&&node.indent)ctx.report('unexpected-indentation','Top-level statements begin at column zero.',node.range);
    if(parent.children.length&&parent.children[0].indent!==node.indent)ctx.report('inconsistent-indentation','Sibling expressions must align.',node.range);
    parent.children.push(node);stack.push(node);
  }
  for(const node of flat)if(node.kind==='Expression'&&!node.leading&&!node.leadingDot&&!node.trailing&&node.terms.length===1&&node.terms[0].kind==='Reference'&&node.children.length&&node.children.every(c=>c.kind==='Expression'&&c.leadingDot)){
    node.kind='Prefix';node.concept=node.terms[0];node.name=node.concept.name;node.dotPosition='leading';
  }
  const topics=[],memberships=[],attributions=[];
  for(const node of statements){
    if(node.kind==='TopicHeader')topics.push(node);
    if(node.kind==='Attribution')attributions.push(node);
    if(node.kind==='Membership')memberships.push(node);
    if(node.kind==='OntologyBlock'){
      if(syntax==='core')ctx.report('non-core-syntax','Use relation@ontology in expanded syntax.',node.range);
      if(!node.children.length)ctx.report('missing-block','An ontology header requires indented relations.',node.range);
      for(const row of node.children){
        const attributed=row.kind==='Attribution'&&row.targetKind==='relation';
        const plain=row.kind==='Expression'&&!row.leading&&!row.leadingDot&&!row.trailing&&!row.operators.length&&row.terms[0].kind==='Pair';
        if(row.children.length||!(plain||attributed)){
          ctx.report('ontology-row','Expected a relation with an optional attribute.',row.range);continue;
        }
        const pair=attributed?row.pair:row.terms[0];
        memberships.push({kind:'Membership',name:node.name,nameRange:node.nameRange,pair,range:row.range});
        if(attributed)attributions.push({...row,targetKind:'membership',target:row.target+'@'+node.name,ontology:node.name});
      }
    }
  }
  const expanded=[];
  for(const j of expandStatements({statements},ctx.report)){
    if(j.concrete.kind!=='Pair'||j.abstract.kind!=='Pair'){
      ctx.report('expected-relation','A judgment requires two complete relation expressions.',j.range);continue;
    }
    expanded.push({...j,kind:'Judgment'});
  }
  if(syntax==='core')for(const node of flat)if(node.kind==='Prefix'||(node.kind==='Expression'&&(node.leading||node.leadingDot||node.trailing||node.operators.length!==1))){
    ctx.report('non-core-syntax','Chains, blocks and shorthand require sugar syntax.',node.range);
  }
  const core=[...expanded,...topics,...memberships,...attributions].sort((a,b)=>a.range.start.offset-b.range.start.offset);
  return {kind:'Document',source,syntax,statements,topics,memberships,attributions,core,expanded,diagnostics:ctx.diagnostics};
}
