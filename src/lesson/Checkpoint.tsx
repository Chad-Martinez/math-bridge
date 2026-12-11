import { useEffect, useRef, useState } from 'react';
import seed from './checkpoint.json';
import { emptyItem, expression, initialState, matches, parseInteger, parseTuple, type LessonState } from './model';
import type { PracticeRun } from './Lesson';

type Props = { run:PracticeRun; save:(run:PracticeRun,state:LessonState,complete:boolean,operationId:string)=>Promise<PracticeRun>; onExit:()=>void };
export function Checkpoint({run:initial,save,onExit}:Props) {
 const [run,setRun]=useState(initial);
 const [state,setState]=useState(initial.state || initialState());
 const [status,setStatus]=useState('Saved');
 const [busy,setBusy]=useState(false);
 const [errors,setErrors]=useState<string[]>([]);
 const heading=useRef<HTMLHeadingElement>(null);
 const pending=useRef<{state:LessonState;complete:boolean}|null>(null);
 const operation=useRef<{payload:string;id:string}|null>(null);
 const stateRef=useRef(state);stateRef.current=state;
 useEffect(()=>{heading.current?.focus()},[state.stage]);
 useEffect(()=>{const warn=(e:BeforeUnloadEvent)=>{if(JSON.stringify(stateRef.current)!==JSON.stringify(run.state))e.preventDefault()};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn)},[run.state]);
 const item=seed.independentCheck[state.stage-1];
 const current=item && (state.items[item.id]||emptyItem());
 const labels=item?.answerFormat.kind==='coefficients'?['x² coefficient','x coefficient','Constant']:['Answer'];
 async function persist(next:LessonState,complete=false){
  if(busy)return;
  setBusy(true);pending.current={state:next,complete};setStatus('Saving…');
  const payload=JSON.stringify({next,complete});
  if(!operation.current||operation.current.payload!==payload)operation.current={payload,id:crypto.randomUUID()};
  try{const saved=await save(run,next,complete,operation.current.id);operation.current=null;pending.current=null;setRun(saved);setState(saved.state);setStatus('Saved')}
  catch{setStatus('Save failed or this checkpoint changed on another device. Your entries remain visible. Copy them if needed, then return to the dashboard and reopen the latest version.')}
  finally{setBusy(false)}
 }
 function setDraft(index:number,value:string){if(!item)return;const draft=[...(state.items[item.id]||emptyItem()).draft];draft[index]=value;setState({...state,items:{...state.items,[item.id]:{...(state.items[item.id]||emptyItem()),draft}}});setStatus('Unsaved changes')}
 function evaluate(){
  const invalid:string[]=[];
  const answers=seed.independentCheck.map(entry=>{const length=entry.answerFormat.kind==='coefficients'?3:1;const draft=(state.items[entry.id]?.draft||[]).slice(0,length);while(draft.length<length)draft.push('');if(draft.every(value=>!value.trim()))return [];if(draft.some(value=>parseInteger(value)===null)){invalid.push(entry.id);return []}return length===3?parseTuple(draft)!:[parseInteger(draft[0])!]});
  setErrors(invalid);
  if(invalid.length){setState({...state,stage:seed.independentCheck.findIndex(entry=>entry.id===invalid[0])+1});return}
  const skipped=answers.filter(answer=>answer.length===0).length;
  if(skipped&&!window.confirm(`Submit with ${skipped} skipped item${skipped===1?'':'s'}?`))return;
  const correct=answers.map((answer,i)=>matches(answer,Array.isArray(seed.independentCheck[i].answer)?seed.independentCheck[i].answer as number[]:[seed.independentCheck[i].answer as number]));
  void persist({...state,stage:7,independent:{answers,correct}},true);
 }
 return <section className="card lesson"><button className="link" disabled={busy} onClick={()=>{if(JSON.stringify(state)!==JSON.stringify(run.state)&&!window.confirm('You have unsaved changes. Return to the dashboard?'))return;onExit()}}>← Dashboard</button><p role="status">{status}</p>{status.startsWith('Save failed')&&<button disabled={busy} onClick={()=>pending.current&&persist(pending.current.state,pending.current.complete)}>Retry save</button>}
 <h1 tabIndex={-1} ref={heading}>{state.stage===0?seed.title:state.stage===7?'Checkpoint results':`Item ${state.stage} of 6`}</h1>
 {state.stage===0&&<><p>{seed.minutes.min}–{seed.minutes.max} minutes</p><p>{seed.objective}</p><p>{seed.introduction}</p><p>Finishing the week’s practice first is recommended.</p><button disabled={busy} onClick={()=>persist({...state,stage:1})}>Start checkpoint →</button></>}
 {item&&current&&!state.independent&&<><h2>{item.prompt}</h2>{item.answerFormat.kind==='coefficients'&&<p>Enter 0 for a term that is missing. Leave all three fields blank to skip.</p>}<fieldset disabled={busy}><legend className="sr-only">Answer for {item.prompt}</legend><div className="coefficient-fields">{labels.map((label,i)=><label key={label}>{label}<input aria-label={label} value={current.draft[i]||''} onChange={e=>setDraft(i,e.target.value)}/></label>)}</div></fieldset>{errors.includes(item.id)&&<p role="alert" className="error">Enter a signed whole number in every field, or clear all fields to skip.</p>}<div className="actions"><button className="secondary" disabled={busy||state.stage===1} onClick={()=>persist({...state,stage:state.stage-1})}>← Previous</button>{state.stage<6?<button disabled={busy} onClick={()=>persist({...state,stage:state.stage+1})}>Save &amp; next →</button>:<button disabled={busy} onClick={evaluate}>Submit checkpoint</button>}</div></>}
 {state.independent&&<><p>{state.independent.correct.filter(Boolean).length} correct · {state.independent.answers.filter((a,i)=>a.length>0&&!state.independent!.correct[i]).length} incorrect · {state.independent.answers.filter(a=>!a.length).length} skipped</p>{seed.independentCheck.map((entry,i)=>{const answer=state.independent!.answers[i];return <article key={entry.id}><h2>{i+1}. {entry.prompt}</h2><p>{!answer.length?'Skipped':state.independent!.correct[i]?'Correct':'Incorrect'}{answer.length?`: ${entry.answerFormat.kind==='coefficients'?expression(answer):answer[0]}`:''}</p><p>{entry.solution}</p></article>})}<button onClick={onExit}>Return to dashboard</button></>}
 </section>;
}
