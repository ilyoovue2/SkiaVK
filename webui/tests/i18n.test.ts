import { afterEach, describe, expect, test } from 'bun:test';
import { displayDriverName, displayGuardStatus, hwuiOptionLabel, reOptionLabel } from '../src/dom';
import {
  LOCALE_STORAGE_KEY,
  applyTranslations,
  getLocale,
  initLocale,
  negotiateLocale,
  readLocalePreference,
  renderUiMessage,
  setLocalePreference,
  t,
  uiMessage,
  type LocaleId,
  type LocaleStorage,
} from '../src/i18n';
import { en } from '../src/locales/en';
import { zhCN } from '../src/locales/zh-CN';

afterEach(() => {
  setLocalePreference('en', null);
});

describe('language negotiation', () => {
  test('matches Simplified Chinese variants and English variants', () => {
    for (const tag of ['zh', 'zh-CN', 'zh_CN', 'zh-Hans', 'zh-Hans-CN', 'zh-Hans-HK', 'zh-SG', 'zh-MY']) {
      expect(negotiateLocale('auto', [tag])).toBe('zh-CN');
    }
    for (const tag of ['en', 'en-US', 'en-GB']) {
      expect(negotiateLocale('auto', [tag])).toBe('en');
    }
  });

  test('does not treat Traditional Chinese or unsupported languages as Simplified Chinese', () => {
    for (const tag of ['zh-TW', 'zh-HK', 'zh-MO', 'zh-Hant', 'zh-Hant-CN', 'zh-Hant-TW', 'fr-FR', 'ja-JP']) {
      expect(negotiateLocale('auto', [tag])).toBe('en');
    }
  });

  test('uses the first supported entry in the user preference list', () => {
    expect(negotiateLocale('auto', ['fr-FR', 'zh-TW', 'zh-CN', 'en-US'])).toBe('zh-CN');
    expect(negotiateLocale('auto', ['zh-Hant-TW', 'en-US', 'zh-CN'])).toBe('en');
    expect(negotiateLocale('auto', ['fr-FR', 'ja-JP'])).toBe('en');
    expect(negotiateLocale('auto', [])).toBe('en');
  });

  test('an explicit choice overrides every system language', () => {
    expect(negotiateLocale('zh-CN', ['en-US', 'fr-FR'])).toBe('zh-CN');
    expect(negotiateLocale('en', ['zh-CN', 'zh-Hans'])).toBe('en');
  });
});

describe('preference persistence', () => {
  test('accepts only supported saved values and defaults to automatic', () => {
    const storage = (value: string | null): LocaleStorage => ({
      getItem: (key) => (key === LOCALE_STORAGE_KEY ? value : null),
      setItem: () => undefined,
    });
    expect(readLocalePreference(storage('auto'))).toBe('auto');
    expect(readLocalePreference(storage('zh-CN'))).toBe('zh-CN');
    expect(readLocalePreference(storage('en'))).toBe('en');
    expect(readLocalePreference(storage('zh-TW'))).toBe('auto');
    expect(readLocalePreference(storage(null))).toBe('auto');
    expect(readLocalePreference(null)).toBe('auto');
  });

  test('blocked storage falls back safely and still allows a session switch', () => {
    const blocked: LocaleStorage = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };
    expect(readLocalePreference(blocked)).toBe('auto');
    expect(() => setLocalePreference('zh-CN', blocked)).not.toThrow();
    expect(getLocale()).toBe('zh-CN');
    expect(() => setLocalePreference('en', blocked)).not.toThrow();
    expect(getLocale()).toBe('en');
  });

  test('stores the selected preference under its own key', () => {
    const values = new Map<string, string>();
    const storage: LocaleStorage = {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
    };
    setLocalePreference('zh-CN', storage);
    expect(values.get(LOCALE_STORAGE_KEY)).toBe('zh-CN');
    expect(readLocalePreference(storage)).toBe('zh-CN');
    setLocalePreference('auto', storage);
    expect(values.get(LOCALE_STORAGE_KEY)).toBe('auto');
  });
});

describe('active locale and document language', () => {
  test('updates html lang and follows system changes only in automatic mode', () => {
    const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
    const originalNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
    const originalDocument = Object.getOwnPropertyDescriptor(globalThis, 'document');
    const fakeWindow = new EventTarget();
    const fakeNavigator = { languages: ['zh-CN'], language: 'zh-CN' };
    const fakeDocument = { documentElement: { lang: 'en' } };
    const changes: LocaleId[] = [];

    Object.defineProperty(globalThis, 'window', { value: fakeWindow, configurable: true });
    Object.defineProperty(globalThis, 'navigator', { value: fakeNavigator, configurable: true });
    Object.defineProperty(globalThis, 'document', { value: fakeDocument, configurable: true });
    try {
      initLocale((locale) => changes.push(locale));
      expect(getLocale()).toBe('zh-CN');
      expect(fakeDocument.documentElement.lang).toBe('zh-CN');

      fakeNavigator.languages = ['en-US'];
      fakeWindow.dispatchEvent(new Event('languagechange'));
      expect(getLocale()).toBe('en');
      expect(fakeDocument.documentElement.lang).toBe('en');
      expect(changes).toEqual(['en']);

      setLocalePreference('zh-CN');
      fakeNavigator.languages = ['en-US'];
      fakeWindow.dispatchEvent(new Event('languagechange'));
      expect(getLocale()).toBe('zh-CN');
      expect(fakeDocument.documentElement.lang).toBe('zh-CN');
      expect(changes).toEqual(['en']);
    } finally {
      if (originalWindow) Object.defineProperty(globalThis, 'window', originalWindow);
      else Reflect.deleteProperty(globalThis, 'window');
      if (originalNavigator) Object.defineProperty(globalThis, 'navigator', originalNavigator);
      else Reflect.deleteProperty(globalThis, 'navigator');
      if (originalDocument) Object.defineProperty(globalThis, 'document', originalDocument);
      else Reflect.deleteProperty(globalThis, 'document');
    }
  });
});

