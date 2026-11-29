import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { byText, link } from './xpath';

/** Страница 404 («Сторінка не знайдена»). */
export class NotFoundPage extends BasePage {
  readonly message: Locator;
  readonly homeLink: Locator;
  readonly fatalError: Locator;

  constructor(page: Page) {
    super(page);
    this.message = page.locator(byText('Сторінка не знайдена'));
    this.homeLink = page.locator(link('На головну'));
    this.fatalError = page.locator(byText('Fatal error'));
  }
}
