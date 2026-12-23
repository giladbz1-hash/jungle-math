// צלילים ומוזיקה מסונתזים, בלי קבצים
let ac, master, mus, timer, step = 0, next = 0, on = { sfx: true, music: true };
export function unlock() { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .3; mus.connect(master); } if (ac.state === 'suspended') ac.resume().catch(() => {}); music(); }
export function setSound(s) { on = s; if (!on.music) { clearInterval(timer); timer = 0; } else if (ac) music(); }
function note(f, at, d, type = 'triangle', v = .3, to = master, f2) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, at + d); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + .008); g.gain.exponentialRampToValueAtTime(.001, at + d); o.connect(g).connect(to); o.start(at); o.stop(at + d + .02); }
const S = {
  tap: t => note(520, t, .07, 'sine', .2), lane: t => note(330, t, .09, 'sine', .16, master, 480), jump: t => note(260, t, .24, 'sine', .3, master, 700),
  banana: t => { note(880, t, .09, 'triangle', .22); note(1320, t + .06, .13, 'triangle', .2); },
  ok: t => [523, 659, 784, 1047].forEach((f, i) => note(f, t + i * .07, .28, 'triangle', .32)), bad: t => { note(294, t, .22, 'triangle', .3); note(220, t + .16, .36, 'triangle', .3); },
  bump: t => note(150, t, .24, 'square', .14, master, 60), win: t => [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => note(f, t + i * .12, .34, 'triangle', .34)), open: t => [392, 494, 587, 784, 988].forEach((f, i) => note(f, t + i * .05, .4, 'sine', .28)),
};
export function sfx(n) { if (ac && on.sfx && ac.state === 'running') S[n](ac.currentTime + .005); }
const SC = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3], MEL = [0, -1, 2, 3, -1, 4, 3, -1, 2, -1, 4, 5, -1, 4, 2, -1, 1, -1, 2, 4, -1, 3, 2, -1, 0, 2, -1, 3, 1, -1, 0, -1], BASS = [130.8, 110, 146.8, 98];
function music() {
  if (timer || !on.music || !ac) return; next = ac.currentTime + .1;
  timer = setInterval(() => { if (ac.state !== 'running' || document.hidden) { next = ac.currentTime + .1; return; }
    while (next < ac.currentTime + .25) { const i = step % 32, m = MEL[i]; if (m >= 0) note(SC[m] * (step % 128 > 63 && i % 8 === 0 ? 2 : 1), next, .5, 'sine', .34, mus); if (i % 4 === 0) note(BASS[(step >> 3) % 4], next, .34, 'triangle', .4, mus); if (i % 2) note(i % 4 === 3 ? 190 : 140, next, .07, 'sine', .22, mus, 80); step++; next += .19; } }, 70);
}

/* ---------- הקראה ----------
   say הוא רשימה כמו ['כמה זה', 7, 'כפול', 8]. כל חלק הוא הקלטה בתוך voice/he.mp3, והזמנים ב-voice/he.json.
   קול המכשיר נכנס רק אם ההקלטות לא נטענו. */
export function numClips(n) {                                          // 345 => ['300', '45'], 120 => ['100', 'ו20']
  if (n <= 100) return [String(n)];
  const out = [], th = Math.floor(n / 1000) * 1000, h = Math.floor(n % 1000 / 100) * 100, r = n % 100;
  if (th) out.push(String(th));
  if (h) out.push(th && !r ? 'ו' + h : String(h));
  if (r) out.push(r <= 20 || r % 10 === 0 ? 'ו' + r : String(r));
  return out;
}
export const clipsOf = say => say.flatMap(p => typeof p === 'number' ? numClips(p) : [p]);
let bank, playing = [], turn = 0;
function loadBank() {
  return bank ||= Promise.all([fetch('voice/he.json').then(r => { if (!r.ok) throw 0; return r.json(); }), fetch('voice/he.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })])
    .then(([map, raw]) => new Promise((ok, no) => ac.decodeAudioData(raw, buf => ok({ map, buf }), no))).catch(e => { bank = null; throw e; });
}
const duck = v => { if (mus) mus.gain.setTargetAtTime(v, ac.currentTime, .08); };
export function speak(say) { hush(); const me = turn; unlock(); clips(say, me); }
/** טוען את ההקלטות מראש, כדי שהשאלה הראשונה לא תתעכב */
export function warmVoice() { if (ac) loadBank().catch(() => {}); }
/** גיבוי בלבד: ההקלטות לא נטענו, אז מנסים את הקול של המכשיר */
function device(say, me) {
  const v = heVoice(); if (!v) return failed();
  try { const u = new SpeechSynthesisUtterance(say.join(' ')); u.lang = v.lang; u.voice = v; u.rate = .9; u.onerror = () => { if (me === turn) failed(); }; speechSynthesis.resume(); speechSynthesis.speak(u); } catch { failed(); }
}
const heVoice = () => { try { return speechSynthesis.getVoices().find(v => /^(he|iw)/i.test(v.lang)); } catch { return null; } };
heVoice();                                                              // מבקש מהדפדפן לטעון את רשימת הקולות מראש
async function clips(say, me) {
  try {
    if (!ac) throw 0;
    const { map, buf } = await loadBank(), list = clipsOf(say); if (me !== turn) return;
    if (ac.state !== 'running') await ac.resume(); if (me !== turn) return;
    if (list.some(c => !map[c])) throw 0;
    let at = ac.currentTime + .05; duck(.08);
    for (const c of list) { const [a, d] = map[c], s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = 2; s.buffer = buf; s.connect(g).connect(master); s.start(at, a, d); at += d + .06; playing.push(s); }
    playing[playing.length - 1].onended = () => { if (me === turn) { playing = []; duck(.3); } };
  } catch { if (me === turn) { duck(.3); device(say, me); } }
}
let failed = () => {}; export const onVoiceFail = f => failed = f;
export function hush() { turn++; playing.forEach(s => { s.onended = null; try { s.stop(); } catch { /* */ } }); if (ac) duck(.3); playing = []; try { if (window.speechSynthesis?.speaking || window.speechSynthesis?.pending) window.speechSynthesis.cancel(); } catch { /* */ } }
