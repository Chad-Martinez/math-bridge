// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Lesson, type PracticeRun } from './Lesson';
import { emptyItem, initialState, lesson, parseTuple, expression } from './model';
afterEach(cleanup);
it('validates signed whole coefficients and renders simplified expressions',()=>{expect(parseTuple(['−2','6','7'])).toEqual([-2,6,7]);expect(parseTuple(['','0','0'])).toBeNull();expect(expression([10,0,0])).toBe('10x²');expect(expression([0,0,0])).toBe('0')});
it('records guided answers and independent answers only when complete',async()=>{
 let stored:PracticeRun={id:'test',version:0,state:{...initialState(),stage:2},completed_at:null};
 const save=vi.fn(async (_:PracticeRun,state:PracticeRun['state'],complete:boolean)=>{stored={...stored,version:stored.version+1,state,completed_at:complete?'now':null};return stored});
 const {unmount}=render(<Lesson run={stored} save={save} onExit={()=>{}}/>);
 fireEvent.click(screen.getByText('Check answer'));expect(screen.getAllByText('Enter a signed whole number.')).toHaveLength(3);expect(save).not.toHaveBeenCalled();
 for(const [label,value] of [['x² coefficient','10'],['x coefficient','0'],['Constant','0']])fireEvent.change(screen.getByLabelText(label),{target:{value}});
 fireEvent.click(screen.getByText('Check answer'));await screen.findByText('Correct. 10x²');
 fireEvent.click(screen.getByText('Show hint 1'));await screen.findByText(lesson.guidedPractice[0].hints![0]);
 unmount();render(<Lesson run={stored} save={save} onExit={()=>{}}/>);expect(screen.getByText(lesson.guidedPractice[0].hints![0])).toBeTruthy();
 cleanup();stored={...stored,state:{...stored.state,stage:4,items:{'guided-03':{...emptyItem(),draft:['2','6','7']}}}};render(<Lesson run={stored} save={save} onExit={()=>{}}/>);fireEvent.click(screen.getByText('Check answer'));await screen.findByText(/coefficient is negative/);
 cleanup();stored={...stored,state:{...initialState(),stage:6}};render(<Lesson run={stored} save={save} onExit={()=>{}}/>);
 const inputs=screen.getAllByLabelText('x² coefficient');fireEvent.change(inputs[0],{target:{value:'6'}});fireEvent.click(screen.getByText('Check both answers'));expect(screen.queryByText(/Review this item/)).toBeNull();expect(stored.state.independent).toBeNull();
 for(const [index,values] of [[0,['6','-4','4']],[1,['0','−3','-5']]] as const){for(const [i,label] of ['x² coefficient','x coefficient','Constant'].entries())fireEvent.change(screen.getAllByLabelText(label)[index],{target:{value:values[i]}})}
 fireEvent.click(screen.getByText('Check both answers'));await waitFor(()=>expect(stored.state.independent?.correct).toEqual([true,true]));expect(stored.completed_at).toBeTruthy();
});

it('handles signed linear answers, targeted feedback and paired checks',async()=>{
 const {linearLesson}=await import('./model');
 let stored:PracticeRun={id:'linear',version:0,state:{...initialState(),stage:3},completed_at:null};
 const save=vi.fn(async (_:PracticeRun,state:PracticeRun['state'],complete:boolean)=>stored={...stored,version:stored.version+1,state,completed_at:complete?'now':null});
 render(<Lesson run={stored} content={linearLesson} save={save} onExit={()=>{}}/>);
 const input=screen.getByLabelText('Value of x');
 fireEvent.change(input,{target:{value:'-'}});fireEvent.click(screen.getByText('Check answer'));expect(save).not.toHaveBeenCalled();
 fireEvent.change(input,{target:{value:'5'}});fireEvent.click(screen.getByText('Check answer'));await screen.findByText(/20 divided by −4 is negative/);
 fireEvent.change(input,{target:{value:'−5'}});fireEvent.click(screen.getByText('Check answer'));await screen.findByText('Correct. x = −5');expect(screen.getByText(linearLesson.guidedPractice[1].solution)).toBeTruthy();
 cleanup();stored={...stored,state:{...initialState(),stage:5}};render(<Lesson run={stored} content={linearLesson} save={save} onExit={()=>{}}/>);
 fireEvent.change(screen.getByLabelText('Value of x'),{target:{value:'1'}});fireEvent.click(screen.getByText('Check answer'));await screen.findByText(/constant is positive/);
 fireEvent.change(screen.getByLabelText('Value of x'),{target:{value:'5'}});fireEvent.click(screen.getByText('Check answer'));await screen.findByText('Correct. x = 5');
 cleanup();stored={...stored,state:{...initialState(),stage:6}};render(<Lesson run={stored} content={linearLesson} save={save} onExit={()=>{}}/>);
 const fields=screen.getAllByLabelText('Value of x');fireEvent.change(fields[0],{target:{value:'-6'}});fireEvent.click(screen.getByText('Check both answers'));expect(stored.state.independent).toBeNull();
 fireEvent.change(fields[1],{target:{value:'+9'}});fireEvent.click(screen.getByText('Check both answers'));await waitFor(()=>expect(stored.state.independent?.correct).toEqual([true,true]));
});

it('checks function output and explains squaring a negative input',async()=>{
 const {functionLesson}=await import('./model');
 let stored:PracticeRun={id:'functions',version:0,state:{...initialState(),stage:4},completed_at:null};
 const save=vi.fn(async (_:PracticeRun,state:PracticeRun['state'],complete:boolean)=>stored={...stored,version:stored.version+1,state,completed_at:complete?'now':null});
 render(<Lesson run={stored} content={functionLesson} save={save} onExit={()=>{}}/>);
 const input=screen.getByLabelText('Function output');
 fireEvent.change(input,{target:{value:'1.3'}});fireEvent.click(screen.getByText('Check answer'));expect(save).not.toHaveBeenCalled();
 fireEvent.change(input,{target:{value:'−19'}});fireEvent.click(screen.getByText('Check answer'));await screen.findByText(/is positive because/);
 fireEvent.change(input,{target:{value:'12'}});fireEvent.click(screen.getByText('Check answer'));await screen.findByText(/Use parentheses around the input before squaring/);
 fireEvent.change(input,{target:{value:'+13'}});fireEvent.click(screen.getByText('Check answer'));await screen.findByText('Correct. Output = 13');
});
