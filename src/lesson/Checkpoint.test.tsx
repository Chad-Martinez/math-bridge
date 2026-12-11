// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Checkpoint } from './Checkpoint';
import { initialState } from './model';
import type { PracticeRun } from './Lesson';
afterEach(cleanup);
it('validates partial fields and saves correct, incorrect and skipped answers together',async()=>{
 let stored:PracticeRun={id:'checkpoint',version:0,state:{...initialState(),stage:2},completed_at:null};
 const save=vi.fn(async (_:PracticeRun,state:PracticeRun['state'],complete:boolean)=>stored={...stored,version:stored.version+1,state,completed_at:complete?'now':null});
 vi.spyOn(window,'confirm').mockReturnValue(true);
 const {unmount}=render(<Checkpoint run={stored} save={save} onExit={()=>{}}/>);
 fireEvent.change(screen.getByLabelText('Constant'),{target:{value:'7'}});
 for(let i=2;i<6;i++){fireEvent.click(screen.getByText('Save & next →'));await screen.findByText(`Item ${i+1} of 6`)}
 fireEvent.click(screen.getByText('Submit checkpoint'));await screen.findByText('Item 2 of 6');expect(screen.getByRole('alert').textContent).toMatch(/every field/);expect(stored.state.independent).toBeNull();
 fireEvent.change(screen.getByLabelText('x² coefficient'),{target:{value:'0'}});fireEvent.change(screen.getByLabelText('x coefficient'),{target:{value:'0'}});
 for(let i=2;i<6;i++){fireEvent.click(screen.getByText('Save & next →'));await screen.findByText(`Item ${i+1} of 6`)}
 fireEvent.change(screen.getByLabelText('Answer'),{target:{value:'1'}});fireEvent.click(screen.getByText('Submit checkpoint'));
 await waitFor(()=>expect(screen.getByText('1 correct · 1 incorrect · 4 skipped')).toBeTruthy());expect(stored.completed_at).toBeTruthy();expect(stored.state.independent?.answers[1]).toEqual([0,0,7]);unmount();
});
it('does not reveal feedback when submission fails',async()=>{
 const state={...initialState(),stage:6};const save=vi.fn().mockRejectedValue(Error('offline'));vi.spyOn(window,'confirm').mockReturnValue(true);
 render(<Checkpoint run={{id:'x',version:0,state,completed_at:null}} save={save} onExit={()=>{}}/>);fireEvent.click(screen.getByText('Submit checkpoint'));
 await screen.findByText(/Save failed/);expect(screen.queryByText('Checkpoint results')).toBeNull();expect(screen.getByText('Item 6 of 6')).toBeTruthy();
});
