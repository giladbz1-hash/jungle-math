import { TOPICS, GRADES, applyGrade, pool, activeTopics, pick, make, optHTML, label, shuffle } from './questions.js';
import { save, persist, reset } from './store.js';
import { THREE, createWorld, makeFriend, pose, FRIENDS, POWERS, REGIONS, LX, bake } from './world.js';
import { CAMP, WEAR, SLOTS, wearItem, dress } from './shop.js';
import { unlock, setSound, sfx, speak, hush, onVoiceFail, warmVoice } from './audio.js';

const $ = i => document.getElementById(i), cfg = save.cfg, rnd = n => Math.floor(Math.random() * n), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ic = (n, c = '') => `<svg class="${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`, BAN = ic('ban');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const PER = 5, STAGES = REGIONS.length * PER;
const STICK = ['🦋', '🐸', '🦜', '🌺', '🐢', '🦎', '🍍', '🥥', '🐍', '🦥', '🐝', '🐞', '🦩', '🐊', '🌴', '🦧', '🐆', '🦚', '🍄', '🐘', '🌈', '💎', '👑', '🗿'];
const W = createWorld($('c')); W.size();
let hero, mode = 'home', run = null, paused = false, pals = [], sheetClose = null;

/* ---------- עזרים ---------- */
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
let noteT; function note(t) { const e = $('note'); e.textContent = t; e.classList.add('on'); clearTimeout(noteT); noteT = setTimeout(() => e.classList.remove('on'), 2600); }
function sheet(html, { wide, clear, close } = {}) { $('card').innerHTML = html; $('card').className = wide ? 'wide' : ''; $('sheet').className = clear ? 'clear' : ''; $('sheet').hidden = false; $('card').scrollTop = 0; $('card').focus({ preventScroll: true }); sheetClose = close || null; }
function hide() { $('sheet').hidden = true; sheetClose = null; }
const on = (sel, fn, root = $('card')) => root.querySelectorAll(sel).forEach(b => b.addEventListener('click', e => { sfx('tap'); fn(b, e); }));
/** לחיצה ארוכה להגדרות ההורים, כדי שילדים לא ישנו בטעות. Enter במקלדת פותח מיד */
function holdOpen(b, fn) {
  let t = 0; const stop = () => { clearTimeout(t); t = 0; b.classList.remove('hold'); };
  b.addEventListener('pointerdown', () => { b.classList.add('hold'); t = setTimeout(() => { stop(); fn(); }, 1000); });
  for (const e of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(e, () => { if (t) { stop(); if (e === 'pointerup') note('להורים: לוחצים לחיצה ארוכה'); } });
  b.addEventListener('contextmenu', e => e.preventDefault()); b.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); fn(); } });
}
const F = id => FRIENDS.find(f => f.id === id), power = p => F(save.friend).p === p;
const joined = f => f.id === 'lem' ? 'הצטרפה' : 'הצטרף';
let studio = null; const thumbs = {};
/** צילום של דמות או פריט. כל תמונה נוצרת רק כשצריך אותה */
function shoot(g, still, front = -.35) {
  if (!studio) { const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(224, 224); const s = new THREE.Scene(), l = new THREE.DirectionalLight('#fff', 2.2); l.position.set(-2, 4, 5); s.add(l, new THREE.HemisphereLight('#fff', '#cbb', 2)); studio = { r, s, c: new THREE.PerspectiveCamera(30, 1, .1, 90) }; }
  const { r, s, c } = studio;
  if (still) { c.position.set(0, 1.6, 6.5); c.lookAt(0, 1.4, 0); g.rotation.y = front; pose(g, 1); }
  else { const b = new THREE.Box3().setFromObject(g), m = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()), d = Math.max(z.x, z.y, z.z) * 2.2 + z.z / 2; c.position.set(m.x - d * .2, m.y + d * .22, m.z + d); c.lookAt(m); }
  s.add(g); r.render(s, c); s.remove(g); return r.domElement.toDataURL();
}
function thumb(id) {
  if (thumbs[id]) return thumbs[id]; const f = F(id), w = wearItem(id); let g;
  if (f) return thumbs[id] = shoot(makeFriend(f), true);
  if (w) { g = w.make(); if (w.s === 'back') { g.rotation.y = Math.PI; } return thumbs[id] = shoot(new THREE.Group().add(g)); }
  g = CAMP.find(c => c.id === id).make(); g.position.set(0, 0, 0); g.userData.anim?.(1); if (id === 'lamps') { const l = g.children[1]; l.position.set(0, 1.35, 0); g = new THREE.Group().add(l, bake([['cyl', '#5a3820', [0, .6, 0], [.06, 1.2, .06]]])); } if (id === 'train') { const t = g.children[1]; t.position.set(0, 0, 0); t.rotation.y = -.3; g = new THREE.Group().add(t); } return thumbs[id] = shoot(g);
}
const cost = p => Math.max(5, Math.round(p * cfg.price / 5) * 5);

