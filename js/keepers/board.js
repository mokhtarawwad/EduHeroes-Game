/**
 * Nile Keepers: the friends' board, found in the chest half way through a stage.
 * Nine numbers stay on the table from start to end. The child taps a first, a second and a third number, watches the sum grow,
 * and only then sees whether the three make the target. Nothing disappears, and a wrong sum only asks for one number to be changed.
 * Every new trio calls a friend.
 */
(function () {
  const FRIENDS = { cat: { name: 'القطة', big: 'الأسد' }, turtle: { name: 'السلحفاة', big: 'السلحفاة الملكة' }, ibis: { name: 'أبو منجل', big: 'أبو منجل الذهبي' } };
  const CALL = [{ k: 'cat' }, { k: 'turtle' }, { k: 'ibis' }, { k: 'cat', big: true }];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

  /** All sets of three that make the target, one for each different group of values. */
  function trios(t, target) {
    const out = new Map();
    for (let a = 0; a < 9; a++) for (let b = a + 1; b < 9; b++) for (let c = b + 1; c < 9; c++) if (t[a] + t[b] + t[c] === target) out.set([t[a], t[b], t[c]].sort((x, y) => x - y).join(), [a, b, c]);
    return out;
  }
  function deal(young, fractions, level = 0) {
    const target = young ? rnd(7, 9) + Math.round(level * 6) : fractions ? [8, 10, 12][rnd(0, 2)] : rnd(6, 14) * 10; const step = young || fractions ? 1 : 5; const need = young ? 3 : 4; const m = target / step;
    const row = () => { const a = rnd(1, Math.min(9, m - 3)); const b = rnd(1, m - a - 1); return [a * step, b * step, (m - a - b) * step]; };
    let t; let k = 0; do { t = window.EduUI.shuffle([...row(), ...row(), ...row()]); k++; } while (k < 400 && trios(t, target).size < need);
    const ar = (x) => x.toLocaleString('ar-EG');
    return { tiles: t, target, need: Math.min(need, trios(t, target).size), num: (x) => (young ? ar(x) : String(x)), label: (x) => (fractions ? `${x}/${target}` : young ? ar(x) : String(x)), goal: fractions ? '1' : young ? ar(target) : String(target) };
  }
  const team = (n) => { const out = CALL.slice(0, Math.max(1, n)).map((f) => ({ big: false, ...f })); return n > 3 ? out.slice(1) : out; };

  function open(ui, { young, fractions, level, voice, done }) {
    const A = window.KeepersSound; const icon = window.KeepersArt.icon.bind(window.KeepersArt); const g = deal(young, fractions, level); const all = trios(g.tiles, g.target);
    let pick = []; const found = []; let misses = 0; let lock = false; let hint = -1; let note = '';
    const say = `اختر 3 أرقام مجموعها ${g.target}`; const key = (p) => p.map((i) => g.tiles[i]).sort((x, y) => x - y).join(); const sum = () => pick.reduce((s, i) => s + g.tiles[i], 0);
    const draw = () => {
      const full = pick.length === 3; const right = full && sum() === g.target;
      ui.className = 'dim';
      ui.innerHTML = `<div class="board" role="dialog" aria-label="لوحة الأصدقاء"><header><strong>اختر ${g.num(3)} أرقام مجموعها <b class="aim">${g.goal}</b></strong><button type="button" class="k-round" data-say aria-label="اسمع">🔊</button></header>
        <div class="sum-line ${full ? (right ? 'ok' : 'no') : ''}" dir="ltr">${[0, 1, 2].map((k) => `<span class="${pick[k] === undefined ? '' : 'on'}">${pick[k] === undefined ? '' : g.label(g.tiles[pick[k]])}</span>`).join('<b>+</b>')}<b>=</b><span class="tot">${pick.length ? (fractions ? `${sum()}/${g.target}` : g.num(sum())) : ''}</span></div>
        <p class="board-note" role="status" aria-live="polite">${note || (pick.length ? '' : 'اضغط الأول، وبعده الثاني، وبعده الثالث.')}</p>
        <div class="board-mid"><div class="grid9" dir="ltr">${g.tiles.map((x, i) => { const at = pick.indexOf(i); return `<button type="button" data-i="${i}" class="${at >= 0 ? 'pick' : ''}${right && at >= 0 ? ' lit' : ''}${hint === i && at < 0 ? ' hint' : ''}" aria-pressed="${at >= 0}">${g.label(x)}${at >= 0 ? `<i>${g.num(at + 1)}</i>` : ''}</button>`; }).join('')}</div>
        <div class="called"><b>أصدقاؤك</b><div>${CALL.slice(0, g.need).map((f, i) => `<span class="${i < found.length ? '' : 'wait'}${f.big ? ' big' : ''}"><i>${icon(f.k)}</i>${i < found.length ? `<bdi dir="ltr">${found[i]}</bdi>` : FRIENDS[f.k][f.big ? 'big' : 'name']}</span>`).join('')}</div></div></div>
        <footer><span>${g.num(found.length)} من ${g.num(g.need)}</span><button type="button" class="${found.length >= g.need ? 'k-go' : 'k-quiet'}" data-go>${found.length ? 'يلا نكمل!' : 'كمّل من غير ترتيب'}</button></footer></div>`;
    };
    const check = () => {
      const s = sum();
      if (s !== g.target) {
        misses++; A.wrong(); note = `${fractions ? '' : `المجموع ${g.num(s)}. `}${s > g.target ? 'أكبر من المطلوب' : 'أصغر من المطلوب'}. غيّر رقماً واحداً.`;
        if (misses >= 2) { const left = [...all].find(([k]) => !found.keys.includes(k)); if (left) hint = left[1].find((i) => !pick.includes(i)) ?? -1; }
        return draw();
      }
      const k = key(pick); if (found.keys.includes(k)) { A.card(3); note = 'صح، لكن عملناها قبل كده! جرّب أرقاماً غيرها.'; return draw(); }
      found.keys.push(k); found.push(pick.map((i) => g.num(g.tiles[i])).join('+')); misses = 0; hint = -1; note = 'صح! صديق جديد معاك.'; A.right(); if (young && voice) voice.cheer(); lock = true; draw();
      setTimeout(() => { lock = false; pick = []; note = found.length >= g.need ? 'كل الأصدقاء جاهزين!' : 'هات 3 أرقام غيرهم.'; if (ui.querySelector('.board')) draw(); }, 1300);
    };
    found.keys = []; draw();
    ui.onclick = (e) => {
      if (e.target.closest('[data-say]')) return voice && voice.say(say);
      if (e.target.closest('[data-go]')) { ui.onclick = null; A.power(); return done(team(found.length)); }
      const b = e.target.closest('[data-i]'); if (!b || lock || found.length >= g.need) return; const i = Number(b.dataset.i); note = '';
      if (pick.includes(i)) pick = pick.filter((x) => x !== i); else { if (pick.length === 3) pick.pop(); pick.push(i); }
      A.card(3 + pick.length * 2); draw(); const f = ui.querySelector(`[data-i="${i}"]`); if (f) f.focus({ preventScroll: true }); if (pick.length === 3) check();
    };
    return g;
  }
  window.KeepersBoard = { open, team, deal, trios, FRIENDS };
})();
