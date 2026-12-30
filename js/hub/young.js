/**
 * Help for Grade 1, where most children cannot read yet: each question is read once in recorded Arabic.
 * It also makes the rounds of two island games that the books hardly cover: words to spell (from a picture in Grade 1, from a clue in Grade 4) and sums on the balance (Grade 4).
 * Only recorded clips are used, never the computer's own voice. A parent can switch the reading off on the island.
 */
(function () {
  const KEY = 'eduheroes_autoread';
  // Short words first. The picture asks, the child spells.
  const WORDS = 'قمر🌙 شمس☀️ قلم✏️ باب🚪 أسد🦁 جمل🐪 كلب🐶 قطة🐱 سمك🐟 ورد🌹 نحل🐝 بيت🏠 موز🍌 عنب🍇 بطة🦆 ديك🐓 فيل🐘 قرد🐵 كرة⚽ عين👁️ جزر🥕 خبز🍞 بيض🥚 لبن🥛 فأر🐭 نمر🐯 جبل⛰️ بحر🌊 كتاب📖 تفاح🍎 أرنب🐰 بقرة🐄 شجرة🌳 نجمة⭐ مركب⛵ قطار🚂 ساعة⏰ سيارة🚗 مفتاح🔑 فراشة🦋'
    .split(' ').map((s) => { const m = /^([\u0621-\u064A]+)(.+)$/.exec(s); return { word: m[1], pic: m[2] }; });
  // Everyday general knowledge, so the clue is the thinking and the letters are the answer. Short ones first.
  const CLUES = [['مربع', 'شكل له أربع أضلاع قد بعض، وكل زواياه قايمة.'], ['مثلث', 'شكل له تلات أضلاع.'], ['معدة', 'بتهضم الأكل جوه جسمك.'], ['قارة', 'أرض كبيرة قوي، وفيها دول كتير.'], ['متحف', 'مكان بنشوف فيه الآثار.'], ['بردي', 'نبات المصريين القدام عملوا منه الورق.'], ['دلتا', 'أرض على شكل مثلث عند آخر النيل.'], ['جذور', 'بتثبّت النبات في الأرض وتشرب الميه.'],
    ['ميزان', 'بنقيس بيه الكتلة.'], ['بركان', 'جبل بيطلع حمم ونار.'], ['زلزال', 'الأرض بتتهز فجأة.'], ['مجهر', 'بيكبّر الحاجات الصغيرة قوي لحد ما نشوفها.'], ['خريطة', 'رسمة بتوريك الأماكن والطرق.'], ['بوصلة', 'إبرتها بتشاور على الشمال.'], ['صحراء', 'أرض رملها كتير ومطرها قليل.'], ['كهرباء', 'بتنوّر اللمبة وتشغّل التلاجة.'],
    ['محيط', 'مجموع أطوال أضلاع الشكل.'], ['مستشفى', 'مكان بنتعالج فيه.'], ['مستطيل', 'شكل له ضلعين طوال وضلعين قصيرين، وزواياه قايمة.'], ['مغناطيس', 'بيشد الحديد ناحيته.'], ['ترمومتر', 'بنقيس بيه درجة الحرارة.'], ['تلسكوب', 'بنشوف بيه النجوم والكواكب البعيدة.']].map(([word, clue]) => ({ word, clue }));
  const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); const L = (t) => `\u2066${t}\u2069`;
  const row = (id, grade, game, more) => ({ id, lessonId: '', grade, term: 'T1', explanation: '', compatibleGames: [game], ...more }); const AR = { subject: 'arabic', subjectNameAr: 'اللغة العربية', subjectNameEn: 'Arabic' }; const MA = { subject: 'mathematics', subjectNameAr: 'الرياضيات', subjectNameEn: 'Mathematics' };
  /** A sum on each side of the balance. It grows from one product to a product with a part already there, then to two steps. */
  function balance(level) {
    const a = int(3, 9); const b = int(3, 9); const c = int(2, 9); const kind = level < 3 ? 0 : level < 8 ? 1 : 2; const show = kind === 2 ? `${a} × ${b} + ${c}` : `${a} × ${b}`; const all = a * b + (kind === 2 ? c : 0); const have = kind ? int(2, Math.max(2, all - 5)) : 0; const need = all - have;
    const near = [need, need - 1, need + 1, need - 10, need + 10, need + a].filter((x, i, l) => x > 0 && l.indexOf(x) === i).slice(0, 4);
    return row(`G4_BAL_${show}_${have}`, 'G4', 'seesaw', { ...MA, prompt: have ? `${L(`${show} = ${have} + ▢`)} كام في المربع؟` : `أنهي وزن يساوي ${L(show)}؟`, targetAnswer: String(need), optionsPool: near.map(String), explanation: have ? `${L(`${show} = ${all}`)}، و ${L(`${all} − ${have} = ${need}`)}` : L(`${show} = ${all}`), interactivePayload: { target_weight: all, left_weight: have || all, available_weights: near, show } });
  }
  const LINES = { spell: 'رتّب الحروف وابني الكلمة.', piece: 'خدت قطعة من خريطة الكنز!', done: 'خلّصت اللعبة يا بطل!', here: 'أيوه! القطعة هنا. العب وخدها.' };
  window.Young = {
    WORDS, LINES,
    get on() { return localStorage.getItem(KEY) !== 'off'; }, set on(v) { localStorage.setItem(KEY, v ? 'on' : 'off'); },
    /** Reads one Arabic text once, for Grade 1 only, and only when a clear recording of it exists. */
    read(text, grade) {
      const E = window.speechEngine; if (grade !== 'G1' || !this.on || !text || !/[\u0621-\u064A]/.test(text) || localStorage.getItem('eduheroes_muted') === 'true') return false;
      if (!E || !E.getAudioPath(text)) return false; clearTimeout(this.timer); this.timer = setTimeout(() => E.speak(text, 1), 450); return true;
    },
    stop() { clearTimeout(this.timer); if (window.audioService && window.audioService.stop) window.audioService.stop(); },
    /** Own rounds for games that the books hardly cover. Those not met lately come first, and they get harder with every round played. Other games get null. */
    words(game, grade, seen, plays = 0) {
      if (game === 'seesaw' && grade === 'G4') { const out = []; while (out.length < 3) { const q = balance(1 + plays * 3 + out.length); if (!out.some((x) => x.id === q.id)) out.push(q); } return out; }
      if (game !== 'word_builder') return null; const g1 = grade === 'G1'; const all = g1 ? WORDS : CLUES; const id = (w) => `${grade}_WORD_${w.word}`;
      return all.slice(0, (g1 ? 14 : 10) + plays * 4).map((w) => [seen.indexOf(id(w)), Math.random(), w]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, 6).map(([, , w]) => row(id(w), grade, game, { ...AR, prompt: w.clue || LINES.spell, clue: w.clue, picture: w.pic, targetAnswer: w.word, optionsPool: [w.word], isSpelling: true }));
    },
    sentences() { return [...WORDS.map((w) => w.word), ...CLUES.flatMap((w) => [w.clue, w.word]), ...Object.values(LINES)]; }
  };
})();
