import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const BASE='http://localhost:3000';
const STATES='artifacts/audits/full-system-audit-2026-12-03/evidence/auth-states';
const b=await chromium.launch({channel:'chrome',headless:true});
const ctx=await b.newContext();
const pages=['/','/layanan','/layanan/cedera-olahraga','/tentang','/faq','/kontak','/therapy-analysis','/privacy','/terms','/login','/register','/forgot-password'];
const links=new Set();
for(const url of pages){const res=await ctx.request.get(BASE+url);const html=await res.text();for(const m of html.matchAll(/href="(\/[^"#]*)"/g)){const h=m[1];if(!h.startsWith('/_next')&&!h.startsWith('/api'))links.add(h.split('?')[0]);}}
const results=[];
for(const href of [...links].sort()){
 const res=await ctx.request.get(BASE+href,{maxRedirects:0}); results.push({href,status:res.status(),location:res.headers()['location']??null});
}
const broken=results.filter(r=>![200,307].includes(r.status));
console.log('links',results.length,'broken',broken.length); console.log(broken.slice(0,30));
const redirects=results.filter(r=>r.status===307); console.log('redirects',redirects.slice(0,15));
await writeFile('artifacts/audits/full-system-audit-2026-12-03/evidence/link-check.json',JSON.stringify(results,null,2));
await b.close();