/* ---------- בית ---------- */
const inCamp = id => save.camp[id] && !save.off[id];                      // קנוי, ולא הוסתר
function setHero() { if (hero) W.scene.remove(hero); hero = dress(makeFriend(F(save.friend)), save.wear); W.scene.add(hero); }
function goHome() {
  mode = 'home'; run = null; paused = false; hush(); hide(); W.items.slice().forEach(W.kill); W.gate.visible = false; W.track.visible = false; W.camp.visible = true; W.setRegion(0); W.buildCamp(CAMP.filter(c => inCamp(c.id))); setHero();
  pals.forEach(p => W.scene.remove(p));
  pals = FRIENDS.filter(f => save.friends[f.id] && f.id !== save.friend).map((f, i) => { const g = makeFriend(f), a = home(i); g.position.set(a[0], 0, a[1]); g.scale.setScalar(.72); g.userData.ai = { m: 'idle', left: 1 + i * .7, x: a[0], z: a[1] }; W.scene.add(g); return g; });
  heroX = camX = camTo = clamp(camTo, -CAMW, CAMW); hero.position.set(camX, 0, 2);
  $('hud').hidden = true; $('home').hidden = false; drawHome();
}
/* ---------- חיים במחנה ---------- */
const CAMW = 13; let camX = 0, camTo = 0, heroX = 0, cheer = 0;
const home = i => [[-1.5, -.6], [1.4, -.9], [-4.6, 1.4], [4.6, 1.4], [0, -2.6]][i] || [(i * 5.3) % 20 - 10, 1.5];
function think(a) {                                                   // לאן החבר הולך עכשיו: למתקן פנוי, או לטייל ליד הילד
  const busy = pals.map(p => p.userData.ai.at), free = CAMP.filter(c => c.play && inCamp(c.id) && !busy.includes(c.id));
  if (free.length && Math.random() < .6) { const c = free[rnd(free.length)]; a.go = c.id; a.at = c.id; const q = c.play(T); a.x = q[0]; a.z = Math.max(q[2], -4) + (c.id === 'train' ? 3 : .9); }
  else { a.go = null; a.at = null; a.x = clamp(camX + Math.random() * 7 - 3.5, -14, 14); a.z = Math.random() < .5 ? 1.3 + Math.random() * .5 : -1.2 - Math.random(); }
  a.m = 'walk';
}
function live(g, dt, i) {
  const a = g.userData.ai, p = g.position; a.hop = Math.max(0, (a.hop || 0) - dt);
  if (a.m === 'walk') {
    const dx = a.x - p.x, dz = a.z - p.z, d = Math.hypot(dx, dz), v = Math.min(d, 1.9 * dt); if (d < .08) { a.m = a.go ? 'play' : ['idle', 'wave', 'cheer'][rnd(3)]; a.left = a.go ? 7 + Math.random() * 7 : 2 + Math.random() * 3; return; }
    p.x += dx / d * v; p.z += dz / d * v; p.y = 0; g.rotation.set(0, Math.atan2(dx, dz), 0); pose(g, T * 9 + i, 'run'); return;
  }
  a.left -= dt;
  if (a.m === 'play') { const c = CAMP.find(x => x.id === a.go), [x, y, z, ry, m, rx = 0] = c.play(T); p.set(x, y, z); g.rotation.set(m === 'lie' ? -1.35 : rx, m === 'lie' ? Math.PI / 2 : ry, 0, 'YXZ'); pose(g, T * (m === 'run' ? 8 : 2.6) + i, m === 'lie' ? 'idle' : m); if (a.left < 0) { p.set(a.x, 0, a.z); a.at = null; g.rotation.set(0, 0, 0); a.m = 'idle'; a.left = 1; } }
  else { p.y = a.hop > 0 ? Math.abs(Math.sin(a.hop * 9)) * .5 : 0; g.rotation.set(0, Math.sin(T * .5 + i) * .4, 0); pose(g, T * 2 + i * 1.7, a.hop > 0 ? 'cheer' : a.m); if (a.left < 0) think(a); }
}
function campFrame(dt) {
  camX += (camTo - camX) * Math.min(1, dt * 5); const d = camTo - heroX, go = Math.abs(d) > .12; if (go) heroX += Math.sign(d) * Math.min(Math.abs(d), 5.5 * dt); cheer = Math.max(0, cheer - dt);
  hero.position.set(heroX, cheer > 0 ? Math.abs(Math.sin(cheer * 8)) * .7 : 0, 2); const want = go ? Math.sign(d) * Math.PI / 2 : Math.sin(T * .6) * .3; hero.rotation.set(0, hero.rotation.y + (want - hero.rotation.y) * Math.min(1, dt * 9), 0);
  pose(hero, go ? T * 11 : T * 2, go ? 'run' : cheer > 0 ? 'cheer' : T % 9 < 2 ? 'wave' : 'idle'); if (go) trail(heroX - Math.sign(d) * .3, 2, dt);
  pals.forEach((p, i) => live(p, dt, i)); W.campTick(T); $('camR').disabled = camTo > CAMW - .5; $('camL').disabled = camTo < .5 - CAMW;
}
let trailT = 0;
function trail(x, z, dt) { const w = wearItem(save.wear.trail); if (!w || (trailT -= dt) > 0) return; trailT = .045; const c = w.c[rnd(w.c.length)]; W.burst(x + (Math.random() - .5) * .5, .25, z, 1, [c], 1.9); }
function poke(x, y) {
  const o = W.hitAt(x, y, [hero, ...pals, ...Object.values(W.things)]); if (!o) return; const p = o.position;
  if (o === hero) { cheer = .8; sfx('jump'); W.burst(heroX, 1.8, 2, 10); }
  else if (o.userData.ai) { const a = o.userData.ai; sfx('open'); W.burst(p.x, p.y + 1.6, p.z, 12, ['#ff4f5e', '#ff7ab8']); note(`${o.userData.f.n}: ${['היי!', 'איזה כיף פה!', 'בוא נשחק!', 'יאללה למסע!'][rnd(4)]}`); if (a.m !== 'play' && a.m !== 'walk') { a.hop = 1; a.left = Math.max(a.left, 1.2); } }
  else { o.userData.pop = 1; sfx('tap'); const c = CAMP.find(k => k.id === o.userData.id); W.burst(c.x, 1.8, p.z + .5, 14); }
}
$('camR').addEventListener('click', () => { unlock(); camTo = clamp(camTo + 4.3, -CAMW, CAMW); }); $('camL').addEventListener('click', () => { unlock(); camTo = clamp(camTo - 4.3, -CAMW, CAMW); });
const goalOf = () => { const c = save.goal && (CAMP.find(x => x.id === save.goal) || wearItem(save.goal)); return c && !save.camp[c.id] && !save.items[c.id] ? c : null; };
$('goal').addEventListener('click', () => { const g = goalOf(); if (g) g.s ? closet(g.s) : camp(); });

function drawHome() {
  const G = goalOf(); $('goal').hidden = !G; if (G) { const p = cost(G.p); $('goal').innerHTML = `<span><b>${save.ban >= p ? 'אפשר לקנות' : 'חוסכים'}: ${G.n}</b><bdi dir="ltr">${Math.min(save.ban, p)} / ${p}</bdi></span><i><i style="width:${Math.min(100, save.ban / p * 100)}%"></i></i>`; }
  const all = save.stage >= STAGES, i = all ? 0 : save.stage;
  $('hello').innerHTML = `<span class="tag">${BAN}${save.ban}</span>${save.name ? `<span class="tag">${esc(save.name)}</span>` : ''}`;
  $('playT').textContent = all ? 'ריצה חופשית' : 'יוצאים למסע'; $('playS').textContent = all ? `השיא: ${save.best} תשובות` : `${REGIONS[i / PER | 0].n}, תחנה ${i % PER + 1} מתוך ${PER}`;
  $('soundBtn').innerHTML = ic(save.sound.sfx || save.sound.music ? 'say' : 'mute'); $('parentBtn').innerHTML = ic('gear');
}
$('play').addEventListener('click', () => { unlock(); sfx('tap'); save.stage >= STAGES ? start(-1, 'plain') : trails(save.stage); });
$('soundBtn').addEventListener('click', () => { unlock(); const v = !(save.sound.sfx || save.sound.music); save.sound = { sfx: v, music: v }; setSound(save.sound); persist(); drawHome(); });
holdOpen($('parentBtn'), () => parent());
document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => { unlock(); sfx('tap'); ({ map, friends, camp, album, closet: () => closet() })[b.dataset.open](); }));
const head = t => `<div class="head"><h2>${t}</h2><button class="x">סגירה</button></div>`;

