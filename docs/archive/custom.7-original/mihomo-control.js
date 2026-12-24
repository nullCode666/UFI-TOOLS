/*
 * Built-in mihomo / Clash proxy control.
 *
 * The control is a persistent page, not a popup. Requests use the original
 * (unwrapped) fetch captured by requests.js: the global wrapper adds signed
 * API headers that turn these cross-origin Clash calls into failed CORS
 * preflights. Node names are always rendered with textContent.
 */
(() => {
  'use strict'

  const DEFAULTS = Object.freeze({
    core: 'http://192.168.0.1:7788',
    group: '国外出口',
    auto: '自动选择',
    probeUrl: 'https://www.gstatic.com/generate_204',
    probeTimeout: 3000,
    scripts: Object.freeze({ on: 'sh /data/clash/Scripts/proxy_on.sh', off: 'sh /data/clash/Scripts/proxy_off.sh' })
  })
  const overrides = window.UFI_MIHOMO_CONFIG && typeof window.UFI_MIHOMO_CONFIG === 'object' ? window.UFI_MIHOMO_CONFIG : {}
  const scripts = Object.assign({}, DEFAULTS.scripts, overrides.scripts && typeof overrides.scripts === 'object' ? overrides.scripts : {})
  const CONFIG = Object.freeze(Object.assign({}, DEFAULTS, overrides, { scripts: Object.freeze(scripts) }))
  const CORE = String(CONFIG.core).replace(/\/+$/, '')
  const GROUP = String(CONFIG.group)
  const AUTO = String(CONFIG.auto)
  const PROBE_TIMEOUT = Math.max(100, Number(CONFIG.probeTimeout) || DEFAULTS.probeTimeout)
  const nativeFetch = typeof originFetch === 'function' ? originFetch.bind(window) : window.fetch.bind(window)
  const strings = window.UFIAppleUI && window.UFIAppleUI.strings ? window.UFIAppleUI.strings : {}
  const storedLang = (() => { try { return localStorage.getItem('kano_lang') || '' } catch (_) { return '' } })()
  const zh = (storedLang || navigator.language || 'zh').toLowerCase().startsWith('zh')
  const text = {
    checking: zh ? '检测中' : 'Testing', timeout: zh ? '超时' : 'Timeout', unknown: zh ? '未知' : 'Unknown',
    current: zh ? '当前节点' : 'Current node', disabled: zh ? '未启用' : 'Off',
    proxyOn: zh ? '全局流量经由 mihomo 转发' : 'Traffic is routed through mihomo',
    proxyOff: zh ? '当前未启用全局透明代理' : 'Transparent proxy is off',
    proxyUnknown: zh ? 'Root 助手尚未就绪，透明代理状态未知' : 'Root helper is unavailable; proxy state is unknown',
    proxyChecking: zh ? '正在确认透明代理状态…' : 'Checking transparent proxy…',
    applying: zh ? '正在应用更改…' : 'Applying changes…', failed: zh ? '操作失败，请稍后重试' : 'Action failed. Try again.',
    switchFailed: zh ? '节点切换失败，请重试' : 'Could not switch nodes. Try again.',
    retry: strings.retry || (zh ? '重试' : 'Try again'), refresh: strings.refresh || (zh ? '刷新' : 'Refresh'),
    nodes: zh ? '节点' : 'Nodes', latency: zh ? '延迟测试' : 'Latency probe',
    autoLabel: zh ? '自动选择最优节点' : 'Choose the fastest node', full: zh ? '打开完整面板' : 'Open full dashboard',
    title: zh ? '代理控制' : 'Proxy control', back: zh ? '返回' : 'Back'
  }
  const REGION_CODES = [
    ['香港', 'HK'], ['日本', 'JP'], ['新加坡', 'SG'], ['台湾', 'TW'], ['美国', 'US'], ['韩国', 'KR'],
    ['英国', 'UK'], ['德国', 'DE'], ['法国', 'FR'], ['加拿大', 'CA'], ['澳大利亚', 'AU'], ['澳门', 'MO'],
    ['马来西亚', 'MY'], ['泰国', 'TH'], ['印度', 'IN'], ['荷兰', 'NL'], ['土耳其', 'TR'], ['阿根廷', 'AR'],
    ['菲律宾', 'PH'], ['越南', 'VN'], ['巴西', 'BR'], ['意大利', 'IT']
  ]
  let delays = {}
  let generation = 0
  let lastMount = null

  const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  const node = (tag, className, content) => {
    const item = document.createElement(tag)
    if (className) item.className = className
    if (content !== undefined) item.innerHTML = content
    return item
  }

  async function api(path, options) {
    const response = await nativeFetch(CORE + path, options)
    if (!response.ok) throw new Error(`Clash HTTP ${response.status}`)
    if (response.status === 204) return null
    const raw = await response.text()
    return raw ? JSON.parse(raw) : null
  }
  const getGroup = () => api('/proxies/' + encodeURIComponent(GROUP))
  const getAutoGroup = () => api('/proxies/' + encodeURIComponent(AUTO))
  const switchTo = name => api('/proxies/' + encodeURIComponent(GROUP), {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name })
  })

  async function loadDelays() {
    try {
      const query = '?url=' + encodeURIComponent(CONFIG.probeUrl) + '&timeout=' + PROBE_TIMEOUT
      const result = await api('/group/' + encodeURIComponent(AUTO) + '/delay' + query)
      return result && typeof result === 'object' && !Array.isArray(result) ? result : null
    } catch (_) {
      return null
    }
  }
  async function readTunnel() {
    try {
      if (typeof runShellWithRoot !== 'function') throw new Error('Root helper unavailable')
      const result = await runShellWithRoot('[ -n "$(iptables -t nat -L PREROUTING -n 2>/dev/null | grep 7891)" ] && echo ON || echo OFF', 15000)
      if (!result.success) throw new Error(String(result.content || 'Root helper failed'))
      return { known: true, on: String(result.content || '').includes('ON') }
    } catch (error) {
      return { known: false, on: false, reason: error && error.message ? error.message : '' }
    }
  }
  async function shell(command) {
    if (typeof runShellWithRoot !== 'function') throw new Error('Root helper unavailable')
    const result = await runShellWithRoot(command, 15000)
    if (!result.success) throw new Error(typeof result.content === 'string' ? result.content : 'Root Shell failed')
    return result.content && typeof result.content === 'object' ? result.content : { result: result.content }
  }

  function regionCode(name) {
    for (const [region, code] of REGION_CODES) if (name.includes(region)) return code
    return 'N'
  }
  function latencyInfo(raw, pending = false) {
    if (pending) return { text: text.checking, className: 'checking' }
    const value = raw === null || raw === undefined || raw === '' ? NaN : Number(raw)
    if (!Number.isFinite(value)) return { text: '—', className: '' }
    if (value <= 0) return { text: text.timeout, className: 'timeout' }
    return { text: `${Math.round(value)} ms`, className: value < 80 ? 'good' : 'fair' }
  }

  function loadingMarkup() {
    return `<div class="ua-proxy-loading"><span class="ua-spinner" aria-hidden="true"></span><div><strong>${esc(strings.proxyLoading || text.title)}</strong><p>${esc(strings.proxyConnecting || text.current)}</p></div></div>
      <div class="ua-proxy-skeleton" aria-hidden="true">${[0, 1, 2, 3].map(i => `<div class="ua-skeleton-row"><i></i><span></span></div>`).join('')}</div>`
  }
  function errorMarkup(message) {
    return `<div class="ua-proxy-error" role="alert"><span class="ua-proxy-error-icon">${icon('globe')}</span><h2>${esc(strings.proxyFailure || text.title)}</h2><p>${esc(strings.proxyFailureDesc || text.retry)}</p><code>${esc(message || 'Clash API')}</code><button class="ua-primary-button" type="button" data-proxy-retry>${icon('refresh')}<span>${esc(text.retry)}</span></button></div>`
  }
  function setNotice(container, message, tone = 'error') {
    const notice = container.querySelector('.proxy-notice')
    if (!notice) return
    notice.textContent = message || ''
    notice.dataset.tone = tone
    notice.hidden = !message
  }
  function markDelay(el, latency) {
    el.className = `node-delay ${latency.className}`
    el.textContent = latency.text
  }

  function renderProxy(container, token, group) {
    delays = {}
    container.replaceChildren()
    const layout = node('div', 'ua-proxy-layout')
    const side = node('div', 'ua-proxy-side')
    const connection = node('div', 'proxy-connection')
    connection.innerHTML = `<span><i></i>mihomo</span><button class="ua-icon-button" type="button" data-proxy-refresh aria-label="${esc(text.refresh)}" title="${esc(text.refresh)}">${icon('refresh')}</button>`
    side.appendChild(connection)
    const notice = node('p', 'proxy-notice')
    notice.setAttribute('role', 'status')
    notice.hidden = true
    side.appendChild(notice)

    const current = node('div', 'current-node')
    current.innerHTML = `<div><span class="eyebrow">${esc(text.current)}</span><div class="current-name"></div></div><div class="latency checking">${esc(text.checking)}</div>`
    current.querySelector('.current-name').textContent = typeof group.now === 'string' && group.now ? group.now : '—'
    side.appendChild(current)

    const toggleCard = node('div', 'toggle-card card')
    toggleCard.innerHTML = `<span class="icon-tile tone-blue">${icon('shield')}</span><div class="setting-copy"><strong>${zh ? '透明代理' : 'Transparent proxy'}</strong><span>${esc(text.proxyChecking)}</span></div><button class="switch is-checking" type="button" role="switch" aria-checked="false" aria-label="${zh ? '透明代理' : 'Transparent proxy'}" aria-busy="true" disabled><i></i></button>`
    side.appendChild(toggleCard)

    const autoButton = node('button', 'auto-button' + (group.now === AUTO ? ' is-active' : ''))
    autoButton.type = 'button'
    autoButton.setAttribute('aria-pressed', group.now === AUTO ? 'true' : 'false')
    autoButton.innerHTML = group.now === AUTO ? `${icon('check')}<span>${zh ? '已由自动选择管理' : 'Managed automatically'}</span>` : `${icon('spark')}<span>${esc(text.autoLabel)}</span>`
    side.appendChild(autoButton)

    const nodesColumn = node('div', 'ua-proxy-nodes')
    const heading = node('div', 'nodes-head')
    heading.innerHTML = `<h3>${esc(text.nodes)}</h3><span>${esc(text.latency)} · ${(PROBE_TIMEOUT / 1000).toFixed(PROBE_TIMEOUT % 1000 ? 1 : 0)} s</span>`
    nodesColumn.appendChild(heading)
    const list = node('div', 'node-list card')
    const all = Array.isArray(group.all) ? group.all : []
    const names = all.filter(name => typeof name === 'string' && name !== 'DIRECT' && name !== 'REJECT' && name !== AUTO && !name.includes('剩余流量') && !name.includes('套餐到期'))
    const delayTargets = []
    for (const name of names) {
      const selected = name === group.now
      const row = node('button', 'node-row' + (selected ? ' selected' : ''))
      row.type = 'button'
      row.dataset.n = name
      row.setAttribute('aria-pressed', selected ? 'true' : 'false')
      const flag = node('span', 'flag'); flag.textContent = regionCode(name)
      const label = node('span', 'node-name'); label.textContent = name.replace(/^机场\d*-\s*/, '')
      const delayEl = node('span', 'node-delay checking'); delayEl.textContent = text.checking
      const check = node('span', 'node-check' + (selected ? '' : ' placeholder'))
      check.innerHTML = icon('check')
      row.append(flag, label, delayEl, check)
      delayTargets.push({ name, element: delayEl, row })
      row.addEventListener('click', async () => {
        if (row.disabled || token !== generation || !container.isConnected || row.getAttribute('aria-pressed') === 'true') return
        row.disabled = true
        row.classList.add('is-switching')
        row.setAttribute('aria-busy', 'true')
        setNotice(container, '')
        try {
          await switchTo(name)
          if (token === generation && container.isConnected) await mount(container)
        } catch (_) {
          if (token !== generation || !container.isConnected) return
          row.disabled = false; row.classList.remove('is-switching'); row.removeAttribute('aria-busy')
          setNotice(container, text.switchFailed)
        }
      })
      list.appendChild(row)
    }
    if (!names.length) {
      const empty = node('p', 'ua-proxy-empty')
      empty.textContent = zh ? '当前分组没有可用节点' : 'No nodes in this group'
      list.appendChild(empty)
    }
    nodesColumn.appendChild(list)
    const fullLink = node('a', 'full-panel-link')
    fullLink.href = `${CORE}/ui/`
    fullLink.target = '_blank'
    fullLink.rel = 'noopener noreferrer'
    fullLink.innerHTML = `<span>${esc(text.full)}</span>${icon('external')}`
    nodesColumn.appendChild(fullLink)
    layout.append(side, nodesColumn)
    container.appendChild(layout)

    container.querySelector('[data-proxy-refresh]').addEventListener('click', () => {
      if (token === generation) void mount(container)
    })
    return { current, currentLatency: current.querySelector('.latency'), toggleCard, toggle: toggleCard.querySelector('.switch'), autoButton, delayTargets }
  }

  function bindControls(container, token, group, refs) {
    const active = () => token === generation && container.isConnected
    refs.autoButton.addEventListener('click', async () => {
      if (refs.autoButton.disabled) return
      if (group.now === AUTO) return
      refs.autoButton.disabled = true
      refs.autoButton.classList.add('is-busy')
      refs.autoButton.setAttribute('aria-busy', 'true')
      setNotice(container, '')
      try {
        await switchTo(AUTO)
        if (active()) await mount(container)
      } catch (_) {
        if (!active()) return
        refs.autoButton.disabled = false; refs.autoButton.classList.remove('is-busy'); refs.autoButton.removeAttribute('aria-busy')
        setNotice(container, text.failed)
      }
    })

    void Promise.all([loadDelays(), readTunnel(), getAutoGroup().catch(() => null)]).then(([result, tunnel, autoInfo]) => {
      if (!active()) return
      delays = result || {}
      const autoActive = group.now === AUTO
      const actualName = autoActive && autoInfo && typeof autoInfo.now === 'string' && autoInfo.now ? autoInfo.now : group.now
      if (autoActive && actualName !== group.now) {
        refs.current.querySelector('.current-name').textContent = actualName
        refs.current.querySelector('.eyebrow').textContent = `${text.current} · ${AUTO}`
      }
      refs.currentLatency.className = `latency ${latencyInfo(delays[actualName]).className}`
      const current = latencyInfo(delays[actualName])
      refs.currentLatency.innerHTML = current.text.endsWith('ms') ? `${esc(current.text.replace(' ms', ''))}<small>ms</small>` : esc(current.text)
      refs.delayTargets.forEach(({ name, element, row }) => {
        markDelay(element, latencyInfo(delays[name]))
        const selected = name === actualName || name === group.now
        row.classList.toggle('selected', selected)
        row.setAttribute('aria-pressed', selected ? 'true' : 'false')
        row.querySelector('.node-check').classList.toggle('placeholder', !selected)
      })
      const copy = refs.toggleCard.querySelector('.setting-copy span')
      const toggle = refs.toggle
      toggle.disabled = false
      toggle.classList.remove('is-checking')
      toggle.setAttribute('aria-busy', 'false')
      toggle.setAttribute('aria-checked', tunnel.known && tunnel.on ? 'true' : 'false')
      toggle.classList.toggle('on', tunnel.known && tunnel.on)
      copy.textContent = !tunnel.known ? text.proxyUnknown : tunnel.on ? text.proxyOn : text.proxyOff
      toggle.addEventListener('click', async () => {
        if (toggle.disabled) return
        toggle.disabled = true
        toggle.classList.add('is-checking')
        toggle.setAttribute('aria-busy', 'true')
        copy.textContent = text.applying
        setNotice(container, '')
        try {
          const result = await shell(tunnel.on ? CONFIG.scripts.off : CONFIG.scripts.on)
          if (!active()) return
          void result
          await mount(container)
        } catch (error) {
          if (!active()) return
          toggle.disabled = false
          toggle.classList.remove('is-checking')
          toggle.setAttribute('aria-busy', 'false')
          copy.textContent = tunnel.known ? (tunnel.on ? text.proxyOn : text.proxyOff) : text.proxyUnknown
          setNotice(container, `${zh ? '执行失败：' : 'Failed: '}${error && error.message ? error.message : text.failed}`)
        }
      })
    })
  }

  async function mount(container) {
    if (!container) return
    lastMount = container
    const token = ++generation
    const active = () => token === generation && container.isConnected
    container.dataset.proxyState = 'loading'
    container.innerHTML = loadingMarkup()
    let group
    try {
      group = await getGroup()
      if (!group || typeof group !== 'object') throw new Error('Invalid proxy group response')
    } catch (error) {
      if (!active()) return
      container.dataset.proxyState = 'error'
      container.innerHTML = errorMarkup(error && error.message ? error.message : '')
      container.querySelector('[data-proxy-retry]')?.addEventListener('click', () => { if (active()) void mount(container) })
      return
    }
    if (!active()) return
    container.dataset.proxyState = 'ready'
    const refs = renderProxy(container, token, group)
    bindControls(container, token, group, refs)
  }

  function mountSentinel() {
    const existing = document.getElementById('clash_btn')
    if (existing && existing.dataset.ufiProxy === 'builtin') return
    if (existing) existing.remove()
    const sentinel = document.createElement('button')
    sentinel.id = 'clash_btn'
    sentinel.type = 'button'
    sentinel.hidden = true
    sentinel.dataset.ufiProxy = 'builtin'
    sentinel.setAttribute('aria-hidden', 'true')
    document.body.appendChild(sentinel)
  }

  window.UFIMihomoControl = Object.freeze({
    open: () => window.UFIAppleUI && window.UFIAppleUI.navigate('proxy'),
    close: () => { generation += 1 },
    refresh: () => { if (lastMount && lastMount.isConnected) return mount(lastMount) },
    mount,
    config: CONFIG
  })
  mountSentinel()
  if (window.UFIAppleUI && window.UFIAppleUI.currentRoute() === 'proxy') window.UFIAppleUI.rerender()
})();
