import { chromium } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';
const BASE='http://localhost:3000'; const STATES='artifacts/audits/full-system-audit-2026-12-03/evidence/auth-states';
const ids=JSON.parse(await readFile('artifacts/audits/full-system-audit-2026-12-03/evidence/db-ids.json','utf8'));
const b=await chromium.launch({channel:'chrome',headless:true});
const ctx={}; for(const r of ['USER','STAFF','ADMIN','THERAPIST','SUPER_ADMIN']) ctx[r]=await b.newContext({storageState:`${STATES}/${r}.json`});
const cases=[];
async function hit(role,url){const r=await ctx[role].request.get(BASE+url,{maxRedirects:0});cases.push({role,url,status:r.status(),type:r.headers()['content-type']??null});}
const ownDoc=ids.docs.find(d=>d.visible===1)?.id; const hiddenDoc=ids.docs.find(d=>d.visible===0)?.id; const foreignDoc=ids.foreignDoc?.id;
const ownProg=ids.progress[0]?.id; const foreignProg=ids.foreignProgress?.id; const appt=ids.appointments[0]?.id;
if(ownDoc){await hit('USER',`/api/documents/${ownDoc}`); await hit('STAFF',`/api/documents/${ownDoc}`); await hit('ADMIN',`/api/documents/${ownDoc}`);}
if(hiddenDoc){await hit('USER',`/api/documents/${hiddenDoc}`);}
if(foreignDoc){await hit('USER',`/api/documents/${foreignDoc}`); await hit('ADMIN',`/api/documents/${foreignDoc}`); await hit('STAFF',`/api/documents/${foreignDoc}`); await hit('THERAPIST',`/api/documents/${foreignDoc}`);}
if(ownProg){await hit('USER',`/dashboard/progress/${ownProg}/print`); await hit('STAFF',`/dashboard/progress/${ownProg}/print`); await hit('ADMIN',`/dashboard/progress/${ownProg}/print`); await hit('USER',`/dashboard/progress/${ownProg}/pdf`);}
if(foreignProg){await hit('USER',`/dashboard/progress/${foreignProg}/print`); await hit('USER',`/dashboard/progress/${foreignProg}/pdf`);}
if(appt){await hit('USER',`/dashboard/appointments/${appt}/print`); await hit('USER',`/dashboard/appointments/${appt}/pdf`); await hit('STAFF',`/dashboard/appointments/${appt}/print`);}
await writeFile('artifacts/audits/full-system-audit-2026-12-03/evidence/idor-live.json',JSON.stringify({ids:{ownDoc,hiddenDoc,foreignDoc,ownProg,foreignProg,appt},cases},null,2));
for(const c of cases) console.log(c.role,c.status,c.url);
await b.close();