function welcome() {
  let f = save.friend, g = cfg.grades[0];
  const draw = () => {
    sheet(`<h2>ברוכים הבאים לג׳ונגל</h2><h3><label for="nm">איך קוראים לך?</label></h3><input type="text" id="nm" maxlength="14" autocomplete="off" value="${esc(save.name)}">
    <h3>באיזו כיתה?</h3><div class="seg">${Object.entries(GRADES).map(([k, G]) => `<button data-g="${k}" aria-pressed="${k === g}">${G.n}</button>`).join('')}</div>
    <p class="hint">בהגדרות להורים אפשר לשלב כמה כיתות.</p><h3>מי יוצא איתך למסע?</h3><div class="chests">${FRIENDS.filter(x => x.get === 'start').map(x => `<button data-f="${x.id}" class="${x.id === f ? 'got' : ''}" aria-pressed="${x.id === f}"><img src="${thumb(x.id)}" alt="" width="92" height="92">${x.n}<small>${POWERS[x.p][0]}</small></button>`).join('')}</div>
    <div class="stack2"><button class="go" id="w">מתחילים</button></div>`, { clear: true });
    $('nm').addEventListener('input', () => { save.name = $('nm').value.trim(); persist(); });
    on('[data-g]', b => { g = b.dataset.g; draw(); }); on('[data-f]', b => { f = b.dataset.f; draw(); });
    on('#w', () => { unlock(); applyGrade(cfg, g); save.friend = f; save.friends[f] = 1; save.ready = true; persist(); goHome(); trails(0); });
  };
  draw();
}
function map() {
  sheet(head('מפת המסע') + REGIONS.map((r, i) => {
    const fr = FRIENDS.find(f => f.get === i), shut = save.stage < i * PER, done = save.stage >= (i + 1) * PER;
    return `<div class="reg${shut ? ' shut' : ''}" style="background:linear-gradient(100deg,${r.night ? '#7fc4b4,#a9dcc8' : i === 5 ? '#ff9a4c,#ffc08a' : r.fog + ',' + r.sky[1]})"><p>${r.n}<small>${done ? `${fr.n} ${joined(fr)} למחנה` : `בסוף מחכה: ${fr.kind}`}</small></p><div class="stops">${Array.from({ length: PER }, (_, j) => { const n = i * PER + j, st = save.stars[n] || 0; return `<button data-s="${n}" class="${n === save.stage ? 'now' : ''}" ${n > save.stage ? 'disabled' : ''} aria-label="תחנה ${j + 1}, ${st} כוכבים">${n > save.stage ? ic('lock') : j + 1}<span>${n < save.stage ? [1, 2, 3].map(k => ic('star', k <= st ? 'y' : '')).join('') : ''}</span></button>`; }).join('')}</div></div>`;
  }).join('') + `<div class="stack2"><button class="alt" id="free">ריצה חופשית בלי סוף. השיא: ${save.best} תשובות נכונות</button></div>`, { close: hide });
  on('.x', hide); on('[data-s]', b => trails(+b.dataset.s)); on('#free', () => start(-1, 'plain'));
  $('card').querySelector('.now')?.scrollIntoView({ block: 'center' });
}
function friends() {
  sheet(head('החברים') + `<p class="hint">לכל חבר יש כוח משלו. יש לך <b>${save.ban}</b> בננות.</p><div class="grid">${FRIENDS.map(f => {
    const own = save.friends[f.id], sel = f.id === save.friend, price = f.get === 'start' ? cost(150) : f.get > 5 ? cost(f.get) : 0;
    return `<div class="item${sel ? ' sel' : ''}${own ? '' : ' shut'}"><img src="${thumb(f.id)}" alt=""><b>${f.n}</b><small>${f.kind}</small><small><b style="font-size:inherit">${POWERS[f.p][0]}:</b> ${POWERS[f.p][1]}</small>${own ? `<button data-pick="${f.id}" ${sel ? 'disabled' : ''}>${sel ? 'יוצא איתך' : 'לבחור'}</button>` : price ? `<button data-buy="${f.id}" data-p="${price}">${BAN} ${price}</button>` : `<button disabled>מחכה ב${REGIONS[f.get].n}</button>`}</div>`;
  }).join('')}</div>`, { wide: true, close: hide });
  on('.x', () => goHome()); on('[data-pick]', b => { save.friend = b.dataset.pick; persist(); goHome(); });
  on('[data-buy]', b => { if (buy(+b.dataset.p)) { save.friends[b.dataset.buy] = 1; save.friend = b.dataset.buy; persist(); sfx('open'); goHome(); } });
  sheetClose = goHome;
}
function buy(p, id) { if (save.ban < p) { if (id) { save.goal = id; persist(); drawHome(); } note(`חסרות עוד ${p - save.ban} בננות.${id ? ' סימנו את זה כמטרה!' : ''}`); return false; } save.ban -= p; if (save.goal === id) save.goal = null; return true; }
function camp() {
  const n = CAMP.filter(c => save.camp[c.id]).length, reg = Math.min(REGIONS.length, save.stage / PER | 0);
  sheet(head('בונים מחנה') + `<p class="hint">${n} מתוך ${CAMP.length} כבר שלך. יש לך <b>${save.ban}</b> בננות. מה שקנית נשאר שלך, גם אם מסתירים אותו.</p><div class="grid">${[...CAMP].sort((a, b) => !!save.camp[a.id] - !!save.camp[b.id] || a.p - b.p).map(c => { const own = save.camp[c.id], see = inCamp(c.id), shut = !own && c.lock > reg; return `<div class="item${see ? ' sel' : ''}${shut ? ' shut' : ''}"><img src="${thumb(c.id)}" alt=""><b>${c.n}</b>${shut ? `<small>נפתח אחרי ${REGIONS[c.lock - 1].n}</small>` : own && !see ? `<small>מוסתר</small><button data-off="${c.id}">להחזיר</button>` : `<button data-c="${c.id}">${own ? 'לראות' : `${BAN} ${cost(c.p)}`}</button>${own ? `<button class="two" data-off="${c.id}">להסתיר</button>` : ''}`}</div>`; }).join('')}</div>`, { wide: true, close: hide });
  on('[data-off]', b => { const id = b.dataset.off, c = CAMP.find(x => x.id === id), y = $('card').scrollTop; if (save.off[id]) delete save.off[id]; else save.off[id] = 1; persist(); sfx('tap'); goHome(); camp(); $('card').scrollTop = y; note(save.off[id] ? `${c.n}: לא במחנה כרגע` : `${c.n}: שוב במחנה`); });
  on('.x', hide); on('[data-c]', b => { const c = CAMP.find(x => x.id === b.dataset.c); if (save.camp[c.id]) { camTo = clamp(c.x, -CAMW, CAMW); return hide(); } if (buy(cost(c.p), c.id)) { save.camp[c.id] = 1; persist(); camTo = clamp(c.x, -CAMW, CAMW); goHome(); W.things[c.id].userData.pop = 1; cheer = 1.6; sfx('win'); W.burst(c.x, 2.5, 0, 50); note(`${c.n}: חדש במחנה!`); } });
}
function closet(slot = 'hat', tryOn = null) {
  const wear = { ...save.wear, ...(tryOn ? { [slot]: tryOn } : {}) }, me = () => dress(makeFriend(F(save.friend)), wear), y = $('sheet').hidden ? 0 : $('card').scrollTop;
  sheet(head('ארון הבגדים') + `<div class="dressup"><img src="${shoot(me(), true)}" alt="${F(save.friend).n} עם הבגדים"><img src="${shoot(me(), true, Math.PI - .5)}" alt="מבט מאחור"></div><p class="hint">לוחצים על תמונה כדי למדוד. יש לך <b>${save.ban}</b> בננות.</p><div class="seg five">${Object.entries(SLOTS).map(([k, n]) => `<button data-sl="${k}" aria-pressed="${k === slot}">${n}</button>`).join('')}</div><h3></h3><div class="grid">${WEAR.filter(w => w.s === slot).map(w => { const own = save.items[w.id], worn = save.wear[slot] === w.id; return `<div class="item${wear[slot] === w.id ? ' sel' : ''}"><button class="pic" data-try="${w.id}" aria-label="למדוד ${w.n}"><img src="${thumb(w.id)}" alt=""></button><b>${w.n}</b><button data-w="${w.id}">${worn ? 'להוריד' : own ? 'ללבוש' : `${BAN} ${cost(w.p)}`}</button></div>`; }).join('')}</div>`, { wide: true, close: () => goHome() });
  $('card').scrollTop = y; on('.x', () => goHome()); on('[data-sl]', b => closet(b.dataset.sl)); on('[data-try]', b => closet(slot, b.dataset.try));
  on('[data-w]', b => { const w = wearItem(b.dataset.w); if (!save.items[w.id]) { if (!buy(cost(w.p), w.id)) return; save.items[w.id] = 1; save.wear[slot] = w.id; sfx('win'); note(`${w.n}: שלך!`); } else save.wear[slot] = save.wear[slot] === w.id ? null : w.id; persist(); closet(slot); });
}
function album() {
  const n = STICK.filter((_, i) => save.album[i]).length;
  sheet(head('אלבום המדבקות') + `<p class="hint">${n} מתוך ${STICK.length}. מדבקות מסתתרות בתיבות האוצר.</p><div class="album">${STICK.map((s, i) => save.album[i] ? `<div>${s}</div>` : '<div class="no">?</div>').join('')}</div>`, { close: hide }); on('.x', hide);
}

