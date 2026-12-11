// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import diagnostic from '../curriculum/diagnostic.json';

const state = vi.hoisted(() => ({ attempt: null as any, failed: false }));
vi.mock('@supabase/supabase-js', () => ({ createClient: () => ({
 auth: { getSession: async () => ({data:{session:{user:{id:'u1'}}}}), onAuthStateChange: () => ({data:{subscription:{unsubscribe(){}}}}), signOut: async()=>({}) },
 from: (table:string) => table === 'practice_runs' ? {select:()=>({order:async()=>({data:[],error:null})})} : table === 'attempts' ? {select:()=>({order:async()=>({data:state.attempt?[state.attempt]:[],error:null})})} : {select:()=>({eq:()=>({order:async()=>({data:[],error:null})})})},
 rpc: async (name:string,args:any) => {
  if(name==='start_attempt') {state.attempt={id:'attempt-1',created_at:new Date().toISOString(),submitted_at:null,version:0,assessment:diagnostic,responses:{}};return {data:state.attempt,error:null}}
  if(name==='save_response') {if(state.failed)return {data:null,error:{message:'conflict'}};state.attempt={...state.attempt,version:state.attempt.version+1,responses:{...state.attempt.responses,[args.question]:args.response}};return {data:state.attempt,error:null}}
  state.attempt={...state.attempt,submitted_at:new Date().toISOString()};return {data:state.attempt,error:null};
 }
}) }));
vi.stubEnv('VITE_SUPABASE_URL','https://example.test'); vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY','test');
const { App } = await import('./main');
describe('learner workflow', () => {
 beforeEach(()=>{cleanup();state.attempt=null;state.failed=false;vi.spyOn(window,'confirm').mockReturnValue(true)});
 it('saves an answer, reviews, and submits without grading it', async () => {
  render(<App/>); fireEvent.click(await screen.findByRole('button',{name:/start a new attempt/i}));
  fireEvent.change(await screen.findByLabelText('Your answer'),{target:{value:'19/12'}});
  fireEvent.click(screen.getByRole('button',{name:/save & next/i}));
  await screen.findByText(/Simplify: 5x²/);
  expect(state.attempt.responses['MB-DIAG-001'].answer).toBe('19/12');
  fireEvent.click(screen.getByRole('button',{name:/review all questions/i}));
  await screen.findByText('Review your answers');
  expect(screen.getByText(/answered 1 of 37/i)).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:'Submit attempt'}));
  await screen.findByText(/no score is available yet/i);
  expect(screen.getAllByText('Pending review').length).toBeGreaterThan(0);
 });
 it('keeps an unsaved answer visible when a save fails', async () => {
  render(<App/>);fireEvent.click(await screen.findByRole('button',{name:/start a new attempt/i}));
  const answer=await screen.findByLabelText('Your answer') as HTMLTextAreaElement;
  fireEvent.change(answer,{target:{value:'my work'}});state.failed=true;
  fireEvent.click(screen.getByRole('button',{name:/save & next/i}));
  await waitFor(()=>expect(screen.getByText(/Save failed or this attempt changed/)).toBeTruthy());
  expect(answer.value).toBe('my work');expect(screen.getByRole('button',{name:'Retry save'})).toBeTruthy();
 });
});
