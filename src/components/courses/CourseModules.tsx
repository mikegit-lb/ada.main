import { workshops } from '@/content/courses/luna-a1-a2/workshops';
import Link from 'next/link';
import type { CourseManifest } from '@/content/courses/types';

export function CourseModules({ course, isDemo }: { course: CourseManifest; isDemo: boolean }) {
  return <main className="mx-auto max-w-4xl px-5 py-10">
    <Link href="/courses" className="text-indigo-700 underline">All courses</Link>
    <h1 className="mt-4 text-3xl font-bold">{course.titleEn}</h1>
    {course.id === 'luna-a1-a2' && <Link href="/learn/a1" className="mt-5 block rounded-2xl bg-teal-800 p-5 text-white">
      <strong>A1 notebook · Ages 8–10</strong>
      <span className="block">{workshops.length} workshops · Practise five skills and write your own texts</span>
      <span lang="tr">Kelimelerden kendi yazına kadar beş beceriyi birlikte geliştir.</span>
    </Link>}
    <p className="mt-2 text-slate-600">{course.titleTr}{isDemo ? ' · Demo mode' : ''}</p>
    <div className="mt-6 grid gap-4 sm:grid-cols-2">{[...course.modules].sort((a,b) => a.order - b.order).map(module =>
      <Link key={module.id} href={`/learn/${module.topicType}?courseId=${encodeURIComponent(course.id)}`} className="rounded-2xl border bg-white p-5 hover:bg-indigo-50">
        <strong>{module.titleEn}</strong><span className="mt-1 block text-slate-600">{module.titleTr} · {module.topicIds.length} topics</span>
      </Link>)}</div>
  </main>;
}
