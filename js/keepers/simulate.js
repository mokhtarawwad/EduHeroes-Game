/** Test tool, not loaded by the game: plays stages quickly with a simple bot and returns the numbers for the scorecard. */
window.keepersSim = async (type, { seed = 0, right = 0.8, young = false, skill = 1 } = {}) => {
  const W = window.KeepersWorld; const cv = document.createElement('canvas'); cv.width = 1366; cv.height = 768;
  const muted = localStorage.getItem('eduheroes_muted'); localStorage.setItem('eduheroes_muted', 'true');
  const qs = window.LESSON_PACK.G4_MA_T1.questions.filter((q) => q.options.length > 2); let ended = false; let rests = 0; let wrong = 0; const got = [];
  const place = { ...window.AdventureMap.places[seed % 5], dry: '#f6d78f' };
  const w = new W(cv, { place, mission: type, young, nextQuestion: () => qs[Math.random() * qs.length | 0], onChest(x) { const B = window.KeepersBoard; x.addFriends(B.team([0, 3, 1].slice(0, 1 + Math.random() * 3 | 0))); x.paused = false; }, onBoss() {}, onLevel: (x) => { const o = x.offers(3); if (!o.length) { x.paused = false; return; } const p = o.find((q) => q.big) || o[Math.random() * o.length | 0]; got.push(p.k + (p.big ? '*' : p.lv)); x.take(p); }, onProgress() {}, onStoneQuestion() {}, onStoneWrong() { wrong++; }, onStoneRight() {}, onAnswer() {}, onEnd() { ended = true; } });
  w.vw = 1366; w.vh = 768; w.sw = 1240; w.sh = 697; w.zoom = 1.1; w.resize = () => {};
  w.bot = (g) => {
    const h = g.hero; let x = 0; let y = 0; const near = (l) => l.slice().sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0];
    const goal = (g.stones && (g.botStone && g.stones.includes(g.botStone) && !g.botStone.off ? g.botStone : (g.botStone = Math.random() < right ? g.stones.find((s) => s.right) : g.stones.find((s) => !s.off && !s.right) || g.stones.find((s) => s.right)))) || g.target() || near(g.stars);
    if (goal) { const d = Math.hypot(goal.x - h.x, goal.y - h.y) || 1; if (d > 60 || goal.n || goal.text) { x += (goal.x - h.x) / d; y += (goal.y - h.y) / d; } }
    for (const d of g.dust) { if (d.shut) continue; const r = Math.hypot(d.x - h.x, d.y - h.y); if (r < 120) { x -= (d.x - h.x) / r * (130 - r) / 34 * skill; y -= (d.y - h.y) / r * (130 - r) / 34 * skill; } }
    if (g.boss && !g.stones && goal === g.boss) { const d = Math.hypot(goal.x - h.x, goal.y - h.y); if (d < 210) { const q = x; x = -y; y = q; } }
    const m = Math.hypot(x, y); return m > 0.1 ? [x / m, y / m] : [0, 0];
  };
  const say = w.say.bind(w); w.say = (p, t, c) => { if (/استراحة/.test(t)) rests++; say(p, t, c); };
  let n = 0; let slow = 0; while (!ended && n++ < 60 * 420) { const t = performance.now(); w.step(1 / 60); slow = Math.max(slow, performance.now() - t); if (n % 6000 === 0) await new Promise((r) => setTimeout(r)); }
  w.destroy(); if (muted === null) localStorage.removeItem('eduheroes_muted'); else localStorage.setItem('eduheroes_muted', muted);
  return { type, sec: Math.round(w.t), ended, rewards: w.log.rewards.map(Math.round).join(' '), bloomed: w.bloomed, maxDust: w.log.maxDust, rests, wrong, slow: Math.round(slow), got: got.join(' ') };
};
/** Plays the number table with the best hand it can see, or a random hand, and reports how many hands each target took. */
window.keepersTableSim = async (smart, times = 20) => {
  const T = window.KeepersTable; const res = []; T.fast = true; localStorage.setItem('eduheroes_muted', 'true');
  for (let k = 0; k < times; k++) {
    const root = document.createElement('div'); let end = false; let hands = 0; const per = [];
    const t = new T(root, { unit: '', leave() {}, ask: async () => {}, done: () => { end = true; } }); t.predict = async () => smart;
    while (!end && hands < 60) {
      const h = t.hand; let best = null; const sets = []; for (let m = 1; m < 256; m++) { const c = h.filter((_, i) => m >> i & 1); if (c.length <= 4) sets.push(c); }
      if (smart) for (const c of sets) { const v = t.value(c).total; if (!best || v > best.v) best = { v, c }; } else best = { c: sets.filter((c) => c.length === 3)[Math.random() * 56 | 0] };
      t.pick = best.c.map((c) => c.id); const before = t.round; await t.play(); hands++;
      if (t.round !== before) { per.push(hands); hands = 0; const o = root.querySelector('.offer'); if (o) o.click(); }
    }
    res.push(per.join('/'));
  }
  T.fast = false; return res.join('  ');
};
/** Opens every stage of a book the way the page does, and plays each for a while with its own questions. */
window.keepersAllStages = async () => {
  const K = window.Keepers; const bad = []; let n = 0; const seen = {}; localStorage.setItem('eduheroes_muted', 'true');
  for (const s of K.stops) {
    if (s.boss) continue;
    try {
      K.go(s); document.querySelector('#ui .k-go').click(); const w = K.world; w.bot = () => [Math.cos(w.t), Math.sin(w.t)]; let asked = 0; const list = [];
      const next = w.o.nextQuestion; w.o.nextQuestion = (x) => { const q = next(x); list.push(q.id || q.prompt); return q; };
      w.o.onLevel = (x) => { asked++; w.o.nextQuestion(); x.take(x.offers(3)[0]); }; w.o.onChest = (x) => x.take(x.offers(3)[0]); w.o.onEnd = () => {};
      for (let i = 0; i < 60 * 30; i++) w.step(1 / 60); w.draw(); w.storm(); for (let k = 0; k < 3; k++) { w.boss.shut = true; w.askStones(); if (w.stones.some((q) => !Number.isFinite(q.x + q.y) || !q.text) || !w.stones.some((q) => q.right)) bad.push(`${s.l.title}: stones`); w.stones = null; w.ringDown(); }
      for (let i = 0; i < 240; i++) w.step(1 / 60); w.draw(); if (!w.over) bad.push(`${s.l.title}: no end`); if (new Set(list).size < list.length) bad.push(`${s.l.title}: repeat ${list.length - new Set(list).size}`);
      seen[w.mission.type] = (seen[w.mission.type] || 0) + 1; n++; w.destroy();
    } catch (e) { bad.push(`${s.l.title}: ${e.message}`); }
  }
  return JSON.stringify({ n, seen, bad });
};
/** Plays every stage of a book to its end with its own job, questions and chest, stops half way, saves, comes back and goes on. */
window.keepersFinishAll = async (skip = 1) => {
  const K = window.Keepers; const bad = []; const rows = {}; const B = window.KeepersBoard; const realOpen = B.open; let n = 0; let made = 0; let quests = 0; const near = (l, h) => l.slice().sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0];
  const wire = (w) => {
    const nq = w.o.nextQuestion; w.o.nextQuestion = (x) => { const q = nq(x); if (q.made) made++; if (!q.options.slice(0, w.choices).includes(q.correct_answer)) bad.push('answer cut: ' + q.prompt); return q; };
    w.o.onLevel = (x) => { x.o.nextQuestion(); x.rain(Math.random() < 0.75 ? 6 : 3); const o = x.offers(2); if (o.length) x.take(o[0]); x.paused = false; }; w.o.onChest = (x) => { x.addFriends(B.team(2)); x.paused = false; }; w.o.onEnd = () => {};
    w.bot = (g) => { const h = g.hero; const goal = (g.stones && g.stones.find((s) => s.right)) || (g.chest && !g.chest.got && g.chest) || g.jobBot() || g.target() || near(g.stars, h) || near(g.dust, h); if (!goal) return [0, 0]; const x = goal.x - h.x; const y = goal.y - h.y; const d = Math.hypot(x, y) || 1; if (g.boss === goal && !g.stones && d < 200) return [-y / d, x / d]; return d < 12 ? [0, 0] : [x / d, y / d]; };
  };
  localStorage.setItem('eduheroes_muted', 'true');
  for (let i = 0; i < K.stops.length; i += skip) {
    const s = K.stops[i]; if (s.boss) continue; const name = `${i} ${s.l.title}`;
    try {
      K.go(s); document.querySelector('#ui .k-go').click(); let w = K.world; const type = w.mission.type; wire(w); let f = 0; let cut = false; let slow = 0;
      while (!w.over && f++ < 60 * 600) {
        const t0 = performance.now(); w.step(1 / 60); slow = Math.max(slow, performance.now() - t0); if (w.quest) w.sawQuest = true; if (!Number.isFinite(w.hero.x + w.xp)) { bad.push(name + ': NaN'); break; }
        if (!cut && w.mission.done >= w.goal / 2 && !w.stones) { cut = true; const a = JSON.parse(JSON.stringify(w.snap())); K.go(s, { snap: a, stats: { right: 1, total: 2 } }); document.querySelector('#ui .k-go').click(); const q = w.sawQuest; w = K.world; w.sawQuest = q; wire(w); if (w.level !== a.level || w.goal !== a.goal || w.mission.done > a.done || w.mission.done < a.done - (w.per || 0)) bad.push(`${name}: came back wrong ${a.done}/${a.goal} -> ${w.mission.done}/${w.goal}`); }
        if (f % 3000 === 0) { w.draw(); await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); }
      }
      w.draw(); if (!w.over) bad.push(`${name} (${type}): not finished ${w.mission.done}/${w.goal} boss ${w.boss && w.boss.ring}`); if (w.sawQuest) quests++; (rows[type] = rows[type] || []).push(Math.round(w.t)); n++; w.slowest = slow;
    } catch (e) { bad.push(`${name}: ${e.message} ${String(e.stack).split('\n')[1]}`); }
  }
  return { n, seconds: rows, made, quests, bad };
};
/** Solves the friends' board through its real buttons, with one wrong try first, and checks that all nine numbers stay. */
window.keepersBoardCheck = async (young = true, level = 0) => {
  const ui = document.createElement('div'); document.body.append(ui); const g = window.KeepersBoard.open(ui, { young, level, done: (l) => { ui.res = l; } }); const tap = (i) => ui.querySelector(`[data-i="${i}"]`).click(); const log = []; const nine = () => ui.querySelectorAll('.grid9 button').length === 9;
  let wrong = null; for (let c = 2; c < 9 && !wrong; c++) if (g.tiles[0] + g.tiles[1] + g.tiles[c] !== g.target) wrong = [0, 1, c]; wrong.forEach(tap); log.push(nine() && ui.querySelectorAll('.pick').length === 3 && !!ui.querySelector('.sum-line.no')); wrong.forEach(tap); log.push(ui.querySelectorAll('.pick').length === 0);
  for (const [, t] of [...window.KeepersBoard.trios(g.tiles, g.target)].slice(0, g.need)) { t.forEach(tap); log.push(nine() && !!ui.querySelector('.sum-line.ok')); await new Promise((r) => setTimeout(r, 1400)); }
  ui.querySelector('[data-go]').click(); log.push((ui.res || []).length); ui.remove(); return { target: g.target, tiles: g.tiles.join(), log: log.join() };
};
/** Every lesson of the open book must have a question maker, and 200 questions in a row on one stage must rarely repeat. */
window.keepersCoverage = () => { const K = window.Keepers; const MOD = new URLSearchParams(location.search).get('m'); const all = window.LESSON_PACK[MOD].lessons.map((l) => l.title); const miss = all.filter((t) => !window.KeepersLessons[MOD][t]); return { lessons: all.length, miss }; };
/** Reads the questions a stage would really ask, `n` in a row, and counts repeats and lessons met. */
window.keepersVariety = (i, n = 60) => { const K = window.Keepers; K.go(K.stops[i]); const w = K.world; const seen = new Set(); const from = new Set(); let again = 0; let silent = 0; for (let k = 0; k < n; k++) { const q = w.o.nextQuestion(); const id = q.prompt; if (seen.has(id)) again++; seen.add(id); from.add(q.from || q.lesson_title || 'extra'); if (!(q.speech || [q.prompt]).some((t) => window.KeepersVoice.path(t))) silent++; } return { stage: i, asked: n, again, lessons: from.size, silent }; };
/** Opens each book in a hidden frame and plays its stages to the end (every `skip`-th stage). */
window.keepersAllBooks = async (skip = 3, books) => { const out = {}; for (const m of books || Object.keys(window.LESSON_PACK).filter((x) => !x.startsWith('G4_SCI'))) { const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:-3000px;top:0;width:1280px;height:760px'; f.src = `keepers.html?m=${m}`; document.body.append(f); await new Promise((r) => { f.onload = r; }); const w = f.contentWindow; for (let i = 0; i < 100 && !(w.Keepers && w.document.querySelector('.panel')); i++) await new Promise((r) => setTimeout(r, 200)); await new Promise((r) => { const s = w.document.createElement('script'); s.src = `js/keepers/simulate.js?${Date.now()}`; s.onload = r; w.document.head.append(s); }); try { const a = await w.keepersFinishAll(skip); out[m] = `${a.n} stages, ${a.quests} quests, bad ${a.bad.length}${a.bad.length ? `: ${a.bad.slice(0, 4).join(' | ')}` : ''}`; } catch (e) { out[m] = `ERROR ${e.message}`; } f.remove(); window.BOOKS = out; } return out; };
