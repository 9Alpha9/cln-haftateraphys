import { chromium } from '@playwright/test';
const b=await chromium.launch({channel:'chrome',headless:true});
const ctx=await b.newContext({storageState:'artifacts/audits/full-system-audit-2026-12-03/evidence/auth-states/ADMIN.json',viewport:{width:390,height:844}});
const p=await ctx.newPage();await p.goto('http://localhost:3000/dashboard/audit-logs',{waitUntil:'networkidle'});await p.waitForTimeout(500);
console.log(await p.evaluate(()=>{const t=document.querySelector('table');const chain=[];let el=t;while(el&&el!==document.body){const s=getComputedStyle(el);if(el.scrollWidth>el.clientWidth+2||s.overflowX!=='visible')chain.push({tag:el.tagName,cls:String(el.className).slice(0,100),sw:el.scrollWidth,cw:el.clientWidth,ox:s.overflowX});el=el.parentElement}return {table:t?{sw:t.scrollWidth,cw:t.clientWidth}:null,chain,bodyOverflow:document.documentElement.scrollWidth-document.documentElement.clientWidth}}));
await b.close();
