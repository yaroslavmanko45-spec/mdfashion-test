// spec: specs/md-fashion-search-product-cart.md
// seed: tests/seed.spec.ts

import { test, expect, PRODUCTS, xp } from '../../pom';

test.describe('Страница товара', () => {
  test('Содержимое карточки: артикул, характеристики, бонусы', async ({ page, productPage }) => {
    const product = PRODUCTS.blackDress;

    // 1. Открыть карточку по прямому URL.
    await productPage.open(product.url);
    await expect(page).toHaveURL(/ww0ww46138/);
    const body = page.locator('xpath=//body');
    await expect(page.locator(xp.byText(`Tommy Hilfiger ${product.sku}`)).first()).toBeVisible();
    await expect(body).toContainText(/\d[\d\s]*грн\s*\d[\d\s]*грн/);
    await expect(body).toContainText(/\+\d+ бонус/);
    await expect(page.locator(xp.byText('для учасників клубної програми MD Fashion'))).toBeVisible();
    await expect(page.locator(xp.byText('Колір: чорний')).first()).toBeVisible();

    // 2. Найти строку «Артикул».
    await expect(page.locator(xp.byText('Артикул', { exact: true }))).toBeVisible();
    await expect(page.locator(xp.byText(product.sku, { exact: true }))).toBeVisible();

    // 3. Просмотреть блок «Інформація про товар».
    await expect(page.locator(xp.byText('Інформація про товар'))).toBeVisible();
    for (const line of [
      'Застібка: куліска',
      'Довжина виробу: міді',
      'Склад: 95% віскоза, 5% еластан',
      'Розмір на моделі: S',
      'Зріст: 176 см',
    ]) {
      await expect(page.locator(xp.byText(line))).toBeVisible();
    }
    await expect(page.locator(xp.byText('Доставка по Україні')).first()).toBeVisible();
    await expect(page.locator(xp.byText('до 5 днів')).first()).toBeVisible();
  });
});
