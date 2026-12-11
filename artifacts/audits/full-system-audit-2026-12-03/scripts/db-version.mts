import { sql } from 'drizzle-orm';
import { getDb } from '@/db';
const r = await getDb().execute(sql`select version() as version, current_database() as db`);
console.log(r.rows);
