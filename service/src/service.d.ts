import type {HierarchySummary,CursorPosition} from './hierarchy.js';
import type {CompletionProposal} from './completion.js';
import type {Interpretation,Diagnostic,Range,Location,Group} from '@abstractlang/core';
export interface Selection {graph:Interpretation;termIds:string[];range:Range;uri:string;explicit?:boolean;group?:Group;label?:string}
export interface ServiceOptions {languageIds?:Map<string,string>}
export interface LanguageService {graphs:Map<string,Interpretation>;diagnostics:Map<string,Diagnostic[]>;graphFor(uri:string):Interpretation|undefined;at(uri:string,position:number|{line:number;character:number;offset?:number}):Selection|null;locations(item:Selection,options?:{definitions?:boolean;includeDeclaration?:boolean}):Location[];highlights(uri:string,position:number|{line:number;character:number;offset?:number}):Range[];hierarchy(uri:string,position:CursorPosition):HierarchySummary|null;completions(uri:string,position:CursorPosition):CompletionProposal[];hover(item:Selection):string;relationHover(summary:HierarchySummary,uri:string):string}
export function createLanguageService(snapshots?:Map<string,string>,options?:ServiceOptions):LanguageService;

export function createInterpretationService(graphs?:Map<string,Interpretation>):LanguageService;
