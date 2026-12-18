import type { MessageCatalog } from './en';

export const zhCN: MessageCatalog = {
  'common.cancel': () => '取消',
  'common.close': () => '关闭',

  'theme.name': (mode) =>
    mode === 'auto' ? '跟随系统' : mode === 'dark' ? '深色' : '浅色',
  'header.themeAria': (theme) => `主题：${theme}`,
  'header.languageAria': () => '更改语言',
  'header.refreshAria': () => '刷新设备状态',
  'toast.theme': (theme) => `主题：${theme}`,

  'nav.primaryAria': () => '主导航',
  'nav.home': () => '首页',
  'nav.pipeline': () => '管线',
  'nav.logs': () => '日志',

  'hero.activeTitle': () => 'Vulkan 2D 渲染管线已启用',
  'hero.trippedTitle': () => '开机循环保护已触发',
  'hero.rebootTitle': () => '需要重启以应用更改',
  'hero.loadingSummary': () => '正在加载图形渲染管线状态...',
  'hero.trippedSummary': () =>
    '连续多次未完成启动后，模块注入已暂停。重置保护即可重新启用。',
  'hero.rebootSummary': (hwui, re) =>
    `已保存的配置（${hwui}，RenderEngine：${re}）与当前启动属性不一致。`,
  'hero.activeSummary': (renderer, driver) =>
    `应用正通过 ${driver} 使用 ${renderer} 渲染。`,
  'hero.purge': () => '清除着色器缓存',
  'hero.configure': () => '配置',
  'hero.reboot': () => '重启设备',
  'hero.resetGuard': () => '重置保护',

  'telemetry.title': () => '图形遥测',
  'telemetry.liveHwui': () => '当前 HWUI',
  'telemetry.liveRenderEngine': () => '当前 RenderEngine',
  'telemetry.vulkanHal': () => 'Vulkan HAL',
  'telemetry.platform': () => '平台',
  'telemetry.rootManager': () => 'Root 管理器',
  'telemetry.bootloopGuard': () => '开机循环保护',
  'telemetry.unknown': () => '未知',
  'telemetry.platformValue': (soc, sdk) => `${soc}（API ${sdk}）`,
  'telemetry.guardValue': (status, bootCount) => `${status}（${bootCount}/3）`,
  'telemetry.driverXmlDeclared': () => 'XML 特性已声明',
  'telemetry.driverNotFound': () => '未检测到',
  'guard.normal': () => '正常',
  'guard.tripped': () => '已触发',
  'watchdog.title': () => '崩溃缓冲区监控',
  'watchdog.noFaults': () => '暂无 GPU 故障记录',
  'watchdog.reset': () => '重置',

  'pipeline.title': () => '渲染管线',
  'pipeline.hwui.title': () => '应用 HWUI',
  'pipeline.hwui.description': () =>
    '选择在启动早期注入到 debug.hwui.renderer 的 2D Skia 后端。',
  'pipeline.hwui.groupAria': () => 'HWUI 渲染器模式',
  'pipeline.renderEngine.title': () => 'SurfaceFlinger RenderEngine',
  'pipeline.renderEngine.flickerNote': () =>
    'Vulkan RenderEngine 合成依赖厂商的 Fence 处理方式，部分驱动上可能出现闪烁。',
  'pipeline.renderEngine.graphiteNote': () =>
    '检测到此系统原生支持 Skia Graphite。除非在测试旧版 Ganesh Vulkan，否则请保持“默认”。',
  'pipeline.renderEngine.groupAria': () => 'RenderEngine 后端模式',
  'pipeline.fence.title': () => 'Fence 背压同步',
  'pipeline.fence.description': () =>
    '启用 RenderEngine 覆盖时，强制执行 GPU 背压标志。',
  'option.hwui.skiavk': () => 'SkiaVK',
  'option.hwui.skiagl': () => 'SkiaGL',
  'option.hwui.default': () => '默认',
  'option.re.off': () => '默认',
  'option.re.skiavkthreaded': () => '多线程',
  'option.re.skiavk': () => '单线程',

  'logs.title': () => '运行日志',
  'logs.copy': () => '复制',
  'logs.clear': () => '清空',
  'logs.loading': () => '正在加载日志...',
  'logs.empty': () => '暂无运行日志。',

  'reboot.title': () => '立即重启设备？',
  'reboot.description': () =>
    'Android 会在启动早期读取 HWUI 和 RenderEngine 属性。重启后，已保存的管线设置才会生效。',

  'language.title': () => '语言',
  'language.description': () => '选择 SkiaVK WebUI 使用的语言。',
  'language.auto': () => '跟随系统',
  'language.nameZh': () => '简体中文',
  'language.nameEn': () => 'English',
  'language.current': (language) => `当前界面语言：${language}`,

  'banner.preview': () =>
    '浏览器预览模式：正在显示模拟的 Galaxy S23 遥测数据。',
  'toast.saved': () => '设置已保存',
  'toast.savedReboot': () => '已保存，重启后生效。',
  'toast.purged': (count) => `已清除 ${count} 个缓存文件`,
  'banner.purged': (count) => `已清除 ${count} 个着色器/管线缓存文件。`,
  'toast.copied': () => '已复制运行日志',
  'banner.clipboardUnavailable': () => '此 WebView 中无法使用剪贴板。',
  'banner.guardReset': () => '开机循环保护已重置。',
  'banner.logsCleared': () => '运行日志已清空。',
  'toast.previewRebootSkipped': () => '预览模式：已跳过重启',

  'error.refresh': (detail) =>
    detail ? `刷新设备状态失败：${detail}` : '刷新设备状态失败。',
  'error.saveConfig': (detail) =>
    detail ? `保存设置失败：${detail}` : '保存设置失败。',
  'error.purgeCache': (detail) =>
    detail ? `清除着色器缓存失败：${detail}` : '清除着色器缓存失败。',
  'error.resetGuard': (detail) =>
    detail ? `重置开机循环保护失败：${detail}` : '重置开机循环保护失败。',
  'error.clearLogs': (detail) =>
    detail ? `清空运行日志失败：${detail}` : '清空运行日志失败。',
  'error.reboot': (detail) =>
    detail ? `重启设备失败：${detail}` : '重启设备失败。',
};
