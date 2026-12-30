// EduHeroes General Arcade Hub (Inspired by Khan Academy Kids, Moose Math & Asfoor TV)
// 100% Offline, Interactive Browser Games for Kids

class GeneralArcadeHub {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.currentGame = null;
    }

    render(grade = "Grade 01") {
        const isG1 = (grade === "Grade 01");
        
        const g1Games = [
            {
                id: "moose_smoothie",
                title: "عصير الأرقام والموز اللذيذ 🥤",
                subtitle: "مستوحى من Moose Math",
                desc: "اخلط الفواكه في الخلاط بالعدد المطلوب لإطعام الوحش الصديق الجائع!",
                icon: "🍓",
                badge: "حساب وأعداد",
                color: "#FF7675"
            },
            {
                id: "pet_bingo",
                title: "بينغو الحيوانات والأشكال 🐾",
                subtitle: "مستوحى من Khan Academy Kids",
                desc: "طابق بطاقات الأعداد والنقاط والحيوانات لتفوز بخط بينغو الأبطال!",
                icon: "🐶",
                badge: "أنماط وتطابق",
                color: "#74B9FF"
            },
            {
                id: "asfoor_riddles",
                title: "فوازير عصفور الأذكياء 🐦",
                subtitle: "مستوحى من قصص عصافير TV",
                desc: "استمع لحزورة العصفور الشقي وخمن الحيوان أو الشيء الصحيح مع أصوات ممتعة!",
                icon: "🪶",
                badge: "ذكاء ولغة",
                color: "#FDCB6E"
            },
            {
                id: "memory_pairs",
                title: "ذاكرة الأبطال البصرية 🧠",
                subtitle: "مستوحى من ألعاب الذكاء العالمية",
                desc: "اقلب البطاقات واعثر على كل زوجين متطابقين من الحروف والأرقام بأقل محاولات!",
                icon: "🃏",
                badge: "قوة الذاكرة",
                color: "#A29BFE"
            }
        ];

        const g4Games = [
            {
                id: "math_speed_grandprix",
                title: "سباق سرعة الضرب والقسمة 🏎️",
                subtitle: "مستوحى من ألعاب تحدي السرعة العالمية",
                desc: "حل مسائل الضرب والحساب الذهني بسرعة فائقة لزيادة سرعة سيارة السباق وتخطي المنافسين!",
                icon: "⚡",
                badge: "حساب ذهني فائق",
                color: "#E17055"
            },
            {
                id: "geometry_bridge",
                title: "مهندس الأشكال وباني الجسور 📐",
                subtitle: "مستوحى من Moose Geometry",
                desc: "استخدم المربعات والمثلثات والمستطيلات لحساب الأطوال وبناء جسر قوي تعبر عليه المركبات!",
                icon: "🌉",
                badge: "هندسة ومحيط",
                color: "#00B894"
            },
            {
                id: "science_optics_lab",
                title: "مختبر الضوء والعدسات الافتراضي 🔬",
                subtitle: "مستوحى من تجارب Khan Kids Science",
                desc: "تحكم في مسار أشعة الضوء والمرايا لاكتشاف انعكاس الضوء وأسرار حاسة البصر!",
                icon: "💡",
                badge: "علوم واستكشاف",
                color: "#0984E3"
            },
            {
                id: "asfoor_egypt_trivia",
                title: "فوازير معالم وخريطة مصر 🗺️",
                subtitle: "مستوحى من عصافير TV الجغرافية",
                desc: "حلق فوق محافظات مصر واكتشف أسرار الأهرامات وقناة السويس والسد العالي!",
                icon: "🏜️",
                badge: "جغرافيا وتاريخ",
                color: "#FD79A8"
            }
        ];

        const games = isG1 ? g1Games : g4Games;

        this.container.innerHTML = `
            <div class="arcade-hub-wrapper card-3d animate-pop">
                <div class="arcade-header">
                    <div class="arcade-title-box">
                        <span class="arcade-main-icon">🎪</span>
                        <div>
                            <h2>واحة الألعاب والأنشطة العامة (${isG1 ? 'الصف الأول' : 'الصف الرابع'})</h2>
                            <p>ألعاب ممتعة مقتبسة من أفضل المنصات العالمية: خان أكاديمي كيدز، موس ماث، وقناة عصافير!</p>
                        </div>
                    </div>
                    <button class="btn-secondary" id="btn-close-arcade">العودة للمنهج 🗺️</button>
                </div>

                <div class="arcade-games-grid">
                    ${games.map(g => `
                        <div class="arcade-card animate-pop" data-game="${g.id}" style="border-top: 6px solid ${g.color};">
                            <div class="arcade-icon-wrap" style="background: ${g.color}22;">
                                <span class="arcade-icon">${g.icon}</span>
                            </div>
                            <span class="arcade-source-tag">${g.subtitle}</span>
                            <h3 class="arcade-game-title">${g.title}</h3>
                            <p class="arcade-game-desc">${g.desc}</p>
                            <div class="arcade-card-footer">
                                <span class="arcade-badge">${g.badge}</span>
                                <button class="btn-play-arcade" style="background:${g.color};">العب الآن 🚀</button>
                            </div>
                        </div>
                    `).join('')}
                </div>

                <div id="arcade-viewport" class="arcade-viewport" style="display:none;"></div>
            </div>
        `;

        document.getElementById("btn-close-arcade").onclick = () => {
            window.sounds.playClick();
            this.container.style.display = "none";
            document.getElementById("kidsMainArea").style.display = "block";
        };

        this.container.querySelectorAll(".arcade-card").forEach(card => {
            card.onclick = () => {
                const gameId = card.dataset.game;
                window.sounds.playClick();
                this.launchGame(gameId);
            };
        });
    }

    launchGame(gameId) {
        const vp = document.getElementById("arcade-viewport");
        vp.style.display = "block";
        vp.scrollIntoView({ behavior: "smooth" });

        if (gameId === "moose_smoothie") {
            this.runMooseSmoothie(vp);
        } else if (gameId === "asfoor_riddles") {
            this.runAsfoorRiddles(vp);
        } else if (gameId === "memory_pairs") {
            this.runMemoryPairs(vp);
        } else if (gameId === "pet_bingo") {
            this.runPetBingo(vp);
        } else if (gameId === "math_speed_grandprix") {
            this.runSpeedGrandPrix(vp);
        } else {
            // General Fallback Trivia
            this.runAsfoorRiddles(vp);
        }
    }

    // 1. Moose Math Smoothie Game (Khan Kids / Moose Math Style)
    runMooseSmoothie(vp) {
        const targetCount = 3 + Math.floor(Math.random() * 3); // 3 to 5
        let currentCount = 0;

        vp.innerHTML = `
            <div class="game-wrapper card-3d animate-pop" style="background:#FFF9E6; border:3px solid #FF9800;">
                <div class="game-hud">
                    <span class="hud-item">طلب الوحش اللطيف 👾: <strong class="target-highlight" id="smoothieTarget">${targetCount} فراولات 🍓</strong></span>
                    <span class="hud-item">في الخلاط 🥤: <strong id="smoothieCurrent">0</strong></span>
                    <button class="btn-sound" id="btn-blend-sound">🔊 استمع للطلب</button>
                </div>

                <div style="text-align:center; padding:20px;">
                    <div style="font-size:5rem; margin-bottom:10px;" id="monsterFace">😋</div>
                    <div class="blender-box" id="blenderBox" style="background:#FFF; border:4px dashed #FF9800; border-radius:24px; min-height:120px; display:flex; align-items:center; justify-content:center; gap:10px; font-size:2.8rem; margin:15px auto; max-width:400px;">
                        <span id="blenderPlaceholder" style="font-size:1.1rem; color:#888;">اضغط على الفراولة لوضعها في الخلاط 🍓</span>
                    </div>

                    <div style="display:flex; justify-content:center; gap:15px; margin:20px 0;">
                        <button class="btn-action" id="btn-add-strawberry" style="font-size:1.3rem; padding:12px 24px; background:#FF5252;">
                            ➕ أضف فراولة 🍓
                        </button>
                        <button class="btn-secondary" id="btn-clear-blender">تفريغ الخلاط 🔄</button>
                    </div>

                    <button class="btn-action pulse" id="btn-blend-smoothie" style="font-size:1.3rem; padding:12px 30px; background:#4CAF50;">
                        🥤 اخلط العصير وقدمه للوحش!
                    </button>
                </div>
                <div id="smoothie-feedback" class="feedback-msg"></div>
            </div>
        `;

        window.sounds.speak(`ضع ${targetCount} فراولات في الخلاط`);
        document.getElementById("btn-blend-sound").onclick = () => window.sounds.speak(`المطلوب ${targetCount} فراولات`);

        document.getElementById("btn-add-strawberry").onclick = () => {
            currentCount++;
            window.sounds.playStarCollect();
            document.getElementById("blenderPlaceholder").style.display = "none";
            document.getElementById("blenderBox").innerHTML += "🍓";
            document.getElementById("smoothieCurrent").textContent = currentCount;
            window.sounds.speak(currentCount.toString());
        };

        document.getElementById("btn-clear-blender").onclick = () => {
            currentCount = 0;
            window.sounds.playClick();
            document.getElementById("blenderBox").innerHTML = '<span id="blenderPlaceholder" style="font-size:1.1rem; color:#888;">اضغط على الفراولة لوضعها في الخلاط 🍓</span>';
            document.getElementById("smoothieCurrent").textContent = 0;
        };

        document.getElementById("btn-blend-smoothie").onclick = () => {
            const fb = document.getElementById("smoothie-feedback");
            if (currentCount === targetCount) {
                window.sounds.playSuccess();
                document.getElementById("monsterFace").textContent = "😍🥤";
                fb.className = "feedback-msg success animate-bounce";
                fb.innerHTML = `🎉 لذيذ جداً! وضعت ${currentCount} فراولات بالضبط! فرح الوحش وحصلت على 50 XP!`;
                setTimeout(() => {
                    if (window.app) window.app.recordProgress({ score: 100, xp: 50 }, "arcade_smoothie", "عصير الأرقام", "arcade", "arcade_g1", "أنشطة عامة");
                }, 1500);
            } else {
                window.sounds.playError();
                document.getElementById("monsterFace").textContent = "😕";
                fb.className = "feedback-msg error animate-shake";
                fb.innerHTML = `⚠️ انتبه يا بطل: وضعت ${currentCount}، والمطلوب ${targetCount}. حاول ضبط العدد!`;
            }
        };
    }

    // 2. Asfoor TV Riddles & Listening (عصافير TV)
    runAsfoorRiddles(vp) {
        const riddles = [
            {
                riddle: "أنا ملك الغابة، صوتي زئير قوي، ويبدأ اسمي بحرف الألف... فمن أنا؟ 🦁",
                audioText: "أنا ملك الغابة، صوتي زئير، ويبدأ اسمي بحرف الألف",
                options: ["أَسَد", "فِيل", "زَرَافَة"],
                correct: "أَسَد",
                icon: "🦁"
            },
            {
                riddle: "أنا طائر صبور أعيش في الصحراء، أتحمل العطش وأُسمى سفينة الصحراء... فمن أنا؟ 🐪",
                audioText: "أنا سفينة الصحراء وأتحمل العطش فمن أنا",
                options: ["جَمَل", "ثَعْلَب", "حِصَان"],
                correct: "جَمَل",
                icon: "🐪"
            },
            {
                riddle: "أنا كائن صغير نشيط، أصنع العسل اللذيذ وأطير بين الأزهار... فمن أنا؟ 🐝",
                audioText: "أنا أصنع العسل اللذيذ وأطير بين الأزهار فمن أنا",
                options: ["نَحْلَة", "نَمْلَة", "فَرَاشَة"],
                correct: "نَحْلَة",
                icon: "🐝"
            }
        ];

        const r = riddles[Math.floor(Math.random() * riddles.length)];

        vp.innerHTML = `
            <div class="game-wrapper card-3d animate-pop" style="background:#F0FDF4; border:3px solid #22C55E;">
                <div class="game-hud">
                    <span class="hud-item">🐦 فوازير عصافير الذكية:</span>
                    <button class="btn-sound" id="btn-hear-riddle">🔊 استمع للحزورة</button>
                </div>

                <div style="text-align:center; padding:25px;">
                    <div style="font-size:4.5rem; margin-bottom:10px;">🦜💬</div>
                    <h2 style="font-size:1.45rem; color:#15803D; margin-bottom:20px; line-height:1.6;">
                        "${r.riddle}"
                    </h2>

                    <div style="display:flex; justify-content:center; gap:15px; flex-wrap:wrap;">
                        ${r.options.map(opt => `
                            <button class="btn-action opt-riddle-btn" data-val="${opt}" style="font-size:1.3rem; padding:14px 28px; background:#16A34A;">
                                ${opt}
                            </button>
                        `).join('')}
                    </div>
                </div>
                <div id="riddle-feedback" class="feedback-msg"></div>
            </div>
        `;

        window.sounds.speak(r.audioText);
        document.getElementById("btn-hear-riddle").onclick = () => window.sounds.speak(r.audioText);

        vp.querySelectorAll(".opt-riddle-btn").forEach(btn => {
            btn.onclick = () => {
                const fb = document.getElementById("riddle-feedback");
                if (btn.dataset.val === r.correct) {
                    window.sounds.playSuccess();
                    fb.className = "feedback-msg success animate-bounce";
                    fb.innerHTML = `🎉 إجابة عبقرية! أحسنت، إنه ${r.correct} ${r.icon}! (+50 XP)`;
                    if (window.app) window.app.recordProgress({ score: 100, xp: 50 }, "asfoor_riddles", "فوازير عصافير", "arcade", "arcade_g1", "أنشطة عامة");
                } else {
                    window.sounds.playError();
                    fb.className = "feedback-msg error animate-shake";
                    fb.innerHTML = "❌ فكر جيداً يا بطل، استمع للحزورة مرة ثانية!";
                }
            };
        });
    }

    // 3. Memory Match Pairs (Khan Kids Visual Memory)
    runMemoryPairs(vp) {
        const symbols = ["⭐", "🐱", "🍎", "🚗", "⭐", "🐱", "🍎", "🚗"].sort(() => Math.random() - 0.5);
        let flipped = [];
        let matched = 0;

        vp.innerHTML = `
            <div class="game-wrapper card-3d animate-pop" style="background:#F5F3FF; border:3px solid #8B5CF6;">
                <div class="game-hud">
                    <span class="hud-item">🧠 ذاكرة الأبطال: طابق كل شكلين متماثلين!</span>
                    <span class="hud-item">الأزواج المكتشفة: <strong id="matchedPairs">0 / 4</strong></span>
                </div>

                <div class="memory-grid" style="display:grid; grid-template-columns:repeat(4, 1fr); gap:12px; max-width:450px; margin:25px auto;">
                    ${symbols.map((sym, idx) => `
                        <div class="memory-card" data-idx="${idx}" data-sym="${sym}" style="background:#DDD6FE; height:90px; border-radius:16px; display:flex; align-items:center; justify-content:center; font-size:2.8rem; cursor:pointer; box-shadow:0 4px 0 #7C3AED;">
                            ❓
                        </div>
                    `).join('')}
                </div>
                <div id="memory-feedback" class="feedback-msg"></div>
            </div>
        `;

        const cards = vp.querySelectorAll(".memory-card");
        cards.forEach(card => {
            card.onclick = () => {
                if (flipped.length < 2 && !card.classList.contains("flipped") && !card.classList.contains("matched")) {
                    card.classList.add("flipped");
                    card.textContent = card.dataset.sym;
                    card.style.background = "#FFF";
                    window.sounds.playClick();
                    flipped.push(card);

                    if (flipped.length === 2) {
                        if (flipped[0].dataset.sym === flipped[1].dataset.sym) {
                            window.sounds.playStarCollect();
                            flipped[0].classList.add("matched");
                            flipped[1].classList.add("matched");
                            matched++;
                            document.getElementById("matchedPairs").textContent = `${matched} / 4`;
                            flipped = [];
                            if (matched === 4) {
                                window.sounds.playLevelUp();
                                document.getElementById("memory-feedback").className = "feedback-msg success animate-bounce";
                                document.getElementById("memory-feedback").innerHTML = "🏆 مذهل يا بطل! ذاكرتك خارقة، أكملت جميع الأزواج بنجاح! (+60 XP)";
                                if (window.app) window.app.recordProgress({ score: 100, xp: 60 }, "memory_match", "ذاكرة الأبطال", "arcade", "arcade_all", "أنشطة عامة");
                            }
                        } else {
                            window.sounds.playError();
                            setTimeout(() => {
                                flipped.forEach(c => {
                                    c.classList.remove("flipped");
                                    c.textContent = "❓";
                                    c.style.background = "#DDD6FE";
                                });
                                flipped = [];
                            }, 900);
                        }
                    }
                }
            };
        });
    }

    // 4. Pet Bingo (Khan Kids / Dot Matching)
    runPetBingo(vp) {
        vp.innerHTML = `
            <div class="game-wrapper card-3d animate-pop" style="background:#EFF6FF; border:3px solid #3B82F6;">
                <div class="game-hud">
                    <span class="hud-item">🐾 بينغو الحيوانات: اضغط على الحيوان المطلوب!</span>
                    <button class="btn-sound" id="btn-bingo-sound">🔊 استمع</button>
                </div>
                <div style="text-align:center; padding:20px;">
                    <h2 id="bingoTargetText" style="color:#1D4ED8; font-size:1.5rem; margin-bottom:15px;">ابحث عن: (القِطَّة اللطيفة 🐱)</h2>
                    <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:12px; max-width:400px; margin:0 auto;">
                        ${['🐱', '🐶', '🐰', '🦁', '🐸', '🐼'].map(pet => `
                            <button class="bingo-cell-btn" data-pet="${pet}" style="font-size:3.2rem; height:90px; background:#FFF; border:3px solid #93C5FD; border-radius:18px; cursor:pointer;">
                                ${pet}
                            </button>
                        `).join('')}
                    </div>
                </div>
                <div id="bingo-feedback" class="feedback-msg"></div>
            </div>
        `;

        window.sounds.speak("ابحث عن القطة");
        document.getElementById("btn-bingo-sound").onclick = () => window.sounds.speak("ابحث عن القطة");

        vp.querySelectorAll(".bingo-cell-btn").forEach(btn => {
            btn.onclick = () => {
                const fb = document.getElementById("bingo-feedback");
                if (btn.dataset.pet === '🐱') {
                    window.sounds.playSuccess();
                    fb.className = "feedback-msg success animate-bounce";
                    fb.innerHTML = "🎉 بينغووو! عثرت على القطة اللطيفة بنجاح! (+40 XP)";
                    if (window.app) window.app.recordProgress({ score: 100, xp: 40 }, "pet_bingo", "بينغو الحيوانات", "arcade", "arcade_g1", "أنشطة عامة");
                } else {
                    window.sounds.playError();
                    fb.className = "feedback-msg error animate-shake";
                    fb.innerHTML = "❌ هذا حيوان آخر، ابحث عن القطة 🐱!";
                }
            };
        });
    }

    // 5. Math Speed Grand Prix (Grade 4 Mental Math)
    runSpeedGrandPrix(vp) {
        const num1 = 6 + Math.floor(Math.random() * 4);
        const num2 = 3 + Math.floor(Math.random() * 6);
        const correct = num1 * num2;
        const distractors = [correct + 4, Math.max(10, correct - 6), correct + 10];
        const options = [correct, ...distractors].sort(() => Math.random() - 0.5);

        vp.innerHTML = `
            <div class="game-wrapper card-3d animate-pop" style="background:#FFF1F2; border:3px solid #E11D48;">
                <div class="game-hud">
                    <span class="hud-item">🏎️ سباق السرعة: احسب ناتج الضرب بأسرع وقت!</span>
                </div>
                <div style="text-align:center; padding:25px;">
                    <div style="font-size:4rem; margin-bottom:10px;">🏎️💨 🏁</div>
                    <h2 style="font-size:2rem; color:#BE123C; margin-bottom:20px;">
                        ${num1} × ${num2} = ❓
                    </h2>
                    <div style="display:flex; justify-content:center; gap:15px; flex-wrap:wrap;">
                        ${options.map(opt => `
                            <button class="btn-action speed-calc-btn" data-val="${opt}" style="font-size:1.5rem; padding:14px 28px; background:#E11D48;">
                                ${opt}
                            </button>
                        `).join('')}
                    </div>
                </div>
                <div id="speed-feedback" class="feedback-msg"></div>
            </div>
        `;

        vp.querySelectorAll(".speed-calc-btn").forEach(btn => {
            btn.onclick = () => {
                const fb = document.getElementById("speed-feedback");
                if (parseInt(btn.dataset.val) === correct) {
                    window.sounds.playLevelUp();
                    fb.className = "feedback-msg success animate-bounce";
                    fb.innerHTML = `🏆 انطلاق توربو خارق! ${num1} × ${num2} = ${correct} بالضبط! فزت بالسباق (+70 XP)`;
                    if (window.app) window.app.recordProgress({ score: 100, xp: 70 }, "math_grandprix", "سباق السرعة الحسابي", "arcade", "arcade_g4", "أنشطة عامة");
                } else {
                    window.sounds.playError();
                    fb.className = "feedback-msg error animate-shake";
                    fb.innerHTML = `❌ الإجابة الصحيحة هي ${correct}. حاول مرة أخرى لمضاعفة السرعة!`;
                }
            };
        });
    }
}

window.GeneralArcadeHub = GeneralArcadeHub;
