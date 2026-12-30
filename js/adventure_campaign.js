/* ==============================================================================
   EduHeroes — 4-World Story Campaign & CubePet Trophy Room
   Progressive Adventure Stages, World Map Navigation & Trophy Cabinet
   ============================================================================== */

class AdventureCampaign {
  constructor(appController) {
    this.app = appController;
    this.worlds = [
      {
        id: "emerald_swamp_village",
        name: "قرية المستنقع الزمردي",
        theme: "طبيعة، نباتات، وحروف أصوات",
        icon: "🌿",
        color: "#10b981",
        stagesCount: 6,
        description: "ابدأ رحلتك بين أشجار الصفصاف والينابيع الصافية لحل ألغاز الحروف والأعداد الأولى."
      },
      {
        id: "fairytale_stone_castle",
        name: "قلعة الحجارة الخرافية",
        theme: "قلاع، بوابات أثرية، ونحو لغوي",
        icon: "🏰",
        color: "#f59e0b",
        stagesCount: 6,
        description: "اعبر خندق القلعة وفك شفرات الحجارة الأثرية والأشكال الهندسية لفتح الأبواب الحصينة."
      },
      {
        id: "enchanted_physics_lab",
        name: "مختبر الفيزياء المسحور",
        theme: "روافع، مسارات ضوء، وتروس",
        icon: "⚖️",
        color: "#38bdf8",
        stagesCount: 6,
        description: "اكتشف قوانين الاتزان ومسارات انعكاس الضوء وسرعات التروس الميكانيكية."
      },
      {
        id: "golden_knowledge_tower",
        name: "برج المعرفة الذهبي",
        theme: "غربال الأعداد، دوال جبرية، وتحليل فائق",
        icon: "🗼",
        color: "#a855f7",
        stagesCount: 6,
        description: "قمة التحدي الفكري: فرز الأعداد الأولية، حل معادلات التحويل، وتفكيك المسائل المعقدة."
      }
    ];

    this.progress = this.loadProgress();
  }

  loadProgress() {
    try {
      const saved = localStorage.getItem('eduheroes_adventure_progress');
      if (saved) return JSON.parse(saved);
    } catch (e) {}

    // Default: stage 1 unlocked in world 0
    return {
      currentWorldIdx: 0,
      unlockedStages: {
        "emerald_swamp_village": 1,
        "fairytale_stone_castle": 0,
        "enchanted_physics_lab": 0,
        "golden_knowledge_tower": 0
      },
      earnedBadges: ["badge_first_step", "badge_explorer_rookie"]
    };
  }

  saveProgress() {
    localStorage.setItem('eduheroes_adventure_progress', JSON.stringify(this.progress));
  }

  completeStage(worldId, stageNum) {
    const currentMax = this.progress.unlockedStages[worldId] || 0;
    if (stageNum >= currentMax && stageNum < 6) {
      this.progress.unlockedStages[worldId] = stageNum + 1;
    } else if (stageNum === 6) {
      // Unlock next world
      const wIdx = this.worlds.findIndex(w => w.id === worldId);
      if (wIdx >= 0 && wIdx + 1 < this.worlds.length) {
        const nextWorld = this.worlds[wIdx + 1];
        if (!this.progress.unlockedStages[nextWorld.id]) {
          this.progress.unlockedStages[nextWorld.id] = 1;
        }
      }
    }
    this.saveProgress();
  }

