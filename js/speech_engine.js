/* ==============================================================================
   EduHeroes — Studio Kids Audio & Speech Engine (Phase 6 Upgraded)
   Pre-generated Neural MP3 Playback (Edge-TTS SalmaNeural / MaisieNeural + Piper)
   Dual Rate: Normal (1.0x) and Turtle Slow (0.65x preservesPitch = true)
   100% Offline Double-Click file:/// Ready with SpeechSynthesis & Chime Fallbacks
   ============================================================================== */

class SpeechEngine {
  constructor() {
    this.audioPlayer = new Audio();
    this.audioPlayer.preservesPitch = true;
    this.synth = window.speechSynthesis || null;
    this.voices = [];
    this.isMuted = (localStorage.getItem('eduheroes_muted') === 'true');
    this.isTurtleMode = false;
    this.currentPlayingBtn = null;

    if (this.synth) {
      this.loadVoices();
      if (typeof this.synth.onvoiceschanged !== 'undefined') {
        this.synth.onvoiceschanged = () => this.loadVoices();
      }
    }

    // Audio Player Event Listeners
    this.audioPlayer.addEventListener('ended', () => this.onPlaybackEnded());
    this.audioPlayer.addEventListener('pause', () => this.onPlaybackEnded());
    this.audioPlayer.addEventListener('error', (e) => {
      console.warn("[SpeechEngine] Local audio play failed, falling back to synthesis:", e);
      this.onPlaybackEnded();
    });
  }

  loadVoices() {
    if (!this.synth) return;
    try {
      this.voices = this.synth.getVoices() || [];
    } catch (e) {
      this.voices = [];
    }
  }

  normalizeText(text) {
    if (!text) return "";
    return text.toString().replace(/\s+/g, ' ').trim();
  }

