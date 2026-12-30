"""Records the Arabic voice for Nile Keepers and Grade 1 questions as MP3 files (Egyptian neural voice, via edge-tts).
Needs the internet while building; the game itself plays the files offline. Only game text is sent, never anything about a child.
Run from the project folder: python tools/build_game_voice.py"""
import asyncio, hashlib, json, re, subprocess
from pathlib import Path
import edge_tts
FRONT = Path("06_Application/frontend"); OUT = FRONT / "assets/audio/keepers"; OUT.mkdir(parents=True, exist_ok=True)
VOICE, RATE = "ar-EG-SalmaNeural", "-10%"
ENGLISH = "en-GB-MaisieNeural"
NODE = r"""
global.window = { addEventListener(){} }; global.addEventListener = () => {}; global.matchMedia = () => ({}); const f = './06_Application/frontend/';
require(f + 'data/lesson_pack.js'); require(f + 'js/keepers/world.js');
const P = window.LESSON_PACK, out = [];
for (const m of ['G1_MA_T1','G1_AR_T1','G1_AR_T2','G1_SCI_T1','G1_SCI_T2']) { P[m].questions.forEach(q => out.push(q.prompt)); P[m].lessons.forEach(l => out.push(l.title, l.idea)); }
// Answers are read when a child taps them, in every subject; English lessons get an English child's voice.
for (const m in P) if (m.startsWith('G1') || /_EN_|_SCI_/.test(m)) P[m].questions.forEach(q => { out.push(q.prompt); q.options.forEach(o => { if (/\p{L}{2,}/u.test(o)) out.push(o); }); });
const { POWERS, MISSIONS } = window.KeepersWorld; Object.values(MISSIONS).forEach(m => out.push(m.tell));
Object.values(POWERS).forEach(p => out.push(p.name, ...p.does, ...(p.big ? [p.big, p.bigDoes] : [])));
// Every clip that a worked-out question can ask for.
window.EduUI = { shuffle: a => a.slice().sort(() => Math.random() - 0.5) }; window.KeepersArt = { svg: {} };
require(f + 'js/keepers/lessons.js'); require(f + 'js/keepers/more.js'); require(f + 'js/keepers/cards.js');
const take = q => (q.speech || []).forEach(x => out.push(x));
for (const g of Object.values(window.KeepersLessons.G1_MA_T1)) for (let i = 0; i < 400; i++) take(g(Math.random()));
for (const g of window.KeepersMore.BANK.G1_MA_T1) for (let i = 0; i < 200; i++) take(g.make(Math.random()));
Object.values(window.KeepersWorld.POWERS).filter(p => p.learn).forEach(p => out.push(p.name, ...p.does));
for (let i = 7; i <= 15; i++) out.push(`اختر 3 أرقام مجموعها ${i}`);
for (let i = 0; i <= 100; i++) out.push(i.toLocaleString('ar-EG'));
out.push('أي عدد بين','و','أنا أكبر من','وأصغر من','من أنا؟','أي اثنين مجموعهم 10؟','زائد كام','زائد','يساوي','يساوي كام؟','مع علي','تفاحات. أكل منهم','كام الباقي؟','في العش','عصافير. جاء معهم','كام الكل؟','معك','ومع صديقك','كام تزيد عنه؟','عشرات و','آحاد. ما العدد؟','ماذا بعد؟','أي جملة صح؟');
out.push('برافو!','ممتاز!','جميل جداً!','كمّل كده!','الله! إجابة صح.');
process.stdout.write(JSON.stringify(out.filter(Boolean)));
"""
key = lambda t: re.sub(r"\s+", " ", re.sub(r"[\u2066-\u2069]", "", t)).strip()
PIC = re.compile("[\U0001F000-\U0001FAFF\u2190-\u21FF\u2300-\u259F\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D]+")
# Where the picture is part of the sentence it is named once, however many times it is drawn.
NAMES = {"🔵": "الأزرق", "🔴": "الأحمر", "🍌": "الموز", "🍇": "العنب", "🍎": "التفاح", "🐱": "القطة", "🐶": "الكلب", "🐭": "الفأر", "🌳": "الشجرة", "🏠": "البيت", "🚗": "السيارة", "🚌": "الأتوبيس", "🐦": "العصافير", "🌼": "الزهور", "📎": "المشابك", "🎁": "العلب", "🍪": "البسكويت", "🍬": "الحلوى", "⭐": "نجمة", "🌙": "قمر"}

def spoken(t):
    """What a teacher would say: signs become words, pictures are left for the eyes."""
    t = key(t)
    if not re.match(r"^كم؟", t):
        for k, n in NAMES.items(): t = re.sub(f"(?:{k}\ufe0f?\\s*)+", f" {n} ", t)
    if re.search(r"▢(?=[\u0621-\u064A])|(?<=[\u0621-\u064A])▢", t): return "ما الحرف الناقص؟"
    t = PIC.sub(" ", t).translate(str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789"))
    t = re.sub(r"=\s*[؟?]", " يساوي كام؟", t)
    t = re.sub(r"[▢□_]+|\.{3,}", " كام ", t)
    for a, b in ((r"\+", " زائد "), (r"(?<=\d)\s*[-−–]\s*(?=\d)", " ناقص "), (r"=", " يساوي "), (r"[×✕]", " ضرب ")): t = re.sub(a, b, t)
    t = re.sub(r"\s+([،.؟!:])", r"\1", re.sub(r"\s+", " ", t)).strip(" ،:")
    t = re.sub(r"^زائد يساوي كام؟$", "كام الكل؟", t)
    return t if re.search(r"[\u0621-\u064A0-9A-Za-z]", t) else "بص على الصورة وجاوب."

async def main():
    texts = list(dict.fromkeys(key(t) for t in json.loads(subprocess.run(["node", "-e", NODE], capture_output=True, text=True, encoding="utf-8", check=True).stdout)))
    gate, result, bad = asyncio.Semaphore(6), {}, []
    async def one(t):
        s = spoken(t); arabic = re.search(r"[\u0621-\u064A]", s) or not re.search(r"[A-Za-z]", s); who = VOICE if arabic else ENGLISH
        if not arabic: s = PIC.sub(" ", re.sub(r"كام|[▢_]+", " ", t)).strip()
        p = OUT / f"{hashlib.md5((who + RATE + s).encode()).hexdigest()[:12]}.mp3"
        async with gate:
            for k in range(4):
                if p.exists() and p.stat().st_size > 1500: break
                try: await asyncio.wait_for(edge_tts.Communicate(s, who, rate=RATE).save(str(p)), 40)
                except Exception: await asyncio.sleep(2 + 3 * k)
        if p.exists() and p.stat().st_size > 1500: result[t] = f"assets/audio/keepers/{p.name}"
        else: p.unlink(missing_ok=True); bad.append(t)
    await asyncio.gather(*(one(t) for t in texts))
    (FRONT / "data/keepers_voice.js").write_text("window.EDUHEROES_AUDIO_MAP = Object.assign(window.EDUHEROES_AUDIO_MAP || {}, " + json.dumps(dict(sorted(result.items())), ensure_ascii=False, indent=0) + ");\n", encoding="utf-8")
    print(f"sentences {len(texts)} | clips {len(set(result.values()))} | failed {len(bad)}"); [print("FAILED", b[:70]) for b in bad[:8]]
    for t in texts[::60]: print(t[:45], "->", spoken(t)[:60])
asyncio.run(main())
