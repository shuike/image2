import { createServer } from 'http';
import { readFile } from 'fs/promises';
import { join, extname } from 'path';

const API = 'https://code.skit.vip/v1/images/generations';
const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.png': 'image/png', '.ico': 'image/x-icon' };
const dir = new URL('.', import.meta.url).pathname;

createServer(async (req, res) => {
  // ✅ 解析URL，分离路径和查询参数
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;
  
  if (req.method === 'POST' && pathname === '/api/generate') {
    let body = '';
    for await (const chunk of req) body += chunk;
    const parsed = JSON.parse(body);
    const apikey = parsed.apikey; delete parsed.apikey;
    const headers = { 'Content-Type': 'application/json' };
    if (apikey) headers['Authorization'] = 'Bearer ' + apikey;
    try {
      const r = await fetch(API, { method: 'POST', headers, body: JSON.stringify(parsed) });
      res.writeHead(r.status, { 'Content-Type': 'application/json' });
      res.end(await r.text());
    } catch (e) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: e.message }));
    }
    return;
  }
  
  // ✅ 静态文件处理：根路径（无论有无参数）都返回 index.html
  const file = join(dir, pathname === '/' ? 'index.html' : pathname);
  try {
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': MIME[extname(file)] || 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404); res.end('Not found');
  }
}).listen(8579, () => console.log('http://localhost:8579'));