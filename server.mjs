/*
  Локальный сервер для настройки сайта (не обязателен для просмотра).
  Запуск:  node server.mjs . 4175   →   http://127.0.0.1:4175/
  Что делает:
    - отдаёт файлы сайта;
    - POST /api/custom  → пишет custom-settings.json (все сохранения из окна «Настройка»);
    - POST /api/base    → пишет base.js (базовый вид сайта: применяется сразу при открытии).
  На обычном хостинге сервер не нужен: положите файлы custom-settings.json и base.js рядом с index.html.
*/
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(process.argv[2] || '.');
const PORT = +process.argv[3] || 4175;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.mp4': 'video/mp4' };

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', c => { body += c; if (body.length > 5e6) req.destroy(); });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  if (req.method === 'POST' && (u.pathname === '/api/custom' || u.pathname === '/api/base')) {
    try {
      const data = JSON.parse(await readBody(req));
      const isBase = u.pathname === '/api/base';
      const text = isBase
        ? 'window.SITE_BASE = ' + JSON.stringify(data, null, 2) + ';\n'
        : JSON.stringify(data, null, 2) + '\n';
      fs.writeFileSync(path.join(ROOT, isBase ? 'base.js' : 'custom-settings.json'), text);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end('{"ok":true}');
    } catch (e) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end('{"ok":false}');
    }
    return;
  }
  let p = decodeURIComponent(u.pathname);
  if (p === '/') p = '/index.html';
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('not found'); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(buf);
  });
});
server.listen(PORT, '127.0.0.1', () => console.log('listening ' + PORT));
