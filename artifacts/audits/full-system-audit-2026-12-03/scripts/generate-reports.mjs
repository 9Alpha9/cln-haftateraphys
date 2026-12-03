import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, basename } from 'node:path';
import { chromium } from '@playwright/test';

const ROOT = process.cwd();
const DIR = resolve(ROOT, 'artifacts/audits/full-system-audit-2026-12-03');
const REPORTS = resolve(DIR, 'reports');
const SRC = resolve(DIR, 'source-reports');
mkdirSync(REPORTS, { recursive: true });
mkdirSync(SRC, { recursive: true });

const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const findingsData = readJson(resolve(DIR, 'findings/findings.json'));
const { audit, counts, verification, findings, remediation } = findingsData;
const features = readJson(resolve(DIR, 'inventories/features.json')).features;
const coverage = readJson(resolve(DIR, 'inventories/coverage-summary.json'));
const routes = readJson(resolve(DIR, 'inventories/routes.json')).routes;
const roles = readJson(resolve(DIR, 'inventories/roles.json')).roles;
const components = readJson(resolve(DIR, 'inventories/components.json'));
const visual = readJson(resolve(DIR, 'evidence/visual-audit.json'));
const perf = readJson(resolve(DIR, 'evidence/performance/page-metrics-raw.json'));
const responsive = readJson(resolve(DIR, 'evidence/responsive-sweep.json'));
const apiSec = readJson(resolve(DIR, 'evidence/api-security.json'));
const idor = readJson(resolve(DIR, 'evidence/idor-live.json'));
const httpStatus = readJson(resolve(DIR, 'evidence/http-status.json'));
const dbMeta = readJson(resolve(DIR, 'evidence/database/metadata.json'));
const a11y = readJson(resolve(DIR, 'evidence/a11y-detail.json'));
const linkCheck = readJson(resolve(DIR, 'evidence/link-check.json'));

const IMG = (p) => 'file://' + resolve(DIR, 'evidence/screenshots', p);
const esc = (v) => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const list = (v) => (Array.isArray(v) ? v.join(', ') : v ?? '');

const SEV_COLOR = { P0: '#b91c1c', P1: '#ea580c', P2: '#b45309', P3: '#4b5563' };
const badge = (sev) => `<span class="badge" style="background:${SEV_COLOR[sev] ?? '#4b5563'}">${esc(sev)}</span>`;
const statusBadge = (status) => `<span class="chip ${/suspected|unverified|needs|measured/i.test(status) ? 'warn' : 'ok'}">${esc(status)}</span>`;

const byId = new Map(findings.map((f) => [f.id, f]));
const pick = (...ids) => ids.map((id) => byId.get(id)).filter(Boolean);

function table(headers, rows, cls = '') {
  return `<table class="tbl ${cls}"><thead><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`)
    .join('')}</tbody></table>`;
}

function figure(src, caption, cls = '') {
  if (!existsSync(resolve(DIR, 'evidence/screenshots', src))) return '';
  return `<figure class="fig ${cls}"><img src="${IMG(src)}" alt="${esc(caption)}"><figcaption>${esc(caption)}</figcaption></figure>`;
}

function findingCard(f) {
  return `<section class="finding">
  <div class="finding-head"><span class="fid">${esc(f.id)}</span>${badge(f.severity)}<span class="conf">${esc(f.confidence)}</span>${statusBadge(f.status)}</div>
  <h3>${esc(f.title)}</h3>
  <p class="muted">${esc(f.category)} · ${esc(f.feature)}</p>
  <p>${esc(f.description)}</p>
  <table class="kv">
    <tr><th>Dampak</th><td>${esc(f.impact)}</td></tr>
    <tr><th>Root cause</th><td><b>${esc(f.rootCauseStatus)}</b> — ${esc(f.rootCause)}</td></tr>
    <tr><th>Peran / route</th><td>${esc(list(f.roles))} / ${esc(list(f.routes))}</td></tr>
    <tr><th>Komponen</th><td>${esc(list(f.components))}</td></tr>
    <tr><th>Bukti</th><td><ul>${f.evidence.map((e) => `<li>${esc(e)}</li>`).join('')}</ul></td></tr>
    <tr><th>Source</th><td>${f.sourceRefs.map((s) => `<code>${esc(s)}</code>`).join(' ')}</td></tr>
    <tr><th>Rekomendasi</th><td>${esc(f.recommendation)}</td></tr>
    <tr><th>Acceptance</th><td><ul>${f.acceptance.map((a) => `<li>${esc(a)}</li>`).join('')}</ul></td></tr>
    <tr><th>Verifikasi</th><td>${esc(f.verification)}</td></tr>
    <tr><th>Effort / dependency</th><td>${esc(f.effort)} / ${esc(list(f.dependencies))}</td></tr>
  </table>
