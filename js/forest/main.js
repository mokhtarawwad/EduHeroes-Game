/** Forest of Secrets: screens, questions, the treasure map, the sticker book and progress. Everything found stays found. */
(function () {
  const $ = (s, r = document) => r.querySelector(s); const esc = window.EduUI.esc; const F = window.Forest; const W = window.ForestWorld; const A = window.KeepersSound; const Art = window.ForestArt; const map = window.AdventureMap; const FP = window.ForestPlayer; const capeColor = () => map.cape();
  const { REGIONS, STATIONS, lessons, questions, CAMP, SIZE } = F; const KEY = 'eduheroes_forest_v1'; const url = new URLSearchParams(location.search); const ui = $('#ui'); const hud = $('#hud');
  let save = {}; try { save = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { save = {}; }
  save = { x: CAMP.x + 130, y: CAMP.y + 70, seen: '', got: {}, done: {}, trees: {}, dew: 0, ...save }; let world; let toastT;
  const store = () => { if (world) { save.x = world.hero.x; save.y = world.hero.y; save.seen = world.seenText(); } try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private mode: play on */ } };
  const math = (h) => h.replace(/\u2066([^\u2069]*)\u2069/g, '<bdi dir="ltr">$1</bdi>'); const speak = (t) => { if (!A.muted() && window.audioService) window.audioService.speak(String(t).replace(/[\u2066-\u2069]/g, '').replace(/\p{Extended_Pictographic}/gu, ''), { speed: 1 }); };
  const icon = (e) => `<img alt="" src="${Art.sticker(e).toDataURL()}">`; const say = (t) => `<button type="button" class="round" data-say="${esc(t)}" aria-label="اسمع">🔊</button>`; const allL = REGIONS.flatMap((r) => r.lessons); const regOf = (l) => REGIONS.find((r) => r.lessons.includes(l)); const ar = (n) => Number(n).toLocaleString('en-US');
  const Main = window.ForestMain = { calm: matchMedia('(prefers-reduced-motion: reduce)').matches, fast: false, save, store };
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-say]'); if (b) { e.stopPropagation(); speak(b.dataset.say); } });

  const show = (html, cls) => { world.paused = true; world.stick = null; world.keys = {}; hud.hidden = true; ui.onclick = null; ui.className = cls || 'dim'; ui.innerHTML = html; ui.scrollTop = 0; const f = $('[data-first]', ui); if (f) f.focus({ preventScroll: true }); };
  const back = () => { ui.onclick = null; ui.className = 'off'; ui.innerHTML = ''; hud.hidden = false; world.paused = false; world.refresh(); store(); paintHud(); };
  function toast(pic, title, text, ms = 4600) { const t = $('.toast', hud); t.innerHTML = `${pic}<div><strong>${title}</strong><p>${text}</p></div>`; t.classList.remove('in'); void t.offsetWidth; t.classList.add('in'); $('#live').textContent = `${title}. ${text}`; clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('in'), ms); }

  /* ---------- on screen while walking ---------- */
  function paintHud() {
    const l = world.quest; const at = world.at; const st = l && STATIONS[l]; const r = REGIONS.find((x) => x.id === world.region); const got = l ? world.countParts(l) : 0;
    hud.innerHTML = `<div class="top"><button type="button" class="round me-btn" data-who aria-label="غيّر الشخصية"><img alt="" src="${myFace()}"></button><button type="button" class="round" data-map aria-label="خريطة الكنز">🗺️</button><button type="button" class="round" data-book aria-label="ألبوم المستكشف">📔</button><button type="button" class="round" data-mute aria-label="الصوت">${A.muted() ? '🔇' : '🔊'}</button><button type="button" class="round" data-home aria-label="خروج">🚪</button></div>
      <div class="info"><b>${r ? r.name : 'المخيم'}</b><span>💧 ${ar(save.dew)}</span><span>🗺️ ${REGIONS.filter((x) => save.trees[x.id]).length}/8</span></div>
      ${l ? `<div class="quest"><i>${icon(st.icon)}</i><div><strong>${esc(lessons[l].title)}</strong><p>${got < 3 ? `اجمع أدوات التجربة: ${st.parts.map((p, k) => `<span class="${save.got[`${l}#${k}`] ? 'have' : ''}" title="${p[1]}">${p[0]}</span>`).join('')}` : 'الأدوات جاهزة! ارجع للحجر المضيء.'}</p></div></div>` : world.goal ? `<div class="quest"><i>🌳</i><div><strong>${world.goal.r ? 'الشجرة النائمة تنتظرك' : 'الكنز عند المخيم!'}</strong><p>اتبع الهدهد.</p></div></div>` : ''}
      ${at ? `<button type="button" class="go act" data-act>${at === CAMP ? (ready() ? '⛏️ احفر عند العلامة' : save.final ? '🌟 شجرة المعرفة' : '⛺ المخيم') : at.l ? (save.done[at.l] ? '🔁 أعد التجربة' : world.countParts(at.l) < 3 ? '👀 ما هذا؟' : '🔬 ابدأ التجربة') : save.trees[at.r.id] ? '🌳 العب ثانية' : at.r.lessons.every((x) => save.done[x]) ? '🌳 أيقظ الشجرة' : '😴 الشجرة نائمة'}</button>` : ''}<div class="toast"></div>`;
  }
  hud.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; A.wake(); if ('who' in b.dataset) return choose(back); if ('map' in b.dataset) return openMap(); if ('book' in b.dataset) return openBook(); if ('mute' in b.dataset) { localStorage.setItem('eduheroes_muted', A.muted() ? 'false' : 'true'); return paintHud(); } if ('home' in b.dataset) { store(); let from = ''; try { from = sessionStorage.getItem('eduheroes_from'); } catch (x) { /* private mode */ } location.href = from === 'lessons' ? 'index.html?lessons=1' : window.EduHome.url; return; } if ('act' in b.dataset) act(); });
  window.addEventListener('keydown', (e) => { if (world && !world.paused && (e.code === 'Space' || e.code === 'Enter') && world.at && !e.target.closest('button')) { e.preventDefault(); act(); } if (world && !world.paused && e.code === 'KeyM') openMap(); });

  /** Next X: the nearest unfinished station in an open region, or its tree when the stations are done. */
  function pickQuest(near) {
    const h = world.hero; const D = (s) => Math.hypot(s.x - h.x, s.y - h.y); world.quest = null; world.goal = null; if (ready()) { world.goal = CAMP; return; }
    const tree = REGIONS.find((r) => world.open.has(r.id) && !save.trees[r.id] && r.lessons.every((l) => save.done[l])); if (tree) { world.goal = world.hearts[tree.id]; return; }
    const open = allL.filter((l) => !save.done[l] && world.open.has(regOf(l).id)); const here = near && near.lessons.find((l) => !save.done[l]); const part = open.find((l) => world.countParts(l));
    // Nearest region, then its lessons in order, so ideas build on each other.
    const r = REGIONS.filter((x) => open.some((l) => x.lessons.includes(l))).sort((a, b) => D(a) - D(b))[0]; world.quest = here || part || (r && r.lessons.find((l) => !save.done[l])) || null;
  }
  const ready = () => REGIONS.every((r) => save.trees[r.id]) && !save.final;

  function act() { const at = world.at; if (at === CAMP) return ready() ? finale() : camp(); if (at.l) return station(at); return tree(at.r); }

  /* ---------- questions ---------- */
  const order = { explain: 0, predict: 1, apply: 2 };
  function askOne(q, head, tail) {
    return new Promise((res) => {
      const opts = window.EduUI.shuffle(q.options.slice(0, 3)); show(`<div class="paper ask" role="dialog" aria-label="سؤال"><header><strong>${head}</strong>${say(q.prompt)}</header><h2>${math(esc(q.prompt))}</h2>${window.EduVisual.draw(q)}<div class="opts">${opts.map((o, i) => `<button type="button" data-i="${i}" ${i ? '' : 'data-first'}>${math(esc(o))}</button>`).join('')}</div><div class="why" role="status" aria-live="polite"></div></div>`); let lock = false;
      ui.onclick = (e) => { const b = e.target.closest('[data-i]'); if (!b || lock) return; lock = true; const ok = opts[b.dataset.i] === q.correct_answer; b.classList.add(ok ? 'yes' : 'no'); $(`[data-i="${opts.indexOf(q.correct_answer)}"]`, ui).classList.add('yes'); if (ok) window.Cheer.show({}); A[ok ? 'right' : 'wrong'](); $('.why', ui).innerHTML = `<p>${ok ? '✨' : '💡'} ${math(esc(q.explanation_feedback))}</p><button type="button" class="go">${ok ? tail || 'كمّل' : 'فهمت!'}</button>`; const g = $('.why .go', ui); g.focus(); g.scrollIntoView({ block: 'nearest' }); g.onclick = (ev) => { ev.stopPropagation(); res(ok); }; };
    });
  }

  /* ---------- a station: find the tools, try, explain, predict, use ---------- */
  async function station(s) {
    const l = s.l; const st = STATIONS[l]; const L = lessons[l]; if (!save.done[l]) { world.quest = l; world.goal = null; }
    if (!save.done[l] && world.countParts(l) < 3) {
      show(`<div class="paper"><div class="big-pic">${icon(st.icon)}</div><h1>${esc(L.title)}</h1><p>حجر تجارب قديم! لكن أدواته ضاعت وسط الشجيرات القريبة.</p><div class="tools">${st.parts.map((p, k) => `<div class="${save.got[`${l}#${k}`] ? 'have' : ''}"><i>${icon(p[0])}</i><b>${p[1]}</b></div>`).join('')}</div><button type="button" class="go" data-first data-x>هدوّر عليها!</button></div>`); $('[data-x]', ui).onclick = back; return;
    }
    show(`<div class="paper lab" role="dialog" aria-label="تجربة"><header><h1>${esc(L.title)}</h1><button type="button" class="round" data-x aria-label="رجوع">✕</button></header><div class="lab-box"></div></div>`); $('[data-x]', ui).onclick = back;
    window.ForestLab.run($('.lab-box', ui), st.lab, async () => {
      const qs = window.EduUI.shuffle(questions[l].slice()).sort((a, b) => order[a.stage] - order[b.stage]); let right = 0; let n = 0; const head = { explain: 'ليه حصل كده؟', predict: 'توقّع: ماذا لو...', apply: 'استعمل الفكرة' };
      for (const q of qs.slice(0, 4)) { n++; if (await askOne(q, `${head[q.stage]} (${n}/${Math.min(4, qs.length)})`)) right++; }
      if (window.Hunt) window.Hunt.played('forest'); window.Score.add('science', right, n); const first = !save.done[l]; map.finish(l, right, n); save.done[l] = Math.max(save.done[l] || 0, right >= n * 0.8 ? 3 : right >= n / 2 ? 2 : 1); if (first) save.dew += 5; const r = regOf(l); const left = r.lessons.filter((x) => !save.done[x]).length; A.big(); pickQuest(left ? r : null); store();
      show(`<div class="paper"><div class="big-pic glow">${icon(st.icon)}</div><h1>اكتشاف جديد!</h1><p class="idea">${esc(L.idea)}</p>${say(L.idea)}<p>${'⭐'.repeat(save.done[l])}</p><p>${left ? `باقي ${left} من أسرار ${r.name}.` : `كل أسرار ${r.name} معك. الشجرة الكبيرة بدأت تتحرك!`}</p><button type="button" class="go" data-first data-x>يلا نكمّل الرحلة</button></div>`); { const d = window.Score.finish($('.paper', ui), 'science'); $('[data-x]', ui).before(d); } $('[data-x]', ui).onclick = () => { back(); world.burst(s.x, s.y - 40, '#ffd34d', 40); };
    });
  }

  /* ---------- the sleeping tree and the friends' garden ---------- */
  function tree(r) {
    const left = r.lessons.filter((l) => !save.done[l]); if (left.length) { show(`<div class="paper"><h1>الشجرة نائمة 😴</h1><p>تصحو لما تكتشف كل أسرار ${r.name}. باقي:</p><div class="tools">${left.map((l) => `<div><i>${icon(STATIONS[l].icon)}</i><b>${esc(lessons[l].title)}</b></div>`).join('')}</div><button type="button" class="go" data-first data-x>هكمّل البحث</button></div>`); $('[data-x]', ui).onclick = () => { back(); pickQuest(r); paintHud(); }; return; }
    show(`<div class="paper"><h1>ضباب النسيان قادم!</h1><p>ازرع أصحابك في الحديقة. كل طريق يطلب عائلة واحدة.</p><div class="fams">${r.families.map((f) => `<div><b>${f[0]}</b><span>${f[1]}${f[3]}${f[5]}</span></div>`).join('')}</div><p class="soft">خطتك هي التي تحمي الشجرة. لا يوجد حظ ولا خسارة.</p><button type="button" class="go" data-first data-x>افتح الحديقة</button></div>`);
    $('[data-x]', ui).onclick = () => { world.paused = true; world.hidden = true; const pool = window.EduUI.shuffle(r.lessons.flatMap((l) => questions[l])); let host = document.createElement('div'); host.id = 'gardenHost'; const tile = world.chunk(Math.floor(r.x / 450), Math.floor(r.y / 450)); host.style.setProperty('--ground', `url(${tile.toDataURL('image/jpeg', .8)})`); host.style.setProperty('--tree', `url(${Art.heartOn[r.id].toDataURL()})`); document.body.append(host);
      const ask = async (h) => { host.style.display = 'none'; const ok = await askOne(pool.pop(), h, 'ارجع للحديقة'); ui.className = 'off'; ui.innerHTML = ''; host.style.display = ''; return ok; }; ui.className = 'off'; ui.innerHTML = '';
      Main.garden = window.ForestGarden.open(host, r, { ask, calm: Main, done: ({ stars }) => { host.remove(); world.hidden = false; const first = !save.trees[r.id]; save.trees[r.id] = Math.max(save.trees[r.id] || 0, stars); if (first) save.dew += 15; world.refresh(); if (r.friend.power === 'eagle') world.reveal(); else world.reveal(r.id); pickQuest(); store(); const opened = REGIONS.filter((x) => world.open.has(x.id) && !save.trees[x.id]).map((x) => x.name);
        show(`<div class="paper"><div class="big-pic glow">${icon(r.friend.e)}</div><h1>${first ? `${r.friend.name} انضم إليك!` : 'الشجرة سعيدة!'}</h1><p class="idea">${r.friend.does}.</p>${first ? `<div class="piece">${pieces()}</div><p>قطعة جديدة من خريطة الكنز.</p>` : ''}<p>${'🍃'.repeat(stars)}</p>${opened.length ? `<p class="soft">الطريق مفتوح إلى: ${opened.join('، ')}</p>` : '<p class="soft">الخريطة اكتملت! الكنز عند المخيم.</p>'}<button type="button" class="go" data-first data-y>كمّل المغامرة</button></div>`); $('[data-y]', ui).onclick = back; } }); };
  }
  const pieces = () => REGIONS.map((r) => `<span class="${save.trees[r.id] ? 'on' : ''}">${save.trees[r.id] ? r.friend.e : '؟'}</span>`).join('');

  /* ---------- treasure map ---------- */
  let base = null;
  function mapCanvas() {
    const n = 270; if (!base) { base = document.createElement('canvas'); base.width = base.height = n; const g = base.getContext('2d'); const im = g.createImageData(n, n); const u = SIZE / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const wx = x * u; const wy = y * u; const r = W.regionAt(wx, wy); const e = W.regionAt(wx + u, wy) !== r || W.regionAt(wx, wy + u) !== r; const wat = Math.abs(wx - W.riverX(wy)) < W.riverW(wy) || wy < 170; const p = (y * n + x) * 4; const paper = [244, 226, 184]; for (let c = 0; c < 3; c++) im.data[p + c] = wat ? [92, 168, 196][c] : e ? [120, 78, 40][c] : r.g[0][c] * 0.5 + paper[c] * 0.5; im.data[p + 3] = 255; } g.putImageData(im, 0, 0); }
    const c = document.createElement('canvas'); c.width = c.height = 810; const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(base, 0, 0, 810, 810); const k = 810 / SIZE; const R = Art.rng(8);
    g.globalAlpha = 0.8; world.things.forEach((t, i) => { if (i % 5 === 0) g.drawImage(t.tree.c, t.x * k - 12, t.y * k - 26, 24, 29); }); g.globalAlpha = 1; W.BRIDGES.forEach((b) => { g.fillStyle = '#7a4a26'; g.fillRect(W.riverX(b) * k - 20, b * k - 5, 40, 10); });
    const m = document.createElement('canvas'); m.width = m.height = W.N; const mg = m.getContext('2d'); const im = mg.createImageData(W.N, W.N); for (let i = 0; i < W.N * W.N; i++) { const p = i * 4; const q = R() * 10; im.data[p] = 236 + q; im.data[p + 1] = 215 + q; im.data[p + 2] = 170 + q; im.data[p + 3] = world.seen[i] ? 0 : 246; } mg.putImageData(im, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, 810, 810); return c;
  }
  /** The name goes where it covers no X and no tree. */
  const labelY = (r) => { const pts = [...r.lessons.map((l) => world.stations[l]), world.hearts[r.id]]; let best = r.y; let d = -1; for (let dy = -720; dy <= 760; dy += 40) { const k = Math.min(...pts.map((p) => Math.max(Math.abs(p.y - r.y - dy) - 150, Math.abs(p.x - r.x) - 620))); const y = r.y + dy; if (k > d + 1 && y > 130 && y < SIZE - 130) { d = k; best = y; } if (d > 60) break; } return best; };
  function openMap() {
    const pct = (v) => `${(v / SIZE * 100).toFixed(2)}%`; const mark = (o, html, cls, d = '') => `<${d ? 'button type="button"' : 'span'} class="mk ${cls}" ${d} style="left:${pct(o.x)};top:${pct(o.y)}">${html}</${d ? 'button' : 'span'}>`; const seen = (o) => world.seen[Math.floor(o.y / W.CELL) * W.N + Math.floor(o.x / W.CELL)];
    show(`<div class="mapwrap"><header><h1>خريطة الكنز</h1><button type="button" class="round" data-x data-first aria-label="رجوع">✕</button></header><div class="map-row"><div class="map" dir="ltr">${REGIONS.map((r) => `<b class="rn ${world.open.has(r.id) ? '' : 'shut'}" dir="rtl" style="left:clamp(66px, ${pct(r.x)}, calc(100% - 66px));top:${pct(labelY(r))}">${world.open.has(r.id) ? r.name : '☁️ ' + r.name}</b>`).join('')}
      ${allL.filter((l) => world.open.has(regOf(l).id)).map((l) => mark(world.stations[l], save.done[l] ? STATIONS[l].icon : '✖', save.done[l] ? 'ok' : `x ${world.quest === l ? 'cur' : ''}`, `data-q="${l}" aria-label="${esc(lessons[l].title)}"`)).join('')}${REGIONS.map((r) => mark(world.hearts[r.id], save.trees[r.id] ? r.friend.e : '🌳', save.trees[r.id] ? 'tr on' : 'tr')).join('')}${world.chests.filter((c) => seen(c) && !save.got[c.id]).map((c) => mark(c, '🎁', 'ch')).join('')}${mark(CAMP, '⛺', 'tr on')}${mark(world.hero, `<img alt="أنا هنا" src="${myFace()}">`, 'me')}</div>
      <aside><p>المس ✖ والهدهد يدلك عليه.</p><div class="piece">${pieces()}</div><p>8 قطع تفتح الكنز.</p><p class="soft">اكتشفت ${Math.round(world.seen.reduce((a, b) => a + b, 0) / world.seen.length * 100)}% من الغابة</p><ul>${allL.filter((l) => world.open.has(regOf(l).id) && !save.done[l]).slice(0, 7).map((l) => `<li><button type="button" data-q="${l}">${STATIONS[l].icon} ${esc(lessons[l].title)}</button></li>`).join('')}</ul></aside></div></div>`);
    $('.map', ui).prepend(mapCanvas()); $('[data-x]', ui).onclick = back; ui.onclick = (e) => { const b = e.target.closest('[data-q]'); if (!b || save.done[b.dataset.q]) return; world.quest = b.dataset.q; world.goal = null; A.card(9); back(); };
  }

  /* ---------- sticker book ---------- */
  function openBook() {
    const n = world.critters.filter((c) => save.got[c.id]).length; const by = (id) => world.critters.filter((c) => c.id.startsWith(`${id}k`));
    show(`<div class="mapwrap book"><header><h1>ألبوم المستكشف</h1><span>${n} من ${world.critters.length} كائن</span><button type="button" class="round" data-x data-first aria-label="رجوع">✕</button></header>${REGIONS.map((r) => `<section><h2>${r.name}</h2><div class="stickers">${by(r.id).map((c) => (save.got[c.id] ? `<div class="stk on">${icon(c.e)}<b>${c.name}</b><p>${c.fact}</p></div>` : '<div class="stk"><i>؟</i><b>لم تقابله بعد</b></div>')).join('')}${r.lessons.filter((l) => save.done[l]).map((l) => `<div class="stk idea-c">${icon(STATIONS[l].icon)}<b>${esc(lessons[l].title)}</b><p>${esc(lessons[l].idea)}</p></div>`).join('')}</div></section>`).join('')}</div>`); $('[data-x]', ui).onclick = back;
  }
  function camp() { show(`<div class="paper"><h1>${save.final ? 'شجرة المعرفة' : 'مخيم المستكشف'}</h1><p>كل قطرة ندى تزرع زهرة حول المخيم.</p><p class="idea">💧 ${ar(save.dew)} قطرة، و${ar(Math.min(72, Math.floor(save.dew / 5)))} زهرة</p><div class="piece">${pieces()}</div><button type="button" class="go" data-first data-x>إلى الغابة</button></div>`); $('[data-x]', ui).onclick = back; }
  function finale() {
    save.final = true; pickQuest(); save.dew += 50; world.reveal(); store(); A.big();
    show(`<div class="paper"><div class="big-pic glow">${icon('🌟')}</div><h1>وجدت الكنز!</h1><p class="idea">الكنز بذرة ذهبية. زرعتها، فكبرت من كل الأسرار التي اكتشفتها بنفسك.</p><p>${allL.length} سراً، و${world.critters.filter((c) => save.got[c.id]).length} كائناً، و8 أصدقاء.</p><div class="piece">${pieces()}</div><button type="button" class="go" data-first data-x>شوف شجرة المعرفة</button></div>`); $('[data-x]', ui).onclick = () => { back(); world.burst(CAMP.x, CAMP.y - 120, '#ffd34d', 120); };
  }

  /* ---------- choosing the player ---------- */
  const faces = {}; const myFace = () => { const k = `${save.me}|${capeColor()}`; return faces[k] = faces[k] || FP.face(save.me, 116, capeColor()); };
  /** Six players that turn slowly, so the child sees all sides. A tap chooses; nothing found is lost by changing. */
  function choose(done) {
    let raf = 0; let pick = save.me || ''; let t0 = 0;
    show(`<div class="paper who"><h1>هتلعب بمين؟</h1><div class="who-row">${FP.KINDS.map(([k, name]) => `<section><h2>${name}</h2><div>${FP.LIST.filter((p) => p.kind === k).map((p) => `<button type="button" class="who-card" data-p="${p.id}" aria-pressed="${p.id === pick}"><canvas width="240" height="280"></canvas><b>${p.name}</b></button>`).join('')}</div></section>`).join('')}</div><button type="button" class="go" data-ok ${pick ? '' : 'disabled'}>يلا نمشي!</button></div>`);
    const cards = [...ui.querySelectorAll('.who-card')]; const f = cards.find((c) => c.dataset.p === pick) || cards[0]; f.focus({ preventScroll: true });
    const loop = (n) => { if (!cards[0].isConnected) return; raf = requestAnimationFrame(loop); t0 = t0 || n; const t = (n - t0) / 1000; cards.forEach((c, i) => { const on = c.dataset.p === pick; const cv = $('canvas', c); const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 240, 280); g.setTransform(2.05, 0, 0, 2.05, 120, 262); g.fillStyle = 'rgba(40,30,10,.2)'; g.beginPath(); g.ellipse(0, 0, 26, 7, 0, 0, Math.PI * 2); g.fill(); FP.draw(g, c.dataset.p, { yaw: Main.calm ? 0.3 : on ? t * 1.5 : Math.sin(t * 0.8 + i) * 0.6, step: t * 9, walk: on && !Main.calm ? 1 : 0, t: t + i * 0.7, cape: capeColor() }); }); if (Main.calm) cancelAnimationFrame(raf); };
    raf = requestAnimationFrame(loop);
    ui.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; A.wake(); if (b.dataset.p) { pick = b.dataset.p; A.card(FP.LIST.findIndex((p) => p.id === pick) + 3); cards.forEach((c) => c.setAttribute('aria-pressed', c === b)); $('[data-ok]', ui).disabled = false; return; } if ('ok' in b.dataset && pick) { cancelAnimationFrame(raf); save.me = pick; A.right(); store(); done(); } };
  }

  /* ---------- start ---------- */
  function title() {
    const began = Object.keys(save.done).length || save.seen; show(`<div class="title"><h1>غابة الأسرار</h1><p>الضباب غطّى الغابة، وخريطة الكنز اتقطعت 8 قطع. امشِ، ودوّر، وجرّب.</p><button type="button" class="go huge" data-first data-go>${began ? 'كمّل الرحلة' : 'ابدأ المغامرة'}</button><p class="soft">اسحب إصبعك أو استعمل الأسهم</p></div>`, 'cover');
    $('[data-go]', ui).onclick = () => { A.wake(); A.music(true); const go = () => { back(); if (!began) toast(icon('🐦'), 'أنا الهدهد!', 'اتبعني إلى أول علامة. وابحث في الشجيرات التي تهتز.', 7000); }; if (FP.get(save.me)) go(); else choose(go); };
  }
  async function boot() {
    await window.KeepersArt.load(map.cape()); await Art.build(REGIONS);
    world = Main.world = new W($('#world'), save, {
      part: (b) => { A.right(); const n = world.countParts(b.l); if (!save.done[b.l] && world.quest !== b.l && n === 1) { world.quest = b.l; world.goal = null; } paintHud(); toast(icon(b.e), `وجدت: ${b.name}`, n === 3 ? 'كل الأدوات معك! ارجع للحجر المضيء.' : `باقي ${3 - n} لتجربة «${esc(lessons[b.l].title)}».`); store(); },
      dew: () => { save.dew++; A.star(); const s = $('.info span', hud); if (s) s.textContent = `💧 ${ar(save.dew)}`; }, critter: (c) => { A.power(); toast(icon(c.e), `قابلت: ${c.name}`, c.fact, 7000); store(); },
      chest: (c) => { A.big(); const w = window.EduUI.shuffle(world.critters.filter((k) => !save.got[k.id] && k.id.startsWith(c.r.id)))[0]; toast(icon('🎁'), 'صندوق المستكشف!', w ? `فيه ندى، وورقة تقول: «${w.name}» يعيش قريباً من هنا.` : 'فيه ندى كثير لحديقة المخيم.', 6000); store(); },
      at: () => paintHud(), region: () => { if (!world.quest && !world.goal) pickQuest(); paintHud(); store(); }, hint: (k) => (k === 'mist' ? toast(icon('☁️'), 'ضباب كثيف', 'أيقظ شجرة أخرى لينفتح هذا الطريق.') : toast(icon('🌊'), 'النهر عميق', 'اعبر من الجسر الخشبي.'))
    });
    world.cape = capeColor(); const want = url.get('lesson'); pickQuest(); if (want && STATIONS[want] && !save.done[want] && world.open.has(regOf(want).id)) { world.quest = want; world.goal = null; } world.look(); requestAnimationFrame((n) => world.frame(n)); title(); setInterval(() => { if (!world.paused) store(); }, 8000); window.addEventListener('pagehide', store); Main.ready = true;
  }
  window.Score.start('forest', 'غابة الأسرار', 'science');
  boot().catch((e) => { ui.className = 'cover'; ui.innerHTML = '<div class="title"><h1>غابة الأسرار</h1><p>حصلت مشكلة في فتح الغابة. أعد فتح الصفحة.</p></div>'; console.error(e); });
})();
