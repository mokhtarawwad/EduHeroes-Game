/**
 * The treasure hunt that ties all games together. Shared by every page: a game calls Hunt.played(id) when a round is finished.
 * A hunt is a few riddles; each riddle names one game, and playing it gives a piece of the map. Nothing is ever lost and nothing is random luck.
 */
(function () {
  const KEY = 'eduheroes_hunt'; const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
  const QUICK = ['runner', 'maze', 'mirrors', 'sling', 'khan_duo', 'matching', 'memory', 'balloon', 'seesaw', 'word_builder', 'puzzle_city', 'concept_links']; const OLDER = ['concept_links', 'space_garden', 'forest'];
  const FIRST = { G1: ['balloon', 'runner', 'memory'], G4: ['maze', 'mirrors', 'sling', 'runner'] };
  const OF = ['n', 'step', 'path', 'news', 'plays', 'seen', 'pathGrade', 'bag', 'doors'];
  const load = () => ({ n: 0, step: 0, path: [], plays: {}, seen: [], got: 0, at: '', news: '', ...read(KEY) });
  const save = (h) => { try { localStorage.setItem(KEY, JSON.stringify(h)); } catch (e) { /* private mode: play on */ } return h; };
  const mix = (n, id) => { let h = n * 7919 + 17; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 99991; return h; };
  const Hunt = window.Hunt = {
    load, save, OLDER,
    /** The active player's class, or the class chosen on the map. */
    grade() { const p = read('eduheroes_players'); const me = (p.list || []).find((x) => x.id === p.active); if (me && me.book) return me.book.startsWith('G1') ? 'G1' : 'G4'; const g = load().grade || localStorage.getItem('eduheroes_grade'); return g === 'G1' || g === 'G4' ? g : null; },
    /** Chooses the games of this hunt once: the least played come first, and every second hunt ends in one of the big worlds. */
    begin() {
      let h = load(); const g = this.grade(); const ok = (x) => !window.Score || window.Score.allows(x); if (!g) return h;
      if (h.path.length && h.pathGrade === g) { // a new subject was chosen: pieces already found stay, the rest moves to games of that subject
        if (h.path.slice(h.step).every(ok)) return h; const spare = [...QUICK, 'find', 'keepers', 'francais'].filter((x) => ok(x) && !h.path.includes(x) && (g !== 'G1' || !OLDER.includes(x))).sort((a, b) => mix(h.n, a) - mix(h.n, b)); const keep = h.path.slice(0, h.step); h.path = keep.concat(h.path.slice(h.step).map((x) => (ok(x) ? x : spare.shift())).filter(Boolean)); if (h.path.length === h.step) h.path.push(...['francais'].filter(ok)); return save(h);
      }
      if (h.pathGrade && h.pathGrade !== g) { const mine = {}; OF.forEach((k) => { mine[k] = h[k]; }); const by = { ...h.by, [h.pathGrade]: mine }; h = { ...h, n: 0, step: 0, path: [], news: '', plays: {}, seen: [], bag: {}, doors: [], ...by[g], by }; if (h.path.length) return save(h); }
      if (!h.n) h.path = FIRST[g].filter(ok); else {
        const by = (a, b) => (h.plays[a] || 0) - (h.plays[b] || 0) || mix(h.n, a) - mix(h.n, b); const worlds = (g === 'G1' ? ['find', 'keepers', 'francais'] : ['find', 'keepers', 'forest', 'francais']).filter(ok).sort(by); const big = h.n % 2 === 1; const k = g === 'G1' ? 3 : 4;
        h.path = QUICK.filter((x) => ok(x) && (g !== 'G1' || !OLDER.includes(x))).sort(by).slice(0, big ? k - 1 : k); if (big && worlds[0]) h.path.push(worlds[0]);
        if (!h.path.length) h.path.push(worlds[0]);
      }
      h.pathGrade = g; h.step = 0; h.news = ''; return save(h);
    },
    /**
     * The bag of stars. The desert of treasure is always open: watered flowers, parts of the mission and answers there turn into stars,
     * and stars open the other games. Each class has its own bag. Nothing is taken away by a mistake.
     */
    WORTH: { water: 1 / 40, find: 1, quiz: 1, win: 3, play: 1, read: 1, listen: 1 / 2, words: 1 / 50 },
    bag() { const h = load(); const b = { water: 0, find: 0, quiz: 0, win: 0, play: 0, read: 0, listen: 0, words: 0, ...h.bag }; return { ...b, stars: Object.keys(this.WORTH).reduce((a, k) => a + Math.floor((b[k] || 0) * this.WORTH[k] + 1e-9), 0) }; },
    /** Puts something in the bag. Returns how many new stars it gave. */
    earn(kind, n = 1) { const was = this.bag().stars; const h = load(); h.bag = { ...h.bag }; h.bag[kind] = (h.bag[kind] || 0) + n; save(h); return this.bag().stars - was; },
    target() { const h = load(); return h.path[h.step] || null; },
    /** A round was finished. Returns true when it was the game of the riddle. */
    played(id) { const h = load(); h.plays[id] = (h.plays[id] || 0) + 1; h.at = id; if (id !== 'keepers') { h.bag = { ...h.bag }; h.bag.play = (h.bag.play || 0) + 1; } const hit = h.path.length > h.step && h.path[h.step] === id; if (hit) { h.step++; h.news = id; } save(h); return hit; },
    saw(ids) { const h = load(); h.seen = h.seen.filter((x) => !ids.includes(x)).concat(ids).slice(-400); save(h); },
    /** The treasure was dug up: the next hunt starts. */
    dug(max) { const h = load(); h.got = Math.min(max, h.got + 1); h.n++; h.step = 0; h.path = []; h.news = ''; save(h); return h; }
  };
})();
