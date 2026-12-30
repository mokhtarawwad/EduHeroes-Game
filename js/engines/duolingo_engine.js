/* ==============================================================================
   EduHeroes — Duolingo-Style Interactive Language Quest Engine
   Word Bank Tile Assembly, Acoustic Listen-and-Tap, 5-Hearts & Streak System
   ============================================================================== */

class DuolingoEngine {
  constructor(canvasContainer, scene, camera, renderer) {
    this.container = canvasContainer;
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.onSuccess = null;

    this.hearts = 5;
    this.maxHearts = 5;
    this.streak = parseInt(localStorage.getItem('eduheroes_duo_streak') || '3');
    this.assembledWords = [];
    this.targetSentence = "";
    this.availableWordTiles = [];
  }

  loadChallenge(challenge) {
    this.clear();
    this.challenge = challenge;
    const payload = challenge.interactive_payload || {};
    this.assembledWords = [];
    this.targetSentence = payload.target_sentence || challenge.correct_answer || "";

    // 3D Scene setup
    this.createDuoQuestStage();
    this.renderDock(challenge);

    // If it's a listen_tap challenge, auto-play speech prompt
    if (challenge.mechanic_type.includes('listen_tap') && payload.audio_term) {
      setTimeout(() => {
        if (window.speechEngine) {
          window.speechEngine.speak(payload.audio_term, payload.tts_lang || 'en-GB');
        }
      }, 500);
    }
  }

  clear() {
    if (this.questGroup) {
      this.scene.remove(this.questGroup);
      this.questGroup = null;
    }
  }

