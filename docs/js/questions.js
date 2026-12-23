// מנוע התרגילים: לוגיקה בלבד, בלי מסך. כל נושא מחזיק רשימת מספרים משלו.
const range = (a, b, s = 1) => { const r = []; for (let i = a; i <= b; i += s) r.push(i); return r; };
const rnd = n => Math.floor(Math.random() * n);
export const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const TOPICS = {
  count: { n: 'ספירה', chips: range(1, 20), hint: 'כמה חפצים יופיעו לספירה', min: 1, max: 20 },
  cmp: { n: 'מי הכי גדול', chips: range(0, 20), hint: 'המספרים שמשווים ביניהם (לפחות 3)', min: 0, max: 1000, need: 3 },
  seq: { n: 'סדרות וקפיצות', chips: range(1, 12), hint: 'גודל הקפיצה בסדרה', min: 1, max: 100 },
  add: { n: 'חיבור', chips: range(0, 20), hint: 'המספרים שמחברים', min: 0, max: 1000, pair: true },
  sub: { n: 'חיסור', chips: range(0, 20), hint: 'המספרים שמחסרים', min: 0, max: 1000, pair: true },
  mul: { n: 'כפל', chips: range(0, 12), hint: 'המספרים שכופלים', min: 0, max: 100, pair: true },
  div: { n: 'חילוק', chips: range(1, 12), hint: 'המספר שמחלקים בו והתשובה', min: 1, max: 100, pair: true },
  order: { n: 'סדר פעולות', chips: range(1, 12), hint: 'שלושת המספרים בתרגיל', min: 1, max: 12 },
  frac: { n: 'שברים', chips: range(2, 12), hint: 'המכנים (המספר שלמטה)', min: 2, max: 12 },
};

export const GRADES = {
  gan: { n: 'גן חובה', on: { count: range(1, 10), cmp: range(0, 10), add: range(0, 5) }, x: { sumMax: 10, speed: 2, think: 14, wait: true, voice: true, goal: 6, lives: 0, missing: false, obst: 1 } },
  a: { n: 'כיתה א׳', on: { cmp: range(0, 20), seq: [1, 2], add: range(0, 10), sub: range(0, 10) }, x: { sumMax: 20, speed: 3, think: 12, wait: true, voice: true, goal: 8, lives: 0, missing: false, obst: 1 } },
  b: { n: 'כיתה ב׳', on: { seq: [2, 5, 10], add: range(1, 20), sub: range(1, 20), mul: [1, 2, 3, 4, 5, 10] }, x: { sumMax: 0, speed: 4, think: 11, wait: false, voice: false, goal: 10, lives: 0, missing: false, obst: 1 } },
  c: { n: 'כיתה ג׳', on: { add: [...range(5, 15), ...range(20, 90, 10)], sub: [...range(5, 15), ...range(20, 90, 10)], mul: range(1, 10), div: range(1, 10) }, x: { sumMax: 0, speed: 5, think: 10, wait: false, voice: false, goal: 10, lives: 0, missing: false, obst: 1 } },
  d: { n: 'כיתה ד׳', on: { mul: range(2, 12), div: range(2, 12), order: range(1, 6), frac: [2, 3, 4, 5, 6, 8] }, x: { sumMax: 0, speed: 6, think: 11, wait: false, voice: false, goal: 12, lives: 0, missing: true, obst: 2 } },
  e: { n: 'כיתה ה׳', on: { mul: range(3, 15), div: range(3, 15), order: range(2, 10), frac: range(2, 12) }, x: { sumMax: 0, speed: 7, think: 12, wait: false, voice: false, goal: 12, lives: 0, missing: true, obst: 2 } },
};

/** מחיל כיתה אחת או כמה: נושאים ומספרים מאוחדים, והקצב לפי הכיתה הנוחה מביניהן. מה שההורה קבע ידנית (cfg.mine) לא נדרס */
export function applyGrade(cfg, list) {
  const ids = Object.keys(GRADES).filter(g => [].concat(list).includes(g)), G = ids.map(g => GRADES[g]), X = k => G.map(q => q.x[k]);
  cfg.grades = ids; cfg.mine ||= {}; delete cfg.grade;
  for (const t in TOPICS) {
    const nums = [...new Set(G.flatMap(q => q.on[t] || []))].sort((a, b) => a - b);
    cfg.topics[t] = { on: !!nums.length, nums: nums.length ? nums : TOPICS[t].chips.slice(TOPICS[t].chips[0] === 0 ? 1 : 0, 10) };
  }
  const v = { pair: 'strict', sumMax: X('sumMax').includes(0) ? 0 : Math.max(...X('sumMax')), speed: Math.min(...X('speed')), think: Math.max(...X('think')), goal: Math.max(...X('goal')), obst: Math.min(...X('obst')), lives: 0, wait: X('wait').some(Boolean), voice: X('voice').some(Boolean), missing: X('missing').some(Boolean) };
  for (const k in v) if (!cfg.mine[k]) cfg[k] = v[k];
  return cfg;
}
export const defaults = () => applyGrade({ topics: {}, points: 3, combo: true, auto: true, lives: 0, price: 1 }, 'a');

