import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import Practice from '@/app/learn/a1/Practice';
import { workshops } from '@/content/courses/luna-a1-a2/workshops';

vi.mock('@/components/student/StudentPreferencesContext', () => ({ useStudentPreferences: () => ({ speak: vi.fn() }) }));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('has unique storage keys, complete word pairs and distinct answers throughout', () => {
  expect(new Set(workshops.map(w => w.id)).size).toBe(workshops.length);
  for (const lesson of workshops) {
    expect(lesson.words.length).toBeGreaterThanOrEqual(8);
    for (const [en,tr] of lesson.words) {
      expect(en.trim()).toBeTruthy();
      expect(tr.trim()).toBeTruthy();
    }
    expect(lesson.grammar[0].split('___')).toHaveLength(2);
    for (const [,answer,other] of [lesson.grammar,lesson.reading]) expect(answer).not.toBe(other);
    expect(lesson.story.split(' ').length).toBeGreaterThan(15);
  }
});

it('allows correction and restores writing only for the same learner and workshop', () => {
  const saved = new Map<string,string>();
  vi.stubGlobal('localStorage', { getItem: (key:string) => saved.get(key), setItem: (key:string,value:string) => saved.set(key,value) });
  render(<Practice studentId="one"/>);
  fireEvent.click(screen.getByText('Grammar'));
  fireEvent.click(screen.getByText('is'));
  expect(screen.getByText(/Try again/)).toBeTruthy();
  fireEvent.click(screen.getByText('am'));
  expect(screen.getByText(/Well done/)).toBeTruthy();
  const write = () => {
    fireEvent.click(screen.getByText('Writing'));
    return screen.getByRole('textbox') as HTMLTextAreaElement;
  };
  fireEvent.change(write(), { target: { value: 'I am Pip.' } });
  fireEvent.change(screen.getByRole('combobox'), { target: { value: '1' } });
  expect(write().value).toBe('');
  cleanup();
  render(<Practice studentId="two"/>);
  expect(write().value).toBe('');
  cleanup();
  render(<Practice studentId="one"/>);
  expect(write().value).toBe('I am Pip.');
});

it('has two grammar and reading checks plus extension prompts for every workshop',()=>{
  expect(workshops).toHaveLength(70);
  for(const lesson of workshops){
    expect(lesson.words.length).toBeGreaterThanOrEqual(12);
    expect(lesson.extra[0].split('___')).toHaveLength(2);
    expect(lesson.extra[1]).not.toBe(lesson.extra[2]);
    expect(lesson.fact.slice(1).sort()).toEqual(['False','True']);
    expect(lesson.role).not.toBe(lesson.talk);
    expect(lesson.write).not.toBe(lesson.task);
  }
});

it('requires both checks for new completion and supports sentence building',()=>{
  vi.stubGlobal('localStorage',{getItem:()=>null,setItem:vi.fn()});
  render(<Practice initialUnit={50} initialStep={1}/>);
  fireEvent.click(screen.getByText('waters'));
  expect(screen.queryByText(/Practice finished/)).toBeNull();
  fireEvent.click(screen.getByText('make'));
  expect(screen.getByText(/Try again/)).toBeTruthy();
  fireEvent.click(screen.getByText('makes'));
  expect(screen.getByText(/Practice finished/)).toBeTruthy();
  for(const word of ['Tom','makes','his','bed.']) fireEvent.click(screen.getByRole('button',{name:word}));
  expect(screen.getByText('✓ Tom makes his bed.')).toBeTruthy();
});
