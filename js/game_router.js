/**
 * EduHeroes Game Router (game_router.js)
 * Decouples game mechanics from question data.
 * Manages auto-variety rotation across 6 playable kids games, manual picker pills,
 * and enforces strict engine cleanup (currentEngine.destroy()) on every question/mode switch.
 */

(function (window) {
  'use strict';

  class GameRouter {
    constructor() {
      this.engines = {};
      this.currentEngine = null;
      this.currentGameId = null;
      this.lastGameId = null;
      this.autoVariety = true;
      this.container = null;
      this.currentQuestion = null;
      this.onCompleteCallback = null;

      // Available 7 Games Catalog (Crisp compact titles for optimal HUD fit)
      this.gameCatalog = [
        { id: 'runner', nameAr: 'سباق', nameEn: 'Run', icon: '🏃' },
        { id: 'maze', nameAr: 'متاهة', nameEn: 'Maze', icon: '🧭' },
        { id: 'mirrors', nameAr: 'مرايا', nameEn: 'Mirrors', icon: '🔦' },
        { id: 'sling', nameAr: 'مقلاع', nameEn: 'Sling', icon: '🎯' },
        { id: 'khan_duo', nameAr: 'تحدي', nameEn: 'Khan & Duo', icon: '🏆' },
        { id: 'matching', nameAr: 'توصيل', nameEn: 'Match', icon: '✨' },
        { id: 'memory', nameAr: 'ذاكرة', nameEn: 'Memory', icon: '🃏' },
        { id: 'balloon', nameAr: 'بالونات', nameEn: 'Balloon', icon: '🎈' },
        { id: 'seesaw', nameAr: 'ميزان', nameEn: 'Balance', icon: '⚖️' },
        { id: 'word_builder', nameAr: 'كلمات', nameEn: 'Words', icon: '🧱' },
        { id: 'puzzle_city', nameAr: 'ألغاز', nameEn: 'Puzzles', icon: '🏰' },
        { id: 'space_garden', nameAr: 'حديقة', nameEn: 'Garden', icon: '🌱' },
        { id: 'concept_links', nameAr: 'أسباب', nameEn: 'Causes', icon: '🔗' }
      ];
    }

    registerEngine(id, engineClass) {
      this.engines[id] = engineClass;
      console.log(`[GameRouter] Registered engine: ${id}`);
    }

    setContainer(containerElement) {
      this.container = containerElement;
    }

    setOnComplete(callback) {
      this.onCompleteCallback = callback;
    }

    setAutoVariety(enabled) {
      this.autoVariety = !!enabled;
      this.updatePillsUI();
    }

    /**
     * Determines the optimal game for the given question based on compatibility
     * and auto-variety constraints (no two consecutive questions with same mechanic).
     */
    selectGameForQuestion(question, preferredGameId = null) {
      if (!question) return null;
      const compatible = this.compatibleGames(question);
      if (preferredGameId && compatible.includes(preferredGameId)) return preferredGameId;
      if (!this.autoVariety && compatible.includes(this.currentGameId)) return this.currentGameId;
      // A round opens with the race.
      if (!this.currentGameId && compatible.includes('runner')) return 'runner';
      // The two long journeys are the same every time, so a round meets each of them once at most.
      const long = ['space_garden', 'concept_links']; const rest = compatible.filter((g) => !long.includes(g) || !(this.met = this.met || new Set()).has(g));
      const fresh = (rest.length ? rest : compatible).filter((g) => g !== this.currentGameId);
      const pool = fresh.length ? fresh : compatible;
      return pool[Math.floor(Math.random() * pool.length)] || null;
    }

    /** QuestionDB decides which games can really ask a question; the router only obeys. */
    compatibleGames(question) {
      return ((question && question.compatibleGames) || []).filter((g) => this.engines[g]);
    }

    /**
     * Loads and renders a question into the appropriate game engine
     */
    loadQuestion(question, requestedGameId = null) {
      if (!this.container) {
        console.error('[GameRouter] No container element bound!');
        return;
      }

      this.currentQuestion = question;
      const gameId = this.selectGameForQuestion(question, requestedGameId);

      this.switchEngine(gameId, question);
    }

    /**
     * Strict lifecycle cleanup and switch to a new engine
     */
    switchEngine(gameId, question = null) {
      const q = question || this.currentQuestion;
      const allowed = this.compatibleGames(q);
      if (!allowed.includes(gameId)) gameId = allowed[0];

      // A race goes on with the next question instead of starting again.
      if (q && this.currentEngine && this.currentGameId === gameId && typeof this.currentEngine.next === 'function' && this.currentEngine.root && this.container.contains(this.currentEngine.root)) {
        const same = this.currentEngine; this.startedAt = Date.now(); same.mistakes = 0; same.hintsUsed = 0; let sent = false;
        same.onComplete = (result) => { if (sent || this.currentEngine !== same) return; sent = true; this.handleQuestionComplete({ ...result, mistakes: same.mistakes || 0, hintsUsed: same.hintsUsed || 0, latencyMs: Date.now() - this.startedAt }); };
        same.next(q, this.round); return;
      }

      // 1. Strict cleanup of previous engine
      if (this.currentEngine) {
        try {
          if (typeof this.currentEngine.destroy === 'function') {
            this.currentEngine.destroy();
          }
        } catch (err) {
          console.warn('[GameRouter] Error destroying previous engine:', err);
        }
        this.currentEngine = null;
      }

      // Clear DOM container safely
      this.container.innerHTML = '';
      this.container.scrollTop = 0;

      // 2. Instantiate and mount target engine
      const EngineClass = this.engines[gameId];
      if (!EngineClass) {
        console.error(`[GameRouter] Engine class for '${gameId}' not registered!`);
        this.container.innerHTML = `<div class="p-6 text-center text-red-600 font-bold">لا توجد لعبة مناسبة لهذا السؤال.</div>`;
        return;
      }

      this.currentGameId = gameId; (this.met = this.met || new Set()).add(gameId);

      this.startedAt = Date.now();
      let finished = false;
      const engine = new EngineClass({
        container: this.container,
        question: q, round: this.round,
        // Each engine reports once, and only while it is still the one on screen.
        onComplete: (result) => {
          if (finished || this.currentEngine !== engine) return;
          finished = true;
          this.handleQuestionComplete({
            ...result,
            mistakes: engine.mistakes || 0,
            hintsUsed: engine.hintsUsed || 0,
            latencyMs: Date.now() - this.startedAt
          });
        },
        onPlayAudio: (text, speed) => this.playAudio(text, speed)
      });
      this.currentEngine = engine;
      if (window.GameFX) window.GameFX.watch(engine, gameId);
      window.activeEngine = engine;
      if (window.EduLog) window.EduLog.activityOpened(q.id, gameId);

      try {
        this.currentEngine.init();
        if (window.Living) window.Living.show(gameId);
        if (window.Young) window.Young.read(q.prompt, q.grade);
      } catch (err) {
        console.error(`[GameRouter] Error initializing engine '${gameId}':`, err);
      }

      this.updatePillsUI();
    }

    handleQuestionComplete(result = {}) {
      console.log(`[GameRouter] Question complete in engine '${this.currentGameId}':`, result);

      if (typeof this.onCompleteCallback === 'function') {
        this.onCompleteCallback({
          ...result,
          gameId: this.currentGameId,
          question: this.currentQuestion
        });
      }
    }

    playAudio(text, speed = 1.0) {
      if (localStorage.getItem('eduheroes_muted') === 'true') return;
      if (window.audioService && typeof window.audioService.speak === 'function') {
        window.audioService.speak(text, { speed: speed });
      } else if (window.speechEngine && typeof window.speechEngine.speak === 'function') {
        window.speechEngine.speak(text, { rate: speed });
      }
    }

    /**
     * Renders or updates manual game picker pills in the top HUD
     */
    renderPickerPills(targetElement) {
      if (!targetElement) return;

      const q = this.currentQuestion;
      // From the island every game is one tap away: the pills open another game with its own questions.
      const app = window.eduHeroesApp; const station = app && app.station;
      const allowed = station ? this.gameCatalog.map((g) => g.id).filter((g) => g === station || !window.Score || window.Score.allows(g)) : this.compatibleGames(q);

      let html = `
        <div class="game-picker-group" role="group" aria-label="اختيار نوع اللعبة">
          <button id="btnAutoVariety" class="btn-game-pill ${this.autoVariety ? 'active' : ''}" title="تدوير ألعاب تفاعلية متنوعة تلقائياً">
            <span>🎲</span> <span>تلقائي</span>
          </button>
      `;

      for (const g of this.gameCatalog) {
        // Only games that can ask this question are offered.
        if (!allowed.includes(g.id)) continue;

        const isActive = (this.currentGameId === g.id && !this.autoVariety);
        html += `
          <button data-game-id="${g.id}" aria-pressed="${isActive}" class="btn-game-pill ${this.currentGameId === g.id ? 'current' : ''} ${isActive ? 'active' : ''}" title="${g.nameAr}">
            <span>${g.icon}</span> <span>${g.nameAr}</span>
          </button>
        `;
      }

      html += `</div>`;
      targetElement.innerHTML = html;

      // Bind click handlers
      const btnAuto = targetElement.querySelector('#btnAutoVariety');
      if (btnAuto) {
        btnAuto.onclick = () => {
          this.setAutoVariety(true);
          if (this.currentQuestion) {
            this.loadQuestion(this.currentQuestion);
          }
        };
      }

      const pills = targetElement.querySelectorAll('.btn-game-pill[data-game-id]');
      pills.forEach(pill => {
        pill.onclick = () => {
          if (pill.getAttribute('data-disabled') === 'true') {
            if (window.soundSynth) window.soundSynth.playPop();
            return;
          }
          const gameId = pill.getAttribute('data-game-id');
          if (station) { try { history.replaceState(null, '', `?play=${gameId}`); } catch (e) { /* opened from a file */ } app.startStation(gameId); return; }
          this.setAutoVariety(false);
          this.switchEngine(gameId, this.currentQuestion);
        };
      });
    }

    updatePillsUI() {
      if (typeof document === 'undefined') return;
      const pillsContainer = document.getElementById('gamePickerPills');
      if (pillsContainer) {
        this.renderPickerPills(pillsContainer);
      }
    }
  }

  window.GameRouter = new GameRouter();
})(window);
