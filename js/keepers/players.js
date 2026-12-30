/**
 * Players on this device, their saved progress, and the friends' board.
 * Everything stays in this browser. A friend on another computer joins by a short code that holds only a nickname, a face, a level and stars.
 */
(function () {
  const KEY = 'eduheroes_players'; const OWN = ['eduheroes_map', 'eduheroes_forest_v1', 'eduheroes_find', 'eduheroes_hunt', 'eduheroes_french', 'eduheroes_levels', 'eduheroes_city', 'eduheroes_runner_best', 'keepers_run', 'eduheroes_stars', 'eduheroes_xp'];
  const FACES = ['🦁', '🐱', '🦋', '🐬', '🦊', '🐢', '🐪', '🌻', '🦉', '🐰', '🚀', '⭐']; const esc = (s) => window.EduUI.esc(s);
  const read = (k, or) => { try { return JSON.parse(localStorage.getItem(k)) || or; } catch (e) { return or; } };
  const db = () => { const d = read(KEY, {}); return { active: d.active || null, list: d.list || [], friends: d.friends || [] }; };
  const put = (d) => localStorage.setItem(KEY, JSON.stringify(d));
  const score = (mapText) => { let m = {}; try { m = JSON.parse(mapText) || {}; } catch (e) { /* new player */ } const v = Object.values(m.done || {}); return { level: v.length + 1, stars: v.reduce((a, b) => a + b, 0) }; };
  const shelf = (id) => `eduheroes_player_${id}`;
  const keep = (id) => { const o = {}; OWN.forEach((k) => { const v = localStorage.getItem(k); if (v !== null) o[k] = v; }); localStorage.setItem(shelf(id), JSON.stringify(o)); };
  const cleanName = (s) => String(s || '').replace(/[<>&"'`\u2066-\u2069\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, 12);

  const Players = window.KeepersPlayers = {
    FACES, get active() { const d = db(); return d.list.find((p) => p.id === d.active) || null; }, get list() { return db().list; },
    /** The first player takes over what was already played on this device; later ones start fresh. */
    add(name, face, book) { const d = db(); const p = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: cleanName(name) || 'بطل', face: FACES.includes(face) ? face : FACES[0], book }; const first = !d.list.length; if (!first && d.active) keep(d.active); d.list.push(p); d.active = p.id; put(d); if (!first) OWN.forEach((k) => localStorage.removeItem(k)); return p; },
    use(id) { const d = db(); if (d.active === id || !d.list.some((p) => p.id === id)) return; if (d.active) keep(d.active); const o = read(shelf(id), {}); OWN.forEach((k) => (o[k] === undefined ? localStorage.removeItem(k) : localStorage.setItem(k, o[k]))); d.active = id; put(d); },
    board() {
      const d = db(); const rows = d.list.map((p) => ({ ...p, me: p.id === d.active, ...score(p.id === d.active ? localStorage.getItem('eduheroes_map') : read(shelf(p.id), {}).eduheroes_map) })).concat(d.friends.map((f) => ({ ...f, friend: true })));
      return rows.sort((a, b) => b.level - a.level || b.stars - a.stars);
    },
    code() { const p = this.active; if (!p) return ''; const s = score(localStorage.getItem('eduheroes_map')); const t = JSON.stringify([p.name, FACES.indexOf(p.face), s.level, s.stars, p.book.startsWith('G1') ? 1 : 4]); const b = btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''); return `EH-${b}-${Players.sum(b)}`; },
    sum(b) { let h = 7; for (const c of b) h = (h * 31 + c.charCodeAt(0)) % 46656; return h.toString(36).padStart(3, '0'); },
    addFriend(code) {
      const m = /EH-([\w-]+)-([0-9a-z]{3})\b/.exec(String(code).trim()); if (!m || Players.sum(m[1]) !== m[2]) return null; let a; try { a = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)))); } catch (e) { return null; }
      const int = (x, top) => Math.max(0, Math.min(top, Math.floor(Number(x) || 0))); const f = { name: cleanName(a[0]) || 'صديق', face: FACES[int(a[1], FACES.length - 1)], level: Math.max(1, int(a[2], 999)), stars: int(a[3], 3000), book: a[4] === 1 ? 'G1' : 'G4' };
      const d = db(); if (d.list.some((p) => p.name === f.name && p.face === f.face)) return null; d.friends = d.friends.filter((x) => !(x.name === f.name && x.face === f.face)); d.friends.push(f); d.friends = d.friends.slice(-30); put(d); return f;
    },
    dropFriend(name, face) { const d = db(); d.friends = d.friends.filter((x) => !(x.name === name && x.face === face)); put(d); },

    /* ---------- books ---------- */
    names: { MA: 'رياضيات', AR: 'لغة عربية', EN: 'إنجليزي', SCI: 'علوم', SOC: 'دراسات', REL: 'دين' },
    shelves(mod) { const [g, , t] = mod.split('_'); return Object.keys(this.names).map((s) => ({ mod: `${g}_${s}_${t}`, name: this.names[s] })).filter((x) => window.LESSON_PACK[x.mod]); },
    otherTerm(mod) { const [g, s, t] = mod.split('_'); const u = t === 'T1' ? 'T2' : 'T1'; return window.LESSON_PACK[`${g}_${s}_${u}`] ? `${g}_${s}_${u}` : `${g}_AR_${u}`; },
    bookName(mod) { const [g, s, t] = mod.split('_'); return `${this.names[s] || ''}، ${g === 'G1' ? 'أولى' : 'رابعة'} ابتدائي، الترم ${t === 'T1' ? 'الأول' : 'الثاني'}`; },
    setBook(mod) { const d = db(); const p = d.list.find((x) => x.id === d.active); if (p) { p.book = mod; put(d); } },

    /* ---------- screens ---------- */
    table(limit = 6) {
      const rows = this.board(); const N = (x) => x.toLocaleString('ar-EG'); if (!rows.length) return ''; const mine = rows.findIndex((r) => r.me); const shown = rows.slice(0, limit); if (mine >= limit) shown[limit - 1] = rows[mine];
      return `<ol class="lb">${shown.map((r) => `<li class="${r.me ? 'me' : ''}"><b>${N(rows.indexOf(r) + 1)}</b><i>${r.face}</i><span>${esc(r.name)}<small>${r.book.startsWith('G1') ? 'أولى' : 'رابعة'}${r.friend ? '، من جهاز تاني' : ''}</small></span><strong>مستوى ${N(r.level)}</strong><em>${N(r.stars)} ⭐</em>${r.friend && limit > 6 ? `<button type="button" class="lb-x" data-drop="${rows.indexOf(r)}" aria-label="شيل ${esc(r.name)} من اللوحة">✕</button>` : ''}</li>`).join('')}</ol>`;
    },
    form(ui, book, back, done) {
      let face = FACES[this.list.length % FACES.length]; let bk = book;
      ui.className = 'scene'; ui.innerHTML = `<form class="panel who"><h1>مين هيلعب؟</h1><label for="pn">اسمك أو اسم الدلع</label><input id="pn" maxlength="12" autocomplete="off" placeholder="مثلاً: ليلى"/>
        <div class="faces" role="group" aria-label="اختر وجهك">${FACES.map((f) => `<button type="button" data-face="${f}" aria-pressed="${f === face}">${f}</button>`).join('')}</div>
        <div class="faces books" role="group" aria-label="السنة"><button type="button" data-book="G1_MA_T1" aria-pressed="${bk.startsWith('G1')}">أولى ابتدائي</button><button type="button" data-book="G4_MA_T1" aria-pressed="${bk.startsWith('G4')}">رابعة ابتدائي</button></div>
        <div class="row"><button class="k-go">يلا نلعب!</button>${back ? '<button type="button" class="k-quiet" data-back>رجوع</button>' : ''}</div></form>`;
      const f = ui.querySelector('form'); ui.querySelector('#pn').focus();
      ui.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.back !== undefined) return back(); for (const k of ['face', 'book']) if (b.dataset[k]) { if (k === 'face') face = b.dataset.face; else bk = b.dataset.book.slice(0, 2) === book.slice(0, 2) ? book : b.dataset.book; ui.querySelectorAll(`[data-${k}]`).forEach((x) => x.setAttribute('aria-pressed', x === b)); } };
      f.onsubmit = (e) => { e.preventDefault(); const n = cleanName(ui.querySelector('#pn').value); if (!n) { ui.querySelector('#pn').focus(); return; } this.add(n, face, bk); done(bk); };
    },
    screen(ui, book, back, enter) {
      const again = (msg = '') => {
        const d = db(); ui.className = 'scene'; ui.innerHTML = `<div class="panel players"><h1>لوحة الأبطال</h1>${this.table(20)}
          <h2>مين هيلعب دلوقتي؟</h2><div class="pick">${d.list.map((p) => `<button type="button" data-use="${p.id}" class="${p.id === d.active ? 'on' : ''}"><i>${p.face}</i>${esc(p.name)}</button>`).join('')}<button type="button" data-new><i>➕</i>لاعب جديد</button></div>
          <details><summary>صاحبك على جهاز تاني؟</summary><p>انسخ الكود ده وابعته له، وخد الكود بتاعه وحطه هنا. الكود فيه الاسم والوجه والمستوى والنجوم بس.</p><label for="mycode">الكود بتاعك</label><div class="row"><input id="mycode" dir="ltr" readonly value="${this.code()}"/><button type="button" class="k-quiet" data-copy>انسخ</button></div><label for="hiscode">كود صاحبك</label><div class="row"><input id="hiscode" dir="ltr" autocomplete="off"/><button type="button" class="k-quiet" data-add>ضيفه</button></div></details>
          <p class="msg" role="status" aria-live="polite">${msg}</p><button type="button" class="k-go" data-back>رجوع</button></div>`;
      };
      again();
      ui.onclick = (e) => {
        const b = e.target.closest('button'); if (!b) return; if (b.dataset.back !== undefined) return back();
        if (b.dataset.use) { if (b.dataset.use === db().active) return back(); this.use(b.dataset.use); return enter(this.active.book); }
        if (b.dataset.new !== undefined) return this.form(ui, book, () => this.screen(ui, book, back, enter), enter);
        if (b.dataset.copy !== undefined) { const i = ui.querySelector('#mycode'); i.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (x) { /* shown below */ } ui.querySelector('.msg').textContent = ok ? 'اتنسخ!' : 'الكود متعلّم، اضغط Ctrl+C.'; }
        if (b.dataset.add !== undefined) { const f = this.addFriend(ui.querySelector('#hiscode').value); again(f ? `${f.face} ${esc(f.name)} دخل اللوحة!` : 'الكود مش مظبوط، أو ده لاعب موجود هنا أصلاً.'); if (!f) ui.querySelector('details').open = true; }
        if (b.dataset.drop) { const r = this.board()[b.dataset.drop]; this.dropFriend(r.name, r.face); again(`${esc(r.name)} خرج من اللوحة.`); }
      };
    }
  };
})();
