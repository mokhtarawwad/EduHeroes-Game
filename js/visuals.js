/**
 * Pictures for the question: fraction bars, angles, rectangles, strips, number lines, ten frames.
 * They show what the question says and are drawn from its own numbers; they never state the answer.
 */
(function () {
  const AR = '٠١٢٣٤٥٦٧٨٩';
  const clean = (t) => String(t || '').replace(/[\u2066-\u2069,]/g, '').replace(/[٠-٩]/g, (d) => AR.indexOf(d));
  const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" class="edu-visual" dir="ltr" aria-hidden="true" style="aspect-ratio:${w}/${h}">${body}</svg>`;
  const text = (x, y, t, s = 15) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="800" text-anchor="middle" fill="#0f172a">${t}</text>`;
  const cells = (x, y, w, h, n, on, color) => Array.from({ length: n }, (_, i) =>
    `<rect x="${x + i * w / n}" y="${y}" width="${w / n}" height="${h}" fill="${i < on ? color : '#fff'}" stroke="#334155" stroke-width="2"/>`).join('');

  const emoji = (x, y, t, s = 34) => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" dominant-baseline="central">${t}</text>`;
  const arrow = (x, y, w, c = '#0f766e') => `<path d="M${x} ${y}h${w}m-8-7l8 7-8 7" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  const SHAPES = {
    triangle: '<path d="M0-30L32 26H-32z" fill="#fbbf24"/>', circle: '<circle r="30" fill="#38bdf8"/>', square: '<path d="M-27-27h54v54h-54z" fill="#fb7185"/>', diamond: '<path d="M-27-27h54v54h-54z" fill="#fb7185" transform="rotate(45)"/>',
    sphere: '<circle r="30" fill="#34d399"/><ellipse rx="30" ry="9" fill="none"/><path d="M-14-16q6-8 14-8" stroke="#fff" fill="none"/>', cube: '<path d="M-28-12L0-28 28-12V18L0 32-28 18z" fill="#a78bfa"/><path d="M-28-12L0 4 28-12M0 4v28" fill="none"/>' };
  const pie = (x, r, n, on) => Array.from({ length: n }, (_, i) => { const a = (k) => { const t = -Math.PI / 2 + k * 2 * Math.PI / n; return `${x + r * Math.cos(t)} ${50 + r * Math.sin(t)}`; }; return `<path d="M${x} 50L${a(i)}A${r} ${r} 0 0 1 ${a(i + 1)}z" fill="${i < on ? '#fb923c' : '#fff7ed'}" stroke="#7c2d12" stroke-width="3"/>`; }).join('');
  const DAYS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

  /** Pictures a lesson asks for by name, "kind:data". They show the situation, never the answer. */
  const PIC = {
    flow(d) { const a = d.split(','); const w = a.length * 74; return svg(w, 70, a.map((e, i) => (/^[a-z_]$/.test(e) ? text(37 + i * 74, 48, e, 40) : emoji(37 + i * 74, 36, e, 42))).join('')); },
    chain(d) { const a = d.split(','); return svg(a.length * 92, 74, a.map((e, i) => emoji(36 + i * 92, 38, e, 42) + (i < a.length - 1 ? arrow(64 + i * 92, 38, 34, '#ea580c') : '')).join('')); },
    time(d) { const a = d.split(','); return svg(300, 84, '<path d="M10 66H286m-10-8l10 8-10 8" stroke="#92400e" stroke-width="5" fill="none" stroke-linecap="round"/>' + a.map((e, i) => `<circle cx="${50 + i * 95}" cy="66" r="7" fill="#fbbf24" stroke="#92400e" stroke-width="3"/>${emoji(50 + i * 95, 30, e, 38)}`).join('')); },
    shape(d) { const a = d.split(','); return svg(a.length * 90, 84, a.map((k, i) => `<g transform="translate(${45 + i * 90} 42)" stroke="#334155" stroke-width="4" stroke-linejoin="round">${SHAPES[k]}</g>`).join('')); },
    pie(d) { const [n, on] = d.split(':').map(Number); return svg(110, 100, pie(55, 44, n, on)); },
    pies(d) { return svg(210, 100, d.split(',').map((n, i) => pie(55 + i * 100, 42, Number(n), 1)).join('')); },
    uneven() { return svg(230, 54, [100, 60, 30, 30].reduce(([x, o], w) => [x + w, `${o}<rect x="${x}" y="6" width="${w}" height="40" fill="#fff7ed" stroke="#7c2d12" stroke-width="3"/>`], [5, ''])[1]); },
    groups(d) { const [k, e] = d.split(':'); const [g, n] = k.split('x').map(Number); const w = Math.min(96, 330 / g); const c = n > 3 ? 3 : n; return svg(g * w + 6, 84, Array.from({ length: g }, (_, i) => `<rect x="${3 + i * w}" y="4" width="${w - 6}" height="76" rx="18" fill="#ecfeff" stroke="#0891b2" stroke-width="3"/>${Array.from({ length: n }, (_, j) => emoji(i * w + w / 2 + ((j % c) - (Math.min(c, n - Math.floor(j / c) * c) - 1) / 2) * w * 0.27, n > 3 ? 28 + Math.floor(j / 3) * 28 : 42, e, w * 0.25)).join('')}`).join('')); },
    week(d) { const on = d === '' ? -1 : Number(d); return svg(364, 48, DAYS.map((n, i) => `<rect x="${364 - (i + 1) * 52 + 2}" y="6" width="48" height="36" rx="9" fill="${i === on ? '#fbbf24' : '#e0f2fe'}" stroke="#0369a1" stroke-width="2"/>${text(364 - i * 52 - 26, 29, n, 12)}`).join('')); },
    thermo(d) { const v = d.split(',').map(Number); const x = (n) => 150 + n * 13; return svg(300, 74, `<rect x="12" y="24" width="138" height="18" fill="#bae6fd"/><rect x="150" y="24" width="138" height="18" fill="#fecaca"/><rect x="12" y="24" width="276" height="18" rx="9" fill="none" stroke="#334155" stroke-width="3"/>${[-10, -5, 0, 5, 10].map((n) => `<path d="M${x(n)} 42v8" stroke="#334155" stroke-width="3"/>${text(x(n), 66, n, 14)}`).join('')}${v.map((n) => `<circle cx="${x(n)}" cy="33" r="9" fill="#e11d48" stroke="#fff" stroke-width="3"/>`).join('')}`); },
    grid(d) { const u = 26; const X = (n) => 30 + n * u; const Y = (n) => 150 - n * u; return svg(180, 172, Array.from({ length: 6 }, (_, i) => `<path d="M${X(i)} ${Y(0)}V${Y(5)}M${X(0)} ${Y(i)}H${X(5)}" stroke="${i ? '#94a3b8' : '#0f172a'}" stroke-width="${i ? 1.5 : 4}"/>${text(X(i), 168, i, 14)}${i ? text(14, Y(i) + 5, i, 14) : ''}`).join('') + d.split(';').map((p) => { const [xy, e] = p.split(':'); const [a, b] = xy.split(',').map(Number); return emoji(X(a), Y(b), e, 24); }).join('')); },
    key(d) { const [t, yes, no] = d.split(':'); return svg(260, 120, `<path d="M130 34L60 72M130 34l70 38" stroke="#64748b" stroke-width="4"/><rect x="60" y="6" width="140" height="32" rx="12" fill="#fef3c7" stroke="#b45309" stroke-width="3"/>${text(130, 28, t, 15)}${text(76, 58, 'نعم', 14)}${text(184, 58, 'لا', 14)}${emoji(56, 94, yes, 36)}${emoji(204, 94, no, 36)}`); },
    digest(d) { const on = Number(d); const n = ['الفم', 'المريء', 'المعدة', 'الأمعاء']; const col = (i) => (i === on ? '#fb7185' : '#fecdd3'); return svg(260, 170, `<path d="M66 28h30" stroke="${col(1)}" stroke-width="20" stroke-linecap="round"/><path d="M96 40v36" stroke="${col(2)}" stroke-width="13" stroke-linecap="round"/><path d="M92 78q34-8 34 18 0 22-28 22-18 0-14-14 12-4 8-26z" fill="${col(3)}" stroke="#9f1239" stroke-width="3"/><path d="M96 124H66v12h54v12H66v12h40" fill="none" stroke="${col(4)}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>${n.map((t, i) => `<circle cx="160" cy="${26 + i * 40}" r="13" fill="${i + 1 === on ? '#e11d48' : '#94a3b8'}"/><text x="160" y="${31 + i * 40}" font-size="15" font-weight="800" text-anchor="middle" fill="#fff">${i + 1}</text>${text(212, 31 + i * 40, t, 15)}`).join('')}`); },
    teeth() { const T = (x, body, n) => `<g transform="translate(${x} 0)"><path d="${body}" fill="#fff" stroke="#475569" stroke-width="4" stroke-linejoin="round"/>${text(30, 98, n, 14)}</g>`; return svg(270, 106, T(10, 'M10 12h40l-4 50q-16 10-32 0z', '1') + T(100, 'M10 12h40q-2 34-20 58-18-24-20-58z', '2') + T(190, 'M2 12h56v46q-8 8-14-2-8 12-14 0-8 12-14 0-8 8-14 2z', '3')); },
    particles(d) { const at = { solid: Array.from({ length: 16 }, (_, i) => [30 + (i % 4) * 21, 36 + Math.floor(i / 4) * 21]), liquid: [[24, 98], [46, 100], [68, 97], [90, 99], [108, 96], [32, 78], [55, 79], [78, 77], [100, 76], [44, 59], [70, 60], [92, 57]], gas: [[24, 24], [84, 18], [54, 48], [104, 54], [26, 78], [72, 84], [106, 100]] }[d]; return svg(130, 116, `<rect x="8" y="6" width="114" height="104" rx="14" fill="#f0f9ff" stroke="#334155" stroke-width="4"/>${at.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="#0ea5e9" stroke="#075985" stroke-width="2"/>${d === 'gas' ? `<path d="M${x - 16} ${y + 9}l-8 5" stroke="#7dd3fc" stroke-width="3"/>` : ''}`).join('')}`); },
    cycle(d) { const on = Number(d); const c = (i) => (i === on ? '#e11d48' : '#64748b'); const b = (x, y, i) => `<circle cx="${x}" cy="${y}" r="13" fill="${c(i)}"/><text x="${x}" y="${y + 5}" font-size="15" font-weight="800" text-anchor="middle" fill="#fff">${i}</text>`; return svg(280, 150, `<rect width="280" height="150" rx="16" fill="#e0f2fe"/><path d="M0 118q30-12 60 0t60 0v32H0z" fill="#0ea5e9"/><path d="M110 150l80-64 90 40v24z" fill="#84cc16"/><circle cx="36" cy="30" r="18" fill="#fbbf24"/><path d="M60 108V62m-8 10l8-10 8 10M84 108V70m-8 10l8-10 8 10" stroke="${c(1)}" stroke-width="5" fill="none"/><path d="M118 52q-6-24 18-24 10-18 30-6 26-6 26 18 16 14-4 20h-62q-14-2-8-8z" fill="#fff" stroke="${c(2)}" stroke-width="4"/><path d="M206 68l-6 22M226 66l-6 24M246 66l-6 26" stroke="${c(3)}" stroke-width="5" stroke-linecap="round"/>${b(38, 82, 1)}${b(156, 44, 2)}${b(262, 72, 3)}`); },
    circuit(d) { const lit = d === 'closed'; return svg(260, 140, `${lit ? '<circle cx="130" cy="34" r="32" fill="#fde047" opacity=".55"/>' : ''}<path d="M112 34H30v84h54M148 34h82v84H176M112 118h${d === 'closed' ? 64 : 12}" fill="none" stroke="#b91c1c" stroke-width="6" stroke-linejoin="round"/><circle cx="130" cy="34" r="18" fill="${lit ? '#fde047' : '#e2e8f0'}" stroke="#334155" stroke-width="4"/><path d="M122 38l8-10 8 10" stroke="#334155" stroke-width="3" fill="none"/><rect x="76" y="106" width="42" height="24" rx="4" fill="#334155"/><rect x="116" y="112" width="6" height="12" fill="#fbbf24"/>${text(97, 124, '+', 18).replace('#0f172a', '#fff')}${d === 'open' ? '<path d="M126 118l38-28" stroke="#475569" stroke-width="7" stroke-linecap="round"/>' : ''}${d === 'gap' ? text(152, 126, '؟', 26) : ''}<circle cx="176" cy="118" r="6" fill="#475569"/>`); },
    globe(d) { return svg(220, 140, `${d === 'sun' ? '<path d="M2 24H60M2 70H50M2 116H60" stroke="#f59e0b" stroke-width="7" stroke-linecap="round"/>' : ''}<circle cx="120" cy="70" r="62" fill="#38bdf8" stroke="#075985" stroke-width="4"/>${d ? '<path d="M75 27q45-32 90 0-45 14-90 0zM75 113q45 32 90 0-45-14-90 0z" fill="#fff"/>' : ''}<path d="M98 42q26-10 40 6l12 20-14 8-6 32-14 6-8-32-16-6q-4-20 6-34z" fill="#65a30d"/><path d="M150 30q18 8 24 24l-14 6-14-18z" fill="#84cc16"/>${d ? '<path d="M58 70H182" stroke="#e11d48" stroke-width="5" stroke-dasharray="9 5"/>' : ''}`); },
    plant(d) { const c = (i) => (i === Number(d) ? 5 : 0); return svg(150, 140, `<rect y="92" width="150" height="48" fill="#a16207"/><path d="M75 92q-4 24-26 38M75 92v44M75 92q4 24 26 38" stroke="#fef3c7" stroke-width="${5 + c(1)}" fill="none" stroke-linecap="round"/><path d="M75 94V44" stroke="#15803d" stroke-width="8"/><path d="M75 74q-30 0-32-22 30 0 32 22M75 66q28 0 30-22-28 0-30 22" fill="#22c55e"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="75" cy="16" rx="9" ry="13" fill="#ec4899" transform="rotate(${a} 75 28)"/>`).join('')}<circle cx="75" cy="28" r="8" fill="#fde047"/>`); }
  };

  function draw(q) {
    const v = q.visual || (q.interactivePayload || q.interactive_payload || {}).visual;
    if (v) { const i = v.indexOf(':'); return PIC[v.slice(0, i)](v.slice(i + 1)); }
    const p = clean(q.prompt);
    let m;
    if (q.subject !== 'mathematics') return '';
    if (/زاوية|زاويا/.test(p) && !/قسمنا|زوايا|تظهر/.test(p) && (m = p.match(/(\d+)°/)) && m[1] > 0 && m[1] <= 180) {
      const a = m[1] * Math.PI / 180; const at = (r) => `${120 + r * Math.cos(a)} ${100 - r * Math.sin(a)}`;
      return svg(240, 116, `<path d="M120 100L${120 + 34} 100A34 34 0 0 0 ${at(34)}Z" fill="#fde68a"/><path d="M120 100H214M120 100L${at(92)}" stroke="#0369a1" stroke-width="7" stroke-linecap="round"/><circle cx="120" cy="100" r="6" fill="#e11d48"/>`);
    }
    if ((m = p.match(/طولها (\d+) م[^\d]*وعرضها (\d+) م/))) {
      const [a, b] = [Number(m[1]), Number(m[2])]; const u = Math.min(220 / a, 88 / b);
      const grid = /بلاط/.test(p) ? Array.from({ length: a - 1 }, (_, i) => `<path d="M${30 + (i + 1) * u} 6V${6 + b * u}"/>`).join('') + Array.from({ length: b - 1 }, (_, i) => `<path d="M30 ${6 + (i + 1) * u}H${30 + a * u}"/>`).join('') : '';
      return svg(270, 118, `<rect x="30" y="6" width="${a * u}" height="${b * u}" fill="#bbf7d0" stroke="#047857" stroke-width="5"/><g stroke="#047857" stroke-width="1.2">${grid}</g>${text(30 + a * u / 2, 24 + b * u, a)}${text(14, 10 + b * u / 2, b)}`);
    }
    if ((m = p.match(/طولها (\d+) سم[^\d]*(\d+) أمثالها/))) {
      const k = Number(m[2]); const u = 220 / k;
      return svg(240, 76, cells(10, 6, u, 24, 1, 1, '#86efac') + text(10 + u + 20, 24, m[1]) + cells(10, 42, 220, 24, k, k, '#38bdf8'));
    }
    if ((m = p.match(/شريط طوله (\d+)\. جزء منه (\d+)/))) {
      const w = 220 * m[2] / m[1];
      return svg(240, 72, `<rect x="10" y="24" width="${w}" height="28" fill="#fde68a" stroke="#334155" stroke-width="2"/><rect x="${10 + w}" y="24" width="${220 - w}" height="28" fill="#fff" stroke="#334155" stroke-width="2"/>${text(10 + w / 2, 44, m[2])}${text(10 + w + (220 - w) / 2, 44, '?')}${text(120, 16, m[1])}`);
    }
    if ((m = p.match(/العدد (\d+) يبحث عن أقرب (مئة|ألف)/))) {
      const s = m[2] === 'مئة' ? 100 : 1000; const lo = Math.floor(m[1] / s) * s; const x = (v) => 30 + 200 * (v - lo) / s;
      return svg(260, 64, `<path d="M30 30H230M30 20V40M130 24V36M230 20V40" stroke="#334155" stroke-width="3"/><circle cx="${x(m[1])}" cy="30" r="8" fill="#e11d48"/>${text(34, 58, lo.toLocaleString('en-US'))}${text(224, 58, (lo + s).toLocaleString('en-US'))}`);
    }
    if ((m = p.match(/^(\d) \+ ▢ = 10$/))) {
      const on = Number(m[1]);
      return svg(200, 84, cells(10, 4, 180, 38, 5, Math.min(5, on), '#fbbf24') + cells(10, 42, 180, 38, 5, Math.max(0, on - 5), '#fbbf24'));
    }
    if ((m = p.match(/^(\d) \+ (\d) = [؟?]$/))) {
      const dots = (k, x0, c) => Array.from({ length: k }, (_, i) => `<circle cx="${x0 + (i % 4) * 24}" cy="${14 + Math.floor(i / 4) * 24}" r="9" fill="${c}"/>`).join('');
      return svg(240, 54, dots(Number(m[1]), 150, '#0ea5e9') + text(122, 32, '+', 24) + dots(Number(m[2]), 18, '#f97316'));
    }
    if ((m = p.match(/لوّنا (\d+) أجزاء من 10/))) return svg(240, 40, cells(10, 6, 220, 28, 10, Number(m[1]), '#38bdf8'));
    const f = [...p.matchAll(/(?<![\d/])(\d+)\/(\d+)(?![\d/])/g)].map((x) => [Number(x[1]), Number(x[2])]);
    if (f.length && f.length <= 2 && !/أطوال| و \d+\/|×|بأبسط|أبسط|100/.test(p) && f.every(([a, b]) => a <= b && b <= 16)) {
      return svg(260, f.length * 38 + 4, f.map(([a, b], i) => cells(50, 6 + i * 38, 200, 26, b, a, i ? '#fb923c' : '#38bdf8') + text(24, 25 + i * 38, `${a}/${b}`)).join(''));
    }
    return '';
  }
  /** After a mistake about places: the number in its columns, with the digit in question lit. */
  function place(q) {
    const m = clean(q.prompt).match(/في العدد (\d{3,7})، الرقم (\d)/); if (!m) return '';
    const names = ['آحاد', 'عشرات', 'مئات', 'آحاد', 'عشرات', 'مئات', 'ملايين']; const d = m[1].split(''); const w = 54; const n = d.length;
    const band = [['', '#e0f2fe', 0, 3], ['الألوف', '#fef3c7', 3, 6], ['', '#dcfce7', 6, 7]];
    return svg(n * w + 8, 100, band.filter((b) => b[2] < n).map((b) => { const hi = Math.min(n, b[3]); return `<rect x="${4 + (n - hi) * w}" y="2" width="${(hi - b[2]) * w}" height="96" rx="10" fill="${b[1]}"/>${b[0] ? text(4 + (n - hi) * w + (hi - b[2]) * w / 2, 18, b[0], 15) : ''}`; }).join('') +
      d.map((x, i) => { const on = x === m[2]; const cx = 4 + i * w + w / 2; return `<rect x="${cx - 21}" y="24" width="42" height="46" rx="9" fill="${on ? '#fbbf24' : '#fff'}" stroke="#334155" stroke-width="${on ? 4 : 2}"/>${text(cx, 56, x, 26)}${text(cx, 90, names[n - 1 - i], 13)}`; }).join(''));
  }
  window.EduVisual = { draw, place, kinds: Object.keys(PIC) };
})();
