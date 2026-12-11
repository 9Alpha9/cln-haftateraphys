import { sql } from 'drizzle-orm';
import { getDb } from '@/db';
const db=getDb();
const r=await db.execute(sql`
select p.proname, p.provolatile, pg_get_function_identity_arguments(p.oid) args
from pg_proc p where p.proname in ('make_interval','tsrange','interval')
order by 1,3`);
const ops=await db.execute(sql`
select o.oprname, tl.typname left_type, tr.typname right_type, p.proname, p.provolatile
from pg_operator o
join pg_type tl on tl.oid=o.oprleft join pg_type tr on tr.oid=o.oprright join pg_proc p on p.oid=o.oprcode
where (tl.typname='timestamp' and tr.typname='time') or (tl.typname='timestamp' and tr.typname='interval') or (tl.typname='interval' and tr.typname='timestamp')`);
console.log(r.rows); console.log(ops.rows);
