// EduHeroes Main Application Engine

class EduHeroesApp {
    constructor() {
        this.currentStudentId = 1;
        this.currentGrade = "Grade 01";
        this.currentSubject = "arabic";
        this.students = [];
        this.parentDashboard = new ParentDashboard("parentDashboardContainer");
        this.arcadeHub = new GeneralArcadeHub("arcadeHubContainer");
        this.init();
    }

    async init() {
        await this.loadStudents();
        this.setupEventListeners();
        this.renderIslands();
        this.loadCurriculum();
    }

    async loadStudents() {
        // 100% Offline: Local memory/storage fallback without network call
        this.students = [
            { id: "student_g1", name: "بطل الصف الأول (نور)", grade: "Grade 01", stars: 12, xp: 150, streak_days: 3, level: 1 },
            { id: "student_g4", name: "بطل الصف الرابع (عمر)", grade: "Grade 04", stars: 18, xp: 240, streak_days: 5, level: 2 }
        ];
        const select = document.getElementById("studentSelector");
        if (select) {
            select.innerHTML = this.students.map(s => `
                <option value="${s.id}" ${s.id === this.currentStudentId ? 'selected' : ''}>
                    ${s.name} (${s.grade})
                </option>
            `).join('');
        }
        this.updateHeaderHud();
    }

    async updateHeaderHud() {
        // 100% Offline HUD updates
        const s = (this.students || []).find(x => x.id === this.currentStudentId) || {
            stars: parseInt(localStorage.getItem('eduheroes_stars') || '12'),
            xp: parseInt(localStorage.getItem('eduheroes_xp') || '150'),
            streak_days: 3,
            level: 1,
            grade: this.currentGrade
        };

        const starsEl = document.getElementById("hudStars");
        if (starsEl) starsEl.textContent = s.stars;
        const xpEl = document.getElementById("hudXP");
        if (xpEl) xpEl.textContent = `${s.xp} XP`;
        const streakEl = document.getElementById("hudStreak");
        if (streakEl) streakEl.textContent = `${s.streak_days} أيام`;
        const lvlEl = document.getElementById("hudLevel");
        if (lvlEl) lvlEl.textContent = s.level;

        // Auto align grade if student selected
        if (s.grade && s.grade !== this.currentGrade) {
            this.currentGrade = s.grade;
            this.currentSubject = (s.grade === "Grade 04") ? "science" : "arabic";
            this.renderIslands();
            this.loadCurriculum();
        }
    }

    setupEventListeners() {
        document.getElementById("studentSelector").onchange = (e) => {
            this.currentStudentId = parseInt(e.target.value);
            window.sounds.playClick();
            this.updateHeaderHud();
        };

        document.getElementById("btnParentZone").onclick = () => {
            window.sounds.playClick();
            this.toggleParentZone();
        };

        document.getElementById("btnReadingLibrary").onclick = () => {
            window.sounds.playClick();
            this.openReadingLibrary();
        };

        const btnArcade = document.getElementById("btnOpenArcade");
        if (btnArcade) {
            btnArcade.onclick = () => {
                window.sounds.playClick();
                this.toggleArcadeHub();
            };
        }
    }

