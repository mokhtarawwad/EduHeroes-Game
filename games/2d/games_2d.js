// EduHeroes 2D Games Collection (Playable Canvas and Interactive Modules)

class WordCatcherGame {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        this.options = options;
        this.canvas = null;
        this.ctx = null;
        this.running = false;
        this.score = 0;
        this.lives = 3;
        this.targetWord = options.targetWord || "أُمِّي";
        this.words = options.words || ["أَنَا", "أَبِي", "أُمِّي", "قَالَ", "قَالَتْ"];
        this.distractors = ["كِتَاب", "شَمْس", "بَاب", "قَلَم", "مَاء"];
        this.balloons = [];
        this.playerX = 350;
        this.playerWidth = 90;
        this.onFinish = options.onFinish || (() => {});
        this.animationId = null;
        this.init();
    }

    init() {
        this.container.innerHTML = `
            <div class="game-wrapper card-3d">
                <div class="game-hud">
                    <div class="hud-item"><span class="hud-label">الهدف:</span> <span class="hud-val target-highlight">${this.targetWord}</span></div>
                    <div class="hud-item"><span class="hud-label">النقاط:</span> <span class="hud-val" id="wc-score">0</span></div>
                    <div class="hud-item"><span class="hud-label">القلوب:</span> <span class="hud-val" id="wc-lives">❤️❤️❤️</span></div>
                    <button class="btn-sound" id="btn-read-target" title="استمع للكلمة">🔊 اسمع الكلمة</button>
                </div>
                <canvas id="wordCatcherCanvas" width="750" height="420"></canvas>
                <div class="game-controls-hint">حرك الماوس أو المس الشاشة لتوجيه البطل والتقاط كلمة (${this.targetWord}) وتفادي الكلمات الأخرى!</div>
            </div>
        `;
        this.canvas = document.getElementById("wordCatcherCanvas");
        this.ctx = this.canvas.getContext("2d");

        document.getElementById("btn-read-target").onclick = () => {
            window.sounds.speak(this.targetWord);
        };

        const updatePlayerPos = (clientX) => {
            const rect = this.canvas.getBoundingClientRect();
            const relX = (clientX - rect.left) * (this.canvas.width / rect.width);
            this.playerX = Math.max(45, Math.min(this.canvas.width - 45, relX));
        };

        this.canvas.onmousemove = (e) => updatePlayerPos(e.clientX);
        this.canvas.ontouchmove = (e) => {
            if (e.touches.length > 0) updatePlayerPos(e.touches[0].clientX);
            e.preventDefault();
        };

        this.start();
        window.sounds.speak("ابحث عن كلمة " + this.targetWord);
    }

    start() {
        this.running = true;
        this.balloons = [];
        this.score = 0;
        this.lives = 3;
        this.spawnTimer = 0;
        this.loop();
    }

    loop() {
        if (!this.running) return;
        this.update();
        this.render();
        this.animationId = requestAnimationFrame(() => this.loop());
    }

    update() {
        this.spawnTimer++;
        if (this.spawnTimer % 65 === 0) {
            const isTarget = Math.random() < 0.45;
            const text = isTarget ? this.targetWord : this.distractors[Math.floor(Math.random() * this.distractors.length)];
            const x = 50 + Math.random() * (this.canvas.width - 100);
            this.balloons.push({
                x: x,
                y: -30,
                speed: 1.8 + Math.random() * 1.5,
                text: text,
                isTarget: isTarget,
                radius: 36,
                color: isTarget ? '#4CAF50' : '#FF9800'
            });
        }

        for (let i = this.balloons.length - 1; i >= 0; i--) {
            const b = this.balloons[i];
            b.y += b.speed;

            if (b.y + b.radius >= 360 && b.y - b.radius <= 390) {
                if (Math.abs(b.x - this.playerX) < (this.playerWidth / 2 + b.radius * 0.7)) {
                    if (b.isTarget) {
                        this.score += 20;
                        window.sounds.playStarCollect();
                        this.updateHud();
                        if (this.score >= 100) {
                            this.endGame(true);
                            return;
                        }
                    } else {
                        this.lives--;
                        window.sounds.playError();
                        this.updateHud();
                        if (this.lives <= 0) {
                            this.endGame(false);
                            return;
                        }
                    }
                    this.balloons.splice(i, 1);
                    continue;
                }
            }

            if (b.y > this.canvas.height + 40) {
                if (b.isTarget) {
                    this.lives--;
                    window.sounds.playError();
                    this.updateHud();
                    if (this.lives <= 0) {
                        this.endGame(false);
                        return;
                    }
                }
                this.balloons.splice(i, 1);
            }
        }
    }

    updateHud() {
        const scoreEl = document.getElementById("wc-score");
        const livesEl = document.getElementById("wc-lives");
        if (scoreEl) scoreEl.textContent = this.score;
        if (livesEl) livesEl.textContent = "❤️".repeat(Math.max(0, this.lives));
    }

    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        const skyGrad = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        skyGrad.addColorStop(0, '#B3E5FC');
        skyGrad.addColorStop(0.85, '#E1F5FE');
        skyGrad.addColorStop(0.85, '#81C784');
        skyGrad.addColorStop(1, '#4CAF50');
        this.ctx.fillStyle = skyGrad;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        for (const b of this.balloons) {
            this.ctx.save();
            this.ctx.fillStyle = b.color;
            this.ctx.shadowColor = 'rgba(0,0,0,0.2)';
            this.ctx.shadowBlur = 8;
            this.ctx.beginPath();
            this.ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
            this.ctx.fill();

            this.ctx.fillStyle = '#FFFFFF';
            this.ctx.font = 'bold 20px "Segoe UI", Tahoma, sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.shadowBlur = 0;
            this.ctx.fillText(b.text, b.x, b.y);
            this.ctx.restore();
        }

        this.ctx.save();
        this.ctx.fillStyle = '#673AB7';
        this.ctx.beginPath();
        this.ctx.roundRect(this.playerX - this.playerWidth / 2, 360, this.playerWidth, 35, 12);
        this.ctx.fill();

        this.ctx.fillStyle = '#FFD54F';
        this.ctx.beginPath();
        this.ctx.arc(this.playerX, 345, 18, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.fillStyle = '#333';
        this.ctx.beginPath();
        this.ctx.arc(this.playerX - 6, 343, 3, 0, Math.PI * 2);
        this.ctx.arc(this.playerX + 6, 343, 3, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.fillStyle = '#FFF';
        this.ctx.font = 'bold 14px "Segoe UI", Tahoma, sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('سلة الأبطال 🧺', this.playerX, 382);
        this.ctx.restore();
    }

    endGame(win) {
        this.running = false;
        if (this.animationId) cancelAnimationFrame(this.animationId);
        if (win) {
            window.sounds.playLevelUp();
            this.container.innerHTML = `
                <div class="game-result-box win-box card-3d">
                    <div class="result-badge">🏆 ممتاز يا بطل!</div>
                    <h2>أحسنت! اصطدت كلمة (${this.targetWord}) بنجاح!</h2>
                    <p>حصلت على <strong>50 XP</strong> و <strong>3 نجوم ⭐⭐⭐</strong></p>
                    <button class="btn-action pulse" id="btn-finish-wc">متابعة المغامرة 🚀</button>
                </div>
            `;
            document.getElementById("btn-finish-wc").onclick = () => {
                this.onFinish({ score: 100, xp: 50, mistakes: 3 - this.lives });
            };
        } else {
            window.sounds.playError();
            this.container.innerHTML = `
                <div class="game-result-box lose-box card-3d">
                    <div class="result-badge">💪 حاول مرة أخرى!</div>
                    <h2>لا بأس يا بطل، التدريب يصنع العباقرة!</h2>
                    <p>تذكر دائماً البحث عن كلمة: <strong>${this.targetWord}</strong></p>
                    <button class="btn-action" id="btn-retry-wc">إعادة المحاولة 🔄</button>
                </div>
            `;
            document.getElementById("btn-retry-wc").onclick = () => this.init();
        }
    }
}

