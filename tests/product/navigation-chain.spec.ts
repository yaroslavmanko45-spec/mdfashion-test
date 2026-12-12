// spec: specs/md-fashion-search-product-cart.md
// seed: tests/seed.spec.ts

import { test, expect, PRODUCTS, xp, CATEGORY_URL_PATTERN, PRODUCT_URL_PATTERN, getPathname } from '../../pom';

/** Текст элемента без учёта CSS (text-transform), с нормализованными пробелами. */
const textOf = async (locator: import('@playwright/test').Locator) =>
  ((await locator.textContent()) ?? '').replace(/\s+/g, ' ').trim();

test.describe('Страница товара', () => {
  test('Навигационная цепочка над названием товара', async ({ page, productPage }) => {
    // Тест не привязан к текстам пунктов: подходит для любой карточки товара.
    await productPage.open(PRODUCTS.blackDress.url);
    await expect(page).toHaveURL(PRODUCT_URL_PATTERN);
    const productUrl = page.url();
    const absolute = (href: string) => new URL(href, productUrl).href;

    // 1. Цепочка есть: «главная → … → текущий товар».
    await expect(productPage.breadcrumbs).toBeVisible();
    const itemsCount = await productPage.breadcrumbItems.count();
    expect(itemsCount, 'в цепочке должно быть минимум 3 пункта').toBeGreaterThanOrEqual(3);

    // Все пункты, кроме последнего, — ссылки с непустым текстом и href.
    const links = await productPage.breadcrumbLinks.all();
    expect(links).toHaveLength(itemsCount - 1);
    for (const link of links) {
      await expect(link).toHaveText(/\S/);
      await expect(link).toHaveAttribute('href', /\S/);
    }
    // Последний пункт — текущий товар: с текстом и без ссылки.
    await expect(productPage.breadcrumbCurrent).toHaveText(/\S/);
    await expect(productPage.breadcrumbCurrent.locator('xpath=./a')).toHaveCount(0);

    // Иерархия: путь каждого следующего пункта вложен в путь предыдущего (/ → /store → /store/women → …).
    const paths = await Promise.all(links.map(async (l) => getPathname(absolute((await l.getAttribute('href'))!))));
    for (let i = 1; i < paths.length; i++) {
      const parent = paths[i - 1] === '/' ? '/' : `${paths[i - 1]}/`;
      expect(paths[i].startsWith(parent), `«${paths[i]}» должен быть вложен в «${paths[i - 1]}»`).toBeTruthy();
    }

    // 2. Цепочка совпадает с шапкой товара.
    // Предпоследний пункт (бренд) == блок бренда над заголовком (имя бренда — в data-brand логотипа).
    await expect(productPage.brandBlock).toHaveAttribute('data-brand', await textOf(productPage.breadcrumbBrandLink));
    // Последний пункт (товар) == заголовок h1 (название + бренд + артикул).
    await expect(productPage.productTitle).toHaveText(await textOf(productPage.breadcrumbCurrent));

    // 3. Клик по разделу на два уровня выше бренда (для тестового товара — «Сукні»).
    const category = productPage.breadcrumbLinks.nth(Math.max(1, links.length - 3));
    const categoryText = await textOf(category);
    const categoryHref = absolute((await category.getAttribute('href'))!);
    await category.click();

    await expect(page).toHaveURL(CATEGORY_URL_PATTERN);
    // Открылся именно тот раздел, по которому кликнули.
    await expect.poll(() => getPathname(page.url())).toBe(getPathname(categoryHref));
    await expect(page.locator(xp.heading(undefined, { level: 1 }))).toContainText(categoryText);
    await expect(page.locator("xpath=//a[contains(@href, '/store/')][.//img]").first()).toBeVisible();

    // 4. Клик по первому пункту (главная).
    await productPage.open(productUrl);
    const home = productPage.breadcrumbLinks.first();
    const homeHref = absolute((await home.getAttribute('href'))!);
    await home.click();
    await expect.poll(() => getPathname(page.url())).toBe(getPathname(homeHref));
  });
});
