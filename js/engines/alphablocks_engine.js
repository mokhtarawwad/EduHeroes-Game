/* ==============================================================================
   EduHeroes — Alphablocks 3D Procedural Word Forge Engine (Phase 5)
   100% Offline, ZERO fetch() CORS dependencies, Dynamic CanvasTexture Letter Cubes,
   Dual Tap-to-Place / Tap-to-Remove & Smooth Drag-and-Drop, Animated Hero Mascot
   ============================================================================== */

class AlphablocksEngine {
  constructor(canvasContainer, scene, camera, renderer) {
    this.container = canvasContainer;
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.targetWord = "";
    this.placedLetters = []; // array of { letter, tileIdx }
    this.letterCubes3D = [];
    this.onSuccess = null;
    this.mascot = null;
    this.animId = null;

    // Palette for chunky 3D letter blocks
    this.blockColors = [
      { bg: '#ef4444', text: '#ffffff', rim: '#b91c1c' }, // Red (A)
      { bg: '#f97316', text: '#ffffff', rim: '#c2410c' }, // Orange (B)
      { bg: '#facc15', text: '#451a03', rim: '#ca8a04' }, // Yellow (C)
      { bg: '#4ade80', text: '#064e3b', rim: '#16a34a' }, // Green (D)
      { bg: '#38bdf8', text: '#082f49', rim: '#0284c7' }, // Blue (E)
      { bg: '#a855f7', text: '#ffffff', rim: '#7e22ce' }, // Purple (F)
      { bg: '#ec4899', text: '#ffffff', rim: '#be185d' }  // Pink (G)
    ];
  }

  loadChallenge(challenge) {
    this.clear();
    this.challenge = challenge;
    const payload = challenge.interactive_payload || {};
    this.targetWord = challenge.correct_answer || "أَمَل";
    this.availableTiles = payload.available_tiles || challenge.options || this.targetWord.split('');
    this.placedLetters = [];

    this.create3DEnvironment();
    this.renderDock();
    this.startAnimationLoop();
  }

  clear() {
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
    if (this.cheerAnimId) {
      cancelAnimationFrame(this.cheerAnimId);
      this.cheerAnimId = null;
    }
    this.clearLetterCubes3D();
    if (this.stageGroup) {
      this.scene.remove(this.stageGroup);
      this.stageGroup = null;
    }
    this.mascot = null;
  }

  clearLetterCubes3D() {
    this.letterCubes3D.forEach(c => {
      if (this.stageGroup) this.stageGroup.remove(c.mesh);
    });
    this.letterCubes3D = [];
  }

