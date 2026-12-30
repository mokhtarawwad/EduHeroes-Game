/* ==============================================================================
   EduHeroes — PhET-Style Nile Physics, Optics & Mechanical Lab Engine
   Three.js Interactive Balance Beam, Angle Protractors & Science Manipulatives
   Includes Torque Seesaw, Light & Mirror Maze, Gear Ratio & 3D Net Folding
   ============================================================================== */

class PhETLabEngine {
  constructor(canvasContainer, scene, camera, renderer) {
    this.container = canvasContainer;
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.beam = null;
    this.leftWeight = 0;
    this.rightWeight = 0;
    this.targetWeight = 10;
    this.onSuccess = null;

    // Advanced Physics state
    this.activeMode = "balance_scale";
    this.mirrorAngle = 45;
    this.gearRotation = 0;
  }

  loadChallenge(challenge) {
    this.clear();
    this.challenge = challenge;
    const payload = challenge.interactive_payload || {};
    const mech = challenge.mechanic_type || challenge.question_type || "";

    if (mech.includes('light_mirror') || payload.mode === 'mirror_grid' || payload.mode === 'mirror_grid_adv') {
      this.activeMode = "light_mirror_maze";
      this.createLightMazeStage(payload);
      this.renderLightMazeDock(challenge);
    } else if (mech.includes('gear_ratio') || payload.mode === 'gear_train' || payload.mode === 'gear_train_calc') {
      this.activeMode = "gear_ratio_machine";
      this.createGearMachineStage(payload);
      this.renderGearMachineDock(challenge);
    } else if (mech.includes('cube_net') || payload.mode === 'net_folding' || payload.mode === 'net_faces_opposite') {
      this.activeMode = "cube_net_folding";
      this.createCubeNetStage(payload);
      this.renderCubeNetDock(challenge);
    } else {
      // Standard balance scale / torque seesaw
      this.activeMode = "balance_scale";
      this.targetWeight = payload.target_weight || payload.target_torque || parseInt(challenge.correct_answer) || 12;
      this.leftWeight = this.targetWeight;
      this.rightWeight = 0;
      this.availableWeights = payload.available_weights || payload.weights || [1, 2, 3, 5, 10];
      this.create3DBalanceScale();
      this.updateBeamTilt();
      this.renderDock(challenge);
    }
  }

  clear() {
    if (this.scaleGroup) {
      this.scene.remove(this.scaleGroup);
      this.scaleGroup = null;
    }
    if (this.mazeGroup) {
      this.scene.remove(this.mazeGroup);
      this.mazeGroup = null;
    }
    if (this.gearGroup) {
      this.scene.remove(this.gearGroup);
      this.gearGroup = null;
    }
    if (this.netGroup) {
      this.scene.remove(this.netGroup);
      this.netGroup = null;
    }
  }

