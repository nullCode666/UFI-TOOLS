// Minimal CDP driver over Node 22 global WebSocket. Usage: node cdp.mjs <port> <outDir>
import fs from 'node:fs';
const PORT = process.argv[2] || '9333';
const OUT = process.argv[3] || '/tmp/ufi-apk/shots2';
fs.mkdirSync(OUT, { recursive: true });
const BASE = 'http://127.0.0.1:8766/';

const sleep = ms => new Promise(r => setTimeout(r, ms));
const tabs = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
const page = tabs.find(t => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pending = new Map(); const logs = [];
ws.onmessage = ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  else if (m.method === 'Runtime.consoleAPICalled') logs.push(`[console.${m.params.type}] ` + m.params.args.map(a => a.value ?? a.description ?? '').join(' '));
  else if (m.method === 'Runtime.exceptionThrown') logs.push('[exception] ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
  else if (m.method === 'Log.entryAdded') logs.push(`[log.${m.params.entry.level}] ${m.params.entry.text}`);
};
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const evalJs = async expr => {
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  return r.result?.result?.value ?? r.result?.exceptionDetails?.exception?.description ?? r;
};
const shot = async name => {
  const r = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(`${OUT}/${name}.png`, Buffer.from(r.result.data, 'base64'));
  console.log('  shot', name);
};
const goto = async (hash, wait = 2500) => {
  await evalJs(`location.hash=${JSON.stringify(hash)}; 'ok'`);
  await sleep(wait);
};

await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: BASE });
await sleep(3500);
console.log('title:', await evalJs('document.title'));

// Login: factory password 'admin' through the light-DOM form.
await evalJs(`(function(){ var m=document.getElementById('tokenModal'); if(m){ m.style.display=''; m.style.opacity='1'; } var p=document.getElementById('PWDINPUT'); if(p){ p.value='admin'; } var c=document.getElementById('LOGIN_CONFIRM'); if(c) c.click(); return 'submitted'; })()`);
await sleep(4500);
console.log('auth:', await evalJs(`(function(){ var a=document.getElementById('AUTH_STATUS'); return a ? (a.dataset.state+' '+a.textContent.trim()) : 'no AUTH_STATUS'; })()`));

await shot('01-overview');
console.log('logo centering:', await evalJs(`(function(){ var h=document.getElementById('ufiAppleApp').shadowRoot; var b=h.querySelector('.d-logo'), i=h.querySelector('.d-logo .icon'); if(!b||!i) return 'missing'; var rb=b.getBoundingClientRect(), ri=i.getBoundingClientRect(); return 'box '+rb.width.toFixed(0)+'x'+rb.height.toFixed(0)+' icon '+ri.width.toFixed(0)+'x'+ri.height.toFixed(0)+' offset '+((ri.left-rb.left)+(ri.right-ri.left)/2-rb.width/2).toFixed(1)+','+((ri.top-rb.top)+(ri.bottom-ri.top)/2-rb.height/2).toFixed(1)+' display='+getComputedStyle(b).display+' vb='+i.getAttribute('viewBox'); })()`));

await goto('#/device', 2000); await shot('02-device');
await goto('#/sms', 3500); await shot('03-sms');
console.log('sms adopted:', await evalJs(`(function(){ var m=document.getElementById('ufiLegacyMount'); return m.children.length+' child; embedded='+(m.querySelector('.ua-embedded')?m.querySelector('.ua-embedded').id:'none')+' inSlot='+(document.getElementById('ufiAppleApp').shadowRoot.querySelector('.ua-legacy-slot slot')?'slot-present':'no-slot'); })()`));
await goto('#/at', 3500); await shot('04-at');
console.log('at adopted:', await evalJs(`(function(){ var m=document.getElementById('ufiLegacyMount'); return m.children.length+' child; embedded='+(m.querySelector('.ua-embedded')?m.querySelector('.ua-embedded').id:'none'); })()`));
await goto('#/wifi', 3500); await shot('05-wifi');
await goto('#/cellular', 1500); await shot('06-cellular');
console.log('cellular state:', await evalJs(`(function(){ var h=document.getElementById('ufiAppleApp').shadowRoot; var s=h.querySelector('[data-bind=toggleState]'); return s?s.textContent:'missing'; })()`));
await goto('#/tasks', 3500); await shot('07-tasks');
await goto('#/overview', 1500);
console.log('after back, mount empty:', await evalJs(`document.getElementById('ufiLegacyMount').children.length + ' children; ATModal parent=' + (document.getElementById('ATModal').parentElement.className||document.getElementById('ATModal').parentElement.id||'?') + ' display=' + document.getElementById('ATModal').style.display`));

// mobile
await send('Emulation.setDeviceMetricsOverride', { width: 430, height: 932, deviceScaleFactor: 2, mobile: true });
await goto('#/sms', 3500); await shot('08-mobile-sms');
await goto('#/at', 3500); await shot('09-mobile-at');

console.log('\n--- console/log ---'); logs.slice(-40).forEach(l => console.log(l));
ws.close();
