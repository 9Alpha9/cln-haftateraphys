import { chromium } from '@playwright/test';
const b=await chromium.launch({channel:'chrome',headless:true});
const states='artifacts/audits/full-system-audit-2026-12-03/evidence/auth-states';
const targets=[['PUBLIC','/login',null],['PUBLIC','/',null],['USER','/dashboard','USER'],['USER','/dashboard/documents','USER'],['STAFF','/dashboard/patients','STAFF'],['ADMIN','/dashboard/users','ADMIN']];
for(const [role,url,state] of targets){
 const ctx=await b.newContext({viewport:{width:390,height:844},...(state?{storageState:`${states}/${state}.json`}:{})});
 const p=await ctx.newPage();await p.goto('http://localhost:3000'+url,{waitUntil:'networkidle'});await p.waitForTimeout(500);
 const small=await p.evaluate(()=>[...document.querySelectorAll('button,a[href],input[type=checkbox]')].filter(el=>{const s=getComputedStyle(el);const r=el.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&r.width>0&&r.height>0&&(r.width<44||r.height<44)}).map(el=>({tag:el.tagName,text:(el.textContent||el.getAttribute('aria-label')||'').trim().slice(0,40),w:Math.round(el.getBoundingClientRect().width),h:Math.round(el.getBoundingClientRect().height),cls:String(el.className).slice(0,70)})).slice(0,25));
 console.log(role,url,'small',small.length,JSON.stringify(small.slice(0,8)));
 await ctx.close();
}
await b.close();
