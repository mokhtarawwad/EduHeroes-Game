/**
 * Ten long stages inside every place. A stage is a row of road pieces chosen by a fixed seed, so it is always the same road, but no two are alike:
 * every stage has its own kind (houses, water, cave, ladders, chase, sky …), and every place has its own ground, animals, carrier, houses and special pieces.
 * Piece: w = squares wide, g = squares without ground, i = things [kind, column, row, more]. Row 7 is the ground; letters float at row 3, boxes at row 1, so there is air above the hero.
 */
(() => {
  const row = (k, a, b, r, m) => Array.from({ length: b - a + 1 }, (_, i) => [k, a + i, r, m]); const arc = (a, n, r = 3) => Array.from({ length: n }, (_, i) => ['s', a + i, r - (i > 0 && i < n - 1 ? 1 : 0)]); const span = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i); const e = (c, r = 6, px = 40) => ['e', c, r, px];
  const KINDS = ['road', 'town', 'river', 'cave', 'tower', 'chase', 'sky', 'river', 'town', 'all']; const NAMES = ['الطريق', 'البيوت', 'الميّه', 'المغارة', 'السلالم', 'المطاردة', 'السحاب', 'المراكب', 'بالليل', 'الكبيرة']; const TIME = ['day', 'day', 'sunset', 'cave', 'day', 'storm', 'sky', 'sunset', 'night', 'gold'];
  const P = {
    run: () => ({ w: 13, i: [...arc(2, 5), ['L', 10, 3]] }), ask: () => ({ w: 11, i: [['b', 3, 1], ['?', 4, 1], ['b', 5, 1], ['s', 8, 3], ['s', 9, 3]] }), puz: () => ({ w: 11, i: [['!', 5, 1], ['s', 2, 3], ['L', 8, 3]] }), check: () => ({ w: 6, i: [['k', 2, 5]] }),
    bricks: () => ({ w: 13, i: [...row('b', 3, 7, 1), ['s', 4, 0], ['s', 6, 0], e(5), ['L', 10, 3]] }), hid: () => ({ w: 13, i: [['s', 5, 3], ['s', 5, 2], ['h', 5, 1, 'K'], ['L', 9, 3], e(10)] }), bag: () => ({ w: 11, i: [['p', 3, 5], e(8), ['L', 6, 3]] }),
    gap1: () => ({ w: 11, g: [4, 5], i: [['s', 4, 3], ['s', 5, 3], ['L', 8, 3]] }), gap2: (d, big) => ({ w: 13, g: big ? [4, 5, 6] : [5, 6], i: [['s', 4, 3], ['s', 5, 2], ['s', 6, 3], ['L', 10, 3]] }),
    steps: () => ({ w: 14, i: [...row('o', 3, 8, 6), ...row('o', 5, 7, 5), ['L', 6, 1], ['s', 3, 2], ['s', 8, 2], ['s', 11, 3]] }), stairs: () => ({ w: 17, i: [...row('o', 3, 12, 6), ...row('o', 5, 11, 5), ...row('o', 7, 10, 4), ['L', 8, 0], ['s', 9, 0], ['s', 5, 1], ['s', 12, 2], ['s', 15, 3]] }),
    plat: () => ({ w: 14, i: [...row('=', 2, 4, 5), ...row('=', 6, 8, 3), ['s', 3, 1], ['L', 7, -1], ['s', 8, -1], ['s', 11, 3], e(10)] }), foe: () => ({ w: 11, i: [e(6), ['s', 3, 3], ['L', 9, 3]] }), foes: () => ({ w: 15, i: [e(4), e(10), ['L', 7, 3], ['s', 13, 3]] }),
    tree: () => ({ w: 21, i: [['T', 4, 2], ...row('=', 9, 11, 1), ...row('=', 14, 16, 2), ['s', 9, -2], ['s', 10, -2], ['K', 15, 1], ['L', 11, 4], e(9), ['s', 18, 3]] }), cactus: () => ({ w: 13, i: [['q', 4, 6], ['q', 9, 6], ['s', 4, 2], ['L', 6, 3], ['s', 9, 2]] }),
    house: () => ({ w: 12, i: [['D', 5, 3], ['s', 1, 3], ['L', 10, 3]] }), pipe: () => ({ w: 11, i: [['U', 4, 5], ['s', 4, 1], ['s', 5, 1], ['L', 8, 3]] }), out: () => ({ w: 9, i: [['V', 3, 5], ['s', 7, 3]] }),
    chase: () => ({ w: 23, i: [['x', 15, 6], ...row('o', 6, 7, 6), ['s', 6, 2], ['L', 11, 3], ['s', 17, 3], ['s', 18, 3], ...row('=', 18, 20, 4)] }), mount: () => ({ w: 31, i: [['C', 3, 6], e(10), ['s', 9, 3], ['q', 14, 6], ['L', 14, 1], e(19), ['s', 20, 3], ['q', 24, 6], ['s', 24, 1], ['f', 28, 5]] }), hoopoe: () => ({ w: 19, i: [['H', 3, 3], ...arc(7, 3, 2), ['L', 11, 1], ...arc(13, 4, 1)] }),
    spring: () => ({ w: 15, i: [['j', 3, 6], ...row('=', 5, 9, 1), ['s', 5, 0], ['L', 7, 0], ['s', 9, 0], ['s', 3, 2], ['s', 12, 3]] }), bounce: () => ({ w: 16, g: span(4, 9), i: [['J', 4, 6], ['J', 6, 6], ['J', 8, 6], ['s', 5, 2], ['L', 7, 2], ['s', 9, 2], ['s', 12, 3]] }),
    crumb: () => ({ w: 15, g: span(4, 9), i: [...row('c', 4, 9, 7), ['s', 5, 3], ['L', 7, 3], ['s', 9, 3]] }), island: () => ({ w: 17, g: [3, 4, 7, 8, 11, 12], i: [['s', 3, 3], ['s', 4, 3], ['L', 5, 3], ['s', 8, 3], ['b', 9, 1], ['s', 12, 3]] }),
    carry: () => ({ w: 18, g: span(4, 11), i: [['m', 4, 7, 6], ['s', 6, 3], ['L', 8, 3], ['s', 10, 3], ['s', 15, 3]] }), croc: () => ({ w: 15, g: [4, 5, 9, 10], i: [['R', 4.4, 7], ['R', 9.4, 7, 1], ['s', 4, 1], ['L', 7, 3], ['s', 10, 1]] }), bridge: () => ({ w: 18, g: span(4, 12), i: [['d', 4, 7, 3, 0], ['d', 7, 7, 3, 1], ['d', 10, 7, 3, 2], ['s', 5, 3], ['L', 8, 3], ['s', 11, 3]] }),
    wheel: () => ({ w: 17, g: span(4, 11), i: [['w', 7, 4, 0], ['w', 7, 4, 1], ['w', 7, 4, 2], ['w', 7, 4, 3], ['L', 7, 0], ['s', 5, 2], ['s', 10, 2], ['s', 14, 3]] }), pend: () => ({ w: 17, g: span(4, 11), i: [['n', 7, -1], ['L', 7, 1], ['s', 5, 2], ['s', 10, 2], ['s', 14, 3]] }), bubble: () => ({ w: 17, g: span(4, 11), i: [['y', 4, 7, 0], ['y', 7, 7, 1.6], ['y', 10, 7, .8], ['s', 5, 1], ['L', 8, 0], ['s', 11, 1]] }),
    lift: () => ({ w: 17, i: [['v', 3, 6, 5], ...row('=', 6, 11, 1), ['s', 7, 0], ['L', 9, 0], ['s', 11, 0], e(9), ['s', 14, 3]] }), wind: () => ({ w: 16, g: span(4, 8), i: [...row('u', 4, 8, 7), ['s', 4, 2], ['L', 6, 0], ['s', 8, 2], ['s', 12, 3]] }),
    bird: () => ({ w: 13, i: [['f', 6, 5], ['L', 7, 1], ['s', 2, 3], ['s', 11, 3]] }), birds: () => ({ w: 18, i: [['f', 5, 5], ['f', 13, 5], ['L', 9, 3], ['s', 3, 3], ['s', 15, 3]] }), roll: () => ({ w: 20, i: [['O', 16, 6], ['s', 5, 3], ['L', 8, 2], ['s', 12, 3]] }),
    ladder: () => ({ w: 17, i: [...row('=', 3, 12, 4), ['l', 4, 4, 3], ['s', 7, 2], ['s', 9, 2], ['L', 11, 2], e(8), e(9, 3, 36)] }),
    tower: () => ({ w: 18, i: [...row('=', 3, 13, 4), ...row('=', 3, 13, 1), ...row('=', 3, 13, -2), ['l', 12, 4, 3], ['l', 4, 1, 3], ['l', 12, -2, 3], e(8, 3, 60), e(8, 0, 60), ['s', 7, 2], ['L', 9, -1], ['s', 7, -4], ['s', 9, -4], ['K', 5, -3], ['p', 3, -3]] }),
    roofs: () => ({ w: 20, i: [...row('a', 3, 6, 4), ...row('a', 8, 11, 2), ...row('a', 13, 16, 4), ['l', 7, 2, 5], ['s', 4, 1], ['L', 9, -1], ['s', 10, -1], ['s', 14, 1], e(11)] })
  };
  const POOL = { road: 'run bricks steps gap1 gap2 foe foes tree bag hid cactus house chase', town: 'house roofs ladder foe bricks foes house hid roofs bird tower bag', river: 'gap2 carry island croc bridge crumb wheel bounce bag foe carry', cave: 'crumb birds steps roll pipe ladder hid foes stairs gap2 bag', tower: 'ladder tower stairs lift spring roll pend foe tower bird bag', chase: 'chase mount chase gap2 bird hoopoe foes chase cactus tree bag', sky: 'spring lift crumb wind pend birds tree bounce plat bubble hoopoe', all: 'chase tower wheel carry birds mount roll pend house croc roofs bridge lift' };
  const EASY = new Set('run bricks steps gap1 gap2 foe foes tree bag hid house plat ladder roofs stairs bird spring carry hoopoe chase crumb bounce mount'.split(' '));
  /* ground shape, top, thing to climb, walkers, chaser, carrier, house, mount, special pieces of this place */
  const TH = `مصر block sand palm scorpion,snail fen ship tomb camel steps,stairs,tree
السودان block sand palm scorpion,hedgehog fen felucca dome camel roll,stairs,croc
فلسطين cobble grass ladder snail,hedgehog fox plank dome horse roofs,house,ladder
الأردن rock sand ladder scorpion,hedgehog fen plank tomb camel crumb,roll,pipe
لبنان cobble snow ladder hedgehog,snail fox plank gable horse bounce,steps,plat
السعودية layer sand palm scorpion,snail fen carpet mud camel wind,chase,mount
الإمارات tile flat ladder crab,scorpion fen ship tower camel lift,tower,pend
العراق block flat palm scorpion,snail fen carpet mud horse tower,stairs,hoopoe
تونس tile flat ladder crab,snail fen felucca dome camel carry,island,roofs
المغرب tile flat palm scorpion,hedgehog fen carpet mud camel wheel,roofs,house
بريطانيا cobble grass ladder hedgehog,snail fox ship gable horse bridge,pipe,wheel
فرنسا cobble grass ladder snail,hedgehog fox balloon gable horse pend,lift,tower
ألمانيا wood grass ladder hedgehog,snail fox plank gable horse tower,roll,bounce
إيطاليا tile flat ladder snail,crab fox felucca gable horse crumb,roofs,carry
إسبانيا block flat ladder snail,hedgehog fox plank mud horse chase,pend,roll
هولندا wood grass ladder snail,hedgehog fox ship mill horse wheel,wind,island
اليونان tile flat ladder crab,snail fox turtle dome horse bubble,island,stairs
أمريكا tile flat ladder crab,hedgehog fox ship tower horse tower,lift,roofs
القاهرة cobble flat ladder snail,hedgehog fen plank mud horse roofs,house,lift
الإسكندرية block flat ladder crab,snail fen felucca tower horse carry,croc,island
قناة_السويس layer sand ladder crab,scorpion fen ship tower camel carry,bridge,lift
الفيوم layer grass palm hedgehog,snail fen felucca mud camel wheel,tree,croc
سيوة rock sand palm scorpion,snail fen turtle mud camel tree,crumb,hoopoe
الصحرا_البيضا rock sand ladder scorpion,hedgehog fen carpet tent camel wind,bounce,mount
الأقصر block sand palm scorpion,snail fen balloon temple camel lift,pipe,chase
وادي_الملوك rock sand ladder scorpion,hedgehog fen plank tomb camel pipe,roll,ladder
أسوان block grass palm scorpion,snail fen felucca dome camel carry,croc,house
أبو_سمبل rock sand ladder scorpion,snail fen felucca temple camel stairs,bridge,pipe
سيناء rock sand palm hedgehog,scorpion fen plank tent camel tower,mount,pend
البحر_الأحمر rock flat ladder crab,snail crab turtle hut horse bubble,bounce,croc`.split('\n').map((l) => { const [, tile, top, climb, walk, chase, ride, house, mount, spec] = l.split(' '); return { tile, top, climb, walk: walk.split(','), chase, ride, house, mount, spec: spec.split(',') }; });
  const BOSS = ['lion', 'scorpion', 'hippo', 'bat', 'monkey', 'fox', 'falcon', 'crab', 'hedgehog', 'snake', 'ram', 'fen']; const MOVE = { lion: 'charge', hippo: 'charge', ram: 'charge', fox: 'hop', fen: 'hop', hedgehog: 'charge', crab: 'throw', scorpion: 'throw', monkey: 'throw', snake: 'hop', falcon: 'fly', bat: 'fly' }; const AR = { lion: 'الأسد', scorpion: 'العقرب الكبير', hippo: 'فرس النهر', bat: 'الخفاش', monkey: 'القرد', fox: 'التعلب', falcon: 'الصقر', crab: 'الكابوريا', hedgehog: 'القنفد', snake: 'التعبان', ram: 'الكبش', fen: 'تعلب الفنك' };
  const dice = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  /** The list of pieces of stage k (0..9) of place id. */
  function plan(id, k, big) {
    const r = dice(id * 997 + k * 131 + 7), route = Places.routes.find((x) => id >= x[1] && id < x[2]), far = id - route[1], hard = k + far * .5; const kind = KINDS[k], th = TH[id]; let pool = POOL[kind].split(' '); pool = pool.concat(pool, th.spec, th.spec, th.spec); if (hard < (big ? 3 : 5)) pool = pool.filter((n) => EASY.has(n)); const n = big ? 24 + Math.min(8, k) : 17 + Math.min(6, Math.floor(k / 2)); const first = k === 0 && far === 0, out = first ? ['run', 'foe', 'gap1', 'ladder'] : ['run']; const last = out.slice(1);
    const fix = { [Math.round(n * .12)]: 'ask', [Math.round(n * .3)]: 'puz', [Math.round(n * .45)]: 'ask', [Math.round(n * .62)]: 'puz', [Math.round(n * .78)]: 'ask' }; const need = [['house', .2], ['pipe', .36], ['bag', .08], ['tree', .55]]; const must = {}; need.forEach(([p, at]) => { let q = Math.round(n * at); while (fix[q] || must[q]) q++; must[q] = p; }); let pipe = -1;
    for (let i = 1; i < n; i++) { if (i % 6 === 0) out.push('check'); let p = fix[i] || must[i]; if (!p) { const l = pool.filter((x) => !last.slice(-5).includes(x) && x !== 'pipe'); p = l[Math.floor(r() * l.length)] || 'run'; } out.push(p); last.push(p); if (p === 'pipe') pipe = i + 4; if (i === pipe) out.push('out'); } out.push('run', 'bag', 'check'); return { road: out, r, kind, th, hard, time: TIME[k] };
  }
  const boss = (id, k) => BOSS[(id * 5 + k) % BOSS.length];
  window.Stage = { P, plan, boss, MOVE, AR, NAMES, KINDS, TH, arc, row };
})();
