/** Nile Keepers: screens, questions, powers and progress for one whole book. */
(function () {
  const $ = (s, r = document) => r.querySelector(s); const esc = window.EduUI.esc;
  const url = new URLSearchParams(location.search); const P = window.KeepersPlayers; const Sc = window.Score; const turn = () => { /* every subject: each finished station moves on to the next book of the same class and term */ if (Sc.focus !== 'all') return null; const g = window.Hunt && window.Hunt.grade() === 'G1' ? 'G1' : Sc.grade(); const l = P.shelves(`${g}_MA_${Sc.term}`).map((x) => x.mod); return l.length ? l[((window.Hunt && window.Hunt.bag().win) || 0) % l.length] : null; };
  const MOD = url.get('m') || Sc.book() || turn() || (P.active || {}).book || (window.Hunt && window.Hunt.grade() === 'G1' ? 'G1_MA_T1' : 'G4_MA_T1');
  const book = window.LESSON_PACK[MOD]; const map = window.AdventureMap; const A = window.KeepersSound; const POWERS = window.KeepersWorld.POWERS;
  const young = MOD.startsWith('G1'); document.body.classList.toggle('young', young); const icon = (k) => window.KeepersArt.icon(k);
  const DRY = ['#f6d78f', '#f3c987', '#f7d3a0', '#ecd9a2', '#e6dcb0', '#ecdfa6', '#f8dc97', '#dcdccb', '#e2dfb6', '#dfe6d2'];

  const units = []; book.lessons.forEach((l) => { let u = units.find((x) => x.title === l.unit); if (!u) units.push(u = { title: l.unit, lessons: [] }); u.lessons.push(l); });
  const bossKey = (u) => `BOSS|${u.title}`;
  const place = (ui) => { const pi = units.length === 1 ? 0 : Math.round(ui * (map.places.length - 1) / (units.length - 1)); return { ...map.places[pi], dry: DRY[pi], floor: ui % 4 }; };
  const stops = units.flatMap((u, ui) => [...u.lessons.map((l) => ({ l, ui })), ...(u.lessons.length >= 3 ? [{ boss: true, ui, u }] : [])]);
  // Six-year-olds do not multiply yet: their unit ends with a storm stage that mixes the unit, not with the number table.
  const MATH = MOD.includes('_MA_');
  // Only grade 4 maths ends a unit at the number table; every other book ends it with a storm stage that mixes the unit.
  if (young || !MATH) stops.forEach((s) => { if (s.boss) { s.boss = false; s.l = { id: bossKey(s.u), title: 'العاصفة الكبيرة', idea: 'كل أفكار العالم ده مع بعض.', ids: s.u.lessons.map((l) => l.id) }; } });
  // Every lesson has two stages: the lesson, then a second one with another job and other questions of the same lesson.
  for (let i = stops.length - 1; i >= 0; i--) { const s = stops[i]; if (!s.boss && s.l && !s.l.ids) stops.splice(i + 1, 0, { ui: s.ui, again: true, l: { ...s.l, id: `${s.l.id}|2`, ids: [s.l.id], title: `${s.l.title}: المغامرة` } }); }
  const keyOf = (s) => (s.boss ? bossKey(s.u) : s.l.id);
  /* The stage being played is written down every few seconds, so closing the page loses nothing. */
  const RUN = 'keepers_run'; let playing = null;
  const runs = () => { try { const r = JSON.parse(localStorage.getItem(RUN)) || {}; return r.mod ? { [r.mod]: r } : r; } catch (e) { return {}; } };
  const loadRun = () => { try { const r = runs()[MOD]; return r && stops.some((s) => keyOf(s) === r.key) ? r : null; } catch (e) { return null; } };
  const saveRun = () => { if (playing && world && !world.over && !world.bot && world.t > 3) { map.save(); localStorage.setItem(RUN, JSON.stringify({ ...runs(), [MOD]: { key: keyOf(playing), snap: world.snap(), stats: { right: stats.right, total: stats.total } } })); } };
  setInterval(() => { if (world && !world.paused) saveRun(); }, 3000); addEventListener('pagehide', saveRun);
  const next = () => { let last = -1; stops.forEach((s, i) => { if (map.data.done[keyOf(s)]) last = i; }); return stops.slice(last + 1).concat(stops).find((s) => !map.data.done[keyOf(s)]) || stops[0]; };

  const ui = $('#ui'); const cv = $('#world'); let world = null; let stats; let queue; let asked;
  const show = (html, cls = '') => { ui.className = cls; ui.innerHTML = html; const f = $('[data-first]', ui); if (f) f.focus({ preventScroll: true }); };
  const V = window.KeepersVoice; const speak = (...t) => V.say(...t);

  const N = (x) => (young ? Number(x).toLocaleString('ar-EG') : Number(x).toLocaleString('en-US'));
  const say2 = '<button type="button" class="k-round" data-say aria-label="اسمع">🔊</button>';
  /** Little ones count by touching: every picture in the question answers with its number. */
  const touchable = (t) => math(young ? esc(t).replace(/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier})*/gu, '<span class="pic">$&</span>') : esc(t));
  /** Sums stay left to right and in one piece, even when the line is narrow. */
  const math = (h) => h.replace(/\u2066([^\u2069]*)\u2069/g, '<bdi dir="ltr" class="sum1">$1</bdi>');
  document.addEventListener('click', (e) => { const p = e.target.closest('.pic'); if (!p || p.dataset.n) return; const n = p.parentNode.querySelectorAll('.pic[data-n]').length + 1; p.dataset.n = N(n); A.card(n); speak(N(n)); });

  /* ---------- questions ---------- */
  const of = (id) => book.questions.filter((q) => q.lesson_id === id);
  /* What was asked before is remembered for each player, so a stage prefers questions the child has not met. */
  const mark = (q) => { let h = 5381; for (const c of q.prompt + q.correct_answer) h = (h * 33 + c.codePointAt(0)) >>> 0; return h.toString(36); };
  const met = () => { map.data.met = map.data.met || {}; return map.data.met; }; const times = (q) => met()[mark(q)] || 0;
  function remember(q) { const m = met(); const k = mark(q); m[k] = (m[k] || 0) + 1; const all = Object.keys(m); if (all.length > 4000) all.slice(0, 500).forEach((x) => delete m[x]); }
  const makers = window.KeepersLessons[MOD] || {}; const lessonOf = (id) => book.lessons.find((l) => l.id === id);
  /** A new question about one lesson, worked out on the spot; tries a few times to find one the child has not met. */
  function fresh(titleOf, hard, used) { const f = makers[titleOf]; if (!f) return null; let best = null; for (let k = 0; k < 10; k++) { const q = f(Math.min(1, hard)); if (used.has(q.prompt)) continue; q.id = `made:${q.prompt}`; q.from = titleOf; if (!times(q)) { used.add(q.prompt); return q; } if (!best || times(q) < times(best)) best = q; } if (best) used.add(best.prompt); return best; }

  /** The stage's own lesson first (book questions and worked-out ones), then lessons from earlier in the book, so the whole book keeps coming back. */
  function fillQueue(ids) {
    const order = { explain: 0, predict: 1, apply: 2 }; const used = new Set(); const at = playing ? stops.indexOf(playing) : 0; const hard = at / Math.max(1, stops.length - 1); const titles = stops.slice(0, at + 1).filter((s) => s.l && !s.l.ids).map((s) => s.l.title);
    const stock = window.EduUI.shuffle(ids.flatMap(of)).sort((a, b) => times(a) - times(b)); const least = stock.length ? times(stock[0]) : 0; const main = stock.filter((q) => times(q) === least).sort((a, b) => order[a.stage] - order[b.stage]); main.forEach((q) => used.add(q.prompt));
    const own = []; for (let k = 0; k < 5 + Math.round(hard * 6); k++) { const q = fresh(lessonOf(ids[k % ids.length]).title, hard + 0.1, used); if (q) own.push(q); }
    const back = []; const past = window.EduUI.shuffle(titles.slice(0, -1)); for (const t of past.slice(0, 6)) { const q = fresh(t, hard, used); if (q) back.push(q); }
    // Books without a question maker bring back book questions of earlier lessons, and check a statement: right or wrong?
    if (!MATH) {
      window.EduUI.shuffle(stops.slice(0, at).filter((s) => s.l && !s.l.ids).flatMap((s) => of(s.l.id))).sort((a, b) => times(a) - times(b)).slice(0, 5).forEach((q) => { if (!used.has(q.prompt)) { used.add(q.prompt); back.push(q); } });
      const latin = MOD.includes('_EN_'); const yes = latin ? 'Right' : 'صح'; const no = latin ? 'Wrong' : 'غلط';
      window.EduUI.shuffle(ids.flatMap(of)).forEach((q) => { const ok = Math.random() < 0.5; const o = ok ? q.correct_answer : window.EduUI.shuffle(q.options.filter((x) => x !== q.correct_answer))[0]; const c = { ...q, id: `check:${q.prompt}${o}`, prompt: `${q.prompt} ${latin ? 'Someone says:' : 'واحد قال:'} «${o}»`, correct_answer: ok ? yes : no, options: ok ? [yes, no] : [no, yes], explanation_feedback: ok ? q.explanation_feedback : `${latin ? 'The answer is' : 'الصح'} «${q.correct_answer}». ${q.explanation_feedback}`, stage: 'apply', made: true, from: 'check', speech: null }; if (own.length < 6 && !times(c)) own.push(c); });
    }
    const more = window.KeepersMore.make(MOD, titles, hard, 3 + Math.round(hard * 7)).filter((q) => !times(q) && !used.has(q.prompt));
    queue = []; const lanes = [main, own, more, own, back]; let i = 0; if (main.length) queue.push(main.shift()); while (lanes.some((l) => l.length)) { const l = lanes[i++ % lanes.length]; if (l.length) queue.push(l.shift()); }
    queue.source = ids;
  }
  /** `short` asks for answers that fit on a stone; long ones wait for the next power card. */
  function nextQuestion(short) {
    if (!queue.length) { const s = queue.source; fillQueue(s); queue.source = s; }
    let i = 0; if (short) { const size = (q) => Math.max(...q.options.map((o) => o.length)); i = queue.findIndex((q) => size(q) <= 20); if (i < 0) i = queue.reduce((b, q, k) => (size(q) < size(queue[b]) ? k : b), 0); }
    const q = queue.splice(Math.max(0, i), 1)[0]; remember(q); return q;
  }

  function ask(title) {
    return new Promise((done) => {
      let tries = 0;
      const one = () => {
        const q = nextQuestion(); const opts = window.EduUI.shuffle(q.options.slice(0, world ? world.choices : 3)); asked++;
        show(`<div class="ask" role="dialog" aria-label="سؤال"><header><span class="gem">${icon('star2')}</span><strong>${title}</strong>${V.path(q.prompt) || q.speech ? '<button type="button" class="k-round" data-say aria-label="اسمع السؤال">🔊</button>' : ''}</header>
          <p class="ask-q" dir="auto">${touchable(q.prompt)}</p>${window.EduVisual.draw({ interactive_payload: q.interactive_payload, prompt: q.prompt, subject: book.subject_id })}
          <div class="ask-opts">${opts.map((o, i) => `<button type="button" data-i="${i}" ${i ? '' : 'data-first'} dir="auto">${esc(o)}</button>`).join('')}</div><div class="why" role="status" aria-live="polite"></div></div>`, 'dim');
        ui.onclick = (e) => {
          if (e.target.closest('[data-say]')) return speak(...(q.speech || [q.prompt]));
          const b = e.target.closest('[data-i]'); if (!b || ui.dataset.lock) return; ui.dataset.lock = 1; const ok = opts[b.dataset.i] === q.correct_answer; const why = $('.why', ui);
          stats.total++; if (ok && !tries) stats.right++;
          if (ok) window.Cheer.show({}); b.classList.add(ok ? 'yes' : 'no'); $(`[data-i="${opts.indexOf(q.correct_answer)}"]`, ui).classList.add('yes');
          why.innerHTML = ok ? `<p>✨ ${math(esc(q.explanation_feedback))}</p>` : `${window.EduVisual.place(q)}${window.KeepersWhy.html(q, opts[b.dataset.i], young)}`;
          if (ok) { A.right(); if (young) V.cheer(); setTimeout(() => { delete ui.dataset.lock; done(true); }, Main.fast ? 0 : 1300); return; }
          A.wrong(); tries++; const like = MATH && tries < 2 && fresh(q.from || q.lesson_title, 0.2, new Set([q.prompt])); if (like) queue.unshift(like);
          why.insertAdjacentHTML('beforeend', `<button type="button" class="k-go" data-again>${tries < 2 ? 'فهمت! سؤال جديد' : 'فهمت! كمّل'}</button>`);
          $('[data-again]', ui).focus(); $('[data-again]', ui).onclick = (ev) => { ev.stopPropagation(); delete ui.dataset.lock; if (tries < 2) one(); else done(false); };
        };
      };
      one();
    });
  }

  function choosePower(w, free) {
    const list = w.offers(young ? 2 : 3); const seen = map.data.big = map.data.big || {};
    if (!list.length) { w.hero.energy = w.hero.max; ui.className = 'hud'; hud(w); w.paused = false; return; }
    show(`<div class="choose"><h2>${free ? 'هدية الصندوق: اختر قوة' : 'اختر قوتك'} ${young ? say2 : ''}</h2><div class="offer-row">${list.map((o, i) => {
      const p = POWERS[o.k]; const mate = p.mate ? POWERS[p.mate] : null; const forTool = Object.values(POWERS).find((x) => x.mate === o.k);
      const hint = o.big ? '' : mate ? `<em>يتطور مع <i>${icon(mate.icon)}</i></em>` : forTool ? `<em>يطوّر <i>${icon(forTool.icon)}</i></em>` : '';
      return `<button type="button" class="offer${p.learn ? ' learn' : ''}${o.big ? ' big' : ''}" data-i="${i}" ${i ? '' : 'data-first'} style="--d:${i * 70}ms"><i>${icon(p.icon)}</i><b>${o.big ? p.big : p.name}</b><span>${o.big ? p.bigDoes : p.does[o.lv - 1]}</span><u aria-label="${o.big ? 'الشكل الكبير' : `مستوى ${o.lv}`}">${o.big ? 'الشكل الكبير' : [1, 2, 3].map((k) => `<s class="${k <= o.lv ? 'on' : ''}"></s>`).join('')}</u>${p.learn ? `<em class="idea-tag">${esc(window.KeepersCards.info(o.k, MOD)[1])}</em>` : hint}</button>`;
    }).join('')}</div></div>`, 'dim');
    const read = () => speak(list.flatMap((o) => { const p = POWERS[o.k]; return o.big ? [p.big, p.bigDoes] : [p.name, p.does[o.lv - 1]]; }));
    ui.onclick = (e) => { if (e.target.closest('[data-say]')) return read(); const b = e.target.closest('.offer'); if (!b) return; const o = list[b.dataset.i]; if (o.big) { seen[o.k] = 1; map.save(); } A.power(); ui.onclick = null; hud(w); w.take(o); };
  }

  /* ---------- the stage ---------- */
  /** The list at the side: what to do now, what is done, and what is still to come. Each line is something the stage really asks for. */
  let LEAST = 4;
  function goals(w) {
    const m = w.mission; const job = Math.min(m.done, w.goal); const calm = w.boss ? 3 - w.boss.ring : 0; const rows = [
      { t: m.title, n: job, of: w.goal },
      { t: 'افتح الصندوق وهات أصدقاء', n: w.chest && w.chest.got ? 1 : 0, of: 1, soon: !w.chest, when: 'بيظهر في النص' },
      { t: young ? 'نيّم السحابة الكبيرة' : 'هدّي قلب العاصفة', n: calm, of: 3, soon: !w.boss, when: 'في الآخر' },
      { t: 'جاوب أسئلة', n: Math.min(LEAST, stats.total), of: LEAST }];
    const now = w.boss ? 2 : w.chest && !w.chest.got ? 1 : 0;
    return `<header>${icon(m.icon)}<b>دورك: ${m.role}</b></header><ul>${rows.map((x, i) => { const ok = x.n >= x.of; return `<li class="${ok ? 'ok' : i === now ? 'now' : ''}"><i>${ok ? '✓' : N(i + 1)}</i><span>${x.t}${x.soon ? `<small>${x.when}</small>` : x.of > 1 || i === 0 ? `<u><s style="width:${Math.round(100 * x.n / x.of)}%"></s></u>` : ''}</span><b>${x.soon ? '' : `${N(x.n)}/${N(x.of)}`}</b></li>`; }).join('')}</ul><p>⭐⭐⭐ لو جاوبت صح من أول مرة</p>`;
  }
  /* The bag: every thirty watered flowers, every thing found and every first right answer is a star that opens other games. */
  const bagEl = document.createElement('div'); bagEl.id = 'bag'; bagEl.setAttribute('aria-live', 'polite'); bagEl.hidden = true; document.body.append(bagEl);
  const paintBag = (up) => { const b = window.Hunt.bag(); bagEl.textContent = `⭐ ${b.stars.toLocaleString('ar-EG')}`; if (up) { bagEl.classList.remove('up'); void bagEl.offsetWidth; bagEl.classList.add('up'); } };
  const star = (kind, n) => { if (!window.Hunt || !window.Hunt.earn) return; paintBag(window.Hunt.earn(kind, n) > 0); };
  let seenWorld = null; let was = {}; setInterval(() => { const w = world; bagEl.hidden = !(w && !w.over); if (!w) { seenWorld = null; return; } const now = { water: w.bloomed || 0, find: Math.min(5, Math.floor(((w.mission || {}).done || 0) / Math.max(1, w.goal || 1) * 5)) }; if (w !== seenWorld) { seenWorld = w; was = now; paintBag(); return; } for (const k of ['water', 'find']) if (now[k] > was[k]) star(k, now[k] - was[k]); was = now; }, 500);
  const paintGoals = () => { const e = $('#goals'); if (!e || !world) return; const h = goals(world); if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; } };
  setInterval(paintGoals, 350);
  /* Life in numbers, and strength: every level of every tool, the big powers, the friends and the level itself. */
  const might = (w) => Object.values(w.powers).reduce((a, b) => a + b, 0) + Object.keys(w.big).length * 5 + w.friends.length * 2 + w.level;
  const paintVital = () => { const e = $('#vital'); if (!e || !world) return; const h = world.hero; const max = h.max || 100; const n = Math.max(0, Math.round(h.energy)); const p = Math.round(100 * n / max); const life = e.firstElementChild; const text = `❤️ ${N(n)}/${N(max)}`; if (life.lastChild.textContent !== text) { life.firstChild.style.width = `${p}%`; life.lastChild.textContent = text; life.setAttribute('aria-valuenow', n); life.setAttribute('aria-valuemax', max); life.className = `life${p < 30 ? ' low' : p < 60 ? ' mid' : ''}`; } const m = `💪 القوة ${N(might(world))}`; if (e.lastElementChild.textContent !== m) e.lastElementChild.textContent = m; };
  setInterval(paintVital, 120);

  function hud(w) {
    const m = w.mission; const tools = Object.keys(w.powers);
    show(`<div class="xp" aria-hidden="true"><b></b></div>
      <div class="h-top"><aside class="goals" id="goals" aria-label="مهماتك في المرحلة"></aside>
        <div class="stone-q" id="stoneQ" role="status" aria-live="polite" ${w.stones ? '' : 'hidden'}></div>
        <div class="vital" id="vital"><div class="life" role="meter" aria-label="الحياة" aria-valuemin="0"><i></i><b></b></div><div class="might"></div></div><div class="h-btns"><button type="button" class="k-round" data-act="mute" aria-label="الصوت">${localStorage.getItem('eduheroes_muted') === 'true' ? '🔇' : '🔊'}</button><button type="button" class="k-round" data-act="pause" aria-label="وقفة">⏸</button></div></div>
      <div class="tools" aria-label="أدواتك">${tools.map((k) => `<span class="${w.big[k] ? 'big' : ''}">${icon(POWERS[k].icon)}<u>${w.big[k] ? '★' : '●'.repeat(w.powers[k])}</u></span>`).join('')}</div>`, 'hud');
    paintGoals(); if (!w.moved && w.lesson === stops[0]) ui.insertAdjacentHTML('beforeend', '<div class="drag-hand" aria-hidden="true"><i></i><b>👆</b></div>');
    if (w.stones) stoneBar(w.stoneQ); else tipBar(w.tipText);
    ui.onclick = (e) => { if (e.target.closest('[data-say]')) return speak(...(world.stoneQ.speech || [world.stoneQ.prompt])); const b = e.target.closest('[data-act]'); if (!b) return; if (b.dataset.act === 'mute') { localStorage.setItem('eduheroes_muted', A.muted() ? 'false' : 'true'); hud(w); } else pause(w); };
  }
  const stoneBar = (q, tip, picked) => { const el = $('#stoneQ'); if (!el) return; el.hidden = false; el.dataset.q = q.prompt; el.innerHTML = `<b>${touchable(q.prompt)}</b> ${young ? say2 : ''}${picked ? window.KeepersWhy.html(q, picked, false) : tip ? `<small>💡 ${math(esc(q.explanation_feedback))}</small>` : ''}`; el.classList.remove('tip'); };

  const tipBar = (t) => { const el = $('#stoneQ'); if (!el || (world && world.stones)) return; el.hidden = !t; el.dataset.q = t || ''; el.classList.add('tip'); el.innerHTML = t ? `<b>${esc(t)}</b>` : ''; };

  function pause(w) {
    if (w.over) return; w.paused = true; const off = localStorage.getItem('eduheroes_music') === 'off';
    show(`<div class="panel"><h2>وقفة</h2><p>${w.boss ? 'قلب العاصفة' : `${esc(w.mission.title)}: ${w.mission.done} من ${w.goal}`}</p><button type="button" class="k-go" data-first data-a="go">كمّل</button><button type="button" class="k-quiet" data-a="music">الموسيقى: ${off ? 'مقفولة' : 'شغالة'}</button><button type="button" class="k-quiet" data-a="map">الخريطة</button></div>`, 'dim');
    ui.onclick = (e) => { const a = (e.target.closest('[data-a]') || {}).dataset; if (!a) return; if (a.a === 'go') { hud(w); w.paused = false; } if (a.a === 'music') { localStorage.setItem('eduheroes_music', off ? 'on' : 'off'); pause(w); } if (a.a === 'map') home(); };
  }

  // Jobs that are about numbers belong to maths; the other books play the other six.
  const JOBS = MATH ? ['bloom', 'canal', 'order', 'trail', 'rescue', 'lights', 'dig', 'market', 'meteors', 'lanterns', 'jars', 'carry', 'wells'] : ['bloom', 'canal', 'rescue', 'trail', 'dig', 'lights', 'meteors', 'lanterns', 'jars', 'carry', 'wells'];
  const shortOnes = (ids) => ids.flatMap(of).filter((q) => q.options.every((o) => o.length <= 20)).length;
  const home = () => { let from = ''; try { from = sessionStorage.getItem('eduheroes_from'); } catch (e) { /* private mode */ } location.href = from === 'lessons' ? 'index.html?lessons=1' : window.EduHome.url; };

  function intro(s, back) {
    const unit = units[s.ui]; const at = stops.indexOf(s); let type = JOBS[at % JOBS.length]; if (type === 'lanterns' && !MATH && shortOnes(s.l.ids || [s.l.id]) < 2) type = 'bloom'; const M = window.KeepersWorld.MISSIONS[type];
    stats = { right: 0, total: 0 }; asked = 0; playing = s; LEAST = 4 + Math.round(at / Math.max(1, stops.length - 1) * 3); fillQueue(s.l.ids || [s.l.id]);
    if (world) world.destroy();
    world = new window.KeepersWorld(cv, { place: place(s.ui), mission: type, young, hard: back ? back.snap.hard : at / Math.max(1, stops.length - 1) + (map.data.done[keyOf(s)] === 3 ? 0.2 : 0), nextQuestion, onTip: tipBar, cards: window.KeepersCards.list.filter((k) => { const t = window.KeepersCards.info(k, MOD)[0]; const n = stops.findIndex((x) => x.l && x.l.title === t); return n >= 0 && n <= at; }),
      onLevel: (w) => ask('نجومك اكتملت! جاوب وخذ قوة').then((ok) => { w.rain(ok ? 6 : 3); choosePower(w); }),
      onMove: () => { const e = $('.drag-hand'); if (e) e.remove(); },
      onChest: (w) => {
        // The first stage keeps one simple gift; later chests hold the friends' board.
        if (s === stops[0] || !MATH) { if (!MATH) w.addFriends(window.KeepersBoard.team(1 + at % 3)); return choosePower(w, true); }
        window.KeepersBoard.open(ui, { young, fractions: /كسور|الكسر/.test(unit.title + s.l.title), level: at / Math.max(1, stops.length - 1), voice: V, done: (list) => { hud(w); w.addFriends(list); w.paused = false; } });
      },
      onBoss: () => hud(world),
      onProgress: paintGoals,
      onStoneQuestion: (q) => stoneBar(q), onStoneWrong: (q, picked) => stoneBar(q, true, picked),
      onStoneRight: (q) => { stoneBar(q, true); if (young) V.cheer(); setTimeout(() => { const e = $('#stoneQ'); if (e && world && !world.stones) e.hidden = true; }, 2300); },
      onAnswer: (ok, q) => { stats.total++; if (ok && q !== stats.missed) { stats.right++; star('quiz', 1); } if (!ok) stats.missed = q; },
      onEnd: () => end(s) });
    if (back && world.restore(back.snap)) stats = { ...stats, ...back.stats }; else back = null;
    world.paused = true; world.lesson = s; world.run(); Main.world = world;
    show(`<div class="panel intro"><small>المرحلة ${N(at + 1)} من ${N(stops.length)}، ${esc(unit.title)}</small><h1>${esc(s.l.title)}</h1><p class="idea">${esc(s.l.idea)}</p>
      <div class="mission"><i>${icon(M.icon)}</i><div><strong>دورك: ${M.role}</strong><span>${M.say(N(world.goal))}</span></div></div>
      <ol class="plan"><li>${esc(M.title)}</li><li>افتح الصندوق</li><li>${young ? 'نيّم السحابة الكبيرة' : 'هدّي قلب العاصفة'}</li><li>جاوب ${N(LEAST)} أسئلة أو أكثر</li></ol>
      <div class="row"><button type="button" class="k-go huge" data-first>${back ? 'كمّل من مكانك' : 'يلا!'}</button>${young ? say2 : ''}</div><p class="how">${back ? `وصلت ${N(world.mission.done)} من ${N(world.goal)}. ` : ''}تحرّك بإصبعك أو بالأسهم. أدواتك تعمل وحدها.</p></div>`, 'dim');
    ui.onclick = (e) => { if (e.target.closest('[data-say]')) return speak(s.l.title, s.l.idea, M.tell); if (!e.target.closest('.k-go')) return; A.wake(); A.music(true); A.power(); hud(world); world.paused = false; };
  }

  /** Enough practice comes first: a quick child still meets four questions in every lesson. */
  async function end(s) {
    A.music(false); playing = null; { const r = runs(); delete r[MOD]; localStorage.setItem(RUN, JSON.stringify(r)); }
    while (stats.total < LEAST) await ask('كنز النهاية! سؤال أخير يفتحه'); if (window.Hunt) window.Hunt.played('keepers'); star('win', 1); Sc.add(Sc.ofBook(MOD), stats.right, stats.total);
    const r = map.finish(s.l.id, stats.right, Math.max(1, stats.total)); map.data.facts = map.data.facts || {}; A.big();
    show(`<div class="panel result"><div class="stars3" aria-label="${r.stars} من 3">${[1, 2, 3].map((k) => `<i class="${k <= r.stars ? 'on' : ''}" style="--d:${k * 160}ms">${icon('star2')}</i>`).join('')}</div><h1>${world.mission.won}</h1>
      <div class="find"><small>بطاقة جديدة في متحفك</small><strong>${esc(s.l.title)}</strong><p>${esc(s.l.idea)}</p></div><p class="count">دورك كان ${world.mission.role}. ${N(world.bloomed)} زهرة جديدة. جاوبت ${N(stats.right)} من ${N(stats.total)} من أول مرة.</p>${r.cape ? `<p class="cape" style="color:${r.cape.color}">عباءة جديدة: ${r.cape.name}</p>` : ''}
      <div class="row"><button type="button" class="k-go" data-first data-a="next">المحطة التالية</button><button type="button" class="k-quiet" data-a="again">العب تاني</button><button type="button" class="k-quiet" data-a="map">الخريطة</button></div></div>`, 'dim'); Sc.finish($('.result', ui));
    ui.onclick = (e) => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'map') home(); else go(b.dataset.a === 'again' ? s : stops[stops.indexOf(s) + 1] || stops[0]); };
  }

  function table(s) {
    playing = null;
    stats = { right: 0, total: 0 }; asked = 0; fillQueue(units[s.ui].lessons.map((l) => l.id)); if (world) { world.destroy(); world = null; } cv.hidden = true;
    const root = $('#table'); const open = () => { ui.className = 'off'; ui.innerHTML = ''; root.hidden = false; };
    show(`<div class="panel intro"><small>${esc(units[s.ui].title)}</small><h1>طاولة العاصفة</h1><p class="idea">العب بطاقات بينها نمط. اجمعها، واضرب في رقم النمط، وصغّر العاصفة.</p>
      <div class="demo" dir="ltr"><b>4</b><b>6</b><b>8</b><span>(4 + 6 + 8) × 3 = 54</span></div><p>كلها زوجية؟ يبقى اضرب في 3.</p><button type="button" class="k-go huge" data-first>يلا!</button></div>`, 'dim');
    ui.onclick = (e) => { if (!e.target.closest('.k-go')) return; A.wake(); open(); Main.table = new window.KeepersTable(root, { unit: units[s.ui].title, leave: home, ask: () => ask('سؤال من هذا العالم').then(open),
      done: (r) => { if (window.Hunt) window.Hunt.played('keepers'); star('win', 1); Sc.add(Sc.ofBook(MOD), r.right, r.total); root.hidden = true; root.innerHTML = ''; const f = map.finish(bossKey(s.u), r.right, Math.max(1, r.total)); show(`<div class="panel result"><div class="stars3">${[1, 2, 3].map((k) => `<i class="${k <= f.stars ? 'on' : ''}" style="--d:${k * 160}ms">${icon('star2')}</i>`).join('')}</div><h1>هدأت العاصفة!</h1><p class="count">أكملت ${esc(units[s.ui].title)}</p><div class="row"><button type="button" class="k-go" data-first data-a="next">العالم التالي</button><button type="button" class="k-quiet" data-a="map">الخريطة</button></div></div>`, 'dim'); Sc.finish($('.result', ui)); ui.onclick = (ev) => { const b = ev.target.closest('[data-a]'); if (b) b.dataset.a === 'map' ? home() : go(stops[stops.indexOf(s) + 1] || stops[0]); }; } }); };
  }

  function go(s, back) { saveRun(); try { history.replaceState(null, '', `?m=${MOD}&s=${stops.indexOf(s)}`); } catch (e) { /* opened straight from the folder: the address cannot change */ } $('#table').hidden = true; cv.hidden = false; delete ui.dataset.lock; if (s.boss) table(s); else intro(s, back); }

  function title() {
    const run = loadRun(); const s = run ? stops.find((x) => keyOf(x) === run.key) : next(); const me = P.active; const got = book.lessons.filter((l) => map.data.done[l.id]).length;
    show(`<div class="panel title"><div class="t-cols"><div><div class="t-hero">${window.GameFX.hero(map.cape())}</div><h1>حُرّاس النيل</h1><p class="book">${P.bookName(MOD)}</p><p>غطّى الغبار مصر. رجّع لها لونها، محطة محطة.</p><button type="button" class="k-go huge" data-first data-a="play">${run ? 'كمّل من مكانك' : got ? 'كمّل الرحلة' : 'ابدأ الرحلة'}</button><p class="how">${esc(s.boss ? 'طاولة العاصفة' : s.l.title)}</p><div class="row"><button type="button" class="k-quiet" data-a="museum">متحفي (${got} من ${book.lessons.length})</button><button type="button" class="k-quiet" data-a="map">الخريطة</button><a class="k-quiet" href="map.html">كل الألعاب</a></div></div><div class="side"><div class="lb-box"><h2>لوحة الأبطال</h2>${P.table()}</div>
      <p class="book">${esc(Sc.label)}</p></div></div></div>`, 'scene');
    ui.onclick = (e) => { const sub = e.target.closest('[data-sub]'); if (sub) return enter(sub.dataset.sub); const b = e.target.closest('[data-a]'); if (!b) return; A.wake(); if (b.dataset.a === 'games') { saveRun(); location.href = `index.html?games=${MOD}`; return; } if (b.dataset.a === 'players') P.screen(ui, MOD, title, enter); if (b.dataset.a === 'play') go(s, run); if (b.dataset.a === 'map') home(); if (b.dataset.a === 'museum') museum(); };
  }

  const enter = (bk) => { saveRun(); playing = null; if (bk.startsWith('G4_SCI')) { location.href = 'forest.html'; return; } P.setBook(bk); location.href = `keepers.html?m=${bk}`; };

  /** The museum keeps what the child found out, in words, not points. */
  function museum() {
    const big = map.data.big || {};
    show(`<div class="museum"><header><h1>متحفي</h1><button type="button" class="k-go" data-first data-a="back">رجوع</button></header><h2>أشكال القوة الكبيرة</h2><div class="m-row">${Object.entries(POWERS).filter(([, p]) => p.tool).map(([k, p]) => `<div class="m-big ${big[k] ? 'on' : ''}"><i>${icon(p.icon)}</i><i>${icon(POWERS[p.mate].icon)}</i><b>${big[k] ? p.big : '؟'}</b></div>`).join('')}</div>
      ${units.map((u, i) => `<h2>${esc(place(i).name)}: ${esc(u.title)}</h2><div class="m-row">${u.lessons.map((l) => { const st = map.data.done[l.id]; return `<div class="m-card ${st ? 'on' : ''}"><svg viewBox="0 0 100 100" aria-hidden="true">${map.art[place(i).decor[u.lessons.indexOf(l) % place(i).decor.length]]}</svg><b>${st ? esc(l.title) : 'لم تُكتشف بعد'}</b>${st ? `<p>${esc(l.idea)}</p>` : ''}</div>`; }).join('')}</div>`).join('')}</div>`, 'scene');
    ui.onclick = (e) => { if (e.target.closest('[data-a]')) title(); };
  }

  const Main = window.Keepers = { stops, units, go, ask, get stats() { return stats; }, title, museum };
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && world && !world.paused) pause(world); if (/^[1-4]$/.test(e.key)) { const b = ui.querySelectorAll('.ask-opts button, .offer')[e.key - 1]; if (b) b.click(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden && world && !world.paused && !world.bot) pause(world); });
  window.KeepersArt.load(map.cape()).then(() => {
    const id = url.get('lesson'); const s = url.has('s') ? stops[url.get('s')] : id ? stops.find((x) => keyOf(x) === id) : null;
    const run = loadRun(); const start = () => { if (s) go(s, run && run.key === keyOf(s) ? run : null); else title(); };
    Sc.start('keepers', 'حُرّاس النيل', Sc.ofBook(MOD));
    if (P.active) start(); else P.form(ui, MOD, null, (bk) => (bk === MOD ? start() : enter(bk)));
  });
})();