    renderIslands() {
        const islands = [
            { id: "Grade 01", name: "جزيرة الحروف والأرقام", gradeAr: "الصف الأول الابتدائي", icon: "🏝️", status: "ready" },
            { id: "Grade 02", name: "واحة الاكتشاف", gradeAr: "الصف الثاني الابتدائي", icon: "🌴", status: "prep" },
            { id: "Grade 03", name: "مملكة المعرفة", gradeAr: "الصف الثالث الابتدائي", icon: "🏰", status: "prep" },
            { id: "Grade 04", name: "قارة الاستكشاف والعلوم", gradeAr: "الصف الرابع الابتدائي", icon: "🌋", status: "ready" },
            { id: "Grade 05", name: "مدينة العباقرة", gradeAr: "الصف الخامس الابتدائي", icon: "🚀", status: "prep" },
            { id: "Grade 06", name: "قمة الأبطال", gradeAr: "الصف السادس الابتدائي", icon: "⛰️", status: "prep" }
        ];

        const container = document.getElementById("islandsGrid");
        container.innerHTML = islands.map(isl => `
            <div class="island-card ${isl.id === this.currentGrade ? 'active' : ''}" data-grade="${isl.id}">
                <div class="island-icon">${isl.icon}</div>
                <h4>${isl.gradeAr}</h4>
                <div class="island-name">${isl.name}</div>
                <span class="island-status ${isl.status === 'ready' ? 'status-ready' : 'status-prep'}">
                    ${isl.status === 'ready' ? '✅ جاهز للعب والمغامرة' : '⏳ إيداع الدروس متاح'}
                </span>
            </div>
        `).join('');

        container.querySelectorAll(".island-card").forEach(card => {
            card.onclick = () => {
                const g = card.dataset.grade;
                window.sounds.playClick();
                this.currentGrade = g;
                this.currentSubject = (g === "Grade 04") ? "science" : "arabic";
                this.renderIslands();
                this.loadCurriculum();
            };
        });

        this.renderSubjectTabs();
    }

    renderSubjectTabs() {
        const subjectsForGrade = (this.currentGrade === "Grade 01") ? [
            { id: "arabic", name: "اللغة العربية", icon: "📖" },
            { id: "math", name: "الرياضيات", icon: "🔢" },
            { id: "english", name: "Connect English", icon: "🔤" },
            { id: "religion", name: "التربية الدينية", icon: "🕌" }
        ] : [
            { id: "science", name: "العلوم (التكيف والبقاء)", icon: "🔬" },
            { id: "social_studies", name: "الدراسات الاجتماعية", icon: "🗺️" },
            { id: "arabic", name: "اللغة العربية", icon: "📖" },
            { id: "math", name: "الرياضيات", icon: "📐" },
            { id: "english", name: "Connect 4", icon: "🌍" }
        ];

        const hub = document.getElementById("subjectsHub");
        hub.innerHTML = subjectsForGrade.map(s => `
            <button class="subject-tab ${s.id === this.currentSubject ? 'active' : ''}" data-subject="${s.id}">
                <span>${s.icon}</span> ${s.name}
            </button>
        `).join('');

        hub.querySelectorAll(".subject-tab").forEach(tab => {
            tab.onclick = () => {
                window.sounds.playClick();
                this.currentSubject = tab.dataset.subject;
                this.renderSubjectTabs();
                this.loadCurriculum();
            };
        });
    }

    async loadCurriculum() {
        const container = document.getElementById("adventureMapContainer");
        const gameArea = document.getElementById("activeGameArea");
        if (gameArea) {
            gameArea.classList.remove("active");
            gameArea.innerHTML = "";
        }

        // 100% Offline: Read directly from window.EDUHEROES_DATA without network calls
        if (container && window.EDUHEROES_DATA) {
            const modKey = (this.currentGrade.includes("01") ? "G1_" : "G4_") + (this.currentSubject === "mathematics" ? "MA_T1" : "AR_T1");
            const data = window.EDUHEROES_DATA[modKey] || window.EDUHEROES_DATA["G1_AR_T1"];
            if (data) {
                this.renderAdventureMap(data);
                return;
            }
        }
        if (container) container.innerHTML = `<div class="card-3d">جاهز للمغامرة التعليمية أوفلاين.</div>`;
    }