class SentenceBuilderGame {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        this.sentenceWords = options.sentenceWords || ["قَالَ", "يُوسُفُ", "أَنَا", "أُحِبُّ", "أُمِّي"];
        this.correctOrder = [...this.sentenceWords];
        this.shuffledWords = [...this.sentenceWords].sort(() => Math.random() - 0.5);
        this.selectedWords = [];
        this.onFinish = options.onFinish || (() => {});
        this.init();
    }

    init() {
        this.render();
    }

    render() {
        this.container.innerHTML = `
            <div class="sentence-builder-wrapper card-3d">
                <div class="builder-header">
                    <h3>🧩 رتّب الكلمات لتكوين جملة مفيدة وصحيحة:</h3>
                    <button class="btn-sound" id="btn-hear-full-sentence">🔊 استمع للجملة كاملة</button>
                </div>

                <div class="sentence-dropzone" id="sentenceDropzone">
                    ${this.selectedWords.length === 0 ? '<div class="dropzone-placeholder">اضغط على الكلمات بالأسفل لتضعها هنا بالترتيب الصحيح</div>' : ''}
                    ${this.selectedWords.map((w, idx) => `
                        <button class="word-card selected-word animate-pop" data-idx="${idx}">
                            ${w} <span class="word-remove">✕</span>
                        </button>
                    `).join('')}
                </div>

                <div class="words-bank" id="wordsBank">
                    ${this.shuffledWords.map((w, idx) => `
                        <button class="word-card bank-word ${this.selectedWords.includes(w) ? 'used' : ''}" data-word="${w}">
                            ${w}
                        </button>
                    `).join('')}
                </div>

                <div class="builder-actions">
                    <button class="btn-action check-btn" id="btn-check-sentence">تحقق من الإجابة ✨</button>
                    <button class="btn-secondary" id="btn-reset-sentence">إعادة الترتيب 🔄</button>
                </div>

                <div id="sentence-feedback" class="feedback-msg"></div>
            </div>
        `;

        document.getElementById("btn-hear-full-sentence").onclick = () => {
            window.sounds.speak(this.correctOrder.join(" "));
        };

        this.container.querySelectorAll(".bank-word").forEach(btn => {
            btn.onclick = () => {
                const w = btn.dataset.word;
                if (!btn.classList.contains("used")) {
                    this.selectedWords.push(w);
                    window.sounds.playClick();
                    window.sounds.speak(w);
                    this.render();
                }
            };
        });

        this.container.querySelectorAll(".selected-word").forEach(btn => {
            btn.onclick = () => {
                const idx = parseInt(btn.dataset.idx);
                this.selectedWords.splice(idx, 1);
                window.sounds.playClick();
                this.render();
            };
        });

        document.getElementById("btn-reset-sentence").onclick = () => {
            this.selectedWords = [];
            window.sounds.playClick();
            this.render();
        };

        document.getElementById("btn-check-sentence").onclick = () => {
            this.checkSentence();
        };
    }

    checkSentence() {
        const feedbackEl = document.getElementById("sentence-feedback");
        const userStr = this.selectedWords.join(" ");
        const correctStr = this.correctOrder.join(" ");

        if (userStr === correctStr) {
            window.sounds.playSuccess();
            feedbackEl.className = "feedback-msg success animate-bounce";
            feedbackEl.innerHTML = `🎉 رائع وممتاز يا بطل! الجملة صحيحة تماماً: <strong>${correctStr}</strong>`;
            setTimeout(() => {
                this.onFinish({ score: 100, xp: 60, mistakes: 0 });
            }, 1800);
        } else {
            window.sounds.playError();
            feedbackEl.className = "feedback-msg error animate-shake";
            feedbackEl.innerHTML = `⚠️ الجملة غير مرتبة بدقة. استمع للجملة مرة أخرى وحاول مجدداً!`;
        }
    }
}

