import '@material/web/ripple/ripple.js';
import '@material/web/switch/switch.js';
import '@material/web/iconbutton/icon-button.js';
import '@material/web/dialog/dialog.js';
import './styles.css';

import {
  clearLogs,
  computeNeedsReboot,
  enqueueConfigSave,
  fetchLogs,
  fetchMonetSeed,
  fetchStatus,
  getCachedBootState,
  purgeShaderCache,
  resetBootloopGuard,
  saveStatusCache,
  showToast,
  triggerReboot,
} from './bridge';
import { mountApp, patchDom, themeName } from './dom';
import {
  applyTranslations,
  initLocale,
  setLocalePreference,
  t,
  uiMessage,
} from './i18n';
import { applyTheme, getSavedThemeMode, initMonetBridge, syncDevicePalette } from './monet';
import { initPager } from './pager';
import type { AppState, HwuiMode, ReMode, ThemeMode } from './types';

const THEME_CYCLE: ThemeMode[] = ['auto', 'light', 'dark'];
const cached = getCachedBootState();

const state: AppState = {
  lifecycle: cached.status ? 'idle' : 'loading',
  activePage: 'home',
  themeMode: getSavedThemeMode(),
  isRefreshing: false,
  status: cached.status,
  logs: cached.logs,
  banner: null,
  isPreviewMode: false,
};

initLocale(() => syncLocaleUi());
initMonetBridge(() => patchDom(state));

const root = document.getElementById('app');
if (root) {
  mountApp(root);
  patchDom(state);
}

function syncLocaleUi(): void {
  if (root) applyTranslations(root);
  patchDom(state);
}

