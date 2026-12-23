import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
export const { chromium } = createRequire('/')('playwright'); const root = new URL('../docs', import.meta.url).pathname;
const M = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
export const serve = port => http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url); fs.readFile(f, (e, d) => e ? (r.writeHead(404), r.end()) : (r.writeHead(200, { 'content-type': M[path.extname(f)] || 'text/plain' }), r.end(d))); }).listen(port);
