export interface Position {line:number;character:number;offset:number}
export interface Range {start:Position;end:Position}
export interface Diagnostic {code:string;message:string;severity:'error'|'warning';range:Range;uri?:string}
export interface Word {kind:'Reference';name:string;nameRange:Range;range:Range}
export interface Pair {kind:'Pair';sourceTerm:Word;targetTerm:Word;source:string;target:string;range:Range}
export interface Judgment {kind:'Judgment';topic:string|null;concrete:Pair;abstract:Pair;negated:boolean;range:Range}
export interface Statement {kind:string;range:Range;indent:number;blankBefore:boolean;children:Statement[]}
export interface TopicHeader extends Statement {kind:'TopicHeader';name:string;nameRange:Range}
export interface Membership {kind:'Membership';name:string;nameRange:Range;range:Range;pair:Pair}
export type Literal=string|number|boolean;
export type Attributes=Record<string,Literal>;
export interface Attribution extends Statement {
  kind:'Attribution';targetKind:'concept'|'relation'|'domain'|'topic'|'ontology'|'membership';
  target:string;key:string;value:Literal;targetRange:Range;keyRange:Range;valueRange:Range;pair?:Pair;ontology?:string;ontologyRange?:Range
}
export type CoreStatement=Judgment|TopicHeader|Membership|Attribution;
export interface Document {
  kind:'Document';source:string;syntax:'core'|'sugar';statements:Statement[];topics:TopicHeader[];
  memberships:Membership[];attributions:Attribution[];core:CoreStatement[];expanded:Judgment[];diagnostics:Diagnostic[]
}
export interface ParseOptions {syntax?:'core'|'sugar'}
export interface InterpretationOptions extends ParseOptions {uri?:string}
export interface Location {uri:string;range:Range}
export interface Occurrence extends Location {termId:string;explicit:boolean}
export interface ContextTerm {id:string;word:string;reference:string;conceptId:string;definitions:Location[];occurrences:Occurrence[];attributes:Attributes}
export interface Relation {id:string;pair:Pair;label:string;definitions:(Location&{pair:Pair})[];attributes:Attributes}
export interface Group {name:string;parent:string|null;definitions:Location[];attributes:Attributes}
export type Domain=Group;
export interface Ontology extends Group {relationIds:string[];facets:string[];membershipAttributes:Record<string,Attributes>}
export interface InterpretedJudgment extends Judgment {uri:string;domains:string[];topicPath:string[];concreteId:string;abstractId:string;matching:number}
export interface Collision {kind:'contradiction'|'entanglement'|'cycle';relationIds?:string[];concreteId?:string;abstractId?:string;judgments:InterpretedJudgment[];range?:Range;uri?:string}
export interface Interpretation {
  valid:boolean;uri:string;documents:{uri:string;document:Document}[];
  domains:Domain[];topics:Group[];ontologies:Ontology[];attributions:Attribution[];
  judgments:InterpretedJudgment[];terms:ContextTerm[];relations:Relation[];occurrences:Occurrence[];
  collisions:Collision[];diagnostics:Diagnostic[];resolveReference(text:string):ContextTerm|null
}
export interface Expansion {document:Document;statements:CoreStatement[];judgments:Judgment[];diagnostics:Diagnostic[];complete:boolean;text:string|null}
export function parse(source:string,options?:ParseOptions):Document;
export {parse as parseContextDocument};
export function parseReference(source:string):{reference:Word|null;diagnostics:Diagnostic[]};
export function interpret(input:string|Document,options?:InterpretationOptions):Interpretation;
export function expand(input:string|Document,options?:ParseOptions):Expansion;
export function print(document:Document):string;
export function termText(term:Word|Pair):string;
export function contextKey(pair:Pair):string;
export function sourceContext(source:string):{source:string;range(start:number,end?:number):Range;report(code:string,message:string,range:Range,severity?:'error'|'warning'):void;diagnostics:Diagnostic[]};
export const VERSION:'1.0.0';
export function selectDomain(graph:Interpretation,names?:string|string[]|null,options?:{outOfDomains?:boolean}):InterpretedJudgment[];
export function selectTopic(graph:Interpretation,names?:string|string[]|null,options?:{outOfTopics?:boolean}):InterpretedJudgment[];
export function selectOntology(graph:Interpretation,names?:string|string[]|null):InterpretedJudgment[];
