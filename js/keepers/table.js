/**
 * Nile Keepers: the number table at the end of each world.
 * Pick up to 4 cards. Their sum is multiplied by the best pattern, and the child works out the result before it is counted.
 * Helpers are cards with one clear rule. Running out of hands only gives a rest and two more hands.
 */
(function () {
  const SUITS = [{ k: 'lotus', c: '#db2777', n: 'لوتس' }, { k: 'sun', c: '#b45309', n: 'شمس' }, { k: 'drop', c: '#0369a1', n: 'ماء' }, { k: 'fan', c: '#15803d', n: 'نخيل' }];
  const run = (v) => v.every((x, i) => !i || x === v[i - 1] + 1);
  /** Patterns, strongest first. */
  const PATTERNS = [
    { id: 'three', name: 'ثلاثة متساوية', x: 6, ok: (v) => v.some((a) => v.filter((b) => b === a).length >= 3) },
    { id: 'run', name: 'سلّم متتالٍ', x: 5, ok: (v) => v.length >= 3 && run(v) },
    { id: 'five', name: 'مضاعفات 5', x: 5, ok: (v) => v.length >= 2 && v.every((a) => a % 5 === 0) },
    { id: 'tri', name: 'مضاعفات 3', x: 4, ok: (v) => v.length >= 3 && v.every((a) => a % 3 === 0) },
    { id: 'even', name: 'كلها زوجية', x: 3, ok: (v) => v.length >= 3 && v.every((a) => a % 2 === 0) },
    { id: 'prime', name: 'كلها أولية', x: 3, ok: (v) => v.length >= 3 && v.every((a) => [2, 3, 5, 7, 11].includes(a)) },
    { id: 'pair', name: 'زوج متساوٍ', x: 2, ok: (v) => v.some((a, i) => v.indexOf(a) !== i) }
  ];
  const HELPERS = [
    { id: 'even', icon: 'duck', name: 'البطة الزوجية', does: 'كل عدد زوجي يُحسب مرتين', card: (c) => (c.n % 2 === 0 ? c.n * 2 : c.n) },
    { id: 'five', icon: 'star2', name: 'صديق الخمسات', does: '+10 لكل 5 أو 10', card: (c, v) => (c.n % 5 === 0 ? v + 10 : v) },
    { id: 'lotus', icon: 'lotus', name: 'البستاني', does: '+1 للمضاعف إذا لعبت بطاقة لوتس', mult: (x, cards) => (cards.some((c) => c.s === 0) ? x + 1 : x) },
    { id: 'run', icon: 'boots', name: 'صاعد السلّم', does: '+3 لمضاعف السلّم المتتالي', mult: (x, c, p) => (p && p.id === 'run' ? x + 3 : x) },
    { id: 'four', icon: 'chest', name: 'صندوق الأربعة', does: '+2 للمضاعف إذا لعبت 4 بطاقات', mult: (x, c) => (c.length === 4 ? x + 2 : x) },
    { id: 'small', icon: 'puff', name: 'الغيمة الصغيرة', does: '+8 لكل عدد أصغر من 5', card: (c, v) => (c.n < 5 ? v + 8 : v) },
    { id: 'swap', icon: 'fan', name: 'مروحة التبديل', does: 'تبديلان إضافيان في كل هدف', swaps: 2 }
  ];
  const n = (x) => x.toLocaleString('en-US');
  const wait = (ms) => new Promise((r) => setTimeout(r, Table.fast ? 0 : ms));

  class Table {
    constructor(root, opt) {
      this.root = root; this.o = opt; this.A = window.KeepersSound; this.icon = window.KeepersArt.icon.bind(window.KeepersArt);
      this.helpers = []; this.round = 0; this.targets = [100, 240, 460]; this.right = 0; this.asked = 0; this.start();
    }

    deck() { const d = []; for (let s = 0; s < 4; s++) for (let i = 1; i <= 12; i++) d.push({ n: i, s, id: s * 12 + i }); return window.EduUI.shuffle(d); }
    start() { this.draw = this.deck(); this.hand = this.draw.splice(0, 8); this.score = 0; this.hands = 4; this.swaps = 3 + this.helpers.reduce((a, h) => a + (h.swaps || 0), 0); this.pick = []; this.busy = false; this.render(); }

    value(cards) {
      const v = cards.map((c) => c.n).sort((a, b) => a - b); const p = cards.length > 1 ? PATTERNS.find((x) => x.ok(v)) : null;
      // "Even counts double" first, then the additions, so the order never surprises.
      const vals = cards.map((c) => { let k = c.n; const order = this.helpers.filter((h) => h.card).sort((a) => (a.id === 'even' ? -1 : 1)); for (const h of order) k = h.id === 'even' ? h.card(c) : h.card(c, k); return k; });
      let x = p ? p.x : 1; for (const h of this.helpers) if (h.mult) x = h.mult(x, cards, p);
      const sum = vals.reduce((a, b) => a + b, 0); return { p, vals, sum, x, total: sum * x };
    }

    cardHtml(c, on) { const s = SUITS[c.s]; return `<button type="button" class="num-card${on ? ' on' : ''}" data-id="${c.id}" aria-pressed="${on}" aria-label="${c.n} ${s.n}" style="--c:${s.c}"><b>${c.n}</b><i>${this.icon(s.k)}</i></button>`; }

    render(msg) {
      const cards = this.pick.map((id) => this.hand.find((c) => c.id === id)); const v = cards.length ? this.value(cards) : null; const target = this.targets[this.round];
      this.root.innerHTML = `<section class="table-screen">
        <header class="table-top"><div><small>${this.o.unit}</small><strong>هدف العاصفة ${this.round + 1} من 3</strong></div>
          <div class="table-goal"><span>${n(this.score)} / ${n(target)}</span><i><b style="width:${Math.min(100, this.score / target * 100)}%"></b></i></div>
          <button type="button" class="k-quiet" data-act="leave">الخريطة</button></header>
        <div class="table-mid">
          <aside class="patterns" aria-label="الأنماط">${PATTERNS.slice().reverse().map((p) => `<span class="${v && v.p === p ? 'on' : ''}">${p.name}<b>×${p.x}</b></span>`).join('')}</aside>
          <div class="felt"><div class="storm" style="--s:${1.05 - 0.75 * Math.min(1, this.score / target)}">${this.icon('giant')}</div>
            <div class="sum" id="sum" dir="ltr">${v ? `<span class="chips">${v.vals.join(' + ')}</span><span class="times">× ${v.x}</span>` : `<em dir="rtl">${msg || 'اختر حتى 4 بطاقات بينها نمط'}</em>`}</div>
            <div class="pattern-now">${v ? (v.p ? v.p.name : 'بلا نمط') : '&nbsp;'}</div></div>
          <aside class="helpers" aria-label="المساعدون">${this.helpers.map((h) => `<div class="helper"><i>${this.icon(h.icon)}</i><b>${h.name}</b><small>${h.does}</small></div>`).join('') || '<p>المساعدون يجلسون هنا بعد كل هدف</p>'}</aside>
        </div>
        <div class="hand">${this.hand.slice().sort((a, b) => a.n - b.n).map((c) => this.cardHtml(c, this.pick.includes(c.id))).join('')}</div>
        <footer class="table-acts"><button type="button" class="k-go" data-act="play" ${cards.length ? '' : 'disabled'}>العب البطاقات <small>باقي ${this.hands}</small></button>
          <button type="button" class="k-quiet" data-act="swap" ${cards.length && this.swaps > 0 ? '' : 'disabled'}>بدّل المختار <small>باقي ${this.swaps}</small></button></footer></section>`;
      this.root.onclick = (e) => {
        if (this.busy) return; const card = e.target.closest('.num-card'); const act = e.target.closest('[data-act]');
        if (card) { const id = Number(card.dataset.id); if (this.pick.includes(id)) this.pick = this.pick.filter((x) => x !== id); else if (this.pick.length < 4) this.pick.push(id); else return; this.A.card(this.pick.length * 2); this.render(); const again = this.root.querySelector(`[data-id="${id}"]`); if (again) again.focus({ preventScroll: true }); }
        else if (act && act.dataset.act === 'leave') this.o.leave();
        else if (act && act.dataset.act === 'swap') { this.swaps--; this.refill(); this.A.card(3); this.render(); }
        else if (act && act.dataset.act === 'play') this.play();
      };
    }

    refill() { this.hand = this.hand.filter((c) => !this.pick.includes(c.id)); if (this.draw.length < 8) this.draw = this.deck().filter((c) => !this.hand.some((h) => h.id === c.id)); this.hand.push(...this.draw.splice(0, 8 - this.hand.length)); this.pick = []; }

    async play() {
      this.busy = true; const cards = this.pick.map((id) => this.hand.find((c) => c.id === id)); const v = this.value(cards); this.hands--;
      const guess = v.x > 1 ? await this.predict(v) : true;
      this.asked++; if (guess) this.right++;
      const box = this.root.querySelector('#sum'); let sum = 0;
      for (let i = 0; i < v.vals.length; i++) { sum += v.vals[i]; box.innerHTML = `<span class="chips pop">${sum}</span>`; this.A.card(4 + i * 2); await wait(260); }
      box.innerHTML = `<span class="chips">${v.sum}</span><span class="times pop">× ${v.x}</span>`; this.A.card(14); await wait(420);
      const bonus = guess && v.x > 1 ? v.sum : 0; // the right sum is worth one more multiplier
      box.innerHTML = `<span class="total pop">${n(v.total)}</span>${bonus ? '<span class="bonus pop">+${v.sum} للحساب الصحيح</span>' : ''}`; this.A.right(); await wait(800);
      this.score += v.total + bonus; this.refill(); this.busy = false;
      if (this.score >= this.targets[this.round]) return this.won();
      if (!this.hands) { this.hands = 2; this.swaps += 1; this.targets[this.round] = Math.max(this.score + 20, Math.round(this.targets[this.round] * 0.8 / 10) * 10); return this.render('العاصفة تعبت فصغر الهدف، ومعك محاولتان!'); }
      this.render();
    }

    /** Work it out first; the steps are shown when the answer is not right. */
    predict(v) {
      const right = v.total; const opts = new Set([right]);
      [v.sum + v.x, right + v.x, right - v.x, right + 10, v.sum * (v.x + 1), right - 10].forEach((x) => { if (opts.size < 3 && x > 0) opts.add(x); });
      return new Promise((done) => {
        const box = this.root.querySelector('.felt'); const el = document.createElement('div'); el.className = 'predict';
        el.innerHTML = `<p dir="ltr">(${v.vals.join(' + ')}) × ${v.x} = ?</p><div>${window.EduUI.shuffle([...opts]).map((x) => `<button type="button" data-x="${x}">${n(x)}</button>`).join('')}</div>`;
        box.appendChild(el); el.querySelector('button').focus();
        el.onclick = async (e) => {
          const b = e.target.closest('[data-x]'); if (!b || el.dataset.done) return; e.stopPropagation(); el.dataset.done = 1; const ok = Number(b.dataset.x) === right; b.classList.add(ok ? 'yes' : 'no');
          if (ok) this.A.right(); else { this.A.wrong(); el.querySelector(`[data-x="${right}"]`).classList.add('yes'); el.querySelector('p').innerHTML = `${v.sum} × ${v.x} = ${n(right)}`; }
          await wait(ok ? 500 : 2200); el.remove(); done(ok);
        };
      });
    }

    async won() {
      this.busy = true; this.A.big(); this.round++;
      if (this.round >= 3) { this.root.onclick = null; return this.o.done({ right: this.right, total: this.asked }); }
      const pool = window.EduUI.shuffle(HELPERS.filter((h) => !this.helpers.includes(h))).slice(0, 3);
      await this.o.ask(); // one question from this world, then a free choice of helper
      this.root.innerHTML = `<section class="table-screen choose"><h2>العاصفة تصغر! اختر مساعداً</h2><div class="offer-row">${pool.map((h, i) => `<button type="button" class="offer" data-i="${i}"><i>${this.icon(h.icon)}</i><b>${h.name}</b><span>${h.does}</span></button>`).join('')}</div></section>`;
      this.root.onclick = (e) => { const b = e.target.closest('.offer'); if (!b) return; this.helpers.push(pool[Number(b.dataset.i)]); this.A.power(); this.start(); };
    }
  }
  window.KeepersTable = Table;
})();
