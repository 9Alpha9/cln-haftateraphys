import { chromium } from '@playwright/test';
const b=await chromium.launch({channel:'chrome',headless:true});
const ctx=await b.newContext({storageState:'artifacts/audits/full-system-audit-2026-12-03/evidence/auth-states/ADMIN.json',viewport:{width:1440,height:900}});
for(const url of ['/dashboard/audit-logs','/dashboard/users','/dashboard']){
 const p=await ctx.newPage(); await p.goto('http://localhost:3000'+url,{waitUntil:'networkidle'}); await p.waitForTimeout(900);
 console.log(url,await p.evaluate(()=>{const a=document.querySelector('[data-tour="dashboard-sidebar"]');const m=document.querySelector('main');const c=document.querySelector('[data-tour="dashboard-main"]');return {aside:a?getComputedStyle(a).width:null,mainLeft:m?.getBoundingClientRect().left,collapsed:localStorage.getItem('dashboard-sidebar-collapsed'),body:document.body.scrollWidth}}));
 await p.screenshot({path:'/tmp/sidebar-'+url.replace(/\//g,'-')+'.png'}); await p.close();
}
await b.close();
