/**
 * EduHeroes — Master Quest Engine (khan_duo_engine.js)
 * Inspired by Duolingo & Khan Academy Kids.
 * 
 * Features:
 * 1. Graded Difficulty Tiers (متدرج في الصعوبات):
 *    - Level 1: Novice Explorer (استكشاف وتمييز مباشر - visual hint & guided scaffold)
 *    - Level 2: Practitioner (تطبيق عملي وممارسة - standard choices & on-demand hints)
 *    - Level 3: Master Champion (ألغاز وتحديات خان المعمقة - reverse logic & puzzle solving)
 * 2. Duolingo Word-Bank Tile Assembly (بناء الجمل والمعادلات بالبلاطات التفاعلية)
 *    - Clickable chunky tiles, acoustic pronunciation, reversible assembly dropzone.
 *    - Normal speech (🔊) & Turtle Mode (🐢 نطق متأنٍ بطيء).
 * 3. Khan Academy Step-by-Step Progressive Hints (التلميحات المتدرجة خطوة بخطوة 💡)
 *    - Hint 1: Concept Reminder -> Hint 2: Guiding Step -> Hint 3: Worked Solution.
 * 4. Khan Academy Interactive Scratchpad / Whiteboard (السبورة التفاعلية للرسم والحساب ✏️)
 *    - In-place overlay canvas for doodling math carries and underlining text.
 * 5. Duolingo Hearts (❤️❤️❤️❤️❤️), Streak System (🔥), & Celebratory Bottom Drawer.
 */

