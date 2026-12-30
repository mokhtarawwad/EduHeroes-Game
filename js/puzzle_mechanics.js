/**
 * EduHeroes Interactive Puzzle Mechanics & Khan Academy Scaffolding
 * Numberblocks, Alphablocks, Fairytale Balance, Stepping Stones
 * 100% Offline with Web Audio API Procedural SFX & LocalStorage Persistence
 */

// Procedural Web Audio API SFX (Zero external MP3 dependencies)
const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function playSound(type) {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    if (type === 'snap') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.1);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === 'fanfare') {
      // 3-note celebration chime
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g);
        g.connect(ctx.destination);
        o.type = 'sine';
        o.frequency.setValueAtTime(freq, now + idx * 0.12);
        g.gain.setValueAtTime(0.25, now + idx * 0.12);
        g.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.12 + 0.35);
        o.start(now + idx * 0.12);
        o.stop(now + idx * 0.12 + 0.35);
      });
    } else if (type === 'hint') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(350, now);
      osc.frequency.exponentialRampToValueAtTime(550, now + 0.15);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === 'error') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.2);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.2);
    }
  } catch (e) {
    console.log("Audio synthesis notice:", e);
  }
}

// Current Game State
let currentQuestions = [];
let currentIdx = 0;
let userSelection = null;
let userSequence = [];
let userBlockSum = 0;

function loadModuleData(moduleCode) {
  // Mapping module codes to json paths
  const moduleMap = {
    'g1_ar_t1': '04_Extracted_Curriculum/Grade_01/Arabic/Term_01/grade_01_arabic_t1_questions.json',
    'g1_ar_t2': '04_Extracted_Curriculum/Grade_01/Arabic/Term_02/grade_01_arabic_t2_questions.json',
    'g1_en_t1': '04_Extracted_Curriculum/Grade_01/English/Term_01/grade_01_english_t1_questions.json',
    'g1_en_t2': '04_Extracted_Curriculum/Grade_01/English/Term_02/grade_01_english_t2_questions.json',
    'g1_ma_t1': '04_Extracted_Curriculum/Grade_01/Mathematics/Term_01/grade_01_math_t1_questions.json',
    'g1_ma_t2': '04_Extracted_Curriculum/Grade_01/Mathematics/Term_02/grade_01_math_t2_questions.json',
    'g4_ar_t1': '04_Extracted_Curriculum/Grade_04/Arabic/Term_01/grade_04_arabic_t1_questions.json',
    'g4_ar_t2': '04_Extracted_Curriculum/Grade_04/Arabic/Term_02/grade_04_arabic_t2_questions.json',
    'g4_en_t1': '04_Extracted_Curriculum/Grade_04/English/Term_01/grade_04_english_t1_questions.json',
    'g4_en_t2': '04_Extracted_Curriculum/Grade_04/English/Term_02/grade_04_english_t2_questions.json',
    'g4_ma_t1': '04_Extracted_Curriculum/Grade_04/Mathematics/Term_01/grade_04_math_t1_questions.json',
    'g4_ma_t2': '04_Extracted_Curriculum/Grade_04/Mathematics/Term_02/grade_04_math_t2_questions.json'
  };

  const relPath = moduleMap[moduleCode] || moduleMap['g1_ar_t1'];
  // 100% Offline: Load directly from window.EDUHEROES_DATA without any network/fetch call
  if (window.EDUHEROES_DATA) {
    const modKey = (moduleCode || 'g1_ar_t1').toUpperCase();
    const mod = window.EDUHEROES_DATA[modKey] || window.EDUHEROES_DATA['G1_AR_T1'];
    if (mod && mod.questions && mod.questions.length > 0) {
      currentQuestions = mod.questions;
      currentIdx = 0;
      renderCurrentChallenge();
      return;
    }
  }

  // Robust offline default challenge
  currentQuestions = [{
    "question_id": "DEMO_Q01",
    "lesson_id": "L01",
    "term": "Term 1",
    "station_id": "arabic_garden",
    "world_zone": "emerald_swamp_village",
    "story_hook": "في مستنقع الحروف السحري، اسحب بلاطات الحروف لتكوين الكلمة المفتاحية وفتح بوابة القلعة!",
    "prompt": "اسحب وادمج البلاطات الصوتية المضيئة لتكوين كلمة: 'أَمَل'.",
    "options": ["أَ", "مَ", "ل", "س"],
    "correct_answer": "أَمَل",
    "mechanic_type": "alphablocks_tile_fusion",
    "khan_scaffolded_hints": [
      "تلميح 1: ابدأ بالهمزة المفتوحة (أَ).",
      "تلميح 2: الحرف الأوسط هو الميم المفتوحة (مَ).",
      "تلميح 3: الحل النموذجي: أَ + مَ + ل = أَمَل."
    ],
    "explanation_feedback": "ممتاز! دمجت حروف الكلمة بنجاح وأطلقت الألعاب النارية!"
  }];
  currentIdx = 0;
  renderCurrentChallenge();
}

