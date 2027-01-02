/**
 * The ear of the game: spoken Modern Standard Arabic becomes text, on this device only (tinyasr). No sound is saved or sent.
 *   Ear.problem()            null, or why this browser cannot listen: 'secure' | 'old'
 *   await Ear.has()          true when the ear was already downloaded
 *   await Ear.load(f)        downloads it once (33 MB) and starts it; f(0..1)
 *   await Ear.listen({hint, onText, done, max})   the words that were heard; done(text) true stops it early
 *   Ear.stop() / Ear.cancel()
 * Ear.words, Ear.follow and Ear.choose compare what was heard with a text; small mistakes of a child or of the ear are forgiven.
 */
(function () {
  const BASE = 'vendor/tinyasr/'; const STORE = 'eduheroes-ear-10'; const FILES = [['ar.tzf.gz', 31288207], ['silero_vad.onnx.gz', 1936861]]; const ALL = FILES.reduce((a, f) => a + f[1], 0);
  let worker = null; let loading = null; let now = null; let turn = 0;
  const store = async () => { try { return await caches.open(STORE); } catch (e) { return null; } }; // private mode: it is downloaded again next time
  async function fetched(name, step) {
    const url = new URL(BASE + name, location.href).href; const box = await store(); let r = box && await box.match(url);
    if (r) { const b = await r.arrayBuffer(); step(b.byteLength); return b; }
    r = await fetch(url); if (!r.ok) throw new Error(`${name}: ${r.status}`);
    const parts = []; const reader = r.body.getReader(); for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); step(value.length); }
    const blob = new Blob(parts); if (box) { try { await box.put(url, new Response(blob)); } catch (e) { /* no room: it still works now */ } } return blob.arrayBuffer();
  }
  const open = async (b) => { const u = new Uint8Array(b, 0, 2); return u[0] === 0x1f && u[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; };
  async function engine() { for (const n of ['tinyasr-relaxed.wasm', 'tinyasr.wasm']) { try { const b = await fetched(n, () => {}); if (WebAssembly.validate(b)) return b; } catch (e) { /* the next one works in more browsers */ } } throw new Error('no engine'); }

  /* The microphone at its own rate, turned into 16 kHz pieces of 40 ms. */
  const PIECES = `class P extends AudioWorkletProcessor{constructor(){super();this.t=0;this.a=0;this.b=0;this.o=[]}process(i){const c=i[0][0];if(!c)return true;const r=sampleRate/16000,n=c.length,x=new Float32Array(n);for(let j=0;j<n;j++){const a=j?c[j-1]:this.a,d=j+1<n?c[j+1]:c[j];x[j]=r>=2?(a+c[j]+d)/3:c[j]}let t=this.t;while(t<n-1){const k=Math.floor(t),f=t-k,a=k<0?this.b:x[k];this.o.push(a+(x[k+1]-a)*f);t+=r}this.t=t-n;this.a=c[n-1];this.b=x[n-1];if(this.o.length>=640){const o=Float32Array.from(this.o);this.o=[];this.port.postMessage(o,[o.buffer])}return true}}registerProcessor('p',P)`;
  async function mic(plain, onPiece) {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: plain ? { echoCancellation: false, noiseSuppression: false, autoGainControl: true } : true }); const ctx = new AudioContext();
    try {
      const u = URL.createObjectURL(new Blob([PIECES], { type: 'text/javascript' })); await ctx.audioWorklet.addModule(u); URL.revokeObjectURL(u);
      const src = ctx.createMediaStreamSource(stream); const node = new AudioWorkletNode(ctx, 'p'); node.port.onmessage = (e) => onPiece(e.data); src.connect(node); if (ctx.state === 'suspended') await ctx.resume();
    } catch (e) { stream.getTracks().forEach((t) => t.stop()); ctx.close(); throw e; }
    return () => { stream.getTracks().forEach((t) => t.stop()); ctx.close(); };
  }

  /* ---------- comparing words ---------- */
  const NUM = { واحد: '1', واحده: '1', اثنان: '2', اثنين: '2', ثلاث: '3', ثلاثه: '3', اربع: '4', اربعه: '4', خمس: '5', خمسه: '5', ست: '6', سته: '6', سبع: '7', سبعه: '7', ثمان: '8', ثمانيه: '8', تسع: '9', تسعه: '9', عشر: '10', عشره: '10', اربعين: '40' };
  const words = (t) => String(t).normalize('NFC').replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660).split(/[^\u0621-\u064A0-9]+/).filter(Boolean).map((w) => NUM[w] || w);
  function far(a, b) { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return p[b.length]; }
  const same = (a, b) => a === b || (Math.min(a.length, b.length) >= 4 && far(a, b) <= (Math.min(a.length, b.length) >= 7 ? 2 : 1));
  /** Which words of the text were heard, in their order: an array of true and false. */
  function follow(text, heard) {
    const a = words(text); const b = words(heard); const T = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) T[i][j] = same(a[i], b[j]) ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
    const on = a.map(() => false); for (let i = 0, j = 0; i < a.length && j < b.length;) { if (same(a[i], b[j])) { on[i] = true; i++; j++; } else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++; } return on;
  }
  const ORDER = [/^(ال)?اول(ي)?$/, /^(ال)?ثاني(ه)?$/, /^(ال)?ثالث(ه)?$/, /^(ال)?رابع(ه)?$/];
  /** The option that was said: by its place ("the third") or by its words. -1 when it is not clear. */
  function choose(options, heard) {
    const b = words(heard); if (!b.length) return -1; const own = options.map((o) => words(o));
    const score = own.map((a, i) => { const hit = follow(options[i], heard).filter(Boolean).length; return 2 * hit / (a.length + b.length); }); const best = score.indexOf(Math.max(...score)); const next = Math.max(...score.filter((_, i) => i !== best));
    if (score[best] >= 0.45 && score[best] - next >= 0.1) return best;
    if (b.length <= 4) { const at = b.map((w) => ORDER.findIndex((r) => r.test(w))).filter((i) => i >= 0 && i < options.length); if (at.length === 1) return at[0]; if (b.length === 1 && /^[1-4]$/.test(b[0]) && b[0] <= options.length) return b[0] - 1; }
    return -1;
  }

  const Ear = window.Ear = {
    words, follow, choose, get ready() { return !!worker; }, get busy() { return !!now; },
    problem() { if (!window.isSecureContext) return 'secure'; return navigator.mediaDevices && window.AudioWorkletNode && window.DecompressionStream && window.WebAssembly && window.Worker ? null : 'old'; },
    async has() { if (worker) return true; const box = await store(); if (!box) return false; return !!await box.match(new URL(BASE + FILES[0][0], location.href).href); },
    load(onStep = () => {}) {
      if (worker) return Promise.resolve(); if (loading) return loading; let got = 0; const step = (n) => { got += n; onStep(Math.min(1, got / ALL)); };
      loading = (async () => {
        const [wasm, model, vad] = await Promise.all([engine(), ...FILES.map(([n]) => fetched(n, step).then(open))]); const w = new Worker('js/speech/ear_worker.js?v=1');
        try { await new Promise((ok, no) => { w.onmessage = (e) => (e.data.type === 'ready' ? ok() : no(new Error(e.data.text))); w.onerror = (e) => no(new Error(e.message || 'worker')); w.postMessage({ type: 'init', wasm, model, vad }, [wasm, model, vad]); }); } catch (e) { w.terminate(); throw e; } worker = w;
      })().finally(() => { loading = null; });
      return loading;
    },
    /** Listens until the child stops talking, done() says it is enough, or max seconds passed. */
    async listen({ hint = '', onText = () => {}, done = () => false, max = 30, calm = 2.2 } = {}) {
      if (!worker) throw new Error('not loaded'); if (now) Ear.cancel(); const id = ++turn; const me = now = { off: null, kept: [], tail: [], over: false };
      const said = () => [...me.kept, ...me.tail].map((w) => (w.join ? '' : ' ') + w.text).join('').trim();
      return new Promise((ok, no) => {
        let was = ''; let quiet = 0; let any = 0; let limit = 0; const shut = () => { clearTimeout(limit); if (me.off) me.off(); me.off = null; }; const end = (f, v) => { shut(); if (now === me) now = null; f(v); };
        me.stop = () => { if (me.over) return; me.over = true; shut(); worker.postMessage({ type: 'stop', id }); }; me.cancel = () => { me.over = true; worker.postMessage({ type: 'stop', id }); worker.onmessage = null; end(ok, null); };
        worker.onmessage = ({ data: m }) => {
          if (m.id !== id) return; // the end of an earlier turn
          if (m.type === 'error') { end(no, new Error(m.text)); return; } if (m.type === 'stopped') { end(ok, said()); return; } if (m.type !== 'events') return;
          for (const e of m.ev) { if (e.type === 'commit') { me.kept.push(...e.words); me.tail = []; } else if (e.type === 'partial') me.tail = [...e.open, ...e.tail]; else if (e.type === 'replace') { me.kept = e.words; me.tail = []; } }
          quiet += m.sec; const t = said(); if (t !== was) { was = t; quiet = 0; onText(t); } if (!me.over && t && (done(t) || quiet > calm)) me.stop();
        };
        worker.postMessage({ type: 'start', id, hint });
        const piece = (pcm) => { if (me.over) return; for (const s of pcm) any = Math.max(any, Math.abs(s)); me.heard = (me.heard || 0) + pcm.length / 16000; worker.postMessage({ type: 'audio', id, pcm }, [pcm.buffer]); if (any < 1e-4 && me.heard > 2 && !me.again) { me.again = true; if (me.off) me.off(); me.off = null; start(false); } };
        const start = (plain) => mic(plain, piece).then((off) => { if (me.over) off(); else me.off = off; }, (e) => { if (!me.over) { me.over = true; worker.postMessage({ type: 'stop', id }); worker.onmessage = null; end(no, e); } }); // a microphone that gives only silence is opened again the usual way
        start(true); limit = setTimeout(() => me.stop(), max * 1000);
      });
    },
    stop() { if (now) now.stop(); }, cancel() { if (now) now.cancel(); }
  };
  addEventListener('pagehide', () => Ear.cancel());
})();
