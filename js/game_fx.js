/**
 * EduHeroes motion layer (game_fx.js): sparks where the child touches, a companion that reacts,
 * and stars that fly to the counter. It only watches the games; it never changes answers or scores.
 */
(function (window) {
  'use strict';
  const COLORS = ['#facc15', '#f97316', '#22c55e', '#0ea5e9', '#ec4899'];
  const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const FX = {
    parts: [], x: 0, y: 0,

    /** The hero, in the cape the child picked on the map. */
    hero(cape) {
      return `<svg viewBox="0 0 120 170">
        <path class="fx-cape" d="M42 84 Q14 128 24 158 L96 158 Q106 128 78 84Z" fill="${cape}"/>
        <rect x="42" y="126" width="15" height="34" rx="7" fill="#1d4ed8"/><rect x="63" y="126" width="15" height="34" rx="7" fill="#1d4ed8"/>
        <ellipse cx="48" cy="161" rx="12" ry="7" fill="#fff" stroke="#94a3b8"/><ellipse cx="72" cy="161" rx="12" ry="7" fill="#fff" stroke="#94a3b8"/>
        <g class="fx-arm"><rect x="22" y="88" width="14" height="38" rx="7" fill="#facc15"/><circle cx="29" cy="127" r="8" fill="#d99a6c"/></g>
        <g class="fx-arm r"><rect x="84" y="88" width="14" height="38" rx="7" fill="#facc15"/><circle cx="91" cy="127" r="8" fill="#d99a6c"/></g>
        <rect x="34" y="80" width="52" height="54" rx="22" fill="#facc15"/><path d="M60 94l4 8 9 1-6 7 1 9-8-4-8 4 1-9-6-7 9-1z" fill="#e11d48"/>
        <circle cx="21" cy="52" r="7" fill="#d99a6c"/><circle cx="99" cy="52" r="7" fill="#d99a6c"/>
        <circle cx="60" cy="48" r="38" fill="#d99a6c"/><path d="M22 44 Q22 6 60 6 Q98 6 98 44 Q80 28 60 30 Q40 28 22 44Z" fill="#3b2314"/>
        <path d="M22 42 Q60 24 98 42 L98 50 Q60 32 22 50Z" fill="#e11d48"/>
        <circle cx="46" cy="57" r="6" fill="#1c1917"/><circle cx="74" cy="57" r="6" fill="#1c1917"/><circle cx="48" cy="55" r="2" fill="#fff"/><circle cx="76" cy="55" r="2" fill="#fff"/>
        <path class="fx-smile" d="M46 70 Q60 82 74 70" fill="none" stroke="#7c2d12" stroke-width="4" stroke-linecap="round"/>
        <path class="fx-sad" d="M49 76 Q60 68 71 76" fill="none" stroke="#7c2d12" stroke-width="4" stroke-linecap="round"/></svg>`;
    },
    capeColor() {
      try { return JSON.parse(localStorage.getItem('eduheroes_map')).cape || '#e11d48'; } catch (e) { return '#e11d48'; }
    },
    setCape(color) {
      const c = this.buddy && this.buddy.querySelector('.fx-cape');
      if (c) c.setAttribute('fill', color);
    },

    init() {
      if (this.canvas) return;
      this.canvas = document.createElement('canvas');
      this.canvas.className = 'fx-canvas';
      this.canvas.setAttribute('aria-hidden', 'true');
      this.buddy = document.createElement('div');
      this.buddy.className = 'fx-buddy';
      this.buddy.setAttribute('aria-hidden', 'true');
      this.buddy.innerHTML = this.hero(this.capeColor());
      document.body.append(this.canvas, this.buddy);
      this.ctx = this.canvas.getContext('2d');
      document.addEventListener('pointerdown', (e) => { this.x = e.clientX; this.y = e.clientY; }, true);
      const s = window.soundSynth;
      if (s) {
        ['playPop', 'playSnap', 'playChime'].forEach((name) => {
          const old = s[name];
          if (!old) return;
          s[name] = function () { FX.sparks(FX.x, FX.y, name === 'playPop' ? 7 : 18); return old.apply(this, arguments); };
        });
      }
    },

    /** Called by the router for each new game. */
    watch(engine, gameId) {
      this.init();
      const mount = document.getElementById('gameMountContainer');
      if (mount) mount.dataset.game = gameId;
      this.buddy.classList.toggle('off', gameId === 'runner');
      let n = engine.mistakes || 0;
      Object.defineProperty(engine, 'mistakes', {
        configurable: true, enumerable: true,
        get: () => n,
        set: (v) => { if (v > n) FX.wrong(gameId); n = v; }
      });
    },

    mood(name, ms) {
      this.buddy.classList.remove('happy', 'oops');
      void this.buddy.offsetWidth;
      this.buddy.classList.add(name);
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.buddy.classList.remove(name), ms);
    },

    wrong(gameId) {
      this.mood('oops', 900);
      const mount = document.getElementById('gameMountContainer');
      if (!mount || calm() || gameId === 'runner') return;
      mount.animate([{ translate: '0' }, { translate: '-9px' }, { translate: '8px' }, { translate: '-5px' }, { translate: '0' }], { duration: 320 });
    },

    win(stars) {
      this.init();
      this.mood('happy', 1500);
      if (calm()) return;
      const to = document.getElementById('starVal');
      const box = document.getElementById('gameMountContainer');
      if (!to || !box) return;
      const a = box.getBoundingClientRect();
      const b = to.getBoundingClientRect();
      for (let i = 0; i < stars; i++) {
        const el = document.createElement('div');
        el.className = 'fx-star';
        el.textContent = '⭐';
        document.body.append(el);
        const x = a.left + a.width / 2 + (i - (stars - 1) / 2) * 90;
        const y = a.top + a.height / 2;
        const anim = el.animate([
          { transform: `translate(${x}px, ${y}px) scale(0) rotate(-90deg)` },
          { transform: `translate(${x}px, ${y - 60}px) scale(2.4) rotate(0deg)`, offset: 0.4, easing: 'ease-in' },
          { transform: `translate(${b.left}px, ${b.top}px) scale(.6) rotate(220deg)` }
        ], { duration: 1000, delay: i * 130, easing: 'cubic-bezier(.2,1.4,.4,1)', fill: 'both' });
        anim.onfinish = () => {
          el.remove();
          this.sparks(b.left + 10, b.top + 10, 8);
          to.animate([{ scale: '1' }, { scale: '1.7' }, { scale: '1' }], { duration: 260 });
        };
      }
      this.sparks(a.left + a.width / 2, a.top + a.height / 2, 40);
    },

    sparks(x, y, n) {
      if (!this.canvas || calm() || (!x && !y)) return;
      for (let i = 0; i < n; i++) {
        const an = Math.random() * 7;
        const v = 80 + Math.random() * 260;
        this.parts.push({ x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v - 120, r: 3 + Math.random() * 5, life: 0.7, c: COLORS[i % 5] });
      }
      if (!this.running) { this.running = true; this.last = 0; requestAnimationFrame((t) => this.tick(t)); }
    },

    tick(t) {
      const dt = Math.min(0.05, (t - (this.last || t)) / 1000);
      this.last = t;
      const c = this.canvas;
      if (c.width !== window.innerWidth || c.height !== window.innerHeight) { c.width = window.innerWidth; c.height = window.innerHeight; }
      this.ctx.clearRect(0, 0, c.width, c.height);
      this.parts = this.parts.filter((p) => {
        p.life -= dt; p.vy += 620 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.life <= 0) return false;
        this.ctx.globalAlpha = Math.min(1, p.life * 2.5);
        this.ctx.fillStyle = p.c;
        this.ctx.beginPath(); this.ctx.arc(p.x, p.y, p.r, 0, 7); this.ctx.fill();
        return true;
      });
      this.ctx.globalAlpha = 1;
      if (this.parts.length) requestAnimationFrame((n) => this.tick(n));
      else { this.running = false; this.ctx.clearRect(0, 0, c.width, c.height); }
    }
  };
  window.GameFX = FX;
})(window);
