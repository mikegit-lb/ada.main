import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db';
import { notebookPages as pages } from '@/db/schema';
import { workshops } from '@/content/courses/luna-a1-a2/workshops';
import { DEFAULT_COURSE_ID as courseId } from '@/lib/course-navigation';
import { assertStudentEnrolled } from '@/lib/courseware-service';
import { getCurrentActor } from '@/lib/auth/session';
import { AuthError, assertCanAccessStudent, requireStudent, requireAdult } from '@/lib/auth/rbac';

const input = z.object({
  workshop: z.string().refine(value => workshops.some(w => w.id === value)),
  draft: z.string().max(800),
  done: z.array(z.number().int().min(0).max(4)).max(5).refine(a => new Set(a).size === a.length),
  revision: z.number().int().min(0).max(2147483646)
}).strict().refine(row => !row.done.includes(4) || /[a-z]/i.test(row.draft));

function reply(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });
}

async function handle(request: Request, save: boolean) {
  try {
    const db = getDb();
    const actor = await getCurrentActor(db);
    const target = new URL(request.url).searchParams.get('studentId');
    const adult = !save && target !== null;
    const studentId = adult ? target : requireStudent(actor).studentId;
    if (adult) {
      await assertCanAccessStudent(db, requireAdult(actor), studentId);
    } else if (request.headers.get('X-Luna-Student-Id') !== studentId) {
      return reply({ error: 'Student session changed' }, 403);
    }
    await assertStudentEnrolled(db, studentId, courseId);
    const scope = and(eq(pages.studentId, studentId), eq(pages.courseId, courseId));
    if (adult) {
      const rows = await db.select({ done: pages.done }).from(pages).where(scope);
      return reply({ finished: rows.filter(row => row.done.length === 5).length,
        skills: [0,1,2,3,4].map(i => rows.filter(row => row.done.includes(i)).length), total: workshops.length });
    }
    if (!save) return reply(await db.select({ workshop: pages.workshop, draft: pages.draft,
      done: pages.done, revision: pages.revision }).from(pages).where(scope));
    const parsed = input.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return reply({ error: 'Invalid notebook page' }, 400);
    const { workshop, draft, done, revision } = parsed.data;
    const values = { draft, done, revision: revision + 1 };
    const result = revision === 0
      ? await db.insert(pages).values({ studentId, courseId, workshop, ...values }).onConflictDoNothing().returning()
      : await db.update(pages).set(values).where(and(scope, eq(pages.workshop, workshop), eq(pages.revision, revision))).returning();
    return result.length ? reply({ revision: values.revision }) : reply({ error: 'Newer version available' }, 409);
  } catch (error) {
    if (error instanceof AuthError) return reply({ error: error.message }, error.status);
    return reply({ error: 'Notebook unavailable' }, 500);
  }
}

export function GET(request: Request) { return handle(request, false); }
export function PUT(request: Request) { return handle(request, true); }
