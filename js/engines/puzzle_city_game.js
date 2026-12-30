/**
 * EduHeroes Game 6 — مدينة الألغاز والمغامرات (puzzle_city_game.js)
 * Every mini-adventure asks the current question; nothing is hard-coded.
 * 1. sequence gate: put the stones in the right order to open the gate.
 * 2. star catcher: catch the falling star that carries the answer (short numeric answers).
 * 3. answer gate: pick the key that carries the right answer.
 */
(function (window) {
  'use strict';

  class PuzzleCityEngine {
    constructor(options = {}) {
      this.container = options.container;
      this.question = options.question || {};
      this.onComplete = options.onComplete || (() => {});
      this.onPlayAudio = options.onPlayAudio || (() => {});
      this.isSolved = false;
      this.mistakes = 0;
      this.animId = null;

      const pool = this.question.optionsPool || [];
      const numeric = pool.length >= 2 && pool.every((o) => /^\d[\d,.]{0,5}$/.test(String(o).trim()));
      this.subMode = Array.isArray(this.question.sequence) ? 'sequence' : (numeric ? 'star_catcher' : 'gate');
    }

    init() {
      if (!this.container) return;
      this.isEn = window.EduUI.isEnglish(this.question);
      if (this.subMode === 'sequence') this.initSequence();
      else if (this.subMode === 'star_catcher') this.initStarCatcher();
      else this.initGate();
      this.container.querySelector('#btnPuzzleAudio').onclick = () => this.onPlayAudio(this.question.prompt);
    }

    t(ar, en) { return this.isEn ? en : ar; }

    gateHtml(sub, inside, dock) {
      return `
        <div class="puzzle-gate-root w-full h-full flex flex-col items-center justify-between p-4 select-none" dir="${this.isEn ? 'ltr' : 'rtl'}" style="overflow-y:auto;">
          ${window.EduUI.header(this.question, '🏰', this.question.prompt, sub, 'btnPuzzleAudio')}
          <div class="gate-stage relative w-full max-w-3xl flex-1 flex flex-col items-center justify-center p-4 rounded-2xl" style="background:linear-gradient(#e0f2fe,#fffbeb 60%,#ecfdf5);border:2px solid #fcd34d;min-height:190px;">
            <div class="gate-art" id="castleGateArch"><canvas aria-hidden="true"></canvas>${inside}</div>
            ${this.cityHtml()}
            <div id="gateStatusPill" role="status" aria-live="polite" class="mt-4 px-6 py-1.5 rounded-full font-bold text-sm" style="background:#fef3c7;color:#78350f;border:1px solid #fcd34d;">${this.t('البوابة مغلقة', 'The gate is closed')}</div>
          </div>
          <div id="puzzleDock" class="w-full max-w-3xl p-3 rounded-2xl mt-2" style="background:#f1f5f9;border:1px solid #e2e8f0;display:flex;flex-wrap:wrap;gap:10px;justify-content:center;">${dock}</div>
        </div>`;
    }

    /** The city keeps every building: one more for each solved puzzle, on this device only. */
    cityHtml() {
      const n = Number(localStorage.getItem('eduheroes_city') || 0); const L = window.Living; const src = (i) => (this.urls || (this.urls = {}))[i % 8] || (this.urls[i % 8] = L.building(i).toDataURL());
      const from = Math.max(0, n - 24); this.nextBuilding = src(n);
      return `<div class="my-city" id="myCity" aria-hidden="true">${Array.from({ length: n - from }, (_, i) => `<img alt="" src="${src(from + i)}">`).join('')}<span class="plot"></span></div>`;
    }

    /** The great gate: carved stone, two cedar doors with a lock, torches, and a bright garden waiting behind. */
    gateArt() {
      const L = window.Living; const cv = this.container.querySelector('.gate-art canvas'); if (!cv) return; const c = cv.getContext('2d'); this.open = 0; this.kick = 0; this.locks = this.locks || 1; this.unlocked = 0; let last = 0; let back = null; let front = null; let W = 0; let H = 0;
      const loop = (n) => {
        this.animId = requestAnimationFrame(loop); if (!cv.isConnected || document.hidden) return; const dt = Math.min(0.05, (n - (last || n)) / 1000); last = n; const t = n / 1000; const w = cv.clientWidth; const h = cv.clientHeight; if (!w || !h) return; const s = h / 300; const cx = w / 2; const dw = 92 * s; const top = 74 * s; const floor = h - 8;
        if (w !== W || h !== H) {
          W = w; H = h; const d = Math.min(2, devicePixelRatio || 1); cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0);
          back = L.cv(dw * 2, floor - top); const b = back.getContext('2d'); b.fillStyle = L.grad(b, 0, 0, 0, back.height, '#4fb7ea', '#d6f3f8', '#fff3c4'); b.fillRect(0, 0, back.width, back.height); b.fillStyle = L.glow(b, dw * 1.45, 44 * s, 74 * s, '#fffbe0', 'rgba(255,240,150,0)'); b.fillRect(0, 0, back.width, back.height); for (let i = 0; i < 6; i++) b.drawImage(L.building([2, 0, 5, 3, 1, 7][i]), (i * 0.34 - 0.12) * dw, back.height - 128 * s + (i % 2) * 14 * s, 74 * s, 86 * s); b.fillStyle = L.grad(b, 0, back.height - 54 * s, 0, back.height, '#8ccf55', '#3f9440'); b.beginPath(); b.ellipse(dw, back.height + 6 * s, dw * 1.5, 56 * s, 0, 0, 7); b.fill(); for (let i = 0; i < 9; i++) L.flower(b, (0.1 + i * 0.23) * dw, back.height - 4 * s - (i % 3) * 9 * s, 0.75 * s, ['#ff5d8f', '#ffb020', '#a66bff'][i % 3]);
          front = L.cv(w * d, h * d); const f = front.getContext('2d'); f.scale(d, d); const half = Math.min(w / 2 - 4, 250 * s); f.save(); f.beginPath(); f.moveTo(cx - half, floor); f.lineTo(cx - half + 22 * s, 42 * s); f.lineTo(cx + half - 22 * s, 42 * s); f.lineTo(cx + half, floor); f.closePath(); f.clip(); L.wall(f, w, h, 27 * s, 12); f.restore();
          const cor = (y, hh, col) => { f.fillStyle = L.grad(f, 0, y, 0, y + hh, ...col); L.round(f, cx - half + 6 * s, y, half * 2 - 12 * s, hh, 5); f.fill(); }; cor(24 * s, 24 * s, ['#ffe7b4', '#c58f48']); for (let i = 0; i < 26; i++) { f.fillStyle = ['#c2452d', '#1d7a8c', '#f0b429'][i % 3]; f.fillRect(cx - half + 14 * s + i * (half * 2 - 28 * s) / 26, 28 * s, (half * 2 - 28 * s) / 30, 15 * s); }
          for (const k of [-1, 1]) { f.save(); f.translate(cx, 36 * s); f.scale(k, 1); for (let i = 0; i < 9; i++) { f.fillStyle = i % 2 ? '#1d7a8c' : '#2ba58c'; f.beginPath(); f.ellipse((34 + i * 8) * s, (-2 + i * 1.2) * s, (34 - i * 2) * s, 5.6 * s, 0.1 + i * 0.05, 0, 7); f.fill(); } f.restore(); } f.fillStyle = L.glow(f, cx - 5, 29 * s, 24 * s, '#fff2a8', '#e08a12'); f.beginPath(); f.arc(cx, 34 * s, 19 * s, 0, 7); f.fill();
          f.strokeStyle = '#8a5420'; f.lineWidth = 15 * s; f.strokeRect(cx - dw - 6 * s, top - 6 * s, dw * 2 + 12 * s, h); f.strokeStyle = '#ffd98a'; f.lineWidth = 4 * s; f.strokeRect(cx - dw - 11 * s, top - 11 * s, dw * 2 + 22 * s, h); for (const k of [-1, 1]) for (let i = 0; i < 3; i++) L.glyphs(f, cx + k * (dw + 62 * s) - 30 * s, (104 + i * 34) * s, 62 * s, 3 + i + k, '#9a4a24'); f.clearRect(cx - dw, top, dw * 2, floor - top);
        }
        this.kick = Math.max(0, this.kick - dt); const j = Math.sin(this.kick * 55) * this.kick * 9; if (this.isSolved) this.open = Math.min(1, this.open + dt * 0.95); const o = 1 - Math.pow(1 - this.open, 3); c.clearRect(0, 0, w, h); c.drawImage(back, cx - dw, top, dw * 2, floor - top);
        if (o > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = L.glow(c, cx, top + 90 * s, 190 * s, `rgba(255,240,170,${0.5 * o * (0.8 + 0.2 * Math.sin(t * 4))})`, 'rgba(255,230,140,0)'); c.fillRect(cx - dw, top, dw * 2, floor - top); c.restore(); }
        for (const k of [-1, 1]) { const wide = dw * (1 - o * 0.82); const x = k < 0 ? cx - dw : cx + dw - wide; c.save(); c.translate(x + j, 0); const dh = floor - top; c.fillStyle = L.grad(c, 0, 0, wide, 0, k < 0 ? '#7a431a' : '#a9652d', k < 0 ? '#b06c33' : '#6b3a15'); c.fillRect(0, top, wide, dh); for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(40,16,2,.42)'; c.fillRect(wide * i / 5, top, 2.2, dh); c.fillStyle = 'rgba(255,215,150,.22)'; c.fillRect(wide * i / 5 + 2.4, top, 1.6, dh); } for (const q of [0.14, 0.5, 0.84]) { c.fillStyle = L.grad(c, 0, top + dh * q, 0, top + dh * q + 15 * s, '#ffe08a', '#a86a10'); c.fillRect(0, top + dh * q, wide, 14 * s); for (let i = 0; i < 5; i++) { c.fillStyle = '#7a4a0a'; c.beginPath(); c.arc(wide * (i + 0.5) / 5, top + dh * q + 7 * s, 2.6 * s, 0, 7); c.fill(); } } c.restore(); }
        if (this.open < 0.08) { const n2 = this.locks; for (let i = 0; i < n2; i++) { const x = cx + (i - (n2 - 1) / 2) * Math.min(46 * s, dw * 2 / n2) + j; const y = top + (floor - top) * 0.52 + 7 * s; const done = this.isSolved || i < this.unlocked; const q = (n2 > 3 ? 0.62 : 1) * s; c.strokeStyle = '#8d98a5'; c.lineWidth = 7 * q; c.beginPath(); c.arc(x + (done ? 9 * q : 0), y - (done ? 26 : 17) * q, 12 * q, Math.PI, 0); c.lineTo(x + 12 * q + (done ? 9 * q : 0), y - 6 * q); c.stroke(); c.fillStyle = L.glow(c, x - 7 * q, y - 6 * q, 34 * q, done ? '#a8f0c0' : '#fff0a0', done ? '#0c7a43' : '#d18a0c'); L.round(c, x - 19 * q, y - 15 * q, 38 * q, 34 * q, 8 * q); c.fill(); c.fillStyle = '#4a2504'; c.beginPath(); c.arc(x, y - 1 * q, 5 * q, 0, 7); c.fill(); c.fillRect(x - 2 * q, y, 4 * q, 11 * q); } }
        c.drawImage(front, 0, 0, w, h); L.torch(c, cx - dw - 34 * s, 150 * s + 40 * s, 0.62 * s, t); L.torch(c, cx + dw + 34 * s, 150 * s + 40 * s, 0.62 * s, t + 2); const out = Math.max(0, this.open - 0.35); L.hero(c, cx - dw - 86 * s + out * 170 * s, floor, 0.92 * s, { t, run: out > 0 && this.open < 1 ? 1 : 0, cheer: this.open >= 1, oops: this.kick > 0 });
      };
      this.animId = requestAnimationFrame(loop);
    }

    /** The chosen key flies to the lock. */
    flyKey(btn) { const g = this.container.querySelector('.gate-art'); if (!g || window.Living.calm()) return; const a = btn.getBoundingClientRect(); const b = g.getBoundingClientRect(); btn.classList.add('fly'); btn.animate([{ transform: 'none' }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px, ${b.top + b.height * 0.6 - a.top - a.height / 2}px) scale(.35) rotate(200deg)`, opacity: 0.2 }], { duration: 480, easing: 'cubic-bezier(.4,-.3,.7,1)', fill: 'forwards' }); }

    keyHtml(text, i) {
      return `<button type="button" data-i="${i}" class="puzzle-key" style="min-height:58px;min-width:72px;max-width:100%;padding:8px 18px;font-size:19px;font-weight:800;color:#0f172a;background:#fff;border:2px solid #d97706;border-radius:16px;box-shadow:0 4px 0 #fcd34d;">${window.EduUI.esc(text)}</button>`;
    }

    setStatus(text, ok) {
      const pill = this.container.querySelector('#gateStatusPill');
      if (!pill) return;
      pill.textContent = text;
      pill.style.background = ok === true ? '#047857' : (ok === false ? '#ffe4e6' : '#fef3c7');
      pill.style.color = ok === true ? '#ffffff' : (ok === false ? '#881337' : '#78350f');
    }

    solve() {
      this.isSolved = true;
      const plot = this.container.querySelector('#myCity .plot');
      localStorage.setItem('eduheroes_city', String(Number(localStorage.getItem('eduheroes_city') || 0) + 1));
      if (plot) { plot.innerHTML = `<img alt="" src="${this.nextBuilding}">`; plot.classList.add('built'); plot.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
      this.setStatus(this.t('✨ برافو! مبنى جديد في مدينتك ✨', '✨ Well done! A new building in your city ✨'), true);
      this.onPlayAudio(this.t('أحسنت! إجابة صحيحة', 'Well done! Correct answer'));
      window.Living.tone(180, 90, 0.7, 0.1, 'sawtooth'); [523, 659, 784, 1046].forEach((f, i) => window.Living.tone(f, f, 0.22, 0.1, 'triangle', 0.35 + i * 0.09));
      this.doneTimer = setTimeout(() => this.onComplete({ success: true, xp: 50 }), 1900);
    }

    wrong() {
      this.mistakes++; this.kick = 0.45; window.Living.tone(150, 90, 0.2, 0.1, 'triangle');
      const tip = String(this.question.explanation || '').trim();
      this.setStatus(tip ? `💡 ${tip}` : this.t('ليس بعد، حاول مرة أخرى!', 'Not yet. Try again!'), false);
      this.onPlayAudio(this.t('حاول مرة أخرى', 'Try again'));
    }

    /* 1. Answer gate */
    initGate() {
      const answer = String(this.question.targetAnswer).trim();
      const options = window.EduUI.pickOptions(this.question, 4);
      this.container.innerHTML = this.gateHtml(
        this.t('اختر المفتاح الذي يحمل الإجابة الصحيحة', 'Choose the key with the right answer'),
        '',
        options.map((o, i) => this.keyHtml(o, i)).join(''));
      this.gateArt();
      this.container.querySelectorAll('.puzzle-key').forEach((btn) => {
        btn.onclick = () => {
          if (this.isSolved) return;
          if (options[Number(btn.dataset.i)] === answer) {
            this.flyKey(btn);
            this.solve();
          } else {
            btn.disabled = true;
            btn.style.opacity = '0.45';
            this.wrong();
          }
        };
      });
    }

    /* 2. Sequence gate */
    initSequence() {
      const seq = this.question.sequence.map(String);
      const extra = (this.question.optionsPool || []).map(String).filter((o) => !seq.includes(o)).slice(0, 1);
      const stones = window.EduUI.shuffle([...seq, ...extra]);
      let step = 0;
      const sockets = seq.map((_, i) => `<span data-slot="${i}" style="min-width:52px;min-height:48px;padding:6px 12px;border:2px dashed #b45309;border-radius:12px;background:#fffbeb;color:#78350f;font-size:18px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;">${i + 1}</span>`).join('');
      this.container.innerHTML = this.gateHtml(
        this.t('المس الأحجار بالترتيب الصحيح لفتح البوابة', 'Tap the stones in the right order to open the gate'),
        `<div class="sockets">${sockets}</div>`, stones.map((s, i) => this.keyHtml(s, i)).join(''));
      this.locks = seq.length; this.gateArt();
      this.container.querySelectorAll('.puzzle-key').forEach((btn) => {
        btn.onclick = () => {
          if (this.isSolved) return;
          const text = stones[Number(btn.dataset.i)];
          if (text !== seq[step]) { this.wrong(); return; }
          const slot = this.container.querySelector(`[data-slot="${step}"]`);
          slot.textContent = text;
          slot.style.background = '#d1fae5';
          slot.style.border = '2px solid #047857';
          btn.disabled = true;
          btn.style.visibility = 'hidden';
          step++; this.unlocked = step; window.Living.tone(500 + step * 90, 700 + step * 90, 0.1, 0.1);
          if (step === seq.length) this.solve();
          else {
            this.setStatus(this.t(`ممتاز! الحجر رقم ${step + 1}`, `Great! Stone number ${step + 1}`));
            this.onPlayAudio(text);
          }
        };
      });
    }

    /* 3. Star catcher */
    initStarCatcher() {
      const answer = String(this.question.targetAnswer).trim();
      const options = window.EduUI.pickOptions(this.question, 4);
      this.container.innerHTML = `
        <div class="star-catcher-root w-full h-full flex flex-col items-center justify-between p-3 select-none" dir="${this.isEn ? 'ltr' : 'rtl'}">
          ${window.EduUI.header(this.question, '⭐', this.question.prompt, this.t('حرّك السلة والتقط النجمة التي تحمل الإجابة', 'Move the basket and catch the star with the answer'), 'btnPuzzleAudio')}
          <div class="w-full max-w-3xl flex-1" style="min-height:240px;border:2px solid #bae6fd;border-radius:18px;overflow:hidden;position:relative;">
            <canvas id="starCatcherCanvas" tabindex="0" aria-label="${this.t('التقاط النجوم', 'Catch the stars')}" style="position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;"></canvas>
          </div>
          <div id="gateStatusPill" role="status" aria-live="polite" class="mt-2 px-6 py-1.5 rounded-full font-bold text-sm" style="background:#fef3c7;color:#78350f;border:1px solid #fcd34d;">${this.t('استخدم إصبعك أو الفأرة أو الأسهم', 'Use your finger, the mouse or the arrow keys')}</div>
        </div>`;
      const canvas = this.container.querySelector('#starCatcherCanvas');
      const ctx = canvas.getContext('2d');
      const font = '"Readex Pro", "Cairo", sans-serif';
      let w = 0; let h = 0; let basket = 0.5; let last = 0;
      const lanes = window.EduUI.shuffle(options.map((_, i) => i));
      const stars = options.map((text, i) => ({ text, fx: (lanes[i] + 0.5) / options.length, y: -40 - i * 95, speed: 62 }));

      this._resize = () => {
        const dpr = window.devicePixelRatio || 1;
        w = canvas.clientWidth || 700; h = canvas.clientHeight || 300;
        canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      this._resize();
      window.addEventListener('resize', this._resize);
      const move = (e) => {
        const r = canvas.getBoundingClientRect();
        basket = Math.max(0.05, Math.min(0.95, (e.clientX - r.left) / r.width));
      };
      canvas.onpointerdown = move;
      canvas.onpointermove = move;
      this._key = (e) => {
        if (e.key === 'ArrowLeft') basket = Math.max(0.05, basket - 0.07);
        if (e.key === 'ArrowRight') basket = Math.min(0.95, basket + 0.07);
      };
      window.addEventListener('keydown', this._key);

      const loop = (t) => {
        const dt = Math.min(0.05, (t - (last || t)) / 1000);
        last = t;
        ctx.clearRect(0, 0, w, h);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        // Narrower than one lane, so the basket never catches two stars at once.
        const bw = Math.min(130, (w / options.length) * 0.75);
        const bx = basket * w;
        const by = h - 46;
        for (const s of stars) {
          if (!this.isSolved) s.y += s.speed * dt;
          const x = s.fx * w;
          if (!this.isSolved && s.y > by - 14 && s.y < by + 24 && Math.abs(x - bx) < bw / 2 + 6) {
            if (s.text === answer) {
              s.caught = true;
              this.solve();
            } else {
              this.wrong();
              s.y = -120;
            }
          }
          if (s.y > h + 40) s.y = -60;
          if (s.caught) continue;
          // A golden star with a tail of light, turning as it falls.
          const tail = ctx.createLinearGradient(0, s.y - 130, 0, s.y); tail.addColorStop(0, 'rgba(255,230,120,0)'); tail.addColorStop(1, 'rgba(255,230,120,.6)'); ctx.fillStyle = tail; ctx.beginPath(); ctx.moveTo(x, s.y - 130); ctx.lineTo(x + 25, s.y); ctx.lineTo(x - 25, s.y); ctx.fill();
          ctx.save(); ctx.translate(x, s.y); ctx.rotate(Math.sin(t / 600 + s.fx * 9) * 0.25); ctx.fillStyle = window.Living.glow(ctx, -9, -11, 62, '#fff6b0', '#e8940c'); ctx.strokeStyle = '#8a4b04'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5; const r = i % 2 ? 28 : 46; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
          ctx.fillStyle = '#3a1f0c';
          ctx.font = `800 ${s.text.length > 4 ? 16 : 26}px ${font}`;
          ctx.fillText(s.text, x, s.y + 3);
        }
        const L = window.Living; ctx.fillStyle = L.grad(ctx, 0, by, 0, by + 44, '#e0a458', '#8a501c'); ctx.beginPath(); ctx.moveTo(bx - bw / 2, by); ctx.lineTo(bx + bw / 2, by); ctx.lineTo(bx + bw / 2 - 13, by + 44); ctx.lineTo(bx - bw / 2 + 13, by + 44); ctx.closePath(); ctx.fill(); ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(80,40,8,.55)'; ctx.lineWidth = 2.4; for (let i = -9; i < 20; i++) { ctx.beginPath(); ctx.moveTo(bx - bw / 2 + i * 11, by); ctx.lineTo(bx - bw / 2 + i * 11 + 30, by + 44); ctx.moveTo(bx - bw / 2 + i * 11 + 30, by); ctx.lineTo(bx - bw / 2 + i * 11, by + 44); ctx.stroke(); } ctx.restore(); ctx.fillStyle = L.grad(ctx, 0, by - 6, 0, by + 8, '#ffd59a', '#9a5a20'); L.round(ctx, bx - bw / 2 - 5, by - 6, bw + 10, 13, 6); ctx.fill();
        if (this.isSolved) { ctx.fillStyle = '#fff'; ctx.strokeStyle = '#3a1f0c'; ctx.lineWidth = 6; ctx.font = `800 26px ${font}`; ctx.strokeText(`⭐ ${answer}`, bx, by - 28); ctx.fillText(`⭐ ${answer}`, bx, by - 28); }
        this.animId = requestAnimationFrame(loop);
      };
      this.animId = requestAnimationFrame(loop);
    }

    destroy() {
      if (this.animId) cancelAnimationFrame(this.animId);
      clearTimeout(this.doneTimer);
      if (this._resize) window.removeEventListener('resize', this._resize);
      if (this._key) window.removeEventListener('keydown', this._key);
      if (this.container) this.container.innerHTML = '';
    }
  }

  window.PuzzleCityEngine = PuzzleCityEngine;
  if (window.GameRouter) window.GameRouter.registerEngine('puzzle_city', PuzzleCityEngine);
})(window);
