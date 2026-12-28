/* Local / self-hosted server: serves public/ and the same API the Vercel function uses.
   npm start  ->  http://localhost:3000 */
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { handler } = require('./lib/api');

const PUB = path.join(__dirname, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json' };
const HEADERS = JSON.parse(fs.readFileSync(path.join(__dirname, 'vercel.json'), 'utf8')).headers[0].headers;

const server = http.createServer((req, res) => {
  for (const h of HEADERS) res.setHeader(h.key, h.value);
  if (req.url.startsWith('/api/')) return handler(req, res);
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/' || !path.extname(p)) p = '/index.html';
  const file = path.normalize(path.join(PUB, p));
  if (!file.startsWith(PUB)) { res.statusCode = 403; return res.end(); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.statusCode = 404; return res.end('Not found'); }
    res.setHeader('Content-Type', TYPES[path.extname(file)] || 'application/octet-stream');
    res.end(buf);
  });
});
const port = Number(process.env.PORT || 3000);
server.listen(port, () => console.log(`Java class portal running at http://localhost:${port}`));
