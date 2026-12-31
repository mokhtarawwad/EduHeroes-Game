"""Records the French words and sentences of the French pages with the open Piper voice fr_FR-siwis-medium (CC BY 4.0, SIWIS database, University of Edinburgh).
Run from the project folder: python tools/build_french_voice.py <model.onnx>   (pip install piper-tts; the model comes from huggingface.co/rhasspy/piper-voices)
Writes assets/audio/french/*.mp3 and data/french_voice.js. Existing clips are kept."""
import hashlib, json, subprocess, sys, wave, io
from pathlib import Path
from piper import PiperVoice
ROOT = Path(__file__).resolve().parent.parent; OUT = ROOT / "assets/audio/french"; OUT.mkdir(parents=True, exist_ok=True)
NODE = r"""
const fs=require('fs');global.window={};(0,eval)(fs.readFileSync(process.argv[1],'utf8'));(0,eval)(fs.readFileSync(process.argv[3],'utf8'));const F=window.FRENCH_DATA;
const S=new Set();const ok=t=>/[A-Za-zÀ-ÿœŒ]/.test(t)&&!/[\u0600-\u06FF]/.test(t)&&t.length>0&&t.length<100&&!/^[A-Za-z0-9_-]+$/.test(t)||/^[a-zàâçéèêëîïôûùüÿœ]{1,12}$/.test(t);
const walk=x=>{if(typeof x==='string'){const t=x.replace(/[\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim();if(ok(t))S.add(t);if(t.includes(','))t.split(',').forEach(p=>{p=p.trim();if(ok(p))S.add(p)})}else if(x&&typeof x==='object')Object.values(x).forEach(walk)};
walk(F.units);walk(F.ph);walk(F.songs);
const j=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));walk(j);
process.stdout.write(JSON.stringify([...S]));
"""
texts = json.loads(subprocess.run(["node", "-e", NODE, str(ROOT / "data/french_data.js"), str(ROOT / "data/french_sentences.json"), str(ROOT / "data/french_plus.js")], capture_output=True, text=True, encoding="utf-8", check=True).stdout)
voice = PiperVoice.load(sys.argv[1]); table = {}
for n, t in enumerate(sorted(texts)):
    p = OUT / f"{hashlib.md5(('siwis' + t).encode()).hexdigest()[:12]}.mp3"
    if not (p.exists() and p.stat().st_size > 600):
        buf = io.BytesIO()
        with wave.open(buf, "wb") as w: voice.synthesize_wav(t, w)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "pipe:0", "-ac", "1", "-ar", "22050", "-b:a", "28k", "-af", "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse", str(p)], input=buf.getvalue(), check=True)
    table[t] = f"assets/audio/french/{p.name}"
    if n % 200 == 0: print(n, len(texts), flush=True)
js = "/* Made by tools/build_french_voice.py. Voice: Piper fr_FR-siwis-medium, CC BY 4.0, SIWIS database (University of Edinburgh). */\nwindow.EDUHEROES_AUDIO_MAP = Object.assign(window.EDUHEROES_AUDIO_MAP || {}, {\n" + ",\n".join(f"{json.dumps(k, ensure_ascii=False)}: {json.dumps(v)}" for k, v in table.items()) + "\n});\n"
(ROOT / "data/french_voice.js").write_text(js, encoding="utf-8"); print("done", len(table))