/* ---------- בחירת שביל ---------- */
const TRAILS = { ban: ['שביל הבננות', 'פי שתיים בננות על הדרך', '#c97a00', 'ban'], chest: ['שביל האוצר', 'בסוף פותחים שתי תיבות', '#8a4a9e', 'star'], adv: ['שביל ההרפתקאות', 'יותר מכשולים, ו־15 בננות בסוף', '#c2334a', 'tent'] };
function trails(n) {
  const r = REGIONS[n / PER | 0];
  sheet(`<h2>איזה שביל בוחרים?</h2><p class="lead">${r.n}, תחנה ${n % PER + 1}. צריך ${cfg.goal} תשובות נכונות.</p><div class="trails">${Object.entries(TRAILS).filter(([k]) => k !== 'adv' || cfg.obst).map(([k, [t, d, c, i]]) => `<button data-t="${k}" style="background:${c}">${ic(i)}<span><b>${t}</b>${d}</span></button>`).join('')}</div><div class="stack2"><button class="alt" id="bk">חזרה</button></div>`, { clear: true, close: hide });
  on('[data-t]', b => start(n, b.dataset.t)); on('#bk', hide);
}

/* ---------- ריצה ---------- */
const speedOf = () => (3 + cfg.speed * 1.55) * (cfg.auto ? run.adj : 1);
function start(stage, trail) {
  warmVoice();
  hide(); $('home').hidden = true; $('hud').hidden = false; mode = 'run'; paused = false; pals.forEach(p => W.scene.remove(p)); pals = [];
  W.camp.visible = false; W.track.visible = true; W.setRegion(stage < 0 ? rnd(REGIONS.length) : stage / PER | 0); setHero();
  run = { stage, trail, right: 0, asked: 0, streak: 0, top: 0, lives: cfg.lives, max: cfg.lives, ban: 0, adj: 1, lane: 1, px: 0, py: 0, vy: 0, t: 0, q: null, last: null, retry: [], miss: [], slow: 0, shield: power('shield'), hold: 0, wait: .6, slips: 0, picked: 0, next: 0, v: 0, over: false, chosen: false, dash: false };
  W.items.slice().forEach(W.kill); hud(); ask();
}
function hud() {
  $('bans').innerHTML = BAN + run.ban; const free = run.stage < 0;
  $('prog').firstElementChild.style.width = free ? '100%' : Math.min(100, run.right / cfg.goal * 100) + '%'; $('prog').lastElementChild.textContent = free ? `${run.right} נכונות` : `${Math.min(run.right, cfg.goal)} מתוך ${cfg.goal}`;
  $('lives').innerHTML = run.max ? ic('heart').repeat(Math.max(0, run.lives)) : ''; $('combo').textContent = mult() > 1 ? `רצף! פי ${mult()}` : '';
}
const mult = () => !cfg.combo ? 1 : run.streak >= 6 ? 3 : run.streak >= 3 ? 2 : 1;
function ask() {
  const k = pick(cfg, save.facts, run.last, run.retry); if (!k) return;
  const q = make(k, cfg); run.q = q; run.last = k; run.asked++; run.chosen = run.dash = run.tapped = run.slip = false; run.man = 0; run.gone = -1; $('ans').className = ''; run.retry.forEach(r => r.due--);
  $('q').className = ''; $('qT').textContent = q.title; $('qP').innerHTML = q.pic; const only = /^<b class="slot">\?<\/b>$/.test(q.html);
  $('qX').innerHTML = only ? '' : q.html; $('qX').className = q.html.replace(/<[^>]*>/g, '').length > 11 ? 'long' : '';
  [...$('ans').children].forEach((b, i) => { b.innerHTML = optHTML(q.opts[i]); b.className = ''; b.setAttribute('aria-label', q.opts[i].s); });
  if (power('hint') && run.asked % 4 === 0) { run.gone = shuffle([0, 1, 2].filter(i => i !== q.ok))[0]; $('ans').children[run.gone].classList.add('off'); }
  const D = Math.max(20, speedOf() * cfg.think); W.gate.position.z = -D; W.gate.visible = true;
  W.gates.forEach((g, i) => { g.fx = 0; g.g.visible = i !== run.gone; g.g.position.set(LX[i], 0, 0); g.g.rotation.set(0, 0, 0); g.g.scale.setScalar(1); W.paint(i, q.opts[i]); });
  W.items.slice().forEach(e => { if (Math.abs(e.o.position.z + D) < 11) W.kill(e); });
  if (cfg.voice) speak(q.say);
}
$('say').addEventListener('click', () => run?.q && speak(run.q.say));
const canMove = () => mode === 'run' && !paused && !run.over && !(run.hold > 0);
function lane(i) {                                                    // תנועה ידנית: תמיד מותרת
  if (!canMove()) return; i = clamp(i, 0, 2); if (i !== run.lane) sfx('lane'); run.lane = i; settle(); run.man = .8;
}
/** בעצירה לפני השערים, רק בחירה שנעשתה אחרי שהדמות נעצרה נחשבת לתשובה. תזוזה בדרך, למשל לבננה, לא */
const atGate = () => W.gate.position.z > -13.5 && !run.gateDone;
function settle() { if (!cfg.wait || run.held) run.chosen = true; }
/** תשובה בכפתורים למטה, פעם אחת לשאלה. נכון: רצים מהר במסלול הכי טוב ואוספים הכול. שגוי: הבננות שבדרך נעלמות והקצב נשאר רגיל */
function answer(i) {
  if (!canMove() || run.gateDone || run.tapped || i === run.gone) return; const q = run.q, b = $('ans').children[i]; run.tapped = true; $('ans').className = 'done';
  if (i === q.ok) { run.dash = run.chosen = true; b.classList.add('right'); sfx('open'); toast('בול! אוספים הכול!'); return; }
  run.slip = true; run.chosen = false; run.streak = 0; run.slips++; b.classList.add('no'); sfx('bad'); miss(q);
  W.items.forEach(e => { if (e.type === 'banana' && e.o.position.z > W.gate.position.z && !e.lost) e.lost = 1; });
  hud(); toast('לא זה! לשער הנכון');
}
function miss(q) { const s = save.facts[q.k] ||= { b: 0, w: 0 }, t = save.tot[q.t] ||= { r: 0, w: 0 }; s.b = 0; s.w++; t.w++; run.retry.push({ k: q.k, due: 2 }); if (!run.miss.includes(q.full)) run.miss.push(q.full); persist(); }
function jump() { if (canMove() && cfg.wait && run.held && !run.chosen) { run.chosen = true; return; } if (mode !== 'run' || paused || run.over || run.py > .02) return; run.vy = power('high') ? 11.6 : 9.4; sfx('jump'); }
[...$('ans').children].forEach((b, i) => b.addEventListener('click', () => { unlock(); answer(i); }));

