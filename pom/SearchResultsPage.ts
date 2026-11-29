import type { Locator, Page, Response } from '@playwright/test';
import { BasePage } from './BasePage';
import { URLS } from './data';
import { byCounterText, byText, endsWith, hasClass, heading } from './xpath';

export interface ResultCardData {
  name: string;
  price: string;
  oldPrice: string;
  discount: string;
}

/** Выдача поиска / каталог: /store?s=<запрос>. */
export class SearchResultsPage extends BasePage {
  /** Счётчик вида «27 з 1631 товара». */
  readonly counter: Locator;
  /** Счётчик в русской версии: «27 из 1631 товар». */
  readonly counterRu: Locator;
  readonly noResultsHeading: Locator;
  readonly noResultsText: Locator;
  readonly noResultsHint: Locator;
  readonly showMoreButton: Locator;
  readonly productLinks: Locator;
  readonly h1: Locator;
  readonly priceTexts: Locator;

  constructor(page: Page) {
    super(page);
    this.counter = page.locator(byCounterText(['з'])).first();
    this.counterRu = page.locator(byCounterText(['из'])).first();
    this.noResultsHeading = page.locator(heading('За вашим запитом нічого не знайдено'));
    this.noResultsText = page.locator(byText('нічого не знайдено'));
    this.noResultsHint = page.locator(byText('Перевірте правопис або спробуйте використовувати більш загальний запит'));
    this.showMoreButton = page.locator(byText('Показати ще'));
    this.productLinks = page.locator(`xpath=//a[${hasClass('products-item__link')}]`);
    this.h1 = page.locator(heading(undefined, { level: 1 }));
    this.priceTexts = page.locator(byText('грн')).filter({ visible: true }); // есть скрытый «грн» в фильтре цены
  }

  async open(query: string): Promise<Response | null> {
    return this.goto(URLS.search(query));
  }

  /** Заголовок «Товари за запитом «<запрос>»». */
  resultsHeading(query: string): Locator {
    return this.page.locator(heading(`Товари за запитом «${query}»`));
  }

  /** Ссылка на товар в выдаче по окончанию href (slug). */
  productLink(slug: string): Locator {
    return this.page.locator(`xpath=//a[${hasClass('products-item__link')}][${endsWith('@href', slug)}]`);
  }

  /** Карточка товара в выдаче по slug. */
  productCard(slug: string): Locator {
    // Карточки других цветов содержат ссылку на этот slug в карусели цветов — берём первую (собственную) карточку.
    return this.page
      .locator(
        `xpath=//*[${hasClass('catalogue-product')}][.//a[${hasClass('products-item__link')}][${endsWith('@href', slug)}]]`,
      )
      .first();
  }

  async readCard(card: Locator): Promise<ResultCardData> {
    /** Текст первого потомка карточки, у которого есть все указанные классы. */
    const text = async (...classes: string[]) =>
      (await card.locator(`xpath=.//*[${classes.map(hasClass).join(' and ')}]`).innerText()).trim();
    return {
      name: await text('product-info__name'),
      price: await text('product-info__price__text_new'),
      oldPrice: await text('product-info__price__text_old'),
      discount: await text('product-wobler__item', 'sale'),
    };
  }

  /** Общее количество найденных товаров из счётчика «N з M товар…». */
  async totalCount(): Promise<string> {
    return (await this.counter.innerText()).match(/з\s*(\d+)/)![1];
  }

  /** href всех товаров на странице выдачи. */
  async productHrefs(): Promise<string[]> {
    await this.productLinks.nth(1).waitFor();
    return this.productLinks.evaluateAll((els) => els.map((a) => (a as HTMLAnchorElement).href));
  }
}
