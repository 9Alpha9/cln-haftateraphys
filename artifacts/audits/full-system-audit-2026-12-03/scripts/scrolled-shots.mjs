import { chromium } from '@playwright/test';
const BASE='http://localhost:3000';
const OUT='artifacts/audits/full-system-audit-2026-12-03/evidence/screenshots/original';
const pages=['/','/layanan','/layanan/cedera-olahraga','/tentang','/faq','/kontak','/therapy-analysis','/privacy','/terms'];
const b=await chromium.launch({channel:'chrome',headless:true});
for(const vp of [{width:1440,height:900},{width:390,height:844}]){
 const ctx=await b.newContext({viewport:vp}); const p=await ctx.newPage();
 for(const url of pages){
  await p.goto(BASE+url,{waitUntil:'networkidle'});
  const h=await p.evaluate(()=>document.body.scrollHeight);
  for(let y=0;y<h;y+=Math.max(300,vp.height*0.7)){await p.evaluate((y)=>window.scrollTo(0,y),y);await p.waitForTimeout(120);}
  await p.evaluate(()=>window.scrollTo(0,0)); await p.waitForTimeout(400);
  const name='public_'+url.replace(/^\//,'').replace(/\//g,'-')+'_'+vp.width+'-scrolled.png';
  await p.screenshot({path:OUT+'/'+name,fullPage:true});
  console.log(name);
 }
 await ctx.close();
}
await b.close();
