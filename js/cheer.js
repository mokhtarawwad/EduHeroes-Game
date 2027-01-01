/**
 * Praise in ten steps. The first right answer gets a small kind word; the words, the badge and its stars grow with the level and with every right answer in this visit.
 * The step never goes down after a mistake, and an answer that needed another try is praised for trying again. The words suit boys and girls.
 */
(function (window) {
  'use strict';
  const AR = [['صح كده!', 'شطارة!', 'تمام!'], ['برافو!', 'حلو قوي!', 'جميل!'], ['برافو عليك!', 'شغل حلو!', 'كمّل كده!'], ['الله عليك!', 'شطارة كبيرة!', 'دماغ شغّالة!'], ['ممتاز!', 'تركيز عالي!', 'تفكير جميل!'],
    ['رائع!', 'إجابة أبطال!', 'تقدّم كبير!'], ['مدهش!', 'مستوى عالي قوي!', 'ده شغل نجوم!'], ['عبقرية!', 'ولا أصعب سؤال يقف قدامك!', 'بطولة بجد!'], ['إنجاز رائع!', 'حاجة تفرّح القلب!', 'تفكير عباقرة!'], ['إنجاز رائع ومبهر!', 'أسطورة يا بطل!', 'وصلت للقمة!']];
  const EN = [['Yes!', 'Right!'], ['Good!', 'Nice!'], ['Well done!', 'Good job!'], ['Very good!', 'Clever!'], ['Great!', 'Good thinking!'], ['Excellent!', 'Super!'], ['Amazing!', 'Wow!'], ['Brilliant!', 'Star work!'], ['Fantastic!', 'Outstanding!'], ['You are a champion!', 'A true legend!']];
  const FR = [['Oui !', 'C\'est ça !'], ['Bien !', 'Joli !'], ['Très bien !', 'Bravo !'], ['Bravo à toi !', 'Continue !'], ['Super !', 'Génial !'], ['Excellent !', 'Formidable !'], ['Magnifique !', 'Incroyable !'], ['Fantastique !', 'Quel talent !'], ['Extraordinaire !', 'Une étoile !'], ['Un vrai champion !', 'C\'est magique !']];
  const AGAIN = { ar: ['وصلت لها! المحاولة شطارة.', 'أيوه كده! ما وقفتش.', 'دلوقتي عرفتها!'], en: ['You got it! Trying again is clever.', 'Yes! You did not give up.'], fr: ['Oui ! Tu as réussi.', 'Voilà, c\'est ça !'] };
  const TINT = ['#3b82c4', '#2f9e6b', '#17915a', '#0f8f8a', '#6d5bd0', '#8b45c9', '#c2418f', '#d9480f', '#c2560a', '#a16207']; const LISTS = { ar: AR, en: EN, fr: FR };
  let n = 0; let was = ''; let at = -1e9; let now = null; let el; let timer;
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches; const pick = (l) => { const f = l.filter((x) => x !== was); return (was = f[Math.floor(Math.random() * f.length)]); };
  const css = `.cheer{position:fixed;z-index:9000;left:50%;top:clamp(64px,13vh,130px);transform:translateX(-50%);pointer-events:none;display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 26px;border-radius:22px;background:var(--c);color:#fff;border:4px solid #fff;box-shadow:0 8px 0 rgba(0,0,0,.18);font-weight:800;text-align:center;line-height:1.25;max-width:90vw;font-size:calc(22px + var(--n)*2px)}.cheer[hidden]{display:none}.cheer i{font-style:normal;font-size:.62em;letter-spacing:2px;color:#ffe27a}.cheer.r9{background:linear-gradient(90deg,#b45309,#c026d3,#4338ca)}@media (prefers-reduced-motion:no-preference){.cheer.go{animation:cheer .45s cubic-bezier(.2,1.5,.4,1)}@keyframes cheer{from{transform:translateX(-50%) scale(.5);opacity:0}}}`;
  const Cheer = window.Cheer = {
    STEPS: AR, get rank() { return now ? now.rank : 0; },
    /** One right answer. level: how hard it is now. first: right at the first try. Calls close together are the same answer. */
    word({ level = 1, first = true, lang = 'ar' } = {}) {
      const t = performance.now(); if (now && t - at < 2800) return now; at = t; if (first) n++; const rank = Math.max(1, Math.min(10, Math.floor(level || 1) + Math.floor(Math.max(0, n - 1) / 2))); const k = LISTS[lang] ? lang : 'ar';
      return (now = { rank, first, lang: k, text: pick(first ? LISTS[k][rank - 1] : AGAIN[k]), stars: first ? '★'.repeat(Math.ceil(rank / 2)) : '★', tint: TINT[first ? rank - 1 : 0] });
    },
    /** The same, shown as a badge over the game for a moment. It never takes a tap. */
    show(o = {}) {
      const fresh = !(now && performance.now() - at < 2800); const w = this.word(o); if (!fresh) return w; if (!el) { const s = document.createElement('style'); s.textContent = css; document.head.append(s); el = document.createElement('div'); el.setAttribute('role', 'status'); document.body.append(el); }
      el.className = `cheer r${w.first ? w.rank - 1 : 0}`; el.dir = w.lang === 'ar' ? 'rtl' : 'ltr'; el.lang = w.lang; el.style.setProperty('--c', w.tint); el.style.setProperty('--n', w.first ? w.rank : 1); el.innerHTML = `<span>${w.text}</span><i aria-hidden="true">${w.stars}</i>`; el.hidden = false; if (!calm()) { void el.offsetWidth; el.classList.add('go'); } clearTimeout(timer); timer = setTimeout(() => { el.hidden = true; }, 1300 + w.rank * 60); return w;
    }
  };
})(window);
