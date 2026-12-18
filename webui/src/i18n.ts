import { en, type MessageCatalog, type MessageKey } from './locales/en';
import { zhCN } from './locales/zh-CN';

export type LocaleId = 'en' | 'zh-CN';
export type LocalePreference = 'auto' | LocaleId;
export type MessageParams<K extends MessageKey> = Parameters<MessageCatalog[K]>;

/** A language-neutral reference to a message, resolved when it is rendered. */
export type UiMessage = {
  [K in MessageKey]: { key: K; params: MessageParams<K> };
}[MessageKey];

export function uiMessage<K extends MessageKey>(
  key: K,
  ...params: MessageParams<K>
): UiMessage {
  return { key, params } as unknown as UiMessage;
}

export interface LocaleStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const LOCALE_STORAGE_KEY = 'skiavk_language';

const catalogs: Record<LocaleId, MessageCatalog> = {
  en,
  'zh-CN': zhCN,
};

let preference: LocalePreference = 'auto';
let activeLocale: LocaleId = 'en';
let activeMessages: MessageCatalog = en;
let autoLocaleChangeHandler: ((locale: LocaleId) => void) | null = null;

function matchSupportedTag(tag: string): LocaleId | null {
  const parts = tag.trim().replace(/_/g, '-').toLowerCase().split('-');
  if (parts[0] === 'en') return 'en';
  if (parts[0] !== 'zh') return null;

  const subtags = parts.slice(1);
  const script = subtags.find((part) => /^[a-z]{4}$/.test(part));
  if (script) return script === 'hans' ? 'zh-CN' : null;

  const region = subtags.find(
    (part) => /^[a-z]{2}$/.test(part) || /^[0-9]{3}$/.test(part),
  );
  if (region) return ['cn', 'sg', 'my'].includes(region) ? 'zh-CN' : null;

  // A bare "zh" carries no script or regional preference.
  return 'zh-CN';
}

/**
 * Resolve an explicit preference, or pick the first supported entry from a
 * BCP 47 language preference list. Traditional Chinese tags intentionally do
 * not match Simplified Chinese.
 */
export function negotiateLocale(
  requested: LocalePreference,
  languages: readonly string[],
): LocaleId {
  if (requested !== 'auto') return requested;
  for (const language of languages) {
    const match = matchSupportedTag(language);
    if (match) return match;
  }
  return 'en';
}

function browserLanguages(): readonly string[] {
  if (typeof navigator === 'undefined') return [];
  const preferred = navigator.languages;
  if (preferred && preferred.length > 0) return preferred;
  return navigator.language ? [navigator.language] : [];
}

function defaultStorage(): LocaleStorage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function readLocalePreference(
  storage: LocaleStorage | null = defaultStorage(),
): LocalePreference {
  if (!storage) return 'auto';
  try {
    const raw = storage.getItem(LOCALE_STORAGE_KEY);
    if (raw === 'auto' || raw === 'en' || raw === 'zh-CN') return raw;
  } catch {
    // Storage can be blocked or unavailable inside some WebViews.
  }
  return 'auto';
}

function writeLocalePreference(
  next: LocalePreference,
  storage: LocaleStorage | null = defaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(LOCALE_STORAGE_KEY, next);
  } catch {
    // The selected language still applies for this session.
  }
}

function activate(locale: LocaleId): void {
  activeLocale = locale;
  activeMessages = catalogs[locale];
  if (typeof document !== 'undefined') {
    document.documentElement.lang = locale;
  }
}

function onBrowserLanguageChange(): void {
  if (preference !== 'auto') return;
  const next = negotiateLocale('auto', browserLanguages());
  if (next === activeLocale) return;
  activate(next);
  autoLocaleChangeHandler?.(next);
}

/**
 * Read the saved preference before the first render. When following system
 * language, changes to the host language are reported through the callback.
 */
export function initLocale(onAutoChange?: (locale: LocaleId) => void): LocaleId {
  preference = readLocalePreference();
  autoLocaleChangeHandler = onAutoChange ?? null;
  activate(negotiateLocale(preference, browserLanguages()));
  if (typeof window !== 'undefined') {
    window.addEventListener('languagechange', onBrowserLanguageChange);
  }
  return activeLocale;
}

export function setLocalePreference(
  next: LocalePreference,
  storage: LocaleStorage | null = defaultStorage(),
): LocaleId {
  preference = next;
  writeLocalePreference(next, storage);
  const locale = negotiateLocale(next, browserLanguages());
  activate(locale);
  return locale;
}

export function getLocalePreference(): LocalePreference {
  return preference;
}

export function getLocale(): LocaleId {
  return activeLocale;
}

export function t<K extends MessageKey>(
  key: K,
  ...params: MessageParams<K>
): string {
  const formatter = activeMessages[key] as unknown as (
    ...args: MessageParams<K>
  ) => string;
  return formatter(...params);
}

export function renderUiMessage(message: UiMessage): string {
  const formatter = activeMessages[message.key] as unknown as (
    ...args: unknown[]
  ) => string;
  return formatter(...message.params);
}

function isMessageKey(key: string | undefined): key is MessageKey {
  return Boolean(key && Object.prototype.hasOwnProperty.call(activeMessages, key));
}

function staticMessage(key: string | undefined): string | null {
  if (!isMessageKey(key)) return null;
  return (activeMessages[key] as unknown as () => string)();
}

/**
 * Refresh declaratively marked static text and ARIA labels in place. Dynamic
 * content is rendered separately from AppState so interactive state survives.
 */
export function applyTranslations(root: ParentNode): void {
  root.querySelectorAll<HTMLElement>('[data-i18n]').forEach((element) => {
    const text = staticMessage(element.dataset.i18n);
    if (text !== null) element.textContent = text;
  });
  root.querySelectorAll<HTMLElement>('[data-i18n-aria-label]').forEach((element) => {
    const label = staticMessage(element.getAttribute('data-i18n-aria-label') ?? undefined);
    if (label !== null) element.setAttribute('aria-label', label);
  });
}
