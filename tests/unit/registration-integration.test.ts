import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import type { DbClient } from '@/db';
import { hashToken } from '@/lib/auth/crypto';
import { assertCanAccessStudent } from '@/lib/auth/rbac';
import { linkParent, registerParentAccount, registerTeacherFromInvite } from '@/lib/auth/pairing-service';

describe('registration transactions', () => {
  it('rolls back invite use on account conflict and links a teacher exactly once', async () => {
    const client = await PGlite.create();
    try {
      await client.exec(await readFile('drizzle/0000_hard_penance.sql', 'utf8'));
      const db = drizzle({ client }) as unknown as DbClient;
      const now = new Date('2026-12-29T12:00:00Z');
      const parent = await registerParentAccount(db, { displayName: 'Parent', email: ' PARENT@example.com ', password: 'Password123!' }, now);
      const student = '00000000-0000-4000-8000-000000000001';
      await client.query('INSERT INTO students (id,display_name,student_code,pin_hash) VALUES ($1,$2,$3,$4)', [student, 'Ada', 'ADA-1', 'hash']);
      await client.query("INSERT INTO invite_codes (code,created_by_user_id,student_id,role,expires_at) VALUES ('INVITE-1',$1,$2,'teacher',$3)", [parent.user.id, student, '2027-01-01T00:00:00Z']);
      await expect(registerTeacherFromInvite(db, { displayName: 'Duplicate', email: 'parent@example.com', password: 'Password123!', inviteCode: 'INVITE-1' }, now)).rejects.toMatchObject({ status: 409 });
      expect((await client.query('SELECT used_at FROM invite_codes')).rows).toEqual([{ used_at: null }]);
      const teacher = await registerTeacherFromInvite(db, { displayName: 'Teacher', email: 'teacher@example.com', password: 'Password123!', inviteCode: 'INVITE-1' }, now);
      expect(teacher.user.role).toBe('teacher');
      expect((await client.query('SELECT user_id,student_id,relationship FROM student_guardians')).rows).toEqual([{ user_id: teacher.user.id, student_id: student, relationship: 'teacher' }]);
      expect((await client.query('SELECT count(*)::int AS count FROM sessions')).rows).toEqual([{ count: 2 }]);
      await expect(registerTeacherFromInvite(db, { displayName: 'Other', email: 'other@example.com', password: 'Password123!', inviteCode: 'INVITE-1' }, now)).rejects.toMatchObject({ status: 403 });
    } finally { await client.close(); }
  }, 30000);
});

it('reserves teacher setup and shares only the invited profile with new and existing parents', async () => {
  const client = await PGlite.create();
  const original = process.env.PRIMARY_TEACHER_SETUP;
  try {
    await client.exec(await readFile('drizzle/0000_hard_penance.sql', 'utf8'));
    const db = drizzle({ client }) as unknown as DbClient;
    const input = { displayName: 'Teacher', email: 'owner@example.com', password: 'Password123!', inviteCode: 'private' };
    process.env.PRIMARY_TEACHER_SETUP = hashToken(input.email) + ':' + hashToken(input.inviteCode);
    await expect(registerParentAccount(db, input)).rejects.toMatchObject({ status: 403 });
    await expect(registerTeacherFromInvite(db, { ...input, inviteCode: 'wrong' })).rejects.toMatchObject({ status: 403 });
    await expect(registerTeacherFromInvite(db, { ...input, email: 'other@example.com' })).rejects.toMatchObject({ status: 403 });
    const teacher = await registerTeacherFromInvite(db, input);
    await expect(registerTeacherFromInvite(db, input)).rejects.toMatchObject({ status: 409 });
    const id = '00000000-0000-4000-8000-000000000001';
    await client.query("INSERT INTO students (id,display_name,student_code,pin_hash) VALUES ($1,'Ada','ADA-1','hash')", [id]);
    await client.query("INSERT INTO student_guardians (user_id,student_id,relationship) VALUES ($1,$2,'teacher')", [teacher.user.id,id]);
    for (const code of ['first','second']) {
      await client.query("INSERT INTO invite_codes (code,created_by_user_id,student_id,role,expires_at) VALUES ($1,$2,$3,'parent',now()+interval '1 day')", [code,teacher.user.id,id]);
    }
    const parent = await registerParentAccount(db, { ...input, email: 'family@example.com', inviteCode: 'first' });
    const other = await registerParentAccount(db, { ...input, email: 'second@example.com', inviteCode: undefined });
    const actor = (account: typeof parent) => ({ ...account.user, kind: 'adult' as const, userId: account.user.id });
    await assertCanAccessStudent(db, actor(teacher), id);
    await assertCanAccessStudent(db, actor(parent), id);
    await expect(assertCanAccessStudent(db, actor(other), id)).rejects.toMatchObject({ status: 403 });
    await expect(linkParent(db, actor(other), 'first')).rejects.toMatchObject({ status: 403 });
    await linkParent(db, actor(other), 'second');
    await assertCanAccessStudent(db, actor(other), id);
  } finally {
    if (original === undefined) delete process.env.PRIMARY_TEACHER_SETUP;
    else process.env.PRIMARY_TEACHER_SETUP = original;
    await client.close();
  }
}, 30000);
