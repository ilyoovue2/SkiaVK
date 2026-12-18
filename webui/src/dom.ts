import { getLocale, getLocalePreference, renderUiMessage, t } from './i18n';
import { icon } from './icons';
import type { AppState, HwuiMode, ReMode, ThemeMode } from './types';

const HWUI_IDX: Record<HwuiMode, number> = { skiavk: 0, skiagl: 1, default: 2 };
const RE_IDX: Record<ReMode, number> = { off: 0, skiavkthreaded: 1, skiavk: 2 };

const HWUI_LABEL_KEYS = {
  skiavk: 'option.hwui.skiavk',
  skiagl: 'option.hwui.skiagl',
  default: 'option.hwui.default',
} as const;

const RE_LABEL_KEYS = {
  off: 'option.re.off',
  skiavkthreaded: 'option.re.skiavkthreaded',
  skiavk: 'option.re.skiavk',
} as const;

/** Translate display-only guard values; unknown backend values stay verbatim. */
export function displayGuardStatus(raw: string): string {
  if (raw === 'normal') return t('guard.normal');
  if (raw === 'tripped') return t('guard.tripped');
  return raw;
}

/** Translate known driver discovery notices, never real driver names/paths. */
export function displayDriverName(raw: string): string {
  if (raw === 'XML feature declared') return t('telemetry.driverXmlDeclared');
  if (raw === 'not detected') return t('telemetry.driverNotFound');
  return raw;
}

export function hwuiOptionLabel(mode: HwuiMode): string {
  return t(HWUI_LABEL_KEYS[mode]);
}

export function reOptionLabel(mode: ReMode): string {
  return t(RE_LABEL_KEYS[mode]);
}

export function themeName(mode: ThemeMode): string {
  return t('theme.name', mode);
}