  /* -------------------------------------------------------------------------
     Procedural 3D Environment (Zero fetch CORS calls)
     ------------------------------------------------------------------------- */
  create3DEnvironment() {
    this.stageGroup = new THREE.Group();

    // 1. Grassy Meadow Island
    const islandGeo = new THREE.CylinderGeometry(5.4, 6.0, 1.0, 32);
    const islandMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e, // Emerald Grass
      roughness: 0.5,
      metalness: 0.05
    });
    const island = new THREE.Mesh(islandGeo, islandMat);
    island.position.y = -0.5;
    island.receiveShadow = true;
    this.stageGroup.add(island);

    // Golden Bevel Rim
    const rimGeo = new THREE.CylinderGeometry(5.5, 5.5, 0.12, 32);
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.3,
      metalness: 0.4
    });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.position.y = 0.01;
    this.stageGroup.add(rim);

    // 2. Animated Procedural Hero Pet Mascot (Cube Fox / Bunny)
    this.mascot = new THREE.Group();
    
    // Body (Warm Orange Cube)
    const bodyGeo = new THREE.BoxGeometry(1.0, 1.0, 1.0);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 0.5;
    body.castShadow = true;
    this.mascot.add(body);

    // White Belly Patch
    const bellyGeo = new THREE.PlaneGeometry(0.65, 0.65);
    const bellyMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const belly = new THREE.Mesh(bellyGeo, bellyMat);
    belly.position.set(0, 0.45, 0.51);
    this.mascot.add(belly);

    // Cute Ears
    const earGeo = new THREE.ConeGeometry(0.25, 0.45, 4);
    const earMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b });
    const earL = new THREE.Mesh(earGeo, earMat);
    earL.position.set(-0.3, 1.15, 0);
    this.mascot.add(earL);

    const earR = new THREE.Mesh(earGeo, earMat);
    earR.position.set(0.3, 1.15, 0);
    this.mascot.add(earR);

    // Eyes
    const eyeGeo = new THREE.SphereGeometry(0.08, 12, 12);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
    eyeL.position.set(-0.2, 0.65, 0.51);
    this.mascot.add(eyeL);

    const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
    eyeR.position.set(0.2, 0.65, 0.51);
    this.mascot.add(eyeR);

    this.mascot.position.set(2.8, 0.0, 0.5);
    this.mascot.rotation.y = -Math.PI / 6;
    this.stageGroup.add(this.mascot);

    // 3. Ambient 3D Cloudlets
    for (let c = 0; c < 3; c++) {
      const cloudGroup = new THREE.Group();
      const cMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
      for (let b = 0; b < 4; b++) {
        const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.4 + Math.random() * 0.3, 12, 12), cMat);
        sphere.position.set(b * 0.4 - 0.6, Math.random() * 0.2, Math.random() * 0.2);
        cloudGroup.add(sphere);
      }
      cloudGroup.position.set(-4 + c * 3.5, 3.2 + (c % 2) * 0.5, -3);
      this.stageGroup.add(cloudGroup);
    }

    this.scene.add(this.stageGroup);
  }

  /* -------------------------------------------------------------------------
     Dynamic CanvasTexture: Generates crisp 3D letter faces offline
     ------------------------------------------------------------------------- */
  createLetterTexture(letter, colorConfig) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    // Fill vibrant background
    ctx.fillStyle = colorConfig.bg;
    ctx.fillRect(0, 0, 256, 256);

    // Inner toy border
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 16;
    ctx.strokeRect(10, 10, 236, 236);

    // Cute face cheeks on letters for Grade 1
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.beginPath();
    ctx.arc(50, 200, 20, 0, Math.PI * 2);
    ctx.arc(206, 200, 20, 0, Math.PI * 2);
    ctx.fill();

    // Letter text
    ctx.fillStyle = colorConfig.text;
    ctx.font = 'bold 128px "Amiri", "Cairo", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, 128, 125);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }

  /* -------------------------------------------------------------------------
     3D Letter Cubes Rendering & Animations
     ------------------------------------------------------------------------- */
  update3DLetterCubes() {
    this.clearLetterCubes3D();
    if (!this.stageGroup) return;

    const count = this.placedLetters.length;
    if (count === 0) return;

    const spacing = 1.4;
    const startX = -((count - 1) * spacing) / 2 - 0.6;

    this.placedLetters.forEach((item, idx) => {
      const col = this.blockColors[idx % this.blockColors.length];
      const texture = this.createLetterTexture(item.letter, col);

      const cubeGeo = new THREE.BoxGeometry(1.15, 1.15, 1.15);
      
      // Face materials (front face has the letter, others have solid color)
      const sideMat = new THREE.MeshStandardMaterial({ color: col.bg, roughness: 0.3 });
      const frontMat = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.3 });

      const materials = [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat];
      const cubeMesh = new THREE.Mesh(cubeGeo, materials);

      cubeMesh.position.set(startX + idx * spacing, 0.58, 0.4);
      cubeMesh.castShadow = true;
      cubeMesh.receiveShadow = true;

      // Spring hop spawn animation
      cubeMesh.scale.set(0.1, 0.1, 0.1);
      const targetScale = 1.0;
      let s = 0.1;
      const spawnHop = () => {
        s += (targetScale - s) * 0.25;
        cubeMesh.scale.set(s, s, s);
        if (Math.abs(targetScale - s) > 0.01) {
          requestAnimationFrame(spawnHop);
        }
      };
      spawnHop();

      this.stageGroup.add(cubeMesh);
      this.letterCubes3D.push({ mesh: cubeMesh, letter: item.letter });
    });
  }

  /* -------------------------------------------------------------------------
     Animation Loop (Idle Mascot Bobbing & Cheer)
     ------------------------------------------------------------------------- */
  startAnimationLoop() {
    const loop = () => {
      if (this.mascot) {
        this.mascot.position.y = 0.0 + Math.sin(Date.now() * 0.005) * 0.08;
      }
      this.animId = requestAnimationFrame(loop);
    };
    loop();
  }

  triggerVictoryCheer() {
    if (this.cheerAnimId) {
      cancelAnimationFrame(this.cheerAnimId);
      this.cheerAnimId = null;
    }
    if (this.mascot) {
      let rot = 0;
      const spin = () => {
        if (!this.mascot) return;
        rot += 0.2;
        this.mascot.rotation.y += 0.2;
        this.mascot.position.y = 0.5 + Math.sin(rot * 2) * 0.4;
        if (rot < Math.PI * 4) {
          this.cheerAnimId = requestAnimationFrame(spin);
        } else {
          this.cheerAnimId = null;
          if (this.mascot) {
            this.mascot.rotation.y = -Math.PI / 6;
            this.mascot.position.y = 0;
          }
        }
      };
      this.cheerAnimId = requestAnimationFrame(spin);
    }
  }

  /* -------------------------------------------------------------------------
     Interactive Dock (Dual Tap-to-Place/Remove & Drag-and-Drop)
     ------------------------------------------------------------------------- */
  renderDock() {
    const dock = document.getElementById('manipulativesDock');
    if (!dock) return;

    const targetChars = this.targetWord.split('');

    dock.innerHTML = `
      <div class="dock-prompt">
        <span>كوّن الكلمة المطلوبة بوضع الحروف في مقابسها الصحيحة:</span>
      </div>

      <!-- Target Drop Sockets (76px x 76px) -->
      <div class="slots-row-container" id="wordSlotsRow">
        ${targetChars.map((_, i) => {
          const placed = this.placedLetters[i];
          return `
            <div class="snap-target-slot ${placed ? 'filled' : ''}" 
                 id="slot_${i}"
                 onclick="window.activeEngine.handleSlotTap(${i})"
                 ondragover="window.activeEngine.handleDragOver(event, this)"
                 ondragleave="window.activeEngine.handleDragLeave(this)"
                 ondrop="window.activeEngine.handleDrop(event, ${i})">
              ${placed ? placed.letter : '_'}
            </div>
          `;
        }).join('')}
      </div>

      <!-- Draggable & Tappable Chunky Tiles (>= 72px x 72px) -->
      <div class="tiles-row-container" id="tilesRow">
        ${this.availableTiles.map((tile, i) => {
          const isPlaced = this.placedLetters.some(p => p.tileIdx === i);
          return `
            <button class="tactile-tile" 
                    id="tile_btn_${i}"
                    ${isPlaced ? 'disabled' : ''}
                    draggable="${!isPlaced}"
                    ondragstart="window.activeEngine.handleDragStart(event, '${tile}', ${i})"
                    onclick="window.activeEngine.handleTileTap('${tile}', ${i})">
              ${tile}
            </button>
          `;
        }).join('')}
      </div>

      <!-- Action Buttons Row -->
      <div class="play-actions-row">
        <button class="btn-check-answer" id="btnCheckAnswer" onclick="window.activeEngine.checkAnswer()">
          <span>✓ تحقق من الإجابة</span>
        </button>
        <button class="btn-retry-action" onclick="window.activeEngine.resetAll()">
          <span>↺ إعادة المحاولة</span>
        </button>
      </div>
    `;
  }

  /* -------------------------------------------------------------------------
     1-Click Tap-to-Place / Tap-to-Remove Handlers (Duolingo Style)
     ------------------------------------------------------------------------- */
  handleTileTap(letter, tileIdx) {
    if (this.placedLetters.length >= this.targetWord.length) {
      if (window.soundSynth) window.soundSynth.playGentleBoing();
      return;
    }

    if (window.soundSynth) window.soundSynth.playPop();

    // Place into next empty slot
    this.placedLetters.push({ letter, tileIdx });
    this.update3DLetterCubes();
    this.renderDock();

    if (window.speechEngine) {
      window.speechEngine.speak(letter, 1.0);
    }
  }

  handleSlotTap(slotIdx) {
    // If slot is filled, tapping it removes the letter and returns it to the tray
    if (slotIdx < this.placedLetters.length) {
      if (window.soundSynth) window.soundSynth.playPop();
      this.placedLetters.splice(slotIdx, 1);
      this.update3DLetterCubes();
      this.renderDock();
    }
  }

  /* -------------------------------------------------------------------------
     Drag-and-Drop Handlers (Mouse & Touchscreen)
     ------------------------------------------------------------------------- */
  handleDragStart(evt, letter, tileIdx) {
    evt.dataTransfer.setData('text/plain', JSON.stringify({ letter, tileIdx }));
    evt.target.classList.add('dragging');
  }

  handleDragOver(evt, slotEl) {
    evt.preventDefault();
    slotEl.classList.add('hover-over');
  }

  handleDragLeave(slotEl) {
    slotEl.classList.remove('hover-over');
  }

  handleDrop(evt, slotIdx) {
    evt.preventDefault();
    const slotEl = document.getElementById(`slot_${slotIdx}`);
    if (slotEl) slotEl.classList.remove('hover-over');

    try {
      const data = JSON.parse(evt.dataTransfer.getData('text/plain'));
      if (data && data.letter) {
        // If not already placed
        if (!this.placedLetters.some(p => p.tileIdx === data.tileIdx)) {
          this.handleTileTap(data.letter, data.tileIdx);
        }
      }
    } catch (e) {
      console.warn("Drop data parse error:", e);
    }
  }

  /* -------------------------------------------------------------------------
     Answer Verification & Immediate Rewarding Feedback
     ------------------------------------------------------------------------- */
  checkAnswer() {
    const currentWord = this.placedLetters.map(p => p.letter).join('');
    
    if (currentWord.length === 0) {
      if (window.soundSynth) window.soundSynth.playGentleBoing();
      alert("اختر الحروف أولاً لتكوين الكلمة!");
      return;
    }

    if (currentWord.length < this.targetWord.length) {
      if (window.soundSynth) window.soundSynth.playGentleBoing();
      alert(`الكلمة لم تكتمل بعد! تحتاج إلى ${this.targetWord.length - currentWord.length} أحرف إضافية.`);
      return;
    }

    const norm = s => s.replace(/[\u064B-\u065F]/g, "").replace(/[أإآ]/g, "ا");
    const isCorrect = (currentWord === this.targetWord) || (norm(currentWord) === norm(this.targetWord));

    if (isCorrect) {
      if (window.soundSynth) window.soundSynth.playFanfare();
      this.triggerVictoryCheer();
      if (this.onSuccess) this.onSuccess();
    } else {
      if (window.soundSynth) window.soundSynth.playGentleBoing();
      // Gentle wobble animation on slots
      const slots = document.querySelectorAll('.snap-target-slot');
      slots.forEach(s => {
        s.style.borderColor = '#ef4444';
        s.style.transform = 'translateX(-6px)';
        setTimeout(() => s.style.transform = 'translateX(6px)', 100);
        setTimeout(() => s.style.transform = 'translateX(0)', 200);
      });
    }
  }

  resetAll() {
    if (window.soundSynth) window.soundSynth.playPop();
    this.placedLetters = [];
    this.update3DLetterCubes();
    this.renderDock();
  }
}

window.AlphablocksEngine = AlphablocksEngine;
