import { chromium } from '@playwright/test';
import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
const require = createRequire(import.meta.url);
const AXE = require.resolve('axe-core/axe.min.js');
const BASE='http://localhost:3000';
const OUT='artifacts/audits/full-system-audit-2026-12-03/evidence';
const browser=await chromium.launch({channel:'chrome',headless:true});
const anon=await browser.newContext();
const authStates={USER:'patient',STAFF:'staff',ADMIN:'admin',THERAPIST:'therapist',SUPER_ADMIN:'superadmin'};
const contexts={};
for(const role of Object.keys(authStates)){contexts[role]=await browser.newContext({storageState:`${OUT}/auth-states/${role}.json`});}
const targets=[
 ['PUBLIC','/login'],['PUBLIC','/register'],['PUBLIC','/forgot-password'],['PUBLIC','/therapy-analysis'],
 ['USER','/dashboard'],['USER','/dashboard/documents'],['USER','/dashboard/profile'],
 ['STAFF','/dashboard/patients'],['STAFF','/dashboard/appointments'],
 ['THERAPIST','/dashboard/progress'],['ADMIN','/dashboard/users'],['SUPER_ADMIN','/dashboard/settings'],
];
const report=[];
for(const [role,url] of targets){
 const ctx=role==='PUBLIC'?anon:contexts[role];
 const p=await ctx.newPage(); const consoleErrors=[]; const pageErrors=[];
 p.on('console',m=>{if(m.type()==='error')consoleErrors.push(m.text())});
 p.on('pageerror',e=>pageErrors.push(e.message));
 await p.goto(BASE+url,{waitUntil:'networkidle'}); await p.waitForTimeout(600);
 const dom=await p.evaluate(()=>{
  const vis=(el)=>{const s=getComputedStyle(el);const r=el.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&r.width>0&&r.height>0};
  const nameOf=(el)=>{
   const id=el.id;
   return (el.getAttribute('aria-label')||'').trim() ||
    (el.getAttribute('aria-labelledby')||'').trim() ||
    (el.getAttribute('title')||'').trim() ||
    (id?document.querySelector(`label[for="${CSS.escape(id)}"]`)?.textContent?.trim():'') ||
    el.closest('label')?.textContent?.trim() || '';
  };
  const controls=[...document.querySelectorAll('input,select,textarea')].filter(vis).filter(el=>!['hidden','submit','button','reset'].includes((el.getAttribute('type')||'').toLowerCase()));
  const buttons=[...document.querySelectorAll('button,[role="button"]')].filter(vis);
  return {
   unlabelledControls: controls.filter(el=>!nameOf(el)).map(el=>({tag:el.tagName,type:el.getAttribute('type'),id:el.id,name:el.getAttribute('name'),placeholder:el.getAttribute('placeholder'),aria:el.getAttribute('aria-label'),html:el.outerHTML.slice(0,220)})),
   unlabelledIconButtons: buttons.filter(b=>!nameOf(b)&&!b.textContent.trim()).map(b=>({id:b.id,cls:String(b.className).slice(0,140),html:b.outerHTML.slice(0,240)})),
   duplicateIds:[...new Set([...document.querySelectorAll('[id]')].map(e=>e.id).filter((id,i,a)=>a.indexOf(id)!==i))],
   headingLevels:[...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h=>Number(h.tagName[1])),
   mainLandmark:!!document.querySelector('main'),
   skipLink:!!document.querySelector('a[href^="#main"],a[href="#content"],a[href="#main-content"]'),
   htmlLang:document.documentElement.lang,
  };
 });
 await p.addScriptTag({path:AXE});
 const axe=await p.evaluate(async()=>await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}}));
 report.push({role,url,dom,consoleErrors:[...new Set(consoleErrors)],pageErrors,axe:{
  violations:axe.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,nodes:v.nodes.map(n=>({target:n.target,html:n.html.slice(0,300),failure:n.failureSummary?.slice(0,500)}))})),
  incomplete:axe.incomplete.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.length,targets:v.nodes.slice(0,3).map(n=>n.target)})),
  passes:axe.passes.length,
 }});
 await p.close();
}
await writeFile(`${OUT}/a11y-detail.json`,JSON.stringify(report,null,2));
console.log(JSON.stringify(report.map(r=>({role:r.role,url:r.url,unlabelledControls:r.dom.unlabelledControls.length,unlabelledIconButtons:r.dom.unlabelledIconButtons.length,violations:r.axe.violations.map(v=>v.id),incomplete:r.axe.incomplete.map(v=>v.id),skip:r.dom.skipLink})),null,1));
await browser.close();
