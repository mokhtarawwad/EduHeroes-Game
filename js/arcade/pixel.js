// Pixel characters drawn by code: every part is a small lit shape with a dark line, a few shades and no smoothing.
(() => {
  const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const R = (...a) => a.map(hex); // line, shadow, middle, light, shine
  const C = {
    skinA: R('#6b2f1d', '#c9784a', '#eda56f', '#ffc993', '#ffe0b5'), skinB: R('#5a2816', '#b3673c', '#dc9560', '#f5b981', '#ffd6a3'), brown: R('#2a1210', '#4a221a', '#6e3626', '#93502f', '#bd7342'), black: R('#10101f', '#22223a', '#383a58', '#565c80', '#8088ab'),
    mustard: R('#7a3b06', '#d5820f', '#fbb321', '#ffd654', '#fff0a0'), red: R('#6d0a1c', '#b8182c', '#e8383b', '#ff6a55', '#ffa58a'), teal: R('#07394a', '#0d7f8a', '#17b3ad', '#57dcc6', '#b0f7e0'), plum: R('#3b0f4f', '#7a2390', '#ae3fc0', '#d774df', '#f5b2f4'), orange: R('#7a2404', '#d4500c', '#fb7d1c', '#ffa94a', '#ffd58c'), blue: R('#101f5c', '#2546ab', '#3b74e6', '#6ea6ff', '#b5d4ff'),
    white: R('#3a4566', '#b6c2dd', '#e6ecf8', '#ffffff', '#ffffff'), gold: R('#6d3a05', '#c27a0c', '#f5b51c', '#ffe05a', '#fffbd0'), fur: R('#70340c', '#cf8128', '#f2ae47', '#ffd078', '#ffe9b4'), cream: R('#8a5a2c', '#dfb98a', '#f9e2ba', '#fff3da', '#ffffff'), glass: R('#07394a', '#5cc4e8', '#9be8fb', '#d6fbff', '#ffffff'), pink: R('#8a2347', '#d85b83', '#ff8fae', '#ffb8cb', '#ffe0e8'), green: R('#0c4420', '#1f8a35', '#3fbf45', '#86e35b', '#cdf98e'),
  };
  class Pix {
    constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
    set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h || !c) return; const i = (y * this.w + x) * 4; this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; this.d[i + 3] = 255; }
    shape(f, r, o = {}) {
      const M = new Map(), k = (x, y) => y * 1000 + x;
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const n = f(x + .5, y + .5); if (n && !(o.clip && !o.clip(x, y))) M.set(k(x, y), [x, y, n]); }
      if (!o.bare) for (const [x, y] of M.values()) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!M.has(k(x + a, y + b)) && !(o.noline && o.noline(x + a, y + b))) this.set(x + a, y + b, r[0]);
      for (const [x, y, n] of M.values()) { const l = -n[0] * .55 - n[1] * .8 + (o.up || 0); let t = l > .74 ? 4 : l > .12 ? 3 : l > -.5 ? 2 : 1; const q = o.pat && o.pat(x, y, t); this.set(x, y, q || r[t]); }
      return M;
    }
    ell(x, y, a, b, r, o) { return this.shape((u, v) => { const p = (u - x) / a, q = (v - y) / b; return p * p + q * q <= 1 ? [p, q] : null; }, r, o); }
    cap(x0, y0, x1, y1, a, b, r, o) { const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1; return this.shape((u, v) => { const t = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / L)), w = a + (b - a) * t, p = (u - x0 - dx * t) / w, q = (v - y0 - dy * t) / w; return p * p + q * q <= 1 ? [p, q] : null; }, r, o); }
    trap(x, y0, y1, a, b, r, o = {}) { return this.shape((u, v) => { if (v < y0 || v > y1) return null; const t = (v - y0) / (y1 - y0), w = a + (b - a) * (o.bell ? t * t : t), p = (u - x - (o.sway || 0) * t) / w; return Math.abs(p) <= 1 ? [p, (t - .5) * .7] : null; }, r, o); }
    stamp(x, y, rows, pal) { rows.forEach((s, j) => [...s].forEach((c, i) => { if (pal[c]) this.set(x + i, y + j, pal[c]); })); }
    canvas() { const c = document.createElement('canvas'); c.width = this.w; c.height = this.h; c.getContext('2d').putImageData(new ImageData(this.d, this.w, this.h), 0, 0); return c; }
  }
  const K = hex('#1b1030'), W = hex('#ffffff'), TONGUE = hex('#ff6b7d'), MOUTH = hex('#7c1230');
  // Face looks a little to the right; (x, y) is the middle of the face.
  const face = (p, x, y, o) => {
    const e = { K, W, i: hex(o.iris), o: hex(o.iris2) }, s = hex(o.blush);
    if (o.shut) { for (const q of [x - 6, x + 3]) p.stamp(q, y - 1, ['.KKK.', 'K...K'], e); } else {
      const E = ['.KKKK.', 'KKKKKK', 'KWWiKK', 'KWWiKK', 'KiiiWK', 'KiooiK', 'KoooiK', '.KKKK.']; p.stamp(x - 7, y - 5, E, e); p.stamp(x + 3, y - 5, E, e);
      if (o.lash) { p.set(x - 8, y - 4, K); p.set(x + 9, y - 4, K); p.set(x - 8, y - 5, K); p.set(x + 9, y - 5, K); }
    }
    const b = hex(o.brow); for (const [u, v] of [[-5, 0], [-4, -1], [-3, -1], [4, -1], [5, -1], [6, 0]]) p.set(x + u, y - 7 + v, b);
    for (const [u, v] of [[-8, 4], [-7, 4], [-8, 5], [-7, 5], [8, 4], [9, 4], [8, 5], [9, 5]]) p.set(x + u, y + v, s);
    if (o.nose) o.nose(p, x + 1, y + 3); else { p.set(x + 1, y + 3, hex(o.noseC)); p.set(x + 2, y + 3, hex(o.noseC)); }
    const m = { m: MOUTH, W, t: TONGUE }; p.stamp(x - 3, y + 5, o.open ? ['mmmmmmmmm', 'mWWWWWWWm', '.mttttm..', '..mmmm...'].map((q) => q.slice(0, 9)) : ['m.......m', '.m.....m.', '..mmmmm..'], m);
  };
  const W0 = 56, H0 = 64, G = 61; // sprite size and the line of the feet
  // pose: {k: 'idle'|'run'|'jump'|'cheer', t: 0..1}
  const pose = (q) => { const a = q.t * 6.2832, run = q.k === 'run'; const P = { bob: 0, lean: 0, L: [-4, 0], R: [4, 0], al: [-10, 9], ar: [10, 9] };
    if (q.k === 'idle') { P.bob = Math.sin(a) > .2 ? 1 : 0; P.al = [-10, 9 + P.bob]; P.ar = [10, 8 + P.bob]; }
    if (run) { const s = Math.sin(a), c = Math.cos(a); P.L = [s * 8, Math.max(0, c) * 6]; P.R = [-s * 8, Math.max(0, -c) * 6]; P.bob = -Math.abs(c) * 2; P.lean = 1; P.al = [-s * 9 - 1, 6 - Math.abs(s) * 2]; P.ar = [s * 9 + 2, 6 - Math.abs(s) * 2]; }
    if (q.k === 'jump') { P.L = [-6, 2]; P.R = [6, 6]; P.al = [-11, -4]; P.ar = [11, -9]; P.bob = -1; }
    if (q.k === 'cheer') { const u = Math.abs(Math.sin(a)); P.bob = -u * 2; P.al = [-12, -6 - u * 3]; P.ar = [12, -6 - u * 3]; P.L = [-5, 0]; P.R = [5, 0]; } return P; };
  const legs = (p, x, hip, P, leg, shoe, w = 3.2) => { for (const [s, k] of [[-1, P.L], [1, P.R]]) { const fx = x + k[0], fy = G - 3 - k[1]; p.cap(x + s * 3, hip, fx, fy - 2, w, w - .2, leg); p.ell(fx + 1.6, fy, 5, 3.2, shoe); } };
  const arm = (p, x, y, s, k, sl, skin, w = 3) => { const hx = x + s * 7 + k[0] * .55, hy = y + k[1]; p.cap(x + s * 7, y, hx, hy, w, w - .2, sl); p.ell(hx + Math.sign(k[0]) * 1.2, hy + Math.sign(k[1]) * 1.6, 2.9, 2.9, skin); return [hx + Math.sign(k[0]) * 1.2, hy + Math.sign(k[1]) * 1.6]; };
  const H = {};
  H.detective = (q) => { const p = new Pix(W0, H0), P = pose(q), x = 27 + P.lean, y = 21 + P.bob, c = C.brown, sh = 40 + P.bob;
    for (const s of [-1, 1]) for (const [a, b, r] of [[15, -9, 6.5], [12, -13, 5], [18, -5, 4.5], [18, -12, 4.5]]) p.ell(x + s * a, y + b + (q.k === 'run' ? P.bob * .6 : 0), r, r, c);
    arm(p, x, sh, -1, P.al, C.mustard, C.skinA); legs(p, x, 50, P, C.teal, C.teal); p.trap(x, 37 + P.bob, 53 + P.bob * .5, 7.5, 11, C.mustard); for (let i = -9; i <= 9; i++) p.set(x + i - .5, 47 + P.bob, C.teal[i % 4 ? 2 : 1]); p.ell(x + 1, 47 + P.bob, 2, 1.8, C.gold);
    p.ell(x, y - 1, 15.5, 14.5, c); p.ell(x + 1, y + 2, 13, 12, C.skinA, { up: .25 });
    for (const [a, b, r] of [[-11, -5, 4.6], [-7, -10, 5], [-1, -12, 5], [6, -11, 5], [11, -7, 4.6], [13, -2, 3.2], [-13, 1, 3.4]]) { p.ell(x + a, y + b, r, r * .92, c); p.set(x + a - 1, y + b - 1, c[4]); p.set(x + a, y + b - 2, c[4]); }
    face(p, x + 1, y + 2, { iris: '#7a3a12', iris2: '#c87a30', blush: '#ff9a80', brow: '#4a221a', noseC: '#c9784a', lash: 1, open: q.k !== 'calm', shut: q.shut }); p.ell(x, 36.5 + P.bob, 9, 3, C.red); p.cap(x - 7, 37 + P.bob, x - 9 - P.lean * 5, 45 + P.bob - P.lean * 4, 2.6, 2.2, C.red);
    const [u, v] = arm(p, x, sh, 1, P.ar, C.mustard, C.skinA); p.cap(u + 1, v - 2, u + 3, v - 6, 1.1, 1.1, C.brown); p.ell(u + 5, v - 11, 5.6, 5.6, C.gold); p.ell(u + 5, v - 11, 3.7, 3.7, C.glass, { bare: 1, up: .2 }); return p; };
  H.writer = (q) => { const p = new Pix(W0, H0), P = pose(q), x = 27 + P.lean, y = 21 + P.bob, t = C.teal, sh = 41 + P.bob;
    p.cap(x - 15, 52 + P.bob, x - 7, 26 + P.bob, 2.4, 2.4, C.gold); p.cap(x - 15.7, 54.5 + P.bob, x - 16.4, 57 + P.bob, 1.9, .6, C.cream); arm(p, x, sh, -1, P.al, C.plum, C.skinB); legs(p, x, 53, P, C.white, C.red, 2.6);
    p.trap(x, 38 + P.bob, 56 + P.bob * .5, 7.5, 12.5, C.plum, { sway: -P.lean * 2, pat: (a, b, k) => (b >= 53 + Math.round(P.bob * .5) ? C.gold[Math.min(4, k)] : null) });
    p.ell(x - 3 - P.lean, 34 + P.bob, 13, 8, t); p.ell(x, y, 17, 16.5, t); p.ell(x + 2, y + 2, 12.6, 12, C.white, { bare: 1 }); p.ell(x + 2, y + 2.8, 11.8, 11, C.skinB, { bare: 1, up: .25 });
    face(p, x + 2, y + 1, { iris: '#0d6b4a', iris2: '#4fd08a', blush: '#ff9478', brow: '#3a1c14', noseC: '#b3673c', lash: 1, open: 1, shut: q.shut });
    p.shape((a, b) => { const d = (a - x - 1) / 12, e = (b - 38 - P.bob) / 4.6; return d * d + e * e <= 1 && b > 35 + P.bob ? [d, e] : null; }, t); p.cap(x + 7, 36 + P.bob, x - 4, 40 + P.bob, 1, 1, [t[1], t[1], t[1], t[1], t[1]], { bare: 1 }); p.ell(x + 13, 33 + P.bob, 2, 2, C.pink); arm(p, x, sh, 1, P.ar, C.plum, C.skinB); return p; };
  /* the traveller: wine-red scarf and a long sage dress, drawn for this project after a look the family chose */
  const WINE = R('#3d0f20', '#7a2340', '#a03555', '#c65a78', '#e892a6'), SAGE = R('#2c4034', '#5c7d68', '#7fa389', '#a6c6ab', '#d5ead4');
  H.traveler = (q) => { const p = new Pix(W0, H0), P = pose(q), x = 27 + P.lean, y = 21 + P.bob, sh = 41 + P.bob; arm(p, x, sh, -1, P.al, SAGE, C.skinA); legs(p, x, 54, P, C.cream, C.brown, 2.6);
    p.trap(x, 37 + P.bob, 57 + P.bob * .5, 7.5, 13, SAGE, { sway: -P.lean * 2, pat: (a, b, k) => (b >= 54 + Math.round(P.bob * .5) && Math.round(a) % 3 === 0 ? SAGE[4] : null) }); for (const d of [43, 46, 49]) p.set(x + 1, d + P.bob, C.cream[4]);
    p.ell(x - 4 - P.lean, 34 + P.bob, 12, 8, WINE); p.ell(x, y, 16.5, 16.5, WINE); p.cap(x - 4, y - 15, x + 9, y - 12, 2.4, 2, WINE); p.ell(x + 2, y + 2.6, 12, 11.6, C.skinA, { bare: 1, up: .25 });
    face(p, x + 2, y + 1, { iris: '#4a6b2a', iris2: '#9cc45a', blush: '#ff9a80', brow: '#5a3320', noseC: '#c9784a', lash: 1, open: 1, shut: q.shut });
    for (const [d, e] of [[0, 13], [3, 10]]) p.shape((a, b) => { const u = (a - x - 1) / e, v = (b - 36 - d - P.bob) / 4; return u * u + v * v <= 1 && b > 33 + d + P.bob ? [u, v] : null; }, WINE); p.cap(x - 7, 39 + P.bob, x - 10 - P.lean * 5, 48 + P.bob - P.lean * 3, 3, 2, WINE); arm(p, x, sh, 1, P.ar, SAGE, C.skinA); return p; };
  H.inventor = (q) => { const p = new Pix(W0, H0), P = pose(q), x = 27 + P.lean, y = 22 + P.bob, h = C.black, sh = 41 + P.bob;
    arm(p, x, sh, -1, P.al, C.orange, C.skinB); legs(p, x, 51, P, C.blue, C.red); p.trap(x, 37 + P.bob, 48 + P.bob, 8.5, 9.5, C.orange); p.trap(x, 43 + P.bob, 53 + P.bob * .6, 7, 9, C.blue); p.cap(x - 5, 38 + P.bob, x - 5, 44 + P.bob, 1.1, 1.1, C.blue); p.cap(x + 6, 38 + P.bob, x + 6, 44 + P.bob, 1.1, 1.1, C.blue); p.set(x - 5, 45 + P.bob, C.gold[3]); p.set(x + 6, 45 + P.bob, C.gold[3]); p.trap(x + 1, 46 + P.bob, 50 + P.bob, 3, 3, C.blue);
    p.ell(x - 13, y + 4, 3.4, 4, C.skinB); p.ell(x - 1, y - 3, 15, 13, h); p.ell(x + 1, y + 2, 13, 12, C.skinB, { up: .25 }); face(p, x + 1, y + 3, { iris: '#1d5fa8', iris2: '#63b8ff', blush: '#ff9478', brow: '#22223a', noseC: '#b3673c', open: 1, shut: q.shut });
    const j = q.k === 'run' || q.k === 'jump' ? 1 : 0; for (const [a, b, c, d, r, s] of [[-12, -3, -13, 2, 3.4, 2.2], [-10, -9, -13, -12 - j, 5, 3.4], [12, -6, 13, 0, 3.2, 2], [-5, -12, -5, -15 - j, 5.6, 4.4], [2, -13, 6, -17 - j, 6, 4.2], [8, -12, 15, -14 - j, 5.4, 2.8]]) p.cap(x + a, y + b, x + c, y + d, r, s, h);
    p.cap(x - 13, y - 5, x + 14, y - 5, 1.2, 1.2, C.brown); for (const a of [-4, 7]) { p.ell(x + a, y - 6, 5, 4.4, C.gold); p.ell(x + a, y - 6, 3.2, 2.8, C.glass, { bare: 1, up: .2 }); } p.ell(x, 37 + P.bob, 9, 2.6, C.orange); arm(p, x, sh, 1, P.ar, C.orange, C.skinB); return p; };
  H.sphinx = (q) => { const p = new Pix(W0, H0), P = pose(q), x = 27 + P.lean, y = 21 + P.bob, f = C.fur, sh = 41 + P.bob, st = (a, b, k) => ((Math.floor((b - y + 40 + Math.abs(a - x) * .25) / 3) % 2) ? C.blue[k] : C.gold[k]), w = Math.sin(q.t * 6.2832) * 2;
    p.cap(x - 8, 51 + P.bob, x - 17, 48 + w + P.bob, 1.7, 1.5, f); p.cap(x - 17, 48 + w + P.bob, x - 20, 41 + w + P.bob, 1.5, 1.4, f); p.ell(x - 20, 39 + w + P.bob, 3, 3.6, C.brown); arm(p, x, sh, -1, P.al, f, f); legs(p, x, 52, P, f, f, 3.8);
    p.ell(x, 47 + P.bob, 10, 9, f); p.ell(x + 2, 48 + P.bob, 6.2, 6.8, C.cream, { bare: 1 }); for (const s of [-1, 1]) { p.ell(x + s * 11, y - 13, 5, 5, f); p.ell(x + s * 11 + .5, y - 12.5, 2.8, 2.8, C.pink, { bare: 1 }); }
    p.shape((a, b) => { const v = (b - y + 14) / 31; if (v < 0 || v > 1) return null; const ww = v < .45 ? 12 + 13 * Math.sin(v / .45 * 1.5708) * .5 : 18.5 + (v - .45) * 2, d = (a - x) / ww; return Math.abs(d) <= 1 ? [d, v - .5] : null; }, C.gold, { pat: st }); p.ell(x + 1, y + 2, 13, 12, f, { up: .2 }); p.ell(x + 2, y + 8, 7, 5, C.cream, { bare: 1, up: .3 });
    face(p, x + 1, y + 2, { iris: '#0b62a8', iris2: '#57c8ff', blush: '#ffa070', brow: '#8a4a14', open: 1, shut: q.shut, nose: (z, a, b) => z.stamp(a - 2, b - 1, ['kkkkk', '.kkk.'], { k: hex('#5a2016') }) });
    p.shape((a, b) => { const d = (a - x) / 14.5, e = b - (y - 8.5 - (1 - d * d) * 3); return Math.abs(d) <= 1 && e > 0 && e < 4 ? [d, -.3] : null; }, C.gold); p.ell(x + 1, y - 10, 3, 3.4, C.teal); arm(p, x, sh, 1, P.ar, f, f); return p; };
  window.Pixel = { H, C, R, Pix, hex, W: W0, HT: H0, G, draw: (n, k = 'idle', t = 0, o = {}) => H[n]({ k, t, ...o }).canvas() };
})();
