import { TOPICS, TYPES, READ, GRADES, PER, STAGES, applyGrade, defaults, pool, fresh, active, isTalk, topic, label, pick, make, gen, shuffle } from './learn.js';
import { save, persist, reset } from './store.js';
import { THREE, createWorld, makeShip, makeAlien, poseAlien, bake, flameColors, HULLS, PAINTS, FLAMES, TOPS, CREW, REGIONS, LX } from './world.js';
import { unlock, setSound, sfx, speak, hush, duration, warmVoice, onVoiceFail, canSpeakOwn } from './audio.js';

const $ = i => document.getElementById(i), cfg = save.cfg, rnd = n => Math.floor(Math.random() * n), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ic = (n, c = '') => `<svg class="${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`, GEM = ic('gem'), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), he = s => esc(gen(s, cfg.who)), fm = (m, f) => cfg.who === 'f' ? f : m;
const W = createWorld($('c')); W.size();
let ship, mode = 'home', run = null, paused = false, pals = [], sheetClose = null, T = 0, pep = 0;
export const UPS = {
  engine: { n: 'מנוע טורבו', em: '🚀', d: 'עוד 2 קריסטלים על כל תשובה נכונה, ודחיפה חזקה יותר', p: [150, 350, 700, 1200] },
  shield: { n: 'מגן אנרגיה', em: '🛡️', d: 'סופג טעות או פגיעה אחת בכל טיסה, והרצף נשמר', p: [200, 500, 1000] },
  radar: { n: 'מכ״ם', em: '📡', d: 'מעלים תשובה שגויה, פעם אחת בכל טיסה', p: [150, 400, 900] },
  magnet: { n: 'מגנט', em: '🧲', d: 'מושך קריסטלים גם מהנתיבים שליד', p: [120, 300, 600] },
};

/* ---------- עזרים ---------- */
function toast(t) { const e = $('toast'); e.innerHTML = t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
let noteT; function note(t) { const e = $('note'); e.textContent = t; e.classList.toggle('low', mode === 'run' && $('sheet').hidden); e.classList.add('on'); clearTimeout(noteT); noteT = setTimeout(() => e.classList.remove('on'), 2800); }
function sheet(html, { wide, clear, close } = {}) { $('card').innerHTML = html; $('card').className = wide ? 'wide' : ''; $('sheet').className = clear ? 'clear' : ''; $('sheet').hidden = false; $('card').scrollTop = 0; $('card').focus({ preventScroll: true }); sheetClose = close || null; }
function hide() { hush(); $('sheet').hidden = true; sheetClose = null; }
const on = (sel, fn, root = $('card')) => root.querySelectorAll(sel).forEach(b => b.addEventListener('click', e => { sfx('tap'); fn(b, e); }));
/** לחיצה ארוכה להגדרות ההורים, כדי שילדים לא ישנו בטעות. Enter במקלדת פותח מיד */
function holdOpen(b, fn) {
  let t = 0; const stop = () => { clearTimeout(t); t = 0; b.classList.remove('hold'); };
  b.addEventListener('pointerdown', () => { b.classList.add('hold'); t = setTimeout(() => { stop(); fn(); }, 1000); });
  for (const e of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(e, () => { if (t) { stop(); if (e === 'pointerup') note('להורים: לוחצים לחיצה ארוכה'); } });
  b.addEventListener('contextmenu', e => e.preventDefault()); b.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); fn(); } });
}
let studio = null; const thumbs = {};
function shoot(g, ry = 0, zoom = 1) {
  if (!studio) { const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(320, 320); const s = new THREE.Scene(), l = new THREE.DirectionalLight('#fff', 2.3); l.position.set(-2, 4, 5); s.add(l, new THREE.HemisphereLight('#fff', '#b9a9e8', 2.2)); studio = { r, s, c: new THREE.PerspectiveCamera(30, 1, .1, 90) }; }
  const { r, s, c } = studio, h = new THREE.Group(); h.add(g); g.rotation.y = ry; const b = new THREE.Box3().setFromObject(h), m = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()), d = Math.max(z.x, z.y, z.z) * 2.05 / zoom; c.position.set(m.x, m.y + d * .32, m.z + d); c.lookAt(m); s.add(h); r.render(s, c); s.remove(h); return r.domElement.toDataURL();
}
const face = id => thumbs[id] ||= (() => { const g = makeAlien(id); poseAlien(g, 1, 'wave'); return shoot(g, .15); })();
const shipPic = (look, up = {}) => { const g = makeShip(look, up); g.userData.live(1, .7); if (g.userData.bubble) g.userData.bubble.visible = false; return shoot(g, 2.5, 1.55); };
const cost = p => Math.max(5, Math.round(p * cfg.price / 5) * 5);
const gems = n => `${GEM}<bdi>${n}</bdi>`;

/* ---------- בית ---------- */
function setShip() { if (ship) W.scene.remove(ship); ship = makeShip(save.look, save.up); W.scene.add(ship); }
const SPOT = [[-1.55, 2.2], [1.55, 2.2], [-2.35, -.9], [2.35, -.9], [-.9, -3.4], [.9, -3.4], [-3.1, -3.9], [3.1, -3.9]];
function goHome() {
  mode = 'home'; run = null; paused = false; hide(); W.items.slice().forEach(W.kill); W.gate.visible = W.track.visible = false; W.base.visible = true; W.setRegion(0); setShip(); pals.forEach(p => W.scene.remove(p));
  pals = TOPICS.filter(t => save.crew[t.id]).map((t, i) => { const g = makeAlien(t.id), [x, z] = SPOT[i]; g.position.set(x, 0, z); g.scale.setScalar(.82); g.userData.hop = 0; W.scene.add(g); return g; });
  $('hud').hidden = true; $('home').hidden = false; drawHome();
}
const itemOf = id => { for (const [s, L] of [['hull', HULLS], ['paint', PAINTS], ['flame', FLAMES], ['top', TOPS]]) if (L[id]) return { s, n: s === 'hull' ? L[id].n : L[id][0], p: s === 'hull' ? L[id].p : L[id][1] }; };
const goalOf = () => { const id = save.goal; if (!id) return null; if (UPS[id]) { const l = save.up[id]; return l < UPS[id].p.length ? { n: `${UPS[id].n} דרגה ${l + 1}`, p: UPS[id].p[l], tab: 'up' } : null; } const i = itemOf(id); return i && !save.own[id] ? { ...i, tab: i.s } : null; };
$('goal').addEventListener('click', () => { const g = goalOf(); if (g) shop(g.tab); });
function drawHome() {
  const g = goalOf(); $('goal').hidden = !g; if (g) { const p = cost(g.p); $('goal').innerHTML = `<span><b>${save.gems >= p ? 'אפשר לקנות' : 'חוסכים'}: ${g.n}</b><bdi dir="ltr">${Math.min(save.gems, p)} / ${p}</bdi></span><i><i style="width:${Math.min(100, save.gems / p * 100)}%"></i></i>`; }
  const all = save.stage >= STAGES, t = TOPICS[save.stage / PER | 0]; $('hello').innerHTML = `<span class="tag">${gems(save.gems)}</span>${save.name ? `<span class="tag">${esc(save.name)}</span>` : ''}`;
  $('playT').textContent = all ? 'טיסה חופשית' : 'ממריאים!'; $('playS').textContent = all ? `השיא: ${save.best} תשובות` : isTalk(save.stage) ? `${t.n}: שיחה עם ${CREW[t.id].n}` : `${t.n}, תחנה ${save.stage % PER + 1} מתוך ${PER}`;
  $('soundBtn').innerHTML = ic(save.sound.sfx || save.sound.music ? 'say' : 'mute');
}
$('play').addEventListener('click', () => { unlock(); sfx('tap'); save.stage >= STAGES ? start(-1) : brief(save.stage); });
$('soundBtn').addEventListener('click', () => { unlock(); const v = !(save.sound.sfx || save.sound.music); save.sound = { sfx: v, music: v }; setSound(save.sound); persist(); drawHome(); });
holdOpen($('parentBtn'), () => parent());
document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => { unlock(); sfx('tap'); warmVoice(); ({ map, crew, log: () => log(), shop: () => shop() })[b.dataset.open](); }));
const head = t => `<div class="head"><h2>${t}</h2><button class="x">סגירה</button></div>`;

