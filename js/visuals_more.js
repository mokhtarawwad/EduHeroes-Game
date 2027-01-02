/**
 * More drawings worked out from the question itself: areas, triangles, pizza slices, angles in two parts, mixed numbers, hundred squares, levers.
 * Each one shows the situation in the question. The answer is marked "؟", never written.
 */
(function () {
  const INK = '#16324a', A = '#7dd3fc', B = '#fdba74', G = '#bbf7d0';
  const clean = (t) => String(t || '').replace(/[\u2066-\u2069,]/g, '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const svg = (w, h, b) => `<svg viewBox="0 0 ${Math.round(w)} ${Math.round(h)}" class="edu-visual" dir="ltr" aria-hidden="true" style="aspect-ratio:${Math.round(w)}/${Math.round(h)}">${b}</svg>`;
  const T = (x, y, t, s = 17, c = INK) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="${c}">${t}</text>`;
  const box = (x, y, w, h, f, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${INK}" stroke-width="2.5" ${more}/>`;
  const line = (d, c = INK, w = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const ask = (x, y) => T(x, y, '؟', 22, '#c2410c');
  const at = (x, y, r, deg) => [x + r * Math.cos(deg * Math.PI / 180), y - r * Math.sin(deg * Math.PI / 180)];
  const wedge = (x, y, r, a, b, f) => { const [p, q] = at(x, y, r, a); const [s, t] = at(x, y, r, b); return `<path d="M${x} ${y}L${p} ${q}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 0 ${s} ${t}Z" fill="${f}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`; };
  const pie = (x, y, r, n, on, f = B) => n === 1 ? `<circle cx="${x}" cy="${y}" r="${r}" fill="${on ? f : '#fff'}" stroke="${INK}" stroke-width="1.8"/>` : Array.from({ length: n }, (_, i) => wedge(x, y, r, 90 - (i + 1) * 360 / n, 90 - i * 360 / n, i < on ? f : '#fff')).join('');
  const split = (x, y, w, h, parts, labels, fills = [A, B]) => { const all = parts.reduce((a, b) => a + b, 0); const min = w * .32; let ws = parts.map((p) => Math.max(min, w * p / all)); const k = w / ws.reduce((a, b) => a + b, 0); ws = ws.map((z) => z * k); let at0 = x; return ws.map((z, i) => { const s = box(at0, y, z, h, fills[i % 2]) + (labels[i] === '؟' ? ask(at0 + z / 2, y + h / 2) : T(at0 + z / 2, y + h / 2, labels[i])); at0 += z; return s; }).join(''); };
  const tri = (pts, names, side) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys); const k = Math.min(190 / w, 84 / h); const P = pts.map((p) => [32 + (p[0] - Math.min(...xs)) * k, 12 + (p[1] - Math.min(...ys)) * k]); const cx = (P[0][0] + P[1][0] + P[2][0]) / 3, cy = (P[0][1] + P[1][1] + P[2][1]) / 3;
    const lab = names.map((n, i) => { const [x, y] = side ? [(P[(i + 1) % 3][0] + P[(i + 2) % 3][0]) / 2, (P[(i + 1) % 3][1] + P[(i + 2) % 3][1]) / 2] : P[i]; const d = Math.hypot(x - cx, y - cy) || 1; const q = side ? 15 : 17; return T(x + (x - cx) / d * q, y + (y - cy) / d * q, n, 16); }).join('');
    return `<g transform="translate(12 12)">${`<path d="M${P.map((p) => p.join(' ')).join('L')}Z" fill="${G}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`}${lab}</g>`; };
  const dots = (n, x, y, f, per = 10, s = 20) => Array.from({ length: n }, (_, i) => `<circle cx="${x + (i % per) * s}" cy="${y + Math.floor(i / per) * s}" r="${s * .38}" fill="${f}" stroke="${INK}" stroke-width="1.5"/>`).join('');
  const hundred = (x, y, n, m = 0) => { const u = 9; let s = ''; for (let i = 0; i < 100; i++) s += `<rect x="${x + Math.floor(i / 10) * u}" y="${y + (i % 10) * u}" width="${u}" height="${u}" fill="${i < n ? A : i < n + m ? B : '#fff'}" stroke="${INK}" stroke-width=".7"/>`; return s + `<rect x="${x}" y="${y}" width="90" height="90" fill="none" stroke="${INK}" stroke-width="2.5"/>`; };

  const RULES = [
    [/شكل L .*: (\d+)×(\d+) و (\d+)×(\d+)/, (n) => { const [a, b, c, d] = n.map(Number); // the first lies flat, the second stands on its left end
      const lies = a >= b ? [a, b] : [b, a]; const up = d < lies[0] ? [d, c] : [c, d]; if (up[0] >= lies[0]) return ''; const k = Math.min(170 / lies[0], 104 / (lies[1] + up[1])); const y = 8 + up[1] * k; const W = lies[0] * k;
      return svg(W + 74, (lies[1] + up[1]) * k + 34, box(36, 8, up[0] * k, up[1] * k, B) + box(36, y, W, lies[1] * k, A) + T(20, 8 + up[1] * k / 2, up[1]) + T(36 + up[0] * k + 14, 8 + up[1] * k / 2, '') + T(36 + up[0] * k / 2, 8 + Math.min(14, up[1] * k / 2), up[0], 15) + T(36 + W / 2, y + lies[1] * k + 14, lies[0]) + T(36 + W + 18, y + lies[1] * k / 2, lies[1])); }],
    [/سجادة مساحتها (\d+) م².*عرضها (\d+) م/, ([s, w]) => { const k = Math.min(180 / (s / w), 78 / w); return svg(s / w * k + 60, w * k + 38, box(44, 30, s / w * k, w * k, B) + T(44 + s / w * k / 2, 30 + w * k / 2, `${s} م²`) + T(22, 30 + w * k / 2, `${w} م`, 16) + ask(44 + s / w * k / 2, 14)); }],
    [/مستطيل عرضه (\d+)، ومساحته (\d+) \+ (\d+)/, ([w, a, b]) => svg(262, 96, split(40, 30, 210, 60, [a, b], [a, b]) + T(20, 60, w) + ask(145, 14))],
    [/^قسمنا (\d+) × (\d+) إلى \d+ × (\d+) و \d+ × ▢/, ([a, , t]) => svg(262, 92, split(40, 30, 210, 56, [3, 1], ['', '']) + T(20, 58, a) + T(119, 15, t) + ask(224, 15))],
    [/^(\d+) × \((\d+) \+ (\d+)\) =/, ([a, b, c]) => svg(262, 92, split(40, 30, 210, 56, [+b, +c], ['', '']) + T(20, 58, a) + T(40 + 210 * Math.min(.34, b / (+b + +c) / 2 + .09), 15, b) + T(250 - 210 * Math.min(.34, c / (+b + +c) / 2 + .09), 15, c))],
    [/^حبل طوله (\d+) م، قصصنا منه (\d+) سم/, ([a, b]) => svg(262, 74, split(12, 30, 238, 34, [a * 100 - b, +b], ['؟', `${b} سم`]) + T(131, 14, `${a} م`))],
    [/(\d+) (كم|كجم|لتر|ساعات|ساعة) و (\d+) (م|جم|ملل|دقيقة)(?= |\.|$)/, ([a, u, b, v]) => svg(262, 48, split(12, 6, 238, 36, [3, 1], [`${a} ${u}`, `${b} ${v}`]))],
    [/^(\d+) عيدان أطوالها (\d+) و (\d+) و (\d+)|^عيدان أطوالها (\d+) و (\d+) و (\d+)/, (m) => { const s = m.filter((x) => x !== undefined).slice(-3).map(Number); const k = 200 / Math.max(...s); return svg(262, 84, s.map((z, i) => `<rect x="14" y="${10 + i * 25}" width="${z * k}" height="13" rx="6" fill="${[A, B, '#86efac'][i]}" stroke="${INK}" stroke-width="2"/>${T(14 + z * k + 18, 17 + i * 25, z)}`).join('')); }],
    [/مثلث أضلاعه (\d+) و (\d+) و (\d+)/, (m) => { const [a, b, c] = m.map(Number); if (a + b <= c || a + c <= b || b + c <= a) return ''; const x = (b * b + c * c - a * a) / (2 * c); const y = Math.sqrt(Math.max(0, b * b - x * x)); return svg(260, 144, tri([[0, 0], [c, 0], [x, -y]], [a, b, c], true)); }],
    [/زوايا مثلث: (\d+)° و (\d+)° و (\d+)°/, (m) => { const [a, b] = m.map(Number).sort((x, y) => x - y); const c = 180 - a - b; const s = Math.sin(a * Math.PI / 180) / Math.sin(c * Math.PI / 180); const p = [1 - s * Math.cos(b * Math.PI / 180), -s * Math.sin(b * Math.PI / 180)]; return svg(286, 130, tri([[0, 0], [1, 0], p], [`${a}°`, `${b}°`, `${c}°`], false)); }],
    [/زاوية (مستقيمة|قائمة) قسمناها جزأين، أحدهما (\d+)°/, ([kind, d]) => { const all = kind === 'قائمة' ? 90 : 180; const x = all === 90 ? 40 : 120, y = 104, r = 92; const lab = (from, to, t) => { const big = to - from > 24; const [p, q] = at(x, y, big ? 54 : 78, (from + to) / 2); return t === '؟' ? ask(p, q) : T(p, q, t, 16); }; const [ex, ey] = at(x, y, r, d);
      return svg(all === 90 ? 180 : 240, 114, wedge(x, y, r, 0, +d, A) + wedge(x, y, r, +d, all, B) + line(`M${x} ${y}L${ex} ${ey}`) + lab(0, +d, `${d}°`) + lab(+d, all, '؟')); }],
    [/بيتزا أكبر: 1\/(\d+) أم 1\/(\d+)/, ([a, b]) => svg(240, 104, pie(60, 46, 42, +a, 1) + pie(180, 46, 42, +b, 1) + T(60, 97, `1/${a}`, 14) + T(180, 97, `1/${b}`, 14))],
    [/بيتزا دائرية إلى (\d+) قطع/, ([n]) => svg(150, 104, pie(64, 52, 46, +n, 1) + ask(132, 22))],
    [/^(\d+) و (\d+)\/(\d+) ([+\-−]) (\d+) و (\d+)\/(\d+)/, ([a, b, c, s, d, e, f]) => { if (+a + +d > 14 || c > 14) return ''; const row = (w, n, m, y, col) => Array.from({ length: +w }, (_, i) => pie(20 + i * 31, y, 13, 1, 1, col)).join('') + pie(20 + w * 31, y, 13, +m, +n, col); const W = Math.max(a, d) * 31 + 44; return svg(W + 20, 72, row(a, b, c, 18, A) + row(d, e, f, 54, B) + T(W + 6, 54, s === '+' ? '+' : '−', 24)); }],
    [/^(\d+)\/10 \+ (\d+)\/100/, ([a, b]) => svg(104, 100, hundred(6, 5, a * 10, +b))],
    [/أيهما أكبر: 0\.(\d+) أم 0\.(\d+)/, ([a, b]) => { const v = (x) => Number((x + '0').slice(0, 2)); return a.length > 2 || b.length > 2 ? '' : svg(230, 116, hundred(8, 4, v(a)) + hundred(132, 4, v(b)) + T(53, 107, `0.${a}`, 15) + T(177, 107, `0.${b}`, 15)); }],
    [/^نوزع (\d+) قطع\S* .*على (\d+) أطفال/, ([n, k]) => n > 72 || k > 10 ? '' : (() => { const per = n > 30 ? 18 : 12; const rows = Math.ceil(n / per); const s = n > 30 ? 13.5 : 20; return svg(262, rows * s + 46, dots(+n, 16, 12, B, per, s) + Array.from({ length: +k }, (_, i) => `<ellipse cx="${131 + (i - (k - 1) / 2) * 25}" cy="${rows * s + 26}" rx="11" ry="8" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`).join('')); })()],
    [/كيس فيه (\d+) كرات حمراء و (\d+) زرقاء/, ([a, b]) => svg(232, 56, `<rect x="4" y="3" width="224" height="50" rx="22" fill="#fff7e0" stroke="${INK}" stroke-width="2.5"/>` + dots(+a, 26, 18, '#ef4444', 10) + dots(+b, 26, 39, '#3b82f6', 10))],
    [/كل X تمثل (\d+) \S+، وفوق الرقم (\d+) توجد (\d+) علامات/, ([, n, k]) => svg(120, 24 + k * 16, Array.from({ length: +k }, (_, i) => line(`M54 ${8 + i * 16}l11 10m0 -10l-11 10`, '#c2410c')).join('') + line(`M20 ${k * 16 + 5}H100`) + T(60, k * 16 + 15, n, 15))],
    [/الساعة (\d+):(\d+) ومدته (\d+) دقيقة/, ([h, m, d]) => { const [a, b] = at(52, 52, 24, 90 - (h % 12 + m / 60) * 30); const [c, e] = at(52, 52, 35, 90 - m * 6); return svg(210, 104, `<circle cx="52" cy="52" r="46" fill="#fff" stroke="${INK}" stroke-width="4"/>` + Array.from({ length: 12 }, (_, i) => { const [x, y] = at(52, 52, 37, 90 - (i + 1) * 30); return T(x, y, i + 1, 10); }).join('') + line(`M52 52L${a} ${b}`, INK, 5) + line(`M52 52L${c} ${e}`, '#c2410c', 3.5) + line('M108 52h74m-9 -8l9 8l-9 8', '#0f766e', 4) + T(145, 34, `${d} دقيقة`, 15)); }],
    [/ضفدع يقفز (\d+) خطوات/, ([n]) => svg(262, 66, line('M14 44H250') + [0, 1, 2, 3].map((i) => line(`M${24 + i * 68} 38v12`) + (i < 3 ? line(`M${24 + i * 68} 38q34 -38 68 0`, '#15803d') : '') + (i < 3 ? T(24 + i * 68, 58, i * n, 15) : ask(24 + i * 68, 57))).join(''))],
    [/(?:كتلة قدرها \(|ثقل قدره )(\d+) كجم\)? (?:عند مسافة \(|على بعد )(\d+) .*مسافة \(?(\d+) /, ([w, a, b]) => { const k = 104 / Math.max(a, b); return svg(262, 92, line('M14 52H248', '#8a4b14', 8) + `<path d="M131 56l-16 30h32Z" fill="#f59e0b" stroke="${INK}" stroke-width="2.5"/>` + box(131 - a * k - 19 + 8, 18, 38, 30, A, 'rx="6"') + T(131 - a * k + 8, 33, w, 15) + box(131 + b * k - 19 - 8, 18, 38, 30, '#fff', 'rx="6" stroke-dasharray="5 4"') + ask(131 + b * k - 8, 33) + T(131 - Math.max(44, a * k - 8), 72, `${a} م`, 15) + T(131 + Math.max(44, b * k - 8), 72, `${b} م`, 15)); }]
  ];
  const V = window.EduVisual; const old = V.draw;
  V.draw = (q) => {
    const named = q.visual || (q.interactivePayload || q.interactive_payload || {}).visual; const src = q.drawPrompt ? { ...q, prompt: q.drawPrompt } : q; if (named) return old(src);
    const p = clean(src.prompt).trim(); if (!q.subject || q.subject === 'mathematics') for (const [re, f] of RULES) { const m = re.exec(p); if (m) { const s = f(m.slice(1)); if (s) return s; } }
    return old(src);
  };
  V.more = RULES.length;
})();
