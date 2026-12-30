"""Records the voice of the treasure island (map.html): Egyptian Arabic, and an English child's voice for the English words only.
Needs the internet once, while recording. The game itself plays the saved MP3 files. Existing clips are kept.
Run from the project folder: python tools/build_hub_voice.py"""
import asyncio, hashlib, json, re, subprocess
from pathlib import Path
import edge_tts
FRONT = next(p for p in (Path("06_Application/frontend"), Path(".")) if (p / "js/hub/data.js").exists())
OUT = FRONT / "assets/audio/hub"; OUT.mkdir(parents=True, exist_ok=True)
NODE = f"global.window = {{}}; require('./{FRONT.as_posix()}/js/hub/data.js'); process.stdout.write(JSON.stringify(window.HubData.sentences()))"
key = lambda t: re.sub(r"\s+", " ", t).strip()

async def main():
    texts = list(dict.fromkeys(map(key, json.loads(subprocess.run(["node", "-e", NODE], capture_output=True, text=True, encoding="utf-8", check=True).stdout))))
    gate, done, bad = asyncio.Semaphore(6), {}, []
    async def one(t):
        who = "ar-EG-SalmaNeural" if re.search(r"[\u0621-\u064A]", t) else "en-GB-MaisieNeural"
        p = OUT / f"{hashlib.md5((who + t).encode()).hexdigest()[:12]}.mp3"
        async with gate:
            for k in range(4):
                if p.exists() and p.stat().st_size > 1500: break
                try: await asyncio.wait_for(edge_tts.Communicate(t, who, rate="-10%").save(str(p)), 40)
                except Exception: await asyncio.sleep(2 + 3 * k)
        if p.exists() and p.stat().st_size > 1500: done[t] = f"assets/audio/hub/{p.name}"
        else: p.unlink(missing_ok=True); bad.append(t)
    await asyncio.gather(*map(one, texts))
    (FRONT / "data/hub_voice.js").write_text("window.EDUHEROES_AUDIO_MAP = Object.assign(window.EDUHEROES_AUDIO_MAP || {}, " + json.dumps(dict(sorted(done.items())), ensure_ascii=False, indent=0) + ");\n", encoding="utf-8")
    print(f"sentences {len(texts)} | clips {len(done)} | failed {len(bad)}", *bad[:5], sep="\n")
asyncio.run(main())
