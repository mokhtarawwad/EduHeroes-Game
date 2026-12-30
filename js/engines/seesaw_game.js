/**
 * EduHeroes Game 4 — ميزان النيل التفاعلي (seesaw_game.js)
 * The balance always shows the numbers of the current question:
 * - equal:  left pan holds N, the child builds N on the right.
 * - add:    the right pan already holds A, the child adds what is missing to reach B.
 * - torque: mass × distance (Grade 4); the child finds the mass at the asked distance.
 */
(function (window) {
  'use strict';

  class SeesawEngine {
    constructor(options = {}) {
      this.container = options.container;
      this.question = options.question || {};
      this.onComplete = options.onComplete || (() => {});
      this.onPlayAudio = options.onPlayAudio || (() => {});
      this.angle = 0;
      this.targetAngle = 0;
      this.animId = null;
      this.isSolved = false;
      this.mistakes = 0;
      this.placed = [];
      this.nextId = 1;
    }

    init() {
      if (!this.container) return;
      const p = this.question.interactivePayload || {};
      this.placed = [];
      this.fixed = 0;
      this.rightPeg = 1;
      this.leftPeg = 1;

      if (p.left_pan && p.required_weight) {
        this.mode = 'torque';
        this.leftWeight = Number(p.left_pan.weight);
        this.leftPeg = Number(p.left_pan.distance);
        this.rightPeg = Number(p.right_distance);
        this.needed = Number(p.required_weight);
      } else {
        this.leftWeight = Number(p.target_weight);
        this.fixed = Number(p.left_weight) < this.leftWeight ? Number(p.left_weight) : 0;
        this.mode = this.fixed ? 'add' : 'equal';
        this.needed = this.leftWeight - this.fixed;
      }
      this.show = p.show || ''; // a sum to work out instead of a ready number
      this.weights = this.buildWeights(p);
      this.render();
      this.refresh();

      let last = 0;
      const tick = (t) => {
        const dt = Math.min(0.05, (t - (last || t)) / 1000);
        last = t;
        // Same settling speed on every screen refresh rate.
        this.angle += (this.targetAngle - this.angle) * (1 - Math.exp(-7 * dt));
        if (this.beam) {
          this.beam.style.transform = `translate(-50%, -50%) rotate(${this.angle.toFixed(2)}deg)`;
          this.beam.querySelectorAll('.placed-weight-block').forEach((b) => {
            b.style.transform = `rotate(${(-this.angle).toFixed(2)}deg)`;
          });
        }
        this.animId = requestAnimationFrame(tick);
      };
      this.animId = requestAnimationFrame(tick);
    }

    /** Five weights at most; the needed amount can always be reached. */
    buildWeights(p) {
      const n = this.needed;
      const half = Math.floor(n / 2);
      // Building a number means adding weights, so the exact weight is not on offer.
      const compose = this.mode === 'equal' && n > 1;
      const set = new Set(compose ? [] : [n]);
      const given = (p.available_weights || p.distractor_weights || this.question.optionsPool || [])
        .map((v) => parseInt(v, 10)).filter((v) => v > 0);
      [1, half, n - half, ...given, n + 1, n + 2].forEach((v) => {
        if (v > 0 && set.size < 5 && !(compose && v >= n)) set.add(v);
      });
      return [...set].sort((a, b) => a - b);
    }

    left() { return this.leftWeight * this.leftPeg; }
    right() { return (this.fixed + this.placed.reduce((s, l) => s + l.weight, 0)) * this.rightPeg; }
    unit() { return this.mode === 'torque' ? 'كجم.م' : ''; }

    /** Horizontal place of a peg on the beam, in percent. */
    pegX(side, peg) {
      if (this.mode !== 'torque') return side === 'left' ? 14 : 86;
      return side === 'left' ? 50 - peg * 9 : 50 + peg * 9;
    }

    pegHtml(side, peg, active, label) {
      return `
        <div class="peg-slot ${active && side === 'right' ? 'interactive-peg' : ''}" data-side="${side}" style="position:absolute;left:${this.pegX(side, peg)}%;top:-14px;transform:translateX(-50%);z-index:20;">
          <div class="peg-pin"></div>
          <span class="peg-label" style="white-space:nowrap;${active ? `background:${side === 'left' ? '#92400e' : '#075985'};color:#fff;` : ''}">${label}</span>
          ${active ? `<div class="placed-loads-stack" id="${side}Stack"></div>` : ''}
        </div>`;
    }

    render() {
      const sub = {
        equal: this.show ? 'احسب الناحية الشمال، وحط قدها في اليمين' : `ضع أوزاناً مجموعها ${this.leftWeight} في الكفة اليمنى`,
        add: this.show ? `في الكفة اليمنى ${this.fixed}. كمّل لحد ما تتساوى مع الشمال` : `في الكفة اليمنى ${this.fixed}. أضف ما ينقصها لتصل إلى ${this.leftWeight}`,
        torque: `العزم = الكتلة × المسافة. ضع الكتلة المناسبة عند ${this.rightPeg} م`
      }[this.mode];
      let pegs = '';
      if (this.mode === 'torque') {
        const max = Math.max(4, this.leftPeg, this.rightPeg);
        for (let i = 1; i <= max; i++) {
          pegs += this.pegHtml('left', i, i === this.leftPeg, `${i}م`) + this.pegHtml('right', i, i === this.rightPeg, `${i}م`);
        }
      } else {
        pegs = this.pegHtml('left', 1, true, 'الهدف') + this.pegHtml('right', 1, true, 'كفتك');
      }

      this.container.innerHTML = `
        <div class="seesaw-game-root w-full h-full flex flex-col items-center justify-between p-3 select-none" dir="rtl" style="overflow-y:auto;">
          ${window.EduUI.header(this.question, '⚖️', this.question.prompt, sub, 'btnSeesawAudio')}
          <div class="seesaw-stage-area relative w-full max-w-4xl flex-1 flex flex-col items-center justify-between p-3 rounded-2xl" style="background:linear-gradient(#f0f9ff,#ffffff 50%,#fffbeb);border:2px solid #cbd5e1;min-height:270px;">
            <div class="w-full flex items-center justify-between px-4 py-1.5 text-sm font-bold" dir="ltr" style="color:#0f172a;">
              <span dir="rtl">اليسرى: <strong id="hudLeftTorque" dir="ltr">${this.show || this.left()}</strong> ${this.unit()}</span>
              <span dir="rtl">اليمنى: <strong id="hudRightTorque"></strong> ${this.unit()}</span>
            </div>
            <div class="relative w-full max-w-3xl flex items-center justify-center" style="height:200px;">
              <div id="physicsBeam" class="seesaw-beam" style="direction:ltr !important;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:90%;">
                <div class="seesaw-pivot-pin" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:25;">0</div>
                ${pegs}
              </div>
              <div class="seesaw-fulcrum"></div>
              <div class="seesaw-fulcrum-base"></div>
            </div>
            <div id="seesawActionFeedback" role="status" aria-live="polite" class="w-full max-w-xl text-center py-2 px-4 rounded-xl text-sm font-extrabold"></div>
          </div>
          <div class="w-full max-w-4xl flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl mt-1" style="background:#f1f5f9;border:1px solid #e2e8f0;">
            <div class="flex flex-wrap items-center gap-2" id="weightsPickerTray">
              ${this.weights.map((w) => `<button type="button" data-weight="${w}" class="btn-phys-weight" style="min-width:60px;min-height:56px;background:#fff;color:#0c4a6e;border:2px solid #0284c7;border-radius:14px;font-size:20px;font-weight:800;box-shadow:0 4px 0 #bae6fd;">${w}${this.mode === 'torque' ? ' <small>كجم</small>' : ''}${w <= 10 ? `<span class="weight-dots" aria-hidden="true">${'●'.repeat(w)}</span>` : ''}</button>`).join('')}
            </div>
            <button type="button" id="btnResetSeesaw" class="btn-hud-action btn-amber" style="min-height:44px;">🔄 تفريغ الكفة</button>
          </div>
        </div>`;

      this.beam = this.container.querySelector('#physicsBeam');
      this.container.querySelector('#btnSeesawAudio').onclick = () => this.onPlayAudio(this.question.prompt);
      this.container.querySelector('#btnResetSeesaw').onclick = () => {
        if (this.isSolved) return;
        this.placed = [];
        this.refresh();
      };
      this.container.querySelectorAll('.btn-phys-weight').forEach((btn) => {
        btn.onclick = () => this.add(Number(btn.dataset.weight));
        btn.draggable = true;
        btn.ondragstart = (e) => e.dataTransfer.setData('text/plain', btn.dataset.weight);
      });
      const pan = this.container.querySelector('.interactive-peg');
      pan.ondragover = (e) => e.preventDefault();
      pan.ondrop = (e) => {
        e.preventDefault();
        const w = parseInt(e.dataTransfer.getData('text/plain'), 10);
        if (w) this.add(w);
      };
    }

    add(weight) {
      if (this.isSolved) return;
      if (this.placed.length >= 6) { this.feedback('الكفة ممتلئة. المس وزناً لإزالته', 'bad'); return; }
      const wasUnder = this.right() <= this.left();
      this.placed.push({ id: this.nextId++, weight });
      if (wasUnder && this.right() > this.left()) this.mistakes++;
      if (window.soundSynth) window.soundSynth.playPop();
      this.refresh();
    }

    block(weight, color, id) {
      const tag = id ? 'button type="button"' : 'div';
      return `<${tag} class="placed-weight-block" ${id ? `data-load="${id}" title="المس للإزالة"` : ''} dir="ltr" style="min-width:46px;padding:0 8px;white-space:nowrap;height:30px;background:${color};color:#fff;border:2px solid #0f172a33;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:900;">${weight}</${id ? 'button' : 'div'}>`;
    }

    feedback(text, kind) {
      const el = this.container.querySelector('#seesawActionFeedback');
      const c = { good: ['#047857', '#fff'], bad: ['#ffe4e6', '#881337'], info: ['#fffbeb', '#78350f'] }[kind];
      el.style.background = c[0];
      el.style.color = c[1];
      el.textContent = text;
    }

    refresh() {
      const l = this.left();
      const r = this.right();
      this.container.querySelector('#leftStack').innerHTML = this.block(this.show || this.leftWeight, '#92400e');
      const stack = this.container.querySelector('#rightStack');
      stack.innerHTML = (this.fixed ? this.block(this.fixed, '#475569') : '') +
        this.placed.map((x) => this.block(x.weight, '#0369a1', x.id)).join('');
      stack.querySelectorAll('[data-load]').forEach((el) => {
        el.onclick = () => {
          if (this.isSolved) return;
          this.placed = this.placed.filter((x) => x.id !== Number(el.dataset.load));
          this.refresh();
        };
      });
      this.container.querySelector('#hudRightTorque').textContent = r;
      this.targetAngle = l === r ? 0 : Math.sign(r - l) * Math.min(14, 4 + Math.abs(r - l) / l * 14);

      if (l === r && this.placed.length) {
        this.isSolved = true;
        const sum = this.placed.map((x) => x.weight).join(' + ');
        this.feedback(this.mode === 'add' ? `🎉 توازن! ${this.fixed} + ${sum} = ${this.leftWeight}`
          : (this.mode === 'torque' ? `🎉 توازن! ${this.leftWeight} × ${this.leftPeg} = ${this.needed} × ${this.rightPeg}` : `🎉 توازن! ${sum} = ${this.leftWeight}`), 'good');
        this.onPlayAudio('أحسنت! حققت التوازن');
        this.doneTimer = setTimeout(() => this.onComplete({ success: true, xp: 50 }), 1900);
      } else if (r > l) {
        this.feedback('الكفة اليمنى أثقل. المس وزناً أزرق لإزالته', 'bad');
      } else {
        this.feedback('الكفة اليمنى أخف. المس وزناً لإضافته', 'info');
      }
    }

    destroy() {
      if (this.animId) cancelAnimationFrame(this.animId);
      clearTimeout(this.doneTimer);
      this.beam = null;
      if (this.container) this.container.innerHTML = '';
    }
  }

  window.SeesawEngine = SeesawEngine;
  if (window.GameRouter) window.GameRouter.registerEngine('seesaw', SeesawEngine);
})(window);