const memo = new Map();
export function pool(t, cfg) {
  const T = cfg.topics[t], N = [...new Set(T.nums)].sort((a, b) => a - b), full = cfg.pair === 'full', S = cfg.sumMax || Infinity;
  const id = [t, N, full, S].join('|');
  if (memo.has(id)) return memo.get(id);
  const out = [], put = (...v) => out.push([t, ...v].join(':'));
  if (t === 'count') N.forEach(n => put(n));
  if (t === 'cmp' && N.length >= 3) N.slice(2).forEach(n => put(n));                       // n = הגדול; יש תמיד שניים קטנים ממנו
  if (t === 'seq') N.forEach(s => { for (let k = s === 1 ? 0 : 0; k <= (s === 1 ? 16 : 6); k++) put(s, k * s); });
  if (t === 'add' || t === 'mul') {
    const seen = new Set(), B = full ? range(1, 10) : N;
    for (const a of N) for (const b of B) {
      const lo = Math.min(a, b), hi = Math.max(a, b), k = lo + ':' + hi;
      if (seen.has(k) || (t === 'add' && a + b > S)) continue;
      seen.add(k); put(lo, hi);
    }
  }
  if (t === 'sub') {
    if (full) { for (const b of N) for (const r of range(0, 10)) if (b + r <= S) put(b + r, b); }
    else for (const a of N) for (const b of N) if (a >= b && a <= S) put(a, b);
  }
  if (t === 'div') for (const d of N) if (d > 0) for (const q of full ? range(1, 10) : N) put(d, q);
  if (t === 'order') for (const a of N) for (const b of N) for (const c of N) put(a, b, c);
  if (t === 'frac') for (const d of N) for (let n = 1; n < d; n++) put(d, n);
  if (memo.size > 60) memo.clear();
  memo.set(id, out);
  return out;
}
export const activeTopics = cfg => Object.keys(TOPICS).filter(t => cfg.topics[t].on && pool(t, cfg).length);
export function label(k) {
  const [t, a, b, c] = k.split(':');
  return { count: `לספור עד ${a}`, cmp: `להשוות עם ${a}`, seq: `קפיצות של ${a} מ־${b}`, add: `${a} + ${b}`, sub: `${a} − ${b}`, mul: `${a} × ${b}`, div: `${a * b} ÷ ${a}`, order: `${a}, ${b}, ${c}`, frac: `${b}/${a}` }[t];
}
export function pick(cfg, stats, last, retry) {
  const ts = activeTopics(cfg);
  if (!ts.length) return null;
  while (retry.length && retry[0].due <= 0) {                                                // טעות חוזרת אחרי שתי שאלות, אם היא עדיין בטווח שנבחר
    const k = retry.shift().k, t = k.split(':')[0];
    if (ts.includes(t) && pool(t, cfg).includes(k)) return k;
  }
  const t = ts[rnd(ts.length)], p = pool(t, cfg), w = k => { const s = stats[k]; return k === last && p.length > 1 ? 0 : s ? (6 - s.b) ** 2 : 12; };
  let sum = 0; for (const k of p) sum += w(k);
  let r = Math.random() * sum;
  for (const k of p) if ((r -= w(k)) < 0) return k;
  return p[p.length - 1];
}

