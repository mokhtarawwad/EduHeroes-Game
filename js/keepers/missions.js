/**
 * Nile Keepers: four more jobs, each played in a different way, and the water sprinklers.
 * order: walk over numbered beds from small to big. dig: follow warm and cold to a buried treasure.
 * market: collect exactly the number asked for. carry: bring water from the Nile to thirsty palms.
 * Nothing here can be failed: a wrong step gives a clue and the child goes on.
 */
(function () {
  const World = window.KeepersWorld; const P = World.prototype; const TAU = Math.PI * 2; const W = 2300; const H = 1700;
  const rand = (a, b) => a + Math.random() * (b - a); const int = (a, b) => Math.floor(rand(a, b + 1)); const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const clampX = (x) => Math.max(330, Math.min(W - 130, x)); const clampY = (y) => Math.max(140, Math.min(H - 110, y));

  Object.assign(P, {
    num(n) { return this.o.young ? n.toLocaleString('ar-EG') : String(n); },
    tip(text) { this.tipText = text; if (this.o.onTip) this.o.onTip(text); },

    /* ---------- sprinklers: every few stars plant one ---------- */
    spray(x, y, life = 13) {
      if (this.sprays.length >= 12) { const old = this.sprays.reduce((a, b) => (a.life < b.life ? a : b)); old.life = 0; }
      this.sprays.push({ x: clampX(x), y: clampY(y), life, max: life, a: rand(0, TAU), next: 0, dir: Math.random() < 0.5 ? 1 : -1 }); this.A.splash();
    },
    /** A right answer brings a circle of sprinklers. */
    rain(n) { const h = this.hero; for (let i = 0; i < n; i++) { const a = i * TAU / n + 0.4; this.spray(h.x + Math.cos(a) * 170, h.y + Math.sin(a) * 140, 16); } this.say(h, n > 3 ? 'مطر رشاشات! 💧' : 'رشاشات! 💧', '#0369a1'); },
    gotStar(s) {
      this.wet += s.n; const h = this.hero; for (let i = 0; i < (this.calm ? 2 : 6); i++) { const a = rand(0, TAU); this.fx.push({ x: h.x, y: h.y - 40, vx: Math.cos(a) * 170, vy: Math.sin(a) * 120 - 60, g: 320, life: 0.5, max: 0.5, s: rand(3, 6), c: '#7dd3fc' }); }
      if (this.wet >= 5 && !this.finale) { this.wet -= 5; this.spray(h.x, h.y); }
    },
    sprayStep(dt) {
      for (const s of this.sprays) {
        s.life -= dt; s.a += dt * 1.9 * s.dir; s.next -= dt; const R = 185 * Math.min(1, (s.max - s.life) * 3);
        for (const d of this.dust) { const r = dist(d, s); if (r > R + d.r || d.near.w > this.t) continue; const a = Math.atan2(d.y - s.y, d.x - s.x); const off = Math.abs(((a - s.a) % (TAU / 3) + TAU) % (TAU / 3)); if (r < 46 || off < 0.38 || off > TAU / 3 - 0.38) { d.near.w = this.t + 0.4; this.hurt(d, 0.8, Math.cos(a) * 10, Math.sin(a) * 10); } }
        if (s.next <= 0) { s.next = 0.55; const a = rand(0, TAU); const q = R * Math.sqrt(Math.random()); this.green(s.x + Math.cos(a) * q, s.y + Math.sin(a) * q, 70); }
      }
      this.sprays = this.sprays.filter((s) => s.life > 0);
    },
    sprayDraw(c, s) {
      const R = 185 * Math.min(1, (s.max - s.life) * 3) * Math.min(1, s.life * 2); const S = this.S.sprinkler; c.drawImage(S, s.x - 17, s.y - 32, 34, 34);
      c.lineCap = 'round'; const at = (j, t) => { const a = s.a + j * TAU / 3 - t * 0.55 * s.dir; return [s.x + Math.cos(a) * R * t, s.y - 28 + Math.sin(a) * R * t * 0.9 - Math.sin(Math.PI * t) * 46 + t * 28]; };
      const mist = c.createRadialGradient(s.x, s.y, 0, s.x, s.y, R); mist.addColorStop(0, 'rgba(200,232,248,.2)'); mist.addColorStop(1, 'rgba(200,232,248,0)'); c.fillStyle = mist; c.beginPath(); c.arc(s.x, s.y, R, 0, TAU); c.fill();
      for (let j = 0; j < 3; j++) {
        for (const [w, al] of [[7, 0.2], [3, 0.5]]) { c.strokeStyle = `rgba(205,236,250,${al})`; c.lineWidth = w; c.beginPath(); for (let k = 0; k <= 10; k++) { const [x, y] = at(j, k / 10); if (k) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); }
        for (let k = 0; k < 16; k++) { const t = ((k / 16) + (this.calm ? 0 : this.t * 1.4)) % 1; const [x, y] = at(j, t); const q = (k * 7 % 5 - 2) * 4 * t; c.fillStyle = k % 3 ? 'rgba(170,222,248,.8)' : 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(x + q, y + q * 0.6, 1.3 + t * 1.9, 0, TAU); c.fill(); }
      }
    },

    /* ---------- setting up the new jobs ---------- */
    spread(n, min, max, gap) { const h = this.hero; const out = []; let k = 0; while (out.length < n && k++ < 1500) { const a = rand(0, TAU); const r = rand(min, max) * (1 + k / 1500); const p = { x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 0.72 }; if (p.y > h.y - 165 && p.x > 320 && p.x < W - 130 && p.y > 150 && p.y < H - 110 && !out.some((q) => dist(p, q) < gap)) out.push(p); } while (out.length < n) out.push({ x: clampX(h.x + 150 * (out.length - 2)), y: clampY(h.y + 170) }); this.decor = this.decor.filter((d) => !out.some((q) => Math.abs(q.x - d.x) < d.s * 0.5 + 62 && q.y - d.y < 60 && q.y - d.y > -d.s - 30)); return out; },
    setupJob() {
      const m = this.mission.type;
      if (m === 'order') this.nextBeds(); if (m === 'market') this.nextOrder(); if (m === 'dig') this.nextDig();
      if (m === 'carry') { const h = this.hero; let k = 0; const out = []; while (out.length < this.goal && k++ < 900) { const p = { x: rand(430, 1250), y: rand(170, H - 130) }; if (dist(p, h) > 130 && !out.some((q) => dist(p, q) < 250)) out.push(p); } this.goal = out.length; this.things = out.map((p) => ({ ...p, kind: 'thirsty', need: this.o.young ? int(1, 2 + Math.round(this.hard)) : int(2, 4), grown: 0 })); this.bucket = 0; this.room = 3; this.tip('املأ الجرّة من النيل، واسقِ كل نخلة العدد المكتوب عليها.'); }
    },
    nextBeds() {
      const round = this.round = (this.round || 0) + 1; const n = this.per; let step = 1; let from = int(1, 5);
      if (this.o.young) { if (round === 2) from = int(6, 13); if (round === 3) { step = this.hard > 0.6 ? 10 : this.hard > 0.25 ? 2 : 1; from = step === 1 ? int(12, 20) : step; } if (round > 3) { step = 5; from = 5 * int(1, 5); } } else { step = [int(3, 9), int(11, 25), int(3, 9) * 10][round - 1] || 7; from = step * int(1, 4); }
      const list = Array.from({ length: n }, (_, i) => from + i * step); this.want1 = 0; this.list = list; this.slips = 0;
      this.things = this.things.filter((t) => t.done).concat(this.spread(n, 170, 330, 140).map((p, i) => ({ ...p, kind: 'bed', n: list[i], text: this.num(list[i]), done: false }))); this.tip('امشِ على الأرقام من الصغير إلى الكبير.');
    },
    nextOrder() {
      const y = this.o.young; const pool = y ? (this.hard > 0.5 ? [1, 2, 3, 4, 5] : [1, 2, 3]) : [5, 10, 20, 25]; this.have = []; this.askFor = y ? int(5, 8) + Math.round(this.hard * 6) : int(9, 20) * 5;
      const vals = []; let left = this.askFor; while (left > 0) { const v = pool.filter((p) => p <= left); const x = v[int(0, v.length - 1)] || left; vals.push(x); left -= x; } while (vals.length < 8) vals.push(pool[int(0, pool.length - 1)]);
      this.things = this.spread(vals.length, 150, 330, 105).map((p, i) => ({ ...p, kind: 'crate', n: vals[i], text: this.num(vals[i]), off: 0 })); this.tally();
    },
    tally(extra = '') { const s = this.have.reduce((a, b) => a + b, 0); this.tip(`${extra}الزبون عايز ${this.num(this.askFor)}. ${this.have.length ? `معاك ${this.have.map((x) => this.num(x)).join(' + ')} = ${this.num(s)}` : 'اجمع العدد بالضبط.'}`); },
    nextDig() { const h = this.hero; let p; let k = 0; do { p = { x: rand(340, W - 150), y: rand(170, H - 130) }; } while ((dist(p, h) < 380 || dist(p, h) > 900) && k++ < 300); this.spot = { ...p, dug: 0, help: this.t + (this.o.young ? 6 : 12) }; this.warm = -1; this.way = ''; },
    /** The side the treasure is on, in one word and one arrow. */
    digWay() { const h = this.hero; const x = this.spot.x - h.x; const y = this.spot.y - h.y; const flat = Math.abs(x) > Math.abs(y) * (/يمين|يسار/.test(this.way) ? 0.7 : 1.4); return flat ? (x > 0 ? 'يمين ➡️' : 'يسار ⬅️') : (y > 0 ? 'تحت ⬇️' : 'فوق ⬆️'); },

    /** From the third stage on, a rainbow challenge breaks into the job: run to the right answer for a shower of water and stars. */
    questWon() { const h = this.hero; this.quest = false; this.questAt = this.t + 38 - 14 * Math.min(1, this.hard); this.rain(6); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; this.stars.push({ x: h.x + Math.cos(a) * 110, y: h.y + Math.sin(a) * 90, n: 1, k: 'star3', a: 0 }); } setTimeout(() => { if (!this.stones && !this.dead) this.tip(this.tipText); }, 2400); },

    /* ---------- saving and coming back ---------- */
    snap() { const b = this.boss; return { m: this.mission.type, done: Math.min(this.mission.done, this.goal), goal: this.goal, xp: this.xp, level: this.level, need: this.need, powers: this.powers, big: this.big, friends: this.friends.map((f) => ({ k: f.k, big: f.big })), t: this.t, bloomed: this.bloomed, chest: this.chest ? (this.chest.got ? 2 : 1) : 0, ring: b ? b.ring : 0, hard: this.hard }; },
    restore(s) {
      if (!s || s.m !== this.mission.type || !(s.goal > 0)) return false; const m = s.m; this.goal = s.goal; const done = Math.max(0, Math.min(s.goal, s.done | 0)); this.mission.done = done;
      Object.assign(this, { xp: s.xp || 0, level: s.level || 0, need: s.need || 8, powers: { ...s.powers }, big: { ...s.big }, t: s.t || 0, bloomed: s.bloomed || 0 }); this.questAt = this.t + 30; if (s.friends && s.friends.length) this.addFriends(s.friends);
      if (['rescue', 'wells', 'carry'].includes(m)) { this.things = this.things.slice(0, this.goal - done); this.goal = done + this.things.length; }
      if (m === 'order' && done < this.goal) { this.mission.done = Math.floor(done / this.per) * this.per; this.things = []; this.round = this.mission.done / this.per; this.nextBeds(); }
      if (s.chest === 2) this.chest = { x: 0, y: 0, got: true }; else if (s.chest === 1) this.dropChest();
      if (this.mission.done >= this.goal) { this.stones = null; this.storm(); if (s.ring > 0) this.boss.ring = s.ring; }
      return true;
    },

    /* ---------- playing them ---------- */
    jobStep(dt) {
      // what was dug up rises, flies to the hero and is carried away
      if (this.mission.type === 'dig') { for (const o of this.things) if (o.kind === 'relic' && this.t - o.out > 1) { const r = dist(o, this.hero); const go = Math.min(r, 620 * dt); if (r > 1) { o.x += (this.hero.x - o.x) / r * go; o.y += (this.hero.y - o.y) / r * go; } if (r < 24) { o.gone = true; this.say(this.hero, 'الأثر معاك!', '#047857'); this.A.star(); } } this.things = this.things.filter((o) => !(o.kind === 'relic' && o.gone)); }
      const m = this.mission.type; const h = this.hero; if (this.boss || this.finale || this.quest) return;
      if (this.hard > 0.08 && m !== 'lanterns' && this.t > this.questAt && !this.stones && !this.waitJob && !(this.chest && !this.chest.got)) { this.quest = true; this.say(h, 'تحدي سريع! 🌈', '#7c3aed'); this.askStones(); return; }
      if (this.waitJob) { if (this.t > this.waitJob) { this.waitJob = 0; this.setupJob(); } return; }
      if (m === 'order') for (const b of this.things) {
        if (b.done) continue; const near = dist(b, h) < 56; if (!near) { b.on = false; continue; } if (b.on) continue; b.on = true;
        if (b.n === this.list[this.want1]) {
          b.done = true; b.text = ''; this.want1++; this.slips = 0; this.hint = null; this.A.card(this.want1 * 2); this.green(b.x, b.y, 150); this.puff(b.x, b.y, '#fde047', 12); this.say(b, `${this.num(b.n)} ✓`, '#047857'); this.waves.push({ x: b.x, y: b.y, r: 20, to: 230, v: 420, hit: new Set(), dmg: 3, c: '#bbf7d0' }); this.progress(1);
          if (this.want1 >= this.list.length && !this.boss) { this.A.right(); this.rain(4); this.waitJob = this.t + 1.6; }
        } else { this.slips++; this.A.wrong(); this.say(b, 'لسه! فيه أصغر منه', '#9a3412'); if (this.slips >= 2) this.hint = this.things.find((x) => !x.done && x.n === this.list[this.want1]); }
      }
      if (m === 'market') for (const b of this.things) {
        if (b.off > this.t || b.gone || dist(b, h) > 50) continue; const s = this.have.reduce((a, x) => a + x, 0) + b.n;
        if (s > this.askFor) { b.off = this.t + 2.5; this.A.wrong(); this.say(b, `كده ${this.num(s)}، زيادة!`, '#9a3412'); break; }
        b.gone = true; this.have.push(b.n); this.A.card(4 + this.have.length * 2); this.puff(b.x, b.y - 20, '#fb923c', 10); this.say(b, `+${this.num(b.n)}`, '#047857'); this.tally();
        if (s === this.askFor) { this.tally('تمام! '); this.A.right(); this.rain(4); this.progress(1); this.waitJob = this.t + 2; break; }
        this.things = this.things.filter((x) => !x.gone); const left = this.askFor - s; const can = (i, r) => r === 0 || (i < this.things.length && r > 0 && (can(i + 1, r - this.things[i].n) || can(i + 1, r)));
        if (!can(0, left)) { const p = this.spread(1, 170, 280, 0)[0]; this.things.push({ ...p, kind: 'crate', n: left, text: this.num(left), off: 0 }); } break;
      }
      if (m === 'dig' && this.spot) {
        const s = this.spot; const r = dist(s, h); const w = r < 60 ? 3 : r < 190 ? 2 : r < 420 ? 1 : 0; const way = this.digWay(); if (w !== this.warm || (w < 3 && way !== this.way)) { const up = w > this.warm; this.warm = w; this.way = way; this.tip(w === 3 ? 'هنا! اقف واستنى الحفر' : `${['الكنز بعيد', 'قرّبت', 'قرّبت جداً'][w]}، امشِ ${way}`); if (up && w) this.A.card(3 + w * 3); }
        if (r < 60) { s.dug += dt / 1.6; if (!this.calm && Math.random() < dt * 20) this.puff(s.x, s.y, '#c89b5e', 2); if (s.dug >= 1) { this.things.push({ x: s.x, y: s.y, kind: 'relic', k: ['relicVase', 'relicScarab', 'relicMask', 'relicAnkh'][this.mission.done % 4], out: this.t }); this.spot = null; this.A.right(); this.say(s, 'لقيت كنز!', '#b45309'); this.green(s.x, s.y, 200); this.puff(s.x, s.y, '#fde047', 24); this.rain(3); for (let i = 0; i < 5; i++) this.stars.push({ x: s.x + rand(-60, 60), y: s.y + rand(-50, 50), n: 1, k: 'star2', a: 0 }); this.progress(1); if (!this.boss) { this.nextDig(); } } }
      }
      if (m === 'carry') {
        if (h.x < 300 && this.bucket < this.room && !(this.fillAt > this.t)) { this.bucket++; this.fillAt = this.t + 0.45; this.A.card(2 + this.bucket * 2); this.say(h, `💧 ${this.num(this.bucket)}`, '#0369a1'); }
        for (const p of this.things) if (p.need > 0 && this.bucket > 0 && dist(p, h) < 88 && !(p.wait > this.t)) { p.wait = this.t + 0.5; this.bucket--; p.need--; this.A.splash(); this.puff(p.x, p.y - 20, '#38bdf8', 12); if (!p.need) { p.born = this.t; this.A.right(); this.green(p.x, p.y, 240); this.say(p, 'شكراً!', '#047857'); this.spray(p.x + 70, p.y + 30, 18); this.progress(1); } }
      }
    },
    /** Where the arrow points, when this job has one. */
    jobTarget() { const m = this.mission.type; if (m === 'dig') return this.spot && this.t > this.spot.help ? this.spot : null; if (m === 'order') return this.hint; if (m === 'carry') { const h = this.hero; const left = this.things.filter((p) => p.need > 0).sort((a, b) => dist(a, h) - dist(b, h)); if (!left.length) return null; return this.bucket > 0 ? left[0] : { x: 262, y: h.y, river: true }; } return null; },
    /** Numbers outside the screen that the child may still need. */
    jobMarks() { const m = this.mission.type; if (this.boss || this.waitJob) return null; if (m === 'order') return this.things.filter((b) => !b.done); return null; },
    /** Test bot only. */
    jobBot() { const m = this.mission.type; if (this.boss || this.waitJob || this.quest) return null; if (m === 'order') return this.things.find((b) => !b.done && b.n === this.list[this.want1]); if (m === 'dig') return this.spot; if (m === 'carry') return this.jobTarget(); if (m === 'market') { const left = this.askFor - this.have.reduce((a, x) => a + x, 0); const L = this.things.filter((b) => !(b.off > this.t)); const f = (i, r) => (r === 0 ? [] : i >= L.length || r < 0 ? null : ((q) => (q ? [L[i], ...q] : f(i + 1, r)))(f(i + 1, r - L[i].n))); const q = f(0, left); return q && q.sort((a, b) => dist(a, this.hero) - dist(b, this.hero))[0]; } return null; },

    /* ---------- drawing them ---------- */
    jobDraw(c, o, sp, shade) {
      const tag = (t, y, bg = '#fff7e0') => { c.font = '900 34px "Readex Pro", Cairo, sans-serif'; const w = Math.max(56, c.measureText(t).width + 26); c.fillStyle = bg; c.strokeStyle = '#7c4a21'; c.lineWidth = 3; c.beginPath(); c.roundRect(o.x - w / 2, y - 25, w, 50, 15); c.fill(); c.stroke(); c.fillStyle = '#3b1d06'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr'; c.fillText(t, o.x, y + 2); };
      if (this.quest && (o.kind === 'bed' || o.kind === 'crate')) return;
      if (o.kind === 'bed') { sp('bed', o.x, o.y + 34, 116, 84); if (o.done) sp('sunflower', o.x, o.y + 14, 92); else { if (this.hint === o) { c.strokeStyle = '#f59e0b'; c.lineWidth = 7; c.beginPath(); c.ellipse(o.x, o.y, 74 + Math.sin(this.t * 5) * 5, 52, 0, 0, TAU); c.stroke(); } tag(o.text, o.y - 8); } }
      if (o.kind === 'crate') { c.globalAlpha = o.off > this.t ? 0.4 : 1; shade(o.x, o.y + 22, 34); sp('crate', o.x, o.y + 30, 84); tag(o.text, o.y + 8); c.globalAlpha = 1; }
      if (o.kind === 'relic') { shade(o.x, o.y, 28); sp(o.k, o.x, o.y + 6 - Math.min(1, this.t - o.out) * 34, 78); }
      if (o.kind === 'thirsty') { const dry = o.need > 0; shade(o.x, o.y, 44); const s = dry ? 120 : 120 + Math.min(1, (this.t - (o.born || 0)) * 2) * 50; if (dry) c.filter = 'sepia(.9) saturate(.8) brightness(1.05)'; sp('d_palm', o.x, o.y + 6, s); c.filter = 'none'; if (dry) tag(`${this.num(o.need)} 💧`, o.y + 28, '#e0f2fe'); }
    },
    jobOver(c) { // above the hero: what is carried, how warm it is
      const h = this.hero; const m = this.mission.type; if (this.boss) return;
      if (m === 'carry') for (let i = 0; i < this.room; i++) { c.globalAlpha = i < this.bucket ? 1 : 0.25; c.drawImage(this.S.drop, h.x - 39 + i * 27, h.y - 138, 24, 24); } c.globalAlpha = 1;
      if (m === 'dig' && this.spot) {
        const w = Math.max(0, this.warm); const col = ['#38bdf8', '#fbbf24', '#f97316', '#dc2626'][w]; const pulse = this.calm ? 0 : Math.sin(this.t * (3 + w * 4)) * 5; c.strokeStyle = col; c.globalAlpha = 0.85; c.lineWidth = 6 + w * 3; c.beginPath(); c.ellipse(h.x, h.y, 46 + w * 9 + pulse, 26 + w * 5 + pulse * 0.6, 0, 0, TAU); c.stroke(); c.globalAlpha = 1;
        const s = this.spot; if (w >= 2 || this.t > s.help) { const l = (a) => { c.lineWidth = a[0]; c.strokeStyle = a[1]; c.beginPath(); c.moveTo(s.x - 24, s.y - 16); c.lineTo(s.x + 24, s.y + 16); c.moveTo(s.x + 24, s.y - 16); c.lineTo(s.x - 24, s.y + 16); c.stroke(); }; l([17, '#fff']); l([10, '#dc2626']); }
        if (this.spot.dug > 0) { c.strokeStyle = '#fff'; c.lineWidth = 12; c.beginPath(); c.arc(h.x, h.y - 45, 66, -TAU / 4, -TAU / 4 + TAU * Math.min(1, this.spot.dug)); c.stroke(); c.strokeStyle = '#b45309'; c.lineWidth = 7; c.stroke(); }
      }
    }
  });
})();
