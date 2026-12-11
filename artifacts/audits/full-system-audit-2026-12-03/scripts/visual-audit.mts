import { chromium, type BrowserContext, type Page } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const AXE_PATH = require.resolve('axe-core/axe.min.js');

const BASE = 'http://localhost:3000';
const OUT = 'artifacts/audits/full-system-audit-2026-12-03';
const SHOTS = `${OUT}/evidence/screenshots/original`;
await mkdir(SHOTS, { recursive: true });
await mkdir(`${OUT}/evidence/console`, { recursive: true });

const USERS: Record<string, { email: string; password: string }> = {
  SUPER_ADMIN: { email: 'superadmin@dummy.hafta.test', password: 'DummySuperAdmin!2026' },
  ADMIN: { email: 'admin@dummy.hafta.test', password: 'DummyAdmin!2026' },
  THERAPIST: { email: 'therapist@dummy.hafta.test', password: 'DummyTherapist!2026' },
  STAFF: { email: 'staff@dummy.hafta.test', password: 'DummyStaff!2026' },
  USER: { email: 'patient@dummy.hafta.test', password: 'DummyPatient!2026' },
};

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const results: any[] = [];
const axeResults: any[] = [];

function slug(value: string) {
  return value.replace(/^\//, '').replace(/[/?=&]+/g, '-').replace(/^-|-$/g, '') || 'home';
}

async function login(context: BrowserContext, role: string) {
  const user = USERS[role];
  const res = await context.request.post(`${BASE}/api/auth/sign-in/email`, {
    data: { email: user.email, password: user.password },
    headers: { Origin: BASE },
  });
  if (!res.ok()) throw new Error(`login ${role} failed ${res.status()}`);
}

async function collect(page: Page, url: string, role: string, viewport: { width: number; height: number }) {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const failedRequests: { url: string; status: number }[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text().slice(0, 300));
  });
  page.on('pageerror', (err) => pageErrors.push(err.message.slice(0, 300)));
  page.on('response', (res) => {
    if (res.status() >= 400) failedRequests.push({ url: res.url().replace(BASE, ''), status: res.status() });
  });

  const response = await page.goto(`${BASE}${url}`, { waitUntil: 'domcontentloaded', timeout: 45_000 });
  await page.waitForLoadState('networkidle', { timeout: 12_000 }).catch(() => {});
  await page.waitForTimeout(900);

  let metrics;
  try {
    metrics = await page.evaluate(() => {
    const doc = document;
    const root = doc.documentElement;
    const images = Array.from(doc.images);
    const controls = Array.from(doc.querySelectorAll('input, select, textarea'));
    const iconButtons = Array.from(doc.querySelectorAll('button')).filter((b) => !b.innerText.trim());
    const labelled = (el: Element) => {
      const id = el.getAttribute('id');
      return Boolean(
        el.getAttribute('aria-label') ||
          el.getAttribute('aria-labelledby') ||
          el.closest('label') ||
          (id && doc.querySelector(`label[for="${CSS.escape(id)}"]`)),
      );
    };
    const headings = Array.from(doc.querySelectorAll('h1,h2,h3,h4,h5,h6')).map((h) => ({
      level: Number(h.tagName.slice(1)),
      text: (h.textContent || '').trim().slice(0, 80),
    }));
    const ids = Array.from(doc.querySelectorAll('[id]')).map((el) => el.id);
    const duplicateIds = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
    const overflowElements = Array.from(doc.querySelectorAll('body *'))
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.right > root.clientWidth + 2;
      })
      .slice(0, 8)
      .map((el) => ({
        tag: el.tagName,
        cls: String(el.className).slice(0, 120),
        right: Math.round(el.getBoundingClientRect().right),
      }));
    return {
      status: 'rendered',
      title: doc.title,
      h1: doc.querySelector('h1')?.textContent?.trim() ?? null,
      headingCount: headings.length,
      headings,
      overflowX: root.scrollWidth - root.clientWidth,
      overflowElements,
      mainLandmark: Boolean(doc.querySelector('main')),
      skipLink: Boolean(doc.querySelector('a[href^="#"]')),
      images: images.length,
      imagesMissingAlt: images.filter((img) => !img.hasAttribute('alt')).length,
      formControls: controls.length,
      formControlsUnlabelled: controls.filter((el) => !labelled(el)).length,
      iconButtons: iconButtons.length,
      iconButtonsUnlabelled: iconButtons.filter((b) => !labelled(b)).length,
      duplicateIds,
      buttons: doc.querySelectorAll('button').length,
      links: doc.querySelectorAll('a').length,
      floatingWhatsApp: Boolean(doc.querySelector('[data-floating-whatsapp]')),
      sidebar: Boolean(doc.querySelector('[data-tour="dashboard-sidebar"]')),
      publicNav: Boolean(doc.querySelector('header a[href="/layanan"]')),
      textLength: (doc.body.innerText || '').length,
    };
    });
  } catch (error) {
    metrics = {
      evaluateError: String(error).slice(0, 300),
      title: null,
      h1: null,
      overflowX: -1,
      overflowElements: [],
      headings: [],
      consoleErrors,
      pageErrors,
      failedRequests,
    };
  }

  const name = `${role.toLowerCase()}_${slug(url)}_${viewport.width}`;
  await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true }).catch(() => {});

  const record = {
    evidenceId: `SHOT-${String(results.length + 1).padStart(3, '0')}`,
    role,
    url,
    viewport,
    browser: 'Chromium (Playwright, Chrome channel)',
    status: response?.status() ?? null,
    capturedAt: new Date().toISOString(),
    ...metrics,
    consoleErrors,
    pageErrors,
    failedRequests,
    screenshot: `${SHOTS}/${name}.png`,
  };
  results.push(record);
  return record;
}

