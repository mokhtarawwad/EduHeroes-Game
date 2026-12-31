/** The place itself: ground, river, things to find, mist that lifts as the child walks. No danger, no clock. */
(function () {
  const F = window.Forest; const Art = window.ForestArt; const { REGIONS, STATIONS, SIZE, CAMP } = F; const TAU = Math.PI * 2;
  const CELL = 100; const N = SIZE / CELL; const CH = 450; const BRIDGES = [900, 2700, 4500];
  const riverX = (y) => 3280 + 210 * Math.sin(y / 620) + 70 * Math.sin(y / 230);
  const riverW = (y) => (y < 1500 ? 78 + (1500 - y) * 0.09 : 78);
  const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const noise = (x, y) => { const i = Math.floor(x); const j = Math.floor(y); const u = x - i; const v = y - j; const s = (t) => t * t * (3 - 2 * t); const L = (a, b, t) => a + (b - a) * t; return L(L(hash(i, j), hash(i + 1, j), s(u)), L(hash(i, j + 1), hash(i + 1, j + 1), s(u)), s(v)); };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const CAMPC = { id: 'camp', x: CAMP.x, y: CAMP.y, g: [rgb('#7fb551'), rgb('#a5cb6b')], bias: 420 };
  const CENT = [...REGIONS.map((r) => ({ id: r.id, x: r.x, y: r.y, g: r.ground.map(rgb), bias: 0 })), CAMPC];
  /** Nearest region, with a wavy border. */
  function regionAt(x, y) {
    const wx = x + (noise(x / 260, y / 260) - 0.5) * 420; const wy = y + (noise(x / 260 + 40, y / 260 + 9) - 0.5) * 420; let b = null; let d = 1e9;
    for (const c of CENT) { const k = Math.hypot(wx - c.x, wy - c.y) + c.bias; if (k < d) { d = k; b = c; } } return b;
  }
  const near = (a, b, r) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 < r * r;
  const onBridge = (x, y) => BRIDGES.some((b) => Math.abs(y - b) < 58);
  const inRiver = (x, y, pad = 0) => Math.abs(x - riverX(y)) < riverW(y) + pad;

  class World {
    constructor(cv, save, on) {
      this.cv = cv; this.g = cv.getContext('2d', { alpha: false }); this.slow = 0; this.pace = 16; this.save = save; this.on = on; this.t = 0; this.paused = true; this.parts = []; this.keys = {}; this.chunks = new Map(); this.trail = [];
      this.hero = { x: save.x, y: save.y, f: 1, step: 0, moving: false, yaw: 0, to: 0, walk: 0 };
      this.seen = new Uint8Array(N * N); (save.seen || '').split('').forEach((c, i) => { const v = parseInt(c, 32); for (let k = 0; k < 5; k++) if (v >> k & 1) this.seen[i * 5 + k] = 1; });
      this.mist = document.createElement('canvas'); this.mist.width = this.mist.height = N; this.populate(); this.resize(); this.input(); this.refresh();
      window.addEventListener('resize', () => this.resize());
    }
    seenText() { let o = ''; for (let i = 0; i < this.seen.length; i += 5) { let v = 0; for (let k = 0; k < 5; k++) if (this.seen[i + k]) v |= 1 << k; o += v.toString(32); } return o; }
    openIds() { const done = REGIONS.filter((r) => this.save.trees[r.id]).length; return REGIONS.filter((r, i) => i < done + 2).map((r) => r.id).concat('camp'); }
    /** A finished region opens the next one; two are always open, so there is a choice. */
    refresh() { this.open = new Set(this.openIds()); this.mistDirty = true; }

    populate() {
      const R = Art.rng(20261); this.things = []; this.solid = []; this.stations = {}; this.bushes = []; this.critters = []; this.chests = []; this.hearts = {}; const taken = [];
      const free = (x, y, r) => x > 200 && y > 300 && x < SIZE - 200 && y < SIZE - 200 && !inRiver(x, y, r) && !taken.some((t) => (t.x - x) ** 2 + (t.y - y) ** 2 < (t.r + r) ** 2);
      const put = (cx, cy, d0, d1, r, id) => { for (let k = 0; k < 400; k++) { const a = R() * TAU; const d = d0 + R() * (d1 - d0); const x = cx + Math.cos(a) * d; const y = cy + Math.sin(a) * d * 0.9; if (free(x, y, r) && (!id || regionAt(x, y).id === id)) { taken.push({ x, y, r }); return { x, y }; } } return null; };
      taken.push({ x: CAMP.x, y: CAMP.y, r: 300 }); BRIDGES.forEach((b) => taken.push({ x: riverX(b) - 140, y: b, r: 90 }, { x: riverX(b) + 140, y: b, r: 90 }));
      REGIONS.forEach((r) => {
        let h = { x: r.x, y: r.y }; if (inRiver(h.x, h.y, 200)) h = { x: h.x - 200, y: h.y }; taken.push({ ...h, r: 190 }); this.hearts[r.id] = { ...h, r }; this.solid.push({ ...h, r: 58 });
        const n = r.lessons.length;
        r.lessons.forEach((l, i) => {
          let p = null; const a0 = (i + 0.35) / n * TAU;
          for (let k = 0; k < 300 && !p; k++) { const a = a0 + (R() - 0.5) * (0.5 + k * 0.02); const d = 430 + R() * 230; const x = h.x + Math.cos(a) * d; const y = h.y + Math.sin(a) * d; if (free(x, y, 120) && regionAt(x, y).id === r.id) p = { x, y }; }
          if (!p) p = put(h.x, h.y, 260, 760, 90, r.id); if (!p) throw new Error('no room for ' + l);
          taken.push({ ...p, r: 110 }); this.stations[l] = { ...p, l, r }; this.solid.push({ x: p.x, y: p.y, r: 48 });
          STATIONS[l].parts.forEach((q, k) => { const s = put(p.x, p.y, 190, 400, 46, r.id) || put(p.x, p.y, 150, 700, 40); this.bushes.push({ ...s, id: `${l}#${k}`, l, k, e: q[0], name: q[1] }); });
        });
        for (let k = 0; k < 15; k++) { const s = put(h.x, h.y, 200, 1000, 46, r.id); if (s) this.bushes.push({ ...s, id: `${r.id}b${k}`, dew: 2 + Math.floor(R() * 3) }); }
        for (let k = 0; k < 3; k++) { const s = put(h.x, h.y, 560, 1050, 60, r.id); if (s) this.chests.push({ ...s, id: `${r.id}c${k}`, r }); }
        r.critters.forEach((c, k) => { const s = put(h.x, h.y, 260, 850, 40, r.id); if (s) this.critters.push({ ...s, hx: s.x, hy: s.y, id: `${r.id}k${k}`, e: c[0], name: c[1], fact: c[2], t: R() * 9, vx: 0, vy: 0, f: 1 }); });
      });
      for (let y = 260; y < SIZE - 60; y += 112) for (let x = 80; x < SIZE - 60; x += 112) {
        const px = x + (R() - 0.5) * 96; const py = y + (R() - 0.5) * 96; const id = regionAt(px, py).id; if (id === 'camp') { if (!free(px, py, 60) || R() > 0.3) continue; } else if (!free(px, py, 66) || noise(px / 420, py / 420) * 0.75 + R() * 0.35 < 0.5) continue;
        const set = Art.trees[id === 'camp' ? 'forest' : id]; const k = Math.floor(R() * 3); const s = 0.72 + R() * 0.45; this.things.push({ x: px, y: py, tree: set[k], s, w: R() * 6 }); if (set[k].k !== 'reed') this.solid.push({ x: px, y: py - 5, r: 20 * s });
      }
      this.grid = new Map(); const add = (o, kind) => { const k = `${Math.floor(o.x / 300)},${Math.floor(o.y / 300)}`; if (!this.grid.has(k)) this.grid.set(k, { solid: [], tree: [] }); this.grid.get(k)[kind].push(o); };
      this.solid.forEach((o) => add(o, 'solid')); this.things.forEach((o) => add(o, 'tree'));
    }
    around(x, y, kind, r) { const o = []; for (let i = Math.floor((x - r) / 300); i <= Math.floor((x + r) / 300); i++) for (let j = Math.floor((y - r) / 300); j <= Math.floor((y + r) / 300); j++) { const c = this.grid.get(`${i},${j}`); if (c) o.push(...c[kind]); } return o; }

    input() {
      const K = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
      window.addEventListener('keydown', (e) => { if (K[e.code] && !this.paused) { this.keys[K[e.code]] = 1; e.preventDefault(); } }); window.addEventListener('keyup', (e) => { if (K[e.code]) this.keys[K[e.code]] = 0; }); window.addEventListener('blur', () => { this.keys = {}; this.stick = null; });
      this.cv.addEventListener('pointerdown', (e) => { if (this.paused) return; this.stick = { x: e.clientX, y: e.clientY, cx: e.clientX, cy: e.clientY }; try { this.cv.setPointerCapture(e.pointerId); } catch (err) { /* synthetic */ } });
      this.cv.addEventListener('pointermove', (e) => { if (this.stick) { this.stick.cx = e.clientX; this.stick.cy = e.clientY; } }); for (const n of ['pointerup', 'pointercancel']) this.cv.addEventListener(n, () => { this.stick = null; });
    }
    dir() {
      if (this.auto) return this.auto; let x = (this.keys.r || 0) - (this.keys.l || 0); let y = (this.keys.d || 0) - (this.keys.u || 0);
      if (this.stick) { x = this.stick.cx - this.stick.x; y = this.stick.cy - this.stick.y; if (Math.hypot(x, y) < 12) return [0, 0]; } const n = Math.hypot(x, y); return n ? [x / n, y / n] : [0, 0];
    }
    resize() { const d = Math.min([1.5, 1, 0.75][this.slow], window.devicePixelRatio || 1); this.W = window.innerWidth; this.H = window.innerHeight; this.cv.width = this.W * d; this.cv.height = this.H * d; this.d = d; this.z = Math.max(0.62, Math.min(1.05, Math.min(this.W / 1150, this.H / 640))); }
    has(p) { return REGIONS.some((r) => r.friend.power === p && this.save.trees[r.id]); }

    blocked(x, y) {
      if (x < 60 || y < 190 || x > SIZE - 60 || y > SIZE - 60) return 'edge'; if (inRiver(x, y, 4) && !onBridge(x, y) && !this.has('swim')) return 'river';
      if (this.around(x, y, 'solid', 80).some((s) => (s.x - x) ** 2 + (s.y - y) ** 2 < (s.r + 15) ** 2)) return 'solid'; if (!this.open.has(regionAt(x, y).id)) return 'mist'; return '';
    }
    step(dt) {
      this.t += dt; const h = this.hero; const [dx, dy] = this.dir(); const sp = (this.has('speed') ? 370 : 300) * dt; h.moving = !!(dx || dy); const px = h.x; const py = h.y;
      if (h.moving) {
        const bx = this.blocked(h.x + dx * sp, h.y); const by = this.blocked(h.x, h.y + dy * sp); if (!bx) h.x += dx * sp; if (!by) h.y += dy * sp; h.step += dt * 10; if (Math.abs(dx) > 0.2) h.f = dx < 0 ? -1 : 1;
        // Slide around round things instead of sticking to them.
        if (bx === 'solid' || by === 'solid') { const s = this.around(h.x, h.y, 'solid', 90).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0]; if (s) { let tx = -(h.y - s.y); let ty = h.x - s.x; if (tx * dx + ty * dy < 0) { tx = -tx; ty = -ty; } const n = Math.hypot(tx, ty) || 1; const nx = h.x + tx / n * sp * 0.8; const ny = h.y + ty / n * sp * 0.8; if (!this.blocked(nx, ny)) { h.x = nx; h.y = ny; } } }
        const why = bx === 'mist' || by === 'mist' ? 'mist' : bx === 'river' || by === 'river' ? 'river' : ''; if (why && this.t - (this.said || -9) > 6) { this.said = this.t; this.on.hint(why); }
        if (!this.trail.length || Math.hypot(this.trail[0].x - h.x, this.trail[0].y - h.y) > 9) { this.trail.unshift({ x: h.x, y: h.y }); this.trail.length = Math.min(60, this.trail.length); }
      }
      // The player looks where the feet really go: along a rock he turns with the path. Against a wall he looks at the wall.
      if (h.moving) { const mx = h.x - px; const my = h.y - py; h.to = Math.hypot(mx, my) > sp * 0.3 ? Math.atan2(mx, my) : Math.atan2(dx, dy); }
      const turn = Math.atan2(Math.sin(h.to - h.yaw), Math.cos(h.to - h.yaw)); h.yaw += turn * (1 - Math.exp(-14 * dt)); h.walk += ((h.moving ? 1 : 0) - h.walk) * (1 - Math.exp(-12 * dt));
      this.look(); const reach = this.has('magnet') ? 150 : 62;
      for (const b of this.bushes) if (!this.save.got[b.id] && near(b, h, 48)) { this.save.got[b.id] = 1; this.burst(b.x, b.y - 20, b.e ? '#ffd34d' : '#7dd3fc', 14); if (b.dew) this.spill(b, b.dew + (this.has('dew') ? 2 : 0)); else this.on.part(b); }
      for (const c of this.chests) if (!this.save.got[c.id] && near(c, h, 62)) { this.save.got[c.id] = 1; this.burst(c.x, c.y - 20, '#fbbf24', 30); this.spill(c, 8); this.on.chest(c); }
      for (const c of this.critters) {
        c.t -= dt; if (c.t < 0) { c.t = 1.5 + Math.random() * 3; const a = Math.random() * TAU; const go = Math.random() < 0.6; c.vx = go ? Math.cos(a) * 42 : 0; c.vy = go ? Math.sin(a) * 42 : 0; if (Math.hypot(c.x - c.hx, c.y - c.hy) > 130) { c.vx = (c.hx - c.x) * 0.3; c.vy = (c.hy - c.y) * 0.3; } if (c.vx) c.f = c.vx < 0 ? 1 : -1; }
        if (!inRiver(c.x + c.vx * dt, c.y + c.vy * dt, 20)) { c.x += c.vx * dt; c.y += c.vy * dt; } if (!this.save.got[c.id] && near(c, h, 95)) { this.save.got[c.id] = 1; this.burst(c.x, c.y - 24, '#f472b6', 18); this.on.critter(c); }
      }
      for (const p of this.parts) { p.life -= dt; if (p.dew) { if (p.life < p.max - 0.5 && Math.hypot(p.x - h.x, p.y - h.y) < reach + 90) { p.x += (h.x - p.x) * Math.min(1, dt * 9); p.y += (h.y - 30 - p.y) * Math.min(1, dt * 9); if (Math.hypot(p.x - h.x, p.y - h.y + 30) < 26) { p.life = 0; this.on.dew(); } } else { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.92; p.vy *= 0.92; } } else { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt; } }
      this.parts = this.parts.filter((p) => p.life > 0);
      let at = null; for (const s of Object.values(this.stations)) if (near(s, h, 105)) at = s; for (const t of Object.values(this.hearts)) if (near(t, h, 130)) at = t; if (Math.hypot(h.x - CAMP.x, h.y - CAMP.y) < 170) at = CAMP;
      if (at !== this.at) { this.at = at; this.on.at(at); } const id = regionAt(h.x, h.y).id; if (id !== this.region) { this.region = id; this.on.region(id); }
    }
    spill(b, n) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU; this.parts.push({ x: b.x, y: b.y - 10, vx: Math.cos(a) * 170, vy: Math.sin(a) * 150, life: 90, max: 90, dew: true }); } }
    burst(x, y, c, n) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU; const v = 50 + Math.random() * 170; const l = 0.5 + Math.random() * 0.6; this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: l, max: l, c, r: 3 + Math.random() * 5 }); } }
    look() { const h = this.hero; const r = this.has('sight') ? 6 : 4; const cx = Math.floor(h.x / CELL); const cy = Math.floor(h.y / CELL); if (cx === this.lx && cy === this.ly) return; this.lx = cx; this.ly = cy; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const x = cx + i; const y = cy + j; if (i * i + j * j <= r * r + 1 && x >= 0 && y >= 0 && x < N && y < N && !this.seen[y * N + x]) { this.seen[y * N + x] = 1; this.mistDirty = true; } } }
    reveal(id) { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!id || regionAt(x * CELL + 50, y * CELL + 50).id === id) this.seen[y * N + x] = 1; this.mistDirty = true; }

    chunk(i, j) {
      const key = `${i},${j}`; if (this.chunks.has(key)) { const c = this.chunks.get(key); this.chunks.delete(key); this.chunks.set(key, c); return c; }
      const n = 30; const lo = document.createElement('canvas'); lo.width = lo.height = n + 2; const lg = lo.getContext('2d'); const im = lg.createImageData(n + 2, n + 2); const u = CH / n;
      for (let y = 0; y < n + 2; y++) for (let x = 0; x < n + 2; x++) {
        const wx = i * CH + (x - 0.5) * u; const wy = j * CH + (y - 0.5) * u; const r = regionAt(wx, wy); const k = noise(wx / 150, wy / 150) * 0.7 + noise(wx / 45, wy / 45) * 0.3; const d = inRiver(wx, wy, 34) ? 1 : 0; const sand = [232, 205, 142]; const p = (y * (n + 2) + x) * 4;
        for (let c = 0; c < 3; c++) { let v = r.g[0][c] + (r.g[1][c] - r.g[0][c]) * k; if (d) v = v * 0.3 + sand[c] * 0.7; im.data[p + c] = v; } im.data[p + 3] = 255;
      }
      lg.putImageData(im, 0, 0); const c = document.createElement('canvas'); c.width = c.height = CH; const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(lo, 1, 1, n, n, 0, 0, CH, CH);
      const R = Art.rng(i * 911 + j * 77 + 3);
      for (let k = 0; k < 210; k++) {
        const x = 14 + R() * (CH - 28); const y = 14 + R() * (CH - 28); const wx = i * CH + x; const wy = j * CH + y; if (inRiver(wx, wy, 26)) continue; const id = regionAt(wx, wy).id; let t = R(); if (t >= 0.72 && t < 0.86 && noise(wx / 130 + 7, wy / 130) < 0.55) t = R() * 0.7;
        if (id === 'rock') { g.strokeStyle = 'rgba(150,90,40,.28)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 16, y); g.quadraticCurveTo(x, y - 7, x + 16, y); g.stroke(); continue; }
        if (t < 0.72) { g.strokeStyle = t < 0.36 ? 'rgba(16,70,40,.3)' : 'rgba(245,255,190,.35)'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); for (const q of [-5, 0, 5]) { g.moveTo(x + q * 0.4, y); g.quadraticCurveTo(x + q * 0.6, y - 6, x + q, y - 11); } g.stroke(); }
        else if (t < 0.86) { const col = { meadow: ['#ff7eb6', '#fff', '#a77bff'], light: ['#fff3a3', '#ff9f43', '#fff'], orchard: ['#fff', '#ffe066', '#ff8a80'] }[id] || ['#fff', '#ffe066', '#9ad1ff']; g.fillStyle = col[Math.floor(R() * 3)]; for (let q = 0; q < 5; q++) { g.beginPath(); g.arc(x + Math.cos(q / 5 * TAU) * 4.4, y + Math.sin(q / 5 * TAU) * 4.4, 3.4, 0, TAU); g.fill(); } g.fillStyle = '#f59e0b'; g.beginPath(); g.arc(x, y, 2.7, 0, TAU); g.fill(); }
        else if (t < 0.9) { g.fillStyle = 'rgba(80,80,80,.28)'; g.beginPath(); g.ellipse(x, y + 3, 10, 5, 0, 0, TAU); g.fill(); g.fillStyle = '#cfc8b8'; g.beginPath(); g.ellipse(x, y, 9, 6, 0, 0, TAU); g.fill(); }
      }
      this.chunks.set(key, c); if (this.chunks.size > (this.room || 46)) this.chunks.delete(this.chunks.keys().next().value); return c;
    }

    draw() {
      const g = this.g; const h = this.hero; const { W, H, z, d } = this; const vw = W / z; const vh = H / z; const lim = (v, a) => Math.max(0, Math.min(SIZE - a, v)); const cx = lim(h.x - vw / 2, vw); const cy = lim(h.y - vh / 2 - 20, vh); this.cam = { x: cx, y: cy };
      g.setTransform(d * z, 0, 0, d * z, -cx * d * z, -cy * d * z);
      for (let i = Math.floor(cx / CH); i <= Math.floor((cx + vw) / CH); i++) for (let j = Math.floor(cy / CH); j <= Math.floor((cy + vh) / CH); j++) if (i >= 0 && j >= 0 && i * CH < SIZE && j * CH < SIZE) g.drawImage(this.chunk(i, j), i * CH, j * CH, CH + 1, CH + 1);
      this.ahead(cx, cy, vw, vh); this.river(g, cy, vh);
      const vis = (o, m = 160) => o.x > cx - m && o.x < cx + vw + m && o.y > cy - 40 && o.y < cy + vh + 250; const list = [];
      for (const o of this.around(cx + vw / 2, cy + vh / 2 + 100, 'tree', Math.max(vw, vh) / 2 + 200)) if (vis(o)) list.push([o.y, () => this.tree(g, o)]);
      for (const s of Object.values(this.stations)) if (vis(s)) list.push([s.y, () => this.station(g, s)]);
      for (const [id, s] of Object.entries(this.hearts)) if (vis(s, 260)) list.push([s.y, () => this.heart(g, s, this.save.trees[id] ? Art.heartOn[id] : Art.heartOff, this.save.trees[id])]);
      for (const b of this.bushes) if (vis(b)) list.push([b.y, () => this.bush(g, b)]);
      for (const c of this.chests) if (vis(c)) list.push([c.y, () => this.chest(g, c)]);
      for (const c of this.critters) if (vis(c)) list.push([c.y, () => this.critter(g, c)]);
      if (vis(CAMP, 300)) this.camp(g, list);
      REGIONS.filter((r) => this.save.trees[r.id]).slice(-4).forEach((r, i) => { const p = this.trail[Math.min(this.trail.length - 1, 7 + i * 7)]; if (p) list.push([p.y - 1, () => this.friend(g, r.friend.e, p, i)]); });
      list.push([h.y, () => this.drawHero(g)]); list.sort((a, b) => a[0] - b[0]).forEach((x) => x[1]());
      for (const p of this.parts) { if (p.dew) { g.fillStyle = '#38bdf8'; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); const y = p.y + Math.sin(this.t * 5 + p.vx) * 3; g.moveTo(p.x, y - 12); g.quadraticCurveTo(p.x + 11, y + 2, p.x, y + 8); g.quadraticCurveTo(p.x - 11, y + 2, p.x, y - 12); g.fill(); g.stroke(); } else { g.globalAlpha = Math.min(1, p.life * 2); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); g.globalAlpha = 1; } }
      this.veil(g, cx, cy, vw, vh); this.light(g, cx, cy, vw, vh); this.compass(g, cx, cy, vw, vh);
      if (this.stick) { g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 0.45; g.fillStyle = '#fff'; g.beginPath(); g.arc(this.stick.x, this.stick.y, 52, 0, TAU); g.fill(); g.globalAlpha = 0.9; const a = Math.atan2(this.stick.cy - this.stick.y, this.stick.cx - this.stick.x); const r = Math.min(40, Math.hypot(this.stick.cx - this.stick.x, this.stick.cy - this.stick.y)); g.fillStyle = '#f59e0b'; g.beginPath(); g.arc(this.stick.x + Math.cos(a) * r, this.stick.y + Math.sin(a) * r, 24, 0, TAU); g.fill(); g.globalAlpha = 1; }
    }
    /** Ground just outside the screen is painted before it is needed, one piece a picture, so walking never stops for it. */
    ahead(cx, cy, vw, vh) {
      const i0 = Math.floor(cx / CH) - 1; const i1 = Math.floor((cx + vw) / CH) + 1; const j0 = Math.floor(cy / CH) - 1; const j1 = Math.floor((cy + vh) / CH) + 1; this.room = (i1 - i0 + 1) * (j1 - j0 + 1) + 8;
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) if (i >= 0 && j >= 0 && i * CH < SIZE && j * CH < SIZE && !this.chunks.has(`${i},${j}`)) { this.chunk(i, j); return; }
    }
    river(g, cy, vh) {
      const y0 = Math.max(0, cy - 40); const y1 = Math.min(SIZE, cy + vh + 40); const side = (s, pad) => { for (let y = s > 0 ? y0 : y1; s > 0 ? y <= y1 : y >= y0; y += s * 24) g.lineTo(riverX(y) + s * (riverW(y) + pad), y); };
      for (const [pad, c] of [[10, '#c9a566'], [0, '#1c86b8'], [-14, '#2ba3cf'], [-38, '#49bfe0']]) { g.fillStyle = c; g.beginPath(); side(1, pad); side(-1, pad); g.fill(); }
      g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 3.5; g.lineCap = 'round'; for (let k = Math.floor(y0 / 46); k < y1 / 46; k++) { const y = k * 46 - (this.t * 34) % 46; const w = riverW(y); const x = riverX(y) + (hash(k + Math.floor(this.t * 34 / 46), 3) - 0.5) * w * 1.3; g.beginPath(); g.moveTo(x - 15, y); g.quadraticCurveTo(x, y - 7, x + 15, y); g.stroke(); }
      if (cy < 260) { g.fillStyle = '#1c86b8'; g.fillRect(0, 0, SIZE, 160); g.fillStyle = '#2ba3cf'; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= SIZE; x += 40) g.lineTo(x, 168 + Math.sin(x / 90 + this.t) * 10); g.lineTo(SIZE, 0); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); for (let x = 0; x <= SIZE; x += 40) g.lineTo(x, 170 + Math.sin(x / 90 + this.t) * 10); g.stroke(); }
      for (const b of BRIDGES) if (b > y0 - 120 && b < y1 + 120) { const w = riverW(b) + 46; const x = riverX(b); g.fillStyle = 'rgba(0,30,50,.3)'; g.fillRect(x - w, b - 46, w * 2, 116); g.fillStyle = '#8a5a30'; g.fillRect(x - w, b - 54, w * 2, 108); for (let q = -w; q < w; q += 26) { g.fillStyle = Math.floor(q / 26) % 2 ? '#c08a50' : '#b17c43'; g.fillRect(x + q, b - 46, 23, 92); } g.fillStyle = '#6b4423'; for (const s of [-58, 48]) g.fillRect(x - w, b + s, w * 2, 11); }
    }
    shadow(g, x, y, w) { g.fillStyle = 'rgba(12,40,34,.26)'; g.beginPath(); g.ellipse(x + w * 0.2, y + 2, w, w * 0.36, 0, 0, TAU); g.fill(); }
    tree(g, o) {
      const h = this.hero; const w = 200 * o.s; const H = 240 * o.s; this.shadow(g, o.x, o.y, 58 * o.s); const hide = h.y < o.y && h.y > o.y - H * 0.85 && Math.abs(h.x - o.x) < w * 0.42; o.a = (o.a === undefined ? 1 : o.a) + ((hide ? 0.4 : 1) - (o.a === undefined ? 1 : o.a)) * 0.15;
      g.save(); g.globalAlpha = o.a; g.translate(o.x, o.y); const still = window.ForestMain && window.ForestMain.calm; if (!still && !['rock', 'windmill', 'cactus'].includes(o.tree.k)) g.transform(1, 0, Math.sin(this.t * 1.1 + o.w) * 0.022, 1, 0, 0); g.drawImage(o.tree.c, -w / 2, -H * 0.975, w, H);
      if (o.tree.k === 'windmill') { g.translate(0, -H * 0.6); g.rotate(still ? 0.4 : this.t * 0.9 + o.w); g.fillStyle = '#fffaf0'; g.strokeStyle = '#7c4a21'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); g.beginPath(); g.rect(3, -62 * o.s * 1.2, 19 * o.s, 58 * o.s * 1.2); g.fill(); g.stroke(); } g.fillStyle = '#7c4a21'; g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.fill(); } g.restore();
    }
    pic(g, e, x, y, s, f = 1) { const c = Art.sticker(e); g.save(); g.translate(x, y); g.scale(f, 1); g.drawImage(c, -s / 2, -s / 2, s, s); g.restore(); }
    bush(g, b) {
      const got = this.save.got[b.id]; this.shadow(g, b.x, b.y, 40); if (got) return g.drawImage(Art.bushOpen, b.x - 60, b.y - 82, 120, 100); const close = near(b, this.hero, 260); const j = close ? Math.sin(this.t * 14) * Math.max(0, Math.sin(this.t * 2 + b.x)) * 3 : 0;
      g.drawImage(Art.bush, b.x - 60 + j, b.y - 84, 120, 100); const known = b.l && (close || (this.quest === b.l && this.has('parts'))); if (known) { g.globalAlpha = 0.75 + 0.25 * Math.sin(this.t * 4); g.drawImage(Art.beacon, b.x - 60, b.y - 130, 120, 120); g.globalAlpha = 1; this.pic(g, b.e, b.x, b.y - 74 + Math.sin(this.t * 3) * 5, 46); }
    }
    chest(g, c) { const got = this.save.got[c.id]; this.shadow(g, c.x, c.y, 34); g.globalAlpha = got ? 0.55 : 1; const im = window.KeepersArt.sprites.chest; if (im) g.drawImage(im, c.x - 38, c.y - 62, 76, 76); g.globalAlpha = 1; if (!got) { const a = this.t * 2 + c.x; g.fillStyle = '#fff8c4'; for (let i = 0; i < 3; i++) { const k = (a + i * 2.1) % TAU; g.beginPath(); g.arc(c.x + Math.cos(k) * 42, c.y - 32 + Math.sin(k) * 26, 3.5, 0, TAU); g.fill(); } } }
    critter(g, c) { const got = this.save.got[c.id]; const y = c.y - Math.abs(Math.sin(this.t * 6 + c.hx)) * (c.vx ? 9 : 2); this.shadow(g, c.x, c.y + 4, 20); this.pic(g, c.e, c.x, y - 24, 66, c.f); if (!got) { g.fillStyle = '#fffdf4'; g.strokeStyle = '#db2777'; g.lineWidth = 4; g.beginPath(); g.arc(c.x + 26, y - 66, 14, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#db2777'; g.font = '900 20px "Readex Pro",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('؟', c.x + 26, y - 66); } }
    friend(g, e, p, i) { this.shadow(g, p.x, p.y, 18); this.pic(g, e, p.x, p.y - 26 - Math.abs(Math.sin(this.t * 7 + i)) * (this.hero.moving ? 9 : 2), 60, -this.hero.f); }
    station(g, s) {
      const st = STATIONS[s.l]; const done = this.save.done[s.l]; const got = this.countParts(s.l); if (!done) { g.globalAlpha = 0.6 + 0.3 * Math.sin(this.t * 2.4); g.drawImage(Art.beacon, s.x - 130, s.y - 150, 260, 260); g.globalAlpha = 1; }
      g.drawImage(Art.plinth, s.x - 85, s.y - 62); if (done) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; const x = s.x + Math.cos(a) * 92; const y = s.y + Math.sin(a) * 42; g.fillStyle = ['#ff7eb6', '#ffd34d', '#a77bff', '#fff'][i % 4]; for (let q = 0; q < 5; q++) { g.beginPath(); g.arc(x + Math.cos(q / 5 * TAU) * 6, y + Math.sin(q / 5 * TAU) * 6, 5, 0, TAU); g.fill(); } }
      this.pic(g, st.icon, s.x, s.y - 52 + Math.sin(this.t * 2) * 4, 92); if (!done) for (let k = 0; k < 3; k++) { g.fillStyle = k < got ? '#22c55e' : '#fffdf4'; g.strokeStyle = '#5b3a1e'; g.lineWidth = 3; g.beginPath(); g.arc(s.x - 28 + k * 28, s.y + 26, 9, 0, TAU); g.fill(); g.stroke(); }
    }
    countParts(l) { return [0, 1, 2].filter((k) => this.save.got[`${l}#${k}`]).length; }
    heart(g, s, im, on) { this.shadow(g, s.x, s.y, 120); if (on) { g.drawImage(Art.beacon, s.x - 260, s.y - 420, 520, 520); } g.drawImage(im, s.x - 170, s.y - 345, 340, 356); if (!on) { g.strokeStyle = '#33404a'; g.lineWidth = 5; g.lineCap = 'round'; for (const q of [-22, 22]) { g.beginPath(); g.arc(s.x + q, s.y - 92, 8, 0.2, Math.PI - 0.2); g.stroke(); } } }
    camp(g, list) {
      const n = Math.min(72, Math.floor((this.save.dew || 0) / 5)); for (let i = 0; i < n; i++) { const a = i * 2.4; const r = 120 + (i % 6) * 26; const x = CAMP.x + Math.cos(a) * r; const y = CAMP.y + 40 + Math.sin(a) * r * 0.6; const im = window.KeepersArt.sprites[`f${i % 4}`]; if (im) list.push([y, () => g.drawImage(im, x - 20, y - 40, 40, 40)]); }
      const all = REGIONS.every((r) => this.save.trees[r.id]); if (this.save.final) list.push([CAMP.y - 60, () => this.heart(g, { x: CAMP.x, y: CAMP.y - 60 }, Art.heartOn.camp, true)]); else list.push([CAMP.y - 20, () => g.drawImage(Art.tent, CAMP.x - 150, CAMP.y - 200, 260, 200)]);
      if (all && !this.save.final) list.push([CAMP.y + 60, () => { g.drawImage(Art.beacon, CAMP.x - 90, CAMP.y - 40, 180, 180); this.pic(g, '❌', CAMP.x, CAMP.y + 50, 80); }]);
    }
    drawHero(g) { const h = this.hero; this.shadow(g, h.x, h.y, 24); g.save(); g.translate(h.x, h.y); g.scale(0.95, 0.95); window.ForestPlayer.draw(g, this.save.me, { yaw: h.yaw, step: h.step, walk: h.walk, t: this.t, cape: this.cape }); g.restore(); }
    /** Low resolution mask, drawn large: soft mist over places not visited, thick mist over places that are still asleep. */
    veil(g, cx, cy, vw, vh) {
      if (this.mistDirty) { this.mistDirty = false; const m = this.mist.getContext('2d'); const im = m.createImageData(N, N); if (!this.reg) { this.reg = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) this.reg.push(regionAt(x * CELL + 50, y * CELL + 50).id); } for (let i = 0; i < N * N; i++) { const shut = !this.open.has(this.reg[i]); const p = i * 4; const c = shut ? [214, 208, 236] : [203, 226, 224]; im.data[p] = c[0]; im.data[p + 1] = c[1]; im.data[p + 2] = c[2]; im.data[p + 3] = shut ? 240 : this.seen[i] ? 0 : 205; } m.putImageData(im, 0, 0); }
      // Only the part on the screen.
      const a = Math.max(0, Math.floor(cx / CELL) - 1); const b = Math.max(0, Math.floor(cy / CELL) - 1); const w = Math.min(N, Math.ceil((cx + vw) / CELL) + 1) - a; const q = Math.min(N, Math.ceil((cy + vh) / CELL) + 1) - b; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'low'; g.drawImage(this.mist, a, b, w, q, a * CELL, b * CELL, w * CELL, q * CELL);
    }
    light(g, cx, cy, vw, vh) {
      if (!(window.ForestMain && window.ForestMain.calm) && !this.slow) { g.save(); for (let i = 0; i < 3; i++) { const x = cx + ((i * 430 + this.t * 9 - cx * 0.35) % (vw + 500) + vw + 500) % (vw + 500) - 250; const G = g.createLinearGradient(x, cy, x + 190, cy + 60); G.addColorStop(0, 'rgba(255,248,200,0)'); G.addColorStop(0.5, 'rgba(255,250,205,.17)'); G.addColorStop(1, 'rgba(255,248,200,0)'); g.fillStyle = G; g.beginPath(); g.moveTo(x, cy); g.lineTo(x + 170, cy); g.lineTo(x + 20, cy + vh); g.lineTo(x - 190, cy + vh); g.fill(); } g.restore();
        for (let i = 0; i < 20; i++) { const x = cx + ((hash(i, 1) * vw * 1.4 + Math.sin(this.t * 0.4 + i) * 60 - cx * 0.5) % vw + vw) % vw; const y = cy + ((hash(i, 2) * vh * 1.4 + Math.cos(this.t * 0.5 + i * 2) * 50 - cy * 0.5) % vh + vh) % vh; g.globalAlpha = 0.35 + 0.35 * Math.sin(this.t * 2 + i * 1.7); g.fillStyle = '#fffbd1'; g.beginPath(); g.arc(x, y, 3.2, 0, TAU); g.fill(); } g.globalAlpha = 1; }
    }
    /** The hoopoe flies at the edge of the screen toward the chosen X. */
    target() {
      const l = this.quest; const h = this.hero; if (!l) return this.goal || null; const miss = this.bushes.filter((b) => b.l === l && !this.save.got[b.id]); const s = this.stations[l]; if (miss.length && Math.hypot(h.x - s.x, h.y - s.y) < 620) return miss.sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0]; return s;
    }
    compass(g, cx, cy, vw, vh) {
      const h = this.hero; const go = (t, spr, e) => { const dx = t.x - h.x; const dy = t.y - h.y; const D = Math.hypot(dx, dy); if (D < 170) return; const r = Math.min(150, D - 90); const x = h.x + dx / D * r; const y = h.y - 40 + dy / D * r + Math.sin(this.t * 5) * 5; g.save(); g.translate(x, y); g.fillStyle = '#fffdf4'; g.strokeStyle = '#b45309'; g.lineWidth = 4; g.save(); g.rotate(Math.atan2(dy, dx)); g.beginPath(); g.moveTo(44, 0); g.lineTo(26, -13); g.lineTo(26, 13); g.closePath(); g.fillStyle = '#f59e0b'; g.fill(); g.stroke(); g.restore(); g.fillStyle = '#fffdf4'; g.beginPath(); g.arc(0, 0, 27, 0, TAU); g.fill(); g.stroke(); if (spr) { g.scale(dx < 0 ? 1 : -1, 1); g.drawImage(spr, -21, -21, 42, 42); } else g.drawImage(Art.sticker(e), -21, -21, 42, 42); g.restore(); };
      const t = this.target(); if (t) go(t, window.KeepersArt.sprites.hoopoe); if (this.has('scent')) { const c = this.chests.filter((k) => !this.save.got[k.id] && Math.hypot(k.x - h.x, k.y - h.y) < 700 && this.open.has(k.r.id))[0]; if (c) go({ x: c.x, y: c.y }, null, '🦊'); }
    }
    /** Real time decides how far the player walks, so a slow device never gives a slow player. A device that stays slow gets a lighter picture. */
    frame(now) {
      const ms = now - (this.last || now); this.last = now; let left = Math.min(0.15, ms / 1000); while (!this.paused && left > 0.0005) { const d = Math.min(0.04, left); this.step(d); left -= d; }
      if (ms > 0 && ms < 400 && !this.paused && !document.hidden) { this.pace += (ms - this.pace) * 0.03; this.count = (this.count || 0) + 1; if (this.count > 70 && this.pace > 27 && this.slow < 2) { this.slow++; this.count = 0; this.pace = 16; this.resize(); } }
      if (!this.hidden) this.draw(); requestAnimationFrame((n) => this.frame(n));
    }
  }
  World.regionAt = regionAt; World.riverX = riverX; World.riverW = riverW; World.BRIDGES = BRIDGES; World.N = N; World.CELL = CELL;
  window.ForestWorld = World;
})();
