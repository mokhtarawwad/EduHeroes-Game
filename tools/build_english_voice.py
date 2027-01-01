"""Records every English text of the game with one British child's voice (en-GB-MaisieNeural, Microsoft Edge TTS), the voice of Listen and Find.
Reads data/words.js, the lessons and the older clip list. Needs the internet while recording; the game plays the saved MP3 files.
Only game text is sent, never anything about a child. Existing clips are kept. Run from the project folder: python tools/build_english_voice.py"""
import asyncio, hashlib, json, re, subprocess
from pathlib import Path
import edge_tts
FRONT = next(p for p in (Path("06_Application/frontend"), Path(".")) if (p / "data/words.js").exists())
OUT = FRONT / "assets/audio/english"; OUT.mkdir(parents=True, exist_ok=True); WHO, RATE = "en-GB-MaisieNeural", "-10%"
NODE = r"""
const fs = require('fs'), F = './FRONT/'; global.window = { addEventListener(){} }; const out = [];
require(F + 'data/words.js'); const B = window.WordBank; for (const g of ['G1', 'G4']) for (const s of B[g]) { out.push(s.en); for (const w of s.words) out.push(w.en === 'earth' ? 'Earth' : w.en, w.clue, ...B.ask.map(a => a(w))); } out.push(...B.cheers, ...B.lines);
require(F + 'data/lesson_pack.js'); for (const m in window.LESSON_PACK) for (const q of window.LESSON_PACK[m].questions) if (/_EN_/.test(m)) out.push(q.prompt, q.correct_answer, q.explanation_feedback, ...q.options);
window.EDUHEROES_AUDIO_MAP = {}; require(F + 'data/audio_manifest.js'); const old = Object.keys(window.EDUHEROES_AUDIO_MAP); const text = fs.readFileSync(F + 'data/lesson_pack.js', 'utf8') + fs.readFileSync(F + 'js/question_db.js', 'utf8') + ['js/engines', 'js/arcade', 'js/living'].flatMap(d => fs.readdirSync(F + d).map(f => fs.readFileSync(F + d + '/' + f, 'utf8'))).join('\n');
for (const k of old) if (k.length > 2 && text.includes(k)) out.push(k); process.stdout.write(JSON.stringify(out.filter(Boolean)));
""".replace("FRONT", FRONT.as_posix())
key = lambda t: re.sub(r"\s+", " ", re.sub(r"[\u2066-\u2069]", "", str(t))).strip()
PIC = re.compile("[\U0001F000-\U0001FAFF\u2190-\u21FF\u2300-\u27BF\u2B00-\u2BFF\uFE0F\u200D]+")
def spoken(t): return re.sub(r"\s+", " ", re.sub(r"\.{3,}|[▢_]+|…", " , ", PIC.sub(" ", t))).strip(" ,")

async def main():
    texts = [t for t in dict.fromkeys(key(t) for t in json.loads(subprocess.run(["node", "-e", NODE], capture_output=True, text=True, encoding="utf-8", check=True).stdout)) if re.search(r"[A-Za-z]{2}|^[A-Za-z]$", t) and not re.search(r"[\u0621-\u064A]", t)]
    gate, done, bad = asyncio.Semaphore(8), {}, []
    async def one(t):
        s = spoken(t); p = OUT / f"{hashlib.md5((WHO + RATE + s).encode()).hexdigest()[:12]}.mp3"
        async with gate:
            for k in range(4):
                if p.exists() and p.stat().st_size > 1500: break
                try: await asyncio.wait_for(edge_tts.Communicate(s, WHO, rate=RATE).save(str(p)), 40)
                except Exception: await asyncio.sleep(2 + 3 * k)
        if p.exists() and p.stat().st_size > 1500: done[t] = f"assets/audio/english/{p.name}"
        else: p.unlink(missing_ok=True); bad.append(t)
    await asyncio.gather(*map(one, texts))
    (FRONT / "data/english_voice.js").write_text("window.EDUHEROES_AUDIO_MAP = Object.assign(window.EDUHEROES_AUDIO_MAP || {}, " + json.dumps(dict(sorted(done.items())), ensure_ascii=False, indent=0) + ");\n", encoding="utf-8", newline="\n")
    print(f"texts {len(texts)} | clips {len(set(done.values()))} | failed {len(bad)}", *[b.encode('ascii', 'replace').decode() for b in bad[:6]], sep="\n")
asyncio.run(main())