function pass() {
  if (run.dash) run.lane = run.q.ok;
  const q = run.q, ok = run.lane === q.ok, g = W.gates[run.lane], tp = q.t; run.gateDone = true; hush();
  const s = save.facts[q.k] ||= { b: 0, w: 0 }, t = save.tot[tp] ||= { r: 0, w: 0 };
  $('qT').textContent = ok ? 'נכון!' : 'התשובה הנכונה:'; $('qX').innerHTML = q.full; $('q').className = ok ? 'ok' : 'bad'; $('ans').className = 'done'; $('ans').children[q.ok].className = 'right'; W.paint(q.ok, q.opts[q.ok], 'ok');
  if (ok) {
    if (!run.slip) { s.b = Math.min(5, s.b + 1); t.r++; } run.right++; run.streak++; run.top = Math.max(run.top, run.streak); run.adj = Math.min(1.5, run.adj + .03);
    const got = (cfg.points + (power('bonus') ? 1 : 0)) * mult(); run.ban += got; g.fx = 1; W.burst(run.px, 1.6, 0, 34); sfx('ok');
    toast(run.streak === 3 || run.streak === 6 ? 'איזה רצף!' : ['מעולה!', 'בול!', 'יפה מאוד!', 'נכון!', 'אלוף הג׳ונגל!'][rnd(5)]); run.hold = .75;
  } else {
    if (!run.slip) miss(q); run.streak = 0; run.adj = Math.max(.8, run.adj - .08);
    W.paint(run.lane, q.opts[run.lane], 'bad'); g.fx = 2; W.gates[q.ok].fx = 3; sfx('bad'); run.hold = 2.4; if (run.max) run.lives--; toast('ננסה שוב בקרוב');
  }
  persist(); hud();
  if (run.max && run.lives <= 0) { run.over = true; setTimeout(lost, 1900, run); } else if (run.stage >= 0 && run.right >= cfg.goal) { run.over = true; W.burst(run.px, 2, 0, 60); setTimeout(won, 1500, run); }
}
function rows(dz) {                                                  // בננות ומכשולים, תמיד רחוק מהשער
  run.next -= dz; if (run.next > 0) return; run.next = Math.max(9, speedOf() * 1.15);
  const z = -72; if (Math.abs(W.gate.position.z - z) < 12 && W.gate.visible) return;
  const L = rnd(3), M = (L + 1 + rnd(2)) % 3, ob = run.trail === 'adv' ? 3 : cfg.obst, r = Math.random();
  const none = run.slip && !run.gateDone && z > W.gate.position.z, line = (l, y = 0) => { if (!none) for (let k = 0; k < 3; k++) W.spawn('banana', l, z - k * 1.6, y); };
  if (r < ob * .24) { if (Math.random() < .55) { W.spawn('log', L, z); if (!none) W.spawn('banana', L, z, 1.35); } else W.spawn('plant', L, z); if (ob > 1 && Math.random() < .4) W.spawn('log', M, z); else line(M); } else if (r < .9) line(L);
}
function bump(e) {
  e.hit = 1; if (run.shield) { run.shield = false; W.burst(run.px, 1, 0, 16, ['#b3b8b0', '#fff']); note('השריון הגן עליך!'); sfx('open'); return; }
  run.slow = .8; run.ban = Math.max(0, run.ban - 2); sfx('bump'); W.burst(run.px, .8, 0, 12, ['#fff3d6', REGIONS[W.region()].bloom, REGIONS[W.region()].leaf[1]]); note('אופס! שתי בננות נפלו'); hud();
}
function pilot(r, dt) {                                              // טייס אוטומטי אחרי תשובה נכונה. תנועה ידנית גוברת לרגע
  const gz = W.gate.position.z, soon = -Math.max(5, r.v * .3); r.man -= dt; let to = null, log = false, bad = -1;
  for (const e of W.items) { const z = e.o.position.z; if (z > -.4 || z < gz) continue; if (e.type === 'banana' && (!to || z > to.o.position.z)) to = e; if (z > soon && e.type === 'log' && e.lane === r.lane) log = true; if (z > soon * 1.6 && e.type === 'plant') bad = e.lane; }
  if (gz > -Math.max(8, r.v * .4)) r.lane = r.q.ok; else if (r.man <= 0) { r.lane = to ? to.lane : r.q.ok; if (r.lane === bad) r.lane = (bad + 1) % 3; }
  if (log && r.py <= .02) { r.vy = 9.4; sfx('jump'); }
}
function step(dt) {
  const r = run, gz = W.gate.position.z; let v = speedOf();
  if (r.dash && !r.gateDone) v = Math.max(v * 1.6, Math.min(34, Math.max(v * 2, -gz * .8)));          // ענו בכפתור: רצים מהר אל השער
  if (r.slow > 0) { r.slow -= dt; v *= .35; }
  if (cfg.wait && !r.chosen && !r.gateDone) v *= clamp((-gz - 11) / 8, 0, 1);   // מצב רגוע: מחכים ליד השער עד שבוחרים
  const held = cfg.wait && !r.chosen && !r.gateDone && r.v < 1 && atGate(); if (held !== r.held) { r.held = held; $('ans').classList.toggle('held', held && !r.tapped); if (held && r.tapped) note('בוחרים שער: מחליקים או נוגעים במסלול'); }
  if (r.over || r.wait > 0) { r.wait -= dt; v *= r.over ? .3 : .6; }
  r.v += (v - r.v) * Math.min(1, dt * 6); if (v === 0 && r.v < .1) r.v = 0;
  const dz = r.v * dt; r.t += dt * (5 + r.v * .75);
  W.scroll(dz); W.gate.position.z += dz; if (!r.over) rows(dz);
  if (r.dash && !r.gateDone) pilot(r, dt); else r.man = 0;
  if (r.v > 1) trail(r.px, .5, dt);
  r.px += (LX[r.lane] - r.px) * Math.min(1, dt * 11);
  if (r.vy || r.py > 0) { r.vy -= 27 * dt; r.py += r.vy * dt; if (r.py <= 0) { r.py = 0; r.vy = 0; } }
  for (const e of W.items.slice()) {
    const p = e.o.position; p.z += dz; const dx = Math.abs(p.x - r.px);
    if (e.lost) { p.y += dt * 6; e.o.scale.multiplyScalar(1 - Math.min(.9, dt * 4)); if (p.y > 3.5) W.kill(e); continue; }
    if (e.type === 'banana') {
      if (r.dash && !r.gateDone && p.z > -5 && p.z > W.gate.position.z) { const k = Math.min(1, dt * 16); p.x += (r.px - p.x) * k; p.y += (r.py - p.y) * k; if (p.z > -.7) { p.x = r.px; p.y = r.py; p.z = 0; } }
      e.o.userData.spin.rotation.y += dt * 3;
      if (Math.abs(p.z) < .75 && Math.abs(p.x - r.px) < .9 && Math.abs(p.y - r.py) < 1.1) { r.ban += r.trail === 'ban' ? 2 : 1; if (power('gold') && ++r.picked % 5 === 0) { r.ban += 3; W.burst(p.x, 1.4, 0, 12, ['#ffce3a', '#fff3a8']); } W.burst(p.x, 1, 0, 5, ['#ffd23a']); sfx('banana'); W.kill(e); hud(); continue; }
    } else {
      e.o.userData.act?.(T + e.lane * 1.7);
      if (!e.hit && !r.dash && !r.over && Math.abs(p.z) < .75 && dx < .95 && r.py < (e.type === 'log' ? .55 : 1.2)) bump(e);
      if (e.hit && !e.o.userData.flat) { e.o.position.y += dt * 5; e.o.rotation.z += dt * 7; }
    }
    if (p.z > 8) W.kill(e);
  }
  if (!r.gateDone && W.gate.position.z >= -.2 && r.q) pass();
  W.gates.forEach((g, i) => {
    if (g.fx === 1) { g.g.rotation.y += dt * 7; g.g.scale.multiplyScalar(1 + dt * .6); } if (g.fx === 2) g.g.rotation.x = Math.max(-1.5, g.g.rotation.x - dt * 2.4); if (g.fx === 3) g.g.scale.setScalar(1.12 + Math.sin(r.t * 1.4) * .08);
  });
  if (r.gateDone && W.gate.position.z > 2.6) W.gate.visible = false;
  if (r.hold > 0) { r.hold -= dt; if (r.hold <= 0 && !r.over) { r.gateDone = false; ask(); } }
  hero.position.set(r.px, r.py, 0); hero.rotation.set(0, Math.PI + clamp(r.px - LX[r.lane], -1, 1) * .35, r.slow > 0 ? Math.sin(r.t * 5) * .14 : 0);
  pose(hero, r.t, r.over && r.right >= cfg.goal ? 'cheer' : r.v > .3 ? 'run' : 'idle', r.py > .1 ? 1 : 0);
}

