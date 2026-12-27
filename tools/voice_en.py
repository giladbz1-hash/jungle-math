"""ההקלטות באנגלית של docs/space, בעזרת Kokoro-82M (רישיון Apache 2.0).
pip install kokoro-onnx soundfile, ומורידים kokoro-v1.0.onnx ו-voices-v1.0.bin מ-github.com/thewh1teagle/kokoro-onnx/releases.
הרצה: python tools/voice_en.py <model.onnx> <voices.bin>. משפטים שכבר הוקלטו נשמרים; --all מקליט הכול מחדש.
כל קטע מקודד לבד, ו-en.json שומר [מיקום בבתים, אורך בבתים, שניות]. כך המשחק מפענח רק את מה שמשמיעים."""
import json, os, subprocess, sys
import numpy as np
from kokoro_onnx import Kokoro
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
js = "import {TOPICS as T} from './docs/space/js/content.js'; console.log(JSON.stringify(T.map(t => ({ id: t.id, items: t.items.map(i => i.en), says: t.talk.map(x => x.en), opts: t.talk.flatMap(x => x.opts.map(o => o.en)) }))))"
topics = json.loads(subprocess.run(["node", "--input-type=module", "-e", js], cwd=root, capture_output=True, text=True, check=True).stdout)
FRIEND = dict(hello="am_puck", help="af_bella", **{"class": "bf_emma"}, play="am_michael", food="am_fenrir", subj="bm_george", feel="af_sarah", after="am_puck")
want = {}
for t in topics:                                       # המילים והתשובות בקול ברור אחד, ולכל חייזר קול משלו
    for s in t["items"] + t["opts"]: want[s] = "af_heart"
for t in topics:
    for s in t["says"]: want.setdefault(s, FRIEND[t["id"]])
for s in ("scooter", "science"): want[s] = "af_bella"   # הקול הראשי לא ברור במילים האלה
d = os.path.join(root, "docs/space/voice"); os.makedirs(d, exist_ok=True); old, raw = {}, b""
if "--all" not in sys.argv and os.path.exists(d + "/en.json"): old, raw = json.load(open(d + "/en.json")), open(d + "/en.mp3", "rb").read()
k = Kokoro(sys.argv[1], sys.argv[2]); blob, idx = bytearray(), {}
for s, v in want.items():
    if s in old: p, n, t = old[s]; idx[s] = [len(blob), n, t]; blob += raw[p:p + n]; continue
    a, sr = k.create(s if s[-1] in ".!?" else s + ".", voice=v, speed=.86, lang="en-gb" if v[0] == "b" else "en-us")
    a = np.asarray(a).reshape(-1); loud = np.where(np.abs(a) > .006 * np.abs(a).max())[0]; a = a[max(0, loud[0] - int(sr * .09)):loud[-1] + int(sr * .12)]
    a = a / np.abs(a).max() * .85; f = int(sr * .03); a[-f:] *= np.linspace(1, 0, f)
    m = subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "48k", "-write_xing", "0", "-id3v2_version", "0", "-f", "mp3", "-"], input=a.astype("<f4").tobytes(), capture_output=True, check=True).stdout
    idx[s] = [len(blob), len(m), round(len(a) / sr, 2)]; blob += m
open(d + "/en.mp3", "wb").write(blob); json.dump(idx, open(d + "/en.json", "w"), ensure_ascii=False)
print(len(idx), "clips", round(sum(x[2] for x in idx.values())), "s", len(blob) // 1024, "KB; min/max", min(x[2] for x in idx.values()), max(x[2] for x in idx.values()))
