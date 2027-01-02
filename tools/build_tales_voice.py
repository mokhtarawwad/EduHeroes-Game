"""Records the Modern Standard Arabic voice for the tales (tales.html) as MP3 files.
Voice: tiny-voca-arabic (Apache-2.0), one synthetic voice, made on this computer; no text is sent anywhere.
The words are read exactly as they are vowelled in data/tales.js, so no automatic vowelling is used.

Once: pip install onnxruntime numpy soundfile, install ffmpeg, and download https://huggingface.co/spaces/oddadmix/tiny-voca-arabic
Then, from the project folder: python tools/build_tales_voice.py <the downloaded folder>     (existing clips are kept)
"""
import hashlib, json, re, subprocess, sys, tempfile, unicodedata
from pathlib import Path
import numpy as np, onnxruntime as ort, soundfile as sf

FRONT = next(p for p in (Path("06_Application/frontend"), Path(".")) if (p / "data/tales.js").exists())
OUT = FRONT / "assets/audio/tales"; OUT.mkdir(parents=True, exist_ok=True)
NODE = f"""global.window = {{}}; require('./{FRONT.as_posix()}/data/tales.js'); const s = window.TALES_SPOKEN; const out = Object.values(window.TALES_LINES);
window.TALES.forEach((t) => out.push(t.t, ...t.s, t.q, ...t.o, ...t.h, t.end)); process.stdout.write(JSON.stringify(out.map((t) => [t, s(t)])));"""
SPEED, VERSION = 0.9, "voca-1"
A, U, I, SUK, SH = "\u064e", "\u064f", "\u0650", "\u0652", "\u0651"

def sounds(t):
    """Words whose spelling hides their sound are written as they are said. M: any vowel signs on a letter."""
    M, START = "[\u064b-\u0652]*", "(?<![\u0621-\u0652])"
    for a, b in ((rf"ال{M}(?=ذ{M}ي)", f"الل{SH}{A}"), (rf"ال{M}(?=ت{I}ي{SUK}?(?![\u0621-\u0652]))", f"الل{SH}{A}"),     # alladhi, allati
                 (rf"ل{A}ك(?={I}ن{M}{SH})", f"ل{A}اك"), (rf"ب{I}ه{A}(?=ذ)", f"ب{I}ه{A}ا"), (rf"ل{I}ذ{A}(?=ل)", f"ل{I}ذ{A}ا"),
                 (rf"ال{I}ا(?=ث)", f"ل{I}"), (rf"ف{A}ا(?=ل{SUK}ت)", f"ف{A}")): t = re.sub(START + a, b, t)
    # wa-btasama, fa-nfataha: the first alif of such a verb is silent after another word part
    return re.sub(rf"{START}([وفل][{A}{I}])ا(?=(?!ل)[\u0621-\u064a]{SUK})", r"\1", t)

def main():
    home = Path(sys.argv[1]); sys.path.insert(0, str(home))
    from tiny_voca_ar import arabic_frontend as af
    from tiny_voca_ar.text import phonemize
    af.diacritize = lambda phrases, batch_size=32: list(phrases)          # the text is already vowelled
    net = ort.InferenceSession(str(home / "model.onnx"), providers=["CPUExecutionProvider"]); one = lambda v: np.array([v], dtype=np.float32)
    def read(text):
        waves = []
        for piece in re.split(r"(?<=[.!؟])\s+", text):
            ph = phonemize(piece if re.search(r"[.!؟،:]$", piece) else piece + ".")
            if "--show" in sys.argv: print(" ".join(ph.symbols))
            waves += [net.run(None, {"tokens": np.array([ph.ids], dtype=np.int64), "stress": np.array([ph.stress], dtype=np.int64), "voice": np.array([0], dtype=np.int64), "speed": one(SPEED), "pitch_shift": one(0), "pitch_range": one(1.15)})[0][0], np.zeros(8400, dtype=np.float32)]
        w = np.concatenate(waves[:-1]); return w * (0.9 / max(0.05, float(np.abs(w).max())))
    pairs = json.loads(subprocess.run(["node", "-e", NODE], capture_output=True, text=True, encoding="utf-8", check=True).stdout); done = {}
    for shown, spoken in dict(pairs).items():
        said = sounds(unicodedata.normalize('NFC', spoken)); p = OUT / f"{hashlib.md5(f'{VERSION}{SPEED}{said}'.encode()).hexdigest()[:12]}.mp3"
        if not p.exists():
            with tempfile.TemporaryDirectory() as d:
                sf.write(f"{d}/a.wav", read(said), 24000); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{d}/a.wav", "-c:a", "libmp3lame", "-b:a", "48k", str(p)], check=True)
        done[shown] = f"assets/audio/tales/{p.name}"
    for old in OUT.glob("*.mp3"):
        if f"assets/audio/tales/{old.name}" not in done.values(): old.unlink()       # only clips of this folder that no line uses any more
    (FRONT / "data/tales_voice.js").write_text("window.TALES_VOICE = " + json.dumps(done, ensure_ascii=False, indent=0) + ";\n", encoding="utf-8", newline="\n")
    print(f"lines {len(pairs)} | clips {len(set(done.values()))}")
if __name__ == "__main__": main()
