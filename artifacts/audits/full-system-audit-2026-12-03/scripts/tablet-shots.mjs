import { chromium } from '@playwright/test';
const OUT='artifacts/audits/full-system-audit-2026-12-03/evidence/screenshots/original';
const b=await chromium.launch({channel:'chrome',headless:true});
const anon=await b.newContext({viewport:{width:768,height:1024}});
const p=await anon.newPage();await p.goto('http://localhost:3000/',{waitUntil:'networkidle'});await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=500){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,80));}window.scrollTo(0,0);});await p.waitForTimeout(400);await p.screenshot({path:OUT+'/public__768-scrolled.png',fullPage:true});await anon.close();
for(const [role,url,name] of [['USER','/dashboard','user_dashboard_768'],['STAFF','/dashboard/patients','staff_patients_768'],['ADMIN','/dashboard/users','admin_users_1024']]){
 const ctx=await b.newContext({storageState:`artifacts/audits/full-system-audit-2026-12-03/evidence/auth-states/${role}.json`,viewport:name.includes('1024')?{width:1024,height:900}:{width:768,height:1024}});
 const page=await ctx.newPage();await page.goto('http://localhost:3000'+url,{waitUntil:'networkidle'});await page.waitForTimeout(600);await page.screenshot({path:OUT+'/'+name+'.png',fullPage:true});await ctx.close();
}
await b.close();
