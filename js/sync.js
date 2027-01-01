/**
 * Saving online, for families who want it: each player's progress goes to a Google Sheet that belongs to the family, and comes back on every other device.
 * Nothing is sent before a grown-up connects the sheet. The address of the sheet is kept on this device only and is never part of the public files.
 * The other side is data/family_sheet.txt, a small script that runs in the family's own Google account.
 */
(function () {
  const AT = 'eduheroes_family'; const BASE = 'eduheroes_base_'; const LOG = 'eduheroes_log'; const E = window.EduSave; const HOME = 'https://mokhtarawwad.github.io/EduHeroes-Game/map.html';
  const parse = (t, or) => { try { return JSON.parse(t) || or; } catch (e) { return or; } }; const read = (k, or) => parse(localStorage.getItem(k), or); const put = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const hash = (t) => { if (t === undefined) return ''; let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 + t.charCodeAt(i)) >>> 0; return `${t.length}.${h.toString(36)}`; };
  const players = () => { const d = read('eduheroes_players', {}); return { ...d, active: d.active || null, list: d.list || [], friends: d.friends || [] }; };
  const idIn = (t) => { const m = /(?:macros\/s\/|family=|^)(AKfyc[\w-]{20,200})(?=\/|$|&)/.exec(String(t).trim()); return m ? m[1] : null; };

  /* ---------- joining two copies ---------- */
  const plain = (x) => x && typeof x === 'object' && !Array.isArray(x);
  const BEST = new Set(['done', 'heard', 'met', 'd', 'plays', 'got', 'story', 'dew', 'trees']); // here the higher number wins; elsewhere this device wins
  function join(a, b, best) {
    if (a === undefined || a === null) return b; if (b === undefined || b === null) return a;
    if (plain(a) && plain(b)) { const o = {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach((k) => { if (k !== '__proto__') o[k] = join(a[k], b[k], best || BEST.has(k)); }); return o; }
    if (Array.isArray(a) && Array.isArray(b)) { const s = new Set(a.map((x) => JSON.stringify(x))); return a.concat(b.filter((x) => !s.has(JSON.stringify(x)))); }
    if (typeof a === 'number' && typeof b === 'number') return best ? Math.max(a, b) : a; if (typeof a === 'boolean' && typeof b === 'boolean') return a || b; return a;
  }
  /** The forest writes what was explored as a row of 0 and 1. */
  const seen = (a, b) => (typeof a === 'string' && typeof b === 'string' && a.length === b.length && /^[01]*$/.test(a + b) ? [...a].map((c, i) => (c === '1' || b[i] === '1' ? '1' : '0')).join('') : a || b);
  function joinKey(k, a, b) {
    if (a === undefined) return b; if (b === undefined || a === b) return a; if (k === 'eduheroes_focus') return a; const x = parse(a, null); const y = parse(b, null); if (x === null || y === null) return a;
    if (k === 'eduheroes_hunt') return JSON.stringify({ ...y, ...x, got: Math.max(x.got || 0, y.got || 0), plays: join(x.plays, y.plays, true), bag: join(x.bag, y.bag, true), doors: [...new Set([...(x.doors || []), ...(y.doors || [])])] }); // a half-finished hunt cannot be mixed
    const o = join(x, y, /levels|city|best|stars|xp|score/.test(k)); if (k === 'eduheroes_forest_v1') o.seen = seen(x.seen, y.seen); return JSON.stringify(o);
  }
  /** Three copies: this device, the sheet, and what both had the last time. A thing changed on one side only is taken from that side. */
  function merge(L, R, base) {
    const o = {}; E.OWN.forEach((k) => {
      const l = L[k]; const r = R[k]; const was = base && base.k && base.k[k]; let v;
      if (was && k !== 'eduheroes_score') { const lc = hash(l) !== was[0]; const rc = hash(r) !== was[1]; v = !lc && r !== undefined ? r : !rc && was[0] === was[1] ? l : joinKey(k, l, r); } else v = joinKey(k, l, r);
      if (v !== undefined) o[k] = v;
    }); return o;
  }

  /* ---------- talking to the sheet ---------- */
  let state = { busy: false, ok: null, at: read('eduheroes_saved', 0), sheet: '' }; const tell = () => dispatchEvent(new CustomEvent('edu-sync', { detail: state }));
  async function call(body, id = localStorage.getItem(AT)) {
    const c = new AbortController(); const t = setTimeout(() => c.abort(), 30000);
    try { const r = await fetch(`https://script.google.com/macros/s/${id}/exec`, { method: 'POST', body: JSON.stringify(body), signal: c.signal, credentials: 'omit', referrerPolicy: 'no-referrer' }); const j = await r.json(); if (!j || (!j.ok && !j.conflict)) throw new Error((j && j.error) || 'bad answer'); return j; } finally { clearTimeout(t); }
  }
  const card = (p, o) => { const s = window.Score.sums(o); const stars = {}; Object.keys(s).forEach((k) => { stars[k] = s[k][0]; }); return { name: p.name, face: p.face, book: p.book, stars }; };
  const safe = (p) => /^[a-z0-9]{6,24}$/.test(p.id) && typeof p.name === 'string' && /^G[14]_(MA|AR|EN|SCI|SOC|REL)_T[12]$/.test(p.book || '');

  /** The same girl typed on two devices is one player: same name, same class, never saved before. */
  function adopt(remote) {
    const d = players(); remote.forEach((r) => { if (d.list.some((p) => p.id === r.id)) return; const me = d.list.find((p) => p.name === r.name && p.book.slice(0, 2) === r.book.slice(0, 2) && !read(BASE + p.id, null) && !remote.some((x) => x.id === p.id)); if (!me) return; const old = me.id; const s = localStorage.getItem(E.shelf(old)); if (s !== null) { localStorage.setItem(E.shelf(r.id), s); localStorage.removeItem(E.shelf(old)); } const log = read(LOG, []); log.forEach((x) => { if (x.p === old) x.p = r.id; }); put(LOG, log); me.id = r.id; if (d.active === old) d.active = r.id; put('eduheroes_players', d); });
  }
  async function one(p, rev, apply) {
    let base = read(BASE + p.id, null); const now = E.dump(p.id); const same = base && base.rev === rev && E.OWN.every((k) => hash(now[k]) === ((base.k || {})[k] || ['', ''])[0]); if (same && (!apply || !base.apart)) return false;
    let far = rev ? await call({ op: 'get', id: p.id }) : { rev: 0, data: {} };
    for (let go = 0; go < 4; go++) {
      const L = E.dump(p.id); const M = merge(L, far.data || {}, base); let changed = false;
      if (apply && E.OWN.some((k) => L[k] !== M[k])) { E.restore(p.id, M); changed = true; }
      if (E.OWN.some((k) => (far.data || {})[k] !== M[k])) { const r = await call({ op: 'put', id: p.id, rev: far.rev || 0, data: M, player: card(p, M) }); if (r.conflict) { far = r; if (changed) base = null; continue; } far = { rev: r.rev, data: M }; }
      const k = {}; let apart = false; E.OWN.forEach((x) => { const l = apply ? M[x] : L[x]; k[x] = [hash(l), hash(M[x])]; if (l !== M[x]) apart = true; }); put(BASE + p.id, { rev: far.rev, k, apart }); return changed;
    } return false;
  }
  /** apply: also bring news from other devices into this one. Only the island does this; a running game keeps its own copy in memory. */
  async function run(apply) {
    const P = window.KeepersPlayers;    if (!localStorage.getItem(AT) || state.busy) return false; state = { ...state, busy: true }; tell(); let changed = false;
    try {
      const hello = await call({ op: 'hello' }); state.sheet = /^https:\/\/docs\.google\.com\//.test(hello.sheet) ? hello.sheet : ''; const far = (hello.players || []).filter(safe);
      if (apply) { adopt(far); const d = players(); const fresh = far.filter((r) => !d.list.some((p) => p.id === r.id)); fresh.forEach((r) => { d.list.push({ id: r.id, name: P.clean(r.name) || 'بطل', face: P.FACES.includes(r.face) ? r.face : P.FACES[0], book: r.book }); changed = true; }); if (fresh.length) put('eduheroes_players', d); }
      const d = players(); for (const p of d.list) if (apply || p.id === d.active) { const r = far.find((x) => x.id === p.id); changed = await one(p, r ? r.rev : 0, apply) || changed; }
      const log = read(LOG, []).filter((x) => x.p); if (log.length) { const names = Object.fromEntries(d.list.map((p) => [p.id, p.name])); const send = log.slice(0, 100); await call({ op: 'log', rows: send.map((x) => [x.t, names[x.p] || '', x.g, x.s, x.st, x.r, x.n]) }); const sent = new Set(send.map((x) => `${x.t}${x.p}${x.s}`)); put(LOG, read(LOG, []).filter((x) => x.p && !sent.has(`${x.t}${x.p}${x.s}`))); }
      state = { ...state, busy: false, ok: true, at: Date.now() }; put('eduheroes_saved', state.at);
    } catch (e) { state = { ...state, busy: false, ok: false }; }
    tell(); return changed;
  }
  let timer; window.EduSync = {
    merge, idIn, get on() { return !!localStorage.getItem(AT); }, get state() { return state; }, run, link: () => `${HOME}#family=${localStorage.getItem(AT)}`,
    /** After a round: save this player shortly, without disturbing the game. */
    soon() { clearTimeout(timer); timer = setTimeout(() => run(false), 400); },
    async connect(text) { const id = idIn(text); if (!id) return false; try { await call({ op: 'hello' }, id); } catch (e) { return false; } if (localStorage.getItem(AT) !== id) Object.keys(localStorage).filter((k) => k.startsWith(BASE)).forEach((k) => localStorage.removeItem(k)); localStorage.setItem(AT, id); return true; },
    leave() { localStorage.removeItem(AT); Object.keys(localStorage).filter((k) => k.startsWith(BASE)).forEach((k) => localStorage.removeItem(k)); state = { busy: false, ok: null, at: 0, sheet: '' }; localStorage.removeItem('eduheroes_saved'); tell(); }
  };
})();
