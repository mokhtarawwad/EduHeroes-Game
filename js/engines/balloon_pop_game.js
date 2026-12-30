/**
 * EduHeroes Game 3 — فرقعة بالونات المعرفة (balloon_pop_game.js)
 * Two modes, both driven by the question itself:
 * - choice: the question is shown and each balloon carries one of its real options.
 * - spelling: pop the letters of the word in the right order.
 * Movement is time-based, so the speed is the same on every screen.
 */
(function (window) {
  'use strict';

  const FONT = '"Readex Pro", "Cairo", sans-serif';

  class BalloonPopEngine {
    constructor(options = {}) {
      this.container = options.container;
      this.question = options.question || {};
      this.onComplete = options.onComplete || (() => {});
      this.onPlayAudio = options.onPlayAudio || (() => {});
      this.balloons = [];
      this.particles = [];
      this.animId = null;
      this.lastTime = 0;
      this.isSolved = false;
      this.mistakes = 0;
      this.nextLetter = 0;
      // White text on these colours is at least 4.5:1.
      this.palette = [
        { body: '#0369a1', highlight: '#38bdf8' },
        { body: '#047857', highlight: '#34d399' },
        { body: '#b45309', highlight: '#fbbf24' },
        { body: '#b91c1c', highlight: '#f87171' },
        { body: '#6d28d9', highlight: '#a78bfa' }
      ];
    }

    init() {
      if (!this.container) return;
      const q = this.question;
      this.isEn = window.EduUI.isEnglish(q);
      this.spelling = !!q.isSpelling;
      this.letters = this.spelling ? [...(q.optionsPool || [])] : [];
      const texts = this.spelling
        ? window.EduUI.shuffle(this.letters)
        : window.EduUI.pickOptions(q, 4);

      const sub = this.spelling
        ? (this.isEn ? 'Pop the letters in the right order' : 'فرقع الحروف بالترتيب الصحيح')
        : (this.isEn ? 'Pop the balloon with the right answer' : 'فرقع البالون الذي يحمل الإجابة الصحيحة');

      this.container.innerHTML = `
        <div class="balloon-game-root" dir="${this.isEn ? 'ltr' : 'rtl'}" style="align-items:center;">
          ${window.EduUI.header(q, '🎈', q.prompt, sub, 'btnBalloonAudio')}
          <div class="balloon-canvas-wrapper">
            <canvas id="balloonSkyCanvas" style="touch-action:none;"></canvas>
          </div>
          <div class="balloon-target-clue" id="balloonStatus" role="status" aria-live="polite"></div>
        </div>`;

      this.canvas = this.container.querySelector('#balloonSkyCanvas');
      this.ctx = this.canvas.getContext('2d');
      this.statusEl = this.container.querySelector('#balloonStatus');
      this.container.querySelector('#btnBalloonAudio').onclick = () =>
        this.onPlayAudio(this.spelling ? q.targetAnswer : q.prompt);
      this.updateStatus();

      this.resize();
      const n = texts.length;
      const rows = (this.w / n < 78) ? 2 : 1;
      const perRow = Math.ceil(n / rows);
      this.balloons = texts.map((text, i) => {
        const row = Math.floor(i / perRow);
        const inRow = Math.min(perRow, n - row * perRow);
        return {
          fx: ((i % perRow) + 0.5) / inRow,
          cell: 1 / perRow,
          y: this.h * (0.55 + row * 0.42) + (i % 2) * 22,
          text,
          color: this.palette[i % this.palette.length],
          speed: 24 + Math.random() * 10,
          phase: Math.random() * 6.28,
          popped: false
        };
      });

      this.canvas.onpointerdown = (e) => this.handlePointerDown(e);
      // Moving a finger or the mouse blows the balloons aside.
      this.canvas.onpointermove = (e) => { const r = this.canvas.getBoundingClientRect(); const mx = (e.clientX - r.left) * this.w / r.width; const my = (e.clientY - r.top) * this.h / r.height; this.balloons.forEach((b) => { const dx = b.fx * this.w - mx; if (Math.hypot(dx, b.y - my) < 110) b.push = Math.max(-1, Math.min(1, (b.push || 0) + Math.sign(e.movementX || 0) * 0.12)); }); };
      this._onResize = () => this.resize();
      window.addEventListener('resize', this._onResize);
      const tick = (t) => {
        const dt = Math.min(0.05, (t - (this.lastTime || t)) / 1000);
        this.lastTime = t;
        this.updateAndDraw(dt);
        this.animId = requestAnimationFrame(tick);
      };
      this.animId = requestAnimationFrame(tick);
    }

    resize() {
      const box = this.canvas.parentElement;
      const dpr = window.devicePixelRatio || 1;
      this.w = Math.max(280, box.clientWidth || 800);
      this.h = Math.max(260, box.clientHeight || 380);
      this.canvas.width = Math.round(this.w * dpr);
      this.canvas.height = Math.round(this.h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    updateStatus(msg) {
      if (!this.statusEl) return;
      const e = window.EduUI.esc;
      if (this.spelling) {
        const cells = this.letters.map((l, i) => `<span style="display:inline-flex;align-items:center;justify-content:center;min-width:34px;height:38px;margin:0 3px;border-radius:10px;font-size:20px;font-weight:800;border:2px ${i < this.nextLetter ? 'solid #047857;background:#d1fae5;color:#064e3b' : 'dashed #94a3b8;background:#fff;color:#475569'};">${i < this.nextLetter ? e(l) : '؟'}</span>`);
        this.statusEl.innerHTML = `<span>${this.isEn ? cells.join('').replace(/؟/g, '?') : cells.join('')}</span><strong>${e(msg || '')}</strong>`;
      } else {
        this.statusEl.innerHTML = `<strong>${e(msg || (this.isEn ? 'Take your time, Hero!' : 'فكّر على مهلك يا بطل!'))}</strong>`;
      }
    }

    radius(b) { return Math.max(32, Math.min(64, this.w * b.cell * 0.36, this.h * 0.19)); }

    /** Card width for texts that do not fit inside the balloon. */
    cardWidth(b) { return Math.min(230, this.w * b.cell - 12); }

    handlePointerDown(e) {
      if (this.isSolved) return;
      const rect = this.canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (this.w / rect.width);
      const y = (e.clientY - rect.top) * (this.h / rect.height);
      const hit = this.balloons.find((b) => {
        if (b.popped) return false;
        const cx = b.fx * this.w;
        const r = this.radius(b);
        if (Math.hypot(x - cx, y - b.y) <= r + 12) return true;
        const half = this.cardWidth(b) / 2;
        return b.card && Math.abs(x - cx) <= half && y > b.y && y < b.y + r + 78;
      });
      if (hit) this.pop(hit);
    }

    pop(b) {
      const right = this.spelling
        ? b.text === this.letters[this.nextLetter]
        : b.text === String(this.question.targetAnswer).trim();
      if (!right) {
        this.mistakes++;
        b.shake = 0.5;
        b.y = Math.min(this.h - 40, b.y + 24);
        const tip = String(this.question.explanation || '').trim();
        this.updateStatus(tip ? `💡 ${tip}` : (this.isEn ? 'Not this one. Try again!' : 'ليس هذا، حاول مرة أخرى!'));
        this.onPlayAudio(this.isEn ? 'Try again!' : 'حاول مرة أخرى!');
        return;
      }
      b.popped = true;
      this.burst(b.fx * this.w, b.y, b.color.body);
      if (window.soundSynth) window.soundSynth.playPop();
      if (this.spelling && ++this.nextLetter < this.letters.length) {
        this.updateStatus(this.isEn ? 'Great! Next letter' : 'أحسنت! الحرف التالي');
        this.onPlayAudio(b.text);
        return;
      }
      this.isSolved = true;
      this.updateStatus(this.isEn ? 'Correct! 🎉' : 'إجابة صحيحة! 🎉');
      this.onPlayAudio(this.question.targetAnswer);
      this.doneTimer = setTimeout(() => this.onComplete({ success: true, xp: 50 }), 1000);
    }

    burst(x, y, color) {
      for (let i = 0; i < 54; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = 120 + Math.random() * 260;
        this.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, r: 3 + Math.random() * 4, color: i % 2 ? '#fbbf24' : color, life: 1 });
      }
    }

    /** Splits text into at most three lines that fit the given width. */
    wrap(text, width) {
      const ctx = this.ctx;
      const lines = [];
      let line = '';
      for (const word of text.split(/\s+/)) {
        const next = line ? `${line} ${word}` : word;
        if (line && ctx.measureText(next).width > width) { lines.push(line); line = word; } else line = next;
      }
      lines.push(line);
      return lines;
    }

    updateAndDraw(dt) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const b of this.balloons) {
        if (b.popped) continue;
        const r = this.radius(b);
        b.y -= b.speed * dt;
        b.phase += dt;
        if (b.y < -r - 90) b.y = this.h + r;
        if (b.shake) b.shake = Math.max(0, b.shake - dt);
        const x = b.fx * this.w + (b.shake ? Math.sin(b.shake * 50) * 6 : Math.sin(b.phase) * 9 + (b.push || 0) * 12);

        ctx.font = `800 26px ${FONT}`;
        b.card = ctx.measureText(b.text).width > r * 1.5;

        // A shiny balloon that stretches as it rises, with a knot, a curling string and light from the sun.
        const L = window.Living; const puff = 1 + Math.sin(b.phase * 2.2) * 0.025; const lean = Math.sin(b.phase) * 0.06 + (b.push || 0) * 0.3; b.push = (b.push || 0) * (1 - dt * 2);
        ctx.strokeStyle = 'rgba(60,40,20,.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, b.y + r * 1.15);
        ctx.bezierCurveTo(x + Math.sin(b.phase * 2) * 9, b.y + r * 1.5, x - Math.sin(b.phase * 2 + 1) * 11, b.y + r * 1.8, x + Math.sin(b.phase * 2 + 2) * 9, b.y + r * 2.15); ctx.stroke();
        ctx.save(); ctx.translate(x, b.y); ctx.rotate(lean); ctx.scale(1 / puff, puff);
        ctx.fillStyle = b.color.body; ctx.beginPath(); ctx.moveTo(-r * 0.12, r * 1.24); ctx.lineTo(0, r * 1.06); ctx.lineTo(r * 0.12, r * 1.24); ctx.fill();
        const g = ctx.createRadialGradient(-r * 0.3, -r * 0.45, r * 0.05, 0, 0, r * 1.25); g.addColorStop(0, b.color.highlight); g.addColorStop(0.42, b.color.body); g.addColorStop(1, '#10132a');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, r * 1.12); ctx.bezierCurveTo(-r * 0.62, r * 0.82, -r * 1.02, r * 0.28, -r * 0.98, -r * 0.18); ctx.bezierCurveTo(-r * 0.94, -r * 0.82, -r * 0.45, -r * 1.12, 0, -r * 1.12); ctx.bezierCurveTo(r * 0.45, -r * 1.12, r * 0.94, -r * 0.82, r * 0.98, -r * 0.18); ctx.bezierCurveTo(r * 1.02, r * 0.28, r * 0.62, r * 0.82, 0, r * 1.12); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(-r * 0.5, -r * 0.58, r * 0.11, r * 0.27, 0.55, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); ctx.ellipse(r * 0.55, r * 0.42, r * 0.08, r * 0.3, 0.6, 0, 7); ctx.fill(); ctx.restore();
        if (b.card) { ctx.save(); ctx.translate(x, b.y); ctx.fillStyle = 'rgba(255,255,255,.92)'; const f = b.phase % 4 > 3.85; for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(k * r * 0.26, -r * 0.08, r * 0.15, f ? 1.5 : r * 0.2, 0, 0, 7); ctx.fill(); } ctx.fillStyle = '#1d1a1a'; if (!f) for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k * r * 0.26 + r * 0.03, -r * 0.05, r * 0.08, 0, 7); ctx.fill(); } ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, r * 0.2, r * 0.22, 0.25, Math.PI - 0.25); ctx.stroke(); ctx.restore(); }

        if (b.card) {
          const w = this.cardWidth(b);
          ctx.font = `800 18px ${FONT}`;
          const lines = this.wrap(b.text, w - 16);
          const h = lines.length * 23 + 14;
          const top = b.y + r + 18; ctx.save(); ctx.translate(x, top); ctx.rotate(Math.sin(b.phase * 1.3) * 0.04); ctx.translate(-x, -top);
          ctx.fillStyle = window.Living.grad(ctx, 0, top, 0, top + h, '#fffdf4', '#f7e2b2');
          ctx.strokeStyle = b.color.body;
          ctx.lineWidth = 3;
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(x - w / 2, top, w, h, 12); else ctx.rect(x - w / 2, top, w, h);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#0f172a';
          lines.forEach((l, i) => ctx.fillText(l, x, top + 19 + i * 23)); ctx.restore();
        } else {
          ctx.fillStyle = '#ffffff';
          ctx.fillText(b.text, x, b.y);
        }
      }
      this.particles = this.particles.filter((p) => (p.life -= dt * 1.3) > 0);
      for (const p of this.particles) {
        p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.life * 14 + p.r); ctx.beginPath(); ctx.moveTo(-p.r * 1.6, 0); ctx.quadraticCurveTo(0, -p.r * 1.5, p.r * 1.6, 0); ctx.quadraticCurveTo(0, p.r * 0.7, -p.r * 1.6, 0); ctx.fill(); ctx.restore();
      }
      ctx.globalAlpha = 1;
    }

    destroy() {
      if (this.animId) cancelAnimationFrame(this.animId);
      clearTimeout(this.doneTimer);
      if (this._onResize) window.removeEventListener('resize', this._onResize);
      if (this.container) this.container.innerHTML = '';
      this.balloons = [];
      this.particles = [];
    }
  }

  window.BalloonPopEngine = BalloonPopEngine;
  if (window.GameRouter) window.GameRouter.registerEngine('balloon', BalloonPopEngine);
})(window);
