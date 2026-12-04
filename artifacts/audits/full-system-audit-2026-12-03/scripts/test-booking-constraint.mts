import { sql } from 'drizzle-orm';
import { getDb } from '@/db';
const db=getDb();
try {
 await db.execute(sql.raw(`insert into appointments (patient_id, therapist_id, scheduled_date, start_time, duration_minutes, type, status, created_by)
 select patient_id, therapist_id, scheduled_date, start_time, duration_minutes, type, 'SCHEDULED', created_by
 from appointments where status in ('SCHEDULED','CONFIRMED') limit 1`));
 console.log('UNEXPECTED: duplicate inserted');
} catch (e:any) { console.log('rejected as expected:', e?.cause?.code ?? e?.code, e?.cause?.message ?? e?.message); }
