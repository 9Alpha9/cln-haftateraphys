import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const BASE='http://localhost:3000'; const STATES='artifacts/audits/full-system-audit-2026-12-03/evidence/auth-states';
const publicPages=['/','/layanan','/layanan/cedera-olahraga','/tentang','/faq','/kontak','/therapy-analysis','/privacy','/terms','/login','/register','/forgot-password','/unauthorized','/forbidden','/status?code=500&ref=HF-500-ABCD1234','/maintenance','/halaman-tidak-ada-audit'];
const rolePages={USER:['/dashboard','/dashboard/appointments','/dashboard/documents','/dashboard/history','/dashboard/progress','/dashboard/consent','/dashboard/exercises'],STAFF:['/dashboard','/dashboard/patients','/dashboard/calendar','/dashboard/intake','/dashboard/users'],THERAPIST:['/dashboard','/dashboard/patients','/dashboard/progress','/dashboard/therapist-schedule'],ADMIN:['/dashboard','/dashboard/users','/dashboard/audit-logs','/dashboard/settings'],SUPER_ADMIN:['/dashboard','/dashboard/settings','/dashboard/maintenance']};
const widths=[320,375,390,430,768,1024,1280,1440,1920];
const b=await chromium.launch({channel:'chrome',headless:true});
const contexts={}; for(const r of Object.keys(rolePages)) contexts[r]=await b.newContext({storageState:`${STATES}/${r}.json`});
const anon=await b.newContext();
const results=[]; const issues=[];
async function sweep(ctx,role,url){const p=await ctx.newPage();for(const width of widths){await p.setViewportSize({width,height:width<700?800:900});await p.goto(BASE+url,{waitUntil:'domcontentloaded'});await p.waitForTimeout(250);const o=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,scrollH:document.documentElement.scrollHeight}));results.push({role,url,width,...o});if(o.overflow>0)issues.push({role,url,width,...o});}await p.close();}
for(const u of publicPages) await sweep(anon,'PUBLIC',u);
for(const [role,pages] of Object.entries(rolePages)) for(const u of pages) await sweep(contexts[role],role,u);
await writeFile('artifacts/audits/full-system-audit-2026-12-03/evidence/responsive-sweep.json',JSON.stringify({generatedAt:new Date().toISOString(),widths,checks:results.length,issues,results},null,2));
console.log('checks',results.length,'overflow issues',issues.length); console.log(issues.slice(0,20));
await b.close();
