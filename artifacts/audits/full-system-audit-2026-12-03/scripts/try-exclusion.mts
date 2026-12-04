import { sql } from 'drizzle-orm';
import { getDb } from '@/db';
const db=getDb();
try {
 await db.execute(sql.raw(`ALTER TABLE "appointments" DROP CONSTRAINT IF EXISTS "appointments_no_overlap_per_therapist"`));
 await db.execute(sql.raw(`CREATE EXTENSION IF NOT EXISTS btree_gist`));
 await db.execute(sql.raw(`ALTER TABLE "appointments" ADD CONSTRAINT "appointments_no_overlap_per_therapist" EXCLUDE USING gist ("therapist_id" WITH =, tsrange("scheduled_date" + "start_time"::time, "scheduled_date" + "start_time"::time + make_interval(mins => "duration_minutes"), '[)') WITH &&) WHERE ("status" IN ('SCHEDULED', 'CONFIRMED'))`));
 console.log('ok');
} catch (e) {
 const err=e as any;
 console.log('message',err?.message);
 console.log('cause',err?.cause?.message);
 console.log('code',err?.code,err?.cause?.code);
}
