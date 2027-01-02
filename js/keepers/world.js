/**
 * Nile Keepers: the stage. The child only moves; tools work alone.
 * Dust turns into flowers, the ground turns green, stars fill the bar, and a full bar opens a question and a power.
 * Nobody is hurt and nothing is lost: with no energy left the hero sits, drinks, and goes on.
 */
(function () {
  const TAU = Math.PI * 2; const W = 2300; const H = 1700;
  const rand = (a, b) => a + Math.random() * (b - a);
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  /** Tools fire alone; helpers make them better. A level 3 tool with its partner becomes its big form. */
  const POWERS = {
    water: { tool: true, icon: 'drop', name: 'رشاش الماء', does: ['قطرة على أقرب سحابة', 'قطرتان معاً', '3 قطرات أسرع'], mate: 'jug', big: 'فيضان النيل', bigDoes: 'موجات ماء في كل اتجاه' },
    hoopoe: { tool: true, icon: 'hoopoe', name: 'الهدهد الصديق', does: ['هدهدان يدوران حولك', '3 هداهد', '4 هداهد'], mate: 'boots', big: 'سرب الهداهد', bigDoes: '8 هداهد في دائرة واسعة' },
    lotus: { tool: true, icon: 'lotus', name: 'زهرة اللوتس', does: ['موجة عطر حولك', 'موجة أوسع', 'موجة أوسع وأسرع'], mate: 'seeds', big: 'حديقة اللوتس', bigDoes: 'موجات كبيرة لا تتوقف' },
    sun: { tool: true, icon: 'sun', name: 'شعاع الشمس', does: ['شعاع في اتجاه مشيك', 'شعاع أمامك وخلفك', 'شعاع أعرض'], mate: 'fan', big: 'شمس الظهيرة', bigDoes: '4 أشعة تدور حولك' },
    kite: { tool: true, icon: 'kite', name: 'طائرة الورق', does: ['تطير وترجع إليك', 'طائرتان', 'أسرع وأبعد'], mate: 'magnet', big: 'طائرات العيد', bigDoes: '5 طائرات تجمع النجوم أيضاً' },
    boots: { icon: 'boots', name: 'حذاء السرعة', does: ['أسرع بمقدار 12%', 'أسرع بمقدار 24%', 'أسرع بمقدار 36%'] },
    magnet: { icon: 'magnet', name: 'مغناطيس النجوم', does: ['النجوم تأتي من بعيد', 'من أبعد', 'من أبعد بكثير'] },
    jug: { icon: 'jug', name: 'قُلّة الماء', does: ['طاقة أكثر', 'طاقة أكثر بكثير', 'طاقة ترجع وحدها'] },
    fan: { icon: 'fan', name: 'مروحة النخيل', does: ['أدواتك أسرع 12%', 'أسرع 24%', 'أسرع 36%'] },
    seeds: { icon: 'seeds', name: 'كيس البذور', does: ['كل زهرة تعطي نجوماً أكثر', 'نجوم أكثر', 'نجوم ذهبية'] }
  };

  /** Every stage gives the hero a job, with its own hat and its own way to play. `per` is used by jobs with rounds. */
  const MISSIONS = {
    bloom: { role: 'بستاني', hat: 'hatStraw', icon: 'f0', title: 'ازرع الصحراء', say: (n) => `حوّل ${n} سحابة غبار إلى زهور`, tell: 'أنت البستاني. حوّل الغبار إلى زهور.', won: 'الصحراء أزهرت!', goal: 150, small: 100 },
    order: { role: 'فلاح', hat: 'hatStraw', icon: 'sunflower', title: 'رتّب الأحواض', say: (n) => `ازرع ${n} حوضاً. امشِ على الأرقام من الصغير إلى الكبير`, tell: 'أنت الفلاح. امش على الأرقام من الصغير إلى الكبير.', won: 'الحقل اتزرع!', goal: 18, small: 15, per: 6, perSmall: 5 },
    rescue: { role: 'راعي البط', hat: 'hatCap', icon: 'duck', title: 'أعد البط إلى العش', say: (n) => `${n} بطات تائهة. اتبع السهم وأوصلها إلى العش`, tell: 'أنت راعي البط. ابحث عن البط ورجعه إلى العش.', won: 'البط رجع لعشه!', goal: 12, small: 8 },
    dig: { role: 'عالم آثار', hat: 'hatExplorer', icon: 'relicMask', title: 'اكتشف الآثار', say: (n) => `${n} كنوز تحت الرمل. امشِ ناحية السهم واقف على العلامة`, tell: 'أنت عالم الآثار. امشِ ناحية السهم، واقف على العلامة الحمراء.', won: 'الآثار ظهرت!', goal: 9, small: 6 },
    wells: { role: 'مهندس المياه', hat: 'hatHelmet', icon: 'wellFull', title: 'املأ الآبار', say: (n) => `${n} آبار جافة. قف بجانب البئر حتى تمتلئ`, tell: 'أنت مهندس المياه. قف بجانب البئر حتى تمتلئ.', won: 'الآبار امتلأت!', goal: 8, small: 6 },
    market: { role: 'تاجر السوق', hat: 'hatFez', icon: 'crate', title: 'جهّز الطلبات', say: (n) => `${n} طلبات. اجمع صناديق البرتقال حتى العدد المطلوب بالضبط`, tell: 'أنت تاجر السوق. اجمع العدد المطلوب بالضبط.', won: 'كل الزباين مبسوطين!', goal: 7, small: 5 },
    lanterns: { role: 'حارس النور', hat: 'hatTurban', icon: 'lanternOn', title: 'أضئ الفوانيس', say: (n) => `${n} فوانيس. اجرِ إلى الحجر الذي عليه الإجابة`, tell: 'أنت حارس النور. اجر إلى الحجر الذي عليه الإجابة.', won: 'الفوانيس نوّرت!', goal: 8, small: 6 },
    carry: { role: 'سقّا', hat: 'hatTurban', icon: 'jug', title: 'اسقِ النخيل', say: (n) => `${n} نخلات عطشانة. املأ الجرّة من النيل وارجع لها`, tell: 'أنت السقا. املأ الجرة من النيل واسق النخيل.', won: 'النخيل ارتوى!', goal: 7, small: 5 }
  };

  class World {
    constructor(canvas, opt) {
      this.cv = canvas; this.cx = canvas.getContext('2d'); this.o = opt;
      this.place = opt.place; this.S = window.KeepersArt.sprites; this.A = window.KeepersSound;
      this.hard = opt.hard || 0; this.pace = opt.young ? 0.86 + this.hard * 0.22 : 1.16 + this.hard * 0.18;
      this.sprays = []; this.wet = 0; this.choices = opt.young && this.hard < 0.05 ? 2 : 3;
      this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.t = 0; this.paused = false; this.over = false;
      this.hero = { x: W / 2, y: H / 2, vx: 0, vy: 0, fx: 1, fy: 0, energy: 100, rest: 0, hurt: 0, flip: 1 };
      this.dust = []; this.stars = []; this.shots = []; this.fx = []; this.text = []; this.waves = []; this.beams = []; this.flowers = [];
      this.friends = []; this.powers = { water: 2 }; this.big = {}; this.cool = {}; this.orbit = 0;
      this.xp = 0; this.level = 0; this.need = 6; this.bloomed = 0; this.spawnIn = 0; this.shake = 0;
      this.log = { rewards: [], maxDust: 0 };
      this.mission = { type: opt.mission, ...MISSIONS[opt.mission], done: 0 };
      this.goal = opt.young ? this.mission.small : this.mission.goal; this.per = opt.young ? this.mission.perSmall : this.mission.per;
      const more = 1 + Math.min(1, this.hard) * 0.35; this.goal = this.per ? this.goal + (this.hard > 0.6 ? this.per : 0) : Math.round(this.goal * more);
      this.keys = {}; this.pad = null; this.questAt = 20; this.tipText = '';
      this.resize(); this.ground(); this.place3(); this.input();
      for (let i = 0; i < 9; i++) { const a = i * TAU / 9; this.dust.push({ x: this.hero.x + Math.cos(a) * rand(300, 440), y: this.hero.y + Math.sin(a) * rand(240, 330), k: 'puff', hp: 1, max: 1, r: 24, v: 40, worth: 1, hit: 0, ph: i, near: {} }); }
    }

    /* ---------- the place ---------- */
    ground() {
      const g = this.gr = document.createElement('canvas'); g.width = W / 2; g.height = H / 2;
      const c = g.getContext('2d'); c.scale(0.5, 0.5);
      c.fillStyle = this.place.dry; c.fillRect(0, 0, W, H);
      const sand = window.KeepersArt.real && window.KeepersArt.real.sand;
      if (sand) { c.globalCompositeOperation = 'multiply'; c.fillStyle = c.createPattern(sand, 'repeat'); c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; }
      for (let i = 0; i < 26; i++) { // long dunes: one bright side, one shaded side
        const x = rand(200, W); const y = rand(0, H); const w = rand(240, 480); const h = w * rand(0.16, 0.26);
        c.save(); c.translate(x, y); c.rotate(rand(-0.25, 0.1)); c.scale(1, h / w);
        for (const [dy, col] of [[-w * 0.34, '255,244,214'], [w * 0.34, '104,62,20']]) { const g = c.createRadialGradient(0, dy, 0, 0, dy, w); g.addColorStop(0, `rgba(${col},${dy < 0 ? 0.36 : 0.2})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(-w, dy - w, 2 * w, 2 * w); } c.restore();
      }
      for (let i = 0; i < 170; i++) { const x = rand(250, W); const y = rand(0, H); const t = rand(2, 7); c.fillStyle = 'rgba(70,40,12,.3)'; c.beginPath(); c.ellipse(x + 2, y + 2, t * 1.2, t * 0.7, 0, 0, TAU); c.fill(); c.fillStyle = ['#a98c66', '#8d7354', '#c2a783'][i % 3]; c.beginPath(); c.ellipse(x, y, t, t * 0.7, 0, 0, TAU); c.fill(); }
      this.floor(c, this.place.floor || 0);
      // The river closes the west side: wet mud, reeds, then water that gets deeper.
      const river = (w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(40, -40); for (let y = 0; y <= H + 80; y += 40) c.lineTo(50 + Math.sin(y / 230) * 34 + Math.sin(y / 61) * 7, y); c.stroke(); };
      for (const [w, col] of [[372, 'rgba(96,68,34,.16)'], [350, 'rgba(96,68,34,.28)'], [326, '#7b8f45'], [300, '#5f7d38'], [262, '#5b5a3a'], [250, '#4f9aa6'], [228, '#3a8ca6'], [196, '#2b7d9f'], [150, '#226e94'], [96, '#1b6088']]) river(w, col);
      for (let y = -10; y < H + 20; y += 9) for (let k = 0; k < 3; k++) { const x = 50 + Math.sin(y / 230) * 34 + rand(124, 176); const t = rand(16, 44); c.strokeStyle = ['#3f6b22', '#6f9f3a', '#557f2c', '#8aa84a'][Math.random() * 4 | 0]; c.lineWidth = rand(1.5, 3.4); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + rand(-4, 4), y - t * 0.6, x + rand(-14, 14), y - t); c.stroke(); }
      this.gc = c;
      const kinds = this.place.decor; this.decor = [];
      for (let i = 0; i < 46; i++) {
        const d = { x: rand(290, W - 60), y: rand(90, H - 40), k: 'd_' + kinds[i % kinds.length], s: rand(92, 128) };
        if (/pyramid|temple|column|lighthouse|tower/.test(d.k)) d.s *= 1.7;
        if (Math.hypot(d.x - W / 2, d.y - H / 2) > 210 && !this.decor.some((e) => dist(e, d) < 130)) this.decor.push(d);
      }
    }

    /** Every world stands on its own ground: dunes, an old paved road, cracked clay, or blue pools. */
    floor(c, kind) {
      c.lineCap = 'round';
      if (kind === 1) { // paved temple road, crossing the desert
        for (const [x0, y0, dx, dy] of [[260, H * 0.52, 1, 0], [W * 0.62, 0, 0, 1]]) for (let s = 0; s < (dx ? W : H); s += 58) for (let k = -1; k <= 1; k++) { if (Math.random() < 0.12) continue; const x = x0 + dx * s + dy * k * 58 + rand(-3, 3); const y = y0 + dy * s + dx * k * 58 + rand(-3, 3); c.fillStyle = ['#d8c3a0', '#cdb58e', '#e2d0b0'][(s / 58 + k + 3) % 3 | 0]; c.strokeStyle = '#a98f66'; c.lineWidth = 3; c.beginPath(); c.roundRect(x, y, 52, 52, 9); c.fill(); c.stroke(); }
      } else if (kind === 2) { // cracked clay that is waiting for water
        c.strokeStyle = '#a9743c'; c.globalAlpha = 0.5; for (let i = 0; i < 150; i++) { let x = rand(250, W); let y = rand(0, H); c.lineWidth = rand(2, 5); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) { x += rand(-46, 46); y += rand(-46, 46); c.lineTo(x, y); } c.stroke(); } c.globalAlpha = 1;
      } else if (kind === 3) { // pools with reeds
        for (let i = 0; i < 9; i++) { const x = rand(420, W - 200); const y = rand(160, H - 160); if (Math.hypot(x - W / 2, y - H / 2) < 260) continue; const r = rand(60, 120); c.fillStyle = '#86c56f'; c.beginPath(); c.ellipse(x, y, r + 18, r * 0.62 + 14, 0, 0, TAU); c.fill(); c.fillStyle = '#46b4ea'; c.beginPath(); c.ellipse(x, y, r, r * 0.62, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - r * 0.4, y - 8); c.lineTo(x + r * 0.1, y - 8); c.moveTo(x - r * 0.1, y + 12); c.lineTo(x + r * 0.4, y + 12); c.stroke(); c.strokeStyle = '#3f7d3a'; c.lineWidth = 6; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x + r + k * 7, y + 12); c.lineTo(x + r + k * 10, y - 34); c.stroke(); } }
      }
    }

    green(x, y, r) {
      const c = this.gc; const g = c.createRadialGradient(x, y, r * 0.1, x, y, r);
      g.addColorStop(0, 'rgba(92,128,46,.5)'); g.addColorStop(0.65, 'rgba(104,142,54,.32)'); g.addColorStop(1, 'rgba(104,142,54,0)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      c.lineCap = 'round'; const n = Math.min(120, r * 0.75); const blades = []; // many fine blades, back ones first
      for (let i = 0; i < n; i++) { const a = Math.random() * TAU; const q = r * 0.8 * Math.sqrt(Math.random()); blades.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } blades.sort((a, b) => a[1] - b[1]);
      for (const [gx, gy] of blades) { const t = rand(9, 21); c.strokeStyle = ['#3f6b22', '#5f8f33', '#7fa83e', '#4d7c2a', '#9dbb55'][Math.random() * 5 | 0]; c.lineWidth = rand(1.4, 2.8); c.beginPath(); c.moveTo(gx, gy); c.quadraticCurveTo(gx + rand(-2, 2), gy - t * 0.6, gx + rand(-9, 9), gy - t); c.stroke(); }
    }

    place3() {
      const m = this.mission; this.things = [];
      const spots = (n, far) => { const out = []; let k = 0; while (out.length < n && k++ < 900) { const p = { x: rand(330, W - 140), y: rand(150, H - 120) }; if (dist(p, this.hero) > far && !out.some((q) => dist(p, q) < 330)) out.push(p); } return out; };
      if (m.type === 'rescue') {
        this.nest = { x: W / 2, y: H / 2 + 60 };
        this.things = spots(this.goal, 480).map((p, i) => ({ ...p, kind: 'duck', got: false, home: false, gold: i === 0, safe: 0 }));
      }
      if (m.type === 'wells') this.things = spots(this.goal, 340).map((p) => ({ ...p, kind: 'well', fill: 0 }));
      if (m.type === 'lanterns') this.askStones(); this.setupJob();
    }

    /** Lantern mission: the question stays at the top, the answers are stones in the world. */
    askStones() {
      const q = this.o.nextQuestion(true); const list = window.EduUI.shuffle(q.options.slice(0, this.choices));
      const base = rand(0, TAU); const h = this.hero; const rx = Math.max(115, Math.min(330, this.sw / 2 - 90)); const ry = Math.max(200, Math.min(270, this.sh / 2 - 150));
      this.stoneQ = q; this.stones = list.map((text, i) => {
        let a = base + i * TAU / list.length; let p; let k = 0;
        do { p = { x: h.x + Math.cos(a) * rx, y: h.y + Math.sin(a) * (Math.sin(a) < 0 ? ry * 0.62 : ry) }; a += 0.2; } while ((p.x < 320 || p.x > W - 130 || p.y < 120 || p.y > H - 100 || (this.boss && Math.hypot(p.x - this.boss.x, p.y - this.boss.y) < this.boss.r + 90) || (this.stones0 || []).some((s) => dist(s, p) < 150)) && k++ < 40);
        p.x = Math.max(330, Math.min(W - 140, p.x)); p.y = Math.max(130, Math.min(H - 110, p.y));
        (this.stones0 = this.stones0 || []).push(p);
        return { ...p, text, right: text === q.correct_answer, off: false };
      });
      this.stones0 = null;
      this.o.onStoneQuestion(q);
    }

    /* ---------- input ---------- */
    input() {
      this.onKey = (e) => { const k = { ArrowLeft: 'l', a: 'l', A: 'l', 'ش': 'l', ArrowRight: 'r', d: 'r', D: 'r', 'ي': 'r', ArrowUp: 'u', w: 'u', W: 'u', 'ص': 'u', ArrowDown: 'd', s: 'd', S: 'd', 'س': 'd' }[e.key]; if (k) { this.keys[k] = e.type === 'keydown'; if (!this.paused) e.preventDefault(); } };
      addEventListener('keydown', this.onKey); addEventListener('keyup', this.onKey);
      this.cv.onpointerdown = (e) => { this.cv.setPointerCapture(e.pointerId); this.pad = { x: e.clientX, y: e.clientY, cx: e.clientX, cy: e.clientY }; };
      this.cv.onpointermove = (e) => { if (this.pad) { this.pad.cx = e.clientX; this.pad.cy = e.clientY; const d = Math.hypot(this.pad.cx - this.pad.x, this.pad.cy - this.pad.y); if (d > 70) { this.pad.x += (this.pad.cx - this.pad.x) * (d - 70) / d; this.pad.y += (this.pad.cy - this.pad.y) * (d - 70) / d; } } };
      this.cv.onpointerup = this.cv.onpointercancel = () => { this.pad = null; };
      this.onSize = () => this.resize(); addEventListener('resize', this.onSize);
    }

    want() {
      if (this.bot) return this.bot(this);
      let x = (this.keys.r ? 1 : 0) - (this.keys.l ? 1 : 0); let y = (this.keys.d ? 1 : 0) - (this.keys.u ? 1 : 0);
      if (this.pad) { x = this.pad.cx - this.pad.x; y = this.pad.cy - this.pad.y; if (Math.hypot(x, y) < 9) return [0, 0]; }
      const d = Math.hypot(x, y); return d ? [x / d, y / d] : [0, 0];
    }

    resize() {
      const dpr = Math.min(2, devicePixelRatio || 1); this.vw = this.cv.clientWidth || 1; this.vh = this.cv.clientHeight || 1;
      this.cv.width = this.vw * dpr; this.cv.height = this.vh * dpr;
      this.zoom = Math.max(this.vh / 640, this.vw / 1240) * dpr; if (this.vw < 600) this.zoom = this.vh / 780 * dpr;
      this.sw = this.cv.width / this.zoom; this.sh = this.cv.height / this.zoom;
    }

    lv(k) { return this.powers[k] || 0; }
    destroy() { this.dead = true; removeEventListener('keydown', this.onKey); removeEventListener('keyup', this.onKey); removeEventListener('resize', this.onSize); }

    /* ---------- rocks, houses and trunks stand in the way ---------- */
    /** The part of a picture that touches the ground: [half width, half depth], as a share of its size. */
    static foot(k, s) { const f = /palm/.test(k) ? [0.1, 0.06] : /cotton/.test(k) ? [0.16, 0.08] : /lighthouse|tower/.test(k) ? [0.26, 0.13] : /column/.test(k) ? [0.44, 0.12] : /cactus/.test(k) ? [0.17, 0.09] : [0.44, 0.2]; return [s * f[0], s * f[1]]; }
    /** Moves o out of every solid it stands in, and lets it slide around the side. r is its own half width. True when it touched one. */
    static shove(solids, o, r = 16, dt = 0, wx = 0, wy = 0) {
      let hit = false;
      for (const d of solids) {
        if (Math.abs(o.x - d.x) > 260 || Math.abs(o.y - d.y) > 190) continue;
        if (!d.foot) d.foot = World.foot(d.k || '', d.s); const a = d.foot[0] + r; const b = d.foot[1] + r * 0.5; const cy = d.y - d.foot[1] * 0.9; let nx = (o.x - d.x) / a; let ny = (o.y - cy) / b; let q = Math.hypot(nx, ny); if (q >= 1) continue;
        if (q < 0.01) { nx = 0; ny = 1; q = 1; }
        nx /= q; ny /= q; hit = true;
        if (dt && (wx || wy)) { const m = Math.hypot(wx, wy); const head = -(wx * nx + wy * ny) / m; if (head > 0.35) { const side = nx * wy - ny * wx >= 0 ? 1 : -1; const t = side * head * dt * 5.5; const c = Math.cos(t); const s = Math.sin(t); [nx, ny] = [nx * c - ny * s, nx * s + ny * c]; } } // straight against it: walk round the nearer side
        o.x = d.x + nx * a; o.y = cy + ny * b;
      }
      return hit;
    }
    /** What a child must reach never stays inside a rock. */
    freeThings() {
      const go = (p, r) => { if (p && p.freeAt !== this.decor.length && !p.got && !p.home) { p.freeAt = this.decor.length; World.shove(this.decor, p, r); } };
      for (const s of this.stars) go(s, 8); for (const s of this.stones || []) go(s, 40); if (this.chest) go(this.chest, 26); if (this.spot) go(this.spot, 30); if (!['canal', 'trail'].includes(this.mission.type)) for (const t of this.things) go(t, 24);
    }

    /* ---------- one moment of the world ---------- */
    step(dt) {
      this.t += dt; const h = this.hero; const slow = this.pace;
      // hero
      const [wx, wy] = h.rest > 0 ? [0, 0] : this.want();
      const v = 262 * (1 + 0.12 * this.lv('boots')) * (1 + 0.28 * (h.run || 0)) * (h.hurt > 0 ? 0.62 : 1) * (this.o.young ? 0.88 : 1);
      h.vx += (wx * v - h.vx) * Math.min(1, dt * 12); h.vy += (wy * v - h.vy) * Math.min(1, dt * 12);
      h.x = Math.max(240, Math.min(W - 40, h.x + h.vx * dt)); h.y = Math.max(70, Math.min(H - 20, h.y + h.vy * dt)); World.shove(this.decor, h, 17, dt, wx, wy); this.freeThings();
      if (wx || wy) { h.fx = wx; h.fy = wy; if (Math.abs(wx) > 0.2) h.flip = wx < 0 ? -1 : 1; } this.heroMove(h, dt, wx, wy);
      h.hurt -= dt; if ((wx || wy) && !this.moved) { this.moved = true; if (this.o.onMove) this.o.onMove(); }
      const max = 100 + 40 * this.lv('jug'); h.max = max;
      h.energy = Math.min(max, h.energy + dt * (this.lv('jug') >= 3 ? 6 : 1.8));
      if (h.rest > 0) { h.rest -= dt; h.energy = Math.min(max, h.energy + dt * max / 2); if (h.rest <= 0) this.say(h, 'هيا!', '#0369a1'); }

      this.spawn(dt); this.tools(dt); this.moveDust(dt * slow); this.walkFriends(dt); this.pickup(dt); this.missionStep(dt); this.jobStep(dt); this.sprayStep(dt);
      for (const f of this.fx) { f.life -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += (f.g || 0) * dt; }
      this.fx = this.fx.filter((f) => f.life > 0);
      for (const f of this.text) { f.life -= dt; f.y -= 46 * dt; } this.text = this.text.filter((f) => f.life > 0);
      for (const f of this.flowers) f.age += dt;
          }

    /** One place for the weight of a moment: the picture trembles and, for the strong ones, time stops for a blink (never under 60 ms apart). */
    kick(tremble, stop = 0) {
      if (this.calm) return; const now = performance.now(); this.shake = Math.min(1, this.shake + tremble * (this.o.young ? 0.6 : 1));
      if (stop && now > (this.still || 0) + 250) this.still = now + stop * 1000;
    }
    /** Waves of dust: it rises, peaks, then leaves a few quiet seconds. Before the storm it is calm too. */
    tide() {
      const s = this.t % 30; const wave = s < 18 ? 1 : s < 25 ? 1.35 : 0.45; if (this.mission.type === 'bloom') return Math.max(0.8, wave);
      return !this.boss && this.mission.done / this.goal >= 0.88 ? Math.min(wave, 0.5) : wave;
    }
    /** A bright copy of a cloud, painted once. (A canvas filter on every cloud doubled the cost of a frame.) */
    lit(k) {
      const kept = this.brights || (this.brights = {}); if (kept[k]) return kept[k]; const s = this.S[k]; const c = document.createElement('canvas'); c.width = s.width; c.height = s.height; const x = c.getContext('2d'); x.drawImage(s, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(0, 0, c.width, c.height); return (kept[k] = c);
    }

    spawn(dt) {
      if (this.finale) return;
      this.spawnIn -= dt; if (this.spawnIn > 0 || this.dust.length > 170) return;
      const m = this.t / 60; this.spawnIn = Math.max(0.2, 0.74 - m * 0.17) / this.pace / this.tide();
      const n = 1 + Math.floor(m * 0.8);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * TAU; const r = Math.hypot(this.sw, this.sh) / 2 + rand(20, 90); const p = { x: this.hero.x + Math.cos(a) * r, y: this.hero.y + Math.sin(a) * r };
        if (p.x < 250 || p.x > W || p.y < 20 || p.y > H) { p.x = Math.max(250, Math.min(W, p.x)); p.y = Math.max(20, Math.min(H, p.y)); if (dist(p, this.hero) < 300) continue; }
        const roll = Math.random(); let d;
        if (this.t > 38 && roll < 0.05) d = { k: 'giant', hp: 9 + m * 3, r: 48, v: 34, worth: 8 };
        else if (this.t > 14 && roll < 0.24) { d = { k: 'roller', hp: 1.6, r: 20, v: 128, worth: 2 }; const b = Math.atan2(this.hero.y - p.y, this.hero.x - p.x) + rand(-0.25, 0.25); d.dx = Math.cos(b); d.dy = Math.sin(b); d.life = 11; }
        else if (this.t > 24 && roll > 0.9) d = { k: 'puff', hp: 2 + m, r: 38, v: 38, worth: 2, splits: 3 };
        else d = { k: 'puff', hp: 1 + m * 0.55, r: 24, v: rand(44, 66), worth: 1 };
        this.dust.push({ ...p, ...d, max: d.hp, hit: 0, ph: Math.random() * 6, near: {} });
      }
      this.log.maxDust = Math.max(this.log.maxDust, this.dust.length);
    }

    moveDust(dt) {
      const h = this.hero; const calm = this.stones ? 0.45 : 1; const D = this.dust;
      const cell = 60; const grid = new Map(); D.forEach((d) => { const k = (d.x / cell | 0) + ':' + (d.y / cell | 0); (grid.get(k) || grid.set(k, []).get(k)).push(d); });
      for (const d of D) {
        d.hit -= dt; let dx = h.x - d.x; let dy = h.y - d.y; const r = Math.hypot(dx, dy) || 1;
        if (d.k === 'roller') { d.life -= dt; dx = d.dx; dy = d.dy; } else { dx /= r; dy /= r; }
        for (const e of grid.get((d.x / cell | 0) + ':' + (d.y / cell | 0))) { if (e !== d && !d.isBoss) { const q = Math.hypot(d.x - e.x, d.y - e.y) || 1; if (q < 40) { dx += (d.x - e.x) / q * 0.7; dy += (d.y - e.y) / q * 0.7; } } }
        const v = d.v * calm * (d.hit > 0 && !d.isBoss ? -0.6 : 1) * (d.shut ? 0 : 1); d.x += dx * v * dt; d.y += dy * v * dt; if (!d.isBoss && World.shove(this.decor, d, d.r * 0.55, dt, dx, dy) && d.k === 'roller') { const a = Math.atan2(h.y - d.y, h.x - d.x) + rand(-0.5, 0.5); if (!d.turned) { d.turned = true; d.dx = Math.cos(a); d.dy = Math.sin(a); } }
        if (r < d.r * 0.85 + 15 && !d.shut && h.rest <= 0 && !(d.bit > this.t)) {
          d.bit = this.t + 0.8; const loss = (d.k === 'giant' ? 15 : 10) - (this.o.young ? 2 : 0); h.energy -= loss; this.say(h, `-${loss.toLocaleString('ar-EG')}`, '#b91c1c'); h.hurt = 0.35; this.A.bump(); this.kick(d.k === 'giant' || d.isBoss ? 0.55 : 0.4, 0.05); h.squash = 0.25; const push = d.k === 'giant' || d.isBoss ? 420 : 300; h.vx += (h.x - d.x) / r * push; h.vy += (h.y - d.y) / r * push;
          this.puff(h.x, h.y - 20, '#d6a86a', 6);
          if (h.energy <= 0) { h.energy = 0; h.rest = 2; this.say(h, 'استراحة ماء 💧', '#0369a1'); this.waves.push({ x: h.x, y: h.y, r: 20, to: 260, v: 420, hit: new Set(), dmg: 3, c: '#7dd3fc' }); }
        }
      }
      this.dust = D.filter((d) => !d.gone && !(d.life <= 0)); if (this.newborn) { this.dust.push(...this.newborn); this.newborn = null; }
    }

    hurt(d, n, kx = 0, ky = 0) {
      if (d.gone || d.shut) return; if (d.isBoss) { kx = ky = 0; }
      d.hp -= n; d.hit = 0.12; d.x += kx; d.y += ky;
      if (d.isBoss) { if (d.hp <= 0) { d.shut = true; d.hp = 0; this.askStones(); } } else if (d.hp <= 0) this.bloom(d); else this.fx.push({ x: d.x, y: d.y, vx: 0, vy: -40, life: 0.2, max: 0.2, s: 8, c: '#fff' });
    }

    /** Dust becomes a flower, the ground around it turns green and stars pop out. */
    bloom(d) {
      d.gone = true; this.bloomed++; if (d.k === 'giant') { this.A.burst(); this.kick(0.35, 0.06); } else this.A.splash();
      // A fat cloud bursts into three small quick ones.
      if (d.splits && !this.finale) for (let i = 0; i < d.splits; i++) { const a = i * TAU / d.splits; this.newborn = this.newborn || []; this.newborn.push({ x: d.x + Math.cos(a) * 34, y: d.y + Math.sin(a) * 34, k: 'puff', hp: 0.8, max: 0.8, r: 16, v: 88, worth: 1, hit: 0.2, ph: i, near: {} }); }
      this.flowers.push({ x: d.x, y: d.y + 8, k: 'f' + (this.bloomed % 4), s: d.k === 'giant' ? 74 : rand(34, 48), age: 0 });
      if (this.flowers.length > 420) this.flowers.shift();
      this.green(d.x, d.y, d.k === 'giant' ? 190 : 84); this.puff(d.x, d.y, '#f2dcb1', 7);
      const extra = Math.random() < 0.22 * this.lv('seeds') ? 1 : 0; const worth = d.worth + extra;
      const gold = this.lv('seeds') >= 3 || worth >= 2;
      if (worth >= 8) for (let i = 0; i < 6; i++) this.stars.push({ x: d.x + rand(-40, 40), y: d.y + rand(-40, 40), n: 2, k: 'star2', a: 0 });
      else this.stars.push({ x: d.x + 26, y: d.y + 8, n: worth, k: gold ? 'star2' : 'star1', a: 0 });
      if (this.stars.length > 260) this.stars.splice(0, 40);
      if (this.mission.type === 'bloom') this.progress(1);
    }

    puff(x, y, c, n) { if (this.calm) n = 2; for (let i = 0; i < n; i++) { const a = Math.random() * TAU; const v = rand(50, 170); this.fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 120, life: 0.45, max: 0.45, s: rand(4, 10), c }); } }
    say(p, t, c = '#0f172a') { this.text.push({ x: p.x, y: p.y - 70, t, c, life: 1.3 }); }

    pickup(dt) {
      const h = this.hero; const R = 78 * (1 + 0.55 * this.lv('magnet')) * (this.big.kite ? 1.8 : 1);
      for (const s of this.stars) {
        const r = dist(s, h); if (r < R || s.pull) { s.pull = true; s.a += dt * 1500; const v = 220 + s.a; s.x += (h.x - s.x) / (r || 1) * v * dt; s.y += (h.y - 20 - s.y) / (r || 1) * v * dt; }
        if (r < 30) { s.got = true; this.xp += s.n; this.A.star(); this.gotStar(s); }
      }
      this.stars = this.stars.filter((s) => !s.got);
      if (this.xp >= this.need && !this.finale && !this.paused && !this.stones) { // one question at a time: the stones first
        this.xp -= this.need; this.level++; this.need = Math.round(8 + this.level * 4.5 + this.level * this.level * 0.7);
        this.log.rewards.push(this.t); this.waves.push({ x: h.x, y: h.y, r: 20, to: 230, v: 520, hit: new Set(), dmg: 0.5, c: '#fde047' });
        this.A.power(); this.paused = true; this.pad = null; this.o.onLevel(this);
      }
    }

    /* ---------- tools ---------- */
    ready(k, every) { const c = this.cool; if ((c[k] = (c[k] ?? every * 0.4) - 1 / 60 * this.speedUp * this.dtk) > 0) return false; c[k] = every; return true; }

    tools(dt) {
      this.dtk = dt * 60; this.speedUp = 1 + 0.12 * this.lv('fan'); const h = this.hero; const D = this.dust;
      const water = this.lv('water');
      if (water && this.big.water) {
        if (this.ready('water', 1)) for (let i = 0; i < 10; i++) this.shot('drop', this.orbit + i * TAU / 10, 360, 1.3, 2.4, 3);
      } else if (water && this.ready('water', [1, 0.95, 0.62][water - 1])) {
        const near = D.map((d) => [dist(d, h), d]).filter((x) => x[0] < 430 * (1 + 0.22 * this.lv('measure'))).sort((a, b) => a[0] - b[0]).slice(0, water);
        near.forEach(([, d]) => this.shot('drop', Math.atan2(d.y - h.y, d.x - h.x), 470, 1, 1.4, 1));
      }
      const hp = this.lv('hoopoe');
      if (hp) {
        this.orbit += dt * (this.big.hoopoe ? 3 : 2.5); const n = this.big.hoopoe ? 8 : hp + 1; const R = this.big.hoopoe ? 150 : 88 + hp * 6; this.birds = [];
        for (let i = 0; i < n; i++) { const a = this.orbit + i * TAU / n; const b = { x: h.x + Math.cos(a) * R, y: h.y - 14 + Math.sin(a) * R, a }; this.birds.push(b);
          for (const d of D) if (Math.abs(d.x - b.x) < d.r + 22 && Math.abs(d.y - b.y) < d.r + 22 && !(d.near.b > this.t)) { d.near.b = this.t + 0.32; this.hurt(d, this.big.hoopoe ? 2.4 : 0.9 + hp * 0.2, Math.cos(a) * 14, Math.sin(a) * 14); } }
      }
      const lo = this.lv('lotus');
      if (lo && this.ready('lotus', this.big.lotus ? 1.5 : [3, 2.8, 2.1][lo - 1])) this.waves.push({ x: h.x, y: h.y, r: 24, to: this.big.lotus ? 300 : 130 + lo * 32, v: 330, hit: new Set(), dmg: this.big.lotus ? 3 : 1 + lo * 0.4, c: '#f9a8d4', follow: true });
      for (const w of this.waves) {
        w.r += w.v * dt; if (w.follow) { w.x = h.x; w.y = h.y; }
        for (const d of D) if (!w.hit.has(d)) { const r = dist(d, w); if (r < w.r + d.r) { w.hit.add(d); this.hurt(d, w.dmg, (d.x - w.x) / (r || 1) * 16, (d.y - w.y) / (r || 1) * 16); } }
      }
      this.waves = this.waves.filter((w) => w.r < w.to);
      const su = this.lv('sun');
      if (su && this.big.sun) { this.beams = [0, 1, 2, 3].map((i) => ({ a: this.t * 1.1 + i * TAU / 4, w: 46, len: 380, life: 1, on: true })); }
      else if (su && this.ready('sun', 2.3)) { const a = Math.atan2(h.fy, h.fx); (su > 1 ? [a, a + Math.PI] : [a]).forEach((b) => this.beams.push({ a: b, w: su > 2 ? 64 : 42, len: 430, life: 0.4, hit: new Set() })); }
      for (const b of this.beams) {
        if (!b.on) b.life -= dt; const ca = Math.cos(b.a); const sa = Math.sin(b.a);
        for (const d of D) { const dx = d.x - h.x; const dy = d.y - h.y; const al = dx * ca + dy * sa; if (al < 0 || al > b.len || Math.abs(dx * sa - dy * ca) > b.w / 2 + d.r * 0.7) continue; if (b.on ? d.near.s > this.t : b.hit.has(d)) continue; if (b.on) d.near.s = this.t + 0.25; else b.hit.add(d); this.hurt(d, b.on ? 1.8 : 1.4 + su * 0.5, ca * 8, sa * 8); }
      }
      this.beams = this.beams.filter((b) => b.life > 0 && (!b.on || this.big.sun)); if (!this.big.sun) this.beams = this.beams.filter((b) => !b.on);
      const ki = this.lv('kite');
      if (ki && this.ready('kite', this.big.kite ? 1.5 : [2, 1.9, 1.4][ki - 1])) { const n = this.big.kite ? 5 : ki > 1 ? 2 : 1; const a = Math.atan2(h.fy, h.fx); for (let i = 0; i < n; i++) this.shot('kite', a + (n > 2 ? i * TAU / n : i * Math.PI), ki > 2 ? 440 : 360, 99, 1.5 + ki * 0.3, 99, true); }
      for (const s of this.shots) {
        s.life -= dt; s.spin += dt * 9;
        if (s.back) { s.age += dt; const turn = 0.62; if (s.age > turn) { const r = dist(s, h) || 1; const v = s.v * Math.min(1.7, (s.age - turn) * 2.6); s.vx = (h.x - s.x) / r * v; s.vy = (h.y - s.y) / r * v; if (r < 32) s.life = 0; } else { const k = 1 - s.age / turn; s.vx = Math.cos(s.a) * s.v * (0.25 + k); s.vy = Math.sin(s.a) * s.v * (0.25 + k); } }
        s.x += s.vx * dt; s.y += s.vy * dt;
        for (const d of D) if (!d.gone && Math.abs(d.x - s.x) < d.r + 14 && Math.abs(d.y - s.y) < d.r + 14 && !(s.seen.get(d) > this.t)) { s.seen.set(d, this.t + (s.back ? 0.35 : 9)); this.hurt(d, s.dmg, s.vx * 0.03, s.vy * 0.03); if (--s.pierce <= 0) { s.life = 0; break; } }
        if (s.back && this.big.kite) for (const st of this.stars) if (Math.abs(st.x - s.x) < 60 && Math.abs(st.y - s.y) < 60) st.pull = true;
      }
      this.shots = this.shots.filter((s) => s.life > 0);
    }

    shot(k, a, v, life, dmg, pierce, back) { const h = this.hero; this.shots.push({ k, a, v, x: h.x, y: h.y - 16, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: back ? 4 : life, dmg, pierce, back, age: 0, spin: a, seen: new Map() }); }

    /* ---------- friends called from the board ---------- */
    addFriends(list) { const h = this.hero; list.forEach((f, i) => this.friends.push({ ...f, x: h.x + 40 * (i - 1), y: h.y + 40, cool: 0.4 + i * 0.3, flip: 1, hop: 0 })); if (list.length) this.say(h, 'أصدقائي معي!', '#047857'); }
    walkFriends(dt) {
      const h = this.hero;
      this.friends.forEach((f, i) => {
        f.cool -= dt; f.hop = Math.max(0, f.hop - dt); let to = { x: h.x + Math.cos(i * 2.1 + 2) * 64, y: h.y + 30 + Math.sin(i * 2.1 + 2) * 40 }; let v = 230;
        if (f.k === 'cat') { // runs to the nearest cloud and pounces
          let best = null; let bd = f.big ? 330 : 240; for (const d of this.dust) { const r = dist(d, h); if (r < bd && !d.shut) { bd = r; best = d; } }
          if (best) { to = best; v = 330; if (dist(f, best) < best.r + 26 && f.cool <= 0) { f.cool = f.big ? 0.35 : 0.55; f.hop = 0.25; for (const d of this.dust) if (d === best || (f.big && dist(d, f) < 80)) this.hurt(d, f.big ? 3 : 1.6); } }
        } else if (f.k === 'turtle') { if (f.cool <= 0) { f.cool = f.big ? 2 : 2.8; f.hop = 0.25; this.waves.push({ x: f.x, y: f.y, r: 16, to: f.big ? 210 : 140, v: 260, hit: new Set(), dmg: f.big ? 2.6 : 1.5, c: '#5eead4' }); h.energy = Math.min(h.max || 100, h.energy + (f.big ? 5 : 2)); }
        } else { // the ibis brings stars that were left behind
          let best = null; let bd = f.big ? 620 : 420; for (const s of this.stars) { if (s.pull) continue; const r = dist(s, h); if (r < bd) { bd = r; best = s; } } if (best) { to = best; v = f.big ? 520 : 390; if (dist(f, best) < 34) best.pull = true; }
        }
        const r = dist(f, to) || 1; const s = Math.min(v, r * 5); f.x += (to.x - f.x) / r * s * dt; f.y += (to.y - f.y) / r * s * dt; if (Math.abs(to.x - f.x) > 8) f.flip = to.x < f.x ? -1 : 1;
      });
    }

    /* ---------- missions ---------- */
    progress(n) {
      this.mission.done += n; this.o.onProgress(this.mission.done, this.goal);
      if (!this.chest && !this.boss && this.mission.done >= this.goal / 2) this.dropChest();
      if (this.mission.done >= this.goal && !this.boss) this.storm();
    }

    /** Half way: a chest in sight. It holds one free choice of power, and says so. */
    dropChest() {
      const h = this.hero; const a = Math.random() * TAU;
      this.chest = { x: Math.max(330, Math.min(W - 120, h.x + Math.cos(a) * 260)), y: Math.max(150, Math.min(H - 120, h.y + Math.sin(a) * 220)), got: false };
      this.say(this.chest, 'صندوق!', '#b45309'); this.A.chest();
    }

    /** The last minute: the storm itself. Tools wear each ring down, a right answer opens it, and dust becomes a garden. */
    storm() {
      const h = this.hero; const side = h.x > W / 2 ? -1 : 1;
      this.boss = { x: Math.max(420, Math.min(W - 160, h.x + side * 420)), y: Math.max(200, Math.min(H - 160, h.y + 50)), k: this.o.young ? 'sleepy' : 'giant', r: this.o.young ? 62 : 95, hp: 1, max: 1, ring: 3, v: 26, worth: 0, hit: 0, ph: 0, near: {}, isBoss: true, born: 0 };
      this.ringHp(); this.dust.push(this.boss); this.stones = null; this.spot = null; this.waitJob = 0; this.quest = false; this.tip(''); this.A.wind(); this.kick(0.85);
      this.say(this.boss, this.o.young ? 'السحابة عايزة تنام' : 'قلب العاصفة!', '#9f1239'); this.o.onBoss(this);
    }
    ringHp() { const b = this.boss; b.max = b.hp = (this.o.young ? 28 + this.hard * 12 : 46) + this.level * 8; b.shut = false; }
    ringDown() {
      const b = this.boss; b.ring--; this.A.burst(); this.kick(0.7, 0.11); this.waves.push({ x: b.x, y: b.y, r: 40, to: 460, v: 560, hit: new Set([b]), dmg: 9, c: '#f9a8d4' }); this.green(b.x, b.y, 320); this.puff(b.x, b.y, '#fde047', 26); this.o.onBoss(this);
      for (let i = 0; i < 8; i++) this.stars.push({ x: b.x + rand(-90, 90), y: b.y + rand(-90, 90), n: 1, k: 'star3', a: 0 });
      if (b.ring > 0) return this.ringHp();
      this.bossDone = true; b.gone = true; this.flowers.push({ x: b.x, y: b.y + 60, k: 'f0', s: 190, age: 0 }); this.dust = this.dust.filter((d) => d !== b); this.A.big(); this.finale = 0.001;
    }

    missionStep(dt) {
      const h = this.hero; const m = this.mission.type;
      if (m === 'rescue') {
        let ahead = h; let n = 0;
        for (const d of this.things) {
          if (d.home) continue;
          if (!d.got) { if (dist(d, h) < 52) { if (this.things.filter((q) => q.got && !q.home).length >= 4) { if (!(this.told > this.t)) { this.told = this.t + 3; this.say(d, 'نوصّل دول الأول!', '#a16207'); } continue; } d.got = true; d.safe = this.t + 4; if (d.gold && !d.paid) { d.paid = true; for (let i = 0; i < 8; i++) this.stars.push({ x: d.x + rand(-50, 50), y: d.y + rand(-50, 50), n: 1, k: 'star2', a: 0 }); } this.A.card(6); this.say(d, d.gold ? 'أنا البطة الذهبية!' : 'وجدتني!', '#a16207'); } continue; }
          const r = dist(d, ahead); const gap = 40; if (r > gap) { d.x += (ahead.x - d.x) / r * (r - gap) * Math.min(1, dt * 9); d.y += (ahead.y - d.y) / r * (r - gap) * Math.min(1, dt * 9); } ahead = d; n++;
          // Clouds like to carry a duckling away; it is never lost, only a few steps back.
          if (!this.o.young && d.safe < this.t && this.dust.some((q) => !q.isBoss && dist(q, d) < q.r + 12)) { d.got = false; d.safe = this.t + 4; d.x = Math.max(320, Math.min(W - 80, d.x + rand(-170, 170))); d.y = Math.max(120, Math.min(H - 80, d.y + rand(-170, 170))); this.say(d, 'الغبار أخدني!', '#9a3412'); this.puff(d.x, d.y, '#d6a86a', 8); continue; }
          if (dist(d, this.nest) < 92 || (dist(h, this.nest) < 70)) { d.home = true; d.x = this.nest.x + rand(-34, 34); d.y = this.nest.y + rand(-14, 6); this.puff(d.x, d.y, '#fde047', 10); this.A.right(); this.green(d.x, d.y, 160); this.progress(1); }
        }
      }
      if (m === 'wells') for (const w of this.things) if (w.fill < 1 && dist(w, h) < 105) {
        w.fill += dt / 3.2; if (w.fill >= 1) { w.fill = 1; this.A.right(); this.green(w.x, w.y, 330); this.waves.push({ x: w.x, y: w.y, r: 30, to: 330, v: 420, hit: new Set(), dmg: 9, c: '#7dd3fc' }); this.puff(w.x, w.y - 30, '#38bdf8', 18); this.say(w, 'الماء رجع!', '#0369a1'); this.progress(1); }
      }
      if (this.stones && !this.finale) for (const s of this.stones) if (!s.off && dist(s, h) < 58) {
        if (s.right) {
          this.o.onAnswer(true, this.stoneQ); this.A.right(); if (this.mission.type === 'lanterns') this.things.push({ x: s.x, y: s.y, kind: 'lantern' }); else this.flowers.push({ x: s.x, y: s.y + 20, k: 'sunflower', s: 96, age: 0 }); this.green(s.x, s.y, 300); this.puff(s.x, s.y, '#fde047', 20);
          this.waves.push({ x: s.x, y: s.y, r: 20, to: 420, v: 520, hit: new Set(), dmg: 9, c: '#fde047' }); this.say(s, window.Cheer.word({ level: 1 + Math.floor((this.lv || this.level || 1) / 3) }).text, '#047857'); this.xp += 3; this.stones = null; this.o.onStoneRight(this.stoneQ); this.rain(4); if (this.boss) this.ringDown(); else if (this.quest) this.questWon(); else this.progress(1);
          if (!this.finale && !this.boss) this.nextStones = this.t + 2.6;
        } else { s.off = true; this.A.wrong(); this.o.onAnswer(false, this.stoneQ); this.o.onStoneWrong(this.stoneQ, s.text); }
        break;
      }
      if (m === 'lanterns' && !this.stones && !this.finale && !this.boss && this.t > (this.nextStones || 0)) this.askStones();
      const ch = this.chest;
      if (ch && !ch.got && dist(ch, h) < 60) { ch.got = true; this.log.rewards.push(this.t); this.puff(ch.x, ch.y, '#fde047', 24); this.A.power(); this.paused = true; this.pad = null; this.o.onChest(this); }
      if (this.finale) this.ending(dt);
    }

    /** The whole desert blooms outwards from the hero, then every star flies in. */
    ending(dt) {
      const h = this.hero; this.finale += dt; this.stones = null; const r = this.finale * 620;
      for (const d of this.dust) if (!d.gone && !d.isBoss && dist(d, h) < r) this.bloom(d);
      this.dust = this.dust.filter((d) => !d.gone);
      if (this.finale < 1.9 && Math.random() < dt * 40) { const a = Math.random() * TAU; const q = Math.min(r, 900) * Math.sqrt(Math.random()); const p = { x: h.x + Math.cos(a) * q, y: h.y + Math.sin(a) * q }; if (p.x > 250 && p.y > 40) { this.green(p.x, p.y, 220); this.flowers.push({ ...p, k: 'f' + (Math.random() * 4 | 0), s: rand(36, 56), age: 0 }); } }
      if (this.finale > 1.1) this.stars.forEach((s) => { s.pull = true; });
      if (this.finale > 2.8 && !this.over) { this.over = true; this.paused = true; this.o.onEnd(this); }
    }

    target() {
      if (this.chest && !this.chest.got) return this.chest; if (this.boss) return this.boss.gone ? null : this.boss;
      const h = this.hero; const m = this.mission.type; const best = (l) => l.sort((a, b) => dist(a, h) - dist(b, h))[0];
      if (m === 'rescue') { const w = this.things.filter((d) => !d.got); const f = this.things.filter((d) => d.got && !d.home); return (f.length >= 4 || !w.length) && f.length ? this.nest : best(w); }
      if (m === 'wells') return best(this.things.filter((w) => w.fill < 1));
      return this.jobTarget();
    }

    /* ---------- drawing ---------- */
    draw() {
      const c = this.cx; const z = this.zoom; const h = this.hero; const sw = this.sw; const sh = this.sh;
      const top = 120; // the bar on top covers a little of the view
      let ox = Math.max(0, Math.min(W - sw, h.x - sw / 2)); let oy = Math.max(-top, Math.min(H - sh, h.y - sh / 2 - 23));
      if (sw > W) ox = (W - sw) / 2; this.ox = ox; this.oy = oy;
      if (this.shake) { const q = this.shake * this.shake; const n = performance.now() / 1000; ox += 15 * q * (0.6 * Math.sin(n * 51) + 0.4 * Math.sin(n * 83 + 1)); oy += 11 * q * (0.6 * Math.sin(n * 59 + 2) + 0.4 * Math.sin(n * 97)); }
      c.setTransform(z, 0, 0, z, 0, 0); c.fillStyle = this.place.edge; c.fillRect(0, 0, sw, sh); c.translate(-ox, -oy);
      c.drawImage(this.gr, 0, 0, W, H);
      const seen = (p, m = 120) => p.x > ox - m && p.x < ox + sw + m && p.y > oy - m && p.y < oy + sh + m;
      c.lineCap = 'round'; // light moving on the water
      for (let i = 0; i < 46; i++) { const y = ((i * 41 - this.t * 38) % H + H) % H; if (y < oy - 20 || y > oy + sh + 20) continue; const x = -10 + (i * 53) % 150 + Math.sin(y / 230) * 34; c.strokeStyle = i % 3 ? 'rgba(190,230,240,.32)' : 'rgba(255,255,255,.62)'; c.lineWidth = i % 3 ? 3 : 2; const q = 9 + i % 5 * 4 + Math.sin(this.t * 2 + i) * 5; c.beginPath(); c.moveTo(x - q, y); c.quadraticCurveTo(x, y + 4, x + q, y); c.stroke(); }
      const sp = (k, x, y, w, hgt = w) => c.drawImage(this.S[k], x - w / 2, y - hgt, w, hgt);
      const shade = (x, y, w) => { c.fillStyle = 'rgba(69,40,10,.2)'; c.beginPath(); c.ellipse(x + w * 0.5, y + w * 0.06, w * 1.35, w * 0.36, 0.12, 0, TAU); c.fill(); c.fillStyle = 'rgba(48,26,6,.22)'; c.beginPath(); c.ellipse(x, y, w * 0.8, w * 0.24, 0, 0, TAU); c.fill(); };
      for (const f of this.flowers) if (seen(f, 60)) { const g = Math.min(1, f.age * 4); const s = f.s * (g < 1 ? g * 1.15 : 1); c.save(); c.translate(f.x, f.y); c.rotate(this.calm ? 0 : Math.sin(this.t * 2 + f.x) * 0.07); c.drawImage(this.S[f.k], -s / 2, -s, s, s); c.restore(); }
      for (const w of this.waves) { c.globalAlpha = Math.max(0, 1 - w.r / w.to) * 0.75; c.strokeStyle = w.c; c.lineWidth = 16; c.beginPath(); c.arc(w.x, w.y, w.r, 0, TAU); c.stroke(); c.globalAlpha *= 0.3; c.fillStyle = w.c; c.fill(); c.globalAlpha = 1; }
      for (const b of this.beams) { c.save(); c.translate(h.x, h.y - 14); c.rotate(b.a); const g = c.createLinearGradient(0, 0, b.len, 0); g.addColorStop(0, 'rgba(253,224,71,.85)'); g.addColorStop(1, 'rgba(253,224,71,0)'); c.fillStyle = g; const bw = b.w * (b.on ? 1 : Math.min(1, b.life * 5)); c.beginPath(); c.moveTo(0, -bw * 0.2); c.lineTo(b.len, -bw / 2); c.lineTo(b.len, bw / 2); c.lineTo(0, bw * 0.2); c.fill(); c.restore(); }
      for (const s of this.stars) if (seen(s, 20)) { const b = this.calm ? 0 : Math.sin(this.t * 5 + s.x) * 3; sp(s.k, s.x, s.y + 12 + b, s.n > 1 ? 30 : 24); }
      if (this.nest) { sp('nest', this.nest.x, this.nest.y + 40, 130); }

      this.jobUnder(c);
      for (const s of this.sprays) if (seen(s, 220)) { shade(s.x, s.y, 14); }
      const list = [];
      for (const s of this.sprays) if (seen(s, 260)) list.push([s.y, () => this.sprayDraw(c, s)]);
      for (const d of this.decor) if (seen(d, 200)) list.push([d.y, () => { shade(d.x, d.y - 4, d.s * 0.36); sp(d.k, d.x, d.y, d.s); }]);
      if (this.chest && !this.chest.got) list.push([this.chest.y, () => { const b = this.calm ? 0 : Math.abs(Math.sin(this.t * 4)) * 12; shade(this.chest.x, this.chest.y, 30); sp('chest', this.chest.x, this.chest.y - b, 74); }]);
      for (const d of this.dust) if (seen(d, 160)) list.push([d.y + d.r, () => {
        const wob = this.calm ? 0 : Math.sin(this.t * 6 + d.ph) * 0.07; const s = d.r * 2.5; shade(d.x, d.y + d.r, d.r * 0.8);
        c.save(); c.translate(d.x, d.y + d.r); if (d.k === 'roller') { c.translate(0, -d.r); c.rotate(this.t * 7 * Math.sign(d.dx || 1)); c.translate(0, d.r); } else { const p = d.hit > 0 && !this.calm ? Math.min(1, d.hit / 0.12) * 0.16 : 0; c.scale(1 + wob + p, 1 - wob - p); }
        if (d.shut) c.globalAlpha = 0.45;
        c.drawImage(d.hit > 0 ? this.lit(d.k) : this.S[d.k], -s / 2, -s * 0.95, s, s); c.restore();
        if (d.isBoss) { // rings around the storm: how many are left, and how worn this one is
          for (let i = 0; i < d.ring; i++) { c.strokeStyle = d.shut ? 'rgba(148,163,184,.8)' : ['#e11d48', '#f97316', '#fbbf24'][i]; c.lineWidth = 9; const last = i === d.ring - 1; c.beginPath(); c.arc(d.x, d.y, d.r + 22 + i * 15, -TAU / 4, -TAU / 4 + TAU * (last && !d.shut ? Math.max(0.02, d.hp / d.max) : 1)); c.stroke(); }
        }
      }]);
      for (const o of this.things) if (seen(o, 100)) list.push([o.y, () => {
        if (o.kind === 'duck') { const b = o.got && !o.home ? Math.abs(Math.sin(this.t * 9 + o.x * 0.01)) * 6 : 0; shade(o.x, o.y, 15); if (o.gold) { c.fillStyle = 'rgba(253,224,71,.55)'; c.beginPath(); c.arc(o.x, o.y - 20 - b, 32 + Math.sin(this.t * 5) * 4, 0, TAU); c.fill(); } sp('duck', o.x, o.y - b, o.gold ? 54 : 44); }
        if (o.kind === 'well') { shade(o.x, o.y, 50); sp(o.fill >= 1 ? 'wellFull' : 'wellDry', o.x, o.y + 12, 118); if (o.fill < 1) { c.lineWidth = 12; c.strokeStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(o.x, o.y - 40, 84, 0, TAU); c.stroke(); c.strokeStyle = '#0284c7'; c.beginPath(); c.arc(o.x, o.y - 40, 84, -TAU / 4, -TAU / 4 + TAU * o.fill); c.stroke(); } }
        if (o.kind === 'lantern') sp('lanternOn', o.x, o.y + 10, 92); this.jobDraw(c, o, sp, shade);
      }]);
      for (const f of this.friends) list.push([f.y, () => { const s = f.big ? 74 : 50; const up = f.hop * 60 + (this.calm ? 0 : Math.abs(Math.sin(this.t * 8 + f.x * 0.02)) * 4); shade(f.x, f.y, s * 0.34); c.save(); c.translate(f.x, f.y - up); c.scale(f.k === 'ibis' ? -f.flip : f.flip, 1); c.drawImage(this.S[f.k], -s / 2, -s, s, s); c.restore(); }]);
      list.push([h.y, () => {
        shade(h.x, h.y, 24); c.save(); c.translate(h.x, h.y); if (h.hurt > 0) c.globalAlpha = 0.7; this.heroDraw(c, h, this.S[this.mission.hat]); c.restore(); c.globalAlpha = 1;
        c.lineWidth = 7; c.strokeStyle = 'rgba(15,23,42,.35)'; c.beginPath(); c.moveTo(h.x - 26, h.y + 13); c.lineTo(h.x + 26, h.y + 13); c.stroke();
        c.strokeStyle = h.energy < h.max * 0.3 ? '#f97316' : '#0ea5e9'; c.beginPath(); c.moveTo(h.x - 26, h.y + 13); c.lineTo(h.x - 26 + 52 * Math.max(0.01, h.energy / (h.max || 100)), h.y + 13); c.stroke();
      }]);
      list.sort((a, b) => a[0] - b[0]).forEach((x) => x[1]());

      this.jobOver(c);
      if (this.birds && this.lv('hoopoe')) for (const b of this.birds) { c.save(); c.translate(b.x, b.y); if (Math.sin(b.a) > 0) c.scale(1, 1); else c.scale(-1, 1); c.drawImage(this.S.hoopoe, -24, -24 + Math.sin(this.t * 16 + b.a) * 3, 48, 48); c.restore(); }
      for (const s of this.shots) { c.save(); c.translate(s.x, s.y); c.rotate(s.k === 'kite' ? s.spin : s.a - Math.PI / 2 + Math.PI); const w = s.k === 'kite' ? 52 : 26; c.drawImage(this.S[s.k], -w / 2, -w / 2, w, w); c.restore(); }
      if (this.stones) for (const s of this.stones) {
        c.save(); c.translate(s.x, s.y); c.globalAlpha = s.off ? 0.4 : 1; c.font = '900 30px "Readex Pro", Cairo, sans-serif'; const w = Math.max(96, c.measureText(s.text).width + 44); const p = this.calm || s.off ? 0 : Math.sin(this.t * 4) * 3;
        c.fillStyle = 'rgba(69,40,10,.25)'; c.beginPath(); c.ellipse(0, 34, w * 0.55, 16, 0, 0, TAU); c.fill();
        c.fillStyle = '#8a6a4a'; c.beginPath(); c.roundRect(-w / 2, -34, w, 66, 22); c.fill(); c.fillStyle = s.off ? '#cbd5e1' : '#fff7e0'; c.beginPath(); c.roundRect(-w / 2, -42 - p, w, 62, 22); c.fill(); c.lineWidth = 5; c.strokeStyle = '#b45309'; c.stroke();
        c.fillStyle = '#451a03'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = /[\u0600-\u06FF]/.test(s.text) ? 'rtl' : 'ltr'; c.fillText(s.text, 0, -10 - p); c.restore();
      }
      for (const f of this.fx) { c.globalAlpha = f.life / f.max; c.fillStyle = f.c; c.beginPath(); c.arc(f.x, f.y, f.s * f.life / f.max, 0, TAU); c.fill(); } c.globalAlpha = 1;
      c.textAlign = 'center'; c.direction = 'rtl'; c.lineJoin = 'round';
      for (const f of this.text) { c.globalAlpha = Math.min(1, f.life * 2); const u = this.calm ? 1 : Math.min(1, (1.3 - f.life) / 0.18) - 1; const pop = this.calm ? 1 : 1 + 2.7 * u * u * u + 1.7 * u * u; c.font = `900 ${Math.round(26 * Math.max(0.3, pop))}px "Readex Pro", Cairo, sans-serif`; c.lineWidth = 7; c.strokeStyle = '#fff'; c.strokeText(f.t, f.x, f.y); c.fillStyle = f.c; c.fillText(f.t, f.x, f.y); } c.globalAlpha = 1;

      if (this.sun !== sw + sh) { this.sun = sw + sh; const g = c.createRadialGradient(sw * 0.3, sh * 0.2, sh * 0.2, sw * 0.5, sh * 0.5, Math.max(sw, sh) * 0.72); g.addColorStop(0, 'rgba(255,240,200,.13)'); g.addColorStop(0.55, 'rgba(255,240,200,0)'); g.addColorStop(1, 'rgba(74,40,10,.2)'); this.sunlight = g; }
      c.save(); c.translate(ox, oy); c.fillStyle = this.sunlight; c.fillRect(0, 0, sw, sh); c.restore();

      // arrows to things that are off the screen
      const marks = this.stones ? this.stones.filter((s) => !s.off) : (!this.chest || this.chest.got) && this.jobMarks() || [this.target()].filter(Boolean);
      for (const g of marks) if (!seen(g, -30)) {
        const cx = ox + sw / 2; const cy = oy + sh / 2; const a = Math.atan2(g.y - cy, g.x - cx); const k = Math.min((sw / 2 - 46) / Math.abs(Math.cos(a) || 1e-6), (sh / 2 - (a < 0 ? 158 : 84)) / Math.abs(Math.sin(a) || 1e-6));
        c.save(); c.translate(cx + Math.cos(a) * k, cy + Math.sin(a) * k); c.rotate(a); c.fillStyle = '#e11d48'; c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.moveTo(28, 0); c.lineTo(-14, -20); c.lineTo(-4, 0); c.lineTo(-14, 20); c.closePath(); c.stroke(); c.fill(); c.restore();
        if (g.text) { c.save(); c.translate(cx + Math.cos(a) * (k - 52), cy + Math.sin(a) * (k - 40)); c.font = '900 22px "Readex Pro", Cairo, sans-serif'; c.lineWidth = 7; c.strokeStyle = '#fff'; c.fillStyle = '#451a03'; c.textBaseline = 'middle'; c.direction = 'ltr'; c.strokeText(g.text, 0, 0); c.fillText(g.text, 0, 0); c.restore(); }
      }
      if (this.pad) { const s = this.cv.width / this.vw; const b = this.cv.getBoundingClientRect(); c.setTransform(s, 0, 0, s, 0, 0); c.globalAlpha = 0.35; c.fillStyle = '#0f172a'; c.beginPath(); c.arc(this.pad.x - b.left, this.pad.y - b.top, 58, 0, TAU); c.fill(); c.globalAlpha = 0.75; c.fillStyle = '#fff'; c.beginPath(); c.arc(this.pad.cx - b.left, this.pad.cy - b.top, 26, 0, TAU); c.fill(); c.globalAlpha = 1; }
    }

    run() {
      let last = performance.now(); const fps = this.frames = [];
      const tick = (n) => {
        if (this.dead) return; const real = (n - last) / 1000; last = n; if (real < 1 && !document.hidden) { fps.push(real); if (fps.length > 240) fps.shift(); }
        this.shake = Math.max(0, this.shake - Math.min(0.1, real) * 1.4);
        if (!this.paused && n > (this.still || 0)) this.step(Math.max(0, Math.min(0.04, real))); this.draw(); if (this.bar || (this.bar = document.querySelector('.xp b'))) { if (!this.bar.isConnected) this.bar = null; else this.bar.style.width = `${Math.min(100, this.xp / this.need * 100)}%`; } requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }

    /* ---------- powers to offer ---------- */
    offers(n) {
      const evolve = Object.keys(POWERS).filter((k) => POWERS[k].tool && this.lv(k) >= 3 && !this.big[k] && this.lv(POWERS[k].mate)).map((k) => ({ k, big: true }));
      const owned = Object.keys(this.powers).filter((k) => POWERS[k]); const tools = owned.filter((k) => POWERS[k].tool).length; const helps = owned.length - tools;
      const free = Object.keys(POWERS).filter((k) => this.lv(k) < 3 && (this.lv(k) || (POWERS[k].tool ? tools < 4 : helps < 4)));
      // Partners of what the child already owns come up more often, so a plan can work.
      const weight = (k) => (this.lv(k) ? 3 : 1) + (owned.some((o) => POWERS[o].mate === k || POWERS[k].mate === o) ? 2 : 0) + (tools < 2 && POWERS[k].tool ? 2 : 0);
      const out = evolve.slice(0, 1); const pool = free.slice();
      while (out.length < n && pool.length) { let r = Math.random() * pool.reduce((s, k) => s + weight(k), 0); const i = pool.findIndex((k) => (r -= weight(k)) <= 0); const k = pool.splice(Math.max(0, i), 1)[0]; out.push({ k, lv: this.lv(k) + 1 }); }
      return out;
    }

    take(o) {
      if (o.big) { this.big[o.k] = true; this.A.big(); if (!this.stones) this.say(this.hero, POWERS[o.k].big + '!', '#b45309'); this.waves.push({ x: this.hero.x, y: this.hero.y, r: 20, to: 520, v: 620, hit: new Set(), dmg: 6, c: '#fde047' }); } else this.powers[o.k] = o.lv;
      this.paused = false;
    }
  }
  World.POWERS = POWERS; World.MISSIONS = MISSIONS;
  window.KeepersWorld = World;
})();
