import { chromium } from '@playwright/test';
import { readFile } from 'node:fs/promises';
const ids=JSON.parse(await readFile('artifacts/audits/full-system-audit-2026-12-03/evidence/db-ids.json','utf8'));
const foreign=ids.foreignProgress.id; const own=ids.progress[0].id;
const b=await chromium.launch({channel:'chrome',headless:true});
const ctx={}; for(const r of ['USER','STAFF','ADMIN']) ctx[r]=await b.newContext({storageState:`artifacts/audits/full-system-audit-2026-12-03/evidence/auth-states/${r}.json`});
for(const [role,id] of [['USER',foreign],['USER',own],['STAFF',own]]) {
 const res=await ctx[role].request.get(`http://localhost:3000/dashboard/progress/${id}/print`,{maxRedirects:0});
 const html=await res.text();
 const text=html.replace(/<script[\s\S]*?<\/script>/g,' ').replace(/<style[\s\S]*?<\/style>/g,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
 console.log(role,id.slice(0,8),res.status(),text.slice(0,260));
}
await b.close();
