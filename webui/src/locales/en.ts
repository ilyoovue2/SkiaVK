/**
 * Canonical WebUI messages. Every other locale must implement this exact set
 * of keys and parameter lists; TypeScript checks that in locales/zh-CN.ts.
 */
export const en = {
  'common.cancel': () => 'Cancel',
  'common.close': () => 'Close',

  'theme.name': (mode: 'auto' | 'light' | 'dark') =>
    mode === 'auto' ? 'System default' : mode === 'dark' ? 'Dark' : 'Light',
  'header.themeAria': (theme: string) => `Theme: ${theme}`,
  'header.languageAria': () => 'Change language',
  'header.refreshAria': () => 'Refresh telemetry',
  'toast.theme': (theme: string) => `Theme: ${theme}`,

  'nav.primaryAria': () => 'Primary navigation',
  'nav.home': () => 'Home',
  'nav.pipeline': () => 'Pipeline',
  'nav.logs': () => 'Logs',

  'hero.activeTitle': () => 'Vulkan 2D pipeline active',
  'hero.trippedTitle': () => 'Bootloop guard tripped',
  'hero.rebootTitle': () => 'Reboot required to apply',
  'hero.loadingSummary': () => 'Loading graphics pipeline telemetry...',
  'hero.trippedSummary': () =>
    'Module injection is paused after repeated incomplete boots. Reset the guard to re-enable.',
  'hero.rebootSummary': (hwui: string, re: string) =>
    `Saved config (${hwui}, RE: ${re}) differs from active boot properties.`,
  'hero.activeSummary': (renderer: string, driver: string) =>
    `Apps render with ${renderer} on ${driver}.`,
  'hero.purge': () => 'Purge shader cache',
  'hero.configure': () => 'Configure',
  'hero.reboot': () => 'Reboot device',
  'hero.resetGuard': () => 'Reset guard',

  'telemetry.title': () => 'Graphics telemetry',
  'telemetry.liveHwui': () => 'Live HWUI',
  'telemetry.liveRenderEngine': () => 'Live RenderEngine',
  'telemetry.vulkanHal': () => 'Vulkan HAL',
  'telemetry.platform': () => 'Platform',
  'telemetry.rootManager': () => 'Root Manager',
  'telemetry.bootloopGuard': () => 'Bootloop Guard',
  'telemetry.unknown': () => 'Unknown',
  'telemetry.platformValue': (soc: string, sdk: string) => `${soc} (API ${sdk})`,
  'telemetry.guardValue': (status: string, bootCount: number) =>
    `${status} (${bootCount}/3)`,
  'telemetry.driverXmlDeclared': () => 'XML feature declared',
  'telemetry.driverNotFound': () => 'not detected',
  'guard.normal': () => 'Normal',
  'guard.tripped': () => 'Tripped',
  'watchdog.title': () => 'Crash buffer watchdog',
  'watchdog.noFaults': () => 'No GPU faults logged',
  'watchdog.reset': () => 'Reset',

  'pipeline.title': () => 'Rendering pipeline',
  'pipeline.hwui.title': () => 'Application HWUI',
  'pipeline.hwui.description': () =>
    'Selects the 2D Skia backend injected into debug.hwui.renderer at early boot.',
  'pipeline.hwui.groupAria': () => 'HWUI renderer mode',
  'pipeline.renderEngine.title': () => 'SurfaceFlinger RenderEngine',
  'pipeline.renderEngine.flickerNote': () =>
    'Vulkan RenderEngine composition depends on vendor fence handling and may flicker on some drivers.',
  'pipeline.renderEngine.graphiteNote': () =>
    'Native Skia Graphite detected on this ROM. Keep Default unless testing legacy Ganesh Vulkan.',
  'pipeline.renderEngine.groupAria': () => 'RenderEngine backend mode',
  'pipeline.fence.title': () => 'Fence backpressure sync',
  'pipeline.fence.description': () =>
    'Enforces GPU backpressure flags when RenderEngine override is active.',
  'option.hwui.skiavk': () => 'SkiaVK',
  'option.hwui.skiagl': () => 'SkiaGL',
  'option.hwui.default': () => 'Default',
  'option.re.off': () => 'Default',
  'option.re.skiavkthreaded': () => 'Threaded',
  'option.re.skiavk': () => 'Single',

  'logs.title': () => 'Runtime log',
  'logs.copy': () => 'Copy',
  'logs.clear': () => 'Clear',
  'logs.loading': () => 'Loading logs...',
  'logs.empty': () => 'No runtime logs recorded yet.',

  'reboot.title': () => 'Reboot device now?',
  'reboot.description': () =>
    'Android reads HWUI and RenderEngine properties during early init. Rebooting applies your saved pipeline settings.',

  'language.title': () => 'Language',
  'language.description': () => 'Choose the language used by the SkiaVK WebUI.',
  'language.auto': () => 'Follow system',
  'language.nameZh': () => '简体中文',
  'language.nameEn': () => 'English',
  'language.current': (language: string) => `Currently showing: ${language}`,

  'banner.preview': () =>
    'Browser preview mode: showing simulated Galaxy S23 telemetry.',
  'toast.saved': () => 'Settings saved',
  'toast.savedReboot': () => 'Saved. Reboot to apply.',
  'toast.purged': (count: number) =>
    `Purged ${count} cache ${count === 1 ? 'file' : 'files'}`,
  'banner.purged': (count: number) =>
    `Purged ${count} shader/pipeline cache ${count === 1 ? 'file' : 'files'}.`,
  'toast.copied': () => 'Copied runtime log',
  'banner.clipboardUnavailable': () => 'Clipboard unavailable in this WebView.',
  'banner.guardReset': () => 'Bootloop guard reset.',
  'banner.logsCleared': () => 'Runtime log cleared.',
  'toast.previewRebootSkipped': () => 'Preview mode: reboot skipped',

  'error.refresh': (detail: string) =>
    detail ? `Unable to refresh status: ${detail}` : 'Unable to refresh status.',
  'error.saveConfig': (detail: string) =>
    detail ? `Unable to save settings: ${detail}` : 'Unable to save settings.',
  'error.purgeCache': (detail: string) =>
    detail ? `Unable to purge shader cache: ${detail}` : 'Unable to purge shader cache.',
  'error.resetGuard': (detail: string) =>
    detail ? `Unable to reset bootloop guard: ${detail}` : 'Unable to reset bootloop guard.',
  'error.clearLogs': (detail: string) =>
    detail ? `Unable to clear runtime log: ${detail}` : 'Unable to clear runtime log.',
  'error.reboot': (detail: string) =>
    detail ? `Unable to reboot device: ${detail}` : 'Unable to reboot device.',
};

type WidenMessageReturns<T> = {
  [K in keyof T]: T[K] extends (...args: infer A) => string ? (...args: A) => string : never;
};

export type MessageCatalog = WidenMessageReturns<typeof en>;
export type MessageKey = keyof MessageCatalog;
