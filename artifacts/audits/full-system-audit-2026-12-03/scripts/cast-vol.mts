import { sql } from 'drizzle-orm';
import { getDb } from '@/db';
const db=getDb();
const r=await db.execute(sql`
select p.proname, p.provolatile, pg_get_function_identity_arguments(p.oid) args
from pg_cast c join pg_proc p on p.oid=c.castfunc
join pg_type s on s.oid=c.castsource join pg_type t on t.oid=c.casttarget
where s.typname in ('text','timestamp') and t.typname in ('time','timestamp')`);
console.log(r.rows);
const r2=await db.execute(sql`
select p.proname,p.provolatile,pg_get_function_identity_arguments(p.oid) args
from pg_proc p where p.proname in ('time','timestamp') limit 10`);
console.log(r2.rows);