/* ---------- סוף תחנה ---------- */
const report = r => `<div class="nums"><div><b>${r.right}</b>נכונות</div><div><b>${r.top}</b>רצף שיא</div><div><b>${r.ban}</b>בננות</div></div>${r.miss.length ? `<h3>שווה לזכור:</h3><div class="miss">${r.miss.slice(0, 4).map(m => `<span>${m}</span>`).join('')}</div>` : ''}`;
function lost(r) {
  if (run !== r) return; save.ban += r.ban; save.best = r.stage < 0 ? Math.max(save.best, r.right) : save.best; persist();
  sheet(`<h2>${r.stage < 0 ? 'איזו ריצה!' : 'כמעט הגעת!'}</h2>${report(r)}<div class="stack2"><button class="go" id="ag">עוד פעם</button><button class="alt" id="hm">למחנה</button></div>`, { clear: true }); on('#ag', () => start(r.stage, r.trail)); on('#hm', goHome);
}
/** כל אזור שהושלם מביא את החבר שלו. רץ גם בטעינה, כדי להשלים שמירות ישנות */
function grant() { for (const f of FRIENDS) if (typeof f.get === 'number' && f.get < REGIONS.length && save.stage >= (f.get + 1) * PER) save.friends[f.id] = 1; }
function won(r) {
  if (run !== r) return; const acc = r.right / (r.asked + r.slips), st = acc >= .9 ? 3 : acc >= .7 ? 2 : 1, n = r.stage, first = n === save.stage;
  if (r.trail === 'adv') r.ban += 15; save.ban += r.ban; save.stars[n] = Math.max(save.stars[n] || 0, st); if (first) save.stage++; save.best = Math.max(save.best, r.right);
  const fr = first && save.stage % PER === 0 ? FRIENDS.find(f => f.get === Math.floor(n / PER)) : null; grant(); persist(); sfx('win');
  const loot = shuffle([0, 1, 2]).map(k => k === 0 || Math.random() < .6 ? 'stick' : 'ban'); let left = r.trail === 'chest' ? 2 : 1; const got = {};
  const open = i => {
    const miss = STICK.map((_, k) => k).filter(k => !save.album[k]); let kind = loot[i];
    if (kind === 'stick' && miss.length) { const k = miss[rnd(miss.length)]; save.album[k] = 1; got[i] = `<span class="em">${STICK[k]}</span>מדבקה חדשה`; } else { const b = 10 + rnd(4) * 5 + (power('luck') ? 10 : 0); save.ban += b; got[i] = `${BAN}${b} בננות`; }
    left--; persist(); sfx('open'); draw();
  };
  const draw = () => {
    sheet(`<h2>הגעת לתחנה!</h2><div class="stars" role="img" aria-label="${st} כוכבים">${[1, 2, 3].map(k => ic('star', k <= st ? 'y' : '')).join('')}</div>
    <p class="lead">${left ? (left > 1 ? 'בוחרים שתי תיבות:' : 'בוחרים תיבה:') : 'הכול נשמר אצלך.'}</p><div class="chests">${[0, 1, 2].map(i => `<button data-i="${i}" class="${got[i] ? 'got' : left ? '' : 'dim'}" ${got[i] || !left ? 'disabled' : ''} ${got[i] ? '' : `aria-label="תיבה ${i + 1}"`}>${got[i] || ic('chest')}</button>`).join('')}</div>
    ${left ? '' : report(r) + `<div class="stack2"><button class="go" id="nx">${fr ? 'יש כאן מישהו חדש' : save.stage < STAGES ? 'לתחנה הבאה' : 'למחנה'}</button><button class="alt" id="hm">למחנה</button></div>`}`, { clear: true });
    on('[data-i]', b => open(+b.dataset.i)); on('#hm', goHome); on('#nx', () => fr ? meet(fr) : (goHome(), save.stage < STAGES && trails(save.stage)));
  };
  draw();
}
function meet(f) {
  sfx('win'); sheet(`<h2>${f.n} ${joined(f)} אליך!</h2><div style="text-align:center"><img src="${thumb(f.id)}" alt="" width="200" height="200"></div><p class="lead">${f.kind}. <b>${POWERS[f.p][0]}:</b> ${POWERS[f.p][1]}.</p><div class="stack2"><button class="go" id="tk">יוצאים יחד</button><button class="alt" id="hm">להשאיר במחנה</button></div>`, { clear: true });
  on('#tk', () => { save.friend = f.id; persist(); goHome(); }); on('#hm', goHome);
}

