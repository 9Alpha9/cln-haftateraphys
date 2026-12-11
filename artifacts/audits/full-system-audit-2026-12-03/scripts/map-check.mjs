import { chromium } from '@playwright/test';
const b=await chromium.launch({channel:'chrome',headless:true});
const p=await b.newPage({viewport:{width:1440,height:900}});
const logs=[];p.on('console',m=>logs.push(m.type()+': '+m.text()));p.on('response',r=>{if(r.url().includes('google')||r.url().includes('maps'))console.log('RES',r.status(),r.url())});
await p.goto('http://localhost:3000/layanan',{waitUntil:'networkidle'});await p.waitForTimeout(2000);
console.log(await p.evaluate(()=>[...document.querySelectorAll('iframe')].map(f=>({src:f.src,title:f.title,rect:f.getBoundingClientRect().toJSON(),display:getComputedStyle(f).display}))));
console.log(logs.filter(l=>l.includes('error')||l.includes('refused')||l.includes('frame')).slice(0,10));
await b.close();
