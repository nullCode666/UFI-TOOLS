// Interaction / UX audit against apple-pc-design + apple-app-design checklists.
// Usage: node audit.mjs <cdpPort> <baseUrl> <outDir>
import fs from 'node:fs';
const [PORT, BASE, OUT] = [process.argv[2] || '9333', process.argv[3] || 'http://127.0.0.1:8766/', process.argv[4] || 'docs/audit-out'];
fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const R = [];
const rec = (cat, name, ok, note = '') => { R.push({ cat, name, ok, note }); console.log(`${ok ? 'PASS' : 'FAIL'}  [${cat}] ${name}${note ? '  — ' + note : ''}`); };

const tabs = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
const page = tabs.find(t => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pending = new Map(); const errs = [];
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); };
const send = (m, p = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
const ev = async x => { const r = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return { __err: r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text }; return r.result?.result?.value; };
const shot = async n => { const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${OUT}/${n}.png`, Buffer.from(r.result.data, 'base64')); };
const key = async (k, code, keyCode) => { const text = k === 'Enter' ? '\r' : (k === 'Tab' ? undefined : ''); await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode, text, unmodifiedText: text }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode }); };
const click = async (x, y) => { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 }); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 }); };
const wheel = async (x, y, dy) => send('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY: dy });
const vp = (w, h, mobile = false, dsf = 1) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dsf, mobile });
const shadow = `document.getElementById('ufiAppleApp').shadowRoot`;
const center = async sel => ev(`(function(){var e=${shadow}.querySelector(${JSON.stringify(sel)});if(!e)return null;e.scrollIntoView({block:'center'});var r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height};})()`);
const go = async (h, w = 2500) => { await ev(`location.hash=${JSON.stringify(h)};'ok'`); await sleep(w); };

await send('Runtime.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true }); await send('Emulation.setFocusEmulationEnabled', { enabled: true }).catch(() => {});
await vp(1440, 900);
await send('Page.navigate', { url: BASE }); await sleep(3500);
await ev(`(async()=>{const rs=await navigator.serviceWorker.getRegistrations();for(const r of rs)await r.unregister();const ks=await caches.keys();for(const k of ks)await caches.delete(k);})()`);
await send('Page.reload', { ignoreCache: true }); await sleep(3500);
await ev(`(function(){var m=document.getElementById('tokenModal');if(m){m.style.display='';m.style.opacity='1';}var p=document.getElementById('PWDINPUT');if(p)p.value='admin';var c=document.getElementById('LOGIN_CONFIRM');if(c)c.click();})()`); await sleep(4500);
const auth = await ev(`(document.getElementById('AUTH_STATUS')||{dataset:{}}).dataset.state`);
rec('setup', 'login', auth === 'online', auth);

// ---------- 1. keyboard: tab order & focus visibility on overview ----------
await go('#/overview', 1500);
await ev(`document.body.focus();(document.activeElement||{}).blur&&document.activeElement.blur();'ok'`);
const focusSeq = [];
for (let i = 0; i < 14; i++) {
  await key('Tab', 'Tab', 9); await sleep(60);
  const f = await ev(`(function(){var a=document.activeElement;if(!a)return null;var sr=a.getRootNode&&a.getRootNode()!==document;if(a.shadowRoot&&a.shadowRoot.activeElement)a=a.shadowRoot.activeElement;var d=a.dataset||{};return {tag:a.tagName,id:a.id||'',route:d.route||'',action:d.action||'',switch:d.switch||'',tab:d.tab||'',text:(a.textContent||'').trim().slice(0,14),focusVisible:a.matches&&a.matches(':focus-visible'),outline:getComputedStyle(a).outlineStyle,shadow:getComputedStyle(a).boxShadow!=='none'};})()`);
  if (f) focusSeq.push(f);
}
rec('keyboard', 'Tab reaches interactive elements', focusSeq.length >= 8, focusSeq.map(f => f.tag + (f.id ? '#' + f.id : '') + (f.route ? '[route=' + f.route + ']' : '') + (f.action ? '[action=' + f.action + ']' : '') + (f.tab ? '[tab=' + f.tab + ']' : '')).join(' → '));
const noFocusRing = focusSeq.filter(f => !f.focusVisible && f.outline === 'none' && !f.shadow);
rec('keyboard', 'every focused element shows a focus ring', noFocusRing.length === 0, noFocusRing.map(f => f.tag + (f.id ? '#' + f.id : '')).join(', ') || 'all visible');
// legacy light-DOM focusables should be skipped (hidden container)
const legacyFocused = focusSeq.filter(f => !f.route && !f.action && !f.switch && !f.tab && ['INPUT', 'BUTTON', 'SELECT', 'A'].includes(f.tag) && !f.id);
rec('keyboard', 'Tab does not leak into hidden legacy DOM', legacyFocused.length === 0, legacyFocused.map(f => f.tag + ':' + f.text).join(', ') || 'clean');

// Enter activates a sidebar item
await ev(`(function(){var b=${shadow}.querySelector('.d-nav-item[data-route="flow"]');b&&b.focus();})()`); await sleep(100);
await key('Enter', 'Enter', 13); await sleep(900);
rec('keyboard', 'Enter on sidebar item navigates', (await ev('location.hash')) === '#/flow', await ev('location.hash'));
// Esc on a page with a sheet closes it
await go('#/settings', 2500);
const sw = await center('.ua-desktop .switch[data-switch="smb"]'); if (sw) await click(sw.x, sw.y); await sleep(500);
const sheetOpen = await ev(`!!${shadow}.querySelector('.ua-confirm-sheet')`);
await key('Escape', 'Escape', 27); await sleep(300);
rec('keyboard', 'Esc closes the confirmation sheet', sheetOpen && !(await ev(`!!${shadow}.querySelector('.ua-confirm-sheet')`)));
// Tab is trapped inside the sheet
await go('#/settings', 2000);
const sw2 = await center('.ua-desktop .switch[data-switch="smb"]'); if (sw2) await click(sw2.x, sw2.y); await sleep(500);
const inSheet = [];
for (let i = 0; i < 6; i++) { await key('Tab', 'Tab', 9); await sleep(50); inSheet.push(await ev(`(function(){var a=document.activeElement;while(a&&a.shadowRoot&&a.shadowRoot.activeElement)a=a.shadowRoot.activeElement;return a?!!a.closest('.ua-confirm-sheet'):false;})()`)); }
rec('keyboard', 'Tab stays inside the open sheet', inSheet.every(Boolean), inSheet.join(','));
const focusAfterOpen = await ev(`(function(){var a=document.activeElement;while(a&&a.shadowRoot&&a.shadowRoot.activeElement)a=a.shadowRoot.activeElement;return a?(a.textContent||a.tagName).trim().slice(0,12):'none';})()`);
rec('keyboard', 'focus moves into the sheet on open', !!focusAfterOpen && focusAfterOpen !== 'none', 'first focus: ' + focusAfterOpen);
await key('Escape', 'Escape', 27); await sleep(300);

// ---------- 2. pointer: cursor + hover/active consistency ----------
const cursorMap = await ev(`(function(){var s=${shadow};var out={};['.d-nav-item','.d-quick-item','.ua-row','.switch','[data-action="proxy"]','.d-proxy-btn','.ua-crumb','.tab','.text-action'].forEach(function(sel){var e=s.querySelector(sel);if(e)out[sel]=getComputedStyle(e).cursor;});return out;})()`);
const badCursor = Object.entries(cursorMap).filter(([k, v]) => v !== 'pointer');
rec('pointer', 'interactive elements use pointer cursor', badCursor.length === 0, badCursor.map(([k, v]) => k + '=' + v).join(', ') || Object.keys(cursorMap).length + ' selectors');
const staticRows = await ev(`(function(){var s=${shadow};var bad=[];s.querySelectorAll('.ua-row-switch').forEach(function(r){if(getComputedStyle(r).cursor==='pointer')bad.push('row');});return bad.length;})()`);
rec('pointer', 'switch rows themselves are not clickable (only the switch)', staticRows === 0);

// ---------- 3. touch targets (mobile) ----------
await vp(430, 932, true, 2); await go('#/overview', 2000);
const small = await ev(`(function(){var s=${shadow};var bad=[];s.querySelectorAll('.ua-mobile .tab, .ua-mobile .quick-item, .ua-mobile .glass-pill, .ua-mobile .auth-hit, .ua-mobile .text-action').forEach(function(e){var r=e.getBoundingClientRect();if(!r.width)return;if(r.height<44)bad.push((e.dataset.tab||e.dataset.action||e.className).toString().slice(0,18)+' '+r.height.toFixed(0));});return bad;})()`);
rec('touch', 'mobile primary targets ≥ 44pt effective hit height', small.length === 0, small.join(', ') || 'tab/quick/glass/auth ok');
await go('#/settings', 2000);
const smallRows = await ev(`(function(){var s=${shadow};var bad=[];s.querySelectorAll('.ua-mobile .ua-row').forEach(function(e){var r=e.getBoundingClientRect();if(r.height<44)bad.push((e.textContent||'').trim().slice(0,10)+' '+r.height.toFixed(0));});return bad;})()`);
rec('touch', 'mobile list rows ≥ 44pt', smallRows.length === 0, smallRows.join(', ') || 'all rows ok');
const switchSize = await ev(`(function(){var e=${shadow}.querySelector('.ua-mobile .switch');if(!e)return null;var r=e.getBoundingClientRect();return r.width.toFixed(0)+'x'+r.height.toFixed(0);})()`);
rec('touch', 'mobile switch hit area', !!switchSize && parseFloat(switchSize.split('x')[1]) >= 31, switchSize);

// ---------- 4. scrolling: every routed page can reach its bottom ----------
await vp(1440, 900);
const routes = ['overview', 'flow', 'device', 'settings', 'proxy', 'sms', 'clients', 'at', 'tasks', 'wifi', 'lan', 'apn', 'roam', 'usb', 'ota', 'speed', 'data', 'cellular', 'smb', 'light', 'advance', 'bgTheme', 'scheduleReboot', 'changeToken', 'changePwd', 'smsForward', 'plugins', 'store', 'reboot'];
const scrollFail = [];
for (const r of routes) {
  await go('#/' + r, r === 'store' || r === 'advance' || r === 'sms' ? 4500 : 2500);
  const m = await ev(`(function(){var d=document.documentElement;var h=${shadow};var content=h.querySelector('#uaDesktopRoute .ua-route-content')||h.querySelector('#uaDesktopOverview');var cr=content?content.getBoundingClientRect():null;return {sh:d.scrollHeight,ch:d.clientHeight,locked:document.documentElement.classList.contains('ufi-modal-open'),contentBottom:cr?cr.bottom:null,foot:(h.querySelector('#uaDesktopRoute .d-footnote')||h.querySelector('#uaDesktopOverview .d-footnote')||{getBoundingClientRect(){return {bottom:0}}}).getBoundingClientRect().bottom};})()`);
  if (m?.__err) { scrollFail.push(r + ':err'); continue; }
  if (m.locked) { scrollFail.push(r + ':locked'); continue; }
  if (m.sh > m.ch + 4) {
    await wheel(700, 500, 4000); await sleep(500);
    const y = await ev('window.scrollY');
    if (y < m.sh - m.ch - 4) scrollFail.push(r + ':stuck@' + y + '/' + (m.sh - m.ch));
  }
}
rec('scroll', 'every route scrolls to its bottom when content overflows', scrollFail.length === 0, scrollFail.join(', ') || routes.length + ' routes');
// sidebar stays put while main scrolls
await go('#/store', 4500); await wheel(700, 500, 2000); await sleep(400);
const sideTop = await ev(`(function(){var s=${shadow}.querySelector('.ua-desktop .d-sidebar');var b=s.querySelector('.d-brand');return b.getBoundingClientRect().top;})()`);
rec('scroll', 'sidebar brand stays pinned while content scrolls', Math.abs(sideTop) < 60, 'brand top=' + sideTop?.toFixed?.(0));

// ---------- 5. state: loading / empty / disabled / double-submit ----------
await go('#/store', 4500);
const busyGuard = await ev(`(function(){var s=${shadow}.querySelector('.ua-desktop [data-action="plugins-store"], .ua-desktop [data-route="store"]');return !!s;})()`);
await go('#/settings', 2000);
const dbl = await ev(`(async()=>{var s=${shadow};var legacy=document.getElementById('SMB');var orig=legacy.click;var calls=0;legacy.click=function(){calls++};try{var b=s.querySelector('.ua-desktop [data-switch="smb"]');b.click();await new Promise(r=>setTimeout(r,250));var ok=s.querySelector('.ua-confirm-sheet [data-ua-ok]');if(!ok)return {err:'no-sheet'};var label=ok.textContent;ok.click();var disabledNow=ok.disabled;await new Promise(r=>setTimeout(r,120));return {legacyClicks:calls,disabledImmediately:disabledNow,labelDuring:label};}finally{legacy.click=orig;}})()`);
const dblOk = dbl && !dbl.__err && dbl.legacyClicks === 1 && dbl.disabledImmediately === true;
rec('state', 'confirm fires the action exactly once and disables itself', !!dblOk, JSON.stringify(dbl));
await sleep(300); await key('Escape', 'Escape', 27); await sleep(250);
const focusBack = await ev(`(function(){var a=document.activeElement;while(a&&a.shadowRoot&&a.shadowRoot.activeElement)a=a.shadowRoot.activeElement;return a?(a.dataset&&a.dataset.switch)||(a.textContent||a.tagName).trim().slice(0,12):'none';})()`);
rec('keyboard', 'focus returns to the invoking switch after the sheet closes', focusBack === 'smb', 'focus=' + focusBack);
await sleep(300); await key('Escape', 'Escape', 27);
rec('state', 'switch state readable before interaction', /^(true|false)$/.test(String(await ev(`(function(){var s=${shadow}.querySelector('.ua-desktop [data-switch="smb"]');return s&&s.getAttribute('aria-checked');})()`))));

// ---------- 6. motion / theme / a11y ----------
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await sleep(300);
const anim = await ev(`(function(){var e=${shadow}.querySelector('.d-quick-item');return e?getComputedStyle(e).transitionDuration:'n/a';})()`);
rec('motion', 'reduce-motion shortens transitions', anim === '0s' || /prefers/.test(''), anim);
await send('Emulation.setEmulatedMedia', { features: [] });
await ev(`localStorage.setItem('ufi_apple_theme','dark');window.dispatchEvent(new Event('storage'));'ok'`);
await go('#/settings', 1200); await ev(`${shadow}.host&&window.UFIAppleUI.applyTheme();'ok'`); await sleep(500);
await shot('dark-settings');
const darkBg = await ev(`getComputedStyle(${shadow}.querySelector('.ua-desktop')).backgroundColor`);
rec('theme', 'dark theme applies on request', darkBg === 'rgb(0, 0, 0)', darkBg);
await ev(`localStorage.setItem('ufi_apple_theme','auto');window.UFIAppleUI.applyTheme();'ok'`);
const ariaLabels = await ev(`(function(){var s=${shadow};var miss=[];s.querySelectorAll('.ua-desktop .d-nav-item, .ua-mobile .tab').forEach(function(b){if(!b.getAttribute('aria-label')&&!(b.textContent||'').trim())miss.push(b.className);});return miss.length;})()`);
rec('a11y', 'icon+text nav buttons have accessible names', ariaLabels === 0);
const roleSwitch = await ev(`(function(){var s=${shadow}.querySelector('.switch');return s?s.getAttribute('role')+'/'+s.getAttribute('aria-checked'):'none';})()`);
rec('a11y', 'switch exposes role=switch + aria-checked', /switch\/(true|false)/.test(roleSwitch || ''), roleSwitch);

// ---------- 7. responsive breakpoints ----------
const bp = [];
for (const [w, h, expectDesktop] of [[1280, 800, true], [1024, 768, true], [820, 1180, true], [800, 900, true], [799, 900, false], [430, 932, false]]) {
  await vp(w, h); await go('#/wifi', 1500);
  const layout = await ev(`(function(){var s=${shadow};var d=s.querySelector('.ua-desktop'),m=s.querySelector('.ua-mobile');return d.getBoundingClientRect().width>0?'desktop':(m.getBoundingClientRect().width>0?'mobile':'none');})()`);
  const ok = expectDesktop ? layout === 'desktop' : layout === 'mobile';
  if (!ok) bp.push(w + '→' + layout);
  const overflowX = await ev(`document.documentElement.scrollWidth > ${w} + 2`);
  if (overflowX) bp.push(w + ':hscroll');
  const mountVisible = await ev(`(function(){var m=document.getElementById('ufiLegacyMount').firstElementChild;if(!m)return 'no-mount';var r=m.getBoundingClientRect();return r.width>0&&r.height>0?'visible':'invisible';})()`);
  if (mountVisible !== 'visible') bp.push(w + ':mount-' + mountVisible);
}
rec('responsive', '800px breakpoint + legacy mount visible at 6 widths', bp.length === 0, bp.join(', ') || '1280/1024/820/800 desktop · 799/430 mobile');

// ---------- 8. visual nits ----------
await vp(1440, 900); await go('#/overview', 2000);
const toast = await ev(`(function(){var t=document.querySelector('.ua-fixed-toast');if(!t)return {present:false};var r=t.getBoundingClientRect();var h=${shadow}.querySelector('.ua-desktop .d-head h1')||${shadow}.querySelector('.ua-mobile h1');var hr=h?h.getBoundingClientRect():null;var overlap=hr&&!(r.right<hr.left||r.left>hr.right||r.bottom<hr.top||r.top>hr.bottom);var first=document.activeElement;return {present:true,w:r.width.toFixed(0),x:r.left.toFixed(0),overlapsTitle:!!overlap,buttons:t.querySelectorAll('button').length};})()`);
rec('visual', 'weak-password notice sits top-right and does not cover the title', !toast.present || (!toast.overlapsTitle && toast.buttons >= 1), JSON.stringify(toast));
const version = await ev(`(function(){var f=${shadow}.querySelector('.d-footnote');return f?f.textContent.replace(/\\s+/g,' ').trim():'';})()`);
rec('visual', 'footer version matches build', /custom\.\d+/.test(version || ''), version);

rec('errors', 'no uncaught exceptions during audit', errs.length === 0, errs.slice(0, 3).join(' | '));
const fails = R.filter(r => !r.ok);
console.log(`\n${R.length - fails.length}/${R.length} passed · ${fails.length} failed`);
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(R, null, 2));
ws.close();
