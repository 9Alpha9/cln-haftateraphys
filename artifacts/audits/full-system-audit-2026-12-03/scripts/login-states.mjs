import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
const BASE='http://localhost:3000';
const OUT='artifacts/audits/full-system-audit-2026-12-03/evidence/auth-states';
await mkdir(OUT,{recursive:true});
const users={
 SUPER_ADMIN:['superadmin@dummy.hafta.test','DummySuperAdmin!2026'],
 ADMIN:['admin@dummy.hafta.test','DummyAdmin!2026'],
 THERAPIST:['therapist@dummy.hafta.test','DummyTherapist!2026'],
 STAFF:['staff@dummy.hafta.test','DummyStaff!2026'],
 USER:['patient@dummy.hafta.test','DummyPatient!2026'],
};
const browser=await chromium.launch({channel:'chrome',headless:true});
for(const [role,[email,password]] of Object.entries(users)){
 const ctx=await browser.newContext();
 let attempt=0;
 while(true){
  attempt++;
  const res=await ctx.request.post(`${BASE}/api/auth/sign-in/email`,{data:{email,password},headers:{Origin:BASE}});
  if(res.ok()){await ctx.storageState({path:`${OUT}/${role}.json`});console.log(role,'ok',attempt);break;}
  const retry=Number(res.headers()['retry-after']??'65');
  if(attempt>=5){console.log(role,'failed',res.status());break;}
  console.log(role,'retry after',retry);
  await new Promise(r=>setTimeout(r,Math.min(retry+2,70)*1000));
 }
 await ctx.close();
}
await browser.close();
