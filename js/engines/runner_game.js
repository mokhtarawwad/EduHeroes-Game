/**
 * EduHeroes Game 8 — سباق الأبطال (runner_game.js)
 * A three-lane 3D runner on a road by the Nile. The hero runs, collects coins and jumps hurdles,
 * then stops in front of three gates and the child picks the one with the right answer.
 * There is no countdown: the gates wait. Word and number order items use one row of gates per step.
 * Original models made of simple shapes; needs only lib/three.min.js (offline).
 */
(function (window) {
  'use strict';

  const LANE = 2.6;
  const COLORS = [0x0369a1, 0xb45309, 0x7e22ce];
  const CSS = ['#0369a1', '#b45309', '#7e22ce'];
  const calm = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = (a, b) => a + Math.random() * (b - a);

  // One WebGL renderer for the whole session: browsers allow only a few.
  let renderer = null;
  // 3D drawing can be switched off in the browser, or stop in the middle of a game. Then js/engines/runner_flat.js draws the same race.
  let active = null; let lost = 0;
  function getRenderer() {
    if (renderer && !renderer.getContext().isContextLost()) return renderer;
    if (lost > 1) throw new Error('3D drawing is not available');
    renderer = new window.THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = window.THREE.PCFSoftShadowMap;
    renderer.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost++; renderer = null; if (active) active.goFlat(); });
    return renderer;
  }

  function tone(from, to, time, type = 'sine', volume = 0.12, delay = 0) {
    const s = window.soundSynth;
    if (!s || s.isMuted || localStorage.getItem('eduheroes_muted') === 'true') return;
    s.ensureContext();
    if (!s.ctx) return;
    const t = s.ctx.currentTime + delay;
    const o = s.ctx.createOscillator();
    const g = s.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + time);
    g.gain.setValueAtTime(volume, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + time);
    o.connect(g); g.connect(s.ctx.destination);
    o.start(t); o.stop(t + time);
  }

  class RunnerEngine {
    constructor(options = {}) {
      this.container = options.container;
      this.question = options.question || {};
      this.onComplete = options.onComplete || (() => {});
      this.onPlayAudio = options.onPlayAudio || (() => {});
      this.mistakes = 0;
      this.hintsUsed = 0;
      this.lane = 1;
      this.coins = 0;
      this.phase = 'run';
      this.level = window.Living.level('runner'); this.round = options.round || null; this.energy = 100; this.slide = 0; this.place = window.RacePlaces.list[window.RacePlaces.at()]; this.seg = window.RacePlaces.at() * 2;
    }

    /** The next question of the same run: the road, the coins, the energy and the hero stay. */
    next(q, round) {
      this.question = q; this.round = round || this.round; this.read(); const stage = this.stage; this.render(true); this.stage.replaceWith(stage); this.stage = stage;
      this.container.querySelector('.runner-coins b').textContent = this.coins; this.level = window.Living.level('runner'); this.showEnergy(); this.nextGates(true);
    }

    read() {
      const q = this.question;
      this.en = window.EduUI.isEnglish(q);
      this.steps = q.isSpelling ? [...q.optionsPool] : (q.sequence ? q.sequence.map(String) : [String(q.targetAnswer).trim()]);
      this.multi = this.steps.length > 1;
      // Grade 4 spells from memory; grade 1 may keep looking at the word.
      this.fromMemory = !!q.isSpelling && q.grade === 'G4';
      this.stepIndex = 0;
    }

    init() {
      if (!this.container) return;
      this.read();
      this.render();
      this.build3D();
      this.nextGates(true);
      this.bind();
      this.last = 0;
      const loop = (t) => {
        this.raf = requestAnimationFrame(loop);
        const dt = Math.min(0.05, (t - (this.last || t)) / 1000);
        this.last = t;
        if (!this.paused) this.update(dt);
      };
      this.raf = requestAnimationFrame(loop);
    }

    // ---------- page ----------
    render(again) {
      const q = this.question;
      const e = window.EduUI.esc;
      const en = this.en;
      const title = this.fromMemory ? (en ? 'Remember the word, then collect its letters' : 'احفظ الكلمة ثم اجمع حروفها بالترتيب') : q.prompt;
      this.container.innerHTML = `
        <div class="runner-root" dir="${en ? 'ltr' : 'rtl'}">
          <div class="runner-stage"></div>
          <div class="runner-top">
            <h3 class="game-question-title">${e(title)}</h3>
            <button type="button" id="btnRunnerAudio" class="runner-round" aria-label="${en ? 'Listen' : 'استمع'}">🔊</button>
          </div>
          <div class="runner-info"><button type="button" class="runner-place">📍 ${e(this.place.name)}</button>
            <span class="game-level">${en ? 'Level' : 'المستوى'} ${this.level.toLocaleString(en ? 'en-US' : 'ar-EG')}</span>${this.round && this.round.total > 1 ? `<span class="runner-at">🚩 ${this.round.at} / ${this.round.total}</span>` : ''}<span class="runner-energy" role="img" aria-label="${en ? 'Energy' : 'الطاقة'}"><i></i><b></b></span><span class="runner-coins" aria-label="${en ? 'Coins' : 'عملات'}">🪙 <b>0</b>${Number(localStorage.getItem('eduheroes_runner_best')) ? ` <small>🏅 ${localStorage.getItem('eduheroes_runner_best')}</small>` : ''}</span>
            ${this.multi ? `<span class="runner-progress" dir="${/[\u0600-\u06FF]/.test(this.steps.join('')) ? 'rtl' : 'ltr'}"></span>` : ''}
            ${this.fromMemory ? `<button type="button" id="btnRunnerPeek" class="runner-peek">👁 ${en ? 'Show the word' : 'أرني الكلمة'}</button>` : ''}
          </div>
          <div class="runner-visual">${window.EduVisual.draw(this.question)}</div>
          <div class="runner-flash" aria-live="polite"></div>
          <div class="runner-answers" dir="ltr" role="group" aria-label="${en ? 'Answers' : 'الإجابات'}"></div>
        </div>`;
      this.root = this.container.querySelector('.runner-root');
      this.stage = this.container.querySelector('.runner-stage');
      this.answersBox = this.container.querySelector('.runner-answers');
      this.flashBox = this.container.querySelector('.runner-flash');
      this.container.querySelector('.runner-place').onclick = () => this.places();
      this.container.querySelector('#btnRunnerAudio').onclick = () => this.onPlayAudio(this.fromMemory ? q.targetAnswer : q.prompt);
      const peek = this.container.querySelector('#btnRunnerPeek');
      if (peek) {
        peek.onclick = () => { this.hintsUsed++; this.flash(q.targetAnswer, 2500); };
        this.flash(q.targetAnswer, 3500);
      } else if (!again) {
        this.welcome(); setTimeout(() => { if (this.root && this.root.isConnected) this.flash(en ? 'Move: ⬅ ➡   Jump: ⬆   Duck: ⬇   Choose: Enter' : 'يمين وشمال: ➡ ⬅ نط: ⬆ انزل: ⬇ اختار: إنتر', 3000); }, 3200);
      }
      this.showProgress(); this.showEnergy();
    }

    /** The name of the place and one thing worth knowing about it. */
    welcome() { const R = window.RacePlaces; const q = this.place; const d = document.createElement('div'); d.className = 'runner-hello'; d.dir = 'rtl'; d.innerHTML = `<img src="${R.url(q.id, 0)}" alt=""><div><small>${q.group} ${(R.list.indexOf(q) % 10) + 1} / 10</small><b>${q.name}</b><p>${q.fact}</p></div>`; this.container.querySelector('.runner-root').appendChild(d); setTimeout(() => d.remove(), 3400); }

    /** The book of places: the child goes to any open one. The race waits. */
    places() {
      const R = window.RacePlaces; this.paused = true; const open = R.open(); const box = document.createElement('div'); box.className = 'runner-places'; box.dir = 'rtl'; const groups = [...new Set(R.list.map((x) => x.group))];
      box.innerHTML = `<div><header><b>🗺️ رحلة السباق: ${Math.min(open, R.list.length)} من ${R.list.length}</b><button type="button" data-x>كمّل السباق</button></header>${groups.map((g) => `<h4>${g}</h4><section>${R.list.map((x, i) => (x.group !== g ? '' : `<button type="button" data-i="${i}"${i >= open ? ' disabled' : ''}${x === this.place ? ' class="now"' : ''}><img src="${R.url(x.id, 0)}" alt="" loading="lazy"><span>${i >= open ? '🔒 ' : ''}${x.name}</span></button>`)).join('')}</section>`).join('')}</div>`;
      this.container.querySelector('.runner-root').appendChild(box); const shut = () => { box.remove(); this.paused = false; this.last = 0; }; box.onclick = (ev) => { const b = ev.target.closest('button'); if (!b && ev.target !== box) return; if (b && b.dataset.i !== undefined && Number(b.dataset.i) !== R.list.indexOf(this.place)) { R.go(Number(b.dataset.i)); if (window.eduHeroesApp && window.eduHeroesApp.station) window.eduHeroesApp.startStation('runner', true); else { const q = this.question; this.paused = false; window.GameRouter.currentEngine = null; this.destroy(); window.GameRouter.loadQuestion(q, 'runner'); } return; } shut(); }; box.querySelector('[data-x]').focus();
    }

    showEnergy() { const e = this.container.querySelector('.runner-energy'); if (!e) return; e.firstChild.style.width = `${this.energy}%`; e.lastChild.textContent = this.energy; e.classList.toggle('low', this.energy <= 40); }

    /** A knock takes 10. At zero the run goes back to the start of this question with full energy; nothing else is lost. */
    knock() {
      this.energy = Math.max(0, this.energy - 10); this.stumble = 0.6; this.speed *= 0.4; this.showEnergy(); tone(180, 110, 0.18, 'square', 0.05);
      if (this.energy > 0) return; this.energy = 100; this.showEnergy(); this.back = true; this.flash(this.en ? 'New energy! From the last gate.' : 'طاقة جديدة! نكمّل من آخر بوابة.', 2200);
    }

    flash(text, ms) {
      this.flashBox.textContent = text;
      this.flashBox.classList.add('on');
      clearTimeout(this.flashTimer);
      this.flashTimer = setTimeout(() => this.flashBox.classList.remove('on'), ms);
    }

    showProgress() {
      const el = this.container.querySelector('.runner-progress');
      if (!el) return;
      const done = this.steps.slice(0, this.stepIndex);
      const left = this.steps.length - done.length;
      el.textContent = done.join(this.question.isSpelling ? '' : ' ') + ' ' + '▫'.repeat(left);
    }

    bind() {
      this.onKey = (ev) => {
        if (/INPUT|TEXTAREA/.test((ev.target || {}).tagName || '')) return;
        if (this.paused) return;
        const k = ev.key; const b = (ev.target || {}).closest ? ev.target.closest('button, a') : null;
        if (k === 'Enter' && b && !this.answersBox.contains(b)) return;
        if (k === 'ArrowLeft') this.move(-1);
        else if (k === 'ArrowRight') this.move(1);
        else if (k === 'ArrowUp') this.up();
        else if (k === 'ArrowDown') this.duck();
        // Enter takes the answer the hero stands at, from anywhere on the road. No mouse is needed.
        else if (k === 'Enter') { if (!ev.repeat) this.choose(this.lane); }
        else return;
        ev.preventDefault();
      };
      window.addEventListener('keydown', this.onKey); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
      let start = null;
      this.stage.onpointerdown = (ev) => { start = { x: ev.clientX, y: ev.clientY }; };
      this.stage.onpointerup = (ev) => {
        if (!start) return;
        const dx = ev.clientX - start.x;
        const dy = ev.clientY - start.y;
        start = null;
        if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) { this.move(Math.sign(dx)); return; }
        if (dy < -30) { this.up(); return; }
        if (dy > 30) { this.duck(); return; }
        // A plain tap: pick the gate that was touched, or jump while running.
        if (this.phase === 'wait') {
          const box = this.stage.getBoundingClientRect();
          this.choose(Math.max(0, Math.min(2, Math.floor((ev.clientX - box.left) / box.width * 3))));
        } else this.jump();
      };
    }

    move(d) {
      if (this.phase === 'through' || this.phase === 'done') return;
      let next = this.lane + d;
      // In front of the gates, closed or missing gates are skipped.
      while (this.phase === 'wait' && this.gates[next] && !this.gates[next].open) next += d;
      if (next < 0 || next > 2 || (this.phase === 'wait' && !this.gates[next])) return;
      // From the road a wagon is too high to step on sideways: use the ramp or jump.
      if (this.phase !== 'wait' && this.floorAt(next) - this.y > 1) { this.stumble = 0.25; tone(170, 130, 0.08, 'square', 0.04); return; }
      this.lane = next;
      tone(320, 520, 0.09, 'triangle', 0.08);
      this.markLane();
    }

    up() { if (this.phase === 'wait') this.choose(this.lane); else this.jump(); }

    /** The height of the ground in a lane where the hero is: the road, a ramp, or the roof of a train. */
    floorAt(lane) { let f = 0; this.items.forEach((t) => { if (t.kind !== 'train' || t.lane !== lane) return; if (t.z >= 0 && t.z - t.len <= 0) f = t.h; else if (t.ramp && t.z < 0 && t.z > -3.4) f = t.h * (1 + t.z / 3.4); }); return f; }

    duck() { if (this.phase === 'done') return; if (this.y > this.floor + 0.05) this.vy = -15; this.slide = 0.75; tone(420, 200, 0.14, 'sine', 0.07); }

    jump() {
      if (this.y > this.floor + 0.05 || this.phase === 'done') return;
      this.slide = 0;
      this.vy = 9.5;
      this.y += 0.06;
      tone(260, 640, 0.18, 'sine', 0.1);
    }

    markLane() {
      this.answersBox.querySelectorAll('button').forEach((b) => b.classList.toggle('on', Number(b.dataset.lane) === this.lane));
    }

    // ---------- world ----------
    /** The road and everything on it bend down towards the horizon. */
    bend(m) {
      m.onBeforeCompile = (s) => {
        s.vertexShader = s.vertexShader.replace('#include <project_vertex>',
          '#include <project_vertex>\n mvPosition.y -= mvPosition.z * mvPosition.z * 0.0022;\n gl_Position = projectionMatrix * mvPosition;');
      };
      return m;
    }

    mat(color, extra) { return this.bend(new window.THREE.MeshLambertMaterial(Object.assign({ color }, extra || {}))); }
    shiny(color, extra) { return this.bend(new window.THREE.MeshPhongMaterial(Object.assign({ color, shininess: 60, specular: 0x666666 }, extra || {}))); }

    mesh(geo, color, x = 0, y = 0, z = 0, parent = null, extra = null) {
      const m = new window.THREE.Mesh(geo, this.mat(color, extra));
      m.position.set(x, y, z);
      if (parent) parent.add(m);
      return m;
    }

    /** Joins coloured parts into one shape, so a detailed palm or house costs one draw. */
    merge(parts) {
      const T = window.THREE; const pos = []; const nor = []; const col = []; const c = new T.Color(); const c2 = new T.Color();
      parts.forEach(({ geo, color, top, m }) => {
        const g = geo.index ? geo.toNonIndexed() : geo.clone();
        if (m) g.applyMatrix4(m);
        if (!g.attributes.normal || top === 'flat') g.computeVertexNormals();
        const p = g.attributes.position; g.computeBoundingBox(); const lo = g.boundingBox.min.y; const hi = g.boundingBox.max.y - lo || 1;
        for (let i = 0; i < p.count; i++) {
          pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i));
          c.setHex(color); if (typeof top === 'number') c.lerp(c2.setHex(top), (p.getY(i) - lo) / hi);
          col.push(c.r, c.g, c.b);
        }
        g.dispose();
      });
      const out = new T.BufferGeometry();
      out.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); out.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      return out;
    }

    /** A part for merge(): shape, colours, place, size and turn. */
    part(geo, color, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0, top = null) {
      const T = window.THREE; const m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(sx, sy, sz));
      return { geo, color, top, m };
    }

    solid(parts, shiny) { const T = window.THREE; const m = new T.Mesh(this.merge(parts), (shiny ? this.shiny : this.mat).call(this, 0xffffff, { vertexColors: true, side: T.DoubleSide })); m.castShadow = true; return m; }

    tex(w, h, paint, rx, ry) {
      const T = window.THREE; const c = window.Living.cv(w, h); paint(c.getContext('2d'), w, h);
      const t = new T.CanvasTexture(c); t.anisotropy = 8;
      if (rx) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); }
      return t;
    }

    build3D() {
      this.y = 0; this.vy = 0; this.floor = 0; this.time = 0; this.speed = 0; this.shake = 0; this.stumble = 0; this.magnet = 0;
      this.gates = []; this.items = []; this.scenery = []; this.sparks = []; this.alive = [];
      const T = window.THREE; const L = window.Living;
      this.group = null;
      active = this;
      if (!T) { this.goFlat(); return; }
      try { this.gl = getRenderer(); } catch (err) { lost = 2; this.goFlat(); return; }
      const scene = this.scene = new T.Scene();
      // Every third level is played at another hour: morning, golden evening, starry night.
      const hour = this.place.land.sky; this.hour = hour;
      const land = this.place.land; const H = { ...[
        { sky: ['#1f8fe0', '#7fd0f5', '#fff1cf'], fog: 0xe9eedd, hemi: [0xdff3ff, 0xf0c78a, 0.62], sun: [0xfff0cf, 0.78], sand: '#f0cd85', water: '#2a9fd4' },
        { sky: ['#54418f', '#e0697c', '#ffd58c'], fog: 0xf7bd8c, hemi: [0xffd9c9, 0xc98a5e, 0.58], sun: [0xffb066, 0.86], sand: '#eab36c', water: '#c46f7e' },
        { sky: ['#0a1240', '#2a3b80', '#7583c4'], fog: 0x4c5a96, hemi: [0xaebcff, 0x565b8c, 0.72], sun: [0xc9d6ff, 0.55], sand: '#9a94b0', water: '#2b4691' }
      ][hour], sand: land.sand, water: land.water };
      this.palette = H;
      scene.background = this.tex(1024, 512, (c, w, h) => {
        c.fillStyle = L.grad(c, 0, 0, 0, h * 0.62, ...H.sky); c.fillRect(0, 0, w, h);
        if (hour === 2) { const r = L.seeded(5); for (let i = 0; i < 170; i++) { c.fillStyle = `rgba(255,250,220,${0.3 + r() * 0.7})`; c.fillRect(r() * w, r() * h * 0.5, 1 + r() * 1.6, 1 + r() * 1.6); } }
        const x = w * 0.74; const y = h * (hour === 1 ? 0.4 : 0.17); c.fillStyle = L.glow(c, x, y, 230, hour === 2 ? 'rgba(220,228,255,.5)' : 'rgba(255,244,190,.9)', 'rgba(255,230,160,0)'); c.fillRect(0, 0, w, h); c.fillStyle = L.glow(c, x - 5, y - 5, 36, '#fffef2', hour === 2 ? '#dfe4f5' : '#ffd658'); c.beginPath(); c.arc(x, y, 29, 0, 7); c.fill();
        for (let i = 0; i < 7; i++) { const q = 0.32 + (i % 3) * 0.15; c.globalAlpha = hour === 2 ? 0.25 : 0.95; c.drawImage(L.cloud(i % 3, hour === 1 ? '#ffe3cf' : '#ffffff', hour === 1 ? '#c9788e' : '#b9cfe4'), (i * 163) % w - 50, h * (0.04 + (i * 0.083) % 0.26), 420 * q, 190 * q); } c.globalAlpha = 1;
      });
      scene.fog = new T.Fog(H.fog, 34, 96);
      this.camera = new T.PerspectiveCamera(62, 1, 0.1, 160);
      scene.add(new T.HemisphereLight(...H.hemi));
      const sun = this.sun = new T.DirectionalLight(...H.sun);
      sun.position.set(8, 15, 7); sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 22, bottom: -14, near: 1, far: 60 }); sun.shadow.bias = -0.002;
      sun.target.position.set(0, 0, -8); scene.add(sun, sun.target);

      // Ground: each strip has its own painted, moving surface.
      const strip = (w, x, y, map, shiny) => {
        const g = new T.PlaneGeometry(w, 130, 1, 60); g.rotateX(-Math.PI / 2);
        const m = new T.Mesh(g, (shiny ? this.shiny : this.mat).call(this, 0xffffff, { map })); m.position.set(x, y, -50); m.receiveShadow = !shiny; scene.add(m); return m;
      };
      const speck = (base, hi, lo) => (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { c.strokeStyle = i % 2 ? hi : lo; c.lineWidth = 5; c.globalAlpha = 0.35; const y = i / 26 * h; c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, y + Math.sin(x / w * Math.PI * 4 + i) * 5); c.stroke(); } c.globalAlpha = 1; L.grain(c, 0, 0, w, h, 0.22); };
      this.flow = [];
      const add = (w, x, y, per, paint, shiny) => { const t = this.tex(256, 256, paint, w / per, 130 / per); this.flow.push({ t, per }); return strip(w, x, y, t, shiny); };
      add(120, -4, -0.08, 9, speck(H.sand, '#fff0c4', '#b9803f'));
      add(26, 25, -0.05, 9, (c, w, h) => { c.fillStyle = H.water; c.fillRect(0, 0, w, h); for (let i = 0; i < 46; i++) { const x = (i * 97) % w; const y = (i * 61) % h; c.strokeStyle = i % 3 ? 'rgba(255,255,255,.42)' : 'rgba(10,50,90,.25)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 18, y - 7, x + 36, y); c.stroke(); } }, true);
      add(5.6, 9.6, -0.03, 4, (c, w, h) => { c.fillStyle = land.grass2; c.fillRect(0, 0, w, h); const r = L.seeded(8); for (let i = 0; i < 900; i++) { const x = r() * w; const y = r() * h; c.strokeStyle = r() < 0.5 ? 'rgba(200,255,120,.5)' : 'rgba(15,80,30,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + r() * 6 - 3, y - 9); c.stroke(); } });
      const road = LANE * 3 + 0.9;
      add(road, 0, 0, road, (c, w, h) => { const r = L.seeded(4); c.fillStyle = '#6d5a4d'; c.fillRect(0, 0, w, h); for (let y = 0, k = 0; y < h; y += 32, k++) for (let x = -(k % 2) * 16; x < w; x += 32) { const l = 60 + r() * 13; c.fillStyle = `hsl(${26 + r() * 12} 17% ${l}%)`; L.round(c, x + 1.5, y + 1.5, 29, 29, 6); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(x + 5, y + 3, 21, 2); c.fillStyle = 'rgba(40,20,10,.18)'; c.fillRect(x + 5, y + 27, 21, 2.5); } L.grain(c, 0, 0, w, h, 0.18); });
      [-1, 1].forEach((s) => add(0.5, s * (road / 2 + 0.2), 0.06, 1.6, (c, w, h) => { c.fillStyle = '#fff3d6'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8452f'; c.fillRect(0, 0, w, h / 2); L.grain(c, 0, 0, w, h, 0.16); }));

      // Golden studs mark the lanes and slide with the road, so speed can be seen.
      this.dashes = [];
      const dash = new T.BoxGeometry(0.13, 0.05, 1.5);
      for (let i = 0; i < 28; i++) this.dashes.push(this.mesh(dash, 0xffe9a8, (i % 2 ? 1 : -1) * LANE / 2, 0.03, -Math.floor(i / 2) * 6, scene, { emissive: 0x6b4a10 }));

      const shapes = this.shapes = {
        cone: new T.ConeGeometry(1, 1, 4), cyl: new T.CylinderGeometry(0.5, 0.65, 1, 12), pipe: new T.CylinderGeometry(0.5, 0.5, 1, 16),
        box: new T.BoxGeometry(1, 1, 1), ball: new T.SphereGeometry(0.5, 22, 16), dome: new T.SphereGeometry(0.5, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), ring: new T.TorusGeometry(0.5, 0.09, 10, 24), spike: new T.ConeGeometry(0.5, 1, 14)
      };
      const P = (g, ...a) => this.part(shapes[g], ...a);

      // The landmarks of the place stand on the horizon and pass by the road.
      const mark = (k, size) => { const im = window.RacePlaces.pic(this.place.id, k); const t = new T.Texture(im); const set = () => { t.needsUpdate = true; }; if (im.complete && im.naturalWidth) set(); else im.addEventListener('load', set); const g = new T.PlaneGeometry(size, size); const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.4, side: T.DoubleSide, fog: false })); m.position.y = size / 2; return m; };
      [[-30, -74, 30, 0], [-58, -80, 24, 1], [34, -78, 24, 1]].forEach(([x, z, size, k]) => { const m = mark(k, size); m.position.set(x, size / 2 - 0.4, z); scene.add(m); });

      // One palm shape: a curved, ringed trunk and arching leaves cut from a painted leaf.
      const leaf = new T.PlaneGeometry(1, 3.1, 4, 9); { const a = leaf.attributes.position; for (let i = 0; i < a.count; i++) { const k = (a.getY(i) + 1.55) / 3.1; const x = a.getX(i); const w = Math.sin(Math.min(1, k * 0.94 + 0.08) * Math.PI) * 0.9; a.setXYZ(i, x * w, Math.sin(k * 2.15) * 0.85 - Math.abs(x) * 0.42 * w, k * 2.5); } leaf.computeVertexNormals(); }
      const G = hour === 2 ? [0x1c4d3c, 0x3f8f68] : [0x23702f, 0x8fce4b];
      const palmGeo = this.merge([...Array.from({ length: 11 }, (_, i) => P('cyl', i % 2 ? 0x8b5a2d : 0xb27a42, Math.sin(i * 0.16) * 0.5, 0.2 + i * 0.36, 0, 0.46 - i * 0.016, 0.42, 0.46 - i * 0.016, 0, 0, -0.07)), ...Array.from({ length: 13 }, (_, i) => this.part(leaf, G[0], 0.48, 4.06 + (i % 3) * 0.1, 0, 1, 1, 1, (i % 3) * -0.2, i / 13 * Math.PI * 2, 0, G[1])), ...Array.from({ length: 6 }, (_, i) => P('ball', 0xa3401a, 0.48 + Math.cos(i) * 0.24, 3.84, Math.sin(i) * 0.24, 0.2, 0.25, 0.2))]);
      const palmMat = this.mat(0xffffff, { vertexColors: true, side: T.DoubleSide });
      const wood = land.tree; const palm = () => { if (wood !== 'palm') { const q = [P('cyl', 0x8b5a2d, 0, 1.2, 0, 0.5, 2.4, 0.5)]; if (wood === 'pine') for (let i = 0; i < 4; i++) q.push(P('cone', 0x2f7d46, 0, 2.4 + i * 1.05, 0, 1.9 - i * 0.4, 1.7, 1.9 - i * 0.4, 0, i, 0, 0x6fbf7a)); else [[0, 4.4, 0, 2.5], [1, 3.5, 0.4, 2], [-1, 3.6, -0.3, 2], [0.2, 3.5, 1, 1.9], [0, 3.6, -1, 1.9]].forEach(([x, y, z, s]) => q.push(P('ball', wood === 'pink' ? 0xf08ab2 : 0x3f8f42, x, y, z, s, s, s, 0, 0, 0, wood === 'pink' ? 0xffe3ee : 0xa4d86a))); const m = this.solid(q); m.scale.setScalar(rand(0.9, 1.25)); return m; } const m = new T.Mesh(palmGeo, palmMat); m.castShadow = true; m.scale.setScalar(rand(0.9, 1.25)); m.rotation.y = rand(0, 6); this.alive.push((t) => { m.rotation.z = Math.sin(t * 1.1 + m.position.x) * 0.025; }); return m; };

      // Houses have painted fronts: shutters, balconies, washing on the line.
      const front = (a, b, k) => this.tex(256, 256, (c, w, h) => {
        c.fillStyle = L.grad(c, 0, 0, 0, h, a, b); c.fillRect(0, 0, w, h); L.grain(c, 0, 0, w, h, 0.2);
        const win = (x, y) => { c.fillStyle = 'rgba(60,25,5,.3)'; L.round(c, x - 5, y - 2, 52, 62, 22); c.fill(); c.fillStyle = '#fff4d8'; L.round(c, x - 7, y - 7, 52, 62, 22); c.fill(); c.fillStyle = hour === 2 ? L.grad(c, x, y, x, y + 50, '#fff0a0', '#ffb648') : L.grad(c, x, y, x + 40, y + 50, '#a9e2fa', '#2a6d99'); L.round(c, x, y, 38, 50, 18); c.fill(); c.strokeStyle = '#7a4a24'; c.lineWidth = 4; c.beginPath(); c.moveTo(x + 19, y); c.lineTo(x + 19, y + 50); c.moveTo(x, y + 25); c.lineTo(x + 38, y + 25); c.stroke(); };
        for (const x of [26, 109, 192]) win(x, 28); win(26, 128); win(192, 128);
        c.fillStyle = '#fff4d8'; L.round(c, 98, 138, 60, 130, 28); c.fill(); c.fillStyle = L.grad(c, 100, 0, 160, 0, ['#1f7a6d', '#a5432a', '#2f5fa8'][k], '#3b1f10'); L.round(c, 105, 146, 46, 122, 22); c.fill(); c.fillStyle = '#f7ce46'; c.beginPath(); c.arc(141, 206, 4, 0, 7); c.fill();
        for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : ['#e0483e', '#2f7fc4', '#1f9a72'][k]; c.beginPath(); c.moveTo(84 + i * 11, 118); c.lineTo(95 + i * 11, 118); c.lineTo(95 + i * 11, 134); c.arc(89.5 + i * 11, 134, 5.5, 0, Math.PI); c.fill(); }
      });
      const fronts = [front('#ffb487', '#dd7a4e', 0), front('#ffe39a', '#e3a63f', 1), front('#a8e0ee', '#4f9fbe', 2), front('#ffc2cf', '#d9708c', 0), front('#fff1d2', '#d7b27a', 1)];
      const wallTex = fronts.map((m) => this.mat(0xffffff, { map: m }));
      let hs = 0;
      const house = () => {
        const g = new T.Group(); const h = [3.4, 5.4, 4.2][hs % 3]; const k = hs++ % 5;
        const b = new T.Mesh(shapes.box, wallTex[k]); b.scale.set(3.6, h, 3.6); b.position.y = h / 2; b.castShadow = true; g.add(b);
        const parts = [P('box', 0xfff3d6, 0, h + 0.1, 0, 3.9, 0.24, 3.9)]; for (let i = 0; i < 5; i++) parts.push(P('box', 0xfff3d6, 1.78, h + 0.4, -1.6 + i * 0.8, 0.24, 0.5, 0.4), P('box', 0xfff3d6, -1.6 + i * 0.8, h + 0.4, 1.78, 0.4, 0.5, 0.24));
        if (k === 1 || k === 4) parts.push(P('pipe', 0xffffff, 0, h + 0.5, 0, 2.2, 0.8, 2.2), P('dome', 0x2ba58c, 0, h + 0.85, 0, 2.5, 3.1, 2.5), P('ball', 0xf7c33c, 0, h + 2.5, 0, 0.26, 0.5, 0.26));
        else if (k === 2) parts.push(P('pipe', 0xb5652f, 0.7, h + 0.9, -0.7, 1, 1.3, 1), P('spike', 0xd8452f, 0.7, h + 1.9, -0.7, 1.4, 0.8, 1.4));
        else for (let i = 0; i < 4; i++) parts.push(P('box', [0xe0483e, 0xffffff, 0x3f8fd0, 0xf7c33c][i], -0.9 + i * 0.6, h + 0.85, 0.9, 0.46, 0.62, 0.04)), parts.push(P('box', 0x5a3a20, 0, h + 1.18, 0.9, 2.8, 0.04, 0.04));
        g.add(this.solid(parts)); return g;
      };
      const boat = () => {
        const sail = new T.BufferGeometry(); sail.setAttribute('position', new T.Float32BufferAttribute([0, 0.9, 1.9, 0, 6.4, -0.9, 0.7, 2, -1.2, 0, 0.9, 1.9, 0.7, 2, -1.2, 0, 1, -2], 3)); sail.computeVertexNormals();
        const m = this.solid([P('ball', 0x7a3b1a, 0, 0.35, 0, 1.7, 1.2, 5.2, 0, 0, 0, 0xc4733f), P('box', 0xf4d58a, 0, 0.75, 0, 1.3, 0.12, 4.2), P('cyl', 0x5c3518, 0, 2.6, 0.3, 0.16, 4.4, 0.16), { geo: sail, color: 0xfff6e0, top: 0xffffff, m: null }]);
        this.alive.push((t) => { m.rotation.z = Math.sin(t * 1.3 + m.position.x) * 0.05; m.position.y = Math.sin(t * 1.7 + m.position.x) * 0.1 - 0.1; }); return m;
      };
      const lamp = () => this.solid([P('cyl', 0x2f3b4a, 0, 1.5, 0, 0.16, 3, 0.16), P('box', 0x2f3b4a, 0, 3, 0, 0.5, 0.08, 0.5), P('ball', hour ? 0xffe27a : 0xfff6d8, 0, 3.35, 0, 0.46, 0.62, 0.46), P('spike', 0xb5852c, 0, 3.78, 0, 0.62, 0.36, 0.62)]);
      const camel = () => { const body = [P('ball', 0xc98d4e, 0, 1.75, 0, 1, 1, 2.1, 0, 0, 0, 0xe8b473), P('ball', 0xd9a05e, 0, 2.25, 0.1, 0.8, 0.95, 0.9), P('cyl', 0xd9a05e, 0, 2.1, -1.25, 0.4, 1.3, 0.4, -0.75), P('ball', 0xe0aa68, 0, 2.72, -1.8, 0.5, 0.46, 0.84), P('ball', 0x241a14, 0.2, 2.82, -1.9, 0.09, 0.11, 0.09), P('ball', 0x241a14, -0.2, 2.82, -1.9, 0.09, 0.11, 0.09), P('box', 0xc0392b, 0, 2.28, 0.15, 1.06, 0.5, 1), P('box', 0xf7c33c, 0, 2.06, 0.15, 1.1, 0.12, 1.04)]; [[-0.28, -0.7], [0.28, -0.7], [-0.28, 0.7], [0.28, 0.7]].forEach(([x, z]) => body.push(P('cyl', 0xb77f44, x, 0.7, z, 0.22, 1.4, 0.22))); const m = this.solid(body); this.alive.push((t) => { m.rotation.x = Math.sin(t * 1.5 + m.position.z * 0.01) * 0.03; }); m.rotation.y = 0.5; return m; };
      const bed = () => { const p = [P('box', 0xe9d2a4, 0, 0.18, 0, 1.2, 0.36, 3.4), P('box', 0x5b3a20, 0, 0.36, 0, 1, 0.06, 3.2)]; for (let i = 0; i < 16; i++) { const x = rand(-0.4, 0.4); const z = rand(-1.5, 1.5); const y = rand(0.55, 0.85); p.push(P('cyl', 0x3d9142, x, y - 0.2, z, 0.05, 0.5, 0.05), P('ball', [0xff4f8b, 0xffb020, 0xa66bff, 0xff6a4d, 0xffffff][i % 5], x, y, z, 0.3, 0.2, 0.3), P('ball', 0xffe14d, x, y + 0.07, z, 0.12, 0.12, 0.12)); } return this.solid(p); };
      for (let i = 0; i < 9; i++) { this.addScenery(palm(), i % 2 ? 7.8 : 10.8, -i * 11); this.addScenery(i % 2 ? lamp() : bed(), 5.4, -i * 11 - 5.5); }
      for (let i = 0; i < 9; i++) { const k = i % 4; this.addScenery(k === 3 ? (wood === 'palm' ? camel() : bed()) : k === 2 || this.place.group === 'دول العالم' ? palm() : house(), k === 3 ? -7.4 : k === 2 ? -6.7 : -8.6, -i * 11 - 4); if (k === 2) this.addScenery(palm(), -11, -i * 11 - 8); if (i % 2) this.addScenery(lamp(), -5.4, -i * 11 - 9.5); }
      for (let i = 0; i < 4; i++) { const g = new T.Group(); const m = mark(i % 2, 9); m.rotation.y = i % 2 ? -0.35 : 0.35; g.add(m); this.addScenery(g, i % 2 ? 13.4 : -13.6, -i * 24 - 16); }
      for (let i = 0; i < 3; i++) this.addScenery(boat(), 17 + i * 3, -i * 33 - 10);
      // Paper flags hang over the road.
      for (let i = 0; i < 3; i++) { const p = []; for (let k = 0; k < 15; k++) { const u = k / 14 * 2 - 1; const f = new T.CircleGeometry(0.34, 3, -Math.PI / 2); p.push(this.part(f, [0xe11d48, 0xf7c33c, 0x1f9a72, 0x2f7fc4, 0xffffff][k % 5], u * 5.3, 6.5 - (1 - u * u) * 0.9, 0)); } p.push(P('cyl', 0x7a4a24, -5.4, 3.3, 0, 0.16, 6.6, 0.16), P('cyl', 0x7a4a24, 5.4, 3.3, 0, 0.16, 6.6, 0.16)); this.addScenery(this.solid(p), 0, -i * 33 - 20); }
      // Birds cross the sky.
      this.birds = Array.from({ length: 6 }, (_, i) => { const g = new T.Group(); const w = [1, -1].map((s) => { const f = new T.BufferGeometry(); f.setAttribute('position', new T.Float32BufferAttribute([0, 0, -0.22, 0, 0, 0.22, s * 1.15, 0.12, 0.1], 3)); f.computeVertexNormals(); const m = this.mesh(f, 0xffffff, 0, 0, 0, g, { side: T.DoubleSide }); return m; }); g.position.set(-20 + i * 6, 11 + (i % 3) * 1.4, -34 - i * 2); scene.add(g); g.wings = w; return g; });

      const put = (geo, color, x, y, z, sx, sy, sz, parent) => { const m = this.mesh(geo, color, x, y, z, parent); m.scale.set(sx, sy, sz); m.castShadow = true; return m; };
      this.buildHero(put);
      this.coinGeo = new T.CylinderGeometry(0.44, 0.44, 0.12, 26);
      this.coinGeo.rotateX(Math.PI / 2);
      this.coinTex = this.tex(128, 128, (c) => { c.fillStyle = L.glow(c, 50, 42, 90, '#fff3a6', '#e79a0c'); c.fillRect(0, 0, 128, 128); c.strokeStyle = '#b56d06'; c.lineWidth = 6; c.beginPath(); c.arc(64, 64, 50, 0, 7); c.stroke(); c.fillStyle = '#b56d06'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5; const r = i % 2 ? 15 : 35; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.fill(); });

      this.stage.appendChild(this.gl.domElement);
      this.resize();
      if (window.ResizeObserver) { this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(this.stage); }
    }

    addScenery(obj, x, z) {
      obj.position.set(x, 0, z);
      this.scene.add(obj);
      this.scenery.push(obj);
    }

    buildHero(put) {
      const T = window.THREE;
      const s = this.shapes;
      const h = this.hero = new T.Group();
      const skin = 0xd99a6c;
      // Arms and legs bend at the elbow and the knee.
      const limb = (x, y, a, b, w, c1, c2, end) => {
        const g = new T.Group(); g.position.set(x, y, 0);
        put(s.ball, c1, 0, 0, 0, w * 1.25, w * 1.25, w * 1.25, g); put(s.pipe, c1, 0, -a / 2, 0, w, a, w, g);
        const low = g.low = new T.Group(); low.position.y = -a; g.add(low);
        put(s.ball, c2, 0, 0, 0, w, w, w, low); put(s.pipe, c2, 0, -b / 2, 0, w * 0.82, b, w * 0.82, low); end(low, -b); h.add(g); return g;
      };
      const shoe = (g, y) => { put(s.ball, 0xffffff, 0, y - 0.02, -0.08, 0.3, 0.24, 0.52, g); put(s.box, 0xe11d48, 0, y - 0.11, -0.08, 0.26, 0.06, 0.46, g); };
      const hand = (g, y) => put(s.ball, skin, 0, y - 0.04, 0, 0.21, 0.23, 0.21, g);
      this.legs = [-0.2, 0.2].map((x) => limb(x, 0.86, 0.38, 0.38, 0.27, 0x1b3f9c, skin, shoe));
      this.arms = [-0.45, 0.45].map((x) => limb(x, 1.5, 0.3, 0.28, 0.21, 0xffc61a, skin, hand));
      this.body = new T.Group(); this.body.position.y = 1.15; h.add(this.body);
      put(s.ball, 0xffc61a, 0, 0.06, 0, 0.86, 1.04, 0.62, this.body); put(s.pipe, 0x1b3f9c, 0, -0.3, 0, 0.72, 0.2, 0.54, this.body); put(s.pipe, 0xe11d48, 0, 0.48, 0, 0.42, 0.12, 0.4, this.body);
      this.head = new T.Group();
      this.head.position.y = 1.98;
      put(s.ball, skin, 0, 0, 0, 0.88, 0.88, 0.84, this.head);
      put(s.ball, 0x3b2314, 0, 0.13, 0.09, 0.97, 0.86, 0.88, this.head);
      for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; const m = put(s.spike, i % 2 ? 0x4a2d1a : 0x3b2314, Math.cos(a) * 0.24, 0.52, Math.sin(a) * 0.22 + 0.08, 0.3, 0.34, 0.3, this.head); m.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); }
      put(s.pipe, 0xe11d48, 0, 0.1, 0.07, 1.0, 0.13, 0.93, this.head);
      this.ties = [-1, 1].map((k) => { const m = put(s.box, 0xe11d48, k * 0.08, 0.02, 0.62, 0.12, 0.04, 0.5, this.head); m.rotation.y = k * 0.3; return m; });
      [-1, 1].forEach((k) => { put(s.ball, skin, k * 0.45, -0.04, 0, 0.17, 0.25, 0.17, this.head); put(s.ball, 0xffffff, k * 0.17, 0.02, -0.37, 0.2, 0.24, 0.12, this.head); put(s.ball, 0x20140c, k * 0.17, 0.02, -0.42, 0.1, 0.13, 0.08, this.head); });
      h.add(this.head);
      const g = new T.PlaneGeometry(1.05, 1.2, 8, 10);
      g.translate(0, -0.6, 0);
      { const a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setX(i, a.getX(i) * (0.72 - a.getY(i) * 0.38)); }
      this.capeBase = g.attributes.position.array.slice();
      const col = window.GameFX.capeColor(); const L = window.Living;
      const map = this.tex(256, 256, (c) => { c.fillStyle = L.grad(c, 0, 0, 0, 256, col, col); c.fillRect(0, 0, 256, 256); for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.16)'; c.fillRect(i * 38, 0, 19, 256); } c.strokeStyle = '#ffd34d'; c.lineWidth = 14; c.strokeRect(5, -20, 246, 270); c.fillStyle = '#ffd34d'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5; const r = i % 2 ? 26 : 60; c.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } c.fill(); });
      this.cape = this.mesh(g, 0xffffff, 0, 1.58, 0.3, h, { side: T.DoubleSide, map }); this.cape.castShadow = true;
      this.halo = this.mesh(s.ring, 0x6fd3ff, 0, 1.2, 0, h, { transparent: true, opacity: 0.8, emissive: 0x2f9fe0 }); this.halo.scale.setScalar(2.4); this.halo.visible = false;
      this.scene.add(h);
      const sh = new T.CircleGeometry(0.62, 20);
      sh.rotateX(-Math.PI / 2);
      this.shadow = this.mesh(sh, 0x000000, 0, 0.05, 0, this.scene, { transparent: true, opacity: 0.16, depthWrite: false });
    }

    /** Goes on with the plain drawing. Coins, gates and the question stay as they are. */
    goFlat() {
      if (this.flat || !this.stage || !window.RunnerFlat) return;
      if (this.gl && this.gl.domElement.parentNode) this.gl.domElement.remove();
      this.gl = null; this.flat = new window.RunnerFlat(this);
    }

    resize() {
      if (!this.gl || !this.stage) return;
      const w = this.stage.clientWidth || 640;
      const h = this.stage.clientHeight || 400;
      this.gl.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.narrow = w / h < 1;
      // On a phone the camera steps back so all three lanes fit.
      this.camera.fov = this.narrow ? 76 : 58;
      this.camera.updateProjectionMatrix();
    }

    signTexture(text, color) {
      const T = window.THREE;
      const c = document.createElement('canvas');
      c.width = 512; c.height = 300;
      const x = c.getContext('2d');
      const Lv = window.Living; x.fillStyle = Lv.grad(x, 0, 0, 0, 300, '#fffdf4', '#f6e2b4'); x.fillRect(0, 0, 512, 300); Lv.grain(x, 0, 0, 512, 300, 0.1);
      x.lineWidth = 26; x.strokeStyle = color; x.strokeRect(13, 13, 486, 274); x.lineWidth = 6; x.strokeStyle = '#ffd34d'; x.strokeRect(29, 29, 454, 242);
      x.fillStyle = '#0f172a'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.direction = /[\u0600-\u06FF]/.test(text) ? 'rtl' : 'ltr';
      const font = getComputedStyle(document.body).fontFamily;
      const words = text.split(' ');
      let lines = [text];
      let size = 150;
      const fits = () => { x.font = `800 ${size}px ${font}`; return Math.max(...lines.map((l) => x.measureText(l).width)) < 440 && lines.length * size * 1.15 < 250; };
      while (!fits() && size > 88) size -= 6;
      if (!fits() && words.length > 1) {
        const mid = Math.ceil(words.length / 2);
        lines = [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
        size = 110;
      }
      while (!fits() && size > 24) size -= 4;
      lines.forEach((l, i) => x.fillText(l, 256, 156 + (i - (lines.length - 1) / 2) * size * 1.15));
      const t = new T.CanvasTexture(c);
      t.anisotropy = 4;
      return t;
    }

    /** Puts the next row of gates far down the road, with coins and hurdles before the first row. */
    nextGates(first) {
      const right = this.steps[this.stepIndex];
      let texts;
      if (!this.multi) texts = window.EduUI.pickOptions(this.question, 3);
      else {
        // Wrong gates carry pieces of the same word or sentence.
        const others = [...new Set(this.question.optionsPool.map(String))].filter((o) => o !== right);
        const later = others.filter((o) => this.steps.indexOf(o, this.stepIndex) > -1);
        const pool = [...window.EduUI.shuffle(later), ...window.EduUI.shuffle(others.filter((o) => !later.includes(o)))];
        texts = window.EduUI.shuffle([right, ...pool.slice(0, 2)]);
      }
      this.clearGates();
      const at = this.round ? this.round.at : 1; const dist = first ? 62 + Math.min(40, (this.level - 1) * 4 + at * 2.5) + (this.met ? 0 : 26) : 26;
      this.gateZ = -dist;
      const lanes = texts.length === 3 ? [0, 1, 2] : (texts.length === 2 ? [0, 2] : [1]);
      this.gates = [null, null, null];
      texts.forEach((text, i) => { this.gates[lanes[i]] = { text, lane: lanes[i], right: text === right, open: true }; });
      this.gates.forEach((g) => g && this.buildGate(g));
      if (first) this.layTrack(dist);
      else for (let i = 0; i < 4; i++) this.addCoin(this.lane, -6 - i * 2.2, 0.9);
      this.answersBox.innerHTML = this.gates.map((g, i) => (g
        ? `<button type="button" data-lane="${i}" style="--c:${CSS[i]}" dir="auto">${window.EduUI.esc(g.text)}</button>` : '')).join('');
      this.answersBox.querySelectorAll('button').forEach((b) => { b.onclick = () => this.choose(Number(b.dataset.lane)); });
      this.phase = 'run';
      this.pending = null;
      this.markLane();
    }

    /** A temple gate: striped columns, a winged beam, a glowing curtain of light and torches. */
    buildGate(g) {
      if (!this.gl) return;
      const T = window.THREE; const s = this.shapes;
      const o = g.obj = new T.Group();
      const c = COLORS[g.lane];
      const P = (k, ...a) => this.part(s[k], ...a); const parts = [];
      [-1.1, 1.1].forEach((x) => { parts.push(P('box', 0xf0d49a, x, 0.14, 0, 0.62, 0.28, 0.62)); for (let i = 0; i < 6; i++) parts.push(P('pipe', i % 2 ? 0xf6e0ae : c, x, 0.5 + i * 0.42, 0, 0.4, 0.42, 0.4)); parts.push(P('cyl', 0x2ba58c, x, 2.96, 0, 0.62, 0.3, 0.62, Math.PI)); });
      parts.push(P('box', 0xf0d49a, 0, 4.76, 0, 2.9, 0.3, 0.6), P('box', c, 0, 4.98, 0, 3.1, 0.16, 0.7), P('ball', 0xffd34d, 0, 5.36, 0, 0.62, 0.62, 0.3));
      [-1, 1].forEach((k) => { for (let i = 0; i < 4; i++) parts.push(P('ball', i % 2 ? 0x2f8fc4 : 0x2ba58c, k * (0.5 + i * 0.26), 5.32 - i * 0.03, 0, 0.44, 0.3 - i * 0.04, 0.12, 0, 0, k * 0.25)); });
      o.add(this.solid(parts));
      g.door = this.mesh(s.box, c, 0, 1.6, 0, o, { transparent: true, opacity: 0.42, emissive: c, map: this.glowTex() }); g.door.scale.set(1.9, 3, 0.05);
      const sign = this.mesh(new T.PlaneGeometry(2.5, 1.48), 0xffffff, 0, 3.86, 0.32, o, { map: this.signTexture(g.text, CSS[g.lane]) });
      sign.material.emissive = new T.Color(0x4a4a4a);
      o.position.set((g.lane - 1) * LANE, 0, this.gateZ);
      this.scene.add(o);
    }

    glowTex() { return this.tex(64, 128, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 64, 128); for (let i = 0; i < 16; i++) { c.fillStyle = `rgba(0,0,0,${0.12 + (i % 3) * 0.12})`; c.fillRect(i * 4, 0, 2, 128); } }); }

    /** The road up to the gates: wagons with a ramp, tunnels, bars to duck under, hurdles, springs. The pieces take turns, so each stretch is different. */
    layTrack(dist) {
      const g1 = this.question.grade === 'G1'; const at = this.round ? this.round.at : 1; const end = -dist + 15; let z = this.met ? -13 : -38; this.met = true; /* time to read about the place first */ const any = () => Math.floor(Math.random() * 3); const line = (lane, from, n, y = 0.9, arch = 0) => { for (let i = 0; i < n; i++) this.addCoin(lane, from - i * 1.7, y + Math.sin((i + 0.5) / n * Math.PI) * arch); };
      const ROAD = ['hurdle', 'train', 'beam', 'tunnel', 'spring', 'trains', 'jar', 'beam', 'train', 'maze', 'hurdle', 'tunnel'];
      while (z > end + 6) {
        let k = ROAD[this.seg++ % ROAD.length]; const lane = any(); if (k === 'tunnel' && z - 24 < end) k = 'beam'; if (k === 'maze' && z - 26 < end) k = 'spring'; if (/train/.test(k) && z - 20 < end) k = 'hurdle'; if (g1 && at < 3 && k === 'trains') k = 'train';
        if (k === 'train' || k === 'trains') {
          const len = 11; this.addLong('train', lane, z - 3.4, len, true); for (let i = 0; i < 2; i++) this.addCoin(lane, z - i * 1.7, 1.2 + i * 0.9); line(lane, z - 4.6, 5, 2.9); const two = (lane + 1) % 3;
          if (k === 'trains') this.addLong('train', two, z - 3.4, len, false); else this.addThing(g1 ? 'hurdle' : 'beam', two, z - 8); if (this.seg % 2) this.addThing('magnet', (lane + 2) % 3, z - 6); z -= len + 9;
        } else if (k === 'tunnel') { this.addLong('tunnel', 1, z, 20); this.addThing('beam', lane, z - 6); line(lane, z - 4, 4, 0.9); this.addThing(g1 ? 'beam' : 'hurdle', (lane + 1) % 3, z - 14); line((lane + 2) % 3, z - 11, 5); z -= 25; }
        else if (k === 'maze') { // rows of boxes with one open lane that changes: a little maze to run through
          const rows = g1 ? 2 : Math.min(4, 2 + Math.floor(at / 5)); let free = lane; for (let i = 0; i < rows && z - 4 > end; i++) { const was = free; free = was === 1 ? (i % 2 ? 0 : 2) : 1; [0, 1, 2].forEach((l) => { if (l === free) line(l, z + 1, 3); else if (!g1 || l !== was) this.addLong('train', l, z, 2.6, false); else this.addThing('hurdle', l, z); }); z -= g1 ? 13 : 11; } }
        else if (k === 'spring') { this.addThing('spring', lane, z); line(lane, z - 1.5, 5, 1.8, 2.6); z -= 12; }
        else if (k === 'beam') { this.addThing('beam', lane, z - 2); line(lane, z, 4, 0.9); if (!g1 || at > 4) this.addThing('hurdle', (lane + 2) % 3, z - 2); z -= 10; }
        else { this.addThing(k === 'jar' && (this.level < 2 || g1) ? 'hurdle' : k, lane, z - 2.6); line(lane, z, 4, 0.9, 1.5); if (this.level > 4) this.addThing('hurdle', (lane + 1) % 3, z - 2.6); z -= 10; }
      }
    }

    /** Long things. z is the end that the hero reaches first. */
    addLong(kind, lane, z, len, ramp) {
      const it = { kind, lane, z, y: 0, len, ramp, h: 1.9, hue: this.seg % 3 };
      if (this.gl) {
        const P = (k, ...a) => this.part(this.shapes[k], ...a); const p = [];
        if (kind === 'train') {
          const c = [0xd8423a, 0x2f7fc4, 0x1f9a72][it.hue]; const n = len < 4 ? 1 : 2; const L2 = len / n; for (let i = 0; i < n; i++) { const m = -L2 * (i + 0.5); p.push(P('box', c, 0, 1.05, m, 2.1, 1.3, L2 - 0.25, 0, 0, 0), P('box', 0xfff3d6, 0, 1.82, m, 2.2, 0.16, L2 - 0.15), P('box', 0x3b4a5e, 0, 0.34, m, 1.9, 0.22, L2 - 0.3)); [-1.06, 1.06].forEach((x) => { if (len > 4) for (let k = 0; k < 3; k++) p.push(P('box', 0xbfe6f7, x, 1.25, m + (k - 1) * 1.45, 0.06, 0.6, 0.95)); for (let k = -1; k <= 1; k += 2) p.push(P('pipe', 0x2b3647, x * 0.9, 0.26, m + k * 1.5, 0.52, 0.2, 0.52, 0, 0, Math.PI / 2)); }); }
          if (ramp) { const a = Math.atan2(1.9, 3.4); p.push(P('box', 0xffc94d, 0, 0.92, 1.7, 2.1, 0.14, 3.95, a)); for (let i = 0; i < 4; i++) p.push(P('box', 0xffffff, 0, 1.6 - i * 0.44, 0.55 + i * 0.8, 1.5, 0.08, 0.2, a)); } else { p.push(P('box', 0xffffff, 0, 1.05, 0, 1.5, 0.28, 0.06, 0, 0, 0.6), P('box', 0xffffff, 0, 1.05, 0, 1.5, 0.28, 0.06, 0, 0, -0.6)); }
        } else {
          const n = 5; const L2 = len / n; for (let i = 0; i < n; i++) { const m = -L2 * (i + 0.5); const s = i % 2 ? 0xd9b679 : 0xe8c990; p.push(P('box', s, -5, 2.9, m, 0.7, 5.8, L2), P('box', s, 5, 2.9, m, 0.7, 5.8, L2), P('box', i % 2 ? 0xb98a4c : 0xc79a5c, 0, 6.05, m, 10.7, 0.5, L2)); [-4.6, 4.6].forEach((x) => p.push(P('ball', 0xffe27a, x, 3.4, m, 0.3, 0.5, 0.3))); }
          p.push(P('box', 0xf0d49a, 0, 7, 0.1, 12.4, 1.5, 0.7), P('box', 0x2ba58c, 0, 7.85, 0.1, 12.8, 0.3, 0.8), P('ball', 0xffd34d, 0, 7.05, 0.5, 1, 1, 0.3)); [-5.4, 5.4].forEach((x) => p.push(P('box', 0xf0d49a, x, 3.2, 0.1, 1.5, 6.4, 0.7)));
        }
        const g = it.obj = this.solid(p); g.position.set(kind === 'train' ? (lane - 1) * LANE : 0, 0, z); this.scene.add(g);
      }
      this.items.push(it);
    }

    addCoin(lane, z, y) {
      const it = { kind: 'coin', lane, z, y };
      if (this.gl) {
        it.obj = new window.THREE.Mesh(this.coinGeo, this.shiny(0xffd24a, { map: this.coinTex, emissive: 0x7a4a00, specular: 0xffffff, shininess: 90 }));
        it.obj.position.set((lane - 1) * LANE, y, z); it.obj.castShadow = true; this.scene.add(it.obj);
      }
      this.items.push(it);
    }

    addThing(kind, lane, z) {
      const it = { kind, lane, z, y: 0 };
      if (this.gl) {
        const P = (k, ...a) => this.part(this.shapes[k], ...a); let p = [];
        if (kind === 'hurdle') { for (let i = 0; i < 6; i++) p.push(P('box', i % 2 ? 0xffffff : 0xe0352b, -0.85 + i * 0.34, 0.72, 0, 0.34, 0.34, 0.18), P('box', i % 2 ? 0xe0352b : 0xffffff, -0.85 + i * 0.34, 0.36, 0, 0.34, 0.14, 0.14)); [-0.95, 0.95].forEach((x) => p.push(P('cyl', 0x475569, x, 0.45, 0, 0.16, 0.9, 0.16), P('box', 0x334155, x, 0.05, 0, 0.3, 0.1, 0.7), P('ball', 0xffb020, x, 1, 0, 0.26, 0.26, 0.26))); }
        if (kind === 'beam') { for (let i = 0; i < 6; i++) p.push(P('box', i % 2 ? 0x2b3647 : 0xffc94d, -0.95 + i * 0.38, 1.85, 0, 0.38, 0.5, 0.24)); [-1.14, 1.14].forEach((q) => p.push(P('cyl', 0x56606e, q, 1.05, 0, 0.14, 2.1, 0.14))); }
        if (kind === 'jar') p = [P('ball', 0xc4622d, 0, 0, 0, 0.95, 1.4, 0.95, 0, 0, Math.PI / 2, 0xe89a5c), P('pipe', 0xf7d08a, 0.3, 0, 0, 0.93, 0.1, 0.93, 0, 0, Math.PI / 2), P('pipe', 0x1f7a8c, -0.1, 0, 0, 0.98, 0.12, 0.98, 0, 0, Math.PI / 2), P('pipe', 0x8f4420, 0.72, 0, 0, 0.46, 0.3, 0.46, 0, 0, Math.PI / 2)];
        if (kind === 'spring') p = [P('pipe', 0x1f9a72, 0, 0.1, 0, 1.7, 0.2, 1.7), P('ring', 0xffffff, 0, 0.26, 0, 1.4, 1.4, 1.4, Math.PI / 2), P('ring', 0xd8e2ec, 0, 0.4, 0, 1.4, 1.4, 1.4, Math.PI / 2), P('pipe', 0xff4f8b, 0, 0.56, 0, 1.7, 0.16, 1.7), P('pipe', 0xffe14d, 0, 0.65, 0, 0.9, 0.05, 0.9)];
        if (kind === 'magnet') { const half = new window.THREE.TorusGeometry(0.36, 0.14, 12, 18, Math.PI); p = [this.part(half, 0xe0352b, 0, 0, 0, 1, 1, 1, 0, 0, Math.PI), P('pipe', 0xe0352b, -0.36, 0.16, 0, 0.28, 0.32, 0.28), P('pipe', 0xe0352b, 0.36, 0.16, 0, 0.28, 0.32, 0.28), P('pipe', 0xf2f6fa, -0.36, 0.42, 0, 0.28, 0.22, 0.28), P('pipe', 0xf2f6fa, 0.36, 0.42, 0, 0.28, 0.22, 0.28)]; }
        const g = it.obj = this.solid(p, true);
        g.position.set((lane - 1) * LANE, kind === 'jar' ? 0.5 : kind === 'magnet' ? 1.1 : 0, z);
        this.scene.add(g);
      }
      this.items.push(it);
    }

    burst(x, y, z, colors, n) {
      if (this.flat) this.flat.burst(x, y, z, colors, calm() ? 6 : n);
      if (!this.gl) return;
      for (let i = 0; i < (calm() ? 6 : n); i++) {
        const m = this.mesh(this.shapes.box, colors[i % colors.length], x, y, z, this.scene);
        const s = rand(0.08, 0.24);
        m.scale.set(s, s, s);
        this.sparks.push({ m, v: [rand(-5, 5), rand(2, 9), rand(-3, 5)], life: rand(0.6, 1.2) });
      }
    }

    // ---------- rules ----------
    /** The child may answer at any moment; the hero goes through when the gates are close. */
    choose(lane) {
      const g = this.gates[lane];
      if (!g || !g.open || this.phase === 'through' || this.phase === 'done') return;
      this.lane = lane;
      this.markLane();
      this.pending = lane;
      if (this.phase === 'wait') this.enter();
    }

    enter() {
      const g = this.gates[this.pending];
      this.pending = null;
      const btn = this.answersBox.querySelector(`[data-lane="${g.lane}"]`);
      if (!g.right) {
        this.mistakes++; this.knock(); this.back = false;
        g.open = false;
        if (btn) { btn.disabled = true; btn.classList.add('wrong'); }
        if (g.door) { g.door.material.opacity = 0.95; g.door.material.color.setHex(0x991b1b); }
        this.shake = calm() ? 0 : 0.35;
        tone(220, 130, 0.25, 'triangle', 0.14);
        const tip = String(this.question.explanation || '').trim();
        this.flash(tip ? `💡 ${tip}` : (this.en ? 'Try another gate.' : 'جرّب بوابة أخرى.'), tip ? 3200 : 1700);
        return;
      }
      this.phase = 'through';
      if (btn) btn.classList.add('right'); this.energy = Math.min(100, this.energy + 10); this.showEnergy();
      this.answersBox.querySelectorAll('button').forEach((b) => { b.disabled = true; });
      [523, 659, 784].forEach((f, i) => tone(f, f * 1.01, 0.18, 'triangle', 0.13, i * 0.08));
    }

    passed(g) {
      if (g.obj) g.door.visible = false;
      this.burst((g.lane - 1) * LANE, 1.8, 0, [0xfacc15, 0xffffff, COLORS[g.lane], 0x22c55e], 46);
      this.stepIndex++;
      this.showProgress();
      if (this.stepIndex < this.steps.length) { this.nextGates(false); return; }
      this.phase = 'done';
      this.doneAt = this.time;
      this.vy = 9; this.y = 0.06;
      this.flash(this.multi ? this.question.targetAnswer : (this.en ? 'Well done!' : 'أحسنت!'), 2200);
      if (!this.mistakes) window.Living.levelUp('runner', this.question.grade === 'G1' ? 0.34 : 1);
      this.doneTimer = setTimeout(() => this.onComplete({ success: true, xp: 50 }), 450);
    }

    update(dt) {
      this.time += dt;
      this.magnet = Math.max(0, this.magnet - dt);
      const target = { run: 12 + Math.min(7, this.level * 0.7), wait: 0, through: 27, done: 14 }[this.phase] * (this.phase === 'run' && this.pending !== null ? 2 : 1); /* an early answer is not kept waiting */
      this.speed += (target - this.speed) * (1 - Math.exp(-(this.phase === 'wait' ? 12 : 8) * dt));
      const move = this.speed * dt;

      if (this.phase !== 'done') this.gateZ += move;
      if (this.phase === 'run' && this.gateZ > -9.5) {
        this.phase = 'wait';
        if (!this.gates[this.lane]) { this.lane = this.gates.find((g) => g).lane; this.markLane(); }
        if (this.pending !== null) this.enter();
      } else if (this.phase === 'through' && this.gateZ >= 0) {
        this.passed(this.gates[this.lane]);
      }

      // Jump, then a soft landing on the road, a ramp or a roof.
      const was = this.floor; this.floor = this.floorAt(this.lane); this.slide = Math.max(0, this.slide - dt);
      if (this.y > this.floor + 0.05 || this.vy > 0) {
        this.vy -= 26 * dt;
        this.y += this.vy * dt;
        if (this.y <= this.floor) { this.y = this.floor; this.vy = 0; if (was <= this.floor) this.squash = 1; }
      } else { this.y = this.floor; this.vy = 0; }
      this.squash = Math.max(0, (this.squash || 0) - dt * 5);
      this.stumble = Math.max(0, this.stumble - dt);
      this.shake = Math.max(0, this.shake - dt);
      this.collide(move);
      if (this.back) { this.back = false; if (this.phase === 'run') { this.items.forEach((it) => this.drop(it.obj, it.kind === 'coin')); this.items = []; this.y = 0; this.vy = 0; this.nextGates(true); } }
      if (this.gl) this.draw(dt, move); else if (this.flat) this.flat.draw(dt, move);
    }

    collide(move) {
      this.items = this.items.filter((it) => {
        it.z += move + (it.kind === 'jar' ? move * 0.35 : 0);
        if (it.obj) it.obj.position.z = it.z;
        if (it.kind === 'train' || it.kind === 'tunnel') {
          // A wagon without a ramp is a wall: the hero bumps and moves to a free lane.
          if (it.kind === 'train' && !it.ramp && !it.hit && it.lane === this.lane && it.z > -0.6 && it.z < 3 && this.y < it.h - 0.5) { it.hit = true; this.knock(); const free = [this.lane - 1, this.lane + 1].find((l) => l >= 0 && l <= 2 && this.floorAt(l) < 1); if (free !== undefined) { this.lane = free; this.markLane(); } }
          if (it.z - it.len > 9) { this.drop(it.obj); return false; } return true;
        }
        let near = Math.abs(it.z) < 0.7 && it.lane === this.lane;
        // With the magnet on, coins fly to the hero by themselves.
        if (this.flat && it.kind === 'coin' && this.magnet > 0 && Math.abs(it.z) < 0.9) { near = true; it.y = 0.9 + this.y; }
        else if (!this.flat && it.kind === 'coin' && this.magnet > 0 && it.z > -7 && it.z < 1 && it.obj) { const p = it.obj.position; const hx = this.hero.position.x; p.x += (hx - p.x) * 0.2; p.y += (1.2 + this.y - p.y) * 0.2; if (Math.abs(p.x - hx) < 0.6 && it.z > -1.2) { near = true; it.y = 0.9 + this.y; } }
        if (it.kind === 'spring' && near && !it.hit && this.y < 0.5 && this.floor < 0.5) { it.hit = true; this.vy = 14; this.y = 0.02; tone(300, 1100, 0.35, 'sine', 0.12); this.burst((it.lane - 1) * LANE, 0.6, 0, [0xff4f8b, 0xffe14d], 14); }
        if (it.kind === 'magnet' && near && this.y < 1.4) { this.magnet = 5; [660, 880, 1320].forEach((f, i) => tone(f, f * 1.1, 0.14, 'triangle', 0.1, i * 0.07)); this.burst((it.lane - 1) * LANE, 1.2, 0, [0xe0352b, 0xffffff, 0x6fd3ff], 18); this.drop(it.obj); return false; }
        if (it.kind === 'coin' && near && Math.abs(it.y - 0.9 - this.y) < 1.1) {
          this.coins++;
          if (this.coins > Number(localStorage.getItem('eduheroes_runner_best') || 0)) localStorage.setItem('eduheroes_runner_best', this.coins);
          this.container.querySelector('.runner-coins b').textContent = this.coins;
          tone(980, 1480, 0.09, 'sine', 0.07);
          this.burst((it.lane - 1) * LANE, it.y, 0, [0xffc21a, 0xfff3b0], 5);
          this.drop(it.obj, true);
          return false;
        }
        if ((it.kind === 'hurdle' || it.kind === 'jar') && near && !it.hit && this.y < 0.6) {
          it.hit = true; this.knock();
        }
        if (it.kind === 'beam' && near && !it.hit && this.slide <= 0 && this.y < 1.7) { it.hit = true; this.knock(); }
        if (it.z > 9) { this.drop(it.obj, it.kind === 'coin'); return false; }
        return true;
      });
    }

    draw(dt, move) {
      const h = this.hero;
      const calmMode = calm();
      const tx = (this.lane - 1) * LANE;
      const dx = tx - h.position.x;
      h.position.x += dx * (1 - Math.exp(-24 * dt));
      h.position.y = this.y;
      h.rotation.z = -dx * 0.12;
      h.rotation.y = -dx * 0.16;
      h.rotation.x = this.stumble > 0 ? -Math.sin(this.stumble / 0.7 * Math.PI) * 0.45 : -this.speed * 0.008;
      const pace = Math.min(1, this.speed / 8);
      this.cycle = (this.cycle || 0) + dt * (5 + this.speed * 0.75);
      const swing = Math.sin(this.cycle) * (this.y > this.floor + 0.05 ? 0.5 : 0.12 + pace);
      this.legs[0].rotation.x = swing; this.legs[1].rotation.x = -swing;
      const air = this.y > this.floor + 0.05; this.legs.forEach((l, i) => { const k = (i ? -1 : 1) * Math.cos(this.cycle); l.low.rotation.x = air ? 1.1 : (0.15 + Math.max(0, k) * 1.5) * (0.15 + pace); });
      this.arms[0].rotation.x = -swing * 0.9; this.arms[1].rotation.x = swing * 0.9;
      this.arms.forEach((a) => { a.low.rotation.x = -0.35 - pace * 0.9; });
      this.ties.forEach((m, i) => { m.rotation.x = Math.sin(this.time * 9 + i) * 0.3 - 0.1; });
      this.halo.visible = this.magnet > 0; this.halo.rotation.set(Math.PI / 2 + Math.sin(this.time * 5) * 0.4, 0, this.time * 4);
      if (!calmMode) this.alive.forEach((f) => f(this.time));
      this.flow.forEach((f) => { f.t.offset.y += move / f.per; });
      this.birds.forEach((b, i) => { b.position.x += dt * (2.4 + i * 0.2); if (b.position.x > 34) b.position.x = -34; const w = Math.sin(this.time * 8 + i) * 0.6; b.wings[0].rotation.z = w; b.wings[1].rotation.z = -w; });
      const cheer = this.phase === 'done';
      this.arms[0].rotation.z = cheer ? -2.6 : -0.15; this.arms[1].rotation.z = cheer ? 2.6 : 0.15;
      if (cheer && !calmMode) h.rotation.y = Math.min(1, (this.time - this.doneAt) / 0.75) * Math.PI * 2;
      const bob = Math.abs(Math.sin(this.cycle)) * 0.09 * (0.3 + pace);
      this.body.position.y = 1.15 + bob; this.head.position.y = 1.98 + bob * 1.4;
      this.low = (this.low || 0) + ((this.slide > 0 ? 1 : 0) - (this.low || 0)) * (1 - Math.exp(-20 * dt));
      h.scale.set(1 + this.squash * 0.18 + this.low * 0.15, (1 - this.squash * 0.24) * (1 - this.low * 0.52), 1 + this.squash * 0.18 + this.low * 0.3);
      this.shadow.position.x = h.position.x; this.shadow.position.y = this.floor + 0.05;
      this.shadow.scale.setScalar(1 / (1 + (this.y - this.floor) * 0.5)); this.lift = (this.lift || 0) + (this.floor * 0.75 - (this.lift || 0)) * (1 - Math.exp(-6 * dt));

      const a = this.cape.geometry.attributes.position;
      for (let i = 0; i < a.count; i++) {
        const y = this.capeBase[i * 3 + 1];
        a.array[i * 3 + 2] = -y * (0.15 + pace * 0.75) + Math.sin(this.time * 11 + y * 5 + this.capeBase[i * 3] * 2) * 0.09 * -y;
      }
      a.needsUpdate = true;

      this.dashes.forEach((d) => { d.position.z += move; if (d.position.z > 8) d.position.z -= 84; });
      this.scenery.forEach((o) => { o.position.z += move; if (o.position.z > 12) o.position.z -= 99; });
      this.items.forEach((it) => { if (it.kind === 'coin') it.obj.rotation.y += dt * 4; else if (it.kind === 'jar') it.obj.rotation.x += move * 1.6; else if (it.kind === 'magnet') { it.obj.rotation.y += dt * 3; it.obj.position.y = 1.1 + Math.sin(this.time * 4) * 0.12; } });
      this.gates.forEach((g) => {
        if (!g || !g.obj) return;
        if (this.phase !== 'done') g.obj.position.z = this.gateZ;
        else g.obj.position.z += move;
        const lit = g.open && g.lane === this.lane && this.phase === 'wait';
        if (g.open) g.door.material.opacity = 0.34 + Math.sin(this.time * 3 + g.lane) * 0.1;
        const s = lit ? 1.06 + (calmMode ? 0 : Math.sin(this.time * 6) * 0.025) : 1;
        g.obj.scale.setScalar(s);
      });
      this.sparks = this.sparks.filter((p) => {
        p.life -= dt;
        p.v[1] -= 16 * dt;
        p.m.position.x += p.v[0] * dt; p.m.position.y = Math.max(0.05, p.m.position.y + p.v[1] * dt); p.m.position.z += p.v[2] * dt + move * 0.5;
        p.m.rotation.x += dt * 9; p.m.rotation.z += dt * 7;
        if (p.life <= 0) { this.drop(p.m, true); return false; }
        return true;
      });

      const cam = this.camera;
      const back = this.narrow ? 8.4 : 6.6;
      const j = this.shake > 0 ? Math.sin(this.time * 70) * this.shake * 0.35 : 0;
      const follow = this.phase === 'wait' ? 0.12 : 0.45;
      cam.position.x += (h.position.x * follow - cam.position.x) * (1 - Math.exp(-5 * dt));
      cam.position.y = 4.3 + this.lift + (this.y - this.floor) * 0.15 + j;
      cam.position.z = back;
      cam.lookAt(cam.position.x * 0.7, 2 + this.lift + j, -7);
      const fov = (this.narrow ? 76 : 58) + (this.phase === 'through' && !calmMode ? 9 : 0);
      cam.fov += (fov - cam.fov) * (1 - Math.exp(-6 * dt));
      cam.updateProjectionMatrix();
      this.gl.render(this.scene, cam);
    }

    /** Removes an object. Shared shapes keep their geometry. */
    drop(obj, sharedGeometry) {
      if (!obj) return;
      this.scene.remove(obj);
      obj.traverse((o) => {
        if (!o.material) return;
        if (o.material.map) o.material.map.dispose();
        o.material.dispose();
        if (!sharedGeometry && !Object.values(this.shapes).includes(o.geometry) && o.geometry !== this.coinGeo) o.geometry.dispose();
      });
    }

    clearGates() {
      const old = this.gates.filter((g) => g && g.obj).map((g) => g.obj);
      old.forEach((o) => this.drop(o));
      this.gates = [];
    }

    destroy() {
      cancelAnimationFrame(this.raf);
      clearTimeout(this.doneTimer);
      clearTimeout(this.flashTimer);
      window.removeEventListener('keydown', this.onKey);
      if (this.ro) this.ro.disconnect();
      if (this.gl && this.scene) {
        this.drop(this.scene);
        Object.values(this.shapes).forEach((g) => g.dispose());
        this.coinGeo.dispose(); this.coinTex.dispose(); this.flow.forEach((f) => f.t.dispose()); if (this.scene.background && this.scene.background.dispose) this.scene.background.dispose();
        if (this.gl.domElement.parentNode) this.gl.domElement.remove();
        this.gl.renderLists.dispose();
      }
      if (active === this) active = null;
      if (this.flat) this.flat.end();
      this.flat = null; this.gl = null;
      if (this.container) this.container.innerHTML = '';
    }
  }

  window.RunnerEngine = RunnerEngine;
  if (window.GameRouter) window.GameRouter.registerEngine('runner', RunnerEngine);
})(window);
