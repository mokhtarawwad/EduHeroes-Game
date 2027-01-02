/**
 * Tales with a voice: the game reads to the child (recorded clips) and the child reads to the game (js/speech/ear.js).
 * Everything also works by touch: no child needs a microphone to finish a tale. A wrong hearing never counts as a mistake.
 * The voice here starts only when someone presses a listen button, so the family's switch in js/voice_switch.js stays as it is.
 */
(function () {
  const T = window.TALES; const L = window.TALES_LINES; const V = window.TALES_VOICE || {}; const E = window.Ear; const KEY = 'eduheroes_tales'; const $ = (s, r = document) => r.querySelector(s); const app = $('#app');
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`); const ar = (n) => n.toLocaleString('ar-EG');
  const st = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })(); const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* private mode: play on */ } };
  let t0; const note = (t) => { const n = $('#note'); n.textContent = t; n.classList.add('on'); clearTimeout(t0); t0 = setTimeout(() => n.classList.remove('on'), 4200); };

  /* ---------- text to sound ---------- */
  const player = new Audio(); let run = 0; const muted = () => localStorage.getItem('eduheroes_muted') === 'true';
  const hush = () => { run++; player.pause(); document.querySelectorAll('.say.on').forEach((b) => b.classList.remove('on')); };
  /** Reads the lines one after another. Resolves when the last one ends, or when something else starts. */
  async function say(lines, btn) { hush(); E.cancel(); if (muted()) { if (btn) note('الصَّوْتُ مُغْلَقٌ. افْتَحْهُ مِنَ الزِّرِّ فِي الْأَعْلَى.'); return; } const me = run; if (btn) btn.classList.add('on'); for (const t of [].concat(lines)) { if (!V[t]) continue; await new Promise((ok) => { player.onended = player.onerror = player.onpause = ok; player.src = V[t]; player.play().catch(ok); }); if (me !== run) return; await new Promise((ok) => setTimeout(ok, 250)); if (me !== run) return; } if (btn) btn.classList.remove('on'); }
  const talk = (btn, lines) => { if (btn.classList.contains('on')) hush(); else say(lines, btn); };

  /* ---------- sound to text ---------- */
  const WHY = { secure: 'الْمِيكْرُوفُونُ يَعْمَلُ مِنْ رَابِطِ اللُّعْبَةِ الْآمِنِ أَوْ مِنْ جِهَازِكَ نَفْسِهِ فَقَطْ.', old: 'هَذَا الْمُتَصَفِّحُ قَدِيمٌ وَلَا يَسْتَطِيعُ أَنْ يَسْمَعَ. أَكْمِلْ بِاللَّمْسِ.' };
  /** Asks once before the download. True when the ear is ready. */
  async function ear() {
    const why = E.problem(); if (why) { note(WHY[why]); return false; } if (E.ready) return true; const has = await E.has();
    const d = document.createElement('div'); d.className = 'ask'; d.innerHTML = `<div role="dialog" aria-modal="true" aria-labelledby="eh"><i>👂</i><h2 id="eh">${has ? 'أُذُنُ اللُّعْبَةِ تَسْتَيْقِظُ' : 'هَلْ أَسْمَعُ صَوْتَكَ؟'}</h2><p ${has ? 'hidden' : ''}>اطْلُبْ مِنْ شَخْصٍ كَبِيرٍ أَنْ يُوَافِقَ. التَّنْزِيلُ ٣٣ مِيجَابَايت، مَرَّةً وَاحِدَةً فَقَطْ. صَوْتُكَ يَبْقَى عَلَى هَذَا الْجِهَازِ، وَلَا يُحْفَظُ وَلَا يُرْسَلُ.</p><div class="bar" hidden><u></u></div><p class="bad" role="alert" hidden></p><div class="row" ${has ? 'hidden' : ''}><button type="button" class="go" data-yes>نَعَمْ، نَزِّلْهَا</button><button type="button" data-no>لَيْسَ الْآنَ</button></div></div>`;
    document.body.append(d); ($('[data-yes]', d)).focus();
    return new Promise((ok) => {
      const shut = (v) => { d.remove(); ok(v); }; $('[data-no]', d).onclick = () => shut(false); d.onkeydown = (e) => { if (e.key === 'Escape') shut(false); };
      const get = async () => { $('.row', d).hidden = true; $('.bar', d).hidden = false; $('.bad', d).hidden = true; try { await E.load((p) => { $('.bar u', d).style.width = `${p * 100}%`; }); shut(true); } catch (e) { console.warn('ear:', e); $('.bar', d).hidden = true; $('.bad', d).textContent = 'لَمْ يَكْتَمِلِ التَّنْزِيلُ. تَأَكَّدْ مِنَ الْإِنْتَرْنِت ثُمَّ حَاوِلْ مَرَّةً أُخْرَى.'; $('.bad', d).hidden = false; $('.row', d).hidden = false; $('[data-yes]', d).textContent = 'حَاوِلْ مَرَّةً أُخْرَى'; } };
      $('[data-yes]', d).onclick = get; if (has) get();
    });
  }
  /** One turn of listening with one microphone button. A second press ends it. Gives the words, '' for silence, null when nothing was asked. */
  async function hear(btn, o) {
    if (btn.classList.contains('on')) { E.stop(); return null; } hush(); if (!await ear() || !btn.isConnected) return null; const text = btn.querySelector('span'); const was = text.textContent; btn.classList.add('on'); text.textContent = 'أَسْمَعُكَ، تَكَلَّمِ الْآنَ';
    try { return await E.listen(o); } catch (e) { console.warn('ear:', e); note(e.name === 'NotAllowedError' ? 'الْمِيكْرُوفُونُ مُغْلَقٌ. اسْمَحْ بِهِ مِنْ شَرِيطِ الْعُنْوَانِ، أَوْ أَكْمِلْ بِاللَّمْسِ.' : e.name === 'NotFoundError' ? 'لَا أَجِدُ مِيكْرُوفُونًا. أَكْمِلْ بِاللَّمْسِ.' : 'لَمْ أَسْتَطِعْ أَنْ أَسْمَعَ. أَكْمِلْ بِاللَّمْسِ.'); return null; } finally { btn.classList.remove('on'); text.textContent = was; }
  }
  const SAY = (t = 'اِسْمَعْ') => `<button type="button" class="say">🔊 <span>${t}</span></button>`; const MIC = (t) => `<button type="button" class="mic">🎤 <span>${t}</span></button>`;

  /* ---------- pages ---------- */
  const shell = (t, back) => { hush(); E.cancel(); $('#ttl').textContent = t; $('#back').hidden = !back; app.scrollTop = 0; scrollTo(0, 0); };
  function shelf() {
    shell('حِكَايَاتٌ بِالصَّوْتِ'); const done = T.filter((t) => (st[t.id] || {}).d).length; app.className = 'shelf';
    app.innerHTML = `<p class="lead">اِسْمَعِ الْحِكَايَةَ، ثُمَّ اقْرَأْهَا أَنْتَ بِصَوْتِكَ. <b>${ar(done)} مِنْ ${ar(T.length)}</b></p>${ladder()}<p class="lead">كُلُّ كَلِمَةٍ تَقْرَؤُهَا بِنُقْطَةٍ، وَكُلَّمَا قَرَأْتَ جُمَلًا أَكْثَرَ فِي الْحِكَايَةِ زَادَتِ النِّقَاطُ حَتَّى ×${ar(5)}.</p><ul>${T.map((t) => `<li><button type="button" class="tale" data-t="${t.id}" style="--c:${t.c}"><i>${t.pic}</i><strong>${esc(t.t)}</strong><small aria-label="المستوى ${ar(t.lv)}">${'●'.repeat(t.lv)}${'○'.repeat(3 - t.lv)}</small>${(st[t.id] || {}).d ? `<em>${(st[t.id] || {}).r ? '⭐ 🎤' : '⭐'}</em>` : ''}</button></li>`).join('')}</ul><section class="write"><h2>قُلْ وَأَنَا أَكْتُبُ</h2><p class="out" aria-live="polite">قُلْ أَيَّ جُمْلَةٍ بِالْعَرَبِيَّةِ الْفُصْحَى، وَسَتَرَاهَا مَكْتُوبَةً هُنَا.</p>${MIC('تَكَلَّمْ')}</section>`;
    app.querySelectorAll('[data-t]').forEach((b) => { b.onclick = () => open(T.find((t) => t.id === b.dataset.t)); });
    const out = $('.out'); $('.write .mic').onclick = async (e) => { const t = await hear(e.currentTarget, { onText: (x) => { out.textContent = x; }, max: 60, calm: 4 }); if (t) out.textContent = t; else if (t === '') out.textContent = L.unheard; };
  }
  /** The sentence of a scene that the child reads: whole, and short enough for one breath. */
  const line = (t) => { const all = t.split(/(?<=[.!؟])\s+/); const n = (x) => E.words(x).length; return all.filter((x) => n(x) >= 4 && n(x) <= 9).sort((a, b) => n(a) - n(b))[0] || all.sort((a, b) => Math.abs(n(a) - 7) - Math.abs(n(b) - 7))[0]; };
  /** Words of a text as separate pieces that can turn green. Marks and arrows alone are not words. */
  const pieces = (t) => t.split(/\s+/).map((w) => (E.words(w).length ? `<b>${esc(w)}</b>` : esc(w))).join(' ');

  function open(t) {
    const me = { t, at: 0, read: 0, words: 0, pts: 0, done: {}, tries: 0 }; window.Score.begin('tales'); shell(t.t, true); app.className = 'book'; app.style.setProperty('--c', t.c); scene(me);
  }
  const dots = (i) => `<ol class="dots" aria-label="${ar(i + 1)} من ${ar(6)}">${Array.from({ length: 6 }, (_, k) => `<li class="${k < i ? 'was' : k === i ? 'is' : ''}"></li>`).join('')}</ol>`;
  const frame = (me, i, html) => { hush(); E.cancel(); app.innerHTML = `<div class="pic" aria-hidden="true"><i>${me.t.pic}</i></div><article>${dots(i)}${html}</article>`; app.scrollTop = 0; };
  /* ---------- points: the more a child reads aloud, the more each word is worth ---------- */
  const RANKS = [[0, 'قَارِئٌ جَدِيدٌ', '🌱'], [50, 'قَارِئٌ نَشِيطٌ', '🌿'], [150, 'صَدِيقُ الْكُتُبِ', '📗'], [300, 'كَشَّافُ الْكَلِمَاتِ', '🔎'], [600, 'رَاوِي الْحَيِّ', '🏮'], [1000, 'حَارِسُ الْحِكَايَاتِ', '🗝️'], [1600, 'فَارِسُ الْقِرَاءَةِ', '🐎'], [2500, 'نَجْمُ الْفُصْحَى', '🌟'], [4000, 'أَمِيرُ الرُّوَاةِ', '🏆'], [6000, 'كَنْزُ الْحِكَايَاتِ', '💎']];
  const rank = (p) => RANKS.filter((r) => p >= r[0]).length - 1; const worth = (read) => (read < 2 ? 1 : read < 4 ? 2 : read < 7 ? 3 : read < 11 ? 4 : 5);
  const paint = () => { const e = $('#pts'); e.textContent = `${RANKS[rank(st.points || 0)][2]} ${ar(st.points || 0)}`; e.setAttribute('aria-label', `نِقَاطُ الْقِرَاءَةِ: ${ar(st.points || 0)}`); };
  function gain(n, words) {
    const was = rank(st.points || 0); st.points = (st.points || 0) + n; st.words = (st.words || 0) + words; save(); window.Hunt.earn('words', n); paint(); const e = $('#pts'); e.classList.remove('up'); void e.offsetWidth; e.classList.add('up'); const now = rank(st.points);
    note(now > was ? `${RANKS[now][2]} لَقَبٌ جَدِيدٌ: ${RANKS[now][1]}!` : `+${ar(n)} نُقْطَةً`);
  }
  const ladder = () => { const p = st.points || 0; const r = rank(p); const nx = RANKS[r + 1]; const from = RANKS[r][0]; return `<section class="rank"><i>${RANKS[r][2]}</i><div><b>${RANKS[r][1]}</b><span>نِقَاطُ الْقِرَاءَةِ: ${ar(p)}، وَالْكَلِمَاتُ: ${ar(st.words || 0)}</span><div class="bar"><u style="width:${nx ? Math.round(100 * (p - from) / (nx[0] - from)) : 100}%"></u></div><small>${nx ? `اللَّقَبُ التَّالِي ${nx[2]} ${nx[1]} عِنْدَ ${ar(nx[0])}` : 'وَصَلْتَ إِلَى أَعْلَى لَقَبٍ!'}</small></div></section>`; };

  /** One page of the tale: listen to it, read as many of its sentences aloud as you like, go on at any time. */
  function page(me, i, text, next, label) {
    const all = text.split(/(?<=[.!؟])\s+/).filter((x) => E.words(x).length); const done = me.done[i] = me.done[i] || new Set(); const first = Math.max(0, all.indexOf(line(text)));
    const pick = () => (!done.has(first) ? first : all.findIndex((_, k) => !done.has(k))); let at = pick();
    frame(me, i, `<p class="text">${all.map((x, k) => `<span class="s" data-s="${k}">${pieces(x)}</span>`).join(' ')}</p><div class="row">${SAY()}${MIC('')}</div><div class="row">${i && i < 5 ? '<button type="button" data-prev>السَّابِقُ</button>' : ''}<button type="button" class="go" data-next>${label}</button></div>`);
    $('.say').onclick = (e) => talk(e.currentTarget, text); $('[data-next]').onclick = next; if ($('[data-prev]')) $('[data-prev]').onclick = () => { me.at--; scene(me); };
    const btn = $('.mic'); const row = (k) => $(`[data-s="${k}"]`); let marks = [];
    const ready = () => {
      at = pick(); all.forEach((_, k) => { row(k).classList.toggle('now', k === at); row(k).classList.toggle('done', done.has(k)); }); btn.hidden = at < 0; if (at < 0) return; marks = [...row(at).querySelectorAll('b')]; const w = worth(me.read);
      btn.querySelector('span').textContent = `${done.size ? 'اِقْرَأْ جُمْلَةً أُخْرَى' : 'اِقْرَأِ الْجُمْلَةَ الْمُلَوَّنَةَ'}${w > 1 ? ` ×${ar(w)}` : ''}`;
    };
    ready();
    const green = (heard) => { const on = E.follow(all[at], heard); marks.forEach((m, k) => m.classList.toggle('ok', !!on[k])); return on.filter(Boolean).length; };
    btn.onclick = async () => {
      if (at < 0) return; const own = all[at]; const many = E.words(own).length; const heard = await hear(btn, { hint: own, onText: green, done: (x) => green(x) === many, max: 35, calm: 3 }); if (heard === null || !btn.isConnected) return; const n = green(heard);
      if (n / many >= 0.7) { done.add(at); const w = worth(me.read); me.read++; me.words += n; me.pts += n * w; window.Score.add('arabic', 1, 1); gain(n * w, n); window.Cheer.show({ level: Math.min(10, me.t.lv + me.read) }); say(L.read); ready(); (at < 0 ? $('[data-next]') : btn).focus(); } else if (!E.words(heard).length) { say(L.unheard); note(L.unheard); } else { say(L.again); note('الْكَلِمَاتُ الْخَضْرَاءُ سَمِعْتُهَا. اِقْرَأِ الْجُمْلَةَ مَرَّةً أُخْرَى.'); }
    };
  }
  function scene(me) { const i = me.at; page(me, i, me.t.s[i], () => { if (i < 3) { me.at++; scene(me); } else puzzle(me); }, i < 3 ? 'التَّالِي' : 'إِلَى اللُّغْزِ'); }

  const NTH = ['الْأَوَّلُ', 'الثَّانِي', 'الثَّالِثُ', 'الرَّابِعُ'];
  function puzzle(me) {
    const t = me.t; let hints = 0; me.tries = 0; frame(me, 4, `<h2 class="text">${esc(t.q)}</h2>${t.show ? `<p class="show">${t.show}</p>` : ''}<ol class="opts">${t.o.map((o, i) => `<li><button type="button" data-o="${i}"><em>${NTH[i]}</em><span>${esc(o)}</span></button></li>`).join('')}</ol><p class="hint" aria-live="polite" hidden></p><div class="row">${SAY()}${MIC('قُلِ الْإِجَابَةَ')}<button type="button" data-hint>💡 تَلْمِيحٌ</button></div>`);
    const box = [...document.querySelectorAll('[data-o]')]; const hint = (loud) => { const n = Math.min(hints, 1); hints = n + 1; const p = $('.hint'); p.hidden = false; p.textContent = t.h[n]; if (loud) say(t.h[n]); };
    const answer = async (i) => {
      if (me.won) return; box.forEach((b) => b.classList.remove('pick')); if ($('.sure')) $('.sure').remove(); me.tries++;
      if (i !== t.ok) { box[i].classList.add('no'); box[i].disabled = true; hint(false); say([L.again, $('.hint').textContent]); return; }
      me.won = true; box[i].classList.add('yes'); box.forEach((b) => { b.disabled = true; }); $('.mic').hidden = true; window.Score.add('arabic', me.tries === 1 ? 1 : 0, 1); if (me.tries === 1) { me.pts += 10; gain(10, 0); } window.Cheer.show({ level: t.lv, first: me.tries === 1 });
      const go = document.createElement('button'); go.type = 'button'; go.className = 'go'; go.textContent = 'مَاذَا حَدَثَ؟'; go.onclick = () => page(me, 5, t.end, () => finish(me), 'اِنْتَهَتِ الْحِكَايَةُ'); $('.row').append(go); go.focus(); say(L.right);
    };
    /* Spoken answers: the right one counts at once; for any other the game first asks whether it heard well. */
    const sure = (i) => { box.forEach((b, k) => b.classList.toggle('pick', k === i)); if ($('.sure')) $('.sure').remove(); const d = document.createElement('p'); d.className = 'sure'; d.innerHTML = `<span>سَمِعْتُ: الِاخْتِيَارُ ${NTH[i]}. هَلْ هَذَا مَا قُلْتَهُ؟</span><button type="button" data-y>نَعَمْ</button><button type="button" data-n>لَا</button>`; $('.opts').after(d); $('[data-y]', d).onclick = () => answer(i); $('[data-n]', d).onclick = () => { d.remove(); box[i].classList.remove('pick'); }; $('[data-y]', d).focus(); d.scrollIntoView({ block: 'nearest' }); };
    me.won = false; box.forEach((b, i) => { b.onclick = () => answer(i); }); $('[data-hint]').onclick = () => hint(true); $('.say').onclick = (e) => talk(e.currentTarget, [t.q, ...t.o]);
    $('.mic').onclick = async (e) => { const btn = e.currentTarget; const heard = await hear(btn, { hint: t.o.join(' '), max: 20, calm: 1.6 }); if (heard === null || !btn.isConnected || me.won) return; const i = E.choose(t.o, heard); if (i < 0 || box[i].disabled) { note(heard ? `سَمِعْتُ: «${heard}». قُلِ: ${NTH[0]}، أَوِ ${NTH[1]}، أَوِ ${NTH[2]}، أَوِ ${NTH[3]}.` : L.unheard); } else if (i === t.ok) answer(i); else sure(i); };
  }
  function finish(me) {
    const t = me.t; const old = st[t.id] || {}; st[t.id] = { d: (old.d || 0) + 1, r: Math.max(old.r || 0, me.read) }; save(); window.Hunt.played('tales'); hush(); E.cancel(); const nx = T[(T.indexOf(t) + 1) % T.length]; app.className = 'end';
    app.innerHTML = `<section style="--c:${t.c}"><div class="medal" aria-hidden="true">${t.pic}</div><h2>${esc(t.badge)}</h2><p>${esc(t.moral)}</p>${me.pts ? `<p class="won">+${ar(me.pts)} نُقْطَةً${me.words ? `، وَقَرَأْتَ ${ar(me.words)} كَلِمَةً بِصَوْتِكَ` : ''}</p>` : ''}${ladder()}<div class="row"><button type="button" class="go" data-nx>الْحِكَايَةُ التَّالِيَةُ: ${esc(nx.t)}</button><button type="button" data-all>كُلُّ الْحِكَايَاتِ</button></div></section>`;
    window.Score.finish($('section', app), 'arabic'); $('[data-nx]').onclick = () => open(nx); $('[data-all]').onclick = shelf; $('[data-nx]').focus({ preventScroll: true }); app.scrollTop = 0;
  }

  const icon = () => { $('#mute').textContent = muted() ? '🔇' : '🔊'; }; $('#mute').onclick = () => { localStorage.setItem('eduheroes_muted', muted() ? 'false' : 'true'); icon(); if (muted()) hush(); }; icon(); paint(); $('#back').onclick = shelf; shelf();
})();