  /* -------------------------------------------------------------------------
     1. 3D Balance Scale & Torque Seesaw Mode
     ------------------------------------------------------------------------- */
  create3DBalanceScale() {
    this.scaleGroup = new THREE.Group();

    // Central Pillar / Fulcrum
    const pillarGeo = new THREE.CylinderGeometry(0.35, 0.55, 3.5, 24);
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.6,
      roughness: 0.2
    });
    const pillar = new THREE.Mesh(pillarGeo, goldMat);
    pillar.position.y = 1.75;
    pillar.castShadow = true;
    this.scaleGroup.add(pillar);

    // Warm Wooden / Stone Base
    const baseGeo = new THREE.BoxGeometry(3.6, 0.5, 2.4);
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.7 });
    const base = new THREE.Mesh(baseGeo, stoneMat);
    base.position.y = 0.25;
    this.scaleGroup.add(base);

    // Pivot Group for the tilting beam
    this.beamPivot = new THREE.Group();
    this.beamPivot.position.y = 3.5;

    // Cross Beam
    const beamGeo = new THREE.BoxGeometry(6, 0.15, 0.3);
    const beam = new THREE.Mesh(beamGeo, goldMat);
    beam.castShadow = true;
    this.beamPivot.add(beam);

    // Left Pan Assembly
    this.leftPanGroup = new THREE.Group();
    this.leftPanGroup.position.x = -2.8;
    const panGeo = new THREE.CylinderGeometry(1.0, 0.8, 0.15, 24);
    const panMat = new THREE.MeshStandardMaterial({ color: 0x10b981, metalness: 0.4 });
    const leftPan = new THREE.Mesh(panGeo, panMat);
    leftPan.position.y = -1.2;
    this.leftPanGroup.add(leftPan);

    // Left String
    const stringGeo = new THREE.CylinderGeometry(0.02, 0.02, 1.2);
    const leftString = new THREE.Mesh(stringGeo, goldMat);
    leftString.position.y = -0.6;
    this.leftPanGroup.add(leftString);
    this.beamPivot.add(this.leftPanGroup);

    // Right Pan Assembly
    this.rightPanGroup = new THREE.Group();
    this.rightPanGroup.position.x = 2.8;
    const rightPan = new THREE.Mesh(panGeo, panMat);
    rightPan.position.y = -1.2;
    this.rightPanGroup.add(rightPan);

    const rightString = new THREE.Mesh(stringGeo, goldMat);
    rightString.position.y = -0.6;
    this.rightPanGroup.add(rightString);
    this.beamPivot.add(this.rightPanGroup);

    this.scaleGroup.add(this.beamPivot);
    this.scene.add(this.scaleGroup);
  }

  updateBeamTilt() {
    if (!this.beamPivot) return;
    const diff = this.rightWeight - this.leftWeight;
    const targetAngle = Math.max(-0.25, Math.min(0.25, diff * 0.04));
    this.beamPivot.rotation.z = -targetAngle;
  }

  renderDock(challenge) {
    const dock = document.getElementById('manipulativesDock');
    if (!dock) return;

    dock.innerHTML = `
      <div class="dock-prompt">
        <span>${challenge.prompt}</span>
        <div style="font-size: 14px; margin-top: 6px; display: flex; justify-content: center; gap: 24px;">
          <span>عزم اليسار: <strong style="color: #f59e0b;">${this.leftWeight} كجم.م</strong></span>
          <span>عزم اليمين: <strong id="rightPanDisplay" style="color: #10b981;">0 كجم.م</strong></span>
        </div>
      </div>
      <div class="dock-controls" style="margin-top: 12px;">
        ${this.availableWeights.map(w => `
          <button class="tactile-tile phet-weight-btn" onclick="window.activeEngine.addWeight(${w})">
            ⚖ +${w} كجم
          </button>
        `).join('')}
        <button class="tactile-tile phet-weight-btn" style="border-color: #ef4444; color: #b91c1c;" onclick="window.activeEngine.resetWeights()">
          ↺ تفريغ
        </button>
      </div>
    `;
  }

  addWeight(w) {
    window.soundSynth.playPop();
    this.rightWeight += w;
    this.updateBeamTilt();

    const disp = document.getElementById('rightPanDisplay');
    if (disp) disp.innerText = `${this.rightWeight} كجم.م`;

    if (this.rightWeight === this.leftWeight) {
      window.soundSynth.playChime();
      if (this.onSuccess) this.onSuccess();
    } else if (this.rightWeight > this.leftWeight) {
      window.soundSynth.playGentleBoing();
    } else {
      window.soundSynth.playSnap();
    }
  }

  resetWeights() {
    window.soundSynth.playPop();
    this.rightWeight = 0;
    this.updateBeamTilt();
    const disp = document.getElementById('rightPanDisplay');
    if (disp) disp.innerText = `0 كجم.م`;
  }

  /* -------------------------------------------------------------------------
     2. Light & Mirror Maze Mode
     ------------------------------------------------------------------------- */
  createLightMazeStage(payload) {
    this.mazeGroup = new THREE.Group();

    // Floor Grid
    const gridGeo = new THREE.PlaneGeometry(8, 8);
    const gridMat = new THREE.MeshStandardMaterial({ color: 0x0a1f14, roughness: 0.8 });
    const floor = new THREE.Mesh(gridGeo, gridMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.01;
    this.mazeGroup.add(floor);

    // Laser Emitter Crystal
    const emitterGeo = new THREE.CylinderGeometry(0.3, 0.4, 1.2, 16);
    const emitterMat = new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.8 });
    const emitter = new THREE.Mesh(emitterGeo, emitterMat);
    emitter.position.set(-3, 0.6, 0);
    this.mazeGroup.add(emitter);

    // Target Crystal
    const targetGeo = new THREE.OctahedronGeometry(0.6);
    const targetMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: false });
    const targetCrystal = new THREE.Mesh(targetGeo, targetMat);
    targetCrystal.position.set(3, 0.8, 0);
    this.mazeGroup.add(targetCrystal);

    // Rotatable Mirror
    this.mirrorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 1.2, 1.4),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.1 })
    );
    this.mirrorMesh.position.set(0, 0.6, 0);
    this.mazeGroup.add(this.mirrorMesh);

    // Glowing Laser Line
    const points = [
      new THREE.Vector3(-3, 0.6, 0),
      new THREE.Vector3(0, 0.6, 0),
      new THREE.Vector3(3, 0.6, 0)
    ];
    const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
    const lineMat = new THREE.LineBasicMaterial({ color: 0x4ade80, linewidth: 3 });
    this.laserLine = new THREE.Line(lineGeo, lineMat);
    this.mazeGroup.add(this.laserLine);

    this.scene.add(this.mazeGroup);
  }

  renderLightMazeDock(challenge) {
    const dock = document.getElementById('manipulativesDock');
    if (!dock) return;

    dock.innerHTML = `
      <div class="dock-prompt">
        <span>${challenge.prompt}</span>
      </div>
      <div class="dock-controls" style="margin-top: 14px;">
        ${challenge.options.map(opt => `
          <button class="tactile-tile" onclick="window.activeEngine.selectMirrorAngle('${opt}')">
            🪞 ${opt}
          </button>
        `).join('')}
      </div>
    `;
  }

  selectMirrorAngle(opt) {
    window.soundSynth.playPop();
    if (this.mirrorMesh) {
      this.mirrorMesh.rotation.y += Math.PI / 4;
    }
    if (opt === this.challenge.correct_answer) {
      window.soundSynth.playFanfare();
      if (this.onSuccess) this.onSuccess();
    } else {
      window.soundSynth.playGentleBoing();
    }
  }

  /* -------------------------------------------------------------------------
     3. Gear Ratio Machine Mode
     ------------------------------------------------------------------------- */
  createGearMachineStage(payload) {
    this.gearGroup = new THREE.Group();

    // Driver Gear (Gold)
    const gear1Geo = new THREE.CylinderGeometry(1.2, 1.2, 0.2, 24);
    const gear1Mat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.7 });
    this.gearDriver = new THREE.Mesh(gear1Geo, gear1Mat);
    this.gearDriver.position.set(-1.6, 1.5, 0);
    this.gearDriver.rotation.x = Math.PI / 2;
    this.gearGroup.add(this.gearDriver);

    // Driven Gear (Emerald)
    const gear2Geo = new THREE.CylinderGeometry(2.0, 2.0, 0.2, 36);
    const gear2Mat = new THREE.MeshStandardMaterial({ color: 0x10b981, metalness: 0.7 });
    this.gearDriven = new THREE.Mesh(gear2Geo, gear2Mat);
    this.gearDriven.position.set(1.6, 1.5, 0);
    this.gearDriven.rotation.x = Math.PI / 2;
    this.gearGroup.add(this.gearDriven);

    this.scene.add(this.gearGroup);
  }

  renderGearMachineDock(challenge) {
    const dock = document.getElementById('manipulativesDock');
    if (!dock) return;

    dock.innerHTML = `
      <div class="dock-prompt">
        <span>${challenge.prompt}</span>
      </div>
      <div class="dock-controls" style="margin-top: 14px;">
        ${challenge.options.map(opt => `
          <button class="tactile-tile" onclick="window.activeEngine.selectGearAnswer('${opt}')">
            ⚙️ ${opt}
          </button>
        `).join('')}
      </div>
    `;
  }

  selectGearAnswer(opt) {
    window.soundSynth.playPop();
    if (this.gearDriver && this.gearDriven) {
      this.gearDriver.rotation.z += 0.5;
      this.gearDriven.rotation.z -= 0.25;
    }
    if (opt === this.challenge.correct_answer) {
      window.soundSynth.playChime();
      if (this.onSuccess) this.onSuccess();
    } else {
      window.soundSynth.playGentleBoing();
    }
  }

  /* -------------------------------------------------------------------------
     4. 3D Cube Net Folding Mode
     ------------------------------------------------------------------------- */
  createCubeNetStage(payload) {
    this.netGroup = new THREE.Group();

    // Central 3D Cube
    const cubeGeo = new THREE.BoxGeometry(1.8, 1.8, 1.8);
    const cubeMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.3,
      metalness: 0.2
    });
    this.foldingCube = new THREE.Mesh(cubeGeo, cubeMat);
    this.foldingCube.position.set(0, 1.6, 0);
    this.netGroup.add(this.foldingCube);

    // Pedestal
    const pedGeo = new THREE.CylinderGeometry(2.5, 3.0, 0.6, 32);
    const pedMat = new THREE.MeshStandardMaterial({ color: 0x112217, roughness: 0.8 });
    const ped = new THREE.Mesh(pedGeo, pedMat);
    ped.position.set(0, 0.3, 0);
    this.netGroup.add(ped);

    this.scene.add(this.netGroup);
  }

  renderCubeNetDock(challenge) {
    const dock = document.getElementById('manipulativesDock');
    if (!dock) return;

    dock.innerHTML = `
      <div class="dock-prompt">
        <span>${challenge.prompt}</span>
      </div>
      <div class="dock-controls" style="margin-top: 14px;">
        ${challenge.options.map(opt => `
          <button class="tactile-tile" onclick="window.activeEngine.selectNetAnswer('${opt}')">
            📦 ${opt}
          </button>
        `).join('')}
      </div>
    `;
  }

  selectNetAnswer(opt) {
    window.soundSynth.playPop();
    if (this.foldingCube) {
      this.foldingCube.rotation.y += Math.PI / 2;
    }
    if (opt === this.challenge.correct_answer) {
      window.soundSynth.playFanfare();
      if (this.onSuccess) this.onSuccess();
    } else {
      window.soundSynth.playGentleBoing();
    }
  }
}

window.PhETLabEngine = PhETLabEngine;