describe('message catalogs', () => {
  test('Chinese implements every English key', () => {
    expect(Object.keys(zhCN).sort()).toEqual(Object.keys(en).sort());
  });

  test('every message renders a non-empty value without missing arguments', () => {
    for (const catalog of [en, zhCN]) {
      for (const key of Object.keys(en) as (keyof typeof en)[]) {
        const formatter = catalog[key] as unknown as (...args: unknown[]) => string;
        let args: unknown[] = Array.from({ length: formatter.length }, () => 'value');
        if (key === 'theme.name') args = ['dark'];
        if (key === 'telemetry.guardValue') args = ['Normal', 2];
        if (key === 'toast.purged' || key === 'banner.purged') args = [2];
        const output = formatter(...args);
        expect(output.length).toBeGreaterThan(0);
        expect(output).not.toContain('undefined');
      }
    }
  });

  test('English count messages use singular and plural forms', () => {
    setLocalePreference('en', null);
    expect(t('toast.purged', 0)).toBe('Purged 0 cache files');
    expect(t('toast.purged', 1)).toBe('Purged 1 cache file');
    expect(t('toast.purged', 2)).toBe('Purged 2 cache files');
    expect(t('banner.purged', 1)).toBe('Purged 1 shader/pipeline cache file.');
    expect(t('banner.purged', 3)).toBe('Purged 3 shader/pipeline cache files.');
  });

  test('Chinese count messages use one consistent measure word', () => {
    setLocalePreference('zh-CN', null);
    expect(t('toast.purged', 0)).toBe('已清除 0 个缓存文件');
    expect(t('toast.purged', 1)).toBe('已清除 1 个缓存文件');
    expect(t('banner.purged', 2)).toBe('已清除 2 个着色器/管线缓存文件。');
  });

  test('stored messages are re-rendered in the newly selected language', () => {
    const message = uiMessage('banner.purged', 2);
    setLocalePreference('en', null);
    expect(renderUiMessage(message)).toBe('Purged 2 shader/pipeline cache files.');
    setLocalePreference('zh-CN', null);
    expect(renderUiMessage(message)).toBe('已清除 2 个着色器/管线缓存文件。');
  });

  test('errors localize their prefix and retain raw diagnostics', () => {
    setLocalePreference('zh-CN', null);
    expect(t('error.saveConfig', 'invalid hwui mode')).toBe('保存设置失败：invalid hwui mode');
    expect(t('error.purgeCache', 'system not booted')).toBe('清除着色器缓存失败：system not booted');
    expect(t('error.reboot', '')).toBe('重启设备失败。');
    setLocalePreference('en', null);
    expect(t('error.refresh', 'exit 1')).toBe('Unable to refresh status: exit 1');
    expect(t('error.clearLogs', '')).toBe('Unable to clear runtime log.');
  });
});

describe('display-only backend values', () => {
  test('known guard and driver notices localize while unknown values stay verbatim', () => {
    setLocalePreference('zh-CN', null);
    expect(displayGuardStatus('normal')).toBe('正常');
    expect(displayGuardStatus('tripped')).toBe('已触发');
    expect(displayGuardStatus('custom-state')).toBe('custom-state');
    expect(displayDriverName('XML feature declared')).toBe('XML 特性已声明');
    expect(displayDriverName('not detected')).toBe('未检测到');
    expect(displayDriverName('vulkan.adreno.so')).toBe('vulkan.adreno.so');
    expect(hwuiOptionLabel('default')).toBe('默认');
    expect(reOptionLabel('off')).toBe('默认');
    expect(reOptionLabel('skiavkthreaded')).toBe('多线程');
    expect(reOptionLabel('skiavk')).toBe('单线程');
  });
});

describe('in-place static translations', () => {
  test('updates marked text and ARIA labels without replacing surrounding nodes', () => {
    const textElement = { dataset: { i18n: 'hero.purge' }, textContent: 'old' };
    const ariaAttributes = new Map<string, string>();
    const ariaElement = {
      getAttribute: (name: string) => (name === 'data-i18n-aria-label' ? 'header.refreshAria' : null),
      setAttribute: (name: string, value: string) => ariaAttributes.set(name, value),
    };
    const root = {
      querySelectorAll: (selector: string) =>
        selector === '[data-i18n]' ? [textElement] : [ariaElement],
    } as unknown as ParentNode;

    setLocalePreference('zh-CN', null);
    applyTranslations(root);
    expect(textElement.textContent).toBe('清除着色器缓存');
    expect(ariaAttributes.get('aria-label')).toBe('刷新设备状态');

    setLocalePreference('en', null);
    applyTranslations(root);
    expect(textElement.textContent).toBe('Purge shader cache');
    expect(ariaAttributes.get('aria-label')).toBe('Refresh telemetry');
  });
});
