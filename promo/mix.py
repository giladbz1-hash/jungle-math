"""פס קול: מוזיקה, צלילי המשחק בזמן המדויק וקריינות. שימוש: mix.py <תיקיית צילום> <קריינות> <shots.json> <פלט.wav>"""
import sys, json, wave, numpy as np
rec, vo, shots, out = sys.argv[1:]; SR = 44100; S = json.load(open(shots)); D = sum(round(s["dur"] * 30) / 30 for s in S); n = int((D + .1) * SR); mus, fx, voc = np.zeros(n), np.zeros(n), np.zeros(n)
def note(buf, f, at, d, typ="triangle", v=.3, f2=None):
    m = int(d * SR); t = np.arange(m) / SR; ff = f * (f2 / f) ** (t / d) if f2 else np.full(m, f); ph = np.cumsum(ff) / SR
    w = {"sine": np.sin(2 * np.pi * ph), "triangle": 2 * abs(2 * (ph % 1) - 1) - 1, "square": np.sign(np.sin(2 * np.pi * ph))}[typ]
    e = np.minimum(t / .008, 1) * (.001 / v) ** (np.maximum(t - .008, 0) / d) * v; i = int(at * SR)
    if i < 0 or i >= len(buf): return
    x = (w * e)[: len(buf) - i]; buf[i:i + len(x)] += x
seq = lambda fs, gap, d, v, ty: lambda t: [note(fx, f, t + i * gap, d, ty, v) for i, f in enumerate(fs)]
FX = {"tap": lambda t: note(fx, 520, t, .07, "sine", .2), "lane": lambda t: note(fx, 330, t, .09, "sine", .16, 480), "jump": lambda t: note(fx, 260, t, .24, "sine", .3, 700), "banana": lambda t: (note(fx, 880, t, .09, "triangle", .22), note(fx, 1320, t + .06, .13, "triangle", .2)),
      "ok": seq([523, 659, 784, 1047], .07, .28, .32, "triangle"), "bad": seq([294, 220], .16, .3, .3, "triangle"), "bump": lambda t: note(fx, 150, t, .24, "square", .14, 60), "win": seq([523, 523, 659, 784, 659, 784, 1047], .12, .34, .34, "triangle"), "open": seq([392, 494, 587, 784, 988], .05, .4, .28, "sine")}
# מוזיקה: אותה מנגינה של המשחק, מהירה יותר, עם תוף ומחיאה
SC = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3]; MEL = [0, -1, 2, 3, -1, 4, 3, -1, 2, -1, 4, 5, -1, 4, 2, -1, 1, -1, 2, 4, -1, 3, 2, -1, 0, 2, -1, 3, 1, -1, 0, -1]; BASS = [130.8, 110, 146.8, 98]; ST = .125; rng = np.random.default_rng(1)
def noise(at, d, v, hp):
    m = int(d * SR); x = rng.standard_normal(m); x = np.diff(x, prepend=0) if hp else x; i = int(at * SR); x = (x * np.exp(-np.arange(m) / SR / (d / 5)) * v)[: max(0, n - i)]; mus[i:i + len(x)] += x
for k in range(int((D - 1.6) / ST)):
    t = k * ST; i = k % 32; b = BASS[(k >> 3) % 4]; m = MEL[i]
    if m >= 0: note(mus, SC[m] * 2, t, .4, "triangle", .2); note(mus, SC[m], t, .5, "sine", .22)
    if i % 4 == 0: note(mus, 130, t, .16, "sine", .6, 45)
    if i % 8 == 4: noise(t, .12, .1, True)
    if i % 2: noise(t, .04, .045, True)
    if i % 4 in (0, 3): note(mus, b, t, .3, "triangle", .3)
    if i % 4 == 2: [note(mus, b * r, t, .16, "triangle", .07) for r in (2, 2.5 if b in (130.8, 98) else 2.4, 3)]
[note(mus, f, D - 1.6, 1.5, "triangle", .22) for f in (130.8, 261.6, 329.6, 392, 523.3)]
t0 = 0
for s in S:
    for t, k in json.load(open(f"{rec}/{s['id']}.json")): FX[k](t0 + t)
    if t0 and not s["id"][:3] == "03b": noise(t0 - .12, .22, .05, False)
    if s.get("vo"):
        k, d = s["vo"]
        with wave.open(f"{vo}/{k}.wav") as w: a = np.frombuffer(w.readframes(w.getnframes()), "<i2") / 32768; r = w.getframerate()
        a = np.interp(np.arange(int(len(a) * SR / r)) * r / SR, np.arange(len(a)), a); i = int((t0 + d) * SR); a = a[: n - i]; voc[i:i + len(a)] += a; print(s["id"], "vo", round(t0 + d, 2), "-", round(t0 + d + len(a) / SR, 2))
    t0 += round(s["dur"] * 30) / 30; print(s["id"], "ends", round(t0, 2))
w = int(.12 * SR); env = np.convolve((abs(voc) > .015).astype(float), np.ones(3 * w) / (3 * w), "same"); duck = 1 - .62 * np.minimum(1, env * 2)
x = voc * .95 + mus * .42 * duck + fx * .5 * (1 - .45 * np.minimum(1, env * 2)); x = np.tanh(x * 1.05); x *= .9 / abs(x).max()
with wave.open(out, "wb") as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x * 32767).astype("<i2").tobytes())
print("dur", round(D, 2))