function welcome() {
  let g = cfg.grade; const draw = () => {
    sheet(`<h2>ברוכים הבאים לחללית</h2><p class="lead">טסים בין כוכבים ולומדים לדבר אנגלית בבית הספר.</p><h3><label for="nm">איך קוראים לך?</label></h3><input type="text" id="nm" maxlength="14" autocomplete="off" value="${esc(save.name)}">
    <h3>איך לפנות אליך?</h3><div class="seg"><button data-w="m" aria-pressed="${cfg.who === 'm'}">בן</button><button data-w="f" aria-pressed="${cfg.who === 'f'}">בת</button></div>
    <h3>באיזו כיתה?</h3><div class="seg">${Object.entries(GRADES).map(([k, G]) => `<button data-g="${k}" aria-pressed="${k === g}">${G.n}</button>`).join('')}</div><p class="hint">${{ none: 'התשובות בתמונות ובקול. לא צריך לקרוא.', he: 'התשובות בתמונות, בקול ובעברית. לא צריך לקרוא אנגלית.', en: 'חלק מהתשובות כתובות באנגלית.' }[GRADES[g].read]} אפשר לשנות בהגדרות להורים.</p><div class="stack2"><button class="go" id="w">מתחילים</button></div>`, { clear: true });
    $('nm').addEventListener('input', () => { save.name = $('nm').value.trim(); persist(); }); on('[data-w]', b => { cfg.who = b.dataset.w; draw(); }); on('[data-g]', b => { g = b.dataset.g; draw(); });
    on('#w', () => { unlock(); applyGrade(cfg, g); save.ready = true; persist(); goHome(); brief(0); });
  }; draw();
}
function map() {
  sheet(head('מפת הכוכבים') + TOPICS.map((t, i) => { const r = REGIONS[i], shut = !cfg.openAll && save.stage < i * PER;
    return `<div class="reg${shut ? ' shut' : ''}" style="background:linear-gradient(100deg,${r.sky[1]},${r.sky[0]})"><p><span>${t.em} ${t.n}</span><small>${save.crew[t.id] ? `${CREW[t.id].n} בצוות` : t.d}</small></p><div class="stops">${Array.from({ length: PER }, (_, j) => { const n = i * PER + j, st = save.stars[n] || 0, lock = !cfg.openAll && n > save.stage; return `<button data-s="${n}" class="${n === save.stage ? 'now' : ''}" ${lock ? 'disabled' : ''} aria-label="${isTalk(n) ? 'תחנת שיחה' : `תחנה ${j + 1}`}, ${st} כוכבים">${lock ? ic('lock') : isTalk(n) ? ic('chat') : j + 1}<span>${st ? [1, 2, 3].map(k => ic('star', k <= st ? 'y' : '')).join('') : ''}</span></button>`; }).join('')}</div></div>`;
  }).join('') + `<div class="stack2"><button class="alt" id="free">טיסה חופשית בלי סוף, מכל הנושאים. השיא: ${save.best}</button></div>`, { close: hide });
  on('.x', hide); on('[data-s]', b => brief(+b.dataset.s)); on('#free', () => start(-1)); $('card').querySelector('.now')?.scrollIntoView({ block: 'center' });
}
function crew() {
  sheet(head('הצוות שלי') + `<p class="hint">מצליחים בשיחה שבסוף כל כוכב, והחייזר מצטרף לבסיס.</p><div class="grid">${TOPICS.map(t => `<div class="item${save.crew[t.id] ? '' : ' shut'}"><img src="${face(t.id)}" alt=""><b>${CREW[t.id].n}</b><small>${t.n}</small>${save.crew[t.id] ? `<button data-c="${t.id}">לדבר שוב</button>` : ''}</div>`).join('')}</div>`, { wide: true, close: hide });
  on('.x', hide); on('[data-c]', b => brief(TOPICS.findIndex(t => t.id === b.dataset.c) * PER + PER - 1));
}
const bars = k => `<span class="lv" role="img" aria-label="שליטה ${save.facts[k]?.b || 0} מתוך 5">${[1, 2, 3, 4, 5].map(n => `<i class="${n <= (save.facts[k]?.b || 0) ? 'f' : ''}"></i>`).join('')}</span>`;
const wordCard = (i, n, lv) => `<button class="word1" data-hear="${n}"><span class="em">${i.em || '💬'}</span><span><b lang="en">${esc(i.en)}</b><small>${he(i.he)}</small>${lv ? bars(i.en) : ''}</span></button>`;
const bindCards = list => on('[data-hear]', b => { document.querySelectorAll('.word1.on').forEach(x => x.classList.remove('on')); b.classList.add('on', 'seen'); speak(list[+b.dataset.hear].en, { each: i => i < 0 && b.classList.remove('on') }); });
function log(id = TOPICS[Math.min(TOPICS.length - 1, save.stage / PER | 0)].id) {
  const list = pool(id, { ...cfg, read: 'he' }), tabs = [...TOPICS.map(t => [t.id, t.em, t.n]), ...(cfg.own.length ? [['own', '📝', 'המילים שלי']] : [])];
  sheet(head('המילון שלי') + `<p class="hint">לוחצים ושומעים. הפסים מראים כמה כבר יודעים.</p><div class="seg">${tabs.map(([k, e, n]) => `<button data-t="${k}" aria-pressed="${k === id}" aria-label="${n}">${e}</button>`).join('')}</div><h3>${tabs.find(t => t[0] === id)[2]}</h3><div class="cards">${list.map((i, n) => wordCard(i, n, 1)).join('')}</div>`, { wide: true, close: hide }); on('.x', hide); on('[data-t]', b => log(b.dataset.t)); bindCards(list);
}

