import { readdirSync, readFileSync, writeFileSync, statSync, existsSync } from 'node:fs';
import { resolve, join, extname } from 'node:path';
import { createHash } from 'node:crypto';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
const ROOT=process.cwd(); const DIR=resolve(ROOT,'artifacts/audits/full-system-audit-2026-12-03');
const data=JSON.parse(readFileSync(join(DIR,'findings/findings.json'),'utf8'));
const coverage=JSON.parse(readFileSync(join(DIR,'inventories/coverage-summary.json'),'utf8'));
const reports=[]; let totalPages=0;
const secret=/BETTER_AUTH_SECRET=|DATABASE_URL=postgres|R2_SECRET_ACCESS_KEY=|CRON_SECRET=[A-Za-z0-9]|sk_live_/;
for(const f of readdirSync(join(DIR,'reports')).filter(f=>f.endsWith('.pdf')).sort()){
 const p=join(DIR,'reports',f); const buf=readFileSync(p);
 const doc=await pdfjs.getDocument({data:new Uint8Array(buf)}).promise;
 let text=''; for(let i=1;i<=doc.numPages;i++){const pg=await doc.getPage(i);const c=await pg.getTextContent();text+=c.items.map(x=>x.str).join(' ');}
 const item={file:f,path:`reports/${f}`,pages:doc.numPages,sizeBytes:buf.length,sha256:createHash('sha256').update(buf).digest('hex').slice(0,16),encrypted:Boolean(doc.isEncrypted),textScan:{undefined:/\bundefined\b/.test(text),nan:/\bNaN\b/.test(text),secret:secret.test(text)}};
 totalPages+=doc.numPages; reports.push(item); console.log(f,item.pages,item.sizeBytes,item.encrypted,item.textScan);
}
function countFiles(dir){let n=0;for(const e of readdirSync(dir,{withFileTypes:true})){const p=join(dir,e.name);if(e.isDirectory())n+=countFiles(p);else n++;}return n;}
const manifest={generatedAt:new Date().toISOString(),audit:data.audit,counts:data.counts,verification:data.verification,reports,totalPages,evidenceFiles:countFiles(join(DIR,'evidence')),screenshots:countFiles(join(DIR,'evidence/screenshots/original')),annotated:countFiles(join(DIR,'evidence/screenshots/annotated')),coverage:coverage.coverage,containsSecretPattern:reports.some(r=>r.textScan.secret)};
writeFileSync(join(DIR,'manifest.json'),JSON.stringify(manifest,null,2));
// index
const lines=[];
lines.push('# Hafta Full System Audit — 2026-12-04','',`Baseline: \`${data.audit.branch}\` @ \`${data.audit.commit.slice(0,12)}\` — working tree bersih saat audit dimulai.`,'',
`**Findings:** ${data.counts.P0} P0 · ${data.counts.P1} P1 · ${data.counts.P2} P2 · ${data.counts.P3} P3 (${data.findings.length} total, ${data.verification.confirmed} confirmed, ${data.verification.needsVerification} perlu verifikasi).`,'',
'**Production readiness: NOT READY.** Blocker utama: backup/restore/retensi belum terbukti, prototype klinis mock masih dapat diakses, MFA belum wajib, label form global rusak, booking race, observability belum ada.','',
'## Reports','',`Total ${totalPages} halaman PDF.`);
for(const r of reports) lines.push(`- [${r.file}](${r.path}) — ${r.pages} hlm, ${(r.sizeBytes/1048576).toFixed(2)} MB`);
lines.push('','## Data & inventories','',
'- [findings/findings.json](findings/findings.json) · [findings/findings.csv](findings/findings.csv)',
'- [inventories/routes.json](inventories/routes.json) · [inventories/roles.json](inventories/roles.json) · [inventories/features.json](inventories/features.json) · [inventories/components.json](inventories/components.json)',
'- [backlog/remediation-backlog.csv](backlog/remediation-backlog.csv) · [backlog/remediation-backlog.json](backlog/remediation-backlog.json)',
'- [manifest.json](manifest.json)',
'','## Evidence','',
`- Screenshot original: ${manifest.screenshots} file`,
`- Annotated: ${manifest.annotated} file`,
'- [evidence/visual-audit.json](evidence/visual-audit.json) · [a11y-detail.json](evidence/a11y-detail.json) · [performance/page-metrics-raw.json](evidence/performance/page-metrics-raw.json) · [responsive-sweep.json](evidence/responsive-sweep.json)',
'- [evidence/tests/summary.md](evidence/tests/summary.md) · [evidence/console/runtime-notes.md](evidence/console/runtime-notes.md) · [evidence/network/notes.md](evidence/network/notes.md) · [evidence/architecture/overview.md](evidence/architecture/overview.md)',
'','## Limitations','',
'- Write/mutation flows NOT TESTED (audit-only).',
'- Firefox/WebKit/Safari nyata NOT TESTED.',
'- Dependency CVE NOT TESTED (no local advisory DB; no external inventory sharing).',
'- 500 error boundaries use prior committed QA evidence; not re-injected.',
'- Performance is local production build, not production RUM.',
'- Backup/restore & production config cannot be verified locally.','',
'Laporan ini tidak menyatakan kepatuhan hukum. Data yang ditampilkan adalah akun dummy.','');
writeFileSync(join(DIR,'index.md'),lines.join('\n'));
// findings summary md
const md=['# Findings summary','',`Total ${data.findings.length}.`,''];
for(const sev of ['P0','P1','P2','P3']){md.push(`## ${sev}`,'');for(const f of data.findings.filter(x=>x.severity===sev)) md.push(`- **${f.id}** — ${f.title} _(${f.status}, ${f.confidence})_`);md.push('');}
writeFileSync(join(DIR,'findings/findings-summary.md'),md.join('\n'));
console.log('totalPages',totalPages,'secret',manifest.containsSecretPattern,'index written');
