// מצלם את השוטים פריים אחרי פריים עם שעון מדומה. שימוש: node promo/record.mjs <פלט> [--still] [מזהה ...]
import { serve, chromium } from '../test/serve.mjs'; import fs from 'fs'; import { SHOTS } from './shots.mjs';
const [out, ...rest] = process.argv.slice(2), still = rest.includes('--still'), only = rest.filter(a => a[0] !== '-'), FPS = 30, PORT = 8200 + process.pid % 500, W = 432, H = 768, TOP = 132, SC = 2.5;
const list = SHOTS.filter(s => !only.length || only.some(o => s.id.startsWith(o))), srv = serve(PORT); fs.mkdirSync(out, { recursive: true });
const clock = seed => {
  let vt = 0, id = 1, raf = [], tm = new Map(), an = new Map(), s = seed; const cs = CSS;
  performance.now = () => vt; Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  window.requestAnimationFrame = f => { raf.push(f); return id++; }; window.setTimeout = (f, d = 0, ...a) => { tm.set(id, [vt + d, () => f(...a)]); return id++; }; window.clearTimeout = i => tm.delete(i); window.setInterval = () => 0;
  window.__snd = []; window.__vt = () => vt;
  const anim = () => { for (const a of document.getAnimations()) { if (!an.has(a)) { an.set(a, vt); a.pause(); } const t = vt - an.get(a), e = a.effect.getComputedTiming().endTime; t >= e && isFinite(e) ? a.finish() : a.currentTime = t; } };
  window.__tick = ms => { vt += ms; for (const [i, [t, f]] of [...tm]) if (t <= vt) { tm.delete(i); f(); } const q = raf; raf = []; q.forEach(f => f(vt)); anim(); };
};
const audio = `const L=(n,x)=>window.__snd.push([window.__vt()/1000,n,x]);export const unlock=()=>{},setSound=()=>{},hush=()=>{},onVoiceFail=()=>{},warmVoice=()=>{},speak=()=>{};export const sfx=n=>L(n);`;
const host = s => `<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><style>
@font-face{font-family:P;font-weight:800;src:url(/fonts/hebrew-800.woff2);unicode-range:U+0590-05FF}@font-face{font-family:P;font-weight:800;src:url(/fonts/latin-800.woff2);unicode-range:U+0-FF,U+2000-206F}@font-face{font-family:P;font-weight:600;src:url(/fonts/hebrew-600.woff2);unicode-range:U+0590-05FF}@font-face{font-family:P;font-weight:600;src:url(/fonts/latin-600.woff2);unicode-range:U+0-FF,U+2000-206F}
*{box-sizing:border-box;margin:0}body{width:${W}px;height:${H}px;overflow:hidden;background:${s.col || '#0e4a3a'};font:800 33px/1.12 P;color:#fff8e6}
iframe{position:absolute;border:0;left:0;width:${W}px;${s.full ? `top:0;height:${H}px` : `top:${TOP}px;height:${H - TOP}px;border-radius:30px 30px 0 0`}${s.zoom ? `;width:${W / s.zoom}px;height:${(H - TOP) / s.zoom}px;transform:scale(${s.zoom});transform-origin:0 0;border-radius:48px 48px 0 0` : ''}}
#cap{position:absolute;inset:0 14px auto;height:${TOP}px;display:grid;place-items:center;text-align:center}#cap>div{animation:in .38s cubic-bezier(.2,1.5,.4,1) both}#cap b{color:#ffd23a;font-size:1.12em}
@keyframes in{from{opacity:0;transform:translateY(16px) scale(.86)}}
#ti{position:absolute;inset:${s.sub ? '64px' : '92px'} 10px auto;text-align:center;font-size:${s.sub ? 84 : 47}px;line-height:1.02;text-shadow:${[[4, 0], [-4, 0], [0, 4], [0, -4], [3, 3], [-3, 3], [3, -3], [-3, -3], [0, 9]].map(([x, y]) => `${x}px ${y}px 0 #0e4a3a`).join()}}#ti div{animation:in .45s cubic-bezier(.2,1.6,.4,1) both}#ti div:nth-child(1){font-size:${s.sub ? '1em' : '1.35em'};color:${s.sub ? '#fff8e6' : '#ffd23a'}}#ti div:nth-child(2){animation-delay:.18s;color:${s.sub ? '#ffd23a' : '#fff8e6'}}
#su{position:absolute;inset:auto 34px 62px;background:#e8364f;border-radius:26px;box-shadow:0 7px 0 #96182c;text-align:center;font-size:31px;padding:15px 8px 17px;animation:in .4s 1.35s cubic-bezier(.2,1.6,.4,1) both}#cr{position:absolute;inset:auto 10px 14px;text-align:center;font:600 11px/1.3 P;text-shadow:0 1px 3px #000}
#fg{position:absolute;width:62px;height:62px;margin:-31px;border-radius:50%;background:#fff8e666;border:5px solid #fff8e6;box-shadow:0 2px 10px #0006;opacity:0}</style>
<iframe id="g" src="/"></iframe>${s.cap ? `<div id="cap"><div>${s.cap}</div></div>` : ''}${s.title ? `<div id="ti">${s.title.map(t => `<div>${t}</div>`).join('')}</div>` : ''}${s.sub ? `<div id="su">${s.sub}</div>` : ''}${s.credit ? `<div id="cr">${s.credit}</div>` : ''}<div id="fg"></div>`;
// רץ בתוך המשחק: מכין את המצב לשוט
const setup = async s => {
  const g = window.__game, { save, cfg, W } = g, Q = await import('/js/questions.js'), own = a => Object.fromEntries((a || []).map(k => [k, 1]));
  save.ready = true; save.name = ''; save.friend = s.friend; save.friends = own(s.friends || [s.friend]); save.friends[s.friend] = 1; save.wear = { ...s.wear }; save.ban = s.ban ?? 640; save.stage = s.stage ?? 12; g.WEAR.forEach(w => { if (s.mode === 'closet') save.items[w.id] = 1; }); [1, 4, 7, 9, 12].forEach(i => save.album[i] = 1);
  const grow = s.camp === 'grow'; save.camp = own(grow ? [] : s.camp || ['fire', 'tent', 'flags']);
  Q.applyGrade(cfg, s.grade || 'c'); Object.assign(cfg, { wait: false, voice: false, missing: false, sumMax: 0, lives: 0, obst: s.trail === 'adv' ? 2 : 0, goal: s.mode === 'won' ? 5 : 12, speed: s.speed || 6, think: s.think || 7, auto: false });
  if (s.topics) for (const t in cfg.topics) { const n = s.topics[t]; cfg.topics[t].on = t in s.topics; if (n) cfg.topics[t].nums = n; }
  document.getElementById('sheet').hidden = true; g.goHome();
  const st = document.createElement('style'); st.textContent = (s.mode === 'camp' ? '#home{display:none!important}' : '') + (s.hud === 0 ? '#hud{display:none!important}' : '') + '#pauseBtn{visibility:hidden}::-webkit-scrollbar{display:none}'; document.head.append(st);
  if (s.mode === 'camp') { const p = s.path[0]; g.camTo = p; g.goHome(); }
  if (s.mode === 'run') g.start(s.stage, s.trail);
  if (s.mode === 'won' || s.mode === 'meet') { { let n = 0; const R = Math.random; Math.random = () => R() * .55; } g.start(s.stage, 'chest'); Object.assign(g.run, { right: 12, asked: 12, top: 9, ban: 74 }); g.won(g.run); if (s.mode === 'meet') { document.querySelector('[data-i="0"]').click(); document.querySelector('[data-i="1"]').click(); document.querySelector('#nx').click(); } }
  if (s.mode === 'friends') document.querySelector('[data-open=friends]').click(); if (s.mode === 'closet') g.closet('hat');
  if (s.mode === 'camp') { const play = g.CAMP.filter(c => c.play && (grow || save.camp[c.id])); g.pals().forEach((p, i) => { const c = s.play ? g.CAMP.find(c => c.id === s.play[i]) : play[(i * 2) % play.length], a = p.userData.ai; if (s.party) { a.left = 99; a.m = i % 2 ? 'wave' : 'cheer'; } else if (c) { a.go = a.at = c.id; a.m = 'wait'; a.left = 99; } }); if (s.party) g.pals().forEach((p, i) => { p.position.set([-2.1, 2.1, -1.1, 1.15, 0][i], 0, [1.2, 1.2, -.2, -.2, -1.2][i]); }); }
};
// כל פריים: טייס אוטומטי, בניית המחנה, הקשות
const act = ([s, t, dt]) => {
  const g = window.__game, { save, W } = g, r = g.run, key = k => dispatchEvent(new KeyboardEvent('keydown', { key: k }));
  if (s.put && t >= 0 && !window.__put) { window.__put = 1; W.items.slice().forEach(W.kill); r.next = 99; r.lane = 1; r.px = 0; s.put.forEach(a => W.spawn(...a)); }
  if (s.mode === 'run' && s.auto && r && !r.hold) {
    if (s.force && t > -4) W.items.forEach(e => { if (e.type === 'plant' && e.o.position.z < -30) W.kill(e); });
    const near = W.items.filter(e => e.o.position.z < -.6 && e.o.position.z > -22).sort((a, b) => b.o.position.z - a.o.position.z), bad = near.find(e => e.type !== 'banana' && e.lane === r.lane), z = bad ? -bad.o.position.z / Math.max(r.v, 1) : 9, ban = near.find(e => (s.force ? e.type === 'log' : e.type === 'banana') && e.o.position.z < -5);
    if (bad?.type === 'plant' && z < .7) key(r.lane ? 'ArrowLeft' : 'ArrowRight'); else if (bad?.type === 'log' && z < .27) key('ArrowUp'); else if (ban && ban.lane !== r.lane && z > .5 && !near.some(e => e.type === 'plant' && e.lane === ban.lane && e.o.position.z > ban.o.position.z) && !W.items.some(e => e.type === 'plant' && e.lane === ban.lane && Math.abs(e.o.position.z) < 1.8)) key(ban.lane < r.lane ? 'ArrowLeft' : 'ArrowRight');
  }
  if (s.mode === 'camp') {
    const [a, b, t0, t1] = s.path, u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0))); g.camTo = a + (b - a) * u;
    if (s.camp === 'grow') { const add = g.CAMP.filter(c => !save.camp[c.id] && c.id !== 'train' && (c.x < g.camTo + 2.2 || c.id === 'flags' && g.camTo > -4)); if (add.length && t - (window.__la ?? -9) > .22) { window.__la = t; const c = add.sort((x, y) => x.x - y.x)[0]; save.camp[c.id] = 1; const old = {}; for (const k in W.things) old[k] = W.things[k].userData.pop; W.buildCamp(g.CAMP.filter(q => save.camp[q.id])); for (const k in old) if (old[k] > 0) W.things[k].userData.pop = old[k]; W.things[c.id].userData.pop = 1; W.burst(c.x, 2, .5, 26); window.__snd.push([window.__vt() / 1000, 'open']); } }
    g.pals().forEach(p => { const d = p.userData.ai; if (d.m === 'wait') { p.visible = !!save.camp[d.go]; if (p.visible) { d.m = 'play'; d.left = 99; } } });
    if (s.party && !window.__p1 && t > .15) { window.__p1 = 1; W.burst(-1.6, 3.2, 1, 50); W.burst(1.6, 3.2, 1, 50); window.__snd.push([window.__vt() / 1000, 'win']); }
  }
  if (s.mode === 'friends') document.getElementById('card').scrollTop = Math.max(0, t - .5) * 330;
  return s.answers ? r?.q?.ok : 0;
};
const rect = sel => { const e = document.querySelector(sel); if (!e) return null; const c = document.getElementById('card'), b0 = e.getBoundingClientRect(); if (b0.bottom > innerHeight - 14 && c?.contains(e)) c.scrollTop += b0.bottom - innerHeight + 60; const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; };
async function shot(b, s, i) {
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: SC, serviceWorkers: 'block' }), p = await c.newPage(), dir = `${out}/${s.id}`; fs.mkdirSync(dir, { recursive: true }); p.on('pageerror', e => console.log(s.id, 'ERR', e.message));
  await p.addInitScript(clock, 1000 + i * 77 + (s.seed || 0)); await p.route('**/js/audio.js', q => q.fulfill({ contentType: 'text/javascript', body: audio })); await p.route('**/host', q => q.fulfill({ contentType: 'text/html', body: host(s) }));
  await p.goto(`http://localhost:${PORT}/host`); const f = p.frames()[1] || await p.waitForEvent('frameattached'); for (let k = 0; k < 200 && !await f.evaluate(() => !!window.__game); k++) await new Promise(r => setTimeout(r, 50));
  await p.evaluate(() => document.fonts.ready.then(() => 0)); await f.evaluate(setup, s); await f.evaluate(() => Promise.all(['800 20px "Playpen Sans Hebrew"', '600 20px "Playpen Sans Hebrew"'].map(x => document.fonts.load(x, 'א1'))).then(() => 0));
  const cdp = await c.newCDPSession(p), dt = 1 / FPS, pre = s.pre ?? .5; for (let t = -pre; t < 0; t += dt) await f.evaluate(([a, src]) => { window.__act ||= (0, eval)('(' + src + ')'); window.__act(a); window.__tick(1000 / 30); }, [[s, t], act.toString()]);
  const t0 = await f.evaluate(() => { window.__snd.length = 0; return window.__vt() / 1000; }), taps = [...(s.taps || [])], N = Math.round(s.dur * FPS), ans = [...(s.answers || [])]; let fg = null, capd = false, log = [];
  for (let n = 0; n < N; n++) {
    const t = n * dt, ok = await f.evaluate(([a]) => window.__act(a), [[s, t]]);
    if (ans.length && t >= ans[0] - .3) { const [a] = ans; fg ||= { at: a, sel: `#ans button:nth-child(${ok + 1})` }; if (t >= a) ans.shift(); }
    if (taps.length && t >= taps[0][0] - .28) { const x = taps[0]; fg ||= { at: x[0], sel: x[1] }; if (t >= x[0]) taps.shift(); }
    if (fg && !fg.pos) { fg.pos = await f.evaluate(rect, fg.sel); if (!fg.pos) console.log(s.id, 'missing', fg.sel); }
    if (fg && t >= fg.at && !fg.done) { fg.done = 1; await f.evaluate(q => document.querySelector(q)?.click(), fg.sel); }
    if (s.showAns && t >= s.showAns && !capd) { capd = true; await f.evaluate(() => { const g = window.__game; g.run.q && document.querySelectorAll('#ans button')[g.run.q.ok].classList.add('right'); }); }
    if (s.cap2 && t >= s.cap2[0] && !capd) { capd = true; await p.evaluate(h => { document.getElementById('cap').innerHTML = `<div>${h}</div>`; }, s.cap2[1]); }
    await p.evaluate(([fg, t, top, z]) => { const e = document.getElementById('fg'); if (fg?.pos) { const d = t - fg.at; e.style.left = fg.pos[0] * z + 'px'; e.style.top = fg.pos[1] * z + top + 'px'; e.style.opacity = d < 0 ? Math.min(1, (d + .3) * 6) : Math.max(0, 1 - d * 5); e.style.transform = `scale(${d < 0 ? 1.5 + d * -1.4 : .85 + d * 2.4})`; } else e.style.opacity = 0; }, [fg, t, s.full ? 0 : TOP, s.zoom || 1]);
    if (fg && t > fg.at + .2) fg = null;
    await f.evaluate(() => window.__tick(1000 / 30)); await p.evaluate(() => window.__tick(1000 / 30));
    if (!still || [.35, .62, .93].some(k => n === Math.floor(N * k))) fs.writeFileSync(`${dir}/${String(n).padStart(4, '0')}.jpg`, Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 94 })).data, 'base64'));
  }
  log = await f.evaluate(() => window.__snd); fs.writeFileSync(`${out}/${s.id}.json`, JSON.stringify(log.map(([t, n]) => [+(t - t0).toFixed(3), n]))); await c.close();
}
const q = list.map(s => [s, SHOTS.indexOf(s)]), T = Date.now();
await Promise.all([1, 2, 3, 4].map(async () => { const b = await chromium.launch(); while (q.length) { const [s, i] = q.shift(), a = Date.now(); try { await shot(b, s, i); console.log(s.id, ((Date.now() - a) / 1000).toFixed(1) + 's'); } catch (e) { console.log(s.id, 'FAIL', e.message.slice(0, 400)); } } await b.close(); }));
console.log('total', ((Date.now() - T) / 1000).toFixed(0)); srv.close(); process.exit(0);
