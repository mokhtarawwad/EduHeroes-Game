/**
 * Nile Keepers: five more jobs, so a long book keeps changing. None of them needs numbers, so every subject plays them.
 * canal: pull water from the Nile to dry fields. trail: follow the right footprints. lights: repeat the order of the stones.
 * jars: find the two jars that hide the same thing. meteors: run to where a star will land.
 * Nothing can be failed: a miss only means another try.
 */
(function () {
  const World = window.KeepersWorld; const P = World.prototype; const TAU = Math.PI * 2; const W = 2300; const H = 1700; const M = World.MISSIONS;
  const rand = (a, b) => a + Math.random() * (b - a); const int = (a, b) => Math.floor(rand(a, b + 1)); const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y); const near = (l, h) => l.slice().sort((a, b) => dist(a, h) - dist(b, h))[0];
  const X = (x) => Math.max(330, Math.min(W - 130, x)); const Y = (y) => Math.max(150, Math.min(H - 110, y));
  M.canal = { role: 'حفّار القنوات', hat: 'hatHelmet', icon: 'drop', title: 'وصّل المية للغيطان', say: (n) => `${n} غيطان ناشفة. ابدأ من النيل وامشي لحد الغيط`, tell: 'أنت حفّار القنوات. ابدأ من المية وامش لحد الغيط.', won: 'المية وصلت لكل الغيطان!', goal: 12, small: 8 };
  M.trail = { role: 'قصّاص الأثر', hat: 'hatTurban', icon: 'f1', title: 'امشِ ورا الأثر', say: (n) => `${n} حيوانات تاهت. امشِ ورا آثار رجليها`, tell: 'أنت قصّاص الأثر. امش ورا الأثر الصح.', won: 'كل الحيوانات رجعت!', goal: 8, small: 6 };
  M.lights = { role: 'حارس المعبد', hat: 'hatExplorer', icon: 'lanternOn', title: 'افتكر ترتيب الأحجار', say: (n) => `${n} أبواب. الأحجار بتنوّر بالترتيب، امشِ عليها بنفس الترتيب`, tell: 'أنت حارس المعبد. شوف الترتيب وامش عليه.', won: 'أبواب المعبد اتفتحت!', goal: 9, small: 7 };
  M.jars = { role: 'خبير الجرار', hat: 'hatFez', icon: 'jug', title: 'لاقي الجرار المتشابهة', say: (n) => `${n} أزواج. افتح جرّتين فيهم نفس الحاجة`, tell: 'أنت خبير الجرار. افتح جرتين فيهم نفس الحاجة.', won: 'كل الجرار اتفتحت!', goal: 15, small: 10 };
  M.meteors = { role: 'صيّاد النجوم', hat: 'hatCap', icon: 'star3', title: 'الحق النجوم وهي نازلة', say: (n) => `${n} نجمة نازلة. اجرِ للدايرة قبل ما توصل`, tell: 'أنت صيّاد النجوم. اجر للدايرة اللي النجمة هتنزل فيها.', won: 'السما نوّرت الصحرا!', goal: 45, small: 28 };
  const MINE = ['canal', 'trail', 'lights', 'jars', 'meteors']; const ZOO = [['🐪', 'الجمل', 0], ['🦊', 'الثعلب', 1], ['🦆', 'البطة', 2], ['🐐', 'الماعز', 3], ['🐢', 'السلحفاة', 4]]; const STONE = ['#e5484d', '#2f86eb', '#2ea043', '#f0a818', '#9b5de5']; const HIDE = ['🐫', '🌴', '🏺', '⛵', '🦉', '🐟', '🌙', '🍇'];

  const wrap = (name, f) => { const old = P[name]; P[name] = function (...a) { return f.call(this, (...b) => old.apply(this, b.length ? b : a), ...a); }; };
  wrap('setupJob', function (old) {
    const m = this.mission.type; const h = this.hero; if (!MINE.includes(m)) return old();
    if (m === 'canal') { const out = []; let k = 0; while (out.length < this.goal && k++ < 1500) { const p = { x: rand(480, 1750), y: rand(190, H - 150) }; if (!out.some((q) => dist(p, q) < 300 - k * 0.1) && dist(p, h) > 110) out.push(p); } this.goal = out.length; this.things = out.map((p) => ({ ...p, kind: 'field', wet: 0 })); this.canals = []; this.furrow = null; this.decor = this.decor.filter((d) => !out.some((p) => dist(p, d) < d.s * 0.5 + 90)); this.tip('روح للنيل، وامشِ منه لحد الغيط الناشف.'); }
    if (m === 'trail') this.nextTrail(); if (m === 'lights') this.nextLights(); if (m === 'jars') this.nextJars(); if (m === 'meteors') { this.things = []; this.nextFall = this.t + 1; this.tip('اجرِ للدايرة قبل ما النجمة توصل.'); }
  });
  Object.assign(P, {
    nextTrail() {
      const h = this.hero; const i = this.mission.done % ZOO.length; const other = (i + 1 + int(0, 2)) % ZOO.length; const len = 12 + Math.round(this.hard * 5); const path = (a, who) => { const l = []; let x = h.x; let y = h.y; for (let k = 0; k < len; k++) { a += rand(-0.5, 0.5); let nx = x + Math.cos(a) * 105; let ny = y + Math.sin(a) * 92; let t = 0; while ((nx < 340 || nx > W - 140 || ny < 160 || ny > H - 120) && t++ < 20) { a += 0.5; nx = x + Math.cos(a) * 105; ny = y + Math.sin(a) * 92; } l.push({ x: X(nx), y: Y(ny), kind: 'print', who, a: Math.atan2(ny - y, nx - x), k, on: k < 3 }); x = nx; y = ny; } return l; };
      const a = rand(0, TAU); this.pathA = path(a, i); this.pathB = path(a + (Math.random() < 0.5 ? 1.5 : -1.5), other === i ? (i + 1) % ZOO.length : other); this.things = [...this.pathA, ...this.pathB]; this.foot = 0; this.animal = null; this.tip(`دوّر على ${ZOO[i][1]} ${ZOO[i][0]}. امشِ ورا الأثر اللي زي رجله.`);
    },
    nextLights() {
      const n = this.o.young ? 3 + (this.hard > 0.5 ? 1 : 0) : 4 + (this.hard > 0.4 ? 1 : 0); const len = Math.min(this.o.young ? 5 : 8, 2 + Math.floor(this.mission.done * 0.8 + this.hard * 2)); const h = this.hero; const cx = Math.max(540, Math.min(W - 330, h.x)); const cy = Math.max(360, Math.min(H - 320, h.y));
      this.things = Array.from({ length: n }, (_, i) => { const a = i * TAU / n - TAU / 4; return { x: cx + Math.cos(a) * 165, y: cy + Math.sin(a) * 135, kind: 'light', i, lit: 0, on: true }; }); this.order = []; while (this.order.length < len) { const x = int(0, n - 1); if (x !== this.order[this.order.length - 1]) this.order.push(x); } this.playOrder();
    },
    playOrder() { this.at = 0; this.demo = { k: 0, t: this.t + 0.9 }; this.things.forEach((s) => { s.on = true; }); this.tip('بص على الترتيب...'); },
    nextJars() { const n = Math.min(this.o.young ? 5 : 8, this.goal - this.mission.done); const list = window.EduUI.shuffle(HIDE).slice(0, n); const all = window.EduUI.shuffle([...list, ...list]); this.things = this.spread(all.length, 150, 430, 112).map((p, i) => ({ ...p, kind: 'jar', v: all[i], open: 0 })); this.first = null; this.tip('اقف عند جرّة تتفتح. لاقي اتنين زي بعض.'); }
  });
  wrap('jobStep', function (old, dt) {
    const m = this.mission.type; old(dt); if (!MINE.includes(m) || this.boss || this.finale || this.quest || this.waitJob) return; const h = this.hero;
    if (m === 'canal') {
      const wet = (p) => p.x < 285 || this.canals.some((l) => l.some((q) => dist(q, p) < 34)) || this.things.some((f) => f.wet && dist(f, p) < 74);
      if (!this.furrow) { if (wet(h)) { this.atWater = true; } else if (this.atWater) { this.atWater = false; this.furrow = [{ x: h.x, y: h.y }]; this.A.splash(); } }
      else { const last = this.furrow[this.furrow.length - 1]; if (dist(last, h) > 24) { this.furrow.push({ x: h.x, y: h.y }); if (this.furrow.length > 90) this.furrow.splice(0, 1); }
        const f = this.things.find((q) => !q.wet && dist(q, h) < 78); if (f) { this.furrow.push({ x: f.x, y: f.y }); this.canals.push(this.furrow); this.furrow.born = this.t; this.furrow = null; f.wet = this.t; this.A.right(); this.green(f.x, f.y, 260); this.spray(f.x, f.y + 30, 18); this.say(f, 'المية وصلت! 💧', '#0369a1'); this.waves.push({ x: f.x, y: f.y, r: 30, to: 320, v: 420, hit: new Set(), dmg: 9, c: '#7dd3fc' }); this.progress(1); const left = this.things.filter((q) => !q.wet).length; if (left) this.tip('كمّل من أي قناة قريبة، مش لازم من النيل.'); }
        else if (this.furrow.length > 8 && wet(h)) { this.furrow = null; this.atWater = true; } }
    }
    if (m === 'trail') {
      if (this.animal) { const a = this.animal; if (dist(a, h) > 54) { a.x += (h.x - a.x) * Math.min(1, dt * 3); a.y += (h.y + 6 - a.y) * Math.min(1, dt * 3); } if (this.t > a.until) { this.green(a.x, a.y, 200); this.puff(a.x, a.y, '#fde047', 16); this.nextTrail(); } return; }
      const p = this.pathA[this.foot]; const go = this.pathA.find((q) => q.k >= this.foot && q.k <= this.foot + 2 && q.on && dist(q, h) < 62);
      if (go) { for (let k = this.foot; k <= go.k; k++) this.pathA[k].done = true; this.foot = go.k + 1; this.A.card(3 + this.foot); this.puff(go.x, go.y, '#e7c48a', 6); this.pathA.forEach((q) => { if (q.k < this.foot + 3) q.on = true; }); if (this.foot >= this.pathA.length) { const z = ZOO[p ? p.who : this.pathA[0].who]; this.animal = { x: go.x + 70, y: go.y, e: z[0], until: this.t + 1.8 }; this.things = []; this.A.right(); this.rain(3); this.say(go, `لقيت ${z[1]}!`, '#047857'); this.progress(1); } }
      const no = this.pathB.find((q) => q.on && !q.done && dist(q, h) < 48); if (no && !go && !(this.told > this.t)) { no.done = true; this.told = this.t + 2; this.A.wrong(); this.say(no, `دي رجل ${ZOO[no.who][1]}`, '#9a3412'); this.pathB.forEach((q) => { if (q.k < no.k + 2) q.on = true; }); }
    }
    if (m === 'lights') {
      for (const s of this.things) s.lit = Math.max(0, s.lit - dt); const d = this.demo;
      if (d) { if (this.t > d.t) { if (d.k < this.order.length) { const s = this.things[this.order[d.k]]; s.lit = 0.5; this.A.card(2 + s.i * 3); d.k++; d.t = this.t + (this.o.young ? 0.85 : 0.65); } else { this.demo = null; this.tip(`دورك! امشِ على ${this.num(this.order.length)} أحجار بنفس الترتيب.`); this.things.forEach((s) => { s.on = dist(s, h) < 58; }); } } return; }
      for (const s of this.things) { const r = dist(s, h) < 52; if (!r) { s.on = false; continue; } if (s.on) continue; s.on = true; s.lit = 0.5; if (s.i === this.order[this.at]) { this.at++; this.A.card(2 + s.i * 3); this.puff(s.x, s.y, STONE[s.i], 8); if (this.at >= this.order.length) { this.A.right(); this.say(h, 'الباب اتفتح!', '#047857'); this.green(h.x, h.y, 240); this.rain(4); this.progress(1); if (!this.boss) this.waitJob = this.t + 1.4; } } else { this.A.wrong(); this.say(s, 'قريبة! بص تاني', '#9a3412'); this.playOrder(); } break; }
    }
    if (m === 'jars') {
      for (const j of this.things) { if (j.shut && this.t > j.shut) { j.shut = 0; j.open = 0; } const r = dist(j, h) < 48; if (!r) { j.on = false; j.hold = 0; continue; } if (j.on || j.open || j.done) continue; if (this.things.some((q) => q.shut)) continue; j.hold = (j.hold || 0) + dt; /* passing by does not open a jar, stopping at it does */ if (j.hold < 0.42) continue; j.hold = 0; j.on = true; j.open = 1; this.A.card(5);
        if (!this.first) this.first = j; else { const a = this.first; this.first = null; if (a.v === j.v) { a.done = j.done = true; this.A.right(); this.green(j.x, j.y, 170); this.green(a.x, a.y, 170); this.puff(j.x, j.y - 20, '#fde047', 14); this.say(j, `${j.v} ${j.v} زوج!`, '#047857'); this.rain(3); this.progress(1); if (!this.boss && this.things.every((q) => q.done)) this.waitJob = this.t + 1.8; } else { a.shut = j.shut = this.t + (this.o.young ? 1.8 : 1.2); this.say(j, 'افتكر مكانهم!', '#a16207'); } } break; }
    }
    if (m === 'meteors') {
      if (this.t > this.nextFall) { this.nextFall = this.t + (this.o.young ? 1.5 : 1.15) - this.hard * 0.25; const a = rand(0, TAU); const r = rand(130, 330); const big = Math.random() < 0.14; this.things.push({ x: X(h.x + Math.cos(a) * r), y: Y(h.y + Math.sin(a) * r * 0.75), kind: 'meteor', born: this.t, land: this.t + (this.o.young ? 2.9 : 2.1) - this.hard * 0.3, big }); }
      for (const s of this.things) if (this.t > s.land) { s.gone = true; if (dist(s, h) < (s.big ? 92 : 74)) { const n = s.big ? 3 : 1; this.A.star(); this.say(s, s.big ? 'نجمة كبيرة! ⭐⭐⭐' : '⭐', '#b45309'); this.puff(s.x, s.y, '#fde047', s.big ? 26 : 14); this.waves.push({ x: s.x, y: s.y, r: 20, to: s.big ? 300 : 190, v: 460, hit: new Set(), dmg: 5, c: '#fde68a' }); this.progress(Math.min(n, this.goal - this.mission.done)); if (this.boss) break; } else { this.puff(s.x, s.y, '#cbd5e1', 6); this.stars.push({ x: s.x, y: s.y, n: 1, k: 'star1', a: 0 }); } } this.things = this.things.filter((s) => !s.gone);
    }
  });
  wrap('jobTarget', function (old) {
    const m = this.mission.type; const h = this.hero; if (!MINE.includes(m)) return old(); if (this.boss || this.waitJob || this.quest) return null;
    if (m === 'canal') { const dry = this.things.filter((f) => !f.wet); if (!dry.length) return null; if (this.furrow || this.atWater) return near(dry, h); const src = this.things.filter((f) => f.wet); const c = near(src, h); return c && dist(c, h) < h.x - 262 ? { ...c, river: true } : { x: 262, y: h.y, river: true }; }
    if (m === 'trail') return this.animal || this.foot >= this.pathA.length ? null : this.pathA[this.foot]; return null;
  });
  wrap('jobBot', function (old) {
    const m = this.mission.type; if (!MINE.includes(m)) return old(); if (this.boss || this.waitJob || this.quest) return null; if (m === 'canal' || m === 'trail') return this.jobTarget(); if (m === 'meteors') return this.things.filter((s) => s.land > this.t).sort((a, b) => a.land - b.land)[0] || null;
    if (m === 'lights') { if (this.demo) return { x: this.things.reduce((a, s) => a + s.x, 0) / this.things.length, y: this.things.reduce((a, s) => a + s.y, 0) / this.things.length }; const s = this.things[this.order[this.at]]; return s && !s.on ? s : { x: s.x + 90, y: s.y + 20 }; }
    if (m === 'jars') { const l = this.things.filter((j) => !j.done && !j.open && !j.on); return (this.first && l.find((j) => j.v === this.first.v)) || l[0] || null; } return null;
  });
  wrap('progress', function (old, n) { if (this.mission.type !== 'bloom') this.hero.joy = 0.9; return old(n); });
  wrap('restore', function (old, s) { const m = this.mission.type; const ok = old(s); if (ok && !this.boss && MINE.includes(m)) { const d = this.mission.done; if (m === 'canal') this.things.slice(0, d).forEach((f) => { f.wet = this.t || 0.1; }); if (m === 'jars') this.nextJars(); if (m === 'trail') this.nextTrail(); if (m === 'lights') this.nextLights(); } return ok; });

  const line = (c, l, w, col) => { if (l.length < 2) return; c.strokeStyle = col; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(l[0].x, l[0].y); for (let i = 1; i < l.length - 1; i++) c.quadraticCurveTo(l[i].x, l[i].y, (l[i].x + l[i + 1].x) / 2, (l[i].y + l[i + 1].y) / 2); c.lineTo(l[l.length - 1].x, l[l.length - 1].y); c.stroke(); };
  const emoji = (c, t, x, y, s) => { c.font = `${s}px "Segoe UI Emoji","Noto Color Emoji",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; c.fillText(t, x, y); };
  /** Things flat on the sand, under everybody's feet. */
  P.jobUnder = function (c) {
    const m = this.mission.type; if (this.boss && m !== 'canal') return;
    if (m === 'canal') { const draw = (l, live) => { line(c, l, 40, 'rgba(120,72,24,.45)'); line(c, l, 30, live ? '#58b4dc' : '#3aa6d8'); line(c, l, 9, 'rgba(255,255,255,.45)'); }; (this.canals || []).forEach((l) => draw(l)); if (this.furrow) draw([...this.furrow, this.hero], true); }
    for (const o of this.things) {
      if (o.kind === 'field') { c.fillStyle = o.wet ? '#6b4423' : '#b98a55'; c.strokeStyle = o.wet ? '#4b7f2c' : '#8a5f33'; c.lineWidth = 7; c.beginPath(); c.roundRect(o.x - 72, o.y - 48, 144, 96, 18); c.fill(); c.stroke(); for (let i = -1; i < 2; i++) { c.strokeStyle = o.wet ? '#55351a' : '#a07443'; c.lineWidth = 6; c.beginPath(); c.moveTo(o.x - 56, o.y + i * 26); c.lineTo(o.x + 56, o.y + i * 26); c.stroke(); } }
      if (o.kind === 'print' && o.on) { c.save(); c.translate(o.x, o.y); c.rotate(o.a + Math.PI / 2); c.globalAlpha = o.done ? 0.3 : 0.85; c.fillStyle = '#7a4a1e'; const w = o.who; for (const sd of [-1, 1]) { c.save(); c.translate(sd * 13, sd * 12); c.beginPath(); if (w === 0) { c.ellipse(-5, 0, 5, 11, 0.15, 0, TAU); c.ellipse(5, 0, 5, 11, -0.15, 0, TAU); } else if (w === 1) { c.ellipse(0, 4, 7, 6, 0, 0, TAU); for (const q of [-7, -2.5, 2.5, 7]) { c.moveTo(q + 3, -6); c.arc(q, -6 - (Math.abs(q) < 3 ? 3 : 0), 3, 0, TAU); } } else if (w === 2) { c.moveTo(0, 10); c.lineTo(-11, -9); c.lineTo(-4, -5); c.lineTo(0, -12); c.lineTo(4, -5); c.lineTo(11, -9); } else if (w === 3) { c.moveTo(-1, 9); c.lineTo(-8, 6); c.lineTo(-4, -9); c.closePath(); c.moveTo(1, 9); c.lineTo(8, 6); c.lineTo(4, -9); } else { c.ellipse(0, 0, 9, 5, 0.4 * sd, 0, TAU); } c.fill(); c.restore(); } c.restore(); c.globalAlpha = 1; }
      if (o.kind === 'light') { const on = o.lit > 0; c.fillStyle = 'rgba(60,34,10,.3)'; c.beginPath(); c.ellipse(o.x, o.y + 9, 58, 40, 0, 0, TAU); c.fill(); c.fillStyle = STONE[o.i]; c.globalAlpha = on ? 1 : 0.72; c.beginPath(); c.ellipse(o.x, o.y, 54, 37, 0, 0, TAU); c.fill(); c.globalAlpha = 1; c.strokeStyle = on ? '#fff' : 'rgba(255,255,255,.5)'; c.lineWidth = on ? 10 : 5; c.stroke(); if (on) { const g = c.createRadialGradient(o.x, o.y, 10, o.x, o.y, 110); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(o.x, o.y, 110, 0, TAU); c.fill(); } c.fillStyle = '#fff'; c.beginPath(); const n = o.i + 3; for (let k = 0; k < n; k++) { const a = k * TAU / n - TAU / 4; c[k ? 'lineTo' : 'moveTo'](o.x + Math.cos(a) * 20, o.y + Math.sin(a) * 14); } c.closePath(); c.fill(); }
      if (o.kind === 'meteor') { const f = Math.min(1, (this.t - o.born) / (o.land - o.born)); const R = o.big ? 84 : 66; c.strokeStyle = o.big ? '#db2777' : '#e08a00'; c.lineWidth = 6; c.setLineDash([16, 12]); c.beginPath(); c.ellipse(o.x, o.y, R, R * 0.66, 0, 0, TAU); c.stroke(); c.setLineDash([]); c.fillStyle = o.big ? 'rgba(236,72,153,.28)' : 'rgba(253,200,71,.4)'; c.beginPath(); c.ellipse(o.x, o.y, R * f, R * 0.66 * f, 0, 0, TAU); c.fill(); }
    }
  };
  wrap('jobDraw', function (old, c, o, sp, shade) {
    if (o.kind === 'field') { if (o.wet) for (let i = 0; i < 6; i++) { const g = Math.min(1, (this.t - o.wet) * 1.5 - i * 0.15); if (g > 0) sp(i % 2 ? 'sunflower' : 'f2', o.x - 45 + (i % 3) * 45, o.y - 4 + Math.floor(i / 3) * 34, 50 * g); } else { c.globalAlpha = 0.9; c.drawImage(this.S.drop, o.x - 17, o.y - 22 + Math.sin(this.t * 3 + o.x) * 4, 34, 34); c.globalAlpha = 1; } return; }
    if (o.kind === 'jar') { shade(o.x, o.y + 18, 28); if (o.done) c.globalAlpha = 0.55; if (o.open) { c.fillStyle = '#fffaf0'; c.strokeStyle = '#b45309'; c.lineWidth = 5; c.beginPath(); c.arc(o.x, o.y - 16, 38, 0, TAU); c.fill(); c.stroke(); emoji(c, o.v, o.x, o.y - 14, 42); } else { sp('jug', o.x, o.y + 24, 76); if (o.hold > 0) { c.strokeStyle = '#f59e0b'; c.lineWidth = 8; c.beginPath(); c.arc(o.x, o.y - 14, 44, -TAU / 4, -TAU / 4 + TAU * Math.min(1, o.hold / 0.42)); c.stroke(); } } c.globalAlpha = 1; return; }
    if (o.kind === 'print' || o.kind === 'light' || o.kind === 'meteor') return; return old(c, o, sp, shade);
  });
  wrap('jobOver', function (old, c) {
    old(c); if (this.boss) return; if (this.animal && this.mission.type === 'trail') emoji(c, this.animal.e, this.animal.x, this.animal.y - 30 - Math.abs(Math.sin(this.t * 8)) * 8, 62);
    if (this.mission.type === 'meteors') for (const o of this.things) { const f = Math.min(1, (this.t - o.born) / (o.land - o.born)); const k = (1 - f) * 520; const s = o.big ? 74 : 50; const x = o.x + k * 0.45; const y = o.y - 14 - k; c.strokeStyle = 'rgba(253,224,71,.5)'; c.lineWidth = s * 0.3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40, y - 88); c.stroke(); c.drawImage(this.S.star3, x - s / 2, y - s / 2, s, s); }
    if (this.mission.type === 'lights' && !this.demo && this.order) { const h = this.hero; const n = this.order.length; for (let i = 0; i < n; i++) { c.fillStyle = i < this.at ? STONE[this.order[i]] : 'rgba(255,255,255,.75)'; c.strokeStyle = '#5b3a17'; c.lineWidth = 2.5; c.beginPath(); c.arc(h.x - (n - 1) * 10 + i * 20, h.y - 132, 8, 0, TAU); c.fill(); c.stroke(); } }
  });
})();
