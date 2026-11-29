import type { Locator, Page } from '@playwright/test';
import { byText, containsText, hasClass, lit } from '../xpath';

export type SuggestionSection = 'Товари' | 'Категорії' | 'Пропозиції' | 'Бренди';

/** Выпадающий блок автоподсказок под полем «Пошук» в шапке. */
export class SearchSuggestions {
  readonly products: Locator;
  readonly categories: Locator;
  readonly offers: Locator;
  readonly allResultsLink: Locator;

  constructor(private readonly page: Page) {
    this.products = this.section('Товари');
    this.categories = this.section('Категорії');
    this.offers = this.section('Пропозиції');
    this.allResultsLink = page.locator(byText('Всі результати пошуку'));
  }

  /** Список ul.search__list, внутри которого есть заголовок h4 с точным текстом title. */
  section(title: SuggestionSection): Locator {
    return this.page.locator(`xpath=//ul[${hasClass('search__list')}][.//h4[normalize-space(.) = ${lit(title)}]]`);
  }

  sectionTitle(title: SuggestionSection): Locator {
    return this.section(title).locator('xpath=.//h4').first();
  }

  /** Пункт подсказки (категория, фраза и т.п.) по точному тексту. */
  item(text: string): Locator {
    return this.page
      .locator(`xpath=//ul[${hasClass('search__list')}]`)
      .locator(byText(text, { exact: true, scope: './/' }))
      .first();
  }

  firstProduct(): Locator {
    return this.products.locator('xpath=.//li').first();
  }

  firstProductName(): Locator {
    return this.products.locator(`xpath=.//li//*[${hasClass('name')}]`).first();
  }

  /** Ссылка в разделе «Пропозиції», содержащая текст (без учёта регистра, как :has-text). */
  offer(text: string): Locator {
    return this.offers.locator(`xpath=.//a[${containsText(text)}]`);
  }
}
