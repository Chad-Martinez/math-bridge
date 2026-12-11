import { useEffect, useRef, useState } from 'react';
import { lesson, initialState, emptyItem, expression, matches, parseTuple, parseInteger, type LessonContent, type Activity, type ItemState, type LessonState } from './model';

export type PracticeRun = { id:string; version:number; state:LessonState; completed_at:string|null; lesson_id?:string; content_version?:number };
type Props = { run:PracticeRun; save:(run:PracticeRun,state:LessonState,complete:boolean,operationId:string)=>Promise<PracticeRun>; onExit:()=>void; content?:LessonContent };

export function Lesson({run:initial,save,onExit,content=lesson}:Props) {
 const isInteger = content.id !== lesson.id;
 const labels = isInteger ? [content.id.includes('evaluate-functions') ? 'Function output' : 'Value of x'] : ['x² coefficient','x coefficient','Constant'];
 const format = (values:number[]) => isInteger ? `${content.id.includes('evaluate-functions') ? 'Output' : 'x'} = ${values[0] < 0 ? '−'+Math.abs(values[0]) : values[0]}` : expression(values);
 const [run,setRun]=useState(initial);
 const [state,setState]=useState(initial.state || initialState());
 const [status,setStatus]=useState('Saved');
 const [busy,setBusy]=useState(false);
 const [errors,setErrors]=useState<Record<string,boolean>>({});
 const heading=useRef<HTMLHeadingElement>(null);
 const inFlight=useRef(false);
 const operation=useRef<{payload:string;id:string}|null>(null);
 const stateRef=useRef(state);
 stateRef.current=state;
 useEffect(()=>{heading.current?.focus()},[state.stage]);
 useEffect(()=>{const warn=(e:BeforeUnloadEvent)=>{if(JSON.stringify(stateRef.current)!==JSON.stringify(run.state))e.preventDefault()};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn)},[run.state]);
 const item=(id:string)=>state.items[id] || emptyItem();
 const update=(id:string,patch:Partial<ItemState>)=>setState(current=>({...current,items:{...current.items,[id]:{...(current.items[id]||emptyItem()),...patch}}}));
 async function persist(next:LessonState,complete=false) {
  if(inFlight.current)return false;
  inFlight.current=true;setBusy(true);setStatus('Saving…');setState(next);
  const payload=JSON.stringify({next,complete});
  if(!operation.current || operation.current.payload!==payload) operation.current={payload,id:crypto.randomUUID()};
  try {const saved=await save(run,next,complete,operation.current.id);operation.current=null;setRun(saved);setState(saved.state);setStatus('Saved');return true}
  catch {setStatus('Save failed or this lesson changed on another device. Your work is still visible. Copy your entries if needed, then return to the dashboard and reopen the latest version.');return false}
  finally {inFlight.current=false;setBusy(false)}
 }
 const stage=state.stage;
 const guided=content.guidedPractice[stage-2];
 const checking=stage===6;
 function setDraft(id:string,index:number,value:string) {const draft=[...item(id).draft];draft[index]=value;update(id,{draft});setStatus('Unsaved changes')}
 function fields(activity:Activity) {const current=item(activity.id);return <fieldset disabled={busy || (checking && !!state.independent)}><legend className="sr-only">{isInteger?'Answer':'Coefficients'} for {activity.prompt}</legend><div className="coefficient-fields">{labels.map((label,i)=><label key={label}>{label}<input aria-label={label} inputMode="text" value={current.draft[i]||''} aria-invalid={!!errors[activity.id+'-'+i]} aria-describedby={errors[activity.id+'-'+i]?activity.id+'-'+i+'-error':undefined} onChange={e=>setDraft(activity.id,i,e.target.value)} />{errors[activity.id+'-'+i]&&<span id={activity.id+'-'+i+'-error'} className="error" role="alert">Enter a signed whole number.</span>}</label>)}</div></fieldset>}
 function validate(activities:Activity[]) {const nextErrors:Record<string,boolean>={};const answers=activities.map(a=>{const draft=item(a.id).draft;labels.forEach((_,i)=>{if(parseInteger(draft[i]||'')===null)nextErrors[a.id+'-'+i]=true});return isInteger ? (parseInteger(draft[0]||'')===null?null:[parseInteger(draft[0])!]) : parseTuple(draft)});setErrors(nextErrors);return answers.every(Boolean)?answers as number[][]:null}
 async function checkGuided(a:Activity) {const tuples=validate([a]);if(!tuples)return;const answer=tuples[0], current=item(a.id), correct=matches(answer,a.coefficients);const next={...state,items:{...state.items,[a.id]:{...current,solution: current.solution || (isInteger && correct),attempts:[...current.attempts,{answer,correct}]}}};await persist(next)}
 async function checkBoth() {const tuples=validate(content.independentCheck);if(!tuples)return;await persist({...state,independent:{answers:tuples,correct:tuples.map((a,i)=>matches(a,content.independentCheck[i].coefficients))}},true)}
 const current=guided && item(guided.id);const last=current?.attempts.at(-1);
 return <section className="card lesson"><button className="link" disabled={busy} onClick={()=>{if(JSON.stringify(state)!==JSON.stringify(run.state)&&!window.confirm('You have unsaved changes. Return to the dashboard?'))return;onExit()}}>← Dashboard</button><p role="status" aria-live="polite">{status}</p>{status.startsWith('Save failed')&&<button disabled={busy} onClick={()=>persist(state,!!state.independent)}>Retry save</button>}
 {JSON.stringify(state)!==JSON.stringify(run.state)&&!status.startsWith('Save failed')&&<button className="secondary" disabled={busy} onClick={()=>persist(state,!!state.independent)}>Save progress</button>}<h1 tabIndex={-1} ref={heading}>{stage===0?content.title:stage===1?'Worked examples':guided?`Guided practice ${stage-1} of 4`:checking?'Independent check':'Lesson complete'}</h1>
 <details><summary>Spanish vocabulary</summary><dl>{content.glossary.map(term=><div key={term.term}><dt>{term.term} — <span lang="es">{term.spanish}</span></dt><dd>{term.definition}</dd></div>)}</dl></details>
 {stage===0&&<><p>{content.minutes.min}–{content.minutes.max} minutes</p><p>{content.objective}</p><p>{content.introduction}</p><button disabled={busy} onClick={()=>persist({...state,stage:1})}>View examples →</button></>}
 {stage===1&&<>{content.workedExamples.map(example=><article key={example.id}><h2>{example.prompt}</h2><ol>{example.steps.map(step=><li key={step}>{step}</li>)}</ol></article>)}<button disabled={busy} onClick={()=>persist({...state,stage:2})}>Start guided practice →</button></>}
 {guided&&current&&<><h2>{guided.prompt}</h2><p>{content.inputHelp}</p>{fields(guided)}<button disabled={busy} onClick={()=>checkGuided(guided)}>Check answer</button>{current.hints < (guided.hints?.length||0)&&<button className="secondary" disabled={busy} onClick={()=>persist({...state,items:{...state.items,[guided.id]:{...current,hints:current.hints+1}}})}>Show hint {current.hints+1}</button>}<div aria-live="polite">{guided.hints?.slice(0,current.hints).map(h=><p key={h}>{h}</p>)}{last&&<p>{last.correct?`Correct. ${format(last.answer)}`:(guided.feedback?.match.find(m=>matches(m.coefficients,last.answer))?.message || guided.feedback?.default)}</p>}{current.solution&&<p>{guided.solution}</p>}</div>{!current.solution&&(current.attempts.filter(a=>!a.correct).length>=2||last?.correct)&&<button className="secondary" disabled={busy} onClick={()=>persist({...state,items:{...state.items,[guided.id]:{...current,solution:true}}})}>Show worked solution</button>}<div className="actions"><button disabled={busy} onClick={()=>persist({...state,stage:stage+1})}>Continue →</button></div></>}
 {checking&&<><p>{content.inputHelp}</p>{content.independentCheck.map((a,i)=><article key={a.id}><h2>{a.prompt}</h2>{fields(a)}{state.independent&&<div aria-live="polite"><p>{state.independent.correct[i]?'Correct':'Review this item'}: {format(state.independent.answers[i])}</p><p>{a.solution}</p></div>}</article>)}{!state.independent?<button disabled={busy} onClick={checkBoth}>Check both answers</button>:<button disabled={busy} onClick={()=>persist({...state,stage:7},true)}>See completion →</button>}</>}
 {stage===7&&<><p>You answered {state.independent?.correct.filter(Boolean).length || 0} of 2 correctly. {state.independent?.correct.every(Boolean)?'You can revisit the worked examples whenever you like.':'Review the missed item and its worked explanation.'} This check reflects only this session.</p><button onClick={onExit}>Return to dashboard</button></>}
 </section>
}
