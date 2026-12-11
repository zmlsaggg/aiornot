;(function(root,factory){const api=factory();if(typeof module!=="undefined"&&module.exports)module.exports=api;if(root)root.CodeSignalAnalyzer=api;})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
const KEYWORDS=new Set(("const let var function return if else for while do switch case break continue try catch finally throw new class extends new this super import from export default async await yield typeof instanceof in of void delete true false null undefined NaN Infinity def lambda pass raise with as elif except finally global nonlocal and or not is None True False public private protected static final void int long short byte float double boolean char String var new class interface implements extends package import return if else for while do switch case break continue try catch finally throw async await func let mut fn pub use mod impl match loop self struct enum trait go package defer select chan map range type struct interface").split(" "));
const GENERIC=new Set("data result response item value temp helper utils config options params context payload output input handler callback error message status type name id count index".split(" "));
function detectLanguage(s){const tests=[["Python",/\b(def |elif |self\.|import \w+|print\()/],["TypeScript",/\b(interface |type \w+\s*=|as const|:\s*(string|number|boolean)\b)/],["JavaScript",/\b(const |let |function |=>|console\.)/],["Rust",/\b(fn |let mut |impl |pub fn |println!)/],["Go",/\b(func |package main|fmt\.)/],["Java",/\b(public class|private static|System\.out)/],["C/C++",/\b(#include|std::|int main\s*\()/],["PHP",/<\?php|\$this->/]];for(const [name,re] of tests)if(re.test(s))return name;return "Unknown"}
function stripCommentsAndStrings(source){return source.replace(/\/\*[\s\S]*?\*\//g," ").replace(/\/\/[^\n]*/g," ").replace(/#[^\n]*/g," ").replace(/(["'`])(?:\\.|(?!\1)[^\\])*?\1/g," STR ")}
function analyzeCode(source,options={}){
 if(typeof source!=="string")throw new TypeError("Source must be a string");
 const maxChars=options.maxChars||100000;if(source.length>maxChars)throw new RangeError("Source exceeds "+maxChars+" characters");
 const trimmed=source.trim();if(trimmed.length<80)return {score:null,confidence:"low",language:detectLanguage(source),lines:source.split(/\r?\n/).length,tokens:0,signals:[{title:"Not enough source",detail:"Paste at least 80 characters. A larger sample gives more useful context.",points:0}],summary:"Insufficient sample"};
 const lines=source.split(/\r?\n/),codeLines=lines.filter(x=>x.trim()&&!/^\s*(\/\/|#|\/\*|\*|\*\/)/.test(x)),clean=stripCommentsAndStrings(source),identifiers=(clean.match(/[A-Za-z_$][\w$]*/g)||[]),meaningful=identifiers.filter(x=>!KEYWORDS.has(x.toLowerCase())),generic=meaningful.filter(x=>GENERIC.has(x)).length;
 const comments=lines.filter(x=>/^\s*(\/\/|#|\/\*|\*|\*\/)/.test(x)),commentText=comments.join("\n"),boilerplate=(commentText.match(/\b(the following|this function|this method|initialize|initialise|processes? the|returns? the|retrieves? the|handles? the|in order to)\b/gi)||[]).length;
 const longComments=comments.filter(x=>x.trim().length>110).length,duplicateLines=codeLines.length-new Set(codeLines.map(x=>x.trim()).filter(Boolean)).size;
 const lengths=codeLines.map(x=>x.trim().length),mean=lengths.reduce((a,b)=>a+b,0)/Math.max(1,lengths.length),variance=lengths.reduce((a,b)=>a+(b-mean)**2,0)/Math.max(1,lengths.length),cv=mean?Math.sqrt(variance)/mean:0;
 const todo=(source.match(/\b(TODO|FIXME|PLACEHOLDER)\b/gi)||[]).length,tokenCount=meaningful.length;
 const signals=[],add=(title,detail,points)=>signals.push({title,detail,points});
 if(tokenCount>=25&&generic/tokenCount>.24)add("Generic identifier concentration",Math.round(generic/tokenCount*100)+"% of identifiers use highly generic names.",Math.min(14,Math.round((generic/tokenCount-.2)*45)));
 if(boilerplate>=2)add("Narrative comment phrasing",boilerplate+" explanatory phrases appear in comments.",Math.min(12,boilerplate*3));
 if(longComments>=2)add("Extended comment blocks",longComments+" comment lines exceed 110 characters.",Math.min(8,longComments*3));
 if(codeLines.length>=20&&cv<.38)add("Highly regular line lengths","Code line lengths have unusually low variation.",6);
 if(duplicateLines>=3)add("Repeated source lines",duplicateLines+" repeated non-empty code lines were found.",Math.min(10,duplicateLines*2));
 if(todo)add("Unresolved markers",todo+" TODO/FIXME/placeholder markers appear in the source.",Math.min(4,todo*2));
 if(comments.length>=8&&comments.length/Math.max(1,lines.length)>.35)add("Comment-heavy source","Comments occupy more than 35% of the lines.",5);
 if(!signals.length)add("No strong heuristic signals","The current rule set found few patterns. This is not evidence of human authorship.",0);
 const score=Math.min(100,signals.reduce((n,s)=>n+s.points,0)),confidence=lines.length<20||tokenCount<35?"low":lines.length<60||tokenCount<100?"medium":"moderate";
 return {score,confidence,language:detectLanguage(source),lines:lines.length,tokens:tokenCount,signals,summary:signals.filter(s=>s.points>0).length+" scored patterns; this is not an authorship probability."};
}
return {analyzeCode,detectLanguage};
});