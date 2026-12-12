import { BASE_URL } from './data';

const origin = BASE_URL.replace(/[.]/g, '\\.');

/** Любая страница каталога/категории: /store/<сегмент>[/<сегмент>…], допускаются query и завершающий слэш. */
export const CATEGORY_URL_PATTERN = new RegExp(`^${origin}/store(/[a-z0-9-]+)+/?(\\?.*)?$`);

/** Карточка товара: /store/<slug> — один сегмент после /store. */
export const PRODUCT_URL_PATTERN = new RegExp(`^${origin}/store/[a-z0-9-]+/?(\\?.*)?$`);

/** Slug карточки заканчивается артикулом и цветом: …-ww0ww46138-chornyi. */
export const PRODUCT_URL_WITH_SKU_PATTERN = new RegExp(`^${origin}/store/[a-z0-9-]+-[a-z0-9]{6,}-[a-z]+/?(\\?.*)?$`);

/** pathname без завершающего слэша (корень остаётся «/»). */
export function getPathname(url: string): string {
  return new URL(url).pathname.replace(/\/+$/, '') || '/';
}
