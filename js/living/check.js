/** Test only (never loaded by the game): plays the three challenge games by themselves. In the console of index.html: await livingCheck() */
window.livingCheck = async function (rounds = 12, top = 12, ids = ['maze', 'mirrors', 'sling']) {
  const wait = (n) => new Promise((k) => setTimeout(k, n)); const DB = window.QuestionDB || window.questionDB; const all = Object.values(DB).find(Array.isArray); const keep = localStorage.eduheroes_levels; const out = {}; const host = document.createElement('div'); host.style.cssText = 'position:fixed;left:0;top:0;width:1000px;height:700px;opacity:0;pointer-events:none'; document.body.append(host);
  for (const id of ids) {
    const r = out[id] = { played: 0, won: 0, bad: [], easy: 0 }; const qs = all.filter((q) => q.compatibleGames.includes(id));
    for (let lv = 1; lv <= top; lv++) for (let n = 0; n < rounds; n++) {
      localStorage.eduheroes_levels = JSON.stringify({ [id]: lv }); if (n % 4 === 3) { host.style.width = '360px'; host.style.height = '640px'; } else { host.style.width = '1000px'; host.style.height = '700px'; } let done = 0; const q = qs[Math.floor(Math.random() * qs.length)]; const e = new window.GameRouter.engines[id]({ container: host, question: q, onComplete: () => { done++; }, onPlayAudio() {} });
      try {
        e.init(); cancelAnimationFrame(e.raf); r.played++; const right = e.options.find((o) => o.right); if (e.options.filter((o) => o.right).length !== 1) throw new Error('answers');
        if (id === 'maze') { e.bug = null; let guard = 0; while (!e.over && guard++ < 4000) { if (!e.way.length) { const k = e.keys.find((x) => !x.got); const path = e.route(e.at, k ? k.cell : right.cell); if (path.length < 2) throw new Error('no road'); const a = path[0]; const b = path[1]; e.go(b % e.C - a % e.C, Math.floor(b / e.C) - Math.floor(a / e.C)); } const from = e.at; e.step(0.05); if (e.options.some((o) => o.gone) && guard > 3999) throw new Error('stuck ' + from); } }
        if (id === 'mirrors') { const m = e.mirrors; let hit = false; for (let k = 0; k < 1 << m.length && !hit; k++) { m.forEach((x, i) => { x.s = (k >> i) & 1; }); e.trace(); hit = e.lit === right; } if (!hit) throw new Error('unreachable'); const cell = [...e.cells.values()].find((x) => x.o === right); e.tap(cell.x, cell.y); }
        if (id === 'sling') { e.step(0.016); const j = e.jars.find((x) => x.o === right); let hit = false; for (let k = 0; k < 900 && !hit; k++) { const a = 0.05 + (k % 30) * 0.047; const p = 0.35 + Math.floor(k / 30) * 0.022; e.kb = { a, p }; e.shoot([Math.cos(a) * p * e.max, -Math.sin(a) * p * e.max]); let b = e.ball; let f = 0; let near = false; const s = { x: b.x, y: b.y, vx: b.vx, vy: b.vy }; const t0 = e.t; while (f++ < 260) { s.vx += e.wind * 0.016; s.vy += 900 * 0.016; s.x += s.vx * 0.016; s.y += s.vy * 0.016; e.t += 0.016; const o = e.jars.find((x) => { const [jx, jy] = e.at(x); return Math.hypot(s.x - jx, s.y - jy) < e.jar + 6; }); if (o) { near = o === j; break; } if (s.y > e.ground || e.pillars.some((z) => Math.abs(s.x - z.x) < 36 && s.y > e.ground - z.h - 34)) break; } e.t = t0; if (!near) { e.ball = null; if (k === 450) { e.easy = true; e.wind = 0; e.pillars = []; } continue; } for (let z = 0; z < 280 && e.ball; z++) { e.t += 0.016; e.step(0.016); } hit = !!e.over; } if (!hit) throw new Error('no shot'); }
        if (!e.over) throw new Error('not solved'); r.won++; if (window.Living.level(id) !== lv + 1 && lv < 99) throw new Error('level'); clearTimeout(e.doneTimer);
      } catch (x) { r.bad.push(`${lv}: ${x.message}`); }
      e.destroy(); if (n % 6 === 0) await wait(0);
    }
  }
  host.remove(); if (keep) localStorage.eduheroes_levels = keep; else localStorage.removeItem('eduheroes_levels'); return out;
};
// restore test
