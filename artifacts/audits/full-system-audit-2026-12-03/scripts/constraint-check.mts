import { sql } from 'drizzle-orm';
import { getDb } from '@/db';
const db=getDb();
const c=await db.execute(sql`select conname from pg_constraint where conrelid='appointments'::regclass`);
const i=await db.execute(sql`select indexname from pg_indexes where tablename='therapy_progress_records' and indexname='therapy_progress_one_active_amendment_idx'`);
const h=await db.execute(sql`select hash from drizzle.__drizzle_migrations order by created_at desc limit 3`);
console.log(c.rows,i.rows,h.rows);