/* ---------- סדנה ---------- */
const TABS = { up: 'שדרוגים', hull: 'חללית', paint: 'צבע', flame: 'להבה', top: 'קישוט' };
function buy(p, id) { if (save.gems < p) { save.goal = id; persist(); drawHome(); note(`חסרים עוד ${p - save.gems} קריסטלים. סימנו את זה כמטרה!`); return false; } save.gems -= p; if (save.goal === id) save.goal = null; return true; }
function shop(tab = 'up', tryOn = null) {
  const look = { ...save.look, ...(tryOn ? { [tab]: tryOn } : {}) }, L = { hull: HULLS, paint: PAINTS, flame: FLAMES, top: TOPS }[tab], y = $('sheet').hidden ? 0 : $('card').scrollTop;
  const body = tab === 'up' ? `<div class="ups">${Object.entries(UPS).map(([k, u]) => { const l = save.up[k], p = u.p[l] && cost(u.p[l]); return `<div class="up"><span>${u.em}</span><div><b>${u.n}</b><small>${u.d}${l > 1 && k !== 'engine' && k !== 'magnet' ? `. עכשיו: ${l} פעמים` : ''}</small><div class="pip">${u.p.map((_, i) => `<i class="${i < l ? 'f' : ''}"></i>`).join('')}</div></div><button data-up="${k}" ${p ? '' : 'disabled'} class="${p && save.gems >= p ? 'can' : ''}">${p ? gems(p) : 'מושלם!'}</button></div>`; }).join('')}</div>`
    : `<div class="grid">${Object.keys(L).map(id => { const i = itemOf(id), own = save.own[id], worn = save.look[tab] === id, pic = tab === 'paint' ? `<span class="swatch" style="display:block;background:linear-gradient(135deg,${L[id][2]} 50%,${L[id][3]} 50%)"></span>` : tab === 'flame' ? `<span class="swatch" style="display:block;background:radial-gradient(circle at 50% 70%,${[...L[id][2]].reverse().join(',')})"></span>` : `<img src="${tab === 'hull' ? shipPic({ ...save.look, hull: id, top: null }) : thumbs[id] ||= shoot(new THREE.Group().add(bake(TOPS[id][2]())), 2.6)}" alt="">`; return `<div class="item${look[tab] === id ? ' sel' : ''}"><button class="pic" data-try="${id}" aria-label="לנסות: ${i.n}">${pic}</button><b>${i.n}</b><button data-w="${id}" class="${!own && save.gems >= cost(i.p) ? 'can' : ''}" ${worn && tab !== 'top' ? 'disabled' : ''}>${worn ? tab === 'top' ? 'להוריד' : 'על החללית' : own ? 'לשים' : gems(cost(i.p))}</button></div>`; }).join('')}</div>`;
  sheet(head('הסדנה') + `<img class="ship" src="${shipPic(look, save.up)}" alt="החללית שלך"><p class="hint" style="text-align:center">יש לך <b>${save.gems}</b> קריסטלים</p><div class="tabs" role="tablist" style="grid-template-columns:repeat(5,auto)">${Object.entries(TABS).map(([k, n]) => `<button role="tab" data-tab="${k}" aria-selected="${k === tab}">${n}</button>`).join('')}</div>${body}`, { wide: true, close: goHome });
  $('card').scrollTop = y; on('.x', goHome); on('[data-tab]', b => shop(b.dataset.tab)); on('[data-try]', b => shop(tab, b.dataset.try));
  on('[data-up]', b => { const k = b.dataset.up, l = save.up[k]; if (!buy(cost(UPS[k].p[l]), k)) return; save.up[k]++; persist(); sfx('win'); note(`${UPS[k].n}: דרגה ${save.up[k]}!`); shop('up'); });
  on('[data-w]', b => { const id = b.dataset.w, i = itemOf(id); if (!save.own[id]) { if (!buy(cost(i.p), id)) return; save.own[id] = 1; save.look[tab] = id; sfx('win'); note(`${i.n}: שלך!`); } else save.look[tab] = tab === 'top' && save.look.top === id ? null : id; persist(); shop(tab); });
}

/* ---------- תדרוך לפני טיסה ---------- */
function brief(n) {
  const t = TOPICS[n / PER | 0], a = CREW[t.id]; warmVoice();
  if (isTalk(n)) sheet(`<h2>שיחה עם ${a.n}</h2><div style="text-align:center"><img src="${face(t.id)}" alt="" width="170" height="170"></div><p class="lead">${a.n} ידבר איתך באנגלית. מקשיבים ובוחרים מה עונים.${save.crew[t.id] ? '' : ` אחרי שיחה מוצלחת ${a.n} יצטרף לצוות.`}</p><div class="stack2"><button class="go" id="fly">ממריאים!</button><button class="alt" id="bk">חזרה</button></div>`, { clear: true, close: hide });
  else {
    const list = cfg.topics[t.id] ? fresh(n, cfg) : []; sheet(`<h2>${t.n}</h2><p class="lead">${list.length ? 'לפני ההמראה, לוחצים ושומעים את המילים החדשות:' : 'הנושא הזה כבוי בהגדרות. הטיסה תהיה עם הנושאים שנבחרו.'}</p><div class="cards">${list.map((i, k) => wordCard(i, k)).join('')}</div><div class="stack2"><button class="go" id="fly">ממריאים!</button>${list.length ? '<button class="alt" id="all">להשמיע הכול ברצף</button>' : ''}<button class="alt" id="bk">חזרה</button></div>`, { clear: true, close: hide }); bindCards(list);
    on('#all', () => speak(list.map(i => i.en), { each: k => document.querySelectorAll('.word1').forEach((e, i) => { e.classList.toggle('on', i === k); if (i === k) { e.classList.add('seen'); e.scrollIntoView({ block: 'nearest' }); } }) }));
  }
  on('#fly', () => start(n)); on('#bk', hide);
}

