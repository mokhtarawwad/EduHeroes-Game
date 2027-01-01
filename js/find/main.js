/**
 * Listen and Find: the child hears a word, a riddle or an English word and touches the thing in a paper picture.
 * A wrong touch is never called wrong: the thing hops and says its own name, and the help grows. No clock, nothing to lose.
 * Puppet, paper and hop follow Papermorph's listen-and-find (MIT, see vendor/papermorph).
 */
(function () {
  const { SCENES, MODES, ask, name, DONE } = window.FindData; const V = window.KeepersVoice; const S = window.KeepersSound; const $ = (q) => document.querySelector(q);
  const stage = $('#stage'); const KEY = 'eduheroes_find'; const still = matchMedia('(prefers-reduced-motion: reduce)').matches; const ar = (n) => n.toLocaleString('ar-EG');
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  let st = { mode: 'word', scene: 0, found: {} }; try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* first visit */ }
  if (!MODES[st.mode]) st.mode = 'word'; if (!SCENES[st.scene]) st.scene = 0;
  const EN = (m = st.mode) => m === 'english' || m === 'clue'; const grade = window.Hunt && window.Hunt.grade() === 'G4' ? 'G4' : 'G1'; let show = grade; const fits = (s, m = st.mode) => s.modes.includes(m) && (!s.grade || s.grade === show); const cheer = () => { const l = window.WordBank.cheers; return l[Math.floor(Math.random() * l.length)]; };
  if (window.Score.focus === 'english' && !EN()) st.mode = 'english'; else if (window.Score.focus === 'arabic' && EN()) st.mode = 'word'; if (!fits(SCENES[st.scene])) st.scene = SCENES.findIndex((s) => fits(s));
  const save = () => localStorage.setItem(KEY, JSON.stringify(st)); const k = () => `${st.mode}|${SCENES[st.scene].id}`; const got = (key = k()) => st.found[key] || (st.found[key] = []);
  let things = []; let kid = null; let target = null; let misses = 0; let talking = false; let busy = false; let quiet = 0; let cheerTo = 0; let shape = ''; let turn = 0; let playing = false;

  /* ---------- the picture ---------- */
  const hill = (W, H, y, a, c) => `<g filter="url(#paper)"><path d="M-20 ${y}Q${W * .25} ${y - a} ${W * .5} ${y}T${W + 20} ${y - a * .3}V${H + 20}H-20z" fill="${c}"/></g>`;
  const wave = (W, y, h, c) => { let d = `M-20 ${y}`; for (let x = -20; x < W + 20; x += 80) d += `q20 -16 40 0t40 0`; return `<g filter="url(#paper)"><path d="${d}V${y + h}H-20z" fill="${c}"/></g>`; };
  const sheet = (W, H, c) => `<rect x="-20" y="-20" width="${W + 40}" height="${H + 40}" fill="${c}"/>`;
  const BACK = {
    nile: (W, H) => { const y = H * .46; return sheet(W, H, '#bfe3ea') + hill(W, H, y - 40, 60, '#e7c98a') + hill(W, H, y, 34, '#8dbb62') + wave(W, y + 40, H * .2, '#5fb3cf') + wave(W, y + H * .16, H * .24, '#3f97bb') + wave(W, y + H * .28, H * .3, '#2f7fa6') + `<g filter="url(#paper)"><path d="M-20 ${H - 110}Q${W * .4} ${H - 30} ${W + 20} ${H - 130}V${H + 20}H-20z" fill="#d9b06a"/></g>`; },
    garden: (W, H) => sheet(W, H, '#cfe9f2') + hill(W, H, H * .52, 70, '#b9d77a') + hill(W, H, H * .64, 50, '#93c25c') + hill(W, H, H * .82, 40, '#6fa648'),
    home: (W, H) => { const f = H * .72; const t = W > H ? [650, 575, 860] : [320, 700, 440]; return sheet(W, H, '#f0dcb4') + Array.from({ length: Math.ceil(W / 100) }, (_, i) => `<rect x="${i * 100}" y="0" width="50" height="${f}" fill="#ead2a2"/>`).join('') + `<g filter="url(#paper)"><rect x="-20" y="${f}" width="${W + 40}" height="${H - f + 20}" fill="#b9784a"/></g><g filter="url(#paper)"><rect x="-20" y="${f - 16}" width="${W + 40}" height="22" fill="#8f5732"/></g><g filter="url(#paper)"><rect x="${t[0]}" y="${t[1]}" width="${t[2]}" height="30" rx="8" fill="#7b4a22"/><rect x="${t[0] + 30}" y="${t[1] + 28}" width="26" height="150" fill="#6b3f1c"/><rect x="${t[0] + t[2] - 56}" y="${t[1] + 28}" width="26" height="150" fill="#6b3f1c"/></g>`; },
    room: (W, H) => sheet(W, H, '#f6e3c0') + Array.from({ length: Math.ceil(W / 120) }, (_, i) => `<rect x="${i * 120}" y="0" width="60" height="${H * .84}" fill="#f1d9ae"/>`).join('') + hill(W, H, H * .86, 0, '#c58a5a'),
    grass: (W, H) => sheet(W, H, '#d3eef5') + hill(W, H, H * .4, 60, '#c6e08d') + hill(W, H, H * .62, 50, '#a4cf6c') + hill(W, H, H * .84, 40, '#82b755'),
    sea: (W, H) => sheet(W, H, '#c9ecf5') + wave(W, H * .3, H * .3, '#8fd3e6') + wave(W, H * .5, H * .3, '#67bcd8') + wave(W, H * .7, H * .3, '#4aa5c6') + hill(W, H, H * .92, 20, '#ecd398'),
    city: (W, H) => sheet(W, H, '#d6e9f5') + Array.from({ length: 9 }, (_, i) => `<rect x="${i * W / 9}" y="${H * (.3 + (i * 37 % 5) * .05)}" width="${W / 9 - 8}" height="${H}" fill="${['#c5d3e0', '#dcc9b4', '#bcd2c6'][i % 3]}"/>`).join('') + hill(W, H, H * .86, 0, '#8f9aa3'),
    sand: (W, H) => sheet(W, H, '#cfe9f2') + hill(W, H, H * .38, 70, '#f3dca6') + hill(W, H, H * .6, 60, '#e9c985') + hill(W, H, H * .84, 40, '#dbb267'),
    sky: (W, H) => sheet(W, H, '#23315c') + Array.from({ length: 46 }, (_, i) => `<circle cx="${(i * 197) % W}" cy="${(i * 113) % (H * .7)}" r="${2 + (i % 3)}" fill="#f6e9b8" opacity=".75"/>`).join('') + hill(W, H, H * .74, 60, '#324a52') + hill(W, H, H * .86, 40, '#22383d')
  };
  const LOOK = { sx: 54, sy: -146, hipX: 18, legW: 26, shoe: 20, body: 'M-44,-166 C-64,-150 -68,-78 -62,-50 Q-30,-36 0,-36 Q30,-36 62,-50 C68,-78 64,-150 44,-166 Z', head: [0, -246, 92, 86], neck: -158, eyes: [27, -248, 22, 26], mouth: [0, -192], cheeks: [58, -206], slide: 24, glasses: 0,
    hair: ['#2a1f1a', 'M-94,-240 C-104,-330 -56,-346 0,-346 C56,-346 104,-330 94,-240 C84,-282 60,-298 26,-300 Q-10,-300 -34,-288 Q-74,-280 -94,-240 Z'] };

  function build() {
    const box = stage.getBoundingClientRect(); const up = box.height > box.width; const [W, H] = up ? [900, 1300] : [1600, 900]; const s = SCENES[st.scene];
    shape = up ? 'up' : 'wide'; stage.setAttribute('viewBox', `0 0 ${W} ${H}`); stage.setAttribute('aria-label', s.name); stage.replaceChildren(); stage.style.background = { nile: '#2f7fa6', garden: '#6fa648', home: '#b9784a', sky: '#23315c', room: '#c58a5a', grass: '#82b755', sea: '#4aa5c6', city: '#8f9aa3', sand: '#dbb267' }[s.back || s.id];
    const back = mk('g', {}, stage); back.innerHTML = BACK[s.back || s.id](W, H); bakeAll(back);
    things = s.things.map((t, i) => {
      const [x, y, size] = up ? t.up : t.at; const g = mk('g', { transform: `translate(${x} ${y})`, class: 'thing', role: 'button', tabindex: 0, 'aria-label': name(t, st.mode), 'data-id': t.id }, stage);
      const hop = mk('g', { class: 'hop' }, g); const art = mk('g', { transform: `scale(${size / 100}) translate(-50 -50)` }, hop); art.innerHTML = s.grade ? t.svg : `<g filter="url(#paper)">${t.svg}</g>`; if (!s.grade) bakeAll(art);
      const hit = Math.max(150, size) + 10; mk('rect', { x: -hit / 2, y: -hit / 2, width: hit, height: hit, rx: 30, class: 'hit' }, g);
      return { t, g, hop, art, x, y, size, i };
    });
    /* smaller things lie on top, so a big tree never swallows a tap meant for a bird */
    things.slice().sort((a, b) => b.size - a.size).forEach((o) => stage.appendChild(o.g));
    const holder = mk('g', { 'pointer-events': 'none' }, stage); kid = spKid(holder, LOOK, { coat: '#d8402f', stripe: '#f7ce46', pants: '#2f5f7a', skin: '#e9b98d' }); kid.at = up ? s.kidUp : s.kid; pose(0);
  }

  /** The storyteller lives: breathes, blinks, talks with the voice, and after a miss looks towards the thing. */
  function pose(f) {
    if (!kid) return; const q = f / FPS; const [x, y, s] = kid.at; const happy = performance.now() < cheerTo; const o = target && misses ? things.find((a) => a.t.id === target.id) : null;
    const dx = o ? (o.x - x) / 900 : 0; const dy = o ? (o.y - (y - 250 * s)) / 700 : 0; const wag = Math.sin(q * 9) * 14;
    kid.pose({ x, y, s, bob: still ? 0 : Math.sin(q * 2) * 2 - (happy ? Math.abs(Math.sin(q * 8)) * 22 : 0), mouth: talking ? ['D', 'B', 'C', 'A', 'E', 'C'][(f >> 1) % 6] : happy ? 'grin' : 'smile', shut: !talking && q % 4 > 3.85, look: o ? Math.max(-.8, Math.min(.8, dx)) : .15, eyeX: o ? Math.max(-1, Math.min(1, dx * 1.6)) : 0, eyeY: o ? Math.max(-1, Math.min(1, dy)) : 0,
      armR: happy ? 120 + wag : o && !talking ? 62 : 6, armL: happy ? 120 - wag : 4, headR: talking && !still ? Math.sin(q * 5) * 3 : 0 }, f);
    if (!still) things.forEach((a) => { const w = Math.sin(q * 1.5 + a.i * 1.7); const m = { kite: [w * 16, w * 5, w * 6], boat: [w * 12, 0, w * 3], fish: [w * 26, 0, 0], butterfly: [w * 14, Math.sin(q * 5) * 7, w * 6], cloud: [w * 14, 0, 0], rocket: [0, w * 9, 0], duck: [w * 14, 0, w * 3], star: [0, 0, w * 7], lotus: [0, w * 4, 0], lantern: [0, 0, w * 5] }[a.t.id]; if (m) tf(a.hop, `translate(${m[0].toFixed(1)} ${m[1].toFixed(1)}) rotate(${m[2].toFixed(1)})`); });
  }
  let last = -1; const loop = (t) => { const f = Math.floor(t / 1000 * FPS); if (f !== last && !document.hidden) { last = f; pose(f); if (playing && target && !busy && !talking && f % FPS === 0 && ++quiet % 14 === 0) help(1); } requestAnimationFrame(loop); };

  /* ---------- play ---------- */
  const say = async (...l) => { const me = ++turn; talking = l.some((x) => V.path(x)) && localStorage.getItem('eduheroes_muted') !== 'true'; await V.say(...l); if (me === turn) talking = false; return me === turn; };
  const act = (o, c) => { o.g.classList.remove('jump', 'shake'); void o.g.getBoundingClientRect(); o.g.classList.add(c); };
  const word = (o) => { document.querySelectorAll('.word').forEach((w) => w.remove()); const vb = stage.viewBox.baseVal; const under = o.y + o.size / 2 + 60 < vb.height; const g = mk('g', { class: 'word', transform: `translate(${Math.max(170, Math.min(vb.width - 170, o.x))} ${under ? o.y + o.size / 2 + 30 : o.y - o.size / 2 - 26})` }, stage); const txt = name(o.t, st.mode); const w = Math.max(150, txt.length * 29 + 50); mk('rect', { x: -w / 2, y: -38, width: w, height: 76, rx: 14 }, g); const e = mk('text', { y: 17, 'text-anchor': 'middle' }, g); e.textContent = txt; setTimeout(() => g.remove(), 2600); };
  const help = (level) => { const o = things.find((a) => a.t.id === (target || {}).id); if (!o) return; act(o, 'shake'); if (level > 1) o.g.classList.add('lit'); };
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

  function hud() {
    const s = SCENES[st.scene]; const f = got(); $('#ask').textContent = target ? ask(target, st.mode) : ''; $('#ask').dir = EN() ? 'ltr' : 'rtl'; $('#place').textContent = `${s.name}، ${ar(f.length)} من ${ar(s.things.length)}`;
    $('#album').innerHTML = s.things.map((t) => `<li class="${f.includes(t.id) ? 'on' : ''}"><svg viewBox="-4 -4 108 108" aria-hidden="true">${t.svg}</svg><span class="sr">${f.includes(t.id) ? esc(t.ar) : 'لسه'}</span></li>`).join('');
  }
  function next() {
    const left = SCENES[st.scene].things.filter((t) => !got().includes(t.id)); if (!left.length) return finish();
    target = left[Math.floor(Math.random() * left.length)]; misses = 0; quiet = 0; things.forEach((o) => o.g.classList.remove('lit')); ask(target, st.mode, true); hud(); say(ask(target, st.mode));
  }
  async function touch(o) {
    if (!playing || busy || !target) return; S.wake(); quiet = 0; act(o, 'jump'); word(o);
    if (o.t.id !== target.id) { misses++; S.card(misses % 4); if (misses > 1) setTimeout(() => help(misses > 2 ? 2 : 1), 500); say(name(o.t, st.mode)); return; }
    busy = true; window.Score.add(EN() ? 'english' : 'arabic', misses ? 0 : 1); const t = target; got().push(t.id); save(); S.right(); window.Cheer.show({ first: !misses, lang: EN() ? 'en' : 'ar' }); cheerTo = performance.now() + 1500; spark(o); hud(); $('#ask').textContent = st.mode === 'riddle' ? t.why : EN() ? `${t.en} = ${t.ar}` : name(t, st.mode);
    const n = playing; await Promise.all([say(...(st.mode === 'riddle' ? [t.ar, t.why] : [name(t, st.mode), ...(EN() && !misses ? [cheer()] : [])])), wait(st.mode === 'riddle' ? 3200 : 1700)]); if (n !== playing) return; busy = false; next();
  }
  function spark(o) { for (let i = 0; i < (still ? 0 : 12); i++) { const a = i / 12 * Math.PI * 2; const p = mk('path', { d: 'M0-16l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z', class: 'spark', transform: `translate(${o.x} ${o.y})`, style: `--dx:${Math.cos(a) * 190}px;--dy:${Math.sin(a) * 190}px` }, stage); const inner = mk('g', {}, stage); inner.setAttribute('transform', `translate(${o.x} ${o.y})`); p.removeAttribute('transform'); inner.appendChild(p); setTimeout(() => inner.remove(), 900); } }
  function finish() {
    target = null; playing = false; if (window.Hunt) window.Hunt.played('find'); cheerTo = performance.now() + 5000; S.big(); hud(); say(EN() ? window.WordBank.lines[2] : DONE); const more = SCENES.findIndex((s, i) => i !== st.scene && fits(s) && got(`${st.mode}|${s.id}`).length < s.things.length);
    panel(`<h1>لقيت كل الحاجات!</h1><p>${SCENES[st.scene].name}: ${ar(SCENES[st.scene].things.length)} حاجات في الألبوم.</p>${more >= 0 ? `<button type="button" class="go" data-scene="${more}">يلا على «${SCENES[more].name}»</button>` : '<p>خلّصت كل الصور في اللعبة دي. جرّب نوع تاني!</p>'}<div class="row"><button type="button" data-again>العب الصورة دي تاني</button><button type="button" data-home>كل الصور</button></div>`); window.Score.finish(document.querySelector('#panel').firstElementChild, EN() ? 'english' : 'arabic');
  }
  const panel = (h) => { $('#panel').innerHTML = `<div class="card">${h}</div>`; $('#panel').hidden = false; const b = $('#panel .go') || $('#panel button'); if (b) b.focus(); };
  function start(i) { V.stop(); st.scene = i; save(); target = null; busy = false; build(); $('#panel').hidden = true; playing = {}; next(); }
  function home() {
    V.stop(); turn++; talking = false; playing = false; busy = false; target = null; hud();
    panel(`<h1>اسمع ودوّر</h1><div class="modes" role="group" aria-label="نوع اللعبة">${Object.entries(MODES).map(([m, x]) => `<button type="button" data-mode="${m}" aria-pressed="${m === st.mode}">${x.name}</button>`).join('')}</div><p>${MODES[st.mode].tip}</p>
      ${EN() || st.mode === 'word' ? `<div class="modes" role="group" aria-label="الكلمات">${[['G1', 'كلمات أولى'], ['G4', 'كلمات رابعة']].map(([g, n]) => `<button type="button" data-show="${g}" aria-pressed="${g === show}">${n}</button>`).join('')}</div>` : ''}
      <div class="scenes">${SCENES.map((s, i) => { if (!fits(s)) return ''; const n = got(`${st.mode}|${s.id}`).length; return `<button type="button" class="scene-b s-${s.back || s.id}" data-scene="${i}"><svg viewBox="0 0 100 100" aria-hidden="true">${s.things[1].svg}</svg><b>${s.name}</b>${s.en ? `<small dir="ltr">${s.en}</small>` : ''}<small>${n === s.things.length ? 'كاملة ⭐' : `${ar(n)} من ${ar(s.things.length)}`}</small></button>`; }).join('')}</div><div class="row"><a href="crossword.html">🔤 كلمات متقاطعة</a><a href="map.html">جزيرة الكنز</a></div>`);
  }
  $('#panel').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; S.wake(); const d = b.dataset; if (d.show) { show = d.show; home(); } else if (d.mode) { st.mode = d.mode; if (!fits(SCENES[st.scene])) { st.scene = SCENES.findIndex((s) => fits(s)); build(); } save(); home(); say(MODES[st.mode].tip); } else if (d.scene !== undefined) { const i = Number(d.scene); if (got(`${st.mode}|${SCENES[i].id}`).length >= SCENES[i].things.length) st.found[`${st.mode}|${SCENES[i].id}`] = []; start(i); } else if (d.again !== undefined) { st.found[k()] = []; start(st.scene); } else home(); };
  stage.addEventListener('click', (e) => { const g = e.target.closest('.thing'); if (g) touch(things.find((o) => o.g === g)); });
  stage.addEventListener('keydown', (e) => { const g = e.target.closest('.thing'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); touch(things.find((o) => o.g === g)); } });
  $('#again').onclick = () => { S.wake(); if (target && !busy) { quiet = 0; say(ask(target, st.mode)); } }; $('#home').onclick = home;
  addEventListener('resize', () => { const b = stage.getBoundingClientRect(); if ((b.height > b.width ? 'up' : 'wide') !== shape) build(); });
  window.FindGame = { get target() { return target && target.id; }, get busy() { return busy; }, touch: (id) => touch(things.find((o) => o.t.id === id)), get misses() { return misses; } };
  build(); home(); requestAnimationFrame(loop); window.Score.start('find', 'اسمع ودوّر', EN() ? 'english' : 'arabic');
})();
