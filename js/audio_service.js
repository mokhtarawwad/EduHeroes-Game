/* ==============================================================================
   EduHeroes — Unified Audio Service & Multi-Child Voice Cloning Studio (Phase 7)
   Connects to local/remote FastAPI REST Server (http://localhost:8008)
   Multi-Model (SILMA, OmniVoice, Habibi-TTS)
   3 Dedicated Multi-Child Slots (Child 1, Child 2, Child 3)
   8-Sentence Bilingual Teleprompter with Tone Analysis & Hands-Free VAD
   Dual-Language Reference Routing (Arabic / English)
   Zero-Disruption Fallback to window.speechEngine & 1,508 Local Offline MP3s
   ============================================================================== */

const BILINGUAL_CALIBRATION_DECK = [
  {
    id: "ar_excited",
    lang: "ar",
    category: "excited",
    tone: "نبرة حماسية ومرتفعة (Excited / High Tone)",
    emoji: "🌟",
    text: "مرحباً! أنا بطل التعليم، ومستعد لمغامرة جديدة وممتعة!",
    tip: "اجعل الطفل يقرأ بحماس وسعادة وابتسامة واضحة"
  },
  {
    id: "ar_calm",
    lang: "ar",
    category: "calm",
    tone: "نبرة هادئة وحكائية (Calm Storytelling)",
    emoji: "📖",
    text: "في صباحٍ جميل، سار الثعلب الصغير بجوار نهر النيل الهادئ.",
    tip: "قراءة هادئة ومريحة وكأنها حكاية قبل النوم"
  },
  {
    id: "ar_question",
    lang: "ar",
    category: "question",
    tone: "نبرة استفهامية وفضول (Rising Intonation)",
    emoji: "❓",
    text: "هل يمكنك مساعدتي في حل هذا اللغز العجيب وفتح البوابة؟",
    tip: "رفع نبرة الصوت في نهاية السؤال مع إظهار الفضول"
  },
  {
    id: "ar_phonics",
    lang: "ar",
    category: "phonics",
    tone: "نبرة بطيئة ومخارج واضحة (Clear Phonics)",
    emoji: "🔤",
    text: "أحسنت يا صديقي! واحد، اثنان، ثلاثة، هيا نكمل الرحلة معاً.",
    tip: "قراءة متأنية مع وضوح تام لكل حرف ورقم"
  },
  {
    id: "en_excited",
    lang: "en",
    category: "excited",
    tone: "Cheerful English Explorer (High Tone)",
    emoji: "🎉",
    text: "Hello! I am an EduHeroes explorer, ready to solve fun puzzles!",
    tip: "Read energetically with a big friendly smile"
  },
  {
    id: "en_calm",
    lang: "en",
    category: "calm",
    tone: "Gentle Storytelling Narrative",
    emoji: "🌅",
    text: "The bright blue sky shines over the green hills and golden pyramids.",
    tip: "Read calmly and smoothly like a bedtime adventure"
  },
  {
    id: "en_question",
    lang: "en",
    category: "question",
    tone: "Curious Question & Rising Pitch",
    emoji: "🔍",
    text: "Can you find the missing letter and balance the magic scale?",
    tip: "Raise your pitch at the end with genuine curiosity"
  },
  {
    id: "en_phonics",
    lang: "en",
    category: "phonics",
    tone: "Clear Phonics & Counting Articulation",
    emoji: "🏆",
    text: "Awesome job! One, two, three, let's jump to the next adventure!",
    tip: "Pronounce each word and number distinctly"
  }
];

class AudioService {
  constructor() {
    this.serverUrl = localStorage.getItem('eduheroes_tts_api') || 'http://localhost:8008';
    this.model = localStorage.getItem('eduheroes_tts_model') || 'silma';
    this.mode = localStorage.getItem('eduheroes_tts_mode') || 'ai_child';
    this.voiceId = localStorage.getItem('eduheroes_tts_voice') || 'boy_cheerful';
    this.emotion = localStorage.getItem('eduheroes_tts_emotion') || 'neutral';
    
    this.serverAvailable = false;
    this.audioPlayer = new Audio();
    this.audioPlayer.preservesPitch = true;
    this.isMuted = (localStorage.getItem('eduheroes_muted') === 'true');

    // Multi-Child Slots & Guided Calibration State
    this.calibrationSentences = BILINGUAL_CALIBRATION_DECK;
    this.activeSlotId = 'child_1';
    this.activeChildNumber = 1;
    this.currentSentenceIdx = 0;
    this.recordedSentenceBlobs = [];
    this.childProfiles = [];

    // Tone Coverage Tracker
    this.toneCoverage = {
      ar_excited: 0,
      ar_calm: 0,
      ar_question: 0,
      en_excited: 0,
      en_calm: 0,
      en_question: 0
    };

    // Audio recording & visualizer
    this.mediaRecorder = null;
    this.audioStream = null;
    this.audioContext = null;
    this.analyser = null;
    this.animFrameId = null;
    this.isRecording = false;

    // Voice Activity Detection (VAD)
    this.vadSpeechDetected = false;
    this.vadSilenceTimer = null;

    this.checkServerHealth();
  }

