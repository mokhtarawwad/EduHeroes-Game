/* ==============================================================================
   EduHeroes — Numberblocks & Singapore Math 3D Interactive Lab Engine
   Three.js 3D Block Merging, Splitting, Stacking & Place Value Manipulatives
   Includes Singapore Bar Model Bridge, Prime Factor Sieve & Function Machines
   ============================================================================== */

class NumberblocksEngine {
  constructor(canvasContainer, scene, camera, renderer) {
    this.container = canvasContainer;
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.blocks = [];
    this.targetValue = 10;
    this.currentValue = 0;
    this.onSuccess = null;

    this.activeMode = "merge_split";
  }

  // Color mapping inspired by Numberblocks
  getBlockColor(val) {
    const palette = {
      1: 0xef4444, // Red
      2: 0xf97316, // Orange
      3: 0xfacc15, // Yellow
      4: 0x4ade80, // Green
      5: 0x38bdf8, // Sky Blue
      6: 0xa855f7, // Violet
      7: 0xec4899, // Pink
      8: 0x94a3b8, // Silver/Octo
      9: 0xe2e8f0, // White/Grey
      10: 0xf59e0b // Gold Ten-Tower
    };
    return palette[val] || 0x10b981;
  }

  loadChallenge(challenge) {
    this.clear();
    this.challenge = challenge;
    const payload = challenge.interactive_payload || {};
    const mech = challenge.mechanic_type || challenge.question_type || "";

    if (mech.includes('bar_model') || payload.mode === 'bar_model' || payload.mode === 'fraction_bar_model') {
      this.activeMode = "bar_model_bridge";
      this.createBarModelStage(payload);
      this.renderBarModelDock(challenge);
    } else if (mech.includes('prime_factor') || payload.mode === 'sieve_cell' || payload.mode === 'prime_factorization') {
      this.activeMode = "prime_factor_sieve";
      this.createPrimeSieveStage(payload);
      this.renderPrimeSieveDock(challenge);
    } else if (mech.includes('function_machine') || payload.mode === 'function_machine' || payload.mode === 'algebraic_function') {
      this.activeMode = "function_machine_io";
      this.createFunctionMachineStage(payload);
      this.renderFunctionMachineDock(challenge);
    } else if (mech.includes('pattern_sequence') || payload.mode === 'number_sequence' || payload.mode === 'geometric_sequence') {
      this.activeMode = "pattern_sequence";
      this.createPatternSequenceStage(payload);
      this.renderPatternSequenceDock(challenge);
    } else {
      // Standard Numberblocks merge/split
      this.activeMode = "merge_split";
      this.targetValue = payload.target_value || parseInt(challenge.correct_answer) || 10;
      this.currentValue = 0;
      this.availableBlocks = payload.available_blocks || [1, 2, 3, 4, 5];
      this.placedValues = [];
      this.createStage();
      this.renderDock();
    }
  }

  clear() {
    this.blocks.forEach(b => this.scene.remove(b));
    this.blocks = [];
    if (this.stageGroup) {
      this.scene.remove(this.stageGroup);
      this.stageGroup = null;
    }
  }

