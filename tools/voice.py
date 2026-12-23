"""בונה את docs/voice/he.mp3 ו-he.json מ-espeak-ng. ההגייה כתובה בפונמות, כי קריאת הניקוד שלו לא אמינה.
הקול שבמשחק נוצר ב-voice_natural.py. להחלפה בקול אחר: שומרים WAV לכל מפתח ברשימה KEYS ומריצים עם --wavs <תיקייה>."""
import json, subprocess, sys, tempfile, wave, array, os
U = ["'efes", "aX'at", "St'ajim", "Sal'oS", "?'aRba", "Xam'eS", "S'eS", "S'eva", "Sm'one", "t'eSa", "'eseR"]
T = ["aX'at", "St'ejm", "Sl'oS", "?aRb'a", "Xam'eS", "S'eS", "Sv'a", "Smon'e", "tS'a"]
D = ["esR'im", "SloS'im", "?aRba'im", "XamiS'im", "SiS'im", "Siv'im", "Smon'im", "tiS'im"]
N = {i: u for i, u in enumerate(U)}
N.update({11 + i: t + " esR'e" for i, t in enumerate(T)})
for i, d in enumerate(D):
    N[20 + i * 10] = d
    for j in range(1, 10): N[20 + i * 10 + j] = d + " ve" + U[j].replace("?", "")
N[100] = "m'ea"; N[200] = "mat'ajim"
for i, h in enumerate(["Sl'oS", "?aRb'a", "Xam'eS", "S'eS", "Sv'a", "Smon'e", "tS'a"]): N[300 + i * 100] = h + " me'ot"
N[1000] = "'elef"; N[2000] = "alp'ajim"
for i, h in enumerate(["Sl'oSet", "aRb'a?at", "Xam'eSet", "S'eSet", "Siv'at", "Smon'at", "tiS'at", "as'eRet"]): N[3000 + i * 1000] = h + " alaf'im"
CL = {str(k): v for k, v in N.items()}
for k in [*range(1, 21), *range(30, 91, 10), *range(100, 901, 100)]: CL["ו" + str(k)] = "ve" + N[k].replace("?", "", 1)
CL.update({
    "כמה זה": "k'ama z'e", "ועוד": "ve'od", "פחות": "paX'ot", "כפול": "kaf'ul", "חלקי": "Xelk'ej", "מה": "m'a", "ועוד כמה שווה": "ve'od k'ama Sav'e", "פחות כמה שווה": "paX'ot k'ama Sav'e",
    "כפול כמה שווה": "kaf'ul k'ama Sav'e", "חלקי כמה שווה": "Xelk'ej k'ama Sav'e", "סוגריים": "sogR'ajim", "סוף סוגריים": "s'of sogR'ajim", "כמה יש כאן?": "k'ama j'eS k'an",
    "איזה מספר הכי גדול?": "'ejze misp'aR haX'i gad'ol", "איזה מספר חסר?": "'ejze misp'aR Xas'eR", "איזה חלק צבוע?": "'ejze X'elek tsav'ua", "כמה ביחד?": "k'ama bej'aXad"})
KEYS = list(CL); R = 22050

def trim(a):
    lim = max(map(abs, a)) * .035; i = next((k for k, v in enumerate(a) if abs(v) > lim), 0); j = next((k for k in range(len(a) - 1, 0, -1) if abs(a[k]) > lim), len(a))
    a = a[max(0, i - 300):j + 900]; pk = max(map(abs, a)) or 1; g = 24000 / pk
    return array.array("h", (int(v * g) for v in a))

def main():
    ext = sys.argv[sys.argv.index("--wavs") + 1] if "--wavs" in sys.argv else None
    out, idx, dst = array.array("h", [0] * (R // 5)), {}, os.path.join(os.path.dirname(__file__), "../docs/voice")
    os.makedirs(dst, exist_ok=True)
    with tempfile.TemporaryDirectory() as t:
        for i, k in enumerate(KEYS):
            f = f"{ext}/{i}.wav" if ext else f"{t}/{i}.wav"
            if not ext:
                p = subprocess.run(["espeak-ng", "-v", "he+f2", "-s", "125", "-p", "58", "-w", f, "[[" + CL[k].replace(" ", "]] [[") + "]]"], capture_output=True, text=True, check=True)
                if p.stderr.strip(): print(k, p.stderr.strip())
            else:
                subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f, "-ar", str(R), "-ac", "1", f"{t}/{i}.wav"], check=True); f = f"{t}/{i}.wav"
            with wave.open(f) as w: assert w.getframerate() == R; a = trim(array.array("h", w.readframes(w.getnframes())))
            idx[k] = [round(len(out) / R, 3), round(len(a) / R, 3)]; out.extend(a); out.extend([0] * (R // 5))
        with wave.open(f"{t}/all.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes(out.tobytes())
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{t}/all.wav", "-b:a", "40k", f"{dst}/he.mp3"], check=True)
    json.dump(idx, open(f"{dst}/he.json", "w"), ensure_ascii=False)
    d = [v[1] for v in idx.values()]; print(len(idx), "clips", round(len(out) / R), "s; min/max", min(d), max(d))
main()
