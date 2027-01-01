/**
 * Listen and Find: four paper scenes, seven things each. `ar` and `en` name the thing, `riddle` hides it, `why` is the small idea behind it.
 * `at` is its place in a wide picture (1600x900), `up` in an upright one (900x1300): [x, y, size]. Drawings use a 100x100 box.
 * tools/build_find_voice.py reads this file and records every sentence, so a changed sentence needs a new recording.
 */
(function () {
  const A = (k) => window.KeepersArt ? window.KeepersArt.svg[k].replace(/^<svg[^>]*>|<\/svg>$/g, '') : '';
  const ray = (n, r1, r2, c, w) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return `<path d="M${50 + r1 * Math.cos(a)} ${50 + r1 * Math.sin(a)}L${50 + r2 * Math.cos(a)} ${50 + r2 * Math.sin(a)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; }).join('');
  const D = {
    sun: `${ray(12, 36, 48, '#f4a72c', 7)}<circle cx="50" cy="50" r="30" fill="#f9c845"/><path d="M38 54q12 12 24 0" fill="none" stroke="#a5630f" stroke-width="4" stroke-linecap="round"/><circle cx="40" cy="44" r="3.4" fill="#5a3208"/><circle cx="60" cy="44" r="3.4" fill="#5a3208"/>`,
    boat: '<path d="M50 4q38 26 36 58H50z" fill="#fbf3df"/><path d="M46 14Q22 34 20 62h26z" fill="#e8d9b5"/><path d="M48 2v64" stroke="#6b3f1c" stroke-width="5"/><path d="M4 66h92q-8 26-24 28H26Q10 90 4 66z" fill="#b5532a"/><path d="M7 72h86" stroke="#f3c14b" stroke-width="5"/>',
    fish: '<path d="M70 50l26-22v44z" fill="#e2672b"/><path d="M4 50q30-36 70 0-40 36-70 0z" fill="#f28c3a"/><path d="M34 33q14-18 26 2z" fill="#e2672b"/><path d="M30 38q8 12 0 24" fill="none" stroke="#a8431a" stroke-width="4"/><circle cx="18" cy="47" r="5" fill="#fff"/><circle cx="17" cy="47" r="2.6" fill="#1d1a1a"/><path d="M44 42q7 8 0 16M55 44q5 6 0 12" fill="none" stroke="#fbd0a2" stroke-width="3"/>',
    palm: '<path d="M46 98q8-32 0-58l8-2q10 30 6 60z" fill="#8a5a2b"/><path d="M47 60l12-3M48 72l12-3M47 84l13-3" stroke="#5f3b18" stroke-width="3"/><path d="M50 40Q26 14 4 36q24-6 46 4zM50 40Q74 14 96 36q-24-6-46 4zM50 40Q30 0 14 8q22 6 36 32zM50 40Q70 0 86 8 64 14 50 40zM50 40Q44 6 52 0q10 14-2 40z" fill="#3c8d3f"/><circle cx="44" cy="44" r="5" fill="#8c2f1b"/><circle cx="54" cy="45" r="5" fill="#a53b20"/>',
    tree: '<path d="M42 98q6-24 2-46h14q-4 24 4 46z" fill="#7b4a22"/><circle cx="30" cy="42" r="24" fill="#3f8f45"/><circle cx="70" cy="42" r="24" fill="#37803d"/><circle cx="50" cy="26" r="25" fill="#4fa354"/><circle cx="50" cy="48" r="20" fill="#459a4a"/><circle cx="34" cy="36" r="4.5" fill="#d8402f"/><circle cx="62" cy="28" r="4.5" fill="#d8402f"/><circle cx="68" cy="50" r="4.5" fill="#d8402f"/>',
    flower: '<path d="M50 98V52" stroke="#2f7d38" stroke-width="7"/><path d="M50 84q-24 0-26-18 24 0 26 18zM50 76q22 0 24-18-22 0-24 18z" fill="#4aa352"/><g fill="#e4508a"><circle cx="50" cy="14" r="13"/><circle cx="69" cy="28" r="13"/><circle cx="62" cy="50" r="13"/><circle cx="38" cy="50" r="13"/><circle cx="31" cy="28" r="13"/></g><circle cx="50" cy="34" r="12" fill="#f7ce46"/>',
    butterfly: '<path d="M50 46Q20 0 6 22q-6 26 44 28z" fill="#7a5bd0"/><path d="M50 46Q80 0 94 22q6 26-44 28z" fill="#7a5bd0"/><path d="M50 52Q14 56 22 82q16 14 28-28zM50 52q36 4 28 30-16 14-28-28z" fill="#f0913d"/><circle cx="24" cy="28" r="7" fill="#f7e08a"/><circle cx="76" cy="28" r="7" fill="#f7e08a"/><ellipse cx="50" cy="52" rx="5" ry="24" fill="#33241a"/><path d="M48 30Q42 14 34 12M52 30q6-16 14-18" fill="none" stroke="#33241a" stroke-width="3"/>',
    clock: '<circle cx="50" cy="50" r="46" fill="#2f6f8f"/><circle cx="50" cy="50" r="37" fill="#fdf7e6"/><path d="M50 18v7M50 75v7M18 50h7M75 50h7" stroke="#33241a" stroke-width="5"/><path d="M50 50V28M50 50l16 9" stroke="#33241a" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="50" r="5" fill="#d8402f"/>',
    book: '<path d="M50 24Q28 10 4 20v60q24-10 46 4z" fill="#fdf7e6"/><path d="M50 24q22-14 46-4v60q-24-10-46 4z" fill="#f3e8cb"/><path d="M4 20v66q24-10 46 4 22-14 46-4V20" fill="none" stroke="#c0392f" stroke-width="7" stroke-linejoin="round"/><path d="M14 34q14-4 27 2M14 48q14-4 27 2M14 62q14-4 27 2M59 36q14-6 27-2M59 50q14-6 27-2" fill="none" stroke="#a49677" stroke-width="4"/>',
    chair: '<path d="M22 4h10v90H22zM68 4h10v90H68z" fill="#8a5a2b"/><path d="M22 10h56v12H22zM22 28h56v10H22z" fill="#b5793c"/><path d="M16 50h68v14H16z" fill="#d8402f"/><path d="M26 64h6v32h-6zM68 64h6v32h-6z" fill="#6b431d"/>',
    apple: '<path d="M50 28q-8-10-24-6Q4 30 10 60q6 34 28 36 8 0 12-4 4 4 12 4 22-2 28-36 6-30-16-38-16-4-24 6z" fill="#d6372c"/><path d="M50 30q0-16 8-26" fill="none" stroke="#6b431d" stroke-width="6" stroke-linecap="round"/><path d="M56 16q14-14 28-6-10 14-28 6z" fill="#4aa352"/><path d="M22 44q2-12 12-14" fill="none" stroke="#f6a097" stroke-width="6" stroke-linecap="round"/>',
    pencil: '<g transform="rotate(35 50 50)"><path d="M38 12h24v58H38z" fill="#f3b52e"/><path d="M46 12h8v58h-8z" fill="#dc9a17"/><path d="M38 70h24L50 96z" fill="#f2d7ae"/><path d="M46 87h8l-4 9z" fill="#2b2320"/><path d="M38 2h24v12H38z" fill="#e4758e"/><path d="M38 12h24v5H38z" fill="#a9b4bb"/></g>',
    moon: '<path d="M66 6A46 46 0 1 0 96 66 38 38 0 0 1 66 6z" fill="#f6e3a1"/><circle cx="34" cy="44" r="6" fill="#e0c878"/><circle cx="46" cy="72" r="8" fill="#e0c878"/><circle cx="24" cy="62" r="4" fill="#e0c878"/>',
    star: '<path d="M50 4l14 29 32 4-23 22 6 32-29-15-29 15 6-32L4 37l32-4z" fill="#f9c845"/><circle cx="41" cy="48" r="3.4" fill="#5a3208"/><circle cx="59" cy="48" r="3.4" fill="#5a3208"/><path d="M42 58q8 7 16 0" fill="none" stroke="#5a3208" stroke-width="3.4" stroke-linecap="round"/>',
    rocket: '<path d="M38 78h24l-12 20z" fill="#f28c3a"/><path d="M30 52L12 76l20-2zM70 52l18 24-20-2z" fill="#c0392f"/><path d="M50 2q24 22 20 76H30Q26 24 50 2z" fill="#f4efe2"/><path d="M50 2q12 10 17 26H33Q38 12 50 2z" fill="#c0392f"/><circle cx="50" cy="44" r="10" fill="#4aa3c9" stroke="#33586b" stroke-width="4"/>',
    earth: '<circle cx="50" cy="50" r="46" fill="#3d8fc4"/><path d="M24 14q22-8 30 6-4 12-16 12-4 12-16 8Q8 38 24 14zM56 40q22-10 34 4 4 22-14 34-14-4-12-18-10-8-8-20zM18 58q14-2 18 12-2 12-10 12Q14 74 18 58z" fill="#5fae55"/>',
    cloud: '<path d="M22 80Q2 78 6 58q4-16 20-14Q30 18 54 22q20 2 24 22 20 0 18 20-2 16-20 16z" fill="#f4f1e8"/><path d="M24 68q14 6 26 0t28 0" fill="none" stroke="#ccd3d8" stroke-width="4" stroke-linecap="round"/>',
    owl: '<path d="M18 40Q12 10 22 4l14 12h28L78 4q10 6 4 36 4 54-32 56Q14 94 18 40z" fill="#8f6238"/><ellipse cx="50" cy="68" rx="20" ry="24" fill="#d9b787"/><circle cx="35" cy="36" r="15" fill="#fdf7e6"/><circle cx="65" cy="36" r="15" fill="#fdf7e6"/><circle cx="37" cy="37" r="7" fill="#1d1a1a"/><circle cx="63" cy="37" r="7" fill="#1d1a1a"/><path d="M44 46h12l-6 12z" fill="#f0913d"/><path d="M42 66q8 6 16 0M40 77q10 7 20 0" fill="none" stroke="#a67b49" stroke-width="3.4"/>'
  };
  const T = (id, ar, en, riddle, why, at, up, svg) => ({ id, ar, en, riddle, why, at, up, svg: svg || D[id] });
  const SCENES = [
    { id: 'nile', name: 'على النيل', kid: [180, 850, 1.05], kidUp: [130, 1270, .8], things: [
      T('sun', 'الشمس', 'sun', 'بتنوّر الدنيا بالنهار وبتدفّينا. مين أنا؟', 'الشمس نجم، وهي مصدر الضوء والدفا على الأرض.', [1130, 130, 200], [420, 150, 200]),
      T('boat', 'المركب', 'boat', 'الهوا بيزقّ شراعي وأمشي على الميّه. مين أنا؟', 'الهوا بيدفع الشراع، فالمركب بتتحرك.', [800, 370, 270], [470, 500, 250]),
      T('palm', 'النخلة', 'palm tree', 'طويلة، وبتدّينا البلح. مين أنا؟', 'النخلة بتستحمل الحر وقلة الميّه، عشان كده بتعيش في الصحرا.', [1430, 350, 320], [770, 420, 270]),
      T('fish', 'السمكة', 'fish', 'بتنفّس تحت الميّه بالخياشيم. مين أنا؟', 'الخياشيم بتاخد الأكسجين من الميّه.', [1010, 620, 190], [620, 780, 190]),
      T('duck', 'البطة', 'duck', 'رجلي زي المجداف، وبعوم وبطير. مين أنا؟', 'الجلد اللي بين صوابع البطة بيساعدها تعوم.', [590, 610, 180], [230, 720, 180], A('duck')),
      T('lotus', 'زهرة اللوتس', 'lotus', 'زهرة بتطلع فوق الميّه، ورسمها المصريين القدماء. مين أنا؟', 'جذور اللوتس في الطين، وزهرتها فوق عشان تاخد الضوء.', [780, 760, 170], [440, 960, 170], A('lotus')),
      T('turtle', 'السلحفاة', 'turtle', 'بيتي على ضهري، وبمشي بالراحة. مين أنا؟', 'الدرع الناشف بيحمي جسم السلحفاة.', [1330, 780, 200], [700, 1130, 200], A('turtle'))
    ] },
    { id: 'garden', name: 'في الجنينة', kid: [170, 850, 1.05], kidUp: [130, 1270, .8], things: [
      T('tree', 'الشجرة', 'tree', 'عندي جذر وساق وورق، وبعمل ضِل. مين أنا؟', 'ورق الشجرة بيعمل غذاها من الضوء والهوا والميّه.', [1330, 400, 440], [690, 470, 380]),
      T('kite', 'الطيارة الورق', 'kite', 'ماسكني بخيط، والهوا بيرفعني. مين أنا؟', 'الهوا بيزقّ الطيارة الورق لفوق.', [560, 160, 200], [230, 160, 200], A('kite')),
      T('hoopoe', 'الهدهد', 'hoopoe', 'طائر على راسي تاج من الريش. مين أنا؟', 'الهدهد بياكل الحشرات، فبيساعد الفلاح.', [860, 300, 190], [540, 200, 170], A('hoopoe')),
      T('butterfly', 'الفراشة', 'butterfly', 'كنت دودة صغيرة، ودلوقتي بطير. مين أنا؟', 'الدودة بتعمل شرنقة، وتطلع منها فراشة.', [560, 470, 170], [220, 480, 170]),
      T('flower', 'الزهرة', 'flower', 'النحلة بتزورني عشان الرحيق. مين أنا؟', 'النحلة بتنقل حبوب اللقاح، فتطلع بذور جديدة.', [820, 660, 230], [500, 830, 220]),
      T('nest', 'العش', 'nest', 'العصفورة بنتني من القش عشان البيض. مين أنا؟', 'العش بيحافظ على البيض دافي وبعيد عن الخطر.', [1060, 740, 190], [700, 980, 190], A('nest')),
      T('cat', 'القطة', 'cat', 'بشوف كويس بالليل، وعندي شنبات. مين أنا؟', 'شنبات القطة بتحسّ بالحاجات القريبة منها.', [520, 760, 190], [380, 1130, 190], A('cat'))
    ] },
    { id: 'home', name: 'في البيت', kid: [180, 850, 1.05], kidUp: [130, 1270, .8], things: [
      T('clock', 'الساعة', 'clock', 'عندي عقربين، وبقول لك الوقت. مين أنا؟', 'العقرب القصير للساعات، والطويل للدقايق.', [520, 200, 200], [220, 180, 200]),
      T('lantern', 'الفانوس', 'lantern', 'بنوّر في رمضان، والأطفال بيشيلوني. مين أنا؟', 'الفانوس مصدر ضوء صناعي، عكس الشمس.', [900, 190, 220], [560, 200, 220], A('lanternOn')),
      T('book', 'الكتاب', 'book', 'عندي ورق مش شجر، وبحكي لك حكايات. مين أنا؟', 'كل صفحة بتقراها بتزوّد كلمات جديدة في راسك.', [840, 480, 190], [430, 600, 190]),
      T('apple', 'التفاحة', 'apple', 'فاكهة حمرا، وجوايا بذور. مين أنا؟', 'البذور اللي جوه التفاحة ممكن تبقى شجرة.', [1090, 480, 160], [650, 610, 160]),
      T('jug', 'القُلّة', 'clay jug', 'من الطين، وبخلّي الميّه ساقعة. مين أنا؟', 'الميّه بتتبخر من الفخار، فاللي جواه يبرد.', [1340, 470, 190], [790, 860, 190], A('jug')),
      T('chair', 'الكرسي', 'chair', 'عندي أربع رجلين وما بمشيش. مين أنا؟', 'أربع رجلين بتخلي الكرسي ثابت وما يقعش.', [1330, 740, 280], [660, 1120, 260]),
      T('pencil', 'القلم', 'pencil', 'بكتب وبرسم، وكل ما تبريني أقصر. مين أنا؟', 'سن القلم من الجرافيت، مش من الرصاص.', [630, 760, 180], [370, 960, 180])
    ] },
    { id: 'sky', name: 'سما الليل', kid: [180, 850, 1.05], kidUp: [130, 1270, .8], things: [
      T('moon', 'القمر', 'moon', 'بلفّ حوالين الأرض، وشكلي بيتغيّر. مين أنا؟', 'القمر ما بيعملش ضوء، ده بيعكس ضوء الشمس.', [1340, 170, 220], [700, 160, 220]),
      T('star', 'النجمة', 'star', 'شكلي صغير وأنا كبيرة جداً، بس بعيدة. مين أنا؟', 'النجوم بتبان صغيرة عشان بعيدة عنا جداً.', [560, 190, 170], [220, 170, 170]),
      T('rocket', 'الصاروخ', 'rocket', 'باخد رواد الفضا لفوق. مين أنا؟', 'النار بتندفع لتحت، فالصاروخ يطلع لفوق.', [860, 330, 260], [470, 400, 240]),
      T('earth', 'كوكب الأرض', 'Earth', 'كوكب أزرق، وكلنا عايشين عليه. مين أنا؟', 'الأرض بتبان زرقا عشان الميّه مغطّية معظمها.', [1130, 470, 210], [730, 620, 210]),
      T('cloud', 'السحابة', 'cloud', 'أنا نقط ميّه صغيرة، ولما أتقل بمطر. مين أنا؟', 'الميّه بتتبخر وتبرد فوق، فتبقى سحاب.', [560, 460, 220], [220, 560, 220]),
      T('owl', 'البومة', 'owl', 'بصحى بالليل، وبلفّ راسي لورا. مين أنا؟', 'البومة بتشوف وتسمع كويس جداً بالليل.', [1360, 710, 210], [700, 960, 210]),
      T('chest', 'الصندوق', 'chest', 'بتقفلني على الكنز. مين أنا؟', 'المفصلة بتخلي الغطا يفتح ويقفل بسهولة.', [780, 750, 200], [420, 1080, 190], A('chest'))
    ] }
  ];
  SCENES.forEach((s) => { s.modes = ['word', 'riddle', 'english']; });
  /* More pictures, made from data/words.js: one for every unit of the English book of each grade. */
  const WIDE = [[280, 190], [560, 190], [840, 190], [1120, 190], [1400, 190], [500, 480], [780, 480], [1060, 480], [1340, 480], [620, 760], [900, 760], [1180, 760], [1450, 760]]; const TALL = [[170, 150], [450, 150], [730, 150], [170, 400], [450, 400], [730, 400], [170, 650], [450, 650], [730, 650], [450, 900], [730, 900], [450, 1150], [730, 1150]];
  const bank = typeof window !== 'undefined' && window.WordBank; const sticker = (p) => `<rect x="4" y="4" width="92" height="92" rx="20" fill="#fffdf6" stroke="#d9c8a0" stroke-width="2"/><text x="50" y="72" font-size="60" text-anchor="middle">${p}</text>`;
  if (bank) for (const g of ['G1', 'G4']) for (const s of bank[g]) SCENES.push({ id: `${g}_${s.id}`, grade: g, back: s.back, name: s.name, en: s.en, kid: [170, 860, .9], kidUp: [140, 1270, .74], modes: ['english', 'clue', 'word'], things: s.words.map((w, i) => { const j = (n) => ((i * 37 + n * 53 + s.id.length * 11) % 41) - 20; return { ...w, en: w.en === 'earth' ? 'Earth' : w.en, ar: bank.ar(w), w, at: [WIDE[i][0] + j(1), WIDE[i][1] + j(2), 190], up: [TALL[i][0] + j(1) / 2, TALL[i][1] + j(2) / 2, 190], svg: sticker(w.pic) }; }) });
  const MODES = { word: { name: 'اسمع الكلمة', tip: 'نور هيقول اسم حاجة. دوّر عليها والمسها.' }, riddle: { name: 'حلّ اللغز', tip: 'اسمع اللغز، وفكّر، والمس الإجابة.' }, english: { name: 'بالإنجليزي', tip: 'اسمع الكلمة بالإنجليزي، والمس صورتها.' }, clue: { name: 'لغز بالإنجليزي', tip: 'اسمع الوصف بالإنجليزي، والمس الحاجة اللي بتتكلم.' } };
  /* The English question changes its words from turn to turn. */
  let turn = 0; const ask = (t, mode, fresh) => { if (fresh) turn++; return mode === 'riddle' ? t.riddle : mode === 'clue' ? t.clue : mode === 'english' ? (t.w ? bank.ask[turn % bank.ask.length](t.w) : `Where is the ${t.en}?`) : `فين ${t.ar}؟`; };
  const name = (t, mode) => (mode === 'english' || mode === 'clue' ? t.en : t.ar);
  const DONE = 'لقيت كل الحاجات! شاطر جداً.';
  window.FindData = { SCENES, MODES, ask, name, DONE, sentences() { const o = [DONE, ...Object.values(MODES).map((m) => m.tip)]; SCENES.filter((s) => !s.grade).forEach((s) => s.things.forEach((t) => o.push(t.ar, t.en, t.why, ...['word', 'riddle', 'english'].map((m) => ask(t, m))))); return o; } };
})();
