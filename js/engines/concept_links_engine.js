/**
 * EduHeroes Game — شبكة الأسباب (concept_links_engine.js)
 * The child connects causes to their effects. Each correct link reveals the
 * "why" in plain words, so understanding comes before any label is learned.
 * Wrong links never cost stars: they suggest a look at the connection instead.
 * Topics: plants and light, water cycle, day and night.
 */
(function (window) {
  'use strict';

  const TOPICS = [
    {
      title: 'النبات والضوء',
      pos: [{x: 14, y: 22}, {x: 42, y: 12}, {x: 70, y: 26}, {x: 30, y: 74}, {x: 74, y: 74}],
      nodes: [
        {label: 'ضوء الشمس', icon: '☀️'},
        {label: 'الورقة تلتقط الضوء', icon: '🍃'},
        {label: 'النبتة تصنع غذاءها', icon: '🍬'},
        {label: 'النبتة تكبر', icon: '🌿'},
        {label: 'أكسجين للهواء', icon: '🫧'}
      ],
      links: [
        {a: 0, b: 1, why: 'الضوء هو اللي الورقة بتلقطه، من غيره ما تقدرش تشتغل.'},
        {a: 1, b: 2, why: 'الورقة بتستخدم الضوء والماء والهواء عشان تصنع غذاء.'},
        {a: 2, b: 3, why: 'الغذاء هو الطاقة اللي بتخلي النبتة تكبر.'},
        {a: 2, b: 4, why: 'وهي بتصنع الغذاء، الورقة بتطلّع أكسجين للهواء.'}
      ]
    },
    {
      title: 'دورة الماء',
      pos: [{x: 16, y: 20}, {x: 46, y: 16}, {x: 76, y: 22}, {x: 46, y: 60}, {x: 16, y: 78}],
      nodes: [
        {label: 'الشمس تسخن الماء', icon: '☀️'},
        {label: 'البخار يطلع للجو', icon: '♨️'},
        {label: 'السحاب يتكون', icon: '☁️'},
        {label: 'المطر ينزل', icon: '🌧️'},
        {label: 'الماء يرجع للنهر', icon: '🏞️'}
      ],
      links: [
        {a: 0, b: 1, why: 'الحرارة بتحول جزء من الماء لبخار يتصاعد.'},
        {a: 1, b: 2, why: 'البخار لما يبرد في الجو بيتجمع ويكوّن السحاب.'},
        {a: 2, b: 3, why: 'قطرات السحاب تكبر وتتقل فتنزل مطر.'},
        {a: 3, b: 4, why: 'المطر بيجري في الأرض والأنهار وبيرجع للبحر والنهر.'}
      ]
    },
    {
      title: 'الليل والنهار',
      pos: [{x: 46, y: 14}, {x: 16, y: 46}, {x: 46, y: 46}, {x: 76, y: 46}, {x: 46, y: 80}],
      nodes: [
        {label: 'الأرض بتلف حول نفسها', icon: '🌍'},
        {label: 'جزء قدام الشمس', icon: '☀️'},
        {label: 'نهار هناك', icon: '🌞'},
        {label: 'جزء تاني في الظل', icon: '🌑'},
        {label: 'ليل هناك', icon: '🌃'}
      ],
      links: [
        {a: 0, b: 1, why: 'لما الأرض تلف، كل جزء بيدخل قدام الشمس وبعدين يخرج منها.'},
        {a: 1, b: 2, why: 'الجزء اللي قدام الشمس بياخد ضوء، فبيكون عنده نهار.'},
        {a: 0, b: 3, why: 'في نفس اللحظة، الجزء التاني بعيد عن الشمس فبيكون في ظل.'},
        {a: 3, b: 4, why: 'الجزء اللي في الظل مش بياخد ضوء، فبيكون عنده ليل.'}
      ]
    }
  ];

  const STYLE_ID = 'cl-style';
  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = `
      .cl-wrap{direction:rtl;font-family:Tahoma,"Segoe UI",Arial,sans-serif;color:#1b1340;background:linear-gradient(160deg,#eef7ff,#f7f2ff);border-radius:24px;padding:16px;position:relative}
      .cl-ladder{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-bottom:8px;font-size:14px;font-weight:bold}
      .cl-ladder span{padding:4px 10px;border-radius:999px;background:#fff;box-shadow:0 2px 0 #0002}
      .cl-ladder span.on{background:#6C5CE7;color:#fff}
      .cl-title{text-align:center;font-size:20px;font-weight:bold;margin:4px 0 8px}
      .cl-board{position:relative;height:clamp(250px,calc(100vh - 300px),380px);border-radius:20px;background:#fff;box-shadow:inset 0 0 0 2px #e6e0ff}
      .cl-board svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
      .cl-node{position:absolute;transform:translate(-50%,-50%);width:118px;min-height:78px;border:none;border-radius:20px;background:#fff;box-shadow:0 6px 0 #0002,0 0 0 2px #d9d2ff;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:6px;font-size:14px;font-weight:bold;color:#1b1340;transition:transform .15s,box-shadow .2s;font-family:inherit}
      .cl-node:hover{transform:translate(-50%,-52%)}
      .cl-node .ic{font-size:28px}
      .cl-node.sel{box-shadow:0 6px 0 #0002,0 0 0 3px #00B894,0 0 18px #00e5a0}
      .cl-node.done{background:linear-gradient(#e8fff6,#c9f7e4);box-shadow:0 6px 0 #00B89455,0 0 0 2px #00B894}
      .cl-line{stroke:#00B894;stroke-width:4;stroke-linecap:round;stroke-dasharray:200;stroke-dashoffset:200;animation:cl-draw .7s forwards}
      @keyframes cl-draw{to{stroke-dashoffset:0}}
      .cl-msg{margin-top:10px;min-height:56px;background:#fff;border-radius:18px;padding:10px 14px;font-size:15px;line-height:1.6;text-align:center;font-weight:bold;box-shadow:0 4px 0 #0001}
      .cl-btns{display:flex;gap:8px;margin-top:10px;justify-content:center}
      .cl-btn{border:none;border-radius:16px;padding:10px 16px;font-weight:bold;font-size:14px;font-family:inherit;cursor:pointer;background:#FFD54F;color:#1b1340;box-shadow:0 4px 0 #b07c00}
      .cl-btn:disabled{opacity:.45;cursor:default}
      .cl-btn.alt{background:#fff;box-shadow:0 4px 0 #0002}
    `;
    document.head.appendChild(s);
  }

  class ConceptLinksEngine {
    constructor(options = {}) {
      this.container = options.container;
      this.question = options.question || {};
      this.onComplete = options.onComplete || (() => {});
      this.onPlayAudio = options.onPlayAudio || (() => {});
      this.mistakes = 0;
      this.hintsUsed = 0;
      this.topicIdx = 0;
      this.found = [];
      this.sel = null;
      this.finished = false;
    }

    init() {
      if (!this.container) return;
      ensureStyle();
      this.wrap = document.createElement('div');
      this.wrap.className = 'cl-wrap';
      this.container.innerHTML = '';
      this.container.appendChild(this.wrap);
      this.startTopic();
    }

    /** Where a card stands. On a narrow phone the wide drawing would put cards on top of each other, so they stand in two columns. */
    spot(i) { const pos = this.topic.pos; if (innerWidth >= 620) return pos[i]; const order = pos.map((_, k) => k).sort((a, b) => pos[a].y - pos[b].y || pos[b].x - pos[a].x); return [{ x: 76, y: 14 }, { x: 24, y: 20 }, { x: 76, y: 50 }, { x: 24, y: 56 }, { x: 50, y: 86 }][order.indexOf(i)] || pos[i]; }

    startTopic() {
      clearTimeout(this.litTimer);
      const t = TOPICS[this.topicIdx];
      this.found = [];
      this.sel = null;
      this.topic = t;
      this.wrap.innerHTML = '';

      const ladder = document.createElement('div');
      ladder.className = 'cl-ladder';
      ['لاحظ', 'اربط', 'افهم السبب'].forEach((txt, i) => {
        const sp = document.createElement('span');
        sp.textContent = txt;
        if (i === 1) sp.className = 'on';
        ladder.appendChild(sp);
      });

      const title = document.createElement('div');
      title.className = 'cl-title';
      title.textContent = t.title + ' (' + (this.topicIdx + 1) + '/' + TOPICS.length + ')';

      this.board = document.createElement('div');
      this.board.className = 'cl-board';
      this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      this.svg.setAttribute('viewBox', '0 0 100 100');
      this.svg.setAttribute('preserveAspectRatio', 'none');
      this.board.appendChild(this.svg);

      this.nodeEls = t.nodes.map((n, i) => {
        const b = document.createElement('button');
        b.className = 'cl-node';
        b.style.left = this.spot(i).x + '%';
        b.style.top = this.spot(i).y + '%';
        const ic = document.createElement('span');
        ic.className = 'ic';
        ic.textContent = n.icon;
        const lb = document.createElement('span');
        lb.textContent = n.label;
        b.appendChild(ic);
        b.appendChild(lb);
        b.addEventListener('click', () => this.tapNode(i));
        this.board.appendChild(b);
        return b;
      });

      this.msg = document.createElement('div');
      this.msg.className = 'cl-msg';
      this.msg.setAttribute('aria-live', 'polite');
      this.msg.textContent = 'المس السبب، وبعدين النتيجة.';

      const btns = document.createElement('div');
      btns.className = 'cl-btns';
      this.hintBtn = document.createElement('button');
      this.hintBtn.className = 'cl-btn alt';
      this.hintBtn.textContent = '💡 تلميح';
      this.hintBtn.addEventListener('click', () => this.hint());
      btns.appendChild(this.hintBtn);

      this.wrap.appendChild(ladder);
      this.wrap.appendChild(title);
      this.wrap.appendChild(this.board);
      this.wrap.appendChild(this.msg);
      this.wrap.appendChild(btns);
    }

    tapNode(i) {
      if (this.finished) return;
      if (this.sel === null) {
        this.sel = i;
        this.nodeEls[i].classList.add('sel');
        return;
      }
      if (this.sel === i) {
        this.clearSel();
        return;
      }
      const a = this.sel, b = i;
      this.clearSel();
      const link = this.topic.links.find(l =>
        l.a === a && l.b === b);
      const back = !link && this.topic.links.some(l => l.a === b && l.b === a);
      const already = this.found.includes(link);
      if (link && !already) {
        this.acceptLink(link);
      } else if (already) {
        this.setMsg('الربط ده موجود أصلاً. جرّب ربط جديد.');
      } else if (back) {
        this.setMsg('قريب جداً! المكانين صح، بس ابدأ بالسبب، وبعده اللي بيحصل بسببه.');
      } else {
        this.mistakes++;
        this.setMsg('مش الربط الصح. فكّر: مين اللي بيسبب التاني؟ وجرّب تاني.');
      }
    }

    acceptLink(link) {
      this.found.push(link);
      const A = this.spot(link.a), B = this.spot(link.b);
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', A.x); line.setAttribute('y1', A.y);
      line.setAttribute('x2', B.x); line.setAttribute('y2', B.y);
      line.setAttribute('class', 'cl-line');
      line.setAttribute('vector-effect', 'non-scaling-stroke');
      this.svg.appendChild(line);
      this.nodeEls[link.a].classList.add('done');
      this.nodeEls[link.b].classList.add('done');
      this.setMsg('صح! ' + link.why);

      if (this.found.length === this.topic.links.length) {
        setTimeout(() => this.nextTopic(), 1800);
      }
    }

    nextTopic() {
      this.topicIdx++;
      if (this.topicIdx >= TOPICS.length) {
        this.finish();
      } else {
        this.startTopic();
      }
    }

    hint() {
      if (this.finished) return;
      const next = this.topic.links.find(l => !this.found.includes(l));
      if (!next) return;
      this.hintsUsed++;
      this.nodeEls[next.a].classList.add('sel');
      this.nodeEls[next.b].classList.add('sel');
      this.setMsg('التلميح: الاتنين المنوّرين مربوطين. مين السبب؟ اضغطه الأول.');
      clearTimeout(this.litTimer); this.litTimer = setTimeout(() => {
        if (this.finished) return;
        this.nodeEls[next.a].classList.remove('sel');
        this.nodeEls[next.b].classList.remove('sel');
      }, 6000);
    }

    clearSel() {
      if (this.sel !== null) this.nodeEls[this.sel].classList.remove('sel');
      this.sel = null;
    }

    setMsg(t) {
      if (this.msg) this.msg.textContent = t;
    }

    finish() {
      if (this.finished) return;
      this.finished = true;
      this.setMsg('ممتاز! ربطت كل الأسباب بنتايجها. كده فهمت العلاقات، مش بس الكلمات.');
      setTimeout(() => this.onComplete({success: true, correct: true, gameId: 'concept_links'}), 1200);
    }

    destroy() {
      this.finished = true;
      if (this.container) this.container.innerHTML = '';
      this.wrap = null;
    }
  }

  if (window.GameRouter) window.GameRouter.registerEngine('concept_links', ConceptLinksEngine);
  window.ConceptLinksEngine = ConceptLinksEngine;
})(window);
