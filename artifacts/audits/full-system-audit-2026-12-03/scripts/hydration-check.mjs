import { chromium } from '@playwright/test';
const b = await chromium.launch({ channel: 'chrome', headless: true });
const ctx = await b.newContext({ storageState: 'artifacts/audits/full-system-audit-2026-12-03/evidence/auth-states/STAFF.json' });
let hits = 0;
for (let i = 0; i < 20; i++) {
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:3000' + (i % 2 ? '/dashboard' : '/dashboard/patients'), { waitUntil: 'networkidle' });
  await p.waitForTimeout(400);
  if (errs.length) { hits++; console.log('hit', i, errs[0].slice(0, 120)); }
  await p.close();
}
console.log('hits', hits, 'of 20');
await b.close();
