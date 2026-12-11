import { sql } from 'drizzle-orm';
import { getDb } from '@/db';
const db=getDb();
const ids=await db.execute(sql`select p.id patient_id, u.id therapist_id, u.id created_by from patients p join users u on u.id=p.user_id limit 1`);
console.log('ids',ids.rows);
const {patient_id,therapist_id,created_by}=ids.rows[0] as any;
try {
 await db.execute(sql`with base as (
   insert into appointments (patient_id, therapist_id, scheduled_date, start_time, duration_minutes, type, status, created_by)
   values (${patient_id}, ${therapist_id}, '2099-01-01', '09:00', 60, 'THERAPY_SESSION', 'SCHEDULED', ${created_by})
   returning patient_id, therapist_id, created_by
 )
 insert into appointments (patient_id, therapist_id, scheduled_date, start_time, duration_minutes, type, status, created_by)
 select patient_id, therapist_id, '2099-01-01', '09:30', 30, 'THERAPY_SESSION', 'SCHEDULED', created_by from base`);
 console.log('UNEXPECTED: overlap inserted');
} catch (e:any) { console.log('rejected as expected:', e?.cause?.code ?? e?.code, e?.cause?.message ?? e?.message); }
const left=await db.execute(sql`select count(*)::int c from appointments where scheduled_date='2099-01-01'`);
console.log('leftover test rows',left.rows);
