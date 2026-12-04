import { sql } from 'drizzle-orm';
import { getDb } from '@/db';
const db=getDb();
try {
 await db.execute(sql.raw(`ALTER TABLE "appointments" DROP CONSTRAINT IF EXISTS "appointments_no_overlap_per_therapist"`));
 await db.execute(sql.raw(`CREATE EXTENSION IF NOT EXISTS btree_gist`));
 await db.execute(sql.raw(`ALTER TABLE "appointments" ADD CONSTRAINT "appointments_no_overlap_per_therapist" EXCLUDE USING gist ("therapist_id" WITH =, "scheduled_date" WITH =, int4range((split_part("start_time", ':', 1)::int * 60 + split_part("start_time", ':', 2)::int), ((split_part("start_time", ':', 1)::int * 60 + split_part("start_time", ':', 2)::int) + "duration_minutes")) WITH &&) WHERE ("status" IN ('SCHEDULED', 'CONFIRMED'))`));
 console.log('ok');
} catch (e:any) { console.log('message',e?.message); console.log('cause',e?.cause?.message); }
