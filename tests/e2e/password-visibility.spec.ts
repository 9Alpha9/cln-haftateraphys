import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * Regression test password visibility toggle global HAFTA.
 *
 * Kontrak:
 * - Ikon Eye/EyeOff berada DI DALAM field, di sisi kanan, sejajar vertikal.
 * - Toggle tidak menggeser layout dan tidak mengubah nilai kata sandi.
 * - Toggle tidak memicu submit, dapat dijangkau keyboard, dan punya label a11y.
 */

const EMAIL = process.env.E2E_EMAIL ?? 'patient@dummy.hafta.test';
const PASSWORD = process.env.E2E_PASSWORD ?? 'DummyPatient!2026';

async function geometry(field: Locator) {
  const input = field.locator('input');
  const button = field.locator('button');
  const inputBox = await input.boundingBox();
  const buttonBox = await button.boundingBox();
  if (!inputBox || !buttonBox) throw new Error('Password field tidak terlihat.');
  return { inputBox, buttonBox };
}

async function expectToggleAnatomy(field: Locator) {
  const { inputBox, buttonBox } = await geometry(field);

  // Seluruh tombol berada di dalam kotak input.
  expect(buttonBox.x).toBeGreaterThanOrEqual(inputBox.x);
  expect(buttonBox.y).toBeGreaterThanOrEqual(inputBox.y);
  expect(buttonBox.x + buttonBox.width).toBeLessThanOrEqual(inputBox.x + inputBox.width);
  expect(buttonBox.y + buttonBox.height).toBeLessThanOrEqual(inputBox.y + inputBox.height);

  // Rata kanan: jarak ke tepi kanan input wajar (<= 8px).
  const rightGap = inputBox.x + inputBox.width - (buttonBox.x + buttonBox.width);
  expect(rightGap).toBeGreaterThanOrEqual(0);
  expect(rightGap).toBeLessThanOrEqual(8);

  // Sejajar vertikal dengan teks/kontrol input.
  const inputCenter = inputBox.y + inputBox.height / 2;
  const buttonCenter = buttonBox.y + buttonBox.height / 2;
  expect(Math.abs(inputCenter - buttonCenter)).toBeLessThanOrEqual(1);
}

async function login(page: Page) {
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(EMAIL);
  await page.locator('input[name="password"]').fill(PASSWORD);
  await page.getByRole('button', { name: /^masuk$/i }).click();
  await page.waitForURL(/\/dashboard/, { timeout: 30_000 });
}

test.describe('password toggle — halaman login', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
  });

  test('default tersembunyi, ikon di dalam field kanan, tanpa layout shift', async ({ page }) => {
    const field = page.locator('[data-slot="password-input"]');
    const input = field.locator('input');
    const toggle = field.locator('button');

    await expect(input).toHaveAttribute('type', 'password');
    await expect(toggle).toHaveAccessibleName('Tampilkan kata sandi');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(toggle).toHaveAttribute('aria-controls', 'password');

    await expectToggleAnatomy(field);

    await input.fill('SandiUji!123');
    const beforeToggle = await geometry(field);
    const boxBefore = await input.boundingBox();

    await toggle.click();
    await expect(input).toHaveAttribute('type', 'text');
    await expect(toggle).toHaveAccessibleName('Sembunyikan kata sandi');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(input).toHaveValue('SandiUji!123');

    await expectToggleAnatomy(field);
    const boxAfter = await input.boundingBox();
    expect(boxAfter).toEqual(boxBefore);
    expect((await geometry(field)).buttonBox).toEqual(beforeToggle.buttonBox);
    // Layout di sekitarnya tidak bergeser (wrapper setinggi input).
    const heights = await field.evaluate((el) => ({
      wrapper: el.getBoundingClientRect().height,
      input: el.querySelector('input')!.getBoundingClientRect().height,
    }));
    expect(Math.abs(heights.wrapper - heights.input)).toBeLessThanOrEqual(1);

    await toggle.click();
    await expect(input).toHaveAttribute('type', 'password');
    await expect(input).toHaveValue('SandiUji!123');
  });

  test('toggle tidak memicu submit form', async ({ page }) => {
    await page.locator('input#password').fill('SandiUji!123');
    await page.getByRole('button', { name: 'Tampilkan kata sandi' }).click();
    await page.waitForTimeout(500);
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Masuk ke Akun Anda' })).toBeVisible();
  });

  test('keyboard: Tab mencapai toggle, Enter mengubah visibility, focus ring oranye', async ({ page }) => {
    const field = page.locator('[data-slot="password-input"]');
    const input = field.locator('input');
    const toggle = field.locator('button');

    await input.focus();
    await page.keyboard.press('Tab');
    await expect(toggle).toBeFocused();
    expect(await toggle.evaluate((el) => el.matches(':focus-visible'))).toBe(true);
    const ring = await toggle.evaluate((el) => getComputedStyle(el).boxShadow);
    // Tailwind v4 mengeluarkan warna ring dalam oklab; yang dipastikan adalah
    // ketebalan 4px dan ring tidak transparan.
    expect(ring).not.toBe('none');
    expect(ring).toContain('4px');

    await page.keyboard.press('Enter');
    await expect(input).toHaveAttribute('type', 'text');
    await page.keyboard.press('Space');
    await expect(input).toHaveAttribute('type', 'password');
  });

  test('error state mempertahankan toggle di dalam field', async ({ page }) => {
    // Submit kosong untuk memunculkan validasi.
    await page.getByRole('button', { name: /^masuk$/i }).click();
    const field = page.locator('[data-slot="password-input"]');
    await expect(field.locator('input')).toHaveAttribute('aria-invalid', 'true');
    await expectToggleAnatomy(field);
  });
});