async function runAxe(page: Page, url: string, role: string) {
  await page.goto(`${BASE}${url}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);
  await page.addScriptTag({ path: AXE_PATH });
  const axe = await page.evaluate(async () => {
    // @ts-expect-error injected
    return await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    });
  });
  axeResults.push({
    role,
    url,
    violations: axe.violations.map((v: any) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.length,
      targets: v.nodes.slice(0, 4).map((n: any) => n.target.join(' ')),
    })),
    passes: axe.passes.length,
    incomplete: axe.incomplete.length,
  });
}

const publicPages = [
  '/',
  '/layanan',
  '/layanan/cedera-olahraga',
  '/tentang',
  '/faq',
  '/kontak',
  '/therapy-analysis',
  '/privacy',
  '/terms',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/unauthorized',
  '/forbidden',
  '/status?code=500&ref=HF-500-ABCD1234',
  '/maintenance',
  '/halaman-tidak-ada-audit',
];

const anonymous = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  const page = await anonymous.newPage();
  await page.setViewportSize(viewport);
  for (const url of publicPages) {
    await collect(page, url, 'PUBLIC', viewport);
  }
  await page.close();
}

// Role contexts are created once and reused (auth rate limit is 15/minute).
const contexts = {};
for (const role of ['SUPER_ADMIN', 'ADMIN', 'THERAPIST', 'STAFF', 'USER']) {
  const ctx = await browser.newContext({
    storageState: `${OUT}/evidence/auth-states/${role}.json`,
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  contexts[role] = ctx;
}

// Discover dynamic IDs via read-only navigation.
const staffContext = contexts.STAFF;
const staffPage = await staffContext.newPage();
await staffPage.setViewportSize({ width: 1440, height: 900 });
await staffPage.goto(`${BASE}/dashboard/patients`, { waitUntil: 'domcontentloaded' });
await staffPage.waitForTimeout(900);
const patientHref = await staffPage
  .evaluate(() => {
    const links = Array.from(document.querySelectorAll('a[href^="/dashboard/patients/"]')).map((a) => a.getAttribute('href') || '');
    return links.find((href) => /^\/dashboard\/patients\/[0-9a-f-]{36}$/.test(href)) ?? null;
  })
  .catch(() => null);
await staffPage.goto(`${BASE}/dashboard/appointments`, { waitUntil: 'domcontentloaded' });
await staffPage.waitForTimeout(900);
const appointmentPrintHref = await staffPage
  .evaluate(() => {
    const links = Array.from(document.querySelectorAll('a[href*="/print"]')).map((a) => a.getAttribute('href') || '');
    return links.find((href) => /^\/dashboard\/appointments\/[0-9a-f-]{36}\/print$/.test(href)) ?? null;
  })
  .catch(() => null);
await staffPage.close();

const therapistContext = contexts.THERAPIST;
const therapistPage = await therapistContext.newPage();
await therapistPage.setViewportSize({ width: 1440, height: 900 });
await therapistPage.goto(`${BASE}/dashboard/progress`, { waitUntil: 'domcontentloaded' });
await therapistPage.waitForTimeout(900);
const progressPrintHref = await therapistPage
  .evaluate(() => {
    const links = Array.from(document.querySelectorAll('a[href*="/print"]')).map((a) => a.getAttribute('href') || '');
    return links.find((href) => /^\/dashboard\/progress\/[0-9a-f-]{36}\/print$/.test(href)) ?? null;
  })
  .catch(() => null);
await therapistPage.close();

const dynamicPatient = patientHref ?? '/dashboard/patients';
const dynamicIntake = patientHref ? `${patientHref}/intake` : '/dashboard/intake';
const dynamicAppointmentPrint = appointmentPrintHref ?? '/dashboard/appointments';
const dynamicProgressPrint = progressPrintHref ?? '/dashboard/progress';

const rolePages: Record<string, string[]> = {
  USER: [
    '/dashboard',
    '/dashboard/appointments',
    '/dashboard/intake',
    '/dashboard/history',
    '/dashboard/documents',
    '/dashboard/progress',
    '/dashboard/progress/new',
    '/dashboard/consent',
    '/dashboard/exercises',
    '/dashboard/notifications',
    '/dashboard/profile',
    '/dashboard/security',
    '/dashboard/sessions',
    '/dashboard/status?code=500&ref=HF-500-ABCD1234',
    '/dashboard/forbidden',
    dynamicProgressPrint,
  ],
  STAFF: [
    '/dashboard',
    '/dashboard/appointments',
    '/dashboard/appointments/new',
    '/dashboard/calendar',
    '/dashboard/patients',
    '/dashboard/patients/archived',
    '/dashboard/patients/new',
    dynamicPatient,
    dynamicIntake,
    '/dashboard/intake',
    '/dashboard/history',
    '/dashboard/documents',
    '/dashboard/users',
    '/dashboard/notifications',
    '/dashboard/security',
    '/dashboard/sessions',
    dynamicAppointmentPrint,
  ],
  THERAPIST: [
    '/dashboard',
    '/dashboard/appointments',
    '/dashboard/appointments/new',
    '/dashboard/calendar',
    '/dashboard/patients',
    dynamicPatient,
    dynamicIntake,
    '/dashboard/progress',
    '/dashboard/progress/new',
    '/dashboard/therapist-schedule',
    '/dashboard/notifications',
    dynamicProgressPrint,
  ],
  ADMIN: [
    '/dashboard',
    '/dashboard/audit-logs',
    '/dashboard/users',
    '/dashboard/users/add',
    '/dashboard/settings',
    '/dashboard/maintenance',
    '/dashboard/calendar-events/new',
    '/dashboard/therapist-schedule',
    '/dashboard/patients',
    '/dashboard/documents',
  ],
  SUPER_ADMIN: [
    '/dashboard',
    '/dashboard/settings',
    '/dashboard/maintenance',
    '/dashboard/audit-logs',
    '/dashboard/users',
    '/dashboard/users/add',
    '/dashboard/progress',
    '/dashboard/patients',
    '/dashboard/documents',
  ],
};

for (const [role, pages] of Object.entries(rolePages)) {
  const context = contexts[role];
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const page = await context.newPage();
    await page.setViewportSize(viewport);
    for (const url of pages) {
      await collect(page, url, role, viewport);
    }
    await page.close();
  }
}

// Automated accessibility checks on representative pages.
const axeTargets: { role: string; url: string }[] = [
  { role: 'PUBLIC', url: '/' },
  { role: 'PUBLIC', url: '/login' },
  { role: 'PUBLIC', url: '/kontak' },
  { role: 'PUBLIC', url: '/unauthorized' },
  { role: 'PUBLIC', url: '/status?code=500&ref=HF-500-ABCD1234' },
  { role: 'USER', url: '/dashboard' },
  { role: 'USER', url: '/dashboard/documents' },
  { role: 'STAFF', url: '/dashboard/patients' },
  { role: 'THERAPIST', url: '/dashboard/progress' },
  { role: 'ADMIN', url: '/dashboard/users' },
  { role: 'SUPER_ADMIN', url: '/dashboard/settings' },
];

for (const target of axeTargets) {
  const context = target.role === 'PUBLIC' ? anonymous : contexts[target.role];
  const page = await context.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  try {
    await runAxe(page, target.url, target.role);
  } catch (error) {
    axeResults.push({ role: target.role, url: target.url, error: String(error).slice(0, 300) });
  }
  await page.close();
}

await writeFile(`${OUT}/evidence/visual-audit.json`, JSON.stringify({ generatedAt: new Date().toISOString(), baseUrl: BASE, screenshots: results, axe: axeResults }, null, 2));
await writeFile(
  `${OUT}/evidence/performance/page-metrics-raw.json`,
  JSON.stringify({ note: 'Placeholder diisi oleh performance audit', results: [] }, null, 2),
);

console.log(JSON.stringify({
  screenshots: results.length,
  axePages: axeResults.length,
  axeViolations: axeResults.reduce((sum, r) => sum + (r.violations?.length ?? 0), 0),
  dynamic: { patientHref, appointmentPrintHref, progressPrintHref },
}));

await browser.close();
