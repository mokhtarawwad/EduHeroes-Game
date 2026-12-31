/**
 * The six players of the forest: two girls, two boys, two animals. Own drawings, no picture files.
 * A player is built from parts that stand around a middle line, like a doll on a turntable. `yaw` is where the doll looks:
 * 0 = towards the child, a quarter turn = right or left, half a turn = away. Every part finds its own place, and what is behind is drawn first,
 * so eyes, ears, hair, bag and tail are right in all directions and the doll turns smoothly.
 */
(function () {
  const TAU = Math.PI * 2; const { sin, cos, max, abs, PI } = Math; const R = 25; const HY = -80; // size and height of the head
  const LIST = [
    { id: 'explorer', kind: 'girl', name: 'المستكشفة', skin: ['#ffd9b5', '#e8a878'], hair: ['#8a4b25', '#4d2510'], eyes: '#5b3413', top: ['#ff8fb4', '#d9447d'], legs: ['#6d5ae0', '#4a39b0'], shoe: '#ffb01f', style: 'tails', back: 'bag', skirt: true },
    { id: 'scientist', kind: 'girl', name: 'العالِمة', skin: ['#eebb8c', '#c98955'], hair: ['#3fc9c0', '#12817f'], eyes: '#2f1c10', top: ['#ffffff', '#cfdbe8'], legs: ['#7b4fd0', '#54309c'], shoe: '#7b4fd0', style: 'scarf', back: 'bag', coat: true },
    { id: 'hero', kind: 'boy', name: 'البطل', skin: ['#f0bd90', '#c98a5c'], hair: ['#4a2c1a', '#1f1009'], eyes: '#2b1a10', top: ['#ffe15a', '#e39b06'], legs: ['#3566e0', '#1b3f9c'], shoe: '#e11d48', style: 'curls', back: 'cape', star: true },
    { id: 'scout', kind: 'boy', name: 'الكشّاف', skin: ['#d79a68', '#a4683a'], hair: ['#33221a', '#130b07'], eyes: '#24140b', top: ['#79c25a', '#3c8a3a'], legs: ['#c79a5b', '#8d6430'], shoe: '#6b3f1d', style: 'cap', back: 'bag', kerchief: true },
    { id: 'fox', kind: 'animal', name: 'الفنك', skin: ['#ffe9c9', '#f2c78f'], hair: ['#f7b765', '#cf7f2c'], eyes: '#2b1608', top: ['#5fc3f0', '#1f7fb8'], legs: ['#f0a552', '#c2742a'], shoe: '#8a4a1a', style: 'fox', back: 'none', tail: true },
    { id: 'cat', kind: 'animal', name: 'القطة', skin: ['#ffffff', '#e2e4ee'], hair: ['#a9b2c9', '#6d7894'], eyes: '#2f8a4a', top: ['#ffb84d', '#e07f12'], legs: ['#9aa4bd', '#697491'], shoe: '#ffffff', style: 'cat', back: 'none', tail: true }
  ];
  const KINDS = [['girl', 'بنات'], ['boy', 'أولاد'], ['animal', 'حيوانات']];

  const ball = (g, x, y, r, [a, b]) => { const G = g.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r * 1.25); G.addColorStop(0, a); G.addColorStop(1, b); return G; };
  const down = (g, y0, y1, [a, b]) => { const G = g.createLinearGradient(0, y0, 0, y1); G.addColorStop(0, a); G.addColorStop(1, b); return G; };
  const oval = (g, x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, max(0.1, a), max(0.1, b), r, 0, TAU); g.fill(); };

  /** Draws a player with the feet at 0,0. o: yaw, step (walking phase), walk 0..1, t (seconds), cape (earned colour), cheer. */
  function draw(g, id, o = {}) {
    const p = LIST.find((x) => x.id === id) || LIST[2]; const yaw = o.yaw || 0; const walk = o.walk || 0; const t = o.t || 0; const step = o.step || 0; const cape = o.cape || '#e11d48'; const S = sin(yaw); const C = cos(yaw);
    const at = (a, r) => [r * sin(yaw + a), r * cos(yaw + a)]; // place on screen, and how near it is to the child
    const swing = sin(step) * walk; const bob = walk ? abs(sin(step)) * 3.5 * walk : sin(t * 2.2) * 0.9; const parts = []; const add = (z, f) => parts.push([z, f]);
    g.save(); g.lineCap = g.lineJoin = 'round';

    /* legs: a step goes the way the player looks */
    for (const s of [-1, 1]) {
      const [x, z] = at(s * PI / 2, 8); const k = swing * s; const fx = x + S * k * 13; const fy = C * k * 6 - max(0, k) * 5 * walk; const pick = z + C * k * 8;
      add(pick - 30, () => { g.strokeStyle = down(g, -34, 0, p.legs); g.lineWidth = 11; g.beginPath(); g.moveTo(x, -31 - bob); g.quadraticCurveTo((x + fx) / 2 + S * 3, -17 + fy / 2, fx, -7 + fy); g.stroke(); oval(g, fx + S * 4, -3 + fy + max(0, C) * 1.5, 7 + abs(S) * 3.5, 5.6, p.shoe); if (p.id !== 'cat') oval(g, fx + S * 4, -0.4 + fy + max(0, C) * 1.5, 7 + abs(S) * 3.5, 2.4, 'rgba(255,255,255,.75)'); });
    }
    g.translate(0, -bob);

    /* tail, bag or cape: always on the back */
    const [bx, bz] = at(PI, 13);
    if (p.tail) add(bz * 2, () => { const w = sin(t * 3 + step * 0.5) * 6; const out = 30 * sin(yaw + PI); const lift = C * 5; g.strokeStyle = down(g, -62, -20, p.hair); g.lineWidth = p.id === 'fox' ? 15 : 9; g.beginPath(); g.moveTo(bx * 0.7, -30); g.bezierCurveTo(bx + out * 0.7 + w * 0.4, -22 - lift, bx + out + w, -34 - lift, bx * 0.8 + out + w * 1.6, -56); g.stroke(); const tx = bx * 0.8 + out + w * 1.6; if (p.id === 'fox') oval(g, tx, -59, 8.5, 11, '#6b3a16'); else { g.strokeStyle = '#6d7894'; g.lineWidth = 9; g.beginPath(); g.moveTo(tx, -56); g.lineTo(tx + w * 0.1, -61); g.stroke(); } });
    if (p.back === 'bag') add(bz, () => { const w = 13 + abs(C) * 5; g.fillStyle = cape; g.beginPath(); g.roundRect(bx - w, -64, w * 2, 34, 11); g.fill(); g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.roundRect(bx - w, -44, w * 2, 14, [3, 3, 11, 11]); g.fill(); if (C < 0.3) { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.roundRect(bx - 5 * abs(C) - 1, -47, 10 * abs(C) + 2, 7, 3); g.fill(); } });
    if (p.back === 'cape') add(bz, () => { const w = 15 + abs(C) * 7; const f = sin(t * 5) * 2 + walk * 5; const tx = bx - S * walk * 12; g.fillStyle = cape; g.beginPath(); g.moveTo(bx * 0.3 - 11 - abs(C) * 3, -64); g.quadraticCurveTo(tx - w, -40, tx - w - f, -13); g.quadraticCurveTo(tx - w / 2, -8 + f * 0.4, tx, -13); g.quadraticCurveTo(tx + w / 2, -8 - f * 0.4, tx + w + f, -13); g.quadraticCurveTo(tx + w, -40, bx * 0.3 + 11 + abs(C) * 3, -64); g.fill(); g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 2; for (const q of [-0.35, 0.35]) { g.beginPath(); g.moveTo(bx * 0.3 + q * 14, -58); g.lineTo(tx + q * w, -16); g.stroke(); } });

    /* arms */
    for (const s of [-1, 1]) {
      const [x, z] = at(s * PI / 2, 16); const k = -swing * s; const up = o.cheer ? 1 : 0; const hx = x * 1.22 + S * k * 13; const hy = up ? -86 : -36 + C * k * 5 - abs(k) * 2;
      add(z + (C * k * 6), () => { g.strokeStyle = down(g, -60, -40, p.top); g.lineWidth = 9.5; g.beginPath(); g.moveTo(x, -57); g.quadraticCurveTo(x * 1.35, -48, (x + hx * 2) / 3, (-57 + hy * 2) / 3); g.stroke(); const paw = p.kind === 'animal' ? p.hair : p.skin; g.strokeStyle = paw[1]; g.lineWidth = 7.5; g.beginPath(); g.moveTo((x + hx * 2) / 3, (-57 + hy * 2) / 3); g.lineTo(hx, hy); g.stroke(); oval(g, hx, hy, 5.4, 5.4, paw[0]); });
    }

    /* body */
    add(0.01, () => {
      const w = 12.5 + abs(C) * 4; g.fillStyle = down(g, -66, -26, p.top); g.beginPath(); const hem = p.skirt || p.coat ? w + 6 : w + 1; g.moveTo(-w + 3, -65); g.quadraticCurveTo(-w - 2, -48, -hem, -26); g.quadraticCurveTo(0, -20, hem, -26); g.quadraticCurveTo(w + 2, -48, w - 3, -65); g.quadraticCurveTo(0, -71, -w + 3, -65); g.fill();
      if (C > -0.2) {
        const m = S * 11; const f = max(0.25, C);
        if (p.coat) { g.fillStyle = '#7b4fd0'; g.beginPath(); g.moveTo(m - 7 * f, -66); g.lineTo(m - 4 * f, -25); g.lineTo(m + 4 * f, -25); g.lineTo(m + 7 * f, -66); g.fill(); oval(g, m + 9 * f, -40, 2, 2, '#e11d48'); }
        if (p.star) { g.fillStyle = '#e11d48'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5; const r = i % 2 ? 3.6 : 8.4; g.lineTo(m + cos(a) * r * f, -46 + sin(a) * r); } g.fill(); }
        if (p.skirt) { for (const q of [-0.5, 0.5]) oval(g, m + q * 14 * f, -32, 2.6 * f, 2.6, '#fff3c4'); oval(g, m, -50, 5 * f, 5, '#fff3c4'); oval(g, m, -50, 2 * f, 2, '#f59e0b'); }
        if (p.back === 'bag') { g.strokeStyle = cape; g.lineWidth = 4; for (const q of [-1, 1]) { const [sx, sz] = at(q * 0.95, w); if (sz > -2) { g.beginPath(); g.moveTo(sx * 0.9, -65); g.quadraticCurveTo(sx * 1.12, -52, sx, -40); g.stroke(); } } }
      }
      if (p.kerchief || p.kind === 'animal') { g.fillStyle = p.kerchief ? '#f2b134' : cape; g.beginPath(); g.ellipse(0, -63, w, 5, 0, 0, TAU); g.fill(); if (C > -0.1) { const m = S * 12; g.beginPath(); g.moveTo(m - 9 * max(0.4, C), -62); g.lineTo(m + 9 * max(0.4, C), -62); g.lineTo(m, -47); g.fill(); } else { g.beginPath(); g.moveTo(-9 * -C, -63); g.lineTo(9 * -C, -63); g.lineTo(0, -50); g.fill(); } }
    });

    /* things that hang from the head */
    if (p.style === 'tails') for (const s of [-1, 1]) { const [x, z] = at(s * 1.75, R * 1.02); add(z > 0 ? 60 : -5, () => { const w = sin(t * 2.4 + s) * 1.5 + swing * 4 * s; g.fillStyle = down(g, HY - 4, HY + 34, p.hair); g.beginPath(); g.moveTo(x, HY - 4); g.bezierCurveTo(x + sin(yaw + s * 1.75) * 15 + w, HY, x + sin(yaw + s * 1.75) * 13 + w, HY + 26, x + w, HY + 33); g.bezierCurveTo(x - 7, HY + 22, x - 6, HY + 8, x, HY - 4); g.fill(); oval(g, x + sin(yaw + s * 1.75) * 5 + w * 0.7, HY + 15, 7, 13, p.hair[0]); oval(g, x, HY - 2, 5.5, 5.5, '#ffd34d'); }); }
    if (p.style === 'scarf') add(20, () => { g.fillStyle = down(g, HY + 10, -48, p.hair); g.beginPath(); g.ellipse(-S * 3, HY + 22, 19, 13, 0, 0, TAU); g.fill(); if (C < 0) { g.beginPath(); g.moveTo(-15, HY + 16); g.quadraticCurveTo(-S * 6, HY + 56, 15, HY + 16); g.fill(); } });
    const far = p.style === 'fox' ? 1.05 : 0.95; const tall = p.style === 'fox' ? 34 : 20;
    if (p.kind === 'animal') for (const s of [-1, 1]) { const [x, z] = at(s * far, R * 0.78); const X = x + (p.style === 'fox' ? sin(yaw + s * far) * 13 : sin(yaw + s * far) * 3); add(z > 4 ? 41 : 39, () => { const w = 6 + 5 * max(0.35, abs(cos(yaw + s * 0.35))); const flick = max(0, sin(t * 1.7 + s * 2) - 0.96) * 30; g.fillStyle = down(g, HY - R - tall, HY - 8, p.hair); g.beginPath(); g.moveTo(x - w, HY - 13); g.quadraticCurveTo(X - w * 0.9, HY - R * 0.6 - tall * 0.7, X + flick, HY - R * 0.62 - tall); g.quadraticCurveTo(X + w * 0.9, HY - R * 0.6 - tall * 0.7, x + w, HY - 13); g.fill(); if (C > -0.15) { g.fillStyle = '#ffb9b0'; g.beginPath(); const q = w * 0.55 * max(0.3, C + 0.2); const m = S * 2.5; g.moveTo(x - q + m, HY - 17); g.quadraticCurveTo(X - q + m, HY - R * 0.6 - tall * 0.6, X + flick + m * 0.5, HY - R * 0.6 - tall * 0.82); g.quadraticCurveTo(X + q + m, HY - R * 0.6 - tall * 0.6, x + q + m, HY - 17); g.fill(); } }); }
    else if (p.style !== 'scarf') for (const s of [-1, 1]) { const [x, z] = at(s * PI / 2, R * 0.98); add(z > 1 ? 58 : 38, () => { oval(g, x, HY + 4, 4 + abs(S) * 1.6, 6.4, p.skin[1]); if (z > 1) oval(g, x + S * 0.6, HY + 4, 2 + abs(S) * 0.8, 3.6, p.skin[0]); }); }

    /* head */
    add(40, () => {
      g.save(); g.translate(0, HY); const animal = p.kind === 'animal';
      if (p.style === 'curls') { for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; oval(g, cos(a) * (R - 3), sin(a) * (R - 6) - 4, 8.5, 8.5, i % 2 ? p.hair[1] : p.hair[0]); } }
      g.fillStyle = ball(g, 0, 0, R, p.hair); g.beginPath(); g.ellipse(0, 0, R, R - 1.5, 0, 0, TAU); g.fill(); g.save(); g.beginPath(); g.ellipse(0, 0, R, R - 1.5, 0, 0, TAU); g.clip();
      // The face is a window in the hair. It slides to the side while the head turns and is gone from behind.
      const open = max(0, Math.min(1, (C + 0.42) / 0.5)); const fx = S * R * 0.5; const fw = R * (0.56 + 0.3 * C) * open;
      if (animal) {
        if (p.style === 'cat') { g.strokeStyle = p.hair[1]; g.lineWidth = 3.4; for (const q of [-0.32, 0, 0.32]) { const x = R * 0.9 * sin(yaw + q); if (cos(yaw + q) > 0) { g.beginPath(); g.moveTo(x, -R); g.lineTo(x * 0.92, -R * 0.52); g.stroke(); } const y = R * 0.8 * sin(yaw + PI + q * 1.4); if (cos(yaw + PI) > 0) { g.beginPath(); g.moveTo(y, -R * 0.8); g.lineTo(y, R * 0.35 - abs(q) * 14); g.stroke(); } } }
        if (open) oval(g, S * R * 0.62, R * 0.5, fw * 0.98, R * 0.56, ball(g, S * R * 0.62, R * 0.4, R * 0.7, p.skin));
        if (open && p.style === 'fox') for (const s of [-1, 1]) { const z = cos(yaw + s * 0.5); if (z > 0) oval(g, R * 0.86 * sin(yaw + s * 0.5), -1, 8 * z, 9, p.skin[0]); }
      } else if (open) {
        const top = p.style === 'scarf' ? -R * 0.52 : -R * 0.34; const bottom = p.style === 'scarf' ? R * 0.74 : R * 1.05; g.fillStyle = ball(g, fx, 2, R, p.skin); g.beginPath(); g.moveTo(fx - fw, top + 7);
        if (p.style === 'tails') { g.quadraticCurveTo(fx - fw * 0.5, top - 5, fx, top - 9); g.quadraticCurveTo(fx + fw * 0.5, top - 5, fx + fw, top + 7); } else if (p.style === 'curls') { for (let i = 0; i < 4; i++) { const a = fx - fw + fw * 0.5 * i; g.quadraticCurveTo(a + fw * 0.25, top + (i % 2 ? 4 : -4), a + fw * 0.5, top + (i === 3 ? 7 : 1)); } } else g.bezierCurveTo(fx - fw * 0.8, top - 6, fx + fw * 0.8, top - 6, fx + fw, top + 7);
        g.bezierCurveTo(fx + fw * 1.08, bottom * 0.7, fx + fw * 0.6, bottom, fx, bottom); g.bezierCurveTo(fx - fw * 0.6, bottom, fx - fw * 1.08, bottom * 0.7, fx - fw, top + 7); g.fill();
        if (p.style === 'scarf') { g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2; g.stroke(); }
      }
      if (p.style === 'tails' && C < 0) { g.strokeStyle = p.skin[1]; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-S * R * 0.6, -R); g.quadraticCurveTo(-S * R * 0.9, 0, -S * R * 0.6, R); g.stroke(); }
      if (p.style === 'scarf' && C < 0.2) { g.strokeStyle = 'rgba(0,60,70,.25)'; g.lineWidth = 2.4; for (const q of [-0.5, 0.1]) { g.beginPath(); g.moveTo(-R, q * R); g.quadraticCurveTo(0, q * R + 15, R, q * R + 2); g.stroke(); } }
      /* eyes, cheeks */
      const blink = t % 3.7 > 3.56;
      for (const s of [-1, 1]) {
        const z = cos(yaw + s * 0.44); if (z > 0.12) { const x = R * 0.88 * sin(yaw + s * 0.44); const w = z ** 0.7; oval(g, x, 1, 5.2 * w, blink ? 0.9 : 6.6, blink ? p.eyes : '#fff'); if (!blink) { oval(g, x + S * 1.4, 1.8, 3.6 * w, 4.7, p.eyes); if (p.style === 'cat') oval(g, x + S * 1.4, 1.8, 1.3 * w, 4, '#10240f'); oval(g, x + S * 1.4 + 1.2 * w, 0, 1.3 * w, 1.5, '#fff'); } if (!animal || p.style === 'fox') { g.strokeStyle = animal ? p.hair[1] : p.style === 'scarf' ? '#4a2c1a' : p.hair[1]; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 4.4 * w, -8.4); g.quadraticCurveTo(x, -10.6, x + 4.4 * w, -8.2); g.stroke(); } if (p.kind === 'girl' && !blink) { g.strokeStyle = '#2b1608'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + s * 4 * w, -3.4); g.lineTo(x + s * 7 * w, -5.6); g.stroke(); } }
        const c = cos(yaw + s * 0.82); if (c > 0.1) oval(g, R * 0.86 * sin(yaw + s * 0.82), 9.5, 4.6 * c, 3.2, 'rgba(240,100,95,.38)');
      }
      g.restore();
      /* nose and mouth stand out of the round head when it is seen from the side */
      if (C > -0.35) {
        const near = max(0.3, C); const nx = R * (animal ? 1.02 : 0.99) * S; const mx = R * 0.84 * S;
        if (animal) { oval(g, nx * 0.9, 9, 8.5 * (0.55 + 0.45 * abs(C)), 6.4, p.skin[0]); oval(g, nx * 1.08, 6, 3.6 * (0.6 + 0.4 * near), 2.8, p.style === 'cat' ? '#f0808a' : '#3a1c0c'); } else if (p.style !== 'scarf' || abs(S) < 0.9) oval(g, nx * 0.98, 6.2, 2.7, 2.2, p.skin[1]); else oval(g, nx * 0.92, 6.2, 3, 2.4, p.skin[1]);
        g.strokeStyle = '#7c2d12'; g.lineWidth = 2.1; g.beginPath(); if (o.cheer) { g.fillStyle = '#8b1e1e'; g.arc(mx, 11, 5.5 * near, 0.1, PI - 0.1); g.closePath(); g.fill(); } else { g.moveTo(mx - 5 * near, 12.2); g.quadraticCurveTo(mx, 16.4, mx + 5 * near, 12); } g.stroke();
        if (p.style === 'cat') { g.strokeStyle = 'rgba(70,80,105,.75)'; g.lineWidth = 1.2; for (const s of [-1, 1]) if (s * S > -0.75) for (const q of [-2, 2]) { g.beginPath(); g.moveTo(mx + s * 9 * near, 10 + q * 0.6); g.lineTo(mx + s * (12 + 10 * near), 9 + q * 1.7); g.stroke(); } }
      }
      if (p.style === 'cap') { g.fillStyle = down(g, -R - 5, -6, ['#58a84a', '#2b6f35']); g.beginPath(); g.moveTo(-R - 0.5, -6); g.bezierCurveTo(-R - 1, -R - 10, R + 1, -R - 10, R + 0.5, -6); g.quadraticCurveTo(0, -11 + C * 3, -R - 0.5, -6); g.fill(); oval(g, 0, -R - 2, 3.2, 2.2, '#f2b134'); if (C > -0.45) { g.fillStyle = '#1f5428'; g.beginPath(); g.ellipse(S * R * 0.86, -8 + C * 1.5, 8 + 11 * max(0, C) + abs(S) * 6, 4 + max(0, C) * 1.4, S * 0.12, 0, TAU); g.fill(); } if (C > 0.1) oval(g, S * R * 0.7, -17, 5 * C, 5, '#f2b134'); if (C < -0.1) { g.fillStyle = p.hair[1]; g.beginPath(); g.ellipse(0, -5, 7 * -C, 4.5, 0, PI, TAU); g.fill(); } }
      if (p.style === 'curls') { for (let i = 0; i < 6; i++) { const a = PI * 1.08 + i / 5 * PI * 0.84; oval(g, cos(a) * (R - 3) - S * 3, sin(a) * (R - 4) - 3, 8, 7.4, i % 2 ? p.hair[0] : p.hair[1]); } if (C < 0) for (let i = 0; i < 7; i++) oval(g, sin(i * 2.4) * 14, cos(i * 1.9) * 13, 6.5, 5.5, i % 2 ? 'rgba(110,70,45,.5)' : 'rgba(10,4,2,.3)'); }
      if (p.style === 'tails') { oval(g, -7 - S * 4, -15, 8, 3, 'rgba(255,220,180,.28)', -0.4); } if (p.style === 'scarf') { oval(g, -8, -16, 8, 3, 'rgba(255,255,255,.35)', -0.45); }
      g.restore();
    });
    parts.map((q, i) => [q[0], i, q[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).forEach((q) => q[2]()); g.restore();
  }

  window.ForestPlayer = {
    LIST, KINDS, draw, get(id) { return LIST.find((p) => p.id === id) || null; },
    /** The face only, for a button or the map. */
    face(id, size, cape) { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); const k = size / (id === 'fox' ? 92 : 74); g.translate(size / 2, size / 2 + (id === 'fox' ? 90 : 84) * k); g.scale(k, k); draw(g, id, { yaw: 0.25, t: 1, cape }); return c.toDataURL(); }
  };
})();
