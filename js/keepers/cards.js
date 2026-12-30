/**
 * Nile Keepers: power cards that work the way a lesson works. The card is the idea: "half" halves a cloud, "ten" pays at every tenth flower.
 * A card can be offered only after the lesson that teaches its idea.
 */
(function () {
  const World = window.KeepersWorld; const P = World.prototype; const POWERS = World.POWERS; const SVG = window.KeepersArt.svg; const TAU = Math.PI * 2;
  const wrap = (b) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect x="8" y="5" width="84" height="90" rx="14" fill="#2563a8"/><rect x="15" y="12" width="70" height="76" rx="9" fill="#f7ecd2"/>${b}</svg>`; const txt = (t, x = 50, y = 62, s = 34, c = '#7c2d12') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Cairo, sans-serif" font-weight="900" font-size="${s}" fill="${c}">${t}</text>`; const dot = (x, y, c, r = 8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  Object.assign(SVG, {
    cDouble: wrap(`${dot(34, 38, '#38a3d8', 11)}${dot(66, 38, '#38a3d8', 11)}${txt('×2', 50, 78, 30)}`), cTen: wrap(`${Array.from({ length: 10 }, (_, i) => dot(26 + (i % 5) * 12, 28 + (i / 5 | 0) * 14, '#e08e00', 5)).join('')}${txt('10', 50, 80, 32)}`),
    cHalf: wrap('<circle cx="50" cy="50" r="27" fill="#d9c39a"/><path d="M50 23a27 27 0 0 1 0 54z" fill="#d9480f"/><path d="M50 18v64" stroke="#7c2d12" stroke-width="4"/>'), cPattern: wrap(`${dot(28, 50, '#38a3d8')}${dot(46, 50, '#38a3d8')}${dot(68, 50, '#d9480f', 12)}`),
    cGroups: wrap(`${[[30, 34], [70, 34], [50, 66]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="17" ry="13" fill="#cfe8c0"/>${dot(x - 6, y, '#4d7c2a', 5)}${dot(x + 6, y, '#4d7c2a', 5)}`).join('')}`), cMeasure: wrap(`<path d="M20 42h60v22H20z" fill="#e8b84a"/><path d="M28 42v10M38 42v7M48 42v10M58 42v7M68 42v10" stroke="#7c2d12" stroke-width="3"/>`),
    cClock: wrap('<circle cx="50" cy="50" r="27" fill="#ffffff"/><circle cx="50" cy="50" r="27" fill="none" stroke="#7c2d12" stroke-width="5"/><path d="M50 50V32M50 50h13" stroke="#7c2d12" stroke-width="5" stroke-linecap="round"/>'), cShape: wrap('<path d="M50 22l26 46H24z" fill="#2a9d8f"/><circle cx="50" cy="22" r="6" fill="#38a3d8"/><circle cx="24" cy="68" r="6" fill="#38a3d8"/><circle cx="76" cy="68" r="6" fill="#38a3d8"/>')
  });
  /** `g1` and `g4`: the lesson that opens the card and the idea written on it. */
  Object.assign(POWERS, {
    double: { learn: true, icon: 'cDouble', name: 'كارت الضعف', does: ['كل رشاش ينزل معه توأم: 2', 'كل رشاش يصبح 3', 'كل رشاش يصبح 4'], g1: ['نجمع معاً', 'الضعف يعني العدد ومثله معه.'], g4: ['المقارنة باستخدام عملية الضرب', 'مرتان وثلاث مرات وأربع: هذا هو الضرب.'], g4b: ['الضرب في عدد صحيح', 'نكرر الكسر مرتين وثلاثاً وأربعاً.'] },
    ten: { learn: true, icon: 'cTen', name: 'كارت العشرة', does: ['كل 10 زهور تنزل 2 رشاش', 'كل 10 زهور تنزل 4 رشاشات', 'كل 10 زهور تنزل 6 رشاشات'], g1: ['أصدقاء العشرة', 'لما نكمل عشرة نعمل مجموعة جديدة.'], g4: ['تغيير القيم المكانية', '10 آحاد تصبح عشرة واحدة.'], g4b: ['استكشاف الكسور العشرية', '10 أعشار تصبح واحداً صحيحاً.'] },
    half: { learn: true, icon: 'cHalf', name: 'كارت النصف', does: ['أول قطرة تشيل نصف قوة السحابة', 'يبقى الربع فقط', 'يبقى الثمن فقط'], g1: ['النصف', 'النصف يعني جزءان متساويان.'], g4: ['استكشاف باقي القسمة', 'نصف، ثم ربع، ثم ثمن: كل مرة نقسم على 2.'], g4b: ['كسور الوحدة', 'كلما كبر المقام صغر الجزء.'] },
    pattern: { learn: true, icon: 'cPattern', name: 'كارت النمط', does: ['قطرة، قطرة، ثم نافورة من 6', 'كل ثالث مرة نافورة من 8', 'كل ثالث مرة نافورة من 10'], g1: ['العدد التالي', 'النمط يتكرر، فنعرف ماذا بعد.'], g4: ['خواص عملية الجمع', 'النمط يتكرر كل 3: هذه مضاعفات الثلاثة.'], g4b: ['مزيد من تحليل الكسور', 'النمط يتكرر كل 3 مرات.'] },
    groups: { learn: true, icon: 'cGroups', name: 'كارت المجموعات', does: ['كل ثالث زهرة تعطي نجمة زيادة', 'نجمتين زيادة', '3 نجوم زيادة'], g1: ['مكونات العدد', 'المجموعات المتساوية نعدّها بالقفز.'], g4: ['تطبيق الأنماط في عملية الضرب', 'مجموعات متساوية يعني ضرب.'], g4b: ['الكسور والأعداد الكسرية', 'كل 3 أثلاث تكمل مجموعة.'] },
    measure: { learn: true, icon: 'cMeasure', name: 'كارت القياس', does: ['الماء يصل أبعد بخطوتين', 'أبعد بـ 4 خطوات', 'أبعد بـ 6 خطوات'], g1: ['القياس بأشياء من حولي', 'نقيس بخطوات متساوية.'], g4: ['قياس الطول', 'المسافة نقيسها بوحدات متساوية.'], g4b: ['استخدام المنقلة', 'نقيس من الصفر دائماً.'] },
    clock: { learn: true, icon: 'cClock', name: 'كارت الساعة', does: ['كل 12 ثانية يهدأ الغبار 3 ثوانٍ', 'يهدأ 4 ثوانٍ', 'يهدأ 5 ثوانٍ'], g1: ['الساعة والنصف', 'الساعة تدور وترجع لنفس المكان.'], g4: ['وحدات قياس الوقت', 'كل 60 ثانية تكمل دقيقة.'], g4b: ['الدائرة وقياسات الزوايا', 'دورة العقرب الكاملة 360 درجة.'] },
    shape: { learn: true, icon: 'cShape', name: 'كارت الأشكال', does: ['مثلث: 3 رشاشات على 3 أركان', 'مربع: 4 رشاشات على 4 أركان', 'مسدس: 6 رشاشات على 6 أركان'], g1: ['الأشكال من حولي', 'المثلث له 3 أركان والمربع له 4.'], g4: ['الأشكال الهندسية المركبة', 'عدد الأركان يساوي عدد الأضلاع.'], g4b: ['تصنيف المثلثات', 'لكل شكل عدد أركان ثابت.'] }
  });
  const base = { bloom: P.bloom, hurt: P.hurt, moveDust: P.moveDust, gotStar: P.gotStar, jobStep: P.jobStep, offers: P.offers, shot: P.shot };
  Object.assign(P, {
    /** Cards the child has met in a lesson so far. */
    openCards() { return Object.keys(POWERS).filter((k) => POWERS[k].learn && (this.o.cards || []).includes(k)); },
    bloom(d) { base.bloom.call(this, d); if (this.finale) return; if (this.lv('ten') && this.bloomed % 10 === 0) { this.say(this.hero, `${this.num(10)} زهور! 💧`, '#0369a1'); const n = 2 * this.lv('ten'); for (let i = 0; i < n; i++) { const a = i * TAU / n; this.spray(this.hero.x + Math.cos(a) * 210, this.hero.y + Math.sin(a) * 160, 8); } } if (this.lv('groups') && this.bloomed % 3 === 0 && this.stars.length) this.stars[this.stars.length - 1].n += this.lv('groups'); },
    hurt(d, n, x, y) { if (this.lv('half') && !d.halved && !d.isBoss && d.max >= 1.5) { d.halved = true; d.hp /= 2 ** this.lv('half'); if (d.k === 'giant') this.say(d, ['نصف!', 'ربع!', 'ثمن!'][this.lv('half') - 1], '#b45309'); } base.hurt.call(this, d, n, x, y); },
    moveDust(dt) { base.moveDust.call(this, this.slowTo > this.t ? dt * 0.3 : dt); },
    gotStar(s) { const n = this.sprays.length; const w = this.wet; base.gotStar.call(this, s); if (this.lv('double') && this.wet < w + s.n && this.sprays.length >= n) { const h = this.hero; for (let i = 0; i < this.lv('double'); i++) { const a = i * 2.2 + this.t; this.spray(h.x + Math.cos(a) * 120, h.y + Math.sin(a) * 95); } } },
    shot(k, a, v, life, dmg, pierce, back) {
      const m = k === 'drop' ? 1 + 0.22 * this.lv('measure') : 1; base.shot.call(this, k, a, v, life * m, dmg, pierce, back); if (k !== 'drop' || !this.lv('pattern') || this.inFan) return;
      this.beat = (this.beat || 0) + 1; if (this.beat % 3) return; this.inFan = true; const n = 4 + 2 * this.lv('pattern'); for (let i = 0; i < n; i++) base.shot.call(this, 'drop', a + i * TAU / n, 360, 0.7 * m, 1.1, 1); this.inFan = false;
    },
    jobStep(dt) {
      if (!this.finale) {
        if (this.lv('clock') && this.t > (this.clockAt = this.clockAt || this.t + 6)) { this.clockAt = this.t + 12; this.slowTo = this.t + 2 + this.lv('clock'); this.say(this.hero, 'دقّت الساعة! ⏰', '#7c3aed'); this.A.card(9); }
        if (this.lv('shape') && this.t > (this.shapeAt = this.shapeAt || this.t + 5)) { this.shapeAt = this.t + 16; const n = [3, 4, 6][this.lv('shape') - 1]; const h = this.hero; for (let i = 0; i < n; i++) { const a = -TAU / 4 + i * TAU / n; this.spray(h.x + Math.cos(a) * 190, h.y + Math.sin(a) * 160, 7); } this.say(h, ['مثلث!', 'مربع!', 'مسدس!'][this.lv('shape') - 1], '#0f766e'); }
      } base.jobStep.call(this, dt);
    },
    /** One of the offers is always an idea from the lessons, when there is one left. */
    offers(n) {
      const hold = {}; for (const k of Object.keys(POWERS)) if (POWERS[k].learn) { hold[k] = POWERS[k]; delete POWERS[k]; } const kept = this.powers; this.powers = Object.fromEntries(Object.entries(kept).filter(([k]) => !hold[k])); let out; try { out = base.offers.call(this, n); } finally { Object.assign(POWERS, hold); this.powers = kept; }
      const free = this.openCards().filter((k) => this.lv(k) < 3); if (free.length) { const newest = free[free.length - 1]; const k = Math.random() < 0.45 ? newest : free[Math.random() * free.length | 0]; const card = { k, lv: this.lv(k) + 1 }; if (out.length >= n) out[out.length - 1] = card; else out.push(card); } return out;
    }
  });
  window.KeepersCards = { list: Object.keys(POWERS).filter((k) => POWERS[k].learn), info: (k, mod) => POWERS[k][mod.startsWith('G1') ? 'g1' : mod === 'G4_MA_T2' ? 'g4b' : 'g4'] };
})();
