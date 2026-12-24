// Zero-dep static server with /api reverse proxy to the F50 over adb forward.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.argv[2] || '/tmp/ufi-apk/www2';
const PORT = Number(process.argv[3] || 8766);
// API target: device over adb forward (default) or over LAN (API_HOST=192.168.0.1)
const API = { host: process.env.API_HOST || '127.0.0.1', port: Number(process.env.API_PORT || 2333) };
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.txt': 'text/plain', '.md': 'text/plain', '.woff2': 'font/woff2' };

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname.startsWith('/api/')) {
    const preq = http.request({ ...API, method: req.method, path: req.url, headers: { ...req.headers, host: `${API.host}:${API.port}` } }, pres => {
      res.writeHead(pres.statusCode, pres.headers); pres.pipe(res);
    });
    preq.on('error', e => { res.writeHead(502); res.end(JSON.stringify({ error: e.message })); });
    req.pipe(preq);
    return;
  }
  let p = decodeURIComponent(url.pathname);
  if (p === '/' || p === '') p = '/index.html';
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
  fs.readFile(file, (e, buf) => {
    if (e) { res.writeHead(404); res.end('404 ' + p); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(buf);
  });
}).listen(PORT, '127.0.0.1', () => console.log(`verify server http://127.0.0.1:${PORT} root=${ROOT}`));
