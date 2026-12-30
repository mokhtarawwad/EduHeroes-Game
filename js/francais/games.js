/** The games. Each one gets a box, its words or questions, and calls done({ right, total }) at the end. Nothing is lost, nothing is timed. */
(function () {
  const A = window.FrArt; const S = window.FrSound; const $ = (q, r = document) => r.querySelector(q);
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mix = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const isAr = (t) => /[\u0621-\u064A]/.test(t); const fr = (t) => `<bdi lang="fr" dir="ltr">${esc(t)}</bdi>`; const tx = (t) => (isAr(t) || /^\d+$/.test(t) ? esc(t) : fr(t));
  const mixed = (t) => esc(t).replace(/([A-Za-zÀ-ÿœŒ][A-Za-zÀ-ÿœŒ'’ ,!?.…/+→-]*[A-Za-zÀ-ÿœŒ!?.…]|[A-Za-zÀ-ÿ])/g, '<bdi lang="fr" dir="ltr">$1</bdi>');
  const YES = ['برافو!', 'ممتاز!', 'كمّل كده!', 'إجابة صح!']; let arPic = {};
  const face = (ar) => { const f = arPic[ar]; return f ? A.pic(f, ar) : ''; };
  const steps = (n, at) => `<div class="walk" aria-hidden="true">${Array.from({ length: n + 1 }, (_, i) => `<i class="${i < at ? 'on' : ''}">${i === n ? '🏁' : ''}</i>`).join('')}<span style="inset-inline-start:${at / n * 100}%">${A.fox('ok')}</span></div>`;
  const PLAY = ['🔊', 'اسمع'];

  /** One question. ok(firstTry) is called once it is answered. */
  function ask(box, it, skin, ok) {
    const [type, par, pfr, au, img, opts, ans, hints] = it; let miss = 0; let over = false; const hint = $('.hint', box); const q = $('.q', box);
    const finish = (say) => { if (over) return; over = true; S.good(); hint.className = 'hint yes'; hint.textContent = miss ? 'تمام! دلوقتي عرفتها.' : YES[Math.floor(Math.random() * YES.length)]; box.querySelectorAll('.q button').forEach((b) => { b.disabled = true; }); const go = () => setTimeout(() => ok(!miss), 550); (say ? S.say(say) : Promise.resolve()).then(go); };
    const wrong = (b) => { miss++; S.soft(); if (b) { b.classList.add('no'); if (type !== 'match_pairs' && type !== 'order_words') b.disabled = true; } hint.className = 'hint'; hint.innerHTML = `<b>قرّبت!</b> ${mixed(hints[Math.min(miss, 3) - 1])}`; };
    const title = `<p class="par">${mixed(par)}</p>`; const listen = au && /^listen/.test(type);
    if (type === 'match_pairs') {
      q.className = 'q pairs'; let l = null; let left = opts.left.length; const right = mix(opts.right); q.innerHTML = `${title}<div class="cols"><div>${opts.left.map((w) => `<button type="button" data-l="${esc(w)}">${fr(w)}</button>`).join('')}</div><div>${right.map((w) => `<button type="button" data-r="${esc(w)}">${face(w)}<span>${tx(w)}</span></button>`).join('')}</div></div>`;
      q.onclick = (e) => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.l) { q.querySelectorAll('.pick').forEach((x) => x.classList.remove('pick')); l = b; b.classList.add('pick'); S.say(b.dataset.l); return; } if (!l) { hint.textContent = 'اختار كلمة فرنساوي الأول.'; return; } if (ans[l.dataset.l] === b.dataset.r) { [l, b].forEach((x) => { x.classList.remove('pick'); x.classList.add('ok'); x.disabled = true; }); S.tap(); l = null; if (!--left) finish(); } else wrong(b); setTimeout(() => b.classList.remove('no'), 500); }; return;
    }
    if (type === 'order_words') {
      q.className = 'q order'; const put = []; q.innerHTML = `${title}<div class="rail" dir="ltr"></div><div class="tiles" dir="ltr">${opts.map((w, i) => `<button type="button" data-i="${i}">${fr(w)}</button>`).join('')}</div>`; const rail = $('.rail', q);
      q.onclick = (e) => { const b = e.target.closest('button'); if (!b || over) return; if (opts[b.dataset.i] === ans[put.length]) { put.push(opts[b.dataset.i]); b.disabled = true; b.classList.add('gone'); rail.innerHTML = put.map((w) => `<span>${fr(w)}</span>`).join(''); S.tap(); if (put.length === ans.length) finish(au); } else { wrong(b); setTimeout(() => b.classList.remove('no'), 500); } }; return;
    }
    const house = type === 'choose_article'; q.className = `q ${house ? 'houses' : skin}`; const shown = mix(opts);
    const pfrHtml = pfr ? `<p class="pfr" dir="ltr" lang="fr">${esc(pfr).replace('___', '<u>&nbsp;&nbsp;?&nbsp;&nbsp;</u>').replace('_', '<u>?</u>')}</p>` : ''; const picture = !listen && img && !/\|/.test(img) ? (face(img) || (type === 'choose_word' || type === 'missing_letter' ? `<p class="meaning">${esc(img)}</p>` : `<p class="meaning">${esc(img)}</p>`)) : '';
    q.innerHTML = `${title}${picture ? `<div class="bigpic">${picture}</div>` : ''}${pfrHtml}${au ? `<div class="ear"><button type="button" class="say" data-say aria-label="${PLAY[1]}">🔊</button><button type="button" class="say s2" data-slow aria-label="اسمع بالراحة">🐢</button></div>` : ''}<div class="opts">${shown.map((o, i) => `<button type="button" data-o="${i}" class="o${i % 4} ${/^(un|le)$/.test(o) && house ? 'blue' : ''}${/^(une|la)$/.test(o) && house ? 'red' : ''}">${isAr(o) || /^\d+$/.test(o) ? `${face(o)}${face(o) && /^\d+$/.test(o) ? '' : `<span>${esc(o)}</span>`}` : fr(o)}</button>`).join('')}</div>`;
    if (listen) S.say(au);
    q.onclick = (e) => { const b = e.target.closest('button'); if (!b || over) return; if (b.dataset.say !== undefined) return void S.say(au); if (b.dataset.slow !== undefined) return void S.say(au, true); const o = shown[b.dataset.o]; if (o === ans) { b.classList.add('ok'); const full = pfr && /_/.test(pfr) && !/\(|→/.test(pfr) ? pfr.replace(/_+/, ans) : ''; finish(full || (!isAr(ans) && !/^\d+$/.test(ans) && ans.length > 2 ? ans : au)); } else wrong(b); };
  }

  const G = window.FrGames = {
    esc, mix, fr, tx, mixed, isAr, face, setPics(m) { arPic = m; },
    /** The walk: mixed questions, one step each. A question that needed help comes back once at the end. */
    journey(box, items, done, onItem) {
      const skins = ['planks', 'balloons', 'bottles', 'clouds']; const queue = items.slice(); const total = queue.length; let at = 0; let right = 0; const again = [];
      const next = () => { const it = queue[at] || null; if (!it) return done({ right, total }); box.innerHTML = `${steps(queue.length, at)}<div class="q"></div><p class="hint" role="status" aria-live="polite"></p>`; ask(box, it, skins[at % 4], (first) => { const extra = at >= total; if (first && !extra) right++; if (onItem) onItem(it, first); if (!first && !extra && again.length < 3) { again.push(it); queue.push(it); } at++; next(); }); }; next();
    },
    /** Sound balloons: hear a word, pop its picture. */
    balloons(box, words, done) {
      const list = mix(words).slice(0, 7); let at = 0; let right = 0;
      const next = () => { const w = list[at]; if (!w) return done({ right, total: list.length }); const others = mix(words.filter((x) => x[1] !== w[1])).slice(0, 3); let miss = 0; const all = mix([w, ...others]);
        box.innerHTML = `<p class="par">اسمع الكلمة وفرقع بالونتها</p><div class="ear"><button type="button" class="say" data-say aria-label="اسمع">🔊</button><button type="button" class="say s2" data-slow aria-label="اسمع بالراحة">🐢</button></div><div class="sky">${all.map((x, i) => `<button type="button" class="bal b${i}" data-i="${i}">${A.pic(x[0], x[1])}<span>${esc(/^\d+$/.test(x[1]) ? '' : x[1])}</span></button>`).join('')}</div><p class="hint" role="status" aria-live="polite">${at + 1} من ${list.length}</p>`; S.say(w[0]);
        box.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.say !== undefined) return void S.say(w[0]); if (b.dataset.slow !== undefined) return void S.say(w[0], true); if (all[b.dataset.i] === w) { b.classList.add('pop'); S.good(); if (!miss) right++; box.onclick = null; $('.hint', box).innerHTML = fr(w[0]); at++; setTimeout(next, 900); } else { miss++; b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 500); S.soft(); if (miss > 1) box.querySelector(`[data-i="${all.indexOf(w)}"]`).classList.add('glow'); S.say(w[0], true); } }; }; next();
    },
    memory(box, words, done) {
      const w = mix(words).slice(0, words.length >= 6 && innerWidth > 700 ? 6 : 4); const cards = mix(w.flatMap((x, i) => [{ i, f: 1 }, { i, f: 0 }])); let open = []; let left = w.length; let turns = 0; let busy = false;
      box.innerHTML = `<p class="par">كل كلمة وصورتها: لاقيهم</p><div class="mem">${cards.map((c, k) => `<button type="button" data-k="${k}" aria-label="كارت ${k + 1}"><i>${A.fox('sleep')}</i><b>${c.f ? fr(w[c.i][0]) : `${A.pic(w[c.i][0], w[c.i][1])}<small>${esc(/^\d+$/.test(w[c.i][1]) ? '' : w[c.i][1])}</small>`}</b></button>`).join('')}</div><p class="hint" role="status" aria-live="polite"></p>`;
      box.onclick = (e) => { const b = e.target.closest('[data-k]'); if (!b || busy || b.classList.contains('up')) return; const c = cards[b.dataset.k]; b.classList.add('up'); open.push([b, c]); if (c.f) S.say(w[c.i][0]); else S.tap(); if (open.length < 2) return; turns++; const [x, y] = open; open = []; if (x[1].i === y[1].i) { [x[0], y[0]].forEach((z) => z.classList.add('ok')); S.good(); S.say(w[c.i][0]); if (!--left) { box.onclick = null; setTimeout(() => done({ right: Math.max(1, Math.round(w.length * Math.min(1, w.length * 1.8 / turns))), total: w.length }), 1100); } } else { busy = true; setTimeout(() => { [x[0], y[0]].forEach((z) => z.classList.remove('up')); busy = false; }, 1200); } };
    },
    /** Blue house for le / un, red house for la / une. */
    houses(box, words, done) {
      const list = mix(words).slice(0, 8); let at = 0; let right = 0;
      const next = () => { const w = list[at]; if (!w) return done({ right, total: list.length }); let miss = 0; box.innerHTML = `<p class="par">الكلمة دي ساكنة فين؟</p><div class="bigpic">${A.pic(w[0], w[1]) || `<p class="meaning">${esc(w[1])}</p>`}</div><p class="pfr" dir="ltr" lang="fr">${esc(A.bare(w[0]))}</p><div class="two" dir="ltr"><button type="button" data-g="m" class="home blue"><i></i><b lang="fr">le · un</b></button><button type="button" data-g="f" class="home red"><i></i><b lang="fr">la · une</b></button></div><p class="hint" role="status" aria-live="polite">${at + 1} من ${list.length}</p>`;
        box.onclick = (e) => { const b = e.target.closest('[data-g]'); if (!b) return; if (b.dataset.g === w[2]) { b.classList.add('ok'); S.good(); if (!miss) right++; box.onclick = null; $('.hint', box).innerHTML = fr(w[0]); S.say(w[0]).then(() => setTimeout(() => { at++; next(); }, 500)); } else { miss++; b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 500); S.soft(); $('.hint', box).innerHTML = `قرّبت! اسمع: ${fr(w[0])}`; S.say(w[0]); } }; }; next();
    },
    /** The word train: put the letters (or sounds) in their wagons. Words: [fr, ar, segments?, emoji?]. */
    train(box, words, done) {
      const list = mix(words).slice(0, 5); let at = 0; let right = 0;
      const next = () => { const w = list[at]; if (!w) return done({ right, total: list.length }); const sg = Array.isArray(w[2]); const word = sg ? w[0] : A.bare(w[0]); const seg = sg ? w[2].map((x) => x.replace(/[()]/g, '')) : [...word]; const tiles = mix(seg.map((s, i) => ({ s, i }))); let put = 0; let miss = 0;
        box.innerHTML = `<p class="par">ركّب الكلمة في القطار: ${esc(w[1])}</p><div class="bigpic small">${w[3] ? `<span class="emo">${w[3]}</span>` : A.pic(w[0], w[1])}<button type="button" class="say" data-say aria-label="اسمع">🔊</button></div><div class="cars" dir="ltr"><span class="loco">🚂</span>${seg.map(() => '<span class="car"></span>').join('')}</div><div class="tiles" dir="ltr">${tiles.map((t, k) => `<button type="button" data-k="${k}" lang="fr">${esc(t.s)}</button>`).join('')}</div><p class="hint" role="status" aria-live="polite">${at + 1} من ${list.length}</p>`; S.say(word);
        box.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.say !== undefined) return void S.say(word, true); const t = tiles[b.dataset.k]; if (t.s === seg[put]) { const c = box.querySelectorAll('.car')[put]; c.textContent = t.s; c.classList.add('full'); if (sg && w[2][put].startsWith('(')) c.classList.add('mutee'); b.disabled = true; b.classList.add('gone'); put++; S.tap(); if (put === seg.length) { box.onclick = null; if (!miss) right++; S.good(); $('.cars', box).classList.add('go'); S.say(word).then(() => setTimeout(() => { at++; next(); }, 900)); } } else { miss++; b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 500); S.soft(); $('.hint', box).innerHTML = miss > 2 ? `الحرف الجاي: ${fr(seg[put])}` : 'اسمع الكلمة بالراحة، وفكّر في الصوت الجاي.'; if (miss === 2) S.say(word, true); } }; }; next();
    },
    /** Two words that sound almost the same. */
    ears(box, pairs, done) {
      const list = mix(pairs.flatMap((p) => [[p, 0], [p, 1]])).slice(0, 6); let at = 0; let right = 0;
      const next = () => { const x = list[at]; if (!x) return done({ right, total: list.length }); const [p, k] = x; const w = p[k * 3]; let miss = 0; box.innerHTML = `<p class="par">كلمتين شبه بعض! أنهي واحدة اللي اتقالت؟</p><div class="ear"><button type="button" class="say" data-say aria-label="اسمع">🔊</button><button type="button" class="say s2" data-slow aria-label="اسمع بالراحة">🐢</button></div><div class="opts big">${[0, 1].map((i) => `<button type="button" data-w="${i}" class="o${i}"><span class="emo">${p[i * 3 + 1]}</span>${fr(p[i * 3])}<small>${esc(p[i * 3 + 2])}</small></button>`).join('')}</div><p class="hint" role="status" aria-live="polite">${at + 1} من ${list.length}</p>`; S.say(w);
        box.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.say !== undefined) return void S.say(w); if (b.dataset.slow !== undefined) return void S.say(w, true); if (+b.dataset.w === k) { b.classList.add('ok'); S.good(); if (!miss) right++; box.onclick = null; at++; setTimeout(next, 900); } else { miss++; b.classList.add('no'); S.soft(); $('.hint', box).innerHTML = `دي كانت ${fr(w)}. اسمع الاتنين ورا بعض.`; S.say(p[0]).then(() => S.say(p[3])); setTimeout(() => b.classList.remove('no'), 500); } }; }; next();
    },
    /** Hear a sound (in a syllable), choose its letters. */
    sounds(box, stage, known, done) {
      const same = (a, b) => a[1] === b[1]; const list = mix([...stage.s, ...stage.s]).slice(0, 8); let at = 0; let right = 0;
      const next = () => { const s = list[at]; if (!s) return done({ right, total: list.length }); let miss = 0; const o = mix([s, ...mix(known.filter((x) => !same(x, s) && x[0] !== s[0])).filter((x, i, l) => l.findIndex((y) => y[0] === x[0]) === i).slice(0, 3)]); box.innerHTML = `<p class="par">اسمع الصوت واصطاد حروفه</p><div class="ear"><button type="button" class="say" data-say aria-label="اسمع">🔊</button></div><div class="opts bubbles">${o.map((x, i) => `<button type="button" data-i="${i}" class="o${i}">${fr(x[0])}</button>`).join('')}</div><p class="hint" role="status" aria-live="polite">${at + 1} من ${list.length}</p>`; S.say(s[1]);
        box.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.say !== undefined) return void S.say(s[1]); if (o[b.dataset.i] === s) { b.classList.add('ok'); S.good(); if (!miss) right++; box.onclick = null; at++; setTimeout(next, 800); } else { miss++; b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 500); S.soft(); $('.hint', box).innerHTML = mixed(s[2]); S.say(s[1], true); } }; }; next();
    }
  };
})();
