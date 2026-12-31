/**
 * One switch for spoken Arabic in the whole game. The family asked to stop it until the voice is good (2026-12-31).
 * To bring it back: set ARABIC_VOICE to true. The clips stay in assets/audio, nothing was deleted. English and French are not touched.
 */
(function () {
  const ARABIC_VOICE = false;
  const french = /francais\.html/.test(location.pathname);
  /** True when this text would be spoken in Arabic and spoken Arabic is off. An English sentence that quotes one Arabic word still plays. */
  window.arabicQuiet = (text) => {
    if (ARABIC_VOICE) return false; const t = String(text || ''); const ar = (t.match(/[\u0621-\u064A\u0660-\u0669]/g) || []).length; const la = (t.match(/[A-Za-z\u00C0-\u024F]/g) || []).length;
    return ar ? ar >= la || /^[^A-Za-z\u00C0-\u024F]*[\u0621-\u064A]/.test(t) : !la && !french; // numbers and signs alone are read in Arabic, except on the French page
  };
  if (ARABIC_VOICE) return;
  // A listen button that would stay silent is not shown. English questions sit inside a left-to-right box and keep theirs.
  const ids = ['Quest', 'Seesaw', 'Balloon', 'Puzzle', 'Matching', 'Memory', 'Runner'].map((n) => `#btn${n}Audio`).join(', ');
  const style = document.createElement('style'); const inArabic = `:is(${ids}, #btnWordAudioNormal, #btnWordAudioSlow, [onclick*="speakPrompt"]):not([dir="ltr"] *)`;
  style.textContent = `${inArabic}${french ? '' : ', [data-say]:not([dir="ltr"] *), [data-read], #ask[dir="rtl"] ~ #again'} { display: none !important; }`; document.head.appendChild(style);
})();
