import { it, expect, vi, afterEach } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import Welcome from '@/app/Welcome';
import HomePage from '@/app/page';
import { getCurrentActor } from '@/lib/auth/session';
import { StudentHomeShell } from '@/components/student/HomeHub';

vi.mock('@/lib/auth/session', () => ({ getCurrentActor: vi.fn() }));
afterEach(cleanup);

it('directs each role to the right entry point and keeps the demo accessible', () => {
  render(<Welcome adult={false}/>);
  for (const [name,path] of [['Parent','/login'],['Teacher','/login'],['Student','/play-login']]) {
    expect(screen.getByRole('link',{name:new RegExp('^'+name+' sign in')}).getAttribute('href')).toBe(path);
    expect(document.querySelector('a[href="/signup/'+name.toLowerCase()+'"]')).toBeTruthy();
  }
  expect(screen.getByText(/Try a lesson/).getAttribute('href')).toBe('/learn/a1');
  expect(screen.getByText(/70 konu var/).lang).toBe('tr');
});

it('returns the learner hub after a student signs in', async () => {
  vi.mocked(getCurrentActor).mockResolvedValue({kind:'student',studentId:'test',displayName:'Ada',studentCode:'code'});
  expect((await HomePage()).type).toBe(StudentHomeShell);
});
