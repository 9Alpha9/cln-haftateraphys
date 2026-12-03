import { chromium } from '@playwright/test';
const OUT='artifacts/audits/full-system-audit-2026-12-03/evidence/screenshots/original';
const b=await chromium.launch({channel:'chrome',headless:true});
for(const role of ['USER','THERAPIST']){
 const ctx=await b.newContext({storageState:`artifacts/audits/full-system-audit-2026-12-03/evidence/auth-states/${role}.json`,viewport:{width:1440,height:900}});
 const p=await ctx.newPage();
 const r=await p.goto('http://localhost:3000/therapy-analysis',{waitUntil:'networkidle'});await p.waitForTimeout(800);
 console.log(role,r.status(),await p.evaluate(()=>({h1:document.querySelector('h1')?.textContent?.trim()??null,url:location.pathname})));
 await p.screenshot({path:`${OUT}/${role.toLowerCase()}_therapy-analysis_1440.png`,fullPage:true});
 await p.setViewportSize({width:390,height:844});await p.reload({waitUntil:'networkidle'});await p.waitForTimeout(600);
 await p.screenshot({path:`${OUT}/${role.toLowerCase()}_therapy-analysis_390.png`,fullPage:true});
 await ctx.close();
}
await b.close();
