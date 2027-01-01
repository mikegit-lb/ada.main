import { it, expect, vi } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import * as database from '@/db';
import * as session from '@/lib/auth/session';
import { registerParentAccount } from '@/lib/auth/pairing-service';
import { createStudentForGuardian } from '@/lib/dashboard-service';
import { GET, PUT } from '@/app/api/notebook/route';

it('saves a private page, detects conflicts and shares counts only with linked adults', async () => {
  const client = await PGlite.create();
  try {
    const connection = drizzle({client});
    await migrate(connection, { migrationsFolder: 'drizzle' });
    const db = connection as unknown as database.DbClient;
    vi.spyOn(database, 'getDb').mockReturnValue(db);
    const { user } = await registerParentAccount(db, {displayName:'Parent', email:'test@example.org',password:'Password123!'});
    const adult = { kind:'adult' as const, ...user, userId:user.id };
    const { studentId } = await createStudentForGuardian(db, adult, { displayName:'Ada', pin:'1234' });
    const actor = vi.spyOn(session,'getCurrentActor').mockResolvedValue({kind:'student',studentId,displayName:'Ada',studentCode:'ABC'});
    const url = 'https://example.org/api/notebook';
    const headers = {'X-Luna-Student-Id':studentId};
    const save = (revision:number, workshop='hello-new-friend') => PUT(new Request(url, {method:'PUT',headers,body:JSON.stringify({workshop,revision,done:[0,4],draft:'My private page'})}));
    expect((await save(0,'unknown')).status).toBe(400);
    expect((await save(0)).status).toBe(200);
    expect((await save(0)).status).toBe(409);
    expect((await save(1)).status).toBe(200);
    expect((await GET(new Request(url))).status).toBe(403);
    expect(await (await GET(new Request(url,{headers}))).json()).toMatchObject([{draft:'My private page',revision:2}]);
    actor.mockResolvedValue(adult);
    const read = () => GET(new Request(url+'?studentId='+studentId));
    expect(await (await read()).json()).toEqual({finished:0,total:70,skills:[1,0,0,0,1]});
    actor.mockResolvedValue({...adult,userId:'00000000-0000-4000-8000-000000000000'});
    expect((await read()).status).toBe(403);
  } finally { vi.restoreAllMocks(); await client.close(); }
}, 60000);
