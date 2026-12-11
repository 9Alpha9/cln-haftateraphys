import { sql } from 'drizzle-orm';
import { getDb } from '@/db';
const db=getDb();
for (const expr of ["pg_typeof(scheduled_date + start_time::time)","pg_typeof(scheduled_date::timestamp + start_time::time)","pg_typeof(scheduled_date::date + start_time::time)","pg_typeof(make_interval(mins => duration_minutes))"]){
 try{const r=await db.execute(sql.raw(`select ${expr} as t from appointments limit 1`));console.log(expr, r.rows)}catch(e:any){console.log(expr,'ERR',e?.cause?.message??e?.message)}
}
