"""Fetches the cartoon pictures of the French words: OpenMoji (openmoji.org), version 15.1.0, CC BY-SA 4.0. Only the pictures our words use.
Needs the internet once. Finished files are kept. Run from the project folder: python tools/build_toons.py"""
import json, re, subprocess, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
FRONT = Path("06_Application/frontend"); OUT = FRONT / "assets/toons"; OUT.mkdir(parents=True, exist_ok=True)
BASE = "https://raw.githubusercontent.com/hfg-gmuend/openmoji/15.1.0/color/svg/"
LIST = r"""global.window = {}; const fs = require('fs'); const run = (f) => new Function('window', fs.readFileSync(f, 'utf8'))(window);
['data/french_data.js', 'data/french_plus.js', 'data/french_more.js', 'js/francais/art.js'].forEach(run); const all = new Set(window.FrArt.emojis()); window.FRENCH_DATA.ph.forEach((p) => p.w.forEach((w) => w[2] && typeof w[2] === 'string' && all.add(w[2])));
process.stdout.write(JSON.stringify([...all].map((e) => [e, [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(e)][0].segment])));"""
def get(pair):
    whole, e = pair; cps = [f"{ord(c):04X}" for c in e]; names = ["-".join(c for c in cps if c != "FE0F"), "-".join(cps)]
    for n in names:
        f = OUT / f"{n}.svg"
        if not f.exists():
            try: d = urllib.request.urlopen(BASE + n + ".svg", timeout=30).read()
            except Exception: continue
            if not d.lstrip().startswith(b"<") or re.search(rb"<script|\son\w+=|href=[\"']https?:", d): continue
            f.write_bytes(d)
        return whole, n
    return whole, None
pairs = json.loads(subprocess.run(["node", "-e", LIST], cwd=FRONT, check=True, capture_output=True).stdout.decode("utf-8"))
with ThreadPoolExecutor(8) as x: got = dict(x.map(get, pairs))
(FRONT / "data/toons.js").write_text("/* Made by tools/build_toons.py. Pictures: OpenMoji 15.1.0, CC BY-SA 4.0, openmoji.org */\nwindow.FRENCH_TOONS = " + json.dumps({k: v for k, v in got.items() if v}, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
print("emoji", len(pairs), "pictures", sum(1 for v in got.values() if v), "missing", sum(1 for v in got.values() if not v), "KB", sum(f.stat().st_size for f in OUT.glob("*.svg")) // 1024)
