import { expect, test } from '@playwright/test';

/**
 * Regression Hafta Unified Error System (public surfaces).
 *
 * Dashboard error boundaries diuji terpisah karena membutuhkan sesi nyata;
 * lihat docs/ERROR-SYSTEM.md untuk matriks verifikasi runtime.
 */

test.describe('error experience — public', () => {
  test('404 publik mempertahankan chrome publik dan satu primary action', async ({ page }) => {
    const response = await page.goto('/halaman-tidak-ada-e2e');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1, name: 'Halaman tidak ditemukan' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Layanan' }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: 'Kembali ke beranda' })).toHaveAttribute('href', '/');
    // Floating WhatsApp tidak boleh muncul pada error surface.
    await expect(page.locator('[data-floating-whatsapp]')).toBeHidden();
  });

  test('401 menampilkan recovery login yang aman', async ({ page }) => {
    await page.goto('/unauthorized');
    await expect(page.getByRole('heading', { level: 1, name: 'Sesi Anda telah berakhir' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Masuk kembali' })).toHaveAttribute('href', '/login');
    await expect(page.getByRole('link', { name: 'Butuh bantuan?' })).toHaveAttribute('href', '/kontak');
  });

  test('403 publik tetap di konteks publik', async ({ page }) => {
    await page.goto('/forbidden');
    await expect(page.getByRole('heading', { level: 1, name: 'Anda tidak memiliki akses' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Kembali ke beranda' })).toHaveAttribute('href', '/');
    await expect(page.getByRole('link', { name: 'Informasi kendala' })).toHaveAttribute(
      'href',
      '/status?code=403',
    );
  });

  test('status hanya menerima referensi dengan format Hafta', async ({ page }) => {
    await page.goto('/status?code=500&ref=HF-500-ABCD1234&from=/kontak');
    await expect(page.getByRole('heading', { level: 1, name: 'Detail kendala' })).toBeVisible();
    await expect(page.getByText('HF-500-ABCD1234')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Kembali ke halaman' })).toHaveAttribute(
      'href',
      '/kontak',
    );

    await page.goto('/status?code=500&ref=%3Cscript%3Ealert(1)%3C%2Fscript%3E');
    await expect(page.getByText('Tidak tersedia')).toBeVisible();
    await expect(page.getByText('<script>')).toHaveCount(0);
  });

  test('from lintas konteks tidak dipakai sebagai tujuan kembali', async ({ page }) => {
    await page.goto('/status?code=500&ref=HF-500-ABCD1234&from=//evil.example');
    await expect(page.getByRole('link', { name: 'Kembali ke halaman' })).toHaveAttribute('href', '/');

    await page.goto('/status?code=500&ref=HF-500-ABCD1234&from=/dashboard/progress');
    await expect(page.getByRole('link', { name: 'Kembali ke halaman' })).toHaveAttribute('href', '/');
  });

  test('503 menampilkan recovery reload dan tidak overflow di mobile', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/maintenance');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Coba kembali' })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });

  test('entrance dimatikan saat prefers-reduced-motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/unauthorized');
    const animationName = await page
      .locator('.hafta-error-enter')
      .evaluate((element) => getComputedStyle(element).animationName);
    expect(animationName).toBe('none');
  });

  test('copy referensi hanya sukses setelah clipboard terisi', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/status?code=500&ref=HF-500-ABCD1234');
    await page.getByRole('button', { name: /Salin referensi insiden/ }).click();
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboard).toBe('HF-500-ABCD1234');
    await expect(page.getByRole('button', { name: /Salin referensi insiden/ })).toContainText(
      'Tersalin',
    );
  });
});
