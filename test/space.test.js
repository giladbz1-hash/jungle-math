import assert from 'assert'; import fs from 'fs';
import { TOPICS, GRADES, TYPES, STAGES, PER, applyGrade, defaults, pool, fresh, pick, make, active, isTalk, findItem } from '../docs/space/js/learn.js';
const all = new Map();
for (const t of TOPICS) {
  assert.equal(t.talk.length, 6, t.id);
  for (const i of t.items) { assert(i.lv >= 1 && i.lv <= 3 && i.em && i.en && i.he, t.id + i.en); assert(!all.has(i.en), 'כפול: ' + i.en); all.set(i.en, 1); assert(!i.en.includes('#')); if (i.gap) assert.equal(new Set(i.gap.words).size, 3, i.en); }
  for (const f of [i => i.en, i => i.he]) assert.equal(new Set(t.items.map(f)).size, t.items.length, t.id);
  const p = t.items.filter(i => i.pic).map(i => i.em); assert.equal(new Set(p).size, p.length, 'תמונה כפולה: ' + t.id);
  for (const x of t.talk) { assert.equal(x.opts.length, 3, x.en); for (const f of ['em', 'en', 'he']) assert.equal(new Set(x.opts.map(o => o[f])).size, 3, x.en + f); }
}
let n = 0;
for (const g in GRADES) for (const who of ['m', 'f']) {
  const c = applyGrade(defaults(), g); c.who = who; assert.equal(active(c).length, TOPICS.length);
  for (let s = -1; s < STAGES; s++) {
    if (s >= 0 && !isTalk(s)) assert(fresh(s, c).length >= 2, `${g} ${s}`);
    let last = null; const retry = [];
    for (let r = 0; r < 40; r++) {
      const k = pick(s, c, {}, last, retry); assert(k && k !== last); last = k; const q = make(k, c); n++;
      assert.equal(q.opts.length, 3, k + q.type); assert(q.ok >= 0 && q.ok < 3); assert(c.types[q.type], g + q.type); const sig = q.opts.map(o => o.tune || o.s || o.em); assert.equal(new Set(sig).size, 3, sig.join());
      assert(!/[{}|\[\]]/.test(JSON.stringify([q.he, q.fullHe, q.title, q.opts.map(o => o.s)]).slice(1, -1).replace(/[\[\]]/g, '')), k); if (c.read === 'none') assert(q.opts.every(o => o.em || o.tune)); if (c.read === 'he') assert(q.opts.every(o => !o.ltr)); if (s >= 0 && !isTalk(s) && c.read === 'none') assert(findItem(k, c));
    }
  }
}
// טעות חוזרת, נושא כבוי, ומילים של ההורים
const c = defaults(); assert.equal(pick(0, c, {}, null, [{ k: 'pencil', due: 0 }]), 'pencil');
for (const t of TOPICS) c.topics[t.id] = t.id === 'food'; for (let i = 0; i < 100; i++) { const k = pick(0, c, {}, null, []); assert((k.split('#')[0] === 'food') || findItem(k, c).t === 'food', k); }
c.own = [{ en: 'volcano', he: 'הר געש' }]; let seen = 0; for (let i = 0; i < 300; i++) seen += pick(-1, c, {}, null, []) === 'volcano'; assert(seen > 0); for (const read of ['none', 'he', 'en']) { c.read = read; const q = make('volcano', c); assert.equal(q.opts.length, 3); }
// הקלטה לכל משפט
const vf = new URL('../docs/space/voice/en.json', import.meta.url);
if (fs.existsSync(vf)) { const v = JSON.parse(fs.readFileSync(vf)), size = fs.statSync(new URL('en.mp3', vf)).size; for (const t of TOPICS) for (const s of [...t.items.map(i => i.en), ...t.talk.flatMap(x => [x.en, ...x.opts.map(o => o.en)])]) assert(v[s], 'חסרה הקלטה: ' + s); for (const [a, b] of Object.values(v)) assert(a + b <= size); } else console.log('אין עדיין הקלטות');
console.log('space ok:', TOPICS.reduce((s, t) => s + t.items.length, 0), 'items,', n, 'questions');
