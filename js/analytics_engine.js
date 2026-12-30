/* ==============================================================================
   EduHeroes — Pure Canvas Learning Analytics & Mastery Engine
   Cognitive Telemetry, Multi-Dimensional Radar Charts & Parent/Teacher Insights
   100% Offline (ZERO External Chart Libraries)
   ============================================================================== */

class AnalyticsEngine {
  constructor() {
    this.storageKey = 'eduheroes_analytics';
    this.data = this.loadData();
  }

  loadData() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (raw) return JSON.parse(raw);
    } catch (e) {}

    // Default baseline telemetry data
    return {
      totalAttempts: 24,
      totalCorrect: 21,
      hintsUsedTier1: 5,
      hintsUsedTier2: 2,
      hintsUsedTier3: 1,
      dimensions: {
        logical_reasoning: { score: 85, label: "الاستدلال المنطقي" },
        spatial_thinking: { score: 78, label: "التفكير الفراغي 3D" },
        number_sense: { score: 92, label: "الحس العددي" },
        linguistic_fluency: { score: 80, label: "الطلاقة اللغوية" }
      },
      subjectMastery: {
        mathematics: { attempted: 14, passed: 13, pct: 93 },
        science: { attempted: 4, passed: 3, pct: 75 },
        arabic: { attempted: 3, passed: 3, pct: 100 },
        english: { attempted: 3, passed: 2, pct: 67 }
      },
      recentLogs: [
        { time: "اليوم", title: "موازنة أرجوحة النيل السحرية", result: "نجاح تام", xp: "+50" },
        { time: "اليوم", title: "تجميع كلمة 'أمي' الصوتية", result: "نجاح تام", xp: "+50" },
        { time: "أمس", title: "تحليل العدد الأولي 7 في الغربال", result: "نجاح تام", xp: "+50" }
      ]
    };
  }

  saveData() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.data));
    } catch (e) {}
  }

  recordAttempt(challenge, isSuccess, hintsUsed = 0) {
    this.data.totalAttempts += 1;
    if (isSuccess) this.data.totalCorrect += 1;

    if (hintsUsed === 1) this.data.hintsUsedTier1 += 1;
    else if (hintsUsed === 2) this.data.hintsUsedTier2 += 1;
    else if (hintsUsed >= 3) this.data.hintsUsedTier3 += 1;

    const subj = challenge.subject_id || "mathematics";
    if (!this.data.subjectMastery[subj]) {
      this.data.subjectMastery[subj] = { attempted: 0, passed: 0, pct: 0 };
    }
    this.data.subjectMastery[subj].attempted += 1;
    if (isSuccess) this.data.subjectMastery[subj].passed += 1;
    const sm = this.data.subjectMastery[subj];
    sm.pct = Math.round((sm.passed / sm.attempted) * 100);

    // Update dimension scores
    const mech = challenge.mechanic_type || "";
    if (mech.includes('spatial') || mech.includes('cube_net') || mech.includes('rotation')) {
      this.updateDim('spatial_thinking', isSuccess);
    } else if (mech.includes('torque') || mech.includes('function') || mech.includes('light')) {
      this.updateDim('logical_reasoning', isSuccess);
    } else if (mech.includes('numberblock') || mech.includes('prime') || mech.includes('bar_model')) {
      this.updateDim('numbersense', isSuccess);
    } else {
      this.updateDim('linguistic_fluency', isSuccess);
    }

    this.saveData();
  }

  updateDim(dimKey, isSuccess) {
    if (this.data.dimensions[dimKey]) {
      const delta = isSuccess ? 2 : -1;
      this.data.dimensions[dimKey].score = Math.max(10, Math.min(100, this.data.dimensions[dimKey].score + delta));
    }
  }

  /* -------------------------------------------------------------------------
     Pure HTML5 2D Canvas Radar Chart
     ------------------------------------------------------------------------- */
  drawRadarChart(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(centerX, centerY) - 35;

    ctx.clearRect(0, 0, width, height);

    const dims = Object.values(this.data.dimensions);
    const numAxes = dims.length;
    const angleStep = (Math.PI * 2) / numAxes;

    // Draw concentric polygon grid
    const levels = 4;
    ctx.strokeStyle = '#1f3b2b';
    ctx.lineWidth = 1;

    for (let l = 1; l <= levels; l++) {
      const r = (radius / levels) * l;
      ctx.beginPath();
      for (let i = 0; i < numAxes; i++) {
        const angle = i * angleStep - Math.PI / 2;
        const x = centerX + r * Math.cos(angle);
        const y = centerY + r * Math.sin(angle);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    }

    // Draw axes
    for (let i = 0; i < numAxes; i++) {
      const angle = i * angleStep - Math.PI / 2;
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(x, y);
      ctx.stroke();

      // Labels
      const labelX = centerX + (radius + 20) * Math.cos(angle);
      const labelY = centerY + (radius + 18) * Math.sin(angle);
      ctx.fillStyle = '#4ade80';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${dims[i].label} (${dims[i].score}%)`, labelX, labelY);
    }

    // Draw data polygon
    ctx.beginPath();
    ctx.fillStyle = 'rgba(16, 185, 129, 0.4)';
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2.5;

    for (let i = 0; i < numAxes; i++) {
      const r = (radius * dims[i].score) / 100;
      const angle = i * angleStep - Math.PI / 2;
      const x = centerX + r * Math.cos(angle);
      const y = centerY + r * Math.sin(angle);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Data points (dots)
    ctx.fillStyle = '#f59e0b';
    for (let i = 0; i < numAxes; i++) {
      const r = (radius * dims[i].score) / 100;
      const angle = i * angleStep - Math.PI / 2;
      const x = centerX + r * Math.cos(angle);
      const y = centerY + r * Math.sin(angle);
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /* -------------------------------------------------------------------------
     Pure HTML5 2D Canvas Subject Mastery Bar Chart
     ------------------------------------------------------------------------- */
  drawBarChart(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    const subjects = [
      { key: "mathematics", name: "الرياضيات", color: "#f59e0b" },
      { key: "science", name: "العلوم", color: "#38bdf8" },
      { key: "arabic", name: "اللغة العربية", color: "#10b981" },
      { key: "english", name: "English Connect", color: "#a855f7" }
    ];

    const paddingX = 40;
    const paddingY = 24;
    const barHeight = 22;
    const spacing = 18;
    const maxBarWidth = width - paddingX - 90;

    subjects.forEach((subj, idx) => {
      const info = this.data.subjectMastery[subj.key] || { pct: 80, attempted: 5, passed: 4 };
      const y = paddingY + idx * (barHeight + spacing);

      // Label
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(subj.name, paddingX + 50, y + 16);

      // Bar Background
      const barX = paddingX + 65;
      ctx.fillStyle = '#132219';
      ctx.fillRect(barX, y, maxBarWidth, barHeight);

      // Fill
      const fillW = (maxBarWidth * info.pct) / 100;
      ctx.fillStyle = subj.color;
      ctx.fillRect(barX, y, fillW, barHeight);

      // Percentage text
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${info.pct}%`, barX + fillW + 8, y + 15);
    });
  }

  toggleDrawer() {
    let drawer = document.getElementById('analyticsDrawer');
    if (!drawer) {
      this.createDrawerDOM();
      drawer = document.getElementById('analyticsDrawer');
    }

    if (drawer.classList.contains('open')) {
      drawer.classList.remove('open');
    } else {
      drawer.classList.add('open');
      setTimeout(() => {
        this.drawRadarChart('radarCanvas');
        this.drawBarChart('barCanvas');
      }, 100);
    }
  }

  createDrawerDOM() {
    const drawer = document.createElement('div');
    drawer.id = 'analyticsDrawer';
    drawer.className = 'analytics-drawer';

    const accuracy = Math.round((this.data.totalCorrect / Math.max(1, this.data.totalAttempts)) * 100);

    drawer.innerHTML = `
      <div class="drawer-header">
        <div style="display: flex; align-items: center; gap: 8px;">
          <span style="font-size: 22px;">📊</span>
          <h3 style="font-size: 17px; color: #4ade80;">لوحة تحليلات ولي الأمر والمعلم</h3>
        </div>
        <button class="btn-icon" onclick="window.analyticsEngine.toggleDrawer()">✕</button>
      </div>

      <div class="drawer-body" style="padding: 16px; overflow-y: auto; max-height: calc(100vh - 80px);">
        <!-- Summary Stat Cards -->
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 20px;">
          <div style="background: #0d1a12; border: 1px solid #1f3b2b; border-radius: 8px; padding: 10px; text-align: center;">
            <div style="font-size: 18px; font-weight: bold; color: #10b981;">${this.data.totalCorrect}/${this.data.totalAttempts}</div>
            <div style="font-size: 11px; color: #94a3b8;">التحديات المنجزة</div>
          </div>
          <div style="background: #0d1a12; border: 1px solid #1f3b2b; border-radius: 8px; padding: 10px; text-align: center;">
            <div style="font-size: 18px; font-weight: bold; color: #f59e0b;">${accuracy}%</div>
            <div style="font-size: 11px; color: #94a3b8;">معدل الدقة الإجمالي</div>
          </div>
          <div style="background: #0d1a12; border: 1px solid #1f3b2b; border-radius: 8px; padding: 10px; text-align: center;">
            <div style="font-size: 18px; font-weight: bold; color: #38bdf8;">${this.data.hintsUsedTier1 + this.data.hintsUsedTier2}</div>
            <div style="font-size: 11px; color: #94a3b8;">تلميحات خان المستخدمة</div>
          </div>
        </div>

        <!-- Radar Chart Container -->
        <div style="background: #0d1a12; border: 1px solid #1f3b2b; border-radius: 10px; padding: 14px; margin-bottom: 20px; text-align: center;">
          <h4 style="font-size: 14px; color: #f59e0b; margin-bottom: 8px;">مصفوفة الكفاءات الإدراكية (Cognitive Radar)</h4>
          <canvas id="radarCanvas" width="320" height="260" style="max-width: 100%;"></canvas>
        </div>

        <!-- Subject Mastery Bar Chart -->
        <div style="background: #0d1a12; border: 1px solid #1f3b2b; border-radius: 10px; padding: 14px; margin-bottom: 20px;">
          <h4 style="font-size: 14px; color: #4ade80; margin-bottom: 8px;">إتقان المواد الدراسية</h4>
          <canvas id="barCanvas" width="320" height="180" style="max-width: 100%;"></canvas>
        </div>

        <!-- Pedagogical Recommendation -->
        <div style="background: #11281d; border: 1px solid #10b981; border-radius: 8px; padding: 12px; font-size: 12px; line-height: 1.5; color: #cbd5e1;">
          <strong style="color: #4ade80;">توصية تربوية ذكية:</strong><br>
          يظهر الطالب تفوقاً ملحوظاً في الحس العددي والاستدلال المنطقي. يُنصح بتعزيز تحديات التفكير الفراغي (طي المكعبات وتدوير الأجسام ثلاثية الأبعاد) لتنمية التخيل الهندسي المتقدم.
        </div>
      </div>
    `;

    document.body.appendChild(drawer);
  }
}

window.AnalyticsEngine = AnalyticsEngine;
window.analyticsEngine = new AnalyticsEngine();
