"""Records every single-word Arabic clip of the game with tiny-voca-arabic (Apache-2.0, oddadmix) from fully written tashkeel, offline.
Model: hf download oddadmix/tiny-voca-arabic --local-dir <dir>   (needs onnxruntime numpy soundfile ffmpeg)
Run: python tools/build_word_voice.py <dir>.  Tashkeel comes from tools/word_tashkeel.txt (plain:marked), or from the key itself when it already has marks."""
import hashlib, importlib.util, json, re, subprocess, sys
from pathlib import Path
import numpy as np, onnxruntime as ort, soundfile as sf
ROOT = Path(__file__).resolve().parent.parent; M = Path(sys.argv[1]); OUT = ROOT / "assets/audio/word"; OUT.mkdir(parents=True, exist_ok=True)
spec = importlib.util.spec_from_file_location("tv", M / "code/__init__.py", submodule_search_locations=[str(M / "code")])
if not (M / "code/__init__.py").exists(): (M / "code/__init__.py").write_text("")
pkg = importlib.util.module_from_spec(spec); sys.modules["tv"] = pkg; spec.loader.exec_module(pkg)
from tv import text as T, arabic_frontend as af
LET = re.compile(r"^[\u0621-\u064A\u064B-\u0652\u0670]+$"); MARK = re.compile(r"[\u064B-\u0652]")
tash = dict(p.split(":") for p in (ROOT / "tools/word_tashkeel.txt").read_text(encoding="utf-8").split())
keys = {}
for f in sorted((ROOT / "data").glob("*.js")):
    if f.name in ("word_voice.js", "french_voice.js", "french_data.js", "french_plus.js"): continue
    for k in re.findall(r'"([^"\n]+)":\s*"assets/[^"]+\.mp3"', f.read_text(encoding="utf-8")):
        if LET.match(k) and len(MARK.sub("", k)) <= 12 and re.search("[\u0621-\u064A]", k): keys[k] = 1
todo, skipped = {}, []
for k in keys:
    d = tash.get(k) or (k if MARK.search(k) else None)
    (todo.__setitem__(k, d) if d else skipped.append(k))
T._cache = {}
for d in todo.values():
    for p, _ in af.split_phrases(d + "."): T._cache[p] = p
s = ort.InferenceSession(str(M / "onnx/model.onnx"), providers=["CPUExecutionProvider"]); one = lambda v: np.array([v], dtype=np.float32)
AF = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-18:TP=-1.5:LRA=7"
res = {}
for k, d in todo.items():
    ph = T.phonemize(d + ".")
    a, _ = s.run(None, {"tokens": np.array([ph.ids], dtype=np.int64), "stress": np.array([ph.stress], dtype=np.int64), "voice": np.array([0], dtype=np.int64), "speed": one(.9), "pitch_shift": one(0), "pitch_range": one(1)})
    name = hashlib.md5(("tv" + d).encode()).hexdigest()[:12]; wav = OUT / (name + ".wav"); sf.write(wav, a[0], 24000)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-af", AF, "-ar", "24000", "-ac", "1", "-b:a", "48k", str(OUT / (name + ".mp3"))], check=True); wav.unlink()
    res[k] = f"assets/audio/word/{name}.mp3"
(ROOT / "data/word_voice.js").write_text("// Single Arabic words, tiny-voca-arabic (Apache-2.0), loaded after the other voice maps so it wins.\nwindow.EDUHEROES_AUDIO_MAP = Object.assign(window.EDUHEROES_AUDIO_MAP || {}, " + json.dumps(res, ensure_ascii=False, indent=0) + ");\n", encoding="utf-8")
print("words", len(res), "files", len(set(res.values())), "skipped", len(skipped), *skipped)
