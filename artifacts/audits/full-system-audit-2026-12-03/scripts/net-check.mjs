import { chromium } from '@playwright/test';
const b=await chromium.launch({channel:'chrome',headless:true});
const ctx=await b.newContext();
const p=await ctx.newPage();
p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())});
p.on('requestfailed',r=>console.log('FAILED',r.url(),r.failure()?.errorText));
await p.goto('http://localhost:3000/',{waitUntil:'networkidle'});
await p.waitForTimeout(2500);
await b.close();
