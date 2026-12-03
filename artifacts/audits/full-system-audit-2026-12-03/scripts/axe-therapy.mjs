import { chromium } from '@playwright/test';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);const AXE=require.resolve('axe-core/axe.min.js');
const b=await chromium.launch({channel:'chrome',headless:true});const ctx=await b.newContext({storageState:'artifacts/audits/full-system-audit-2026-12-03/evidence/auth-states/USER.json',viewport:{width:1440,height:900}});
const p=await ctx.newPage();await p.goto('http://localhost:3000/therapy-analysis',{waitUntil:'networkidle'});await p.addScriptTag({path:AXE});
const r=await p.evaluate(async()=>await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}}));
console.log(JSON.stringify({violations:r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.length,targets:v.nodes.slice(0,4).map(n=>n.target)}))},null,1));
console.log(await p.evaluate(()=>({h1s:document.querySelectorAll('h1').length,h2s:document.querySelectorAll('h2').length,main:document.querySelectorAll('main').length,skip:document.querySelectorAll('a[href^="#"]').length,text:document.body.innerText.replace(/\s+/g,' ').slice(0,200)})));
await b.close();