export function mountApp(root: HTMLElement): void {
  root.innerHTML = `
    <header class="app-top-bar" id="top-bar">
      <div class="app-top-bar-inner">
        <h1>SkiaVK</h1>
        <div class="top-actions">
          <span class="version-pill" id="header-badge">v4.0.1</span>
          <md-icon-button id="language-btn" data-action="open-language" aria-label="${t('header.languageAria')}" data-i18n-aria-label="header.languageAria">${icon('language', 20)}</md-icon-button>
          <md-icon-button id="theme-btn" aria-label="${t('header.themeAria', themeName('auto'))}">${icon('themeAuto', 20)}</md-icon-button>
          <md-icon-button id="refresh-btn" aria-label="${t('header.refreshAria')}" data-i18n-aria-label="header.refreshAria">${icon('refresh', 20)}</md-icon-button>
        </div>
      </div>
    </header>

    <div class="banner-wrap" id="banner-wrap" hidden>
      <div class="banner" id="status-banner" data-tone="info" role="status">
        <span id="banner-text"></span>
      </div>
    </div>

    <div class="pages-viewport" id="pages-viewport">
      <div id="pages">
        <section class="page-pane" id="page-home" aria-label="${t('nav.home')}" data-i18n-aria-label="nav.home">
          <article class="md-card hero-card">
            <h2 id="hero-title" data-i18n="hero.activeTitle">${t('hero.activeTitle')}</h2>
            <p class="muted" id="hero-summary" data-i18n="hero.loadingSummary">${t('hero.loadingSummary')}</p>
            <div class="hero-actions">
              <button class="btn btn-primary" id="hero-primary-btn" data-action="purge">
                <md-ripple></md-ripple>
                <span id="hero-primary-icon">${icon('sweep', 18)}</span>
                <span id="hero-primary-label" data-i18n="hero.purge">${t('hero.purge')}</span>
              </button>
              <button class="btn btn-tonal" data-action="go-pipeline">
                <md-ripple></md-ripple>
                <span>${icon('tune', 18)}</span>
                <span data-i18n="hero.configure">${t('hero.configure')}</span>
              </button>
            </div>
          </article>

          <article class="md-card">
            <div class="card-header">
              <h2 data-i18n="telemetry.title">${t('telemetry.title')}</h2>
              <span class="version-pill" id="device-pill">Android</span>
            </div>
            <div class="telemetry-grid">
              <div class="tile"><span class="tile-label" data-i18n="telemetry.liveHwui">${t('telemetry.liveHwui')}</span><span class="tile-value" id="t-hwui">-</span></div>
              <div class="tile"><span class="tile-label" data-i18n="telemetry.liveRenderEngine">${t('telemetry.liveRenderEngine')}</span><span class="tile-value" id="t-re">-</span></div>
              <div class="tile"><span class="tile-label" data-i18n="telemetry.vulkanHal">${t('telemetry.vulkanHal')}</span><span class="tile-value" id="t-driver">-</span></div>
              <div class="tile"><span class="tile-label" data-i18n="telemetry.platform">${t('telemetry.platform')}</span><span class="tile-value" id="t-platform">-</span></div>
              <div class="tile"><span class="tile-label" data-i18n="telemetry.rootManager">${t('telemetry.rootManager')}</span><span class="tile-value" id="t-manager">-</span></div>
              <div class="tile"><span class="tile-label" data-i18n="telemetry.bootloopGuard">${t('telemetry.bootloopGuard')}</span><span class="tile-value" id="t-guard">-</span></div>
            </div>
            <div class="switch-row">
              <div>
                <h3 data-i18n="watchdog.title">${t('watchdog.title')}</h3>
                <p class="muted" id="crash-summary" data-i18n="watchdog.noFaults">${t('watchdog.noFaults')}</p>
              </div>
              <button class="btn btn-tonal" data-action="reset-guard">
                <md-ripple></md-ripple>
                <span>${icon('shield', 18)}</span>
                <span data-i18n="watchdog.reset">${t('watchdog.reset')}</span>
              </button>
            </div>
          </article>
        </section>

        <section class="page-pane page--suppressed" id="page-pipeline" aria-label="${t('nav.pipeline')}" data-i18n-aria-label="nav.pipeline">
          <article class="md-card">
            <h2 data-i18n="pipeline.title">${t('pipeline.title')}</h2>
            <div class="control-group">
              <h3 data-i18n="pipeline.hwui.title">${t('pipeline.hwui.title')}</h3>
              <p class="muted" data-i18n="pipeline.hwui.description">${t('pipeline.hwui.description')}</p>
              <div class="segmented" id="hwui-seg" role="group" aria-label="${t('pipeline.hwui.groupAria')}" data-i18n-aria-label="pipeline.hwui.groupAria" style="--seg-idx:0;">
                <span class="seg-indicator" aria-hidden="true"></span>
                <button class="seg-btn" data-hwui="skiavk" aria-pressed="true"><md-ripple></md-ripple><span data-i18n="option.hwui.skiavk">${t('option.hwui.skiavk')}</span></button>
                <button class="seg-btn" data-hwui="skiagl" aria-pressed="false"><md-ripple></md-ripple><span data-i18n="option.hwui.skiagl">${t('option.hwui.skiagl')}</span></button>
                <button class="seg-btn" data-hwui="default" aria-pressed="false"><md-ripple></md-ripple><span data-i18n="option.hwui.default">${t('option.hwui.default')}</span></button>
              </div>
            </div>

            <div class="control-group">
              <h3 data-i18n="pipeline.renderEngine.title">${t('pipeline.renderEngine.title')}</h3>
              <p class="muted" id="re-note" data-i18n="pipeline.renderEngine.flickerNote">${t('pipeline.renderEngine.flickerNote')}</p>
              <div class="segmented" id="re-seg" role="group" aria-label="${t('pipeline.renderEngine.groupAria')}" data-i18n-aria-label="pipeline.renderEngine.groupAria" style="--seg-idx:0;">
                <span class="seg-indicator" aria-hidden="true"></span>
                <button class="seg-btn" data-re="off" aria-pressed="true"><md-ripple></md-ripple><span data-i18n="option.re.off">${t('option.re.off')}</span></button>
                <button class="seg-btn" data-re="skiavkthreaded" aria-pressed="false"><md-ripple></md-ripple><span data-i18n="option.re.skiavkthreaded">${t('option.re.skiavkthreaded')}</span></button>
                <button class="seg-btn" data-re="skiavk" aria-pressed="false"><md-ripple></md-ripple><span data-i18n="option.re.skiavk">${t('option.re.skiavk')}</span></button>
              </div>
            </div>

            <div class="switch-row">
              <div>
                <h3 data-i18n="pipeline.fence.title">${t('pipeline.fence.title')}</h3>
                <p class="muted" data-i18n="pipeline.fence.description">${t('pipeline.fence.description')}</p>
              </div>
              <md-switch icons id="bp-switch" aria-label="${t('pipeline.fence.title')}" data-i18n-aria-label="pipeline.fence.title"></md-switch>
            </div>
          </article>
        </section>

        <section class="page-pane page--suppressed" id="page-logs" aria-label="${t('nav.logs')}" data-i18n-aria-label="nav.logs">
          <article class="md-card">
            <div class="card-header">
              <h2 data-i18n="logs.title">${t('logs.title')}</h2>
              <div class="hero-actions">
                <button class="btn btn-tonal" data-action="copy-logs"><md-ripple></md-ripple><span>${icon('copy', 18)}</span><span data-i18n="logs.copy">${t('logs.copy')}</span></button>
                <button class="btn btn-tonal" data-action="clear-logs"><md-ripple></md-ripple><span>${icon('delete', 18)}</span><span data-i18n="logs.clear">${t('logs.clear')}</span></button>
              </div>
            </div>
            <pre class="log-box" id="log-box" data-mono="true"><code id="log-code" data-i18n="logs.empty">${t('logs.empty')}</code></pre>
          </article>
        </section>
      </div>
    </div>

    <nav class="nav-bar" id="nav-bar" role="navigation" aria-label="${t('nav.primaryAria')}" data-i18n-aria-label="nav.primaryAria">
      <div class="nav-indicator" id="nav-indicator" aria-hidden="true"></div>
      <button class="nav-tab nav-tab--active" data-page="home" aria-current="page">
        <md-ripple></md-ripple>${icon('home', 20)}<span class="nav-label" data-i18n="nav.home">${t('nav.home')}</span>
      </button>
      <button class="nav-tab" data-page="pipeline">
        <md-ripple></md-ripple>${icon('tune', 20)}<span class="nav-label" data-i18n="nav.pipeline">${t('nav.pipeline')}</span>
      </button>
      <button class="nav-tab" data-page="logs">
        <md-ripple></md-ripple>${icon('terminal', 20)}<span class="nav-label" data-i18n="nav.logs">${t('nav.logs')}</span>
      </button>
    </nav>

    <md-dialog id="language-dialog" aria-labelledby="language-title">
      <div slot="headline" id="language-title" data-i18n="language.title">${t('language.title')}</div>
      <div slot="content" class="language-content">
        <p class="muted" id="language-description" data-i18n="language.description">${t('language.description')}</p>
        <div class="language-options" role="group" aria-labelledby="language-title">
          <button class="btn btn-tonal language-option" type="button" data-locale-pref="auto" aria-pressed="false"><md-ripple></md-ripple><span data-i18n="language.auto">${t('language.auto')}</span></button>
          <button class="btn btn-tonal language-option" type="button" data-locale-pref="zh-CN" aria-pressed="false" lang="zh-CN"><md-ripple></md-ripple><span lang="zh-CN">${t('language.nameZh')}</span></button>
          <button class="btn btn-tonal language-option" type="button" data-locale-pref="en" aria-pressed="false" lang="en"><md-ripple></md-ripple><span lang="en">${t('language.nameEn')}</span></button>
        </div>
        <p class="muted" id="language-current"></p>
      </div>
      <div slot="actions">
        <button class="btn btn-tonal" type="button" data-action="close-language"><md-ripple></md-ripple><span data-i18n="common.close">${t('common.close')}</span></button>
      </div>
    </md-dialog>

    <md-dialog id="reboot-dialog" aria-labelledby="reboot-title">
      <div slot="headline" id="reboot-title" data-i18n="reboot.title">${t('reboot.title')}</div>
      <div slot="content" data-i18n="reboot.description">${t('reboot.description')}</div>
      <div slot="actions">
        <button class="btn btn-tonal" data-action="close-reboot"><md-ripple></md-ripple><span data-i18n="common.cancel">${t('common.cancel')}</span></button>
        <button class="btn btn-primary" data-action="confirm-reboot"><md-ripple></md-ripple><span data-i18n="hero.reboot">${t('hero.reboot')}</span></button>
      </div>
    </md-dialog>
  `;
}

