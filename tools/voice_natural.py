"""קול טבעי: מייצר WAV לכל מפתח עם BlueTTS. שימוש: voice_natural.py <תיקיית מודל> <פלט> <קול> [מפתח ...]
אחר כך: python3 tools/voice.py --wavs <פלט>"""
import sys, os, json, wave, re, numpy as np
from blue_onnx import BlueTTS
U = "אפס אחת שתיים שלוש ארבע חמש שש שבע שמונה תשע עשר".split()
T = "אחת שתים שלוש ארבע חמש שש שבע שמונה תשע".split()
D = "עשרים שלושים ארבעים חמישים שישים שבעים שמונים תשעים".split()
N = {i: u for i, u in enumerate(U)}; N.update({11 + i: t + " עשרה" for i, t in enumerate(T)})
for i, d in enumerate(D):
    N[20 + i * 10] = d
    for j in range(1, 10): N[20 + i * 10 + j] = d + " ו" + U[j]
N[100], N[200], N[1000], N[2000] = "מאה", "מאתיים", "אלף", "אלפיים"
for i in range(7): N[300 + i * 100] = T[i + 2] + " מאות"
for i, h in enumerate("שלושת ארבעת חמשת ששת שבעת שמונת תשעת עשרת".split()): N[3000 + i * 1000] = h + " אלפים"
def text(k):
    if k.isdigit(): return N[int(k)] + "."
    if re.fullmatch(r"ו\d+", k): return "ו" + N[int(k[1:])] + "."
    return k if k.endswith("?") else k + ("," if k in JOIN else ".")
JOIN = {"כמה זה", "ועוד", "פחות", "כפול", "חלקי", "סוגריים", "סוף סוגריים"}   # אחריהן בא המשך, אז בלי ירידה של סוף משפט
if __name__ == "__main__":
    m, out, voice, *only = sys.argv[1:]; os.makedirs(out, exist_ok=True)
    keys = list(json.load(open(os.path.join(os.path.dirname(__file__), "../docs/voice/he.json"))))
    tts = BlueTTS(onnx_dir=f"{m}/onnx", style_json=f"{m}/voices/{voice}.json", renikud_path=f"{m}/frontend/renikud/model.onnx")
    for i, k in enumerate(keys):
        if only and k not in only: continue
        a, sr = tts.synthesize(text(k), lang="he", speed=.95, seed=int(os.environ.get("SEED", 7)), total_step=16)
        with wave.open(f"{out}/{i}.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(a, -1, 1) * 32000).astype("<i2").tobytes())
        try: ph = tts._text_processor.phonemize(text(k), "he")
        except Exception: ph = ""
        print(i, k, text(k), round(len(a) / sr, 2), ph, flush=True)
