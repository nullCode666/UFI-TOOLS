/*
 * Built-in mihomo / Clash proxy control.
 *
 * Migrated from the device-installed "mihomo-control" plugin so the proxy
 * panel survives a clean install or clearing UFI-TOOLS app data.
 *
 * Optional runtime overrides:
 *   window.UFI_MIHOMO_CONFIG = { core, group, auto, probeUrl, probeTimeout, scripts: { on, off } }
 */
(() => {
  'use strict'

  const DEFAULTS = Object.freeze({
    core: 'http://192.168.0.1:7788',
    group: '国外出口',
    auto: '自动选择',
    probeUrl: 'https://www.gstatic.com/generate_204',
    probeTimeout: 3000,
    scripts: Object.freeze({
      on: 'sh /data/clash/Scripts/proxy_on.sh',
      off: 'sh /data/clash/Scripts/proxy_off.sh'
    })
  })
  const overrides = window.UFI_MIHOMO_CONFIG && typeof window.UFI_MIHOMO_CONFIG === 'object' ? window.UFI_MIHOMO_CONFIG : {}
  const scripts = Object.assign({}, DEFAULTS.scripts, overrides.scripts && typeof overrides.scripts === 'object' ? overrides.scripts : {})
  const CONFIG = Object.freeze(Object.assign({}, DEFAULTS, overrides, { scripts: Object.freeze(scripts) }))
  const CORE = String(CONFIG.core).replace(/\/+$/, '')
  const GROUP = String(CONFIG.group)
  const AUTO = String(CONFIG.auto)
  const PROBE_TIMEOUT = Math.max(100, Number(CONFIG.probeTimeout) || DEFAULTS.probeTimeout)
  const PANEL_TOP = '60px'
  let delays = {}
  let panelGeneration = 0

  const el = (tag, css, className) => {
    const node = document.createElement(tag)
    if (css) node.style.cssText = css
    if (className) node.className = className
    return node
  }

  async function api(path, options) {
    const response = await fetch(CORE + path, options)
    if (!response.ok) throw new Error(`Clash HTTP ${response.status}`)
    if (response.status === 204) return null
    const text = await response.text()
    return text ? JSON.parse(text) : null
  }

  function getGroup() {
    return api('/proxies/' + encodeURIComponent(GROUP))
  }

  function switchTo(name) {
    return api('/proxies/' + encodeURIComponent(GROUP), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    })
  }

  async function loadDelays() {
    try {
      const query = '?url=' + encodeURIComponent(CONFIG.probeUrl) + '&timeout=' + PROBE_TIMEOUT
      const result = await api('/group/' + encodeURIComponent(AUTO) + '/delay' + query)
      delays = result && typeof result === 'object' && !Array.isArray(result) ? result : {}
    } catch (error) {
      delays = {}
    }
  }

  async function shell(command) {
    // Reuse the authenticated request helper when available so proxy control
    // keeps working if the UFI-TOOLS token layer is turned on later.
    if (typeof runShellWithRoot === 'function') {
      const result = await runShellWithRoot(command, 15000)
      if (!result.success) throw new Error(typeof result.content === 'string' ? result.content : 'Root Shell failed')
      return result.content && typeof result.content === 'object' ? result.content : { result: result.content }
    }
    const response = await fetch('/api/root_shell', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command, timeout: 15000 })
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok || data.error) throw new Error(data.error || `Shell HTTP ${response.status}`)
    return data
  }

  function createDelayBadge(ms) {
    const badge = el('span')
    const value = ms === null || ms === undefined || ms === '' ? NaN : Number(ms)
    if (!Number.isFinite(value)) {
      badge.style.color = '#888'
      badge.textContent = '—'
    } else if (value <= 0) {
      badge.style.color = '#e74c3c'
      badge.textContent = '超时'
    } else {
      badge.style.color = value < 80 ? '#2ecc71' : value < 200 ? '#f1c40f' : '#e67e22'
      badge.textContent = `${Math.round(value)}ms`
    }
    return badge
  }

  function createActionButton(id, label, background) {
    const button = el('button', `flex:1;padding:6px;border-radius:6px;border:1px solid #3d4a63;background:${background};color:#dfe6f3;cursor:pointer`, 'cp_action')
    button.id = id
    button.type = 'button'
    button.textContent = label
    return button
  }

  function closePanel() {
    panelGeneration += 1
    const panel = document.getElementById('clash_panel')
    if (panel) panel.remove()
  }

  function reopenIfConnected(panel, delay) {
    if (!panel.isConnected) return
    window.setTimeout(() => {
      if (panel.isConnected) void openPanel()
    }, delay)
  }

  function showMessage(message) {
    const target = document.getElementById('cp_msg')
    if (target) target.textContent = message
  }

  async function openPanel() {
    closePanel()
    const generation = panelGeneration
    const panel = el('div', `position:fixed;right:12px;top:${PANEL_TOP};width:340px;max-width:calc(100vw - 24px);max-height:78vh;overflow:auto;
      background:#1b1f2a;border:1px solid #2f3646;border-radius:10px;padding:12px;z-index:99999;
      box-shadow:0 8px 30px rgba(0,0,0,.6);color:#dfe6f3;font-size:13px;line-height:1.7;text-align:left;box-sizing:border-box`)
    panel.id = 'clash_panel'
    panel.setAttribute('role', 'dialog')
    panel.setAttribute('aria-label', '代理控制')
    const heading = el('div', 'font-weight:700;margin-bottom:8px')
    heading.textContent = '🌐 代理控制'
    const body = el('div')
    body.id = 'clash_body'
    body.textContent = '加载中…'
    panel.append(heading, body)
    document.body.appendChild(panel)
    panel.addEventListener('click', event => event.stopPropagation())

    const active = () => generation === panelGeneration && panel.isConnected
    let group
    try {
      group = await getGroup()
      if (!active()) return
      if (!group || typeof group !== 'object') throw new Error('Invalid Clash proxy group response')
    } catch (error) {
      if (!active()) return
      body.replaceChildren(el('span', 'color:#e74c3c'))
      body.firstChild.textContent = '连接 Clash 失败，检查 Clash 是否运行'
      return
    }

    await loadDelays()
    if (!active()) return

    let tunOn = false
    let tunnelKnown = true
    try {
      const status = await shell('[ -n "$(iptables -t nat -L PREROUTING -n 2>/dev/null | grep 7891)" ] && echo ON || echo OFF')
      if (!active()) return
      tunOn = String(status.result || '').includes('ON')
    } catch (error) {
      if (!active()) return
      tunnelKnown = false
    }

    const all = Array.isArray(group.all) ? group.all : []
    const nodes = all.filter(name => typeof name === 'string' && name !== 'DIRECT' && name !== 'REJECT' && !name.includes('剩余流量') && !name.includes('套餐到期'))
    body.replaceChildren()

    const current = el('div', 'margin-bottom:6px')
    current.append(document.createTextNode('当前：'))
    const currentName = el('b', 'color:#4da3ff')
    currentName.textContent = typeof group.now === 'string' && group.now ? group.now : '-'
    current.append(currentName)
    body.appendChild(current)
    body.appendChild(el('div', 'margin-bottom:10px;padding:6px 0;border-top:1px solid #2f3646'))

    const actions = el('div', 'display:flex;gap:8px;margin-bottom:10px')
    const autoButton = createActionButton('cp_auto', '🔄 自动选择', '#25304a')
    const toggleLabel = tunOn ? '代理：开' : tunnelKnown ? '代理：关' : '代理：状态未知'
    const toggleButton = createActionButton('cp_toggle', toggleLabel, tunOn ? '#2d5b3a' : '#3a2d2d')
    actions.append(autoButton, toggleButton)
    body.appendChild(actions)

    for (const name of nodes) {
      const isCurrent = name === group.now
      const row = el('div', `display:flex;justify-content:space-between;gap:8px;padding:5px 8px;margin-bottom:3px;
        border-radius:6px;cursor:pointer;background:${isCurrent ? '#2b3a55' : '#232a38'}`, 'cp_node')
      row.dataset.n = name
      row.setAttribute('role', 'button')
      row.tabIndex = 0
      const label = el('span', 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap')
      label.textContent = (isCurrent ? '✓ ' : '') + name.replace('机场1- ', '')
      row.append(label, createDelayBadge(delays[name]))
      body.appendChild(row)
    }

    const footer = el('div', 'margin-top:8px;text-align:center')
    const fullPanel = el('a', 'color:#4da3ff;font-size:12px')
    fullPanel.href = `${CORE}/ui/`
    fullPanel.target = '_blank'
    fullPanel.rel = 'noopener noreferrer'
    fullPanel.textContent = '打开完整面板 →'
    footer.appendChild(fullPanel)
    body.appendChild(footer)
    const message = el('div', 'margin-top:6px;font-size:12px;color:#2ecc71;min-height:16px')
    message.id = 'cp_msg'
    body.appendChild(message)

    const selectNode = async name => {
      showMessage('切换中…')
      try {
        await switchTo(name)
        if (!active()) return
        showMessage('已切换到 ' + name.replace('机场1- ', ''))
        reopenIfConnected(panel, 600)
      } catch (error) {
        if (active()) showMessage('切换失败')
      }
    }

    body.querySelectorAll('.cp_node').forEach(row => {
      row.addEventListener('click', () => void selectNode(row.dataset.n))
      row.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          void selectNode(row.dataset.n)
        }
      })
    })
    autoButton.addEventListener('click', async () => {
      autoButton.disabled = true
      showMessage('切换中…')
      try {
        await switchTo(AUTO)
        if (!active()) return
        showMessage('已切到自动选择')
        reopenIfConnected(panel, 600)
      } catch (error) {
        autoButton.disabled = false
        if (active()) showMessage('失败')
      }
    })
    toggleButton.addEventListener('click', async () => {
      toggleButton.disabled = true
      showMessage('处理中…')
      try {
        const result = await shell(tunOn ? CONFIG.scripts.off : CONFIG.scripts.on)
        if (!active()) return
        showMessage(result.result || result.error || '已执行')
        reopenIfConnected(panel, 1200)
      } catch (error) {
        toggleButton.disabled = false
        if (active()) showMessage('执行失败：' + (error && error.message ? error.message : '未知错误'))
      }
    })
  }

  function mount() {
    const existing = document.getElementById('clash_btn')
    if (existing) {
      if (existing.dataset.ufiProxy === 'builtin') return
      // Replace the legacy device-installed plugin so the improved controller is used.
      existing.remove()
      const legacyPanel = document.getElementById('clash_panel')
      if (legacyPanel) legacyPanel.remove()
    }
    const button = el('button', `position:fixed;right:14px;top:14px;z-index:99998;padding:8px 14px;border-radius:20px;
      border:1px solid #3d4a63;background:#25304a;color:#dfe6f3;cursor:pointer;font-size:13px;
      box-shadow:0 4px 16px rgba(0,0,0,.5)`, 'ufi-proxy-fab')
    button.id = 'clash_btn'
    button.type = 'button'
    button.dataset.ufiProxy = 'builtin'
    button.textContent = '🌐 代理'
    button.addEventListener('click', event => {
      event.stopPropagation()
      void openPanel()
    })
    document.body.appendChild(button)
    document.addEventListener('click', () => closePanel())
  }

  window.UFIMihomoControl = Object.freeze({ open: openPanel, close: closePanel, config: CONFIG })
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true })
  else mount()
})();