function setText(id: string, text: string): void {
  const el = document.getElementById(id);
  if (el && el.textContent !== text) el.textContent = text;
}

function themeIconName(mode: ThemeMode): 'themeAuto' | 'themeDark' | 'themeLight' {
  if (mode === 'dark') return 'themeDark';
  if (mode === 'light') return 'themeLight';
  return 'themeAuto';
}

let lastThemeIcon = '';
let lastHeroIcon = '';

function setIconIfChanged(el: HTMLElement | null, name: Parameters<typeof icon>[0], size: number, prev: string): string {
  if (!el || prev === name) return prev;
  el.innerHTML = icon(name, size);
  return name;
}

function patchLanguageControls(): void {
  const preference = getLocalePreference();
  document.querySelectorAll<HTMLButtonElement>('[data-locale-pref]').forEach((button) => {
    const selected = button.dataset.localePref === preference;
    button.classList.toggle('btn-primary', selected);
    button.classList.toggle('btn-tonal', !selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  const currentLanguage = getLocale() === 'zh-CN' ? t('language.nameZh') : t('language.nameEn');
  setText('language-current', t('language.current', currentLanguage));
}

export function patchDom(state: AppState): void {
  const themeBtn = document.getElementById('theme-btn');
  if (themeBtn) {
    lastThemeIcon = setIconIfChanged(themeBtn, themeIconName(state.themeMode), 20, lastThemeIcon);
    themeBtn.setAttribute('aria-label', t('header.themeAria', themeName(state.themeMode)));
  }

  const refreshBtn = document.getElementById('refresh-btn');
  refreshBtn?.classList.toggle('is-spinning', state.isRefreshing);

  patchLanguageControls();

  const bannerWrap = document.getElementById('banner-wrap');
  const banner = document.getElementById('status-banner');
  const msg = state.banner
    ? renderUiMessage(state.banner.message)
    : state.isPreviewMode
      ? t('banner.preview')
      : null;
  if (bannerWrap && banner) {
    bannerWrap.hidden = !msg;
    if (msg) {
      banner.dataset.tone = state.banner ? state.banner.tone : 'info';
      setText('banner-text', msg);
    }
  }

  setText('log-code', state.logs.trim() || t('logs.empty'));

  const s = state.status;
  if (!s) return;

  setText('header-badge', `${s.version} · ${s.manager}`);
  setText('device-pill', s.deviceModel || 'Android');
  setText('t-hwui', s.liveHwui || t('telemetry.unknown'));
  setText('t-re', s.liveRenderEngine || t('telemetry.unknown'));
  setText('t-driver', s.driverName ? displayDriverName(s.driverName) : t('telemetry.unknown'));
  setText('t-platform', t('telemetry.platformValue', s.soc, s.sdk));
  setText('t-manager', s.manager);
  setText(
    't-guard',
    t(
      'telemetry.guardValue',
      s.guardStatus ? displayGuardStatus(s.guardStatus) : t('telemetry.unknown'),
      s.bootCounter,
    ),
  );
  setText('crash-summary', s.lastCrashSummary === 'none' ? t('watchdog.noFaults') : s.lastCrashSummary);

  const heroBtn = document.getElementById('hero-primary-btn');
  const heroIcon = document.getElementById('hero-primary-icon');
  const renderer = s.liveHwui || t('telemetry.unknown');
  const driver = s.driverName ? displayDriverName(s.driverName) : t('telemetry.unknown');
  if (s.guardTripped || s.moduleDisabled) {
    setText('hero-title', t('hero.trippedTitle'));
    setText('hero-summary', t('hero.trippedSummary'));
    if (heroBtn) { heroBtn.className = 'btn btn-danger'; heroBtn.dataset.action = 'reset-guard'; }
    lastHeroIcon = setIconIfChanged(heroIcon, 'shield', 18, lastHeroIcon);
    setText('hero-primary-label', t('hero.resetGuard'));
  } else if (s.needsReboot) {
    setText('hero-title', t('hero.rebootTitle'));
    setText('hero-summary', t('hero.rebootSummary', hwuiOptionLabel(s.cfgHwuiMode), reOptionLabel(s.cfgReMode)));
    if (heroBtn) { heroBtn.className = 'btn btn-primary'; heroBtn.dataset.action = 'open-reboot'; }
    lastHeroIcon = setIconIfChanged(heroIcon, 'restart', 18, lastHeroIcon);
    setText('hero-primary-label', t('hero.reboot'));
  } else {
    setText('hero-title', t('hero.activeTitle'));
    setText('hero-summary', t('hero.activeSummary', renderer, driver));
    if (heroBtn) { heroBtn.className = 'btn btn-primary'; heroBtn.dataset.action = 'purge'; }
    lastHeroIcon = setIconIfChanged(heroIcon, 'sweep', 18, lastHeroIcon);
    setText('hero-primary-label', t('hero.purge'));
  }

  const hwuiSeg = document.getElementById('hwui-seg');
  hwuiSeg?.style.setProperty('--seg-idx', String(HWUI_IDX[s.cfgHwuiMode]));
  hwuiSeg?.querySelectorAll<HTMLButtonElement>('[data-hwui]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.hwui === s.cfgHwuiMode));
  });

  const reSeg = document.getElementById('re-seg');
  reSeg?.style.setProperty('--seg-idx', String(RE_IDX[s.cfgReMode]));
  reSeg?.querySelectorAll<HTMLButtonElement>('[data-re]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.re === s.cfgReMode));
  });

  setText(
    're-note',
    s.isGraphiteNative
      ? t('pipeline.renderEngine.graphiteNote')
      : t('pipeline.renderEngine.flickerNote'),
  );

  const bpSwitch = document.getElementById('bp-switch') as (HTMLElement & { selected: boolean }) | null;
  if (bpSwitch && bpSwitch.selected !== (s.cfgSfBackpressure === 1)) {
    bpSwitch.selected = s.cfgSfBackpressure === 1;
  }
}
