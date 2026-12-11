import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const BASE='http://localhost:3000';
const OUT='artifacts/audits/full-system-audit-2026-12-03/evidence/performance';
const STATES='artifacts/audits/full-system-audit-2026-12-03/evidence/auth-states';
const pages=[
 ['PUBLIC','/'],['PUBLIC','/layanan'],['PUBLIC','/kontak'],['PUBLIC','/login'],
 ['USER','/dashboard'],['USER','/dashboard/appointments'],['USER','/dashboard/documents'],
 ['STAFF','/dashboard/patients'],['THERAPIST','/dashboard/progress'],['SUPER_ADMIN','/dashboard/settings'],
];
const b=await chromium.launch({channel:'chrome',headless:true});
const results=[];
for(const [role,url] of pages){
 for(let run=1;run<=2;run++){
  const ctx=await b.newContext(role==='PUBLIC'?{}:{storageState:`${STATES}/${role}.json`});
  const p=await ctx.newPage();
  await p.addInitScript(()=>{
   window.__perf={lcp:0,cls:0};
   new PerformanceObserver((list)=>{for(const e of list.getEntries()){window.__perf.lcp=Math.max(window.__perf.lcp,e.startTime)}}).observe({type:'largest-contentful-paint',buffered:true});
   new PerformanceObserver((list)=>{for(const e of list.getEntries()){if(!e.hadRecentInput)window.__perf.cls+=e.value}}).observe({type:'layout-shift',buffered:true});
  });
  await p.goto(BASE+url,{waitUntil:'networkidle'});
  await p.waitForTimeout(1200);
  const m=await p.evaluate(()=>{
   const nav=performance.getEntriesByType('navigation')[0];
   const res=performance.getEntriesByType('resource');
   const js=res.filter(r=>r.name.includes('.js')||r.initiatorType==='script');
   const img=res.filter(r=>r.initiatorType==='img');
   const sum=(arr)=>arr.reduce((s,r)=>s+(r.transferSize||0),0);
   return {
    ttfb:nav?.responseStart,domContentLoaded:nav?.domContentLoadedEventEnd,load:nav?.loadEventEnd,
    lcp:window.__perf?.lcp,cls:window.__perf?.cls,
    resources:res.length,transferTotal:sum(res),jsRequests:js.length,jsBytes:sum(js),imgRequests:img.length,imgBytes:sum(img),
    domNodes:document.getElementsByTagName('*').length,
   };
  });
  results.push({role,url,run,viewport:'1440x900',...m,resetCache:run===1});
  console.log(role,url,'run',run,'LCP',Math.round(m.lcp),'CLS',m.cls.toFixed(4),'TTFB',Math.round(m.ttfb),'JS KB',Math.round(m.jsBytes/1024),'total KB',Math.round(m.transferTotal/1024));
  await ctx.close();
 }
}
await writeFile(`${OUT}/page-metrics-raw.json`,JSON.stringify({generatedAt:new Date().toISOString(),environment:{baseUrl:BASE,mode:'production (next start)',browser:'Chrome channel via Playwright',viewport:'1440x900',network:'local, no throttling',cache:'run 1 fresh context, run 2 fresh context'},results},null,2));
await b.close();
