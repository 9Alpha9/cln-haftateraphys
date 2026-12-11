import { sql } from 'drizzle-orm';
import { getDb } from '@/db';
const db=getDb();
const r=await db.execute(sql`select id, status, scheduled_date, start_time, duration_minutes from appointments where status in ('SCHEDULED','CONFIRMED') limit 5`);
const c=await db.execute(sql`select count(*)::int c from appointments where status in ('SCHEDULED','CONFIRMED')`);
console.log(c.rows,r.rows);
