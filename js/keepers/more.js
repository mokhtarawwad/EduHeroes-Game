/**
 * Nile Keepers: extra questions that are worked out, not stored, so they never run out and grow with the stage.
 * A kind opens only after the lesson that teaches it (`after`) and from a given difficulty (`from`, 0 to 1).
 * `speech` is a list of recorded clips, so the voice can read any numbers.
 */
(function () {
  const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); const one = (l) => l[int(0, l.length - 1)]; const ar = (x) => Number(x).toLocaleString('ar-EG', { useGrouping: false }); const en = (x) => Number(x).toLocaleString('en-US'); const ltr = (t) => `\u2066${t}\u2069`;
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  /** Two wrong answers close to the right one, never equal to it and never below `min`. */
  const near = (x, tries, min = 0) => { const out = []; for (const t of [...tries, x + 1, x - 1, x + 2, x + 3]) if (Number.isInteger(t) && t !== x && t >= min && !out.includes(t)) out.push(t); return out.slice(0, 2); };
  const Q = (prompt, right, wrong, why, speech, f = ar) => ({ prompt, correct_answer: f(right), options: [right, ...wrong].map(f), explanation_feedback: why, speech, stage: 'apply', made: true });
  const S = (prompt, right, wrong, why, speech) => Q(prompt, right, wrong, why, speech, String);

  const G1 = [
    { after: 'العدد التالي', from: 0, make: (h) => { const a = int(2, 9 + Math.round(h * 40)); return Q(`أي عدد بين ${ar(a)} و ${ar(a + 2)}؟`, a + 1, near(a + 1, [a + 3, a - 1]), `نعدّ: ${ar(a)}، ${ar(a + 1)}، ${ar(a + 2)}.`, ['أي عدد بين', ar(a), 'و', ar(a + 2)]); } },
    { after: 'العدد التالي', from: 0.15, make: (h) => { const a = int(3, 12 + Math.round(h * 30)); return Q(`أنا أكبر من ${ar(a)} وأصغر من ${ar(a + 2)}. من أنا؟`, a + 1, near(a + 1, [a + 2, a]), `بعد ${ar(a)} مباشرة يأتي ${ar(a + 1)}.`, ['أنا أكبر من', ar(a), 'وأصغر من', ar(a + 2), 'من أنا؟']); } },
    { after: 'أصدقاء العشرة', from: 0, make: () => { const a = int(1, 9); return S('أي اثنين مجموعهم ١٠؟', `${ar(a)} و ${ar(10 - a)}`, [`${ar(a)} و ${ar(a === 9 ? 3 : 11 - a)}`, `${ar(Math.min(9, a + 1))} و ${ar(a === 9 ? 2 : 11 - a)}`], `${ar(a)} تحتاج ${ar(10 - a)} لتصبح ١٠.`, ['أي اثنين مجموعهم 10؟']); } },
    { after: 'نجمع معاً', from: 0, make: (h) => { const t = int(5, 10 + Math.round(h * 10)); const a = int(1, t - 1); return Q(ltr(`${ar(a)} + ▢ = ${ar(t)}`), t - a, near(t - a, [t - a + 1, t]), `نبدأ من ${ar(a)} ونعدّ حتى ${ar(t)}: ${ar(t - a)}.`, [ar(a), 'زائد كام', 'يساوي', ar(t)]); } },
    { after: 'جمع بالأعداد', from: 0.25, make: (h) => { const m = 4 + Math.round(h * 4); const a = int(1, m); const b = int(1, m); const c = int(1, m); return Q(ltr(`${ar(a)} + ${ar(b)} + ${ar(c)} = ؟`), a + b + c, near(a + b + c, [a + b, a + b + c - 1]), `${ar(a)} و ${ar(b)} يساوي ${ar(a + b)}، ومعهم ${ar(c)}.`, [ar(a), 'زائد', ar(b), 'زائد', ar(c), 'يساوي كام؟']); } },
    { after: 'كم الباقي؟', from: 0.2, make: () => { const a = int(5, 10); const b = int(2, a - 2); return Q(`مع علي ${ar(a)} تفاحات. أكل ${ar(b)}. كم بقي؟`, a - b, near(a - b, [a, a - b + 1]), `نشيل ${ar(b)} من ${ar(a)}: يبقى ${ar(a - b)}.`, ['مع علي', ar(a), 'تفاحات. أكل منهم', ar(b), 'كام الباقي؟']); } },
    { after: 'كم الباقي؟', from: 0.35, make: () => { const a = int(3, 9); const b = int(2, 6); return Q(`في العش ${ar(a)} عصافير. جاء ${ar(b)} معهم. كم الكل؟`, a + b, near(a + b, [a + b - 1, a]), `نعدّ ${ar(b)} بعد ${ar(a)}: ${ar(a + b)}.`, ['في العش', ar(a), 'عصافير. جاء معهم', ar(b), 'كام الكل؟']); } },
    { after: 'الفرق: كم يزيد؟', from: 0.4, make: () => { const b = int(2, 8); const d = int(2, 6); return Q(`معك ${ar(b + d)} ومع صديقك ${ar(b)}. كم تزيد عنه؟`, d, near(d, [d + 1, b]), `من ${ar(b)} إلى ${ar(b + d)} نعدّ ${ar(d)}.`, ['معك', ar(b + d), 'ومع صديقك', ar(b), 'كام تزيد عنه؟']); } },
    { after: 'العشرات والآحاد', from: 0.45, make: () => { const t = int(2, 9); const o = int(1, 9); return Q(`${ar(t)} عشرات و ${ar(o)} آحاد. ما العدد؟`, t * 10 + o, near(t * 10 + o, [t === o ? t * 10 : o * 10 + t, t + o]), `${ar(t)} عشرات يعني ${ar(t * 10)}، ومعها ${ar(o)}.`, [ar(t), 'عشرات و', ar(o), 'آحاد. ما العدد؟']); } },
    { after: 'الأنماط', from: 0.5, make: (h) => { const s = one(h > 0.8 ? [2, 5, 10, 3] : [2, 5, 10]); const a = s * int(1, 4); return Q(ltr(`${ar(a)} ، ${ar(a + s)} ، ${ar(a + 2 * s)} ، ▢`), a + 3 * s, near(a + 3 * s, [a + 2 * s + 1, a + 4 * s]), `كل مرة نزيد ${ar(s)}.`, [ar(a), ar(a + s), ar(a + 2 * s), 'ماذا بعد؟']); } },
    { after: 'جمع بالأعداد', from: 0.55, make: () => { const a = int(2, 6); const b = int(3, 6); const c = int(2, a + b - 2); return Q(ltr(`${ar(a)} + ${ar(b)} = ${ar(c)} + ▢`), a + b - c, near(a + b - c, [a + b, a + b - c + 1]), `الناحيتان مثل الميزان: ${ar(a + b)} هنا و ${ar(a + b)} هناك.`, [ar(a), 'زائد', ar(b), 'يساوي', ar(c), 'زائد كام']); } },
    { after: 'كم الباقي؟', from: 0.6, make: () => { const a = int(3, 8); const b = int(2, 8); const s = a + b; return S('أي جملة صح؟', ltr(`${ar(a)} + ${ar(b)} = ${ar(s)}`), [ltr(`${ar(a)} + ${ar(b)} = ${ar(s + 1)}`), ltr(`${ar(s)} − ${ar(a)} = ${ar(b + 2)}`)], `${ar(a)} و ${ar(b)} يساوي ${ar(s)}.`, ['أي جملة صح؟']); } }
  ];
  const e = (p, r, w, why) => Q(p, r, w, why, null, en); const T = (p, r, w, why) => S(p, r, w, why, null);
  const G4A = [
    { after: 'تغيير القيم المكانية', from: 0, make: () => { const a = int(12, 98); return e(`كم مرة ${en(a * 10)} تساوي ${en(a)}؟`, 10, [100, 1], 'خطوة واحدة لليسار تعني ضرب في 10.'); } },
    { after: 'مقارنة الأعداد الكبيرة', from: 0, make: () => { const a = int(300, 900) * 1000 + int(100, 999); return S('ما أكبر عدد؟', en(a + 9000), [en(a), en(a + 900)], 'نقارن من اليسار: أول خانة مختلفة هي التي تقرر.'); } },
    { after: 'قواعد التقريب', from: 0.1, make: () => { const a = int(1100, 9800); const u = one([10, 100, 1000]); const r = Math.round(a / u) * u; return e(`قرّب ${en(a)} لأقرب ${en(u)}.`, r, near(r, [r + u, r - u]), 'ننظر إلى الرقم الذي على اليمين: 5 أو أكثر نزيد، وأقل من 5 نترك.'); } },
    { after: 'الطرح مع إعادة التسمية', from: 0.15, make: () => { const a = int(2001, 9000); const b = int(500, a - 500); return e(ltr(`${en(a)} − ▢ = ${en(a - b)}`), b, near(b, [b + 100, b - 10]), `نطرح: ${ltr(`${en(a)} − ${en(a - b)} = ${en(b)}`)}.`); } },
    { after: 'حل مسائل كلامية', from: 0.25, make: () => { const a = int(20, 60); const b = int(3, 9); const c = int(5, 18); return e(`في المكتبة ${a} كتاباً. جاء ${b * 10} كتاباً، ثم خرج ${c}. كم بقي؟`, a + b * 10 - c, near(a + b * 10 - c, [a + b * 10, a + b * 10 + c]), 'نجمع ما جاء، ثم نطرح ما خرج.'); } },
    { after: 'إيجاد المحيط', from: 0.35, make: () => { const a = int(4, 15); const b = int(2, 9); return e(`مستطيل طوله ${a} سم وعرضه ${b} سم. ما محيطه بالسنتيمتر؟`, 2 * (a + b), near(2 * (a + b), [a * b, a + b]), 'المحيط هو المشي حول الشكل كله: طول وعرض مرتين.'); } },
    { after: 'أبعاد مجهولة', from: 0.4, make: () => { const a = int(3, 12); const b = int(3, 9); return e(`مساحة مستطيل ${a * b} سم مربع وعرضه ${b} سم. ما طوله؟`, a, near(a, [a + b, a * b - b]), `ما العدد الذي نضربه في ${b} فيعطي ${a * b}؟`); } },
    { after: 'تكوين معادلات للمقارنة', from: 0.45, make: () => { const a = int(4, 12); const n = int(3, 8); return e(`مع سارة ${a} جنيهاً، ومع عمر ${n} أمثالها. كم مع عمر؟`, a * n, near(a * n, [a + n, a * (n - 1)]), `${n} أمثال يعني نضرب في ${n}.`); } },
    { after: 'تحديد عوامل', from: 0.55, make: () => { const n = one([12, 18, 20, 24, 28, 30, 36]); const no = [5, 7, 8, 9, 11].filter((x) => n % x); const yes = [2, 3, 4, 6].filter((x) => n % x === 0); const w = one(no); const y = window.EduUI.shuffle(yes).slice(0, 2); return e(`أي عدد ليس من عوامل ${n}؟`, w, y, `${n} لا تنقسم على ${w} من غير باقي.`); } },
    { after: 'العامل المشترك', from: 0.6, make: () => { const g = int(2, 9); const a = g * 2; const b = g * 3; return e(`ما العامل المشترك الأكبر للعددين ${a} و ${b}؟`, gcd(a, b), near(gcd(a, b), [g * 6, 1]), `أكبر عدد يقسم الاثنين هو ${g}.`); } },
    { after: 'المضاعفات المشتركة', from: 0.65, make: () => { const [a, b] = one([[3, 4], [4, 6], [2, 5], [6, 9], [3, 5]]); const l = a * b / gcd(a, b); return e(`ما أول مضاعف مشترك للعددين ${a} و ${b}؟`, l, near(l, [l * 2, a + b]), `نعدّ بمضاعفات ${b} حتى نجد عدداً ينقسم على ${a}.`); } },
    { after: 'الضرب في عدد مكون من رقم واحد', from: 0.72, make: () => { const a = int(23, 89); const b = int(3, 9); return e(ltr(`${a} × ${b} = ؟`), a * b, near(a * b, [a * b + b, a * b - 10]), `نضرب العشرات ثم الآحاد: ${ltr(`${a - a % 10} × ${b}`)} و ${ltr(`${a % 10} × ${b}`)}.`); } },
    { after: 'استكشاف باقي القسمة', from: 0.78, make: () => { const b = int(4, 9); const q = int(5, 12); const r = int(1, b - 1); return e(`${b * q + r} طفلاً، كل قارب يحمل ${b}. كم قارباً نحتاج؟`, q + 1, near(q + 1, [q, r]), `${q} قوارب كاملة ويبقى ${r}، فنحتاج قارباً آخر.`); } },
    { after: 'ترتيب إجراء العمليات', from: 0.85, make: () => { const a = int(3, 12); const b = int(2, 9); const c = int(2, 9); return e(ltr(`${a} + ${b} × ${c} = ؟`), a + b * c, near(a + b * c, [(a + b) * c, a + b + c]), 'الضرب قبل الجمع.'); } }
  ];
  const fr = (a, b) => `${a}/${b}`;
  const G4B = [
    { after: 'تحليل الكسور', from: 0, make: () => { const d = int(5, 12); const a = int(1, d - 3); const b = int(1, d - a - 1); return T(ltr(`${fr(a, d)} + ${fr(b, d)} = ؟`), fr(a + b, d), [fr(a + b, d * 2), fr(a + b + 1, d)], 'المقام يبقى كما هو، ونجمع البسطين فقط.'); } },
    { after: 'مقارنة الكسور متحدة', from: 0.1, make: () => { const [a, b, c] = one([[3, 5, 8], [4, 6, 9], [2, 7, 10]]); return T('ما أكبر كسر؟', fr(1, a), [fr(1, b), fr(1, c)], 'كلما قلّ عدد الأجزاء كبر الجزء الواحد.'); } },
    { after: 'كسور متكافئة باستخدام الضرب', from: 0.25, make: () => { const d = int(3, 8); const a = int(1, d - 1); const k = int(2, 5); return e(`${ltr(`${fr(a, d)} = ▢/${d * k}`)}`, a * k, near(a * k, [a + k, a * k + 1]), `ضربنا المقام في ${k}، فنضرب البسط في ${k}.`); } },
    { after: 'القيمة المكانية', from: 0.4, make: () => { const a = int(1, 9); const b = int(1, 9); return T(`${a} أعشار و ${b} أجزاء من مائة. ما العدد؟`, `0.${a}${b}`, [`${a}.${b}`, `0.0${a}`], 'الأعشار أول خانة بعد العلامة، والأجزاء من مائة بعدها.'); } },
    { after: 'مقارنة الكسور العشرية', from: 0.5, make: () => { const a = int(3, 9); return T('ما أكبر عدد؟', `0.${a}`, [`0.${a - 1}9`, `0.0${a}`], `نقارن الأعشار أولاً: ${a} أعشار هي الأكبر.`); } },
    { after: 'جمع كسرين مقامهما 10 أو 100 بالتحويل', from: 0.6, make: () => { const a = int(1, 5); const b = int(11, 39); return T(ltr(`${fr(a, 10)} + ${fr(b, 100)} = ؟`), fr(a * 10 + b, 100), [fr(a + b, 110), fr(a + b, 100)], `${ltr(fr(a, 10))} تساوي ${ltr(fr(a * 10, 100))}.`); } },
    { after: 'تصنيف الزوايا', from: 0.75, make: () => { const [n, k] = one([[int(20, 80), 'حادة'], [int(100, 170), 'منفرجة'], [90, 'قائمة']]); return T(`زاوية قياسها ${n} درجة. ما نوعها؟`, k, ['حادة', 'منفرجة', 'قائمة'].filter((x) => x !== k), 'القائمة 90 درجة. الأصغر حادة والأكبر منفرجة.'); } },
    { after: 'كسر من كمية', from: 0.9, make: () => { const d = int(3, 8); const a = int(1, d - 1); const k = int(2, 9); return e(`كم ${ltr(fr(a, d))} من ${d * k}؟`, a * k, near(a * k, [k, d * k - a]), `نقسم على ${d} ثم نأخذ ${a} أجزاء.`); } }
  ];
  const BANK = { G1_MA_T1: G1, G4_MA_T1: G4A, G4_MA_T2: G4B };
  window.KeepersMore = {
    BANK,
    /** `titles` are the lessons up to and including this stage. Newer and harder kinds come up more often. */
    make(mod, titles, hard, n) {
      const open = (BANK[mod] || []).filter((k) => k.from <= hard + 0.02 && titles.some((t) => t.includes(k.after))); const out = []; const seen = new Set(); let k = 0;
      while (open.length && out.length < n && k++ < n * 12) { const g = open[Math.max(int(0, open.length - 1), int(0, open.length - 1))]; const q = g.make(Math.min(1, hard)); if (seen.has(q.prompt) || new Set(q.options).size < 3) continue; seen.add(q.prompt); q.id = `more:${q.prompt}`; out.push(q); }
      return out;
    }
  };
})();
