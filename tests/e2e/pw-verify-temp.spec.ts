import { expect, test } from '@playwright/test';

test('seluruh komposisi password dashboard memakai anatomi global yang sama', async ({ page }) => {
  await page.goto('/pw-verify-temp', { waitUntil: 'domcontentloaded', timeout: 90_000 });
  await page.waitForSelector('[data-slot="password-input"] input');

  const fields = page.locator('[data-slot="password-input"]');
  const count = await fields.count();
  const ids = await fields.locator('input').evaluateAll((els) =>
    els.map((el) => (el as HTMLInputElement).id || '(tanpa id)'),
  );
  console.log(`password fields: ${count} → ${ids.join(', ')}`);
  expect(count).toBeGreaterThanOrEqual(5);

  for (let index = 0; index < count; index += 1) {
    const field = fields.nth(index);
    const id = await field.locator('input').getAttribute('id');
    const inputBox = await field.locator('input').boundingBox();
    const buttonBox = await field.locator('button').boundingBox();
    expect(inputBox, `input ${id}`).not.toBeNull();
    expect(buttonBox, `button ${id}`).not.toBeNull();
    const input = inputBox!;
    const button = buttonBox!;

    expect(button.x, `kiri ${id}`).toBeGreaterThanOrEqual(input.x - 0.5);
    expect(button.x + button.width, `kanan ${id}`).toBeLessThanOrEqual(input.x + input.width + 0.5);
    expect(button.y, `atas ${id}`).toBeGreaterThanOrEqual(input.y - 0.5);
    expect(button.y + button.height, `bawah ${id}`).toBeLessThanOrEqual(input.y + input.height + 0.5);
    expect(Math.abs(input.y + input.height / 2 - (button.y + button.height / 2)), `center ${id}`).toBeLessThanOrEqual(1);
    expect(await field.locator('button').evaluate((el) => getComputedStyle(el).position)).toBe('absolute');
  }

  // Tutup slide-over "create patient" agar field change-password bisa diklik.
  await page.keyboard.press('Escape');
  await page.locator('[role="dialog"]').first().waitFor({ state: 'hidden' }).catch(() => {});

  // Toggle pada satu field dashboard mengubah tipe tanpa mengubah nilai.
  const first = fields.first();
  await first.locator('input').fill('SandiUji!123');
  await first.locator('button').click();
  await expect(first.locator('input')).toHaveAttribute('type', 'text');
  await expect(first.locator('input')).toHaveValue('SandiUji!123');

  // Two factor: buka dialog aktivasi dan pastikan field memakai komponen global.
  const activate = page.getByRole('button', { name: 'Aktifkan 2FA' });
  if (await activate.count()) {
    await activate.first().click();
    const dialogField = page.locator('[data-slot="password-input"]').last();
    await expect(dialogField.locator('input')).toHaveAttribute('type', 'password');
    await dialogField.locator('input').fill('SandiUji!123');
    await dialogField.locator('button').click();
    await expect(dialogField.locator('input')).toHaveAttribute('type', 'text');
    await expect(dialogField.locator('input')).toHaveValue('SandiUji!123');
  }
});
