// צלילים ומוזיקה מסונתזים, והקראה באנגלית מתוך voice/en.mp3
let ac, master, mus, timer, step = 0, next = 0, on = { sfx: true, music: true };
export function unlock() { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .24; mus.connect(master); } if (ac.state === 'suspended') ac.resume().catch(() => {}); music(); }
export function setSound(s) { on = s; if (!on.music) { clearInterval(timer); timer = 0; } else if (ac) music(); }
function note(f, at, d, type = 'triangle', v = .3, to = master, f2) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, at + d); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + .008); g.gain.exponentialRampToValueAtTime(.001, at + d); o.connect(g).connect(to); o.start(at); o.stop(at + d + .02); }
const FX = {
  tap: t => note(620, t, .07, 'sine', .2), lane: t => note(300, t, .12, 'sine', .16, master, 520), jump: t => note(220, t, .26, 'sine', .3, master, 760), tune: t => { note(1100, t, .05, 'square', .05); note(1500, t + .06, .05, 'square', .05); },
  gem: t => { note(1175, t, .08, 'sine', .2); note(1760, t + .05, .12, 'sine', .17); }, boost: t => { note(110, t, .7, 'sawtooth', .13, master, 660); note(440, t, .5, 'sine', .14, master, 1320); },
  ok: t => [523, 659, 784, 1047].forEach((f, i) => note(f, t + i * .06, .26, 'triangle', .26)), bad: t => { note(294, t, .22, 'triangle', .28); note(220, t + .16, .34, 'triangle', .28); }, shield: t => { note(700, t, .3, 'sine', .24, master, 260); note(1050, t + .04, .3, 'sine', .14, master, 400); },
  bump: t => note(150, t, .24, 'square', .14, master, 60), win: t => [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => note(f, t + i * .12, .34, 'triangle', .34)), open: t => [392, 494, 587, 784, 988].forEach((f, i) => note(f, t + i * .05, .4, 'sine', .26)),
};
export function sfx(n) { if (ac && on.sfx && ac.state === 'running') FX[n](ac.currentTime + .005); }
const SC = [220, 261.6, 293.7, 329.6, 392, 440, 523.3, 587.3], ARP = [0, 3, 5, 3, 1, 3, 6, 3, 2, 4, 6, 4, 0, 4, 5, 7], BASS = [110, 87.3, 130.8, 98];
function music() {
  if (timer || !on.music || !ac) return; next = ac.currentTime + .1;
  timer = setInterval(() => { if (ac.state !== 'running' || document.hidden) { next = ac.currentTime + .1; return; }
    while (next < ac.currentTime + .25) { const b = BASS[(step >> 4) % 4]; if (step % 2 === 0 || step % 7 === 3) note(SC[ARP[(step + (step >> 5)) % 16]], next, .42, 'sine', .3, mus); if (step % 4 === 0) note(b, next, .4, 'triangle', .42, mus); if (step % 8 === 4) note(180, next, .1, 'sine', .3, mus, 70); step++; next += .16; } }, 70);
}

/* ---------- הקראה ----------
   כל משפט הוא קטע mp3 עצמאי בתוך קובץ אחד. en.json: [מיקום, אורך, שניות]. מפענחים רק את מה שמשמיעים.
   מילים שההורים הוסיפו, או תקלה בטעינה: קול אנגלי של המכשיר. */
let bank, turn = 0, playing = null, slowEl = null, failed = () => {}; const done = new Map();
export const onVoiceFail = f => failed = f;
const loadBank = () => bank ||= Promise.all([fetch('voice/en.json').then(r => { if (!r.ok) throw 0; return r.json(); }), fetch('voice/en.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })]).then(([map, raw]) => ({ map, raw })).catch(e => { bank = null; throw e; });
let known = {}; export const warmVoice = () => loadBank().then(b => known = b.map).catch(() => {});
/** משך ההקלטה בשניות, כדי שהמשחק יחכה לסוף המשפט */
export const duration = s => s ? known[s]?.[2] ?? Math.min(4, .6 + s.length * .07) : 0;
const duck = v => { if (mus) mus.gain.setTargetAtTime(v, ac.currentTime, .08); };
const enVoice = () => { try { const v = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); return v.find(x => /en.US/i.test(x.lang)) || v[0]; } catch { return null; } }; enVoice();
export const canSpeakOwn = () => !!enVoice();
function device(s, slow) { return new Promise(ok => { const v = enVoice(); if (!v) { failed(); return ok(); } try { const u = new SpeechSynthesisUtterance(s); u.voice = v; u.lang = v.lang; u.rate = slow ? .55 : .85; u.onend = u.onerror = () => ok(); speechSynthesis.speak(u); setTimeout(ok, 6000); } catch { ok(); } }); }
async function clip(s, slow, me) {
  let b; try { b = await loadBank(); known = b.map; } catch { return me === turn ? device(s, slow) : 0; } if (me !== turn) return;
  const at = b.map[s]; if (!at) return device(s, slow); const raw = b.raw.slice(at[0], at[0] + at[1]);
  if (slow) { const u = URL.createObjectURL(new Blob([raw], { type: 'audio/mpeg' })), e = slowEl = new Audio(u); e.preservesPitch = e.webkitPreservesPitch = true; e.playbackRate = .65; try { await e.play(); await new Promise(ok => { e.onended = e.onpause = ok; }); URL.revokeObjectURL(u); return; } catch { if (me !== turn) return; } }
  if (!ac) return; if (ac.state !== 'running') await ac.resume().catch(() => {});
  let buf = done.get(s); if (!buf) { try { buf = await new Promise((ok, no) => ac.decodeAudioData(raw, ok, no)); } catch { return device(s, slow); } done.set(s, buf); if (done.size > 60) done.delete(done.keys().next().value); }
  if (me !== turn) return; await new Promise(ok => { const n = playing = ac.createBufferSource(), g = ac.createGain(); g.gain.value = 1.9; n.buffer = buf; n.onended = ok; n.connect(g).connect(master); n.start(); });
}
/** משמיע משפט, או רשימת משפטים בזה אחר זה. each(i) נקרא בתחילת כל אחד, ו־each(-1) בסוף */
export async function speak(what, { slow = false, each } = {}) {
  hush(); const me = turn, list = [].concat(what).filter(Boolean); if (!list.length) return; unlock(); if (ac) duck(.06);
  for (let i = 0; i < list.length; i++) { each?.(i); await clip(list[i], slow, me); if (me !== turn) return; if (i < list.length - 1) { await new Promise(r => setTimeout(r, 320)); if (me !== turn) return; } }
  each?.(-1); if (ac) duck(.24);
}
export function hush() { turn++; try { if (playing) { playing.onended = null; playing.stop(); } } catch { /* */ } playing = null; if (slowEl) { slowEl.onended = slowEl.onpause = null; slowEl.pause(); slowEl = null; } if (ac) duck(.24); try { window.speechSynthesis?.cancel(); } catch { /* */ } }