    renderAdventureMap(data) {
        const container = document.getElementById("adventureMapContainer");
        const unit = data.units && data.units[0];
        if (!unit) return;

        let html = `
            <div class="unit-banner" style="margin-bottom:15px; font-weight:800; color:#2E7D32;">
                <h2>🗺️ ${unit.theme || unit.unit_title}</h2>
            </div>
        `;

        // If Mathematics, insert Global Math & Olympiad Banner (UK, US, Kangaroo)
        if (this.currentSubject === "math") {
            html += `
                <div class="global-math-banner animate-pop">
                    <div>
                        <h3>🌍 أولمبياد وألغاز الرياضيات العالمية (UK, US & Singapore)</h3>
                        <p>تحديات التفكير المنطقي، النماذج الشريطية البريطانية (White Rose)، وألغاز مسابقة كانغارو الدولية.</p>
                    </div>
                    <button class="btn-start-global-math" onclick="app.launchGlobalMath()">
                        🚀 خوض تحدي الألغاز العالمية
                    </button>
                </div>
            `;
        }

        unit.lessons.forEach(l => {
            html += `
                <div class="map-node animate-pop">
                    <div class="node-info">
                        <h3>⭐ ${l.lesson_title}</h3>
                        <p>${l.learning_objectives ? l.learning_objectives.join(' • ') : ''}</p>
                    </div>
                    <div class="node-actions">
                        ${l.interactive_games ? l.interactive_games.map((g, idx) => `
                            <button class="btn-action" onclick="app.launchGame('${g.game_id}', '${l.lesson_id}')">
                                🎮 ${g.game_name}
                            </button>
                        `).join('') : ''}

                        ${l.game_3d ? `
                            <button class="btn-action btn-3d" onclick="app.launch3DGame('${l.game_3d.game_id}', '${l.lesson_id}')">
                                🌌 ${l.game_3d.game_name}
                            </button>
                        ` : ''}

                        ${l.final_challenge ? `
                            <button class="btn-action btn-boss" onclick="app.launchBoss('${l.lesson_id}')">
                                👑 التحدي النهائي
                            </button>
                        ` : ''}
                    </div>
                </div>
            `;
        });

        // Insert Grand End-of-Unit Gamified Mega Exam Banner
        if (unit.unit_exam_game) {
            html += `
                <div class="unit-mega-exam-banner animate-pop" onclick="app.launchMegaUnitExam()">
                    <div class="mega-banner-info">
                        <h3>${unit.unit_exam_game.title}</h3>
                        <p>${unit.unit_exam_game.description}</p>
                        <div style="margin-top:6px; font-weight:800; color:#FFFDE7;">
                            ✨ الجائزة الكبرى: ${unit.unit_exam_game.reward_badge} (+${unit.unit_exam_game.xp_reward} XP)
                        </div>
                    </div>
                    <button class="btn-start-mega-exam">
                        ⚔️ ابدأ بطولة نهاية الوحدة الآن
                    </button>
                </div>
            `;
            this.currentUnitExam = unit.unit_exam_game;
        }

        container.innerHTML = html;
    }

    launchMegaUnitExam() {
        if (!this.currentUnitExam) return;
        window.sounds.playClick();
        const gameArea = document.getElementById("activeGameArea");
        gameArea.classList.add("active");
        gameArea.scrollIntoView({ behavior: 'smooth' });

        new UnitExamMegaGame("activeGameArea", this.currentUnitExam, (res) => {
            this.recordProgress(
                res, 
                this.currentUnitExam.exam_id, 
                this.currentUnitExam.title, 
                "unit_mega_exam", 
                "unit_mega", 
                "امتحان الوحدة الشامل"
            );
        });
    }

    launchGlobalMath() {
        window.sounds.playClick();
        const gameArea = document.getElementById("activeGameArea");
        gameArea.classList.add("active");
        gameArea.scrollIntoView({ behavior: 'smooth' });

        new GlobalMathPuzzleGame("activeGameArea", {
            onFinish: (res) => {
                this.recordProgress(
                    res, 
                    "global_math_olympiad", 
                    "ألغاز الرياضيات العالمية (UK/US/Kangaroo)", 
                    "global_math", 
                    "math_global_01", 
                    "النماذج الشريطية وأولمبياد كانغارو"
                );
            }
        });
    }

