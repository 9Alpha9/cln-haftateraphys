import { chromium } from '@playwright/test';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url); const AXE=require.resolve('axe-core/axe.min.js');
const b=await chromium.launch({channel:'chrome',headless:true});const p=await b.newPage({viewport:{width:1440,height:900}});
for(const url of ['/login','/dashboard']){
 const ctx=url.startsWith('/dashboard')?await b.newContext({storageState:'artifacts/audits/full-system-audit-2026-12-03/evidence/auth-states/USER.json'}):null;
 const page=ctx?await ctx.newPage():p; await page.goto('http://localhost:3000'+url,{waitUntil:'networkidle'}); await page.addScriptTag({path:AXE});
 const r=await page.evaluate(async()=>await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}}));
 console.log(url,JSON.stringify(r.incomplete.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,html:n.html.slice(0,160),summary:n.failureSummary?.slice(0,240)}))})),null,1));
 if(ctx) await ctx.close();
}
await b.close();