/* ---------- הפסקה והגדרות ---------- */
function pause() {
  if (mode !== 'run' || run.over) return; paused = true; hush();
  sheet(`<h2>הפסקה קטנה</h2><div class="stack2"><button class="go" id="rs">ממשיכים</button><div>${slider('speed', 'מהירות', cfg.speed, 1, 10)}</div><button class="alt" id="pr" style="position:relative">${ic('gear')} הגדרות להורים (לחיצה ארוכה)</button><button class="alt" id="hm">לצאת למחנה</button></div>`, { clear: true, close: resume });
  on('#rs', resume); on('#hm', () => { save.ban += run.ban; persist(); goHome(); }); bindSliders(); holdOpen($('pr'), () => parent());
}
function resume() { hide(); paused = false; if (run && !run.gateDone) { run.asked--; ask(); } hud(); }
$('pauseBtn').addEventListener('click', pause);
const slider = (k, n, v, a, b, u = '') => `<div class="lab"><b>${n}</b><span id="${k}V">${v}${u}</span></div><div class="sl" data-k="${k}" data-u="${u}"><button aria-label="פחות">−</button><input type="range" id="${k}R" aria-label="${n}" min="${a}" max="${b}" value="${v}"><button aria-label="יותר">+</button></div>`;
function bindSliders() {
  $('card').querySelectorAll('.sl').forEach(d => { const [m, i, p] = d.children, k = d.dataset.k, set = v => { i.value = v; cfg[k] = +i.value; cfg.mine[k] = 1; $(k + 'V').textContent = i.value + d.dataset.u; if (k === 'speed' && run) run.adj = 1; persist(); }; i.addEventListener('input', () => set(i.value)); m.addEventListener('click', () => set(+i.value - 1)); p.addEventListener('click', () => set(+i.value + 1)); });
}
let tab = 'topics', open = null;
function parent() {
  if (mode === 'run') paused = true;
  const y = $('card').scrollTop, T = { topics: 'תרגילים', speed: 'קצב', score: 'ניקוד', stats: 'מעקב' };
  const done = () => { if (!activeTopics(cfg).length) return note('צריך לפחות נושא אחד עם תרגילים'); persist(); mode === 'run' ? resume() : (hide(), drawHome()); };
  sheet(`<div class="head"><h2>הגדרות להורים</h2><button class="x">סיום</button></div><div class="tabs" role="tablist">${Object.entries(T).map(([k, n]) => `<button role="tab" data-tab="${k}" aria-selected="${k === tab}">${n}</button>`).join('')}</div>${PANELS[tab]()}`, { close: done });
  $('card').scrollTop = y; on('.x', done); on('[data-tab]', b => { tab = b.dataset.tab; parent(); $('card').scrollTop = 0; }); bindSliders(); bindParent();
}
const seg = (k, opts) => `<div class="seg">${opts.map(([v, n]) => `<button data-set="${k}" data-v="${v}" aria-pressed="${String(cfg[k]) === String(v)}">${n}</button>`).join('')}</div>`;
const sw = (k, n, d) => `<div class="opt"><div><b>${n}</b><small>${d}</small></div><button class="sw" role="switch" aria-label="${n}" data-sw="${k}" aria-checked="${!!cfg[k]}"></button></div>`;
const PANELS = {
  topics: () => `<h3>כיתות (אפשר לבחור כמה)</h3><div class="seg">${Object.entries(GRADES).map(([k, G]) => `<button data-grade="${k}" aria-pressed="${cfg.grades.includes(k)}">${G.n}</button>`).join('')}</div><p class="hint">קובע מחדש את הנושאים והמספרים. בכמה כיתות מקבלים תרגילים מכולן, בקצב של הנוחה מביניהן. קצב וניקוד ששיניתם בעצמכם נשארים.</p>${Object.keys(cfg.mine).length ? '<button class="ed" id="def">לחזור לכל ברירות המחדל של הכיתה</button>' : ''}
    <h3>נושאים ומספרים</h3><p class="hint">כאן מסמנים את המספרים: לוחצים על „לבחור מספרים” ליד הנושא, ונוגעים במספרים שרוצים.</p>${Object.entries(TOPICS).map(([t, d]) => {
      const c = cfg.topics[t], n = pool(t, cfg).length, ex = n ? label(pool(t, cfg)[n >> 1]) : '';
      return `<div class="top"><div class="r"><button class="sw" role="switch" aria-label="${d.n}" data-top="${t}" aria-checked="${c.on}"></button><div class="name"><b>${d.n}</b><small class="${c.on && !n ? 'warn' : ''}">${n ? `${n === 1 ? 'תרגיל אחד' : n + ' תרגילים'}, למשל <bdi dir="${'cmp count seq'.includes(t) ? 'rtl' : 'ltr'}">${ex}</bdi>` : d.need ? 'צריך לסמן לפחות 3 מספרים' : 'לא סומנו מספרים מתאימים'}</small><small style="white-space:nowrap">מסומנים: <bdi dir="ltr">${c.nums.length ? c.nums.slice(0, 4).join(', ') + (c.nums.length > 4 ? ' …' : '') : 'אין'}</bdi></small></div><button class="ed" data-ed="${t}" aria-expanded="${open === t}">${open === t ? 'סיימתי' : 'לבחור מספרים'}</button></div>
      ${open === t ? `<p class="hint" style="margin-top:8px">${d.hint}:</p><div class="chips">${[...new Set([...d.chips, ...c.nums])].sort((a, b) => a - b).map(v => `<button data-n="${v}" aria-pressed="${c.nums.includes(v)}">${v}</button>`).join('')}</div>
      <div class="quick"><button data-q="all">הכול</button><button data-q="none">ניקוי</button>${d.max >= 100 ? '<button data-q="tens">עשרות</button>' : ''}</div>
      <div class="quick" style="margin-top:8px"><label for="from">מ־</label><input type="number" id="from" inputmode="numeric" min="${d.min}" max="${d.max}"><label for="to">עד</label><input type="number" id="to" inputmode="numeric" min="${d.min}" max="${d.max}"><button data-q="add">הוספה</button></div><p class="hint">אפשר להוסיף כל מספר מ־${d.min} עד ${d.max}. למספר אחד ממלאים רק את התיבה הראשונה.</p>` : ''}</div>`;
    }).join('')}
    <h3>איך משתמשים במספרים שסימנתם?</h3>${seg('pair', [['strict', 'רק מה שסימנתי'], ['full', 'מה שסימנתי עם 1 עד 10']])}<p class="hint">${cfg.pair === 'strict' ? 'סימנתם 3 ו־4? יופיעו רק 3×3, 3×4 ו־4×4. זה תקף גם לחיבור ולחיסור. בחילוק, המחלק והתשובה הם מהמסומנים.' : 'סימנתם 7? יופיע כל הלוח, מ־7×1 עד 7×10. תקף לחיבור, לחיסור, לכפל ולחילוק.'}</p>
    <h3>בחיבור ובחיסור, המספר הכי גדול בתרגיל</h3>${seg('sumMax', [[10, 'עד 10'], [20, 'עד 20'], [100, 'עד 100'], [0, 'בלי הגבלה']])}${sw('missing', 'תרגילי נעלם', 'חלק מהתרגילים יהיו כמו 3 + ? = 7')}`,
  speed: () => `<h3></h3>${slider('speed', 'מהירות הריצה', cfg.speed, 1, 10)}<h3></h3>${slider('think', 'זמן לכל שאלה', cfg.think, 3, 30, ' שניות')}
    ${sw('wait', 'עצירה לפני השערים', 'פועל: הדמות מחכה עד שבוחרים תשובה. כבוי: רצים בלי לעצור, והמסלול שנמצאים בו הוא התשובה')}${sw('auto', 'קצב שמסתגל', 'מאיץ מעט אחרי הצלחות ומאט אחרי טעויות')}${sw('voice', 'הקראת שאלות', 'כל תרגיל נשמע אוטומטית. גם בלי זה, הרמקול שליד התרגיל מקריא אותו')}
    <p class="hint">קול ההקראה נוצר במחשב בעזרת <bdi>BlueTTS</bdi>. הקול מבוסס על <bdi>LibriTTS-R</bdi>, ברישיון <bdi>CC BY 4.0</bdi>.</p>
    <h3>מכשולים בדרך</h3>${seg('obst', [[0, 'בלי'], [1, 'מעט'], [2, 'הרבה']])}<h3>תשובות נכונות בכל תחנה</h3>${seg('goal', [5, 6, 8, 10, 12, 15, 20].map(v => [v, v]))}`,
  score: () => `<h3>בננות על תשובה נכונה</h3>${seg('points', [1, 2, 3, 5, 10].map(v => [v, v]))}<h3>מחירים בחנות</h3>${seg('price', [[.5, 'זול'], [1, 'רגיל'], [2, 'יקר'], [4, 'יקר מאוד']])}<p class="hint">כדי להתאים כמה זמן חוסכים לכל קנייה.</p><h3>מספר לבבות</h3>${seg('lives', [[0, 'בלי פסילות'], [3, '3'], [5, '5'], [7, '7']])}<p class="hint">בלי פסילות, טעות רק מראה את התשובה והתרגיל חוזר בהמשך. עם לבבות, כל טעות עולה לב. שינוי במספר הלבבות נכנס לתוקף בתחנה הבאה.</p>${sw('combo', 'בונוס רצף', '3 נכונות ברצף: פי 2 בננות. 6 ברצף: פי 3')}`,
  stats: () => {
    const t = Object.entries(save.tot).filter(([k]) => TOPICS[k]), hard = Object.entries(save.facts).filter(([, s]) => s.w && s.b < 3).sort((a, b) => b[1].w - a[1].w).slice(0, 12);
    return `<h3>הצלחה לפי נושא</h3>${t.length ? t.map(([k, s]) => { const p = Math.round(s.r / (s.r + s.w) * 100); return `<div class="st"><b>${TOPICS[k].n}</b><div><i style="width:${p}%"></i></div><small>${p}% מתוך ${s.r + s.w}</small></div>`; }).join('') : '<p class="hint">הנתונים יופיעו אחרי הריצה הראשונה.</p>'}
    <h3>תרגילים שכדאי לחזק</h3>${hard.length ? `<div class="miss">${hard.map(([k]) => `<bdi>${label(k)}</bdi>`).join('')}</div>` : '<p class="hint">אין כרגע.</p>'}
    <h3><label for="nm2">שם הילד או הילדה</label></h3><input type="text" id="nm2" maxlength="14" autocomplete="off" value="${esc(save.name)}"><p style="margin-top:14px"><button class="danger" id="rst">איפוס ההתקדמות</button></p>`;
  },
};
function bindParent() {
  on('#def', () => { cfg.mine = {}; applyGrade(cfg, cfg.grades); Object.assign(cfg, { points: 3, combo: true, auto: true, price: 1 }); persist(); parent(); note('ההגדרות חזרו לברירת המחדל'); });
  on('[data-grade]', b => { const k = b.dataset.grade, had = cfg.grades.includes(k); if (had && cfg.grades.length === 1) return note('צריך לפחות כיתה אחת'); applyGrade(cfg, had ? cfg.grades.filter(x => x !== k) : [...cfg.grades, k]); if (run) { run.adj = 1; run.retry = []; } persist(); parent(); });
  on('[data-set]', b => { const v = b.dataset.v; cfg[b.dataset.set] = b.dataset.set === 'pair' ? v : +v; cfg.mine[b.dataset.set] = 1; persist(); parent(); });
  on('[data-sw]', b => { cfg[b.dataset.sw] = !cfg[b.dataset.sw]; cfg.mine[b.dataset.sw] = 1; persist(); parent(); }); on('[data-top]', b => { const c = cfg.topics[b.dataset.top]; c.on = !c.on; persist(); parent(); });
  on('[data-ed]', b => { open = open === b.dataset.ed ? null : b.dataset.ed; parent(); });
  const set = a => { cfg.topics[open].nums = [...new Set(a)].sort((x, y) => x - y); cfg.topics[open].on = true; persist(); parent(); };
  on('[data-n]', b => { const v = +b.dataset.n, a = cfg.topics[open].nums; set(a.includes(v) ? a.filter(x => x !== v) : [...a, v]); });
  on('[data-q]', b => {
    const d = TOPICS[open], a = cfg.topics[open].nums, q = b.dataset.q; if (q === 'all') return set([...a, ...d.chips]); if (q === 'none') return set([]); if (q === 'tens') return set([...a, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]);
    if ($('from').value === '') return note('כותבים מספר בתיבה הראשונה'); let x = Math.round(+$('from').value), z = $('to').value === '' ? x : Math.round(+$('to').value); if (x > z) [x, z] = [z, x];
    if (x < d.min || z > d.max) return note(`אפשר מ־${d.min} עד ${d.max}`); if (a.length + z - x > 150) return note('אפשר עד 150 מספרים בנושא'); set([...a, ...Array.from({ length: z - x + 1 }, (_, i) => x + i)]);
  });
  $('nm2')?.addEventListener('input', e => { save.name = e.target.value.trim(); persist(); });
  let sure = false; $('rst')?.addEventListener('click', e => { if (!sure) { sure = true; e.target.textContent = 'למחוק כוכבים, בננות וחברים? לחיצה נוספת תמחק'; return; } reset(); location.reload(); });
}

