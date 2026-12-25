// הסתרה והחזרה של פריט במחנה
import { serve, chromium } from './serve.mjs'; import assert from 'assert'; const s = serve(8129), out = process.argv[2], b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 780 }, serviceWorkers: 'block' }), err = []; p.on('pageerror', e => err.push(e.message));
await p.goto('http://localhost:8129/'); await p.waitForTimeout(800); await p.click('[data-g=c]'); await p.click('#w'); await p.waitForTimeout(200); await p.click('#bk');
await p.evaluate(() => { const v = __game.save; v.ban = 300; delete v.off; v.off = {}; v.camp = { swing: 1 }; v.friends.touc = v.friends.sloth = 1; __game.goHome(); });
const st = () => p.evaluate(() => [!!__game.W.things.fire, !!__game.save.camp.fire, __game.save.ban]);
await p.click('[data-open=camp]'); await p.click('[data-c=fire]'); assert.deepEqual(await st(), [true, true, 240]);
await p.click('[data-open=camp]'); await p.click('[data-off=fire]'); assert.deepEqual(await st(), [false, true, 240]); await p.click('[data-off=swing]'); await p.waitForTimeout(300); await p.locator('[data-off=fire]').scrollIntoViewIfNeeded(); await p.screenshot({ path: out + '/hide.png' });
await p.click('.x'); await p.waitForTimeout(6000); assert(await p.evaluate(() => __game.pals().every(q => !q.userData.ai.go))); await p.reload(); await p.waitForTimeout(900); assert.deepEqual(await st(), [false, true, 240]);
await p.click('[data-open=camp]'); await p.click('[data-off=fire]'); assert.deepEqual(await st(), [true, true, 240]); console.log('hide ok', err); assert(!err.length); await b.close(); s.close();