function renderCurrentChallenge() {
  if (!currentQuestions || currentQuestions.length === 0) return;
  const q = currentQuestions[currentIdx % currentQuestions.length];

  userSelection = null;
  userSequence = [];
  userBlockSum = 0;

  // Station & Title
  const stBadge = document.getElementById('challengeStationBadge');
  if (stBadge) stBadge.textContent = q.station_id || 'المحطة التعليمية';

  const titleEl = document.getElementById('challengeTitle');
  if (titleEl) titleEl.textContent = `التحدي ${currentIdx + 1} من ${currentQuestions.length} (${q.bloom_level || 'تطبيق'})`;

  const metaEl = document.getElementById('challengeMeta');
  if (metaEl) metaEl.textContent = `الدرس: ${q.lesson_id} | ص ${q.source_page || 1} | الصعوبة: ${'⭐'.repeat(q.difficulty || 1)}`;

  // Story Hook
  const hookEl = document.getElementById('storyHookText');
  if (hookEl) hookEl.textContent = q.story_hook || 'ساعد البطل في حل اللغز السحري للمتابعة!';

  // Prompt
  const promptEl = document.getElementById('promptText');
  if (promptEl) promptEl.textContent = q.prompt || '';

  // Interactive Playground by Mechanic Type
  const playground = document.getElementById('interactivePlayground');
  playground.innerHTML = '';

  const mech = q.mechanic_type || 'alphablocks_tile_fusion';

  if (mech === 'alphablocks_tile_fusion') {
    renderAlphablocksUI(playground, q);
  } else if (mech === 'numberblocks_merge_split') {
    renderNumberblocksUI(playground, q);
  } else if (mech === 'fairytale_balance_scale') {
    renderBalanceScaleUI(playground, q);
  } else if (mech === 'stepping_stones_sequence') {
    renderSteppingStonesUI(playground, q);
  } else {
    renderGateRunnerUI(playground, q);
  }

  // Khan Scaffolded Hints
  const hints = q.khan_scaffolded_hints || [];
  const hint1 = document.getElementById('hintTier1');
  const hint2 = document.getElementById('hintTier2');
  const hint3 = document.getElementById('hintTier3');
  if (hint1) hint1.textContent = hints[0] || 'لاحظ المعطيات الأساسية في السؤال.';
  if (hint2) hint2.textContent = hints[1] || 'فكّر في الخطوة التالية لتضييق الخيارات.';
  if (hint3) hint3.textContent = hints[2] || 'الحل النموذجي المباشر.';

  // Hide feedback & reset drawer
  const fb = document.getElementById('feedbackAlert');
  if (fb) fb.style.display = 'none';

  const drawer = document.getElementById('khanHintBody');
  if (drawer) drawer.style.display = 'none';
}

function renderAlphablocksUI(container, q) {
  const label = document.createElement('div');
  label.style.fontSize = '12px';
  label.style.color = '#a7f3d0';
  label.textContent = '🌟 اضغط على البلاطات الصوتية المضيئة بالترتيب لتكوين الكلمة:';
  container.appendChild(label);

  const slotRow = document.createElement('div');
  slotRow.className = 'tiles-row';
  slotRow.style.minHeight = '45px';
  slotRow.style.background = '#13281c';
  slotRow.style.borderRadius = '8px';
  slotRow.style.padding = '6px';
  slotRow.style.marginBottom = '12px';
  slotRow.id = 'fusionSlotRow';
  container.appendChild(slotRow);

  const optsRow = document.createElement('div');
  optsRow.className = 'options-row';
  (q.options || []).forEach(opt => {
    const tile = document.createElement('button');
    tile.className = 'interactive-tile';
    tile.textContent = opt;
    tile.onclick = () => {
      playSound('snap');
      userSequence.push(opt);
      const span = document.createElement('span');
      span.className = 'interactive-tile selected';
      span.textContent = opt;
      slotRow.appendChild(span);
      userSelection = userSequence.join('');
    };
    optsRow.appendChild(tile);
  });
  container.appendChild(optsRow);
}

function renderNumberblocksUI(container, q) {
  const label = document.createElement('div');
  label.style.fontSize = '12px';
  label.style.color = '#fef08a';
  label.id = 'numberblocksSumDisplay';
  label.textContent = `🎲 كتل الأعداد المدمجة الحالية: 0 / الهدف: ${q.correct_answer}`;
  container.appendChild(label);

  const optsRow = document.createElement('div');
  optsRow.className = 'options-row';
  (q.options || []).forEach(val => {
    const btn = document.createElement('button');
    btn.className = 'interactive-tile';
    btn.textContent = `+ ${val}`;
    btn.onclick = () => {
      playSound('snap');
      userBlockSum += parseInt(val) || 0;
      label.textContent = `🎲 كتل الأعداد المدمجة الحالية: ${userBlockSum} / الهدف: ${q.correct_answer}`;
      userSelection = String(userBlockSum);
    };
    optsRow.appendChild(btn);
  });

  const resetBtn = document.createElement('button');
  resetBtn.className = 'interactive-tile';
  resetBtn.style.background = '#475569';
  resetBtn.textContent = '🔄 إعادة تعيين الكتل';
  resetBtn.onclick = () => {
    userBlockSum = 0;
    userSelection = '0';
    label.textContent = `🎲 كتل الأعداد المدمجة الحالية: 0 / الهدف: ${q.correct_answer}`;
  };
  optsRow.appendChild(resetBtn);
  container.appendChild(optsRow);
}