  async checkServerHealth() {
    // The voice server is only looked for at home, never from a public website.
    if (!/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\])|\.local$/.test(window.location.hostname || '')) { this.updateServerBadge(false); return; }
    try {
      const res = await fetch(`${this.serverUrl}/`, { method: 'GET', signal: AbortSignal.timeout(1500) });
      if (res.ok) {
        this.serverAvailable = true;
        this.updateServerBadge(true);
        await this.fetchProfiles();
      } else {
        this.serverAvailable = false;
        this.updateServerBadge(false);
      }
    } catch (e) {
      this.serverAvailable = false;
      this.updateServerBadge(false);
    }
  }

  updateServerBadge(isOnline) {
    const badge = document.getElementById('ttsServerStatusBadge');
    if (badge) {
      if (isOnline) {
        badge.innerHTML = '🟢 خادم الذكاء الاصطناعي متصل (Port 8008)';
        badge.className = 'tts-status-badge online';
      } else {
        badge.innerHTML = '🟡 وضع أوفلاين (محرك الأصوات المحلي والذاكرة المدمجة)';
        badge.className = 'tts-status-badge offline';
      }
    }
  }

  async fetchProfiles() {
    if (!this.serverAvailable) return;
    try {
      const res = await fetch(`${this.serverUrl}/api/tts/profiles`);
      if (res.ok) {
        this.childProfiles = await res.json();
        this.renderChildProfilesList();
      }
    } catch (e) {
      console.warn("[AudioService] Failed to fetch profiles:", e);
    }
  }

  setVoiceConfig(model, mode, voiceId, emotion = 'neutral') {
    this.model = model || this.model;
    this.mode = mode || this.mode;
    this.voiceId = voiceId || this.voiceId;
    this.emotion = emotion || this.emotion;

    localStorage.setItem('eduheroes_tts_model', this.model);
    localStorage.setItem('eduheroes_tts_mode', this.mode);
    localStorage.setItem('eduheroes_tts_voice', this.voiceId);
    localStorage.setItem('eduheroes_tts_emotion', this.emotion);
    console.log(`[AudioService] Voice config: ${this.model} | ${this.mode} | ${this.voiceId}`);
  }

  setMute(muted) {
    this.isMuted = !!muted;
    if (this.isMuted) {
      this.stop();
    }
  }

  stop() {
    try {
      if (this.audioPlayer) {
        this.audioPlayer.pause();
        this.audioPlayer.currentTime = 0;
      }
    } catch (e) {}
    if (window.speechEngine && typeof window.speechEngine.stop === 'function') {
      window.speechEngine.stop();
    }
  }

  async speak(text, optionsOrRate = 1.0, onEnd = null, targetBtn = null) {
    if (this.isMuted || !text) {
      if (onEnd) onEnd();
      return;
    }
    const rate = (typeof optionsOrRate === 'object' && optionsOrRate.speed)
      ? optionsOrRate.speed
      : (typeof optionsOrRate === 'number' ? optionsOrRate : 1.0);

    const isArabic = /[\u0600-\u06FF]/.test(text);
    const lang = isArabic ? 'ar' : 'en';

    if (targetBtn && window.speechEngine) {
      window.speechEngine.attachWaveEffect(targetBtn);
    }

    // Recorded clips come first, and pictures are never sent to be read aloud.
    if (window.speechEngine && window.speechEngine.getAudioPath && window.speechEngine.getAudioPath(text)) { window.speechEngine.speak(text, rate, onEnd, targetBtn); return; }
    text = String(text).replace(/[\p{Extended_Pictographic}\u25A0-\u25FF\uFE0F\u200D]+/gu, ' ').trim(); if (!/[\p{L}\p{N}]/u.test(text)) { if (onEnd) onEnd(); return; }

    // 1. Try unified REST Engine if server is online
    if (this.serverAvailable) {
      try {
        const payload = {
          text: text,
          lang: lang,
          model: this.model,
          mode: this.mode,
          voice_id: this.voiceId,
          emotion: this.emotion,
          speed: rate
        };

        const res = await fetch(`${this.serverUrl}/api/tts/generate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(4500)
        });

        if (res.ok) {
          const data = await res.json();
          if (data.audio_url) {
            const fullUrl = `${this.serverUrl}${data.audio_url}`;
            this.audioPlayer.src = fullUrl;
            this.audioPlayer.preservesPitch = true;
            this.audioPlayer.playbackRate = rate <= 0.75 ? 0.65 : 1.0;

            if (onEnd) {
              const handler = () => {
                this.audioPlayer.removeEventListener('ended', handler);
                if (window.speechEngine) window.speechEngine.onPlaybackEnded();
                onEnd();
              };
              this.audioPlayer.addEventListener('ended', handler);
            }

            await this.audioPlayer.play();
            return;
          }
        }
      } catch (err) {
        console.warn("[AudioService] REST call failed, falling back to offline audio:", err);
      }
    }

    // 2. Seamless Rock-Solid Fallback to Local Audio Assets & SpeechEngine
    if (window.speechEngine) {
      window.speechEngine.speak(text, rate, onEnd, targetBtn);
    }
  }

  // --- Guided Calibration Recording Flow with VAD ---
  async startCalibrationRecording(onLevelUpdate, onTick, onSentenceDone, onError) {
    if (this.isRecording) return;
    try {
      this.audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.audioContext = new AudioCtx();
      const source = this.audioContext.createMediaStreamSource(this.audioStream);
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;
      source.connect(this.analyser);

      const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
      this.vadSpeechDetected = false;
      let silenceStart = null;

      const updateVolume = () => {
        if (!this.isRecording) return;
        this.analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
        const avg = sum / dataArray.length;
        const normalized = Math.min(100, Math.round((avg / 128) * 100));

        if (onLevelUpdate) onLevelUpdate(normalized);

        // Simple VAD logic
        if (normalized > 18) {
          this.vadSpeechDetected = true;
          silenceStart = null;
        } else if (this.vadSpeechDetected) {
          if (!silenceStart) {
            silenceStart = Date.now();
          } else if (Date.now() - silenceStart > 1400) {
            // Detected ~1.4 seconds of silence after speech -> Auto advance!
            console.log("[AudioService] VAD auto-detected sentence completion.");
            this.stopCalibrationRecording();
            return;
          }
        }

        this.animFrameId = requestAnimationFrame(updateVolume);
      };

      const chunks = [];
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : 'audio/ogg';
      this.mediaRecorder = new MediaRecorder(this.audioStream, { mimeType });

      this.mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      this.mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: mimeType });
        this.cleanUpAudioStreams();
        if (onSentenceDone) onSentenceDone(blob);
      };

      this.mediaRecorder.start();
      this.isRecording = true;
      updateVolume();

      // Countdown timer for sentence reading (12 seconds max per sentence)
      let timeLeft = 12;
      if (onTick) onTick(timeLeft);
      this.sentenceTimer = setInterval(() => {
        timeLeft--;
        if (onTick) onTick(timeLeft);
        if (timeLeft <= 0) {
          clearInterval(this.sentenceTimer);
          this.stopCalibrationRecording();
        }
      }, 1000);
    } catch (err) {
      console.error("[AudioService] Mic error:", err);
      this.cleanUpAudioStreams();
      if (onError) onError(err);
    }
  }

  stopCalibrationRecording() {
    if (this.sentenceTimer) clearInterval(this.sentenceTimer);
    if (this.mediaRecorder && this.isRecording) {
      this.mediaRecorder.stop();
      this.isRecording = false;
    }
  }

  cleanUpAudioStreams() {
    if (this.animFrameId) cancelAnimationFrame(this.animFrameId);
    if (this.audioStream) {
      this.audioStream.getTracks().forEach(t => t.stop());
      this.audioStream = null;
    }
    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.audioContext.close();
      this.audioContext = null;
    }
  }

  async sendSingleTake(slotId, sentenceId, blob) {
    if (!this.serverAvailable) return { status: 'offline', is_valid: true };

    const formData = new FormData();
    formData.append('slot_id', slotId);
    formData.append('sentence_id', sentenceId);
    formData.append('file', blob, `${sentenceId}.webm`);

    try {
      const res = await fetch(`${this.serverUrl}/api/tts/clone-session/add-take`, {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn("[AudioService] Failed to send take:", e);
    }
    return { status: 'fallback', is_valid: true };
  }

  async finalizeCalibrationSession(slotId, childName) {
    if (!this.serverAvailable) {
      return { status: 'offline', child_name: childName };
    }

    const formData = new FormData();
    formData.append('slot_id', slotId);
    formData.append('child_name', childName || `صوت الطفل`);

    const res = await fetch(`${this.serverUrl}/api/tts/clone-session/finalize`, {
      method: 'POST',
      body: formData
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "فشل اعتماد جلسة المعايرة الصوتية");
    }

    const data = await res.json();
    this.setVoiceConfig(this.model, 'cloned', slotId);
    await this.fetchProfiles();
    return data;
  }

  async uploadDirectFiles(slotId, childName, fileList, language = 'bilingual') {
    if (!fileList || fileList.length === 0) {
      throw new Error("يرجى اختيار ملف صوتي واحد على الأقل.");
    }

    const formData = new FormData();
    formData.append('slot_id', slotId);
    formData.append('child_name', childName || `صوت الطفل`);
    formData.append('language', language);

    for (let i = 0; i < fileList.length; i++) {
      formData.append('files', fileList[i], fileList[i].name);
    }

    const res = await fetch(`${this.serverUrl}/api/tts/clone-voice`, {
      method: 'POST',
      body: formData
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "فشل معالجة الملفات الصوتية");
    }

    const data = await res.json();
    this.setVoiceConfig(this.model, 'cloned', slotId);
    await this.fetchProfiles();
    return data;
  }

  async resetSlot(slotId) {
    try {
      const res = await fetch(`${this.serverUrl}/api/tts/profiles/${slotId}`, { method: 'DELETE' });
      if (res.ok) {
        if (this.voiceId === slotId) {
          this.setVoiceConfig(this.model, 'ai_child', 'boy_cheerful');
        }
        await this.fetchProfiles();
        return true;
      }
    } catch (e) {
      console.error("[AudioService] Failed to reset slot:", e);
    }
    return false;
  }

  renderChildProfilesList() {
    const container = document.getElementById('savedChildProfilesContainer');
    if (!container) return;

    if (this.childProfiles.length === 0) {
      container.innerHTML = '<p class="text-sm text-slate-500 text-center p-3">لم يتم تسجيل أصوات أطفال بعد. اختر طفل 1 أو 2 وابدأ التسجيل!</p>';
      return;
    }

    container.innerHTML = this.childProfiles.map(p => {
      const isRegistered = p.is_registered;
      const isActive = (this.mode === 'cloned' && this.voiceId === p.slot_id);
      const coverage = p.coverage_percentage || 0;

      return `
        <div class="saved-child-card p-3 rounded-xl border ${isActive ? 'border-sky-500 bg-sky-50' : 'border-slate-200 bg-white'} shadow-sm flex items-center justify-between mb-2">
          <div class="flex items-center gap-3">
            <span class="text-2xl">${p.child_number === 1 ? '🧒' : p.child_number === 2 ? '👧' : '👶'}</span>
            <div>
              <div class="font-bold text-slate-800 text-sm flex items-center gap-2">
                <span>${p.child_name || p.slot_id}</span>
                <span class="text-xs px-2 py-0.5 rounded-full font-semibold ${isRegistered ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-slate-100 text-slate-600'}">
                  ${p.status_label || (isRegistered ? 'جاهز' : 'غير مسجل')}
                </span>
              </div>
              <div class="text-xs text-slate-500 mt-0.5">
                ${isRegistered ? `⏳ ${p.duration_seconds}s • تغطية النبرات: ${coverage}%` : 'بانتظار التسجيل أو الرفع'}
              </div>
            </div>
          </div>

          <div class="flex items-center gap-1.5">
            ${isRegistered ? `
              <button class="px-2.5 py-1 text-xs font-bold rounded-lg border ${isActive ? 'bg-sky-600 text-white border-sky-700' : 'bg-white text-slate-700 border-slate-300'}" onclick="window.selectChildVoice('${p.slot_id}')">
                ${isActive ? '✅ الراوي' : 'تفعيل'}
              </button>
              <button class="p-1.5 text-xs bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700" onclick="window.previewChildVoice('${p.slot_id}', '${p.child_name}')" title="استمع لعينة الصوت">
                🔊
              </button>
            ` : `
              <span class="text-xs font-semibold text-slate-400">متاح للتسجيل</span>
            `}
            <button class="p-1.5 text-xs bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg" onclick="window.deleteChildVoice('${p.slot_id}')" title="إعادة تعيين / حذف">
              🗑️
            </button>
          </div>
        </div>
      `;
    }).join('');
  }
}

window.AudioService = AudioService;
window.audioService = new AudioService();

window.speakCurrentPrompt = function(rate = 1.0, btn = null) {
  const titleEl = document.getElementById('labChallengeTitle');
  if (titleEl && window.audioService) {
    window.audioService.speak(titleEl.innerText, rate, null, btn);
  }
};