/* ---------- טיסה ---------- */
const speedOf = () => (3 + cfg.speed * 1.55) * (cfg.auto ? run.adj : 1);
function start(stage) {
  warmVoice(); hide(); $('home').hidden = true; $('hud').hidden = false; mode = 'run'; paused = false; pals.forEach(p => W.scene.remove(p)); pals = []; W.base.visible = false; W.track.visible = true; W.setRegion(stage < 0 ? rnd(REGIONS.length) : stage / PER | 0); setShip();
  const talk = isTalk(stage), t = stage >= 0 && TOPICS[stage / PER | 0].id;
  run = { stage, talk, queue: talk ? topic(t).talk.map((_, i) => `${t}#${i}`) : null, again: {}, goal: talk ? topic(t).talk.length : cfg.goal, right: 0, asked: 0, clean: 0, streak: 0, top: 0, lives: cfg.lives, max: cfg.lives, gems: 0, adj: 1, lane: 1, px: 0, py: 0, vy: 0, t: 0, q: null, last: null, retry: [], miss: [], slow: 0, shield: save.up.shield, radar: save.up.radar, hold: 0, wait: .8, next: 0, v: 0, pow: .6, over: false };
  W.items.slice().forEach(W.kill); sfx('boost'); ask(); hud();
}
function hud() {
  $('gems').innerHTML = gems(run.gems); const free = run.stage < 0; $('prog').firstElementChild.style.width = free ? '100%' : Math.min(100, run.right / run.goal * 100) + '%'; $('prog').lastElementChild.textContent = free ? `${run.right} נכונות` : `${Math.min(run.right, run.goal)} מתוך ${run.goal}`;
  $('lives').innerHTML = (run.max ? ic('heart', 'h').repeat(Math.max(0, run.lives)) : '') + ic('shield', 's').repeat(run.shield); $('combo').textContent = mult() > 1 ? `רצף! פי ${mult()}` : '';
  const q = run.q, live = q && !run.done && !run.gateDone; $('radar').hidden = !(run.radar && live && run.gone.size === 0); $('radar').innerHTML = `${ic('radar')} מכ״ם ${run.radar}`; $('heb').hidden = !(live && q.type === 'reply' && !run.helped); ship.userData.up = run.shield;
}
const mult = () => !cfg.combo ? 1 : run.streak >= 6 ? 3 : run.streak >= 3 ? 2 : 1;
const optHTML = (o, i) => o.tune ? `<b class="n">${i + 1}</b>${ic('say')}${o.em ? `<span class="em">${o.em}</span>` : '<span>הקשבה</span>'}` : o.s ? `<b class="n">${i + 1}</b>${o.em ? `<span class="em">${o.em}</span>` : ''}<span dir="${o.ltr ? 'ltr' : 'rtl'}" class="${o.s.length < 11 ? 'word' : ''}">${esc(o.s)}</span>` : `<span class="big">${o.em}</span>`;
const enHTML = q => q.gap ? `${esc(q.gap.pre)}<span class="slot">&nbsp;</span>${esc(q.gap.post)}` : esc(q.en);
function show(q, state = '') {
  $('q').className = state; $('qT').textContent = state === 'ok' ? 'נכון!' : state === 'bad' ? 'התשובה הנכונה:' : q.title; $('qE').textContent = state ? '' : q.em || '';
  const quiet = !state && !q.gap && !cfg.subs && q.say; $('qX').innerHTML = state ? q.gap ? `${esc(q.gap.pre)}<span class="slot in">${esc(q.gap.words[0])}</span>${esc(q.gap.post)}` : esc(q.full) : quiet ? '' : enHTML(q); $('qX').className = $('qX').textContent.length < 13 ? 'short' : '';
  $('qH').textContent = state ? q.fullHe : q.type === 'reply' ? run.helped ? q.he : '' : q.he; $('face').hidden = q.type !== 'reply'; if (q.type === 'reply') { $('face').src = face(q.t); if (!state) $('qT').textContent = `${CREW[q.t].n} אומר:`; }
  $('say').classList.toggle('none', !state && !!q.gap); $('say').lastElementChild.textContent = '';
}
function sayQ(slow) {
  const q = run?.q; if (!q) return; if (run.gateDone) return speak(q.full, { slow });
  if (q.say) return speak(q.say, { slow }); const o = q.gap ? [] : q.opts.map((x, i) => [x.tune || (x.ltr && x.s), i]).filter(([x, i]) => x && !run.gone.has(i)); if (o.length) speak(o.map(x => x[0]), { slow, each: k => glow(k < 0 ? -1 : o[k][1]) });
}
const glow = k => [...$('ans').children].forEach((b, i) => b.classList.toggle('on', i === k));
function ask(again) {
  if (!again) { let k; if (run.queue) k = run.queue.shift(); else { run.retry.forEach(r => r.due--); k = pick(run.stage, cfg, save.facts, run.last, run.retry); } const q = k && make(k, cfg); if (!q) return goHome(); run.q = q; run.last = k; run.asked++; run.slip = run.helped = false; run.gone = new Set(); }
  const q = run.q; run.done = run.chosen = run.held = false; run.tuned = -1; run.man = 0; run.says = 0; $('ans').className = ''; show(q);
  [...$('ans').children].forEach((b, i) => { b.innerHTML = optHTML(q.opts[i], i); b.className = run.gone.has(i) ? 'off' : ''; b.setAttribute('aria-label', q.opts[i].tune ? `ערוץ ${i + 1}, להקשיב` : q.opts[i].s || q.opts[i].name || `תשובה ${i + 1}`); });
  const D = Math.max(24, speedOf() * cfg.think); W.gate.position.z = -D; W.gate.visible = true; W.gates.forEach((g, i) => { g.fx = 0; g.g.visible = !run.gone.has(i); g.g.position.set(LX[i], 0, 0); g.g.rotation.set(0, 0, 0); g.g.scale.setScalar(1); const o = q.opts[i]; W.paint(i, o.s || o.tune ? {} : o); });
  W.items.slice().forEach(e => { if (Math.abs(e.o.position.z + D) < 11) W.kill(e); }); hud(); if (q.opts[0].tune || (cfg.voice && q.say)) sayQ();
}
$('say').addEventListener('click', () => { if (!run?.q) return; const slow = run.says++ % 2 === 1; $('say').lastElementChild.textContent = slow ? 'לאט' : ''; sayQ(slow); });
$('heb').addEventListener('click', () => { if (!run?.q || run.gateDone) return; run.helped = true; $('qH').textContent = run.q.he; hud(); });
$('radar').addEventListener('click', () => { if (!canMove() || !run.radar || run.gone.size || run.done || run.gateDone) return; const i = shuffle([0, 1, 2].filter(i => i !== run.q.ok))[0]; run.radar--; strike(i, 'off'); sfx('tune'); hud(); });
function strike(i, cls) { run.gone.add(i); $('ans').children[i].classList.add(cls); W.gates[i].fx = 2; }
const canMove = () => mode === 'run' && !paused && !run.over && !(run.hold > 0);
function tune(i) { run.tuned = i; sfx('tune'); [...$('ans').children].forEach((b, k) => b.classList.toggle('tuned', k === i)); speak(run.q.opts[i].tune, { each: k => glow(k < 0 ? -1 : i) }); if (!run.told) { run.told = 1; note('לוחצים שוב על אותו ערוץ כדי לבחור בו'); } }
/** היגוי: מותר תמיד. כשמחכים לפני השערים, מעבר לנתיב הוא גם הבחירה, חוץ מערוצי קשר, שם קודם מקשיבים */
function lane(i) {
  if (!canMove()) return; i = clamp(i, 0, 2); const moved = i !== run.lane; if (moved) sfx('lane'); run.lane = i; run.man = .8; if (run.done || run.gateDone) return;
  if (run.q.opts[i].tune) { if (moved || run.tuned !== i) { if (!run.gone.has(i)) tune(i); } else if (run.held) answer(i); } else if (run.held) answer(i);
}
/** בחירת תשובה. נכון: דחיפת טורבו דרך השער. שגוי: השער נסגר ומנסים שוב */
function answer(i) {
  if (!canMove() || run.gateDone || run.done || run.gone.has(i)) return; const q = run.q, b = $('ans').children[i];
  if (q.opts[i].tune && run.tuned !== i) { run.lane = i; return tune(i); }
  if (i === q.ok) { hush(); glow(-1); run.done = run.chosen = true; run.lane = i; b.classList.add('right'); $('ans').className = 'done'; sfx('boost'); hud(); return; }
  strike(i, 'no'); miss(q); if (run.over) return hud(); toast(run.saved ? 'המגן ספג!' : 'עוד ניסיון!'); hud(); setTimeout(r => { if (run === r && r.q === q && !r.done && !r.gateDone && !paused) sayQ(); }, 550, run);
}
function miss(q) {
  if (!run.slip) { const s = save.facts[q.k] ||= { b: 0, w: 0 }, t = save.tot[q.t] ||= { r: 0, w: 0 }; s.b = Math.max(0, s.b - 2); s.w++; t.w++; if (!run.queue) run.retry.push({ k: q.k, due: 3 }); if (!run.miss.some(m => m.k === q.k)) run.miss.push(q); }
  run.slip = true; run.saved = run.shield > 0; run.adj = Math.max(.8, run.adj - .06); if (run.saved) { run.shield--; sfx('shield'); W.burst(run.px, 1, 0, 24, ['#7dfff0', '#ffffff']); } else { run.streak = 0; sfx('bad'); if (run.max && --run.lives <= 0) { run.over = true; hush(); setTimeout(lost, 1500, run); } } persist();
}
function hop() { if (canMove() && run.held && !run.done && !run.gone.has(run.lane)) return answer(run.lane); if (mode !== 'run' || paused || run.over || run.py > .02) return; run.vy = 9.6; sfx('jump'); }
[...$('ans').children].forEach((b, i) => b.addEventListener('click', () => { unlock(); answer(i); }));