class AdaptationSorterGame {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        this.onFinish = options.onFinish || (() => {});
        this.cards = [
            { text: "الأذن الطويلة لثعلب الفنك لتبريد جسمه", type: "structural", explain: "تكيف تركيبي: جزء أصيل في تركيب جسم الحيوان." },
            { text: "اختباء السحالي في الجحور نهاراً هرباً من الحرارة", type: "behavioral", explain: "تكيف سلوكي: تصرف وسلوك يقوم به الكائن الحي." },
            { text: "أقدام حرباء النمر على شكل حرف (V)", type: "structural", explain: "تكيف تركيبي: يساعدها على الإمساك بإحكام بفروع الأشجار." },
            { text: "تغيير حرباء النمر لألوان حراشفها لإخافة الأعداء", type: "behavioral", explain: "تكيف سلوكي: سلوك تتبعه عند الشعور بالخطر." },
            { text: "الفراء البني لثعلب الفنك للتخفي في الرمال", type: "structural", explain: "تكيف تركيبي: لون وشعر يحميه ويساعده على التمويه." },
            { text: "هجرة الطيور إلى المناطق الدافئة للبحث عن الغذاء", type: "behavioral", explain: "تكيف سلوكي: حركة جماعية منتظمة للبحث عن الدفء." }
        ];
        this.currentIndex = 0;
        this.score = 0;
        this.mistakes = 0;
        this.init();
    }

    init() {
        this.renderCard();
    }

    renderCard() {
        if (this.currentIndex >= this.cards.length) {
            this.showResults();
            return;
        }

        const current = this.cards[this.currentIndex];
        this.container.innerHTML = `
            <div class="adaptation-sorter card-3d">
                <div class="game-hud">
                    <div class="hud-item">البطاقة: <span class="hud-val">${this.currentIndex + 1} / ${this.cards.length}</span></div>
                    <div class="hud-item">النقاط: <span class="hud-val">${this.score}</span></div>
                    <div class="hud-item">الأخطاء: <span class="hud-val">${this.mistakes}</span></div>
                </div>

                <div class="sorter-card-display animate-pop">
                    <div class="card-tag">🔬 حلل التكيف التالي:</div>
                    <h3 class="card-phrase">"${current.text}"</h3>
                </div>

                <div class="sorter-drop-bins">
                    <button class="bin-btn bin-structural" id="btn-structural">
                        <span class="bin-icon">🦴</span>
                        <h4>تكيف تركيبي</h4>
                        <p>(تغير في تركيب وشكل الجسم)</p>
                    </button>

                    <button class="bin-btn bin-behavioral" id="btn-behavioral">
                        <span class="bin-icon">🧠</span>
                        <h4>تكيف سلوكي</h4>
                        <p>(تصرف وسلوك يقوم به الكائن)</p>
                    </button>
                </div>

                <div id="sorter-feedback" class="feedback-msg"></div>
            </div>
        `;

        document.getElementById("btn-structural").onclick = () => this.handleAnswer("structural");
        document.getElementById("btn-behavioral").onclick = () => this.handleAnswer("behavioral");
    }

    handleAnswer(chosenType) {
        const current = this.cards[this.currentIndex];
        const feedbackEl = document.getElementById("sorter-feedback");

        if (chosenType === current.type) {
            this.score += 20;
            window.sounds.playSuccess();
            feedbackEl.className = "feedback-msg success animate-bounce";
            feedbackEl.innerHTML = `✅ إجابة علمية صحيحة! ${current.explain}`;
            setTimeout(() => {
                this.currentIndex++;
                this.renderCard();
            }, 1600);
        } else {
            this.mistakes++;
            window.sounds.playError();
            feedbackEl.className = "feedback-msg error animate-shake";
            feedbackEl.innerHTML = `❌ انتبه يا بطل! ${current.explain}`;
            setTimeout(() => {
                this.currentIndex++;
                this.renderCard();
            }, 2200);
        }
    }

    showResults() {
        window.sounds.playLevelUp();
        this.container.innerHTML = `
            <div class="game-result-box win-box card-3d">
                <div class="result-badge">🎓 خبير بيولوجي متميز!</div>
                <h2>انتهى اختبار مختبر التكيف!</h2>
                <p>مجموع نقاطك: <strong>${this.score}</strong> | الأخطاء: <strong>${this.mistakes}</strong></p>
                <p>حصلت على <strong>70 XP</strong> ووسام باحث الكائنات الحية!</p>
                <button class="btn-action pulse" id="btn-finish-sorter">استكمال المغامرة 🚀</button>
            </div>
        `;
        document.getElementById("btn-finish-sorter").onclick = () => {
            this.onFinish({ score: this.score, xp: 70, mistakes: this.mistakes });
        };
    }
}

