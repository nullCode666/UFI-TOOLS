/*
 * Apple-style responsive shell for UFI-TOOLS.
 *
 * The legacy page stays in the DOM as the compatibility layer: existing
 * authentication, polling, modals and backend actions continue to run.
 * This module renders the new experience in a shadow root and delegates
 * actions to those existing handlers.
 */
(() => {
  'use strict'

  const host = document.createElement('div')
  host.id = 'ufiAppleApp'
  document.documentElement.dataset.ufiUi = 'apple'
  const shadow = host.attachShadow({ mode: 'open' })
  const portal = document.createElement('div')
  portal.id = 'uaPortal'
  shadow.appendChild(portal)

  const ZH = {
    overview: '概览', flow: '流量', devices: '设备', settings: '设置', edit: '全部',
    brand: 'UFI-TOOLS', online: '在线', proxy: '代理', currentNetwork: '当前网络',
    mobileNetwork: '移动网络', stable: '连接稳定', waiting: '等待网络',
    rxPower: '接收功率', snr: '信噪比', connected: '已连接', monthly: '本月流量',
    battery: '电池电量', todayUsed: '今日已用', cpu: 'CPU 使用率', memory: '内存占用',
    temp: '设备温度', uptime: '运行时长', quick: '快捷操作', health: '设备状态',
    justNow: '刚刚更新', realtime: '实时监测', flowMgmt: '流量管理', bands: '频段与基站',
    sms: '短信', at: 'AT 指令', speed: '网络测速', clients: '接入设备', tasks: '定时任务',
    sharing: '文件共享', signal: '网络与信号', workspace: '工作台', deviceControl: '设备与控制',
    flowAnalysis: '流量分析', proxyControl: '代理控制', pluginStore: '插件商店',
    installedPlugins: '已安装插件', pluginsExt: '插件与扩展', store: '插件商店', storeDesc: '浏览并安装社区插件',
    manager: '插件管理', managerDesc: '启用、排序、导入或编辑已安装插件', autoRefresh: '自动刷新',
    runningWell: '运行良好', runningDesc: '所有关键指标均在正常范围', internalStorage: '内部存储',
    mainNav: '主导航', desktopNav: '桌面导航', close: '关闭', login: '登录', autoLogin: '自动登录',
    loginTitle: '登录 UFI-TOOLS', loginSubtitle: '连接并管理你的随身 Wi-Fi', devicePassword: '设备管理密码',
    passwordHint: '出厂密码可在设备背面标签查看', rememberDesc: '在这台设备上记住登录状态',
    defaultPwd: '使用默认管理密码', privacy: '请勿在公用设备上开启自动登录', tokenTitle: 'UFI 口令',
    loginMethod: '登录方式', factoryHint: '已填入默认管理密码，请补全所需凭据后点击确认。',
    noFlowTitle: '流量与测速', noFlowDesc: '本月已用与今日用量', history: '用量历史',
    historyDesc: '按日期查看每日流量', cellSpeed: '蜂窝测速', cellSpeedDesc: '测试当前移动网络速率',
    lanSpeed: '内网测速', lanSpeedDesc: '测试浏览器与设备之间的速率', deviceTitle: '设备与连接',
    wifi: 'Wi-Fi 设置', wifiDesc: '名称、密码与无线模式', lan: '内网设置', lanDesc: '网关与 DHCP 地址池',
    usb: 'USB 状态', usbDesc: '接口模式与外设信息', ota: '软件更新', otaDesc: '检查 UFI-TOOLS 新版本',
    networkGroup: '网络与连接', automation: '设备与自动化', system: '系统维护', account: '账户与安全',
    appearance: '外观', theme: '主题', themeAuto: '自动', themeLight: '浅色', themeDark: '深色',
    themeDesc: '跟随系统，或固定为浅色 / 深色外观', apn: 'APN 设置', apnDesc: '接入点与运营商配置',
    roam: '网络漫游', roamDesc: '漫游网络与数据策略', smsForward: '短信转发', smsForwardDesc: '邮件、Webhook 与机器人转发',
    advanced: '高级功能', advancedDesc: 'Root 工具、脚本与系统扩展', atDesc: '直接发送基带 AT 指令',
    indicator: '指示灯', indicatorDesc: '设备灯光状态与开关', nfc: 'NFC', nfcDesc: 'NFC 开关与配置',
    scheduled: '定时任务', scheduledDesc: '按计划执行设备动作', fileShare: '文件共享', fileShareDesc: 'Samba 共享与目录',
    reboot: '重启设备', rebootDesc: '立即重启随身 Wi-Fi', scheduleReboot: '定时重启', scheduleRebootDesc: '设置自动重启计划',
    shutdown: '关机', shutdownDesc: '关闭设备电源', bgTheme: '经典主题背景', bgThemeDesc: '旧版背景与配色自定义',
    loginLogout: '登录 / 退出', loginLogoutDesc: '管理当前浏览器会话', changeToken: '更改 UFI 口令',
    changeTokenDesc: '修改 UFI-TOOLS 自身的登录口令', changePwd: '更改设备管理密码', changePwdDesc: '同步修改原厂后台密码',
    accountGuest: '未登录', accountOnline: '已登录', accountExpired: '登录已失效', needLogin: '请先登录后再使用此功能',
    bandSub: '锁频段 / 锁小区，免重启即时生效', monitor: '设备监控', monitorDesc: 'CPU / 核心 / 内存 / 温度 / 网速实时曲线', refreshRate: '刷新频率', about: '关于', aboutDesc: 'UFI-TOOLS', donate: '打赏作者', source: '源码', stopRefresh: '停止', devMenu: '开发者菜单', devMenuDesc: 'TTYD / ADB 端口、iptables 放行、开机自动应用', terminal: '终端', terminalDesc: '浏览器里的 Shell（ttyd · 端口 1146）', terminalOff: '终端服务未运行。到「高级功能」里开启 TTYD 端口后再来。', vitalTemp: 'CPU 温度详情', vitalMem: '内存详情',
    toggleOn: '开启', toggleOff: '关闭', stateOn: '已开启', stateOff: '已关闭', legacyHint: '功能面板来自兼容层，关闭即返回概览',
    confirmTitle: '请确认', confirmCancel: '取消', confirmGo: '确认', toggleConfirmOn: '开启「{t}」？', toggleConfirmOff: '关闭「{t}」？',
    rebootBody: '重启过程中 Wi-Fi 会断开约 1 分钟，已连接的设备需要重新接入。', rebootGo: '立即重启',
    shutdownBody: '关机后需要手动按电源键才能重新开机，期间无法远程访问。', shutdownGo: '关机',
    dangerHint: '此操作会立即在设备上执行。', actionRunning: '正在执行…',
    quickAll: '全部功能', refreshSeconds: '自动刷新', liveSync: '状态实时同步', sampleNote: '正在连接设备…',
    moreDesc: '全部控制、插件与系统设置', dataChart: '近 7 天用量趋势', noHistory: '暂无历史趋势', statusUnknown: '--',
    flowPage: '流量分析', flowPageDesc: '本月、今日与最近 7 天的用量', historyLoading: '正在读取用量记录…',
    historyError: '用量历史加载失败', historyGuest: '登录后查看最近 7 天用量', historyEmpty: '最近 7 天暂无用量记录',
    historySummary: '连续 7 天 · 每日 0 点起算', retry: '重试', refresh: '刷新', loading: '正在加载…',
    proxyPageDesc: 'mihomo · 国外出口', proxyLoading: '正在连接 Clash…', proxyConnecting: '读取代理状态',
    proxyFailure: '连接不到 mihomo', proxyFailureDesc: '请确认设备上的 mihomo 正在运行，然后重试。', back: '返回',
    onlineNow: '实时', settingsPageDesc: '网络、设备与个性化', devicePageDesc: '连接、硬件与系统维护',
    historyDetail: '完整用量记录', historyDetailDesc: '选择日期范围查看每日明细', statsNow: '当前状态', checkedJustNow: '已确认'
  }
  const EN = {
    overview: 'Overview', flow: 'Usage', devices: 'Device', settings: 'Settings', edit: 'All',
    brand: 'UFI-TOOLS', online: 'Online', proxy: 'Proxy', currentNetwork: 'Current network',
    mobileNetwork: 'Cellular', stable: 'Connection stable', waiting: 'Waiting for network',
    rxPower: 'Received power', snr: 'SINR', connected: 'Connected', monthly: 'This month',
    battery: 'Battery', todayUsed: 'Used today', cpu: 'CPU usage', memory: 'Memory',
    temp: 'Temperature', uptime: 'Uptime', quick: 'Quick actions', health: 'Device health',
    justNow: 'Just updated', realtime: 'Live monitoring', flowMgmt: 'Data manager', bands: 'Bands & cells',
    sms: 'Messages', at: 'AT commands', speed: 'Speed test', clients: 'Clients', tasks: 'Schedules',
    sharing: 'File sharing', signal: 'Network & signal', workspace: 'Workspace', deviceControl: 'Device & control',
    flowAnalysis: 'Usage analytics', proxyControl: 'Proxy control', pluginStore: 'Plugin Store',
    installedPlugins: 'Installed plugins', pluginsExt: 'Plugins & extensions', store: 'Plugin Store', storeDesc: 'Browse and install community plugins',
    manager: 'Plugin manager', managerDesc: 'Enable, reorder, import or edit installed plugins', autoRefresh: 'Auto refresh',
    runningWell: 'Running smoothly', runningDesc: 'All key metrics are within range', internalStorage: 'Internal storage',
    mainNav: 'Main navigation', desktopNav: 'Desktop navigation', close: 'Close', login: 'Sign in', autoLogin: 'Auto sign-in',
    loginTitle: 'Sign in to UFI-TOOLS', loginSubtitle: 'Connect and manage your portable Wi-Fi', devicePassword: 'Device admin password',
    passwordHint: 'The factory password is printed on the device label', rememberDesc: 'Remember this session on this device',
    defaultPwd: 'Use default admin password', privacy: 'Avoid auto sign-in on shared devices', tokenTitle: 'UFI token',
    loginMethod: 'Login method', factoryHint: 'Default admin password filled. Complete the remaining credentials and confirm.',
    noFlowTitle: 'Usage & speed tests', noFlowDesc: 'Monthly and daily data usage', history: 'Usage history',
    historyDesc: 'Review daily usage by date range', cellSpeed: 'Cellular speed test', cellSpeedDesc: 'Measure the mobile connection speed',
    lanSpeed: 'LAN speed test', lanSpeedDesc: 'Measure browser-to-device throughput', deviceTitle: 'Device & connectivity',
    wifi: 'Wi-Fi settings', wifiDesc: 'Name, password and wireless mode', lan: 'LAN settings', lanDesc: 'Gateway and DHCP pool',
    usb: 'USB status', usbDesc: 'Port mode and connected devices', ota: 'Software update', otaDesc: 'Check for a newer UFI-TOOLS build',
    networkGroup: 'Network & connectivity', automation: 'Device & automation', system: 'System', account: 'Account & security',
    appearance: 'Appearance', theme: 'Theme', themeAuto: 'Auto', themeLight: 'Light', themeDark: 'Dark',
    themeDesc: 'Follow the system or use a fixed appearance', apn: 'APN settings', apnDesc: 'Access point configuration',
    roam: 'Network roaming', roamDesc: 'Roaming network and data policy', smsForward: 'SMS forwarding', smsForwardDesc: 'Email, webhooks and bots',
    advanced: 'Advanced tools', advancedDesc: 'Root tools, scripts and system extensions', atDesc: 'Send baseband AT commands directly',
    indicator: 'Indicator light', indicatorDesc: 'Device LED state and switch', nfc: 'NFC', nfcDesc: 'NFC switch and configuration',
    scheduled: 'Scheduled tasks', scheduledDesc: 'Run device actions on a schedule', fileShare: 'File sharing', fileShareDesc: 'Samba shares and folders',
    reboot: 'Restart device', rebootDesc: 'Restart the portable Wi-Fi now', scheduleReboot: 'Scheduled restart', scheduleRebootDesc: 'Configure automatic restart plans',
    shutdown: 'Power off', shutdownDesc: 'Turn off the device', bgTheme: 'Classic themes', bgThemeDesc: 'Legacy background and accent customization',
    loginLogout: 'Sign in / Sign out', loginLogoutDesc: 'Manage this browser session', changeToken: 'Change UFI token',
    changeTokenDesc: 'Change the UFI-TOOLS application token', changePwd: 'Change admin password', changePwdDesc: 'Update the stock backend password too',
    accountGuest: 'Not signed in', accountOnline: 'Signed in', accountExpired: 'Session expired', needLogin: 'Sign in to use this feature',
    bandSub: 'Lock band / cell, applies without a restart', monitor: 'Device monitor', monitorDesc: 'Live CPU / core / memory / temperature / throughput charts', refreshRate: 'Refresh rate', about: 'About', aboutDesc: 'UFI-TOOLS', donate: 'Donate', source: 'Source', stopRefresh: 'Stop', devMenu: 'Developer menu', devMenuDesc: 'TTYD / ADB ports, iptables rules, apply on boot', terminal: 'Terminal', terminalDesc: 'Shell in the browser (ttyd · port 1146)', terminalOff: 'The terminal service is not running. Enable the TTYD port under Advanced, then come back.', vitalTemp: 'CPU temperature', vitalMem: 'Memory detail',
    toggleOn: 'Turn On', toggleOff: 'Turn Off', stateOn: 'On', stateOff: 'Off', legacyHint: 'This panel comes from the compatibility layer; closing it returns to the overview',
    confirmTitle: 'Confirm', confirmCancel: 'Cancel', confirmGo: 'Confirm', toggleConfirmOn: 'Turn on “{t}”?', toggleConfirmOff: 'Turn off “{t}”?',
    rebootBody: 'Wi-Fi drops for about a minute while the device restarts; connected clients need to rejoin.', rebootGo: 'Restart now',
    shutdownBody: 'You must press the power button to turn the device back on; it is unreachable while off.', shutdownGo: 'Shut down',
    dangerHint: 'This runs on the device immediately.', actionRunning: 'Running…',
    quickAll: 'All features', refreshSeconds: 'Auto refresh', liveSync: 'Live sync', sampleNote: 'Connecting to device…',
    moreDesc: 'All controls, plugins and system settings', dataChart: 'Last 7 days', noHistory: 'No history yet', statusUnknown: '--',
    flowPage: 'Usage', flowPageDesc: 'Monthly, daily and last 7 days', historyLoading: 'Reading usage history…',
    historyError: 'Could not load usage history', historyGuest: 'Sign in to see the last 7 days', historyEmpty: 'No usage in the last 7 days',
    historySummary: '7 consecutive days · resets at midnight', retry: 'Try again', refresh: 'Refresh', loading: 'Loading…',
    proxyPageDesc: 'mihomo · foreign gateway', proxyLoading: 'Connecting to Clash…', proxyConnecting: 'Reading proxy status',
    proxyFailure: 'mihomo is unreachable', proxyFailureDesc: 'Make sure mihomo is running on the device, then try again.', back: 'Back',
    onlineNow: 'Live', settingsPageDesc: 'Network, device and appearance', devicePageDesc: 'Connectivity, hardware and maintenance',
    historyDetail: 'Full usage history', historyDetailDesc: 'Choose a date range for daily details', statsNow: 'Current status', checkedJustNow: 'Confirmed'
  }
  const savedLang = (() => { try { return localStorage.getItem('kano_lang') || '' } catch (_) { return '' } })()
  const browserLang = (navigator.language || 'zh').slice(0, 2)
  const lang = savedLang ? savedLang.slice(0, 2) : browserLang
  const S = lang === 'zh' ? ZH : EN
  const locale = lang === 'zh' ? 'zh-CN' : 'en-US'

  const ICONS = `
    <svg width="0" height="0" style="position:absolute;overflow:hidden" aria-hidden="true"><defs>
      <symbol id="i-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.5 4 5.7 4 9s-1.4 6.5-4 9c-2.6-2.5-4-5.7-4-9s1.4-6.5 4-9Z"/></symbol>
      <symbol id="i-signal" viewBox="0 0 24 24"><path d="M5 20v-3M10 20v-7M15 20V6M20 20V3"/></symbol>
      <symbol id="i-data" viewBox="0 0 24 24"><path d="M12 3c3.4 4 6 7.1 6 11a6 6 0 0 1-12 0c0-3.9 2.6-7 6-11Z"/><path d="M8.4 14.4A3.7 3.7 0 0 0 12 17"/></symbol>
      <symbol id="i-bolt" viewBox="0 0 24 24"><path d="M13.3 2.8 5.7 13h5.5l-.8 8.2L18.3 11h-5.5l.5-8.2Z"/></symbol>
      <symbol id="i-message" viewBox="0 0 24 24"><path d="M20 11.4a7.5 7.5 0 0 1-7.8 7.4 8.8 8.8 0 0 1-3.2-.6L4 20l1.6-4.1A7.2 7.2 0 0 1 4.5 11 7.7 7.7 0 0 1 12 4a7.5 7.5 0 0 1 8 7.4Z"/></symbol>
      <symbol id="i-antenna" viewBox="0 0 24 24"><circle cx="12" cy="11" r="2.3"/><path d="M7.8 15.2a6 6 0 1 1 8.4 0M5.1 17.9a10 10 0 1 1 13.8 0M12 13.3V21"/></symbol>
      <symbol id="i-terminal" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="4"/><path d="m7 9 3 3-3 3M13 15h4"/></symbol>
      <symbol id="i-home" viewBox="0 0 24 24"><path d="m3.5 10.5 8.5-7 8.5 7V19a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19v-8.5Z"/><path d="M9.3 20.5v-6.3h5.4v6.3"/></symbol>
      <symbol id="i-chart" viewBox="0 0 24 24"><path d="M4 19V5M4 19h16"/><path d="m7.5 15 4-4 3.3 2.4L19.5 8"/></symbol>
      <symbol id="i-device" viewBox="0 0 24 24"><rect x="6" y="2.8" width="12" height="18.4" rx="3"/><path d="M10 6h4M11 18h2"/></symbol>
      <symbol id="i-sliders" viewBox="0 0 24 24"><path d="M4 7h8M16 7h4M4 17h4M12 17h8"/><circle cx="14" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></symbol>
      <symbol id="i-x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></symbol>
      <symbol id="i-spark" viewBox="0 0 24 24"><path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3ZM19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7L19 16Z"/></symbol>
      <symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12.5 4.3 4.2L19 7"/></symbol>
      <symbol id="i-external" viewBox="0 0 24 24"><path d="M9 5h10v10M19 5 8 16"/><path d="M19 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h4"/></symbol>
      <symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 2.8 19.5 6v5.5c0 4.6-2.8 8-7.5 9.8-4.7-1.8-7.5-5.2-7.5-9.8V6L12 2.8Z"/><path d="m8.8 11.8 2.2 2.2 4.3-4.5"/></symbol>
      <symbol id="i-lock" viewBox="0 0 24 24"><rect x="4.5" y="10" width="15" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.2" fill="currentColor" stroke="none"/></symbol>
      <symbol id="i-eye" viewBox="0 0 24 24"><path d="M2.5 12s3.5-6.3 9.5-6.3 9.5 6.3 9.5 6.3-3.5 6.3-9.5 6.3S2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.7"/></symbol>
      <symbol id="i-info" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="7.6" r="1" fill="currentColor" stroke="none"/></symbol>
      <symbol id="i-key" viewBox="0 0 24 24"><circle cx="8" cy="15" r="4"/><path d="m11 12 8.2-8.2M16 7l2.5 2.5M13 10l2 2"/></symbol>
      <symbol id="i-chevron" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></symbol>
      <symbol id="i-speed" viewBox="0 0 24 24"><path d="M4.4 17.5a9 9 0 1 1 15.2 0"/><path d="m12 13 3.5-3.5"/><circle cx="12" cy="13" r="1.3" fill="currentColor" stroke="none"/></symbol>
      <symbol id="i-chip" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="3"/><path d="M9 2.8V6M15 2.8V6M9 18v3.2M15 18v3.2M2.8 9H6M2.8 15H6M18 9h3.2M18 15h3.2"/></symbol>
      <symbol id="i-thermo" viewBox="0 0 24 24"><path d="M10 13.6V5a2 2 0 0 1 4 0v8.6a4.5 4.5 0 1 1-4 0Z"/><path d="M12 9v7"/><circle cx="12" cy="17.5" r="1.5" fill="currentColor" stroke="none"/></symbol>
      <symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.3 2"/></symbol>
      <symbol id="i-folder" viewBox="0 0 24 24"><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h4l2 2.5h7A2.5 2.5 0 0 1 21 10v7a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17V7.5Z"/></symbol>
      <symbol id="i-grid" viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></symbol>
      <symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.2M12 19.8V22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2 12h2.2M19.8 12H22M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></symbol>
      <symbol id="i-moon" viewBox="0 0 24 24"><path d="M20.2 14.2A8.6 8.6 0 0 1 9.8 3.8 8.6 8.6 0 1 0 20.2 14.2Z"/></symbol>
      <symbol id="i-refresh" viewBox="0 0 24 24"><path d="M20 7v5h-5M4 17v-5h5"/><path d="M6.1 8.5A7.4 7.4 0 0 1 19.6 12M4.4 12a7.4 7.4 0 0 0 13.5 3.5"/></symbol>
    </defs></svg>`

  const ico = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${name}"/></svg>`
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  const bind = (key, fallback = '--') => `<span data-bind="${key}">${esc(fallback)}</span>`

  const homeTemplate = `
    <div class="home">
      <div class="home-scroll">
        <header class="home-header">
          <div>
            <span class="brand-kicker">${S.brand}</span>
            <div class="title-row"><h1 data-bind="model">UFI</h1><span class="live-pill"><i></i>${S.online}</span><span class="auth-hit"><button type="button" class="auth-inline" id="aAuthStatus" data-state="guest">${S.accountGuest}</button></span></div>
            <p class="home-subtitle" data-bind="clientsText">${S.sampleNote}</p>
          </div>
          <button class="glass-pill" type="button" data-action="proxy">${ico('globe')}<span>${S.proxy}</span></button>
        </header>
        <section class="hero card" aria-label="${S.currentNetwork}">
          <div class="hero-top"><div><span class="eyebrow">${S.currentNetwork}</span><p class="carrier" data-bind="carrierText">${S.sampleNote}</p></div><span class="status-note"><i></i><span data-bind="networkNote">${S.waiting}</span></span></div>
          <div class="hero-main"><div class="hero-number" data-bind="networkMode">--</div><div class="signal-orb" data-signal-orb><div class="signal-bars"><i></i><i></i><i></i><i></i></div></div></div>
          <div class="hero-metrics">
            <div><span>${S.rxPower}</span><strong><span data-bind="rsrpValue">--</span><small> dBm</small></strong></div>
            <div><span>${S.snr}</span><strong><span data-bind="snrValue">--</span><small> dB</small></strong></div>
            <div><span>${S.connected}</span><strong><span data-bind="linkValue">--</span><small data-bind="linkUnit"></small></strong></div>
          </div>
        </section>
        <div class="metrics-grid">
          <article class="metric-card card">
            <div class="metric-head"><span class="icon-tile tone-blue">${ico('data')}</span><span class="metric-label">${S.monthly}</span></div>
            <div class="metric-value"><span data-bind="monthlyValue">--</span><small data-bind="monthlyUnit">GB</small></div>
            <div class="progress" data-monthly-progress><i></i></div>
            <p class="metric-foot">${S.todayUsed} <span data-bind="dailyText">--</span></p>
          </article>
          <article class="metric-card card">
            <div class="metric-head"><span class="icon-tile tone-green">${ico('bolt')}</span><span class="metric-label">${S.battery}</span></div>
            <div class="metric-value"><span data-bind="batteryValue">--</span><small>%</small></div>
            <div class="battery-track"><span class="battery-body"><i data-bind-battery-fill></i></span><span class="battery-cap"></span></div>
            <p class="metric-foot" data-bind="powerText">--</p>
          </article>
        </div>
        <section class="section">
          <div class="section-head"><h2>${S.quick}</h2><button class="text-action" type="button" data-action="settings">${S.edit}</button></div>
          <div class="quick-card card">
            <button class="quick-item" type="button" data-action="data"><span class="quick-icon tone-blue">${ico('data')}</span><span>${S.flowMgmt}</span></button>
            <button class="quick-item quick-toggle" type="button" data-route="band" data-switch-state="cellular"><span class="quick-icon tone-orange">${ico('antenna')}</span><span>${S.bands}</span><i class="quick-state" aria-hidden="true"></i></button>
            <button class="quick-item" type="button" data-route="sms"><span class="quick-icon tone-green">${ico('message')}</span><span>${S.sms}</span></button>
            <button class="quick-item" type="button" data-route="at"><span class="quick-icon tone-purple">${ico('terminal')}</span><span>${S.at}</span></button>
          </div>
        </section>
        <section class="section">
          <div class="section-head"><h2>${S.health}</h2><span class="updated" data-version-label><i></i>${S.justNow}</span></div>
          <div class="health-card card">
            <div class="health-item"><span>${S.cpu}</span><strong><span data-bind="cpuValue">--</span><small>%</small></strong></div>
            <button class="health-item" type="button" data-action="vital-mem"><span>${S.memory}</span><strong><span data-bind="memValue">--</span><small>%</small></strong></button>
            <button class="health-item" type="button" data-action="vital-temp"><span>${S.temp}</span><strong><span data-bind="tempValue">--</span><small>°C</small></strong></button>
          </div>
        </section>
        <section class="ua-plugin-slot" aria-label="${S.pluginsExt}"><slot name="ua-plugins-m"></slot></section>
      </div>
      <nav class="tabbar" aria-label="${S.mainNav}">
        <button class="tab active" type="button" data-tab="overview">${ico('home')}<span>${S.overview}</span></button>
        <button class="tab" type="button" data-tab="flow">${ico('chart')}<span>${S.flow}</span></button>
        <button class="tab" type="button" data-tab="device">${ico('device')}<span>${S.devices}</span></button>
        <button class="tab" type="button" data-tab="settings">${ico('sliders')}<span>${S.settings}</span></button>
      </nav>
    </div>`

  const desktopTemplate = `
    <div class="d-sidebar">
      <div class="d-brand"><span class="d-logo">${ico('antenna')}</span><div><strong>${S.brand}</strong><span><span data-bind="model">UFI</span> · Wi-Fi</span></div></div>
      <div class="d-section-label">${S.workspace}</div>
      <nav class="d-nav" aria-label="${S.desktopNav}">
        <button class="d-nav-item active" type="button" data-route="overview" title="${S.overview}" aria-label="${S.overview}">${ico('home')}<span>${S.overview}</span></button>
        <button class="d-nav-item" type="button" data-route="flow" title="${S.flowAnalysis}" aria-label="${S.flowAnalysis}">${ico('chart')}<span>${S.flowAnalysis}</span></button>
        <button class="d-nav-item" type="button" data-route="proxy" title="${S.proxyControl}" aria-label="${S.proxyControl}">${ico('globe')}<span>${S.proxyControl}</span></button>
        <button class="d-nav-item" type="button" data-route="device" title="${S.deviceTitle}" aria-label="${S.deviceTitle}">${ico('device')}<span>${S.deviceTitle}</span></button>
        <button class="d-nav-item" type="button" data-route="store" title="${S.pluginStore}" aria-label="${S.pluginStore}">${ico('grid')}<span>${S.pluginStore}</span></button>
        <button class="d-nav-item" type="button" data-route="sms" title="${S.sms}" aria-label="${S.sms}">${ico('message')}<span>${S.sms}</span></button>
      </nav>
      <div class="d-section-label">${S.deviceControl}</div>
      <nav class="d-nav">
        <button class="d-nav-item" type="button" data-route="clients" title="${S.clients}" aria-label="${S.clients}">${ico('device')}<span>${S.clients}</span></button>
        <button class="d-nav-item" type="button" data-route="monitor" title="${S.monitor}" aria-label="${S.monitor}">${ico('chart')}<span>${S.monitor}</span></button>
        <button class="d-nav-item" type="button" data-route="terminal" title="${S.terminal}" aria-label="${S.terminal}">${ico('terminal')}<span>${S.terminal}</span></button>
        <button class="d-nav-item" type="button" data-route="at" title="${S.at}" aria-label="${S.at}">${ico('terminal')}<span>${S.at}</span></button>
        <button class="d-nav-item" type="button" data-route="tasks" title="${S.tasks}" aria-label="${S.tasks}">${ico('clock')}<span>${S.tasks}</span></button>
        <button class="d-nav-item" type="button" data-route="settings" title="${S.settings}" aria-label="${S.settings}">${ico('sliders')}<span>${S.settings}</span></button>
      </nav>
      <div class="d-device-card">
        <div class="d-device-top"><span class="d-device-logo">${ico('device')}</span><div><strong data-bind="model">UFI</strong><span><i></i><span data-bind="desktopOnline">${S.online}</span></span></div></div>
        <div class="d-storage"><div class="d-storage-copy"><span>${S.internalStorage}</span><b data-bind="storagePct">--</b></div><div class="d-storage-track"><i data-bind-storage-fill></i></div></div>
      </div>
    </div>
    <main class="d-main">
      <header class="d-head">
        <div><h1>${S.overview}</h1><p>${S.brand} · <span data-bind="desktopSubtitle">${S.sampleNote}</span></p></div>
        <div class="d-actions"><span class="d-sync"><i></i><span data-bind="refreshLabel">${S.autoRefresh}</span></span><button class="d-proxy-btn" type="button" data-action="proxy">${ico('globe')}<span>${S.proxy}</span></button></div>
      </header>
      <div class="d-grid">
        <section class="d-card d-hero" aria-label="${S.currentNetwork}">
          <div class="hero-top"><div><span class="eyebrow">${S.currentNetwork}</span><p class="carrier" data-bind="carrierText">${S.sampleNote}</p></div><span class="status-note"><i></i><span data-bind="networkNote">${S.waiting}</span></span></div>
          <div class="d-hero-main"><div class="d-number" data-bind="networkMode">--</div><div class="signal-orb" data-signal-orb><div class="signal-bars"><i></i><i></i><i></i><i></i></div></div></div>
          <div class="hero-metrics">
            <div><span>${S.rxPower}</span><strong><span data-bind="rsrpValue">--</span><small> dBm</small></strong></div>
            <div><span>${S.snr}</span><strong><span data-bind="snrValue">--</span><small> dB</small></strong></div>
            <div><span>${S.connected}</span><strong><span data-bind="linkValue">--</span><small data-bind="linkUnit"></small></strong></div>
          </div>
        </section>
        <section class="d-card d-data" aria-label="${S.monthly}">
          <div class="metric-head"><span class="icon-tile tone-blue">${ico('data')}</span><span class="metric-label">${S.monthly}</span></div>
          <div class="metric-value"><span data-bind="monthlyValue">--</span><small data-bind="monthlyUnit">GB</small></div>
          <div class="d-data-foot"><span>${S.todayUsed}</span><strong data-bind="dailyText">--</strong></div>
          <div class="d-chart" data-history-chart aria-label="${S.dataChart}"></div>
        </section>
        <section class="d-card d-quick">
          <div class="d-card-title"><h2>${S.quick}</h2><button class="text-action" type="button" data-action="settings">${S.edit}</button></div>
          <div class="d-quick-grid">
            <button class="d-quick-item" type="button" data-action="data"><span class="quick-icon tone-blue">${ico('data')}</span><span>${S.flowMgmt}</span></button>
            <button class="d-quick-item quick-toggle" type="button" data-route="band" data-switch-state="cellular"><span class="quick-icon tone-orange">${ico('antenna')}</span><span>${S.bands}</span><i class="quick-state" aria-hidden="true"></i></button>
            <button class="d-quick-item" type="button" data-route="sms"><span class="quick-icon tone-green">${ico('message')}</span><span>${S.sms}</span></button>
            <button class="d-quick-item" type="button" data-route="at"><span class="quick-icon tone-purple">${ico('terminal')}</span><span>${S.at}</span></button>
            <button class="d-quick-item" type="button" data-route="speed"><span class="quick-icon tone-blue">${ico('speed')}</span><span>${S.speed}</span></button>
            <button class="d-quick-item" type="button" data-route="clients"><span class="quick-icon tone-green">${ico('device')}</span><span>${S.clients}</span></button>
            <button class="d-quick-item" type="button" data-route="tasks"><span class="quick-icon tone-orange">${ico('clock')}</span><span>${S.tasks}</span></button>
            <button class="d-quick-item" type="button" data-route="store"><span class="quick-icon tone-purple">${ico('grid')}</span><span>${S.pluginStore}</span></button>
          </div>
        </section>
        <section class="d-card d-health">
          <div class="d-card-title"><h2>${S.health}</h2><span class="updated"><i></i>${S.realtime}</span></div>
          <div class="d-health-summary"><span class="d-health-check">${ico('check')}</span><div><strong>${S.runningWell}</strong><span>${S.runningDesc}</span></div></div>
          <div class="d-health-grid">
            <div class="d-vital"><span>${ico('chip')}${S.cpu}</span><strong><span data-bind="cpuValue">--</span><small>%</small></strong></div>
            <button class="d-vital" type="button" data-action="vital-mem"><span>${ico('data')}${S.memory}</span><strong><span data-bind="memValue">--</span><small>%</small></strong></button>
            <button class="d-vital" type="button" data-action="vital-temp"><span>${ico('thermo')}${S.temp}</span><strong><span data-bind="tempValue">--</span><small>°C</small></strong></button>
            <div class="d-vital"><span>${ico('clock')}${S.uptime}</span><strong><span data-bind="upValue">--</span><small data-bind="upUnit"></small></strong></div>
          </div>
        </section>
        <section class="ua-plugin-slot d-plugin-slot" aria-label="${S.pluginsExt}"><slot name="ua-plugins-d"></slot></section>
      </div>
      <footer class="d-footnote"><span><i></i>${S.liveSync} · ${S.brand} <span data-bind="appVer"></span></span><span data-bind="footerModel">${S.brand}</span></footer>
    </main>`

  shadow.innerHTML = `<link rel="stylesheet" href="/style/apple-ui.css"><link rel="stylesheet" href="/style/legacy-sheet.css">${ICONS}<div class="ua-mobile">${homeTemplate}</div><div class="ua-desktop">${desktopTemplate}</div>`
  shadow.appendChild(portal)
  // Stable destinations render as pages. Only short, contextual tasks use a
  // dialog (for example the login sheet owned by the legacy compatibility layer).
  const mobileRoot = shadow.querySelector('.ua-mobile')
  const desktopRoot = shadow.querySelector('.ua-desktop')
  const tabbar = mobileRoot.querySelector('.tabbar')
  mobileRoot.appendChild(tabbar)
  mobileRoot.insertAdjacentHTML('beforeend', '<section class="ua-route ua-mobile-route" id="uaMobileRoute" hidden aria-live="polite"></section>')
  const desktopOverview = desktopRoot.querySelector('.d-main')
  desktopOverview.id = 'uaDesktopOverview'
  desktopRoot.insertAdjacentHTML('beforeend', '<main class="d-main ua-route ua-desktop-route" id="uaDesktopRoute" hidden></main>')
  host.classList.add('is-loading')
  document.body.appendChild(host)

  const $ = selector => shadow.querySelector(selector)
  const $$ = selector => Array.from(shadow.querySelectorAll(selector))
  const old = id => document.getElementById(id)
  const setText = (key, value) => $$(`[data-bind="${key}"]`).forEach(el => { el.textContent = value })
  const THEME_KEY = 'ufi_apple_theme'
  const media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : { matches: false }
  const getThemePref = () => { try { const v = localStorage.getItem(THEME_KEY); return ['auto', 'light', 'dark'].includes(v) ? v : 'auto' } catch (_) { return 'auto' } }
  let historyData = null
  let historyRequested = false
  let historyStatus = 'idle'
  let historyErrorText = ''
  let currentRoute = 'overview'
  let previousRoute = 'overview'
  let dataReady = false
  let lastAuthState = ''

  function applyTheme() {
    const pref = getThemePref()
    const resolved = pref === 'auto' ? (media.matches ? 'dark' : 'light') : pref
    host.dataset.theme = resolved
    document.documentElement.dataset.ufiTheme = resolved
    $$('.ua-theme-option').forEach(btn => btn.classList.toggle('active', btn.dataset.themeChoice === pref))
  }
  if (media.addEventListener) media.addEventListener('change', () => { if (getThemePref() === 'auto') applyTheme() })

  function formatBytesParts(bytes) {
    let value = Number(bytes)
    if (!Number.isFinite(value) || value < 0) return { value: '--', unit: 'GB', text: '--' }
    const units = ['B', 'KB', 'MB', 'GB', 'TB']
    let index = 0
    while (value >= 1024 && index < units.length - 1) { value /= 1024; index += 1 }
    const digits = index === 0 ? 0 : value >= 100 ? 2 : 2
    const formatted = value.toFixed(digits).replace(/\.00$/, '')
    return { value: formatted, unit: units[index], text: `${formatted} ${units[index]}` }
  }
  const n = value => Number.isFinite(Number(value)) && value !== '' && value !== null && value !== undefined ? Number(value) : null
  const round = (value, digits = 1) => { const v = n(value); if (v === null) return null; return String(Number(v.toFixed(digits))) }
  function formatRate(value) {
    const v = n(value)
    if (v === null) return '--'
    const units = ['B/s', 'KB/s', 'MB/s', 'GB/s']
    let i = 0
    while (v >= 1024 && i < units.length - 1) { v /= 1024; i += 1 }
    return `${v >= 100 ? v.toFixed(0) : v.toFixed(1)} ${units[i]}`
  }
  function formatLink(seconds) {
    const v = Math.max(0, n(seconds) || 0)
    const hours = Math.floor(v / 3600)
    const mins = Math.floor((v % 3600) / 60)
    const secs = Math.floor(v % 60)
    if (hours > 0) return { value: `${hours}:${String(mins).padStart(2, '0')}`, unit: ' h' }
    return { value: `${mins}:${String(secs).padStart(2, '0')}`, unit: ' min' }
  }
  function formatUptime(ms) {
    const v = Math.max(0, n(ms) || 0) / 1000
    const hours = Math.floor(v / 3600)
    const mins = Math.floor((v % 3600) / 60)
    return { value: `${hours}:${String(mins).padStart(2, '0')}`, unit: 'h' }
  }

  function updateNetwork(d) {
    const rawType = String(d.network_type == null ? '' : d.network_type)
    let mode = '--'
    if (rawType === '20') mode = '5G'
    else if (rawType === '13') mode = '4G'
    else if (rawType === '3') mode = '3G'
    else if (rawType) mode = rawType.length <= 4 ? rawType : rawType
    const provider = d.network_provider ? String(d.network_provider) : S.mobileNetwork
    const hasNetwork = mode !== '--'
    setText('networkMode', mode)
    setText('carrierText', hasNetwork ? `${mode} · ${provider}` : S.waiting)
    setText('networkNote', hasNetwork ? S.stable : S.waiting)
    const rsrp = d.Z5g_rsrp ?? d.lte_rsrp ?? d.rssi ?? d.network_rssi
    setText('rsrpValue', rsrp === '' || rsrp == null ? '--' : String(Math.round(Number(rsrp))))
    const snr = d.Nr_snr ?? d.Lte_snr ?? d.SINR ?? d.sinr
    setText('snrValue', snr === '' || snr == null || !Number.isFinite(Number(snr)) ? '--' : String(Math.round(Number(snr))))
    const link = formatLink(d.realtime_time)
    setText('linkValue', link.value)
    setText('linkUnit', link.unit)
    let bars = n(d.network_signalbar)
    if (bars === null || bars < 1) {
      const signal = n(rsrp)
      bars = signal === null ? 0 : signal > -82 ? 4 : signal > -92 ? 3 : signal > -102 ? 2 : signal > -115 ? 1 : 0
    }
    bars = Math.max(0, Math.min(4, Math.round(bars)))
    $$('[data-signal-orb]').forEach(orb => {
      orb.querySelectorAll('.signal-bars i').forEach((bar, index) => bar.classList.toggle('on', index < bars))
      orb.setAttribute('aria-label', `${bars}/4`)
    })
  }

  function usageLimitBytes(d) {
    const raw = d.data_volume_limit_size || d.flux_data_volume_limit_size
    if (!raw) return null
    const [size] = String(raw).split('_').map(Number)
    if (!Number.isFinite(size) || size <= 0) return null
    const mb = 1024 * 1024
    const rawText = String(raw)
    if (/_GB$/i.test(rawText) || /_gb$/i.test(rawText)) return size * 1024 * mb
    if (/_TB$/i.test(rawText)) return size * 1024 * 1024 * mb
    if (/_MB$/i.test(rawText)) return size * mb
    return null
  }

  function updateData() {
    if (typeof syncSwitches === 'function') try { syncSwitches() } catch (_) {}
    const d = window.UFI_DATA || {}
    if (!dataReady && Object.keys(d).length > 0) {
      dataReady = true
      host.classList.remove('is-loading')
      host.classList.add('is-ready')
    }
    const model = d.nickname || d.model || 'UFI'
    setText('model', String(model))
    document.querySelectorAll('.a-login-device-name').forEach(el => { el.textContent = String(model) })
    setText('footerModel', d.cr_version ? `${model} · ${d.cr_version}` : model)
    const clients = n(d.wifi_access_sta_num)
    setText('clientsText', clients === null ? S.sampleNote : (lang === 'zh' ? `随身 Wi‑Fi · ${clients} 台设备在线` : `Portable Wi-Fi · ${clients} client${clients === 1 ? '' : 's'} online`))
    setText('desktopSubtitle', lang === 'zh' ? '实时掌握网络与设备状态' : 'Live network and device status')
    setText('desktopOnline', clients === null ? S.online : `${S.online} · ${clients} ${lang === 'zh' ? '台设备' : 'clients'}`)
    updateNetwork(d)
    // Fresh installs can report a zero summary while the authenticated
    // goform counters already contain the real monthly traffic. Prefer the
    // summary only when it is positive, otherwise fall back to TX + RX.
    const summaryBytes = n(d.monthly_data)
    const counterBytes = (n(d.monthly_tx_bytes) || 0) + (n(d.monthly_rx_bytes) || 0)
    const monthlyBytes = summaryBytes !== null && summaryBytes > 0 ? summaryBytes : counterBytes
    const monthly = formatBytesParts(monthlyBytes)
    setText('monthlyValue', monthly.value)
    setText('monthlyUnit', monthly.unit)
    setText('dailyText', formatBytesParts(d.daily_data).text)
    const limit = usageLimitBytes(d)
    $$('[data-monthly-progress]').forEach(progress => {
      if (limit && Number.isFinite(Number(monthlyBytes))) {
        progress.classList.remove('a-hidden')
        const pct = Math.max(0, Math.min(100, Number(monthlyBytes) / limit * 100))
        progress.firstElementChild.style.width = `${pct.toFixed(1)}%`
      } else {
        progress.classList.add('a-hidden')
      }
    })
    const battery = n(d.battery ?? d.battery_vol_percent ?? d.battery_value)
    setText('batteryValue', battery === null ? '--' : String(Math.round(battery)))
    const fill = $('[data-bind-battery-fill]')
    if (fill) {
      const pct = battery === null ? 0 : Math.max(0, Math.min(100, battery))
      fill.style.width = `${pct}%`
      fill.style.background = pct <= 15 ? 'var(--red)' : pct <= 30 ? 'var(--orange)' : 'var(--green)'
    }
    const voltage = n(d.voltage_now)
    const current = n(d.current_now)
    const power = []
    if (voltage !== null) power.push(`${(voltage / 1e6).toFixed(2)} V`)
    if (current !== null) power.push(`${Math.round(current / 1000)} mA`)
    setText('powerText', power.length ? power.join(' · ') : '--')
    setText('cpuValue', round(d.cpu_usage) ?? '--')
    setText('memValue', round(d.mem_usage) ?? '--')
    setText('tempValue', d.cpu_temp == null ? '--' : round(Number(d.cpu_temp) / 1000) ?? '--')
    const uptime = formatUptime(d.boot_time)
    setText('upValue', uptime.value)
    setText('upUnit', uptime.unit)
    const used = n(d.internal_used_storage)
    const total = n(d.internal_total_storage)
    const pct = used !== null && total ? Math.max(0, Math.min(100, used / total * 100)) : null
    setText('storagePct', pct === null ? '--' : `${Math.round(pct)}%`)
    const storageFill = $('[data-bind-storage-fill]')
    if (storageFill) storageFill.style.width = `${pct === null ? 0 : pct}%`
    const refresh = n(typeof REFRESH_TIME !== 'undefined' ? REFRESH_TIME : null) ?? n(localStorage.getItem('refreshRate')) ?? 1000
    setText('refreshLabel', `${S.autoRefresh} · ${refresh >= 1000 ? `${Number((refresh / 1000).toFixed(2))} s` : `${refresh} ms`}`)
  }

  function historyStatusLabel() {
    if (historyStatus === 'loading') return S.historyLoading
    if (historyStatus === 'error') return `${S.historyError}${historyErrorText ? ` · ${historyErrorText}` : ''}`
    if (historyStatus === 'guest') return S.historyGuest
    if (historyStatus === 'empty') return S.historyEmpty
    if (historyStatus === 'ready') return S.historySummary
    return S.waiting
  }
  function renderHistory(items, status = historyStatus) {
    const labels = lang === 'zh' ? ['日', '一', '二', '三', '四', '五', '六'] : ['S', 'M', 'T', 'W', 'T', 'F', 'S']
    let rows = Array.isArray(items) ? items.slice(-7).map(item => ({ date: new Date(item.date), usage: Number(item.usage) || 0 })) : []
    const loading = status === 'loading'
    const hasData = status === 'ready' && rows.length > 0
    if (rows.length !== 7) rows = Array.from({ length: 7 }, (_, i) => ({ date: null, usage: 0, placeholder: true, label: labels[i] }))
    const max = Math.max(...rows.map(r => r.usage), 1)
    $$('[data-history-chart]').forEach(chart => {
      chart.dataset.state = status
      chart.setAttribute('aria-busy', loading ? 'true' : 'false')
      chart.setAttribute('aria-label', `${S.dataChart} · ${historyStatusLabel()}`)
      chart.replaceChildren()
      rows.forEach((row, index) => {
        const col = document.createElement('div')
        col.className = 'd-bar-col' + (hasData && index === rows.length - 1 ? ' today' : '')
        const bar = document.createElement('i')
        bar.className = 'd-bar'
        if (loading) {
          bar.style.height = `${[24, 40, 30, 52, 38, 60, 44][index]}px`
        } else if (hasData) {
          bar.style.height = `${Math.max(8, Math.round(row.usage / max * 64))}px`
        } else {
          bar.style.height = '6px'
          bar.style.opacity = '.45'
        }
        const label = document.createElement('span')
        label.textContent = row.date && !Number.isNaN(row.date.getTime()) ? labels[row.date.getDay()] : row.label
        col.append(bar, label)
        chart.appendChild(col)
      })
    })
    $$('[data-history-status]').forEach(el => { el.textContent = historyStatusLabel() })
    $$('[data-history-retry]').forEach(el => { el.hidden = !(status === 'error' || status === 'empty') })
  }
  renderHistory(null)

  async function loadHistory(force = false) {
    if (historyRequested && !force) return
    if (!isOnline()) {
      historyStatus = 'guest'
      renderHistory(null, 'guest')
      return
    }
    historyRequested = true
    historyStatus = 'loading'
    historyErrorText = ''
    renderHistory(null, 'loading')
    try {
      if (typeof getDailyUsageRange !== 'function') throw new Error('history helper unavailable')
      const end = new Date()
      const start = new Date(end)
      start.setDate(start.getDate() - 6)
      const result = await getDailyUsageRange(start, end)
      if (Array.isArray(result) && result.length) {
        historyData = result
        historyStatus = 'ready'
      } else {
        historyData = null
        historyStatus = 'empty'
      }
    } catch (error) {
      historyData = null
      historyStatus = 'error'
      historyErrorText = error && error.message ? String(error.message).slice(0, 64) : ''
    }
    renderHistory(historyData, historyStatus)
  }

  window.addEventListener('ufi:data', updateData)
  document.addEventListener('visibilitychange', () => { if (!document.hidden) updateData() })
  window.addEventListener('ufi:apple-overlay-open', () => {})

  // Mirror the auth indicator owned by main.js.
  const legacyAuth = old('AUTH_STATUS')
  const authButton = $('#aAuthStatus')
  // Legacy dialogs live in the light DOM under #BG_OVERLAY. Their fixed
  // positioning used to be trapped by the old transformed body scroller,
  // which made the login mask slide away with the page on wheel/touch.
  // The Apple shell restores the document as the only scroll container;
  // mirror which legacy mask is visible so the background stays locked.
  const legacyMasks = Array.from(document.querySelectorAll('#BG_OVERLAY > .container > .mask'))
  const hasVisibleLegacyMask = () => legacyMasks.some(mask => {
    if (mask.hidden) return false
    // a dialog adopted into a routed page is page content, not an overlay
    if (mask.classList.contains('ua-embedded')) return false
    const style = window.getComputedStyle(mask)
    return style.display !== 'none' && style.visibility !== 'hidden'
  })
  function syncLegacyModalScrollLock() {
    document.documentElement.classList.toggle('ufi-modal-open', hasVisibleLegacyMask())
  }
  const legacyModalObserver = new MutationObserver(syncLegacyModalScrollLock)
  legacyMasks.forEach(mask => legacyModalObserver.observe(mask, { attributes: true, attributeFilter: ['style', 'hidden', 'class'] }))
  syncLegacyModalScrollLock()

  function upgradeLoginModal() {
    const modal = old('tokenModal')
    if (!modal) return
    const antenna = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="11" r="2.3"/><path d="M7.8 15.2a6 6 0 1 1 8.4 0M5.1 17.9a10 10 0 1 1 13.8 0M12 13.3V21"/></svg>'
    const lock = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="10" width="15" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>'
    const eye = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.5-6.3 9.5-6.3 9.5 6.3 9.5 6.3-3.5 6.3-9.5 6.3S2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.7"/></svg>'
    const key = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="15" r="4"/><path d="m11 12 8.2-8.2M16 7l2.5 2.5M13 10l2 2"/></svg>'
    const shield = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8 19.5 6v5.5c0 4.6-2.8 8-7.5 9.8-4.7-1.8-7.5-5.2-7.5-9.8V6L12 2.8Z"/><path d="m8.8 11.8 2.2 2.2 4.3-4.5"/></svg>'
    const close = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
    modal.innerHTML = `
      <section class="a-login-sheet" role="dialog" aria-modal="true" aria-label="${S.loginTitle}">
        <div class="a-grabber"></div>
        <button type="button" class="a-login-close" aria-label="${S.close}" onclick="closeModal('#tokenModal')">${close}</button>
        <div class="a-login-head">
          <div class="a-login-app-icon">${antenna}</div>
          <h2 data-i18n="token_title">${S.loginTitle}</h2>
          <p>连接并管理你的 <span class="a-login-device-name">F50</span> 随身 Wi‑Fi</p>
        </div>
        <form class="a-login-form" onsubmit="event.preventDefault();onTokenConfirm()">
          <input type="text" name="username" autocomplete="username" hidden>
          <div class="a-login-card">
            <label class="a-field-label" id="TOKEN_LABEL" for="TOKEN" data-i18n="token_div_1">UFI 口令</label>
            <div class="a-input-shell" id="TOKEN_ROW">
              ${lock}
              <input id="TOKEN" name="backend_password" type="password" autocomplete="current-password" data-i18n-placeholder="token_div_1" placeholder="UFI 口令">
              <button type="button" class="a-eye" aria-label="显示或隐藏口令" onclick="switchPassInputShow(event,'#TOKEN')">${eye}</button>
            </div>
            <label class="a-field-label a-field-gap" id="token_div_label2" for="PWDINPUT" data-i18n="token_div_2">设备管理密码</label>
            <div class="a-input-shell" id="PWD_BLK">
              ${lock}
              <input id="PWDINPUT" name="web_password" type="password" autocomplete="new-password" data-i18n-placeholder="token_placeholder_pwd" placeholder="请输入设备管理密码">
              <button type="button" class="a-eye" aria-label="显示或隐藏密码" onclick="switchPassInputShow(event,'#PWDINPUT')">${eye}</button>
            </div>
            <div class="a-login-notes">
              <span id="TOKEN_NOTE_1" data-i18n="token_note_1"></span>
              <span id="TOKEN_NOTE_2" data-i18n="token_note_2"></span>
              <span id="TOKEN_NOTE_3" data-i18n="token_note_3"></span>
            </div>
            <span id="TOKEN_NOTE_4" class="a-hidden" data-i18n="token_note_4"></span>
            <div class="a-login-method-row">
              <span>登录方式</span>
              <select id="login_method" aria-label="登录方式">
                <option value="1" data-i18n="login_method_1">登录方式1</option>
                <option value="0" data-i18n="login_method_2">登录方式2</option>
              </select>
            </div>
          </div>
          <label class="a-login-card a-login-remember">
            <span class="a-login-icon tone-blue">${key}</span>
            <span class="a-login-remember-copy"><strong>自动登录</strong><small>在这台设备上记住登录状态</small></span>
            <input id="loginRememberMe" type="checkbox" autocomplete="off">
            <span class="a-switch" aria-hidden="true"><i></i></span>
          </label>
          <button id="LOGIN_CONFIRM" class="a-primary-login" type="button" onclick="onTokenConfirm()">登录</button>
          <button id="DEFAULT_PWD_BTN" class="a-secondary-login" type="button" onclick="event.preventDefault();noPassLogin()">${key}<span>使用默认管理密码</span></button>
          <p class="a-privacy-note">${shield}<span>请勿在公用设备上开启自动登录</span></p>
        </form>
      </section>`
    modal.addEventListener('click', event => { if (event.target === modal) closeModal('#tokenModal') })
  }
  upgradeLoginModal()
  function mirrorAuth() {
    if (!legacyAuth || !authButton) return
    const state = legacyAuth.dataset.state || 'guest'
    authButton.dataset.state = state
    authButton.textContent = state === 'online' ? S.accountOnline : state === 'expired' ? S.accountExpired : state === 'checking' ? (lang === 'zh' ? '正在验证…' : 'Checking…') : S.accountGuest
    if (state !== lastAuthState) {
      lastAuthState = state
      if (state === 'online') loadHistory()
      else if (state !== 'checking' && historyStatus !== 'idle') {
        historyRequested = false
        historyStatus = 'guest'
        historyData = null
        renderHistory(null, 'guest')
      }
    }
  }
  if (legacyAuth && authButton) {
    new MutationObserver(mirrorAuth).observe(legacyAuth, { attributes: true, childList: true, characterData: true, subtree: true })
    mirrorAuth()
  }
  authButton && authButton.addEventListener('click', event => {
    event.stopPropagation()
    if (lastAuthState === 'online') { navigate('settings'); return }
    if (window.showModal) window.showModal('#tokenModal')
  })

  function isOnline() { return (legacyAuth && legacyAuth.dataset.state) === 'online' }
  function requireLogin() {
    if (isOnline()) return true
    if (window.createToast) createToast(S.needLogin, 'red')
    if (window.showModal) window.showModal('#tokenModal')
    return false
  }

  function closeSheets() {
    portal.querySelectorAll('.ua-overlay').forEach(o => o.dispatchEvent(new Event('ua-close')))
    portal.replaceChildren()
    if (sheetSaved) closeLegacySheet(true)
  }
  function overlayShell({ title, subtitle, glyph, tone = 'blue', content }) {
    if (window.UFIMihomoControl && typeof window.UFIMihomoControl.close === 'function') window.UFIMihomoControl.close()
    portal.replaceChildren()
    const overlay = document.createElement('div')
    overlay.className = 'ua-overlay'
    overlay.dataset.uaOverlay = 'true'
    overlay.innerHTML = `<div class="scrim" data-ua-close></div>
      <section class="sheet ua-action-sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="grabber"></div>
        <header class="sheet-head">
          <div class="sheet-title-group"><span class="sheet-glyph tone-bg-${tone}">${ico(glyph)}</span><div><h2>${esc(title)}</h2><p>${esc(subtitle || '')}</p></div></div>
          <button class="close-circle" type="button" data-ua-close aria-label="${S.close}">${ico('x')}</button>
        </header>
        <div class="ua-sheet-body">${content}</div>
      </section>`
    overlay.addEventListener('click', event => { if (event.target.closest('[data-ua-close]')) closeSheets() })
    portal.appendChild(overlay)
  }

  const row = (target, icon, tone, title, desc = '', extra = '') => {
    const body = `<span class="ua-row-icon tone-${tone}">${ico(icon)}</span><span class="ua-row-copy"><strong>${esc(title)}</strong>${desc ? `<small>${esc(desc)}</small>` : ''}</span>`
    if (/^data-switch=/.test(target)) return `<div class="ua-row ua-row-switch">${body}<button type="button" class="switch" role="switch" aria-checked="false" ${target} aria-label="${esc(title)}"></button></div>`
    return `<button class="ua-row" type="button" ${target}>${body}${extra}${ico('chevron')}</button>`
  }

  // Every legacy entry point is a first-class route. `btn` is the legacy
  // button that owns the business logic, `modal` is the dialog it opens
  // (null for pure toggles such as data connect / roam).
  const LEGACY_PAGES = {
    sms:      { btn: 'SMS',                     modal: '#smsList',               icon: 'message',  title: () => S.sms,      sub: () => lang === 'zh' ? '查看设备收到的短信' : 'Messages received by the device' },
    at:       { btn: 'AT',                      modal: '#ATModal',               icon: 'terminal', title: () => S.at,       sub: () => S.atDesc },
    clients:  { btn: 'ClientManagement',        modal: '#ClientManagementModal', icon: 'device',   title: () => S.clients,  sub: () => lang === 'zh' ? '查看已连接设备、主机名与黑名单' : 'Connected clients, hostnames and block list' },
    tasks:    { btn: 'ScheduledTaskManagement', modal: '#ScheduledTasksModal',   icon: 'clock',    title: () => S.tasks,    sub: () => S.scheduledDesc },
    wifi:     { btn: 'WIFIManagement',          modal: '#WIFIManagementModal',   icon: 'antenna',  title: () => S.wifi,     sub: () => S.wifiDesc },
    lan:      { btn: 'LANManagement',           modal: '#LANManagementModal',    icon: 'globe',    title: () => S.lan,      sub: () => S.lanDesc },
    apn:      { btn: 'APNManagement',           modal: '#APNManagementModal',    icon: 'signal',   title: () => S.apn,      sub: () => S.apnDesc },
    roam:     { btn: 'ROAM',                    modal: null,                     icon: 'globe',    title: () => S.roam,     sub: () => S.roamDesc, toggle: true },
    usb:      { btn: 'USBStatusManagement',     modal: '#USBStatusModal',        icon: 'terminal', title: () => S.usb,      sub: () => S.usbDesc },
    ota:      { btn: 'OTA',                     modal: '#updateSoftwareModal',   icon: 'spark',    title: () => S.ota,      sub: () => S.otaDesc },
    speed:    { btn: 'CellularSpeedTestBtn',    modal: '#CellularTestModal',     icon: 'speed',    title: () => S.speed,    sub: () => S.cellSpeedDesc },
    data:     { btn: 'DataManagement',          modal: '#DataManagementModal',   icon: 'data',     title: () => S.flowMgmt, sub: () => S.flowPageDesc },
    cellular: { btn: 'CECULLAR',                modal: null,                     icon: 'antenna',  title: () => S.bands,    sub: () => lang === 'zh' ? '连接或断开移动数据网络' : 'Connect or disconnect the mobile data network', toggle: true },
    // toggles that used to fire on click — now a page with explicit state + confirmation
    smb:           { btn: 'SMB',              modal: null, icon: 'folder',   title: () => S.fileShare,     sub: () => S.fileShareDesc,     toggle: true },
    light:         { btn: 'LIGHT',            modal: null, icon: 'bolt',    title: () => S.indicator,     sub: () => S.indicatorDesc,     toggle: true },
    nfc:           { btn: 'NFC',              modal: null, icon: 'signal',  title: () => S.nfc,           sub: () => S.nfcDesc,           toggle: true },
    // dialogs that used to open as sheets from a list row
    advance:       { btn: 'ADVANCE',          modal: '#advanceModal',       icon: 'shield',  title: () => S.advanced,      sub: () => S.advancedDesc, tools: [{ route: 'devMenu', label: () => S.devMenu }] },
    bgTheme:       { btn: 'BG_SETTING',       modal: '#bgSettingModal',     icon: 'sun',     title: () => S.bgTheme,       sub: () => S.bgThemeDesc },
    scheduleReboot:{ btn: 'SCHEDULE_REBOOT',  modal: '#scheduleRebootModal', icon: 'clock',  title: () => S.scheduleReboot, sub: () => S.scheduleRebootDesc },
    changeToken:   { btn: 'CHANGETOKEN',      modal: '#changeTokenModal',   icon: 'key',     title: () => S.changeToken,   sub: () => S.changeTokenDesc },
    changePwd:     { btn: 'CHANGEPWD',        modal: '#changePassModal',    icon: 'lock',    title: () => S.changePwd,     sub: () => S.changePwdDesc },
    smsForward:    { btn: 'smsForward',       modal: '#smsForwardModal',    icon: 'message', title: () => S.smsForward,    sub: () => S.smsForwardDesc },
    // plugin system: two stacked dialogs, now two pages
    history:       { btn: 'DataUsageHistory', modal: '#DataUsageHistoryModal', icon: 'chart', title: () => S.history,      sub: () => S.historyDesc },
    lanSpeed:      { btn: 'SpeedTestBtn',      modal: '#speedTestModal',     icon: 'speed',   title: () => S.lanSpeed,      sub: () => S.lanSpeedDesc },
    // a page block (not a dialog): the always-on band / cell lock panels of the legacy grid
    band:          { block: '.band-lock-container, .freq-lock-container', icon: 'antenna', title: () => S.bands, sub: () => S.bandSub, toggleRow: 'cellular' },
    // the ttyd web shell: a legacy page block that main.js fills once the service is up
    terminal:      { block: '#TTYD', icon: 'terminal', title: () => S.terminal, sub: () => S.terminalDesc, emptyText: () => S.terminalOff },
    // the six live charts (CPU / per-core / memory / temperature / throughput) live in this always-on panel
    monitor:       { block: '.devices-mon', icon: 'chart', title: () => S.monitor, sub: () => S.monitorDesc },
    // the developer menu (ttyd / adb tcp port, iptables) has no standalone legacy button; open its dialog directly
    devMenu:       { modal: '#TTYDModal', icon: 'sliders', title: () => S.devMenu, sub: () => S.devMenuDesc },
    plugins:       { btn: 'PLUGIN_SETTING',   modal: '#PluginModal',        icon: 'data',    title: () => S.manager,        sub: () => S.managerDesc },
    store:         { btn: 'plugin_store_btn', modal: '#plugin_store',       icon: 'grid',    title: () => S.store,          sub: () => S.storeDesc, tools: [{ route: 'plugins', label: () => S.manager }] },
    // destructive: page + confirmation sheet, never fire on click
    reboot:        { btn: 'REBOOT',           modal: null, icon: 'spark',   title: () => S.reboot,   sub: () => S.rebootDesc,   danger: 'reboot' },
    shutdown:      { btn: 'SHUTDOWN',         modal: null, icon: 'bolt',    title: () => S.shutdown, sub: () => S.shutdownDesc, danger: 'shutdown' }
  }
  const LEGACY_KEYS = Object.keys(LEGACY_PAGES)
  const legacyTarget = id => {
    const key = LEGACY_KEYS.find(k => LEGACY_PAGES[k].btn === id || (LEGACY_PAGES[k].toggleRow === id && LEGACY_PAGES[k].block))
    if (!key) return `data-route=""` // unknown ids are not wired anywhere; keeps row() a plain link
    // single-state features stay on the list as a switch; nothing to navigate to
    return LEGACY_PAGES[key].toggle ? `data-switch="${key}"` : `data-route="${key}"`
  }
  const legacyRoute = id => LEGACY_KEYS.find(k => LEGACY_PAGES[k].btn === id) || ''

  function openSheet(type) {
    if (type === 'flow') {
      const monthly = formatBytesParts(window.UFI_DATA?.monthly_data)
      const daily = formatBytesParts(window.UFI_DATA?.daily_data).text
      overlayShell({
        title: S.noFlowTitle, subtitle: S.noFlowDesc, glyph: 'chart', tone: 'blue',
        content: `<div class="ua-hero-sheet"><span class="sheet-glyph tone-bg-blue">${ico('data')}</span><div><strong>${esc(monthly.text)}</strong><span>${S.monthly} · ${S.todayUsed} ${esc(daily)}</span></div></div>
          <div class="ua-section-label">${lang === 'zh' ? '用量与测试' : 'Usage & tests'}</div><div class="ua-list">
          ${row(legacyTarget('DataManagement'), 'data', 'blue', S.flowMgmt, lang === 'zh' ? '套餐、限额与提醒设置' : 'Plans, limits and alerts')}
          ${row(legacyTarget('DataUsageHistory'), 'chart', 'green', S.history, S.historyDesc)}
          ${row(legacyTarget('CellularSpeedTestBtn'), 'speed', 'orange', S.cellSpeed, S.cellSpeedDesc)}
          ${row(legacyTarget('SpeedTestBtn'), 'speed', 'purple', S.lanSpeed, S.lanSpeedDesc)}
          </div><button class="ua-primary" type="button" data-route="data">${ico('data')}<span>${S.flowMgmt}</span></button>`
      })
      return
    }
    if (type === 'device') {
      overlayShell({
        title: S.deviceTitle, subtitle: `${window.UFI_DATA?.model || 'UFI'} · ${window.UFI_DATA?.cr_version || S.brand}`, glyph: 'device', tone: 'blue',
        content: `<div class="ua-list">
          ${row(legacyTarget('ClientManagement'), 'device', 'blue', S.clients, lang === 'zh' ? '查看已连接设备、主机名与黑名单' : 'Connected clients, hostnames and block list')}
          ${row(legacyTarget('WIFIManagement'), 'antenna', 'orange', S.wifi, S.wifiDesc)}
          ${row(legacyTarget('LANManagement'), 'globe', 'green', S.lan, S.lanDesc)}
          ${row(legacyTarget('USBStatusManagement'), 'terminal', 'purple', S.usb, S.usbDesc)}
          ${row(legacyTarget('APNManagement'), 'signal', 'blue', S.apn, S.apnDesc)}
          </div><div class="ua-section-label">${S.system}</div><div class="ua-list">
          ${row(legacyTarget('OTA'), 'spark', 'blue', S.ota, S.otaDesc)}
          </div>`
      })
      return
    }
    if (type === 'settings') {
      const nfcAvailable = old('NFC') && old('NFC').style.display !== 'none'
      const shutdownAvailable = old('SHUTDOWN') && old('SHUTDOWN').style.display !== 'none'
      const online = isOnline()
      overlayShell({
        title: S.settings, subtitle: S.brand, glyph: 'sliders', tone: 'blue',
        content: `<div class="ua-section-label">${S.pluginsExt}</div><div class="ua-list">
          ${row('data-action="plugins-store"', 'grid', 'purple', S.pluginStore, S.storeDesc, '<span class="ua-plugin-badge">Store</span>')}
          ${row('data-action="plugin-manager"', 'data', 'blue', S.installedPlugins, S.managerDesc)}
          </div>
          <div class="ua-section-label">${S.networkGroup}</div><div class="ua-list">
          ${row(legacyTarget('CECULLAR'), 'antenna', 'blue', S.signal)}
          ${row(legacyTarget('WIFIManagement'), 'signal', 'orange', S.wifi)}
          ${row(legacyTarget('LANManagement'), 'globe', 'green', S.lan)}
          ${row(legacyTarget('APNManagement'), 'data', 'blue', S.apn)}
          ${row(legacyTarget('ROAM'), 'globe', 'orange', S.roam)}
          ${row(legacyTarget('smsForward'), 'message', 'green', S.smsForward)}
          </div>
          <div class="ua-section-label">${S.automation}</div><div class="ua-list">
          ${row('data-route="terminal"', 'terminal', 'purple', S.terminal, S.terminalDesc)}
          ${row('data-route="monitor"', 'chart', 'blue', S.monitor, S.monitorDesc)}
          ${row(legacyTarget('AT'), 'terminal', 'purple', S.at, S.atDesc)}
          ${row(legacyTarget('ADVANCE'), 'shield', 'orange', S.advanced, S.advancedDesc)}
          ${row(legacyTarget('ScheduledTaskManagement'), 'clock', 'blue', S.scheduled, S.scheduledDesc)}
          ${row(legacyTarget('LIGHT'), 'bolt', 'green', S.indicator, S.indicatorDesc)}
          ${nfcAvailable ? row(legacyTarget('NFC'), 'signal', 'blue', S.nfc, S.nfcDesc) : ''}
          ${row(legacyTarget('SMB'), 'folder', 'purple', S.fileShare, S.fileShareDesc)}
          ${row(legacyTarget('USBStatusManagement'), 'device', 'blue', S.usb)}
          </div>
          <div class="ua-section-label">${S.system}</div><div class="ua-list">
          ${row(legacyTarget('REBOOT'), 'spark', 'orange', S.reboot, S.rebootDesc)}
          ${row(legacyTarget('SCHEDULE_REBOOT'), 'clock', 'blue', S.scheduleReboot, S.scheduleRebootDesc)}
          ${shutdownAvailable ? row(legacyTarget('SHUTDOWN'), 'bolt', 'purple', S.shutdown, S.shutdownDesc) : ''}
          ${row(legacyTarget('OTA'), 'spark', 'blue', S.ota, S.otaDesc)}
          ${row(legacyTarget('BG_SETTING'), 'sun', 'orange', S.bgTheme, S.bgThemeDesc)}
          </div>
          <div class="ua-section-label">${S.account}</div><div class="ua-list">
          ${row('data-action="account"', 'lock', online ? 'green' : 'blue', S.loginLogout, online ? S.accountOnline : S.accountGuest, `<span class="ua-row-value">${online ? S.accountOnline : S.accountGuest}</span>`)}
          ${row(legacyTarget('CHANGETOKEN'), 'key', 'blue', S.changeToken, S.changeTokenDesc)}
          ${row(legacyTarget('CHANGEPWD'), 'lock', 'orange', S.changePwd, S.changePwdDesc)}
          </div>
          <div class="ua-section-label">${S.appearance}</div><div class="ua-list">
          <div class="ua-row" style="cursor:default">${`<span class="ua-row-icon tone-blue">${ico(getThemePref() === 'dark' ? 'moon' : 'sun')}</span>`}<span class="ua-row-copy"><strong>${S.theme}</strong><small>${S.themeDesc}</small></span></div>
          <div class="ua-theme-options"><button class="ua-theme-option" type="button" data-theme-choice="auto">${S.themeAuto}</button><button class="ua-theme-option" type="button" data-theme-choice="light">${S.themeLight}</button><button class="ua-theme-option" type="button" data-theme-choice="dark">${S.themeDark}</button></div>
          </div><p class="ua-note">${S.brand} <span data-bind="appVer"></span></p>`
      })
      applyTheme()
      return
    }
  }

  function waitForLegacyVisible(id, timeout = 3500) {
    return new Promise(resolve => {
      const start = performance.now()
      const tick = () => {
        const el = old(id)
        const visible = el && el.style.display !== 'none'
        if (visible || performance.now() - start > timeout) return resolve(visible)
        window.setTimeout(tick, 80)
      }
      tick()
    })
  }



  /* ------------------------------------------------------------------
     Real pages. Primary destinations share the URL hash, preserve the
     persistent navigation, and never open as modal sheets.
     ------------------------------------------------------------------ */
  // toggles live on the settings list as switches (and on the overview tile); they have no page
  const ROUTES = ['overview', 'flow', 'device', 'settings', 'proxy', ...LEGACY_KEYS.filter(k => !LEGACY_PAGES[k].toggle)]
  function parseRoute() {
    const match = String(location.hash || '').match(/^#\/([a-z]+)/i)
    const route = match ? match[1].toLowerCase() : 'overview'
    return ROUTES.includes(route) ? route : 'overview'
  }

  function settingsGroups() {
    const nfcAvailable = old('NFC') && old('NFC').style.display !== 'none'
    const shutdownAvailable = old('SHUTDOWN') && old('SHUTDOWN').style.display !== 'none'
    const online = isOnline()
    return `<div class="ua-settings-groups">
      <section class="ua-group"><div class="ua-section-label">${S.pluginsExt}</div><div class="ua-list">
        ${row('data-route="store"', 'grid', 'purple', S.pluginStore, S.storeDesc, '<span class="ua-plugin-badge">Store</span>')}
        ${row('data-route="plugins"', 'data', 'blue', S.installedPlugins, S.managerDesc)}
      </div></section>
        <section class="ua-group"><div class="ua-section-label">${S.refreshRate}</div><div class="ua-list">
          <div class="ua-row ua-row-switch"><span class="ua-row-icon tone-green">${ico('refresh')}</span><span class="ua-row-copy"><strong>${S.refreshRate}</strong><small data-bind="refreshLabel">${S.autoRefresh}</small></span><button type="button" class="ua-secondary ua-row-button" data-action="refresh-rate">${S.edit}</button></div>
        </div></section>
        <section class="ua-group"><div class="ua-section-label">${S.about}</div><div class="ua-list">
          ${row('data-action="donate"', 'spark', 'orange', S.donate, '@MiniKano')}
          <a class="ua-row" href="https://github.com/kanoqwq/UFI-TOOLS" target="_blank" rel="noopener"><span class="ua-row-icon tone-blue">${ico('external')}</span><span class="ua-row-copy"><strong>${S.source}</strong><small>GitHub · kanoqwq/UFI-TOOLS</small></span>${ico('chevron')}</a>
          <div class="ua-row ua-row-static"><span class="ua-row-icon tone-purple">${ico('info')}</span><span class="ua-row-copy"><strong>${S.aboutDesc}</strong><small><span data-bind="appVer"></span> · ${S.brand}</small></span></div>
        </div></section>
      <section class="ua-group"><div class="ua-section-label">${S.networkGroup}</div><div class="ua-list">
        ${row(legacyTarget('CECULLAR'), 'antenna', 'blue', S.signal)}
        ${row(legacyTarget('WIFIManagement'), 'signal', 'orange', S.wifi)}
        ${row(legacyTarget('LANManagement'), 'globe', 'green', S.lan)}
        ${row(legacyTarget('APNManagement'), 'data', 'blue', S.apn)}
        ${row(legacyTarget('ROAM'), 'globe', 'orange', S.roam)}
        ${row(legacyTarget('smsForward'), 'message', 'green', S.smsForward)}
      </div></section>
      <section class="ua-group"><div class="ua-section-label">${S.automation}</div><div class="ua-list">
        ${row(legacyTarget('AT'), 'terminal', 'purple', S.at, S.atDesc)}
        ${row(legacyTarget('ADVANCE'), 'shield', 'orange', S.advanced, S.advancedDesc)}
        ${row(legacyTarget('ScheduledTaskManagement'), 'clock', 'blue', S.scheduled, S.scheduledDesc)}
        ${row(legacyTarget('LIGHT'), 'bolt', 'green', S.indicator, S.indicatorDesc)}
        ${nfcAvailable ? row(legacyTarget('NFC'), 'signal', 'blue', S.nfc, S.nfcDesc) : ''}
        ${row(legacyTarget('SMB'), 'folder', 'purple', S.fileShare, S.fileShareDesc)}
        ${row(legacyTarget('USBStatusManagement'), 'device', 'blue', S.usb)}
      </div></section>
      <section class="ua-group"><div class="ua-section-label">${S.system}</div><div class="ua-list">
        ${row(legacyTarget('REBOOT'), 'spark', 'orange', S.reboot, S.rebootDesc)}
        ${row(legacyTarget('SCHEDULE_REBOOT'), 'clock', 'blue', S.scheduleReboot, S.scheduleRebootDesc)}
        ${shutdownAvailable ? row(legacyTarget('SHUTDOWN'), 'bolt', 'purple', S.shutdown, S.shutdownDesc) : ''}
        ${row(legacyTarget('OTA'), 'spark', 'blue', S.ota, S.otaDesc)}
        ${row(legacyTarget('BG_SETTING'), 'sun', 'orange', S.bgTheme, S.bgThemeDesc)}
      </div></section>
      <section class="ua-group"><div class="ua-section-label">${S.account}</div><div class="ua-list">
        ${row('data-action="account"', 'lock', online ? 'green' : 'blue', S.loginLogout, online ? S.accountOnline : S.accountGuest, `<span class="ua-row-value">${online ? S.accountOnline : S.accountGuest}</span>`)}
        ${row(legacyTarget('CHANGETOKEN'), 'key', 'blue', S.changeToken, S.changeTokenDesc)}
        ${row(legacyTarget('CHANGEPWD'), 'lock', 'orange', S.changePwd, S.changePwdDesc)}
      </div></section>
      <section class="ua-group"><div class="ua-section-label">${S.appearance}</div><div class="ua-list">
        <div class="ua-row" style="cursor:default"><span class="ua-row-icon tone-blue">${ico(getThemePref() === 'dark' ? 'moon' : 'sun')}</span><span class="ua-row-copy"><strong>${S.theme}</strong><small>${S.themeDesc}</small></span></div>
        <div class="ua-theme-options"><button class="ua-theme-option" type="button" data-theme-choice="auto">${S.themeAuto}</button><button class="ua-theme-option" type="button" data-theme-choice="light">${S.themeLight}</button><button class="ua-theme-option" type="button" data-theme-choice="dark">${S.themeDark}</button></div>
      </div></section>
    </div>`
  }

  function flowPageContent() {
    return `<div class="ua-flow-overview">
        <section class="ua-panel ua-usage-hero">
          <div class="ua-usage-copy"><span class="ua-overline">${S.monthly}</span><div class="ua-big-number"><span data-bind="monthlyValue">--</span><small data-bind="monthlyUnit">GB</small></div><p><span>${S.todayUsed}</span> <strong data-bind="dailyText">--</strong></p></div>
          <span class="ua-usage-glyph">${ico('data')}</span>
          <div class="progress" data-monthly-progress><i></i></div>
        </section>
        <section class="ua-panel ua-history-card">
          <div class="ua-panel-head"><div><h3>${S.dataChart}</h3><p data-history-status>${historyStatusLabel()}</p></div><button class="ua-icon-button" type="button" data-action="history-refresh" aria-label="${S.refresh}" title="${S.refresh}">${ico('refresh')}</button></div>
          <div class="d-chart ua-history-chart" data-history-chart role="img"></div>
          <div class="ua-history-feedback"><button class="ua-inline-button" type="button" data-history-retry data-action="history-retry" hidden>${ico('refresh')}<span>${S.retry}</span></button></div>
        </section>
      </div>
      <div class="ua-detail-groups">
        <section class="ua-group"><div class="ua-section-label">${lang === 'zh' ? '用量与测试' : 'Usage & tests'}</div><div class="ua-list">
          ${row(legacyTarget('DataManagement'), 'data', 'blue', S.flowMgmt, lang === 'zh' ? '套餐、限额与提醒设置' : 'Plans, limits and alerts')}
          ${row(legacyTarget('DataUsageHistory'), 'chart', 'green', S.historyDetail, S.historyDetailDesc)}
        </div></section>
        <section class="ua-group"><div class="ua-section-label">${S.speed}</div><div class="ua-list">
          ${row(legacyTarget('CellularSpeedTestBtn'), 'speed', 'orange', S.cellSpeed, S.cellSpeedDesc)}
          ${row(legacyTarget('SpeedTestBtn'), 'speed', 'purple', S.lanSpeed, S.lanSpeedDesc)}
        </div></section>
      </div>`
  }

  function devicePageContent() {
    return `<section class="ua-panel ua-device-banner">
        <span class="ua-device-glyph">${ico('device')}</span>
        <div class="ua-device-copy"><span class="ua-overline">${S.currentNetwork}</span><h2><span data-bind="model">UFI</span></h2><p><span data-bind="carrierText">${S.waiting}</span> · <span data-bind="footerModel">${S.brand}</span></p></div>
        <span class="live-pill"><i></i>${S.online}</span>
      </section>
      <section class="ua-vitals-grid" aria-label="${S.health}">
        <article class="ua-panel ua-stat-card"><span class="quick-icon tone-blue">${ico('chip')}</span><div><span>${S.cpu}</span><strong><span data-bind="cpuValue">--</span><small>%</small></strong></div></article>
        <article class="ua-panel ua-stat-card"><span class="quick-icon tone-green">${ico('data')}</span><div><span>${S.memory}</span><strong><span data-bind="memValue">--</span><small>%</small></strong></div></article>
        <article class="ua-panel ua-stat-card"><span class="quick-icon tone-orange">${ico('thermo')}</span><div><span>${S.temp}</span><strong><span data-bind="tempValue">--</span><small>°C</small></strong></div></article>
        <article class="ua-panel ua-stat-card"><span class="quick-icon tone-purple">${ico('clock')}</span><div><span>${S.uptime}</span><strong><span data-bind="upValue">--</span><small data-bind="upUnit"></small></strong></div></article>
      </section>
      <div class="ua-settings-groups ua-device-groups">
        <section class="ua-group"><div class="ua-section-label">${S.networkGroup}</div><div class="ua-list">
          ${row(legacyTarget('ClientManagement'), 'device', 'blue', S.clients, lang === 'zh' ? '查看已连接设备、主机名与黑名单' : 'Connected clients, hostnames and block list')}
          ${row(legacyTarget('WIFIManagement'), 'antenna', 'orange', S.wifi, S.wifiDesc)}
          ${row(legacyTarget('LANManagement'), 'globe', 'green', S.lan, S.lanDesc)}
          ${row(legacyTarget('APNManagement'), 'signal', 'blue', S.apn, S.apnDesc)}
          ${row(legacyTarget('ROAM'), 'globe', 'orange', S.roam, S.roamDesc)}
        </div></section>
        <section class="ua-group"><div class="ua-section-label">${S.system}</div><div class="ua-list">
          ${row(legacyTarget('USBStatusManagement'), 'terminal', 'purple', S.usb, S.usbDesc)}
          ${row(legacyTarget('OTA'), 'spark', 'blue', S.ota, S.otaDesc)}
          ${row(legacyTarget('SMS'), 'message', 'green', S.sms, lang === 'zh' ? '查看设备收到的短信' : 'Messages received by the device')}
        </div></section>
      </div>`
  }

  function proxyPlaceholder() {
    return `<div class="ua-proxy-mount"><div class="ua-proxy-loading"><span class="ua-spinner" aria-hidden="true"></span><div><strong>${S.proxyLoading}</strong><p>${S.proxyConnecting}</p></div></div><div class="ua-proxy-skeleton" aria-hidden="true"><div class="ua-skeleton-row"><i></i><span></span></div><div class="ua-skeleton-row"><i></i><span></span></div><div class="ua-skeleton-row"><i></i><span></span></div></div></div>`
  }

  function routeMeta(route) {
    if (route === 'flow') return { title: S.flowPage, subtitle: S.flowPageDesc, content: flowPageContent(), desktopClass: 'ua-flow-page' }
    if (route === 'device') return { title: S.deviceTitle, subtitle: S.devicePageDesc, content: devicePageContent(), desktopClass: 'ua-device-page' }
    if (route === 'settings') return { title: S.settings, subtitle: S.settingsPageDesc, content: settingsGroups(), desktopClass: 'ua-settings-page' }
    if (route === 'proxy') return { title: S.proxyControl, subtitle: S.proxyPageDesc, content: proxyPlaceholder(), desktopClass: 'ua-proxy-page' }
    const legacy = LEGACY_PAGES[route]
    if (legacy) return { title: legacy.title(), subtitle: legacy.sub(), content: legacy.danger ? dangerPageContent(legacy) : legacyPageContent(), desktopClass: 'ua-legacy-page' }
    return null
  }


  function dangerPageContent(page) {
    const isShutdown = page.danger === 'shutdown'
    return `<div class="ua-toggle-wrap"><article class="ua-panel ua-toggle-card ua-danger-card"><span class="ua-row-icon tone-red ua-toggle-glyph">${ico(page.icon)}</span><div class="ua-toggle-copy"><span class="ua-overline">${esc(page.sub())}</span><p class="ua-danger-body">${esc(isShutdown ? S.shutdownBody : S.rebootBody)}</p><small class="ua-danger-hint">${S.dangerHint}</small></div><button class="ua-primary ua-toggle-btn ua-danger-btn" type="button" data-action="legacy-danger">${esc(isShutdown ? S.shutdownGo : S.rebootGo)}</button></article></div>`
  }
  function legacyPageContent(withSlot, page) {
    const switchRow = page && page.toggleRow && LEGACY_PAGES[page.toggleRow]
      ? `<div class="ua-list ua-switch-list">${row(`data-switch="${page.toggleRow}"`, LEGACY_PAGES[page.toggleRow].icon, 'orange', LEGACY_PAGES[page.toggleRow].title(), LEGACY_PAGES[page.toggleRow].sub())}</div>`
      : ''
    const tools = page && page.tools && page.tools.length
      ? `<div class="ua-page-tools">${page.tools.map(t => `<button type="button" class="ua-secondary ua-page-tool" data-route="${t.route}">${ico('chevron')}<span>${esc(t.label())}</span></button>`).join('')}</div>`
      : ''
    return `${switchRow}${tools}<div class="ua-legacy-slot">${withSlot ? '<slot name="ua-legacy"></slot>' : ''}</div>`
  }

  function syncSwitches() {
    LEGACY_KEYS.forEach(key => {
      const page = LEGACY_PAGES[key]; if (!page.toggle) return
      const btn = old(page.btn); if (!btn) return
      const on = /active/.test(btn.style.backgroundColor || '')
      $$(`[data-switch="${key}"]`).forEach(el => {
        el.setAttribute('aria-checked', on ? 'true' : 'false')
        const sw = el.classList.contains('switch') ? el : el.querySelector('.switch')
        if (sw) sw.setAttribute('aria-checked', on ? 'true' : 'false')
      })
      $$(`[data-switch-state="${key}"]`).forEach(el => el.setAttribute('aria-checked', on ? 'true' : 'false'))
    })
  }
  function flipSwitch(key, invoker) {
    const page = LEGACY_PAGES[key]; if (!page || !page.toggle) return
    if (!requireLogin()) return
    const btn = old(page.btn); if (!btn) return
    const on = /active/.test(btn.style.backgroundColor || '')
    confirmSheet({
      title: page.title(), glyph: page.icon, tone: on ? 'orange' : 'blue',
      message: (on ? S.toggleConfirmOff : S.toggleConfirmOn).replace('{t}', page.title()),
      confirmLabel: on ? S.toggleOff : S.toggleOn,
      returnFocusTo: invoker && invoker.classList.contains('switch') ? invoker : (invoker && invoker.querySelector('.switch')) || invoker || null,
      onConfirm: () => { btn.click(); setTimeout(() => { syncSwitches(); updateData() }, 1500) }
    })
  }

  // Confirmation sheet for anything that changes device state.
  function confirmSheet({ title, message, confirmLabel, tone = 'blue', glyph = 'info', onConfirm, returnFocusTo }) {
    portal.replaceChildren()
    const overlay = document.createElement('div')
    overlay.className = 'ua-overlay'
    overlay.dataset.uaOverlay = 'true'
    overlay.innerHTML = `<div class="scrim" data-ua-close></div>
      <section class="sheet ua-confirm-sheet" role="alertdialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="grabber"></div>
        <header class="sheet-head ua-confirm-head">
          <div class="sheet-title-group"><span class="sheet-glyph tone-bg-${tone}">${ico(glyph)}</span><div><h2>${esc(title)}</h2>${message ? `<p class="ua-confirm-body">${esc(message)}</p>` : ''}</div></div>
          <button class="close-circle" type="button" data-ua-close aria-label="${S.close}">${ico('x')}</button>
        </header>
        <div class="ua-confirm-actions">
          <button type="button" class="ua-secondary" data-ua-close>${esc(S.confirmCancel)}</button>
          <button type="button" class="ua-primary ua-confirm-${tone}" data-ua-ok>${esc(confirmLabel || S.confirmGo)}</button>
        </div>
      </section>`
    overlay.addEventListener('click', event => {
      if (event.target.closest('[data-ua-close]')) { closeSheets(); return }
      const ok = event.target.closest('[data-ua-ok]')
      if (!ok) return
      ok.disabled = true; ok.textContent = S.actionRunning
      Promise.resolve(onConfirm && onConfirm()).catch(() => {}).finally(() => closeSheets())
    })
    portal.appendChild(overlay)
    manageSheetFocus(overlay, returnFocusTo, overlay.querySelector('button[data-ua-close]'))
    return overlay
  }
  // Shared focus management for every sheet: move focus in, keep Tab inside, restore on close.
  function manageSheetFocus(overlay, returnFocusTo, firstTarget) {
    const previouslyFocused = returnFocusTo || document.activeElement
    const focusables = () => Array.from(overlay.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter(el => !el.disabled && el.offsetParent !== null)
    setTimeout(() => {
      const f = (firstTarget && firstTarget.focus && focusables().includes(firstTarget)) ? firstTarget : focusables()[0]
      if (f) f.focus({ preventScroll: true })
    }, 30)
    const onKey = event => {
      if (event.key !== 'Tab') return
      const list = focusables(); if (!list.length) return
      const current = list.indexOf(document.activeElement)
      if (event.shiftKey && (current <= 0)) { event.preventDefault(); list[list.length - 1].focus() }
      else if (!event.shiftKey && (current === -1 || current === list.length - 1)) { event.preventDefault(); list[0].focus() }
    }
    overlay.addEventListener('keydown', onKey)
    overlay.addEventListener('ua-close', () => {
      overlay.removeEventListener('keydown', onKey)
      const target = (previouslyFocused && previouslyFocused.isConnected && previouslyFocused.focus) ? previouslyFocused
        : (shadow.querySelector('#uaDesktopRoute h1') || shadow.querySelector('#uaMobileRoute h1') || null)
      if (target) { if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }) }
    }, { once: true })
  }

  // Refresh-rate chooser: the legacy grid's 0.1s…stop buttons, lifted into a sheet.
  function openRefreshSheet() {
    const first = document.querySelector('.status-container [data-i18n="stop_refresh"], .status-container [data-i18n^="refresh_"]')
    if (!first) return
    const bar = first.parentElement
    const current = typeof REFRESH_TIME !== 'undefined' ? Number(REFRESH_TIME) : Number(localStorage.getItem('refreshRate')) || 1000
    portal.replaceChildren()
    const overlay = document.createElement('div')
    overlay.className = 'ua-overlay'; overlay.dataset.uaOverlay = 'true'
    overlay.innerHTML = `<div class="scrim" data-ua-close></div>
      <section class="sheet ua-refresh-sheet" role="dialog" aria-modal="true" aria-label="${esc(S.refreshRate)}">
        <div class="grabber"></div>
        <header class="sheet-head"><div class="sheet-title-group"><span class="sheet-glyph tone-bg-green">${ico('refresh')}</span><div><h2>${esc(S.refreshRate)}</h2><p>${esc(S.autoRefresh)} · ${current >= 1000 ? `${Number((current / 1000).toFixed(2))} s` : `${current} ms`}</p></div></div><button class="close-circle" type="button" data-ua-close aria-label="${S.close}">${ico('x')}</button></header>
        <div class="ua-refresh-grid"></div>
      </section>`
    overlay.addEventListener('click', e => { if (e.target.closest('[data-ua-close]')) closeSheets() })
    portal.appendChild(overlay)
    const grid = overlay.querySelector('.ua-refresh-grid')
    const saved = { parent: bar.parentElement, next: bar.nextElementSibling }
    grid.appendChild(bar)
    bar.classList.add('ua-refresh-bar')
    bar.querySelectorAll('button').forEach(b => {
      const ms = refreshButtonMs(b)
      b.classList.toggle('is-current', ms === current)
      b.addEventListener('click', () => setTimeout(closeSheets, 150), { once: true })
    })
    const put = () => { bar.classList.remove('ua-refresh-bar'); if (saved.parent && saved.parent.isConnected) saved.parent.insertBefore(bar, saved.next && saved.next.parentNode === saved.parent ? saved.next : null); updateData() }
    overlay.addEventListener('ua-close', put, { once: true })
    manageSheetFocus(overlay, null, null)
  }
  function refreshButtonMs(btn) {
    const k = btn.dataset.i18n || ''
    if (k === 'stop_refresh') return 0
    const m = k.match(/^refresh_(?:(\d+)_(\d+)s|(\d+)s)$/)
    if (!m) return NaN
    return m[3] ? Number(m[3]) * 1000 : Number(`${m[1]}.${m[2]}`) * 1000
  }

  // ---- Secondary legacy dialogs (edit plugin, add task, APN edit…) as Apple sheets ----
  // These are short, contextual tasks: HIG says sheet, not page. The dialog's
  // inner .modal is lifted into the shadow sheet; its .mask stays behind, hidden.
  let sheetSaved = null
  function openLegacySheet(sel) {
    const el = document.querySelector(sel)
    if (!el) return false
    // a dialog that is already adopted as a routed page must not be lifted again
    if (legacyMount.contains(el) || (savedLegacy && savedLegacy.els.some(e => e.el === el))) return false
    // dialogs the shell hides on purpose (first-visit donation overlay) stay hidden
    if (el.id === 'payModal' && !portal.dataset.allowPay) return false
    const host = el.classList.contains('mask') ? el : null
    const inner = host ? el.querySelector(':scope > .modal') : el
    if (!inner) return false
    if (sheetSaved) closeLegacySheet(true)
    const titleEl = inner.querySelector('.title')
    const title = titleEl ? (titleEl.textContent || '').trim().split(/[\n\s]{2,}/)[0].slice(0, 40) : ''
    // a title bar with actions (export / enable / disable) survives as a toolbar row
    if (titleEl && titleEl.querySelector('button, .btn')) titleEl.setAttribute('data-ua-titlebar', '')
    sheetSaved && (sheetSaved.titlebar = titleEl && titleEl.hasAttribute('data-ua-titlebar') ? titleEl : null)
    sheetSaved = { sel, el, host, inner, parent: inner.parentElement, next: inner.nextElementSibling, trigger: document.activeElement }
    portal.replaceChildren()
    const overlay = document.createElement('div')
    overlay.className = 'ua-overlay'; overlay.dataset.uaOverlay = 'true'; overlay.dataset.uaSheet = sel
    overlay.innerHTML = `<div class="scrim" data-ua-close></div>
      <section class="sheet ua-legacy-sheet" role="dialog" aria-modal="true" aria-label="${esc(title || S.confirmTitle)}">
        <div class="grabber"></div>
        <header class="sheet-head"><div class="sheet-title-group"><div><h2>${esc(title || S.confirmTitle)}</h2></div></div><button class="close-circle" type="button" data-ua-close aria-label="${S.close}">${ico('x')}</button></header>
        <div class="ua-legacy-sheet-body"></div>
      </section>`
    overlay.addEventListener('click', event => {
      if (!event.target.closest('[data-ua-close]')) return
      // route through the legacy close so its own side effects run
      if (window.closeModal) window.closeModal(sel)
      else closeLegacySheet()
    })
    portal.appendChild(overlay)
    overlay.querySelector('.ua-legacy-sheet-body').appendChild(inner)
    if (host) host.classList.add('ua-sheet-host')
    inner.style.opacity = '1'; inner.style.display = 'block'
    // buttons in the dialog that close it are redundant with the sheet's ×
    inner.querySelectorAll('button').forEach(b => { if (/close/i.test(b.getAttribute('onclick') || '') || /^(关闭|close)$/i.test((b.textContent || '').trim())) b.style.setProperty('display', 'none', 'important') })
    manageSheetFocus(overlay, sheetSaved.trigger && sheetSaved.trigger.focus ? sheetSaved.trigger : null)
    return true
  }
  function closeLegacySheet(silent) {
    if (!sheetSaved) return
    const { el, host, inner, parent, next } = sheetSaved
    if (parent && parent.isConnected) parent.insertBefore(inner, next && next.parentNode === parent ? next : null)
    if (host) host.classList.remove('ua-sheet-host')
    if (sheetSaved.titlebar) sheetSaved.titlebar.removeAttribute('data-ua-titlebar')
    inner.style.opacity = '0'; inner.style.display = 'none'
    // always let the legacy close run: it hides the mask and fires the dialog's own callbacks
    if (typeof nativeCloseModal === 'function') nativeCloseModal.call(window, sheetSaved.sel, 0)
    else if (host) host.style.display = 'none'
    sheetSaved = null
    if (!silent) closeSheets()
  }

  // ---- legacy dialog adoption -------------------------------------------
  // Legacy dialogs stay in the light DOM so their stylesheet keeps applying.
  // `legacyMount` carries slot="ua-legacy" and is rendered by the <slot> inside
  // the routed page shell, so the dialog appears as a page section.
  const legacyMount = document.createElement('div')
  legacyMount.id = 'ufiLegacyMount'
  legacyMount.setAttribute('slot', 'ua-legacy')
  host.appendChild(legacyMount)
  // ---- community plugins -------------------------------------------------
  // Plugins inject markup next to the legacy function grid, which the Apple
  // shell hides. Anything that appears under the legacy container and is not
  // native chrome or a dialog is a plugin's output: give it a slot on the
  // overview so it stays visible.
  const pluginMount = document.createElement('div')
  pluginMount.id = 'ufiPluginMount'
  pluginMount.setAttribute('slot', 'ua-plugins-m')
  host.appendChild(pluginMount)
  // Community plugins follow the documented convention: they inject next to
  // (or inside) `.functions-container`. Everything sharing that parent, or
  // inside it, that is not the container itself is plugin output.
  const functionsRoot = document.querySelector('#BG_OVERLAY .functions-container')
  const isPluginOutput = node => {
    if (!(node instanceof Element)) return false
    if (node === functionsRoot || node.closest('.mask, .modal')) return false
    if (/^(STYLE|SCRIPT|LINK|META)$/.test(node.tagName)) return false
    // native chrome that lives beside the function grid: section titles, collapse toggles, badges
    if (node.matches('.title, .collapse, .tip, [data-i18n], [id^="collapseBtn"], [id^="UNREAD"], .collapse_box')) return false
    // legacy wrappers carry i18n-tagged controls (login/logout bar, action rows); plugins don't
    if (node.querySelector && node.querySelector('[data-i18n]') && !node.querySelector('script')) return false
    const parent = node.parentElement
    if (!parent) return false
    if (parent.classList && parent.classList.contains('functions-container')) return true
    return !!(functionsRoot && parent === functionsRoot.parentElement)
  }
  const adoptPluginNode = node => {
    if (!(node instanceof Element)) return
    if (node.id === 'ufiPluginMount' || node.id === 'ufiAppleApp' || node.closest('#ufiPluginMount')) return
    if (!isPluginOutput(node)) return
    pluginMount.appendChild(node)
  }
  if (functionsRoot) {
    const siblings = functionsRoot.parentElement ? functionsRoot.parentElement.children : []
    Array.from(siblings).forEach(adoptPluginNode)
    Array.from(functionsRoot.children).forEach(adoptPluginNode)
  }
  const legacyContainer = document.querySelector('#BG_OVERLAY > .container')
  if (legacyContainer) {
    new MutationObserver(records => {
      records.forEach(r => r.addedNodes.forEach(adoptPluginNode))
    }).observe(legacyContainer, { childList: true, subtree: true })
  }
  const routePluginSlot = () => { pluginMount.slot = window.innerWidth >= 800 ? 'ua-plugins-d' : 'ua-plugins-m' }
  routePluginSlot()

  const nativeShowModal = window.showModal
  const nativeCloseModal = window.closeModal
  let pendingLegacy = null
  let savedLegacy = null

  function adoptLegacyNode(page, el) {
    if (!el || legacyMount.contains(el)) return
    // a different page's nodes get put back first; the same page may adopt several blocks
    if (savedLegacy && savedLegacy.page !== page) unmountLegacy()
    if (!savedLegacy) savedLegacy = { els: [], page }
    savedLegacy.els.push({ el, parent: el.parentElement, next: el.nextElementSibling })
    legacyMount.appendChild(el)
    el.classList.add('ua-embedded')
    el.style.opacity = '1'
    el.style.display = 'block'
    refineLegacyNode(el)
    pendingLegacy = null
  }
  // Re-shape the adopted legacy dialog in place so it reads as a page section
  // rather than a centered modal: drop the duplicate title and close button,
  // tag group headers, and classify buttons by intent for tone mapping.
  const DANGER_WORDS = ['拉黑', '删除', '移除', '断开', '清空', '重启', '关机', '重置', 'black', 'delete', 'remove', 'disconnect', 'clear', 'reboot', 'shutdown', 'reset']
  const PRIMARY_WORDS = ['刷新', '连接', '保存', '添加', '发送', '应用', '确定', '执行', '提交', '开启', '安装', '投稿', '加载', '搜索', '导入', '启用', 'refresh', 'connect', 'save', 'add', 'send', 'apply', 'ok', 'run', 'submit', 'install', 'load', 'search', 'import', 'enable']
  function refineLegacyNode(root) {
    const restore = []
    const hide = el => { if (!el) return; restore.push([el, el.style.cssText]); el.style.setProperty('display', 'none', 'important') }
    // 1. the page shell already shows the dialog's title: hide the dialog's own first .title
    const dialogRoot = root.classList.contains('modal') ? root : root.querySelector(':scope > .modal')
    const firstTitle = dialogRoot && dialogRoot.firstElementChild
    if (firstTitle && firstTitle.classList.contains('title')) {
      // a title bar that carries actions (count badge, submit button) stays as a toolbar row
      if (firstTitle.querySelector('button, .btn')) firstTitle.setAttribute('data-ua-titlebar', '')
      else hide(firstTitle)
    }
    // 2. close buttons: the page has a back arrow; anything that closes this dialog is redundant
    root.querySelectorAll('button').forEach(btn => {
      const oc = btn.getAttribute('onclick') || ''
      const t = (btn.textContent || '').trim()
      if (/close/i.test(oc) || /^(关闭|close|取消)$/i.test(t)) hide(btn)
    })
    // 3. group headers: a <p> that directly precedes a <ul>/<li>/<div class=list-ish>
    root.querySelectorAll('p, span.title').forEach(p => {
      const txt = (p.textContent || '').trim()
      if (!txt || txt.length > 24 || p.querySelector('button, input, select')) return
      const next = p.nextElementSibling
      if (next && /^(UL|LI|DIV|FORM|TABLE)$/.test(next.tagName)) p.setAttribute('data-ua-group', '')
    })
    // 4. button tone by intent
    root.querySelectorAll('button, .btn').forEach(btn => {
      if (btn.tagName !== 'BUTTON' && !btn.querySelector('button') && !/btn/.test(btn.className)) return
      if (btn.tagName !== 'BUTTON') return
      const t = (btn.textContent || '').trim().toLowerCase()
      const oc = (btn.getAttribute('onclick') || '').toLowerCase()
      const tone = DANGER_WORDS.some(w => t.includes(w) || oc.includes(w)) ? 'danger'
        : PRIMARY_WORDS.some(w => t.includes(w) || oc.includes(w)) ? 'primary' : 'plain'
      btn.setAttribute('data-ua-tone', tone)
    })
    root.__uaRestore = restore
  }
  function unmountLegacy() {
    if (savedLegacy) {
      savedLegacy.els.forEach(({ el, parent, next }) => {
        el.classList.remove('ua-embedded')
        if (el.__uaRestore) { el.__uaRestore.forEach(([node, css]) => { node.style.cssText = css }); delete el.__uaRestore }
        el.querySelectorAll('[data-ua-group],[data-ua-tone],[data-ua-titlebar]').forEach(n => { n.removeAttribute('data-ua-group'); n.removeAttribute('data-ua-tone'); n.removeAttribute('data-ua-titlebar') })
        if (el.id && typeof nativeCloseModal === 'function' && el.matches('.mask, .modal')) nativeCloseModal.call(window, '#' + el.id, 0)
        else { el.style.opacity = ''; el.style.display = '' }
        if (parent && parent.isConnected) parent.insertBefore(el, next && next.parentNode === parent ? next : null)
      })
      savedLegacy = null
    }
    pendingLegacy = null
    legacyMount.replaceChildren()
  }
  function mountLegacy(route) {
    const page = LEGACY_PAGES[route]; if (!page) return
    if (!isOnline()) {
      if (window.createToast) createToast(S.needLogin, 'red')
      if (typeof nativeShowModal === 'function') nativeShowModal.call(window, '#tokenModal')
      return
    }
    // destructive actions never fire from navigation: the page shows the
    // consequence, the user confirms, and only then does the legacy button click.
    if (page.danger) return
    if (!page.btn && page.modal) {
      pendingLegacy = page
      window.showModal(page.modal)
      const el = document.querySelector(page.modal)
      if (el) adoptLegacyNode(page, el)
      pendingLegacy = null
      return
    }
    if (page.block) {
      const nodes = document.querySelectorAll(page.block)
      nodes.forEach(el => adoptLegacyNode(page, el))
      // a block the legacy code has not populated yet (ttyd not running) gets an inline empty state
      const hasContent = Array.from(legacyMount.children).some(el => (el.textContent || '').trim() || el.querySelector('a, button, iframe, li'))
      if (!nodes.length || !hasContent) {
        const empty = document.createElement('p')
        empty.className = 'ua-empty-state'
        empty.textContent = page.emptyText ? page.emptyText() : ''
        legacyMount.appendChild(empty)
      }
      return
    }
    const btn = old(page.btn)
    pendingLegacy = page
    if (btn) btn.click()
    // Handlers open their dialog asynchronously; adopt it as soon as it shows.
    let tries = 0
    const timer = setInterval(() => {
      const el = document.querySelector(page.modal)
      if (el && el.style.display !== 'none' && el.style.opacity !== '0') { adoptLegacyNode(page, el); clearInterval(timer) }
      else if (++tries > 50 || pendingLegacy !== page) { clearInterval(timer); if (pendingLegacy === page) pendingLegacy = null }
    }, 80)
  }
  // Legacy `createFixedToast` drops persistent notices into the centred
  // #toastContainer, where they cover the page title and sit first in Tab order.
  // Re-parent them to <body> as a top-right card.
  const legacyToastHost = document.getElementById('toastContainer')
  if (legacyToastHost) {
    const promote = () => {
      // createFixedToast() nodes carry an id (persistent notices); transient toasts do not.
      legacyToastHost.querySelectorAll(':scope > [id]').forEach(node => {
        document.body.appendChild(node)
        node.classList.add('ua-fixed-toast')
        node.querySelectorAll('button').forEach(b => { b.classList.add('ua-fixed-toast-btn'); b.removeAttribute('style') })
        const t = node.querySelector('.title'); if (t) { t.removeAttribute('style'); t.classList.add('ua-fixed-toast-title') }
        const inner = node.querySelector(':scope > div'); if (inner) inner.removeAttribute('style')
        node.style.cssText = ''
        // a persistent notice needs a way out that is not "change password" or "snooze"
        if (!node.querySelector('.ua-fixed-toast-close')) {
          const x = document.createElement('button')
          x.type = 'button'; x.className = 'ua-fixed-toast-close'; x.setAttribute('aria-label', lang === 'zh' ? '关闭提示' : 'Dismiss')
          x.innerHTML = ico('x')
          x.addEventListener('click', () => node.remove())
          node.appendChild(x)
        }
      })
    }
    promote()
    new MutationObserver(promote).observe(legacyToastHost, { childList: true })
  }
  window.showModal = function (sel, ...rest) {
    const isRouted = pendingLegacy && sel === pendingLegacy.modal
    const r = nativeShowModal.call(this, sel, ...rest)
    if (isRouted) { adoptLegacyNode(pendingLegacy, document.querySelector(sel)); return r }
    // any other dialog opened while the Apple shell is active becomes a sheet
    if (typeof sel === 'string' && sel.startsWith('#') && document.querySelector(sel)) openLegacySheet(sel)
    return r
  }
  window.closeModal = function (sel, ...rest) {
    if (savedLegacy && (!sel || savedLegacy.els.some(e => '#' + e.el.id === sel))) {
      // The page owns this dialog now. Legacy flows "close" it before opening a
      // sibling (APN view/edit, plugin editor) and expect it to still be there
      // afterwards, so a close is a no-op; leaving the page is hash-driven.
      return
    }
    if (sheetSaved && (!sel || sel === sheetSaved.sel || (sheetSaved.host && sel === '#' + sheetSaved.host.id))) { closeLegacySheet(); return }
    return nativeCloseModal.call(this, sel, ...rest)
  }

  // Breadcrumb: which first-level page a second-level route belongs to.
  const ROUTE_PARENT = {
    wifi: 'settings', lan: 'settings', apn: 'settings', roam: 'settings', smsForward: 'settings',
    advance: 'settings', tasks: 'settings', speed: 'settings', usb: 'settings',
    reboot: 'settings', scheduleReboot: 'settings', ota: 'settings', bgTheme: 'settings',
    changeToken: 'settings', changePwd: 'settings', plugins: 'settings', at: 'settings',
    clients: 'device', data: 'flow', history: 'flow', lanSpeed: 'flow', devMenu: 'advance'
  }
  const routeLabel = key => {
    if (key === 'settings') return S.settings
    if (key === 'device') return S.deviceTitle
    if (key === 'flow') return S.flowAnalysis
    const meta = routeMeta(key); return meta ? meta.title : key
  }
  const crumbs = route => {
    let parent = ROUTE_PARENT[route]
    // when the user came from the plugin store, that is the real parent of "installed"
    if (route === 'plugins' && previousRoute === 'store') parent = 'store'
    if (!parent || parent === route) return ''
    return `<nav class="ua-crumbs" aria-label="breadcrumb"><button type="button" class="ua-crumb" data-route="${parent}">${esc(routeLabel(parent))}</button><span class="ua-crumb-sep" aria-hidden="true">${ico('chevron')}</span></nav>`
  }

  function mobilePageShell(meta, route) {
    const back = route === 'proxy' ? `<button class="ua-back" type="button" data-action="back" aria-label="${S.back}">${ico('chevron')}</button>` : ''
    const legacyBack = LEGACY_PAGES[route] ? `<button class="ua-back" type="button" data-action="back" aria-label="${S.back}">${ico('chevron')}</button>` : ''
    const b = back || legacyBack
    return `<div class="ua-route-scroll"><header class="ua-page-header${b ? ' has-back' : ''}">${b}<div>${crumbs(route) || `<span class="brand-kicker">${S.brand}</span>`}<h1 tabindex="-1">${esc(meta.title)}</h1><p>${esc(meta.subtitle)}</p></div></header><div class="ua-route-content">${meta.content}</div><p class="ua-note">${S.brand} <span data-bind="appVer"></span></p></div>`
  }
  function desktopPageShell(meta, route) {
    const action = route === 'proxy' ? '' : `<button class="d-proxy-btn" type="button" data-route="proxy">${ico('globe')}<span>${S.proxy}</span></button>`
    return `<header class="d-head"><div>${crumbs(route)}<h1 tabindex="-1">${esc(meta.title)}</h1><p>${S.brand} · ${esc(meta.subtitle)}</p></div><div class="d-actions"><span class="d-sync"><i></i>${S.onlineNow}</span>${action}</div></header><div class="ua-route-content ua-desktop-content ${meta.desktopClass}">${meta.content}</div><footer class="d-footnote"><span><i></i>${S.liveSync} · ${S.brand} <span data-bind="appVer"></span></span><span data-bind="footerModel">${S.brand}</span></footer>`
  }

  function renderRoute(route = parseRoute(), options = {}) {
    if (savedLegacy && currentRoute !== route) unmountLegacy()
    if (!ROUTES.includes(route)) {
      route = 'overview'
      if (location.hash && location.hash.length > 2) history.replaceState(null, '', location.pathname + location.search)
    }
    if (currentRoute !== route) previousRoute = currentRoute
    currentRoute = route
    // second-level routes light up the tab of the section they belong to
    const tabRoute = ROUTE_PARENT[route] || (LEGACY_PAGES[route] && LEGACY_PAGES[route].danger ? 'settings' : route)
    $$('.tab').forEach(tab => {
      const active = tab.dataset.tab === tabRoute
      tab.classList.toggle('active', active)
      if (active) tab.setAttribute('aria-current', 'page'); else tab.removeAttribute('aria-current')
    })
    $$('.d-nav-item[data-route]').forEach(item => {
      const active = item.dataset.route === route
      item.classList.toggle('active', active)
      if (active) item.setAttribute('aria-current', 'page'); else item.removeAttribute('aria-current')
    })
    const home = mobileRoot.querySelector('.home')
    const mobileRoute = $('#uaMobileRoute')
    const desktopRoute = $('#uaDesktopRoute')
    if (route === 'overview') {
      home.hidden = false; mobileRoute.hidden = true
      desktopOverview.hidden = false; desktopRoute.hidden = true
      desktopRoute.replaceChildren(); mobileRoute.replaceChildren()
    } else {
      const meta = routeMeta(route)
      if (!meta) return
      // Only the visible layout hosts the <slot>; a hidden slot would still win the light-DOM assignment.
      const desktopNow = window.innerWidth >= 800
      const isLegacyPanel = LEGACY_PAGES[route] && !LEGACY_PAGES[route].toggle && !LEGACY_PAGES[route].danger
      const legacyPage = LEGACY_PAGES[route]
      const mobileMeta = isLegacyPanel ? { ...meta, content: legacyPageContent(!desktopNow, legacyPage) } : meta
      const desktopMeta = isLegacyPanel ? { ...meta, content: legacyPageContent(desktopNow, legacyPage) } : meta
      home.hidden = true; mobileRoute.hidden = false
      desktopOverview.hidden = true; desktopRoute.hidden = false
      mobileRoute.innerHTML = mobilePageShell(mobileMeta, route)
      desktopRoute.innerHTML = desktopPageShell(desktopMeta, route)
      applyTheme()
      updateData()
      renderHistory(historyData, historyStatus)
      if (route === 'flow') void loadHistory()
      if (route === 'proxy') {
        const desktop = window.innerWidth >= 800
        const mount = (desktop ? desktopRoute : mobileRoute).querySelector('.ua-proxy-mount')
        if (mount && window.UFIMihomoControl && typeof window.UFIMihomoControl.mount === 'function') void window.UFIMihomoControl.mount(mount)
      }
      if (LEGACY_PAGES[route]) mountLegacy(route)
    }
    if (options.animate !== false) {
      const target = window.innerWidth >= 800 ? (route === 'overview' ? desktopOverview : desktopRoute) : (route === 'overview' ? home : mobileRoute)
      target.classList.remove('ua-page-enter')
      void target.offsetWidth
      target.classList.add('ua-page-enter')
    }
    syncSwitches()
  }

  function navigate(route) {
    if (!ROUTES.includes(route)) return
    const targetHash = route === 'overview' ? '' : `#/${route}`
    if ((location.hash || '') === targetHash) {
      renderRoute(route)
      if (route === 'overview') window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    if (route === 'overview') {
      history.pushState({ route }, '', location.pathname + location.search)
      renderRoute(route)
    } else {
      location.hash = `/${route}`
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  async function handleAction(action, element) {
    if (action === 'proxy') return navigate('proxy')
    if (action === 'flow') return navigate('flow')
    if (action === 'device') return navigate('device')
    if (action === 'settings') return navigate('settings')
    if (action === 'back') return navigate(previousRoute && previousRoute !== currentRoute ? previousRoute : 'overview')
    if (action === 'refresh-rate') return openRefreshSheet()
    if (action === 'donate') { portal.dataset.allowPay = '1'; try { openLegacySheet('#payModal') } finally { delete portal.dataset.allowPay }; return }
    if (action === 'vital-temp') { if (requireLogin()) window.showModal('#cpuTempInfoModal'); return }
    if (action === 'vital-mem') { if (requireLogin()) window.showModal('#memInfoModal'); return }
    if (action === 'legacy-danger') {
      const page = LEGACY_PAGES[currentRoute]; if (!page || !page.danger) return
      const btn = old(page.btn); if (!btn) return
      const isShutdown = page.danger === 'shutdown'
      confirmSheet({
        title: page.title(), glyph: page.icon, tone: 'red',
        message: isShutdown ? S.shutdownBody : S.rebootBody,
        confirmLabel: isShutdown ? S.shutdownGo : S.rebootGo,
        onConfirm: () => {
          if (isShutdown) { btn.click(); setTimeout(() => btn.click(), 300); setTimeout(() => btn.click(), 600) }
          else btn.click()
        }
      })
      return
    }
    if (action === 'history-retry' || action === 'history-refresh') return loadHistory(true)
    if (action === 'data') {
      return navigate('data')
    }
    if (action === 'plugins-store') return navigate('store')
    if (action === 'plugin-manager') return navigate('plugins')
    if (action === 'account') {
      if (!isOnline()) { if (window.showModal) window.showModal('#tokenModal'); return }
      closeSheets()
      old('CLEAR')?.click()
      return
    }
  }



  shadow.addEventListener('click', event => {
    const themeBtn = event.target.closest('[data-theme-choice]')
    if (themeBtn) {
      try { localStorage.setItem(THEME_KEY, themeBtn.dataset.themeChoice) } catch (_) {}
      applyTheme()
      return
    }
    const switchEl = event.target.closest('[data-switch]')
    if (switchEl) { event.preventDefault(); flipSwitch(switchEl.dataset.switch, switchEl); return }
    const routeEl = event.target.closest('[data-route]')
    if (routeEl) { event.preventDefault(); navigate(routeEl.dataset.route); return }
    const actionEl = event.target.closest('[data-action]')
    if (actionEl) { event.preventDefault(); void handleAction(actionEl.dataset.action, actionEl); return }
    const tab = event.target.closest('[data-tab]')
    if (tab) {
      event.preventDefault()
      navigate(tab.dataset.tab)
      return
    }
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeSheets()
  })
  // Close an open Apple sheet when a legacy dialog takes over the screen.
  document.addEventListener('click', event => {
    const id = event.target && event.target.id
    if (id && /Modal|plugin_store|^AT$|^SMS$/.test(id)) closeSheets()
  }, true)

  applyTheme()
  updateData()
  // footers show the running backend's version, never a hard-coded string
  fetch('/api/version_info').then(r => r.json()).then(v => { setText('appVer', v && v.app_ver ? v.app_ver : '') }).catch(() => {})
  mirrorAuth()
  renderRoute(parseRoute(), { animate: false })
  setInterval(syncSwitches, 2000)
  setTimeout(syncSwitches, 1500)
  window.addEventListener('hashchange', () => renderRoute(parseRoute()))
  window.addEventListener('popstate', () => renderRoute(parseRoute(), { animate: false }))
  const layoutMedia = window.matchMedia ? window.matchMedia('(min-width: 800px)') : null
  if (layoutMedia && layoutMedia.addEventListener) layoutMedia.addEventListener('change', () => { routePluginSlot(); if (currentRoute !== 'overview') renderRoute(currentRoute, { animate: false }) })

  window.UFIAppleUI = Object.freeze({
    host,
    shadow,
    portal,
    strings: S,
    closeSheets,
    openSheet,
    refresh: updateData,
    applyTheme,
    navigate,
    rerender: () => renderRoute(currentRoute, { animate: false }),
    currentRoute: () => currentRoute
  })

  // Host-level overrides only apply when this module has loaded.
  const hostStyle = document.createElement('style')
  hostStyle.id = 'ufi-apple-host-style'
  hostStyle.textContent = `
    html[data-ufi-ui="apple"] { overflow: hidden auto !important; height: auto !important; max-height: none !important; min-height: 100% !important; position: static !important; }
    html[data-ufi-ui="apple"], html[data-ufi-ui="apple"] body { background: #F2F2F7 !important; color: #1C1C1E !important; }
    html[data-ufi-ui="apple"][data-ufi-theme="dark"], html[data-ufi-ui="apple"][data-ufi-theme="dark"] body { background: #000 !important; color: #F5F5F7 !important; }
    html[data-ufi-ui="apple"] body { font-family: var(--font, -apple-system, "Segoe UI", "Microsoft YaHei UI", sans-serif) !important; font-weight: 400 !important; text-shadow: none !important; height: auto !important; min-height: 100vh; overflow-x: clip !important; overflow-y: visible !important; transform: none !important; -webkit-transform: none !important; -webkit-backface-visibility: visible !important; backface-visibility: visible !important; }
    html[data-ufi-ui="apple"] #BG_OVERLAY { height: 0 !important; min-height: 0 !important; overflow: visible !important; background: transparent !important; }
    html[data-ufi-ui="apple"] #BG_OVERLAY > .container { height: 0 !important; min-height: 0 !important; max-height: none !important; max-width: none !important; opacity: 1 !important; filter: none !important; overflow: visible !important; padding: 0 !important; margin: 0 !important; transform: none !important; transition: none !important; align-items: initial !important; }
    html[data-ufi-ui="apple"] .container > :not(.mask):not(.modal) { display: none !important; }
    html[data-ufi-ui="apple"] body > .footer, html[data-ufi-ui="apple"] body > .toolbar { display: none !important; }
    html[data-ufi-ui="apple"] #toastContainer { z-index: 2147483000 !important; font-family: var(--font, -apple-system, "Segoe UI", "Microsoft YaHei UI", sans-serif); }
    html[data-ufi-ui="apple"] #toastContainer .toastkano { border-radius: 16px !important; padding: 10px 15px !important; font-weight: 600 !important; font-size: 13px !important; text-shadow: none !important; background: rgba(28, 28, 30, .92) !important; color: #fff !important; box-shadow: 0 10px 30px rgba(0,0,0,.22), inset 0 1px 0 rgba(255,255,255,.1) !important; backdrop-filter: blur(22px) saturate(160%) !important; -webkit-backdrop-filter: blur(22px) saturate(160%) !important; }
    #ufiAppleApp { position: relative; z-index: 1; width: 100%; min-height: 100vh; min-height: 100dvh; }
    @media (max-width: 1279px) { html[data-ufi-ui="apple"], html[data-ufi-ui="apple"] body { background: #E5E5EA !important; } html[data-ufi-ui="apple"][data-ufi-theme="dark"], html[data-ufi-ui="apple"][data-ufi-theme="dark"] body { background: #0B0B0D !important; } }
  `
  document.head.appendChild(hostStyle)
})();
