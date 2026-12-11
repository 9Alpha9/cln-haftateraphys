import { sql } from 'drizzle-orm';
import { getDb } from '@/db';
const r=await getDb().execute(sql`delete from sessions where user_id in (select id from users where email like '%@dummy.hafta.test') returning id`);
console.log('revoked dummy sessions',r.rows.length);
