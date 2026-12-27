// משחק אמיתי בדפדפן: node test/space-play.mjs <תיקיית צילומים>
import assert from 'assert'; import { serve, chromium } from './serve.mjs';
const out = process.argv[2], srv = serve(8126), b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 390, height: 780 } }), err = [];
p.on('pageerror', e => err.push(e.message)); p.on('console', m => m.type() === 'error' && err.push(m.text())); const shot = n => p.screenshot({ path: `${out}/${n}.png` }), G = f => p.evaluate(f);
await p.goto('http://localhost:8126/space/index.html'); await p.waitForTimeout(1200); await shot('01welcome');
await p.fill('#nm', 'נועה'); await p.click('[data-w=f]'); await p.click('[data-g=c]'); await p.click('#w'); await p.waitForTimeout(400); await p.click('[data-hear="0"]'); await p.waitForTimeout(200); await shot('02brief');
/** עונה על שאלות עד סוף הטיסה. wrong = בכמה שאלות לטעות קודם */
async function fly(tag, wrong = 0, ms = 75000) {
  const seen = new Set(), t0 = Date.now();
  while (Date.now() - t0 < ms && !await p.isVisible('.stars')) {
    const q = await G(() => { const r = __game.run; return r && !r.over && !r.gateDone && !r.done && !(r.hold > 0) && r.q ? { ok: r.q.ok, type: r.q.type, tune: !!r.q.opts[0].tune, n: r.asked } : null; });
    if (q) { const at = i => p.locator('#ans button').nth(i).click({ timeout: 3000 }).catch(() => {}), go = async i => { await at(i); if (q.tune) { await p.waitForTimeout(120); if (!seen.has('tune' + tag)) { seen.add('tune' + tag); await shot(tag + '-tuned'); } await at(i); } };
      if (!seen.has(q.type)) { seen.add(q.type); await p.waitForTimeout(900); await shot(`${tag}-${q.type}`); }
      if (wrong) { wrong--; await go((q.ok + 1) % 3); await p.waitForTimeout(300); assert(await G(() => __game.run.slip && !__game.run.done), 'טעות נרשמה'); await shot(tag + '-wrong'); }
      await go(q.ok); await p.waitForFunction(() => !__game.run || __game.run.gateDone || __game.run.over, null, { timeout: 15000 }); if (!seen.has('ok')) { seen.add('ok'); await p.waitForTimeout(150); await shot(tag + '-ok'); } }
    await p.waitForTimeout(80);
  }
  await p.waitForTimeout(400); assert(await p.isVisible('.stars'), tag + ' הסתיימה'); await shot(tag + '-won'); return [...seen];
}
await G(() => { __game.cfg.speed = 10; __game.cfg.think = 5; __game.cfg.goal = 5; }); await p.click('#fly'); console.log('station', await fly('03', 1)); assert.equal(await G(() => __game.save.stage), 1);
await G(() => { __game.save.up.shield = 2; __game.save.up.radar = 1; __game.save.up.magnet = 1; __game.start(3); }); await p.waitForTimeout(500); await p.click('#radar'); assert.equal(await G(() => __game.run.gone.size), 1); await p.click('#heb'); await shot('04-help'); console.log('talk', await fly('04', 1)); assert.equal(await G(() => __game.save.crew.hello), 1);
await G(() => { const s = __game.save; ['help', 'class', 'play', 'food'].forEach(k => s.crew[k] = 1); s.gems = 5000; s.stage = 9; __game.goHome(); }); await p.waitForTimeout(700); await shot('05home');
for (const k of ['map', 'crew', 'log']) { await p.click(`[data-open=${k}]`); await p.waitForTimeout(500); await shot('06' + k); await p.click('.x'); }
await p.click('[data-open=shop]'); for (const k of ['engine', 'engine', 'engine', 'shield', 'radar']) await p.click(`[data-up=${k}]`); await p.waitForTimeout(300); await shot('07up'); for (const [t, id] of [['hull', 'falcon'], ['paint', 'grape'], ['flame', 'rainbow'], ['top', 'crown']]) { await p.click(`[data-tab=${t}]`); await p.click(`[data-w=${id}]`); await p.waitForTimeout(250); await shot('07' + t); } await p.click('.x'); await p.waitForTimeout(500); await shot('08home');
const bx = await p.locator('#parentBtn').boundingBox(); await p.mouse.move(bx.x + 20, bx.y + 20); await p.mouse.down(); await p.waitForTimeout(1200); await p.mouse.up(); await p.click('[data-ed=class]'); await p.click('[data-i="2"]'); assert.equal(await G(() => __game.cfg.off.backpack), 1); await p.locator('[data-ed=class]').scrollIntoViewIfNeeded(); await shot('09topics');
await p.fill('#oe', '<b>volcano'); await p.fill('#oh', 'הר געש'); await p.click('#oa'); assert.equal(await G(() => __game.cfg.own.length), 1); assert.equal(await p.locator('.ownl b b').count(), 0); await p.locator('.ownl').scrollIntoViewIfNeeded(); await shot('09own'); for (const t of ['learn', 'game', 'stats']) { await p.click(`[data-tab=${t}]`); await shot('10' + t); } await p.click('.x');
console.log('overflow', await G(() => document.documentElement.scrollWidth - innerWidth), 'errors', err); assert.deepEqual(err, []); await b.close(); srv.close();
