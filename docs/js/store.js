import { defaults, TOPICS } from './questions.js';
const KEY = 'jungle-math-v1';
const fresh = () => ({ v: 1, ready: false, name: '', ban: 0, friend: 'jag', friends: {}, stage: 0, stars: {}, camp: {}, off: {}, items: {}, wear: {}, goal: null, album: {}, facts: {}, tot: {}, best: 0, sound: { sfx: true, music: true }, cfg: defaults() });
function load() {
  const s = fresh();
  try {
    const o = JSON.parse(localStorage.getItem(KEY));
    if (o && o.v === 1) { const cfg = { ...s.cfg, ...o.cfg, topics: { ...s.cfg.topics } }; for (const t in TOPICS) if (Array.isArray(o.cfg?.topics?.[t]?.nums)) cfg.topics[t] = o.cfg.topics[t]; if (!Array.isArray(o.cfg?.grades)) cfg.grades = [o.cfg?.grade || 'a']; cfg.mine = { ...o.cfg?.mine }; Object.assign(s, o, { cfg }); }
  } catch { /* אין אחסון: משחקים בלי שמירה */ }
  return s;
}
export const save = load();
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* */ } }
export function reset() { const { cfg, name, sound } = save; Object.assign(save, fresh(), { cfg, name, sound }); persist(); }
