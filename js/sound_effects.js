// EduHeroes Sound Synthesis Engine
// 100% Offline Web Audio API Synthesizer (Zero network required)

class SoundEngine {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.init();
    }

    init() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                this.ctx = new AudioContext();
            }
        } catch (e) {
            console.warn("Web Audio API not supported", e);
        }
    }

    ensureContext() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playTone(freq, type = 'sine', duration = 0.15, gainVal = 0.15) {
        if (!this.enabled || !this.ctx) return;
        this.ensureContext();
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
            gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        } catch (e) {}
    }

    playClick() {
        this.playTone(600, 'sine', 0.08, 0.1);
    }

    playSuccess() {
        if (!this.enabled || !this.ctx) return;
        this.ensureContext();
        const now = this.ctx.currentTime;
        [523.25, 659.25, 783.99, 1046.50].forEach((f, idx) => {
            setTimeout(() => {
                this.playTone(f, 'triangle', 0.2, 0.18);
            }, idx * 80);
        });
    }

    playStarCollect() {
        if (!this.enabled || !this.ctx) return;
        this.ensureContext();
        [880, 1174.66, 1760].forEach((f, idx) => {
            setTimeout(() => {
                this.playTone(f, 'sine', 0.15, 0.2);
            }, idx * 70);
        });
    }

    playError() {
        if (!this.enabled || !this.ctx) return;
        this.ensureContext();
        this.playTone(220, 'sawtooth', 0.2, 0.15);
        setTimeout(() => this.playTone(180, 'sawtooth', 0.25, 0.15), 120);
    }

    playLevelUp() {
        if (!this.enabled || !this.ctx) return;
        this.ensureContext();
        const notes = [440, 554.37, 659.25, 880, 1108.73];
        notes.forEach((f, idx) => {
            setTimeout(() => {
                this.playTone(f, 'triangle', 0.3, 0.2);
            }, idx * 100);
        });
    }

    speak(text, lang = 'ar-EG') {
        // Recorded clips only: the computer's English voice must not read Arabic or pictures.
        if (this.enabled && window.speechEngine) window.speechEngine.speak(text);
        return;
        if (!this.enabled || !('speechSynthesis' in window)) return;
        try {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = lang;
            utterance.rate = 0.9;
            utterance.pitch = 1.1;
            window.speechSynthesis.speak(utterance);
        } catch (e) {
            console.log("SpeechSynthesis error:", e);
        }
    }
}

window.sounds = new SoundEngine();