function pass() {
  const q = run.q; if (run.done) run.lane = q.ok; const ok = run.lane === q.ok; run.gateDone = true; hush(); glow(-1);
  $('ans').className = 'done'; $('ans').children[q.ok].classList.add('right'); W.paint(q.ok, q.opts[q.ok].em && !q.opts[q.ok].s && !q.opts[q.ok].tune ? q.opts[q.ok] : {}, 'ok');
  if (ok) {
    const s = save.facts[q.k] ||= { b: 0, w: 0 }, t = save.tot[q.t] ||= { r: 0, w: 0 }, grow = s.b < 3; let got = cfg.points + save.up.engine * 2;
    if (run.slip) got = Math.ceil(got * .3); else { if (!run.helped) s.b = Math.min(5, s.b + 1); t.r++; run.clean++; run.streak++; run.top = Math.max(run.top, run.streak); run.adj = Math.min(1.4, run.adj + .025); got = (got + (grow ? Math.ceil(cfg.points / 2) : 0)) * mult(); }
    if (run.queue && run.slip && !run.again[q.k]) { run.again[q.k] = 1; run.queue.push(q.k); } else run.right++;
    run.gems += got; W.gates[run.lane].fx = 1; W.burst(run.px, 1.3, 0, 40); sfx('ok'); toast(!run.slip && (run.streak === 3 || run.streak === 6) ? 'איזה רצף!' : `<bdi dir="ltr">+${got}</bdi> ${GEM}`);
  } else { if (!run.gone.has(run.lane)) W.paint(run.lane, q.opts[run.lane], 'bad'); W.gates[q.ok].fx = 3; miss(q); if (run.queue) { if (!run.again[q.k]) { run.again[q.k] = 1; run.queue.push(q.k); } else run.right++; } if (!run.over) toast('ננסה שוב בקרוב'); }
  show(q, ok ? 'ok' : 'bad'); run.hold = Math.max(ok ? 1.2 : 2.4, duration(q.full) + .7); if (!run.over) speak(q.full); persist(); hud();
  if (!run.over && run.stage >= 0 && run.right >= run.goal) { run.over = true; W.burst(run.px, 2, 0, 60); setTimeout(won, Math.max(1500, duration(q.full) * 1000 + 500), run); }
}
function rows(dz) {                                                  // קריסטלים ומכשולים, תמיד רחוק מהשער
  run.next -= dz; if (run.next > 0) return; run.next = Math.max(13, speedOf() * 1.7); const z = -76; if (W.gate.visible && Math.abs(W.gate.position.z - z) < 13) return;
  const L = rnd(3), M = (L + 1 + rnd(2)) % 3, r = Math.random(), line = (l, y = 0) => { for (let k = 0; k < 3; k++) W.spawn('gem', l, z - k * 1.7, y); };
  if (r < cfg.obst * .26) { if (Math.random() < .5) { W.spawn('beam', L, z); W.spawn('gem', L, z, 1.3); } else W.spawn('rock', L, z); if (cfg.obst > 1 && Math.random() < .4) W.spawn('rock', M, z); else line(M); } else line(L);
}
function bump(e) {
  e.hit = 1; if (run.shield) { run.shield--; W.burst(run.px, 1, 0, 24, ['#7dfff0', '#ffffff']); sfx('shield'); note('המגן ספג את הפגיעה'); return hud(); }
  run.slow = .8; run.gems = Math.max(0, run.gems - 2); sfx('bump'); W.burst(run.px, .8, 0, 14, ['#a79cc4', '#ffffff']); note('אופס! שני קריסטלים נפלו'); hud();
}
function pilot(r, dt) {                                              // טייס אוטומטי אחרי תשובה נכונה: אוסף, עוקף ומדלג
  const gz = W.gate.position.z, soon = -Math.max(5, r.v * .3); r.man -= dt; let to = null, beam = false, bad = -1;
  for (const e of W.items) { const z = e.o.position.z; if (z > -.4 || z < gz) continue; if (e.type === 'gem' && (!to || z > to.o.position.z)) to = e; if (z > soon && e.type === 'beam' && e.lane === r.lane) beam = true; if (z > soon * 1.6 && e.type === 'rock') bad = e.lane; }
  if (gz > -Math.max(8, r.v * .4)) r.lane = r.q.ok; else if (r.man <= 0) { r.lane = to ? to.lane : r.q.ok; if (r.lane === bad) r.lane = (bad + 1) % 3; } if (beam && r.py <= .02) { r.vy = 9.6; sfx('jump'); }
}
function step(dt) {
  const r = run, gz = W.gate.position.z; let v = speedOf(); if (r.done && !r.gateDone) v = Math.max(v * 1.6, Math.min(36, Math.max(v * 2, -gz * .8))) * (1 + save.up.engine * .08);
  if (r.slow > 0) { r.slow -= dt; v *= .35; } if (cfg.wait && !r.chosen && !r.gateDone) v *= clamp((-gz - 11) / 8, 0, 1);
  const held = cfg.wait && !r.chosen && !r.gateDone && r.v < 1 && gz > -13.5; if (held !== r.held) { r.held = held; $('ans').classList.toggle('held', held); }
  if (r.over || r.wait > 0) { r.wait -= dt; v *= r.over ? .4 : .6; } r.v += (v - r.v) * Math.min(1, dt * 6); if (v === 0 && r.v < .1) r.v = 0;
  const dz = r.v * dt; r.t += dt; W.scroll(dz); W.gate.position.z += dz; if (!r.over) rows(dz); if (r.done && !r.gateDone) pilot(r, dt);
  r.px += (LX[r.lane] - r.px) * Math.min(1, dt * 9); if (r.vy || r.py > 0) { r.vy -= 26 * dt; r.py += r.vy * dt; if (r.py <= 0) r.py = r.vy = 0; }
  const mg = save.up.magnet;
  for (const e of W.items.slice()) {
    const p = e.o.position; p.z += dz; e.o.userData.act?.(T + e.lane * 1.7, e.lane);
    if (e.type === 'gem') {
      if ((mg && p.z > -2 - mg * 2 && p.z < 1 && Math.abs(p.x - r.px) < (mg > 1 ? 4.6 : 2.6)) || (r.done && !r.gateDone && p.z > -5 && p.z > W.gate.position.z)) { const k = Math.min(1, dt * 14); p.x += (r.px - p.x) * k; p.y += (r.py - p.y) * k; }
      if (Math.abs(p.z) < Math.max(.8, dz) && Math.abs(p.x - r.px) < .95 && Math.abs(p.y - r.py) < 1.2) { r.gems++; W.burst(p.x, 1, 0, 5, ['#ffe14d']); sfx('gem'); W.kill(e); $('gems').innerHTML = gems(r.gems); continue; }
    } else { if (!e.hit && !r.done && !r.over && !(r.hold > 0) && Math.abs(p.z) < .85 && Math.abs(p.x - r.px) < 1.05 && r.py < (e.type === 'beam' ? .5 : 1.3)) bump(e); if (e.hit) { p.y += dt * 6; e.o.rotation.z += dt * 7; } }
    if (p.z > 8) W.kill(e);
  }
  if (!r.gateDone && !r.over && W.gate.position.z >= -.2 && r.q) pass();
  W.gates.forEach((g, i) => { if (g.fx === 1) { g.g.rotation.z += dt * 5; g.g.scale.multiplyScalar(1 + dt * .8); } if (g.fx === 2) { g.g.scale.multiplyScalar(Math.max(0, 1 - dt * 6)); if (g.g.scale.x < .05) g.g.visible = false; } if (g.fx === 3 || (r.held && !r.done && r.lane === i && g.fx === 0)) g.g.scale.setScalar(1.08 + Math.sin(T * 7) * .06); else if (g.fx === 0) g.g.scale.setScalar(1); });
  if (r.gateDone && W.gate.position.z > 2.6) W.gate.visible = false; if (r.hold > 0) { r.hold -= dt; if (r.hold <= 0 && !r.over) { r.gateDone = false; ask(); } }
  const lean = clamp(LX[r.lane] - r.px, -1.4, 1.4); r.pow += ((r.done && !r.gateDone ? 2.6 : .5 + r.v * .045) - r.pow) * Math.min(1, dt * 7); ship.position.set(r.px, .78 + r.py + Math.sin(T * 3) * .06, 0); ship.rotation.set(r.vy * .02 + (r.slow > 0 ? Math.sin(T * 40) * .08 : 0), -lean * .16, -lean * .42); ship.userData.live(T, r.pow);
  if (r.done && !r.gateDone) W.burst(r.px, .8 + r.py, 1.5, 1, flameColors(save.look), 2, 9);
}

