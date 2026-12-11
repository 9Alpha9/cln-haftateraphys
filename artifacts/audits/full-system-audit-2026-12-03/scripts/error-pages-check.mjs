import { chromium } from '@playwright/test';
const OUT='artifacts/audits/full-system-audit-2026-12-03/evidence/screenshots/original';
const b=await chromium.launch({channel:'chrome',headless:true});
const ctx=await b.newContext({storageState:'artifacts/audits/full-system-audit-2026-12-03/evidence/auth-states/USER.json'});
for(const vp of [{width:1440,height:900},{width:390,height:844}]){
 for(const [url,name] of [['/dashboard/tidak-ada-audit','err-dashboard-404'],['/dashboard/forbidden','err-dashboard-403'],['/dashboard/status?code=500&ref=HF-500-ABCD1234','err-dashboard-status']]){
  const p=await ctx.newPage();await p.setViewportSize(vp);const r=await p.goto('http://localhost:3000'+url,{waitUntil:'networkidle'});await p.waitForTimeout(500);
  const d=await p.evaluate(()=>({h1:document.querySelector('h1')?.textContent?.trim()??null,sidebar:!!document.querySelector('[data-tour="dashboard-sidebar"]'),publicNav:!!document.querySelector('header a[href="/layanan"]'),overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth}));
  await p.screenshot({path:`${OUT}/${name}-${vp.width}.png`,fullPage:true});
  console.log(name,vp.width,r.status(),JSON.stringify(d));await p.close();
 }
}
await b.close();
