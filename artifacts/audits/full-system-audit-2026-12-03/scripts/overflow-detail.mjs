import { chromium } from '@playwright/test';
const b=await chromium.launch({channel:'chrome',headless:true});
for(const width of [320,390,430]){
 const ctx=await b.newContext({viewport:{width,height:844}}); const p=await ctx.newPage();
 await p.goto('http://localhost:3000/',{waitUntil:'networkidle'});
 await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=500){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,80));}window.scrollTo(0,0);});
 await p.waitForTimeout(500);
 const data=await p.evaluate(()=>[...document.querySelectorAll('body *')].filter(el=>el.scrollWidth>el.clientWidth+2).filter(el=>{const s=getComputedStyle(el);return s.overflowX!=='visible'||s.overflow!=='visible'}).slice(0,20).map(el=>({tag:el.tagName,cls:String(el.className).slice(0,100),sw:el.scrollWidth,cw:el.clientWidth,text:(el.textContent||'').trim().slice(0,80)})));
 console.log(width,JSON.stringify(data,null,1));
 await ctx.close();
}
await b.close();
