/**
 * Crossword from the English words of each grade (data/words.js), in English or in Arabic. Each word is used in one puzzle only.
 * The clue is a picture, a spoken word and, for Grade 4, a sentence. A wrong letter takes 10 of the 100 energy; at zero only the open word is cleared
 * and the energy is full again. Stars and finished words are never lost, and there is no clock.
 */
(function () {
  const B = window.WordBank; const V = window.KeepersVoice; const S = window.KeepersSound; const $ = (q) => document.querySelector(q); const KEY = 'eduheroes_crossword'; const ar = (n) => n.toLocaleString('ar-EG'); const esc = (t) => String(t).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  let st = { done: {}, lang: 'en', open: {} }; try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* first visit */ } const save = () => localStorage.setItem(KEY, JSON.stringify(st));
  const mine = window.Hunt && window.Hunt.grade() === 'G4' ? 'G4' : 'G1'; let grade = mine; const muted = () => localStorage.getItem('eduheroes_muted') === 'true'; const seeded = (s) => () => (s = (s * 9301 + 49297) % 233280) / 233280;
  let P = null; let cur = null; let at = 0; let power = 100; let busy = false; let slips = 0;

  /* ---------- making the puzzles ---------- */
  /** Puts words on a board so that each one crosses another. English runs to the right, Arabic to the left. */
  function weave(words, want, size, seed) {
    const rnd = seeded(seed); let best = { put: [] };
    for (let n = 0; n < 260 && best.put.length < want; n++) {
      const L = words.map((w) => [rnd() + (w.t.length > 4 ? 0 : 0.35), w]).sort((a, b) => a[0] - b[0]).map((q) => q[1]); const G = new Map(); const put = []; const g = (x, y) => G.get(`${x},${y}`); const box = [0, 0, 0, 0];
      const lay = (w, x, y, d) => { [...w.t].forEach((c, i) => G.set(d ? `${x},${y + i}` : `${x + i},${y}`, c)); put.push({ w, x, y, d }); box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], d ? x : x + w.t.length - 1); box[3] = Math.max(box[3], d ? y + w.t.length - 1 : y); };
      const fits = (t, x, y, d) => { const l = t.length; if (d ? g(x, y - 1) || g(x, y + l) : g(x - 1, y) || g(x + l, y)) return false; for (let i = 0; i < l; i++) { const X = d ? x : x + i; const Y = d ? y + i : y; const c = g(X, Y); if (c) { if (c !== t[i]) return false; } else if (d ? g(X - 1, Y) || g(X + 1, Y) : g(X, Y - 1) || g(X, Y + 1)) return false; } return Math.max(box[2], d ? x : x + l - 1) - Math.min(box[0], x) < size && Math.max(box[3], d ? y + l - 1 : y) - Math.min(box[1], y) < size; };
      lay(L[0], 0, 0, 0); for (const w of L.slice(1)) { if (put.length >= want) break; let ok = false; for (const [k, c] of [...G]) { if (ok) break; const [X, Y] = k.split(',').map(Number); for (let i = 0; i < w.t.length && !ok; i++) if (w.t[i] === c) for (const d of rnd() < 0.5 ? [1, 0] : [0, 1]) { const x = d ? X : X - i; const y = d ? Y - i : Y; if (fits(w.t, x, y, d)) { lay(w, x, y, d); ok = true; break; } } } }
      if (put.length > best.put.length) best = { put, box: [...box] };
    }
    return best;
  }
  const made = {};
  /** All puzzles of a grade and language: words of one unit together, leftovers go on to the next puzzle, so no word comes twice. */
  function puzzles(g, lang) {
    const k = `${g}_${lang}`; if (made[k]) return made[k]; const size = g === 'G1' ? 7 : 9; const want = g === 'G1' ? 5 : 8; const max = g === 'G1' ? 7 : 9; const list = []; let rest = []; let id = 0; const used = new Set();
    const text = (w) => (lang === 'en' ? w.en.toUpperCase() : (w.ar[0] === '=' ? w.ar.slice(1).replace(/^ال/, '') : w.ar)); const good = (t) => (lang === 'en' ? /^[A-Z]+$/ : /^[\u0621-\u064A]+$/).test(t) && t.length >= 3 && t.length <= max;
    const cut = (least) => { const r = weave(rest, want, size, 17 + id * 31 + k.length); if (r.put.length < least) return false; const [x0, y0, x1, y1] = r.box; const flip = lang === 'ar'; const W = x1 - x0 + 1; const words = r.put.map((p) => ({ ...p.w, d: p.d, cells: [...p.w.t].map((c, i) => { const x = (p.d ? p.x : p.x + i) - x0; return [flip ? W - 1 - x : x, (p.d ? p.y + i : p.y) - y0]; }) })); list.push({ id: `${k}_${id++}`, W, H: y1 - y0 + 1, words, name: words[0].unit }); rest = rest.filter((w) => !words.some((q) => q.id === w.id)); return true; };
    for (const s of B[g]) { for (const w of s.words) { const t = text(w); if (good(t) && !used.has(t)) { used.add(t); rest.push({ ...w, t, unit: s.name }); } } while (rest.length >= want + 3 && cut(want)); } while (rest.length >= 3 && cut(3)); return made[k] = list;
  }

  /* ---------- playing ---------- */
  const voice = (...l) => V.say(...l); const now = () => cur && cur.cells[at]; const key = (c) => `${c[0]},${c[1]}`;
  function start(p) {
    P = p; const o = st.open[p.id] || {}; P.fill = new Map(Object.entries(o.fill || {})); P.got = new Set(o.got || []); power = o.power || 100; slips = 0; busy = false; $('#panel').hidden = true; P.letter = new Map(); p.words.forEach((w) => w.cells.forEach((c, i) => P.letter.set(key(c), w.t[i]))); P.got.forEach((id) => { const w = p.words.find((q) => q.id === id); if (w) w.cells.forEach((c, i) => P.fill.set(key(c), w.t[i])); });
    const g = $('#grid'); g.style.setProperty('--w', p.W); g.style.setProperty('--h', p.H); const starts = new Map(); p.words.forEach((w, i) => { const k = key(w.cells[0]); starts.set(k, [...(starts.get(k) || []), i + 1]); }); let h = ''; for (let y = 0; y < p.H; y++) for (let x = 0; x < p.W; x++) { const k = `${x},${y}`; h += P.letter.has(k) ? `<button type="button" data-c="${k}" style="grid-area:${y + 1}/${x + 1}"><i>${(starts.get(k) || []).map((n) => (st.lang === 'en' ? n : ar(n))).join('/')}</i><b></b></button>` : ''; } g.innerHTML = h; choose(p.words.find((w) => !P.got.has(w.id)) || p.words[0]); paint();
  }
  function choose(w, quiet) { cur = w; at = w.cells.findIndex((c) => !P.fill.has(key(c))); if (at < 0) at = 0; slips = 0; P.tiles = tiles(w); paint(); clue(); if (!quiet && st.lang === 'en') voice(grade === 'G4' ? w.clue : w.en); }
  /** The letters of the word and a few more, mixed. */
  function tiles(w) { const abc = st.lang === 'en' ? 'ABCDEFGHILMNOPRSTUW' : 'ابتحدرسعفقلمنهوي'; const l = [...new Set(w.t)]; const extra = grade === 'G1' ? 2 : 4; while (l.length < Math.max(new Set(w.t).size + extra, 6)) { const c = abc[Math.floor(Math.random() * abc.length)]; if (!l.includes(c)) l.push(c); } return l.sort(() => Math.random() - 0.5); }
  function paint() {
    if (!P) return; const mark = new Set(cur ? cur.cells.map(key) : []); const ok = new Set(P.words.filter((w) => P.got.has(w.id)).flatMap((w) => w.cells.map(key))); document.querySelectorAll('#grid button').forEach((b) => { const k = b.dataset.c; b.querySelector('b').textContent = P.fill.get(k) || ''; b.className = `${ok.has(k) ? 'ok ' : ''}${mark.has(k) ? 'on ' : ''}${cur && !P.got.has(cur.id) && now() && key(now()) === k ? 'here' : ''}`; b.setAttribute('aria-label', P.fill.get(k) || 'فاضي'); });
    $('#keys').innerHTML = P.got.has(cur.id) ? '' : P.tiles.map((c) => `<button type="button" data-k="${c}">${c}</button>`).join('') + '<button type="button" data-help aria-label="ساعدني بحرف">💡</button>'; const q = $('#power'); q.querySelector('b').style.width = `${power}%`; q.classList.toggle('low', power <= 40); q.querySelector('span').textContent = ar(power); q.setAttribute('aria-label', `الطاقة ${ar(power)} من ${ar(100)}`); $('#mute').textContent = muted() ? '🔇' : '🔊';
  }
  function clue() { const i = P.words.indexOf(cur); const en = st.lang === 'en'; $('#clue').innerHTML = `<button type="button" data-go="-1" aria-label="الكلمة اللي قبلها">▶</button><div><span class="pic">${cur.pic}</span><p dir="${en ? 'ltr' : 'rtl'}"><b>${en ? i + 1 : ar(i + 1)}.</b> ${en ? (grade === 'G4' ? esc(cur.clue) : '') : esc(cur.en)} ${en ? `<button type="button" data-hear aria-label="Listen">🔊</button>` : ''}</p><small>${P.got.has(cur.id) ? `${esc(cur.en)} = ${esc(B.ar(cur))}` : `${ar(cur.t.length)} حروف ${cur.d ? '⬇️' : en ? '➡️' : '⬅️'}`}</small></div><button type="button" data-go="1" aria-label="الكلمة اللي بعدها">◀</button>`; }
  const keep = () => { st.open[P.id] = { fill: Object.fromEntries(P.fill), got: [...P.got], power }; save(); };
  function type(c) {
    if (!P || busy || !cur || P.got.has(cur.id)) return; S.wake(); const k = key(now()); if (P.letter.get(k) !== c) {
      power = Math.max(0, power - 10); slips++; S.card(0); const b = document.querySelector(`#grid [data-c="${k}"]`); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); if (power <= 0) { const safe = new Set(P.words.filter((w) => P.got.has(w.id)).flatMap((w) => w.cells.map(key))); cur.cells.forEach((q) => { if (!safe.has(key(q))) P.fill.delete(key(q)); }); power = 100; at = Math.max(0, cur.cells.findIndex((q) => !P.fill.has(key(q)))); note('الطاقة خلصت! رجعنا لأول الكلمة بطاقة جديدة.'); } else if (slips === 3) note('دوس على 💡 وأنا أديك حرف.'); keep(); setTimeout(paint, 380); $('#power b').style.width = `${power}%`; return;
    }
    P.fill.set(k, c); S.card(at + 2); forward();
  }
  function forward() { const ready = P.words.filter((w) => !P.got.has(w.id) && w.cells.every((c) => P.fill.has(key(c)))); if (ready.length) { won(ready); return; } const n = cur.cells.findIndex((c) => !P.fill.has(key(c))); at = n < 0 ? 0 : n; keep(); paint(); }
  function won(list) {
    busy = true; list.forEach((w) => P.got.add(w.id)); power = Math.min(100, power + 10 * list.length); window.Score.add(st.lang === 'en' ? 'english' : 'arabic', list.includes(cur) && slips > 1 ? 0 : list.length); S.right(); window.Cheer.show({ first: slips < 2, lang: st.lang === 'en' ? 'en' : 'ar' }); keep(); paint(); clue(); list.forEach((w) => w.cells.forEach((c, i) => { const b = document.querySelector(`#grid [data-c="${key(c)}"]`); b.style.setProperty('--i', i); b.classList.add('win'); }));
    const me = P; const say = st.lang === 'en' ? Promise.race([voice(...list.map((w) => w.en), B.cheers[Math.floor(Math.random() * B.cheers.length)]), new Promise((r) => setTimeout(r, 3200))]) : null; Promise.all([say, new Promise((r) => setTimeout(r, 1300))]).then(() => { if (me !== P || !$('#panel').hidden) return; busy = false; const next = P.words.find((w) => !P.got.has(w.id)); if (next) choose(next); else finish(); });
  }
  let noteJob = 0; function note(t) { let e = $('#note'); if (!e) { e = document.createElement('p'); e.id = 'note'; e.setAttribute('role', 'status'); document.body.append(e); } e.textContent = t; e.hidden = false; clearTimeout(noteJob); noteJob = setTimeout(() => { e.hidden = true; }, 3200); }
  function finish() { st.done[P.id] = 1; delete st.open[P.id]; save(); S.big(); if (st.lang === 'en') voice(B.lines[3]); if (window.Hunt) window.Hunt.played('crossword'); const l = puzzles(grade, st.lang); const next = l.find((p) => !st.done[p.id]); panel(`<h1>خلّصت اللغز!</h1><ul class="words">${P.words.map((w) => `<li><span>${w.pic}</span><b dir="ltr">${esc(w.en)}</b><small>${esc(B.ar(w))}</small></li>`).join('')}</ul>${next ? `<button type="button" class="go" data-p="${next.id}">اللغز اللي بعده</button>` : '<p>خلّصت كل الألغاز هنا. جرّب اللغة التانية!</p>'}<div class="row"><button type="button" data-home>كل الألغاز</button><a href="find.html">دوّر على الكلمات في الصور</a></div>`); window.Score.finish($('#panel').firstElementChild, st.lang === 'en' ? 'english' : 'arabic'); }
  const panel = (h) => { $('#panel').innerHTML = `<div class="card">${h}</div>`; $('#panel').hidden = false; const b = $('#panel .go') || $('#panel button'); if (b) b.focus({ preventScroll: true }); };
  function home() {
    V.stop(); busy = false; const l = puzzles(grade, st.lang); const n = l.filter((p) => st.done[p.id]).length; const first = l.find((p) => st.open[p.id]) || l.find((p) => !st.done[p.id]) || l[0];
    panel(`<h1>كلمات متقاطعة</h1><div class="row">${[['en', 'English'], ['ar', 'عربي']].map(([k, t]) => `<button type="button" data-lang="${k}" aria-pressed="${k === st.lang}">${t}</button>`).join('')}${[['G1', 'كلمات أولى'], ['G4', 'كلمات رابعة']].map(([k, t]) => `<button type="button" data-g="${k}" aria-pressed="${k === grade}">${t}</button>`).join('')}</div><button type="button" class="go" data-p="${first.id}">${st.open[first.id] ? 'كمّل اللغز' : 'يلا!'}</button><p>${ar(n)} من ${ar(l.length)} لغز</p><div class="list">${l.map((p, i) => `<button type="button" data-p="${p.id}" class="${st.done[p.id] ? 'ok' : st.open[p.id] ? 'half' : ''}"><span>${p.words[0].pic}</span><b>${ar(i + 1)}${st.done[p.id] ? ' ⭐' : ''}</b><small>${ar(p.words.length)} كلمات</small></button>`).join('')}</div><div class="row"><a href="find.html">دوّر على الكلمات في الصور</a><a href="map.html">جزيرة الكنز</a></div>`);
  }
  $('#panel').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; S.wake(); const d = b.dataset; if (d.p) { if (st.done[d.p]) { delete st.open[d.p]; } start(puzzles(grade, st.lang).find((p) => p.id === d.p)); } else if (d.lang) { st.lang = d.lang; save(); home(); } else if (d.g) { grade = d.g; home(); } else if ('home' in d) home(); };
  $('#grid').onclick = (e) => { const b = e.target.closest('button'); if (!b || busy) return; const k = b.dataset.c; const l = P.words.filter((w) => w.cells.some((c) => key(c) === k)); const w = l.length > 1 && l.includes(cur) ? l.find((q) => q !== cur) : l.includes(cur) ? cur : l[0]; if (w !== cur) choose(w); if (!P.got.has(cur.id) && !P.fill.has(k)) { at = cur.cells.findIndex((c) => key(c) === k); paint(); } };
  $('#clue').onclick = (e) => { const b = e.target.closest('button'); if (!b || busy) return; S.wake(); if (b.dataset.go) { const i = P.words.indexOf(cur); choose(P.words[(i + Number(b.dataset.go) + P.words.length) % P.words.length]); } else voice(cur.en, ...(grade === 'G4' ? [cur.clue] : [])); };
  $('#keys').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) type(b.dataset.k); else if (!busy) { slips += 2; const k = key(now()); P.fill.set(k, P.letter.get(k)); S.card(1); forward(); } };
  addEventListener('keydown', (e) => { if (!$('#panel').hidden || e.ctrlKey || e.metaKey || e.altKey) return; const c = e.key.length === 1 ? e.key.toUpperCase() : ''; if (/[A-Z\u0621-\u064A]/.test(c)) { type(c); e.preventDefault(); } });
  $('#all').onclick = home; $('#mute').onclick = () => { localStorage.setItem('eduheroes_muted', muted() ? 'false' : 'true'); if (muted()) V.stop(); $('#mute').textContent = muted() ? '🔇' : '🔊'; };
  window.Crossword = { puzzles, start, type, get state() { return { P, cur, at, power, busy }; } };
  start(puzzles(grade, st.lang)[0]); V.stop(); home(); window.Score.start('crossword', 'كلمات متقاطعة', 'english');
})();