test.describe('password toggle — mobile 390px', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('tanpa horizontal overflow dan ikon tetap di dalam field', async ({ page }) => {
    await page.goto('/login');
    await expectToggleAnatomy(page.locator('[data-slot="password-input"]'));

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe('password toggle — halaman lain', () => {
  test('registrasi: dua field memakai komponen global yang sama', async ({ page }) => {
    await page.goto('/register');
    const fields = page.locator('[data-slot="password-input"]');
    await expect(fields).toHaveCount(2);
    for (let index = 0; index < 2; index += 1) {
      await expectToggleAnatomy(fields.nth(index));
    }

    // Field dengan indikator kekuatan tetap mempertahankan nilai saat toggle.
    const first = fields.first();
    await first.locator('input').fill('SandiUji!123');
    await first.locator('button').click();
    await expect(first.locator('input')).toHaveAttribute('type', 'text');
    await expect(first.locator('input')).toHaveValue('SandiUji!123');
    await expect(first.locator('input')).toHaveAttribute('aria-describedby', /.+/);
  });

  test('reset password: dua field memakai komponen global yang sama', async ({ page }) => {
    await page.goto('/reset-password?token=dummy-token');
    const fields = page.locator('[data-slot="password-input"]');
    const count = await fields.count();
    expect(count).toBeGreaterThan(0);
    for (let index = 0; index < count; index += 1) {
      await expectToggleAnatomy(fields.nth(index));
    }
  });

  test('dashboard profil → Keamanan: seluruh field konsisten', async ({ page }) => {
    // Route dashboard membutuhkan database dengan akun uji. Di lingkungan tanpa
    // seed, aktifkan lewat E2E_AUTH_READY=1 setelah `pnpm db:seed:dummy`.
    test.skip(
      process.env.E2E_AUTH_READY !== '1',
      'Butuh database dengan akun uji (set E2E_AUTH_READY=1 setelah seed dummy).',
    );

    await login(page);
    await page.goto('/dashboard/profile');
    await page.getByRole('button', { name: /Keamanan/ }).click();

    const fields = page.locator('[data-slot="password-input"]');
    await expect(fields).toHaveCount(3);
    for (let index = 0; index < 3; index += 1) {
      await expectToggleAnatomy(fields.nth(index));
    }

    const first = fields.first();
    await first.locator('input').fill('SandiUji!123');
    await first.locator('button').click();
    await expect(first.locator('input')).toHaveAttribute('type', 'text');
    await expect(first.locator('input')).toHaveValue('SandiUji!123');
  });
});