  getAudioPath(text) {
    if (!window.EDUHEROES_AUDIO_MAP) return null;
    const key = this.normalizeText(text);
    if (window.EDUHEROES_AUDIO_MAP[key]) return window.EDUHEROES_AUDIO_MAP[key];

    // Strip emojis & leading/trailing symbols
    const cleanNoEmoji = key.replace(/^[^\w\s\u0600-\u06FF]+/, '').replace(/[^\w\s\u0600-\u06FF]+$/, '').trim();
    if (cleanNoEmoji && window.EDUHEROES_AUDIO_MAP[cleanNoEmoji]) return window.EDUHEROES_AUDIO_MAP[cleanNoEmoji];

    // Strip tashkeel if Arabic
    const noTashkeel = key.replace(/[\u064B-\u065F\u0670\u0640]/g, '').trim();
    if (noTashkeel && window.EDUHEROES_AUDIO_MAP[noTashkeel]) return window.EDUHEROES_AUDIO_MAP[noTashkeel];

    // Strip both
    const cleanBoth = cleanNoEmoji.replace(/[\u064B-\u065F\u0670\u0640]/g, '').trim();
    if (cleanBoth && window.EDUHEROES_AUDIO_MAP[cleanBoth]) return window.EDUHEROES_AUDIO_MAP[cleanBoth];

    return null;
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
      if (this.synth) {
        this.synth.cancel();
      }
    } catch (e) {}
    this.onPlaybackEnded();
  }

  onPlaybackEnded() {
    if (this.currentPlayingBtn) {
      this.currentPlayingBtn.classList.remove('audio-playing');
      const waveIcon = this.currentPlayingBtn.querySelector('.speaker-wave');
      if (waveIcon) waveIcon.remove();
      this.currentPlayingBtn = null;
    }
  }

  attachWaveEffect(btn) {
    if (!btn) return;
    this.currentPlayingBtn = btn;
    btn.classList.add('audio-playing');
  }

  speak(text, rateOrLang = 1.0, onEnd = null, targetBtn = null) {
    if (this.isMuted || !text) {
      if (onEnd) onEnd();
      return;
    }

    this.stop();
    const rate = typeof rateOrLang === 'number' ? rateOrLang : 1.0;
    const localAudioPath = this.getAudioPath(text);
    // Pictures are for the eyes: without this, a row of three chickens is read "chicken chicken chicken" in English.
    if (!localAudioPath) { text = String(text).replace(/[\p{Extended_Pictographic}\u25A0-\u25FF\uFE0F\u200D\u2066-\u2069]+/gu, ' ').replace(/\s+/g, ' ').trim(); if (!/[\p{L}\p{N}]/u.test(text)) { if (onEnd) onEnd(); return; } }

    if (targetBtn) {
      this.attachWaveEffect(targetBtn);
    }

    // 1. Primary Standard: Local Studio Neural MP3 Asset
    if (localAudioPath) {
      try {
        this.audioPlayer.src = localAudioPath;
        this.audioPlayer.preservesPitch = true;
        this.audioPlayer.playbackRate = rate <= 0.75 ? 0.65 : 1.0;
        
        const playPromise = this.audioPlayer.play();
        if (playPromise !== undefined) {
          playPromise.then(() => {
            if (onEnd) {
              const handler = () => {
                this.audioPlayer.removeEventListener('ended', handler);
                onEnd();
              };
              this.audioPlayer.addEventListener('ended', handler);
            }
          }).catch(err => {
            console.warn("[SpeechEngine] HTML5 Audio play promise rejected, using fallback:", err);
            this.speakSynthesis(text, rate, onEnd);
          });
          return;
        }
      } catch (err) {
        console.warn("[SpeechEngine] Audio playback error:", err);
      }
    }

    // 2. Secondary Fallback: Browser Web Speech API
    this.speakSynthesis(text, rate, onEnd);
  }

  /** The computer's own voice is never used: on most devices here it is English only, and it reads Arabic and pictures as noise.
   *  A sentence either has a recorded clip or stays silent. */
  speakSynthesis(text, rate = 1.0, onEnd = null) { this.onPlaybackEnded(); if (onEnd) onEnd(); }

  speakSynthesisOld(text, rate = 1.0, onEnd = null) {
    if (!this.synth) {
      this.fallbackChime(onEnd);
      return;
    }

    try {
      // Robust dual-language detection (handles punctuation, slashes, brackets, phonics symbols)
      const hasArabic = /[\u0600-\u06FF]/.test(text);
      const hasEnglish = /[a-zA-Z]/.test(text);
      let lang = 'ar-EG';
      if (hasEnglish && !hasArabic) {
        lang = 'en-US';
      } else if (hasEnglish && hasArabic) {
        const arCount = (text.match(/[\u0600-\u06FF]/g) || []).length;
        const enCount = (text.match(/[a-zA-Z]/g) || []).length;
        lang = (arCount >= enCount) ? 'ar-EG' : 'en-US';
      }

      // An English voice reading Arabic is noise. Without an Arabic voice on this device, stay silent.
      if (lang === 'ar-EG' && !(this.synth.getVoices() || []).some((v) => /^ar/i.test(v.lang))) { this.onPlaybackEnded(); if (onEnd) onEnd(); return; }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = rate;
      utterance.pitch = 1.0;

      // Find matching voice
      const targetPrefix = lang.split('-')[0];
      const voice = this.voices.find(v => v.lang.toLowerCase() === lang.toLowerCase()) ||
                    this.voices.find(v => v.lang.toLowerCase().startsWith(targetPrefix)) ||
                    this.voices.find(v => v.default);
      if (voice) utterance.voice = voice;

      utterance.onend = () => {
        this.onPlaybackEnded();
        if (onEnd) onEnd();
      };
      utterance.onerror = () => {
        this.onPlaybackEnded();
        this.fallbackChime(onEnd);
      };

      this.synth.speak(utterance);
    } catch (err) {
      this.onPlaybackEnded();
      this.fallbackChime(onEnd);
    }
  }

  fallbackChime(onEnd = null) {
    if (window.soundSynth) {
      window.soundSynth.playPop();
    }
    if (onEnd) onEnd();
  }

  speakSlow(text, onEnd = null, targetBtn = null) {
    this.speak(text, 0.65, onEnd, targetBtn);
  }
}

// Global Singleton Priming
window.speechEngine = new SpeechEngine();

// Global helper for prompt buttons
window.speakCurrentPrompt = function(rate = 1.0, btn = null) {
  const titleEl = document.getElementById('labChallengeTitle');
  if (titleEl && window.speechEngine) {
    window.speechEngine.speak(titleEl.innerText, rate, null, btn);
  }
};
