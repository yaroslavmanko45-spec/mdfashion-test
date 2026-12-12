import { expect, type Locator, type Page, type Response } from '@playwright/test';
import { BasePage } from './BasePage';
import { button, byText, hasClass, lit } from './xpath';

/** Карточка товара: /store/<slug>. */
export class ProductPage extends BasePage {
  readonly h1: Locator;
  readonly productTitle: Locator;
  readonly priceCurrent: Locator;
  readonly oldPrice: Locator;

  // Размеры. Недоступные размеры на сайте не рендерятся вообще (нет disabled-состояния).
  readonly sizes: Locator;
  readonly sizesTitle: Locator;
  readonly activeSizes: Locator;
  readonly sizeError: Locator;

  // Корзина
  readonly addToCartButton: Locator;
  readonly addedToCartMessage: Locator;

  /** Блок товара #catalog-product (крошки, фото, заголовок, цены, бейджи). */
  readonly productBlock: Locator;
  /** Блок бренда над заголовком (логотип; имя бренда — в атрибуте data-brand). */
  readonly brandBlock: Locator;
  /** Бейджи товара (скидка «-30%» и т.п.) внутри блока товара. */
  readonly productBadges: Locator;

  // Хлебные крошки (навигационная цепочка над названием товара)
  readonly breadcrumbs: Locator;
  readonly breadcrumbItems: Locator;
  /** Ссылки всех пунктов цепочки, кроме последнего (текущий товар — без ссылки). */
  readonly breadcrumbLinks: Locator;
  /** Предпоследний пункт — бренд товара в его категории. */
  readonly breadcrumbBrandLink: Locator;
  /** Последний пункт — текущий товар. */
  readonly breadcrumbCurrent: Locator;

  // Галерея и увеличенный просмотр
  readonly galleryImages: Locator;
  readonly previewPopup: Locator;
  readonly previewActiveSlide: Locator;
  readonly previewClose: Locator;

  // Таблица размеров
  readonly sizeChartButton: Locator;
  readonly sizeChartPopup: Locator;
  readonly sizeChartClose: Locator;

  // Самовывоз / наличие в магазинах
  readonly storePickupButton: Locator;
  readonly storePickupPopup: Locator;
  readonly storePickupItems: Locator;
  readonly storePickupClose: Locator;

  /** «Натякнути на подарунок» — только проверка видимости, не кликать. */
  readonly giftHintButton: Locator;

  // Цвета
  readonly activeColor: Locator;

  constructor(page: Page) {
    super(page);
    this.h1 = page.locator('xpath=//h1');
    this.productTitle = page.locator(`xpath=//h1[${hasClass('product_title')}]`);
    this.priceCurrent = page.locator(`xpath=//*[${hasClass('price_current')}]`).first();
    this.oldPrice = page.locator(`xpath=//*[${hasClass('old_price')}]`);

    this.sizes = page.locator(`xpath=//*[${hasClass('product_size_button')}]`);
    this.sizesTitle = page.locator(`xpath=//*[${hasClass('product_sizes_block')}]//*[${hasClass('product_info_title')}]`);
    this.activeSizes = page.locator(`xpath=//*[${hasClass('product_sizes_block')}]//*[${hasClass('product_size_button')}][${hasClass('active')}]`);
    this.sizeError = page.locator(`xpath=//*[${hasClass('product_last_label_error')}]`);

    this.addToCartButton = page.locator(`xpath=//button[${hasClass('add_to_cart_product_btn')}]`);
    this.addedToCartMessage = page.locator(byText('Додано в кошик')).first();

    this.productBlock = page.locator(`xpath=//*[@id='catalog-product']`);
    this.brandBlock = this.productBlock.locator(`xpath=.//*[${hasClass('info_header')}]/*[${hasClass('product_vendor')}]`);
    this.productBadges = this.productBlock.locator(`xpath=.//*[${hasClass('product_wobbler')}]`);

    this.breadcrumbs = page.locator(`xpath=//ul[${hasClass('breadcrumb')}]`);
    this.breadcrumbItems = this.breadcrumbs.locator('xpath=./li');
    this.breadcrumbLinks = this.breadcrumbs.locator('xpath=./li[position() < last()]/a');
    this.breadcrumbBrandLink = this.breadcrumbs.locator('xpath=./li[last() - 1]/a');
    this.breadcrumbCurrent = this.breadcrumbs.locator('xpath=./li[last()]');

    this.galleryImages = page.locator(`xpath=//*[${hasClass('js-product-images-swiper')}]//img[${hasClass('zoom-img')}]`);
    this.previewPopup = page.locator(`xpath=//*[${hasClass('product-preview-popup')}]`);
    this.previewActiveSlide = this.previewPopup.locator(`xpath=.//*[${hasClass('swiper-slide-active')}]`);
    this.previewClose = this.previewPopup.locator(`xpath=.//*[${hasClass('close')}]`);

    this.sizeChartButton = page.locator(`xpath=//*[${hasClass('size-chart-btn')}]`);
    this.sizeChartPopup = page.locator(`xpath=//*[${hasClass('size-popup__container')}]`);
    this.sizeChartClose = this.sizeChartPopup.locator(`xpath=.//*[${hasClass('close')}]`);

    this.storePickupButton = page.locator(`xpath=//*[${hasClass('store-pickup')}]`);
    this.storePickupPopup = page.locator(`xpath=//*[${hasClass('store-pickup-popup')}]`);
    this.storePickupItems = this.storePickupPopup.locator(`xpath=.//*[${hasClass('store-info')}]`);
    this.storePickupClose = this.storePickupPopup.locator(`xpath=.//*[${hasClass('close')}]`);

    this.giftHintButton = page.locator(button('Натякнути на подарунок'));

    this.activeColor = page.locator(`xpath=//*[${hasClass('color_carousel_item')}][${hasClass('active')}]`);
  }

