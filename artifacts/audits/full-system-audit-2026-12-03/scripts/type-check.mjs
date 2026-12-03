import { chromium } from '@playwright/test';
const b=await chromium.launch({channel:'chrome',headless:true});
const anon=await b.newContext({viewport:{width:1440,height:900}});
const states='artifacts/audits/full-system-audit-2026-12-03/evidence/auth-states';
const u=await b.newContext({storageState:`${states}/USER.json`,viewport:{width:1440,height:900}});
const pages=[['PUBLIC','/',anon],['PUBLIC','/layanan',anon],['PUBLIC','/login',anon],['USER','/dashboard',u],['USER','/dashboard/history',u]];
for(const [role,url,ctx] of pages){const p=await ctx.newPage();await p.goto('http://localhost:3000'+url,{waitUntil:'networkidle'});
 const d=await p.evaluate(()=>{const get=(sel)=>{const el=document.querySelector(sel);if(!el)return null;const s=getComputedStyle(el);const r=el.getBoundingClientRect();return {sel,font:s.fontFamily.split(',')[0],size:s.fontSize,weight:s.fontWeight,line:s.lineHeight,color:s.color,h:Math.round(r.height),w:Math.round(r.width)}};return {h1:get('h1'),h2:get('h2'),body:get('p'),button:get('button'),link:get('a'),input:get('input')};});
 console.log(role,url,JSON.stringify(d));await p.close();}
await b.close();
