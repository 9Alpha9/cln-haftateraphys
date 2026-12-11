import { sql } from 'drizzle-orm';
import { getDb } from '@/db';
async function main(){
 const db=getDb();
 const tables=await db.execute(sql`select table_name from information_schema.tables where table_schema='public' order by table_name`);
 const fks=await db.execute(sql`select count(*)::int as c from information_schema.table_constraints where constraint_type='FOREIGN KEY' and table_schema='public'`);
 const uniques=await db.execute(sql`select count(*)::int as c from information_schema.table_constraints where constraint_type='UNIQUE' and table_schema='public'`);
 const apptConstraints=await db.execute(sql`select con.conname, pg_get_constraintdef(con.oid) as def from pg_constraint con join pg_class c on c.oid=con.conrelid where c.relname='appointments'`);
 const apptIndexes=await db.execute(sql`select indexname, indexdef from pg_indexes where tablename='appointments'`);
 const rescheduled=await db.execute(sql`select conname from pg_constraint con join pg_class c on c.oid=con.conrelid where c.relname='appointments' and pg_get_constraintdef(con.oid) ilike '%rescheduled_from_id%'`);
 const counts=await db.execute(sql`select 'users' t, count(*)::int c from users union all select 'patients', count(*)::int from patients union all select 'audit_logs', count(*)::int from audit_logs`);
 console.log(JSON.stringify({tables:tables.rows.map(r=>r.table_name),fkCount:fks.rows[0]?.c,uniqueCount:uniques.rows[0]?.c,apptConstraints:apptConstraints.rows,apptIndexes:apptIndexes.rows,rescheduledFk:rescheduled.rows,counts:counts.rows},null,2));
}
main().catch(e=>{console.error(e);process.exit(1)});
