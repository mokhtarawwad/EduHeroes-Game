/**
 * EduHeroes — Master Studio Application Controller (Phase 7 Upgraded)
 * Orchestrates:
 * 1. Clean 3-Step Kids Navigation Wizard (Grade -> Term -> Subject / Puzzle City)
 * 2. Strict Decoupled QuestionDB (items pass js/content_gate.js first)
 * 3. GameRouter managing 6 Genuinely Playable Kids Games with Auto-Variety
 * 4. Multi-Child Bilingual Voice Engine Integration
 */

class EduHeroesApp {
  constructor() {
    this.selectedGrade = 'G1'; // 'G1' | 'G4'
    this.selectedTerm = 'T1';   // 'T1' | 'T2'
    this.selectedSubject = 'arabic'; // 'arabic' | 'english' | 'mathematics' | 'puzzles'
    this.activeLessonKey = localStorage.getItem('eduheroes_lesson') || null;

    this.activeQuestions = [];
    this.activeQuestionIndex = 0;
    this.currentQuestion = null;

    this.totalXP = parseInt(localStorage.getItem('eduheroes_xp') || '0', 10);
    this.totalStars = parseInt(localStorage.getItem('eduheroes_stars') || '0', 10);

    this.init();
  }

  init() {
    window.eduHeroesApp = this; // the map needs it while the app is still starting
    console.log('[EduHeroesApp] Initializing Phase 7 Studio App...');

    // 1. Initialize QuestionDB
    if (window.QuestionDB) {
      window.QuestionDB.init();
    }

    // 2. Bind GameRouter to DOM container
    const gameMount = document.getElementById('gameMountContainer');
    if (window.GameRouter && gameMount) {
      window.GameRouter.setContainer(gameMount);
      window.GameRouter.setOnComplete((result) => this.handleQuestionComplete(result));
    }

    // 3. Bind UI & Wizard
    this.bindUI();
    this.updateHUD();

    // 4. Check whether to show 3-Step Wizard or resume previous session
    const focus = window.Score ? window.Score.focus : 'all'; const chosen = focus !== 'all' && focus !== 'french' ? focus : null; // the subject chosen on the island
    const savedGrade = (window.Hunt && window.Hunt.grade()) || localStorage.getItem('eduheroes_grade'); // the class chosen on the island counts here too
    const savedTerm = localStorage.getItem('eduheroes_term') || (chosen ? 'T1' : null);
    const savedSubj = chosen || localStorage.getItem('eduheroes_subj');

    // index.html?play=maze opens one game of the island for a short round.
    const play = new URLSearchParams(location.search).get('play');
    if (play && this.startStation(play)) return;
    if (window.Score) window.Score.start('lessons', 'رحلة الدروس', chosen || 'all');

    // index.html?games=G1_AR_T1 opens a short round of the quick games for that book.
    const want = (new URLSearchParams(location.search).get('games') || '').match(/^(G[14])_(MA|AR|EN|SCI|SOC|REL)_(T[12])$/);
    if (want) {
      this.selectedGrade = want[1]; this.selectedTerm = want[3];
      this.selectedSubject = { MA: 'mathematics', AR: 'arabic', EN: 'english', SCI: 'science', SOC: 'social_studies', REL: 'religion' }[want[2]];
      this.hideWizard(); this.activeLessonKey = null; this.loadActiveSubjectQuestions();
    } else if (savedGrade && savedTerm && savedSubj) {
      this.selectedGrade = savedGrade;
      this.selectedTerm = savedTerm;
      this.selectedSubject = savedSubj;
      this.hideWizard();
      this.activeLessonKey = null;
      if (savedSubj === 'puzzles' || !window.AdventureMap.open()) this.loadActiveSubjectQuestions();
    } else {
      if (savedGrade) { this.selectedGrade = savedGrade; localStorage.setItem('eduheroes_grade', savedGrade); }
      this.showWizardStep(savedGrade ? 2 : 1);
    }
  }

