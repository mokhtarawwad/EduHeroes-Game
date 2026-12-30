"""Records what Grade 1 children need read to them in the quick games: questions and explanations that had no clip, the words of the word game, the short lines of the end cards and the tips of the island.
Needs the internet once, while recording. Only game text is sent. The game itself plays the saved MP3 files. Existing clips are kept.
Run from the project folder, after build_game_voice.py and build_hub_voice.py: python tools/build_young_voice.py"""
import asyncio, hashlib, json, re, subprocess
from pathlib import Path
import edge_tts
FRONT = next(p for p in (Path("06_Application/frontend"), Path(".")) if (p / "js/hub/young.js").exists())
OUT = FRONT / "assets/audio/young"; OUT.mkdir(parents=True, exist_ok=True)
VOICE, RATE = "ar-EG-SalmaNeural", "-10%"
# The same rules as the other question clips: signs become words, pictures are left for the eyes.
exec((Path(__file__).parent / "build_game_voice.py").read_text(encoding="utf-8").split('key = lambda t:')[1].split("async def main")[0].join(["key = lambda t:", ""]))
NODE = "const F = '" + FRONT.resolve().as_posix() + "/';" + r"""
const fs = require('fs'); global.window = global; const st = {}; global.localStorage = { getItem: k => st[k] ?? null, setItem: (k, v) => { st[k] = v; }, removeItem: k => { delete st[k]; } };
const say = console.log; console.log = () => {}; const load = f => (0, eval)(fs.readFileSync(F + f, 'utf8'));
['data/challenges_bundle.js','data/lesson_pack.js','data/audio_manifest.js','data/keepers_voice.js','data/hub_voice.js','data/lesson_semantic_pairs.js','js/ui_utils.js'].forEach(load);
window.ContentGate = require(F + 'js/content_gate.js'); load('js/question_db.js'); load('js/hub/data.js'); load('js/hub/young.js'); const DB = window.QuestionDB; DB.init();
const map = window.EDUHEROES_AUDIO_MAP; const key = s => s.replace(/[\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim();
const g1 = DB.indexedQuestions.filter(q => q.grade === 'G1' && /[\u0621-\u064A]/.test(q.prompt) && q.subject !== 'english');
const out = [...g1.flatMap(q => [q.prompt, q.explanation]), ...window.Young.sentences(), ...window.HubData.STATIONS.map(s => s.tip)];
process.stdout.write(JSON.stringify(out.filter(t => t && /[\u0621-\u064A]/.test(t) && !map[t] && !map[key(t)])));
"""

async def main():
    texts = list(dict.fromkeys(json.loads(subprocess.run(["node", "-e", NODE], capture_output=True, text=True, encoding="utf-8", check=True).stdout)))
    gate, done, bad = asyncio.Semaphore(6), {}, []
    async def one(t):
        s = spoken(t); p = OUT / f"{hashlib.md5((VOICE + RATE + s).encode()).hexdigest()[:12]}.mp3"
        async with gate:
            for k in range(4):
                if p.exists() and p.stat().st_size > 1500: break
                try: await asyncio.wait_for(edge_tts.Communicate(s, VOICE, rate=RATE).save(str(p)), 40)
                except Exception: await asyncio.sleep(2 + 3 * k)
        if p.exists() and p.stat().st_size > 1500: done[key(t)] = f"assets/audio/young/{p.name}"
        else: p.unlink(missing_ok=True); bad.append(t)
    await asyncio.gather(*map(one, texts))
    (FRONT / "data/young_voice.js").write_text("window.EDUHEROES_AUDIO_MAP = Object.assign(window.EDUHEROES_AUDIO_MAP || {}, " + json.dumps(dict(sorted(done.items())), ensure_ascii=False, indent=0) + ");\n", encoding="utf-8")
    print(f"sentences {len(texts)} | clips {len(set(done.values()))} | failed {len(bad)}", *bad[:5], sep="\n")
    for t in texts[::25]: print(t[:55], "->", spoken(t)[:70])
if __name__ == "__main__": asyncio.run(main())
