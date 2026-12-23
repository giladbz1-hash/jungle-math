import { TOPICS, GRADES, defaults, applyGrade, pool, pick, make } from '../docs/js/questions.js';
import assert from 'node:assert';
const only = (t, nums, x = {}) => { const c = defaults(); for (const k in c.topics) c.topics[k].on = false; c.topics[t] = { on: true, nums }; return Object.assign(c, { sumMax: 0, missing: false, pair: 'strict' }, x); };
const strip = s => s.replace(/<[^>]*>/g, '');
// 1. מצב "רק המסומנים": אף מספר זר לא מופיע בתרגיל
for (const nums of [[3, 7], [2, 5, 9], [4], [6, 8, 12, 37]]) for (const t of ['add', 'sub', 'mul', 'div', 'order']) {
  if (t === 'order' && nums.includes(37)) continue;
  const c = only(t, nums);
  for (let i = 0; i < 1500; i++) {
    const q = make(pick(c, {}, null, []), c), N = strip(q.html).match(/\d+/g).map(Number);
    if (t === 'div') { assert(nums.includes(N[1])); assert(nums.includes(N[0] / N[1])); } else N.forEach(n => assert(nums.includes(n), `${t} ${nums}: ${q.html}`));
  }
}
// 2. כל שאלה: 3 תשובות שונות, אחת נכונה, והשוויון מתקיים
for (const g in GRADES) for (const pair of ['strict', 'full']) for (const missing of [false, true]) {
  const c = Object.assign(applyGrade(defaults(), g), { pair, missing });
  for (let i = 0; i < 6000; i++) {
    const q = make(pick(c, {}, null, []), c);
    assert.equal(q.opts.length, 3); assert(q.ok >= 0);
    assert.equal(new Set(q.opts.map(o => o.v.toFixed(6))).size, 3, JSON.stringify(q)); assert(q.opts.every(o => o.v >= 0));
    if (['add', 'sub', 'mul', 'div', 'order'].includes(q.t)) { const [l, r] = strip(q.full).replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').split('='); assert.equal(eval(l), eval(r), q.full); }
    if (q.t === 'cmp') { assert.equal(q.opts[q.ok].v, Math.max(...q.opts.map(o => o.v))); q.opts.forEach(o => assert(c.topics.cmp.nums.includes(o.v))); }
  }
}
// 3. טעות חוזרת רק אם היא עדיין בטווח
const c = only('mul', [2, 3]); assert.equal(pick(c, {}, null, [{ k: 'mul:2:3', due: 0 }]), 'mul:2:3'); assert.notEqual(pick(c, {}, null, [{ k: 'mul:7:8', due: 0 }]), 'mul:7:8');
assert.equal(pick(only('cmp', [1, 2]), {}, null, []), null);
// 4. לכל שאלה אפשרית יש הקלטות לכל חלקי ההקראה
import fs from 'node:fs'; import { clipsOf, numClips } from '../docs/js/audio.js';
const vf = new URL('../docs/voice/he.json', import.meta.url), words = new Set();
for (const g in GRADES) for (const missing of [false, true]) { const c = Object.assign(applyGrade(defaults(), g), { missing }); for (let i = 0; i < 4000; i++) clipsOf(make(pick(c, {}, null, []), c).say).forEach(w => words.add(w)); }
for (let n = 0; n <= 10000; n++) numClips(n).forEach(w => words.add(w));
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify([...words])); else { const m = JSON.parse(fs.readFileSync(vf)); for (const w of words) assert(m[w], 'חסרה הקלטה: ' + w); }
console.log('ok', Object.keys(TOPICS).length, 'topics');