</section>`;
}

function findingsTable(items) {
  return table(
    ['ID', 'Prioritas', 'Temuan', 'Status', 'Confidence', 'Bukti'],
    items.map((f) => [esc(f.id), badge(f.severity), esc(f.title), esc(f.status), esc(f.confidence), esc(f.evidence[0])]),
    'findings',
  );
}

const CSS = `
@page { size: A4; }
* { box-sizing: border-box; }
body { margin:0; font-family: Inter, Arial, sans-serif; color:#231c14; font-size:10.2pt; line-height:1.55; }
h1,h2,h3,h4 { margin:0; line-height:1.25; }
h1 { font-size: 25pt; font-weight: 800; letter-spacing:-.02em; }
h2 { font-size: 15pt; margin: 0 0 8px; color:#181700; border-left:4px solid #ff951c; padding-left:10px; break-after: avoid; }
h3 { font-size: 12pt; margin: 14px 0 6px; break-after: avoid; }
h4 { font-size: 10.5pt; margin: 12px 0 4px; }
p { margin: 7px 0; }
.muted { color:#7f6f5e; }
.small { font-size:8.6pt; }
.mono, code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size:8.4pt; background:#faf7f2; padding:1px 4px; border-radius:4px; }
.cover { min-height: 240mm; display:flex; flex-direction:column; justify-content:space-between; border-top:10px solid #ff951c; padding:26mm 0 0; }
.cover .eyebrow { font-size:9pt; letter-spacing:.22em; text-transform:uppercase; color:#7f4100; font-weight:700; }
.cover h1 { margin-top:10px; max-width: 150mm; }
.cover .sub { font-size:13pt; color:#5e5044; max-width:150mm; margin-top:10px; }
.cover .meta { margin-top: 22mm; }
.cover .stamp { display:inline-block; margin-top:16mm; padding:8px 14px; border:1px solid #ffd093; border-radius:999px; color:#7f4100; font-weight:700; font-size:9pt; }
.cover .foot { border-top:1px solid #e7e5e4; padding-top:8px; color:#8a8175; font-size:8.5pt; }
.toc { margin: 8px 0 0; padding:0; list-style:none; columns:2; column-gap: 16mm; }
.toc li { padding:4px 0; border-bottom:1px dotted #e7e5e4; break-inside:avoid; }
.toc b { color:#7f4100; }
.section { break-before: page; }
.section:first-of-type { break-before: auto; }
.badge { display:inline-block; color:#fff; font-weight:800; font-size:8pt; padding:2px 7px; border-radius:999px; letter-spacing:.03em; }
.chip { display:inline-block; font-size:8pt; font-weight:600; border-radius:999px; padding:2px 7px; margin-left:4px; }
.chip.ok { background:#e8f5e9; color:#1b5e20; }
.chip.warn { background:#fff3e0; color:#8a4b00; }
.tbl { width:100%; border-collapse:collapse; margin:8px 0 12px; font-size:8.8pt; }
.tbl th { background:#faf5ed; color:#5e2f00; text-align:left; font-size:8.2pt; text-transform:uppercase; letter-spacing:.06em; }
.tbl th,.tbl td { border:1px solid #ece4d9; padding:5px 6px; vertical-align:top; }
.tbl tr { break-inside:avoid; }
.tbl.findings td:nth-child(2) { white-space:nowrap; }
.kv { width:100%; border-collapse:collapse; margin:8px 0; font-size:9pt; }
.kv th { width:32mm; text-align:left; vertical-align:top; padding:5px 8px 5px 0; color:#7f4100; font-size:8.4pt; text-transform:uppercase; letter-spacing:.05em; border-bottom:1px solid #f0e9df; }
.kv td { padding:5px 0; border-bottom:1px solid #f0e9df; }
.kv ul { margin:0; padding-left:16px; }
.finding { break-inside:auto; border:1px solid #ece4d9; border-left:4px solid #ff951c; border-radius:8px; padding:10px 12px; margin:10px 0 14px; }
.finding-head { display:flex; align-items:center; gap:6px; break-after:avoid; }
.fid { font-family:monospace; font-weight:800; color:#7f4100; }
.conf { margin-left:auto; font-size:8pt; color:#8a8175; }
.fig { margin: 10px 0 14px; break-inside: avoid; text-align:center; }
.fig img { max-width:100%; max-height: 165mm; object-fit: contain; border:1px solid #e7e5e4; border-radius:6px; }
.fig figcaption { font-size:8.2pt; color:#7f6f5e; margin-top:4px; }
.grid { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
.grid .fig { margin:0; }
.grid .fig img { width:100%; height:52mm; object-fit:contain; }
.callout { background:#faf5ed; border:1px solid #ffd093; border-radius:10px; padding:10px 12px; margin:10px 0; }
.callout.danger { background:#fdf2f2; border-color:#f5b5b5; }
.two { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
.kpi { display:grid; grid-template-columns:repeat(4,1fr); gap:6px; margin:8px 0 12px; }
.kpi div { border:1px solid #ece4d9; border-radius:8px; padding:8px; }
.kpi b { display:block; font-size:18pt; color:#181700; }
.kpi span { font-size:8pt; color:#7f6f5e; text-transform:uppercase; letter-spacing:.08em; }
.bar { height:9px; background:#f1e8dc; border-radius:99px; overflow:hidden; margin-top:3px; }
.bar > i { display:block; height:100%; background:#ff951c; }
ul,ol { margin:6px 0 8px; padding-left:18px; }
li { margin:2px 0; }
.pagebreak { break-before:page; }
.avoid { break-inside:avoid; }
.center { text-align:center; }
.tiny { font-size:7.8pt; color:#8a8175; }
.arch { display:flex; flex-direction:column; gap:5px; margin:8px 0; }
.arch .row { display:flex; gap:5px; }
.arch .node { flex:1; border:1px solid #e7e5e4; border-radius:6px; padding:6px; font-size:8pt; background:#fff; }
.arch .node b { display:block; color:#7f4100; }
`;

function shell(title, subtitle, tocItems, body) {
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${CSS}</style></head><body>
  <section class="cover">
    <div>
      <div class="eyebrow">Hafta Fisioterapi · Audit Sistem Menyeluruh</div>
      <h1>${esc(title)}</h1>
      <p class="sub">${esc(subtitle)}</p>
      <div class="stamp">Audit-only · tidak ada perubahan source aplikasi</div>
    </div>
    <div class="meta small">
      <table class="kv">
        <tr><th>Tanggal audit</th><td>${esc(audit.date)} (${esc(audit.timezone)})</td></tr>
        <tr><th>Branch / commit</th><td><code>${esc(audit.branch)}</code> / <code>${esc(audit.commit.slice(0, 12))}</code></td></tr>
        <tr><th>Environment</th><td>${esc(audit.environment)}</td></tr>
        <tr><th>Stack</th><td>Next.js ${esc(audit.next)} · React ${esc(audit.react)} · Node ${esc(audit.node)} · pnpm ${esc(audit.pnpm)}</td></tr>
        <tr><th>Data</th><td>Hanya akun dummy <code>*.dummy.hafta.test</code>; tidak ada data pasien nyata di laporan ini</td></tr>
      </table>
    </div>
    <div class="foot">Dokumen internal. Temuan dan bukti harus ditinjau sebelum remediasi. Laporan tidak menyatakan kepatuhan hukum.</div>
  </section>
  <section class="section">
    <h2>Daftar isi</h2>
    <ul class="toc">${tocItems.map((t) => `<li>${t}</li>`).join('')}</ul>
    <div class="callout small" style="margin-top:14px">
      <b>Cara membaca:</b> setiap temuan memiliki ID unik yang sama pada seluruh laporan, findings.json/csv, backlog, dan Visual Atlas.
      Status <i>Confirmed</i> berarti bukti source/runtime tersedia; <i>Suspected / measured locally</i> berarti masih memerlukan verifikasi tambahan.
    </div>
    <h3 style="margin-top:18px">Ringkasan audit</h3>
    ${summaryKpis()}
    ${table(['Metrik', 'Nilai'], [
      ['Commit / branch', `${audit.commit.slice(0, 12)} / ${audit.branch}`],
      ['Route terinventarisasi', `${routes.length} (${coverage.routes.pages} page, ${coverage.routes.api} API)`],
      ['Screenshot', `${coverage.coverage.screenshotRecords} record / ${coverage.coverage.uniqueScreenshots} unik`],
      ['Role', coverage.coverage.rolesTested.join(', ')],
      ['Responsive checks', `${coverage.coverage.responsiveChecks} · overflow ${coverage.coverage.responsiveOverflowIssues}`],
      ['Status temuan', `${verification.confirmed} confirmed · ${verification.needsVerification} perlu verifikasi`],
    ])}
    <div class="callout small"><b>Environment:</b> ${esc(audit.environment)}. <b>Metode:</b> static review, inventory, production build lokal, browser walkthrough, axe-core 4.13, API probes read-only, DB metadata read-only. Write flow tidak dijalankan.</div>
  </section>
  ${body}
  </body></html>`;
}

function summaryKpis() {
  return `<div class="kpi">
    <div><b>${counts.P0}</b><span>P0 Blocker</span></div>
    <div><b>${counts.P1}</b><span>P1 High</span></div>
    <div><b>${counts.P2}</b><span>P2 Medium</span></div>
    <div><b>${counts.P3}</b><span>P3 Low</span></div>
  </div>`;
}

function roleMatrixRows() {
  const keyRoutes = [
    '/dashboard', '/dashboard/profile', '/dashboard/security', '/dashboard/appointments',
    '/dashboard/patients', '/dashboard/progress', '/dashboard/documents', '/dashboard/users',
    '/dashboard/audit-logs', '/dashboard/settings', '/dashboard/maintenance', '/dashboard/consent',
  ];
  return keyRoutes.map((r) => {
    const cells = roles.map((role) => (role.dashboardRoutes.includes(r) ? '✓' : '—'));
    return [esc(r), ...cells];
  });
}

const tests = {
  typecheck: readFileSync(resolve(DIR, 'evidence/tests/typecheck.log'), 'utf8').trim().slice(0, 1200),
  unit: readFileSync(resolve(DIR, 'evidence/tests/unit-tests.log'), 'utf8').trim().slice(0, 1800),
  build: readFileSync(resolve(DIR, 'evidence/tests/build.log'), 'utf8').trim().slice(0, 1200),
  lint: readFileSync(resolve(DIR, 'evidence/tests/lint.log'), 'utf8').trim().slice(0, 1200),
  e2eErrors: readFileSync(resolve(DIR, 'evidence/tests/e2e-errors.log'), 'utf8').trim().slice(0, 900),
  e2eOverlays: readFileSync(resolve(DIR, 'evidence/tests/e2e-overlays.log'), 'utf8').trim().slice(0, 900),
  e2eForms: readFileSync(resolve(DIR, 'evidence/tests/e2e-forms.log'), 'utf8').trim().slice(0, 1400),
};

const allShotFiles = [...new Set(visual.screenshots.map((s) => basename(s.screenshot)))].sort();

const reports = [];
function add(file, title, subtitle, toc, body) {
  const html = shell(title, subtitle, toc, body);
  writeFileSync(resolve(SRC, file + '.html'), html);
  reports.push({ file, title, subtitle });
}

/* ---------------- 00 Executive ---------------- */
{
  const top = pick('INFRA-001', 'GAP-001', 'A11Y-001', 'DATA-001', 'SEC-001', 'INFRA-002');
  const body = `
  <section class="section">
    <h2>1. Ringkasan eksekutif</h2>
    ${summaryKpis()}
    <p><b>Hafta belum siap dinyatakan production-ready.</b> Tidak ditemukan bukti akses tidak sah lintas pasien pada pengujian read-only yang dilakukan (dokumen/progress/PDF tunduk pada scope), tetapi ada satu blocker operasional P0 (backup/restore/retensi belum terbukti), satu risiko produk-klinis P1 (prototype <code>/therapy-analysis</code> menampilkan data dummy dan klaim AI), satu cacat aksesibilitas global P1 (komponen Label), satu race condition booking P1, MFA staf belum wajib, dan observability produksi belum ada.</p>
    <p>Kualitas visual publik dan dashboard relatif matang, konsisten dengan design system pada level komposisi. Namun kualitas engineering belum setara: quality gate lint tidak bersih, CI melewatkan lint/E2E, dan beberapa invariant data hanya ditegakkan di application layer.</p>
    <table class="tbl">
      <tr><th>Area</th><th>Status</th><th>Ringkasan</th></tr>
      <tr><td>Public & auth UI</td><td>READY WITH MINOR ISSUES</td><td>Halaman publik lengkap, link internal 14/14 resolve; label form tidak programatik; metadata/title perlu dirapikan.</td></tr>
      <tr><td>Patient portal</td><td>NEEDS IMPROVEMENT</td><td>Fitur inti tersedia dan data scope benar; tabs/grafik gagal a11y, tour berulang, booking punya race.</td></tr>
      <tr><td>Clinical workflow</td><td>CONDITIONAL</td><td>Finalisasi/amandemen/PDF tersedia dan teruji; write flow tidak dijalankan pada audit ini; amandemen punya race.</td></tr>
      <tr><td>Admin / SA</td><td>NEEDS IMPROVEMENT</td><td>User/audit/settings tersedia; halaman detail/roles/staff belum ada; audit mobile sulit dibaca.</td></tr>
      <tr><td>Security</td><td>HIGH RISK</td><td>Authorization read-only lulus; MFA tidak wajib, email verification tidak diwajibkan, rate limit belum lengkap.</td></tr>
      <tr><td>Data integrity</td><td>HIGH RISK</td><td>Booking/amandemen race, delete user non-transaksional, satu FK hilang.</td></tr>
      <tr><td>Operations</td><td>BLOCKED</td><td>Backup/restore/retensi dan monitoring/health belum tersedia; tidak dapat dinyatakan production-ready.</td></tr>
      <tr><td>Quality gate</td><td>NEEDS IMPROVEMENT</td><td>Typecheck/build/unit/E2E error-overlay-form (sebagian) lulus; lint gagal; CI tidak menjalankan lint/E2E.</td></tr>
    </table>
    <div class="callout danger"><b>Keputusan readiness:</b> NOT READY. Diperlukan Wave 0 (backup/retensi + nonaktifkan prototype klinis) dan Wave 1 (label, booking, MFA, observability) sebelum production review.</div>
    <h3>Temuan paling urgent</h3>
    ${findingsTable(top)}
    <h3>Coverage aktual</h3>
    ${table(['Metrik', 'Nilai'], [
      ['Route terinventarisasi', `${routes.length} (${coverage.routes.pages} page, ${coverage.routes.api} API, ${coverage.routes.errorBoundaries} error boundary)`],
      ['Screenshot', `${coverage.coverage.screenshotRecords} record / ${coverage.coverage.uniqueScreenshots} file unik`],
      ['Role diuji', coverage.coverage.rolesTested.join(', ')],
      ['Axe pages', `${coverage.coverage.axePages} (${coverage.coverage.axePagesWithViolations} dengan violation)`],
      ['Responsive checks', `${coverage.coverage.responsiveChecks} (${coverage.coverage.responsiveOverflowIssues} overflow)`],
      ['Finding', `${findings.length} (${verification.confirmed} confirmed, ${verification.needsVerification} perlu verifikasi)`],
    ])}
    <h3>Metodologi & skill yang digunakan</h3>
    ${table(['Skill', 'Tujuan / instruksi yang diterapkan', 'Bukti / hasil', 'Keterbatasan'], [
      ['universal-engineering-reliability', 'Baseline, discovery, evidence hierarchy, test nyata, readiness; references audit-routing/evidence dibaca', 'Inventories, findings register, test log, readiness', 'Tidak ada akses produksi/telemetry'],
      ['web-design-guidelines', 'Checklist a11y (label, aria, focus), form, animasi reduced-motion, tipografi, anti-pattern', 'A11Y-001/002/003/004/005, UX-002, PERF-003', 'Review source + DOM, bukan audit manual screen reader'],
      ['impeccable (audit rubric)', '5 dimensi: a11y, performance, theming, responsive, implementation integrity', 'Skor & temuan UI/UX', 'Detector binary tidak dijalankan (menghindari download eksternal); detector result NOT TESTED'],
      ['ui-ux-pro-max', 'Pencarian lokal: input labels, ARIA labels, touch target (web 24px + WCAG exception; proyek 44px)', 'Memperkuat A11Y-001 dan A11Y-005', 'Tidak dipakai untuk redesign; tidak persist design system'],
      ['frontend-design / design-taste-frontend', 'Diperiksa deskripsinya; berorientasi build/redesign', 'Tidak diterapkan karena audit-only dan desain Hafta sudah disetujui', 'Tidak ada output visual baru'],
      ['orchestration / orca-cli', 'Diperiksa; membutuhkan worker/branch/worktree', 'Tidak digunakan: audit read-only, tanpa branch/worktree baru', 'Audit dilakukan sequential'],
      ['find-skills', 'Tidak diperlukan: skill yang relevan sudah tersedia', '—', '—'],
      ['Browser', 'Playwright + Chrome channel untuk screenshot, axe, network, PDF print', '194 screenshot, 360 responsive checks, 132 halaman PDF', 'Firefox/WebKit/Safari nyata NOT TESTED'],
    ])}
    <h3>Keterbatasan audit</h3>
    <ul>
      <li>Write/mutation flow (booking, finalisasi, intake submit, consent, suspend, setting) tidak dijalankan untuk mencegah perubahan data; statusnya NOT TESTED/read-code.</li>
      <li>Firefox, WebKit, dan Safari nyata NOT TESTED; browser yang diuji Chromium (Chrome channel).</li>
      <li>Dependency advisory database tidak diakses (kebijakan tidak mengirim inventory ke layanan eksternal); vulnerability dependency = NOT TESTED.</li>
      <li>Backup/restore dan production RUM/observability tidak dapat diuji dari environment lokal.</li>
      <li>Error 500 auth/dashboard/global tidak diinjeksi ulang pada sesi audit ini; bukti berasal dari QA terkomit sebelumnya dan source review.</li>
      <li>Rate limit menyebabkan satu E2E form gagal; kegagalan ini menjadi bukti UX-004, bukan kegagalan fungsional form.</li>
    </ul>
  </section>`;
  add('00-executive-summary', '00 — Executive Summary', 'Kesiapan produk, coverage audit, temuan kritis, dan keputusan readiness.', ['<b>1.</b> Ringkasan eksekutif', '<b>2.</b> Laporan detail (01–11)', '<b>3.</b> Master report'], body);
}

/* ---------------- 01 UI/UX ---------------- */
{
  const items = pick('A11Y-001', 'A11Y-002', 'A11Y-003', 'A11Y-004', 'A11Y-005', 'UI-001', 'UI-002', 'UX-001', 'UX-002', 'UX-004', 'FUNC-002', 'GAP-001', 'RESP-001');
  const body = `
  <section class="section">
    <h2>1. Metode dan cakupan visual</h2>
    <p>Audit visual memakai rendering nyata Chromium pada production build lokal, 1440×900 dan 390×844 untuk seluruh halaman utama; 320/375/430/768/1024/1280/1920 diuji untuk overflow. Screenshot full-page diambil setelah scroll untuk memicu scroll-reveal. Data dummy.</p>
    ${table(['Aspek', 'Hasil'], [
      ['Screenshot', `${coverage.coverage.screenshotRecords} record`],
      ['Halaman publik', '18 route termasuk 404/403/401/status/maintenance'],
      ['Dashboard', 'Semua halaman per role yang dapat diakses; halaman terlarang diuji sebagai 404/403'],
      ['Axe', `${coverage.coverage.axePages} halaman; violation pada 2 halaman`],
      ['Font', 'Inter (utama), Poppins/Satisfy tersedia global'],
    ])}
    ${figure('original/public__1440-scrolled.png', 'Landing page — desktop 1440, setelah scroll reveal')}
    ${figure('original/public__390-scrolled.png', 'Landing page — mobile 390')}
    <h2>2. Konsistensi visual</h2>
    <p>Komposisi publik, auth, dan dashboard mengikuti bahasa visual Hafta (warm neutral, orange 300, radius besar, kartu lembut). Tidak ditemukan overflow horizontal pada 360 pengukuran. Masalah utama bukan estetika, melainkan aksesibilitas semantik dan beberapa inkonsistensi sistem.</p>
    <h3>2.1 Typography</h3>
    ${table(['Lokasi', 'H1 computed', 'Catatan'], [
      ['Landing', '48px / 55.2 / 700', 'Di atas skala H1 token (36/44), dapat diterima sebagai display hero'],
      ['Layanan', '48px / 48 / 700', 'Line-height 1.0; perlu dicek pada judul 2 baris'],
      ['Login', '30px / 36 / 700', 'Di antara H1 mobile/desktop'],
      ['Dashboard pasien', '30px / 36 / 800', 'Weight 800 tidak ada di skala token 600–700'],
      ['Dashboard lain', '28px / 37.3 / 600', 'Konsisten dengan H1 desktop token, tetapi berbeda dari dashboard pasien'],
    ])}
    <p class="muted">Temuan: UI-002. Rekomendasi: satu komponen heading/skala H1.</p>
    <h3>2.2 Warna dan token</h3>
    <p>466 nilai hex hardcoded ditemukan pada 68 file. Nilai dominan: <code>#181700</code> (127×), <code>#FAFAF8</code> (37×), <code>#e7e5e4</code> (25×). Token global mendefinisikan <code>--hafta-950</code> = <code>#040100</code>, sehingga ada drift halus pada teks/tombol. Tombol primary tetap konsisten orange Hafta 300.</p>
    <p class="muted">Temuan: UI-001. Ini technical debt visual, bukan alasan redesign.</p>
    <h3>2.3 Global components</h3>
    ${table(['Komponen', 'Status', 'Catatan'], [
      ['Button', 'PASS', 'Varian global dipakai; focus ring terlihat'],
      ['Input/Select/DatePicker', 'PARTIAL', 'State border/focus lulus E2E, tetapi label programatik gagal (A11Y-001)'],
      ['Tabs', 'FAIL (a11y)', 'aria-controls tanpa panel, kontras 3.65:1 (A11Y-003)'],
      ['Product tour', 'PARTIAL', 'UX berulang + ARIA invalid (UX-001/A11Y-004)'],
      ['ErrorState', 'PASS', 'Open layout, satu primary, reduced motion; lihat laporan 04'],
      ['Modal/Drawer', 'PASS (existing tests)', 'Overlay anchoring & focus trap diuji E2E'],
      ['Label', 'FAIL (critical)', 'Render span, bukan label (A11Y-001)'],
    ])}
    <h2>3. Temuan visual/UX detail</h2>
    ${items.map(findingCard).join('')}
    <h2>4. Evidence terpilih</h2>
    ${figure('annotated/A11Y-001_login_labels.png', 'A11Y-001 — label login tidak programatik')}
    ${figure('annotated/A11Y-001_settings_labels.png', 'A11Y-001 — input pengaturan gagal aturan label')}
    ${figure('annotated/A11Y-003_tabs.png', 'A11Y-003 — tabs grafik pasien')}
    ${figure('annotated/UX-001_tour_overlay.png', 'UX-001 — tour menutupi konten')}
    ${figure('annotated/GAP-001_therapy_mock.png', 'GAP-001 — prototype data klinis dummy')}
    <h2>5. Positive findings</h2>
    <ul>
      <li>Open layout error state dan landing page konsisten dengan identitas Hafta.</li>
      <li>Tidak ada horizontal overflow pada 360 pengukuran 320–1920 px.</li>
      <li>Fokus keyboard terlihat pada primary action; axe bersih pada 9/11 halaman yang dipindai.</li>
      <li>Empty state, loading state, dan kartu informasi memiliki hierarki yang jelas.</li>
    </ul>
  </section>`;
  add('01-ui-ux-design-system', '01 — UI/UX & Design System Audit', 'Tipografi, warna, komponen global, hierarchy, dan temuan UX.', ['<b>1.</b> Metode & cakupan', '<b>2.</b> Konsistensi visual', '<b>3.</b> Temuan detail', '<b>4.</b> Evidence', '<b>5.</b> Positive findings'], body);
}

/* ---------------- 02 Responsive/a11y/animation ---------------- */
{
  const a11yFindings = pick('A11Y-001', 'A11Y-002', 'A11Y-003', 'A11Y-004', 'A11Y-005', 'A11Y-006', 'UX-001', 'UX-003', 'PERF-003');
  const axeRows = visual.axe.map((a) => [esc(a.url), esc(a.role), a.violations?.length ? a.violations.map((v) => `${v.id} (${v.impact}, ${v.nodes})`).join('; ') : '0 violation']);
  const body = `
  <section class="section">
    <h2>1. Responsive</h2>
    <p>${responsive.checks} pengukuran pada 320/375/390/430/768/1024/1280/1440/1920 px untuk 18 halaman publik dan 17 kombinasi dashboard-role. Hasil: <b>0 body overflow</b>.</p>
    ${table(['Viewport', 'Hasil', 'Catatan'], [
      ['320–430', 'PASS (layout)', 'Tidak ada horizontal scroll; target sentuh 32–40px menjadi isu terpisah'],
      ['768', 'PASS', 'Sidebar dashboard berubah menjadi nav mobile; 4 halaman diuji visual'],
      ['1024–1920', 'PASS', 'Konten maksimal 1600px, tidak ada clipping'],
      ['Tabel audit mobile', 'PARTIAL', 'Wrapper horizontal scroll ada, tetapi tanpa affordance (RESP-001)'],
      ['Viewport pendek', 'PASS', 'Konten error dashboard dapat discroll, tidak terpotong'],
    ])}
    ${figure('original/user_dashboard_768.png', 'Dashboard pasien — tablet 768')}
    ${figure('original/public__768-scrolled.png', 'Landing — tablet 768')}
    ${figure('annotated/A11Y-004_touch_targets.png', 'A11Y-005 — target sentuh 40px')}
    ${figure('annotated/RESP-001_audit_table.png', 'RESP-001 — tabel audit pada mobile')}
    <h2>2. Accessibility (WCAG 2.2 AA target)</h2>
    <p>Axe-core 4.13 dijalankan pada 11 halaman. Dua halaman memiliki violation: patient dashboard (4 rule) dan settings (1 rule). 9 halaman lain tidak memiliki violation otomatis. Temuan manual menambahkan label form, touch target, skip link, dan heading hierarchy.</p>
    ${table(['Halaman', 'Role', 'Violation axe'], axeRows)}
    <p class="small">Pemeriksaan a11y tambahan menemukan <b>aria-allowed-attr</b> pada /dashboard/documents dan /dashboard/profile saat product tour aktif (A11Y-004); kedua halaman tidak termasuk 11 halaman axe pertama.</p>
    ${table(['Kriteria', 'Status', 'Bukti'], [
      ['Nama aksesibel input', 'FAIL', '7 input login/register/forgot + 4 settings tanpa label programatik'],
      ['ARIA valid', 'FAIL', 'Tabs aria-controls; tour aria-expanded pada header'],
      ['Kontras teks', 'FAIL (2 node)', 'Tab tidak aktif 3.65:1; sisanya incomplete karena background foto'],
      ['Touch target', 'PARTIAL', 'Banyak kontrol 40px; WCAG 24px lulus, target proyek 44px belum'],
      ['Keyboard/focus', 'PASS (spot)', 'Focus ring terlihat; overlay E2E keyboard lulus'],
      ['Skip link', 'FAIL', 'Tidak ada skip link pada 12 halaman'],
      ['Heading', 'PARTIAL', 'Tidak ada h1 ganda; footer melompat ke h3; therapy-analysis tanpa h1'],
      ['Alt text', 'PASS', '0 gambar tanpa alt pada halaman yang dipindai'],
      ['Reduced motion', 'PASS', 'Error entrance none; illustration motion berhenti'],
    ])}
    <h2>3. Animation</h2>
    ${table(['Lapisan', 'Owner', 'Properti', 'Status'], [
      ['Outer error wrapper', 'CSS hafta-error-enter', 'opacity + translateY, sekali', 'PASS'],
      ['Ilustrasi error', 'Motion motion/react', 'transform kecil, sekali', 'PASS'],
      ['Tipografi', 'Statis', '—', 'PASS'],
      ['Button', 'Global Button', 'background/color/focus', 'PASS'],
      ['Retry spinner', 'CSS animate-spin', 'rotasi saat pending', 'PASS'],
      ['Reduced motion', 'CSS + useReducedMotion', 'motion dimatikan', 'PASS (runningAnimations 0)'],
    ])}
    <p>Dua engine (motion 14.9.1 dan framer-motion 13.1.0) tetap ada dan dipakai; tidak ditemukan konflik properti pada halaman error. Duplikasi engine adalah ARCH-002, bukan bug fungsional.</p>
    <h2>4. Temuan detail</h2>
    ${a11yFindings.map(findingCard).join('')}
    <h2>5. Keterbatasan</h2>
    <ul><li>Firefox/WebKit/Safari nyata NOT TESTED.</li><li>Screen reader nyata (NVDA/VoiceOver) NOT TESTED; axe + DOM manual digunakan.</li><li>Zoom 200%/reflow otomatis belum diuji, hanya pengukuran viewport.</li></ul>
  </section>`;
  add('02-responsive-accessibility-animation', '02 — Responsive, Accessibility & Animation', 'Pengujian 9 viewport, axe WCAG 2.2 AA, motion ownership, dan temuan aksesibilitas.', ['<b>1.</b> Responsive', '<b>2.</b> Accessibility', '<b>3.</b> Animation', '<b>4.</b> Temuan detail', '<b>5.</b> Keterbatasan'], body);
}

/* ---------------- 03 Functional ---------------- */
{
  const functional = pick('GAP-001', 'DATA-001', 'DATA-002', 'DATA-003', 'FUNC-001', 'FUNC-002', 'SEC-002');
  const statusRows = features.map((f) => [esc(f.id), esc(f.name), esc(f.status), esc(list(f.roles)), esc(f.evidence)]);
  const body = `
  <section class="section">
    <h2>1. Feature inventory (${features.length})</h2>
    ${table(['ID', 'Fitur', 'Status', 'Role', 'Bukti utama'], statusRows)}
    <h2>2. Ringkasan per domain</h2>
    ${table(['Domain', 'Complete/Partial', 'Catatan'], [
      ['Public', '4 complete', 'Semua route publik merender, link internal 14/14 resolve'],
      ['Auth', '2 complete, 2 partial', 'Login/session berfungsi; verifikasi email & MFA belum diwajibkan'],
      ['Patient', '5 complete-read, 1 partial', 'Booking write belum diuji; race DATA-001'],
      ['Clinical', '3 complete (code/read)', 'Write flow NOT TESTED; PDF/authorization teruji'],
      ['Admin', '4 complete-read, 1 partial', 'Halaman detail/roles/staff SA belum ada'],
      ['Prototype', '1 mock', '/therapy-analysis — GAP-001'],
      ['Finance', 'NOT APPLICABLE', 'Tidak ada requirement/schema'],
      ['Operations', 'NOT IMPLEMENTED', 'Backup/monitoring/health'],
    ])}
    <h2>3. Role-permission matrix</h2>
    ${table(['Route', ...roles.map((r) => r.role)], roleMatrixRows())}
    <p class="small muted">Matriks ini berasal dari lib/permissions/dashboard-routes.ts. Halaman tetap dapat menolak (404/redirect) karena guard page yang lebih ketat; lihat FUNC-001.</p>
    <h2>4. User journey yang diperiksa</h2>
    ${table(['Journey', 'Hasil', 'Catatan'], [
      ['Pengunjung → layanan → kontak/WhatsApp', 'PASS (read)', 'Link dan CTA tersedia; peta iframe termuat'],
      ['Pasien login → dashboard → jadwal', 'PASS (read)', 'Session, role nav, data scope'],
      ['Pasien lihat riwayat → PDF', 'PASS', 'PDF own 200; foreign 404; print page 404'],
      ['Staf login → pasien → detail', 'PASS (read)', 'Daftar pasien dan detail drawer'],
      ['Terapis → rekam medis', 'PASS (read)', 'Empty state pencarian; write not tested'],
      ['Admin → pengguna → audit', 'PASS (read)', 'Tabel/aksi tersedia; mobile table isu'],
      ['SA → pengaturan/maintenance', 'PASS (read)', 'Form tampil; save not tested'],
      ['Session expiry / server error', 'PASS (error UI)', 'Error 401/500 source + previous runtime evidence'],
    ])}
    <h2>5. Temuan fungsional</h2>
    ${functional.map(findingCard).join('')}
    <h2>6. Product validation questions</h2>
    <ul>
      <li>Apakah /therapy-analysis akan dijadikan fitur? Jika ya, definisikan requirement, sumber data, disclaimer AI, dan review klinis.</li>
      <li>Apakah halaman detail pengguna/roles/staff masuk v1 atau cukup drawer + matrix code-defined?</li>
      <li>Apakah STAFF memang tidak boleh download dokumen (saat ini 403) atau hanya belum diberi permission?</li>
      <li>Apakah verifikasi email wajib untuk semua pasien atau hanya operasi sensitif?</li>
    </ul>
  </section>`;
  add('03-functional-business-logic', '03 — Functional & Business Logic', 'Inventory fitur, matriks role, journey, dan gap fungsional.', ['<b>1.</b> Feature inventory', '<b>2.</b> Ringkasan domain', '<b>3.</b> Role matrix', '<b>4.</b> Journey', '<b>5.</b> Temuan', '<b>6.</b> Pertanyaan produk'], body);
}

/* ---------------- 04 Bugs ---------------- */
{
  const bugs = pick('DATA-001', 'DATA-002', 'DATA-003', 'DATA-004', 'UX-004', 'PERF-003', 'GAP-001', 'A11Y-001');
  const body = `
  <section class="section">
    <h2>1. Bug register</h2>
    <p>Fokus pada defect/regresi yang terverifikasi. Mutation flow tidak dijalankan; defect data ditemukan lewat source + skema + constraint DB.</p>
    ${findingsTable(bugs)}
    <h2>2. Error system regression</h2>
    <p>Hafta Unified Error System pada commit ini tetap mempertahankan shell dashboard dan tidak mengarahkan ke landing page. Pengujian runtime saat ini: 404/403/status dashboard (200 + UI/noindex karena streaming), 401/404 public, 403 public, 503, status. Error 500 public/auth/dashboard/global memakai bukti QA sebelumnya (source tidak berubah).</p>
    ${table(['Skenario', 'Status HTTP', 'Hasil UI', 'Bukti'], [
      ['404 public', '404', 'Public 404 + navbar/footer', 'Screenshot public_halaman-tidak-ada'],
      ['404 dashboard', '200 + noindex', 'Dashboard 404 dalam shell', 'err-dashboard-404'],
      ['403 dashboard', '200', '403 dalam shell', 'err-dashboard-403'],
      ['500 public/auth', '500', 'Error boundary + ref', 'QA error-review sebelumnya'],
      ['500 dashboard', '200 (streaming)', 'Error di main content', 'QA error-review sebelumnya'],
      ['Global error', '500', 'Standalone fatal', 'QA error-review sebelumnya'],
      ['503 maintenance', '200', 'Standalone 503', 'public_maintenance_1440'],
    ])}
    ${figure('original/err-dashboard-404-1440.png', '404 dashboard — shell dipertahankan')}
    ${figure('original/err-dashboard-403-1440.png', '403 dashboard — shell dipertahankan')}
    ${figure('original/error-500-public-1440.png', '500 public — error boundary + referensi (QA sebelumnya)')}
    ${figure('original/error-500-dashboard-1440.png', '500 dashboard — shell + main content error')}
    ${figure('original/error-500-global-1440.png', 'Global 500 — fallback mandiri')}
    ${figure('original/error-503-maintenance-1440.png', '503 maintenance')}
    <h2>3. Console/runtime</h2>
    <p>Pada audit visual, 1 event React hydration #418 sempat tercatat pada /dashboard/appointments; tidak tereproduksi pada 20 fresh load berikutnya. Artefak awal juga mengandung listener leak yang menduplikasi error ke banyak record. Status: <b>suspected intermittent</b>, perlu monitoring (INFRA-002).</p>
    <p>Console error lain yang teramati adalah 404 resource yang disengaja (halaman not-found) dan 429 rate limit saat pengujian login berulang (UX-004).</p>
    <h2>4. Regression test recommendation</h2>
    <ul>
      <li>Booking concurrency (dua request paralel) → satu appointment.</li>
      <li>Amandemen ganda → satu amandemen aktif.</li>
      <li>Label/axe untuk login + settings.</li>
      <li>E2E auth memakai storageState, bukan login berulang.</li>
      <li>Error boundary 500 di-inject hanya di dev/staging dengan feature flag, bukan route produksi.</li>
    </ul>
  </section>`;
  add('04-bug-regression', '04 — Bug & Regression Audit', 'Bug register, error system regression, console/runtime, dan rekomendasi test.', ['<b>1.</b> Bug register', '<b>2.</b> Error system', '<b>3.</b> Console/runtime', '<b>4.</b> Regression test'], body);
}

/* ---------------- 05 Security ---------------- */
{
  const sec = pick('SEC-001', 'SEC-002', 'SEC-003', 'DATA-004', 'PRIV-001', 'PRIV-002', 'INFRA-003');
  const apiRows = apiSec.cases.map((c) => [esc(c.role), `<code>${esc(c.url)}</code>`, String(c.status)]);
  const idorRows = idor.cases.map((c) => [esc(c.role), `<code>${esc(c.url)}</code>`, String(c.status)]);
  const body = `
  <section class="section">
    <h2>1. Metode dan batas etika</h2>
    <p>Pengujian read-only pada local production build, akun dummy, tanpa eksploitasi destruktif. Tidak ada data pasien nyata yang ditampilkan. Mutasi akun/role/suspend tidak dijalankan.</p>
    <h2>2. Authentication</h2>
    ${table(['Kontrol', 'Status', 'Bukti'], [
      ['Session cookie', 'PASS (lokal)', 'HttpOnly, SameSite=Lax; Secure tidak dapat diverifikasi pada http'],
      ['Login generic error', 'PASS', 'Email ada/tidak ada → pesan sama "Invalid email or password"'],
      ['Reset request generic', 'PASS', 'Non-existent email → 200 pesan generik'],
      ['MFA ADMIN/SA', 'FAIL (requirement)', 'Opt-in, tidak wajib — SEC-001'],
      ['Email verification', 'PARTIAL', 'Didukung, tidak diwajibkan — SEC-002'],
      ['Session revoke/suspend', 'PASS (code)', 'Sessions dihapus saat suspend; audit'],
      ['Rate limit auth', 'PARTIAL', 'Per IP ada (429 teramati); per akun belum — SEC-003'],
    ])}
    <h2>3. Authorization live probes</h2>
    <p>API tanpa sesi → 401. Dengan role, endpoint hanya mengembalikan scope yang diizinkan. Dokumen milik pasien visible 200; hidden 403; dokumen pasien lain 403 untuk USER; STAFF 403 (tidak punya download); ADMIN 200.</p>
    ${table(['Role', 'Endpoint', 'Status'], apiRows)}
    ${table(['Role', 'Endpoint', 'Status'], idorRows)}
    <p class="small">Catatan: 200 pada dokumen terapis berarti terapis memiliki assignment aktif; pengujian IDOR objektif ada di tests/authorization/clinical-scope.test.ts (159 unit test lulus, termasuk 33 authorization).</p>
    <h2>4. Application security</h2>
    ${table(['Kontrol', 'Status', 'Bukti/Catatan'], [
      ['SQL injection', 'PASS', 'Drizzle parameterized; raw SQL memakai parameter'],
      ['XSS', 'PASS (review)', 'Tidak ada dangerouslySetInnerHTML pada data pengguna; CSP nonce'],
      ['CSRF', 'PASS (platform)', 'Server Actions origin check + trustedOrigins'],
      ['Open redirect', 'PASS', 'isSafeInternalPath; login callback tetap /dashboard'],
      ['Upload', 'PASS (review)', 'MIME allowlist, 10MB, random key, private R2, attachment'],
      ['Security headers', 'PASS', 'CSP nonce, HSTS prod, X-Frame, Referrer, Permissions-Policy'],
      ['CSP residual', 'ACCEPTED RISK', "style-src 'unsafe-inline'; script-src google.com lebih luas dari kebutuhan"],
      ['Rate limit', 'PARTIAL', 'Auth IP; export/public belum — SEC-003'],
      ['Error disclosure', 'PARTIAL', 'deleteUser mengembalikan error.message — DATA-004'],
    ])}
    <h2>5. Privacy & healthcare data</h2>
    <ul>
      <li>Error/reference tidak memuat nama, diagnosis, atau isi rekam; screenshot bukti memakai dummy.</li>
      <li>Audit metadata memuat email target dan teks bebas (PRIV-001).</li>
      <li>Retensi/backup belum ditetapkan (INFRA-001).</li>
      <li>Role data tidak disimpan di localStorage; session HttpOnly.</li>
      <li>AI/9Router tidak menerima data pasien pada aplikasi production; prototype therapy-analysis memakai mock, bukan data nyata.</li>
    </ul>
    <h2>6. Database integrity</h2>
    ${table(['Metrik', 'Nilai'], [['Tabel', dbMeta.tables.length], ['Foreign key', dbMeta.fkCount], ['Unique constraint', dbMeta.uniqueCount], ['Appointment constraints unik', dbMeta.apptConstraints.filter((c) => /UNIQUE|EXCLUDE/.test(c.def)).length], ['FK rescheduled_from_id', dbMeta.rescheduledFk.length]])}
    <p>Ditemukan: booking race (DATA-001), amandemen race (DATA-002), consent non-atomik (DATA-003), delete account non-transaksional (DATA-004), FK hilang (DATA-005).</p>
    <h2>7. Temuan detail</h2>
    ${sec.map(findingCard).join('')}
    <h2>8. Keterbatasan</h2>
    <ul><li>Dependency CVE = NOT TESTED (tidak ada advisory DB lokal; tidak mengirim inventory ke layanan eksternal).</li><li>Uji beban/brute force skala penuh tidak dilakukan.</li><li>Konfigurasi production (cookie Secure, host, WAF) tidak dapat diverifikasi dari lokal.</li></ul>
  </section>`;
  add('05-security-privacy-data-integrity', '05 — Security, Privacy & Data Integrity', 'Authentication, authorization, API probes, privacy, dan integritas database.', ['<b>1.</b> Metode', '<b>2.</b> Authentication', '<b>3.</b> Authorization', '<b>4.</b> Application security', '<b>5.</b> Privacy', '<b>6.</b> Database', '<b>7.</b> Temuan', '<b>8.</b> Keterbatasan'], body);
}

/* ---------------- 06 Performance ---------------- */
{
  const perfFindings = pick('PERF-001', 'PERF-002', 'PERF-003', 'INFRA-002');
  const rows = perf.results.map((r) => [esc(r.role), esc(r.url), String(r.run), `${Math.round(r.lcp)} ms`, r.cls.toFixed(4), `${Math.round(r.ttfb)} ms`, `${Math.round(r.transferTotal / 1024)} KB`, `${Math.round(r.jsBytes / 1024)} KB`]);
  const body = `
  <section class="section">
    <h2>1. Environment pengukuran</h2>
    ${table(['Field', 'Nilai'], [['Build', 'Production (next start)'], ['Browser', 'Chrome channel, Playwright'], ['Viewport', '1440×900'], ['Jaringan', 'Lokal, tanpa throttling'], ['Cache', 'Context baru per run (cold cache)'], ['Database', 'Neon development'], ['Catatan', 'Bukan RUM produksi; angka lokal tidak boleh diklaim sebagai production performance']])}
    <h2>2. Hasil</h2>
    ${table(['Role', 'Halaman', 'Run', 'LCP', 'CLS', 'TTFB', 'Transfer', 'JS'], rows)}
    ${table(['Observasi', 'Nilai'], [
      ['CLS', '0–0.0018 (sangat baik)'],
      ['TTFB dashboard run 1', '1.465 ms (cold), run 2 408 ms'],
      ['LCP dashboard run 1', '2.952 ms; run 2 1.124 ms'],
      ['JS dashboard', '579 KB transfer'],
      ['JS progress', '608 KB transfer'],
      ['Bundle chunk terbesar', '420 KB + 229 KB (build artifacts)'],
      ['Foto publik', 'beberapa aset 1.5–2.0 MB'],
    ])}
    <div class="callout"><b>Interpretasi:</b> variasi besar menunjukkan cold start/query/cache lokal. Perlu RUM produksi sebelum optimasi agresif. CLS tidak menjadi masalah.</div>
    <h2>3. Loading & skeleton</h2>
    <p>24 route dashboard memiliki loading.tsx; halaman status/forbidden/print mengandalkan state cepat/PDF viewer. Skeleton tidak dapat ditahan secara andal pada audit ini (navigasi klien tidak berhasil dipicu dengan delay), sehingga perbandingan skeleton-vs-loaded ditandai <b>NOT TESTED</b>.</p>
    <h2>4. Temuan</h2>
    ${perfFindings.map(findingCard).join('')}
    <h2>5. Rekomendasi pengukuran lanjutan</h2>
    <ul><li>Aktifkan RUM (LCP/INP/CLS/TTFB) dengan segmentasi role dan koneksi.</li><li>Ukur query layout dashboard dan cache yang aman per user.</li><li>Code-split chart/tour/motion; audit import ikon.</li><li>Kompres aset publik dan ukur ulang di produksi.</li></ul>
  </section>`;
  add('06-performance-reliability', '06 — Performance & Reliability', 'Metrik LCP/CLS/TTFB lokal, bundle, aset, loading, dan observability.', ['<b>1.</b> Environment', '<b>2.</b> Hasil', '<b>3.</b> Loading', '<b>4.</b> Temuan', '<b>5.</b> Rekomendasi'], body);
}

/* ---------------- 07 Architecture ---------------- */
{
  const archFindings = pick('ARCH-001', 'ARCH-002', 'UI-001', 'DATA-005', 'FUNC-001');
  const body = `
  <section class="section">
    <h2>1. Arsitektur aktual</h2>
    <div class="arch">
      <div class="row"><div class="node"><b>Browser</b>React 19 · App Router · client components (shell, forms, motion)</div></div>
      <div class="row"><div class="node"><b>proxy.ts</b>CSP nonce · rate limit auth (DB) · maintenance rewrite · host routing</div></div>
      <div class="row"><div class="node"><b>Server Components / Actions</b>layouts, page guards, requireSession/requirePermission, Zod</div><div class="node"><b>API routes</b>auth, cron, documents, notifications, stats, avatar, reviews, regions</div></div>
      <div class="row"><div class="node"><b>server/queries</b>scope objektif + Drizzle</div><div class="node"><b>server/actions</b>mutasi + audit</div><div class="node"><b>db/schema</b>25 tabel · 44 FK · 38 migration</div></div>
      <div class="row"><div class="node"><b>Neon PostgreSQL</b>neon-http driver (tanpa interactive transaction)</div><div class="node"><b>Cloudflare R2</b>dokumen privat</div><div class="node"><b>Better Auth</b>session cookie · 2FA opt-in</div></div>
    </div>
    <p>Pemisahan app/components/server/db/lib konsisten. Boundary server/client jelas pada mayoritas halaman. Kelemahan utama: invariant data bergantung pada application check karena driver HTTP tidak mendukung transaksi interaktif; observability tidak ada; beberapa prototype/komponen mati tertinggal.</p>
    <h2>2. Inventory</h2>
    ${table(['Aspek', 'Jumlah'], [
      ['Route', routes.length],
      ['Page route', coverage.routes.pages],
      ['API route', coverage.routes.api],
      ['Dynamic page', coverage.routes.dynamic],
      ['Komponen', components.total],
      ['Server action file', '34'],
      ['Query file', '— (lihat server/queries)'],
      ['Client component (use client)', '164 file'],
      ['Hardcoded hex', '466 pada 68 file'],
      ['Type any/as any', '11'],
      ['Migrations', '38 (drizzle check: Everything fine)'],
    ])}
    <h2>3. Dependency & kode mati</h2>
    ${table(['Dependency', 'Versi', 'Status', 'Catatan'], [
      ['next', 'latest → 16.3.0', 'RISK', 'Spec "latest" tidak reproducible'],
      ['motion', '14.9.1', 'KEEP', 'Dipakai animate-ui/error illustration'],
      ['framer-motion', '13.1.0', 'KEEP/RISK', 'Dipakai shell/auth; duplikasi engine'],
      ['@animate-ui/react', '2.4.2', 'KEEP', 'Ikon/loader'],
      ['jspdf', '3.0.1', 'UNUSED', 'Tidak diimpor source'],
      ['html2canvas', '1.4.1', 'UNUSED', 'Tidak diimpor source'],
      ['shadcn', '4.16.2', 'UNUSED (runtime)', 'CLI di dependencies'],
      ['@radix-ui/react-slot', '1.3.3', 'UNUSED', 'Tidak diimpor source'],
      ['package-lock.json', 'Mei/Ags 2026', 'STALE', 'Dua lockfile dengan pnpm'],
    ])}
    <p>Delapan primitive UI tidak diimpor (pagination, sheet, chart, number-input, print-button, print-footer, separator, notification-inbox-popover). Sebagian mungkin roadmap; perlu keputusan pemilik.</p>
    <h2>4. Temuan</h2>
    ${archFindings.map(findingCard).join('')}
    <h2>5. Positive findings</h2>
    <ul><li>Authorization objektif terpusat di query layer (bukan hanya UI).</li><li>Audit event untuk login, mutasi klinis, export, role, consent.</li><li>Drizzle migration konsisten; tidak ada raw SQL injection path yang ditemukan.</li><li>Error system terpusat dan context-aware (lihat laporan 04).</li></ul>
  </section>`;
  add('07-architecture-code-quality-dependencies', '07 — Architecture, Code Quality & Dependencies', 'Peta arsitektur, inventory, dependency, kode mati, dan temuan teknis.', ['<b>1.</b> Arsitektur', '<b>2.</b> Inventory', '<b>3.</b> Dependency', '<b>4.</b> Temuan', '<b>5.</b> Positive findings'], body);
}

/* ---------------- 08 Infra/testing ---------------- */
{
  const infra = pick('INFRA-001', 'INFRA-002', 'INFRA-003', 'TEST-001', 'ARCH-001', 'SEC-003');
  const body = `
  <section class="section">
    <h2>1. Baseline environment</h2>
    ${table(['Field', 'Nilai'], [['Branch / commit', `${audit.branch} / ${audit.commit}`], ['Node / pnpm', `${audit.node} / ${audit.pnpm}`], ['Next / React', `${audit.next} / ${audit.react}`], ['CI Node', '22 (berbeda dari lokal 24)'], ['Package manager', 'pnpm 10.28.0 + package-lock.json stale'], ['Hosting config', 'vercel.json cron harian 01:00 UTC; tidak ada workflow deploy eksplisit']])}
    <h2>2. Quality gate aktual</h2>
    ${table(['Perintah', 'Exit', 'Hasil'], [
      ['pnpm typecheck', '0', 'PASS'],
      ['pnpm build', '0', 'PASS (48.8s)'],
      ['pnpm test', '0', '159 test / 17 file PASS'],
      ['pnpm lint', '1', '440 problems (343 error, 97 warning)'],
      ['pnpm test:e2e:errors', '0', '8/8 PASS'],
      ['pnpm test:e2e:overlays', '0', '4/4 PASS'],
      ['pnpm test:e2e:forms', '1', '4/5 PASS; 1 gagal karena rate limit login (UX-004), bukan form'],
      ['drizzle-kit check', '0', 'Everything fine'],
    ])}
    <pre class="mono" style="white-space:pre-wrap;max-height:60mm;overflow:hidden">${esc(tests.lint)}</pre>
    <h2>3. CI/CD</h2>
    <p>CI menjalankan checkout, pnpm, Node 22, install frozen, typecheck, unit test, build. <b>Tidak</b> menjalankan lint atau E2E (dikomentari). Tidak ada step deploy/rollback; Vercel cron terkonfigurasi.</p>
    <h2>4. Environment & secrets</h2>
    <ul>
      <li><code>.env</code> tidak terlacak; <code>.env.example</code> tersedia; tidak ada secret ditemukan di repo.</li>
      <li><code>PUBLIC_APP_HOST</code> dipakai proxy tetapi tidak ada di .env.example (INFRA-003).</li>
      <li>Dua lockfile; <code>next: latest</code> (ARCH-001).</li>
      <li>Backup/restore & monitoring tidak ada (INFRA-001/002).</li>
    </ul>
    <h2>5. Readiness blockers</h2>
    ${table(['Blocker', 'Prioritas', 'Dampak'], [['Backup/restore/retensi', 'P0', 'Tidak dapat production'], ['MFA staf', 'P1', 'Risiko account takeover'], ['Booking race', 'P1', 'Jadwal ganda'], ['Label form', 'P1', 'Aksesibilitas kritis'], ['Monitoring/health', 'P1', 'Insiden tidak terdeteksi'], ['Lint/CI gate', 'P2', 'Regresi lolos'], ['Prototype klinis', 'P1', 'Kebingungan pasien']])}
    <h2>6. Temuan</h2>
    ${infra.map(findingCard).join('')}
  </section>`;
  add('08-infrastructure-testing-readiness', '08 — Infrastructure, Testing & Production Readiness', 'Baseline environment, quality gate, CI/CD, blocker, dan risk register.', ['<b>1.</b> Baseline', '<b>2.</b> Quality gate', '<b>3.</b> CI/CD', '<b>4.</b> Env & secrets', '<b>5.</b> Blockers', '<b>6.</b> Temuan'], body);
}

/* ---------------- 09 Feature gaps ---------------- */
{
  const gapRows = features.map((f) => [esc(f.id), esc(f.name), esc(f.status), esc(f.requirement), esc(f.notes)]);
  const gapFindings = pick('GAP-001', 'SEC-001', 'SEC-002', 'FUNC-001', 'DATA-003', 'INFRA-001');
  const body = `
  <section class="section">
    <h2>1. Ringkasan completeness</h2>
    ${table(['Status', 'Jumlah', 'Contoh'], [
      ['COMPLETE', '22', 'Landing, auth dasar, patient read, PDF, error system, audit viewer'],
      ['PARTIAL', '7', 'Email verification, MFA, booking submit, metadata, SA detail'],
      ['PARTIAL / NOT IMPLEMENTED', '1', 'SA roles/staff pages'],
      ['MOCK/PLACEHOLDER', '1', '/therapy-analysis'],
      ['NOT IMPLEMENTED', '1', 'Backup/monitoring/health'],
      ['NOT APPLICABLE', '1', 'Finance'],
    ])}
    <h2>2. Inventory</h2>
    ${table(['ID', 'Fitur', 'Status', 'Requirement', 'Catatan'], gapRows)}
    <h2>3. Gap categories</h2>
    <h3>A. Confirmed missing requirement</h3>
    <ul><li>MFA wajib ADMIN/SA (AUTH-005) — SEC-001.</li><li>Verifikasi email sebelum operasi sensitif (AUTH-002) — SEC-002.</li><li>Backup/restore/retensi (SECURITY §20) — INFRA-001.</li><li>Monitoring error produksi (REMAINING-WORK §8) — INFRA-002.</li><li>Halaman SA detail/roles/staff (SA-001/002/003) — belum ada; detail drawer parsial.</li></ul>
    <h3>B. Incomplete existing feature</h3>
    <ul><li>Booking/approval: UI lengkap, race invariant belum DB-level.</li><li>Amandemen: workflow ada, uniqueness belum DB-level.</li><li>Consent: UI/read ada, transaksi dua tabel belum atomik.</li><li>Metadata dashboard: title generik.</li></ul>
    <h3>C. Operational/reliability gap</h3>
    <ul><li>Rate limit per akun/export/public endpoint.</li><li>Health check/alert.</li><li>CI lint/E2E.</li><li>Stale lockfile/dependency mati.</li></ul>
    <h3>D. Proposed enhancement (bukan mandatory)</h3>
    <ul><li>Onboarding terpadu menggantikan tour per halaman.</li><li>Card view audit log mobile.</li><li>Token/typography pass.</li><li>Kompresi aset dan RUM.</li></ul>
    <h2>4. Temuan gap utama</h2>
    ${gapFindings.map(findingCard).join('')}
    <h2>5. Pertanyaan product validation</h2>
    <ol>
      <li>Apakah /therapy-analysis dilanjutkan sebagai fitur? Jika ya, siapa pemilik klinis dan data source-nya?</li>
      <li>Apakah SA perlu halaman detail pengguna/roles/staff, atau drawer + matrix code-defined cukup untuk v1?</li>
      <li>Apakah STAFF boleh mengunduh dokumen pasien? Saat ini 403 karena permission tidak diberikan.</li>
      <li>Apakah semua pasien wajib verifikasi email, atau hanya sebelum booking/intake/export?</li>
      <li>Apakah retensi rekam medis mengikuti kebijakan klinik tertentu? Belum ada requirement tertulis.</li>
    </ol>
  </section>`;
  add('09-feature-completeness', '09 — Feature Completeness & Product Gap Analysis', 'Klasifikasi fitur, gap requirement, dan pertanyaan validasi produk.', ['<b>1.</b> Ringkasan', '<b>2.</b> Inventory', '<b>3.</b> Gap categories', '<b>4.</b> Temuan', '<b>5.</b> Product questions'], body);
}

/* ---------------- 10 Roadmap ---------------- */
{
  const rows = remediation.map((r) => [esc(r.packageId), esc(r.wave), badge(r.priority), esc(r.title), esc(r.findingIds.join(', ')), esc(r.effort), esc(r.risk)]);
  const allRows = findings.map((f) => [esc(f.id), badge(f.severity), esc(f.title), esc(f.urgency), esc(f.effort), esc(list(f.dependencies))]);
  const body = `
  <section class="section">
    <h2>1. Urutan remediasi</h2>
    <p>Urutan mempertimbangkan risiko, dependency, dan root cause. Satu paket dapat menutup banyak temuan. Jangan memulai implementasi tanpa persetujuan pemilik proyek.</p>
    ${table(['Paket', 'Wave', 'Prioritas', 'Judul', 'Finding', 'Effort', 'Risiko'], rows)}
    <div class="arch">
      <div class="row"><div class="node"><b>RP-0</b>Backup/retensi + nonaktifkan prototype</div></div>
      <div class="row"><div class="node"><b>RP-1</b>Label · booking · MFA · observability</div></div>
      <div class="row"><div class="node"><b>RP-2</b>Constraint/transaksi · CI · dependency</div><div class="node"><b>RP-3</b>Verifikasi email · rate limit · audit redaksi</div></div>
      <div class="row"><div class="node"><b>RP-4</b>A11y · tour · touch target</div><div class="node"><b>RP-5</b>Token · metadata · mobile table · aset</div></div>
    </div>
    <h2>2. Register prioritas</h2>
    ${table(['ID', 'Prioritas', 'Temuan', 'Urgency', 'Effort', 'Dependency'], allRows)}
    <h2>3. Acceptance gate per wave</h2>
    ${table(['Wave', 'Gate'], [
      ['0', 'Runbook restore + drill; route prototype tidak dapat diakses production; sign-off klinik'],
      ['1', 'Booking invariant DB; label axe 0; MFA wajib; error monitoring + alert; health check'],
      ['2', 'Amandemen/consent atomic; delete transactional; lint+E2E CI hijau; dependency pinned'],
      ['3', 'Email verification policy; rate limit per akun/export; audit meta redacted'],
      ['4', 'Axe 0 pada halaman utama; touch target 44; tour tidak menghalangi; skip link'],
      ['5', 'Token/typography pass; title unik; audit mobile; aset <300KB; RUM baseline'],
    ])}
    <h2>4. Catatan eksekusi</h2>
    <ul>
      <li>Jangan mengubah data klinis saat remediasi; gunakan migration additive dan backup.</li>
      <li>Booking constraint memerlukan keputusan representasi waktu (date + start + duration) dan migration data.</li>
      <li>Perbaikan Label bersifat global; regression test axe wajib.</li>
      <li>Prototype /therapy-analysis sebaiknya dinonaktifkan lebih dulu (XS) sebelum perbaikan besar.</li>
    </ul>
  </section>`;
  add('10-remediation-roadmap', '10 — Prioritized Remediation Roadmap', 'Wave 0–5, paket remediasi, dependency, effort, dan acceptance gate.', ['<b>1.</b> Urutan remediasi', '<b>2.</b> Register prioritas', '<b>3.</b> Acceptance gate', '<b>4.</b> Catatan eksekusi'], body);
}

/* ---------------- 11 Visual Atlas ---------------- */
{
  const groups = {};
  for (const s of visual.screenshots) {
    const key = s.role;
    if (!groups[key]) groups[key] = new Map();
    const file = basename(s.screenshot);
    if (!groups[key].has(file)) groups[key].set(file, s);
  }
  const roleOrder = ['PUBLIC', 'USER', 'STAFF', 'THERAPIST', 'ADMIN', 'SUPER_ADMIN'];
  let galleries = '';
  for (const role of roleOrder) {
    const map = groups[role];
    if (!map) continue;
    galleries += `<h2>${esc(role)} — ${map.size} tampilan</h2><div class="grid">`;
    for (const [file, s] of map) {
      const thumb = 'thumbs-jpg/' + file.replace(/\.png$/, '.jpg');
      if (!existsSync(resolve(DIR, 'evidence/screenshots', thumb))) continue;
      galleries += `<figure class="fig"><img src="${IMG(thumb)}" alt="${esc(s.url)}"><figcaption><b>${esc(s.url)}</b><br>${s.viewport?.width}px · ${esc(s.h1 ?? 'tanpa h1')} · overflow ${s.overflowX}</figcaption></figure>`;
    }
    galleries += '</div>';
  }
  const annotated = [
    ['A11Y-001_login_labels.png', 'A11Y-001 — label login'],
    ['A11Y-001_settings_labels.png', 'A11Y-001 — label settings'],
    ['A11Y-003_tabs.png', 'A11Y-003 — tabs'],
    ['A11Y-004_touch_targets.png', 'A11Y-005 — touch target'],
    ['RESP-001_audit_table.png', 'RESP-001 — tabel audit mobile'],
    ['UX-001_tour_overlay.png', 'UX-001 — tour'],
    ['GAP-001_therapy_mock.png', 'GAP-001 — mock klinis'],
  ].map(([f, c]) => figure('annotated/' + f, c)).join('');
  const body = `
  <section class="section">
    <h2>Visual Atlas — ringkasan</h2>
    <p>Atlas memuat ${allShotFiles.length} tampilan unik dari ${visual.screenshots.length} record visual audit otomatis (1440/390 untuk seluruh halaman dan role), ditambah 7 annotated evidence. Total <b>194 file original</b> di <code>evidence/screenshots/original/</code> termasuk capture tablet 768/1024 dan error 401/403/500/503 tambahan. Semua memakai akun dummy; tidak ada data pasien nyata.</p>
    <h2>Annotated evidence</h2>
    ${annotated}
    ${galleries}
  </section>`;
  add('11-visual-atlas', '11 — Full Application Visual Atlas', 'Atlas seluruh route dan role yang diperiksa, 390/768/1440, plus annotated evidence.', ['<b>1.</b> Ringkasan', '<b>2.</b> Annotated evidence', '<b>3.</b> Galeri per role'], body);
}

/* ---------------- Master ---------------- */
{
  const top = pick('INFRA-001', 'GAP-001', 'A11Y-001', 'DATA-001', 'SEC-001', 'INFRA-002', 'SEC-002', 'TEST-001');
  const body = `
  <section class="section">
    <h2>1. Hasil konsolidasi</h2>
    ${summaryKpis()}
    <p>Master report merangkum 12 laporan detail. Jumlah finding konsisten: ${counts.P0} P0, ${counts.P1} P1, ${counts.P2} P2, ${counts.P3} P3 (${findings.length} total; ${verification.confirmed} confirmed, ${verification.needsVerification} perlu verifikasi).</p>
    ${table(['Laporan', 'Fokus', 'Temuan utama'], [
      ['00 Executive', 'Readiness', 'P0 backup, P1 5 temuan'],
      ['01 UI/UX', 'Design system', 'A11Y-001, A11Y-003, UI-001/002, UX-001'],
      ['02 Responsive/a11y', 'Responsive & axe', 'A11Y-001–006, RESP-001'],
      ['03 Functional', 'Feature inventory', 'GAP-001, DATA-001/002/003, SEC-002'],
      ['04 Bug', 'Regression/error', 'UX-004, PERF-003, error system PASS'],
      ['05 Security', 'Auth/authz/privacy', 'SEC-001/002/003, DATA-004, PRIV-001'],
      ['06 Performance', 'LCP/TTFB', 'PERF-001–003, INFRA-002'],
      ['07 Architecture', 'Code/deps', 'ARCH-001/002, UI-001'],
      ['08 Infra/testing', 'Quality gate', 'TEST-001, INFRA-001/002/003'],
      ['09 Feature gaps', 'Product', 'GAP-001, SA pages, email/MFA'],
      ['10 Roadmap', 'Remediation', 'RP-0–RP-5'],
      ['11 Visual Atlas', 'Evidence', `${allShotFiles.length} screenshot`],
    ])}
    <h2>2. Top urgent</h2>
    ${findingsTable(top)}
    <h2>3. Readiness scorecard</h2>
    ${table(['Domain', 'Status', 'Alasan'], [
      ['Public UI', 'READY WITH MINOR ISSUES', 'Konten lengkap, visual konsisten, metadata/a11y form'],
      ['Auth', 'HIGH RISK', 'MFA/email verification belum wajib; rate limit feedback salah'],
      ['Patient portal', 'NEEDS IMPROVEMENT', 'Fitur ada; tabs a11y, tour, booking race'],
      ['Clinical', 'CONDITIONAL', 'Read/PDF/authorization baik; write not tested; amendment race'],
      ['Admin/SA', 'NEEDS IMPROVEMENT', 'Fitur inti; halaman SA kurang; audit mobile'],
      ['Security/privacy', 'HIGH RISK', 'Authorization read-only baik; MFA/rate limit/privacy gaps'],
      ['Data integrity', 'HIGH RISK', 'Booking/amendment/delete/FK'],
      ['Operations', 'BLOCKED', 'Backup/restore/retensi, monitoring/health'],
      ['Quality', 'NEEDS IMPROVEMENT', 'Lint gagal, CI tidak lengkap'],
    ])}
    <h2>4. Production readiness</h2>
    <div class="callout danger"><b>NOT READY.</b> Jangan deploy production sampai RP-0 dan RP-1 selesai serta diverifikasi. Staging validation dapat dimulai untuk area read-only setelah prototype klinis dinonaktifkan.</div>
    <h2>5. Batasan yang wajib dibaca</h2>
    <ul>
      <li>Write flow tidak dijalankan; status NOT TESTED.</li>
      <li>Tidak ada Firefox/WebKit/Safari nyata; hanya Chromium.</li>
      <li>Dependency CVE tidak diuji karena kebijakan tidak mengirim inventory ke layanan eksternal.</li>
      <li>500 boundary memakai bukti QA sebelumnya; tidak diinjeksi ulang.</li>
      <li>Performance adalah lokal, bukan RUM produksi.</li>
      <li>Backup/restore dan production config tidak dapat diverifikasi lokal.</li>
    </ul>
    <h2>6. Rekomendasi berikutnya</h2>
    <ol>
      <li>Setujui audit ini dan tentukan pemilik remediation.</li>
      <li>Jalankan RP-0: backup/retensi + nonaktifkan /therapy-analysis.</li>
      <li>Jalankan RP-1: Label, booking invariant, MFA, observability.</li>
      <li>Perbaiki quality gate dan ulangi audit (re-audit) setelah Wave 1.</li>
    </ol>
  </section>`;
  add('master-audit-report', 'Master Audit Report', 'Konsolidasi seluruh domain audit, readiness, dan roadmap.', ['<b>1.</b> Konsolidasi', '<b>2.</b> Top urgent', '<b>3.</b> Scorecard', '<b>4.</b> Readiness', '<b>5.</b> Batasan', '<b>6.</b> Next action'], body);
}

/* ---------------- Render PDFs ---------------- */
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const context = await browser.newContext();
const meta = [];

for (const r of reports) {
  const page = await context.newPage();
  await page.goto('file://' + resolve(SRC, r.file + '.html'), { waitUntil: 'networkidle' });
  const pdfPath = resolve(REPORTS, r.file + '.pdf');
  await page.pdf({
    path: pdfPath,
    format: 'A4',
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: `<div style="width:100%;padding:0 14mm;font-family:Inter,Arial,sans-serif;font-size:7.5px;color:#8a8175;display:flex;justify-content:space-between;border-bottom:1px solid #f0e9df;padding-bottom:4px;"><span>HAFTA FISIOTERAPI · AUDIT SISTEM · 04 DES 2026</span><span>${esc(r.file)}</span></div>`,
    footerTemplate: `<div style="width:100%;padding:0 14mm;font-family:Inter,Arial,sans-serif;font-size:7.5px;color:#8a8175;display:flex;justify-content:space-between;border-top:1px solid #f0e9df;padding-top:4px;"><span>Internal · data dummy · audit-only</span><span>Halaman <span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`,
    margin: { top: '18mm', bottom: '16mm', left: '13mm', right: '13mm' },
    preferCSSPageSize: false,
  });
  meta.push({ file: r.file, pdf: pdfPath, title: r.title });
  console.log('rendered', r.file);
  await page.close();
}
writeFileSync(resolve(DIR, 'source-reports/manifest.json'), JSON.stringify({ generatedAt: new Date().toISOString(), reports: meta }, null, 2));
await browser.close();