function renderBalanceScaleUI(container, q) {
  const label = document.createElement('div');
  label.style.fontSize = '12px';
  label.style.color = '#fbbf24';
  label.textContent = `⚖️ اختر الوزن المعادل لضبط الميزان السحري مع الكفة الأخرى:`;
  container.appendChild(label);

  const optsRow = document.createElement('div');
  optsRow.className = 'options-row';
  (q.options || []).forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'interactive-tile';
    btn.textContent = `وزن [${opt}]`;
    btn.onclick = () => {
      playSound('snap');
      document.querySelectorAll('.options-row .interactive-tile').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      userSelection = opt;
    };
    optsRow.appendChild(btn);
  });
  container.appendChild(optsRow);
}

function renderSteppingStonesUI(container, q) {
  const label = document.createElement('div');
  label.style.fontSize = '12px';
  label.style.color = '#6ee7b7';
  label.textContent = '🌿 اضغط على الحجارة السحرية بالترتيب الصحيح لعبور البركة:';
  container.appendChild(label);

  const pathDisplay = document.createElement('div');
  pathDisplay.id = 'steppingPathDisplay';
  pathDisplay.style.fontSize = '13px';
  pathDisplay.style.color = '#fef08a';
  pathDisplay.style.margin = '8px 0';
  pathDisplay.textContent = 'المسار: (فارغ)';
  container.appendChild(pathDisplay);

  const optsRow = document.createElement('div');
  optsRow.className = 'options-row';
  (q.options || []).forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'interactive-tile';
    btn.textContent = `🪨 ${opt}`;
    btn.onclick = () => {
      playSound('snap');
      userSequence.push(opt);
      pathDisplay.textContent = 'المسار: ' + userSequence.join(' ➔ ');
      userSelection = userSequence.join(' ');
    };
    optsRow.appendChild(btn);
  });
  container.appendChild(optsRow);
}

function renderGateRunnerUI(container, q) {
  const label = document.createElement('div');
  label.style.fontSize = '12px';
  label.style.color = '#38bdf8';
  label.textContent = '🚪 اختر البوابة الآمنة لعبور القلعة:';
  container.appendChild(label);

  const optsRow = document.createElement('div');
  optsRow.style.display = 'flex';
  optsRow.style.flexDirection = 'column';
  optsRow.style.gap = '8px';
  optsRow.style.marginTop = '10px';

  (q.options || []).forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'interactive-tile';
    btn.style.textAlign = 'right';
    btn.style.fontSize = '13px';
    btn.textContent = `بوابة: ${opt}`;
    btn.onclick = () => {
      playSound('snap');
      optsRow.querySelectorAll('.interactive-tile').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      userSelection = opt;
    };
    optsRow.appendChild(btn);
  });
  container.appendChild(optsRow);
}

function checkUserAnswer() {
  if (!currentQuestions || currentQuestions.length === 0) return;
  const q = currentQuestions[currentIdx % currentQuestions.length];
  const fb = document.getElementById('feedbackAlert');
  if (!fb) return;

  const target = String(q.correct_answer || '').trim();
  const selected = String(userSelection || '').trim();

  // Normalize check for arabic sequences and strings
  const isMatch = (selected === target) || (target.includes(selected) && selected.length >= 2) || (selected.replace(/\s+/g, '') === target.replace(/\s+/g, ''));

  if (isMatch) {
    playSound('fanfare');
    triggerPetCelebration();
    fb.className = 'feedback-box correct';
    fb.textContent = `🎉 إجابة عبقرية! ${q.explanation_feedback || ''}`;
    fb.style.display = 'block';

    // Update Player HUD Stars & XP in localStorage
    let stars = parseInt(localStorage.getItem('eduheroes_stars') || '12') + 3;
    let xp = parseInt(localStorage.getItem('eduheroes_xp') || '320') + 50;
    localStorage.setItem('eduheroes_stars', stars);
    localStorage.setItem('eduheroes_xp', xp);

    const sEl = document.getElementById('hudStarsVal');
    const xpEl = document.getElementById('hudXPVal');
    if (sEl) sEl.textContent = stars;
    if (xpEl) xpEl.textContent = `${xp} XP`;
  } else {
    playSound('error');
    triggerPetHeadshake();
    fb.className = 'feedback-box incorrect';
    fb.textContent = `⚠️ اقتربت كثيراً! حاول مجدداً أو افتح تلميحات خان أكاديمي بالأسفل للمساعدة.`;
    fb.style.display = 'block';
  }
}

function nextChallenge() {
  currentIdx++;
  renderCurrentChallenge();
}

function toggleKhanDrawer() {
  playSound('hint');
  const drawer = document.getElementById('khanHintBody');
  if (!drawer) return;
  drawer.style.display = (drawer.style.display === 'none' || drawer.style.display === '') ? 'block' : 'none';
}
