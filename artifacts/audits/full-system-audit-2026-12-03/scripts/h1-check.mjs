import { chromium } from '@playwright/test';
const b=await chromium.launch({channel:'chrome',headless:true});
const ctx=await b.newContext({storageState:'artifacts/audits/full-system-audit-2026-12-03/evidence/auth-states/USER.json',viewport:{width:1440,height:900}});
const p=await ctx.newPage();await p.goto('http://localhost:3000/dashboard',{waitUntil:'networkidle'});
console.log(await p.evaluate(()=>[...document.querySelectorAll('h1')].map(h=>({text:h.textContent.trim().slice(0,60),cls:h.className,size:getComputedStyle(h).fontSize,weight:getComputedStyle(h).fontWeight,line:getComputedStyle(h).lineHeight}))));
await b.close();
