import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const BASE='http://localhost:3000';
const STATES='artifacts/audits/full-system-audit-2026-12-03/evidence/auth-states';
const routes=JSON.parse(await (await import('node:fs/promises')).readFile('artifacts/audits/full-system-audit-2026-12-03/inventories/routes.json','utf8')).routes.filter(r=>r.kind==='page'&&!r.url.includes('['));
const b=await chromium.launch({channel:'chrome',headless:true});
const anon=await b.newContext();
const contexts={};
for(const role of ['SUPER_ADMIN','ADMIN','THERAPIST','STAFF','USER']) contexts[role]=await b.newContext({storageState:`${STATES}/${role}.json`});
const results=[];
async function req(ctx,url){
 const res=await ctx.request.get(BASE+url,{maxRedirects:0});
 return {status:res.status(),location:res.headers()['location']??null};
}
for(const r of routes){
 if(r.routeGroup==='api') continue;
 const publicish=!r.url.startsWith('/dashboard');
 if(publicish){results.push({route:r.url,role:'ANON',...await req(anon,r.url)});}
 else for(const role of Object.keys(contexts)){results.push({route:r.url,role,...await req(contexts[role],r.url)});}
}
await writeFile('artifacts/audits/full-system-audit-2026-12-03/evidence/http-status.json',JSON.stringify(results,null,2));
const by={}; for(const x of results){by[x.status]=(by[x.status]||0)+1}
console.log('requests',results.length,'statuses',by);
console.log('non-200/307', results.filter(x=>![200,307].includes(x.status)).slice(0,30));
console.log('dashboard 307 sample', results.filter(x=>x.status===307).slice(0,5));
await b.close();
