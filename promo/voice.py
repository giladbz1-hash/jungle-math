"""קריינות הסרטון. שימוש: voice.py <תיקיית מודל> <פלט> [מזהה ...]"""
import sys, wave, numpy as np
from blue_onnx import BlueTTS
L = {
 "hook": "מוכנים להרפתקה בג'ונגל?",
 "run": "עונים נכון, והחבר שלכם טס קדימה, ואוסף את כל הבננות!",
 "worlds": "חוצים שישה עולמות. מתחמקים מהתנינים, רצים בין גחליליות, ומגיעים עד הר הגעש!",
 "chest": "בסוף כל תחנה, פותחים תיבות אוצר!",
 "friend": "פוגשים חברים חדשים, ולכל אחד יש כוח מיוחד.",
 "wear": "מלבישים את הדמות: כתר, משקפיים, כנפיים, ואפילו שובל של קשת!",
 "camp": "ובונים מחנה משלכם! אוהל, מגלשה, גלגל ענק. והחברים? באים לשחק!",
 "learn": "ותוך כדי משחק, לומדים חשבון. מגן חובה ועד כיתה הֵא.",
 "end": "ג'ונגל החשבון. יאללה, יוצאים למסע!",
}
m, out, *only = sys.argv[1:]
t = BlueTTS(onnx_dir=f"{m}/onnx", style_json=f"{m}/voices/noa.json", renikud_path=f"{m}/frontend/renikud/model.onnx")
for k, s in L.items():
    if only and k not in only: continue
    a, sr = t.synthesize(s, lang="he", speed=1.08, seed=11, total_step=24)
    i = np.where(abs(a) > .012)[0]; a = a[max(0, i[0] - 800): i[-1] + 3500]
    with wave.open(f"{out}/{k}.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(a / abs(a).max() * .9, -1, 1) * 32000).astype("<i2").tobytes())
    print(k, round(len(a) / sr, 2), flush=True)
