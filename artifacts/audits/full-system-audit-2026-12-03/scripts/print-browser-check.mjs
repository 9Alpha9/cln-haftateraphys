import { chromium } from '@playwright/test';
import { readFile } from 'node:fs/promises';
const ids=JSON.parse(await readFile('artifacts/audits/full-system-audit-2026-12-03/evidence/db-ids.json','utf8'));
const b=await chromium.launch({channel:'chrome',headless:true});
const ctx=await b.newContext({storageState:'artifacts/audits/full-system-audit-2026-12-03/evidence/auth-states/USER.json'});
const p=await ctx.newPage();
for(const [label,id] of [['foreign',ids.foreignProgress.id],['own',ids.progress[0].id]]){
 await p.goto(`http://localhost:3000/dashboard/progress/${id}/print`,{waitUntil:'networkidle'}); await p.waitForTimeout(800);
 console.log(label,await p.evaluate(()=>({h1:document.querySelector('h1')?.textContent?.trim()??null,text:document.body.innerText.replace(/\s+/g,' ').slice(0,180),hasPrintPreview:!!document.querySelector('.medical-record-print-root')})));
}
await b.close();
