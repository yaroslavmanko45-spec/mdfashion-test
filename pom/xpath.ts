/**
 * Построители XPath-селекторов (XPath 1.0 — то, что поддерживает браузер).
 *
 * Все функции с префиксом `xpath=` возвращают готовый селектор для page.locator()/locator.locator().
 * В XPath 1.0 нет регулярных выражений, lower-case(), ends-with() и вычисления ARIA-ролей,
 * поэтому они эмулируются: регистр — через translate(), окончание строки — через substring(),
 * роли — через теги/атрибуты, которые реально использует сайт.
 */

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZАБВГҐДЕЄЁЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ';
const LOWER = UPPER.toLowerCase();

/** Элементы, текст которых getByText не учитывает. */
const SKIP = 'self::script or self::style or self::noscript or self::template';

/** Строковый литерал XPath (учитывает одинарные и двойные кавычки). */
export function lit(s: string): string {
  if (!s.includes("'")) return `'${s}'`;
  if (!s.includes('"')) return `"${s}"`;
  return `concat(${s.split("'").map((p) => `'${p}'`).join(`, "'", `)})`;
}

const normJs = (s: string) => s.replace(/\s+/g, ' ').trim();

/** normalize-space(expr). */
export const norm = (expr = '.') => `normalize-space(${expr})`;

/** normalize-space(expr) в нижнем регистре (латиница + кириллица). */
export const lower = (expr = '.') => `translate(normalize-space(${expr}), '${UPPER}', '${LOWER}')`;

/** Условие: у элемента есть CSS-класс `name` (аналог `.name`). */
export const hasClass = (name: string) => `contains(concat(' ', normalize-space(@class), ' '), ' ${name} ')`;

/** Условие: строковое выражение заканчивается на `s` (аналог CSS `[attr$="s"]`). */
export const endsWith = (expr: string, s: string) =>
  `substring(${expr}, string-length(${expr}) - ${s.length} + 1) = ${lit(s)}`;

/** Условие: текст содержит `s` без учёта регистра (как getByText(s)). */
export const containsText = (s: string) => `contains(${lower()}, ${lit(normJs(s).toLowerCase())})`;

/** Условие: нормализованный текст равен `s` (как getByText(s, { exact: true })). */
export const textEquals = (s: string) => `${norm()} = ${lit(normJs(s))}`;

/** Условие: нормализованный текст равен `s` без учёта регистра (как /^s$/i). */
export const textEqualsIgnoreCase = (s: string) => `${lower()} = ${lit(normJs(s).toLowerCase())}`;

/**
 * Самые глубокие элементы, удовлетворяющие текстовому условию — так getByText выбирает элемент,
 * а не всех его предков. scope: '//body//' для страницы, './/' — внутри родительского локатора.
 */
export function deepest(cond: string, scope = '//body//'): string {
  return `xpath=${scope}*[not(${SKIP})][${cond}][not(*[${cond}])]`;
}

/** Аналог getByText. */
export function byText(text: string, { exact = false, scope = '//body//' } = {}): string {
  return deepest(exact ? textEquals(text) : containsText(text), scope);
}

/** Аналог getByText(/a|b|c/i): текст содержит любую из подстрок. */
export function byAnyText(parts: string[], scope = '//body//'): string {
  return deepest(parts.map(containsText).join(' or '), scope);
}

/** Аналог getByText(/^text$/i). */
export function byTextIgnoreCase(text: string, scope = '//body//'): string {
  return deepest(textEqualsIgnoreCase(text), scope);
}

/**
 * Аналог getByText(/\d+\s*<sep>\s*\d+\s*товар/): счётчик вида «27 з 1648 товарів».
 * Проверяется, что перед « <sep> » стоят только цифры, а дальше есть «товар».
 */
export function byCounterText(separators: string[]): string {
  const one = (sep: string) => {
    const before = `substring-before(${norm()}, ' ${sep} ')`;
    return `(string-length(${before}) > 0 and translate(${before}, '0123456789', '') = '' and contains(substring-after(${norm()}, ' ${sep} '), 'товар'))`;
  };
  return deepest(separators.map(one).join(' or '));
}

const nameCond = (name: string, exact: boolean) => (exact ? textEquals(name) : containsText(name));

/** Аналог getByRole('heading', { name, level }). */
export function heading(name?: string, { level, exact = false }: { level?: number; exact?: boolean } = {}): string {
  const levels = level ? [level] : [1, 2, 3, 4, 5, 6];
  const tags = levels.map((l) => `self::h${l}`).join(' or ');
  const aria = level ? `(@role='heading' and @aria-level='${level}')` : `@role='heading'`;
  const named = name === undefined ? '' : `[${nameCond(name, exact)}]`;
  return `xpath=//*[${tags} or ${aria}]${named}`;
}

/** Аналог getByRole('heading', { level, name: /a|b/i }). */
export function headingAny(parts: string[], level: number): string {
  return `xpath=//*[self::h${level} or (@role='heading' and @aria-level='${level}')][${parts.map(containsText).join(' or ')}]`;
}

/** Аналог getByRole('link', { name }). */
export function link(name: string, { exact = false } = {}): string {
  return `xpath=//a[@href][${nameCond(name, exact)}]`;
}

/** Аналог getByRole('button', { name }). */
export function button(name: string, { exact = false } = {}): string {
  return `xpath=//*[self::button or @role='button'][${nameCond(name, exact)}]`;
}

/** Аналог getByRole('searchbox', { name, exact: true }): имя поля берётся из placeholder/aria-label. */
export function searchbox(name: string): string {
  return `xpath=//input[@type='search' or @role='searchbox'][@placeholder=${lit(name)} or @aria-label=${lit(name)}]`;
}

/** Аналог getByRole('textbox', { name }). */
export function textbox(name: string): string {
  const named = `[@placeholder=${lit(name)} or @aria-label=${lit(name)}]`;
  return `xpath=//input[not(@type) or @type='text' or @type='email' or @type='tel']${named} | //textarea${named}`;
}

/** Аналог getByRole('banner'). */
export const banner = () =>
  `xpath=//*[@role='banner'] | //header[not(ancestor::article or ancestor::aside or ancestor::main or ancestor::nav or ancestor::section)]`;

/** Аналог getByRole('contentinfo'). */
export const contentinfo = () =>
  `xpath=//*[@role='contentinfo'] | //footer[not(ancestor::article or ancestor::aside or ancestor::main or ancestor::nav or ancestor::section)]`;
