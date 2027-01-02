/** Runs tinyasr (vendor/tinyasr) away from the page, so the game never freezes. It only moves sound in and words out; nothing leaves the device. */
let x = null; let models = 0; let session = 0; let id = 0;
const mem = () => new Uint8Array(x.memory.buffer);
const str = (p) => { if (!p) return ''; const m = mem(); let e = p; while (m[e]) e++; return new TextDecoder().decode(m.slice(p, e)); };
const put = (b) => { const p = x.tinyasr_alloc(b.length); mem().set(b, p); return [p, b.length]; };
const free = ([p, n]) => x.tinyasr_dealloc(p, n);
const text = (s) => put(new TextEncoder().encode(`${s || ''}\0`));
/** Calls f with a place for an error message, and throws that message when f gives nothing. */
function need(f) { const e = x.tinyasr_alloc(512); mem()[e] = 0; const r = f(e, 512); const why = str(e); x.tinyasr_dealloc(e, 512); if (!r) throw new Error(why || 'tinyasr failed'); return r; }
const events = (p, sec) => postMessage({ type: 'events', id, sec, ev: JSON.parse(str(p) || '[]') });
function drop() { if (session) { x.tinyasr_session_free(session); session = 0; } }

onmessage = ({ data: m }) => {
  try {
    if (m.type === 'init') {
      x = new WebAssembly.Instance(new WebAssembly.Module(m.wasm), { env: { now: () => performance.now() / 1000 } }).exports;
      const a = put(new Uint8Array(m.model)); const v = put(new Uint8Array(m.vad));
      try { models = need((e, n) => x.tinyasr_load(a[0], a[1], v[0], v[1], e, n)); } finally { free(a); free(v); }
      postMessage({ type: 'ready' });
    } else if (m.type === 'start') {
      drop(); id = m.id; const lang = text('ar');
      try { session = need((e, n) => x.tinyasr_session_new(models, lang[0], x.tinyasr_clock(), 1, 0, e, n)); } finally { free(lang); }
      if (m.hint) { const h = text(m.hint); x.tinyasr_session_set_context(session, h[0], 0, 0, 0); free(h); } // rare names of this tale
    } else if (m.type === 'audio') {
      if (!session || m.id !== id) return;
      const p = x.tinyasr_alloc(m.pcm.length * 4); new Float32Array(x.memory.buffer, p, m.pcm.length).set(m.pcm);
      try { events(x.tinyasr_session_push(session, p, m.pcm.length), m.pcm.length / 16000); } finally { x.tinyasr_dealloc(p, m.pcm.length * 4); }
    } else if (m.type === 'stop' && m.id === id) {
      if (session) events(x.tinyasr_session_finish(session), 0); drop(); postMessage({ type: 'stopped', id });
    }
  } catch (e) { drop(); postMessage({ type: 'error', id, text: String((e && e.message) || e) }); }
};
