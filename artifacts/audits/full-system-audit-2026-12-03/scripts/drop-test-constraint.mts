import { sql } from 'drizzle-orm';
import { getDb } from '@/db';
await getDb().execute(sql.raw(`ALTER TABLE "appointments" DROP CONSTRAINT IF EXISTS "appointments_no_overlap_per_therapist"`));
console.log('dropped test constraint');
