import { sql } from 'drizzle-orm';
import { getDb } from '@/db';
const db=getDb();
const cons=await db.execute(sql`select conname, pg_get_constraintdef(oid) def from pg_constraint where conrelid='appointments'::regclass and conname in ('appointments_no_overlap_per_therapist','appointments_rescheduled_from_id_appointments_id_fk')`);
const idx=await db.execute(sql`select indexdef from pg_indexes where indexname='therapy_progress_one_active_amendment_idx'`);
const ext=await db.execute(sql`select extname from pg_extension where extname='btree_gist'`);
console.log(JSON.stringify({cons:cons.rows,idx:idx.rows,ext:ext.rows},null,2));
