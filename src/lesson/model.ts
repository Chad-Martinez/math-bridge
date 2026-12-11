import seed from './content.json';

export type Tuple = [number, number, number];
export type Activity = { id: string; prompt: string; coefficients: number[]; solution: string; hints?: string[]; feedback?: { default: string; match: { coefficients: number[]; message: string }[] } };
export type LessonContent = { schemaVersion: number; id: string; contentVersion: number; title: string; objective: string; introduction: string; inputHelp: string; minutes: {min:number;max:number}; glossary: {term:string;spanish:string;definition:string}[]; workedExamples: {id:string;prompt:string;steps:string[]}[]; guidedPractice: Activity[]; independentCheck: Activity[] };
export const lesson: LessonContent = seed;
export type ItemState = { draft: string[]; attempts: {answer: Tuple; correct: boolean}[]; hints: number; solution: boolean };
export type LessonState = { stage: number; items: Record<string, ItemState>; independent: {answers: Tuple[]; correct: boolean[]} | null };
export const initialState = (): LessonState => ({stage:0,items:{},independent:null});
export const emptyItem = (): ItemState => ({draft:['','',''],attempts:[],hints:0,solution:false});
export function parseTuple(input: string[]): Tuple | null {
 if(input.length !== 3 || input.some(x => !/^[+-]?\d+$/.test(x.trim().replace(/−/g,'-')))) return null;
 const values = input.map(x => Number(x.trim().replace(/−/g,'-')));
 return values.every(Number.isSafeInteger) ? values as Tuple : null;
}
export const matches = (a:number[],b:number[]) => a.length === b.length && a.every((n,i)=>n===b[i]);
export function expression(values:number[]) {
 const terms = values.map((n,i)=>({n,variable:['x²','x',''][i]})).filter(t=>t.n !== 0);
 if(!terms.length) return '0';
 return terms.map(({n,variable},i)=>{const coefficient=Math.abs(n);const magnitude=variable && coefficient===1?'':String(coefficient);return `${i===0?(n<0?'−':''):(n<0?' − ':' + ')}${magnitude}${variable}`}).join('');
}
