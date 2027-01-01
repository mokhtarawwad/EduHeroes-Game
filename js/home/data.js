/** Every game in one list: six worlds from easy to hard. A world opens when the goals of the world before it are done. Nothing is ever lost. */
(function () {
  const ico = { crossword: '<rect x="14" y="14" width="92" height="92" rx="14" fill="#2f7fc4"/><path d="M24 48h72v24H24zM48 24h24v72H48z" fill="#fff8e2"/><path d="M48 24v72M72 24v72M24 48h72M24 72h72" stroke="#2f7fc4" stroke-width="3"/><text x="60" y="69" font-size="22" font-weight="700" text-anchor="middle" fill="#c0392b">ق</text><text x="36" y="69" font-size="22" font-weight="700" text-anchor="middle" fill="#1f7a3a">م</text><text x="84" y="69" font-size="22" font-weight="700" text-anchor="middle" fill="#8a3fd0">ر</text>',
    arcade: '<circle cx="60" cy="62" r="46" fill="#4fb0e0"/><path d="M34 40q20-16 32-4l6 16-16 14-4 22q-22-18-18-48zM78 30q24 8 26 32l-16-4zM72 74l18 2-10 20z" fill="#6cbf5a"/><path d="M8 78Q60 20 114 40" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="9 8"/><path d="M92 22l24 14-26 12 4-12z" fill="#ff7a3d"/>',
    birds: '<circle cx="60" cy="60" r="48" fill="#2a2a6c"/><circle cx="30" cy="36" r="3" fill="#fff"/><circle cx="92" cy="46" r="3" fill="#fff"/><circle cx="80" cy="24" r="2" fill="#fff"/><ellipse cx="60" cy="40" rx="18" ry="16" fill="#fff"/><path d="M42 38L22 30l10 18zM78 38l20-8-10 18z" fill="#ffb13d"/><circle cx="54" cy="37" r="3.500"/><circle cx="66" cy="37" r="3.500"/><path d="M56 43h8l-4 7z" fill="#ff7a3d"/><path d="M60 64l12 24v12H48V88z" fill="#e8eef4"/><path d="M48 92l-12 12h12zM72 92l12 12H72z" fill="#e0483e"/><path d="M54 100h12l-6 14z" fill="#ffcf3f"/>',
    lessons: '<path d="M10 86h100q-10 22-28 22H38q-18 0-28-22z" fill="#9a5a30"/><path d="M58 12v72" stroke="#6b3c1a" stroke-width="5"/><path d="M62 14q40 28 30 66H62z" fill="#fff"/><path d="M54 26q-30 24-26 54h26z" fill="#ffe08a"/><path d="M4 108q14-8 28 0t28 0 28 0 28 0" fill="none" stroke="#4fb0e0" stroke-width="6"/>',
    hunt: '<path d="M16 24l28-10 32 10 28-10v82l-28 10-32-10-28 10z" fill="#f9e8bf" stroke="#b98a45" stroke-width="4"/><path d="M28 82q14-30 34-20t30-24" fill="none" stroke="#c0392b" stroke-width="5" stroke-dasharray="8 7"/><path d="M82 26l18 18M100 26L82 44" stroke="#c0392b" stroke-width="7" stroke-linecap="round"/>' };
  const G = (id, name, tip, url, big) => ({ id, name, tip, url: url || `index.html?play=${id}`, big });
  const W = (id, name, goal, icon, sky, land, dark, mark, games) => ({ id, name, goal, icon, sky, land, dark, mark, games });
  /* How many stars open a game. Later worlds cost more. The lessons are always free. */
  const PRICE = { beach: 2, words: 4, think: 6, lab: 8, sky: 10, palace: 12 };
  const WORLDS = [
    W('beach', 'شاطئ البداية', 1, '🏖️', '#9fe0f8', '#f6dc9c', '#dcb25f', ['alex', 1], [G('balloon', 'بالونات', 'فرقع الإجابة الصح'), G('memory', 'ذاكرة', 'اقلب الكروت وافتكر مكانها'), G('matching', 'توصيل', 'وصّل كل حاجة باللي زيها'), G('runner', 'سباق', 'اجري حوالين 30 بلد')]),
    W('words', 'مدينة الكلمات', 1, '🔤', '#c9e8ff', '#b9e08a', '#7cb855', ['morocco', 1], [G('word_builder', 'كلمات', 'رتّب الحروف وابني الكلمة'), G('find', 'اسمع ودوّر', 'اسمع الفزورة ولاقي الحاجة', 'find.html'), G('crossword', 'كلمات متقاطعة', 'عربي وإنجليزي', 'crossword.html'), G('francais', 'فرنساوي', 'العب واتكلم فرنساوي', 'francais.html')]),
    W('think', 'جبل التفكير', 2, '🧠', '#ffd9b8', '#eab27c', '#c5824c', ['sinai', 0], [G('maze', 'متاهة', 'هات المفتاح واخرج'), G('seesaw', 'ميزان', 'خلي الناحيتين قد بعض'), G('sling', 'مقلاع', 'شد وسيب على الإجابة'), G('khan_duo', 'التحدي', 'جاوب وارفع الكاس')]),
    W('lab', 'معمل العلوم', 2, '🔬', '#c8f2ea', '#9ad8c0', '#4fa38a', ['fayoum', 0], [G('mirrors', 'مرايا', 'وصّل النور للإزاز'), G('puzzle_city', 'البوابة', 'حل اللغز وافتح البوابة'), G('concept_links', 'أسباب', 'إيه السبب؟ وإيه النتيجة؟', '', 1), G('forest', 'غابة الأسرار', 'تجارب علوم وخريطة أسرار', 'forest.html', 1), G('space_garden', 'حديقة الفضاء', 'ازرع وسط النجوم', '', 1)]),
    W('sky', 'مطار المغامرات', 2, '🚀', '#b9c4ff', '#c6b8ee', '#8f7cc9', ['uae', 0], [G('arcade', 'رحلة حوالين الدنيا', 'نط واستكشف 30 مكان', 'arcade.html'), G('birds', 'طيور الفضا', 'طيّر المركبة وأكّل الطيور', 'birds.html')]),
    W('palace', 'قصر الكنز', 2, '👑', '#ffe3a6', '#f3c766', '#c98f2f', ['luxor', 0], [G('hunt', 'خريطة الكنز', 'حل الفوازير واحفر', 'map.html'), G('keepers', 'حُرّاس النيل', 'مغامرة كبيرة وكروت قوة', 'keepers.html'), G('lessons', 'رحلة الدروس', 'كل دروس كتابك', 'index.html?lessons=1')])
  ];
  const H = window.Hunt; let show = null; // show: how many games to draw as done, only to look at the page
  const A = window.HubArt; const Home = window.Home = {
    icon: (id, cls = '') => (A.ART[id] ? A.svg(A.ART[id], cls) : A.svg(ico[id] || '', cls)),
    set show(n) { show = n; }, get show() { return show; },
    /** The worlds of this class with what is done, what is open and which game comes next. */
    state() {
      const g = H.grade(); const h = H.load(); const plays = h.plays || {}; let open = true; let next = null; let n = 0;
      const worlds = WORLDS.map((w) => {
        const games = w.games.filter((x) => g !== 'G1' || !x.big).map((x) => { const did = show !== null ? (n < show ? w.goal : 0) : x.id === 'hunt' ? (h.got || 0) : plays[x.id] || 0; n++; return { ...x, did: Math.min(w.goal, did), done: did >= w.goal }; });
        const left = games.filter((x) => !x.done).length; games.forEach((x, i) => { x.price = x.id === 'lessons' || x.id === 'keepers' ? 0 : PRICE[w.id] + (i > 1 ? 1 : 0); }); const out = { ...w, games, left, done: !left, open }; if (open && left && !next) next = { w: out, g: games.find((x) => !x.done) }; open = open && !left; return out;
      });
      const all = worlds.flatMap((w) => w.games); return { grade: g, worlds, next, total: all.length, got: all.filter((x) => x.done).length };
    },
    setGrade(g) { const h = H.load(); h.grade = g; H.save(h); localStorage.setItem('eduheroes_grade', g); }, WORLDS
  };
})();
