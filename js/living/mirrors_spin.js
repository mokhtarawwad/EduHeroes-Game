/**
 * Mirrors that turn all the way round (360 degrees). The child holds a mirror and turns it; the light follows at once and the child aims it.
 * Later levels: two or three suns whose light has to meet on the same gem, a second mirror on the way, and stones in between.
 * Every gem can be reached, so the light alone never gives the answer away. mirrors_light.js decides whose turn it is.
 */
(function (window) {
  'use strict';
  const L = window.Living; const { tone, TAU, Mirrors } = L; const rnd = (n) => Math.floor(Math.random() * n); const HALF = 0.4; const GEM = 0.34;
  const SUNS = [['255,190,60', '#ffb91f', '#ffe9a0'], ['70,190,255', '#38bdf8', '#d8f3ff'], ['255,120,190', '#f472b6', '#ffe0f0']];
  const norm = (a) => Math.atan2(Math.sin(a), Math.cos(a)); const half = (a) => { const b = ((a % Math.PI) + Math.PI) % Math.PI; return b > Math.PI / 2 ? b - Math.PI : b; };
  /** How far point q is from the line between a and b. */
  const away = (a, b, q) => { const dx = b[0] - a[0]; const dy = b[1] - a[1]; const k = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(a[0] + dx * k - q[0], a[1] + dy * k - q[1]); };

  /** The same line of glass, turned so that its bright face meets light coming along a. */
  const facing = L.facing = (th, a) => (Math.sin(a - th) > 0 ? th + Math.PI : th);

  class Spin extends Mirrors {
    setup() {
      const v = this.level; const r = this.w / this.h; [this.C, this.R] = r > 1.5 ? [9, 5] : r > 1 ? [6, 5] : r > 0.8 ? [5, 6] : [5, 7]; this.shift = 0;
      const suns = this.young ? (v < 4 ? 1 : 2) : v < 2 ? 1 : v < 6 ? 2 : 3; const far = this.young ? (v < 6 ? 0 : 1) : Math.min(suns, Math.floor(v / 3)); const spare = this.young ? (v < 3 ? 0 : 1) : Math.min(3, 1 + Math.floor(v / 4)); const rocks = Math.min(6, this.young ? Math.floor(v / 2) : 1 + Math.floor(v / 2));
      let ok = false; for (let k = 0; k < 6000 && !ok; k++) ok = this.place(suns, k < 3500 ? far : 0, spare, k < 5000 ? rocks : 0); for (let k = 0; k < 4000 && !ok; k++) ok = this.place(1, 0, 0, 0); this.solved = ok;
      this.follow(); const many = this.suns.length; this.tip(many > 1 ? `امسك المراية ولفّها. وصّل ${many === 2 ? 'الضوئين' : 'التلات أضواء'} لنفس الجوهرة.` : 'امسك المراية ولفّها لأي ناحية، والضوء يلف معاها.', many > 1 ? `Hold a mirror and turn it. Bring all ${many} lights to the same gem.` : 'Hold a mirror and turn it any way. The light turns with it.');
    }
    /** One random board; false when a gem cannot be lit by every sun. */
    place(suns, far, spare, rocks) {
      const { C, R } = this; this.cells = new Map(); const used = new Set(); const put = (x, y) => { const k = this.k(x, y); if (x < 0 || y < 0 || x >= C || y >= R || used.has(k)) return false; used.add(k); return true; };
      const rows = window.EduUI.shuffle([...Array(R).keys()]); this.suns = []; this.mirrors = []; this.gems = []; this.rocks = [];
      for (let i = 0; i < suns; i++) { const left = i % 2 === 0; const y = rows[i]; const n = 1 + rnd(Math.max(1, Math.floor(C / 2) - 1)); const x = left ? n : C - 1 - n; for (let q = left ? 0 : C - 1; q !== x; q += left ? 1 : -1) if (!put(q, y)) return false; if (!put(x, y)) return false; this.suns.push({ x: left ? -0.3 : C + 0.3, y: y + 0.5, a: left ? 0 : Math.PI, c: SUNS[i] }); this.mirrors.push({ type: 'mirror', x, y }); }
      const free = () => { for (let k = 0; k < 40; k++) { const x = rnd(C); const y = rnd(R); if (put(x, y)) return { x, y }; } return null; };
      for (const o of this.options) { let f = null; for (let k = 0; k < 40 && !f; k++) { const x = rnd(C); const y = rnd(R); if (!used.has(this.k(x, y)) && (y === R - 1 || !used.has(this.k(x, y + 1)))) { put(x, y); put(x, y + 1); f = { x, y }; } } if (!f) return false; this.gems.push({ type: 'gem', ...f, o }); }
      for (let i = 0; i < rocks; i++) { const f = free(); if (f) this.rocks.push({ type: 'rock', ...f }); } for (let i = 0; i < Math.max(spare, far); i++) { const f = free(); if (f) this.mirrors.push({ type: 'mirror', ...f }); }
      const all = [...this.mirrors, ...this.gems, ...this.rocks]; const mid = (m) => [m.x + 0.5, m.y + 0.5]; const see = (a, b) => all.every((m) => m === a || m === b || away(mid(a), mid(b), mid(m)) > (m.type === 'rock' ? 0.66 : 0.52)); const ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x); const bend = (i, o) => Math.abs(norm(i - o)) > 0.5; const firsts = this.mirrors.slice(0, suns); let long = 0; this.ways = [];
      for (const g of this.gems) { let two = 0; const way = []; for (let i = 0; i < suns; i++) { const m = firsts[i]; const a = this.suns[i].a; if (see(m, g) && bend(a, ang(m, g))) { way.push([[m, (a + ang(m, g)) / 2]]); continue; } const mm = this.mirrors.slice(suns).find((q) => !way.flat().some((w) => w[0] === q) && see(m, q) && see(q, g) && bend(a, ang(m, q)) && bend(ang(m, q), ang(q, g))); if (!mm) return false; two++; way.push([[m, (a + ang(m, mm)) / 2], [mm, (ang(m, mm) + ang(mm, g)) / 2]]); } this.ways.push([g, way.flatMap((w, i) => { let a = this.suns[i].a; return w.map(([m, th]) => { const f = facing(th, a); a = 2 * f - a; return [m, f]; }); })]); if (g.o.right) long = two; }
      if (long < far) return false; all.forEach((m) => this.cells.set(this.k(m.x, m.y), m));
      for (let k = 0; k < 30; k++) { this.mirrors.forEach((m) => { m.th = Math.random() * TAU; }); this.follow(true); if (this.beams.every((b) => !b.o)) return true; } return false;
    }
    /** Real reflection: each ray goes on to the nearest mirror, gem, stone or wall. */
    ray(s) {
      let p = [s.x, s.y]; let d = [Math.cos(s.a), Math.sin(s.a)]; const pts = [p]; const hits = []; let last = null;
      for (let n = 0; n < 14; n++) {
        let t = Infinity; let hit = null; let side = 0; for (const m of this.mirrors) { if (m === last) continue; const ex = Math.cos(m.th); const ey = Math.sin(m.th); const q = d[0] * ey - d[1] * ex; if (Math.abs(q) < 1e-4) continue; const rx = m.x + 0.5 - p[0]; const ry = m.y + 0.5 - p[1]; const k = (rx * ey - ry * ex) / q; const along = (rx * d[1] - ry * d[0]) / q; if (k > 1e-4 && k < t && Math.abs(along) <= (this.half || HALF)) { t = k; hit = m; } }
        for (const l of this.lenses || []) { if (l === last || !l.on) continue; const ex = Math.cos(l.th); const ey = Math.sin(l.th); const q = d[0] * ey - d[1] * ex; if (Math.abs(q) < 1e-4) continue; const rx = l.sx - p[0]; const ry = l.sy - p[1]; const k = (rx * ey - ry * ex) / q; const along = (rx * d[1] - ry * d[0]) / q; if (k > 1e-4 && k < t && Math.abs(along) <= 0.45) { t = k; hit = l; } }
        for (const g of this.gems) { if (g.o.gone) continue; const rx = g.x + 0.5 - p[0]; const ry = g.y + 0.5 - p[1]; const k = rx * d[0] + ry * d[1]; const o = Math.hypot(rx - d[0] * k, ry - d[1] * k); const big = this.need ? 0.6 : GEM; if (k > 0 && o < big) { const z = this.need ? k : Math.max(0, k - GEM * 0.5); if (z < t) { t = z; hit = g; side = rx * d[1] - ry * d[0]; } } }
        for (const r of this.rocks) { const k = this.box(p, d, r.x + 0.06, r.y + 0.06, r.x + 0.94, r.y + 0.94); if (k !== null && k > 1e-4 && k < t) { t = k; hit = r; } }
        if (!hit) { const ks = [d[0] > 0 ? (this.C - p[0]) / d[0] : d[0] < 0 ? -p[0] / d[0] : Infinity, d[1] > 0 ? (this.R - p[1]) / d[1] : d[1] < 0 ? -p[1] / d[1] : Infinity].filter((k) => k > 1e-4); t = Math.min(...ks); pts.push([p[0] + d[0] * t, p[1] + d[1] * t]); return { pts, hits, end: 'out' }; }
        p = [p[0] + d[0] * t, p[1] + d[1] * t]; pts.push(p); if (hit.type === 'gem') return { pts, hits, end: 'gem', o: hit.o, off: side }; if (hit.type === 'rock') return { pts, hits, end: 'rock' };
        if (hit.kind) { // a thin lens: the farther from the middle, the more the ray bends
          const e = [Math.cos(hit.th), Math.sin(hit.th)]; let n = [e[1], -e[0]]; if (n[0] * d[0] + n[1] * d[1] < 0) n = [-n[0], -n[1]]; const h = (p[0] - hit.sx) * e[0] + (p[1] - hit.sy) * e[1]; const k = (d[0] * e[0] + d[1] * e[1]) / (d[0] * n[0] + d[1] * n[1]) - h / hit.f; const z = Math.hypot(1, k); d = [(n[0] + e[0] * k) / z, (n[1] + e[1] * k) / z]; last = hit; continue;
        }
        if (-Math.sin(hit.th) * d[0] + Math.cos(hit.th) * d[1] > 0) return { pts, hits, end: 'back', m: hit }; // the wooden back takes the light
        const a = Math.atan2(d[1], d[0]); hits.push({ m: hit, a, p }); const b = 2 * hit.th - a; d = [Math.cos(b), Math.sin(b)]; last = hit;
      }
      return { pts, hits, end: 'loop' };
    }
    box(p, d, x0, y0, x1, y1) { let a = -Infinity; let b = Infinity; for (const [q, e, l, h] of [[p[0], d[0], x0, x1], [p[1], d[1], y0, y1]]) { if (Math.abs(e) < 1e-9) { if (q < l || q > h) return null; continue; } const u = (l - q) / e; const v = (h - q) / e; a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v)); } return b >= Math.max(a, 0) ? Math.max(a, 0) : null; }
    follow(quiet) {
      this.beams = this.suns.map((s) => this.ray(s)); if (!quiet) this.behind(); const now = new Map(); this.beams.forEach((b) => { if (b.o) now.set(b.o, (now.get(b.o) || 0) + 1); }); const full = [...now].find(([, n]) => n === this.suns.length); const was = this.lit; const sum = [...now.values()].reduce((a, n) => a + n, 0); this.on = now; this.lit = full ? full[0] : null; if (quiet) { this.sum = sum; return; }
      if (this.lit && this.lit !== was) { tone(620, 980, 0.3, 0.09, 'sine'); this.tip('الضوء وصل للجوهرة! لو هي دي الإجابة، المسها.', 'The light reached a gem! If it is the answer, tap it.'); } else if (sum > (this.sum || 0) && !this.lit) { tone(520, 700, 0.16, 0.06, 'sine'); const best = Math.max(...now.values()); this.tip(best < this.suns.length ? `ضوء وصل! وصّل الباقي لنفس الجوهرة.` : '', 'One light is there! Bring the others to the same gem.'); } this.sum = sum;
    }
    /** Said once, when the light meets the back of a mirror the child has let go of. */
    behind() { if (this.toldBack || this.hold || !this.beams.some((b) => b.end === 'back')) return; this.toldBack = true; this.tip('ده ضهر المراية: خشب وما بيعكسش. لفّها لحد ما وشها اللامع يبص للضوء.', 'That is the back of the mirror and it does not reflect. Turn the shiny face to the light.'); }
    trace() { this.follow(); }
    /** A little help for small fingers: close to a gem or a mirror, the light settles on its middle. */
    settle(m, th) {
      m.th = th; const b = this.suns.map((s) => this.ray(s)).flatMap((r) => r.hits).find((h) => h.m === m); if (!b) return; const tol = (this.young ? 6 : 3.5) * Math.PI / 180; let best = null;
      for (const g of [...this.gems.filter((x) => !x.o.gone), ...this.mirrors]) { if (g === m) continue; const to = Math.atan2(g.y + 0.5 - b.p[1], g.x + 0.5 - b.p[0]); const d = half((b.a + to) / 2 - th); if (Math.abs(d) < tol && (!best || Math.abs(d) < Math.abs(best))) best = d; } if (best !== null) m.th = th + best;
    }
    at(x, y) { return [(x - this.ox) / this.u, (y - this.oy) / this.u]; }
    down(px, py) {
      const [x, y] = this.at(px, py); const near = (l, r) => l.map((m) => [Math.hypot(m.x + 0.5 - x, m.y + 0.5 - y), m]).filter((q) => q[0] < r).sort((a, b) => a[0] - b[0])[0]; const g = near(this.gems.filter((q) => !q.o.gone), 0.55); if (g) { this.choose(g[1]); return; }
      const m = near(this.mirrors, 0.85); if (!m) return; this.cur = m[1]; this.kb = false; this.hold = { m: m[1], a: Math.atan2(y - m[1].y - 0.5, x - m[1].x - 0.5), th: m[1].th, x, y, far: 0, tick: m[1].th }; m[1].hint = 0;
    }
    drag(px, py) {
      const h = this.hold; if (!h) return; const [x, y] = this.at(px, py); h.far = Math.max(h.far, Math.hypot(x - h.x, y - h.y)); const dx = x - h.m.x - 0.5; const dy = y - h.m.y - 0.5; if (h.far < 0.12 || Math.hypot(dx, dy) < 0.12) return; const a = Math.atan2(dy, dx); h.th += norm(a - h.a); h.a = a; this.settle(h.m, h.th); if (Math.abs(h.th - h.tick) > 0.26) { h.tick = h.th; tone(430, 470, 0.03, 0.03); } this.follow();
    }
    release() { const h = this.hold; this.hold = null; if (h && h.far < 0.12) { tone(420, 640, 0.09, 0.08); this.settle(h.m, h.m.th + Math.PI / 12); this.follow(); } else if (h) this.behind(); }
    choose(g) { if (g.o === this.lit) { const [x, y] = this.p(g.x, g.y); this.pick(g.o, x, y); this.follow(true); return; } g.o.nudge = 0.5; tone(300, 260, 0.12, 0.06, 'sine'); const n = this.on.get(g.o) || 0; this.tip(n ? 'الجوهرة دي لسه محتاجة باقي الأضواء.' : 'الضوء لسه ما وصلش للجوهرة دي. لفّ المرايا.', n ? 'This gem still needs the other lights.' : 'The light is not on this gem yet. Turn the mirrors.'); }
    key(k) {
      const l = this.mirrors; if (!l.length) return false; let i = Math.max(0, l.indexOf(this.cur)); if (k === 'ArrowUp' || k === 'ArrowDown') { i = (i + (k === 'ArrowDown' ? 1 : l.length - 1)) % l.length; this.cur = l[i]; this.kb = true; return true; }
      if (k === 'ArrowLeft' || k === 'ArrowRight') { this.cur = l[i]; this.kb = true; this.cur.raw = (this.cur.raw ?? this.cur.th) + (k === 'ArrowRight' ? 1 : -1) * Math.PI / 60; this.settle(this.cur, this.cur.raw); this.follow(); return true; } if ((k === 'Enter' || k === ' ') && this.lit) { this.choose(this.gems.find((g) => g.o === this.lit)); return true; } return false;
    }
    /** Help shows which mirrors the light touches now, never which gem is right. */
    help() { this.beams.forEach((b) => { b.hits.forEach((h) => { h.m.hint = 5; }); if (b.m) b.m.hint = 5; }); this.tip('المرايات المنوّرة هي اللي الضوء بيلمسها. امسك واحدة ولفّها بالراحة، وبُص الضوء رايح فين.', 'The light touches the glowing mirrors. Hold one, turn it slowly and watch where the light goes.'); }
    step(dt) {
      const c = this.c; const { u, t } = this; const P = (q) => [this.ox + q[0] * u, this.oy + q[1] * u]; c.drawImage(this.base, 0, 0, this.w, this.h);
      for (const m of this.mirrors) this.disc(m, dt, this.hold && this.hold.m === m);
      this.beams.forEach((b, i) => { const s = this.suns[i]; this.light(b.pts.map(P), s.c[0], s.c[2]); });
      for (const m of this.mirrors) { const [x, y] = this.p(m.x, m.y); this.glass(x, y, m.th); this.angles(m); if (this.kb && this.cur === m) { c.strokeStyle = '#fff'; c.lineWidth = 4; c.setLineDash([8, 6]); c.beginPath(); c.arc(x, y, u * 0.56, 0, TAU); c.stroke(); c.setLineDash([]); } }
      for (const s of this.suns) this.sun(...P([s.x, s.y]), s.c[1], s.c[0]);
      for (const g of this.gems) { if (g.o.gone) continue; const [x, y] = this.p(g.x, g.y); const n = this.on.get(g.o) || 0; const won = this.over && g.o.right; g.o.nudge = Math.max(0, (g.o.nudge || 0) - dt); L.gem(c, x + Math.sin(g.o.nudge * 40) * 4, y - u * 0.08, u * (won ? 0.42 + 0.05 * Math.sin(t * 6) : n ? 0.34 + 0.02 * Math.sin(t * 7) : 0.3), g.o.gem, won ? 1 : n ? 0.4 + 0.6 * n / this.suns.length : 0.2);
        if (this.suns.length > 1) this.suns.forEach((s, i) => { const q = this.beams[i].o === g.o; const a = x + (i - (this.suns.length - 1) / 2) * u * 0.24; c.beginPath(); c.arc(a, y - u * 0.46, u * 0.085, 0, TAU); c.fillStyle = q ? s.c[1] : 'rgba(10,15,30,.75)'; c.fill(); c.lineWidth = 2; c.strokeStyle = q ? '#fff' : s.c[1]; c.stroke(); }); }
      for (const g of this.gems) if (!g.o.gone && g.o.text.length <= 14) { const [x, y] = this.p(g.x, g.y); this.label(g.o.text, x, y + u * 0.38, u * 1.3, Math.max(14, Math.min(21, u * 0.26)), g.o.hex); }
    }
    /** While a mirror is held: the line square to the glass and the two angles, always equal. */
    angles(m) {
      if (!(this.hold && this.hold.m === m) && !(this.kb && this.cur === m) && !(m.hint > 0)) return; const list = this.beams.flatMap((b) => b.hits.filter((h) => h.m === m)); const h = list[list.length >> 1]; if (!h) return; const c = this.c; const u = this.u; const x = this.ox + h.p[0] * u; const y = this.oy + h.p[1] * u; const back = h.a + Math.PI; const n = m.th + Math.PI / 2; const d = norm(back - n); const r = u * 0.72; c.save(); c.setLineDash([6, 5]); c.lineWidth = 2.5; c.strokeStyle = '#9be7ff'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(n) * u, y + Math.sin(n) * u); c.stroke(); c.setLineDash([]); c.fillStyle = 'rgba(56,189,248,.35)'; for (const q of [d, -d]) { c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, n, n + q, q < 0); c.closePath(); c.fill(); } const deg = Math.round(Math.abs(d) * 180 / Math.PI); if (!this.young && deg > 14) for (const q of [d, -d]) { const a = n + q / 2; c.font = `800 ${Math.max(13, u * 0.2)}px ${L.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr'; c.lineWidth = 4; c.strokeStyle = '#0b2233'; c.fillStyle = '#fff'; c.strokeText(`${deg}°`, x + Math.cos(a) * r * 1.18, y + Math.sin(a) * r * 1.18); c.fillText(`${deg}°`, x + Math.cos(a) * r * 1.18, y + Math.sin(a) * r * 1.18); } c.restore();
    }
    /** The wooden wheel of a mirror, with small marks and two arrows that say: turn me. */
    disc(m, dt, held) {
      const c = this.c; const { u, t } = this; const [x, y] = this.p(m.x, m.y); m.hint = Math.max(0, (m.hint || 0) - dt); c.fillStyle = L.glow(c, x - 3, y - 4, u * 0.5, '#7a4a1e', '#3d220b'); c.beginPath(); c.arc(x, y, u * 0.47, 0, TAU); c.fill(); c.lineWidth = m.hint || held ? 5 : 3; c.strokeStyle = m.hint ? `rgba(255,240,120,${0.6 + 0.4 * Math.sin(t * 8)})` : held ? '#fff3b0' : '#e8b765'; c.stroke();
      c.save(); c.translate(x, y); c.rotate(m.th); c.strokeStyle = held ? '#ffe27a' : 'rgba(255,214,130,.75)'; c.fillStyle = c.strokeStyle; c.lineWidth = Math.max(2, u * 0.045); for (const q of [0, Math.PI]) { c.save(); c.rotate(q); c.beginPath(); c.arc(0, 0, u * 0.37, 0.75, 2.1); c.stroke(); c.translate(Math.cos(2.1) * u * 0.37, Math.sin(2.1) * u * 0.37); c.rotate(2.1 + Math.PI / 2); c.beginPath(); c.moveTo(u * 0.1, 0); c.lineTo(-u * 0.03, -u * 0.075); c.lineTo(-u * 0.03, u * 0.075); c.fill(); c.restore(); } c.restore();
    }
  }

  L.Spin = Spin;
})(window);
