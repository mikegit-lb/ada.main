import { StudentHomeShell } from '@/components/student/HomeHub';

import { getCurrentActor } from '@/lib/auth/session';
import Welcome from './Welcome';

export default async function HomePage() {
  const actor = await getCurrentActor();
  return actor?.kind === 'student' ? <StudentHomeShell /> : <Welcome adult={actor?.kind === 'adult'} />;
}