(function (window) {
  'use strict';

  class KhanDuoEngine {
    constructor(options = {}) {
      this.container = options.container;
      this.question = options.question || {};
      this.onComplete = options.onComplete || (() => {});
      this.onPlayAudio = options.onPlayAudio || (() => {});

      // Subject & Mastery State
      this.subject = String(this.question.subject || 'arabic').toLowerCase();
      this.isEnglishMode = window.EduUI.isEnglish(this.question);
      this.storageKey = `eduheroes_mastery_${this.subject}`;
      this.currentLevel = parseInt(localStorage.getItem(this.storageKey) || '2', 10);
      if (this.currentLevel < 1) this.currentLevel = 1;
      if (this.currentLevel > 3) this.currentLevel = 3;

      // Duolingo Gamification Stats
      this.hearts = parseInt(localStorage.getItem('eduheroes_duo_hearts') || '5', 10);
      this.maxHearts = 5;
      this.streakConsecutiveCorrect = parseInt(localStorage.getItem('eduheroes_duo_consecutive') || '0', 10);

      // Mechanic state
      this.mode = 'choice'; // 'word_bank', 'choice', 'puzzle_cloze'
      this.targetAnswer = '';
      this.wordTilesPool = [];
      this.assembledWords = [];
      this.selectedChoice = null;
      this.isEvaluated = false;
      this.isSolved = false;
      this.mistakes = 0;
      this.hintsUsed = 0;

      // Bound event listeners
      this._boundResize = null;

      // Khan Hints State
      this.revealedHintSteps = 0;
      this.hintsList = [];

      // Scratchpad State
      this.scratchpadActive = false;
      this.isDrawing = false;
      this.scratchColor = '#0284c7'; // default blue
      this.scratchCanvas = null;
      this.scratchCtx = null;
    }

    init() {
      if (!this.container) return;
      this.removeDrawer();
      this.container.innerHTML = '';
      this.assembledWords = [];
      this.selectedChoice = null;
      this.isEvaluated = false;

      this.analyzeQuestionMechanic();
      this.generateKhanHints();
      this.render();
      this.setupScratchpad();

    }

    /**
     * Ordered items (sentences, number paths) and spelling use tiles; everything else is a choice.
     */
    analyzeQuestionMechanic() {
      const q = this.question;
      this.targetAnswer = String(q.targetAnswer || '').trim();
      this.sequence = Array.isArray(q.sequence) ? q.sequence.map(String) : null;
      if (q.isSpelling) {
        this.sequence = [...q.optionsPool];
      }
      this.mode = this.sequence ? 'word_bank' : 'choice';
    }

    /**
     * Generates 3 progressive Khan Academy hints based on curriculum reference and pedagogical objective.
     */
    generateKhanHints() {
      const en = this.isEnglishMode;
      const first = this.sequence ? this.sequence[0] : '';
      const last = this.sequence ? this.sequence[this.sequence.length - 1] : '';
      let h1; let h2;
      if (this.question.isSpelling) {
        h1 = en ? `💡 The word has ${this.sequence.length} letters. Say it slowly.` : `💡 الكلمة مكونة من ${this.sequence.length} حروف. انطقها ببطء.`;
        h2 = en ? `🔍 It starts with "${first}" and ends with "${last}".` : `🔍 تبدأ بالحرف «${first}» وتنتهي بالحرف «${last}».`;
      } else if (this.sequence) {
        h1 = en ? `💡 You need ${this.sequence.length} tiles. Not every tile is needed.` : `💡 تحتاج إلى ${this.sequence.length} بلاطات، وقد توجد بلاطة زائدة.`;
        h2 = en ? `🔍 Start with "${first}".` : `🔍 ابدأ بـ «${first}».`;
      } else {
        const wrong = (this.question.optionsPool || []).find((o) => String(o).trim() !== this.targetAnswer);
        h1 = en ? '💡 Read the question again and find the key word.' : (this.subject === 'mathematics'
          ? '💡 اقرأ السؤال مرة أخرى، وجرّب الحل على السبورة ✏️.'
          : '💡 اقرأ السؤال مرة أخرى وحدد الكلمة المهمة فيه.');
        h2 = en ? `🔍 It is not "${wrong}".` : `🔍 الإجابة ليست «${wrong}».`;
      }
      const explained = String(this.question.explanation || '').trim();
      const h3 = (en ? `🎯 The answer is: "${this.targetAnswer}".` : `🎯 الإجابة هي: «${this.targetAnswer}».`) + (explained ? ` ${explained}` : '');

      this.hintsList = [h1, h2, h3];
      this.revealedHintSteps = (this.currentLevel === 1) ? 1 : 0; // Beginners see the first hint
    }

    /**
     * Set the student's mastery difficulty level
     */
    setMasteryLevel(lvl) {
      if (lvl < 1 || lvl > 3) return;
      this.currentLevel = lvl;
      localStorage.setItem(this.storageKey, lvl.toString());
      if (window.soundSynth) window.soundSynth.playPop();
      this.init();
    }

    render() {
      const q = this.question;
      const esc = window.EduUI.esc;
      const lvl = this.currentLevel;

      // Level Badge Strings
      const levelBadges = this.isEnglishMode ? [
        { lvl: 1, labelAr: 'Beginner • Explore', icon: '🌱', desc: 'Scaffolded hints & accessible choices' },
        { lvl: 2, labelAr: 'Practice • Apply', icon: '🧭', desc: 'Balanced challenges & application' },
        { lvl: 3, labelAr: 'Master • Khan Quest', icon: '👑', desc: 'Deep logic & mastery puzzles' }
      ] : [
        { lvl: 1, labelAr: 'مبتدئ • استكشاف', icon: '🌱', desc: 'تلميحات مساعدة وخيارات ميسرة' },
        { lvl: 2, labelAr: 'متمرس • تطبيق', icon: '🧭', desc: 'تطبيق عملي وتحديات متوازنة' },
        { lvl: 3, labelAr: 'خبير • ألغاز خان', icon: '👑', desc: 'تفكير استنتاجي وألغاز عميقة' }
      ];

      // Hearts string
      const heartsStr = '❤️'.repeat(this.hearts) + '🖤'.repeat(Math.max(0, this.maxHearts - this.hearts));

      let contentHtml = '';
      if (this.mode === 'word_bank') {
        contentHtml = this.renderWordBankMode();
      } else {
        contentHtml = this.renderChoiceMode();
      }

      const html = `
        <div class="khan-duo-root w-full h-full flex flex-col justify-between p-4 md:p-6 select-none relative overflow-y-auto" dir="${this.isEnglishMode ? 'ltr' : 'rtl'}">
          
          <!-- Top Khan-Duo HUD Strip -->
          <div class="khan-duo-topbar flex flex-wrap items-center justify-between gap-3 mb-3 pb-3 border-b border-slate-200">
            
            <div class="duo-streak-badge flex items-center gap-1 px-3 py-1 bg-amber-50 border border-amber-200 rounded-full text-amber-900 font-bold">
              <span>🔥</span> <span>${this.isEnglishMode ? `${this.streakConsecutiveCorrect} in a row` : `${this.streakConsecutiveCorrect} ورا بعض`}</span>
            </div>

            <!-- Right: Khan Scratchpad & Audio Tools -->
            <div class="flex items-center gap-2">
              <button id="btnToggleScratchpad" class="btn-khan-tool px-3 py-1 bg-white hover:bg-sky-50 border border-sky-300 rounded-xl text-sky-800 text-xs font-bold shadow-sm flex items-center gap-1 transition-all"
                onclick="window.activeEngine.toggleScratchpad()">
                <span>✏️</span>
                <span>${this.isEnglishMode ? 'Whiteboard' : 'سبورة الشرح'}</span>
              </button>
              <button class="btn-khan-tool px-3 py-1 bg-white hover:bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-800 text-xs font-bold shadow-sm flex items-center gap-1 transition-all"
                onclick="window.activeEngine.speakPrompt(1.0)">
                <span>🔊</span>
                <span>${this.isEnglishMode ? 'Listen' : 'استمع'}</span>
              </button>
              <button class="btn-khan-tool px-2.5 py-1 bg-white hover:bg-amber-50 border border-amber-300 rounded-xl text-amber-800 text-xs font-bold shadow-sm flex items-center gap-1 transition-all"
                onclick="window.activeEngine.speakPrompt(0.65)"
                title="${this.isEnglishMode ? 'Slow speech' : 'نطق هادئ ومتأنٍ'}">
                <span>🐢</span>
              </button>
            </div>
          </div>

          <!-- Main Pedagogical Quest Stage -->
          <div class="khan-duo-stage flex-1 flex flex-col justify-center items-center w-full max-w-3xl mx-auto my-2">
            
            <!-- Question Prompt Card (Khan Style Clean Typography) -->
            <div class="w-full bg-white border-2 border-slate-200 rounded-3xl p-5 md:p-6 shadow-sm mb-4 text-center relative overflow-hidden">
              <div class="absolute top-0 right-0 left-0 h-1.5 bg-gradient-to-r from-emerald-400 via-sky-400 to-amber-400"></div>
              
              <h2 class="text-xl md:text-2xl font-black text-slate-800 leading-snug" id="khanPromptText">
                ${esc(q.prompt)}
              </h2>
              ${window.EduVisual.draw(q)}

            </div>

            <!-- Dynamic Interactive Core (Word Bank, Multiple Choice, or Puzzle) -->
            ${contentHtml}

            <!-- Khan Progressive Hints Drawer -->
            <div class="w-full mt-4" id="khanHintsContainer">
              ${this.renderKhanHintsSection()}
            </div>

          </div>

          <!-- Duolingo Bottom Evaluation Action Bar -->
          <div class="khan-duo-footer w-full max-w-3xl mx-auto pt-3 border-t border-slate-200 flex items-center justify-between">
            <button class="px-4 py-2 text-slate-500 hover:text-slate-800 font-bold text-sm rounded-xl transition-all"
              onclick="window.activeEngine.requestNextHint()">
              ${this.isEnglishMode ? '💡 Help me' : '💡 ساعدني'}
            </button>

            <button id="btnDuoCheck" class="px-8 py-3 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-black text-lg rounded-2xl shadow-lg transition-all flex items-center gap-2"
              onclick="window.activeEngine.evaluateAnswer()">
              <span>✓</span>
              <span>${this.isEnglishMode ? 'Check Answer' : 'تحقق من الإجابة'}</span>
            </button>
          </div>

          <!-- Bottom Evaluation Feedback Sheet (Duolingo Style Drawer) -->
          <div id="duoFeedbackDrawer" class="duo-feedback-drawer fixed bottom-0 right-0 left-0 p-5 md:p-6 shadow-2xl transition-all duration-300 translate-y-full z-50 rounded-t-3xl" dir="${this.isEnglishMode ? 'ltr' : 'rtl'}" style="display: none;">
            <div class="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
              <div class="flex items-center gap-4 text-white">
                <span id="duoDrawerIcon" class="text-4xl md:text-5xl">🎉</span>
                <div>
                  <h3 id="duoDrawerTitle" class="text-xl md:text-2xl font-black">${this.isEnglishMode ? 'Awesome!' : 'ممتاز يا بطل!'}</h3>
                  <p id="duoDrawerMsg" class="text-xs md:text-sm font-semibold opacity-90">${this.isEnglishMode ? 'Accurate answer' : 'إجابة صحيحة ومتقنة تماماً'}</p>
                </div>
              </div>
              <div class="flex items-center gap-3">
                <button id="duoDrawerNextBtn" class="px-8 py-3.5 bg-white text-emerald-800 hover:bg-slate-50 active:scale-95 font-black text-base md:text-lg rounded-2xl shadow-md transition-all flex items-center gap-2">
                  <span>${this.isEnglishMode ? 'Continue' : 'استمر'}</span>
                  <span>➔</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Khan Scratchpad Canvas Overlay -->
          <div id="scratchpadOverlay" class="absolute inset-0 bg-white/95 backdrop-blur-xs z-30 flex flex-col rounded-3xl" style="display: none !important;">
            <!-- Floating Scratchpad Tools -->
            <div class="bg-slate-900/90 text-white px-5 py-2.5 rounded-full self-center mt-3 shadow-xl flex items-center gap-3 border border-slate-700">
              <span class="text-xs font-bold">${this.isEnglishMode ? 'Whiteboard' : 'سبورة الشرح'} ✏️</span>
              <div class="flex items-center gap-2">
                <button class="w-6 h-6 rounded-full bg-sky-400 border-2 ${this.scratchColor === '#0284c7' ? 'border-white scale-110 shadow-sm' : 'border-transparent'}" onclick="window.activeEngine.setScratchColor('#0284c7')" title="أزرق"></button>
                <button class="w-6 h-6 rounded-full bg-amber-400 border-2 ${this.scratchColor === '#f59e0b' ? 'border-white scale-110 shadow-sm' : 'border-transparent'}" onclick="window.activeEngine.setScratchColor('#f59e0b')" title="أصفر"></button>
                <button class="w-6 h-6 rounded-full bg-emerald-400 border-2 ${this.scratchColor === '#10b981' ? 'border-white scale-110 shadow-sm' : 'border-transparent'}" onclick="window.activeEngine.setScratchColor('#10b981')" title="أخضر"></button>
                <button class="w-6 h-6 rounded-full bg-rose-400 border-2 ${this.scratchColor === '#f43f5e' ? 'border-white scale-110 shadow-sm' : 'border-transparent'}" onclick="window.activeEngine.setScratchColor('#f43f5e')" title="وردي"></button>
              </div>
              <div class="h-4 w-px bg-slate-700"></div>
              <button class="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-xs font-bold rounded-lg border border-slate-600 transition-all" onclick="window.activeEngine.clearScratchpad()">${this.isEnglishMode ? 'Clear' : 'مسح'} ↺</button>
              <button class="px-3 py-1 bg-rose-600 hover:bg-rose-500 text-xs font-bold rounded-lg transition-all" onclick="window.activeEngine.toggleScratchpad()">${this.isEnglishMode ? 'Close' : 'إغلاق'} ✕</button>
            </div>
            <!-- Drawing Canvas Element -->
            <canvas id="scratchCanvas" class="flex-1 w-full h-full cursor-crosshair rounded-b-3xl"></canvas>
          </div>

        </div>
      `;

      this.container.innerHTML = html;
      window.activeEngine = this;

      this.attachCoreEvents();
    }

    /**
     * Duolingo Word Bank Mode Renderer
     */
    renderWordBankMode() {
      // Extra tiles come from the item's own options and appear from level 2 up.
      const extras = this.question.isSpelling ? [] : (this.question.optionsPool || [])
        .map(String).filter((o) => !this.sequence.includes(o));
      const pool = this.shuffleArray([...this.sequence, ...extras.slice(0, this.currentLevel - 1)]);

      // Assign stable unique IDs to each tile to handle duplicate surface words safely
      this.wordTilesPool = pool.map((word, idx) => ({
        id: `duo_tile_${idx}`,
        text: word,
        index: idx
      }));

      return `
        <div class="w-full flex flex-col items-center gap-4 my-2">
          
          <!-- Dropzone / Sentence Assembly Zone -->
          <div class="w-full min-h-[72px] p-3 bg-slate-50 border-2 border-dashed border-emerald-400 rounded-2xl flex flex-wrap items-center justify-center gap-2 shadow-inner transition-all"
            id="duoAssemblyZone" dir="${this.isEnglishMode ? 'ltr' : 'rtl'}">
            <span class="text-slate-400 text-sm font-semibold pointer-events-none" id="duoAssemblyPlaceholder">
              ${this.isEnglishMode ? 'Tap the tiles in order...' : 'المس البلاطات بالترتيب...'}
            </span>
          </div>

          <!-- Tactile Word Bank Tiles -->
          <div class="w-full flex flex-wrap items-center justify-center gap-2.5 p-3 bg-white border border-slate-200 rounded-2xl shadow-sm"
            id="duoWordBank" dir="${this.isEnglishMode ? 'ltr' : 'rtl'}">
            ${this.wordTilesPool.map((tile) => `
              <button class="duo-word-tile px-4 py-2.5 bg-white hover:bg-emerald-50 active:scale-95 border-2 border-slate-300 hover:border-emerald-500 rounded-2xl text-slate-800 font-extrabold text-base md:text-lg shadow-sm transition-all"
                id="${tile.id}"
                data-tile-id="${tile.id}"
                onclick="window.activeEngine.tapWordTile('${tile.id}')">
                ${window.EduUI.esc(tile.text)}
              </button>
            `).join('')}
          </div>

          <div class="flex items-center gap-2">
            <button class="px-4 py-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all"
              onclick="window.activeEngine.resetAssembly()">
              ${this.isEnglishMode ? '↺ Reset Order' : '↺ تفريغ وإعادة الترتيب'}
            </button>
          </div>
        </div>
      `;
    }

    /**
     * Multiple Choice Card Quest Renderer
     */
    renderChoiceMode() {
      const options = this.getPreparedOptions();
      const badgeLetters = (this.subject === 'english') ? ['A', 'B', 'C', 'D'] : ['أ', 'ب', 'ج', 'د'];

      return `
        <div class="w-full grid grid-cols-1 md:grid-cols-2 gap-3.5 my-2" id="khanOptionsGrid">
          ${options.map((opt, idx) => `
            <button class="khan-choice-card w-full p-4 bg-white hover:bg-emerald-50/60 active:scale-[0.98] border-2 border-slate-200 hover:border-emerald-400 rounded-2xl shadow-sm transition-all flex items-center justify-between text-right group"
              data-option="${window.EduUI.esc(opt)}"
              onclick="window.activeEngine.selectChoiceOption(this.dataset.option, this)">
              <div class="flex items-center gap-3 flex-1">
                <span class="w-9 h-9 rounded-xl bg-slate-100 group-hover:bg-emerald-100 group-hover:text-emerald-800 text-slate-600 font-black text-sm flex items-center justify-center transition-all">
                  ${badgeLetters[idx] || (idx + 1)}
                </span>
                <span class="text-base md:text-lg font-bold text-slate-800 leading-snug">
                  ${window.EduUI.esc(opt)}
                </span>
              </div>
              <span class="choice-check-radio" aria-hidden="true"></span>
            </button>
          `).join('')}
        </div>
      `;
    }

    /** The item's own options: three at level 1, four otherwise. */
    getPreparedOptions() {
      return window.EduUI.pickOptions(this.question, this.currentLevel === 1 ? 3 : 4);
    }

    /**
     * Render Khan Hints Section
     */
    renderKhanHintsSection() {
      if (this.revealedHintSteps === 0) {
        return '';
      }

      return `
        <div class="w-full bg-amber-50/80 border border-amber-200 rounded-2xl p-4 shadow-sm animate-fadeIn">
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs font-black text-amber-900 flex items-center gap-1">
              <span>💡</span>
              <span>${this.isEnglishMode ? `Hint ${this.revealedHintSteps} of ${this.hintsList.length}` : `تلميح ${this.revealedHintSteps} من ${this.hintsList.length}`}</span>
            </span>
            ${this.revealedHintSteps < this.hintsList.length ? `
              <button class="text-xs font-bold text-sky-800 hover:underline" onclick="window.activeEngine.requestNextHint()">
                ${this.isEnglishMode ? '+ Extra Hint' : '+ تلميح إضافي'}
              </button>
            ` : ''}
          </div>
          <div class="space-y-2">
            ${this.hintsList.slice(0, this.revealedHintSteps).map((hint, idx) => `
              <div class="p-2.5 bg-white rounded-xl border border-amber-100 text-xs font-bold text-slate-800 leading-relaxed shadow-xs">
                ${window.EduUI.esc(hint)}
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    requestNextHint() {
      if (this.revealedHintSteps < this.hintsList.length) {
        this.revealedHintSteps++;
        this.hintsUsed++;
        if (window.EduLog) window.EduLog.hintShown(this.revealedHintSteps);
        if (window.soundSynth) window.soundSynth.playPop();
        const container = document.getElementById('khanHintsContainer');
        if (container) {
          container.innerHTML = this.renderKhanHintsSection();
        }
      }
    }

    /**
     * Word Bank Tile Tap Handler (uses unique tileId)
     */
    tapWordTile(tileId) {
      if (this.isEvaluated) return;
      const tile = this.wordTilesPool.find(t => t.id === tileId);
      if (!tile || this.assembledWords.some(t => t.id === tileId)) return;

      if (window.soundSynth) window.soundSynth.playPop();

      this.assembledWords.push(tile);
      const btn = document.getElementById(tileId);
      if (btn) {
        btn.disabled = true;
        btn.classList.add('opacity-30', 'scale-95', 'pointer-events-none');
      }

      // Pronounce word tile
      if (window.speechEngine) {
        window.speechEngine.speak(tile.text);
      }

      this.updateAssemblyZone();
    }

    updateAssemblyZone() {
      const zone = document.getElementById('duoAssemblyZone');
      if (!zone) return;

      if (this.assembledWords.length === 0) {
        zone.innerHTML = `
          <span class="text-slate-400 text-sm font-semibold pointer-events-none" id="duoAssemblyPlaceholder">
            ${this.isEnglishMode ? 'Tap the tiles in order...' : 'المس البلاطات بالترتيب...'}
          </span>
        `;
        return;
      }

      zone.innerHTML = this.assembledWords.map((tile, idx) => `
        <span class="duo-assembled-pill px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-base rounded-2xl shadow-sm cursor-pointer active:scale-95 transition-all inline-flex items-center gap-2"
          onclick="window.activeEngine.removeAssembledWord(${idx})">
          <span>${window.EduUI.esc(tile.text)}</span>
          <small class="opacity-70 text-xs">✕</small>
        </span>
      `).join('');
    }

    removeAssembledWord(idx) {
      if (this.isEvaluated) return;
      if (window.soundSynth) window.soundSynth.playPop();

      const removedTile = this.assembledWords.splice(idx, 1)[0];
      if (removedTile) {
        const btn = document.getElementById(removedTile.id);
        if (btn) {
          btn.disabled = false;
          btn.classList.remove('opacity-30', 'scale-95', 'pointer-events-none');
        }
      }

      this.updateAssemblyZone();
    }

    resetAssembly() {
      if (this.isEvaluated) return;
      if (window.soundSynth) window.soundSynth.playPop();

      this.assembledWords = [];
      this.updateAssemblyZone();

      const tiles = document.querySelectorAll('.duo-word-tile');
      tiles.forEach(t => {
        t.disabled = false;
        t.classList.remove('opacity-30', 'scale-95', 'pointer-events-none');
      });
    }

    /**
     * Multiple Choice Selection Handler
     */
    selectChoiceOption(opt, btn) {
      if (this.isEvaluated) return;
      if (window.soundSynth) window.soundSynth.playPop();

      this.selectedChoice = opt;

      this.container.querySelectorAll('.khan-choice-card').forEach((c) => {
        c.classList.toggle('is-picked', c === btn);
        c.setAttribute('aria-pressed', String(c === btn));
      });

      // Pronounce selected text
      if (window.speechEngine) {
        window.speechEngine.speak(opt);
      }
    }

    /**
     * Evaluate Answer & Trigger Duolingo Drawer
     */
    evaluateAnswer() {
      if (this.isEvaluated) return;

      let isCorrect = false;

      const nothing = this.mode === 'word_bank' ? this.assembledWords.length === 0 : !this.selectedChoice;
      if (nothing) {
        const msg = this.isEnglishMode ? 'Choose an answer first!' : 'اختر إجابة أولاً يا بطل!';
        if (window.eduHeroesApp) window.eduHeroesApp.showToast(msg);
        return;
      }
      if (this.mode === 'word_bank') {
        isCorrect = this.assembledWords.length === this.sequence.length &&
          this.assembledWords.every((t, i) => t.text === this.sequence[i]);
      } else {
        isCorrect = this.selectedChoice.trim() === this.targetAnswer;
      }
      if (!isCorrect) this.mistakes++;

      this.isEvaluated = true;
      this.markChoices();
      this.showEvaluationDrawer(isCorrect);
    }

    /** Only now, after checking, does any card turn green: the right one. */
    markChoices() {
      this.container.querySelectorAll('.khan-choice-card').forEach((c) => {
        const mark = c.querySelector('.choice-check-radio');
        const right = c.dataset.option.trim() === this.targetAnswer;
        if (right) { c.classList.add('is-right'); mark.textContent = '✓'; }
        else if (c.classList.contains('is-picked')) { c.classList.add('is-wrong'); mark.textContent = '✕'; }
        c.classList.remove('is-picked');
      });
    }

    showEvaluationDrawer(isCorrect) {
      const why = String(this.question.explanation || '').trim();
      const earnedXp = this.currentLevel === 3 ? 40 : 25;
      let drawer = document.getElementById('duoFeedbackDrawer');
      if (!drawer) return;

      // Ensure drawer is mounted to body to escape any container clipping or scroll transforms
      if (drawer.parentElement !== document.body) {
        document.body.appendChild(drawer);
      }

      const titleEl = document.getElementById('duoDrawerTitle');
      const msgEl = document.getElementById('duoDrawerMsg');
      const iconEl = document.getElementById('duoDrawerIcon');
      const nextBtn = document.getElementById('duoDrawerNextBtn');

      drawer.style.display = 'block';

      if (isCorrect) {
        // Correct celebration
        drawer.className = 'duo-feedback-drawer fixed bottom-0 right-0 left-0 p-5 md:p-6 shadow-2xl bg-emerald-700 rounded-t-3xl border-t-4 border-emerald-400 transition-all duration-300 z-50';
        iconEl.innerText = (this.currentLevel === 3) ? '👑' : '🎉';
        titleEl.innerText = (this.currentLevel === 3) 
          ? (this.isEnglishMode ? 'Brilliant! Mastery Crown 👑' : 'مذهل! تاج الإتقان لك 👑')
          : (this.isEnglishMode ? 'Great job! Correct Answer 🎉' : 'ممتاز يا بطل! إجابة صحيحة');
        msgEl.innerText = this.isEnglishMode
          ? (why || `Well done! (+${earnedXp} XP)`)
          : (why || `أحسنت! (+${earnedXp} XP)`);

        if (typeof confetti === 'function') {
          confetti({ particleCount: 40, spread: 60, origin: { y: 0.8 } });
        }

        this.streakConsecutiveCorrect++;
        localStorage.setItem('eduheroes_duo_consecutive', String(this.streakConsecutiveCorrect));
        if (this.hearts < this.maxHearts) {
          this.hearts++;
          localStorage.setItem('eduheroes_duo_hearts', String(this.hearts));
        }
        if (this.streakConsecutiveCorrect % 3 === 0 && this.currentLevel < 3) {
          // Adaptive Level Step Up
          this.currentLevel++;
          localStorage.setItem(this.storageKey, this.currentLevel.toString());
          msgEl.innerText += this.isEnglishMode
            ? ` • Promoted to Level (${this.currentLevel})!`
            : ` • تم ترقيتك للمستوى (${this.currentLevel})!`;
        }

        nextBtn.onclick = () => {
          this.closeDrawer();
          this.onComplete({
            success: true,
            xp: earnedXp
          });
        };

      } else {
        // Incorrect / Khan Guiding Feedback
        drawer.className = 'duo-feedback-drawer fixed bottom-0 right-0 left-0 p-5 md:p-6 shadow-2xl bg-amber-700 rounded-t-3xl border-t-4 border-amber-400 transition-all duration-300 z-50';
        iconEl.innerText = '💡';
        titleEl.innerText = this.isEnglishMode
          ? 'Good try! Let us learn it:'
          : 'محاولة جيدة! هيا نتعلمها:';
        msgEl.innerText = this.isEnglishMode
          ? `The answer is "${this.targetAnswer}". ${why}`
          : `الإجابة: «${this.targetAnswer}». ${why}`;

        if (window.soundSynth) window.soundSynth.playPop();

        this.streakConsecutiveCorrect = 0;
        localStorage.setItem('eduheroes_duo_consecutive', '0');

        nextBtn.className = 'px-8 py-3.5 bg-white text-amber-900 hover:bg-slate-50 active:scale-95 font-black text-base md:text-lg rounded-2xl shadow-md transition-all flex items-center gap-2';
        nextBtn.innerHTML = this.isEnglishMode
          ? `<span>Got it! Next</span> <span>➔</span>`
          : `<span>فهمت! التالي</span> <span>➔</span>`;

        nextBtn.onclick = () => {
          this.closeDrawer();
          this.onComplete({
            success: false,
            xp: 0
          });
        };
      }

      // Slide drawer up smoothly
      requestAnimationFrame(() => {
        drawer.classList.remove('translate-y-full');
      });
    }

    closeDrawer() {
      const drawer = document.getElementById('duoFeedbackDrawer');
      if (drawer) {
        drawer.classList.add('translate-y-full');
        setTimeout(() => {
          drawer.style.display = 'none';
        }, 300);
      }
    }

    /**
     * Interactive Scratchpad (Whiteboard Canvas)
     */
    setupScratchpad() {
      const canvas = document.getElementById('scratchCanvas');
      if (!canvas) return;

      this.scratchCanvas = canvas;
      this.scratchCtx = canvas.getContext('2d');

      if (this._boundResize) window.removeEventListener('resize', this._boundResize);
      this._boundResize = () => {
        if (!this.scratchCanvas || !this.scratchCanvas.parentElement) return;
        this.scratchCanvas.width = this.scratchCanvas.parentElement.clientWidth;
        this.scratchCanvas.height = this.scratchCanvas.parentElement.clientHeight;
        if (this.scratchCtx) {
          this.scratchCtx.lineWidth = 3;
          this.scratchCtx.lineCap = 'round';
          this.scratchCtx.strokeStyle = this.scratchColor;
        }
      };

      this._boundResize();
      window.addEventListener('resize', this._boundResize, { passive: true });

      const start = (e) => {
        this.isDrawing = true;
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left;
        const y = (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top;
        this.scratchCtx.beginPath();
        this.scratchCtx.moveTo(x, y);
      };

      const draw = (e) => {
        if (!this.isDrawing) return;
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left;
        const y = (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top;
        this.scratchCtx.lineTo(x, y);
        this.scratchCtx.stroke();
      };

      const stop = () => {
        this.isDrawing = false;
      };

      canvas.style.touchAction = 'none';
      canvas.addEventListener('pointerdown', start);
      canvas.addEventListener('pointermove', draw);
      canvas.addEventListener('pointerup', stop);
      canvas.addEventListener('pointerleave', stop);
    }

    toggleScratchpad() {
      const overlay = document.getElementById('scratchpadOverlay');
      if (!overlay) return;

      this.scratchpadActive = !this.scratchpadActive;
      if (this.scratchpadActive) {
        overlay.style.setProperty('display', 'flex', 'important');
      } else {
        overlay.style.setProperty('display', 'none', 'important');
      }

      if (this.scratchpadActive && this.scratchCanvas) {
        this.scratchCanvas.width = overlay.clientWidth;
        this.scratchCanvas.height = overlay.clientHeight;
        this.scratchCtx.lineWidth = 3;
        this.scratchCtx.lineCap = 'round';
        this.scratchCtx.strokeStyle = this.scratchColor;
      }
    }

    setScratchColor(color) {
      this.scratchColor = color;
      if (this.scratchCtx) {
        this.scratchCtx.strokeStyle = color;
      }
    }

    clearScratchpad() {
      if (this.scratchCanvas && this.scratchCtx) {
        this.scratchCtx.clearRect(0, 0, this.scratchCanvas.width, this.scratchCanvas.height);
      }
    }

    speakPrompt(rate = 1.0) {
      if (window.speechEngine && this.question.prompt) {
        window.speechEngine.speak(this.question.prompt, rate);
      }
    }

    attachCoreEvents() {
      // Any additional container listeners
    }

    shuffleArray(arr) {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }

    /** The drawer is moved to <body> when shown, so it must be removed by hand. */
    removeDrawer() {
      document.querySelectorAll('#duoFeedbackDrawer').forEach((d) => d.remove());
    }

    destroy() {
      if (this._boundResize) {
        window.removeEventListener('resize', this._boundResize);
        this._boundResize = null;
      }
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      this.removeDrawer();
      if (this.container) this.container.innerHTML = '';
      this.assembledWords = [];
      this.wordTilesPool = [];
      this.selectedChoice = null;
      this.isEvaluated = false;
      this.isSolved = false;
    }
  }

  // Register in GameRouter if available
  if (window.GameRouter) {
    window.GameRouter.registerEngine('khan_duo', KhanDuoEngine);
  }

  window.KhanDuoEngine = KhanDuoEngine;
})(window);
