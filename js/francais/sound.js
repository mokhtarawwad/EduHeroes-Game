/** Voice and music. Recorded clips come first; then a French voice of the device, if it has one. English must never read French. Songs are played by the browser itself. */
(function () {
  const player = new Audio(); let run = 0; let ctx = null; let told = false;
  const muted = () => { try { return localStorage.getItem('eduheroes_muted') === 'true'; } catch (e) { return false; } };
  const clean = (t) => String(t).replace(/[\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim();
  const clip = (t) => (window.EDUHEROES_AUDIO_MAP || {})[clean(t)];
  const voice = (lang) => (window.speechSynthesis ? speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith(lang)) : null);
  if (window.speechSynthesis) speechSynthesis.getVoices();
  const audio = () => { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (ctx.state === 'suspended') ctx.resume(); return ctx; };
  function note(freq, at, len, type = 'triangle', vol = .18) { const c = audio(); if (!c || muted()) return; const o = c.createOscillator(); const g = c.createGain(); o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + .02); g.gain.exponentialRampToValueAtTime(0.0001, at + len); o.connect(g).connect(c.destination); o.start(at); o.stop(at + len + .05); }
  const SCALE = [0, 0, 2, 4, 5, 7, 9, 11, 12]; const hz = (d, base = 60) => 440 * 2 ** ((base + SCALE[d] - 69) / 12);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const Snd = window.FrSound = {
    muted, wait,
    /** Speaks one text and waits for the end. Returns false when no fitting voice exists. */
    async say(text, slow) {
      if (muted() || !text || (window.arabicQuiet && window.arabicQuiet(text))) return true; const me = ++run; player.pause(); if (window.speechSynthesis) speechSynthesis.cancel(); const src = clip(text);
      if (src) { await new Promise((ok) => { player.onended = player.onerror = () => ok(); player.onpause = () => { if (me !== run) ok(); }; player.src = src; player.playbackRate = slow ? .72 : 1; player.play().catch(ok); }); return true; }
      const lang = /[\u0621-\u064A]/.test(text) ? 'ar' : 'fr'; const v = voice(lang);
      if (!v) { if (lang === 'fr' && !told) { told = true; window.dispatchEvent(new CustomEvent('fr-novoice')); } return false; }
      await new Promise((ok) => { const u = new SpeechSynthesisUtterance(clean(text)); u.voice = v; u.lang = v.lang; u.rate = slow ? .55 : .85; u.onend = u.onerror = () => ok(); speechSynthesis.speak(u); setTimeout(ok, 1500 + text.length * (slow ? 220 : 130)); }); return true;
    },
    stop() { run++; player.pause(); if (window.speechSynthesis) speechSynthesis.cancel(); },
    good() { const c = audio(); if (c) [5, 8].forEach((d, i) => note(hz(d, 67), c.currentTime + i * .1, .22)); },
    soft() { const c = audio(); if (c) note(hz(2, 55), c.currentTime, .2, 'sine', .1); },
    win() { const c = audio(); if (c) [1, 3, 5, 8].forEach((d, i) => note(hz(d, 67), c.currentTime + i * .13, .3)); },
    tap() { const c = audio(); if (c) note(hz(5, 67), c.currentTime, .07, 'sine', .08); },
    /** Plays one song line. onNote(i) follows the melody, so the child can sing along. */
    async line(mel, onNote, alive) { const c = audio(); const beat = .36; if (c) { const t = c.currentTime + .06; mel.forEach((d, i) => { note(hz(d), t + i * beat, beat * .95, 'triangle', .22); if (i % 2 === 0) note(hz([1, 5, 4, 5][(i / 2) % 4], 48), t + i * beat, beat * 1.6, 'sine', .14); note(5200, t + i * beat + beat / 2, .03, 'square', .012); }); } for (let i = 0; i < mel.length; i++) { if (!alive()) return; onNote(i); await wait(beat * 1000); } }
  };
})();
