import { sql } from 'drizzle-orm';
import { getDb } from '@/db';
const db=getDb();
const overlap=await db.execute(sql`
  select a.id, b.id as other_id, a.therapist_id, a.scheduled_date, a.start_time, a.duration_minutes, b.start_time as other_start, b.duration_minutes as other_duration
  from appointments a
  join appointments b on a.therapist_id=b.therapist_id and a.id<b.id
   and a.status in ('SCHEDULED','CONFIRMED') and b.status in ('SCHEDULED','CONFIRMED')
   and tsrange(a.scheduled_date + a.start_time::time, a.scheduled_date + a.start_time::time + make_interval(mins=>a.duration_minutes)) && tsrange(b.scheduled_date + b.start_time::time, b.scheduled_date + b.start_time::time + make_interval(mins=>b.duration_minutes))
  limit 20`);
const dupAmend=await db.execute(sql`select amended_from_id, count(*) from therapy_progress_records where amended_from_id is not null and superseded_at is null group by amended_from_id having count(*)>1`);
const orphan=await db.execute(sql`select count(*)::int c from appointments a where rescheduled_from_id is not null and not exists (select 1 from appointments b where b.id=a.rescheduled_from_id)`);
const invalidTime=await db.execute(sql`select count(*)::int c from appointments where start_time !~ '^[0-9]{2}:[0-9]{2}'`);
const zero=await db.execute(sql`select count(*)::int c from appointments where duration_minutes<=0`);
console.log(JSON.stringify({overlaps:overlap.rows,duplicateAmendments:dupAmend.rows,orphanReschedule:orphan.rows,invalidTime:invalidTime.rows,zeroDuration:zero.rows},null,2));