  async open(url: string): Promise<Response | null> {
    return this.goto(url);
  }

  /** Открыть попап наличия в магазинах. Клик повторяется, пока не навесятся обработчики страницы. */
  async openStorePickup(): Promise<void> {
    await expect(async () => {
      await this.storePickupButton.click();
      await expect(this.storePickupPopup).toBeVisible({ timeout: 8000 });
    }).toPass({ timeout: 45_000 });
  }

  size(size: string): Locator {
    return this.page.locator(`xpath=//*[${hasClass('product_size_button')}][@data-size=${lit(size)}]`);
  }

  async selectSize(size: string): Promise<void> {
    await this.size(size).click();
  }

  /**
   * Нажать «Додати в кошик».
   * waitForAdded: дождаться «Додано в кошик» — без этого при быстром переходе в корзину добавление теряется.
   */
  async addToCart({ waitForAdded = false, responseTimeout = 0 } = {}): Promise<void> {
    const added = this.page.waitForResponse(
      (r) => r.request().method() === 'POST' && r.url().includes('/api/shopping-cart'),
      responseTimeout ? { timeout: responseTimeout } : undefined,
    );
    await this.addToCartButton.click();
    if (waitForAdded) {
      // Сообщение появляется раньше завершения запроса: ждём ответ API, иначе переход в корзину отменяет добавление.
      const response = await added;
      expect(response.ok()).toBeTruthy();
      await expect(this.addedToCartMessage).toBeVisible();
    } else {
      added.catch(() => {});
    }
  }

  /** Открыть карточку, выбрать размер и добавить в корзину с ожиданием подтверждения. */
  async addSizeToCart(url: string, size: string): Promise<void> {
    await this.open(url);
    // Скрипты карточки (Rocket Loader) стартуют после load — раньше клики по размеру/кнопке теряются.
    await this.page.waitForLoadState('load', { timeout: 45_000 });
    // Если скрипты карточки ещё не инициализированы, клик по «Додати в кошик» не отправляет запрос — повторяем.
    await expect(async () => {
      if (!(await this.size(size).evaluate((el) => el.classList.contains('active')))) await this.selectSize(size);
      await expect(this.size(size)).toHaveClass(/active/, { timeout: 3000 });
      await this.addToCart({ waitForAdded: true, responseTimeout: 15_000 });
    }).toPass({ timeout: 50_000 });
  }

  breadcrumbLink(href: string): Locator {
    return this.breadcrumbs.locator(`xpath=.//a[@href=${lit(href)}]`);
  }

  colorItem(hrefPart: string): Locator {
    return this.page.locator(`xpath=//a[${hasClass('color_carousel_item')}][contains(@href, ${lit(hrefPart)})]`);
  }

  /** Значения data-quantity у отображаемых размеров. */
  async sizeQuantities(): Promise<number[]> {
    return this.sizes.evaluateAll((els) => els.map((e) => Number((e as HTMLElement).dataset.quantity)));
  }

  /** naturalWidth изображения (0 — картинка не загрузилась / битая). */
  static naturalWidth(img: Locator): Promise<number> {
    return img.evaluate((el: HTMLImageElement) => el.naturalWidth);
  }
}
