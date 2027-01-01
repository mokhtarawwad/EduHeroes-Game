/**
 * Help for Grade 1, where most children cannot read yet: each question is read once in recorded Arabic.
 * It also makes the rounds of two island games that the books hardly cover: words to spell (from a picture in Grade 1, from a clue in Grade 4) and sums on the balance (Grade 4).
 * Only recorded clips are used, never the computer's own voice. A parent can switch the reading off on the island.
 */
(function () {
  const KEY = 'eduheroes_autoread';
  // Short words first. The picture asks, the child spells.
  const WORDS = 'قمر🌙 شمس☀️ قلم✏️ باب🚪 أسد🦁 جمل🐪 كلب🐶 قطة🐱 سمك🐟 ورد🌹 نحل🐝 بيت🏠 موز🍌 عنب🍇 بطة🦆 ديك🐓 فيل🐘 قرد🐵 كرة⚽ عين👁️ جزر🥕 خبز🍞 بيض🥚 لبن🥛 فأر🐭 نمر🐯 جبل⛰️ بحر🌊 كتاب📖 تفاح🍎 أرنب🐰 بقرة🐄 شجرة🌳 نجمة⭐ مركب⛵ قطار🚂 ساعة⏰ سيارة🚗 مفتاح🔑 فراشة🦋 قلب❤️ نار🔥 ثلج❄️ مطر🌧️ ذئب🐺 دلو🪣 جرس🔔 تاج👑 بصل🧅 ثوم🧄 ذرة🌽 فطر🍄 علم🚩 حوت🐋 شاي🍵 أذن👂 أنف👃 قدم🦶 خيط🧵 عسل🍯 مقص✂️ حصان🐴 خروف🐑 خيار🥒 حذاء👟 قميص👕 كرسي🪑 سرير🛏️ هدية🎁 ضفدع🐸 عقرب🦂 غزال🦌 ثعلب🦊 مظلة☂️ شمعة🕯️ عصير🧃 فلفل🌶️ بطيخ🍉 هاتف📱 كنغر🦘 جبنة🧀 كوكب🪐 طبلة🥁 خفاش🦇 مرآة🪞 قنفذ🦔 ليمون🍋 بالون🎈 مانجو🥭 فانوس🏮 صاروخ🚀 طائرة✈️ عصفور🐦 دراجة🚲 تلفاز📺 حاسوب💻 تمساح🐊 زرافة🦒 بطريق🐧 طاووس🦚 حقيبة🎒 مصباح💡 سحابة☁️ شاحنة🚚 إسعاف🚑 جزيرة🏝️ زيتون🫒 فستان👗 مكنسة🧹 مطرقة🔨 مدرسة🏫 طبيبة👩‍⚕️ ملعقة🥄 بطاطس🥔 طماطم🍅 ببغاء🦜 جمبري🦐 صندوق📦 رسالة✉️ فرشاة🪥 أريكة🛋️ صابون🧼 سنجاب🐿️ كمثرى🍐 برتقال🍊 فراولة🍓 أناناس🍍 سلحفاة🐢 أخطبوط🐙 دولفين🐬 عنكبوت🕷️ بسكويت🍪 مستشفى🏥 مثلجات🍦'
    .split(' ').map((s) => { const m = /^([\u0621-\u064A]+)(.+)$/.exec(s); return { word: m[1], pic: m[2] }; });
  // Everyday general knowledge, so the clue is the thinking and the letters are the answer. Short ones first.
  const CLUES = [['مربع', 'شكل له أربع أضلاع قد بعض، وكل زواياه قايمة.'], ['مثلث', 'شكل له تلات أضلاع.'], ['معدة', 'بتهضم الأكل جوه جسمك.'], ['قارة', 'أرض كبيرة قوي، وفيها دول كتير.'], ['متحف', 'مكان بنشوف فيه الآثار.'], ['بردي', 'نبات المصريين القدام عملوا منه الورق.'], ['دلتا', 'أرض على شكل مثلث عند آخر النيل.'], ['جذور', 'بتثبّت النبات في الأرض وتشرب الميه.'],
    ['ميزان', 'بنقيس بيه الكتلة.'], ['بركان', 'جبل بيطلع حمم ونار.'], ['زلزال', 'الأرض بتتهز فجأة.'], ['مجهر', 'بيكبّر الحاجات الصغيرة قوي لحد ما نشوفها.'], ['خريطة', 'رسمة بتوريك الأماكن والطرق.'], ['بوصلة', 'إبرتها بتشاور على الشمال.'], ['صحراء', 'أرض رملها كتير ومطرها قليل.'], ['كهرباء', 'بتنوّر اللمبة وتشغّل التلاجة.'],
    ['محيط', 'مجموع أطوال أضلاع الشكل.'], ['مستشفى', 'مكان بنتعالج فيه.'], ['مستطيل', 'شكل له ضلعين طوال وضلعين قصيرين، وزواياه قايمة.'], ['مغناطيس', 'بيشد الحديد ناحيته.'], ['ترمومتر', 'بنقيس بيه درجة الحرارة.'], ['تلسكوب', 'بنشوف بيه النجوم والكواكب البعيدة.'],
    ['رئة', 'بنتنفس بيها.'], ['قلب', 'بيضخ الدم لكل الجسم.'], ['هرم', 'مجسم وشوشه مثلثات بتتقابل فوق.'], ['قمح', 'بنطحنه ونعمل منه العيش.'], ['ضوء', 'بيخلينا نشوف.'], ['صوت', 'اهتزاز بيوصل لودنك.'], ['نهر', 'ميّه عذبة بتجري لحد البحر.'], ['متر', 'وحدة بنقيس بيها الطول.'], ['قرن', 'مية سنة.'], ['كسر', 'جزء من الواحد الصحيح.'], ['بسط', 'العدد اللي فوق في الكسر.'], ['فعل', 'كلمة بتدل على حدث وزمن.'], ['قصة', 'حكاية ليها أول ووسط وآخر.'], ['ساق', 'بتشيل النبات وتوصّل الميّه للورق.'], ['جزيرة', 'أرض الميّه حواليها من كل ناحية.'], ['سحاب', 'بخار ميّه اتكثف واتجمع في السما.'], ['طاقة', 'بتخلي الحاجة تتحرك أو تشتغل.'], ['كوكب', 'جسم كبير بيلف حوالين نجم.'], ['مدار', 'الطريق اللي بيلف فيه الكوكب.'], ['وادي', 'أرض واطية بين جبلين.'], ['واحة', 'ميّه وزرع وسط الصحرا.'], ['قناة', 'طريق ميّه حفره الإنسان بين بحرين.'], ['ميناء', 'مكان بتقف فيه السفن.'], ['عاصمة', 'المدينة اللي فيها حكومة الدولة.'], ['حدود', 'خط بيفصل بين دولة ودولة.'], ['جرام', 'وحدة صغيرة بنقيس بيها الكتلة.'], ['دقيقة', 'ستين ثانية.'], ['مقام', 'العدد اللي تحت في الكسر.'], ['زاوية', 'بتتكون لما شعاعين يبدأوا من نقطة واحدة.'], ['مساحة', 'قد إيه المكان اللي جوه الشكل.'], ['مضاعف', 'ناتج ضرب عدد في عدد صحيح.'], ['دائرة', 'شكل مالوش أركان ولا أضلاع.'], ['تماثل', 'نصين زي بعض بالظبط.'], ['فاعل', 'اللي عمل الفعل.'], ['مبتدأ', 'اسم بتبدأ بيه الجملة الاسمية.'], ['ضمير', 'كلمة بتحل محل الاسم.'], ['معجم', 'كتاب بنعرف منه معاني الكلمات.'], ['بذرة', 'بنزرعها فتطلع نبات.'], ['ثمرة', 'جزء النبات اللي جواه البذور.'], ['مفترس', 'حيوان بيصطاد غيره عشان ياكل.'], ['فريسة', 'حيوان حيوان تاني بيصطاده.'], ['تكيف', 'صفة بتساعد الحيوان يعيش في بيئته.'], ['خفاش', 'بيطير بالليل ويعرف طريقه بصدى صوته.'], ['عضلة', 'بتشد العضم فيتحرك.'], ['لسان', 'بنذوق بيه الأكل.'], ['معبد', 'مبنى مصري قديم بعواميد كبيرة.'], ['مسلة', 'حجر طويل مدبب نحته المصري القديم.'], ['تمثال', 'شكل منحوت من حجر أو معدن.'], ['فرعون', 'لقب ملك مصر زمان.'], ['تراث', 'حاجات ورثناها عن أجدادنا.'], ['سائح', 'ضيف جاي يتفرج على البلد.'], ['مصنع', 'مكان بتتعمل فيه المنتجات.'], ['مزرعة', 'مكان بيتزرع فيه الأكل وتتربى الحيوانات.'], ['إعصار', 'هوا قوي جدا بيلف.'], ['ضباب', 'سحاب قريب من الأرض بيصعّب الرؤية.'], ['رطوبة', 'كمية بخار الميّه في الهوا.'], ['تلوث', 'حاجات ضارة في الهوا أو الميّه.'], ['بطارية', 'بتخزّن الطاقة للعبة والكشاف.']].map(([word, clue]) => ({ word, clue }));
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
      if (game !== 'word_builder') return null; const g1 = grade === 'G1'; const all = g1 ? WORDS : [...CLUES, ...WORDS.filter((w) => w.word.length >= 5 && !CLUES.some((c) => c.word === w.word))]; const id = (w) => `${grade}_WORD_${w.word}`;
      /* 10 words in the first round, 20 later. Longer words join round by round (up to 6 letters), a round goes from short to long, and no word comes back before all the others were met. */
      const count = Math.min(20, 10 + plays * 2); const from = Math.min(3, 2 + Math.floor(plays / 3)); const to = Math.min(g1 ? 6 : 9, (g1 ? 4 : 5) + plays); const fit = all.filter((w) => w.word.length >= from && w.word.length <= to);
      const old = (w) => seen.indexOf(id(w)); const pick = fit.map((w) => [old(w), Math.random(), w]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, count).map((x) => x[2]).sort((a, b) => a.word.length - b.word.length);
      /* help that fades: early words come with a letter or two already in place */
      const gift = (w, i) => { const n = w.word.length; if (plays >= 4) return n >= 6 && i % 3 === 0 ? 1 : 0; if (plays >= 2) return n >= 5 && i % 2 === 0 ? 1 : 0; return n >= 5 ? 2 : i % 3 === 2 || (g1 && i < 2) ? 1 : 0; };
      return pick.map((w, i) => row(id(w), grade, game, { ...AR, prompt: w.clue || LINES.spell, clue: w.clue, picture: w.pic, targetAnswer: w.word, optionsPool: [w.word], isSpelling: true, gift: gift(w, i) }));
    },
    sentences() { return [...WORDS.map((w) => w.word), ...CLUES.flatMap((w) => [w.clue, w.word]), ...Object.values(LINES)]; }
  };
})();
