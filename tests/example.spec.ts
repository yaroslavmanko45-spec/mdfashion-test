import { test, expect } from '@playwright/test';

test('has title', async ({ page }) => {
  await page.goto('https://playwright.dev/');

  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/Playwright/);
});

test('get started link', async ({ page }) => {
  await page.goto('https://playwright.dev/');

  // Click the get started link.
  await page.locator("xpath=//a[@href][contains(normalize-space(.), 'Get started')]").click();

  // Expects page to have a heading with the name of Installation.
  await expect(page.locator("xpath=//*[self::h1 or self::h2 or self::h3 or self::h4 or self::h5 or self::h6][contains(normalize-space(.), 'Installation')]")).toBeVisible();
});
