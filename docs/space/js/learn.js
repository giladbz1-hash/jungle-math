// מנוע הלמידה: כיתות, סוגי שאלות, בחירה חכמה ובניית שאלה. בלי תלות במסך, כדי שאפשר יהיה לבדוק.
import { TOPICS } from './content.js';
export { TOPICS };
const rnd = n => Math.floor(Math.random() * n);
export const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const topic = id => TOPICS.find(t => t.id === id);
export const PER = 4, STAGES = TOPICS.length * PER;                       // שלוש תחנות לימוד ותחנת שיחה בכל כוכב

export const TYPES = {
  hear: ['שומעים ובוחרים תמונה', 'שומעים מילה באנגלית ובוחרים את התמונה'],
  say: ['ערוצי הקשר', 'מופיע מה רוצים להגיד, ובוחרים איך אומרים את זה באנגלית'],
  mean: ['מה זה אומר?', 'שומעים משפט באנגלית ובוחרים את הפירוש בעברית'],
  reply: ['מה עונים?', 'חבר אומר משהו, ובוחרים תשובה מתאימה'],
  gap: ['השלמת משפט', 'בוחרים את המילה שחסרה. מתאים למי שקורא אנגלית'],
};
export const READ = { none: 'לא קוראים עדיין', he: 'קוראים עברית', en: 'קוראים גם אנגלית' };
const G = (n, read, level, types, speed, think, goal) => ({ n, read, level, types, speed, think, goal });
export const GRADES = {
  g: G('גן חובה', 'none', 1, ['hear', 'say'], 2, 14, 5),
  a: G('א׳', 'none', 1, ['hear', 'say'], 3, 13, 6),
  b: G('ב׳', 'he', 1, ['hear', 'say', 'mean', 'reply'], 3, 13, 7),
  c: G('ג׳', 'he', 2, ['hear', 'say', 'mean', 'reply'], 4, 12, 8),
  d: G('ד׳', 'en', 3, ['hear', 'say', 'mean', 'reply', 'gap'], 5, 12, 10),
  e: G('ה׳', 'en', 3, ['say', 'mean', 'reply', 'gap'], 6, 11, 10),
};
/** כיתה קובעת קריאה, רמה, סוגי שאלות וקצב. מה שההורה שינה בעצמו (mine) נשאר */
export function applyGrade(cfg, g) {
  const d = GRADES[g]; cfg.grade = g; cfg.mine ||= {};
  for (const k of ['read', 'level', 'speed', 'think', 'goal']) if (!cfg.mine[k]) cfg[k] = d[k];
  if (!cfg.mine.types) cfg.types = Object.fromEntries(Object.keys(TYPES).map(t => [t, d.types.includes(t)]));
  return cfg;
}
export const defaults = () => applyGrade({ topics: Object.fromEntries(TOPICS.map(t => [t.id, true])), off: {}, own: [], ownOn: true, points: 10, price: 1, combo: true, auto: true, wait: true, voice: true, subs: true, obst: 1, lives: 0, openAll: false, who: 'm', mine: {} }, 'c');

export const gen = (s, who) => s.replace(/\{([^|}]*)\|([^}]*)\}/g, (_, m, f) => who === 'f' ? f : m);
const own = cfg => cfg.own.map(o => ({ lv: 1, pic: false, em: '', gap: null, own: true, t: 'own', ...o }));
/** כל הפריטים של נושא שמתאימים להגדרות, לפי הסדר */
export function pool(id, cfg) {
  if (id === 'own') return cfg.ownOn ? own(cfg) : [];
  return topic(id).items.filter(i => i.lv <= cfg.level && !cfg.off[i.en] && (cfg.read !== 'none' || i.pic)).map(i => ({ ...i, t: id }));
}
export const active = cfg => TOPICS.filter(t => cfg.topics[t.id] && pool(t.id, cfg).length).map(t => t.id);
/** הפריטים החדשים של תחנה: הנושא מתחלק לשלוש תחנות לימוד */
const cutAt = (p, k) => Math.round(p.length * k / (PER - 1));
export function fresh(stage, cfg) { const p = pool(TOPICS[stage / PER | 0].id, cfg), k = stage % PER; return k === PER - 1 ? [] : p.slice(cutAt(p, k), cutAt(p, k + 1)); }
const before = (stage, cfg) => { const p = pool(TOPICS[stage / PER | 0].id, cfg); return p.slice(0, cutAt(p, stage % PER)); };
export const isTalk = stage => stage >= 0 && stage % PER === PER - 1;
export const findItem = (k, cfg) => { for (const t of TOPICS) { const i = t.items.find(x => x.en === k); if (i) return { ...i, t: t.id }; } return own(cfg).find(x => x.en === k); };
const talkAt = k => { const [t, i] = k.split('#'); return { t, ex: topic(t).talk[+i] }; };
/** שם קריא לפריט בדוח להורים */
export const label = (k, cfg) => k.includes('#') ? topic(k.split('#')[0])?.talk[+k.split('#')[1]]?.en : findItem(k, cfg)?.en;

