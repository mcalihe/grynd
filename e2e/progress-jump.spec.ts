import { expect, test } from '@playwright/test';

/** A tap on a progress segment jumps to its exercise, also past the ones in between. */
test('progress segments jump to their exercise', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Neuer Plan' }).click({ timeout: 30_000 });
  await page.getByPlaceholder('z.B. Oberkörper').fill('E2E Springen');
  await page.getByRole('button', { name: 'Übung hinzufügen' }).first().click();
  for (const name of ['Abduktorenmaschine', 'Adduktorenmaschine', 'Air Bike']) {
    await page.getByRole('button', { name }).click();
  }
  await page.getByRole('button', { name: '3 Übungen hinzufügen' }).click();
  await page.getByRole('button', { name: 'Plan speichern' }).click();
  await page.getByRole('button', { name: 'Training starten' }).click();
  await expect(page).toHaveURL(/\/workout$/);

  const segments = page.locator('app-segment-progress button');
  const pages = page.locator('section[data-index]');
  await expect(segments).toHaveCount(3);

  for (const i of [2, 0, 1]) {
    await segments.nth(i).click();
    await expect(pages.nth(i)).toBeInViewport({ ratio: 0.99 });
    // Stays there: the pages in between must not take over
    await page.waitForTimeout(600);
    await expect(pages.nth(i)).toBeInViewport({ ratio: 0.99 });
    await expect(segments.nth(i)).toHaveAttribute('aria-current', 'true');
  }

  await page.getByRole('button', { name: 'Training pausieren' }).click();
  await expect(segments.first()).toBeDisabled();
});