  bindUI() {
    // Top HUD Quick Actions
    const btnChangeSubj = document.getElementById('btnChangeSubject');
    if (btnChangeSubj) {
      btnChangeSubj.onclick = () => this.showWizardStep(3);
    }

    const btnChangeGrade = document.getElementById('btnChangeGrade');
    if (btnChangeGrade) {
      btnChangeGrade.onclick = () => this.showWizardStep(1);
    }

    // Comprehensive Curriculum & Lesson Index Modal Open Button (HUD)
    const btnCurrIndex = document.getElementById('btnCurriculumIndex');
    if (btnCurrIndex) {
      btnCurrIndex.onclick = () => this.openCurriculumIndexModal();
      const btnMap = document.getElementById('btnMap');
      if (btnMap) btnMap.onclick = () => window.AdventureMap.open() || this.openCurriculumIndexModal();
    }

    // Curriculum Reference Pill in Meta Strip: Click to open Index Modal
    const curRefBox = document.getElementById('curriculumRefBox');
    if (curRefBox) {
      curRefBox.onclick = (e) => {
        if (!e.target.closest('#btnPrevLesson') && !e.target.closest('#btnNextLesson')) {
          this.openCurriculumIndexModal();
        }
      };
    }

    // Step to Previous Lesson
    const btnPrevL = document.getElementById('btnPrevLesson');
    if (btnPrevL) {
      btnPrevL.onclick = (e) => {
        e.stopPropagation();
        this.prevLesson();
      };
    }

    // Step to Next Lesson
    const btnNextL = document.getElementById('btnNextLesson');
    if (btnNextL) {
      btnNextL.onclick = (e) => {
        e.stopPropagation();
        this.nextLesson();
      };
    }

    // Curriculum Modal Close Button & Backdrop
    const btnCloseModal = document.getElementById('closeCurriculumModal');
    if (btnCloseModal) {
      btnCloseModal.onclick = () => this.closeCurriculumIndexModal();
    }

    const currModal = document.getElementById('curriculumIndexModal');
    if (currModal) {
      currModal.onclick = (e) => {
        if (e.target === currModal) this.closeCurriculumIndexModal();
      };
    }

    // Modal Grade Switchers
    document.querySelectorAll('.curriculum-grade-btn').forEach(btn => {
      btn.onclick = () => {
        this.modalGrade = btn.getAttribute('data-grade');
        this.renderCurriculumIndex();
      };
    });

    // Modal Term Switchers
    document.querySelectorAll('.curriculum-term-btn').forEach(btn => {
      btn.onclick = () => {
        this.modalTerm = btn.getAttribute('data-term');
        this.renderCurriculumIndex();
      };
    });

    // Modal Subject Switchers
    document.querySelectorAll('.curriculum-subject-chip').forEach(chip => {
      chip.onclick = () => {
        this.modalSubject = chip.getAttribute('data-subject');
        this.renderCurriculumIndex();
      };
    });

    // Modal Live Search
    const searchInput = document.getElementById('curriculumSearchInput');
    if (searchInput) {
      searchInput.oninput = (e) => {
        this.modalSearchQuery = e.target.value;
        this.renderCurriculumIndex();
      };
    }

    // Global ESC key to close modals
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closeCurriculumIndexModal();
      }
    });

    // Wizard Step 1: Grade Selection
    const btnG1 = document.getElementById('wizardBtnG1');
    if (btnG1) {
      btnG1.onclick = () => {
        this.selectedGrade = 'G1';
        localStorage.setItem('eduheroes_grade', 'G1');
        this.showWizardStep(2);
      };
    }

    const btnG4 = document.getElementById('wizardBtnG4');
    if (btnG4) {
      btnG4.onclick = () => {
        this.selectedGrade = 'G4';
        localStorage.setItem('eduheroes_grade', 'G4');
        this.showWizardStep(2);
      };
    }

    // Wizard Step 2: Term Selection
    const btnT1 = document.getElementById('wizardBtnT1');
    if (btnT1) {
      btnT1.onclick = () => {
        this.selectedTerm = 'T1';
        localStorage.setItem('eduheroes_term', 'T1');
        this.showWizardStep(3);
      };
    }

    const btnT2 = document.getElementById('wizardBtnT2');
    if (btnT2) {
      btnT2.onclick = () => {
        this.selectedTerm = 'T2';
        localStorage.setItem('eduheroes_term', 'T2');
        this.showWizardStep(3);
      };
    }

    const btnBackToStep1 = document.getElementById('wizardBackToStep1');
    if (btnBackToStep1) {
      btnBackToStep1.onclick = () => this.showWizardStep(1);
    }

    // For a child who cannot read yet: hear the choices of this step.
    document.querySelectorAll('.wizard-say').forEach((b) => {
      b.onclick = () => {
        const pane = document.getElementById(b.dataset.say);
        const say = [pane.querySelector('h2')].concat([...pane.querySelectorAll('button')].filter((x) => x !== b && x.offsetParent && !/Back/.test(x.id))
          .map((x) => [...x.querySelectorAll('span')].find((t) => /[\u0600-\u06FF]{3}/.test(t.textContent)))).filter(Boolean).map((x) => x.textContent.trim());
        window.GameRouter.playAudio(say.join('، '));
      };
    });

    // Wizard Step 3: Subject Selection
    const subjectCards = document.querySelectorAll('.wizard-subject-card');
    subjectCards.forEach(card => {
      card.onclick = () => {
        const subj = card.getAttribute('data-subject');
        this.selectedSubject = subj;
        this.activeLessonKey = null; // a new subject starts with a mixed round
        localStorage.removeItem('eduheroes_lesson');
        localStorage.setItem('eduheroes_subj', subj);
        this.hideWizard();
        // The Nile map is the home of a subject; puzzles have no lessons, so they start at once.
        if (subj === 'puzzles' || !window.AdventureMap.open()) this.loadActiveSubjectQuestions();
      };
    });

    const btnBackToStep2 = document.getElementById('wizardBackToStep2');
    if (btnBackToStep2) {
      btnBackToStep2.onclick = () => this.showWizardStep(2);
    }

    // Comprehensive Global Audio Mute Manager (Mutes sound effects, speech, TTS, and local audio)
    this.updateGlobalMute = (muted) => {
      const isMuted = !!muted;
      localStorage.setItem('eduheroes_muted', isMuted ? 'true' : 'false');

      if (window.soundSynth) window.soundSynth.isMuted = isMuted;
      if (window.speechEngine && typeof window.speechEngine.setMute === 'function') {
        window.speechEngine.setMute(isMuted);
      }
      if (window.audioService && typeof window.audioService.setMute === 'function') {
        window.audioService.setMute(isMuted);
      }

      if (isMuted) {
        if (window.speechSynthesis) window.speechSynthesis.cancel();
      }

      const muteBtn = document.getElementById('muteToggleBtn');
      if (muteBtn) {
        muteBtn.innerHTML = isMuted ? '<span>🔇</span> <span>صامت</span>' : '<span>🔊</span> <span>صوت</span>';
        if (isMuted) {
          muteBtn.classList.add('btn-muted');
        } else {
          muteBtn.classList.remove('btn-muted');
        }
      }
    };

    // Initialize mute state from localStorage
    const savedMuted = localStorage.getItem('eduheroes_muted') === 'true';
    this.updateGlobalMute(savedMuted);

    const muteBtn = document.getElementById('muteToggleBtn');
    if (muteBtn) {
      muteBtn.onclick = () => {
        const currentlyMuted = localStorage.getItem('eduheroes_muted') === 'true';
        this.updateGlobalMute(!currentlyMuted);
      };
    }

    // Next question skip button
    const btnNextQ = document.getElementById('btnNextQuestion');
    if (btnNextQ) {
      btnNextQ.onclick = () => {
        clearTimeout(this.advanceTimer);
        this.nextQuestion();
      };
    }
  }

  showWizardStep(stepNum) {
    const overlay = document.getElementById('wizardOverlay');
    if (!overlay) return;

    overlay.classList.remove('hidden');
    overlay.style.setProperty('display', 'flex', 'important');

    const s1 = document.getElementById('wizardStep1');
    const s2 = document.getElementById('wizardStep2');
    const s3 = document.getElementById('wizardStep3');

    if (s1) s1.style.display = (stepNum === 1) ? 'block' : 'none';
    if (s2) s2.style.display = (stepNum === 2) ? 'block' : 'none';
    if (s3) {
      s3.style.display = (stepNum === 3) ? 'block' : 'none';
      if (stepNum === 3) this.updateStep3Labels();
    }
  }

  updateStep3Labels() {
    const gradeLabel = (this.selectedGrade === 'G1') ? 'الصف الأول' : 'الصف الرابع';
    const termLabel = (this.selectedTerm === 'T1') ? 'الترم الأول' : 'الترم الثاني';
    const infoEl = document.getElementById('wizardStep3Info');
    if (infoEl) {
      infoEl.innerText = `${gradeLabel} • ${termLabel}`;
    }

    // Toggle G4 specific subject cards
    const isG4 = (this.selectedGrade === 'G4');
    document.querySelectorAll('.g4-only-subject').forEach(card => {
      card.style.display = isG4 ? 'flex' : 'none';
    });
    // A subject without questions in this class and term is not offered.
    document.querySelectorAll('#wizardStep3 [data-subject]').forEach((card) => { const s = card.getAttribute('data-subject'); if (s === 'puzzles' || !window.QuestionDB) return; const some = window.QuestionDB.getQuestions({ grade: this.selectedGrade, term: this.selectedTerm, subject: s, limit: 1 }).length > 0; if (!some) card.style.display = 'none'; });
  }

  hideWizard() {
    const overlay = document.getElementById('wizardOverlay');
    if (overlay) {
      overlay.style.setProperty('display', 'none', 'important');
      overlay.classList.add('hidden');
    }
  }

  leaveStation() { this.station = null; document.body.classList.remove('station'); }

  /** One game of the island: three questions from all subjects of the class, the ones not met lately first. */
  startStation(id, again = false) {
    const DB = window.QuestionDB; const R = window.GameRouter;
    if (!DB || !window.Hunt || !R.gameCatalog.some((g) => g.id === id)) return false;
    this.selectedGrade = window.Hunt.grade() || 'G1';
    this.selectedTerm = localStorage.getItem('eduheroes_term') === 'T2' ? 'T2' : 'T1';
    // One chosen subject means every question of the round is from it. ?all=1 opens a game that has none of that subject.
    const S = window.Score; const only = S && S.focus !== 'all' && S.allows(id) && !new URLSearchParams(location.search).get('all') ? S.focus : null;
    const from = (term) => (only ? [only] : ['arabic', 'mathematics', 'english', 'science', 'social_studies', 'religion']).flatMap((subject) => DB.getQuestions({ grade: this.selectedGrade, term, subject, limit: 9999 }))
      .filter((q) => R.compatibleGames(q).includes(id));
    const memo = window.Hunt.load(); const seen = memo.seen; const g1 = this.selectedGrade === 'G1'; const own = window.Young ? window.Young.words(id, this.selectedGrade, seen, memo.plays[id]) : null;
    let pool = own || from(this.selectedTerm);
    if (pool.length < 3 && !own) pool = pool.concat(from(this.selectedTerm === 'T1' ? 'T2' : 'T1'));
    // English turns every instruction into English, which a six year old cannot follow yet; it stays in the English lessons.
    if (g1 && !only) { const arabic = pool.filter((q) => q.subject !== 'english'); if (arabic.length >= 3) pool = arabic; }
    // Questions about a story that is not on the screen belong to the lesson, not to the island.
    pool = pool.filter((q) => !/^G4_AR_(T1_N01_05_[13]|T1_N03_01_2|T2_N05_01_[25])$/.test(q.id));
    if (!pool.length) return false; const journey = id === 'space_garden' || id === 'concept_links'; if (!own) pool = DB.shuffleArray(pool).sort((a, b) => seen.indexOf(a.id) - seen.indexOf(b.id));
    // A round is five questions for the young and eight for Grade 4; each subject comes once before any comes again.
    const long = id === 'runner' ? (g1 ? 10 : 15) : g1 ? 5 : 8; const fresh = pool.filter((q) => !seen.includes(q.id)); const list = fresh.length >= long ? fresh : [...fresh, ...pool.filter((q) => !fresh.includes(q))]; const pick = []; const same = (q) => pick.some((p) => p.id === q.id || String(p.prompt).trim() === String(q.prompt).trim());
    for (const q of list) if (pick.length < long && !same(q) && !pick.some((p) => p.subjectNameAr === q.subjectNameAr)) pick.push(q);
    for (const q of list) if (pick.length < long && !same(q)) pick.push(q);
    if (id === 'word_builder' && own) pick.splice(0, pick.length, ...own); // a round of words is the whole list
    if (journey) pick.length = 1; // one long journey is one round
    window.Hunt.saw(pick.map((q) => q.id));
    this.station = id; this.activeLessonKey = null; this.activeQuestions = pick;
    document.body.classList.add('station'); this.hideWizard(); R.setAutoVariety(false);
    const go = () => this.startRound(); if (S && !again) S.start(id, R.gameCatalog.find((g) => g.id === id).nameAr, only || 'all', go); else go();
    return true;
  }

  loadActiveSubjectQuestions() {
    if (!window.QuestionDB) return;
    this.leaveStation();

    if (window.GameRouter) {
      window.GameRouter.setAutoVariety(true);
    }

    console.log(`[EduHeroesApp] Loading questions: Grade=${this.selectedGrade}, Term=${this.selectedTerm}, Subject=${this.selectedSubject}`);

    let qs = [];
    if (this.activeLessonKey) {
      qs = window.QuestionDB.getQuestionsByLesson(this.activeLessonKey, {
        grade: this.selectedGrade,
        term: this.selectedTerm,
        subject: this.selectedSubject,
        limit: 50
      });
    }

    if (!qs || qs.length === 0) {
      this.activeLessonKey = null;
      this.activeQuestions = window.QuestionDB.getQuestions({
        grade: this.selectedGrade,
        term: this.selectedTerm,
        subject: this.selectedSubject,
        limit: 10, // a short round; each new round is a new mix
        shuffle: true
      });
    } else {
      this.activeQuestions = qs;
    }

    this.startRound();
  }

  /** End of a map region: a mixed round from all its lessons. */
  startUnitChallenge(unit, key) {
    this.leaveStation();
    const qs = unit.lessons.flatMap((l) => window.QuestionDB.shuffleArray(
      window.QuestionDB.getQuestionsByLesson(l.lessonKey, { grade: this.selectedGrade, term: this.selectedTerm, subject: this.selectedSubject })).slice(0, 2));
    this.activeLessonKey = key;
    this.unitChallenge = unit;
    this.activeQuestions = window.QuestionDB.shuffleArray(qs).slice(0, 8);
    if (window.GameRouter) window.GameRouter.setAutoVariety(true);
    this.startRound();
  }

  showLessonBadge(q) {
    if (!q) return;
    const badge = document.getElementById('stageSubjectBadge');
    if (badge) { badge.dir = 'auto'; badge.innerText = q.unitTitle ? `${q.subjectNameAr} • ${q.unitTitle}` : q.subjectNameAr; }
    const pill = document.getElementById('curriculumRefPill');
    if (pill) pill.innerText = q.sourcePage ? `${q.lessonTitle} • ${q.sourcePage}` : (q.lessonTitle || '');
  }

  /** Starts the current list of questions from the beginning. */
  startRound() {
    clearTimeout(this.advanceTimer);
    this.activeQuestionIndex = 0;
    this.retried = new Set();
    this.round = { total: this.activeQuestions.length, firstTry: 0 };
    this.updateBreadcrumb();
    if (window.EduLog) window.EduLog.sessionStarted(this.selectedGrade, this.selectedSubject);
    this.loadCurrentQuestion();
  }

  /** Card shown inside the game area at the end of a round, or when a subject has no content. */
  showCard(icon, title, text, buttons) {
    const router = window.GameRouter;
    if (router.currentEngine) { router.currentEngine.destroy(); router.currentEngine = null; }
    router.currentQuestion = null;
    router.currentGameId = null;
    router.updatePillsUI();
    const mount = document.getElementById('gameMountContainer');
    mount.innerHTML = `
      <div id="roundCard" dir="rtl" style="margin:auto;text-align:center;padding:clamp(16px,3vw,32px);width:100%;max-width:600px;box-sizing:border-box;background:#fff9e8;border:4px solid #a8672b;border-radius:28px;box-shadow:0 10px 0 #7a4519,0 20px 40px rgba(40,20,5,.4);">
        <div style="font-size:64px;">${icon}</div>
        <h2 style="font-size:30px;font-weight:900;color:#0f172a;margin:8px 0;">${title}</h2>
        <p style="font-size:18px;font-weight:700;color:#334155;margin-bottom:22px;">${text}</p>
        <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;">
          ${buttons.map((b, i) => `<button type="button" data-b="${i}" style="min-height:58px;padding:10px 26px;border-radius:18px;font-size:18px;font-weight:800;border:2px solid #047857;box-shadow:0 5px 0 ${i ? '#a7f3d0' : '#064e3b'};background:${i ? '#fff' : '#047857'};color:${i ? '#064e3b' : '#fff'};">${b.label}</button>`).join('')}
        </div>
      </div>`;
    mount.querySelectorAll('[data-b]').forEach((el) => { el.onclick = buttons[Number(el.dataset.b)].run; });
  }

  /** The race board of the subject goes under the result, above the buttons. */
  showBoard() { const c = document.querySelector('#roundCard > div:last-child'); if (window.Score && c) { const d = document.createElement('div'); d.innerHTML = window.Score.result(window.Score.end(this.selectedSubject)); d.style.marginBottom = '18px'; c.before(d); } }

  showRoundEnd() {
    const { total, firstTry } = this.round;
    if (window.EduLog) window.EduLog.sessionEnded({ total, firstTry });
    if (window.soundSynth) window.soundSynth.playFanfare();
    if (this.station) {
      const id = this.station; const trip = id === 'runner' && window.RacePlaces ? window.RacePlaces.done() : null; const hit = window.Hunt.played(id); const g1 = this.selectedGrade === 'G1'; const n = (x) => x.toLocaleString(g1 ? 'ar-EG' : 'en-US'); const journey = id === 'space_garden' || id === 'concept_links'; if (window.Young) window.Young.read(hit ? window.Young.LINES.piece : window.Young.LINES.done, this.selectedGrade);
      this.showCard(hit ? '🧩' : '🏆', hit ? 'خدت قطعة من خريطة الكنز!' : 'خلّصت اللعبة يا بطل!', trip ? `استكشفت ${trip.name}! ${trip.fact}<br>الجاية: <b>${window.RacePlaces.list[window.RacePlaces.at()].name}</b>` : journey ? 'خلّصت الرحلة كلها لحد الآخر.' : firstTry ? `جاوبت من أول محاولة على ${n(firstTry)} من ${n(total)}` : 'فكّرت وجرّبت تاني لحد ما وصلت. كده بنتعلم!',
        [{ label: hit ? 'رجّع القطعة للجزيرة' : window.EduHome.url === 'map.html' ? 'الجزيرة' : 'كل الألعاب', run: () => window.EduHome.go() }, { label: trip ? `يلا على ${window.RacePlaces.list[window.RacePlaces.at()].name}` : 'العب تاني', run: () => this.startStation(id, true) }]);
      this.showBoard(); return;
    }
    if (this.activeLessonKey && window.Hunt) window.Hunt.played('lessons');
    const again = { label: '🔁 العب مرة أخرى', run: () => {
      if (!this.activeLessonKey) { this.loadActiveSubjectQuestions(); return; }
      if (this.activeLessonKey.startsWith('BOSS|')) { this.startUnitChallenge(this.unitChallenge, this.activeLessonKey); return; }
      this.selectLesson(this.activeLessonKey, this.selectedGrade, this.selectedTerm, this.selectedSubject);
    } };
    const found = this.activeLessonKey && window.QuestionDB.lessonIdeas[this.activeLessonKey];
    const en = this.selectedSubject === 'english';
    const won = this.activeLessonKey && total ? window.AdventureMap.finish(this.activeLessonKey, firstTry, total) : null;
    again.label = en ? '🔁 Play again' : again.label;
    const index = { label: en ? '🗺️ Map' : '🗺️ الخريطة', run: () => window.AdventureMap.open() || this.openCurriculumIndexModal() };
    this.showCard(won ? '⭐'.repeat(won.stars) : '🏆', en ? 'You did it, hero!' : (this.activeLessonKey ? 'أنهيت الدرس يا بطل!' : 'أنهيت الجولة يا بطل!'),
      (found ? `<b>${en ? 'You found out:' : 'اكتشافك:'}</b> ${window.EduUI.esc(found.idea)}<br>` : '') + (en ? `${firstTry} of ${total} on the first try` : `أجبت من أول محاولة عن ${firstTry} من ${total}`) + (won && won.cape ? `<br><b style="color:${won.cape.color}">🦸 ${en ? 'New cape on the map!' : `عباءة جديدة: ${won.cape.name}`}</b>` : ''), this.activeLessonKey ? [index, again] : [again, index]);
    this.showBoard();
  }

  updateBreadcrumb() {
    document.body.classList.toggle('young', this.selectedGrade === 'G1'); // bigger text for Grade 1
    const gText = (this.selectedGrade === 'G1') ? 'الصف الأول' : 'الصف الرابع';
    const tText = (this.selectedTerm === 'T1') ? 'الترم 1' : 'الترم 2';
    const sText = {
      arabic: 'عربي 📖',
      english: 'English 🔤',
      mathematics: 'رياضيات 🔢',
      science: 'علوم 🔬',
      social_studies: 'دراسات 🗺️',
      religion: 'تربية إسلامية 🕌',
      puzzles: 'ألغاز 🏰'
    }[this.selectedSubject] || 'المادة';

    const breadcrumbEl = document.getElementById('hudBreadcrumb');
    if (breadcrumbEl) {
      breadcrumbEl.innerText = `${gText} • ${tText}`;
    }
  }

  loadCurrentQuestion() {
    if (!this.activeQuestions || this.activeQuestions.length === 0) {
      this.currentQuestion = null;
      this.showCard('📭', 'لا توجد أسئلة جاهزة لهذه المادة', 'اختر مادة أخرى أو ترماً آخر',
        [{ label: 'تغيير المادة', run: () => this.showWizardStep(3) }]);
      return;
    }

    if (this.activeQuestionIndex >= this.activeQuestions.length) {
      this.showRoundEnd();
      return;
    }

    const q = this.activeQuestions[this.activeQuestionIndex];
    this.currentQuestion = q;

    // Display clean Subject & Unit in the Subject Badge (Right Badge)
    const badgeEl = document.getElementById('stageSubjectBadge');
    if (badgeEl) {
      const uLabel = q.unitTitle ? q.unitTitle.split('(')[0].trim() : '';
      badgeEl.innerText = uLabel ? `${q.subjectNameAr} • ${uLabel}` : `${q.subjectNameAr}`;
    }

    // Display clean Lesson & Page in the Curriculum Reference Pill (Left Badge)
    // Avoid repeating the Unit name to prevent header text crowding / collision
    const curPill = document.getElementById('curriculumRefPill');
    if (curPill) {
      if (q.lessonTitle) {
        curPill.innerText = q.sourcePage ? `${q.lessonTitle} • ${q.sourcePage}` : q.lessonTitle;
      } else {
        curPill.innerText = q.curriculumRef || `${q.sourcePage || ''}`;
      }
    }

    // Update Challenge titles
    const titleEl = document.getElementById('labChallengeTitle');
    if (titleEl) {
      titleEl.innerText = q.storyHook || q.prompt;
    }

    const subtitleEl = document.getElementById('labChallengeSubtitle');
    if (subtitleEl) {
      subtitleEl.innerText = `المرجع: ${q.curriculumRef || ''} • المعيار: ${q.bloomLevel}`;
    }

    // Render picker pills and load into GameRouter
    if (window.GameRouter) {
      window.GameRouter.round = { at: this.activeQuestionIndex + 1, total: this.activeQuestions.length };
      window.GameRouter.loadQuestion(q, this.station || null);
      window.GameRouter.updatePillsUI();
    }
  }

  nextQuestion() {
    if (this.activeQuestionIndex >= this.activeQuestions.length) return;
    this.activeQuestionIndex++;
    this.loadCurrentQuestion();
  }

  handleQuestionComplete(result = {}) {
    const q = result.question || this.currentQuestion;
    const mistakes = result.mistakes || 0;
    const firstTry = !!result.success && mistakes === 0 && !result.helped; // a word built with help is fine, but not a first try
    const isRetry = this.retried.has(q.id);
    if (window.EduLog) {
      window.EduLog.attemptSubmitted(q.lessonId, q.id, firstTry, result.hintsUsed, result.latencyMs);
    }

    if (!result.success) {
      // A missed question comes back once at the end of the round. No stars, no fanfare.
      if (!isRetry) {
        if (window.Score) window.Score.add(q.subject, 0, 1);
        this.retried.add(q.id);
        this.activeQuestions = [...this.activeQuestions, q];
      }
      this.nextQuestion();
      return;
    }

    const stars = Math.max(1, 3 - mistakes);
    const xp = result.xp || 0;
    if (firstTry && !isRetry) this.round.firstTry++;
    const long = this.station === 'space_garden' || this.station === 'concept_links'; // one long journey is a whole round
    if (window.Score && !isRetry) window.Score.add(q.subject, firstTry ? 1 : 0, 1, long ? 3 : firstTry ? 1 : 0);
    if (window.soundSynth) window.soundSynth.playFanfare();
    this.totalXP += xp;
    this.totalStars += stars;
    localStorage.setItem('eduheroes_xp', this.totalXP);
    localStorage.setItem('eduheroes_stars', this.totalStars);
    this.updateHUD();
    if (window.GameFX) window.GameFX.win(stars);
    this.showCelebrationToast(xp, stars, q.explanation);

    clearTimeout(this.advanceTimer);
    this.advanceTimer = setTimeout(() => this.nextQuestion(), window.GameRouter.currentEngine && window.GameRouter.currentEngine.next ? 500 : q.explanation ? 2600 : 1400);
  }

  updateHUD() {
    const xpEl = document.getElementById('hudXP');
    if (xpEl) xpEl.innerHTML = `<span class="xp-gem">💎</span> <span>${this.totalXP} XP</span>`;

    const starsEl = document.getElementById('hudStars');
    if (starsEl) starsEl.innerHTML = `<span>⭐</span> <span>${this.totalStars}</span>`;
  }

  showCelebrationToast(xp, stars, why = '') {
    const toast = document.getElementById('celebrationToast');
    if (!toast) return;

    const line = toast.querySelector('.toast-subline');
    if (line) line.textContent = why || `حصلت على +${xp} XP و ${'⭐'.repeat(stars)}`;
    const cheer = window.Cheer.word({ level: this.station && window.Living ? window.Living.level(this.station) : 1, first: stars === 3, lang: (this.currentQuestion || {}).subject === 'english' ? 'en' : 'ar' }); const head = toast.querySelector('.toast-headline'); if (head) head.textContent = `${cheer.text} ${cheer.stars}`;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 2000);
  }

  // --- Curriculum Index & Lesson Navigator Engine ---

  openCurriculumIndexModal(grade, term, subject) {
    const modal = document.getElementById('curriculumIndexModal');
    if (!modal) return;

    this.modalGrade = grade || this.selectedGrade;
    this.modalTerm = term || this.selectedTerm;
    this.modalSubject = subject || this.selectedSubject;
    this.modalSearchQuery = '';

    const searchInput = document.getElementById('curriculumSearchInput');
    if (searchInput) searchInput.value = '';

    this.renderCurriculumIndex();
    modal.style.setProperty('display', 'flex', 'important');
    modal.classList.remove('hidden');
  }

  closeCurriculumIndexModal() {
    const modal = document.getElementById('curriculumIndexModal');
    if (modal) {
      modal.style.setProperty('display', 'none', 'important');
      modal.classList.add('hidden');
    }
  }

  renderCurriculumIndex() {
    const g = this.modalGrade || this.selectedGrade;
    const t = this.modalTerm || this.selectedTerm;
    const s = this.modalSubject || this.selectedSubject;
    const query = (this.modalSearchQuery || '').trim().toLowerCase();

    // Update active tab buttons in modal
    document.querySelectorAll('.curriculum-grade-btn').forEach(btn => {
      const match = btn.getAttribute('data-grade') === g;
      btn.classList.toggle('active', match);
    });
    document.querySelectorAll('.curriculum-term-btn').forEach(btn => {
      const match = btn.getAttribute('data-term') === t;
      btn.classList.toggle('active', match);
    });
    document.querySelectorAll('.curriculum-subject-chip').forEach(chip => {
      const match = chip.getAttribute('data-subject') === s;
      chip.classList.toggle('active', match);
      if (chip.classList.contains('g4-only-subject')) {
        chip.style.display = (g === 'G4') ? 'inline-flex' : 'none';
      }
    });

    const container = document.getElementById('curriculumTreeContainer');
    if (!container) return;

    if (!window.QuestionDB) {
      container.innerHTML = '<div class="p-8 text-center text-slate-500 font-bold">جاري تحميل قاعدة المنهج...</div>';
      return;
    }

    const tree = window.QuestionDB.getCurriculumTree({ grade: g, term: t, subject: s });
    if (!tree || tree.length === 0) {
      container.innerHTML = `
        <div class="p-12 text-center text-slate-500">
          <div class="text-5xl mb-3">📭</div>
          <div class="text-lg font-black text-slate-700">لا توجد دروس مسجلة لهذا المنهج حالياً</div>
          <p class="text-xs font-semibold text-slate-500 mt-1">اختر مادة أخرى أو غيّر الصف / الفصل الدراسي</p>
        </div>
      `;
      return;
    }

    // Filter tree by search query if present
    let filteredTree = tree;
    if (query) {
      filteredTree = tree.map(unit => {
        const uMatch = unit.unitTitle.toLowerCase().includes(query);
        const matchedLessons = unit.lessons.filter(l =>
          uMatch ||
          l.lessonTitle.toLowerCase().includes(query) ||
          (l.sourcePage && l.sourcePage.toLowerCase().includes(query)) ||
          l.lessonId.toLowerCase().includes(query)
        );
        return {
          ...unit,
          lessons: matchedLessons
        };
      }).filter(unit => unit.lessons.length > 0);
    }

    if (filteredTree.length === 0) {
      container.innerHTML = `
        <div class="p-12 text-center text-slate-500">
          <div class="text-5xl mb-3">🔍</div>
          <div class="text-lg font-black text-slate-700">لم يتم العثور على نتائج للبحث "${window.EduUI.esc(query)}"</div>
          <p class="text-xs font-semibold text-slate-500 mt-1">جرّب البحث باسم الدرس أو رقم الصفحة أو موضوع مختلف</p>
        </div>
      `;
      return;
    }

    let totalLessonsCount = 0;
    filteredTree.forEach(u => totalLessonsCount += u.lessons.length);

    // Update stats header in modal
    const statsBadge = document.getElementById('curriculumStatsBadge');
    if (statsBadge) {
      statsBadge.innerText = `${filteredTree.length} وحدات • ${totalLessonsCount} درساً`;
    }

    const activeLessonKey = this.activeLessonKey || (this.currentQuestion && this.currentQuestion.lessonId) || '';

    let html = '';
    filteredTree.forEach((unit) => {
      const uIcon = (s === 'mathematics') ? '🔢' : (s === 'english') ? '🔤' : (s === 'science') ? '🔬' : (s === 'social_studies') ? '🗺️' : (s === 'religion') ? '🕌' : (s === 'puzzles') ? '🧩' : '📖';

      html += `
        <div class="curriculum-unit-card mb-4 bg-slate-50 border-2 border-slate-200 rounded-2xl overflow-hidden shadow-sm transition-all">
          <div class="curriculum-unit-header flex items-center justify-between p-3.5 bg-gradient-to-r from-slate-100 to-white cursor-pointer select-none" onclick="this.parentElement.classList.toggle('collapsed')">
            <div class="flex items-center gap-2.5">
              <span class="text-xl">${uIcon}</span>
              <h3 class="font-black text-slate-800 text-sm md:text-base">${window.EduUI.esc(unit.unitTitle)}</h3>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-xs font-extrabold px-2.5 py-1 bg-amber-100 text-amber-800 rounded-full border border-amber-300">${unit.lessons.length} دروس</span>
              <span class="unit-toggle-chevron text-slate-400 font-bold transition-transform text-sm">▼</span>
            </div>
          </div>
          <div class="curriculum-lessons-grid p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 bg-white">
      `;

      unit.lessons.forEach(lesson => {
        const isActive = (activeLessonKey === lesson.lessonKey || activeLessonKey === lesson.lessonId || activeLessonKey === lesson.lessonTitle);
        const activeClass = isActive ? 'active-lesson border-emerald-500 bg-emerald-50/80 shadow-md ring-2 ring-emerald-400' : 'border-slate-200 bg-white hover:border-sky-300 hover:bg-sky-50/50';
        const enc = (s) => encodeURIComponent(s).replace(/'/g, '%27');
        const escapedKey = enc(lesson.lessonKey);
        const escapedTitle = enc(lesson.lessonTitle);

        html += `
          <div class="curriculum-lesson-chip p-3 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between ${activeClass}"
               onclick="window.eduHeroesApp.selectLesson('${escapedKey}', '${g}', '${t}', '${s}', '${escapedTitle}')">
            <div class="flex items-start justify-between gap-1 mb-1.5">
              <span class="font-black text-slate-900 text-xs md:text-sm leading-snug">${window.EduUI.esc(lesson.lessonTitle)}</span>
              ${isActive ? '<span class="text-[10px] bg-emerald-600 text-white font-black px-1.5 py-0.5 rounded-md flex-shrink-0">الحالي</span>' : ''}
            </div>
            <div class="flex items-center justify-between text-slate-500 text-[11px] font-bold mt-1 pt-1 border-t border-slate-100">
              <span class="text-sky-700 bg-sky-50 px-1.5 py-0.5 rounded border border-sky-200">${lesson.sourcePage || 'درس'}</span>
              <span class="text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">⭐ ${lesson.questionCount} تحديات</span>
            </div>
          </div>
        `;
      });

      html += `
          </div>
        </div>
      `;
    });

    container.innerHTML = html;
  }

  selectLesson(lessonKey, grade, term, subject, encodedTitle) {
    const rawKey = decodeURIComponent(lessonKey);
    const title = encodedTitle ? decodeURIComponent(encodedTitle) : rawKey;
    console.log(`[EduHeroesApp] Navigating to lesson: ${rawKey} (${title}) in ${grade}-${term}-${subject}`);

    this.selectedGrade = grade;
    this.selectedTerm = term;
    this.selectedSubject = subject;
    this.activeLessonKey = rawKey;

    localStorage.setItem('eduheroes_grade', grade);
    localStorage.setItem('eduheroes_term', term);
    localStorage.setItem('eduheroes_subj', subject);
    localStorage.setItem('eduheroes_lesson', this.activeLessonKey);

    // Fetch questions for this lesson specifically
    const lessonQs = window.QuestionDB.getQuestionsByLesson(rawKey, { grade, term, subject, limit: 50 });
    if (lessonQs && lessonQs.length > 0) {
      this.activeQuestions = lessonQs;
    } else {
      const byTitle = window.QuestionDB.getQuestionsByLesson(title, { grade, term, subject, limit: 50 });
      if (byTitle && byTitle.length > 0) {
        this.activeQuestions = byTitle;
      } else {
        this.activeQuestions = window.QuestionDB.getQuestions({ grade, term, subject, limit: 50 });
      }
    }

    this.closeCurriculumIndexModal();
    const idea = window.QuestionDB.lessonIdeas[rawKey];
    if (idea) {
      // Short round that climbs: explain, then predict, then apply.
      const order = { explain: 0, predict: 1, apply: 2 };
      const mix = (list, k) => window.QuestionDB.shuffleArray([...list]).slice(0, k);
      // One or two questions come back from lessons already finished in this subject (spaced review).
      const old = Object.keys(window.AdventureMap.data.done).filter((k) => k !== rawKey && window.QuestionDB.lessonIdeas[k]);
      const back = mix(old, 2).flatMap((k) => mix(window.QuestionDB.getQuestionsByLesson(k, { grade, term, subject }), 1));
      this.activeQuestions = mix(lessonQs, back.length ? 4 : 6)
        .sort((a, b) => (order[a.stage] || 0) - (order[b.stage] || 0)).concat(back);
      this.showLessonBadge(lessonQs[0]);
      this.updateBreadcrumb();
      this.showCard('💡', window.EduUI.esc(idea.title), window.EduUI.esc(idea.idea),
        [{ label: subject === 'english' ? 'Play' : 'يلا نلعب', run: () => this.startRound() },
          { label: subject === 'english' ? '🔊 Listen' : '🔊 اسمع', run: () => window.GameRouter.playAudio(idea.idea) }]);
      if (window.GameRouter) window.GameRouter.playAudio(idea.idea);
    } else {
      this.startRound();
    }
  }

  prevLesson() {
    if (!window.QuestionDB) return;
    const flatLessons = window.QuestionDB.getAllLessonsFlat({ grade: this.selectedGrade, term: this.selectedTerm, subject: this.selectedSubject });
    if (!flatLessons || flatLessons.length <= 1) return;

    const currentKey = this.activeLessonKey || (this.currentQuestion && this.currentQuestion.lessonId) || '';
    const currentIdx = flatLessons.findIndex(l => l.lessonKey === currentKey || l.lessonId === currentKey || l.lessonTitle === currentKey);

    const prevIdx = (currentIdx > 0) ? currentIdx - 1 : flatLessons.length - 1;
    const target = flatLessons[prevIdx];
    if (target) {
      this.selectLesson(target.lessonKey, this.selectedGrade, this.selectedTerm, this.selectedSubject, encodeURIComponent(target.lessonTitle));
    }
  }

  nextLesson() {
    if (!window.QuestionDB) return;
    const flatLessons = window.QuestionDB.getAllLessonsFlat({ grade: this.selectedGrade, term: this.selectedTerm, subject: this.selectedSubject });
    if (!flatLessons || flatLessons.length <= 1) return;

    const currentKey = this.activeLessonKey || (this.currentQuestion && this.currentQuestion.lessonId) || '';
    const currentIdx = flatLessons.findIndex(l => l.lessonKey === currentKey || l.lessonId === currentKey || l.lessonTitle === currentKey);

    const nextIdx = (currentIdx >= 0 && currentIdx < flatLessons.length - 1) ? currentIdx + 1 : 0;
    const target = flatLessons[nextIdx];
    if (target) {
      this.selectLesson(target.lessonKey, this.selectedGrade, this.selectedTerm, this.selectedSubject, encodeURIComponent(target.lessonTitle));
    }
  }

  showToast(message) {
    let toast = document.getElementById('eduToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'eduToast';
      toast.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900/90 text-white font-extrabold text-sm px-5 py-2.5 rounded-2xl shadow-xl z-50 pointer-events-none transition-all duration-300 opacity-0 transform translate-y-4';
      document.body.appendChild(toast);
    }
    toast.innerText = message;
    toast.classList.remove('opacity-0', 'translate-y-4');
    toast.classList.add('opacity-100', 'translate-y-0');
    setTimeout(() => {
      toast.classList.remove('opacity-100', 'translate-y-0');
      toast.classList.add('opacity-0', 'translate-y-4');
    }, 2500);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.eduHeroesApp = new EduHeroesApp();
});