  createDuoQuestStage() {
    this.questGroup = new THREE.Group();

    // Stylized Meadow Island Pedestal
    const baseGeo = new THREE.CylinderGeometry(5.2, 5.8, 0.8, 32);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      roughness: 0.4,
      metalness: 0.05
    });
    const pedestal = new THREE.Mesh(baseGeo, baseMat);
    pedestal.position.y = -0.4;
    pedestal.receiveShadow = true;
    this.questGroup.add(pedestal);

    // Glowing Skill-Path Golden Ring
    const ringGeo = new THREE.TorusGeometry(3.6, 0.12, 16, 64);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.05;
    this.questGroup.add(ring);

    // 3D Duo Mascot Floating Token (Procedural Golden Star-Crown)
    const mascotGroup = new THREE.Group();
    const bodyGeo = new THREE.SphereGeometry(1.0, 24, 24);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.2,
      metalness: 0.3
    });
    const mascot = new THREE.Mesh(bodyGeo, bodyMat);
    mascot.position.y = 1.4;
    mascot.castShadow = true;
    mascotGroup.add(mascot);

    // Mascot Eyes
    const eyeGeo = new THREE.SphereGeometry(0.2, 16, 16);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
    eyeL.position.set(-0.35, 1.55, 0.85);
    mascotGroup.add(eyeL);

    const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
    eyeR.position.set(0.35, 1.55, 0.85);
    mascotGroup.add(eyeR);

    // Pupil
    const pupilGeo = new THREE.SphereGeometry(0.1, 16, 16);
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x06110a });
    const pL = new THREE.Mesh(pupilGeo, pupilMat);
    pL.position.set(-0.35, 1.55, 1.0);
    mascotGroup.add(pL);
    const pR = new THREE.Mesh(pupilGeo, pupilMat);
    pR.position.set(0.35, 1.55, 1.0);
    mascotGroup.add(pR);

    // Mascot Beak / Crown
    const crownGeo = new THREE.ConeGeometry(0.35, 0.5, 4);
    const crownMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.6 });
    const crown = new THREE.Mesh(crownGeo, crownMat);
    crown.position.set(0, 1.35, 0.95);
    crown.rotation.x = Math.PI / 2;
    mascotGroup.add(crown);

    this.questGroup.add(mascotGroup);
    this.mascot = mascotGroup;

    this.scene.add(this.questGroup);
  }

  renderDock(challenge) {
    const dock = document.getElementById('manipulativesDock');
    if (!dock) return;

    const payload = challenge.interactive_payload || {};
    const isListenTap = challenge.mechanic_type.includes('listen_tap');
    const wordTiles = payload.word_tiles || challenge.options || [];

    const isEnglish = (challenge.subject === 'english') || 
                      (challenge.subject_id === 'english') || 
                      wordTiles.some(w => /[a-zA-Z]{2,}/.test(w)) || 
                      /[a-zA-Z]{3,}/.test(challenge.prompt || '');
    this.isEnglishMode = isEnglish;

    // Hearts UI string
    const heartsDisplay = '❤️'.repeat(this.hearts) + '🖤'.repeat(this.maxHearts - this.hearts);

    if (isListenTap) {
      // Listen & Tap Template
      dock.innerHTML = `
        <div class="duo-dock-container" dir="${isEnglish ? 'ltr' : 'rtl'}">
          <div class="duo-header-status">
            <span class="duo-hearts">${heartsDisplay}</span>
            <span class="duo-streak">🔥 ${isEnglish ? `${this.streak} day streak` : `${this.streak} أيام متواصلة`}</span>
          </div>
          <div class="duo-speech-row">
            <button class="btn-duo-audio" onclick="window.activeEngine.replayAudio()">
              ${isEnglish ? '🔊 Listen' : '🔊 استمع للنطق'}
            </button>
            <button class="btn-duo-turtle" onclick="window.activeEngine.toggleTurtleAudio()">
              ${isEnglish ? '🐢 Slow (Turtle Mode)' : '🐢 نطق بطيء (Turtle Mode)'}
            </button>
          </div>
          <div class="dock-prompt" style="margin-top: 10px;">
            <span>${challenge.prompt}</span>
          </div>
          <div class="duo-options-grid" style="margin-top: 14px; display: flex; justify-content: center; gap: 12px; flex-wrap: wrap;">
            ${challenge.options.map(opt => `
              <button class="tactile-tile duo-tile" onclick="window.activeEngine.selectListenOption('${opt}')">
                ${opt}
              </button>
            `).join('')}
          </div>
        </div>
      `;
    } else {
      // Word Bank Tap Template
      dock.innerHTML = `
        <div class="duo-dock-container" dir="${isEnglish ? 'ltr' : 'rtl'}">
          <div class="duo-header-status">
            <span class="duo-hearts">${heartsDisplay}</span>
            <span class="duo-streak">🔥 ${isEnglish ? `${this.streak} day streak` : `${this.streak} أيام متواصلة`}</span>
          </div>
          <div class="dock-prompt" style="margin-top: 8px;">
            <span>${challenge.prompt}</span>
          </div>
          <div class="duo-assembly-area" id="duoAssemblyArea" dir="${isEnglish ? 'ltr' : 'rtl'}" style="min-height: 52px; background: rgba(0,0,0,0.3); border: 2px dashed #1f3b2b; border-radius: 12px; padding: 8px 12px; margin: 12px auto; max-width: 650px; display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; align-items: center;">
            <span style="color: #64748b; font-size: 13px;" id="assemblyPlaceholder">${isEnglish ? 'Tap the words in order to form the sentence...' : 'انقر على الكلمات بالترتيب لتكوين الجملة...'}</span>
          </div>
          <div class="duo-word-bank" id="duoWordBank" dir="${isEnglish ? 'ltr' : 'rtl'}" style="display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-top: 10px;">
            ${wordTiles.map((w, idx) => `
              <button class="tactile-tile duo-word-pill" id="duo_word_${idx}" onclick="window.activeEngine.tapWordTile('${w}', this)">
                ${w}
              </button>
            `).join('')}
          </div>
          <div style="margin-top: 14px; display: flex; justify-content: center; gap: 12px;">
            <button class="btn-primary" onclick="window.activeEngine.checkSentence()">
              ${isEnglish ? '✓ Check Sentence' : '✓ تحقق من الجملة'}
            </button>
            <button class="btn-secondary" onclick="window.activeEngine.resetAssembly()">
              ${isEnglish ? '↺ Clear' : '↺ مسح'}
            </button>
          </div>
        </div>
      `;
    }
  }

  tapWordTile(word, btn) {
    window.soundSynth.playPop();
    this.assembledWords.push(word);
    btn.disabled = true;
    btn.style.opacity = '0.3';

    if (window.speechEngine) {
      const lang = this.isEnglishMode ? 'en-US' : 'ar-SA';
      window.speechEngine.speak(word, lang, 1.0);
    }

    this.updateAssemblyView();
  }

  updateAssemblyView() {
    const area = document.getElementById('duoAssemblyArea');
    if (!area) return;

    if (this.assembledWords.length === 0) {
      const ph = this.isEnglishMode ? 'Tap the words in order to form the sentence...' : 'انقر على الكلمات بالترتيب لتكوين الجملة...';
      area.innerHTML = `<span style="color: #64748b; font-size: 13px;" id="assemblyPlaceholder">${ph}</span>`;
      return;
    }

    area.innerHTML = this.assembledWords.map((w, idx) => `
      <span class="duo-assembled-pill" style="background: #10b981; color: #fff; padding: 6px 14px; border-radius: 18px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;" onclick="window.activeEngine.removeAssembledWord(${idx})">
        ${w} <small style="opacity: 0.7;">✕</small>
      </span>
    `).join('');
  }

  removeAssembledWord(idx) {
    window.soundSynth.playPop();
    const removedWord = this.assembledWords.splice(idx, 1)[0];
    
    // Re-enable matching button in bank
    const pills = document.querySelectorAll('.duo-word-pill');
    for (let p of pills) {
      if (p.innerText.trim() === removedWord && p.disabled) {
        p.disabled = false;
        p.style.opacity = '1';
        break;
      }
    }

    this.updateAssemblyView();
  }

  resetAssembly() {
    window.soundSynth.playPop();
    this.assembledWords = [];
    this.updateAssemblyView();
    const pills = document.querySelectorAll('.duo-word-pill');
    pills.forEach(p => {
      p.disabled = false;
      p.style.opacity = '1';
    });
  }

  checkSentence() {
    const constructed = this.assembledWords.join(' ').trim();
    const target = this.targetSentence.trim();

    if (constructed.toLowerCase() === target.toLowerCase()) {
      window.soundSynth.playFanfare();
      this.streak += 1;
      localStorage.setItem('eduheroes_duo_streak', this.streak);

      // Mascot spin animation
      if (this.mascot) {
        let angle = 0;
        const spin = () => {
          if (!this.mascot) return;
          angle += 0.2;
          this.mascot.rotation.y = angle;
          if (angle < Math.PI * 2) {
            requestAnimationFrame(spin);
          } else if (this.mascot) {
            this.mascot.rotation.y = 0;
          }
        };
        spin();
      }

      if (this.onSuccess) this.onSuccess();
    } else {
      this.handleMistake();
    }
  }

  selectListenOption(opt) {
    if (opt === this.challenge.correct_answer) {
      window.soundSynth.playChime();
      this.streak += 1;
      localStorage.setItem('eduheroes_duo_streak', this.streak);
      if (this.onSuccess) this.onSuccess();
    } else {
      this.handleMistake();
    }
  }

  handleMistake() {
    window.soundSynth.playGentleBoing();
    this.hearts = Math.max(0, this.hearts - 1);
    this.renderDock(this.challenge);

    if (this.hearts === 0) {
      alert("لقد نفدت القلوب! استرح قليلاً أو راجع تلميحات خان التدريجية ثم حاول مجدداً.");
      this.hearts = 5;
      this.renderDock(this.challenge);
    }
  }

  replayAudio() {
    const payload = this.challenge.interactive_payload || {};
    if (window.speechEngine && payload.audio_term) {
      window.speechEngine.speak(payload.audio_term, payload.tts_lang || 'en-GB');
    }
  }

  toggleTurtleAudio() {
    const payload = this.challenge.interactive_payload || {};
    if (window.speechEngine && payload.audio_term) {
      const isTurtle = window.speechEngine.toggleTurtleMode();
      window.speechEngine.speak(payload.audio_term, payload.tts_lang || 'en-GB');
      window.speechEngine.toggleTurtleMode(); // toggle back
    }
  }
}

window.DuolingoEngine = DuolingoEngine;