function describeError(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

const topBar = document.getElementById('top-bar');
window.addEventListener(
  'scroll',
  () => topBar?.classList.toggle('app-top-bar--scrolled', window.scrollY > 8),
  { passive: true },
);

let logsRefreshTimer = 0;

const pager = initPager(
  document.getElementById('pages-viewport')!,
  document.getElementById('pages')!,
  document.getElementById('nav-bar')!,
  document.getElementById('nav-indicator')!,
  (page) => {
    state.activePage = page;
    window.clearTimeout(logsRefreshTimer);
    if (page === 'logs') {
      logsRefreshTimer = window.setTimeout(() => {
        if (state.activePage !== 'logs') return;
        void fetchLogs()
          .then((l) => {
            state.logs = l;
            patchDom(state);
          })
          .catch(() => undefined);
      }, 360);
    }
  },
);

async function refreshAll(): Promise<void> {
  state.isRefreshing = true;
  patchDom(state);
  try {
    const [{ status, preview }, logs] = await Promise.all([fetchStatus(), fetchLogs()]);
    state.status = status;
    state.isPreviewMode = preview;
    state.logs = logs;
    state.lifecycle = preview ? 'degraded' : 'idle';
  } catch (err) {
    state.lifecycle = 'error';
    state.banner = {
      tone: 'error',
      message: uiMessage('error.refresh', describeError(err)),
    };
  } finally {
    state.isRefreshing = false;
    patchDom(state);
  }
}

function applyOptimisticConfig(hwui: HwuiMode, re: ReMode, bp: 0 | 1): void {
  if (!state.status) return;
  if (
    state.status.cfgHwuiMode === hwui &&
    state.status.cfgReMode === re &&
    state.status.cfgSfBackpressure === bp
  ) {
    return;
  }
  const needsReboot = computeNeedsReboot(state.status, hwui, re, bp);

  state.status = {
    ...state.status,
    cfgHwuiMode: hwui,
    cfgReMode: re,
    cfgSfBackpressure: bp,
    needsReboot,
  };
  patchDom(state);
  showToast(t(needsReboot ? 'toast.savedReboot' : 'toast.saved'));

  enqueueConfigSave(
    hwui,
    re,
    bp,
    (saved) => {
      if (!state.status) return;
      state.status = {
        ...state.status,
        cfgHwuiMode: saved.cfgHwuiMode,
        cfgReMode: saved.cfgReMode,
        cfgSfBackpressure: saved.cfgSfBackpressure,
        needsReboot: computeNeedsReboot(
          state.status,
          saved.cfgHwuiMode,
          saved.cfgReMode,
          saved.cfgSfBackpressure,
        ),
      };
      saveStatusCache(state.status);
      patchDom(state);
    },
    (err) => {
      state.banner = {
        tone: 'error',
        message: uiMessage('error.saveConfig', describeError(err)),
      };
      patchDom(state);
      void refreshAll();
    },
  );
}

document.getElementById('theme-btn')?.addEventListener('click', () => {
  const next = THEME_CYCLE[(THEME_CYCLE.indexOf(state.themeMode) + 1) % THEME_CYCLE.length];
  state.themeMode = next;
  applyTheme(next);
  patchDom(state);
  showToast(t('toast.theme', themeName(next)));
});

document.getElementById('refresh-btn')?.addEventListener('click', () => {
  void refreshAll();
  void syncDevicePalette(fetchMonetSeed);
});

document.getElementById('bp-switch')?.addEventListener('change', (e) => {
  if (!state.status) return;
  const sw = e.currentTarget as HTMLElement & { selected: boolean };
  const nextBp: 0 | 1 = sw.selected ? 1 : 0;
  applyOptimisticConfig(state.status.cfgHwuiMode, state.status.cfgReMode, nextBp);
});

root?.addEventListener('click', async (event) => {
  const target = (event.target as HTMLElement | null)?.closest<HTMLElement>(
    '[data-action], [data-hwui], [data-re], [data-locale-pref]',
  );
  if (!target) return;

  const localePreference = target.dataset.localePref;
  if (localePreference === 'auto' || localePreference === 'en' || localePreference === 'zh-CN') {
    (document.getElementById('language-dialog') as (HTMLElement & { close: () => void }) | null)?.close();
    setLocalePreference(localePreference);
    syncLocaleUi();
    return;
  }

  const hwui = target.dataset.hwui as HwuiMode | undefined;
  if (hwui && state.status) {
    applyOptimisticConfig(hwui, state.status.cfgReMode, state.status.cfgSfBackpressure);
    return;
  }

  const re = target.dataset.re as ReMode | undefined;
  if (re && state.status) {
    applyOptimisticConfig(state.status.cfgHwuiMode, re, state.status.cfgSfBackpressure);
    return;
  }

  const action = target.dataset.action;
  if (!action) return;

  if (action === 'go-pipeline') {
    pager.switchPage('pipeline', true);
  } else if (action === 'purge') {
    try {
      const count = await purgeShaderCache();
      state.banner = { tone: 'info', message: uiMessage('banner.purged', count) };
      state.logs = await fetchLogs();
      showToast(t('toast.purged', count));
      patchDom(state);
    } catch (err) {
      state.banner = {
        tone: 'error',
        message: uiMessage('error.purgeCache', describeError(err)),
      };
      patchDom(state);
    }
  } else if (action === 'reset-guard') {
    try {
      state.status = await resetBootloopGuard();
      state.banner = { tone: 'info', message: uiMessage('banner.guardReset') };
      state.logs = await fetchLogs();
      patchDom(state);
    } catch (err) {
      state.banner = {
        tone: 'error',
        message: uiMessage('error.resetGuard', describeError(err)),
      };
      patchDom(state);
    }
  } else if (action === 'copy-logs') {
    try {
      await navigator.clipboard.writeText(state.logs);
      showToast(t('toast.copied'));
    } catch {
      state.banner = { tone: 'warn', message: uiMessage('banner.clipboardUnavailable') };
      patchDom(state);
    }
  } else if (action === 'clear-logs') {
    try {
      await clearLogs();
      state.logs = await fetchLogs();
      state.banner = { tone: 'info', message: uiMessage('banner.logsCleared') };
      patchDom(state);
    } catch (err) {
      state.banner = {
        tone: 'error',
        message: uiMessage('error.clearLogs', describeError(err)),
      };
      patchDom(state);
    }
  } else if (action === 'open-language') {
    (document.getElementById('language-dialog') as (HTMLElement & { show: () => void }) | null)?.show();
  } else if (action === 'close-language') {
    (document.getElementById('language-dialog') as (HTMLElement & { close: () => void }) | null)?.close();
  } else if (action === 'open-reboot') {
    (document.getElementById('reboot-dialog') as (HTMLElement & { show: () => void }) | null)?.show();
  } else if (action === 'close-reboot') {
    (document.getElementById('reboot-dialog') as (HTMLElement & { close: () => void }) | null)?.close();
  } else if (action === 'confirm-reboot') {
    (document.getElementById('reboot-dialog') as (HTMLElement & { close: () => void }) | null)?.close();
    try {
      const result = await triggerReboot();
      if (result === 'preview') showToast(t('toast.previewRebootSkipped'));
    } catch (err) {
      state.banner = {
        tone: 'error',
        message: uiMessage('error.reboot', describeError(err)),
      };
      patchDom(state);
    }
  }
});

void refreshAll();
void syncDevicePalette(fetchMonetSeed);
