/**
 * Adventure map: the lessons of one subject as a trip down the Nile, from Aswan (bottom) to Alexandria (top).
 * Every lesson is open: the class may be anywhere in the book. The next one is only highlighted.
 * Progress stays on this device and only ever grows.
 */
(function () {
  const KEY = 'eduheroes_map';
  const ROW = 168; const GATE = 130;
  const PLACES = [
    { name: 'أسوان', en: 'Aswan', ground: '#fde3a7', edge: '#f2c877', decor: ['palm', 'rock', 'house'] },
    { name: 'إدفو', en: 'Edfu', ground: '#fbd49b', edge: '#eeb86d', decor: ['temple', 'palm', 'rock'] },
    { name: 'الأقصر', en: 'Luxor', ground: '#ffe0b8', edge: '#f1bf83', decor: ['column', 'temple', 'palm'] },
    { name: 'سوهاج', en: 'Sohag', ground: '#d9f0b4', edge: '#b4d983', decor: ['cotton', 'house', 'palm'] },
    { name: 'المنيا', en: 'Minya', ground: '#c8ecc0', edge: '#9bd392', decor: ['house', 'cotton', 'palm'] },
    { name: 'بني سويف', en: 'Beni Suef', ground: '#e6efb0', edge: '#c8d67c', decor: ['cotton', 'palm', 'house'] },
    { name: 'الجيزة', en: 'Giza', ground: '#ffe6a8', edge: '#f3cb6c', decor: ['pyramid', 'palm', 'pyramid'] },
    { name: 'القاهرة', en: 'Cairo', ground: '#cfe8ff', edge: '#a3cdf2', decor: ['tower', 'house', 'palm'] },
    { name: 'المنصورة', en: 'Mansoura', ground: '#c4eed0', edge: '#92d6a6', decor: ['cotton', 'house', 'palm'] },
    { name: 'الإسكندرية', en: 'Alexandria', ground: '#c9f1f7', edge: '#93d8e4', decor: ['lighthouse', 'palm', 'house'] }
  ];
  const ART = {
    palm: '<path d="M47 96q6-34 3-54h7q5 26 0 54z" fill="#9a6233"/><path d="M53 44Q30 20 10 36q24-4 43 8Q36 34 24 58q14-14 29-14 15 0 29 14Q70 34 53 44q19-12 43-8Q76 20 53 44 52 20 40 12q6 14 13 32Q60 26 68 12 54 20 53 44z" fill="#2f9e58"/>',
    rock: '<path d="M8 92q4-30 26-32 8-24 30-14 26 6 28 46z" fill="#b9886a"/><path d="M34 60q10 6 8 32M64 46q-4 20 6 46" stroke="#96694d" stroke-width="3" fill="none"/>',
    temple: '<path d="M8 92L16 34h26l6 58zM52 92l6-58h26l8 58z" fill="#d9a05b"/><path d="M12 34h34v-8H12zM54 34h34v-8H54z" fill="#b97b38"/><path d="M42 92V56h16v36z" fill="#6b4423"/><circle cx="29" cy="54" r="6" fill="#0284c7"/><circle cx="71" cy="54" r="6" fill="#0284c7"/>',
    column: '<path d="M14 92V30h16v62zM42 92V30h16v62zM70 92V30h16v62z" fill="#e0ac6a"/><path d="M8 30h84V18H8z" fill="#c08542"/><path d="M14 46h16M42 46h16M70 46h16M14 70h16M42 70h16M70 70h16" stroke="#e11d48" stroke-width="4"/>',
    pyramid: '<path d="M4 92L52 14l44 78z" fill="#edb64d"/><path d="M52 14l44 78H64z" fill="#cf9330"/><path d="M52 14L42 30l10 5 9-4z" fill="#fff4d6"/>',
    house: '<path d="M14 92V46h72v46z" fill="#f9f3e3"/><path d="M22 46q28-34 56 0z" fill="#e58a4b"/><path d="M42 92V68q8-10 16 0v24z" fill="#0369a1"/><circle cx="28" cy="62" r="5" fill="#0284c7"/><circle cx="72" cy="62" r="5" fill="#0284c7"/>',
    cotton: '<path d="M20 94q2-20 6-34M50 94V50M80 94q-2-20-6-34" stroke="#3f8f4b" stroke-width="5" fill="none"/><g fill="#fff" stroke="#d5dde8" stroke-width="2"><circle cx="22" cy="52" r="11"/><circle cx="33" cy="56" r="9"/><circle cx="46" cy="42" r="12"/><circle cx="57" cy="46" r="10"/><circle cx="70" cy="54" r="11"/><circle cx="81" cy="57" r="9"/></g>',
    tower: '<path d="M43 94l4-62h8l4 62z" fill="#e9b384"/><path d="M38 34q13-20 26 0l-4 8H42z" fill="#c97a45"/><path d="M51 22V4" stroke="#7c4a21" stroke-width="3"/><path d="M32 94h38v-8H32z" fill="#b45309"/>',
    lighthouse: '<path d="M30 94l6-32h28l6 32zM38 62l4-26h16l4 26z" fill="#fff" stroke="#cbd5e1" stroke-width="2"/><path d="M42 36V22h16v14z" fill="#fbbf24"/><path d="M38 22L50 8l12 14z" fill="#e11d48"/><path d="M36 74h28M40 50h20" stroke="#e11d48" stroke-width="6"/>'
  };
  /** Capes: a fixed, visible price in finished lessons. Nothing random, nothing lost. */
  const CAPES = [
    { color: '#e11d48', at: 0, name: 'أحمر البداية' }, { color: '#0284c7', at: 2, name: 'أزرق النيل' },
    { color: '#16a34a', at: 5, name: 'أخضر الدلتا' }, { color: '#f59e0b', at: 9, name: 'ذهب الفراعنة' },
    { color: '#7c3aed', at: 14, name: 'بنفسج الغروب' }, { color: '#0d9488', at: 20, name: 'فيروز البحر الأحمر' },
    { color: '#db2777', at: 30, name: 'وردي الفجر' }, { color: '#1e293b', at: 45, name: 'ليل الصحراء' }
  ];
  const esc = (s) => window.EduUI.esc(s);

  class AdventureMap {
    constructor() {
      try { this.data = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { this.data = {}; }
      this.data.done = this.data.done || {};
    }

    /** Two open tabs must not erase each other's progress: keep the best of both before writing. */
    save() {
      let old = {}; try { old = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { /* start clean */ }
      for (const [k, v] of Object.entries(old.done || {})) this.data.done[k] = Math.max(v, this.data.done[k] || 0);
      if (old.big) this.data.big = { ...old.big, ...this.data.big };
      localStorage.setItem(KEY, JSON.stringify(this.data));
    }
    count() { return Object.keys(this.data.done).filter((k) => !k.startsWith('BOSS|')).length; }
    cape() { return this.data.cape || CAPES[0].color; }

    /** Keeps the best result. Returns a cape if this lesson just opened one. */
    finish(key, firstTry, total) {
      const stars = firstTry >= total * 0.8 ? 3 : firstTry >= total * 0.5 ? 2 : 1;
      const before = this.count();
      this.data.done[key] = Math.max(this.data.done[key] || 0, stars);
      this.data.last = key;
      this.save();
      const now = this.count();
      return { stars, cape: CAPES.find((c) => c.at > before && c.at <= now) || null };
    }

    close() {
      if (this.el) { this.el.remove(); this.el = null; }
      document.body.classList.remove('map-open');
    }

    open() {
      const app = window.eduHeroesApp;
      const en = app.selectedSubject === 'english';
      const units = window.QuestionDB.getCurriculumTree({ grade: app.selectedGrade, term: app.selectedTerm, subject: app.selectedSubject });
      if (!units.length) return false;
      this.close();
      const stops = units.flatMap((u) => u.lessons.map((l) => l.lessonKey));
      const lastAt = stops.indexOf(this.data.last);
      const nextKey = stops.slice(lastAt + 1).concat(stops).find((k) => !this.data.done[k]) || stops[0];
      const done = stops.filter((k) => this.data.done[k]).length;
      const T = en
        ? { title: 'Your trip on the Nile', done: `${done} of ${stops.length} stops`, capes: 'Capes', mix: 'Surprise round', back: 'Subjects', boss: 'Big challenge', go: 'Go' }
        : { title: 'رحلتك على النيل', done: `${done} من ${stops.length} محطة`, capes: 'العباءات', mix: 'جولة مفاجآت', back: 'المواد', boss: 'التحدي الكبير', go: 'هنا' };

      const el = document.createElement('section');
      el.id = 'adventureMap';
      el.dir = en ? 'ltr' : 'rtl';
      el.setAttribute('aria-label', T.title);
      let n = 0;
      el.innerHTML = `
        <header class="map-bar">
          <button type="button" data-act="back">${T.back}</button>
          <div class="map-score"><strong>${T.title}</strong><span>${T.done}</span><i><b style="width:${stops.length ? done / stops.length * 100 : 0}%"></b></i></div>
          <button type="button" data-act="mix">🎁 ${T.mix}</button>
          <button type="button" data-act="capes">🦸 ${T.capes}</button>
        </header>
        <div class="map-scroll"><div class="map-lands">
          ${units.map((u, ui) => this.region(u, ui, units.length, T, en, nextKey, () => ++n)).join('')}
        </div></div>
        <div class="map-capes" hidden></div>`;
      document.body.appendChild(el);
      document.body.classList.add('map-open');
      this.el = el;
      el.onclick = (e) => this.click(e, units);
      // The river is sized by the screen: about five stations show at once. Names keep a readable size.
      const fit = () => { if (el.isConnected) el.style.setProperty('--z', Math.max(0.66, Math.min(1, innerHeight / 1050)).toFixed(3)); };
      fit(); if (this.fit) removeEventListener('resize', this.fit); this.fit = fit; addEventListener('resize', fit);
      const here = el.querySelector('.stop.next');
      if (here) {
        here.scrollIntoView({ block: 'center' });
        here.focus({ preventScroll: true });
      }
      return true;
    }

    region(unit, ui, total, T, en, nextKey, number) {
      // Spread the units over the whole river, so the last one is always Alexandria.
      const pi = total === 1 ? 0 : Math.round(ui * (PLACES.length - 1) / (total - 1));
      const place = PLACES[pi];
      const stops = unit.lessons.map((l) => ({ key: l.lessonKey, title: l.lessonTitle }));
      if (stops.length >= 3) stops.push({ key: `BOSS|${unit.unitTitle}`, title: T.boss, boss: true });
      const H = GATE + stops.length * ROW + 40;
      const pts = stops.map((s, i) => ({ x: 50 + 25 * Math.sin((i + 1) * 1.35 + ui), y: H - GATE - (i + 0.5) * ROW }));
      const all = [{ x: 50, y: H }, ...pts, { x: 50, y: 0 }];
      const d = all.map((p, i) => {
        if (!i) return `M${p.x} ${p.y}`;
        const mid = (all[i - 1].y + p.y) / 2;
        return `C${all[i - 1].x} ${mid} ${p.x} ${mid} ${p.x} ${p.y}`;
      }).join('');
      const title = unit.unitTitle.replace(/\s*\(ليس في كتاب الوزارة\)/, '');
      return `
        <section class="land" style="height:${H}px;--ground:${place.ground};--edge:${place.edge}">
          <svg class="river" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true">
            <path d="${d}" class="bank"/><path d="${d}" class="water"/><path d="${d}" class="shine"/>
          </svg>
          ${pts.map((p, i) => `<svg class="decor" viewBox="0 0 100 100" aria-hidden="true" style="top:${p.y - 62}px;left:calc(50% + ${(((p.x > 50 ? p.x - 48 : p.x + 48) - 50) / 100).toFixed(3)} * min(100%, 860px))">${ART[place.decor[i % place.decor.length]]}</svg>`).join('')}
          <h2 class="gate"><small>${en ? place.en : place.name}</small>${esc(title)}</h2>
          ${stops.map((s, i) => {
            const stars = this.data.done[s.key] || 0;
            const next = s.key === nextKey;
            const face = s.boss ? '🏆' : number();
            return `<button type="button" class="stop${stars ? ' done' : ''}${next ? ' next' : ''}${s.boss ? ' boss' : ''}" data-key="${esc(s.key)}" style="top:${pts[i].y}px;left:calc(50% + ${((pts[i].x - 50) / 100).toFixed(3)} * min(100%, 860px))">
              ${next ? `<span class="hero${pts[i].x > 50 ? ' left' : ''}">${window.GameFX.hero(this.cape())}</span>` : ''}
              <span class="disc">${face}</span>
              ${stars ? `<span class="stars" aria-label="${stars}/3">${'★'.repeat(stars)}<em>${'★'.repeat(3 - stars)}</em></span>` : ''}
              <span class="name">${esc(s.title)}</span>
            </button>`;
          }).join('')}
        </section>`;
    }

    click(e, units) {
      const app = window.eduHeroesApp;
      const act = e.target.closest('[data-act]');
      const stop = e.target.closest('.stop');
      const cape = e.target.closest('[data-cape]');
      if (cape) {
        this.data.cape = cape.dataset.cape; this.save();
        window.GameFX.setCape(this.cape());
        this.open(); return;
      }
      if (act) {
        const what = act.dataset.act;
        if (what === 'back') { this.close(); app.showWizardStep(3); }
        if (what === 'mix') { this.close(); app.activeLessonKey = null; app.loadActiveSubjectQuestions(); }
        if (what === 'capes') this.capes();
        if (what === 'closeCapes') this.el.querySelector('.map-capes').hidden = true;
        return;
      }
      if (!stop) return;
      const key = stop.dataset.key; try { sessionStorage.setItem('eduheroes_from', 'lessons'); } catch (e) { /* private mode */ }
      if (window.soundSynth) window.soundSynth.playPop();
      // Grade 4 science is one long journey: the Forest of Secrets.
      if (app.selectedSubject === 'science' && app.selectedGrade === 'G4' && !key.startsWith('BOSS|')) { location.href = `forest.html?lesson=${encodeURIComponent(key)}`; return; }
      // Every other subject is played as one full game: Nile Keepers.
      const code = { mathematics: 'MA', arabic: 'AR', english: 'EN', science: 'SCI', social_studies: 'SOC', religion: 'REL' }[app.selectedSubject]; const mod = `${app.selectedGrade}_${code}_${app.selectedTerm}`; const pack = (window.LESSON_PACK || {})[mod];
      if (pack && !(mod.startsWith('G4_SCI')) && (key.startsWith('BOSS|') || pack.lessons.some((l) => l.id === key))) { location.href = `keepers.html?m=${mod}&lesson=${encodeURIComponent(key)}`; return; }
      if (key.startsWith('BOSS|')) {
        const unit = units.find((u) => `BOSS|${u.unitTitle}` === key);
        this.close(); app.startUnitChallenge(unit, key); return;
      }
      const lesson = units.flatMap((u) => u.lessons).find((l) => l.lessonKey === key);
      this.close();
      app.selectLesson(key, app.selectedGrade, app.selectedTerm, app.selectedSubject, encodeURIComponent(lesson.lessonTitle));
    }

    capes() {
      const en = window.eduHeroesApp.selectedSubject === 'english';
      const box = this.el.querySelector('.map-capes');
      const have = this.count();
      box.innerHTML = `<div><h2>${en ? 'Pick your cape' : 'اختر عباءة البطل'}</h2><div class="cape-grid">
        ${CAPES.map((c) => {
          const left = c.at - have;
          const label = left > 0 ? (en ? `${left} more lessons` : `باقي ${left} درس`) : (en ? '' : c.name);
          return `<button type="button" ${left > 0 ? 'disabled' : `data-cape="${c.color}"`} class="${this.cape() === c.color ? 'on' : ''}">${window.GameFX.hero(c.color)}<span>${label}</span></button>`;
        }).join('')}</div><button type="button" class="cape-close" data-act="closeCapes">${en ? 'Close' : 'إغلاق'}</button></div>`;
      box.hidden = false;
      box.querySelector('.on, [data-cape]').focus();
    }
  }
  // Another tab changed the player: this tab must not write into the new player's progress.
  addEventListener('storage', (e) => { if (e.key === 'eduheroes_players' && e.newValue && e.oldValue && JSON.parse(e.newValue).active !== JSON.parse(e.oldValue).active) location.reload(); });
  window.AdventureMap = new AdventureMap();
  window.AdventureMap.art = ART;
  window.AdventureMap.places = PLACES;
})();
