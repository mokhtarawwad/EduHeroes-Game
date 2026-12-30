/**
 * EduHeroes shared UI helpers (ui_utils.js): text escaping, language check, shuffle,
 * and the question header used by the games.
 */
(function (window) {
  'use strict';
  const MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  const EduUI = {
    /** Makes question text safe to place inside HTML and attributes. */
    esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, (c) => MAP[c]); },

    isEnglish(q) { return !!q && String(q.subject || '').toLowerCase() === 'english'; },

    shuffle(list) {
      const a = [...list];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },

    /** Up to `max` shuffled options that always include the right answer. */
    pickOptions(question, max = 4) {
      const answer = String(question.targetAnswer || '').trim();
      const others = (question.optionsPool || []).map((o) => String(o).trim()).filter((o) => o && o !== answer);
      return EduUI.shuffle([answer, ...EduUI.shuffle([...new Set(others)]).slice(0, max - 1)]);
    },

    header(question, icon, title, sub, audioId) {
      const en = EduUI.isEnglish(question);
      const e = EduUI.esc;
      return `
        <div class="anthropic-card w-full max-w-3xl p-4 flex items-center justify-between gap-4 mb-2" style="flex-shrink:0;">
          <div class="flex items-center gap-3">
            <span class="text-3xl">${icon}</span>
            <div>
              <h3 class="text-xl md:text-2xl font-bold text-slate-900 leading-snug game-question-title">${e(title)}</h3>
              <p class="text-sm font-semibold text-sky-800">${e(sub)}</p>
            </div>
          </div>
          ${window.EduVisual ? window.EduVisual.draw(question) : ''}
          <button id="${audioId}" class="btn-tactile btn-blue flex items-center gap-2" type="button">
            <span>🔊</span> <span>${en ? 'Listen' : 'استمع'}</span>
          </button>
        </div>`;
    }
  };

  window.EduUI = EduUI;
})(window);