    launchGame(gameId, lessonId) {
        window.sounds.playClick();
        const gameArea = document.getElementById("activeGameArea");
        gameArea.classList.add("active");
        gameArea.scrollIntoView({ behavior: 'smooth' });

        if (gameId === 'g1_ar_l1_g1') {
            new WordCatcherGame("activeGameArea", {
                targetWord: "أُمِّي",
                onFinish: (res) => this.recordProgress(res, gameId, "صيد الكلمات الشائعة", "2d", lessonId, "القصة المشتركة")
            });
        } else if (gameId === 'g1_ar_l1_g2') {
            new SentenceBuilderGame("activeGameArea", {
                sentenceWords: ["قَالَ", "يُوسُفُ", "أَنَا", "أُحِبُّ", "أُمِّي"],
                onFinish: (res) => this.recordProgress(res, gameId, "تركيب الجملة", "2d", lessonId, "القصة المشتركة")
            });
        } else if (gameId === 'g4_sci_l1_g1') {
            new AdaptationSorterGame("activeGameArea", {
                onFinish: (res) => this.recordProgress(res, gameId, "مختبر تصنيف التكيف", "2d", lessonId, "طرق تكيف الكائنات")
            });
        } else {
            // General builder fallback
            new SentenceBuilderGame("activeGameArea", {
                sentenceWords: ["أَنَا", "أَتَعَلَّمُ", "فِي", "مَدْرَسَتِي"],
                onFinish: (res) => this.recordProgress(res, gameId, "تركيب الجملة", "2d", lessonId, "درس عام")
            });
        }
    }

    launch3DGame(gameId, lessonId) {
        window.sounds.playClick();
        const gameArea = document.getElementById("activeGameArea");
        gameArea.classList.add("active");
        gameArea.scrollIntoView({ behavior: 'smooth' });

        if (gameId === 'g1_ar_l1_3d' || gameId === 'g1_ar_l2_3d') {
            new WordOdyssey3D("activeGameArea", {
                targetLetter: "أ",
                onFinish: (res) => this.recordProgress(res, gameId, "عالم الحروف 3D", "3d", lessonId, "القصة المشتركة")
            });
        } else if (gameId === 'g4_sci_l1_3d') {
            new BioSafari3D("activeGameArea", {
                onFinish: (res) => this.recordProgress(res, gameId, "محاكي السفاري 3D", "3d", lessonId, "طرق تكيف الكائنات")
            });
        }
    }

    launchBoss(lessonId) {
        window.sounds.playClick();
        const gameArea = document.getElementById("activeGameArea");
        gameArea.classList.add("active");
        gameArea.scrollIntoView({ behavior: 'smooth' });

        const isG1 = (this.currentGrade === "Grade 01");
        const questions = isG1 ? [
            { q: "مَن قال: أَنَا أُحِبُّ أَنْ أَتَعَلَّمَ؟", options: ["يوسف", "الجد", "الأم"], correct: "يوسف" },
            { q: "اختر الكلمة الشائعة المكتوبة بشكل سليم:", options: ["أُمِّي", "إمي", "آمّي"], correct: "أُمِّي" },
            { q: "أكمل الجملة: ...... يُوسُفُ: أَنَا سَعِيدٌ.", options: ["قَالَ", "قَالَتْ", "نَحْنُ"], correct: "قَالَ" }
        ] : [
            { q: "تعتبر الأذن الكبيرة لثعلب الفنك تكيفاً:", options: ["تركيبياً لتبريد جسمه", "سلوكياً للهرب", "بيئياً للتنفس"], correct: "تركيبياً لتبريد جسمه" },
            { q: "اختباء السحالي في الجحور نهاراً يعتبر تكيفاً:", options: ["سلوكياً", "تركيبياً", "كيميائياً"], correct: "سلوكياً" },
            { q: "تستخدم حرباء النمر أقدامها على شكل حرف (V) لـ:", options: ["الالتصاق بفروع الأشجار", "حفر الجحور", "صيد الأسماك"], correct: "الالتصاق بفروع الأشجار" }
        ];

        new BossQuizChallenge("activeGameArea", {
            title: isG1 ? "تحدي بطل القراءة الذكي" : "تحدي كبير علماء البيئة",
            questions: questions,
            badgeReward: isG1 ? "تاج قارئ القصص الماهر" : "وسام باحث الطبيعة والخبير البيئي",
            onFinish: (res) => this.recordProgress(res, "boss_quiz", "التحدي النهائي", "boss", lessonId, "التحدي الشامل")
        });
    }

