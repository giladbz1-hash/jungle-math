import { defaults, TOPICS, GRADES, TYPES } from './learn.js';
const KEY = 'space-english-v1';
const fresh = () => ({ v: 1, ready: false, name: '', gems: 0, stage: 0, stars: {}, crew: {}, up: { engine: 0, shield: 0, radar: 0, magnet: 0 }, own: { scout: 1, coral: 1, blaze: 1 }, look: { hull: 'scout', paint: 'coral', flame: 'blaze', top: null }, goal: null, facts: {}, tot: {}, best: 0, sound: { sfx: true, music: true }, cfg: defaults() });
function load() {
  const s = fresh();
  try {
    const o = JSON.parse(localStorage.getItem(KEY));
    if (o && o.v === 1) {
      const d = s.cfg, c = o.cfg || {}, cfg = { ...d, ...c, topics: { ...d.topics }, types: { ...d.types }, off: { ...c.off }, mine: { ...c.mine }, own: Array.isArray(c.own) ? c.own.filter(x => x?.en && x?.he) : [] };
      TOPICS.forEach(t => { if (typeof c.topics?.[t.id] === 'boolean') cfg.topics[t.id] = c.topics[t.id]; }); for (const t in TYPES) if (typeof c.types?.[t] === 'boolean') cfg.types[t] = c.types[t]; if (!GRADES[cfg.grade]) cfg.grade = 'c';
      Object.assign(s, o, { cfg, up: { ...s.up, ...o.up }, own: { ...s.own, ...o.own }, look: { ...s.look, ...o.look } });
    }
  } catch { /* אין אחסון: משחקים בלי שמירה */ }
  return s;
}
export const save = load();
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* */ } }
export function reset() { const { cfg, name, sound } = save; Object.assign(save, fresh(), { cfg, name, sound, ready: true }); persist(); }
