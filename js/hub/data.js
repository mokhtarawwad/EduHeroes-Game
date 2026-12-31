/** The island: where every game lives, the riddle that leads to it, the treasures, and the digging puzzle. Texts are Egyptian Arabic. */
(function () {
  const S = (id, name, wide, tall, tip, easy, hard, url) => ({ id, name, wide, tall, tip, clues: [easy, hard], url: url || `index.html?play=${id}`, big: !!url });
  const STATIONS = [
    S('runner', 'سباق', [165, 185], [345, 150], 'اجري في السكة الصح.', 'دوّر على المكان اللي بنجري فيه ونختار الباب الصح.', 'رجلين سريعة، وتلات سكك، وبوابات عليها إجابات. فين ده؟'),
    S('puzzle_city', 'البوابة', [425, 150], [120, 160], 'حل اللغز وافتح البوابة.', 'فين البوابة الكبيرة المقفولة؟', 'مش بتفتح بمفتاح حديد. بتفتح بالتفكير.'),
    S('mirrors', 'مرايا', [665, 195], [125, 425], 'وصّل نور الشمس للإجابة.', 'النور هنا بينط من مكان لمكان.', 'بتبص لي، تشوف نفسك. أنا إيه؟'),
    S('maze', 'متاهة', [180, 455], [345, 405], 'هات المفتاح واخرج.', 'حيطان كتير وطرق كتير، ومفتاح مستخبي. فين؟', 'تدخل من باب، وتلف وتدور، وتخرج من باب تاني.'),
    S('dig', 'الكنز', [425, 425], [340, 670], '', '', ''),
    S('khan_duo', 'التحدي', [660, 470], [120, 690], 'جاوب وارفع الكاس.', 'فين الكاس الدهب؟', 'اللي يوصل لي يرفعني فوق راسه ويفرح.'),
    S('sling', 'مقلاع', [165, 725], [120, 950], 'شد وسيب على الإجابة.', 'شد لورا، وسيب، هتطير لقدام!', 'كل ما تشدني أكتر، أرمي أبعد.'),
    S('keepers', 'حُرّاس النيل', [420, 705], [345, 935], 'مغامرة كبيرة بمهمات وكروت قوة.', 'سحابة تراب كبيرة غطّت النيل، ومحتاجة بطل.', 'المكان ده كان ملوّن، والعاصفة خبّت ألوانه.', 'keepers.html'),
    S('lessons', 'رحلة الدروس', [665, 735], [120, 1210], 'كل دروس كتابك على النيل.', '', '', 'index.html?lessons=1'),
    S('balloon', 'بالونات', [935, 170], [565, 415], 'فرقع الإجابة الصح.', 'فين الحاجة المنفوخة اللي بتطير؟', 'بطني كلها هوا، ولو شوكة لمستني أعمل بوم!'),
    S('space_garden', 'حديقة الفضاء', [1185, 195], [780, 160], 'ازرع وسط النجوم.', 'زرعة عايشة جوه قبة إزاز. فين؟', 'محتاجة نور وميه وهوا، بس بيتها وسط النجوم.'),
    S('memory', 'ذاكرة', [1430, 165], [780, 430], 'اقلب الكروت وافتكر مكانها.', 'فين الكروت اللي نايمة على وشها؟', 'بتقلبني وتشوفني، وبعدين لازم تفتكر مكاني.'),
    S('matching', 'توصيل', [940, 455], [560, 690], 'وصّل كل حاجة باللي زيها.', 'فين الجسر اللي بيوصّل ناحيتين؟', 'ناحيتين بعاد عن بعض، وأنا بخليهم جيران.'),
    S('forest', 'غابة الأسرار', [1185, 460], [780, 700], 'تجارب علوم وخريطة أسرار.', 'أكبر شجرة على الجزيرة، وتحتها أسرار.', 'جذوري في الأرض، وراسي في السحاب، وحواليا تجارب.', 'forest.html'),
    S('seesaw', 'ميزان', [1435, 445], [560, 950], 'خلي الناحيتين قد بعض.', 'عندي كفّتين، والتقيلة فيهم بتنزل.', 'لو الناحيتين قد بعض، أقف مستقيم وما أتحركش.'),
    S('word_builder', 'كلمات', [930, 725], [780, 960], 'رتّب الحروف وابني الكلمة.', 'فين المكعبات اللي عليها حروف؟', 'حرف جنب حرف جنب حرف، وفجأة تبقى كلمة!'),
    S('francais', 'فرنساوي', [800, 905], [530, 165], 'مغامرات فيلو: تعلّم الفرنساوي بالصوت واللعب.', 'فين البرج الحديد اللي بيوصّلك لباريس؟', 'اتنين بيسلّموا على بعض بكلمة واحدة مختلفة: Bonjour! أنا فين؟', 'francais.html'),
    S('find', 'اسمع ودوّر', [1185, 730], [560, 1215], 'اسمع الفزورة ولاقي الحاجة.', 'ودانك الأول، وبعدها عينيك. فين العدسة المكبرة؟', 'بكبّر الحاجة الصغيرة من غير ما ألمسها. أنا إيه؟', 'find.html'),
    S('concept_links', 'أسباب', [1430, 715], [780, 1220], 'إيه السبب؟ وإيه النتيجة؟', 'تروس بتلف: لو واحد لف، التاني يلف معاه. فين؟', 'حاجة حصلت، فخلّت حاجة تانية تحصل. دوّر على التروس.')
  ];
  const TREASURES = [
    ['scarab', 'جعران أزرق', 'المصريين القدام كانوا بيشيلوه معاهم عشان يحميهم.'], ['hippo', 'فرس نهر أزرق', 'تمثال صغير مرسوم عليه زهور من النيل.'],
    ['papyrus', 'ورق بردي', 'ورق معمول من نبات بيطلع جنب الميه.'], ['senet', 'لعبة السنت', 'لعبة لوح كانوا بيلعبوها من آلاف السنين.'],
    ['collar', 'قلادة ملوّنة', 'خرز كتير متلضوم صف ورا صف.'], ['lamp', 'مصباح زيت', 'زيت وفتيلة صغيرة، وينوّر الأوضة.'],
    ['mirror', 'مراية نحاس', 'نحاس متلمّع لحد ما تشوف وشك فيه، من غير إزاز.'], ['boat', 'مركب صغيرة', 'النيل كان طريق السفر، والمركب كانت المواصلات.'],
    ['palette', 'ألوان الكاتب', 'لون أسود ولون أحمر وقلم من البوص.'], ['cubit', 'مسطرة الدراع', 'كانوا بيقيسوا الطول بالدراع، من الكوع لطرف الصباع.'],
    ['clock', 'ساعة الميه', 'الميه بتنزل نقطة نقطة، فيعرفوا الوقت عدّى قد إيه.'], ['mask', 'قناع دهب', 'أغلى كنز في المتحف، زي أقنعة الملوك.']
  ].map(([id, name, fact]) => ({ id, name, fact }));

  /* ---------- the digging puzzle ---------- */
  const DIRS = { right: [1, 0, 'يمين', 'شرق'], left: [-1, 0, 'يسار', 'غرب'], up: [0, -1, 'لفوق', 'شمال'], down: [0, 1, 'لتحت', 'جنوب'] };
  const STEPS = ['', 'خطوة واحدة', 'خطوتين', 'تلات خطوات', 'أربع خطوات', 'خمس خطوات']; const SUM = { 2: [1, 1], 3: [2, 1], 4: [2, 2], 5: [3, 2] }; const NUM = ['', 'واحد', 'اتنين', 'تلاتة'];
  const MATHS = { 1: ['7 − 6', '9 ÷ 9'], 2: ['10 ÷ 5', '8 − 6'], 3: ['12 ÷ 4', '3 × 1'], 4: ['2 × 2', '20 ÷ 5'], 5: ['25 ÷ 5', '15 − 10'] };
  const MIRROR = 'خد بالك! الخريطة دي في مراية: يمين معناها يسار، ويسار معناها يمين.'; const COMPASS = 'النهارده بالبوصلة: الشمال فوق، والشرق على اليمين.';
  const DIG = { go: 'ابدأ من عند النخلة.', dig: 'وبعدين احفر!' };
  const FUNNY = ['صدفة', 'شبشب قديم', 'عضمة', 'كورة', 'طبق مكسور'];
  /** The same hunt always gives the same puzzle, so closing the page changes nothing. It grows: more steps, a bigger field, sums, a compass, a mirror. */
  function dig(n, grade) {
    const g4 = grade === 'G4'; let seed = (n + 1) * 48271 + (g4 ? 7 : 3); const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; for (let i = 0; i < 5; i++) r(); const int = (a, b) => a + Math.floor(r() * (b - a + 1));
    const size = Math.min(7, 5 + Math.floor((n + (g4 ? 2 : 0)) / 3)); const count = Math.min(g4 ? 5 : 4, 2 + Math.floor((n + (g4 ? 1 : 0)) / 2)); const mode = g4 && n >= 5 && n % 3 === 2 ? 'mirror' : g4 && n >= 2 && n % 3 === 0 ? 'compass' : 'plain'; const sums = n >= (g4 ? 1 : 3);
    for (;;) {
      const start = [int(0, size - 1), int(0, size - 1)]; let [x, y] = start; const steps = []; const path = [[x, y]]; let flat = r() < 0.5; let ok = true;
      for (let i = 0; i < count && ok; i++, flat = !flat) {
        const opts = Object.entries(DIRS).filter(([, d]) => (d[0] !== 0) === flat).flatMap(([k, d]) => Array.from({ length: Math.min(5, 2 + Math.floor(size / 2)) }, (_, v) => [k, d, v + 1])).filter(([, d, v]) => { const a = x + d[0] * v; const b = y + d[1] * v; return a >= 0 && b >= 0 && a < size && b < size; });
        const [k, d, v] = opts[int(0, opts.length - 1)]; for (let q = 0; q < v; q++) { x += d[0]; y += d[1]; if (path.some((p) => p[0] === x && p[1] === y)) ok = false; path.push([x, y]); } steps.push([k, v]);
      }
      if (!ok || path.length < 3) continue;
      const said = steps.map(([k, v], i) => {
        const shown = mode === 'mirror' && k === 'right' ? 'left' : mode === 'mirror' && k === 'left' ? 'right' : k; const word = DIRS[shown][mode === 'compass' ? 3 : 2]; const math = sums && i % 2 === (n % 2);
        if (math && g4) { const m = MATHS[v][n % 2]; return { dir: k, shown, count: v, text: `\u2066${m}\u2069 خطوات ${word}`, say: [] }; }
        if (math && SUM[v]) { const [a, b] = SUM[v]; return { dir: k, shown, count: v, text: `${(a).toLocaleString('ar-EG')} + ${(b).toLocaleString('ar-EG')} خطوات ${word}`, say: [`${NUM[a]} زائد ${NUM[b]}`, word] }; }
        return { dir: k, shown, count: v, text: `${STEPS[v]} ${word}`, say: [STEPS[v], word] };
      });
      const free = []; for (let a = 0; a < size; a++) for (let b = 0; b < size; b++) if (!path.some((p) => p[0] === a && p[1] === b)) free.push([a, b]);
      const props = []; for (let i = 0; i < Math.min(free.length, size); i++) props.push({ at: free.splice(int(0, free.length - 1), 1)[0], kind: ['rock', 'bush', 'pot'][i % 3] });
      return { size, start, end: [x, y], path, steps: said, props, mode, note: mode === 'mirror' ? MIRROR : mode === 'compass' ? COMPASS : '' };
    }
  }
  const TALK = { hello: 'أهلاً! حل الفزورة، والعب اللعبة بتاعتها، وخد قطعة من خريطة الكنز.', piece: 'برافو! خدت قطعة من الخريطة.', full: 'الخريطة كملت! يلا نحفر.', back: 'الكنز مش هنا. ارجع للنخلة وعد الخطوات من الأول.', won: 'لقيت الكنز!' };
  window.HubData = { STATIONS, TREASURES, DIRS, DIG, TALK, FUNNY, dig, by: (id) => STATIONS.find((s) => s.id === id),
    sentences() { return [...STATIONS.flatMap((s) => [s.name, ...s.clues]), ...TREASURES.flatMap((t) => [t.name, t.fact]), ...Object.values(TALK), ...Object.values(DIG), MIRROR, COMPASS, ...STEPS, ...Object.values(DIRS).flatMap((d) => [d[2], d[3]]), ...Object.values(SUM).map(([a, b]) => `${NUM[a]} زائد ${NUM[b]}`)].filter(Boolean); } };
})();