/* ---------- קלט ---------- */
let down = null, moved = 0; const cv = $('c');
cv.addEventListener('pointerdown', e => { unlock(); down = { x: e.clientX, y: e.clientY, used: false, cam: camTo }; moved = 0; });
addEventListener('pointermove', e => { if (down && mode === 'home') { const d = e.clientX - down.x; moved = Math.max(moved, Math.abs(d)); if (moved > 8) camTo = clamp(down.cam - d * .022, -CAMW, CAMW); return; } if (!down || down.used || mode !== 'run') return; const x = e.clientX - down.x, y = e.clientY - down.y; if (Math.abs(x) > 28 && Math.abs(x) > Math.abs(y)) { down.used = true; lane(run.lane + Math.sign(x)); } else if (y < -28) { down.used = true; jump(); } });
addEventListener('pointerup', e => { if (down && mode === 'home' && moved <= 8 && e.target === cv) poke(e.clientX, e.clientY); if (down && !down.used && mode === 'run' && e.target === cv) { const l = clamp(Math.floor(e.clientX / innerWidth * 3), 0, 2); l === run.lane && run.chosen ? jump() : lane(l); } down = null; });
addEventListener('pointercancel', () => down = null);
addEventListener('keydown', e => {
  if (e.key === 'Escape') return !$('sheet').hidden ? sheetClose?.() : pause(); if (mode !== 'run' || paused || e.target.matches?.('input')) return;
  const k = e.key; if (k === 'ArrowLeft') lane(run.lane - 1); else if (k === 'ArrowRight') lane(run.lane + 1); else if (k === 'ArrowUp' || k === ' ') { e.preventDefault(); jump(); } else if ('123'.includes(k)) answer(+k - 1);
});
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'run' && !paused && !run.over) pause(); });
addEventListener('resize', W.size);

/* ---------- לולאה ---------- */
let last = performance.now(), T = 0; const look = new THREE.Vector3();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; T += dt; const tall = innerHeight > innerWidth, c = W.cam;
  if (mode === 'run') {
    if (!paused) step(dt); const x = run.px * .45; c.fov = tall ? 62 : 50; c.position.set(x, tall ? 5 : 4.2, tall ? 8.6 : 8); look.set(x * .8, tall ? 1.1 : 1.9, -5);
  } else {
    campFrame(dt); c.fov = tall ? 52 : 38; c.position.set(camX + Math.sin(T * .25) * .4, 3.4, 11); look.set(camX, tall ? 1.3 : 1.15, 0);
  }
  c.updateProjectionMatrix(); c.lookAt(look); W.heroShadow.position.set(hero.position.x, .03, hero.position.z); W.heroShadow.scale.setScalar(1 / (1 + hero.position.y * .6)); if (!paused) W.tick(dt, T); W.ren.render(W.scene, c); requestAnimationFrame(frame);
}
$('load').remove(); onVoiceFail(() => note('ההקראה לא נטענה. בדקו את החיבור לאינטרנט')); setSound(save.sound); grant(); goHome(); requestAnimationFrame(frame); if (!save.ready) welcome();
document.fonts?.load('800 40px "Playpen Sans Hebrew"', '1א').catch(() => {});
if ('serviceWorker' in navigator && self === top && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
if (self === top) navigator.storage?.persist?.().catch(() => {});
window.__game = { get camTo() { return camTo; }, set camTo(v) { camTo = v; }, pals: () => pals, CAMP, WEAR, closet, save, cfg, W, get run() { return run; }, start, goHome, won, parent };