/* ---------- סוף טיסה ---------- */
const report = r => `<div class="nums"><div><b>${r.right}</b>נכונות</div><div><b>${r.top}</b>רצף שיא</div><div><b>${r.gems}</b>קריסטלים</div></div>${r.miss.length ? `<h3>שווה לשמוע שוב:</h3><div class="miss">${r.miss.slice(0, 4).map((q, i) => `<button data-m="${i}"><bdi lang="en">${ic('say')} ${esc(q.full)}</bdi><small>${esc(q.fullHe)}</small></button>`).join('')}</div>` : ''}`;
const bindReport = r => on('[data-m]', b => speak(r.miss[+b.dataset.m].full));
function lost(r) {
  if (run !== r) return; save.gems += r.gems; if (r.stage < 0) save.best = Math.max(save.best, r.right); persist(); sheet(`<h2>${r.stage < 0 ? 'איזו טיסה!' : 'כמעט הגעת!'}</h2>${report(r)}<div class="stack2"><button class="go" id="ag">עוד פעם</button><button class="alt" id="hm">לבסיס</button></div>`, { clear: true, close: goHome }); bindReport(r); on('#ag', () => start(r.stage)); on('#hm', goHome);
}
function won(r) {
  if (run !== r) return; const acc = r.clean / r.asked, st = acc >= .9 ? 3 : acc >= .65 ? 2 : 1, n = r.stage, t = TOPICS[n / PER | 0], join = r.talk && !save.crew[t.id]; r.gems += st * 15; save.gems += r.gems; save.stars[n] = Math.max(save.stars[n] || 0, st); if (n === save.stage) save.stage++; if (r.talk) save.crew[t.id] = 1; save.best = Math.max(save.best, r.right); persist(); sfx('win');
  const g = goalOf(), can = g && save.gems >= cost(g.p);
  sheet(`<h2>${join ? `${CREW[t.id].n} הצטרף לצוות!` : st === 3 ? 'נחיתה מושלמת!' : 'הגענו לתחנה!'}</h2>${join ? `<div style="text-align:center"><img src="${face(t.id)}" alt="" width="170" height="170"></div>` : ''}<div class="stars" role="img" aria-label="${st} כוכבים">${[1, 2, 3].map(k => ic('star', k <= st ? 'y' : '')).join('')}</div>${report(r)}<div class="stack2">${can ? `<button class="go" id="sh">אפשר לקנות: ${g.n}</button>` : ''}<button class="${can ? 'alt' : 'go'}" id="nx">${save.stage < STAGES ? 'לתחנה הבאה' : 'לבסיס'}</button><button class="alt" id="ws">לסדנה</button><button class="alt" id="hm">לבסיס</button></div>`, { clear: true, close: goHome });
  bindReport(r); on('#hm', goHome); on('#sh', () => { goHome(); shop(g.tab); }); on('#ws', () => { goHome(); shop(); }); on('#nx', () => { goHome(); if (save.stage < STAGES) brief(save.stage); });
}