class BossQuizChallenge {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        this.questions = options.questions || [];
        this.title = options.title || "التحدي النهائي للمرحلة";
        this.badgeReward = options.badgeReward || "وسام البطل الذكي";
        this.onFinish = options.onFinish || (() => {});
        this.currentIndex = 0;
        this.score = 0;
        this.mistakes = [];
        this.init();
    }

    init() {
        this.renderQuestion();
    }

    renderQuestion() {
        if (this.currentIndex >= this.questions.length) {
            this.showResults();
            return;
        }

        const q = this.questions[this.currentIndex];
        this.container.innerHTML = `
            <div class="boss-quiz-wrapper card-3d">
                <div class="boss-header">
                    <span class="boss-badge">👑 ${this.title}</span>
                    <span class="boss-progress">السؤال ${this.currentIndex + 1} من ${this.questions.length}</span>
                </div>

                <div class="boss-question-box">
                    <h2>${q.q}</h2>
                </div>

                <div class="boss-options-grid">
                    ${q.options.map((opt, idx) => `
                        <button class="boss-opt-btn" data-val="${opt}">
                            <span class="opt-num">${idx + 1}</span>
                            <span class="opt-text">${opt}</span>
                        </button>
                    `).join('')}
                </div>

                <div id="boss-feedback" class="feedback-msg"></div>
            </div>
        `;

        this.container.querySelectorAll(".boss-opt-btn").forEach(btn => {
            btn.onclick = () => {
                this.checkAnswer(btn.dataset.val, q);
            };
        });
    }

    checkAnswer(selected, q) {
        const feedbackEl = document.getElementById("boss-feedback");
        if (selected === q.correct) {
            this.score += 30;
            window.sounds.playSuccess();
            feedbackEl.className = "feedback-msg success animate-bounce";
            feedbackEl.innerHTML = "🌟 إجابة عبقرية! أحسنت يا بطل!";
            setTimeout(() => {
                this.currentIndex++;
                this.renderQuestion();
            }, 1200);
        } else {
            this.mistakes.push({ question: q.q, selected: selected, correct: q.correct });
            window.sounds.playError();
            feedbackEl.className = "feedback-msg error animate-shake";
            feedbackEl.innerHTML = `⚠️ الإجابة الصحيحة هي: <strong>${q.correct}</strong>`;
            setTimeout(() => {
                this.currentIndex++;
                this.renderQuestion();
            }, 2000);
        }
    }

    showResults() {
        window.sounds.playLevelUp();
        this.container.innerHTML = `
            <div class="game-result-box win-box card-3d">
                <div class="result-badge">🎖️ ${this.badgeReward}</div>
                <h2>مبارك! اجتزت التحدي النهائي بنجاح باهر!</h2>
                <p>معدل الإتقان: <strong>${Math.round((this.score / (this.questions.length * 30)) * 100)}%</strong></p>
                <p>تم حفظ نتيجتك وإضافة الوسام إلى حسابك في لوحة ولي الأمر.</p>
                <button class="btn-action pulse" id="btn-finish-boss">العودة لخريطة الأبطال 🗺️</button>
            </div>
        `;
        document.getElementById("btn-finish-boss").onclick = () => {
            this.onFinish({ score: this.score, xp: 80, mistakes: this.mistakes.length, mistakesDetails: this.mistakes });
        };
    }
}

