import { describe, expect, it } from 'vitest';
import diagnostic from '../curriculum/diagnostic.json';
import skills from '../curriculum/skills.json';

describe('reconstructed assessment structure', () => {
 it('has 37 uniquely identified questions in seven known skill areas', () => {
  expect(diagnostic.questions).toHaveLength(37);
  expect(new Set(diagnostic.questions.map(q => q.id)).size).toBe(37);
  expect(new Set(diagnostic.questions.map(q => q.skillId))).toEqual(new Set(skills.skills.map(s => s.id)));
 });
 it('references the graph for questions 23 through 27', () => {
  expect(diagnostic.questions.filter(q => 'graphic' in q).map(q => q.order)).toEqual([23,24,25,26,27]);
 });
});
