import { serve, chromium } from './serve.mjs'; import assert from 'assert'; const s = serve(8126), b = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] });
// בלי קול עברי, עם קול עברי (ההקלטה קודמת), וכשההקלטה לא נטענת (גיבוי לקול המכשיר). מודדים את הקול שיוצא בפועל
for (const kind of ['none', 'good', 'broken']) {
  const p = await b.newPage({ serviceWorkers: 'block' }), err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(k => {
    window.spoken = []; const syn = { speaking: false, pending: false, getVoices: () => k === 'none' ? [] : [{ lang: 'he-IL' }], resume() {}, cancel() {}, speak(u) { spoken.push(u.text); if (k === 'broken') setTimeout(() => u.onstart?.(), 50); } };
    Object.defineProperty(window, 'speechSynthesis', { value: syn }); window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } set voice(v) {} };
    window.clipN = 0; window.peak = 0; const st = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { clipN++; const an = this.context.createAnalyser(); this.connect(an); const d = new Float32Array(2048); const t = setInterval(() => { an.getFloatTimeDomainData(d); for (const v of d) peak = Math.max(peak, Math.abs(v)); }, 30); setTimeout(() => clearInterval(t), 6000); return st.apply(this, a); };
  }, kind);
  if (kind === 'broken') await p.route('**/voice/*', q => q.abort());
  await p.goto('http://localhost:8126/'); await p.waitForTimeout(1200); await p.click('[data-g=a]'); await p.click('#w'); await p.click('[data-t=ban]'); await p.waitForTimeout(4500);
  const auto = await p.evaluate(() => [clipN, +peak.toFixed(2), spoken.length, __game.run.q.say]); await p.evaluate(() => { clipN = 0; spoken = []; }); await p.click('#say'); await p.waitForTimeout(1800); const btn = await p.evaluate(() => [clipN, spoken.length]);
  console.log(kind, 'auto', JSON.stringify(auto), 'button', btn, err); assert(!err.length); if (kind === 'broken') assert(auto[0] === 0 && auto[2] >= 1 && btn[1] === 1); else { assert(auto[0] >= 1 && auto[1] > .2 && btn[0] >= 1); }
  await p.close();
}
await b.close(); s.close();