// =========================================================================
// 1. END-OF-UNIT GAMIFIED MEGA EXAM (امتحان نهاية الوحدة والمحور الأسطوري)
// Includes Meanings Duel, Phonics, Reading Comprehension & Deduction
// =========================================================================
class UnitExamMegaGame {
    constructor(containerId, examData, onFinish) {
        this.container = document.getElementById(containerId);
        this.examData = examData;
        this.onFinish = onFinish || (() => {});
        this.currentStageIdx = 0;
        this.currentQuestionIdx = 0;
        this.score = 0;
        this.streak = 0;
        this.mistakes = [];
        this.allQuestions = [];
        this.init();
    }

    init() {
        // Flatten all questions with stage tags
        this.allQuestions = [];
        this.examData.stages.forEach(stage => {
            stage.questions.forEach(q => {
                this.allQuestions.push({
                    stageTitle: stage.stage_title,
                    ...q
                });
            });
        });
        this.renderStage();
    }

    renderStage() {
        if (this.currentQuestionIdx >= this.allQuestions.length) {
            this.showVictoryTrophy();
            return;
        }

        const q = this.allQuestions[this.currentQuestionIdx];
        const progressPct = Math.round((this.currentQuestionIdx / this.allQuestions.length) * 100);

        this.container.innerHTML = `
            <div class="mega-exam-wrapper card-3d animate-pop">
                <div class="mega-exam-header">
                    <div class="mega-title-box">
                        <span class="mega-trophy-icon">🏆</span>
                        <div>
                            <h2>${this.examData.title}</h2>
                            <span class="stage-tag">📍 المرحلة: ${q.stageTitle}</span>
                        </div>
                    </div>
                    <div class="mega-hud-metrics">
                        <span class="metric-chip">⚡ النقاط: <strong id="megaScore">${this.score}</strong></span>
                        <span class="metric-chip">🔥 متتالية: <strong id="megaStreak">${this.streak}x</strong></span>
                        <span class="metric-chip">السؤال: ${this.currentQuestionIdx + 1} / ${this.allQuestions.length}</span>
                    </div>
                </div>

                <div class="progress-bar-container">
                    <div class="progress-bar-fill" style="width: ${progressPct}%"></div>
                </div>

                <div class="mega-question-card">
                    ${q.word ? `<div class="word-spotlight animate-bounce">مبارزة المفردات: <span class="highlight-word">"${q.word}"</span> <button class="btn-sound" id="btn-hear-word">🔊 نطق الكلمة</button></div>` : ''}
                    <h3 class="mega-question-text">${q.question}</h3>
                </div>

                <div class="mega-options-container">
                    ${q.options.map((opt, i) => `
                        <button class="mega-option-btn animate-pop" data-val="${opt}" style="animation-delay:${i * 0.08}s">
                            <span class="option-bullet">${['أ', 'ب', 'ج', 'د'][i]}</span>
                            <span class="option-content">${opt}</span>
                        </button>
                    `).join('')}
                </div>

                <div id="mega-feedback" class="feedback-msg"></div>
            </div>
        `;

        if (q.word) {
            document.getElementById("btn-hear-word").onclick = () => window.sounds.speak(q.word);
            window.sounds.speak(q.word);
        }

        this.container.querySelectorAll(".mega-option-btn").forEach(btn => {
            btn.onclick = () => this.handleAnswer(btn.dataset.val, q);
        });
    }

