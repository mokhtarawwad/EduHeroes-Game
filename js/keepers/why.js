/**
 * Nile Keepers: what went wrong, in small steps. The child's own answer is tried first ("let us test 7"), so the mistake shows itself;
 * then the right answer is tried, with a number line for small numbers. No blame, no red cross.
 */
(function () {
  const esc = (s) => window.EduUI.esc(s); const west = (t) => String(t).replace(/[\u2066-\u2069]/g, '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/(\d),(?=\d{3})/g, '$1').replace(/−/g, '-').trim();
  const num = (t) => { const w = west(t); return /^-?\d+(\.\d+)?$/.test(w) ? Number(w) : null; };
  /** A tiny calculator for + − × ÷ and brackets; returns null for anything else. */
  function calc(t) {
    const k = west(t).replace(/×/g, '*').replace(/÷/g, '/').match(/\d+(?:\.\d+)?|[-+*/()]/g); if (!k || k.join('') !== west(t).replace(/×/g, '*').replace(/÷/g, '/').replace(/\s/g, '')) return null; let i = 0;
    const atom = () => { if (k[i] === '(') { i++; const v = sum(); i++; return v; } if (k[i] === '-') { i++; return -atom(); } return Number(k[i++]); }; const mul = () => { let v = atom(); while (k[i] === '*' || k[i] === '/') { const o = k[i++]; const b = atom(); v = o === '*' ? v * b : v / b; } return v; }; const sum = () => { let v = mul(); while (k[i] === '+' || k[i] === '-') { const o = k[i++]; const b = mul(); v = o === '+' ? v + b : v - b; } return v; };
    const v = sum(); return i === k.length && Number.isFinite(v) ? Math.round(v * 1000) / 1000 : null;
  }
  /** Tries an answer inside the sum itself. */
  function test(prompt, answer, N) {
    const p = String(prompt).replace(/[\u2066-\u2069]/g, ''); if (/[\u0621-\u064A\p{Extended_Pictographic}]/u.test(p) || p.split('=').length !== 2 || !/[▢؟]/.test(p) || num(answer) === null) return null;
    const box = p.includes('▢'); const [l, r] = p.split('=').map((x) => x.replace(/[▢؟]/, `${answer}`)); const a = calc(l); const b = calc(r); if (a === null || b === null) return null;
    return { ok: a === b, text: box ? `<bdi dir="ltr">${esc(l.trim())}</bdi> يساوي ${N(a)}${/[-+×÷−]/.test(r) ? `، و <bdi dir="ltr">${esc(r.trim())}</bdi> يساوي ${N(b)}` : ''}` : `<bdi dir="ltr">${esc(l.trim())}</bdi> يساوي ${N(a)}`, a, b, box };
  }
  /** Jumps on a number line, for a + b and a − b up to 20. */
  function line(prompt, right) {
    const m = west(prompt).match(/^(\d+)\s*([+-])\s*(\d+|▢)\s*=\s*(\d+|؟)$/); if (!m) return ''; const a = Number(m[1]); const b = m[3] === '▢' ? num(right) : Number(m[3]); const e = m[2] === '+' ? a + b : a - b; const top = Math.max(a, e); if (top > 20 || b > 12 || !b) return '';
    const from = Math.max(0, Math.min(a, e) - 1); const n = top + 1 - from; const w = 34; const x = (v) => 20 + (v - from) * w; const s = e > a ? 1 : -1; const ar = (v) => v.toLocaleString('ar-EG');
    return `<svg class="why-line" viewBox="0 0 ${40 + n * w} 74" role="img" aria-label="من ${ar(a)} نقفز ${ar(b)} حتى ${ar(e)}"><path d="M12 48H${28 + n * w}" stroke="#7c4a21" stroke-width="4"/>${Array.from({ length: n + 1 }, (_, i) => from + i).map((v) => `<circle cx="${x(v)}" cy="48" r="${v === a || v === e ? 9 : 4}" fill="${v === e ? '#15803d' : v === a ? '#0369a1' : '#7c4a21'}"/><text x="${x(v)}" y="71" text-anchor="middle" font-size="15" font-weight="800" fill="#3b1d06">${ar(v)}</text>`).join('')}${Array.from({ length: b }, (_, i) => `<path d="M${x(a + s * i)} 38q${s * w / 2} -30 ${s * w} 0" fill="none" stroke="#ea7317" stroke-width="3.5"/>`).join('')}</svg>`;
  }
  window.KeepersWhy = {
    calc, test, line,
    /** `picked` is the child's answer. Returns the steps as a short list. */
    html(q, picked, young) {
      const N = (x) => (young ? Number(x).toLocaleString('ar-EG', { useGrouping: false }) : Number(x).toLocaleString('en-US')); const steps = []; const bad = test(q.prompt, picked, N); const good = test(q.prompt, q.correct_answer, N); const x = num(picked); const y = num(q.correct_answer);
      if (bad && good && !bad.ok) { steps.push(bad.box ? `نجرّب ${esc(picked)}: ${bad.text}. الناحيتان مش متساويتين.` : `اخترت ${esc(picked)}، لكن ${good.text}.`); if (bad.box) steps.push(`نجرّب ${esc(q.correct_answer)}: ${good.text}. متساويتين!`); } else if (x !== null && y !== null && Math.abs(x - y) <= 1000) steps.push(`اخترت ${esc(picked)}، وده ${x > y ? 'أكبر' : 'أصغر'} من الصح بـ ${N(Math.round(Math.abs(x - y) * 1000) / 1000)}.`); else steps.push(`اخترت «${esc(picked)}»، والصح «${esc(q.correct_answer)}».`);
      steps.push(esc(q.explanation_feedback)); return `<ol class="why-steps">${steps.map((s) => `<li>${s.replace(/\u2066([^\u2069]*)\u2069/g, '<bdi dir="ltr">$1</bdi>')}</li>`).join('')}</ol>${young ? line(q.prompt, q.correct_answer) : ''}`;
    }
  };
})();