const typesFor = (i, cfg) => Object.keys(TYPES).filter(t => cfg.types[t] && (t === 'hear' ? i.pic : t === 'mean' ? cfg.read !== 'none' : t === 'gap' ? i.gap && cfg.read === 'en' : t === 'say'));
/** בחירת השאלה הבאה: קודם טעויות שהגיע זמנן, אחר כך חומר חדש, ומה שכבר יודעים חוזר לעיתים רחוקות */
export function pick(stage, cfg, facts, last, retry) {
  const due = retry.findIndex(r => r.due <= 0 && r.k !== last); if (due >= 0) return retry.splice(due, 1)[0].k;
  const cand = [], add = (its, w) => its.forEach(i => { if (i.en !== last && !cand.some(c => c.k === i.en)) cand.push({ k: i.en, w: w / (1 + (facts[i.en]?.b || 0)) }); });
  const here = stage < 0 ? null : TOPICS[stage / PER | 0].id, on = active(cfg), talks = t => { if (cfg.types.reply) topic(t).talk.forEach((_, i) => { const k = `${t}#${i}`; if (k !== last) cand.push({ k, w: 1.2 / (1 + (facts[k]?.b || 0)) }); }); };
  if (here && cfg.topics[here]) { add(fresh(stage, cfg), 6); add(before(stage, cfg), 1.5); if (stage % PER === 2) talks(here); on.forEach(t => add(pool(t, cfg).filter(i => facts[i.en]), .5)); }
  else on.forEach(t => { add(pool(t, cfg), 1.5); talks(t); });
  add(own(cfg).filter(() => cfg.ownOn), stage < 0 || !here ? 3 : 2);
  if (!cand.length) add(pool(here || 'hello', { ...cfg, level: 3, off: {} }), 1);
  let x = Math.random() * cand.reduce((s, c) => s + c.w, 0); for (const c of cand) if ((x -= c.w) <= 0) return c.k; return cand.at(-1)?.k ?? null;
}

const words = s => s.split(' ').length;
/** מסיחים מאותו נושא, באורך דומה לתשובה, כדי שהאורך לא יסגיר */
function distract(it, cfg, need, key) {
  const seen = new Set([key(it)]), out = [], from = l => l.map(i => ({ i, d: Math.abs(words(i.en) - words(it.en)) + Math.random() * 2.5 })).sort((a, b) => a.d - b.d).forEach(({ i }) => { const v = key(i); if (out.length < 2 && need(i) && !seen.has(v)) { seen.add(v); out.push(i); } });
  if (it.t !== 'own') from(pool(it.t, cfg)); else from(own(cfg));
  if (out.length < 2) from(TOPICS.flatMap(t => pool(t.id, { ...cfg, off: {} })));
  return out;
}
/** שאלה מוכנה להצגה. לתשובה עם tune מקשיבים לפני שבוחרים */
export function make(k, cfg, force) {
  const he = s => gen(s, cfg.who), read = cfg.read;
  if (k.includes('#')) {
    const { t, ex } = talkAt(k), list = shuffle(ex.opts.map((o, i) => ({ ...o, good: !i })));
    return { k, t, type: 'reply', title: 'מה עונים?', en: ex.en, he: he(ex.he), say: ex.en, full: ex.opts[0].en, fullHe: he(ex.opts[0].he), ok: list.findIndex(o => o.good),
      opts: list.map(o => read === 'en' ? { s: o.en, ltr: true } : read === 'he' ? { em: o.em, s: he(o.he) } : { em: o.em, tune: o.en }) };
  }
  const it = findItem(k, cfg); if (!it) return null; const ts = typesFor(it, cfg), type = force || ts[rnd(ts.length)] || 'say';
  const q = { k, t: it.t, type, en: '', he: '', say: null, full: it.en, fullHe: he(it.he), em: '' }; let opts;
  if (type === 'hear') { opts = [it, ...distract(it, cfg, i => i.pic, i => i.em)].map(i => ({ em: i.em, name: he(i.he) })); Object.assign(q, { title: 'מה שמעתם?', say: it.en, en: read === 'en' ? '' : it.en }); }
  else if (type === 'mean') { opts = [it, ...distract(it, cfg, () => true, i => he(i.he))].map(i => ({ s: he(i.he) })); Object.assign(q, { title: 'מה זה אומר?', say: it.en, en: it.en }); }
  else if (type === 'gap') { opts = it.gap.words.map(s => ({ s, ltr: true })); Object.assign(q, { title: q.fullHe, gap: it.gap }); }
  else { opts = [it, ...distract(it, cfg, i => read !== 'none' || i.pic, i => i.en)].map(i => read === 'en' ? { s: i.en, ltr: true } : { tune: i.en }); Object.assign(q, { title: 'איך אומרים באנגלית?', em: it.em, he: read === 'none' && it.em ? '' : q.fullHe }); }
  const good = opts[0]; q.opts = shuffle(opts); q.ok = q.opts.indexOf(good); return q;
}
