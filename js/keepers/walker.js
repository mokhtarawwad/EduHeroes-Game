/**
 * The hero of Nile Keepers, drawn from every side.
 * One small puppet is turned by an angle: 0 looks at the child, 90 looks sideways, 180 shows the back. Head, ears, headband, star, cape,
 * arms and legs all move with that angle, so each way of walking has its own face and its own steps.
 */
(function () {
  const Art = window.KeepersArt; const YAW = [0, 45, 90, 135, 180]; const STEPS = 8; const R = Math.PI / 180;
  const skin = '#d99a6c'; const shirt = '#facc15'; const hair = '#3b2314'; const red = '#e11d48'; const f1 = (n) => Math.round(n * 10) / 10;
  /** pose: walk (k = 0..1 through two steps), stand, blink, cheer, rest, bump */
  function puppet(yaw, pose, k, cape) {
    const s = Math.sin(yaw * R); const c = Math.cos(yaw * R); const walk = pose === 'walk'; const swing = walk ? Math.sin(k * 2 * Math.PI) : 0; const up = walk ? Math.abs(Math.cos(k * 2 * Math.PI)) * 4 : pose === 'rest' ? -14 : 0; const Y = (y) => f1(y - up); const out = [];
    const leg = (o) => { const w = swing * o; const lift = walk ? Math.max(0, Math.cos(k * 2 * Math.PI) * o) : 0; const hx = 60 + 10 * o * c; const fx = hx + 20 * w * s; const fy = 160 - lift * 11 + w * c * 4; const kx = (hx + fx) / 2 + s * (3 + lift * 9); return { z: -o * s, h: `<path d="M${f1(hx)} ${Y(126)}Q${f1(kx)} ${f1((Y(126) + fy) / 2)} ${f1(fx)} ${f1(fy - 4)}" stroke="${o * s > 0.3 ? '#173a9c' : '#1d4ed8'}" stroke-width="15" stroke-linecap="round" fill="none"/><ellipse cx="${f1(fx + 5 * s)}" cy="${f1(fy + 1)}" rx="${f1(11 + 3 * Math.abs(s))}" ry="7" fill="#fff" stroke="#94a3b8" stroke-width="1.5"/>` }; };
    const arm = (o) => { const w = -swing * o; const sx = 60 + 26 * o * c; let hx = sx + 24 * w * s + 4 * o * c; let hy = 122 - Math.abs(w) * 5 - w * c * 7; if (pose === 'cheer') { hx = sx + 15 * o; hy = 44; } if (pose === 'bump') { hx = sx + 16 * o; hy = 104; } if (pose === 'rest') hy = 118; const ex = (sx + hx) / 2 - s * 6 + (pose === 'cheer' ? 9 * o : 0); return { z: -o * s, h: `<path d="M${f1(sx)} ${Y(94)}Q${f1(ex)} ${f1((Y(94) + Y(hy)) / 2 + 4)} ${f1(hx)} ${Y(hy)}" stroke="${o * s > 0.3 ? '#d9a90c' : shirt}" stroke-width="14" stroke-linecap="round" fill="none"/><circle cx="${f1(hx)}" cy="${Y(hy + 3)}" r="8" fill="${skin}"/>` }; };
    const legs = [leg(1), leg(-1)]; const arms = [arm(1), arm(-1)]; const fly = walk ? 6 + Math.sin(k * 4 * Math.PI) * 5 : 0; const bx = 60 - 15 * s;
    const mantle = `<path d="M${f1(bx - 17 * Math.abs(c) - 5)} ${Y(84)}Q${f1(bx - 34 * Math.abs(c) - 10 * Math.abs(s) - fly * s)} ${Y(124)} ${f1(bx - 34 * Math.abs(c) - (14 + fly * 2.4) * s - (s ? 6 : 0))} ${f1(155 - fly)}Q${f1(bx - 8 * s)} ${f1(163 - fly * 0.5)} ${f1(bx + 34 * Math.abs(c) + 2 * Math.abs(s))} ${f1(155 + (s ? -fly : -fly * 0.4))}Q${f1(bx + 32 * Math.abs(c))} ${Y(122)} ${f1(bx + 17 * Math.abs(c) + 7)} ${Y(84)}Z" fill="${cape}"/>`;
    const bw = 21 + 6 * Math.abs(c); const body = `<rect x="${f1(60 - bw)}" y="${Y(80)}" width="${f1(bw * 2)}" height="54" rx="21" fill="${shirt}"/>${c > 0.1 ? `<path transform="translate(${f1(60 + 20 * s)} ${Y(108)}) scale(${f1(0.35 + 0.65 * c)} 1)" d="M0-14l4 8 9 1-6 7 1 9-8-4-8 4 1-9-6-7 9-1z" fill="${red}"/>` : ''}`;
    // the head: a ball of hair with a face on the side it looks to
    const hy = 48; const back = [1, -1].map((o) => ({ z: -o * s, x: 60 + 39 * o * c })); const ear = (e) => `<ellipse cx="${f1(e.x)}" cy="${Y(54)}" rx="${f1(5 + 2 * Math.abs(c))}" ry="8" fill="${skin}"/>${e.z > 0.5 ? `<path d="M${f1(e.x - 2)} ${Y(50)}q5 4 0 8" stroke="#a8683f" stroke-width="2" fill="none"/>` : ''}`; const id = `f${yaw}${pose}${Math.round(k * 99)}`;
    let head = `<circle cx="60" cy="${Y(hy)}" r="38" fill="${hair}"/>`;
    if (c > -0.9) { const fx = 60 + (24 + 8 * (1 - c)) * s; const rx = 38 * Math.sqrt(Math.max(0.05, 0.5 + 0.5 * c)); head += `<clipPath id="${id}"><circle cx="60" cy="${Y(hy)}" r="38"/></clipPath><g clip-path="url(#${id})"><ellipse cx="${f1(fx)}" cy="${Y(64)}" rx="${f1(rx)}" ry="35" fill="${skin}"/></g>`; }
    const sag = 9 * c; head += `<path d="M22 ${Y(40)}Q60 ${Y(40 - sag * 1.9)} 98 ${Y(40)}L97 ${Y(50)}Q60 ${Y(50 - sag * 1.9)} 23 ${Y(50)}Z" fill="${red}"/>`;
    const at = (a) => ({ x: 60 + 35 * Math.sin((yaw + a) * R), w: Math.cos((yaw + a) * R) });
    for (const a of [-24, 24]) { const e = at(a); if (e.w > 0.12) { const w = Math.max(0.45, e.w); const y = Y(60); head += pose === 'blink' ? `<path d="M${f1(e.x - 6 * w)} ${y}q${f1(6 * w)} 5 ${f1(12 * w)} 0" stroke="#1c1917" stroke-width="3" fill="none" stroke-linecap="round"/>` : pose === 'bump' ? `<path d="M${f1(e.x - 5 * w)} ${f1(y - 4)}l${f1(10 * w)} 8m0-8l${f1(-10 * w)} 8" stroke="#1c1917" stroke-width="3" stroke-linecap="round"/>` : `<ellipse cx="${f1(e.x)}" cy="${y}" rx="${f1(6 * w)}" ry="7" fill="#1c1917"/><circle cx="${f1(e.x + 2 * w)}" cy="${f1(y - 2.5)}" r="${f1(2.2 * w)}" fill="#fff"/>`; head += `<ellipse cx="${f1(60 + 36 * Math.sin((yaw + a * 1.7) * R))}" cy="${Y(70)}" rx="${f1(5 * w)}" ry="3.4" fill="#e8785c" opacity="${Math.cos((yaw + a * 1.7) * R) > 0.1 ? 0.55 : 0}"/>`; } }
    const m = at(0); if (m.w > -0.1) { const w = Math.max(0.35, m.w); const x = 60 + 33 * s; head += pose === 'cheer' ? `<path d="M${f1(x - 12 * w)} ${Y(70)}q${f1(12 * w)} 20 ${f1(24 * w)} 0z" fill="#7c2d12"/>` : pose === 'bump' ? `<ellipse cx="${f1(x)}" cy="${Y(75)}" rx="${f1(5 * w)}" ry="5" fill="#7c2d12"/>` : `<path d="M${f1(x - 12 * w)} ${Y(71)}q${f1(12 * w)} 11 ${f1(22 * w)} 0" stroke="#7c2d12" stroke-width="3.6" fill="none" stroke-linecap="round"/>`; }
    if (s > 0.5) head += `<ellipse cx="${f1(60 + 39 * s)}" cy="${Y(66)}" rx="4.5" ry="4" fill="${skin}"/>`; // the nose, from the side
    const kx = 60 - 38 * s; const tails = `<path d="M${f1(kx)} ${Y(44)}q${f1(-10 * s - 7 * Math.abs(c) - fly)} ${f1(10 - fly * 0.5)} ${f1(-14 * s - 9 * Math.abs(c) - fly * 1.6)} ${f1(24 - fly)}M${f1(kx)} ${Y(44)}q${f1(-6 * s + 8 * Math.abs(c) - fly)} 12 ${f1(-8 * s + 9 * Math.abs(c) - fly)} ${f1(26 - fly)}" stroke="${red}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="${f1(kx)}" cy="${Y(44)}" r="5" fill="#be123c"/>`;
    if (c >= 0) out.push(mantle); [...legs].sort((a, b) => a.z - b.z).forEach((l) => out.push(l.h)); arms.filter((a) => a.z < 0.1 && s).forEach((a) => out.push(a.h)); out.push(body); if (c < 0) out.push(mantle); arms.filter((a) => !(a.z < 0.1 && s)).forEach((a) => out.push(a.h));
    if (s > 0.1) out.push(tails); back.filter((e) => e.z < 0.5).forEach((e) => out.push(ear(e))); out.push(head); back.filter((e) => e.z >= 0.5).forEach((e) => out.push(ear(e))); if (c < -0.5 && s <= 0.1) out.push(tails);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 170" width="156" height="221">${out.join('')}</svg>`;
  }
  Art.puppet = puppet;
  const load = Art.load;
  Art.load = async function (cape) {
    await load.call(this, cape); const jobs = []; const walk = this.walk = {};
    const draw = (key, svg) => jobs.push(new Promise((ok) => { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = 156; c.height = 221; c.getContext('2d', { willReadFrequently: true }).drawImage(img, 0, 0); try { walk[key] = this.relight(c, 0.55); } catch (e) { walk[key] = c; } ok(); }; img.onerror = () => ok(); img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`; }));
    for (const y of YAW) { for (let i = 0; i < STEPS; i++) draw(`walk${y}_${i}`, puppet(y, 'walk', i / STEPS, cape)); draw(`stand${y}`, puppet(y, 'stand', 0, cape)); if (y < 91) { draw(`blink${y}`, puppet(y, 'blink', 0, cape)); draw(`bump${y}`, puppet(y, 'bump', 0, cape)); } }
    draw('cheer', puppet(0, 'cheer', 0, cape)); draw('rest', puppet(0, 'rest', 0, cape)); await Promise.all(jobs);
  };

  /* ---------- moving: the body turns little by little, picks up speed on a straight run and leans into it ---------- */
  const P = window.KeepersWorld.prototype;
  P.heroMove = function (h, dt, wx, wy) {
    const turnTo = (wx || wy) ? Math.atan2(wx, wy) : h.stop > 2.2 ? 0 : h.yaw || 0; let d = turnTo - (h.yaw || 0); while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; h.yaw = (h.yaw || 0) + d * Math.min(1, dt * ((wx || wy) ? 13 : 5));
    if (wx || wy) { h.stop = 0; h.run = Math.abs(d) > 1.2 ? 0 : Math.min(1, (h.run || 0) + dt * 0.9); } else { h.stop = (h.stop || 0) + dt; h.run = 0; }
    const v = Math.hypot(h.vx, h.vy); const was = Math.floor((h.step || 0) * 2); h.step = (h.step || 0) + v * dt / 118; if (v > 60 && Math.floor(h.step * 2) !== was && !this.calm) for (let i = 0; i < (h.run > 0.6 ? 3 : 1); i++) this.fx.push({ x: h.x - h.vx * 0.04, y: h.y, vx: -h.vx * 0.15 + (Math.random() - 0.5) * 30, vy: -20 - Math.random() * 25, g: 60, life: 0.4, max: 0.4, s: 4 + Math.random() * 4, c: '#e3c08a' });
    if (v > 250) h.brake = true; else if (h.brake && v < 90) { h.brake = false; h.squash = 0.25; } h.squash = Math.max(0, (h.squash || 0) - dt); h.joy = Math.max(0, (h.joy || 0) - dt);
  };
  P.heroDraw = function (c, h, hat) {
    const W = Art.walk || {}; const v = Math.hypot(h.vx, h.vy); const walk = v > 24; let deg = (h.yaw || 0) * 180 / Math.PI; deg = ((deg % 360) + 540) % 360 - 180; const view = Math.min(4, Math.round(Math.abs(deg) / 45)) * 45; const flip = deg < 0 ? -1 : 1;
    const i = Math.floor((((h.step || 0) % 1) + 1) % 1 * STEPS); let key = walk ? `walk${view}_${i}` : `stand${view}`; if (!walk && view < 91 && this.t % 3.4 < 0.14) key = `blink${view}`; if (h.hurt > 0 && view < 91) key = `bump${view}`; if (h.joy > 0 && !walk) key = 'cheer'; if (h.rest > 0) key = 'rest'; const img = W[key] || this.S.hero; const s = 62; const hh = s * 170 / 120;
    const hop = h.joy > 0 && !this.calm ? Math.abs(Math.sin(h.joy * 9)) * 22 : 0; const q = h.squash > 0 ? Math.sin(h.squash / 0.25 * Math.PI) * 0.12 : walk ? 0 : Math.sin(this.t * 3) * 0.012; c.translate(0, -hop); if (!this.calm) c.transform(1, 0, -h.vx / 2400, 1, 0, 0); c.scale(1 + q, 1 - q);
    c.save(); c.scale(key === 'cheer' || key === 'rest' ? 1 : flip, 1); c.drawImage(img, -s / 2, -hh, s, hh); c.restore();
    if (hat) { const up = walk ? Math.abs(Math.cos(i / STEPS * 2 * Math.PI)) * 2 : key === 'rest' ? -7 : 0; const turn = Math.sin(Math.abs(deg) * R) * flip; c.save(); c.translate(turn * -2, -hh - up); c.rotate(turn * 0.06); c.drawImage(hat, -36 * (1 - 0.1 * Math.abs(turn)), -27, 72 * (1 - 0.1 * Math.abs(turn)), 48); c.restore(); }
  };
})();
