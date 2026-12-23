import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire('/')('playwright'); const root = new URL('../docs', import.meta.url).pathname, out = process.argv[2];
const M = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url); fs.readFile(f, (e, d) => e ? (r.writeHead(404), r.end()) : (r.writeHead(200, { 'content-type': M[path.extname(f)] || 'text/plain' }), r.end(d))); }).listen(8123);
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 780 } }); const err = [];
p.on('pageerror', e => err.push(e.message)); p.on('console', m => m.type() === 'error' && err.push(m.text()));
const shot = n => p.screenshot({ path: `${out}/${n}.png` });
await p.goto('http://localhost:8123/'); await p.waitForTimeout(2500); await shot('1welcome');
await p.fill('#nm', 'נועה'); await p.click('[data-g=c]'); await p.click('[data-f=touc]'); await p.click('#w'); await p.waitForTimeout(500); await shot('2trails');
await p.click('[data-t=ban]'); await p.waitForTimeout(6000); await shot('3run');
const right = () => p.evaluate(() => { const g = __game.run; return g && !g.over && !g.gateDone && g.q ? g.q.ok : -1; });
let wrong = 1, t0 = Date.now(); while (Date.now() - t0 < 150000 && !await p.isVisible('.chests')) { const k = await right(); if (k >= 0) { await p.click(`#ans button:nth-child(${(wrong ? (k + 1) % 3 : k) + 1})`); await p.waitForFunction(() => __game.run?.gateDone, null, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(250); if (wrong) await shot('4wrong'); else if (!fs.existsSync(out + '/5ok.png')) await shot('5ok'); wrong = 0; } await p.waitForTimeout(150); }
await p.waitForTimeout(400); await shot('6chest'); await p.click('[data-i="1"]'); await p.waitForTimeout(300); await shot('7won'); await p.click('#hm');
await p.evaluate(() => { const s = __game.save; s.ban = 2000; ['fire', 'flags', 'tent', 'lamps', 'swing', 'pool', 'house', 'totem'].forEach(k => s.camp[k] = 1); ['jag', 'panda', 'croc', 'cham', 'drag'].forEach(k => s.friends[k] = 1); s.stage = 11; __game.goHome(); });
await p.waitForTimeout(1200); await shot('8home');
for (const k of ['map', 'friends', 'camp', 'album']) { await p.click(`[data-open=${k}]`); await p.waitForTimeout(700); await shot('9' + k); if (k === 'friends') { await p.evaluate(() => document.getElementById('card').scrollTop = 900); await shot('9friends2'); } await p.click('.x'); }
const bx = await p.locator('#parentBtn').boundingBox(); await p.mouse.move(bx.x + 20, bx.y + 20); await p.mouse.down(); await p.waitForTimeout(1200); await p.mouse.up(); await p.click('[data-ed=mul]'); await p.click('[data-q=none]'); await p.click('[data-n="3"]'); await p.click('[data-n="7"]');
await p.locator('[data-ed=mul]').scrollIntoViewIfNeeded(); await p.waitForTimeout(200); await shot('10topics'); console.log('mul 3,7:', await p.evaluate(() => document.querySelector('[data-top=mul]').parentElement.innerText));
for (const t of ['speed', 'score', 'stats']) { await p.click(`[data-tab=${t}]`); await shot('11' + t); } await p.click('.x');
const res = {}; for (const [i, st] of [5, 10, 15, 20, 25].entries()) { await p.evaluate(s => __game.start(s, 'adv'), st); await p.waitForTimeout(4500); await shot('12reg' + (i + 1)); }
await p.setViewportSize({ width: 1100, height: 640 }); await p.waitForTimeout(600); await shot('13wide'); await p.evaluate(() => __game.goHome()); await p.waitForTimeout(600); await shot('14widehome');
console.log('overflow', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 'calls', await p.evaluate(() => __game.W.ren.info.render.calls), 'errors', err); await b.close(); srv.close();
