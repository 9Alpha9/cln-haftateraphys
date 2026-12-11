import { writeFile } from 'node:fs/promises';
import { AUDIT, findings, remediation } from './findings-data.mjs';
import { features } from './features-data.mjs';
import { readFileSync } from 'node:fs';
const dir='artifacts/audits/full-system-audit-2026-12-03';
const counts={P0:0,P1:0,P2:0,P3:0};
const verify={confirmed:0,needsVerification:0};
for(const f of findings){counts[f.severity]++; if(/Suspected|unverified|needs/i.test(f.status))verify.needsVerification++; else verify.confirmed++;}
await writeFile(`${dir}/findings/findings.json`,JSON.stringify({audit:AUDIT,counts,verification:verify,findings,remediation},null,2));
const cols=['id','severity','urgency','confidence','status','category','title','feature','roles','routes','recommendation','acceptance','effort'];
const esc=(v)=>`"${String(Array.isArray(v)?v.join(' | '):v??'').replaceAll('"','""')}"`;
const csv=[cols.join(',')].concat(findings.map(f=>cols.map(c=>esc(f[c])).join(','))).join('\n');
await writeFile(`${dir}/findings/findings.csv`,csv);
const backlog=[['packageId','wave','priority','title','findingIds','scope','effort','risk','dependencies']].concat(remediation.map(r=>[r.packageId,r.wave,r.priority,r.title,r.findingIds.join(' '),r.scope,r.effort,r.risk,r.dependencies.join(' ')]));
await writeFile(`${dir}/backlog/remediation-backlog.csv`,backlog.map(r=>r.map(esc).join(',')).join('\n'));
await writeFile(`${dir}/backlog/remediation-backlog.json`,JSON.stringify(remediation,null,2));
await writeFile(`${dir}/inventories/features.json`,JSON.stringify({generatedAt:new Date().toISOString(),features},null,2));
// coverage summary
const visual=JSON.parse(readFileSync(`${dir}/evidence/visual-audit.json`,'utf8'));
const axe=visual.axe;
const routes=JSON.parse(readFileSync(`${dir}/inventories/routes.json`,'utf8')).routes;
const pages=routes.filter(r=>r.kind==='page');
const summary={
 audit:AUDIT, generatedAt:new Date().toISOString(),
 counts, verification:verify,
 routes:{total:routes.length,pages:pages.length,api:routes.filter(r=>r.kind==='api').length,dynamic:pages.filter(r=>r.dynamic).length,errorBoundaries:routes.filter(r=>r.kind==='error-boundary').length},
 coverage:{
  screenshotRecords:visual.screenshots.length,
  uniqueScreenshots:new Set(visual.screenshots.map(s=>s.screenshot)).size,
  axePages:axe.length,
  axePagesWithViolations:axe.filter(a=>a.violations?.length).length,
  responsiveChecks:JSON.parse(readFileSync(`${dir}/evidence/responsive-sweep.json`,'utf8')).checks,
  responsiveOverflowIssues:JSON.parse(readFileSync(`${dir}/evidence/responsive-sweep.json`,'utf8')).issues.length,
  rolesTested:['SUPER_ADMIN','ADMIN','THERAPIST','STAFF','USER'],
 },
 axeSummary:axe.filter(a=>a.violations?.length).map(a=>({role:a.role,url:a.url,violations:a.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes}))})),
 features:{total:features.length,byStatus:features.reduce((m,f)=>{m[f.status]=(m[f.status]||0)+1;return m},{})}
};
await writeFile(`${dir}/inventories/coverage-summary.json`,JSON.stringify(summary,null,2));
console.log(JSON.stringify({counts,verification:verify,features:summary.features,visual:summary.coverage},null,2));
