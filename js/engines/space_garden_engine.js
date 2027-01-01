/**
 * EduHeroes Game — حديقة الفضاء (space_garden_engine.js)
 * Hosts the Space Garden journey (games/space_garden/index.html) inside the
 * game area. The garden runs in its own frame so its styles never clash with
 * the app. When the child finishes the journey, the frame posts a message and
 * this engine reports completion to the GameRouter like any other game.
 */
(function (window) {
  'use strict';

  class SpaceGardenEngine {
    constructor(options = {}) {
      this.container = options.container;
      this.question = options.question || {};
      this.onComplete = options.onComplete || (() => {});
      this.onPlayAudio = options.onPlayAudio || (() => {});
      this.mistakes = 0;
      this.hintsUsed = 0;
      this.iframe = null;
      this.finished = false;
      this._onMessage = this._onMessage.bind(this);
    }

    init() {
      if (!this.container) return;
      this.container.innerHTML = '';
      this.iframe = document.createElement('iframe');
      this.iframe.src = 'games/space_garden/index.html';
      this.iframe.title = 'حديقة الفضاء';
      this.iframe.setAttribute('loading', 'eager');
      this.iframe.style.cssText = 'width:100%;height:70vh;border:0;border-radius:24px;background:transparent;display:block;';
      this.container.appendChild(this.iframe);
      window.addEventListener('message', this._onMessage);
      // The garden takes exactly the room that is left on the screen, so nothing of it hides below.
      this._fit = () => { if (!this.iframe) return; const top = this.iframe.getBoundingClientRect().top + window.scrollY; this.iframe.style.height = `${Math.max(300, Math.floor(window.innerHeight - top - 16))}px`; };
      this._fit(); window.addEventListener('resize', this._fit); this._timer = setInterval(this._fit, 600);
    }

    _onMessage(event) {
      if (!this.iframe || event.source !== this.iframe.contentWindow) return;
      const data = event.data || {};
      if (data.type !== 'space-garden-complete' || this.finished) return;
      this.finished = true;
      this.onComplete({ success: true, correct: true, stars: Number(data.stars) || 0, gameId: 'space_garden' });
    }

    destroy() {
      window.removeEventListener('message', this._onMessage); window.removeEventListener('resize', this._fit); clearInterval(this._timer);
      this.iframe = null;
      if (this.container) this.container.innerHTML = '';
    }
  }

  if (window.GameRouter) window.GameRouter.registerEngine('space_garden', SpaceGardenEngine);
  window.SpaceGardenEngine = SpaceGardenEngine;
})(window);
