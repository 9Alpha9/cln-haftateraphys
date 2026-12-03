import { expect, test, type Page } from '@playwright/test';

/**
 * Regression test kontrak state form control HAFTA.
 *
 * Golden Reference: Data Saya → Kontak Darurat → Hubungan (input aktif oranye).
 * - border default : HAFTA 200  → rgb(255, 208, 147)
 * - border active  : HAFTA 300  → rgb(255, 149, 28)
 * - focus ring     : HAFTA 100  → rgb(255, 232, 199), 4px
 *
 * Assertion memakai computed style (hasil nyata), bukan pemeriksaan string class.
 */

const BORDER_DEFAULT = 'rgb(255, 208, 147)';
const BORDER_ACTIVE = 'rgb(255, 149, 28)';
const RING_ORANGE = 'rgb(255, 232, 199)';

const EMAIL = process.env.E2E_EMAIL ?? 'patient@dummy.hafta.test';
const PASSWORD = process.env.E2E_PASSWORD ?? 'DummyPatient!2026';

async function login(page: Page) {
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(EMAIL);
  await page.locator('input[name="password"]').fill(PASSWORD);
  await page.getByRole('button', { name: /masuk/i }).click();
  await page.waitForURL(/\/dashboard/, { timeout: 30_000 });
}

async function readStyles(page: Page, selector: string) {
  return page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const cs = getComputedStyle(el);
    return {
      border: cs.borderTopColor,
      shadow: cs.boxShadow,
      pointerEvents: cs.pointerEvents,
      opacity: cs.opacity,
    };
  }, selector);
}

function hasOrangeRing(shadow: string) {
  return shadow.includes(RING_ORANGE) && /4px/.test(shadow);
}

test.describe('kontrak state form control', () => {
  test.beforeEach(async ({ page }) => {
    // Nonaktifkan product tour agar trigger tidak tertutup overlay.
    await page.addInitScript(() => {
      const original = Storage.prototype.getItem;
      Storage.prototype.getItem = function (key: string) {
        if (typeof key === 'string' && key.startsWith('hafta:product-tour:')) {
          return JSON.stringify({ status: 'skipped', updatedAt: new Date().toISOString() });
        }
        return original.call(this, key);
      };
    });
    await login(page);
    await page.goto('/dashboard/profile');
    await page.waitForTimeout(1200);
    // Buka section Kontak Darurat (berisi input "Nama lengkap" + Select Hubungan).
    await page.getByRole('button', { name: /Kontak Darurat/ }).click();
    await page.waitForTimeout(500);
  });

  test('input: border default HAFTA 200 dan border aktif HAFTA 300', async ({ page }) => {
    const input = page.locator('input[placeholder="Nama lengkap"]').first();
    await expect(input).toBeVisible();

    const rest = await readStyles(page, 'input[placeholder="Nama lengkap"]');
    expect(rest?.border).toBe(BORDER_DEFAULT);

    await input.focus();
    await page.waitForTimeout(400);
    const focused = await readStyles(page, 'input[placeholder="Nama lengkap"]');
    expect(focused?.border).toBe(BORDER_ACTIVE);
    expect(hasOrangeRing(focused!.shadow)).toBe(true);
  });

  test('select trigger: border aktif oranye + focus ring oranye (keyboard focus)', async ({ page }) => {
    const trigger = page.locator('[data-slot="select-trigger"]').first();
    await trigger.focus();
    // :focus-visible pada button hanya aktif untuk fokus keyboard.
    await page.keyboard.press('Tab');
    await page.keyboard.press('Shift+Tab');
    await page.waitForTimeout(400);

    const focused = await page.locator('[data-slot="select-trigger"]').first().evaluate((el) => {
      const cs = getComputedStyle(el);
      return { border: cs.borderTopColor, shadow: cs.boxShadow, focusVisible: el.matches(':focus-visible') };
    });
    expect(focused.border).toBe(BORDER_ACTIVE);
    expect(hasOrangeRing(focused.shadow)).toBe(true);
  });

  test('date picker trigger: border aktif oranye', async ({ page }) => {
    // Field Tanggal lahir ada di section Identitas Diri.
    await page.getByRole('button', { name: /Identitas Diri/ }).click();
    await page.waitForTimeout(500);
    const trigger = page.locator('[data-slot="popover-trigger"]').first();
    // Fokus keyboard (Tab) → :focus-visible aktif pada button.
    await page.locator('[data-slot="select-trigger"]').first().focus();
    await page.keyboard.press('Tab');
    await page.waitForTimeout(400);
    const focused = await trigger.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { border: cs.borderTopColor, shadow: cs.boxShadow };
    });
    expect(focused.border).toBe(BORDER_ACTIVE);
    expect(hasOrangeRing(focused.shadow)).toBe(true);
  });

  test('input disabled tidak menampilkan border aktif oranye', async ({ page }) => {
    const disabled = await page.evaluate(() => {
      const el = [...document.querySelectorAll('input')].find(
        (i) => (i as HTMLInputElement).disabled || (i as HTMLInputElement).readOnly,
      );
      if (!el) return null;
      const cs = getComputedStyle(el);
      return { border: cs.borderTopColor, opacity: cs.opacity };
    });
    if (disabled) {
      expect(disabled.border).not.toBe(BORDER_ACTIVE);
    }
  });

  test('hubungan kontak darurat: opsi kanonik + input kondisional Lainnya', async ({ page }) => {
    const trigger = page.getByRole('combobox', { name: 'Hubungan kontak darurat' });
    await trigger.click();
    await expect(page.locator('[data-slot="select-content"]')).toBeVisible();

    const options = await page.locator('[data-slot="select-content"] [role="option"]').allTextContents();
    expect(options.map((o) => o.trim())).toEqual([
      'Suami',
      'Istri',
      'Ayah',
      'Ibu',
      'Anak',
      'Kakak',
      'Adik',
      'Kakek',
      'Nenek',
      'Kerabat',
      'Wali',
      'Teman',
      'Lainnya',
    ]);

    await page.locator('[data-slot="select-content"] [role="option"]', { hasText: 'Lainnya' }).click();
    await expect(page.getByRole('textbox', { name: 'Hubungan lainnya' })).toBeVisible();

    await page.getByRole('textbox', { name: 'Hubungan lainnya' }).fill('Tetangga');
    await page.waitForTimeout(300);
    expect(await trigger.textContent()).toContain('Lainnya');
  });
});