    async recordProgress(res, gameId, gameName, gameType, lessonId, lessonTitle) {
        // 100% Offline: Save progress directly into localStorage
        const xp = res.xp || 50;
        const curXP = parseInt(localStorage.getItem('eduheroes_xp') || '150') + xp;
        const curStars = parseInt(localStorage.getItem('eduheroes_stars') || '12') + 1;
        localStorage.setItem('eduheroes_xp', curXP);
        localStorage.setItem('eduheroes_stars', curStars);
        this.updateHeaderHud();
    }
            this.updateHeaderHud();
        } catch (e) {
            console.error("Progress save failed:", e);
        }
    }

    toggleParentZone() {
        const pz = document.getElementById("parentDashboardContainer");
        const main = document.getElementById("kidsMainArea");
        const arcade = document.getElementById("arcadeHubContainer");
        if (arcade) arcade.style.display = "none";
        if (pz.style.display === "block") {
            pz.style.display = "none";
            main.style.display = "block";
        } else {
            pz.style.display = "block";
            main.style.display = "none";
            this.parentDashboard.render(this.currentStudentId);
        }
    }

    toggleArcadeHub() {
        const arcade = document.getElementById("arcadeHubContainer");
        const main = document.getElementById("kidsMainArea");
        const pz = document.getElementById("parentDashboardContainer");
        if (pz) pz.style.display = "none";
        if (arcade.style.display === "block") {
            arcade.style.display = "none";
            main.style.display = "block";
        } else {
            arcade.style.display = "block";
            main.style.display = "none";
            this.arcadeHub.render(this.currentGrade);
        }
    }

    openReadingLibrary() {
        const modal = document.createElement("div");
        modal.className = "modal-overlay animate-fade";
        modal.innerHTML = `
            <div class="modal-card card-3d">
                <div class="modal-header">
                    <h2>📖 مكتبة القراءة والاستماع التفاعلية</h2>
                    <button class="close-btn" id="btn-close-reading">✕</button>
                </div>
                <div class="modal-body">
                    <div style="background:#FFFDE7; border:2px solid #FFF59D; border-radius:14px; padding:16px; margin-bottom:15px;">
                        <h3 style="color:#F57F17; margin-bottom:8px;">قصة: هَيَّا نَتَعَلَّمْ يَا جَدِّي</h3>
                        <p style="font-size:1.3rem; line-height:2.0; color:#333;" id="storyPassage">
                            قَالَ يُوسُفُ: أَنَا أُحِبُّ أَنْ أَتَعَلَّمَ.<br>
                            قَالَتْ مَرْيَمُ: أَنَا أُسَاعِدُ أُمِّي فِي البَيْتِ.<br>
                            قَالَ أَبِي: التَّعَلُّمُ سِرُّ النَّجَاحِ لَنَا جَمِيعًا.
                        </p>
                    </div>
                    <div style="display:flex; gap:12px;">
                        <button class="btn-action" id="btn-read-aloud">🔊 استمع للقراءة السليمة</button>
                        <button class="btn-secondary" id="btn-phonics-breakdown">🔍 تحليل المقاطع الصوتية</button>
                    </div>
                    <div id="phonics-display" style="margin-top:14px; font-weight:bold; color:#6C5CE7;"></div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        document.getElementById("btn-close-reading").onclick = () => document.body.removeChild(modal);
        document.getElementById("btn-read-aloud").onclick = () => {
            const text = "قَالَ يُوسُفُ: أَنَا أُحِبُّ أَنْ أَتَعَلَّمَ. قَالَتْ مَرْيَمُ: أَنَا أُسَاعِدُ أُمِّي فِي البَيْتِ.";
            window.sounds.speak(text);
        };
        document.getElementById("btn-phonics-breakdown").onclick = () => {
            document.getElementById("phonics-display").innerHTML = `
                المقاطع الصوتية لكلمة (أُ-سَا-عِ-دُ): [أُ] صوت قصير، [سَا] مد بالألف، [عِ] كسر قصير، [دُ] ضم قصير.
            `;
            window.sounds.playSuccess();
        };
    }
}

window.onload = () => {
    window.app = new EduHeroesApp();
};
