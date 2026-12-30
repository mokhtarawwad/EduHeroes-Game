/**
 * The friends' garden: the big moment of each region. No luck anywhere. Nine cards and nine beds are all in view, and each path says which family it needs.
 * A path planted with one family wakes a big friend; the family the path asked for blows the mist twice as hard. The child plans, then watches the plan work.
 */
(function () {
  const esc = window.EduUI.esc; const WAVES = [3, 5, 7];
  /** Power of one path: 1 for each card, tripled for a full family, doubled again if it is the family the path needs. */
  function power(cards, need) { const f = cards.filter(Boolean); if (!f.length) return 0; const full = f.length === 3 && f.every((c) => c.f === f[0].f || c.star); const fam = (f.find((c) => !c.star) || {}).f; return f.length * (full ? 3 : 1) * (full && fam === need ? 2 : 1); }

  function open(ui, r, { ask, done, calm }) {
    const A = window.KeepersSound; const cards = window.EduUI.shuffle(r.families.flatMap((f, fi) => [0, 1, 2].map((k) => ({ id: fi * 3 + k, f: fi, e: f[1 + k * 2], n: f[2 + k * 2] })))); const bed = Array(9).fill(null); let pick = null; let wave = 0; let need = window.EduUI.shuffle([0, 1, 2]); let leaves = 3; let busy = false; let stars = 0; let raf = 0;
    const row = (i) => [0, 1, 2].map((k) => bed[i * 3 + k]); const label = (c) => `<i>${c.e}</i><b>${c.star ? 'أي عائلة' : c.n}</b>`;
    const draw = (msg) => {
      const hand = cards.filter((c) => !bed.includes(c)); const full = bed.every(Boolean);
      ui.className = 'garden-bg'; ui.innerHTML = `<div class="garden" role="dialog" aria-label="حديقة الأصدقاء"><header><h2>حديقة الأصدقاء</h2><span>موجة ${wave + 1} من 3</span><span aria-label="أوراق الشجرة">${'🍃'.repeat(leaves)}</span></header>
      <p class="g-tip">${msg || 'كل طريق يطلب عائلة. ازرع 3 كروت من عائلتها في صفّه.'}</p>
      <div class="lanes">${[0, 1, 2].map((i) => { const p = power(row(i), need[i]); const f = row(i).every(Boolean) && p >= 9; return `<div class="lane ${f ? 'full' : ''} ${p >= 18 ? 'match' : ''}" data-l="${i}"><div class="tree-end"></div>${[0, 1, 2].map((k) => { const c = bed[i * 3 + k]; return `<button type="button" class="bed ${c ? 'has' : ''} ${c && c === pick ? 'pick' : ''}" data-bed="${i * 3 + k}" aria-label="${c ? c.n || 'نجمة' : 'حوض فارغ'}">${c ? label(c) : ''}</button>`; }).join('')}<div class="path"><span class="need"><small>يحتاج</small>${esc(r.families[need[i]][0])}</span><div class="puffs"></div>${f ? `<div class="champ">${row(i).find((c) => !c.star).e}</div>` : ''}</div></div>`; }).join('')}</div>
      <div class="hand">${hand.map((c) => `<button type="button" class="card ${c === pick ? 'pick' : ''}" data-card="${c.id}">${label(c)}</button>`).join('') || '<span class="ready">الحديقة جاهزة!</span>'}</div>
      <footer><button type="button" class="go" data-start ${bed.some(Boolean) ? '' : 'disabled'}>${full ? 'هبّت الريح! نبدأ' : 'نبدأ كده'}</button></footer></div>`;
    };
    const find = (id) => cards.find((c) => c.id === Number(id));
    ui.onclick = (e) => {
      if (busy) return; const c = e.target.closest('[data-card]'); const b = e.target.closest('[data-bed]');
      if (c) { const k = find(c.dataset.card); pick = pick === k ? null : k; A.card(4); return draw(); }
      if (b) { const i = Number(b.dataset.bed); const here = bed[i]; if (pick) { const from = bed.indexOf(pick); if (from >= 0) bed[from] = here; bed[i] = here === pick ? here : pick; const l = Math.floor(i / 3); pick = null; const p = power(row(l), need[l]); if (row(l).every(Boolean) && p >= 9) A.right(); else A.card(8); return draw(p >= 18 ? 'صديق كبير صحي، وهي العائلة المطلوبة!' : row(l).every(Boolean) && p >= 9 ? 'عائلة كاملة! لكن هل هي التي يطلبها هذا الطريق؟' : ''); } if (here) { pick = here; A.card(4); return draw('المس حوضاً آخر لتبدّل المكان.'); } return; }
      if (e.target.closest('[data-start]')) { busy = true; pick = null; play(); }
    };

    /** Mist walks along each path. The friends blow it away by themselves; if some reaches the tree, a leaf falls asleep and the game goes on. */
    function play() {
      draw('الأصدقاء يحمون الشجرة...'); ui.querySelector('footer').innerHTML = ''; const lanes = [0, 1, 2].map((i) => ({ i, p: power(row(i), need[i]), el: ui.querySelector(`[data-l="${i}"] .puffs`), q: Array.from({ length: 2 + wave }, (_, k) => ({ x: -k * 26, hp: WAVES[wave] * 1.15, max: WAVES[wave] * 1.15, reach: 14 + ((k * 37) % 46) })), cool: 0 })); let last = 0; let lost = 0;
      lanes.forEach((L) => { L.el.innerHTML = L.q.map(() => '<span class="puff"><i></i></span>').join(''); L.big = L.p >= 9; if (L.big) ui.querySelector(`[data-l="${L.i}"]`).classList.add('awake'); });
      const tick = (dt) => {
        let left = 0; lanes.forEach((L) => {
          L.cool -= dt; const alive = L.q.filter((q) => q.hp > 0 && !q.in); left += alive.length; const t = alive.filter((q) => q.x > (L.big ? q.reach : 6)).sort((a, b) => b.x - a.x)[0]; if (t && L.p && L.cool <= 0) { L.cool = 0.42; t.hp -= L.p * 0.42; t.hit = 0.25; const n = document.createElement('b'); n.className = 'breeze'; L.el.append(n); setTimeout(() => n.remove(), 420); A.splash(); if (t.hp <= 0) { stars++; A.star(); } }
          L.q.forEach((q, k) => { const el = L.el.children[k]; if (q.hp <= 0) { if (!q.flower) { q.flower = true; el.className = 'puff bloom'; } return; } if (q.in) return; q.hit = Math.max(0, (q.hit || 0) - dt); q.x += dt * (q.hit ? 7 : 15); if (q.x >= 100) { q.in = true; lost++; el.className = 'puff gone'; return; } el.style.insetInlineEnd = `${Math.max(-20, q.x)}%`; el.style.opacity = q.x < 0 ? 0 : 1; el.style.setProperty('--k', (0.55 + 0.45 * q.hp / q.max).toFixed(2)); });
        }); return left;
      };
      const end = async () => {
        if (lost) leaves = Math.max(1, leaves - 1); wave++; const good = lanes.every((L) => L.p >= 18); if (wave >= 3) { ui.onclick = null; A.big(); return done({ stars: leaves, flowers: stars }); }
        const q = await ask(`هدية بين الموجات`); const spare = !cards.some((c) => c.star); if (q && spare) cards.push({ id: 90 + wave, star: true, e: '⭐', n: 'نجمة', f: -1 }); const old = need.join(); do need = window.EduUI.shuffle([0, 1, 2]); while (need.join() === old); busy = false; draw(`${lost ? 'ورقة نامت، ولا يهمك. ' : good ? 'خطة ممتازة! ' : ''}${q && spare ? 'كسبت نجمة تنفع مع أي عائلة. ' : ''}الطرق غيّرت طلبها. رتّب من جديد.`);
      };
      if (calm && calm.fast) { let k = 0; while (tick(0.1) && k++ < 2000); return end(); }
      const go = (t) => { const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t; if (tick(dt)) raf = requestAnimationFrame(go); else setTimeout(end, 900); }; raf = requestAnimationFrame(go);
    }
    draw(); return { bed, cards, need: () => need, stop: () => cancelAnimationFrame(raf) };
  }
  window.ForestGarden = { open, power };
})();
