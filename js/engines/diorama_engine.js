/* ==============================================================================
   EduHeroes — Discovery Diorama & Story Runner Engine
   CubePets 3D Avatars, Stepping Stone Sequences & Grammar Slot Sort
   ============================================================================== */

class DioramaEngine {
  constructor(canvasContainer, scene, camera, renderer) {
    this.container = canvasContainer;
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.stones = [];
    this.heroAvatar = null;
    this.onSuccess = null;
  }

  loadChallenge(challenge) {
    this.clear();
    const payload = challenge.interactive_payload || {};
    this.options = challenge.options || ["الاسم", "الفعل", "الحرف"];
    this.correctAnswer = challenge.correct_answer || this.options[0];

    this.createDioramaEnvironment();
    this.renderDock(challenge);
  }

  clear() {
    if (this.dioramaGroup) {
      this.scene.remove(this.dioramaGroup);
      this.dioramaGroup = null;
    }
    this.stones = [];
  }

  createDioramaEnvironment() {
    this.dioramaGroup = new THREE.Group();

    // Procedural Storybook Meadow Island
    const islandGeo = new THREE.CylinderGeometry(5.5, 6.5, 1.2, 32);
    const islandMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      roughness: 0.5,
      metalness: 0.05
    });
    const island = new THREE.Mesh(islandGeo, islandMat);
    island.position.y = -0.6;
    island.receiveShadow = true;
    this.dioramaGroup.add(island);

    // Procedural Cube Pet Avatar (Friendly Orange Fox Hero)
    const petGeo = new THREE.BoxGeometry(1.2, 1.2, 1.2);
    const petMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      roughness: 0.3
    });
    this.heroAvatar = new THREE.Mesh(petGeo, petMat);
    this.heroAvatar.position.set(0, 0.6, 0);
    this.heroAvatar.castShadow = true;

    // Little ears
    const earGeo = new THREE.ConeGeometry(0.25, 0.4, 4);
    const earMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b });
    const earL = new THREE.Mesh(earGeo, earMat);
    earL.position.set(-0.35, 0.75, 0);
    this.heroAvatar.add(earL);

    const earR = new THREE.Mesh(earGeo, earMat);
    earR.position.set(0.35, 0.75, 0);
    this.heroAvatar.add(earR);

    this.dioramaGroup.add(this.heroAvatar);

    // Stepping stones around
    const stonePositions = [-2.5, 0, 2.5];
    stonePositions.forEach((x, i) => {
      const stoneGeo = new THREE.CylinderGeometry(0.8, 0.9, 0.3, 16);
      const stoneMat = new THREE.MeshStandardMaterial({
        color: 0x22553b,
        roughness: 0.5
      });
      const stone = new THREE.Mesh(stoneGeo, stoneMat);
      stone.position.set(x, 0.15, 2.2);
      this.dioramaGroup.add(stone);
      this.stones.push(stone);
    });

    this.scene.add(this.dioramaGroup);
  }

  renderDock(challenge) {
    const dock = document.getElementById('manipulativesDock');
    if (!dock) return;

    dock.innerHTML = `
      <div class="dock-prompt">
        <span>${challenge.prompt}</span>
      </div>
      <div class="dock-controls" style="margin-top: 14px;">
        ${this.options.map(opt => `
          <button class="tactile-tile" onclick="window.activeEngine.selectChoice('${opt}')">
            ${opt}
          </button>
        `).join('')}
      </div>
    `;
  }

  selectChoice(choice) {
    window.soundSynth.playPop();

    if (choice === this.correctAnswer) {
      window.soundSynth.playChime();

      // Jump animation for hero avatar
      if (this.heroAvatar) {
        let startTime = Date.now();
        const startY = 0.6;
        const animateJump = () => {
          if (!this.heroAvatar) return;
          const elapsed = (Date.now() - startTime) / 1000;
          if (elapsed < 0.6) {
            this.heroAvatar.position.y = startY + Math.sin(elapsed * Math.PI / 0.6) * 1.2;
            this.heroAvatar.rotation.y += 0.15;
            requestAnimationFrame(animateJump);
          } else if (this.heroAvatar) {
            this.heroAvatar.position.y = startY;
          }
        };
        animateJump();
      }

      if (this.onSuccess) this.onSuccess();
    } else {
      window.soundSynth.playGentleBoing();
    }
  }
}

window.DioramaEngine = DioramaEngine;