/* ---------- הפסקה והגדרות ---------- */
function pause() {
  if (mode !== 'run' || run.over || paused) return; paused = true; hush(); glow(-1);
  sheet(`<h2>הפסקה קטנה</h2><div class="stack2"><button class="go" id="rs">ממשיכים</button><div>${slider('speed', 'מהירות', cfg.speed, 1, 10)}</div><button class="alt" id="pr" style="position:relative">${ic('gear')} הגדרות להורים (לחיצה ארוכה)</button><button class="alt" id="hm">לצאת לבסיס</button></div>`, { clear: true, close: resume });
  on('#rs', resume); on('#hm', () => { save.gems += run.gems; if (run.stage < 0) save.best = Math.max(save.best, run.right); persist(); goHome(); }); bindSliders(); holdOpen($('pr'), () => parent());
}
function resume() { hide(); paused = false; if (run && !run.gateDone && !run.done) ask(true); if (run) hud(); }
$('pauseBtn').addEventListener('click', pause);
const slider = (k, n, v, a, b, u = '') => `<div class="lab"><b>${n}</b><span id="${k}V">${v}${u}</span></div><div class="sl" data-k="${k}" data-u="${u}"><button aria-label="פחות">−</button><input type="range" id="${k}R" aria-label="${n}" min="${a}" max="${b}" value="${v}"><button aria-label="יותר">+</button></div>`;
function bindSliders() { $('card').querySelectorAll('.sl').forEach(d => { const [m, i, p] = d.children, k = d.dataset.k, set = v => { i.value = v; cfg[k] = +i.value; cfg.mine[k] = 1; $(k + 'V').textContent = i.value + d.dataset.u; if (k === 'speed' && run) run.adj = 1; persist(); }; i.addEventListener('input', () => set(i.value)); m.addEventListener('click', () => set(+i.value - 1)); p.addEventListener('click', () => set(+i.value + 1)); }); }
let tab = 'topics', open = null;
function parent() {
  if (mode === 'run') paused = true; const y = $('sheet').hidden ? 0 : $('card').scrollTop, P = { topics: 'תוכן', learn: 'תרגול', game: 'משחק', stats: 'מעקב' };
  const done = () => { if (!active(cfg).length) return note('צריך לפחות נושא אחד פעיל'); if (!Object.values(cfg.types).some(Boolean)) return note('צריך לפחות סוג אחד של שאלות'); persist(); open = null; mode === 'run' ? resume() : (hide(), drawHome()); };
  sheet(`<div class="head"><h2>הגדרות להורים</h2><button class="x">סיום</button></div><div class="tabs" role="tablist">${Object.entries(P).map(([k, n]) => `<button role="tab" data-tab="${k}" aria-selected="${k === tab}">${n}</button>`).join('')}</div>${PANELS[tab]()}`, { close: done }); $('card').scrollTop = y; on('.x', done); on('[data-tab]', b => { tab = b.dataset.tab; parent(); $('card').scrollTop = 0; }); bindSliders(); bindParent();
}
const seg = (k, opts) => `<div class="seg">${opts.map(([v, n]) => `<button data-set="${k}" data-v="${v}" aria-pressed="${String(cfg[k]) === String(v)}">${n}</button>`).join('')}</div>`;
const sw = (k, n, d, v = cfg[k], a = 'data-sw') => `<div class="opt"><div><b>${n}</b><small>${d}</small></div><button class="sw" role="switch" aria-label="${n}" ${a}="${k}" aria-checked="${!!v}"></button></div>`;
const fits = t => topic(t).items.filter(i => i.lv <= cfg.level && (cfg.read !== 'none' || i.pic));
const PANELS = {
  topics: () => `<h3>כיתה</h3><div class="seg">${Object.entries(GRADES).map(([k, g]) => `<button data-grade="${k}" aria-pressed="${cfg.grade === k}">${g.n}</button>`).join('')}</div><p class="hint">קובעת רמה, קריאה, סוגי שאלות וקצב. מה ששיניתם בעצמכם נשאר.</p>${Object.keys(cfg.mine).length ? '<button class="ed" id="def">לחזור לברירות המחדל של הכיתה</button>' : ''}
    <h3>רמת החומר</h3>${seg('level', [[1, 'מילים בסיסיות'], [2, 'ומשפטים שימושיים'], [3, 'ומשפטים ארוכים']])}<h3>נושאים</h3>${TOPICS.map(t => { const all = fits(t.id), n = pool(t.id, cfg).length; return `<div class="top"><div class="r"><button class="sw" role="switch" aria-label="${t.n}" data-top="${t.id}" aria-checked="${cfg.topics[t.id]}"></button><div class="name"><b>${t.em} ${t.n}</b><small>${t.d}</small><small class="${cfg.topics[t.id] && !n ? 'warn' : ''}">${n} מתוך ${all.length} ביטויים פעילים</small></div><button class="ed" data-ed="${t.id}" aria-expanded="${open === t.id}">${open === t.id ? 'סיימתי' : 'לבחור ביטויים'}</button></div>${open === t.id ? `<div class="quick" style="margin-top:8px"><button class="alt" data-q="1">לסמן הכול</button> <button class="alt" data-q="0">לנקות הכול</button></div><div class="pickl">${all.map((i, k) => `<button data-i="${k}" aria-pressed="${!cfg.off[i.en]}"><span>${i.em}</span><bdi lang="en">${esc(i.en)}</bdi><small>${he(i.he)}</small></button>`).join('')}</div>` : ''}</div>`; }).join('')}
    <h3>המילים שלנו</h3><p class="hint">מילים ומשפטים מבית הספר, למשל לקראת מבחן. הם ישתלבו בכל הטיסות.${canSpeakOwn() ? ' ההקראה שלהם בקול של המכשיר.' : ' במכשיר הזה לא נמצא קול באנגלית, ולכן הם לא יושמעו.'}</p><div class="addw"><input type="text" id="oe" dir="ltr" lang="en" maxlength="60" placeholder="English" aria-label="באנגלית" autocomplete="off" autocapitalize="off"><input type="text" id="oh" maxlength="60" placeholder="עברית" aria-label="בעברית" autocomplete="off"><button id="oa">הוספה</button></div>${cfg.own.map((o, i) => `<div class="ownl"><span><bdi lang="en"><b>${esc(o.en)}</b></bdi> · ${esc(o.he)}</span><button class="danger" data-od="${i}">מחיקה</button></div>`).join('')}${cfg.own.length ? sw('ownOn', 'לתרגל את המילים שלנו', 'אפשר לכבות בלי למחוק') : ''}`,
  learn: () => `<h3>מה הילד או הילדה קוראים?</h3>${seg('read', Object.entries(READ))}<p class="hint">${{ none: 'התשובות הן תמונות וערוצי קול בלבד. מופיעות רק מילים שיש להן תמונה ברורה.', he: 'התשובות הן תמונות, קול ועברית. לא צריך לקרוא אנגלית.', en: 'חלק מהתשובות כתובות באנגלית.' }[cfg.read]}</p><h3>סוגי שאלות</h3>${Object.entries(TYPES).map(([k, [n, d]]) => sw(k, n, d + ((k === 'gap' && cfg.read !== 'en') ? '. פועל רק כשקוראים אנגלית' : (k === 'mean' && cfg.read === 'none') ? '. פועל רק כשקוראים עברית' : ''), cfg.types[k], 'data-ty')).join('')}
    <h3>שמיעה וכתב</h3>${sw('voice', 'השמעה אוטומטית', 'כל שאלה נשמעת לבד. הרמקול משמיע שוב, ובלחיצה שנייה לאט')}${sw('subs', 'להציג את האנגלית הכתובה', 'גם מי שעוד לא קורא מתרגל לראות את המילים. כבוי: רק שמיעה')}<h3>פנייה</h3>${seg('who', [['m', 'בן'], ['f', 'בת']])}`,
  game: () => `<h3></h3>${slider('speed', 'מהירות הטיסה', cfg.speed, 1, 10)}<h3></h3>${slider('think', 'זמן לכל שאלה', cfg.think, 5, 30, ' שניות')}${sw('wait', 'עצירה לפני השערים', 'פועל: החללית מחכה עד שבוחרים. כבוי: הנתיב שנמצאים בו הוא התשובה')}${sw('auto', 'קצב שמסתגל', 'מאיץ מעט אחרי הצלחות ומאט אחרי טעויות')}<h3>תשובות נכונות בכל תחנה</h3>${seg('goal', [5, 6, 7, 8, 10, 12, 15].map(v => [v, v]))}<h3>מכשולים בדרך</h3>${seg('obst', [[0, 'בלי'], [1, 'מעט'], [2, 'הרבה']])}${sw('openAll', 'לפתוח את כל הכוכבים', 'אפשר לקפוץ לכל נושא במפה, בלי לחכות')}
    <h3>קריסטלים על תשובה נכונה</h3>${seg('points', [5, 10, 15, 20].map(v => [v, v]))}<p class="hint">על ביטוי שעוד לא שולטים בו מקבלים חצי נוסף.</p><h3>מחירים בסדנה</h3>${seg('price', [[.5, 'זול'], [1, 'רגיל'], [2, 'יקר'], [4, 'יקר מאוד']])}${sw('combo', 'בונוס רצף', '3 נכונות ברצף: פי 2 קריסטלים. 6 ברצף: פי 3')}<h3>מספר לבבות</h3>${seg('lives', [[0, 'בלי פסילות'], [3, '3'], [5, '5']])}<p class="hint">שינוי בלבבות נכנס לתוקף בטיסה הבאה.</p>`,
  stats: () => { const t = TOPICS.filter(t => save.tot[t.id]), F = Object.entries(save.facts), hard = F.filter(([k, s]) => s.w && s.b < 3 && label(k, cfg)).sort((a, b) => b[1].w - a[1].w).slice(0, 12), know = F.filter(([k, s]) => s.b >= 3 && label(k, cfg)).length;
    return `<p class="lead" style="margin-top:14px"><b>${know}</b> ביטויים בשליטה טובה, מתוך ${F.length} שתורגלו</p><h3>הצלחה לפי נושא</h3>${t.length ? t.map(t => { const s = save.tot[t.id], p = Math.round(s.r / (s.r + s.w) * 100); return `<div class="st"><b>${t.n.replace('כוכב ', '')}</b><div><i style="width:${p}%"></i></div><small>${p}% מתוך ${s.r + s.w}</small></div>`; }).join('') : '<p class="hint">הנתונים יופיעו אחרי הטיסה הראשונה.</p>'}<h3>כדאי לחזק</h3>${hard.length ? `<div class="miss">${hard.map(([k]) => `<bdi>${esc(label(k, cfg))}</bdi>`).join('')}</div>` : '<p class="hint">אין כרגע.</p>'}
    <h3><label for="nm2">שם הילד או הילדה</label></h3><input type="text" id="nm2" maxlength="14" autocomplete="off" value="${esc(save.name)}"><p style="margin-top:14px"><button class="danger" id="rst">איפוס ההתקדמות</button></p><p class="hint">קולות ההקראה באנגלית נוצרו במחשב בעזרת <bdi>Kokoro</bdi>.</p>`; },
};
function bindParent() {
  const again = () => { persist(); parent(); };
  on('#def', () => { const d = defaults(); cfg.mine = {}; applyGrade(cfg, cfg.grade); for (const k of ['points', 'price', 'combo', 'auto', 'wait', 'voice', 'subs', 'obst', 'lives', 'openAll']) cfg[k] = d[k]; again(); note('ההגדרות חזרו לברירת המחדל'); });
  on('[data-grade]', b => { applyGrade(cfg, b.dataset.grade); if (run) run.adj = 1; again(); }); on('[data-set]', b => { const k = b.dataset.set, v = b.dataset.v; cfg[k] = k === 'read' || k === 'who' ? v : +v; if (k !== 'who') cfg.mine[k] = 1; again(); });
  on('[data-sw]', b => { const k = b.dataset.sw; cfg[k] = !cfg[k]; cfg.mine[k] = 1; again(); }); on('[data-ty]', b => { const k = b.dataset.ty; cfg.types[k] = !cfg.types[k]; cfg.mine.types = 1; again(); }); on('[data-top]', b => { const k = b.dataset.top; cfg.topics[k] = !cfg.topics[k]; again(); });
  on('[data-ed]', b => { open = open === b.dataset.ed ? null : b.dataset.ed; parent(); }); const flip = (i, v) => v ? delete cfg.off[i.en] : cfg.off[i.en] = 1; on('[data-i]', b => { const i = fits(open)[+b.dataset.i]; flip(i, !!cfg.off[i.en]); again(); }); on('[data-q]', b => { fits(open).forEach(i => flip(i, b.dataset.q === '1')); again(); });
  on('#oa', () => { const en = $('oe').value.trim().replace(/[’‘]/g, "'"), h = $('oh').value.trim(); if (!/[a-z]/i.test(en) || /[^\x20-\x7e]|[#{}|]/.test(en)) return note('בתיבה הראשונה כותבים באנגלית'); if (!/[א-ת]/.test(h) || /[{}|]/.test(h)) return note('בתיבה השנייה כותבים את הפירוש בעברית'); if (label(en, cfg)) return note('הביטוי הזה כבר קיים'); cfg.own.push({ en, he: h }); again(); });
  on('[data-od]', b => { cfg.own.splice(+b.dataset.od, 1); again(); }); $('nm2')?.addEventListener('input', e => { save.name = e.target.value.trim(); persist(); });
  let sure = false; $('rst')?.addEventListener('click', e => { if (!sure) { sure = true; e.target.textContent = 'למחוק כוכבים, קריסטלים, שדרוגים וצוות? לחיצה נוספת תמחק'; return; } reset(); location.reload(); });
}

/* ---------- קלט ---------- */
let down = null; const cv = $('c');
cv.addEventListener('pointerdown', e => { unlock(); down = { x: e.clientX, y: e.clientY, used: false }; });
addEventListener('pointermove', e => { if (!down || down.used || mode !== 'run') return; const x = e.clientX - down.x, y = e.clientY - down.y; if (Math.abs(x) > 28 && Math.abs(x) > Math.abs(y)) { down.used = true; lane(run.lane + Math.sign(x)); } else if (y < -28) { down.used = true; hop(); } });
addEventListener('pointerup', e => { if (down && !down.used && e.target === cv) { if (mode === 'home') poke(e.clientX, e.clientY); else { const l = clamp(Math.floor(e.clientX / innerWidth * 3), 0, 2); l === run.lane ? hop() : lane(l); } } down = null; });
addEventListener('pointercancel', () => down = null);
addEventListener('keydown', e => { if (e.key === 'Escape') return !$('sheet').hidden ? sheetClose?.() : pause(); if (mode !== 'run' || paused || e.target.matches?.('input')) return; const k = e.key; if (k === 'ArrowLeft') lane(run.lane - 1); else if (k === 'ArrowRight') lane(run.lane + 1); else if (k === 'ArrowUp' || (k === ' ' && e.target.tagName !== 'BUTTON')) { e.preventDefault(); hop(); } else if (k >= '1' && k <= '3') answer(+k - 1); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { hush(); pause(); } }); addEventListener('resize', W.size);
function poke(x, y) {                                                // בבסיס: נוגעים בחייזר והוא אומר משהו באנגלית
  const o = W.hitAt(x, y, [ship, ...pals]); if (!o) return; if (o === ship) { pep = 1; sfx('boost'); return; }
  const id = o.userData.id, l = topic(id).talk[rnd(6)]; o.userData.hop = 1; note(`${CREW[id].n}: ${l.en} (${gen(l.he, cfg.who)})`); speak(l.en);
}

/* ---------- לולאה ---------- */
let last = performance.now(); const look = new THREE.Vector3();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; T += dt; const tall = innerHeight > innerWidth, c = W.cam;
  if (mode === 'run') { if (!paused) step(dt); const x = run ? run.px * .42 : 0; c.fov = tall ? 62 : 50; c.position.set(x, tall ? 4.9 : 4, tall ? 8.8 : 8); look.set(x * .8, tall ? .6 : 1.5, -5); }
  else { pep = Math.max(0, pep - dt * .7); ship.position.set(0, 1.75 + Math.sin(T * 1.4) * .12 + pep * .7, 0); ship.rotation.set(0, T * .35 + 2.4, Math.sin(T) * .04); ship.scale.setScalar(1.1); ship.userData.live(T, .35 + pep * 1.5); pals.forEach((p, i) => { p.userData.hop = Math.max(0, p.userData.hop - dt * .8); p.position.y = Math.abs(Math.sin(p.userData.hop * 9)) * .5; p.rotation.y = Math.sin(T * .5 + i) * .35 - p.position.x * .08; poseAlien(p, T + i * 1.7, p.userData.hop > 0 ? 'cheer' : (T + i * 2.3) % 8 < 2 ? 'wave' : 'idle'); }); c.fov = tall ? 50 : 38; c.position.set(Math.sin(T * .2) * .5, 5.2, 11.5); look.set(0, tall ? .7 : 1, 0); }
  c.updateProjectionMatrix(); c.lookAt(look); if (!paused) W.tick(dt, T); W.ren.render(W.scene, c); requestAnimationFrame(frame);
}
$('load').remove(); onVoiceFail(() => note('ההקראה לא זמינה כרגע. בדקו את החיבור לאינטרנט')); setSound(save.sound); goHome(); requestAnimationFrame(frame); if (!save.ready) welcome();
if ('serviceWorker' in navigator && self === top && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
if (self === top) navigator.storage?.persist?.().catch(() => {});
window.__game = { save, cfg, W, get run() { return run; }, start, goHome, brief, shop, parent, answer, lane };