    handleAnswer(selected, q) {
        const feedbackEl = document.getElementById("mega-feedback");
        const isCorrect = (selected === q.correct);

        if (isCorrect) {
            this.streak++;
            const pointsAwarded = 25 + (this.streak * 5);
            this.score += pointsAwarded;
            window.sounds.playSuccess();
            feedbackEl.className = "feedback-msg success animate-bounce";
            feedbackEl.innerHTML = `🌟 رائع جداً! إجابة دقيقة! (+${pointsAwarded} XP)<br><small>${q.explanation || ''}</small>`;
            setTimeout(() => {
                this.currentQuestionIdx++;
                this.renderStage();
            }, 1400);
        } else {
            this.streak = 0;
            this.mistakes.push({ question: q.question, selected: selected, correct: q.correct });
            window.sounds.playError();
            feedbackEl.className = "feedback-msg error animate-shake";
            feedbackEl.innerHTML = `❌ الإجابة الصحيحة هي: <strong>${q.correct}</strong><br><small>${q.explanation || q.hint || ''}</small>`;
            setTimeout(() => {
                this.currentQuestionIdx++;
                this.renderStage();
            }, 2300);
        }
    }

    showVictoryTrophy() {
        window.sounds.playLevelUp();
        const masteryPct = Math.round((this.score / (this.allQuestions.length * 35)) * 100);

        this.container.innerHTML = `
            <div class="game-result-box win-box card-3d animate-pop" style="background: linear-gradient(180deg, #FFFFFF 0%, #FFF9C4 100%);">
                <div class="result-badge" style="background:#FFD700; color:#333; font-size:1.6rem; padding:10px 24px;">
                    🏆 ${this.examData.reward_badge}
                </div>
                <h1 style="color:#D84315; margin:16px 0; font-size:2rem;">🎉 مباااارك يا بطل الأبطال! 🎉</h1>
                <p style="font-size:1.25rem; line-height:1.7;">
                    أتممت <strong>${this.examData.title}</strong> بدرجة امتياز وتفوق!<br>
                    معدل الإتقان النهائي: <strong>${masteryPct}%</strong> | مجموع نقاطك: <strong>${this.score} XP</strong>
                </p>
                <div style="margin:20px 0; font-size:1.1rem; color:#2E7D32;">
                    ✨ تم تتويجك بـ <strong>${this.examData.reward_badge}</strong> وحفظ درجاتك في سجل الإنجازات بتقرير ولي الأمر!
                </div>
                <button class="btn-action pulse" id="btn-claim-mega-trophy" style="font-size:1.2rem; padding:12px 28px;">
                    استلام الكأس الذهبي والمتابعة 🚀
                </button>
            </div>
        `;

        document.getElementById("btn-claim-mega-trophy").onclick = () => {
            this.onFinish({
                score: this.score,
                xp: this.examData.xp_reward || 160,
                mistakes: this.mistakes.length,
                mistakesDetails: this.mistakes,
                badge: this.examData.reward_badge
            });
        };
    }
}

