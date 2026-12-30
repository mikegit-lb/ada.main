import { getCourseForPage } from '@/lib/learner-course';
import { DEFAULT_COURSE_ID } from '@/lib/course-navigation';
import { notFound } from 'next/navigation';
import Practice from './Practice';

export default async function Page({ searchParams }: { searchParams: Promise<{ courseId?: string; lesson?: string; skill?: string }> }) {
  const { courseId, lesson, skill } = await searchParams;
  if (courseId !== undefined && courseId !== DEFAULT_COURSE_ID) notFound();
  const { studentId } = await getCourseForPage(DEFAULT_COURSE_ID);
  return <Practice key={lesson+'–'+skill} studentId={studentId} initialUnit={Number(lesson)-1} initialStep={Number(skill)-1} />;
}
