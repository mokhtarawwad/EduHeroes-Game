/**
 * EduHeroes Game 5 — تركيب الكلمات والعبارات باتجاه عربي سليم (word_builder_game.js)
 * Tactile tile fusion and spelling game tailored for children:
 * - Single Words: Letter tiles (ف - ر - ا - ش - ة) strictly excluding phantom spaces.
 * - Multi-Word Phrases: Word tiles (المنافسة - الشريفة) for intuitive sentence building.
 * - Strictly enforces RTL layout for Arabic (slot #1 on the right, slot #2 to its left).
 * - Sockets container is responsive and wraps gracefully (zero clipping of slots #1 or #2).
 * - Features Anthropic creamy card, audio pronunciation, slow turtle audio, and confetti.
 */

(function (window) {
  'use strict';

  class WordBuilderEngine {
    constructor(options = {}) {
      this.container = options.container;
      this.question = options.question || {};
      this.onComplete = options.onComplete || (() => {});
      this.onPlayAudio = options.onPlayAudio || (() => {});

      this.rawTarget = '';
      this.isArabic = true;
      this.isWordMode = false;
      this.tokens = [];
      this.slots = [];
      this.placedTiles = [];
      this.availableTiles = [];
    }

    stripTashkeel(text) {
      if (!text) return '';
      return text.replace(/[\u064B-\u065F\u0670\u0640]/g, '');
    }

    init() {
      if (!this.container) return;
      this.container.innerHTML = '';

      // 1. Parse raw target answer
      this.rawTarget = (this.question.targetAnswer || '').trim();
      this.isArabic = /[\u0600-\u06FF]/.test(this.rawTarget) || (this.question.subject === 'arabic');

      // 2. Decide between Word Mode (multi-word phrase) vs Letter Mode (single word)
      let words = this.rawTarget.split(/\s+/).filter(w => w.length > 0);

      if (words.length > 1) {
        // Multi-word phrase mode: each token is a word!
        this.isWordMode = true;
        this.tokens = words;
        this.slots = words.map((w, idx) => ({ idx: idx, expected: w, current: null }));

        // Strict choices pool: exact matching count of the target words, shuffled!
        let pool = [...words];
        this.shuffle(pool);
        this.availableTiles = pool.map((w, idx) => ({ id: `tile_${idx}`, token: w, used: false }));

      } else {
        // Single word mode: each token is a base letter (strictly ignoring spaces and Tashkeel diacritics!)
        this.isWordMode = false;
        const cleanBaseWord = this.isArabic ? this.stripTashkeel(this.rawTarget) : this.rawTarget;
        const cleanChars = cleanBaseWord.split('').filter(ch => ch && ch.trim() !== '');
        this.tokens = cleanChars;
        this.slots = cleanChars.map((ch, idx) => ({ idx: idx, expected: ch, current: null }));

        // Strict choices pool: exact matching count of actual letters (user requirement: المفروض الاختيارات تكون على نفس عدد حروف الكلمة)
        let pool = [...cleanChars];
        this.shuffle(pool);
        this.availableTiles = pool.map((ch, idx) => ({ id: `tile_${idx}`, token: ch, used: false }));
      }

      this.placedTiles = new Array(this.slots.length).fill(null);

      const dir = this.isArabic ? 'rtl' : 'ltr';

      const isEn = (this.question.subject === 'english');
      const promptTitle = isEn
        ? (this.isWordMode ? `Build the phrase: "${this.rawTarget}"` : `Spell the word: "${this.rawTarget}"`)
        : (this.isWordMode ? `رتّب الكلمات لتكوين العبارة: "${this.rawTarget}"` : `اسحب ورتّب الحروف لتكوين الكلمة: "${this.rawTarget}"`);

      const own = !!(this.question.picture || this.question.clue); // asked by a picture or a clue, so the word itself stays hidden
      const clueLabel = isEn ? (this.isWordMode ? 'Sentence' : 'Word') : (this.isWordMode ? 'الجملة' : 'الكلمة');

      const html = `
        <div class="word-builder-root w-full h-full flex flex-col items-center justify-between p-4 select-none" dir="${dir}">
          
          <!-- Question Header in Anthropic Warm Editorial Card -->
          <div class="anthropic-card w-full max-w-3xl p-4 flex items-center justify-between gap-4 mb-2">
            <div class="flex items-center gap-3">
              <span class="${this.question.picture ? 'word-pic' : 'text-3xl'}">${this.question.picture || '🧱'}</span>
              <div>
                <h3 class="text-xl md:text-2xl font-bold text-slate-800 leading-snug">${window.EduUI.esc(own ? (this.question.clue || this.question.prompt) : promptTitle)}</h3>
                <p class="text-sm font-semibold text-sky-800"${own ? ' hidden' : ''}>${clueLabel}: <strong id="wordPeek" class="text-emerald-700 font-extrabold text-xl">${window.EduUI.esc(this.rawTarget)}</strong>
                <button type="button" id="btnPeek" class="peek-btn" hidden>👀 ${isEn ? 'Look again' : 'شوف تاني'}</button></p>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <button id="btnWordAudioNormal" class="btn-tactile btn-blue flex items-center gap-1.5" title="استمع بصوت عادي">
                <span>🔊</span> <span>${isEn ? 'Listen' : 'استمع'}</span>
              </button>
              <button id="btnWordAudioSlow" class="btn-hud-action btn-amber flex items-center gap-1.5" title="استمع ببطء">
                <span>🐢</span> <span>${isEn ? 'Slow' : 'بطيء'}</span>
              </button>
            </div>
          </div>

          <!-- Construction Board: Drop Sockets Area -->
          <div class="word-sockets-area relative w-full max-w-3xl flex-1 flex flex-col items-center justify-center p-6 bg-gradient-to-b from-sky-50 to-white rounded-2xl border-2 border-slate-200 shadow-sm min-h-[220px]">
            <div class="text-xs font-bold text-slate-500 mb-3">
              ${this.isArabic ? '◄ ابدأ من اليمين' : 'Start from the left ►'}
            </div>

            <!-- Target Sockets Bar strictly obeying direction and wrapping -->
            <div id="socketsContainer" class="flex items-center justify-center gap-3 flex-wrap max-w-full" dir="${dir}">
              ${this.slots.map((s, idx) => `
                <div data-slot-idx="${idx}" class="builder-slot ${this.isWordMode ? 'word-mode' : ''}">
                  <span class="slot-placeholder text-sky-300 text-sm font-bold">#${idx + 1}</span>
                </div>
              `).join('')}
            </div>

            <!-- Status Pill -->
            <div id="wordStatusPill" class="mt-4 px-6 py-1.5 rounded-full font-bold text-sm bg-slate-100 text-slate-700 border border-slate-300">
              ${isEn ? 'Tap or drag the tiles into place' : (this.isWordMode ? 'دوس على الكلمات بالترتيب.' : 'دوس على الحروف بالترتيب.')}
            </div>
          </div>

          <!-- Available Character/Word Tiles Pool -->
          <div class="w-full max-w-3xl flex items-center justify-between gap-4 p-4 bg-slate-100 border border-slate-200 rounded-2xl mt-2" dir="${dir}">
            <div class="flex items-center justify-center gap-2.5 flex-wrap flex-1" id="tilesPoolContainer">
              ${this.availableTiles.map(t => `
                <button data-tile-id="${t.id}" data-token="${window.EduUI.esc(t.token)}" class="btn-builder-tile ${this.isWordMode ? 'word-mode' : ''} bg-white hover:bg-amber-50 active:scale-95 border-2 border-slate-300 hover:border-amber-500 text-slate-800 font-extrabold shadow-sm flex items-center justify-center transition-all">
                  ${window.EduUI.esc(t.token)}
                </button>
              `).join('')}
            </div>

            ${this.isWordMode ? '' : `<button id="btnGiveLetter" class="btn-hud-action btn-amber whitespace-nowrap">💡 ${isEn ? 'Give me a letter' : 'حرف'}</button>`}
            <button id="btnResetWord" class="btn-hud-action btn-amber whitespace-nowrap">
              🔄 ${isEn ? 'Start again' : 'من الأول'}
            </button>
          </div>
        </div>
      `;

      this.container.innerHTML = html;

      // Bind Audio Controls
      // Look, cover, build: the word shows for a moment, then the child builds it from memory and can look again.
      const word = this.container.querySelector('#wordPeek');
      const peek = this.container.querySelector('#btnPeek');
      if (word && !this.isWordMode && !own) {
        const show = () => {
          word.style.visibility = 'visible'; peek.hidden = true;
          clearTimeout(this.peekTimer);
          this.peekTimer = setTimeout(() => { word.style.visibility = 'hidden'; peek.hidden = false; }, 3500);
        };
        peek.onclick = show; show();
      }

      const btnNormal = this.container.querySelector('#btnWordAudioNormal');
      if (btnNormal) {
        btnNormal.onclick = () => this.onPlayAudio(this.question.clue || this.rawTarget, 1.0);
      }

      const btnSlow = this.container.querySelector('#btnWordAudioSlow');
      if (btnSlow) {
        btnSlow.onclick = () => this.onPlayAudio(this.rawTarget, 0.65);
      }

      const btnReset = this.container.querySelector('#btnResetWord');
      if (btnReset) {
        btnReset.onclick = () => this.reset();
      }

      const btnGive = this.container.querySelector('#btnGiveLetter');
      if (btnGive) btnGive.onclick = () => { this.helped = (this.helped || 0) + 1; this.giveLetter(); };
      this.bindTileEvents();
      // Easy rounds start with a letter or two already in place, never the whole word.
      const open = this.slots.map((s, i) => i); this.shuffle(open);
      if (!this.isWordMode) open.slice(0, Math.min(this.question.gift || 0, this.slots.length - 2)).forEach((i) => this.giveLetter(i, true));
    }

    /** Puts one right letter in its place. It stays there. */
    giveLetter(at, quiet) {
      const i = at !== undefined ? at : this.slots.findIndex((s, k) => !this.placedTiles[k] || this.placedTiles[k].token !== s.expected); if (i < 0) return;
      if (this.placedTiles[i]) this.returnTileFromSlot(i);
      const right = (k) => this.placedTiles[k] && this.placedTiles[k].token === this.slots[k].expected; const want = this.slots[i].expected;
      let btn = [...this.container.querySelectorAll('.btn-builder-tile:not(.used)')].find((b) => b.getAttribute('data-token') === want);
      if (!btn) { const k = this.placedTiles.findIndex((t, q) => t && t.token === want && !right(q)); if (k < 0) return; btn = this.placedTiles[k].btnEl; this.returnTileFromSlot(k); }
      const audio = this.onPlayAudio; if (quiet) this.onPlayAudio = () => {}; this.placeTileInSlot(i, { id: btn.getAttribute('data-tile-id'), token: want, btnEl: btn, given: true }); this.onPlayAudio = audio;
      const el = this.container.querySelector(`.builder-slot[data-slot-idx="${i}"]`); if (el) el.classList.add('given');
    }

    bindTileEvents() {
      const tileBtns = this.container.querySelectorAll('.btn-builder-tile');
      tileBtns.forEach(btn => {
        btn.onclick = () => {
          if (this._suppressClick) return; // a drag just ended here, not a tap
          if (btn.classList.contains('used')) return;

          // Find first empty slot (respecting dir)
          const emptySlotIdx = this.placedTiles.findIndex(t => t === null);
          if (emptySlotIdx === -1) return;

          const token = btn.getAttribute('data-token');
          const tileId = btn.getAttribute('data-tile-id');

          this.placeTileInSlot(emptySlotIdx, { id: tileId, token: token, btnEl: btn });
        };
      });

      // Clicking a filled slot returns the tile to the pool
      const slotEls = this.container.querySelectorAll('.builder-slot');
      slotEls.forEach(slot => {
        slot.onclick = () => {
          if (this._suppressClick) return; // a drag just ended here, not a tap
          const idx = parseInt(slot.getAttribute('data-slot-idx'), 10);
          if (this.placedTiles[idx]) {
            this.returnTileFromSlot(idx);
          }
        };
      });

      this.bindDragAndDrop();
    }

    // Drag and drop with the mouse, pen or finger (Pointer Events).
    // A short press without movement is still a tap, handled by onclick above.
    bindDragAndDrop() {
      this.container.querySelectorAll('.btn-builder-tile').forEach(btn => {
        btn.style.touchAction = 'none';
        btn.addEventListener('pointerdown', e => this.startDrag(e, { type: 'pool', btn }));
      });
      this.container.querySelectorAll('.builder-slot').forEach(slot => {
        slot.style.touchAction = 'none';
        slot.addEventListener('pointerdown', e => {
          const idx = parseInt(slot.getAttribute('data-slot-idx'), 10);
          if (this.placedTiles[idx]) this.startDrag(e, { type: 'slot', idx });
        });
      });
    }

    startDrag(e, src) {
      if (e.button !== undefined && e.button !== 0) return;
      if (src.type === 'pool' && src.btn.classList.contains('used')) return;
      const THRESH = 6; // pixels before a press counts as a drag
      const startX = e.clientX, startY = e.clientY;
      let ghost = null, moved = false;

      const token = src.type === 'pool'
        ? src.btn.getAttribute('data-token')
        : (this.placedTiles[src.idx] ? this.placedTiles[src.idx].token : '');

      const clearHover = () => {
        this.container.querySelectorAll('.builder-slot').forEach(s => { s.style.outline = ''; });
      };

      const move = ev => {
        if (!moved) {
          if (Math.hypot(ev.clientX - startX, ev.clientY - startY) < THRESH) return;
          moved = true;
          this._suppressClick = true;
          ghost = document.createElement('div');
          ghost.textContent = token;
          ghost.style.cssText = 'position:fixed;z-index:9999;pointer-events:none;padding:8px 14px;border-radius:12px;background:#fff7d6;border:2px solid #f59e0b;font-weight:800;box-shadow:0 8px 20px rgba(0,0,0,.25);transform:translate(-50%,-50%);';
          document.body.appendChild(ghost);
        }
        ghost.style.left = ev.clientX + 'px';
        ghost.style.top = ev.clientY + 'px';
        clearHover();
        const idx = this.slotIndexAt(ev.clientX, ev.clientY);
        if (idx !== null && !this.placedTiles[idx]) {
          const slot = this.container.querySelector(`.builder-slot[data-slot-idx="${idx}"]`);
          if (slot) slot.style.outline = '3px solid #f59e0b';
        }
      };

      const end = ev => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', end);
        window.removeEventListener('pointercancel', end);
        if (ghost) ghost.remove();
        clearHover();
        if (!moved) return; // it was a tap: the normal click handler runs

        setTimeout(() => { this._suppressClick = false; }, 60);
        const targetIdx = this.slotIndexAt(ev.clientX, ev.clientY);

        if (src.type === 'pool') {
          // Pool tile dropped on an empty slot: place it there.
          if (targetIdx !== null && !this.placedTiles[targetIdx]) {
            this.placeTileInSlot(targetIdx, {
              id: src.btn.getAttribute('data-tile-id'),
              token: src.btn.getAttribute('data-token'),
              btnEl: src.btn
            });
          }
        } else {
          // Placed tile dragged: move to another empty slot, or back to the pool otherwise.
          const tile = this.placedTiles[src.idx];
          if (!tile) return;
          if (targetIdx !== null && targetIdx !== src.idx && !this.placedTiles[targetIdx]) {
            this.returnTileFromSlot(src.idx);
            this.placeTileInSlot(targetIdx, tile);
          } else if (targetIdx === null) {
            this.returnTileFromSlot(src.idx);
          }
        }
      };

      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
    }

    // Index of the slot under a screen point, or null.
    slotIndexAt(x, y) {
      const el = document.elementFromPoint(x, y);
      const slot = el && el.closest ? el.closest('.builder-slot') : null;
      if (!slot || !this.container.contains(slot)) return null;
      return parseInt(slot.getAttribute('data-slot-idx'), 10);
    }

    placeTileInSlot(slotIdx, tileObj) {
      this.placedTiles[slotIdx] = tileObj;
      tileObj.btnEl.classList.add('used', 'opacity-25', 'pointer-events-none');

      this.onPlayAudio(tileObj.token);

      const slotEl = this.container.querySelector(`.builder-slot[data-slot-idx="${slotIdx}"]`);
      if (slotEl) {
        slotEl.innerHTML = `<span class="tile-token ${this.isWordMode ? 'text-lg font-bold' : 'text-3xl font-extrabold'} text-sky-900 animate-scale-up">${tileObj.token}</span>`;
        slotEl.classList.add('filled');
        slotEl.classList.remove('border-dashed', 'slot-wrong');
      }

      this.checkWordState();
    }

    returnTileFromSlot(slotIdx) {
      const tileObj = this.placedTiles[slotIdx];
      if (!tileObj || tileObj.given) return;

      tileObj.btnEl.classList.remove('used', 'opacity-25', 'pointer-events-none');
      this.placedTiles[slotIdx] = null;

      const slotEl = this.container.querySelector(`.builder-slot[data-slot-idx="${slotIdx}"]`);
      if (slotEl) {
        slotEl.innerHTML = `<span class="slot-placeholder text-sky-300 text-sm font-bold">#${slotIdx + 1}</span>`;
        slotEl.classList.remove('filled', 'bg-emerald-50', 'border-emerald-500', 'shadow-md');
        slotEl.classList.add('border-dashed');
      }

      const pill = this.container.querySelector('#wordStatusPill');
      if (pill) {
        pill.innerText = !this.isArabic ? 'Back in the box' : this.isWordMode ? 'أعدت الكلمة إلى الصندوق' : 'أعدت الحرف إلى الصندوق';
        pill.className = 'mt-4 px-6 py-1.5 rounded-full font-bold text-sm bg-slate-100 text-slate-700 border border-slate-300';
      }
    }

    checkWordState() {
      const allFilled = this.placedTiles.every(t => t !== null);
      if (!allFilled) return;

      const delimiter = this.isWordMode ? ' ' : '';
      const formedString = this.placedTiles.map(t => t.token).join(delimiter);

      // Normalize Tashkeel and whitespace for pedagogically sound letter & word verification
      const normalizedFormed = this.isArabic ? this.stripTashkeel(formedString).trim() : formedString.trim();
      const normalizedTarget = this.isArabic ? this.stripTashkeel(this.rawTarget).trim() : this.rawTarget.trim();
      const isCorrect = (normalizedFormed === normalizedTarget);

      const pill = this.container.querySelector('#wordStatusPill');

      if (isCorrect) {
        // SUCCESS!
        if (pill) {
          pill.className = 'mt-4 px-6 py-2 rounded-full font-bold text-base bg-emerald-600 text-white shadow-md border border-emerald-700 animate-bounce-short';
          pill.innerText = this.isArabic ? `✨ أحسنت! كونت '${this.rawTarget}' بالترتيب الصحيح! ✨` : `✨ Great! You built '${this.rawTarget}'! ✨`;
        }

        const slotEls = this.container.querySelectorAll('.builder-slot');
        slotEls.forEach(s => {
          s.classList.add('bg-emerald-100', 'border-emerald-600', 'ring-4', 'ring-emerald-300');
        });

        if (typeof window.confetti === 'function') {
          window.confetti({ particleCount: 35, spread: 50, origin: { y: 0.7 } });
        }

        this.onPlayAudio(this.rawTarget);

        setTimeout(() => {
          this.onComplete({ success: true, score: 100, stars: this.helped ? 2 : 3, xp: 50, mistakes: this.mistakes || 0, hintsUsed: this.helped || 0, helped: !!this.helped });
        }, 1500);
      } else {
        this.mistakes = (this.mistakes || 0) + 1;
        if (pill) {
          pill.className = 'mt-4 px-6 py-2 rounded-full font-bold text-base bg-rose-100 text-rose-900 border border-rose-300 shadow-sm';
          pill.innerText = this.isArabic ? 'الترتيب ليس صحيحاً بعد. المس بلاطة لإرجاعها وحاول مرة أخرى' : 'Not in order yet. Tap a tile to put it back and try again';
        }
        // Show which places are wrong, keep the right ones, and give the wrong tiles back.
        const wrong = this.slots.map((s, i) => (this.placedTiles[i].token === s.expected ? -1 : i)).filter((i) => i >= 0);
        wrong.forEach((i) => this.container.querySelector(`.builder-slot[data-slot-idx="${i}"]`).classList.add('slot-wrong'));
        if (pill) pill.innerText = this.isArabic ? 'قربت! الخانات الصفراء ترجع، وجرّب ترتيبها من جديد' : 'Close! The yellow ones go back. Try them again.';
        setTimeout(() => {
          if (!this.slots.length) return;
          wrong.forEach((i) => {
            this.returnTileFromSlot(i);
            this.container.querySelector(`.builder-slot[data-slot-idx="${i}"]`).classList.remove('slot-wrong');
          });
        }, 1300);
        this.onPlayAudio(this.isArabic ? 'حاول مرة أخرى' : 'Try again');
      }
    }

    reset() {
      for (let i = 0; i < this.placedTiles.length; i++) {
        if (this.placedTiles[i]) {
          this.returnTileFromSlot(i);
        }
      }
    }

    shuffle(arr) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
    }

    destroy() {
      if (this.container) this.container.innerHTML = '';
      this.slots = [];
      this.placedTiles = [];
      this.availableTiles = [];
    }
  }

  window.WordBuilderEngine = WordBuilderEngine;
  if (window.GameRouter) {
    window.GameRouter.registerEngine('word_builder', WordBuilderEngine);
  }
})(window);
