/**
 * Challenge games: the shared stage. Each game asks the current question on a canvas world, its level grows by one after every win
 * and is kept for the player. A wrong pick never costs anything: it fades, says why, and the child goes on.
 */
(function (window) {
  'use strict';
  const L = window.Living; const FONT = '"Readex Pro", "Cairo", sans-serif'; const GEMS = ['blue', 'red', 'green', 'gold']; const HEX = { blue: '#1482d6', red: '#d11a40', green: '#17864c', gold: '#c07a06' };
  let ac = null;
  function tone(f, to, d, v = 0.1, type = 'triangle', at = 0) { if (localStorage.getItem('eduheroes_muted') === 'true') return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const t = ac.currentTime + at; const o = ac.createOscillator(); const g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + 0.02); } catch (e) { /* no sound device */ } }

  class Quest {
    constructor(o = {}) { this.container = o.container; this.question = o.question || {}; this.onComplete = o.onComplete || (() => {}); this.onPlayAudio = o.onPlayAudio || (() => {}); this.mistakes = 0; this.hintsUsed = 0; this.t = 0; this.parts = []; this.level = L.level(this.constructor.ID); }
    init() {
      if (!this.container) return; const q = this.question; const en = this.en = window.EduUI.isEnglish(q); const e = window.EduUI.esc; const C = this.constructor; const answer = String(q.targetAnswer).trim();
      this.options = window.EduUI.pickOptions(q, 4).map((text, i) => ({ text, i, gem: GEMS[i], hex: HEX[GEMS[i]], right: text === answer, gone: false }));
      this.container.innerHTML = `<div class="quest-root" dir="${en ? 'ltr' : 'rtl'}">${window.EduUI.header(q, C.ICON, q.prompt, en ? C.SUB[1] : C.SUB[0], 'btnQuestAudio')}
        <div class="quest-stage"><canvas tabindex="0" aria-label="${e(en ? C.SUB[1] : C.SUB[0])}"></canvas></div><div class="quest-key" aria-hidden="true"${this.options.some((o) => o.text.length > 14) ? '' : ' hidden'}>${this.options.map((o) => `<span style="--c:${o.hex}" dir="auto"><i></i>${e(o.text)}</span>`).join('')}</div>
        <div class="quest-bar"><span class="game-level">${en ? 'Level' : 'المستوى'} ${this.level.toLocaleString(en ? 'en-US' : 'ar-EG')}</span><span class="quest-tip" role="status" aria-live="polite"></span><button type="button" class="quest-help">💡 ${en ? 'Help me' : 'ساعدني'}</button></div></div>`;
      const $ = (s) => this.container.querySelector(s); this.canvas = $('canvas'); this.c = this.canvas.getContext('2d'); this.tipEl = $('.quest-tip'); $('#btnQuestAudio').onclick = () => this.onPlayAudio(q.prompt); $('.quest-help').onclick = () => { this.hintsUsed++; this.help(); };
      this.fit(true); this.setup(); this.fit();
      this.ro = new ResizeObserver(() => this.fit()); this.ro.observe(this.canvas.parentElement);
      const at = (e2) => { const b = this.canvas.getBoundingClientRect(); return [e2.clientX - b.left, e2.clientY - b.top]; };
      this.canvas.onpointerdown = (e2) => { this.canvas.focus({ preventScroll: true }); try { this.canvas.setPointerCapture(e2.pointerId); } catch (x) { /* synthetic pointer */ } if (!this.over) this.down(...at(e2)); }; this.canvas.onpointermove = (e2) => { if (!this.over) this.drag(...at(e2)); }; this.canvas.onpointerup = this.canvas.onpointercancel = (e2) => { if (!this.over) this.release(...at(e2)); };
      this.onKey = (e2) => { if (this.over || /INPUT|TEXTAREA|BUTTON|SELECT/.test((e2.target || {}).tagName || '')) return; if (this.key(e2.key)) e2.preventDefault(); }; window.addEventListener('keydown', this.onKey);
      let last = 0; const loop = (n) => { this.raf = requestAnimationFrame(loop); if (document.hidden) return; const dt = Math.min(0.05, (n - (last || n)) / 1000); last = n; this.t += dt; const c = this.c; c.setTransform(this.d, 0, 0, this.d, 0, 0); c.clearRect(0, 0, this.w, this.h); this.step(dt); this.sparks(dt); }; this.raf = requestAnimationFrame(loop);
    }
    fit(first) { const b = this.canvas.parentElement; const w = b.clientWidth || 700; const h = b.clientHeight || 360; if (!first && w === this.w && h === this.h && this.laid) return; this.w = w; this.h = h; this.d = Math.min(2, window.devicePixelRatio || 1); this.canvas.width = w * this.d; this.canvas.height = h * this.d; if (!first) { this.laid = true; this.layout(); } }
    down() {} drag() {} release() {} key() { return false; } help() {} layout() {}
    tip(ar, en, good) { this.tipEl.textContent = this.en ? en : ar; this.tipEl.classList.toggle('good', !!good); }
    burst(x, y, cols, n = 26, v = 230) { if (L.calm()) return; for (let i = 0; i < n; i++) { const a = Math.random() * 7; const s = v * (0.3 + Math.random()); this.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 90, r: 2 + Math.random() * 6, a, life: 0.6 + Math.random() * 0.5, c: cols[i % cols.length] }); } }
    sparks(dt) { const c = this.c; this.parts = this.parts.filter((p) => (p.life -= dt) > 0); for (const p of this.parts) { p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += dt * 8; c.save(); c.globalAlpha = Math.min(1, p.life * 2.4); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.c; c.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2); c.restore(); } }
    /** A papyrus label; long answers wrap to two or three lines. */
    label(text, x, y, maxW, size = 20, border = '#a8672b', dim = false) { const c = this.c; c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = /[\u0600-\u06FF]/.test(text) ? 'rtl' : 'ltr'; let lines; for (;; size -= 1) { c.font = `800 ${size}px ${FONT}`; lines = []; let l = ''; for (const w of text.split(/\s+/)) { const n = l ? `${l} ${w}` : w; if (l && c.measureText(n).width > maxW) { lines.push(l); l = w; } else l = n; } lines.push(l); if ((lines.length <= 3 && Math.max(...lines.map((k) => c.measureText(k).width)) <= maxW) || size <= 13) break; } const w = Math.max(...lines.map((k) => c.measureText(k).width)) + 20; const h = lines.length * size * 1.25 + 10; x = Math.max(w / 2 + 2, Math.min(this.w - w / 2 - 2, x)); y = Math.max(h / 2 + 2, Math.min(this.h - h / 2 - 2, y)); c.globalAlpha = dim ? 0.45 : 1; c.fillStyle = 'rgba(40,20,5,.35)'; L.round(c, x - w / 2, y - h / 2 + 4, w, h, 10); c.fill(); c.fillStyle = L.grad(c, 0, y - h / 2, 0, y + h / 2, '#fffdf4', '#f7e2b2'); L.round(c, x - w / 2, y - h / 2, w, h, 10); c.fill(); c.lineWidth = 3; c.strokeStyle = border; c.stroke(); c.fillStyle = '#2b1606'; lines.forEach((k, i) => c.fillText(k, x, y + (i - (lines.length - 1) / 2) * size * 1.25 + 1)); c.restore(); return { w, h, x, y }; }
    /** The child picked an answer. Returns true when it is right. */
    pick(o, x, y) {
      if (this.over || o.gone) return false; if (o.right) { this.over = true; [523, 659, 784, 1046].forEach((f, i) => tone(f, f * 1.01, 0.24, 0.12, 'triangle', i * 0.09)); this.burst(x, y, ['#ffd34d', '#ffffff', o.hex, '#22c55e'], 70, 340); const n = L.levelUp(this.constructor.ID); this.tip(`برافو! ${o.text}. وصلت للمستوى ${n.toLocaleString('ar-EG')}`, `Well done! ${o.text}. You reached level ${n}`, true); this.onPlayAudio(this.en ? 'Well done! Correct answer' : 'أحسنت! إجابة صحيحة'); this.doneTimer = setTimeout(() => this.onComplete({ success: true, xp: 50 + Math.min(50, this.level * 5) }), 1900); return true; }
      o.gone = true; this.mistakes++; tone(230, 150, 0.25, 0.1, 'sine'); this.burst(x, y, ['#b9a184', '#8d7558'], 18, 150); const s = this.container.querySelectorAll('.quest-key span')[o.i]; if (s) s.classList.add('no'); const why = String(this.question.explanation || '').trim(); this.tip(why ? `💡 ${why}` : 'مش دي. فكّر تاني، قدامك وقت.', why ? `💡 ${why}` : 'Not this one. Think again, there is time.'); return false;
    }
    destroy() { cancelAnimationFrame(this.raf); clearTimeout(this.doneTimer); if (this.ro) this.ro.disconnect(); window.removeEventListener('keydown', this.onKey); if (this.container) this.container.innerHTML = ''; }
  }
  Object.assign(L, { Quest, tone, HEX, FONT });
})(window);
