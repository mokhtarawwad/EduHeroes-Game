/** Adds the parts of the first French course that Filou's pages did not have yet: new words and phrases, grammar notes, short stories and the sound stages for older children.
 *  Reads data/french_data.js and tools/french_plus_source.json, writes data/french_plus.js. Run from the project folder: node tools/build_french_plus.js
 *  Then run tools/build_french_voice.py to record the new words. */
const fs = require('fs');
const f = fs.readFileSync('data/french_data.js', 'utf8'); const F = JSON.parse(f.slice(f.indexOf('{'), f.lastIndexOf('}') + 1));
const SRC = JSON.parse(fs.readFileSync('tools/french_plus_source.json', 'utf8'));
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const mix = (a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
const norm = (t) => t.toLowerCase().replace(/’/g, "'").replace(/^(le |la |l'|les |un |une |des |du |mon |ma )/, '').replace(/[ .!?]+$/, '').trim();
const have = new Set(); const walk = (x) => { if (typeof x === 'string') have.add(norm(x)); else if (x && typeof x === 'object') Object.values(x).forEach(walk); }; walk(F.units); walk(F.ph); walk(F.songs);
const gender = (w) => (/^(le|un) /.test(w) ? 'm' : /^(la|une) /.test(w) ? 'f' : '');
const tags = (h) => h.replace(/<[^>]+>/g, '');
const first = (w) => { const m = norm(w)[0]; return m ? m.toUpperCase() : ''; };
const PICS = []; const addPic = (w, e) => { if (e && /[\p{Extended_Pictographic}]/u.test(e)) PICS.push(`${norm(w)}${e}`); };

/* ---------- questions from words ---------- */
function wordItems(v, pic) {
  const out = []; const ar = v.map((x) => x[1]); const pick = (n, but) => mix(ar.filter((a) => a !== but)).slice(0, n);
  const frs = v.map((x) => x[0]);
  v.forEach((x, k) => {
    const [w, a, g] = x; const hint3 = `الإجابة: ${a} = ${w}`;
    out.push(['listen_choose_meaning', 'اسمع واختار المعنى', '', w, '', mix([a, ...pick(2, a)]), a, ['اسمع الكلمة مرة تانية بالراحة', `الكلمة تبدأ بحرف ${first(w)}`, hint3]]);
    if (k % 2 === 0) out.push(['choose_word', `اختار الكلمة اللي معناها: ${a}`, '', '', '', mix([w, ...mix(frs.filter((y) => y !== w)).slice(0, 2)]), w, ['انطق كل اختيار بصوت عالي', `الكلمة تبدأ بحرف ${first(w)}`, `الإجابة: ${w}`]]);
    const one = norm(w);
    if (k % 2 === 1 && /^[a-zàâçéèêëîïôûùüÿœ]{4,10}$/.test(one) && w.split(' ').length <= 2) {
      const vow = [...one].findIndex((c, i) => i > 0 && 'aeiouéèêàâîôûù'.includes(c)); if (vow > 0) { const c = one[vow]; const stem = w.replace(one, one.slice(0, vow) + '_' + one.slice(vow + 1)); const pool = [...'aeiouéè'].filter((q) => q !== c); out.push(['missing_letter', `كمّل الحرف الناقص: ${a}`, stem, w, '', mix([c, ...mix(pool).slice(0, 2)]), c, ['اسمع الكلمة وركّز على الصوت الناقص', 'الحرف الناقص صوت متحرك', `الإجابة: ${w}`]]); }
    }
    if (g && /^(le|la|un|une) /.test(w) && k % 2 === 0) out.push(['choose_article', `اختار الأداة الصحيحة: ${a}`, `___ ${w.replace(/^\S+ /, '')}`, '', a, ['la', 'le'], w.split(' ')[0].replace('un', 'le').replace('une', 'la'), ['فكّر: الكلمة مذكر ولا مؤنث في الفرنساوي؟', g === 'm' ? 'الكلمة مذكر' : 'الكلمة مؤنث', `الإجابة: ${w}`]]);
  });
  if (v.length >= 3) { const s = mix(v).slice(0, 4); out.splice(Math.min(4, out.length), 0, ['match_pairs', 'وصّل كل كلمة بمعناها', '', '', '', { left: s.map((x) => x[0]), right: mix(s.map((x) => x[1])) }, Object.fromEntries(s.map((x) => [x[0], x[1]])), ['ابدأ بالكلمة اللي متأكد منها', 'اسمع كل كلمة وبعدها وصّل', `${s[0][0]} = ${s[0][1]}`]]); }
  return out;
}
const phraseItems = (ph, all) => ph.flatMap(([p, a], k) => {
  const toks = p.replace(/[.!?]+$/, '').split(' '); const out = [];
  if (toks.length >= 3 && toks.length <= 7) out.push(['order_words', 'رتّب الكلمات واعمل جملة', mix(toks).join(' / '), p, '', mix(toks), toks, ['ابدأ بالكلمة اللي أولها حرف كبير', `أول كلمتين: ${toks.slice(0, 2).join(' ')}`, `الإجابة: ${p}`]]);
  const cand = toks.map((t, i) => [t, i]).filter(([t]) => t.length > 2 && !/['’]/.test(t)); if (cand.length && k % 2 === 0) {
    const [t, i] = cand[cand.length - 1]; const pool = [...new Set(all.flatMap((q) => q[0].split(' ')).filter((x) => x.length > 2 && x !== t && !/['’.!?]/.test(x)))]; const stem = toks.map((x, j) => (j === i ? '___' : x)).join(' ') + (/[.!?]$/.test(p) ? p.slice(-1) : '.');
    if (pool.length >= 2) out.push(['fill_blank', 'اختار الكلمة المناسبة', stem, '', a, mix([t, ...mix(pool).slice(0, 2)]), t, ['اقرا الجملة كلها الأول', `المعنى: ${a}`, `الإجابة: ${p}`]]);
  }
  return out;
});
const grammarItems = (gr) => (gr ? gr.q.map(([stem, opts, ok]) => { const m = stem.match(/^(.*?)(?:\s*\(([^)]*)\))?$/); const pfr = m[1].trim(); return ['fill_blank', gr.t ? `اختار الصح: ${gr.t}` : 'اختار الصح', pfr.replace(/___/, '___'), '', m[2] || '', mix(opts), opts[ok], ['اقرا الجملة كلها الأول', tags(gr.h).slice(0, 110), `الإجابة: ${pfr.replace('___', opts[ok])}`]]; }) : []);
const storyItems = (s) => (s ? [['choose_sentence', s.q[0], s.f.join(' '), '', '', mix(s.q[1]), s.q[1][s.q[2]], ['اقرا الجملة كلها الأول', 'دوّر في القصة على الإجابة', `الإجابة: ${s.q[1][s.q[2]]}`]]] : []);

/* ---------- units ---------- */
const units = []; const road = { 1: {}, 4: {} };
const AFTER = { 1: ['Salut:G1T1-U1', 'Les couleurs:G1T2-U7', 'Les nombres:G1T2-U6', 'Ma famille:EX1-U1', 'Les animaux:G1T2-U8', 'Le goûter:EX1-U6', 'Mon corps:EX1-U4', 'Mon cartable:G1T1-U4', 'Ça va:EX1-U5', 'Les contraires:EX1-U3', 'Pardon:EX1-U2', 'Je ne:G1T1-U5', 'Révision:EX1-U7'] };
const ICON = {};
for (const g of [1, 4]) {
  let n = 0; SRC['g' + g].forEach((u, ui) => {
    const words = (u.words || []).filter((w) => !have.has(norm(w[0]))); const phrases = (u.phrases || []).filter((w) => !have.has(norm(w[0])));
    const noGr = !u.gr || !u.gr.q; const st = u.st && u.st.q; if (words.length < 3 && phrases.length < 2 && noGr && !st) return;
    n++; const id = `PL${g}-U${n}`; const title = u.t.replace(/\s*[\u0600-\u06FF][\s\S]*$/, '').trim() || u.t; const arTitle = u.t.slice(title.length).trim(); const lessons = [];
    words.concat(phrases.length < 2 ? phrases : []).forEach((w) => addPic(w[0], w[2])); (u.words || []).forEach((w) => addPic(w[0], w[2]));
    const vv = words.map((w) => [w[0], w[1], gender(w[0])]); const tmpl = (t, k, r, v, i) => ({ id: `${id}-L${String(lessons.length + 1).padStart(2, '0')}`, t, k, r, p: '-', v, c: [], rv: [], i });
    for (let a = 0; a < vv.length; a += 8) { const chunk = vv.slice(a, a + 8); if (chunk.length >= 3 || a === 0 && chunk.length) lessons.push(tmpl(`كلمات جديدة: ${arTitle || title}${vv.length > 8 ? ` (${a / 8 + 1})` : ''}`, u.goal, '', chunk, wordItems(chunk))); }
    const allp = (u.phrases || []).map((p) => [p[0], p[1]]);
    const lv = phrases.map((p) => [p[0], p[1], '']); const items = [...phraseItems(phrases.length ? phrases : [], allp), ...grammarItems(u.gr), ...storyItems(st ? u.st : null)];
    if (items.length >= 2 || lv.length) lessons.push(tmpl(u.gr ? `${u.gr.t}: جمل وتمرين` : `جمل مفيدة: ${arTitle || title}`, u.gr ? 'يستعمل القاعدة في جمل صحيحة' : 'يقول جمل قصيرة ويرتّبها', u.gr ? tags(u.gr.h) : '', lv, items));
    if (!lessons.length) { n--; return; }
    units.push({ id, s: `PL${g}`, n, t: title, l: lessons.filter((l) => l.i.length >= 2) });
    if (g === 1) { const key = (AFTER[1].find((x) => u.t.startsWith(x.split(':')[0])) || '').split(':')[1] || 'EX1-U7'; (road[1][key] = road[1][key] || []).push(id); } else road[4].list = (road[4].list || []).concat(id);
    ICON[id] = u.e;
  });
}

/* ---------- sound stages for older children ---------- */
const SAY = { gu: 'gue, gui', y: 'yo, yi', w: 'wa, wi', bl: 'bla, blo', br: 'bra, bro', tr: 'tra, tro', pr: 'pra, pro', gr: 'gra, gro', fr: 'fra, fro', cl: 'cla, clo', pl: 'pla, plo', cr: 'cra, cro', fl: 'fla, flo', ier: 'ié', oin: 'oin', ien: 'ien', ion: 'ion', ail: 'ail', euil: 'euil', 'ç': 'ça, ço', x: 'ixe' };
const SENT = [['Le guépard a une guitare.', 'الفهد معاه جيتار.'], ['Yasmine a un yoyo et un wagon.', 'ياسمين معاها يويو وعربة قطار.'], ['Le train bleu est très grand.', 'القطر الأزرق كبير جدا.'], ['Le frère prend la grenouille.', 'الأخ بيمسك الضفدعة.'], ['La fleur est sur la plage.', 'الوردة على الشاطئ.'], ['Le cuisinier est fier.', 'الطباخ فخور.'], ['Le chien est loin du lion.', 'الكلب بعيد عن الأسد.'], ["Ça va, l'écureuil est sur le fauteuil.", 'تمام، السنجاب على الكرسي.']];
const KNOWN = new Set(F.ph.flatMap((p) => p.s.map((s) => s[0].toLowerCase()))); const ALL = [...new Set([...KNOWN, ...SRC.ph.flatMap((s) => s.g.map((x) => x[0]))])].sort((a, b) => b.length - a.length);
const seg = (w, targets) => { const t = w.toLowerCase(); const out = []; for (let i = 0; i < t.length;) { const g = ALL.find((x) => t.startsWith(x, i)); const piece = g || t[i]; i += piece.length; out.push(w.slice(i - piece.length, i)); } const last = out[out.length - 1]; if (out.length > 2 && /^[tsdxzp]$/i.test(last) && !targets.includes(last.toLowerCase())) out[out.length - 1] = `(${last})`; return out; };
const ph = []; const songs = {}; const base = F.ph.length;
SRC.ph.forEach((stage, k) => {
  const gs = stage.g.filter((x) => !KNOWN.has(x[0])); if (!gs.length) return; const targets = gs.map((x) => x[0]); const id = `PH${base + ph.length + 1}`;
  const words = []; gs.forEach((x) => x[2].forEach((w) => { if (!words.some((y) => y[0] === w[0])) { words.push([w[0], seg(w[0], targets), w[2], w[1]]); addPic(w[0], w[2]); } }));
  ph.push({ t: `أصوات الكبار: ${targets.join(' · ')}`, st: SENT[k] || SENT[0], s: gs.map((x) => [x[0], SAY[x[0]] || x[0], x[1].replace(/<[^>]+>/g, '')]), w: words.slice(0, 9), p: [] });
  songs[id] = { t: `Les sons ${targets.join(', ')}`, a: `أغنية ${targets.join(' · ')}`, l: gs.slice(0, 3).map((x, i) => [`${x[0]}, ${x[0]}, ${x[0]}, ${x[2][0][0]}`, `${x[0]} ${x[0]} ${x[0]} ${x[2][0][1]}`, [[1, 1, 1, 3, 2, 1], [3, 3, 3, 5, 4, 3], [5, 4, 3, 4, 3, 2]][i]]) };
});
const out = `/** The parts of the first French course that Filou's pages did not have: new words, phrases, grammar, short stories and the sound stages for older children. Made by tools/build_french_plus.js; do not edit by hand. */
(function () { const D = window.FRENCH_DATA; const P = ${JSON.stringify({ units, ph, songs, road, icons: ICON })};
  D.src.PL1 = { s: 'مغامرات فيلو: ملحق', g: 1, t: 0, r: 'enrichment' }; D.src.PL4 = { s: 'مغامرات فيلو: ملحق', g: 4, t: 0, r: 'enrichment' };
  D.units.push(...P.units); D.ph.push(...P.ph); Object.assign(D.songs, P.songs); D.plus = { road: P.road, icons: P.icons, olderFrom: ${base + 1} };
  window.FRENCH_PLUS_PICS = ${JSON.stringify(PICS.join('|'))}; })();
`;
fs.writeFileSync('data/french_plus.js', out);
console.log('units', units.length, units.map((u) => `${u.id}:${u.t}(${u.l.map((l) => l.i.length).join('/')})`).join(' | '), '\nph', ph.length, 'songs', Object.keys(songs).join());
