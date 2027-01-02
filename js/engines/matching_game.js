/**
 * EduHeroes Game 1 — لعبة التوصيل السحري على السبورة (matching_game.js)
 * Tactile Blackboard Chalkboard Matching Engine.
 * Features:
 * - Real-time elastic chalkboard chalk line drawing with mouse & touch (pointer events).
 * - Dynamic cubic Bezier curve with natural physical sag & elasticity.
 * - Magnetic snapping to opposite chalk nodes on hover.
 * - Elastic rubber-band snap-back animation on mismatch or cancel.
 * - Glowing emerald chalkboard chalk celebration on match.
 * - Chalk dust sparkles, offline audio tones, and full confetti celebration.
 * - Tap-to-connect fallback for accessibility.
 */

(function (window) {
  'use strict';

  class MatchingGameEngine {
    constructor(options = {}) {
      this.container = options.container;
      this.question = options.question || {};
      this.onComplete = options.onComplete || (() => {});
      this.onPlayAudio = options.onPlayAudio || (() => {});

      this.pairs = [];
      this.matchedPairs = new Set();
      this.lines = [];
      this.svgElement = null;
      this.audioCtx = null;

      // Dragging state
      this.isDragging = false;
      this.dragStartCard = null;
      this.dragStartSide = null;
      this.dragStartX = 0;
      this.dragStartY = 0;
      this.activePath = null;
      this.activePointerId = null;

      // Tap-to-select fallback state
      this.selectedCard = null;
      this.selectedSide = null;

      // Bound event listeners
      this._boundPointerMove = this.onPointerMove.bind(this);
      this._boundPointerUp = this.onPointerUp.bind(this);
    }

    init() {
      if (!this.container) return;
      this.container.innerHTML = '';

      // Universal Metadata & Bogus Prevention Guard
      const BOGUS_PAT = /Target vocabulary|Vocabulary term|Key.*concept|Key word|Language Concept|Key Phrase|مفهوم علمي من|ظاهرة وتطبيق|تصنيف علمي|موقع ومفهوم|بيئة وتراث|قيمة وسلوك|مفهوم حسابي|كلمة وظاهرة لغوية|\(G[14]_|\[G[14]_/i;

      const isEn = (this.question.subject === 'english');

      const cleanCardText = (str) => {
        if (!str) return '';
        return String(str)
          .replace(/\s*\([G14]_[A-Za-z0-9_]+\)/gi, '')
          .replace(/\s*\[[G14]_[A-Za-z0-9_]+\]/gi, '')
          .trim();
      };

      let validPairs = [];
      if (this.question.matchPairs && Array.isArray(this.question.matchPairs)) {
        validPairs = this.question.matchPairs
          .filter(p => p && p.left && p.right && !BOGUS_PAT.test(p.left) && !BOGUS_PAT.test(p.right))
          .map(p => ({
            left: cleanCardText(p.left),
            right: cleanCardText(p.right)
          }))
          .filter(p => p.left.length > 0 && p.right.length > 0);
      }

      if (validPairs.length < 2) {
        this.container.innerHTML = `<div class="p-6 text-center text-slate-700 font-bold">${isEn ? 'This lesson has no matching pairs yet.' : 'لا توجد أزواج للتوصيل في هذا الدرس.'}</div>`;
        return;
      }

      this.pairs = validPairs.slice(0, 4);

      // Shuffle right and left sides independently
      const leftItems = this.pairs.map((p, idx) => ({ id: `L_${idx}`, pairIdx: idx, text: p.left }));
      const rightItems = this.pairs.map((p, idx) => ({ id: `R_${idx}`, pairIdx: idx, text: p.right }));

      this.shuffle(leftItems);
      this.shuffle(rightItems);

      const dir = isEn ? 'ltr' : 'rtl';
      const audioBtnText = isEn ? 'Listen' : 'استمع';
      const subPrompt = isEn 
        ? 'Drag a chalk line from a card to its match on the other side' 
        : 'اسحب خطاً طباشيرياً مرناً من البطاقة في اليمين إلى ما يطابقها في اليسار';
      const boardTitle = isEn ? 'Chalkboard Matching • Draw flexible chalk lines with finger or mouse' : 'سبورة الأبطال الذكية • ارسم خط الطباشير بإصبعك أو الماوس';
      const boardTag = isEn ? '🟢 Elastic Chalk' : '🟢 طباشير مرن';
      const centerHint = isEn ? 'Draw Here' : 'ارسم هنا';
      const trayFeedback = isEn ? 'Drag a line, or tap two cards!' : 'المس واسحب خطاً من بطاقة اليمين إلى اليسار!';
      const remLabel = isEn ? 'Remaining pairs:' : 'التوصيلات المتبقية:';
      const touchHint = isEn ? 'Use finger drag or click to connect' : 'استخدم السحب باللمس أو النقر للتوصيل';

      let cleanLesson = String(this.question.lessonTitle || '').replace(/الدرس\s+|Lesson\s+/gi, '').replace(/[()]/g, '').trim();
      let matchTitle = this.question.matchPrompt || (cleanLesson ? (isEn ? `Matching Challenge: Lesson ${cleanLesson}` : `تحدي التوصيل: درس ${cleanLesson}`) : (isEn ? 'Connect matching items!' : 'صل كل عنصر بما يناسبه!'));
      matchTitle = matchTitle
        .replace(/من\s+درس\s+\(الدرس\s+/gi, 'من درس ')
        .replace(/درس\s*\(الدرس\s+/gi, 'درس ')
        .replace(/from:\s*\(\s*Lesson\s+/gi, 'from: Lesson ')
        .replace(/\(\s*Lesson\s+([^\)]+)\)/gi, 'Lesson $1');

      // Render Stage HTML: Blackboard Chalkboard Aesthetic
      const html = `
        <div class="matching-game-root relative w-full h-full flex flex-col items-center justify-between p-3 select-none" dir="${dir}">
          <!-- Question Prompt Header in Anthropic Warm Editorial Card -->
          <div class="anthropic-card w-full max-w-3xl p-4 flex items-center justify-between gap-4 mb-2 shadow-sm">
            <div class="flex items-center gap-3">
              <span class="text-3xl filter drop-shadow">🖍️</span>
              <div>
                ${this.question.curriculumRef ? `<div class="curriculum-card-badge"><span>📖</span> <span>${window.EduUI.esc(this.question.curriculumRef)}</span></div>` : ''}
                <h3 class="text-xl md:text-2xl font-black text-slate-800 leading-snug">${window.EduUI.esc(matchTitle)}</h3>
                <p class="text-sm font-bold text-emerald-800">${subPrompt}</p>
              </div>
            </div>
            <button id="btnMatchingAudio" class="btn-tactile btn-blue flex items-center gap-2">
              <span>🔊</span> <span>${audioBtnText}</span>
            </button>
          </div>

          <!-- Classroom Chalkboard Canvas Area -->
          <div class="chalkboard-stage relative w-full max-w-3xl flex-1 flex flex-col justify-between p-6 rounded-3xl overflow-hidden shadow-2xl">
            <!-- Blackboard Header Subtitle -->
            <div class="flex items-center justify-between text-xs font-bold text-emerald-200/80 px-2 pb-2 border-b border-emerald-800/60 z-20 pointer-events-none">
              <span>${boardTitle}</span>
              <span>${boardTag}</span>
            </div>

            <!-- Dynamic SVG Canvas for Elastic Connection Lines -->
            <svg id="matchingSvgCanvas" class="absolute inset-0 w-full h-full pointer-events-none z-10">
              <defs>
                <filter id="chalkGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="0" stdDeviation="3" flood-color="#f59e0b" flood-opacity="0.8"/>
                </filter>
                <filter id="emeraldChalkGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="#10b981" flood-opacity="0.9"/>
                </filter>
              </defs>
            </svg>

            <!-- Columns Area -->
            <div class="matching-columns-area relative w-full flex-1 flex items-center justify-between px-2 py-4 z-20">
              <!-- Right Column (Amber Chalk Source) -->
              <div class="flex flex-col gap-4 w-5/12 z-20" id="colRight">
                ${rightItems.map(item => `
                  <button data-id="${item.id}" data-pair="${item.pairIdx}" data-side="right" data-text="${window.EduUI.esc(item.text)}" class="btn-chalk-card ${String(item.text).length > 12 ? 'long ' : ''}btn-chalk-right w-full min-h-[72px] p-4 text-center transition-all">
                    <span class="chalk-text flex-1 font-black text-lg md:text-xl">${window.EduUI.esc(item.text)}</span>
                    <span class="chalk-node chalk-node-right" title="اسحب من هنا"></span>
                  </button>
                `).join('')}
              </div>

              <!-- Center Chalkboard Divider Hint -->
              <div class="hidden sm:flex flex-col items-center justify-center opacity-40 pointer-events-none z-10 px-2">
                <div class="w-0.5 h-16 bg-dashed border-r border-dashed border-emerald-400/40"></div>
                <span class="text-xs text-emerald-300 font-bold my-1">${centerHint}</span>
                <div class="w-0.5 h-16 bg-dashed border-r border-dashed border-emerald-400/40"></div>
              </div>

              <!-- Left Column (Emerald Chalk Target) -->
              <div class="flex flex-col gap-4 w-5/12 z-20" id="colLeft">
                ${leftItems.map(item => `
                  <button data-id="${item.id}" data-pair="${item.pairIdx}" data-side="left" data-text="${window.EduUI.esc(item.text)}" class="btn-chalk-card ${String(item.text).length > 12 ? 'long ' : ''}btn-chalk-left w-full min-h-[72px] p-4 text-center transition-all">
                    <span class="chalk-node chalk-node-left" title="وصّل إلى هنا"></span>
                    <span class="chalk-text flex-1 font-black text-lg md:text-xl">${window.EduUI.esc(item.text)}</span>
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- Blackboard Wooden Bottom Chalk Tray -->
            <div class="chalk-tray flex items-center justify-between px-4 py-1.5 z-20">
              <div class="flex items-center gap-2">
                <span class="chalk-stick chalk-white" title="طباشير أبيض"></span>
                <span class="chalk-stick chalk-yellow" title="طباشير ذهبي"></span>
                <span class="chalk-stick chalk-green" title="طباشير أخضر"></span>
                <span class="chalk-eraser" title="ممسحة سبورة">🧽</span>
              </div>
              <span id="matchFeedback" class="text-sm font-bold text-amber-300">${trayFeedback}</span>
            </div>
          </div>

          <!-- Footer Status & Remaining Progress -->
          <div class="w-full max-w-3xl flex items-center justify-between text-sm font-bold text-slate-700 px-4 py-2 mt-2 bg-slate-100 rounded-xl border border-slate-200">
            <span>${remLabel} <strong id="matchRemainingCount" class="text-emerald-700 font-black text-base">${this.pairs.length}</strong></span>
            <span class="text-xs text-slate-500 font-semibold">${touchHint}</span>
          </div>
        </div>
      `;

      this.container.innerHTML = html;
      this.svgElement = this.container.querySelector('#matchingSvgCanvas');

      // Bind Audio Button
      const btnAudio = this.container.querySelector('#btnMatchingAudio');
      if (btnAudio) {
        const audioText = isEn 
          ? 'Match each card with its pair' 
          : 'صل كل بطاقة في اليمين بما يطابقها في اليسار';
        btnAudio.onclick = () => this.onPlayAudio(audioText);
      }

      this.bindChalkEvents();
    }

    bindChalkEvents() {
      const cards = this.container.querySelectorAll('.btn-chalk-card');

      cards.forEach(card => {
        // Pointer down: starts drag or tap
        card.onpointerdown = (e) => {
          if (card.classList.contains('matched')) return;
          this.handlePointerDown(e, card);
        };

        // Click handler: tap-to-connect fallback
        card.onclick = (e) => {
          if (card.classList.contains('matched')) return;
          this.handleCardClick(card);
        };
      });

      // Global pointer tracking on container
      this.container.addEventListener('pointermove', this._boundPointerMove);
      this.container.addEventListener('pointerup', this._boundPointerUp);
      this.container.addEventListener('pointercancel', this._boundPointerUp);
    }

    handlePointerDown(e, card) {
      // Avoid multi-touch clash
      if (this.isDragging) return;

      this.isDragging = true;
      this.dragStartCard = card;
      this.dragStartSide = card.getAttribute('data-side');
      this.activePointerId = e.pointerId;

      try {
        card.setPointerCapture(e.pointerId);
      } catch (err) {}

      // Visual feedback & tactile pop
      card.classList.add('drawing-active');
      if (window.soundSynth) window.soundSynth.playPop();

      const anchor = this.getNodeAnchor(card, this.dragStartSide);
      this.dragStartX = anchor.x;
      this.dragStartY = anchor.y;

      // Create live SVG chalk path
      if (this.svgElement) {
        if (this.activePath) this.activePath.remove();
        this.activePath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        this.activePath.setAttribute('id', 'activeChalkLine');
        this.activePath.setAttribute('fill', 'none');
        this.activePath.setAttribute('stroke', '#fcd34d'); // Warm chalk amber
        this.activePath.setAttribute('stroke-width', '6');
        this.activePath.setAttribute('stroke-linecap', 'round');
        this.activePath.setAttribute('stroke-linejoin', 'round');
        this.activePath.setAttribute('stroke-dasharray', '8 4'); // Chalkboard texture
        this.activePath.style.filter = 'url(#chalkGlow)';
        this.svgElement.appendChild(this.activePath);
      }

      const text = card.getAttribute('data-text') || card.innerText.trim();
      this.onPlayAudio(text);

      const feedback = this.container.querySelector('#matchFeedback');
      if (feedback) feedback.innerText = this.question.subject === 'english' ? 'Drag to the matching card...' : 'اسحب الآن نحو البطاقة المطابقة لها...';
    }

    onPointerMove(e) {
      if (!this.isDragging || !this.activePath || !this.svgElement) return;

      const cur = this.getSvgCoords(e.clientX, e.clientY);
      let targetX = cur.x;
      let targetY = cur.y;

      // Check element under pointer
      const elUnder = document.elementFromPoint(e.clientX, e.clientY);
      const targetCard = elUnder ? elUnder.closest('.btn-chalk-card') : null;

      // Reset hover highlights
      const allCards = this.container.querySelectorAll('.btn-chalk-card');
      allCards.forEach(c => {
        if (c !== this.dragStartCard) c.classList.remove('magnetic-hover');
      });

      // If hovering near a valid target card on the opposite side:
      if (targetCard && targetCard !== this.dragStartCard && !targetCard.classList.contains('matched')) {
        const targetSide = targetCard.getAttribute('data-side');
        if (targetSide !== this.dragStartSide) {
          targetCard.classList.add('magnetic-hover');
          // Magnetically snap curve end to target card's chalk node
          const targetAnchor = this.getNodeAnchor(targetCard, targetSide);
          targetX = targetAnchor.x;
          targetY = targetAnchor.y;
        }
      }

      // Compute elastic Bezier curve with natural physical sag
      const d = this.computeElasticBezier(this.dragStartX, this.dragStartY, targetX, targetY);
      this.activePath.setAttribute('d', d);
    }

    onPointerUp(e) {
      if (!this.isDragging) return;
      this.isDragging = false;

      if (this.dragStartCard && this.activePointerId !== null) {
        try {
          this.dragStartCard.releasePointerCapture(this.activePointerId);
        } catch (err) {}
      }

      if (this.dragStartCard) {
        this.dragStartCard.classList.remove('drawing-active');
      }

      // Check element under pointer at release
      const elUnder = document.elementFromPoint(e.clientX, e.clientY);
      const targetCard = elUnder ? elUnder.closest('.btn-chalk-card') : null;

      // Clear magnetic hover
      const allCards = this.container.querySelectorAll('.btn-chalk-card');
      allCards.forEach(c => c.classList.remove('magnetic-hover'));

      if (targetCard && targetCard !== this.dragStartCard && !targetCard.classList.contains('matched')) {
        const targetSide = targetCard.getAttribute('data-side');
        if (targetSide !== this.dragStartSide) {
          this._dragEndedAt = Date.now();
          if (this.selectedCard) this.selectedCard.classList.remove('selected');
          this.selectedCard = null;
          const isMatch = (this.dragStartCard.getAttribute('data-pair') === targetCard.getAttribute('data-pair'));
          if (isMatch) {
            this.handleMatchSuccess(this.dragStartCard, targetCard, this.activePath);
            this.activePath = null;
            return;
          } else {
            this.handleMismatch(targetCard, this.activePath, this.dragStartX, this.dragStartY);
            this.activePath = null;
            return;
          }
        }
      }

      // Released in empty space -> Elastic rubber-band snap-back to origin!
      this.animateSnapBack(this.activePath, this.dragStartX, this.dragStartY);
      this.activePath = null;
      this.activePointerId = null;
    }

    handleCardClick(card) {
      // Tap-to-select fallback
      const side = card.getAttribute('data-side');

      if (this._dragEndedAt && Date.now() - this._dragEndedAt < 250) return; // a drag just ended here

      if (!this.selectedCard) {
        // Select first card
        this.selectedCard = card;
        this.selectedSide = side;
        card.classList.add('selected');
        this.onPlayAudio(card.getAttribute('data-text') || card.innerText.trim());
        const feedback = this.container.querySelector('#matchFeedback');
        if (feedback) feedback.innerText = this.question.subject === 'english' ? 'Now tap its match on the other side!' : 'الآن اختر البطاقة المطابقة لها في الجانب الآخر!';
        return;
      }

      if (this.selectedCard === card) {
        // Deselect
        card.classList.remove('selected');
        this.selectedCard = null;
        this.selectedSide = null;
        return;
      }

      // Second card tapped
      if (this.selectedSide === side) {
        // Switch selection to this card
        this.selectedCard.classList.remove('selected');
        this.selectedCard = card;
        this.selectedSide = side;
        card.classList.add('selected');
        this.onPlayAudio(card.getAttribute('data-text') || card.innerText.trim());
        return;
      }

      // Different sides: evaluate match!
      const firstCard = this.selectedCard;
      firstCard.classList.remove('selected');
      this.selectedCard = null;
      this.selectedSide = null;

      const isMatch = (firstCard.getAttribute('data-pair') === card.getAttribute('data-pair'));
      if (isMatch) {
        // Draw permanent connecting line
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        this.svgElement.appendChild(path);
        this.handleMatchSuccess(firstCard, card, path);
      } else {
        this.mistakes = (this.mistakes || 0) + 1;
        card.classList.add('animate-shake', 'ring-4', 'ring-rose-500');
        const isEn = (this.question.subject === 'english');
        this.onPlayAudio(isEn ? 'Try again!' : 'حاول مرة أخرى!');
        const feedback = this.container.querySelector('#matchFeedback');
        if (feedback) feedback.innerText = this.notPair(firstCard, card, isEn);
        setTimeout(() => {
          card.classList.remove('animate-shake', 'ring-4', 'ring-rose-500');
        }, 600);
      }
    }

    handleMatchSuccess(card1, card2, linePath) {
      card1.classList.remove('drawing-active', 'selected');
      card2.classList.remove('drawing-active', 'selected');
      card1.classList.add('matched');
      card2.classList.add('matched');

      // Add checkmark badges
      const text1 = card1.querySelector('.chalk-text');
      const text2 = card2.querySelector('.chalk-text');
      if (text1 && !text1.innerText.startsWith('✓')) text1.innerText = '✓ ' + text1.innerText;
      if (text2 && !text2.innerText.startsWith('✓')) text2.innerText = '✓ ' + text2.innerText;

      // Fix permanent line coordinates
      const side1 = card1.getAttribute('data-side');
      const side2 = card2.getAttribute('data-side');
      const pt1 = this.getNodeAnchor(card1, side1);
      const pt2 = this.getNodeAnchor(card2, side2);
      const d = this.computeElasticBezier(pt1.x, pt1.y, pt2.x, pt2.y);

      if (linePath) {
        linePath.setAttribute('d', d);
        linePath.setAttribute('fill', 'none');
        linePath.setAttribute('stroke', '#10b981'); // Radiant emerald chalkboard chalk
        linePath.setAttribute('stroke-width', '7');
        linePath.removeAttribute('stroke-dasharray');
        linePath.style.filter = 'url(#emeraldChalkGlow)';
        this.lines.push(linePath);

        // Elastic vibration pulse on chalk line
        if (window.gsap) {
          window.gsap.fromTo(linePath,
            { strokeWidth: 12 },
            { strokeWidth: 7, duration: 0.45, ease: 'elastic.out(1, 0.3)' }
          );
        }
      }

      // Audio & Celebrations (Clean Neural Voice Feedback)
      const isEn = (this.question.subject === 'english');
      this.onPlayAudio(isEn ? 'Awesome match!' : 'تطابق رائع ومتقن!');

      // Spawn chalk dust sparkles at midpoint
      this.spawnChalkSparkles((pt1.x + pt2.x) / 2, (pt1.y + pt2.y) / 2);

      this.matchedPairs.add(card1.getAttribute('data-pair'));
      const remaining = this.pairs.length - this.matchedPairs.size;
      const countEl = this.container.querySelector('#matchRemainingCount');
      if (countEl) countEl.innerText = remaining;

      const feedback = this.container.querySelector('#matchFeedback');
      if (feedback) feedback.innerText = isEn ? 'Great match! ✨' : 'تطابق رائع! ✨';

      if (remaining === 0) {
        if (window.confetti) {
          window.confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
        }
        setTimeout(() => {
          if (feedback) feedback.innerText = isEn ? 'All pairs matched! 🎉' : 'مبروك! أكملت جميع التوصيلات 🎉';
          this.onComplete({ success: true, score: 100, stars: 3, xp: 50 });
        }, 900);
      }
    }

    /** Says which two cards do not belong together; after two misses the partner shines for a moment. */
    notPair(a, b, en) {
      const text = (c) => ((c && c.getAttribute('data-text')) || '').trim(); if (!a) return en ? 'Try again!' : 'جرّب تاني.';
      const id = a.getAttribute('data-id'); this.missed = this.missed || {}; this.missed[id] = (this.missed[id] || 0) + 1;
      if (this.missed[id] >= 2) { const mate = [...this.container.querySelectorAll('.btn-chalk-card')].find((c) => c !== a && c.getAttribute('data-pair') === a.getAttribute('data-pair') && c.getAttribute('data-side') !== a.getAttribute('data-side')); if (mate) { mate.classList.add('ring-4', 'ring-amber-500'); setTimeout(() => mate.classList.remove('ring-4', 'ring-amber-500'), 2500); } return en ? `Look at the shining card. It goes with "${text(a)}".` : `بص على الكارت المنوّر: ده اللي مع «${text(a)}».`; }
      return en ? `"${text(b)}" does not go with "${text(a)}". Look again.` : `«${text(b)}» مش مع «${text(a)}». بص تاني.`;
    }

    handleMismatch(wrongCard, linePath, originX, originY) {
      this.mistakes = (this.mistakes || 0) + 1;
      wrongCard.classList.add('ring-4', 'ring-rose-500', 'animate-shake');
      const isEn = (this.question.subject === 'english');
      const feedback = this.container.querySelector('#matchFeedback');
      if (feedback) feedback.innerText = this.notPair(this.dragStartCard, wrongCard, isEn);

      this.onPlayAudio(isEn ? 'Try again!' : 'حاول مرة أخرى!');

      setTimeout(() => {
        wrongCard.classList.remove('ring-4', 'ring-rose-500', 'animate-shake');
      }, 600);

      // Elastic snap-back
      this.animateSnapBack(linePath, originX, originY);
    }

    animateSnapBack(path, originX, originY) {
      if (!path) return;
      const startD = path.getAttribute('d');
      if (!startD) {
        path.remove();
        return;
      }

      // Parse end coordinates from d string
      const tokens = startD.trim().split(/\s+/);
      const endX = parseFloat(tokens[tokens.length - 2]) || originX;
      const endY = parseFloat(tokens[tokens.length - 1]) || originY;

      const snapObj = { x: endX, y: endY };
      if (window.gsap) {
        window.gsap.to(snapObj, {
          x: originX,
          y: originY,
          duration: 0.26,
          ease: 'elastic.in(1.2, 0.4)',
          onUpdate: () => {
            const d = this.computeElasticBezier(originX, originY, snapObj.x, snapObj.y);
            path.setAttribute('d', d);
          },
          onComplete: () => {
            path.remove();
          }
        });
      } else {
        path.remove();
      }
    }

    computeElasticBezier(x1, y1, x2, y2) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.hypot(dx, dy);

      // Natural chalk elastic sag that increases and bows naturally
      const sag = Math.min(dist * 0.15, 34) * (dy >= 0 ? 1 : -0.7);

      const cx1 = x1 + dx * 0.38;
      const cy1 = y1 + dy * 0.12 + sag;
      const cx2 = x1 + dx * 0.62;
      const cy2 = y1 + dy * 0.88 + sag;

      return `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`;
    }

    /** On a short screen the whole game is drawn smaller (js/fit.js); the lines follow. */
    scale() { const p = this.svgElement.parentElement; return p && p.offsetWidth ? p.getBoundingClientRect().width / p.offsetWidth || 1 : 1; }

    getNodeAnchor(cardEl, side) {
      if (!this.svgElement) return { x: 0, y: 0 };
      const svgRect = this.svgElement.getBoundingClientRect();
      const node = cardEl.querySelector('.chalk-node');
      if (node) {
        const nodeRect = node.getBoundingClientRect();
        return {
          x: (nodeRect.left + nodeRect.width / 2 - svgRect.left) / this.scale(),
          y: (nodeRect.top + nodeRect.height / 2 - svgRect.top) / this.scale()
        };
      }
      const cardRect = cardEl.getBoundingClientRect();
      return {
        x: ((side === 'right' ? cardRect.left : cardRect.right) - svgRect.left) / this.scale(),
        y: (cardRect.top + cardRect.height / 2 - svgRect.top) / this.scale()
      };
    }

    getSvgCoords(clientX, clientY) {
      if (!this.svgElement) return { x: 0, y: 0 };
      const svgRect = this.svgElement.getBoundingClientRect();
      return {
        x: (clientX - svgRect.left) / this.scale(),
        y: (clientY - svgRect.top) / this.scale()
      };
    }

    spawnChalkSparkles(x, y) {
      const container = this.container.querySelector('.matching-columns-area');
      if (!container) return;

      for (let i = 0; i < 5; i++) {
        const spark = document.createElement('div');
        spark.className = 'chalk-sparkle';
        spark.innerText = ['✨', '⭐', '🌟'][i % 3];
        spark.style.left = `${x}px`;
        spark.style.top = `${y}px`;
        container.appendChild(spark);

        if (window.gsap) {
          const angle = (Math.PI * 2 / 5) * i;
          const dist = 35 + Math.random() * 20;
          window.gsap.to(spark, {
            x: Math.cos(angle) * dist,
            y: Math.sin(angle) * dist,
            opacity: 0,
            scale: 0.5,
            duration: 0.6,
            ease: 'power2.out',
            onComplete: () => spark.remove()
          });
        } else {
          setTimeout(() => spark.remove(), 600);
        }
      }
    }

    playTone(freq, type = 'sine', duration = 0.15, gainVal = 0.12) {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!this.audioCtx) this.audioCtx = new AudioCtx();
        if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);
        gain.gain.setValueAtTime(gainVal, this.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start();
        osc.stop(this.audioCtx.currentTime + duration);
      } catch (e) {}
    }

    shuffle(array) {
      for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
      }
    }

    destroy() {
      if (this.container) {
        this.container.removeEventListener('pointermove', this._boundPointerMove);
        this.container.removeEventListener('pointerup', this._boundPointerUp);
        this.container.removeEventListener('pointercancel', this._boundPointerUp);
        this.container.innerHTML = '';
      }
      if (this.activePath) {
        this.activePath.remove();
        this.activePath = null;
      }
      this.lines = [];
      this.matchedPairs.clear();
      this.selectedCard = null;
      this.isDragging = false;
    }
  }

  window.MatchingGameEngine = MatchingGameEngine;
  if (window.GameRouter) {
    window.GameRouter.registerEngine('matching', MatchingGameEngine);
  }
})(window);
