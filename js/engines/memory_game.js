/**
 * EduHeroes Game 2 — تحدي كروت الذاكرة (memory_game.js)
 * Tactile 3D CSS card flipping memory game.
 * Root default: 6 cards (3 pairs).
 * Progressive difficulty ladder: 6 -> 8 -> 10 -> 12 -> 14 -> 20 cards.
 * Interactive difficulty ladder selector in the header.
 * Authentic curriculum pairs without duplicate prompts or dummy placeholders.
 */

(function (window) {
  'use strict';

  class MemoryGameEngine {
    constructor(options = {}) {
      this.container = options.container;
      this.question = options.question || {};
      this.onComplete = options.onComplete || (() => {});
      this.onPlayAudio = options.onPlayAudio || (() => {});

      this.cards = [];
      this.flippedCards = [];
      this.matchedPairIds = new Set();
      this.isLocked = false;

      // Progressive Difficulty Ladder
      this.ladderConfigs = {
        6:  { cards: 6,  pairs: 3,  label: '6 كروت',  icon: '🌱', cols: 'grid-cols-3', columns: 3, maxW: 'max-w-xl', cardHeight: 130, gap: 'gap-3 md:gap-4', fontCls: 'text-sm md:text-base', iconCls: 'text-3xl md:text-4xl', starCls: 'text-3xl' },
        8:  { cards: 8,  pairs: 4,  label: '8 كروت',  icon: '⚡', cols: 'grid-cols-4', columns: 4, maxW: 'max-w-2xl', cardHeight: 120, gap: 'gap-2.5 md:gap-3', fontCls: 'text-xs md:text-sm', iconCls: 'text-2xl md:text-3xl', starCls: 'text-2xl' },
        10: { cards: 10, pairs: 5,  label: '10 كروت', icon: '🧭', cols: 'grid-cols-5', columns: 5, maxW: 'max-w-3xl', cardHeight: 110, gap: 'gap-2 md:gap-2.5', fontCls: 'text-xs md:text-sm', iconCls: 'text-2xl', starCls: 'text-2xl' },
        12: { cards: 12, pairs: 6,  label: '12 كارت', icon: '🏆', cols: 'grid-cols-6', columns: 6, maxW: 'max-w-3xl', cardHeight: 100, gap: 'gap-2 md:gap-2.5', fontCls: 'text-[11px] md:text-xs', iconCls: 'text-xl md:text-2xl', starCls: 'text-xl' },
        14: { cards: 14, pairs: 7,  label: '14 كارت', icon: '👑', cols: 'grid-cols-7', columns: 7, maxW: 'max-w-4xl', cardHeight: 96,  gap: 'gap-1.5 md:gap-2', fontCls: 'text-[11px] md:text-xs', iconCls: 'text-xl md:text-2xl', starCls: 'text-lg' },
        20: { cards: 20, pairs: 10, label: '20 كارت', icon: '🌟', cols: 'grid-cols-5', columns: 5, maxW: 'max-w-2xl', cardHeight: 92,  gap: 'gap-1.5 md:gap-2', fontCls: 'text-[11px] md:text-xs', iconCls: 'text-lg md:text-xl', starCls: 'text-base' }
      };

      // Root default: 6 cards (3 pairs)
      const savedCount = parseInt(localStorage.getItem('eduheroes_memory_cards'), 10);
      this.targetCardCount = [6, 8, 10, 12, 14, 20].includes(savedCount) ? savedCount : (this.question.grade === 'G4' ? 10 : 6);
    }

    shuffle(arr) {
      if (!Array.isArray(arr)) return arr;
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    }

    setCardCount(newCount) {
      if (!this.ladderConfigs[newCount]) return;
      this.targetCardCount = newCount;
      try {
        localStorage.setItem('eduheroes_memory_cards', String(newCount));
      } catch (e) {}
      this.init();
    }

    init() {
      if (!this.container) return;
      window.activeEngine = this;
      this.container.innerHTML = '';
      this.flippedCards = [];
      this.matchedPairIds.clear();
      this.isLocked = false;

      const cfg = this.ladderConfigs[this.targetCardCount] || this.ladderConfigs[6];
      const targetPairs = cfg.pairs;

      // Only this lesson's own pairs are used. No generic filler words.
      // The level is capped to the number of pairs the lesson really has.
      const lessonPairs = Array.isArray(this.question.memoryPairs) ? this.question.memoryPairs : [];
      const lessonMaxPairs = Math.floor(lessonPairs.length / 2);
      const usePairs = Math.min(targetPairs, lessonMaxPairs);
      if (usePairs < 2) {
        this.container.innerHTML = '<div class="p-6 text-center text-slate-600 font-bold">لا توجد أزواج كافية في هذا الدرس للعبة الذاكرة.</div>';
        return;
      }
      const pairsPool = [...lessonPairs];

      const cleanCardText = (str) => {
        if (!str) return '';
        let s = String(str)
          .replace(/\s*\([G14]_[A-Za-z0-9_]+\)/gi, '')
          .replace(/\s*\[[G14]_[A-Za-z0-9_]+\]/gi, '')
          .replace(/Target Vocabulary/gi, '⭐ المفردة')
          .replace(/Key Phrase/gi, '💡 تطبيق')
          .replace(/Language Concept/gi, '✨ مفهوم')
          .trim();
        return s || str;
      };

      this.cards = pairsPool.slice(0, usePairs * 2).map(c => ({
        ...c,
        text: cleanCardText(c.text)
      }));
      this.shuffle(this.cards);

      const isEn = (this.question.subject === 'english');
      const dir = isEn ? 'ltr' : 'rtl';
      const audioBtnText = isEn ? 'Listen' : 'استمع';
      const subPrompt = isEn ? 'Flip two cards to find the matching pair' : 'اقلب كارتين وابحث عن التطابق الصحيح';
      const remLabel = isEn ? 'Remaining pairs:' : 'الأزواج المتبقية:';
      const touchHint = isEn ? 'Touch a card to flip' : 'المس كارت لبدء اللعب!';

      // Clean prompt: Eliminate duplicated "درس (الدرس 01)"
      let promptTitle = this.question.memoryPrompt || '';
      if (!promptTitle && this.question.lessonTitle) {
        let cleanLesson = String(this.question.lessonTitle).replace(/الدرس\s+/gi, '').trim();
        promptTitle = isEn 
          ? `Memory Challenge: Lesson (${cleanLesson})` 
          : `تحدي الذاكرة: ابحث عن الأزواج المتطابقة من درس (${cleanLesson})`;
      } else if (!promptTitle) {
        promptTitle = isEn ? 'Find the matching cards!' : 'اعثر على الكروت المتطابقة!';
      }
      promptTitle = promptTitle
        .replace(/درس\s*\(الدرس\s+/gi, 'درس (')
        .replace(/لدرس\s*\(الدرس\s+/gi, 'لدرس (')
        .replace(/من\s+درس\s+\(الدرس\s+/gi, 'من درس (');

      const ladderButtonsHtml = Object.keys(this.ladderConfigs).map(k => {
        const count = parseInt(k, 10);
        const item = this.ladderConfigs[count];
        const isActive = (count === this.targetCardCount);
        const tooMany = item.pairs > lessonMaxPairs;
        const activeCls = isActive
          ? 'bg-amber-500 text-white shadow-md border-amber-600 scale-105'
          : 'bg-white text-slate-700 hover:bg-amber-50 border-slate-300';
        return `
          <button
            type="button"
            data-card-count="${count}"
            ${tooMany ? 'disabled title="هذا الدرس لا يحتوي على أزواج كافية لهذا المستوى"' : ''}
            class="btn-memory-ladder px-2.5 py-1 text-xs font-black rounded-lg border transition-all active:scale-95 flex items-center gap-1 ${activeCls} ${tooMany ? 'opacity-40 cursor-not-allowed' : ''}">
            <span>${item.icon}</span> <span>${isEn ? `${count} cards` : item.label}</span>
          </button>
        `;
      }).join('');

      const html = `
        <div class="memory-game-root w-full h-full flex flex-col items-center justify-between p-3 select-none" dir="${dir}">
          <!-- Prompt Header in Anthropic Warm Editorial Card -->
          <div class="anthropic-card w-full max-w-4xl p-3 flex flex-col md:flex-row items-center justify-between gap-3 mb-1 shadow-sm">
            <div class="flex items-center gap-3 w-full md:w-auto">
              <span class="text-3xl filter drop-shadow">🃏</span>
              <div>
                <h3 class="text-lg md:text-xl font-black text-slate-800 leading-snug">${window.EduUI.esc(promptTitle)}</h3>
                <p class="text-xs font-bold text-sky-800">${subPrompt}</p>
              </div>
            </div>

            <!-- Progressive Difficulty Ladder Pills -->
            <div class="flex items-center flex-wrap gap-1.5 justify-center bg-slate-100/90 p-1.5 rounded-xl border border-slate-200">
              <span class="text-[11px] font-bold text-slate-600 ml-1">${isEn ? 'Level:' : 'المستوى:'}</span>
              ${ladderButtonsHtml}
              <button id="btnMemoryAudio" class="btn-tactile btn-blue py-1 px-3 text-xs flex items-center gap-1 mr-1">
                <span>🔊</span> <span>${audioBtnText}</span>
              </button>
            </div>
          </div>

          <!-- Cards Grid Area (Completely separate with generous spacing) -->
          <div class="memory-grid-area w-full max-w-4xl flex-1 flex flex-col items-center justify-center p-2 my-2 overflow-visible">
            <div class="grid ${cfg.cols} ${cfg.gap} w-full ${cfg.maxW} mx-auto items-center justify-center" style="display: grid !important; grid-template-columns: repeat(${cfg.columns}, minmax(0, 1fr)) !important; gap: 8px !important; width: 100% !important;">
              ${this.cards.map(c => {
                const parsed = this.parseCardContent(c.text);
                return `
                <div data-card-id="${c.id}" data-pair-id="${c.pairId}" class="memory-card-wrap perspective cursor-pointer w-full" style="height: ${cfg.cardHeight}px !important; min-height: ${cfg.cardHeight}px !important; max-height: ${cfg.cardHeight}px !important; width: 100% !important;">
                  <div class="memory-card-inner relative w-full h-full rounded-2xl shadow-md border-2 border-slate-300 transition-transform duration-500 transform-style-3d bg-white flex items-center justify-center" style="height: 100% !important; min-height: 100% !important; max-height: 100% !important;">
                    <!-- Card Back (Shown by default) -->
                    <div class="card-face card-back absolute inset-0 w-full h-full rounded-2xl bg-gradient-to-br from-sky-500 to-sky-700 text-white flex flex-col items-center justify-center backface-hidden font-black ${cfg.starCls || 'text-2xl'} shadow-inner border-2 border-white">
                      <span>★</span>
                      
                    </div>
                    <!-- Card Front (Shown when flipped) -->
                    <div class="card-face card-front absolute inset-0 w-full h-full rounded-2xl bg-white text-slate-800 border-2 border-emerald-400 flex flex-col items-center justify-center backface-hidden rotate-y-180 text-center shadow-sm" style="padding: 4px 6px !important; box-sizing: border-box !important;">
                      <span class="card-icon select-none leading-none mb-1 filter drop-shadow-sm ${cfg.iconCls || 'text-xl'}" style="line-height: 1 !important; flex-shrink: 0 !important;">
                        ${parsed.icon}
                      </span>
                      <span class="card-label font-black text-slate-800 leading-snug w-full px-0.5 text-center ${cfg.fontCls}" style="display: block !important; width: 100% !important; text-align: center !important; line-height: 1.25 !important; overflow: visible !important; word-break: break-word !important;">
                        ${window.EduUI.esc(parsed.text)}
                      </span>
                    </div>
                  </div>
                </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Status Bar -->
          <div class="w-full max-w-4xl flex items-center justify-between text-xs md:text-sm font-bold text-slate-700 px-4 py-2 bg-slate-100 rounded-xl border border-slate-200 shadow-sm">
            <span>${remLabel} <strong id="memoryRemaining" class="text-sky-700 font-black text-base">${usePairs}</strong></span>
            <span id="memoryStatus" class="text-emerald-700 font-extrabold">${touchHint}</span>
          </div>
        </div>
      `;

      this.container.innerHTML = html;

      // Bind Ladder Buttons
      const ladderBtns = this.container.querySelectorAll('.btn-memory-ladder');
      ladderBtns.forEach(btn => {
        btn.onclick = (e) => {
          e.stopPropagation();
          const count = parseInt(btn.getAttribute('data-card-count'), 10);
          if (count && count !== this.targetCardCount) {
            this.setCardCount(count);
          }
        };
      });

      const btnAudio = this.container.querySelector('#btnMemoryAudio');
      if (btnAudio) {
        const audioText = isEn
          ? 'Flip two cards to find the matching pair'
          : 'اقلب كارتين وابحث عن التطابق الصحيح';
        btnAudio.onclick = () => this.onPlayAudio(audioText);
      }

      this.bindCards();
    }

    bindCards() {
      const cardEls = this.container.querySelectorAll('.memory-card-wrap');
      cardEls.forEach(el => {
        el.onclick = () => {
          if (this.isLocked) return;
          if (el.classList.contains('flipped') || el.classList.contains('matched')) return;

          this.flipCard(el);
        };
      });
    }

    flipCard(cardEl) {
      cardEl.classList.add('flipped');
      const inner = cardEl.querySelector('.memory-card-inner');
      if (inner) inner.style.transform = 'rotateY(180deg)';

      const cardId = cardEl.getAttribute('data-card-id');
      const pairId = cardEl.getAttribute('data-pair-id');
      const labelSpan = cardEl.querySelector('.card-front .card-label');
      const text = labelSpan ? labelSpan.innerText.trim() : cardEl.querySelector('.card-front').innerText.trim();

      this.onPlayAudio(text);

      this.flippedCards.push({ el: cardEl, id: cardId, pairId: pairId, text: text });

      if (this.flippedCards.length === 2) {
        this.checkMatch();
      }
    }

    checkMatch() {
      this.isLocked = true;
      const [c1, c2] = this.flippedCards;

      if (c1.pairId === c2.pairId) {
        // MATCH!
        setTimeout(() => {
          c1.el.classList.add('matched');
          c2.el.classList.add('matched');
          c1.el.querySelector('.card-front').classList.add('bg-emerald-50', 'border-emerald-600', 'ring-4', 'ring-emerald-300');
          c2.el.querySelector('.card-front').classList.add('bg-emerald-50', 'border-emerald-600', 'ring-4', 'ring-emerald-300');

          this.matchedPairIds.add(c1.pairId);
          const isEn = (this.question.subject === 'english');
          this.onPlayAudio(isEn ? 'Awesome match!' : 'تطابق رائع ومتقن!');

          const totalPairs = this.cards.length / 2;
          const remaining = totalPairs - this.matchedPairIds.size;

          const remEl = this.container.querySelector('#memoryRemaining');
          if (remEl) remEl.innerText = remaining;

          const statEl = this.container.querySelector('#memoryStatus');
          if (statEl) statEl.innerText = isEn ? 'Great match! ✨' : 'تطابق رائع ومتقن! ✨';

          this.flippedCards = [];
          this.isLocked = false;

          if (remaining === 0) {
            setTimeout(() => {
              if (statEl) statEl.innerText = isEn ? 'Well done! 🎉' : 'أحسنت! ذاكرة قوية 🎉';
              this.onComplete({ success: true, score: 100, stars: 3, xp: 50 });
            }, 600);
          }
        }, 500);
      } else {
        // NO MATCH -> Flip back
        const statEl = this.container.querySelector('#memoryStatus');
        if (statEl) statEl.innerText = this.question.subject === 'english' ? 'Not a pair. Remember where they are!' : 'لم يتطابقا، تذكر مواضعهما جيداً!';

        setTimeout(() => {
          const inner1 = c1.el.querySelector('.memory-card-inner');
          const inner2 = c2.el.querySelector('.memory-card-inner');
          if (inner1) inner1.style.transform = 'rotateY(0deg)';
          if (inner2) inner2.style.transform = 'rotateY(0deg)';

          c1.el.classList.remove('flipped');
          c2.el.classList.remove('flipped');

          this.flippedCards = [];
          this.isLocked = false;
        }, 1200);
      }
    }

    shuffle(array) {
      for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
      }
    }

    parseCardContent(rawStr) {
      if (!rawStr) return { icon: '⭐', text: '' };
      let s = String(rawStr).trim();

      // 1. Detect existing emoji if present
      const emojiMatch = s.match(/[\u{1F300}-\u{1F6FF}\u{1F900}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F1E6}-\u{1F1FF}]/u);
      let foundEmoji = emojiMatch ? emojiMatch[0] : null;

      // 2. Clean out boilerplate tokens & system tags
      let clean = s
        .replace(/\s*\([G14]_[^\)]+\)/gi, '')
        .replace(/\s*\[[G14]_[^\]]+\]/gi, '')
        .replace(/⭐\s*Key\s*word\s*•?\s*كلمة\s*/gi, '')
        .replace(/💡\s*Practice\s*•?\s*تطبيق\s*/gi, '')
        .replace(/✨\s*Concept\s*•?\s*مفهوم\s*/gi, '')
        .replace(/المفردات\s*المستهدفة\s*/gi, '')
        .replace(/مفردات\s*لغوية\s*أصيلة\s*/gi, '')
        .replace(/مفهوم\s*حسابي\s*من\s*الدرس\s*/gi, '')
        .replace(/مفهوم\s*حسابي\s*/gi, '')
        .replace(/مفهوم\s*وتطبيق\s*علمي\s*/gi, '')
        .replace(/[\u{1F300}-\u{1F6FF}\u{1F900}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F1E6}-\u{1F1FF}]/gu, '')
        .trim();

      // Unwrap wrapping parentheses
      if (clean.startsWith('(') && clean.endsWith(')')) {
        clean = clean.slice(1, -1).trim();
      }

      // Strip leading/trailing colons, dashes, bullets
      clean = clean.replace(/^[:\-–—•\s]+/, '').replace(/[:\-–—•\s]+$/, '').trim();

      // 3. Only the pair's own picture is shown. Guessing pictures from words gave wrong ones
      // and could reveal the match.
      const icon = foundEmoji || (/\d/.test(clean) ? '🔢' : '⭐');

      // 4. Full text: the card must show the complete lesson text (it wraps inside the card).
      return { icon, text: clean };
    }

    destroy() {
      if (this.container) this.container.innerHTML = '';
      this.cards = [];
      this.flippedCards = [];
      this.matchedPairIds.clear();
      this.isLocked = false;
    }
  }

  window.MemoryGameEngine = MemoryGameEngine;
  if (window.GameRouter) {
    window.GameRouter.registerEngine('memory', MemoryGameEngine);
  }
})(window);
