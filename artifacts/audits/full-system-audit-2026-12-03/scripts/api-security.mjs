import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const BASE='http://localhost:3000';
const STATES='artifacts/audits/full-system-audit-2026-12-03/evidence/auth-states';
const b=await chromium.launch({channel:'chrome',headless:true});
const anon=await b.newContext();
const contexts={}; for(const role of ['USER','STAFF','ADMIN','THERAPIST','SUPER_ADMIN']) contexts[role]=await b.newContext({storageState:`${STATES}/${role}.json`});
async function docIds(ctx){
 const p=await ctx.newPage(); await p.goto(BASE+'/dashboard/documents',{waitUntil:'networkidle'});
 const ids=await p.evaluate(()=>[...new Set([...document.querySelectorAll('a[href^="/api/documents/"]')].map(a=>a.getAttribute('href').split('/').pop()))]);
 await p.close(); return ids;
}
const adminDocs=await docIds(contexts.ADMIN);
const userDocs=await docIds(contexts.USER);
const random='00000000-0000-4000-8000-000000000000';
const cases=[];
async function hit(role,ctx,url){const r=await ctx.request.get(BASE+url,{maxRedirects:0});cases.push({role,url,status:r.status(),contentType:r.headers()['content-type']??null});}
await hit('ANON',anon,'/api/notifications');
await hit('ANON',anon,'/api/dashboard/stats');
await hit('ANON',anon,'/api/profile/avatar');
await hit('ANON',anon,'/api/cron/appointment-reminders');
await hit('ANON',anon,'/api/reviews');
await hit('ANON',anon,'/api/regions');
for(const role of ['USER','STAFF','ADMIN','SUPER_ADMIN']) await hit(role,contexts[role],'/api/notifications');
for(const role of ['USER','STAFF','ADMIN','SUPER_ADMIN']) await hit(role,contexts[role],'/api/dashboard/stats');
const own=userDocs[0];
const foreign=adminDocs.find(id=>!userDocs.includes(id));
if(own){for(const role of ['USER','STAFF','ADMIN']) await hit(role,contexts[role],`/api/documents/${own}`);}
if(foreign){for(const role of ['USER','ADMIN']) await hit(role,contexts[role],`/api/documents/${foreign}`);}
await hit('USER',contexts.USER,`/api/documents/${random}`);
await writeFile('artifacts/audits/full-system-audit-2026-12-03/evidence/api-security.json',JSON.stringify({generatedAt:new Date().toISOString(),adminDocCount:adminDocs.length,userDocCount:userDocs.length,own,foreign,cases},null,2));
console.log(JSON.stringify({adminDocs:adminDocs.length,userDocs:userDocs.length,own:!!own,foreign:!!foreign,cases},null,1));
await b.close();
