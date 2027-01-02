/**
 * Stars and progress for every subject and every player, the chosen subject, and the race board at the start and the end of each game.
 * One star for each answer that is right the first time; a finished round always brings one star at least. Stars never go down.
 * Each device counts in its own column, so joining two devices never loses or doubles a star.
 */
(function () {
  const KEY = 'eduheroes_score'; const FOCUS = 'eduheroes_focus'; const LOG = 'eduheroes_log'; const GO = 'eduheroes_go';
  const OWN = ['eduheroes_map', 'eduheroes_forest_v1', 'eduheroes_find', 'eduheroes_hunt', 'eduheroes_french', 'eduheroes_levels', 'eduheroes_city', 'eduheroes_runner_best', 'keepers_run', 'eduheroes_arcade', 'eduheroes_stars', 'eduheroes_xp', 'eduheroes_term', 'eduheroes_read', 'eduheroes_tales', KEY, FOCUS];
  const parse = (t, or) => { try { return JSON.parse(t) || or; } catch (e) { return or; } }; const read = (k, or) => parse(localStorage.getItem(k), or); const put = (k, v) => { try { localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch (e) { /* private mode: play on */ } };
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const SUBJECTS = { all: ['كل المواد', '🌈'], arabic: ['عربي', '📖'], mathematics: ['رياضيات', '🔢'], english: ['إنجليزي', '🔤'], science: ['علوم', '🔬'], social_studies: ['دراسات', '🗺️'], religion: ['دين', '🕌'], french: ['فرنساوي', '🗼'], puzzles: ['ألغاز', '🧩'], play: ['الألعاب', '🎮'] };
  const CODE = { AR: 'arabic', MA: 'mathematics', EN: 'english', SCI: 'science', SOC: 'social_studies', REL: 'religion' };
  const HAS = { G1: ['arabic', 'mathematics', 'english', 'science', 'french'], G4: ['arabic', 'mathematics', 'english', 'science', 'social_studies', 'religion', 'french'] };
  /* Which games have questions of a subject. tests/test_app.js counts them in the real question bank. */
  const ANY = ['runner', 'maze', 'mirrors', 'sling', 'khan_duo', 'balloon', 'puzzle_city', 'keepers', 'lessons'];
  const PLAY = {
    G1: { arabic: [...ANY, 'word_builder', 'find'], mathematics: [...ANY, 'matching', 'memory', 'seesaw'], english: [...ANY, 'matching', 'memory', 'find'], science: ANY, french: ['francais'] },
    G4: { arabic: [...ANY, 'matching', 'memory', 'word_builder', 'find'], mathematics: [...ANY, 'matching', 'memory', 'seesaw'], english: [...ANY, 'find'], science: [...ANY, 'forest', 'space_garden', 'concept_links'], social_studies: ANY, religion: ANY, french: ['francais'] }
  };
  const db = () => { const d = read('eduheroes_players', {}); return { active: d.active || null, list: d.list || [] }; }; const shelf = (id) => `eduheroes_player_${id}`;
  const device = () => { let d = localStorage.getItem('eduheroes_device'); if (!d) { d = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); put('eduheroes_device', d); } return d; };
  const gradeOf = (p) => (p && p.book && p.book.startsWith('G4') ? 'G4' : 'G1');
  const grade = () => { const d = db(); const p = d.list.find((x) => x.id === d.active); if (p) return gradeOf(p); const g = read('eduheroes_hunt', {}).grade || localStorage.getItem('eduheroes_grade'); return g === 'G4' ? 'G4' : 'G1'; };

  /* ---------- one player's saved things as one parcel ---------- */
  /** Stars from before this counter existed: the lessons and French units that were already finished. */
  function withScore(o) {
    if (o[KEY]) return o; const s = {}; const plus = (k, n) => { s[k] = s[k] || [0, 0, 0, 0]; s[k][0] += n; s[k][1]++; };
    Object.entries(parse(o.eduheroes_map, {}).done || {}).forEach(([k, n]) => { const m = /^G[14]_(AR|MA|EN|SCI|SOC|REL)_/.exec(k); if (m) plus(CODE[m[1]], Number(n) || 0); }); Object.values(parse(o.eduheroes_french, {}).done || {}).forEach((x) => plus('french', Number(x && x.s) || 0));
    return Object.keys(s).length ? { ...o, [KEY]: JSON.stringify({ d: { [device()]: s } }) } : o;
  }
  const dump = (id) => { const d = db(); if (d.active !== id && d.list.length) return withScore(read(shelf(id), {})); const o = {}; OWN.forEach((k) => { const v = localStorage.getItem(k); if (v !== null) o[k] = v; }); return withScore(o); };
  const restore = (id, o) => { if (db().active === id) OWN.forEach((k) => (o[k] === undefined ? localStorage.removeItem(k) : put(k, o[k]))); else put(shelf(id), o); };
  window.EduSave = { OWN, dump, restore, shelf, device, CODE };

  /* ---------- counting: the stars of the playing section ('play') never join the total of the lessons ---------- */
  const sums = (o) => { const out = {}; Object.values(parse(o[KEY], {}).d || {}).forEach((dev) => Object.entries(dev).forEach(([k, v]) => { const a = out[k] = out[k] || [0, 0, 0, 0]; v.forEach((n, i) => { a[i] += Number(n) || 0; }); })); return out; };
  const total = (s, subject) => (subject === 'all' ? Object.entries(s).reduce((a, [k, v]) => a + (k === 'play' ? 0 : v[0]), 0) : (s[subject] || [0])[0]);
  const bump = (subject, a) => { const s = parse(withScore({ [KEY]: localStorage.getItem(KEY) || '', eduheroes_map: localStorage.getItem('eduheroes_map'), eduheroes_french: localStorage.getItem('eduheroes_french') })[KEY], {}); s.d = s.d || {}; const dev = s.d[device()] = s.d[device()] || {}; const v = dev[subject] = dev[subject] || [0, 0, 0, 0]; a.forEach((n, i) => { v[i] += n; }); put(KEY, s); };
  let round = null;

  const Score = window.Score = {
    SUBJECTS, sums, total, grade, gradeOf,
    subjects: (g = grade()) => HAS[g],
    /** The subject the child chose; 'all' means every subject. */
    get focus() { const f = localStorage.getItem(FOCUS); return f && HAS[grade()].includes(f) ? f : 'all'; }, set focus(v) { put(FOCUS, v); },
    allows(game, subject = Score.focus, g = grade()) { return subject === 'all' || game === 'dig' || (PLAY[g][subject] || []).includes(game); },
    get term() { return localStorage.getItem('eduheroes_term') === 'T2' ? 'T2' : 'T1'; }, set term(v) { put('eduheroes_term', v === 'T2' ? 'T2' : 'T1'); },
    /** The name, the class, the term and the subject are chosen once, on the first page. Games only read them. */
    get label() { const d = db(); const p = d.list.find((x) => x.id === d.active); return `${p ? `${p.face} ${p.name}، ` : ''}${grade() === 'G4' ? 'رابعة' : 'أولى'}، الترم ${Score.term === 'T2' ? 'التاني' : 'الأول'}، ${SUBJECTS[Score.focus][1]} ${SUBJECTS[Score.focus][0]}`; },
    /** The book of the chosen subject, for games that open one whole book. */
    book(g = grade(), has = window.LESSON_PACK) { const c = Object.keys(CODE).find((k) => CODE[k] === Score.focus); if (!c) return null; const t = localStorage.getItem('eduheroes_term') === 'T2' ? 'T2' : 'T1'; return [`${g}_${c}_${t}`, `${g}_${c}_T1`, `${g}_${c}_T2`].find((m) => !has || has[m]) || null; },
    ofBook: (mod) => CODE[String(mod).split('_')[1]] || 'arabic',
    mine() { const d = db(); return sums(dump(d.active)); },
    begin(game) { round = { game, by: {} }; },
    /** Counts at once, so a child who stops in the middle keeps the stars. */
    add(subject, right, asked = 1, stars = right) { if (!round) Score.begin(''); if (!SUBJECTS[subject]) subject = 'puzzles'; bump(subject, [stars, 0, right, asked]); const r = round.by[subject] = round.by[subject] || [0, 0, 0]; r[0] += stars; r[1] += right; r[2] += asked; },
    get pending() { return !!round && Object.keys(round.by).length > 0; },
    /** The round is over. Returns the stars of this round for each subject. */
    end(subject) {
      if (!round) Score.begin(''); const by = round.by; if (!Object.values(by).some((r) => r[0])) { const s = Object.keys(by)[0] || subject || 'puzzles'; Score.add(s, 0, 0, 1); }
      const d = db(); const log = read(LOG, []); Object.entries(by).forEach(([s, r]) => { bump(s, [0, 1, 0, 0]); log.push({ p: d.active, t: Date.now(), g: round.game, s, st: r[0], r: r[1], n: r[2] }); }); put(LOG, log.slice(-300));
      const gain = {}; Object.entries(by).forEach(([s, r]) => { gain[s] = r[0]; }); const g = round.game; round = null; Score.begin(g); if (window.EduSync) window.EduSync.soon(); return gain;
    },

    /* ---------- the race board ---------- */
    n: (x, g = grade()) => Number(x).toLocaleString(g === 'G4' ? 'en-US' : 'ar-EG'),
    word(x) { return x === 1 ? 'نجمة واحدة' : x === 2 ? 'نجمتين' : `${Score.n(x)} ${x % 100 >= 3 && x % 100 <= 10 ? 'نجوم' : 'نجمة'}`; },
    goal: (x) => [10, 25, 50, 100, 200, 300, 500, 750, 1000].find((g) => g > x) || (Math.floor(x / 500) + 1) * 500,
    rows(subject) {
      const d = db(); const list = d.list.length ? d.list : [{ id: null, name: 'إنت', face: '🎒', book: grade() }];
      return list.filter((p) => subject === 'all' || subject === 'play' || HAS[gradeOf(p)].includes(subject)).map((p) => ({ id: p.id, name: p.name, face: p.face, g: gradeOf(p), me: p.id === d.active, stars: total(sums(dump(p.id)), subject) })).sort((a, b) => b.stars - a.stars || (b.me ? 1 : 0) - (a.me ? 1 : 0));
    },
    /** Every player runs on one track to the next flag. gain: stars of the round that just ended. */
    board(subject = 'all', gain = 0) {
      const rows = Score.rows(subject); const me = rows.find((r) => r.me) || rows[0]; if (!me) return ''; const top = Score.goal(rows[0].stars); const N = Score.n; const ahead = rows.filter((r) => r.stars > me.stars).pop(); const others = rows.length > 1;
      const say = ahead ? `باقي ${Score.word(ahead.stars - me.stars + 1)} وتبقى قدّام ${esc(ahead.name)}.` : others && me.stars && rows[1].stars === me.stars ? 'إنتو الاتنين زي بعض! النجمة الجاية هتفرق.' : others && me.stars ? `إنت في الأول! باقي ${Score.word(top - me.stars)} على العلم.` : `باقي ${Score.word(top - me.stars)} على العلم.`;
      return `<div class="sb" dir="rtl"><div class="sb-h"><b>${SUBJECTS[subject][1]} ${subject === 'all' ? 'نجوم كل المواد' : `نجوم ${SUBJECTS[subject][0]}`}</b>${gain ? `<span class="sb-gain">+${N(gain)} ⭐</span>` : ''}<span class="sb-goal">🏁 ${N(top)}</span></div>
        ${rows.slice(0, 8).map((r) => { const was = r.me ? Math.max(0, r.stars - gain) : r.stars; return `<div class="sb-r${r.me ? ' me' : ''}" style="--p:${(r.stars / top).toFixed(3)};--f:${(was / top).toFixed(3)}"><span class="sb-n">${esc(r.name)}</span><div class="sb-l"><i class="sb-w"></i><span class="sb-face">${esc(r.face)}</span></div><em>${N(r.stars)} ⭐</em></div>`; }).join('')}<p class="sb-s">${say}</p></div>`;
    },
    /** The board for the end of a round: the subject that was played, or the total when the round mixed subjects. */
    result(gain) { const k = Object.keys(gain).filter((x) => gain[x]); const s = k.length === 1 ? k[0] : 'all'; const sum = Object.values(gain).reduce((a, b) => a + b, 0); return (k.length > 1 ? `<p class="sb-chips" dir="rtl">${k.map((x) => `<span>${SUBJECTS[x][1]} ${SUBJECTS[x][0]} +${Score.n(gain[x])}</span>`).join('')}</p>` : '') + Score.board(s === 'puzzles' ? 'all' : s, sum); },
    finish(box, subject) { const gain = Score.end(subject); const d = document.createElement('div'); d.className = 'sb-end'; d.innerHTML = Score.result(gain); const at = box.querySelector('.row:last-of-type'); if (at) at.before(d); else box.appendChild(d); return d; },

    /* ---------- the card before a game ---------- */
    /** The island's own card already showed the board, so the game does not show it again. */
    pass(game) { try { sessionStorage.setItem(GO, game); } catch (e) { /* private mode */ } },
    start(game, name, subject, go = () => {}) {
      Score.begin(game); let from = ''; try { from = sessionStorage.getItem(GO); sessionStorage.removeItem(GO); } catch (e) { /* private mode */ } if (from === game) return go();
      const o = document.createElement('div'); o.className = 'sb-over'; o.dir = 'rtl'; o.innerHTML = `<div class="sb-card" role="dialog" aria-modal="true" aria-label="${esc(name)}"><h2>${esc(name)}</h2>${Score.board(subject)}<div class="sb-row"><button type="button" class="sb-go">يلا نلعب</button><a href="map.html">كل الألعاب</a></div></div>`;
      const shut = () => { o.remove(); removeEventListener('keydown', key, true); go(); }; const key = (e) => { if (e.key === 'Escape') shut(); if (o.isConnected) e.stopPropagation(); }; addEventListener('keydown', key, true); o.querySelector('.sb-go').onclick = shut; document.body.appendChild(o); o.querySelector('.sb-go').focus({ preventScroll: true });
    }
  };
})();
/** One first page for every game: home.html. Every way back leads there, and no page shows the buttons of other games. */
(function () {
  if (typeof location === 'undefined' || typeof document === 'undefined' || !document.addEventListener) return; const HOME = 'home.html'; window.EduHome = { url: HOME, go() { location.href = HOME; } }; if (/home\.html$/.test(location.pathname)) return; const who = /map\.html$/.test(location.pathname);
  document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[href="map.html"]'); if (a) { e.preventDefault(); location.href = HOME; } }, true);
  const fix = () => { document.body.classList.add('from-home'); document.querySelectorAll('header a, .side a').forEach((a) => { if (/^(arcade|birds|crossword|find|francais)\.html$/.test(a.getAttribute('href'))) { a.hidden = true; a.style.display = 'none'; } }); if (!who) document.querySelectorAll('a[href="map.html"]').forEach((a) => { a.href = HOME; a.setAttribute('aria-label', 'كل الألعاب'); a.textContent = a.textContent.trim().length > 3 ? '🏠 كل الألعاب' : '🏠'; }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fix); else fix();
})();