const num = v => ({ v, s: String(v) });
const fr = (n, d) => ({ v: n / d, s: `${n}/${d}`, f: [n, d] });
export const optHTML = o => o.f ? `<span class="fr"><i>${o.f[0]}</i><i>${o.f[1]}</i></span>` : o.s;
function options(ans, cands) {
  const out = [ans];
  for (const c of cands) if (out.length < 3 && c.v >= 0 && Number.isFinite(c.v) && !out.some(o => Math.abs(o.v - c.v) < 1e-9)) out.push(c);
  for (let i = 1; out.length < 3; i++) if (!out.some(o => o.v === ans.v + i)) out.push(num(ans.v + i));
  return shuffle(out);
}
const near = (a, extra = []) => {
  const one = shuffle([a + 1, a - 1]), rev = +String(a).split('').reverse().join('');
  return [one[0], ...shuffle([...extra, a + 2, a - 2, ...(a >= 10 ? [a + 10, a - 10, rev] : [])]), one[1], a + 3].map(num);
};
const SLOT = '<b class="slot">?</b>';
/** בונה שאלה מלאה ממפתח. html מכיל SLOT במקום התשובה. */
export function make(k, cfg) {
  const [t, ...v] = k.split(':'), [a, b, c] = v.map(Number), miss = cfg.missing && Math.random() < .35;
  let html, say, ans, cands, title = '', pic = '';
  const flip = Math.random() < .5, x = flip ? b : a, y = flip ? a : b;
  if (t === 'count') {
    const E = ['🍌', '🦋', '🌺', '🥥', '🐸', '🍍', '🐢'][rnd(7)];
    title = 'כמה יש כאן?'; say = [title]; ans = a; html = SLOT;
    pic = `<span class="objs${a > 10 ? ' many' : ''}">${range(1, a).map(() => `<i>${E}</i>`).join('')}</span>`; cands = near(a);
  } else if (t === 'cmp') {
    const lower = cfg.topics.cmp.nums.filter(n => n < a), o = shuffle(lower.slice()).slice(0, 2);
    title = 'איזה מספר הכי גדול?'; say = [title]; html = SLOT; ans = a; cands = o.map(num);
  } else if (t === 'seq') {
    const s = [0, 1, 2, 3].map(i => b + i * a), i = 1 + rnd(3); ans = s[i]; title = 'איזה מספר חסר?';
    say = [title, ...s.map((n, j) => j === i ? 'מה' : n)]; html = s.map((n, j) => j === i ? SLOT : `<span>${n}</span>`).join('<em>,</em>'); cands = near(ans, [ans + a, ans - a]);
  } else if (t === 'add') {
    if (miss) { ans = y; html = `${x} + ${SLOT} = ${x + y}`; say = [x, 'ועוד כמה שווה', x + y]; } else { ans = a + b; html = `${x} + ${y} = ${SLOT}`; say = ['כמה זה', x, 'ועוד', y]; }
    cands = near(ans);
  } else if (t === 'sub') {
    if (miss) { ans = b; html = `${a} − ${SLOT} = ${a - b}`; say = [a, 'פחות כמה שווה', a - b]; } else { ans = a - b; html = `${a} − ${b} = ${SLOT}`; say = ['כמה זה', a, 'פחות', b]; }
    cands = near(ans);
  } else if (t === 'mul') {
    if (miss && x > 0) { ans = y; html = `${x} × ${SLOT} = ${x * y}`; say = [x, 'כפול כמה שווה', x * y]; cands = near(ans); }
    else { ans = a * b; html = `${x} × ${y} = ${SLOT}`; say = ['כמה זה', x, 'כפול', y]; cands = [...shuffle([a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b].map(num)), ...near(ans)]; }
  } else if (t === 'div') {
    if (miss) { ans = a; html = `${a * b} ÷ ${SLOT} = ${b}`; say = [a * b, 'חלקי כמה שווה', b]; } else { ans = b; html = `${a * b} ÷ ${a} = ${SLOT}`; say = ['כמה זה', a * b, 'חלקי', a]; }
    cands = near(ans);
  } else if (t === 'order') {
    const f = shuffle(b * c <= a ? [0, 1, 2] : [0, 2])[0];
    ans = f === 0 ? a + b * c : f === 1 ? a - b * c : (a + b) * c;
    html = f === 0 ? `${a} + ${b} × ${c} = ${SLOT}` : f === 1 ? `${a} − ${b} × ${c} = ${SLOT}` : `(${a} + ${b}) × ${c} = ${SLOT}`;
    say = f === 0 ? ['כמה זה', a, 'ועוד', b, 'כפול', c] : f === 1 ? ['כמה זה', a, 'פחות', b, 'כפול', c] : ['כמה זה', 'סוגריים', a, 'ועוד', b, 'סוף סוגריים', 'כפול', c];
    cands = [num(f === 0 ? (a + b) * c : f === 1 ? (a - b) * c : a + b * c), ...near(ans)];
  } else {
    const d = a, n = b;
    if (Math.random() < .5) {
      ans = fr(n, d); title = 'איזה חלק צבוע?'; say = [title]; html = SLOT; pic = pie(n, d);
      cands = shuffle([fr(d - n, d), fr(n, d + 1), fr(n + 1, d + 1), ...(n + 1 < d ? [fr(n + 1, d)] : []), ...(n > 1 ? [fr(n - 1, d)] : [])]).concat(fr(1, d + 2), fr(1, d + 3));
    } else {
      const m = 1 + rnd(d - n), F = (p) => optHTML(fr(p, d)); ans = fr(n + m, d); title = 'כמה ביחד?'; say = [title];
      html = `${F(n)} + ${F(m)} = ${SLOT}`;
      cands = [fr(n + m, 2 * d), ...(n + m < d ? [fr(n + m + 1, d)] : []), fr(n + m - 1, d), fr(1, d + 1), fr(1, d + 2)];
    }
  }
  if (!ans.s) ans = num(ans);
  const opts = options(ans, cands);
  return { k, t, title, say, html, pic, opts, ok: opts.indexOf(ans), full: html.replace(SLOT, `<b class="slot in">${optHTML(ans)}</b>`) };
}
function pie(n, d) {
  let s = '';
  for (let i = 0; i < d; i++) {
    const p = j => [50 + 44 * Math.sin(j / d * 2 * Math.PI), 50 - 44 * Math.cos(j / d * 2 * Math.PI)].map(q => q.toFixed(1)).join(' ');
    s += `<path d="M50 50L${p(i)}A44 44 0 0 1 ${p(i + 1)}Z" fill="${i < n ? '#ff4f5e' : '#fff3d6'}" stroke="#12382c" stroke-width="3" stroke-linejoin="round"/>`;
  }
  return `<svg class="pie" viewBox="0 0 100 100" aria-hidden="true">${s}</svg>`;
}