// =========================================================================
// 2. GLOBAL MATH & LOGIC PUZZLES GAME (أولمبياد الرياضيات ونماذج سنغافورة وكانغارو)
// Integrates UK White Rose Bar Models + US Common Core + Math Kangaroo Scale Logic
// =========================================================================
class GlobalMathPuzzleGame {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        this.options = options;
        this.onFinish = options.onFinish || (() => {});
        this.puzzles = options.puzzles || [
            {
                type: "uk_bar_model",
                countryBadge: "🇬🇧 المعيار البريطاني (White Rose Bar Model)",
                title: "لغز النماذج الشريطية (Part-Whole Model)",
                total: 5,
                part1: 3,
                part2Missing: true,
                question: "الشريط الكلي يمثل العدد (5)، والجزء الأول يمثل (3). ما قيمة الجزء المفقود؟ [ 5 = 3 + ؟ ]",
                options: ["2", "1", "4"],
                correct: "2",
                visualHint: "British Part-Whole Strategy: Whole (5) - Known Part (3) = Missing Part (2)"
            },
            {
                type: "kangaroo_scale",
                countryBadge: "🇦🇺 أولمبياد كانغارو الدولي (Math Kangaroo)",
                title: "لغز ميزان الأرانب والجزر المتوازن",
                question: "الميزان متزن: في الكفة اليمنى أرنبان 🐰🐰، وفي الكفة اليسرى 4 جزرات 🥕🥕🥕🥕. كم جزرة يزن الأرنب الواحد 🐰؟",
                options: ["جزرتان (2 🥕🥕)", "3 جزرات", "جزرة واحدة"],
                correct: "جزرتان (2 🥕🥕)",
                visualHint: "2 🐰 = 4 🥕 ➔ 1 🐰 = 4 ÷ 2 = 2 🥕"
            },
            {
                type: "us_array_pattern",
                countryBadge: "🇺🇸 المعيار الأمريكي (US Common Core Logic)",
                title: "لغز النمط التكراري الذكي",
                question: "ما الشكل التالي في النمط المتسلسل: 🔴 🟦 🔴 🟦 🔴 ...؟",
                options: ["🟦 (مربع أزرق)", "🔴 (دائرة حمراء)", "⭐ (نجمة صفراء)"],
                correct: "🟦 (مربع أزرق)",
                visualHint: "Repeated Pattern Rule: Red Circle then Blue Square."
            },
            {
                type: "olympiad_double",
                countryBadge: "🌐 أولمبياد الرياضيات العالمي (Global Kangaroo Olympiad)",
                title: "لغز المقارنة المزدوجة",
                question: "إذا كان وزن (3 تفاحات وموزة = 110 جرام)، ووزن (3 تفاحات وموزتين = 140 جرام). فكم جراماً يزن الموزة الواحدة؟",
                options: ["30 جرام", "40 جرام", "50 جرام"],
                correct: "30 جرام",
                visualHint: "الفرق هو موزة واحدة إضافية: 140 - 110 = 30 جرام."
            }
        ];
        this.currentIndex = 0;
        this.score = 0;
        this.mistakes = 0;
        this.init();
    }

    init() {
        this.renderPuzzle();
    }

    renderPuzzle() {
        if (this.currentIndex >= this.puzzles.length) {
            this.showResults();
            return;
        }

        const p = this.puzzles[this.currentIndex];
        this.container.innerHTML = `
            <div class="global-math-wrapper card-3d animate-pop">
                <div class="global-math-header">
                    <span class="country-badge">${p.countryBadge}</span>
                    <span class="puzzle-progress">اللغز ${this.currentIndex + 1} من ${this.puzzles.length}</span>
                </div>

                <h3 class="puzzle-title">${p.title}</h3>

                <!-- Visual Representation for Bar Model or Scale -->
                <div class="math-visual-sandbox">
                    ${p.type === 'uk_bar_model' ? `
                        <div class="bar-model-diagram">
                            <div class="whole-bar">الكل = ${p.total} ⭐⭐⭐⭐⭐</div>
                            <div class="parts-container">
                                <div class="part-bar part-known" style="flex:${p.part1};">الجزء المعلوم: ${p.part1} 🍎🍎🍎</div>
                                <div class="part-bar part-unknown" style="flex:2;">الجزء المجهول: ❓</div>
                            </div>
                        </div>
                    ` : ''}

                    ${p.type === 'kangaroo_scale' ? `
                        <div class="balance-scale-visual">
                            <div class="scale-pan left-pan">🐰 🐰 (أرنبان)</div>
                            <div class="scale-fulcrum">⚖️ ميزان متزن تماماً ⚖️</div>
                            <div class="scale-pan right-pan">🥕 🥕 🥕 🥕 (4 جزرات)</div>
                        </div>
                    ` : ''}
                </div>

                <div class="puzzle-question-box">
                    <p>${p.question}</p>
                </div>

                <div class="puzzle-options-grid">
                    ${p.options.map((opt, idx) => `
                        <button class="puzzle-opt-btn animate-pop" data-val="${opt}">
                            <span class="puzzle-opt-num">${idx + 1}</span>
                            <span class="puzzle-opt-text">${opt}</span>
                        </button>
                    `).join('')}
                </div>

                <div id="puzzle-feedback" class="feedback-msg"></div>
            </div>
        `;

        this.container.querySelectorAll(".puzzle-opt-btn").forEach(btn => {
            btn.onclick = () => this.handleAnswer(btn.dataset.val, p);
        });
    }

    handleAnswer(selected, p) {
        const feedbackEl = document.getElementById("puzzle-feedback");
        if (selected === p.correct) {
            this.score += 35;
            window.sounds.playSuccess();
            feedbackEl.className = "feedback-msg success animate-bounce";
            feedbackEl.innerHTML = `🌟 عبقري وحل منطقي مبهر!<br><small>${p.visualHint}</small>`;
            setTimeout(() => {
                this.currentIndex++;
                this.renderPuzzle();
            }, 1800);
        } else {
            this.mistakes++;
            window.sounds.playError();
            feedbackEl.className = "feedback-msg error animate-shake";
            feedbackEl.innerHTML = `⚠️ تلميح للتفكير: ${p.visualHint}`;
            setTimeout(() => {
                this.currentIndex++;
                this.renderPuzzle();
            }, 2500);
        }
    }

    showResults() {
        window.sounds.playLevelUp();
        this.container.innerHTML = `
            <div class="game-result-box win-box card-3d animate-pop">
                <div class="result-badge" style="background:#4CAF50; color:#FFF;">
                    🌍 خبير الرياضيات والأولمبياد العالمي
                </div>
                <h2>مذهل يا عبقري! حللت ألغاز الرياضيات العالمية بنجاح!</h2>
                <p>مجموع نقاط الذكاء: <strong>${this.score} XP</strong> | الأخطاء: <strong>${this.mistakes}</strong></p>
                <p>تعلمت استراتيجيات النماذج الشريطية البريطانية والموازين الجبرية لمسابقات كانغارو!</p>
                <button class="btn-action pulse" id="btn-finish-global-math">العودة لخريطة الأبطال 🗺️</button>
            </div>
        `;
        document.getElementById("btn-finish-global-math").onclick = () => {
            this.onFinish({ score: this.score, xp: 90, mistakes: this.mistakes });
        };
    }
}

window.WordCatcherGame = WordCatcherGame;
window.SentenceBuilderGame = SentenceBuilderGame;
window.AdaptationSorterGame = AdaptationSorterGame;
window.BossQuizChallenge = BossQuizChallenge;
window.UnitExamMegaGame = UnitExamMegaGame;
window.GlobalMathPuzzleGame = GlobalMathPuzzleGame;
