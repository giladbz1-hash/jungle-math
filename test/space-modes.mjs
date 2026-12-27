// כיתות אחרות, היגוי בלי כפתורים, מסך רחב, כל הכוכבים ומשחק בלי אינטרנט: node test/space-modes.mjs <תיקייה>
import assert from 'assert'; import { serve, chromium } from './serve.mjs';
const out = process.argv[2], srv = serve(8127), b = await chromium.launch(), err = [];
async function open(w, h) { const c = await b.newContext({ viewport: { width: w, height: h } }), p = await c.newPage(); p.on('pageerror', e => err.push(e.message)); await p.goto('http://localhost:8127/space/index.html'); await p.waitForTimeout(700); await p.click('#w'); await p.waitForTimeout(300); await p.click('#bk'); return [p, c]; }
const ready = p => p.waitForFunction(() => { const r = __game.run; return r && !r.gateDone && !(r.hold > 0) && r.q; }, null, { timeout: 15000 });
const grade = (p, g) => p.evaluate(async g => { const { applyGrade } = await import('/space/js/learn.js'); __game.cfg.mine = {}; applyGrade(__game.cfg, g); }, g);
async function kinds() {                                              // גן וכיתה ה
  const [p, c] = await open(390, 780);
  for (const g of ['g', 'e']) { await grade(p, g); await p.evaluate(() => __game.start(3)); await p.waitForTimeout(1500); await p.screenshot({ path: `${out}/m-${g}-talk.png` }); const seen = new Set(); for (let i = 0; i < 25 && seen.size < (g === 'g' ? 2 : 3); i++) { await p.evaluate(g => __game.start(g === 'g' ? 8 : 9), g); const t = await p.evaluate(() => __game.run.q.type); if (!seen.has(t)) { seen.add(t); await p.waitForTimeout(500); await p.screenshot({ path: `${out}/m-${g}-${t}.png` }); } } console.log(g, [...seen]); }
  // מי שקורא אנגלית: הרמקול קורא את כל התשובות, ושום דבר לא נקרא לבד
  await p.evaluate(() => { __game.cfg.types = { say: true }; window.__glow = new Set(); new MutationObserver(() => document.querySelectorAll('#ans .on').forEach(b => __glow.add([...b.parentNode.children].indexOf(b)))).observe(document.getElementById('ans'), { subtree: true, attributes: true }); __game.start(9); });
  await p.waitForTimeout(900); assert.equal(await p.evaluate(() => __glow.size), 0); await p.click('#say'); await p.waitForFunction(() => __glow.size === 3, null, { timeout: 15000 });
  await c.close();
}
async function steer() {                                              // עצירה לפני השער ובחירה בחיצים, ואז טיסה בלי עצירה
  const [p, c] = await open(1100, 640); await p.evaluate(() => { Object.assign(__game.cfg, { speed: 10, think: 5, types: { hear: true }, obst: 0 }); __game.start(0); });
  await p.waitForFunction(() => __game.run.held, null, { timeout: 15000 }); await p.screenshot({ path: `${out}/m-held.png` }); const st = await p.evaluate(() => ({ ok: __game.run.q.ok, lane: __game.run.lane })); if (st.ok === 1) await p.keyboard.press('ArrowUp'); else await p.keyboard.press(st.ok ? 'ArrowRight' : 'ArrowLeft'); await p.waitForFunction(() => __game.run.right === 1, null, { timeout: 15000 });
  await p.evaluate(() => { __game.cfg.wait = false; __game.start(0); }); const s = await p.evaluate(() => { const ok = __game.run.q.ok; __game.lane(ok === 1 ? 0 : 1); return ok; }); await p.waitForFunction(() => __game.run.gateDone, null, { timeout: 20000 }); assert.equal(await p.evaluate(() => __game.run.right), 0); await ready(p); await p.evaluate(() => { const r = __game.run, t = r.q.ok; while (r.lane !== t) __game.lane(r.lane + Math.sign(t - r.lane)); }); await p.waitForFunction(() => __game.run.right === 1, null, { timeout: 20000 });
  await p.evaluate(() => { __game.cfg.lives = 3; __game.cfg.wait = true; __game.start(0); __game.run.lives = 1; }); const w = await p.evaluate(() => (__game.run.q.ok + 1) % 3); await p.waitForTimeout(200); await p.keyboard.press(String(w + 1)); await p.waitForSelector('#ag', { timeout: 6000 });
  await p.evaluate(() => __game.goHome()); await p.waitForTimeout(400); await p.screenshot({ path: `${out}/m-widehome.png` }); await c.close();
}
async function planets() { const [p, c] = await open(390, 780); await p.evaluate(() => { __game.cfg.speed = 8; __game.cfg.obst = 2; __game.cfg.wait = false; __game.cfg.think = 30; }); for (let i = 1; i < 8; i++) { await p.evaluate(i => __game.start(i * 4), i); await p.waitForTimeout(4200); await p.screenshot({ path: `${out}/m-planet${i}.png` }); } await c.close(); }
async function offline() {
  const [p, c] = await open(390, 780); await p.waitForFunction(async () => (await caches.keys()).some(k => k.startsWith('space-english-')) && navigator.serviceWorker.controller, null, { timeout: 20000 }); await c.setOffline(true); await p.reload(); await p.waitForTimeout(900); await p.click('#play'); await p.click('[data-hear="0"]'); await p.click('#fly'); await p.waitForTimeout(800); assert(await p.evaluate(async () => __game.run.q && (await fetch('voice/en.mp3')).ok)); console.log('offline ok'); await c.close();
}
await Promise.all([kinds(), steer(), planets(), offline()]); console.log('errors', err); assert.deepEqual(err, []); await b.close(); srv.close();
