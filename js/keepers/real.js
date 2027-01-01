/**
 * Nile Keepers: the realistic look. No outside pictures: every drawing gets volume, light, shade and grain when the game loads,
 * and sand, river, grass and clouds are painted from noise. Runs once, so the stage itself stays fast.
 */
(function () {
  const TAU = Math.PI * 2; const Art = window.KeepersArt; const SVG = Art.svg; const rand = (a, b) => a + Math.random() * (b - a);
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const wrap = (b, box = '0 0 100 100') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${b}</svg>`;
  /* smooth noise that repeats, so the sand tile has no seams */
  function noise(size, cells) { const g = Float32Array.from({ length: cells * cells }, Math.random); const out = new Float32Array(size * size); const s = (t) => t * t * (3 - 2 * t); for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const fx = x / size * cells; const fy = y / size * cells; const x0 = fx | 0; const y0 = fy | 0; const u = s(fx - x0); const v = s(fy - y0); const x1 = (x0 + 1) % cells; const y1 = (y0 + 1) % cells; out[y * size + x] = (g[y0 * cells + x0] * (1 - u) + g[y0 * cells + x1] * u) * (1 - v) + (g[y1 * cells + x0] * (1 - u) + g[y1 * cells + x1] * u) * v; } return out; }

  /** Sand seen from above: wind ripples and grains, lit from the top left. Grey, so it can be tinted for every place. */
  function sandTile() {
    const n = 512; const a = noise(n, 5); const b = noise(n, 14); const c0 = noise(n, 60); const h = new Float32Array(n * n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x; const w = a[i] * 9 + b[i] * 2; h[i] = Math.sin((y / n * 26 + x / n * 6) * TAU / 1 + w * 1.6) * (0.25 + 0.75 * a[i]) * 0.55 + b[i] * 1.6 + c0[i] * 0.5; }
    const cv = canvas(n, n); const c = cv.getContext('2d'); const im = c.createImageData(n, n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x; const dx = h[i] - h[y * n + (x + 1) % n]; const dy = h[i] - h[((y + 1) % n) * n + x]; let v = 226 + (dx * 0.5 + dy) * 62 + (Math.random() - 0.5) * 20 + (a[i] - 0.5) * 26; if (Math.random() < 0.004) v -= 45; const k = i * 4; im.data[k] = v + 3; im.data[k + 1] = v; im.data[k + 2] = v - 5; im.data[k + 3] = 255; }
    c.putImageData(im, 0, 0); return cv;
  }

  /** Gives a flat drawing a rounded body: height from its blurred outline and its own light and dark, then light, shade, shine and grain. */
  function relight(src, depth = 1) {
    const w = src.width; const h = src.height; const c = src.getContext('2d'); const im = c.getImageData(0, 0, w, h); const d = im.data; const H = new Float32Array(w * h);
    for (const [k, amp] of [[5, 0.9], [14, 2.6], [30, 3.4]]) { const s = canvas(Math.max(2, w / k | 0), Math.max(2, h / k | 0)); s.getContext('2d').drawImage(src, 0, 0, s.width, s.height); const b = canvas(w, h); const bc = b.getContext('2d'); bc.imageSmoothingQuality = 'high'; bc.drawImage(s, 0, 0, w, h); const q = bc.getImageData(0, 0, w, h).data; for (let i = 0; i < H.length; i++) H[i] += q[i * 4 + 3] / 255 * amp * k * 0.32 + (k === 5 ? (q[i * 4] + q[i * 4 + 1]) / 510 * 1.3 : 0); }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; const k = i * 4; if (!d[k + 3]) continue; const nx = (H[y * w + Math.max(0, x - 1)] - H[y * w + Math.min(w - 1, x + 1)]) * depth; const ny = (H[Math.max(0, y - 1) * w + x] - H[Math.min(h - 1, y + 1) * w + x]) * depth; const L = Math.hypot(nx, ny, 1); const dif = (-0.5 * nx - 0.68 * ny + 0.54) / L; const spec = Math.max(0, dif) ** 14; const m = 0.66 + 0.62 * Math.max(-0.15, dif) - 0.1 * (y / h) + (Math.random() - 0.5) * 0.07;
      d[k] = d[k] * m * 1.02 + spec * 62; d[k + 1] = d[k + 1] * m + spec * 58; d[k + 2] = d[k + 2] * (m * 0.96 + 0.03) + spec * 48;
    }
    c.putImageData(im, 0, 0); return src;
  }

  /** Cartoon outlines become thin edges on filled shapes. Lines that are the drawing itself keep their width. */
  const thin = (svg) => svg.replace(/<(path|ellipse|circle)[^>]*>/g, (t) => (/fill="#/.test(t) && /stroke-width="/.test(t) ? t.replace(/stroke-width="([\d.]+)"/, (_, n) => `stroke-width="${(n * 0.28).toFixed(1)}"`) : t));

  /* ---------- drawings that are redone ---------- */
  const petals = (n, rx, ry, cy, fill, turn = 0) => Array.from({ length: n }, (_, i) => `<ellipse cx="50" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" transform="rotate(${i * 360 / n + turn} 50 38)"/>`).join('');
  const flower = (dark, light, heart) => wrap(`<defs><radialGradient id="p${dark.slice(1)}" cx=".5" cy="1" r="1"><stop offset="0" stop-color="${dark}"/><stop offset="1" stop-color="${light}"/></radialGradient></defs><path d="M50 97Q46 74 50 50" stroke="#4d7c2a" stroke-width="4" fill="none"/><path d="M49 84Q26 84 20 66q22 0 29 18M50 74q20 2 27-15-21-2-27 15" fill="#5f8f33"/>${petals(9, 8, 17, 21, dark, 20)}${petals(9, 7.5, 16, 22, `url(#p${dark.slice(1)})`)}<circle cx="50" cy="38" r="8.5" fill="${heart}"/>${Array.from({ length: 14 }, (_, i) => `<circle cx="${50 + Math.cos(i * 2.4) * (1.6 * Math.sqrt(i))}" cy="${38 + Math.sin(i * 2.4) * (1.6 * Math.sqrt(i))}" r="1" fill="#7c4a03"/>`).join('')}`);
  SVG.f0 = flower('#c2185b', '#f48fb1', '#fbc02d'); SVG.f1 = flower('#e65100', '#ffb74d', '#ffe082'); SVG.f2 = flower('#cfd8dc', '#ffffff', '#fbc02d'); SVG.f3 = flower('#6a1b9a', '#ce93d8', '#ffe082');
  SVG.sunflower = wrap(`<path d="M50 99Q47 76 50 54" stroke="#4d7c2a" stroke-width="5" fill="none"/><path d="M49 86Q22 86 16 64q26 0 33 22M50 78q24 2 32-18-26-2-32 18" fill="#5f8f33"/>${petals(16, 5.5, 19, 16, '#e08e00', 11)}${petals(16, 5, 18, 17, '#fbc02d')}<circle cx="50" cy="38" r="14" fill="#5d3a12"/>${Array.from({ length: 40 }, (_, i) => `<circle cx="${50 + Math.cos(i * 2.4) * 2 * Math.sqrt(i)}" cy="${38 + Math.sin(i * 2.4) * 2 * Math.sqrt(i)}" r="1" fill="#a9712a"/>`).join('')}`);
  const frond = (a, len, col) => { let s = ''; const bend = Math.cos(a) * 1; for (let i = 1; i <= 13; i++) { const t = i / 13; const x = Math.cos(a) * len * t; const y = Math.sin(a) * len * t + 26 * t * t; const l = 12 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.12)); s += `M${x.toFixed(1)} ${y.toFixed(1)}l${(bend * 5).toFixed(1)} ${(l).toFixed(1)}M${x.toFixed(1)} ${y.toFixed(1)}l${(bend * 7).toFixed(1)} ${(-l * 0.45).toFixed(1)}`; } return `<path d="M0 0Q${(Math.cos(a) * len * 0.5).toFixed(1)} ${(Math.sin(a) * len * 0.5 + 4).toFixed(1)} ${(Math.cos(a) * len).toFixed(1)} ${(Math.sin(a) * len + 26).toFixed(1)}" stroke="#6b7f2a" stroke-width="1.6" fill="none"/><path d="${s}" stroke="${col}" stroke-width="2.1" stroke-linecap="round" fill="none"/>`; };
  const PALM = `<path d="M45 98Q50 66 47 34h7q4 34 3 64z" fill="#8a6239"/><path d="${Array.from({ length: 11 }, (_, i) => `M46 ${92 - i * 5.4}l5 3 5-4`).join('')}" stroke="#5b3d1f" stroke-width="1.6" fill="none"/><g transform="translate(50 33)">${[[-2.95, 42, '#3f6b22'], [-0.2, 42, '#3f6b22'], [-2.6, 44, '#4d7c2a'], [-0.55, 44, '#4d7c2a'], [-2.2, 40, '#5f8f33'], [-0.95, 40, '#5f8f33'], [-1.57, 32, '#6f9f3a'], [2.85, 34, '#456f25'], [0.3, 34, '#456f25']].map((f) => frond(...f)).join('')}</g><path d="M44 38q-3 8 0 12M55 38q3 8 1 13" stroke="#a9540f" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  SVG.sprinkler = wrap('<path d="M42 96l3-46h10l3 46z" fill="#64748b"/><rect x="30" y="38" width="40" height="15" rx="7" fill="#94a3b8"/><rect x="18" y="41" width="16" height="8" rx="3" fill="#b45309"/><rect x="66" y="41" width="16" height="8" rx="3" fill="#b45309"/><circle cx="50" cy="34" r="9" fill="#cbd5e1"/><ellipse cx="50" cy="96" rx="24" ry="4" fill="#475569"/>');
  SVG.bed = wrap(`<path d="M8 22Q60 4 112 22l4 46Q60 90 4 68z" fill="#6b4423"/><path d="M14 30q46-14 92 0M11 43q49-14 98 0M9 57q51 14 102 0" stroke="#4a2c12" stroke-width="5" fill="none"/>${Array.from({ length: 26 }, (_, i) => `<circle cx="${10 + (i * 37) % 100}" cy="${24 + (i * 23) % 44}" r="${1.5 + i % 3}" fill="${i % 2 ? '#8a5a30' : '#3b210c'}"/>`).join('')}`, '0 0 120 87');
  SVG.crate = wrap(`${[[22, 30], [40, 25], [59, 26], [77, 31], [31, 38], [50, 36], [69, 38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="#f08a1d"/><path d="M${x} ${y - 11}q5-5 9-3-3 6-9 3" fill="#4d7c2a"/>`).join('')}<path d="M8 42h84l-5 50H13z" fill="#a9743c"/><path d="M8 42h84v12H8zM10 60h80l-1 11H11zM12 77h76l-1 11H13z" fill="#c08b50"/><path d="M14 42l3 48M86 42l-3 48" stroke="#7c4f22" stroke-width="6"/>`);
  SVG.relicVase = wrap('<path d="M38 8h24l-3 14q24 10 22 38-2 24-18 34H37Q21 84 19 60q-2-28 22-38z" fill="#b5622d"/><path d="M22 48h56M20 60h60" stroke="#2b1a0e" stroke-width="3"/><path d="M22 54l6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5" stroke="#e8c27a" stroke-width="2.5" fill="none"/><path d="M36 9h28" stroke="#7c3a14" stroke-width="6"/>');
  SVG.relicScarab = wrap('<ellipse cx="50" cy="60" rx="30" ry="34" fill="#13808a"/><path d="M50 32v62M24 46q26 14 52 0" stroke="#e0b040" stroke-width="4" fill="none"/><path d="M30 32q20-22 40 0-20 12-40 0z" fill="#0f5e78"/><path d="M22 50L6 40M20 64H4M24 78L10 90M78 50l16-10M80 64h16M76 78l14 12" stroke="#c9952b" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="12" r="9" fill="#e0442a"/>');
  SVG.relicMask = wrap(`<path d="M50 4Q84 6 88 44l6 48H6l6-48Q16 6 50 4z" fill="#d9a520"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${13 - i * 0.6} ${40 + i * 9}h15M${72 + i * 0.6} ${40 + i * 9}h15" stroke="#1d4f91" stroke-width="4"/>`).join('')}<path d="M30 34q20-16 40 0 2 34-20 46-22-12-20-46z" fill="#f0c04a"/><path d="M34 46q7-6 13 0M53 46q7-6 13 0" stroke="#16325c" stroke-width="4" fill="none"/><circle cx="41" cy="48" r="2.6" fill="#111"/><circle cx="59" cy="48" r="2.6" fill="#111"/><path d="M50 50v10M43 67q7 4 14 0" stroke="#9a6a10" stroke-width="3" fill="none"/><path d="M46 80h8l-2 16h-4z" fill="#1d4f91"/><path d="M50 4q-8 8 0 16 8-8 0-16z" fill="#1d4f91"/>`);
  SVG.relicAnkh = wrap('<path d="M50 6q22 4 18 26-4 12-12 18h26v14H57v32H43V64H18V50h26q-8-6-12-18Q28 10 50 6zm0 12q-9 2-7 14 2 8 7 14 5-6 7-14 2-12-7-14z" fill="#d9a520" fill-rule="evenodd"/>');
  const HATS = '0 0 120 80';
  SVG.hatStraw = wrap(`<ellipse cx="60" cy="60" rx="58" ry="17" fill="#d9b25a"/><path d="M30 58Q32 16 60 14t30 44q-30 12-60 0z" fill="#e6c676"/><path d="M31 50q29 12 58 0v9q-29 11-58 0z" fill="#a8322a"/><path d="M8 60q52 20 104 0M36 34q24 8 48 0" stroke="#b08a38" stroke-width="2" fill="none"/>`, HATS);
  SVG.hatExplorer = wrap('<ellipse cx="60" cy="60" rx="56" ry="15" fill="#8a6239"/><path d="M28 58Q26 20 48 20q12 8 24 0 22 0 20 38-32 12-64 0z" fill="#a9784a"/><path d="M28 48q32 12 64 0v10q-32 12-64 0z" fill="#3b2314"/>', HATS);
  SVG.hatHelmet = wrap('<path d="M18 62Q18 14 60 12t42 50q-42 14-84 0z" fill="#f2b705"/><path d="M52 13h16v50H52z" fill="#ffd54a"/><path d="M12 60q48 18 96 0v8q-48 16-96 0z" fill="#d99a00"/>', HATS);
  SVG.hatFez = wrap('<path d="M32 66L38 16q22-8 44 0l6 50q-28 10-56 0z" fill="#a51d24"/><ellipse cx="60" cy="16" rx="22" ry="6" fill="#c2323a"/><path d="M60 14q30 2 34 34" stroke="#1c1917" stroke-width="3" fill="none"/><path d="M92 46h5l2 18h-9z" fill="#1c1917"/>', HATS);
  SVG.hatTurban = wrap('<path d="M22 62Q14 22 60 18t38 44q-38 14-76 0z" fill="#f3efe4"/><path d="M22 56Q50 20 92 34M24 64Q60 30 98 50M34 30q30 0 56 32M28 42q30-4 58 26" stroke="#c9c0a8" stroke-width="4" fill="none"/>', HATS);
  SVG.hatCap = wrap('<path d="M26 58Q26 16 60 16t34 42q-34 10-68 0z" fill="#2f6f9f"/><path d="M60 54q40-6 56 10-24 10-56 2z" fill="#235579"/><circle cx="60" cy="16" r="4" fill="#235579"/>', HATS);

  /** Dust as a real cloud of dust: many soft balls, dark below and bright above, with the face on top. */
  function cloud(face, [light, mid, dark], n = 34) {
    const w = 240; const cv = canvas(w, w); const c = cv.getContext('2d'); const balls = [];
    for (let i = 0; i < n; i++) { const a = i * 2.4; const r = Math.sqrt(i / n) * 74; balls.push([120 + Math.cos(a) * r * 1.12, 128 + Math.sin(a) * r * 0.86, rand(24, 38) * (1.1 - r / 200)]); }
    balls.sort((a, b) => b[1] + b[2] * 0 - a[1]); for (const [x, y, r] of balls.slice().sort((a, b) => Math.hypot(b[0] - 120, b[1] - 128) - Math.hypot(a[0] - 120, a[1] - 128))) { const g = c.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.08, x, y, r); g.addColorStop(0, light); g.addColorStop(0.55, mid); g.addColorStop(0.9, dark); g.addColorStop(1, dark + '00'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    const im = c.getImageData(0, 0, w, w); const q = noise(w, 24); for (let i = 0; i < w * w; i++) if (im.data[i * 4 + 3]) { const y = (i / w | 0) / w; const m = 1.12 - y * 0.34 + (q[i] - 0.5) * 0.22 + (Math.random() - 0.5) * 0.06; for (let k = 0; k < 3; k++) im.data[i * 4 + k] *= m; } c.putImageData(im, 0, 0);
    return new Promise((ok) => { const img = new Image(); img.onload = () => { c.drawImage(img, 0, 0, w, w); ok(cv); }; img.onerror = () => ok(cv); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(wrap(face).replace('<svg ', '<svg width="240" height="240" ')); });
  }
  const eye = (x, y, r = 6) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.2}" fill="#fffdf7"/><circle cx="${x}" cy="${y + 1.5}" r="${r * 0.62}" fill="#3a220f"/><circle cx="${x - 1.4}" cy="${y - 0.6}" r="${r * 0.2}" fill="#fff"/>`;
  const FACES = {
    puff: [`${eye(38, 50)}${eye(62, 50)}<path d="M29 39l14 5M71 39l-14 5" stroke="#4a2c12" stroke-width="3.4" stroke-linecap="round"/><path d="M42 67q8-6 16 0" stroke="#4a2c12" stroke-width="3.2" fill="none" stroke-linecap="round"/>`, ['#f0d3a0', '#cfa066', '#94683a']],
    giant: [`${eye(36, 46, 7)}${eye(64, 46, 7)}<path d="M25 33l17 6M75 33l-17 6" stroke="#3a1f0b" stroke-width="4" stroke-linecap="round"/><ellipse cx="50" cy="69" rx="10" ry="7" fill="#4a2c12"/>`, ['#dba56a', '#a96a35', '#6b3d1a']],
    sleepy: ['<path d="M30 48q7 7 14 0M56 48q7 7 14 0" stroke="#4c3575" stroke-width="3.6" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="63" rx="5" ry="6" fill="#4c3575"/>', ['#f1eafc', '#c3b2dd', '#8872b3']]
  };

  Art.real = { sand: null }; Art.relight = relight;
  Art.load = async function (cape) {
    const list = { ...SVG }; for (const [k, v] of Object.entries(window.AdventureMap.art)) list[`d_${k}`] = wrap(k === 'palm' ? PALM : v);
    list.hero = window.GameFX.hero(cape).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/<path class="fx-sad"[^>]*>/, '').replace(/class="[^"]*"/g, '');
    const flat = /^(f\d|sunflower|star|bed|d_palm)/;
    await Promise.all(Object.entries(list).map(([k, v]) => new Promise((ok) => {
      const img = new Image(); const box = (v.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/) || [0, 100, 100]).slice(1).map(Number); const w = 224; const h = Math.round(w * (k === 'hero' ? 170 / 120 : box[1] / box[0])); const p = 1;
      img.onload = () => { const c = canvas(w, h); c.getContext('2d', { willReadFrequently: true }).drawImage(img, p, p, w - 2 * p, h - 2 * p); try { this.sprites[k] = relight(c, flat.test(k) ? 0.45 : k === 'hero' ? 0.7 : 0.9); } catch (e) { this.sprites[k] = c; } ok(); };
      img.onerror = () => { console.error('sprite', k); ok(); }; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(thin(v).replace('<svg ', `<svg width="${w}" height="${h}" `));
    })));
    for (const [k, [f, col]] of Object.entries(FACES)) this.sprites[k] = await cloud(f, col, k === 'giant' ? 44 : 34);
    this.real.sand = sandTile(); this.ready = true; this.url = {};
  };
  /** Buttons and cards use the same lit pictures as the world. */
  Art.icon = function (name) { const s = this.sprites[name]; if (!s) return SVG[name] || ''; const u = this.url[name] || (this.url[name] = s.toDataURL()); return `<svg viewBox="0 0 100 ${Math.round(100 * s.height / s.width)}"><image href="${u}" width="100" height="${Math.round(100 * s.height / s.width)}"/></svg>`; };
})();