  /* -------------------------------------------------------------------------
     1. Standard Numberblocks Tower Mode (Procedural CanvasTexture Faces)
     ------------------------------------------------------------------------- */
  createStage() {
    this.stageGroup = new THREE.Group();

    // Vibrant Tactile Meadow Pedestal
    const baseGeo = new THREE.CylinderGeometry(5.0, 5.6, 0.8, 32);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      roughness: 0.4,
      metalness: 0.05
    });
    const pedestal = new THREE.Mesh(baseGeo, baseMat);
    pedestal.position.y = -0.4;
    pedestal.receiveShadow = true;
    this.stageGroup.add(pedestal);

    // Glowing Sunlight Ring
    const ringGeo = new THREE.RingGeometry(3.8, 4.3, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    this.stageGroup.add(ring);

    this.scene.add(this.stageGroup);
  }

  createNumberblockFaceTexture(val, hasFace = false) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    // Solid base color
    ctx.fillStyle = `#${this.getBlockColor(val).toString(16).padStart(6, '0')}`;
    ctx.fillRect(0, 0, 256, 256);

    // Border highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 14;
    ctx.strokeRect(8, 8, 240, 240);

    if (hasFace) {
      // Big friendly cartoon eyes
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(80, 95, 34, 0, Math.PI * 2);
      ctx.arc(176, 95, 34, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(85, 95, 18, 0, Math.PI * 2);
      ctx.arc(171, 95, 18, 0, Math.PI * 2);
      ctx.fill();

      // White eye highlights
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(80, 85, 8, 0, Math.PI * 2);
      ctx.arc(166, 85, 8, 0, Math.PI * 2);
      ctx.fill();

      // Cute Smile
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(128, 145, 45, 0.2 * Math.PI, 0.8 * Math.PI, false);
      ctx.stroke();
    } else {
      // Number badge on body
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 96px "Cairo", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${val}`, 128, 128);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  renderDock() {
    const dock = document.getElementById('manipulativesDock');
    if (!dock) return;

    dock.innerHTML = `
      <div class="dock-prompt">
        <span>الهدف الحسابي: تكوين العدد <strong style="color: #78350f; font-size: 26px; background: #fef3c7; padding: 4px 18px; border-radius: 999px; border: 2px solid #fde047; box-shadow: 0 3px 0 #b45309;">${this.targetValue}</strong></span>
        <div style="font-size: 16px; font-weight: 800; color: #475569; margin-top: 6px;">
          المجموع الحالي في البرج: <span id="currentSumDisplay" style="color: #059669; font-size: 22px; font-weight: 900;">0</span>
        </div>
      </div>
      <div class="tiles-row-container" id="blocksDockControls">
        ${this.availableBlocks.map(b => `
          <button class="tactile-tile" style="min-width: 72px; min-height: 72px; font-size: 28px;" onclick="window.activeEngine.addBlock(${b})">
            +${b}
          </button>
        `).join('')}
      </div>
      <div class="play-actions-row">
        <button class="btn-check-answer" onclick="window.activeEngine.checkAnswer()">
          <span>✓ تحقق من البرج</span>
        </button>
        <button class="btn-retry-action" onclick="window.activeEngine.resetBlocks()">
          <span>↺ إعادة البرج</span>
        </button>
      </div>
    `;
  }

  addBlock(val) {
    if (window.soundSynth) window.soundSynth.playPop();
    this.placedValues.push(val);
    this.currentValue = this.placedValues.reduce((a, b) => a + b, 0);

    this.build3DTower();

    const sumEl = document.getElementById('currentSumDisplay');
    if (sumEl) sumEl.innerText = this.currentValue;

    if (window.speechEngine) {
      window.speechEngine.speak(`أضفنا ${val}، المجموع الآن ${this.currentValue}`);
    }

    if (this.currentValue === this.targetValue) {
      if (window.soundSynth) window.soundSynth.playChime();
      if (this.onSuccess) this.onSuccess();
    } else if (this.currentValue > this.targetValue) {
      if (window.soundSynth) window.soundSynth.playGentleBoing();
    }
  }

  build3DTower() {
    this.blocks.forEach(b => this.scene.remove(b));
    this.blocks = [];

    let currentY = 0.5;
    this.placedValues.forEach((val, groupIdx) => {
      const blockGroup = new THREE.Group();

      for (let i = 0; i < val; i++) {
        const isTopCube = (groupIdx === this.placedValues.length - 1) && (i === val - 1);
        const tex = this.createNumberblockFaceTexture(val, isTopCube);

        const boxGeo = new THREE.BoxGeometry(0.95, 0.95, 0.95);
        const sideMat = new THREE.MeshStandardMaterial({
          color: this.getBlockColor(val),
          roughness: 0.25,
          metalness: 0.1
        });
        const frontMat = new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.25
        });

        const materials = [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat];
        const cube = new THREE.Mesh(boxGeo, materials);
        cube.position.y = currentY + (i * 1.0);
        cube.castShadow = true;
        cube.receiveShadow = true;
        blockGroup.add(cube);
      }

      this.scene.add(blockGroup);
      this.blocks.push(blockGroup);
      currentY += (val * 1.0) + 0.12;
    });

    if (window.soundSynth) window.soundSynth.playSnap();
  }

  checkAnswer() {
    if (this.currentValue === this.targetValue) {
      if (window.soundSynth) window.soundSynth.playFanfare();
      if (this.onSuccess) this.onSuccess();
    } else if (this.currentValue < this.targetValue) {
      if (window.soundSynth) window.soundSynth.playGentleBoing();
      alert(`ما زلت بحاجة إلى ${this.targetValue - this.currentValue} كتل للوصول إلى ${this.targetValue}!`);
    } else {
      if (window.soundSynth) window.soundSynth.playGentleBoing();
      alert(`تجاوزت الهدف بمقدار ${this.currentValue - this.targetValue}! اضغط إعادة لتعديل الكتل.`);
    }
  }

  resetBlocks() {
    window.soundSynth.playPop();
    this.placedValues = [];
    this.currentValue = 0;
    this.blocks.forEach(b => this.scene.remove(b));
    this.blocks = [];
    const sumEl = document.getElementById('currentSumDisplay');
    if (sumEl) sumEl.innerText = 0;
  }

  /* -------------------------------------------------------------------------
     2. Singapore Bar Model Bridge Mode
     ------------------------------------------------------------------------- */
  createBarModelStage(payload) {
    this.stageGroup = new THREE.Group();

    // 3D Bridge Viaduct
    const bridgeGeo = new THREE.BoxGeometry(8, 0.4, 2);
    const bridgeMat = new THREE.MeshStandardMaterial({ color: 0x1f3b2b, roughness: 0.6 });
    const bridge = new THREE.Mesh(bridgeGeo, bridgeMat);
    bridge.position.y = 0.2;
    this.stageGroup.add(bridge);

    // Segment 1 (Known Part - Gold)
    const seg1Geo = new THREE.BoxGeometry(4.5, 0.8, 1.6);
    const seg1Mat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.4 });
    const seg1 = new THREE.Mesh(seg1Geo, seg1Mat);
    seg1.position.set(-1.6, 0.8, 0);
    this.stageGroup.add(seg1);

    // Segment 2 (Missing Part Outline - Emerald Wireframe)
    const seg2Geo = new THREE.BoxGeometry(3.0, 0.8, 1.6);
    const seg2Mat = new THREE.MeshBasicMaterial({ color: 0x10b981, wireframe: true });
    const seg2 = new THREE.Mesh(seg2Geo, seg2Mat);
    seg2.position.set(2.2, 0.8, 0);
    this.stageGroup.add(seg2);

    this.scene.add(this.stageGroup);
  }

  renderBarModelDock(challenge) {
    const dock = document.getElementById('manipulativesDock');
    if (!dock) return;

    dock.innerHTML = `
      <div class="dock-prompt">
        <span>${challenge.prompt}</span>
      </div>
      <div class="dock-controls" style="margin-top: 14px;">
        ${challenge.options.map(opt => `
          <button class="tactile-tile" onclick="window.activeEngine.selectOptionAnswer('${opt}')">
            🌉 ${opt}
          </button>
        `).join('')}
      </div>
    `;
  }

  /* -------------------------------------------------------------------------
     3. Prime Factor Sieve Mode
     ------------------------------------------------------------------------- */
  createPrimeSieveStage(payload) {
    this.stageGroup = new THREE.Group();

    // Honeycomb/Grid Pedestal
    const baseGeo = new THREE.CylinderGeometry(5.0, 5.5, 0.5, 32);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x1a2e22 });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = 0;
    this.stageGroup.add(base);

    // Central Floating Prime Crystal
    const crystalGeo = new THREE.DodecahedronGeometry(1.2);
    const crystalMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, metalness: 0.8, roughness: 0.2 });
    this.primeCrystal = new THREE.Mesh(crystalGeo, crystalMat);
    this.primeCrystal.position.set(0, 1.8, 0);
    this.stageGroup.add(this.primeCrystal);

    this.scene.add(this.stageGroup);
  }

  renderPrimeSieveDock(challenge) {
    const dock = document.getElementById('manipulativesDock');
    if (!dock) return;

    dock.innerHTML = `
      <div class="dock-prompt">
        <span>${challenge.prompt}</span>
      </div>
      <div class="dock-controls" style="margin-top: 14px;">
        ${challenge.options.map(opt => `
          <button class="tactile-tile" onclick="window.activeEngine.selectOptionAnswer('${opt}')">
            🔮 ${opt}
          </button>
        `).join('')}
      </div>
    `;
  }

  /* -------------------------------------------------------------------------
     4. Function Machine (Input -> Rule -> Output) Mode
     ------------------------------------------------------------------------- */
  createFunctionMachineStage(payload) {
    this.stageGroup = new THREE.Group();

    // Chute/Machine Body
    const bodyGeo = new THREE.CylinderGeometry(1.8, 1.4, 2.8, 16);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.6, roughness: 0.3 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.set(0, 1.6, 0);
    this.stageGroup.add(body);

    // Funnel Input
    const funnelGeo = new THREE.ConeGeometry(2.0, 1.0, 16);
    const funnelMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.5 });
    const funnel = new THREE.Mesh(funnelGeo, funnelMat);
    funnel.position.set(0, 3.2, 0);
    this.stageGroup.add(funnel);

    this.scene.add(this.stageGroup);
  }

  renderFunctionMachineDock(challenge) {
    const dock = document.getElementById('manipulativesDock');
    if (!dock) return;

    dock.innerHTML = `
      <div class="dock-prompt">
        <span>${challenge.prompt}</span>
      </div>
      <div class="dock-controls" style="margin-top: 14px;">
        ${challenge.options.map(opt => `
          <button class="tactile-tile" onclick="window.activeEngine.selectOptionAnswer('${opt}')">
            ⚙️ ${opt}
          </button>
        `).join('')}
      </div>
    `;
  }

  /* -------------------------------------------------------------------------
     5. Pattern Sequence Algebra Mode
     ------------------------------------------------------------------------- */
  createPatternSequenceStage(payload) {
    this.stageGroup = new THREE.Group();

    // Stepping stones sequence across the stage
    const count = 4;
    for (let i = 0; i < count; i++) {
      const stoneGeo = new THREE.BoxGeometry(1.2, 0.4, 1.2);
      const stoneMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.4 });
      const stone = new THREE.Mesh(stoneGeo, stoneMat);
      stone.position.set((i - 1.5) * 1.8, 0.4, 0);
      this.stageGroup.add(stone);
    }

    this.scene.add(this.stageGroup);
  }

  renderPatternSequenceDock(challenge) {
    const dock = document.getElementById('manipulativesDock');
    if (!dock) return;

    dock.innerHTML = `
      <div class="dock-prompt">
        <span>${challenge.prompt}</span>
      </div>
      <div class="dock-controls" style="margin-top: 14px;">
        ${challenge.options.map(opt => `
          <button class="tactile-tile" onclick="window.activeEngine.selectOptionAnswer('${opt}')">
            🔢 ${opt}
          </button>
        `).join('')}
      </div>
    `;
  }

  selectOptionAnswer(opt) {
    window.soundSynth.playPop();
    if (opt === this.challenge.correct_answer) {
      window.soundSynth.playFanfare();
      if (this.onSuccess) this.onSuccess();
    } else {
      window.soundSynth.playGentleBoing();
    }
  }
}

window.NumberblocksEngine = NumberblocksEngine;
