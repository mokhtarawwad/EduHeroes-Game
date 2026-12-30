/**
 * EduHeroes Content Gate (content_gate.js)
 *
 * Runs before QuestionDB. The question bank (data/challenges_bundle.js) is never edited
 * and nothing is deleted from it; this file only decides which items a child may see.
 *
 * It does three things:
 *   1. Blocks items that cannot be answered (OCR noise, vague templates, wrong keys,
 *      missing figures, two correct answers, far above the grade level, duplicates).
 *   2. Makes small mechanical repairs (duplicate options, letter tiles, stale hints).
 *   3. Filters matching/memory pairs so both sides really belong together.
 *
 * Passing this gate does NOT mean the item was checked against the textbook by a person.
 * Works in the browser (window.ContentGate) and in Node (module.exports).
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ContentGate = api;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  // ---------- helpers ----------
  const DIACRITICS = /[\u064B-\u065F\u0670\u0640]/g;
  const strip = (s) => String(s === undefined || s === null ? '' : s).replace(DIACRITICS, '').trim();
  const idOf = (q) => q.question_id || q.challenge_id || '';
  const mechOf = (q) => String(q.mechanic_type || q.question_type || '').toLowerCase();
  const nums = (s) => (String(s).match(/\d+(?:\.\d+)?/g) || []).map(Number);
  const same = (a, b) => Math.abs(a - b) < 1e-9;
  const gradeOf = (q, moduleKey) => {
    const g = String(q.grade_id || moduleKey || '').toLowerCase();
    return (g.includes('04') || g.includes('g4')) ? 'G4' : 'G1';
  };

  // Modules made from scanned external books: words there are often OCR noise.
  const EXTERNAL = /SELAH|EMTEHAN|ALBAHER|BEDAYA/;

  // Real, child-appropriate words found in the external modules (reviewed by reading the full list).
  const EXTERNAL_WORDS = new Set((
    'meet number funny people family follow park flower river book circle market bad model english love repeat animals ' +
    'message draw welcome trace picture teacher choose grass parents nose horse word cat count polar capital city natural ' +
    'three fourth places reading writing buyer one five answer match true present learn think prepare poster below ' +
    'billion leaflet story title notice name'
  ).split(' '));
  const EXTERNAL_WORDS_AR = new Set((
    'يصرف الصداقة نشاط اللغة كيف الوطن الكتابة الدرس علامة الوان العلوم الطبيعة لاحظ الدراجة قارات النتائج الموارد ' +
    'وثيقة حرف المتحف الرموز الفكرة قرا الصف'
  ).split(' '));

  // Countable singular nouns for which "It is a X" is a correct sentence.
  const NOUNS = new Set((
    'bag|nose|hat|pencil|cake|candle|flag|piano|dog|bedroom|table|key|teacher|window|jacket|bicycle|beach|map|' +
    'chicken|crocodile|steppe eagle|seed|plant cell|pear|house|rock|van|plumber|hero|city|backpack|saw|bride|' +
    'stranger|bus|helmet|train'
  ).split('|'));

  const plain = (s) => strip(s).replace(/[أإآ]/g, 'ا').toLowerCase();

  // ---------- pair rules ----------
  const VAGUE_RIGHT = new RegExp([
    'مفردات', 'تطبيق قاعدة', 'التحليل الدلالي', 'مغزى', 'سياق', 'الضبط والتشكيل', 'جملة لغوية', 'تعبير بلاغي',
    'تعبير لغوي', 'جملة تطبيقية', 'الفكرة الرئيسية للدرس', 'كلمة وظاهرة', 'مفهوم حسابي', 'مفهوم عددي',
    'مفهوم وتطبيق', 'معلم وموقع', 'قيمة وسلوك', 'فهم أفكار', 'تطبيق نحوي', 'الكلمة المستهدفة', 'تكوين الكلمات',
    'نطق سليم', 'قراءة وفهم', 'Key ?word', 'Vocabulary', 'Key Phrase', 'Language Concept', 'Practice', 'Concept'
  ].join('|'), 'i');

  /** True when a pair is meaningful and, for maths, arithmetically right. */
  const EMPTY_RIGHT = /تطبيق لغوي|قاعدة نحوية|التقييم اللغوي|تعبير جمالي|فكرة النشيد|Lesson focus|قيمة عددية مطلوبة|مجموعة من \d+ عنا?صر|➖ 0/;
  function validPair(pair) {
    if (pair && EMPTY_RIGHT.test(String(pair.right))) return false; // a label, not something to learn
    if (!pair) return false;
    const l = String(pair.left || '').trim();
    const r = String(pair.right || '').trim();
    if (!l || !r || l === r) return false;
    if (/[\u200e\u200f]/.test(l + r)) return false;              // OCR direction marks
    if (VAGUE_RIGHT.test(r)) return false;
    if (/^(It is a|They are|I can see|No) /i.test(l)) return false;
    if (/[?؟]{2}|undefined|null|NaN/.test(l + r)) return false;

    // Place-value pairs in the dictionary are wrong ("place value of 1000 => tens of thousands").
    if (/القيمة المكانية/.test(l)) return false;

    let m;
    if (/الصيغة الممتدة/.test(l)) {
      const n = nums(l.replace(/,/g, ''));
      const parts = nums(r.replace(/,/g, ''));
      // An expanded form also needs each part to be a single place value.
      return n.length === 1 && parts.length >= 2 &&
        same(parts.reduce((a, b) => a + b, 0), n[0]) &&
        parts.every((p) => /^[1-9]0*$/.test(String(p)));
    }
    if (/لأقرب عشرة/.test(l)) {
      const n = nums(l.replace(/,/g, ''))[0];
      return same(Math.round(n / 10) * 10, nums(r.replace(/,/g, ''))[0]);
    }
    if ((m = l.match(/^مكونات \((\d+)\)$/))) {
      const p = nums(r);
      return p.length === 2 && same(p[0] + p[1], Number(m[1]));
    }
    if ((m = l.match(/^العدد التالي لـ \((\d+)\)$/))) return same(nums(r)[0], Number(m[1]) + 1);
    if ((m = l.match(/^العدد \((\d+)\)$/))) return nums(r).includes(Number(m[1]));
    if ((m = l.match(/محيط مربع.*?(\d+(?:\.\d+)?)/))) return same(nums(r)[0], Number(m[1]) * 4);
    if ((m = l.match(/مساحة مربع.*?(\d+(?:\.\d+)?)/))) return same(nums(r)[0], m[1] * m[1]);
    if ((m = l.match(/^(\d+) ([×÷+-]) (\d+)$/)) && /^\d/.test(r)) {
      const v = { '×': m[1] * m[3], '÷': m[1] / m[3], '+': Number(m[1]) + Number(m[3]), '-': m[1] - m[3] }[m[2]];
      return same(v, nums(r.replace(/,/g, ''))[0]);
    }
    if (/الكسر الاعتيادي/.test(l)) { const f = nums(r); return f.length >= 2 && f[0] < f[1]; }
    if (/كسر غير حقيقي/.test(l)) { const f = nums(r); return f.length >= 2 && f[0] >= f[1]; }
    return true;
  }

  /** Valid pairs only; no repeated left or right side, so every card has exactly one partner. */
  function cleanPairs(list) {
    const out = [];
    const lefts = new Set();
    const rights = new Set();
    (Array.isArray(list) ? list : []).forEach((p) => {
      if (!validPair(p)) return;
      const left = String(p.left).trim();
      // "📚 كـتـاب (Book)" paired with "Book" gives the match away, so the echo is removed.
      const right = String(p.right).replace(/\u0640/g, '')
        .replace(/\s*\(([A-Za-z ]+)\)\s*$/, (all, w) => (w.toLowerCase() === left.toLowerCase() || w === 'Greeting') ? '' : all)
        .trim();
      const l = plain(left) || left; // a card may carry only pictures
      const r = plain(right) || right;
      if (lefts.has(l) || rights.has(r) || lefts.has(r) || rights.has(l)) return;
      lefts.add(l); rights.add(r);
      out.push({ left, right });
    });
    return out;
  }

  // ---------- maths verification ----------
  /** Recomputes the answer of generated maths items. null = not a type we can compute. */
  function recompute(q) {
    const p = String(q.prompt || '');
    const mech = mechOf(q);
    const ans = nums(String(q.correct_answer).replace(/,/g, ''))[0];
    let m;
    if (/كفة الميزان تحتوي على الرقم/.test(p)) {
      const n = nums(p.replace(/,/g, ''));
      return same(n[1] - n[0], ans);
    }
    if (mech === 'torque_seesaw_balance') {
      const a = nums(String(q.correct_answer));
      if ((m = p.match(/كتلة (\d+) كجم عند العلامة (\d+)/))) return same(m[1] * m[2], a[0] * a[1]);
      if ((m = p.match(/ثقل قدره (\d+) كجم على بعد (\d+)/))) return same(m[1] * m[2], a[0] * a[1]);
      if ((m = p.match(/\((\d+) كجم\) عند مسافة \((\d+) م\).*مسافة \((\d+) م\)/))) return same(m[1] * m[2], a[0] * m[3]);
    }
    if (mech === 'gear_ratio_machine') {
      if ((m = p.replace(/#\d+/, '').match(/(\d+)\)? سن.*?\(?(\d+)\)? دورة\/دقيقة.*?(\d+)\)? سن/))) {
        return Math.abs(m[1] * m[2] / m[3] - ans) < 0.06;
      }
    }
    if (mech === 'bar_model_bridge') {
      if ((m = p.match(/طول الجسر الكامل (\d+).*طوله (\d+)/))) return same(m[1] - m[2], ans);
      if ((m = p.match(/\((\d+)\/(\d+)\)/))) return q.correct_answer === `${m[2] - m[1]}/${m[2]}`;
    }
    if (mech === 'function_machine_io') {
      if ((m = p.match(/\(\+ (\d+)\).*العدد (\d+)/))) return same(Number(m[1]) + Number(m[2]), ans);
      if ((m = p.match(/اضرب في (\d+) ثم أضف (\d+).*س = (\d+)/))) return same(m[1] * m[3] + Number(m[2]), ans);
    }
    if (mech.includes('pattern')) {
      const s = nums((p.match(/(\d+(?:, ?\d+){3,})/) || [''])[0]);
      if (s.length >= 4) {
        const d = s[1] - s[0];
        if (s.every((v, i) => !i || same(v - s[i - 1], d))) return same(s[s.length - 1] + d, ans);
        const r = s[1] / s[0];
        if (s.every((v, i) => !i || same(v / s[i - 1], r))) return same(s[s.length - 1] * r, ans);
        return false;
      }
    }
    if ((m = p.match(/حلل العدد المركب \((\d+)\)/))) {
      const f = nums(q.correct_answer);
      const prime = (n) => { for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return n > 1; };
      return f.every(prime) && same(f.reduce((a, b) => a * b, 1), Number(m[1]));
    }
    return null;
  }

  // ---------- per-item check ----------
  // Removed after reading every playable item one by one (2026-12-28).
  const REVIEWED_OUT = [
    [/^G1_MA_T1_L01_Q03$/, 'unrelated_to_lesson'],
    [/^G4_AR_T2_L01_Q02$/, 'duplicate'],
    [/^G4_MA_T2_U11_L01_Q03$/, 'two_correct_answers'],
    [/^G4_MA_T2_U12_L07_Q03$/, 'two_correct_answers'], // an equilateral triangle is also isosceles
    [/^ADV_P4_(062|063|067|068|142|143|146|147|148|18[1-5]|22[1-5])_G1_/, 'above_grade_level'],
    [/^ADV_P4_061_/, 'missing_figure'],
    [/^ADV_P4_(109|110|111|156|157)_/, 'duplicate'],
    [/^ADV_P4_(13[3-9]|140)_/, 'repeated_drill'],
    [/^ADV_P4_213_/, 'wrong_answer_key'], // renewable energy is not "electricity"
    [/^ADV_P4_(231|234|235|236|238)_/, 'above_grade_level']
  ];
  const PEOPLE = /^(teacher|plumber|hero|bride|stranger|doctor|farmer|friend|king|dentist)$/i;
  const LOOSE_ORDER = /clean sustainable|renewable clean|bridges and high|precious natural/i;

  /** Correct on paper but of no use to the child, or wrong in a way only reading reveals. */
  function reviewed(q, moduleKey, p, ans, mech, grade) {
    const hit = REVIEWED_OUT.find(([re]) => re.test(idOf(q)));
    if (hit) return hit[1];
    if (/ادمج المكعبات لتكوين العدد|كوّن القيمة العددية المستهدفة/.test(p)) return 'answer_in_prompt';
    if (/mirror|gear/.test(mech)) return 'above_grade_level';
    if (/^G4_SELAH_MA/.test(moduleKey) && /كفة الميزان/.test(p)) return 'below_grade_level';
    if (/^شريط الجسر يمثل وحدة كاملة/.test(p)) return 'duplicate';
    if (/الأُسْطُرْلاَبِيَّ/.test(ans)) return 'wrong_answer_key';
    if (LOOSE_ORDER.test(ans)) return 'two_correct_answers';
    const en = ans.match(/^It is an? (.+)$/i);
    if (en && PEOPLE.test(en[1])) return 'ungrammatical_or_ambiguous_sentence';
    if (mech === 'alphablocks_tile_fusion') {
      if (EXTERNAL.test(moduleKey)) return 'random_book_word';
      if (strip(ans).length <= 2 || /[\u064B-\u064D]/.test(ans)) return 'spelling_of_no_use';
    }
    return null;
  }

  /** Returns a block reason, or null when the item may be shown. */
  function check(q, moduleKey) {
    const p = String(q.prompt || '');
    const mech = mechOf(q);
    const ans = String(q.correct_answer === undefined ? '' : q.correct_answer).trim();
    const grade = gradeOf(q, moduleKey);
    const external = EXTERNAL.test(moduleKey);
    const spelling = mech === 'alphablocks_tile_fusion';

    if (!p || !ans) return 'missing_prompt_or_answer';

    // Vague templates: the question never says what is being asked.
    if (/ما هو المصطلح الصحيح المرتبط بدرس صفحة/.test(p) || /ما الكلمة المناسبة لدرس/.test(p) ||
        /What is the correct word from the lesson/i.test(p)) return 'unanswerable_template';
    if (/^من تدريبات /.test(p)) return 'ocr_fragment';
    if (/حل المسألة الحسابية من درس \(\)/.test(p)) return 'unanswerable_template';
    if (/[\u200e\u200f\uFB50-\uFDF9\uFDFB-\uFDFF\uFE70-\uFEFF]/.test(ans)) return 'ocr_noise_word';

    if (spelling && !/حل لغز/.test(p)) {
      if (/_MA_/.test(moduleKey)) return 'spelling_in_math_module';
      if (/[^A-Za-z\u0600-\u06FF]/.test(ans)) return 'not_a_single_word';
      if (external && !(EXTERNAL_WORDS.has(ans.toLowerCase()) || EXTERNAL_WORDS_AR.has(plain(ans)))) return 'ocr_noise_word';
    }

    // "هذا كتاب مفيد" pattern filled with verbs, pronouns, prepositions.
    if (/^هذا .+ مفيد$/.test(strip(ans))) return 'nonsense_sentence';

    // English "It is a X" template.
    const en = ans.match(/^It is an? (.+)$/i);
    if (/correct sentence structure for/i.test(p) || /Arrange the word stones to form/i.test(p)) {
      if (!en || !NOUNS.has(en[1].toLowerCase())) return 'ungrammatical_or_ambiguous_sentence';
    }

    // Grade 4 "build the number 1000 / balance 1000 with 1000": the prompt already shows the answer.
    if (grade === 'G4' && /^G4_MA_/.test(moduleKey) && /_Q0[12]$/.test(idOf(q))) return 'answer_in_prompt';

    if (/^ADV/.test(moduleKey)) {
      if (/المعروضة في الشاشة|الموضحة|النجمة الذهبية/.test(p)) return 'missing_figure';
      if (mech.includes('mirror') && !/قانون الانعكاس/.test(p)) return 'missing_figure';
      if (/لا يمكن أن تكون وجهاً لمتوازي/.test(p)) return 'two_correct_answers';
      if (/اسم مجرور بالكسرة لأنه مفرد/.test(p)) return 'two_correct_answers';
      if (/ما نوع التحويل الهندسي الحادث/.test(p)) return 'answer_in_prompt';
      if (mech.includes('gear') && !Number.isInteger(nums(ans)[0])) return 'above_grade_level';
      if (grade === 'G1') {
        if (/torque|gear|mirror|prime|spatial/.test(mech)) return 'above_grade_level';
        if (/\d\/\d/.test(ans) || /المسحورة|حواف/.test(p)) return 'above_grade_level';
        if (mech === 'duolingo_word_bank' && ans.split(/\s+/).length > 5) return 'above_grade_level';
        if (mech.includes('pattern')) {
          const s = nums((p.match(/(\d+(?:, ?\d+){3,})/) || [''])[0]);
          if (s.length > 1 && s[1] - s[0] > 5) return 'above_grade_level';
        }
      }
    }

    if (recompute(q) === false) return 'wrong_answer_key';
    return reviewed(q, moduleKey, p, ans, mech, grade);
  }

  // ---------- repairs ----------
  /** Returns a repaired copy. The raw item is never changed. */
  function repair(raw, moduleKey) {
    const q = Object.assign({}, raw);
    const notes = [];
    const ans = String(q.correct_answer).trim();
    const mech = mechOf(q);
    const payload = Object.assign({}, q.interactive_payload || {});
    let options = (Array.isArray(q.options) ? q.options : []).map((o) => String(o).trim()).filter(Boolean);

    // Text noise: running numbers like "#144", a known typo, and a leaked answer after the colon.
    let prompt = String(q.prompt)
      .replace(/\s*\(تحدي المغامرة رقم #\d+\)/g, '')
      .replace(/\s*(?:اللغز |في التحدي )?#\d+/g, '')
      .replace(/ لتحقيق الاتزان من [^.]*\(20\d\d\)\./g, ' لتحقيق الاتزان.')
      .replace(/وععلامته/g, 'وعلامته')
      .replace(/درس صفحة/g, 'صفحة');
    const leak = prompt.match(/^(قفل البوابة يتطلب: [^:]+): (.+?)\. اختر/);
    if (leak && leak[2] === ans) {
      prompt = `${leak[1]}. اختر الحجر المناسب لفتحه.`;
      notes.push('answer_removed_from_prompt');
    }
    if (prompt !== q.prompt) { q.prompt = prompt; notes.push('prompt_cleaned'); }

    // Lesson names in front of the question only make it longer to read.
    const short = q.prompt
      .replace(/^تحدي (?:الفهم والتطبيق من|درس) \(.*?\)+: /, '')
      .replace(/^(?:تحدي الهندسة الفضائية ثلاثية الأبعاد|لغز تحليل الأعداد|تحدي كشف النمط والشيفرة السحرية): /, '')
      .replace(/^Listen to the scientific term pronunciation\. /, '');
    if (short !== q.prompt) { q.prompt = short; notes.push('prompt_shortened'); }
    if (/^في ميزان (?:الرياضيات الذكي|الأبطال)/.test(q.prompt)) {
      q.prompt = `اجمع أوزاناً لتصل إلى ${ans} وتتزن الكفتان.`;
      notes.push('prompt_shortened');
    }
    // Asked as a choice, these show their own answer. On the balance the child has to work it out.
    if (/seesaw|balance|torque/.test(mech) && !/كم يجب أن تضيف/.test(q.prompt)) q._balanceOnly = true;

    // Floating-point noise such as 14.600000000000001.
    options = options.map((o) => o.replace(/\d+\.\d{6,}/g, (n) => String(Math.round(Number(n) * 10) / 10)));

    const en = ans.match(/^It is an? (.+)$/i);
    if (en && /sentence structure for|Arrange the word stones/i.test(raw.prompt)) {
      q.prompt = `Make the correct sentence about ONE ${en[1]}:`;
      options = options.filter((o) => !/(?:[^aeiou\s]ys|chs|shs|ss|xs)$/i.test(o));
      notes.push('prompt_made_answerable');
    }

    if (mech === 'alphablocks_tile_fusion' && /البلاطات الصوتية/.test(raw.prompt)) {
      q.prompt = /[A-Za-z]/.test(ans) ? `Spell the word: "${ans}"` : `رتّب الحروف لتكوين كلمة: "${ans}"`;
      notes.push('prompt_shortened');
    }
    if (/^Listen to the spoken pronunciation\. /.test(q.prompt)) {
      q.prompt = q.prompt.replace(/^Listen to the spoken pronunciation\. /, '');
      notes.push('prompt_cleaned');
    }

    if (mech === 'alphablocks_tile_fusion') {
      const letters = Array.from(strip(ans));
      if (strip(options.join('')) !== letters.join('')) notes.push('letter_tiles_rebuilt');
      q._letters = letters;
      options = letters;
      payload.letter_tiles = letters;
    } else {
      const seq = Array.isArray(payload.ordered_sequence) ? payload.ordered_sequence.map(String) : null;
      const isWordBank = mech === 'duolingo_word_bank';
      if (seq && seq.length > 1) {
        q._sequence = seq;
      } else if (isWordBank) {
        // Some items lacked words needed for the sentence; the tiles always come from the sentence.
        q._sequence = ans.split(/\s+/);
        const missing = q._sequence.some((w) => !options.includes(w));
        if (missing) notes.push('word_tiles_rebuilt');
        options = q._sequence.slice();
      }
      const unique = [...new Set(options)];
      if (unique.length !== options.length && !isWordBank) notes.push('duplicate_options_removed');
      if (!isWordBank) options = unique;
    }
    // Word order: the sentence is never shown, and the first word is given because Arabic allows two orders.
    if (mech === 'duolingo_word_bank' || /بتكوين جملة تامة/.test(raw.prompt)) {
      const first = (q._sequence || [])[0];
      if (first) {
        q.prompt = /[A-Za-z]/.test(ans) ? `Put the words in order. Start with "${first}".` : `رتّب الكلمات لتكوين جملة مفيدة. ابدأ بكلمة «${first}».`;
        notes.push('prompt_shortened');
      }
    }
    q.options = options;
    q.interactive_payload = payload;

    // Hints and feedback written for another item are worse than none.
    const hints = Array.isArray(q.khan_scaffolded_hints) ? q.khan_scaffolded_hints : [];
    const untrusted = /^G[14]_MA_T\d$/.test(moduleKey) && !/_Q03$/.test(idOf(raw)) || /^G4_MA_T\d$/.test(moduleKey);
    const last = hints.length ? strip(hints[hints.length - 1]) : '';
    if (!q._pack && (untrusted || !hints.length || !last.includes(strip(ans).split(', ')[0]))) {
      if (hints.length) notes.push('stale_hints_dropped');
      q.khan_scaffolded_hints = [];
      q.explanation_feedback = '';
    }
    if (notes.length) q._repairs = notes;
    return q;
  }

  // ---------- whole bank ----------
  /**
   * @param {object} bundle  window.CHALLENGES_BUNDLE
   * @param {object} [pairDict] lesson_id -> pairs. Lessons whose questions are all blocked but
   *                            which own 3+ valid pairs keep one matching/memory activity.
   * @returns {{accepted:Object<string,object[]>, blocked:object[], repaired:number, total:number}}
   */
  function process(bundle, pairDict) {
    const accepted = {};
    const blocked = [];
    let repaired = 0;
    let total = 0;

    for (const [moduleKey, mod] of Object.entries(bundle || {})) {
      const keep = [];
      const external = EXTERNAL.test(moduleKey) || /^ADV/.test(moduleKey);
      const questions = mod.questions || [];
      total += questions.length;

      // Same prompt with different answers cannot be answered from the prompt.
      const answersByPrompt = new Map();
      questions.forEach((q) => {
        const m = mechOf(q);
        if (m === 'stepping_stones_sequence' || m === 'alphablocks_tile_fusion') return;
        const k = plain(q.prompt);
        if (!answersByPrompt.has(k)) answersByPrompt.set(k, new Set());
        answersByPrompt.get(k).add(String(q.correct_answer).trim());
      });

      const seen = new Set();
      questions.forEach((raw) => {
        let reason = check(raw, moduleKey);
        if (!reason) {
          const variants = answersByPrompt.get(plain(raw.prompt));
          if (variants && variants.size > 1) reason = 'same_prompt_different_answers';
        }
        let q = null;
        if (!reason) {
          q = repair(raw, moduleKey);
          const opts = q._sequence || q._letters || q.options;
          if (!q._sequence && !q._letters) {
            if (!q.options.includes(String(q.correct_answer).trim())) reason = 'answer_not_in_options';
            else if (opts.length < 2) reason = 'too_few_options';
          }
        }
        if (!reason && !raw._pack) {
          const key = [mechOf(raw), plain(raw.correct_answer), external ? plain(q.prompt).replace(/صفحة \d+/g, '') : ''].join('|');
          const lessonHasOne = keep.some((k) => k.lesson_id === raw.lesson_id);
          const repeatable = !external && !lessonHasOne && !/^يساعد المعلم/.test(strip(raw.correct_answer));
          if (seen.has(key) && !repeatable) reason = 'duplicate';
          seen.add(key);
        }
        if (reason) blocked.push({ id: idOf(raw), module: moduleKey, lesson: raw.lesson_id || '', reason, raw });
        else {
          if (q._repairs) repaired++;
          keep.push(q);
        }
      });
      accepted[moduleKey] = keep;
    }

    // Matching-only activities for lessons that would otherwise be empty.
    if (pairDict) {
      const usedSets = new Set();
      const done = new Set();
      blocked.forEach((b) => {
        const lessonKey = `${b.module}|${b.lesson}`;
        if (/^ADV/.test(b.module) || done.has(lessonKey) || accepted[b.module].some((q) => q.lesson_id === b.lesson)) return;
        done.add(lessonKey);
        const pairs = cleanPairs(pairDict[b.lesson]);
        if (pairs.length < 3) return;
        const sig = b.module + '|' + pairs.map((p) => p.left).sort().join('|');
        if (usedSets.has(sig)) return;
        usedSets.add(sig);
        const q = Object.assign({}, b.raw, {
          question_id: `${b.lesson}_PAIRS`, challenge_id: `${b.lesson}_PAIRS`,
          mechanic_type: 'pairs_only', question_type: 'pairs_only', _pairsOnly: true,
          prompt: '', story_hook: '', correct_answer: '', options: [],
          interactive_payload: { pairs }, khan_scaffolded_hints: [], explanation_feedback: ''
        });
        accepted[b.module].push(q);
      });
    }
    return { accepted, blocked, repaired, total };
  }

  return { check, repair, process, validPair, cleanPairs, recompute, strip, plain };
});
