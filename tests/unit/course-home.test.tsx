import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { CourseHome } from '@/components/student/CourseHome';
import { workshops } from '@/content/courses/luna-a1-a2/workshops';
import { courseStorageKey, DEFAULT_COURSE_ID } from '@/lib/course-navigation';

afterEach(()=>{cleanup();vi.unstubAllGlobals();});

it('resumes the first unfinished skill in the last lesson for this learner only', async ()=>{
  const key = courseStorageKey('a1-workshops-v1',DEFAULT_COURSE_ID,'ada');
  const saved = new Map([
    [key+':lesson','10'],
    [key, JSON.stringify({[workshops[10]!.id]:{done:[0,1,3],synced:false}})]
  ]);
  vi.stubGlobal('localStorage',{getItem:(name:string)=>saved.get(name)??null});
  vi.stubGlobal('fetch',vi.fn(async()=>({ok:true,json:async()=>[]})));
  render(<CourseHome studentId="ada"/>);
  expect((await screen.findByRole('link',{name:/Continue/})).getAttribute('href')).toBe('/learn/a1?lesson=11&skill=3');
  cleanup();
  render(<CourseHome studentId="other"/>);
  await waitFor(()=>expect(screen.queryByRole('status')).toBeNull());
  expect(screen.getByRole('link',{name:/Start lesson/}).getAttribute('href')).toBe('/learn/a1?lesson=1&skill=1');
});

it('uses account completion to move to the next unit on a new device',async()=>{
  vi.stubGlobal('localStorage',{getItem:()=>null});
  vi.stubGlobal('fetch',vi.fn(async()=>({ok:true,json:async()=>workshops.slice(0,5).map(w=>({workshop:w.id,done:[0,1,2,3,4]}))})));
  render(<CourseHome studentId="ada"/>);
  expect((await screen.findByRole('link',{name:/Continue/})).getAttribute('href')).toBe('/learn/a1?lesson=6&skill=1');
  expect(screen.getByText('5 / 50 lessons')).toBeTruthy();
});
