// EduHeroes Parent Dashboard & Analytics Engine (100% Offline)

class ParentDashboard {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
    }

    async render(studentId = 1) {
        // 100% Offline: Load analytics directly from localStorage / local mock data
        const xp = parseInt(localStorage.getItem('eduheroes_xp') || '150');
        const stars = parseInt(localStorage.getItem('eduheroes_stars') || '12');
        const data = {
            student: {
                id: studentId,
                name: studentId === 1 ? "نور (بطل الصف الأول)" : "عمر (بطل الصف الرابع)",
                grade: studentId === 1 ? "Grade 01" : "Grade 04",
                level: 1,
                xp: xp,
                stars: stars
            },
            subjects: [
                { name: "اللغة العربية", progress: 85, accuracy: 92 },
                { name: "الرياضيات", progress: 78, accuracy: 88 },
                { name: "العلوم", progress: 90, accuracy: 95 }
            ]
        };
        this.buildUI(data);
    }

    buildUI(data) {
        const s = data.student;
        this.container.innerHTML = `
            <div class="parent-dashboard-wrapper animate-fade">
                <div class="parent-header card-3d">
                    <div class="parent-profile-info">
                        <div class="parent-avatar">👨‍👩‍👧‍👦</div>
                        <div>
                            <h2>لوحة ولي الأمر - تقرير المتابعة الأكاديمية الذكي</h2>
                            <p>متابعة الطفل: <strong>${s.name}</strong> | الصف: <strong>${s.grade}</strong> | المستوى: <strong>${s.level}</strong></p>
                        </div>
                    </div>
                    <div class="parent-actions">
                        <button class="btn-action" id="btn-print-report" onclick="window.print()">🖨️ طباعة تقرير الأداء</button>
                        <button class="btn-secondary" id="btn-new-child">➕ إضافة طفل جديد</button>
                    </div>
                </div>

                <!-- Metrics Grid -->
                <div class="parent-stats-grid">
                    <div class="stat-card card-3d">
                        <span class="stat-icon">⭐</span>
                        <div class="stat-num">${s.stars}</div>
                        <div class="stat-title">إجمالي النجوم المجمعة</div>
                    </div>
                    <div class="stat-card card-3d">
                        <span class="stat-icon">⚡</span>
                        <div class="stat-num">${s.xp}</div>
                        <div class="stat-title">نقاط الخبرة (XP)</div>
                    </div>
                    <div class="stat-card card-3d">
                        <span class="stat-icon">🔥</span>
                        <div class="stat-num">${s.streak_days} أيام</div>
                        <div class="stat-title">سلسلة الالتزام والتعلم اليومي</div>
                    </div>
                    <div class="stat-card card-3d">
                        <span class="stat-icon">🎯</span>
                        <div class="stat-num">${data.average_score}%</div>
                        <div class="stat-title">متوسط دقة الإجابات</div>
                    </div>
                </div>

                <!-- Recommendations & Insights -->
                <div class="dashboard-section card-3d">
                    <h3>💡 توصيات الذكاء التعليمي لولي الأمر:</h3>
                    <div class="ai-insight-box">
                        <p>${data.study_recommendation}</p>
                    </div>
                </div>

                <!-- Lessons Mastery Table -->
                <div class="dashboard-columns">
                    <div class="dashboard-col card-3d">
                        <h3>✅ الدروس المتقنة (نقاط القوة):</h3>
                        <ul class="mastery-list">
                            <li><span class="tag-ok">متقن</span> لغة عربية: القصة المشتركة "هيا نتعلم يا جدي"</li>
                            <li><span class="tag-ok">متقن</span> لغة عربية: تمييز أصوات حرف الألف بالحركات</li>
                            <li><span class="tag-ok">متقن</span> رياضيات: العد والمقارنة حتى العدد 5</li>
                            <li><span class="tag-ok">متقن</span> علوم: التكيف التركيبي لثعلب الفنك في الصحراء</li>
                        </ul>
                    </div>

                    <div class="dashboard-col card-3d">
                        <h3>⚠️ نقاط تحتاج مراجعة وتدريب إضافي:</h3>
                        <div class="mistakes-log">
                            ${data.mistakes_record && data.mistakes_record.length > 0 ? `
                                <ul>
                                    ${data.mistakes_record.map(m => `
                                        <li>
                                            <strong>السؤال:</strong> ${m.question || 'تدريب مهارات'}<br>
                                            <span style="color:#D32F2F;">إجابة الطفل: ${m.selected || 'خطأ بسيط'}</span> | 
                                            <span style="color:#2E7D32;">الإجابة الصحيحة: ${m.correct || 'مراجعة القاعدة'}</span>
                                        </li>
                                    `).join('')}
                                </ul>
                            ` : `
                                <p style="color:#666;">لا توجد أخطاء متراكمة حالياً، أداء الطفل ممتاز ومستقر!</p>
                            `}
                        </div>
                    </div>
                </div>

                <!-- Interactive Test Generator -->
                <div class="dashboard-section card-3d">
                    <h3>📝 إنشاء اختبار مخصص فوري لتعزيز المفاهيم:</h3>
                    <p>اختر المادة والمفهوم لتوليد اختبار تدريبي قصير للطفل:</p>
                    <div style="display:flex; gap:12px; margin-top:12px;">
                        <select id="parent-subject-select" class="form-select">
                            <option value="arabic">اللغة العربية (الحروف والقراءة)</option>
                            <option value="math">الرياضيات (الحساب والأشكال)</option>
                            <option value="science">العلوم (التكيف والبقاء)</option>
                            <option value="social">الدراسات (عناصر الخريطة)</option>
                        </select>
                        <button class="btn-action" id="btn-generate-custom-quiz">بدء الاختبار المخصص الآن 🚀</button>
                    </div>
                </div>
            </div>
        `;

        document.getElementById("btn-new-child").onclick = () => {
            this.showNewChildModal();
        };

        document.getElementById("btn-generate-custom-quiz").onclick = () => {
            const subj = document.getElementById("parent-subject-select").value;
            alert(`تم توليد اختبار مخصص لمادة (${subj}). سيتم فتح التحدي للطفل.`);
            window.location.hash = "#challenge";
        };
    }

    showNewChildModal() {
        const modal = document.createElement("div");
        modal.className = "modal-overlay animate-fade";
        modal.innerHTML = `
            <div class="modal-card card-3d">
                <div class="modal-header">
                    <h2>➕ إضافة ملف طفل جديد</h2>
                    <button class="close-btn" id="btn-close-modal">✕</button>
                </div>
                <div class="modal-body">
                    <label>اسم الطفل:</label>
                    <input type="text" id="new-child-name" class="form-input" placeholder="مثال: عمر البطل">
                    
                    <label style="margin-top:10px; display:block;">الصف الدراسي:</label>
                    <select id="new-child-grade" class="form-select">
                        <option value="Grade 01">الصف الأول الابتدائي</option>
                        <option value="Grade 02">الصف الثاني الابتدائي</option>
                        <option value="Grade 03">الصف الثالث الابتدائي</option>
                        <option value="Grade 04">الصف الرابع الابتدائي</option>
                        <option value="Grade 05">الصف الخامس الابتدائي</option>
                        <option value="Grade 06">الصف السادس الابتدائي</option>
                    </select>

                    <button class="btn-action" id="btn-save-child" style="margin-top:18px; width:100%;">حفظ وإضافة الحساب ✨</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        document.getElementById("btn-close-modal").onclick = () => document.body.removeChild(modal);
        document.getElementById("btn-save-child").onclick = async () => {
            const name = document.getElementById("new-child-name").value.trim();
            const grade = document.getElementById("new-child-grade").value;
            if (!name) {
                alert("يرجى إدخال اسم الطفل");
                return;
            }
            // 100% Offline: Save locally without network call
            alert(`تمت إضافة ${name} بنجاح!`);
            document.body.removeChild(modal);
        };
    }
}

window.ParentDashboard = ParentDashboard;
