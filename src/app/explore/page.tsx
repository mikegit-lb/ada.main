import { StudentHomeShell } from '@/components/student/HomeHub';
import { getCurrentActor } from '@/lib/auth/session';
import { redirect } from 'next/navigation';

export default async function Explore({searchParams}: {searchParams: Promise<{tab?:string}>}) {
  const actor = await getCurrentActor();
  if (actor?.kind === 'adult') redirect('/dashboard');
  return <StudentHomeShell studentId={actor?.studentId} name={actor?.displayName} tab={(await searchParams).tab}/>;
}
