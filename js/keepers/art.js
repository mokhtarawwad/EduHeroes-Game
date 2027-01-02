/** Nile Keepers: original drawings (SVG turned into canvas sprites) and synthesised sound. No outside files. */
(function () {
  const wrap = (body, box = '0 0 100 100') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${body}</svg>`;
  const eyes = (x1, x2, y, brow) => `<ellipse cx="${x1}" cy="${y}" rx="6" ry="8" fill="#fff"/><ellipse cx="${x2}" cy="${y}" rx="6" ry="8" fill="#fff"/><circle cx="${x1 + 1}" cy="${y + 2}" r="3.4" fill="#3b2314"/><circle cx="${x2 - 1}" cy="${y + 2}" r="3.4" fill="#3b2314"/>${brow ? `<path d="M${x1 - 8} ${y - 13}l14 5M${x2 + 8} ${y - 13}l-14 5" stroke="#5b3a1e" stroke-width="4" stroke-linecap="round"/>` : ''}`;
  const flower = (c, m) => `<path d="M50 96V56" stroke="#15803d" stroke-width="7"/><path d="M50 82q-22 0-24-18 22 0 24 18M50 76q20 0 24-18-22 0-24 18" fill="#22c55e"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="50" cy="20" rx="13" ry="18" fill="${c}" transform="rotate(${a} 50 38)"/>`).join('')}<circle cx="50" cy="38" r="11" fill="${m}"/>`;
  const star = (c, d) => `<path d="M50 6l13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 38l31-4z" fill="${c}" stroke="${d}" stroke-width="6" stroke-linejoin="round"/><path d="M38 40l7-14" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>`;

  const SVG = {
    puff: wrap(`<path d="M20 78Q2 74 8 54 6 34 26 34 32 12 54 18 76 12 80 36 98 42 92 62 92 80 72 80 62 90 48 82 34 90 20 78Z" fill="#d6a86a" stroke="#9a6a35" stroke-width="5"/><path d="M24 66q8 8 18 4M62 68q8 4 14-2" stroke="#b98649" stroke-width="4" fill="none"/>${eyes(38, 62, 48, true)}<path d="M42 66q8-6 16 0" stroke="#5b3a1e" stroke-width="4" fill="none" stroke-linecap="round"/>`),
    roller: wrap(`<circle cx="50" cy="50" r="40" fill="#a9783f" stroke="#6b4423" stroke-width="5"/><path d="M18 40q30-26 64 6M14 60q36 26 70-4M40 12q-24 38 6 76M66 14q20 38-8 72" stroke="#6b4423" stroke-width="5" fill="none"/>${eyes(38, 62, 46, true)}`),
    giant: wrap(`<path d="M50 4Q92 8 94 52 96 96 50 96 4 96 6 52 8 8 50 4Z" fill="#c07f45" stroke="#7c4a21" stroke-width="5"/><path d="M14 40q36 16 72 0M12 62q38 18 76 0M18 80q32 14 64 0" stroke="#94602f" stroke-width="6" fill="none"/>${eyes(36, 64, 46, true)}<ellipse cx="50" cy="72" rx="11" ry="8" fill="#5b3a1e"/>`),
    sleepy: wrap('<path d="M18 82Q0 76 6 54 4 32 26 32 34 8 56 16 80 10 82 36 100 44 94 64 92 84 70 82 60 92 46 84 32 92 18 82Z" fill="#cbb7e8" stroke="#7c5fb0" stroke-width="5"/><path d="M30 48q7 7 14 0M56 48q7 7 14 0" stroke="#4c3575" stroke-width="4.5" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="64" rx="6" ry="7" fill="#4c3575"/><circle cx="28" cy="60" r="6" fill="#f9a8d4"/><circle cx="72" cy="60" r="6" fill="#f9a8d4"/><path d="M74 20h10l-10 10h10M88 6h7l-7 8h7" stroke="#7c5fb0" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
    f0: wrap(flower('#ec4899', '#fde047')), f1: wrap(flower('#f97316', '#fef08a')), f2: wrap(flower('#ffffff', '#facc15')), f3: wrap(flower('#a855f7', '#fde047')),
    star1: wrap(star('#38bdf8', '#0369a1')), star2: wrap(star('#fbbf24', '#b45309')), star3: wrap(star('#f472b6', '#9d174d')),
    drop: wrap('<path d="M50 6q32 40 32 58a32 30 0 0 1-64 0Q18 46 50 6z" fill="#38bdf8" stroke="#075985" stroke-width="6"/><path d="M36 62q2 14 14 16" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>'),
    hoopoe: wrap('<path d="M34 34L20 2l10 6 4-8 8 8 8-4-2 34z" fill="#f59e0b"/><path d="M20 2l10 6-4 6zM34 0l8 8-8 4zM50 4l1 12-9-6z" fill="#1c1917"/><path d="M2 52Q14 42 30 42" stroke="#1c1917" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M26 40q4-14 18-10 12 4 12 18 20 6 40 32-34 10-54-4-16-12-16-36z" fill="#fb923c" stroke="#9a3412" stroke-width="4"/><path d="M46 52q24-34 50-24-2 34-36 40z" fill="#1c1917"/><path d="M62 38l12 24M74 32l10 22M86 28l6 14" stroke="#fff" stroke-width="6"/><circle cx="38" cy="40" r="4.5" fill="#1c1917"/>'),
    lotus: wrap('<path d="M50 14q18 26 0 60-18-34 0-60z" fill="#f9a8d4"/><path d="M24 30q26 10 26 46-34-8-26-46zM76 30q-26 10-26 46 34-8 26-46z" fill="#ec4899"/><path d="M4 54q30-6 46 24-34 10-46-24zM96 54q-30-6-46 24 34 10 46-24z" fill="#db2777"/><path d="M14 84q36 12 72 0" stroke="#16a34a" stroke-width="8" fill="none" stroke-linecap="round"/>'),
    sun: wrap(`<g stroke="#f59e0b" stroke-width="8" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M50 14V4" transform="rotate(${a} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="28" fill="#fde047" stroke="#f59e0b" stroke-width="5"/><path d="M38 52q12 14 24 0" stroke="#92400e" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="41" cy="43" r="4" fill="#92400e"/><circle cx="59" cy="43" r="4" fill="#92400e"/>`),
    kite: wrap('<path d="M50 4l34 40-34 34-34-34z" fill="#e11d48"/><path d="M50 4l34 40H50z" fill="#facc15"/><path d="M50 78V44H16z" fill="#0ea5e9"/><path d="M50 4l34 40-34 34-34-34z" fill="none" stroke="#1e293b" stroke-width="4"/><path d="M50 78q-10 8 0 12t-4 8" stroke="#1e293b" stroke-width="4" fill="none"/>'),
    boots: wrap('<path d="M28 12h28v44q26 4 32 22v10H28z" fill="#ef4444" stroke="#7f1d1d" stroke-width="5"/><path d="M28 78h60" stroke="#fff" stroke-width="7"/><path d="M4 34h16M2 52h16M6 70h12" stroke="#0284c7" stroke-width="6" stroke-linecap="round"/>'),
    magnet: wrap('<path d="M16 14h22v38a12 12 0 0 0 24 0V14h22v38a34 34 0 0 1-68 0z" fill="#e11d48" stroke="#7f1d1d" stroke-width="5"/><path d="M16 14h22v16H16zM62 14h22v16H62z" fill="#e2e8f0" stroke="#7f1d1d" stroke-width="5"/>'),
    jug: wrap('<path d="M36 8h28v12q22 14 22 40 0 32-36 32T14 60q0-26 22-40z" fill="#d97706" stroke="#78350f" stroke-width="5"/><path d="M20 50h60M18 64h64" stroke="#fde68a" stroke-width="6"/><path d="M30 8h40" stroke="#78350f" stroke-width="8" stroke-linecap="round"/>'),
    fan: wrap('<path d="M50 60L8 40Q18 8 50 6q32 2 42 34z" fill="#22c55e" stroke="#14532d" stroke-width="5"/><path d="M50 60V8M50 60L26 14M50 60l24-46" stroke="#14532d" stroke-width="4"/><path d="M50 58v36" stroke="#92400e" stroke-width="10" stroke-linecap="round"/>'),
    seeds: wrap('<path d="M22 34h56l8 50q-36 16-72 0z" fill="#f5d08a" stroke="#92400e" stroke-width="5"/><path d="M26 34q24-26 48 0" fill="none" stroke="#92400e" stroke-width="7"/><path d="M50 76V54q-14 0-14-12 14 0 14 12 0-12 14-12 0 12-14 12" fill="#16a34a" stroke="#14532d" stroke-width="4"/>'),
    cat: wrap('<path d="M20 44L16 10l22 16h24L84 10l-4 34z" fill="#d9a05b" stroke="#6b3f16" stroke-width="5" stroke-linejoin="round"/><ellipse cx="50" cy="52" rx="36" ry="32" fill="#eab676" stroke="#6b3f16" stroke-width="5"/><path d="M50 22v14M38 24l3 11M62 24l-3 11" stroke="#6b3f16" stroke-width="5" stroke-linecap="round"/><ellipse cx="36" cy="50" rx="6" ry="8" fill="#14532d"/><ellipse cx="64" cy="50" rx="6" ry="8" fill="#14532d"/><circle cx="38" cy="47" r="2.4" fill="#fff"/><circle cx="66" cy="47" r="2.4" fill="#fff"/><path d="M45 60h10l-5 6zM50 66q-7 9-13 3M50 66q7 9 13 3" stroke="#6b3f16" stroke-width="3.5" fill="#db2777" stroke-linecap="round"/><path d="M26 82q24 16 48 0" stroke="#0ea5e9" stroke-width="8" fill="none" stroke-linecap="round"/>'),
    turtle: wrap('<ellipse cx="24" cy="80" rx="11" ry="9" fill="#65a30d"/><ellipse cx="68" cy="80" rx="11" ry="9" fill="#65a30d"/><circle cx="86" cy="50" r="13" fill="#84cc16" stroke="#365314" stroke-width="4"/><circle cx="90" cy="47" r="3.5" fill="#1c1917"/><path d="M84 56q5 4 10 0" stroke="#365314" stroke-width="3" fill="none"/><path d="M8 72Q8 24 46 24t38 48z" fill="#0d9488" stroke="#134e4a" stroke-width="5"/><path d="M46 28v42M24 40l12 14-10 16M68 40L56 54l10 16M36 54h20" stroke="#5eead4" stroke-width="4" fill="none"/>'),
    ibis: wrap('<path d="M40 74v20M52 74v20" stroke="#1c1917" stroke-width="5"/><ellipse cx="48" cy="58" rx="32" ry="20" fill="#fff" stroke="#64748b" stroke-width="4"/><path d="M78 58q16 2 18 14-18 2-28-6z" fill="#1c1917"/><path d="M24 50Q12 34 24 22" stroke="#1c1917" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="27" cy="20" r="11" fill="#1c1917"/><path d="M18 20Q4 26 4 46" stroke="#1c1917" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="25" cy="18" r="3" fill="#fff"/><path d="M40 54q14 14 34 6" stroke="#94a3b8" stroke-width="5" fill="none"/>'),
    duck: wrap('<ellipse cx="54" cy="64" rx="32" ry="24" fill="#fde047" stroke="#a16207" stroke-width="5"/><circle cx="36" cy="36" r="21" fill="#fde047" stroke="#a16207" stroke-width="5"/><path d="M18 38L2 44l16 6z" fill="#f97316"/><circle cx="32" cy="32" r="4.5" fill="#1c1917"/><path d="M56 60q16 0 22-10" stroke="#a16207" stroke-width="5" fill="none"/>'),
    nest: wrap('<ellipse cx="50" cy="62" rx="46" ry="26" fill="#a16207"/><ellipse cx="50" cy="56" rx="36" ry="16" fill="#5b3a1e"/><path d="M6 60q44 34 88 0M10 72q40 24 80 0" stroke="#d6a86a" stroke-width="5" fill="none"/>'),
    wellDry: wrap('<path d="M14 54h72v34q-36 16-72 0z" fill="#b9a18a" stroke="#6b5847" stroke-width="5"/><ellipse cx="50" cy="54" rx="36" ry="14" fill="#4b3a2c" stroke="#6b5847" stroke-width="5"/><path d="M18 52V14M82 52V14M10 16h80" stroke="#7c4a21" stroke-width="7"/><path d="M50 16v24" stroke="#94a3b8" stroke-width="4"/>'),
    wellFull: wrap('<path d="M14 54h72v34q-36 16-72 0z" fill="#e7d6bf" stroke="#6b5847" stroke-width="5"/><ellipse cx="50" cy="54" rx="36" ry="14" fill="#38bdf8" stroke="#075985" stroke-width="5"/><path d="M18 52V14M82 52V14M10 16h80" stroke="#7c4a21" stroke-width="7"/><path d="M34 54q8-5 16 0t16 0" stroke="#fff" stroke-width="4" fill="none"/>'),
    lantern: wrap('<path d="M36 14h28l10 18H26z" fill="#b45309"/><path d="M26 32h48l-8 44H34z" fill="#94a3b8" stroke="#334155" stroke-width="5"/><path d="M50 32v44M30 52h40" stroke="#334155" stroke-width="4"/><path d="M34 76h32v12H34z" fill="#b45309"/>'),
    lanternOn: wrap('<circle cx="50" cy="54" r="46" fill="#fde047" opacity=".35"/><path d="M36 14h28l10 18H26z" fill="#b45309"/><path d="M26 32h48l-8 44H34z" fill="#fde047" stroke="#b45309" stroke-width="5"/><path d="M50 32v44M30 52h40" stroke="#b45309" stroke-width="4"/><path d="M34 76h32v12H34z" fill="#b45309"/>'),
    chest: wrap('<path d="M10 44q0-28 40-28t40 28z" fill="#b45309" stroke="#5b2c06" stroke-width="5"/><path d="M10 44h80v42H10z" fill="#d97706" stroke="#5b2c06" stroke-width="5"/><path d="M42 38h16v22H42z" fill="#fde047" stroke="#5b2c06" stroke-width="4"/>')
  };

  const Art = {
    svg: SVG, ready: false, sprites: {},
    icon(name) { return SVG[name] || ''; },
    /** Loads every sprite once, already rasterised, so drawing a full screen stays fast. */
    async load(cape) {
      const list = { ...SVG };
      for (const [k, v] of Object.entries(window.AdventureMap.art)) list[`d_${k}`] = wrap(v);
      list.hero = window.GameFX.hero(cape).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')
        .replace(/<path class="fx-sad"[^>]*>/, '').replace(/class="[^"]*"/g, '');
      await Promise.all(Object.entries(list).map(([k, v]) => new Promise((ok) => {
        const img = new Image(); const tall = k === 'hero';
        const w = 160; const h = tall ? Math.round(160 * 170 / 120) : 160;
        img.onload = () => {
          const c = document.createElement('canvas'); c.width = w; c.height = h;
          c.getContext('2d').drawImage(img, 0, 0, w, h);
          this.sprites[k] = c; ok();
        };
        img.onerror = () => { console.error('sprite', k); ok(); };
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(v.replace('<svg ', `<svg width="${w}" height="${h}" `));
      })));
      this.ready = true;
    }
  };

  /* ---------- sound: everything is synthesised ---------- */
  const SCALE = [0, 1, 4, 5, 7, 8, 10]; // hijaz
  const hz = (n) => 146.83 * 2 ** ((Math.floor(n / 7) * 12 + SCALE[((n % 7) + 7) % 7]) / 12);
  const Sound = {
    ctx: null, combo: 0, last: 0,
    muted() { return localStorage.getItem('eduheroes_muted') === 'true'; },
    wake() {
      if (!this.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) { this.ctx = new C(); this.out = this.ctx.createGain(); this.out.gain.value = 0.5; const lim = this.ctx.createDynamicsCompressor(); lim.threshold.value = -8; lim.ratio.value = 12; lim.attack.value = 0.002; lim.release.value = 0.2; this.out.connect(lim); lim.connect(this.ctx.destination); this.tune = this.ctx.createGain(); this.tune.connect(this.out); this.load(); } }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    },
    /** The short made sounds become ready-to-play buffers once. */
    load() {
      this.buf = {}; for (const [k, v] of Object.entries(window.KEEPERS_SFX || {})) { const s = atob(v); const b = this.ctx.createBuffer(1, s.length, 22050); const d = b.getChannelData(0); for (let i = 0; i < s.length; i++) d[i] = (s.charCodeAt(i) << 24 >> 24) / 128; this.buf[k] = b; }
    },
    /** Plays one, a little different in pitch and loudness each time. */
    fxPlay(k, v = 0.2) {
      if (!this.ctx || this.muted() || !this.buf[k]) return false; const s = this.ctx.createBufferSource(); const g = this.ctx.createGain(); s.buffer = this.buf[k]; s.playbackRate.value = 0.94 + Math.random() * 0.12; g.gain.value = v * (0.85 + Math.random() * 0.3); s.connect(g); g.connect(this.out); s.start(); return true;
    },
    /** Music steps back while something important sounds. */
    duck(sec = 0.9) { if (!this.tune) return; const g = this.tune.gain; const t = this.ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(0.3, t, 0.03); g.setTargetAtTime(1, t + sec, 0.25); },
    tone(f, t = 0, d = 0.15, v = 0.16, type = 'triangle', slide = 0, to = this.out) {
      if (!this.ctx || this.muted()) return;
      const at = this.ctx.currentTime + t; const o = this.ctx.createOscillator(); const g = this.ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f, at); if (slide) o.frequency.exponentialRampToValueAtTime(slide, at + d);
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(v, at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, at + d);
      o.connect(g); g.connect(to); o.start(at); o.stop(at + d + 0.02);
    },
    /** Stars picked close together climb the scale. */
    star() { const now = performance.now(); this.combo = now - this.last < 500 ? Math.min(20, this.combo + 1) : 0; this.last = now; this.tone(hz(14 + this.combo), 0, 0.12, 0.09, 'sine'); },
    splash() { if (performance.now() - (this.sp || 0) < 60) return; this.sp = performance.now(); this.pop = ((this.pop || 0) + 1 + (Math.random() * 2 | 0)) % 3; this.fxPlay(`pop${this.pop + 1}`, 0.13) || this.tone(520, 0, 0.09, 0.05, 'sine', 180); },
    burst() { this.fxPlay('burst', 0.3); }, chest() { this.duck(); this.fxPlay('chest', 0.3); }, wind() { this.duck(1.6); this.fxPlay('wind', 0.4); },
    bump() { this.fxPlay('thud', 0.4) || this.tone(140, 0, 0.18, 0.12, 'sine', 80); },
    right() { this.duck(); [14, 16, 18, 21].forEach((n, i) => this.tone(hz(n), i * 0.07, 0.24, 0.15)); },
    wrong() { this.duck(); this.tone(hz(9), 0, 0.2, 0.1, 'sine'); this.tone(hz(7), 0.14, 0.28, 0.1, 'sine'); },
    power() { this.duck(); [7, 11, 14, 18, 21].forEach((n, i) => this.tone(hz(n), i * 0.06, 0.32, 0.12, 'square')); },
    big() { this.duck(1.4); [0, 7, 11, 14, 16, 18, 21, 25].forEach((n, i) => this.tone(hz(n), i * 0.08, 0.6, 0.13)); },
    card(i) { this.tone(hz(12 + i), 0, 0.1, 0.12, 'triangle'); },
    /** A quiet loop: bass, frame drum and a plucked line that changes every two bars. */
    music(on) {
      clearInterval(this.loop); this.loop = null;
      if (!on) return;
      let step = 0; const line = [7, 9, 10, 11, 10, 9, 7, 6, 7, 11, 14, 11, 10, 9, 8, 7];
      this.loop = setInterval(() => {
        if (document.hidden || localStorage.getItem('eduheroes_music') === 'off') return;
        const s = step++; const bar = Math.floor(s / 8);
        if (s % 8 === 0 || s % 8 === 3) this.tone(hz(bar % 4 === 3 ? -3 : 0), 0, 0.4, 0.09, 'sine', 0, this.tune);
        if (s % 8 === 0) this.tone(90, 0, 0.12, 0.12, 'sine', 50, this.tune);
        if (s % 8 === 3 || s % 8 === 6) this.tone(240, 0, 0.05, 0.05, 'square', 120, this.tune);
        if ((s * 5 + bar * 3) % 8 < 4) this.tone(hz(line[(s + bar * 3) % 16]), 0, 0.22, 0.035, 'triangle', 0, this.tune);
      }, 190);
    }
  };
  window.KeepersArt = Art; window.KeepersSound = Sound;
})();