  renderWorldMapOverlay() {
    let overlay = document.getElementById('adventureMapOverlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'adventureMapOverlay';
      overlay.className = 'adventure-map-overlay';
      document.body.appendChild(overlay);
    }

    const currentWorld = this.worlds[this.progress.currentWorldIdx];

    overlay.innerHTML = `
      <div class="adventure-map-dialog">
        <div class="map-dialog-header">
          <div style="display: flex; align-items: center; gap: 10px;">
            <span style="font-size: 28px;">🗺️</span>
            <div>
              <h2 style="font-size: 20px; color: #4ade80;">خريطة مغامرة أبطال التعليم</h2>
              <p style="font-size: 13px; color: #94a3b8;">4 عوالم أسطورية • 24 مرحلة فكرية شيقة</p>
            </div>
          </div>
          <button class="btn-icon" onclick="window.adventureCampaign.closeWorldMap()">✕</button>
        </div>

        <!-- World Selector Tabs -->
        <div class="worlds-tabs-bar" style="display: flex; gap: 8px; margin: 16px 0; overflow-x: auto; padding-bottom: 6px;">
          ${this.worlds.map((w, idx) => {
            const isUnlocked = (this.progress.unlockedStages[w.id] || 0) > 0;
            const isActive = idx === this.progress.currentWorldIdx;
            return `
              <button class="world-tab-btn ${isActive ? 'active' : ''} ${!isUnlocked ? 'locked' : ''}" 
                      style="flex: 1; min-width: 140px; padding: 10px; border-radius: 10px; border: 1px solid ${isActive ? w.color : '#1f3b2b'}; background: ${isActive ? 'rgba(16,185,129,0.15)' : '#0f1f16'}; color: #fff; cursor: ${isUnlocked ? 'pointer' : 'not-allowed'}; opacity: ${isUnlocked ? 1 : 0.4};"
                      onclick="${isUnlocked ? `window.adventureCampaign.switchWorld(${idx})` : ''}">
                <div style="font-size: 20px;">${w.icon}</div>
                <div style="font-size: 13px; font-weight: bold; margin-top: 4px;">${w.name}</div>
                <div style="font-size: 11px; color: #94a3b8;">${isUnlocked ? `مفتوح (${this.progress.unlockedStages[w.id]}/6)` : '🔒 مقفل'}</div>
              </button>
            `;
          }).join('')}
        </div>

        <!-- Stages Grid in Active World -->
        <div class="stages-board" style="background: #0d1a12; border: 1px solid #1f3b2b; border-radius: 12px; padding: 20px; margin-top: 10px;">
          <div style="margin-bottom: 14px;">
            <h3 style="color: ${currentWorld.color}; font-size: 17px;">${currentWorld.icon} ${currentWorld.name}</h3>
            <p style="font-size: 13px; color: #94a3b8;">${currentWorld.description}</p>
          </div>
          <div class="stages-grid" style="display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px;">
            ${Array.from({ length: 6 }).map((_, sIdx) => {
              const stageNum = sIdx + 1;
              const unlockedMax = this.progress.unlockedStages[currentWorld.id] || 0;
              const isUnlocked = stageNum <= unlockedMax;
              const isCompleted = stageNum < unlockedMax;
              return `
                <div class="stage-cell ${isCompleted ? 'completed' : isUnlocked ? 'active' : 'locked'}"
                     style="background: ${isCompleted ? '#164e33' : isUnlocked ? '#1f3b2b' : '#08120b'}; border: 2px solid ${isUnlocked ? currentWorld.color : '#1a2e22'}; border-radius: 10px; padding: 16px 8px; text-align: center; cursor: ${isUnlocked ? 'pointer' : 'not-allowed'};"
                     onclick="${isUnlocked ? `window.adventureCampaign.launchStage('${currentWorld.id}', ${stageNum})` : ''}">
                  <div style="font-size: 22px;">${isCompleted ? '⭐' : isUnlocked ? '🗝️' : '🔒'}</div>
                  <div style="font-size: 14px; font-weight: bold; margin-top: 6px; color: #fff;">المرحلة ${stageNum}</div>
                  <div style="font-size: 11px; color: ${isCompleted ? '#4ade80' : isUnlocked ? '#f59e0b' : '#64748b'};">
                    ${isCompleted ? 'مكتملة' : isUnlocked ? 'جاهزة' : 'مقيدة'}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Trophy Room Section -->
        <div class="trophy-section" style="margin-top: 20px; background: #0d1a12; border: 1px solid #1f3b2b; border-radius: 12px; padding: 16px;">
          <h4 style="font-size: 15px; color: #f59e0b; margin-bottom: 10px;">🏆 خزانة جوائز CubePet والأوسمة الأسطورية</h4>
          <div style="display: flex; gap: 14px; flex-wrap: wrap;">
            <div class="trophy-item" style="background: #11261b; border: 1px solid #1f3b2b; border-radius: 8px; padding: 10px 14px; display: flex; align-items: center; gap: 8px;">
              <span style="font-size: 24px;">🦊</span>
              <div>
                <div style="font-size: 12px; font-weight: bold; color: #4ade80;">CubePet الثعلب الزمردي</div>
                <div style="font-size: 10px; color: #94a3b8;">مستوى الذكاء: 120 XP</div>
              </div>
            </div>
            <div class="trophy-item" style="background: #11261b; border: 1px solid #1f3b2b; border-radius: 8px; padding: 10px 14px; display: flex; align-items: center; gap: 8px;">
              <span style="font-size: 24px;">🦁</span>
              <div>
                <div style="font-size: 12px; font-weight: bold; color: #f59e0b;">CubePet أسد القلعة</div>
                <div style="font-size: 10px; color: #94a3b8;">شجاعة حل الألغاز</div>
              </div>
            </div>
            <div class="trophy-item" style="background: #11261b; border: 1px solid #1f3b2b; border-radius: 8px; padding: 10px 14px; display: flex; align-items: center; gap: 8px;">
              <span style="font-size: 24px;">🦉</span>
              <div>
                <div style="font-size: 12px; font-weight: bold; color: #38bdf8;">CubePet بومة الحكمة</div>
                <div style="font-size: 10px; color: #94a3b8;">إتقان فيزياء الميزان</div>
              </div>
            </div>
            <div class="trophy-item" style="background: #11261b; border: 1px solid #1f3b2b; border-radius: 8px; padding: 10px 14px; display: flex; align-items: center; gap: 8px;">
              <span style="font-size: 24px;">👑</span>
              <div>
                <div style="font-size: 12px; font-weight: bold; color: #a855f7;">تاج المعرفة الأكبر</div>
                <div style="font-size: 10px; color: #94a3b8;">إتمام برج الأرقام</div>
              </div>
            </div>
          </div>
        </div>

      </div>
    `;

    overlay.style.display = 'flex';
  }

  closeWorldMap() {
    const overlay = document.getElementById('adventureMapOverlay');
    if (overlay) overlay.style.display = 'none';
  }

  switchWorld(idx) {
    this.progress.currentWorldIdx = idx;
    this.renderWorldMapOverlay();
  }

  launchStage(worldId, stageNum) {
    this.closeWorldMap();
    if (this.app) {
      // Find a matching challenge from the active bundle with this world_zone
      const allMods = Object.values(this.app.curriculumModules || {});
      for (let m of allMods) {
        const found = (m.questions || []).find(q => q.world_zone === worldId);
        if (found) {
          this.app.loadChallenge(found);
          break;
        }
      }
    }
  }
}

window.AdventureCampaign = AdventureCampaign;
