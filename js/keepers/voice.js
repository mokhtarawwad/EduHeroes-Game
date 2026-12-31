/** Nile Keepers: recorded Egyptian Arabic voice. It speaks only when the child asks (🔊), plus a short cheer after a right answer.
 *  Clips are made ahead of time by tools/build_game_voice.py, so the game itself never goes online.
 *  A sentence without a clip stays silent: the computer's English voice must never try to read Arabic. */
(function () {
  const CHEERS = ['برافو!', 'ممتاز!', 'جميل جداً!', 'كمّل كده!', 'الله! إجابة صح.'];
  const player = new Audio(); let run = 0; let last = -1;
  const muted = () => localStorage.getItem('eduheroes_muted') === 'true';
  const clean = (t) => String(t).replace(/[\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim();
  const path = (t) => (window.arabicQuiet && window.arabicQuiet(t) ? undefined : (window.EDUHEROES_AUDIO_MAP || {})[clean(t)]);
  const one = (src) => new Promise((ok) => { player.onended = player.onerror = () => ok(); player.src = src; player.play().catch(() => ok()); });
  const Voice = window.KeepersVoice = {
    CHEERS, path,
    async say(...texts) { if (muted()) return; const me = ++run; player.pause(); for (const t of texts.flat()) { const src = path(t); if (src && me === run) await one(src); } },
    cheer() { let i; do { i = Math.floor(Math.random() * CHEERS.length); } while (i === last); last = i; return this.say(CHEERS[i]); },
    stop() { run++; player.pause(); }
  };
})();
