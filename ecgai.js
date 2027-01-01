// Reads the tracing of a 12-lead ECG photo on this device: nothing is uploaded, and the photo is not kept.
// 1. A small network separates the pen trace from the grid, print and shadows. 2. ecgtrace.js turns it into signals.
// 3. Rate, regularity and the ST level in each lead are measured. 4. A second small network looks for patterns.
// Both networks were trained by us on PTB-XL (Wagner et al., 2020, CC BY 4.0). A second look only: it never says "normal".
(function (root) {
  'use strict';
  const LEADS = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'], ROW = [['I', 'aVR', 'V1', 'V4'], ['II', 'aVL', 'V2', 'V5'], ['III', 'aVF', 'V3', 'V6']];
  const median = a => { const b = Array.from(a).filter(v => v === v).sort((x, y) => x - y); return b.length ? b[b.length >> 1] : NaN; };

  // ST level in each lead: the average beat, 60 ms after the end of the QRS, against the flat part just before the QRS. In mV.
  function stLevels(rows, beatsAt, qrsMs) {
    const half = Math.max(4, Math.min(9, Math.round((qrsMs || 95) / 20))), out = {};
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const a = c * 250, v = [], amp = [];
      for (const b0 of beatsAt) { if (b0 < a + 16 || b0 > a + 228) continue; const s = rows[r]; let b = b0, g = -1; for (let k = b0 - 3; k <= b0 + 3; k++) { const d = Math.abs(s[k + 1] - s[k - 1]) + Math.abs(s[k] - s[k - 2]); if (d > g) { g = d; b = k; } }
        // Centre on the whole QRS (the middle of its steep part), not on one edge of it.
        let w = 0, t = 0; for (let k = b0 - 9; k <= b0 + 9; k++) { const z = Math.max(0, Math.abs(s[k + 1] - s[k - 1]) - 0.25 * g / 2); w += z; t += z * k; } if (w > 0) b = Math.round(t / w);
        const pre = median(s.slice(b - half - 5, b - half - 1)), st = median(s.slice(b + half + 4, b + half + 8)); v.push(st - pre); let hi = -9, lo = 9; for (let k = b - 6; k <= b + 6; k++) { hi = Math.max(hi, s[k]); lo = Math.min(lo, s[k]); } amp.push(hi - lo); }
      out[ROW[r][c]] = v.length ? { st: median(v), n: v.length, all: v, qrs: median(amp) } : null; }
    return out;
  }
  const PAIRS = [['aVL', 'I'], ['I', 'II'], ['II', 'aVF'], ['aVF', 'III'], ['II', 'III'], ['V1', 'V2'], ['V2', 'V3'], ['V3', 'V4'], ['V4', 'V5'], ['V5', 'V6']];
  function stFindings(st, sex, age) {
    const up = l => l === 'V2' || l === 'V3' ? (sex === 'Female' ? 0.15 : age && age < 40 ? 0.25 : 0.2) : 0.1, g = l => st[l] ? st[l].st : 0;
    // Most beats in the lead must agree, so one badly followed beat cannot raise a flag.
    const most = (l, t) => st[l] && st[l].n > 1 && st[l].all.filter(t).length >= Math.max(2, st[l].n * 0.6), el = LEADS.filter(l => l !== 'aVR' && g(l) >= up(l) - 0.005 && most(l, v => v >= up(l) * 0.7)), de = LEADS.filter(l => l !== 'aVR' && g(l) <= -0.08 && most(l, v => v <= -0.05)), pair = s => PAIRS.some(([a, b]) => s.includes(a) && s.includes(b));
    return { up: pair(el) ? el : [], down: pair(de) ? de : [], avr: g('aVR') };
  }

  // The network's view of the page: each lead centred on its own median, in mV, limited to ±3.
  function forNetwork(rows) { const o = new Float32Array(4000); for (let r = 0; r < 4; r++) for (let c = 0; c < (r < 3 ? 4 : 1); c++) { const a = c * 250, n = r < 3 ? 250 : 1000, s = Array.from(rows[r].slice(a, a + n)), b = s.slice().sort((x, y) => x - y), m = b[(n - 1) >> 1]; for (let k = 0; k < n; k++) o[r * 1000 + a + k] = Math.max(-3, Math.min(3, s[k] - m)); } return o; }

  // ---------- In the browser ----------
  let loading = null;
  function load() {
    if (loading) return loading;
    const base = new URL('vendor/ecg/', location.href).href;
    loading = new Promise((ok, no) => { if (root.ort) return ok(); const s = document.createElement('script'); s.src = 'vendor/ecg/ort.wasm.min.js'; s.onload = ok; s.onerror = () => no(new Error('The ECG reader could not load. Open the page once with a connection, then try again.')); document.head.append(s); })
      .then(() => Promise.race([start(), new Promise((_, no) => setTimeout(() => no(new Error('The ECG reader took too long to load. Check the connection and try again.')), 240000))]))
      .catch(e => { loading = null; throw e; });
    async function start() { root.ort.env.wasm.wasmPaths = base; root.ort.env.wasm.numThreads = 1; root.ort.env.wasm.proxy = true; const mk = f => root.ort.InferenceSession.create(base + f, { executionProviders: ['wasm'] }); const seg = await mk('trace.onnx'), cls = await mk('pattern.onnx'); return { seg, cls }; }
    return loading;
  }
  function planes(canvas) { // red and green divided by the brightness around them
    const w = canvas.width, h = canvas.height, d = canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data, x = new Float32Array(2 * w * h), green = new Uint8Array(w * h), R = 24;
    for (let c = 0; c < 2; c++) { const S = new Float64Array((w + 1) * (h + 1)); for (let y = 0; y < h; y++) { let row = 0; for (let i = 0; i < w; i++) { const v = d[(y * w + i) * 4 + c]; row += v; S[(y + 1) * (w + 1) + i + 1] = S[y * (w + 1) + i + 1] + row; if (c) green[y * w + i] = v; } }
      for (let y = 0; y < h; y++) { const a = Math.max(0, y - R), b = Math.min(h, y + R + 1); for (let i = 0; i < w; i++) { const l = Math.max(0, i - R), r = Math.min(w, i + R + 1), m = (S[b * (w + 1) + r] - S[a * (w + 1) + r] - S[b * (w + 1) + l] + S[a * (w + 1) + l]) / ((r - l) * (b - a)); x[c * w * h + y * w + i] = Math.max(-1, Math.min(0.3, d[(y * w + i) * 4 + c] / Math.max(8, m) - 1)); } } }
    return { x, green, w, h };
  }
  function turned(bmp, deg) { const q = deg % 180 !== 0, W = q ? bmp.height : bmp.width, H = q ? bmp.width : bmp.height, k = 2000 / W, c = document.createElement('canvas'); c.width = 2000; c.height = Math.min(2400, Math.round(H * k)) >> 3 << 3; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.translate(1000, H * k / 2); g.rotate(deg * Math.PI / 180); g.drawImage(bmp, -bmp.width * k / 2, -bmp.height * k / 2, bmp.width * k, bmp.height * k); return c; }

  async function analyse(blob, opt) {
    opt = opt || {}; const say = opt.progress || (() => { }), stop = () => { if (opt.signal && opt.signal.aborted) throw new Error('Stopped.'); };
    say('Loading the ECG reader (about 15 MB the first time)…'); const M = await load(); stop();
    const bmp = await root.edOCR.decode(blob), degs = opt.deg != null ? [opt.deg] : bmp.width >= bmp.height ? [0, 180] : [270, 90]; let best = null;
    for (const deg of degs) { say('Following the tracing…'); const canvas = turned(bmp, deg), p = planes(canvas), r = await M.seg.run({ x: new root.ort.Tensor('float32', p.x, [1, 2, p.h, p.w]) }); stop();
      const q = r.p.data, P = new Uint8Array(p.w * p.h); for (let i = 0; i < P.length; i++) P[i] = q[i] * 255; const d = root.edEcgTrace.digitise(P, p.w, p.h, { green: p.green }); if (d && (!best || d.score > best.d.score)) best = { d, canvas, deg }; if (best && best.d.score > 2.4) break; }
    if (!best) return null; const d = best.d, rows = d.rows.map(r => r.sig), B = root.edEcgTrace.beats(d);
    say('Checking rhythm and patterns…'); const o = await M.cls.run({ x: new root.ort.Tensor('float32', forNetwork(rows), [1, 4, 1000]) }); stop();
    return Object.assign(summary(d, B, Array.from(o.p.data), opt), { canvas: best.canvas, trace: d });
  }
  const NAMES = ['af', 'paced', 'lbbb', 'rbbb', 'mi', 'isch', 'lvh', 'abn'];
  function summary(d, B, p, opt) {
    const rows = d.rows.map(r => r.sig), st = stLevels(rows, B.at, opt.qrs), prob = {}; NAMES.forEach((n, i) => { prob[n] = p[i]; });
    return { rate: B.rate, beats: B.at.length, jump: B.jump, st, stf: stFindings(st, opt.sex, opt.age), prob, cover: Math.min(...d.cover), score: d.score };
  }
  // Cut-offs per pattern, set on patients kept out of training: [possible, strong].
  const CUT = { af: [0.12, 0.32], paced: [0.2, 0.5], lbbb: [0.2, 0.5], rbbb: [0.2, 0.5], mi: [0.58, 0.83], isch: [0.23, 0.66], lvh: [0.32, 0.57], abn: [0.82, 0.9] };
  const TEXT = {
    af: ['atrial fibrillation or flutter', 'Look for P waves or flutter waves in II and V1.', a => a.rhythm('Atrial fibrillation')],
    paced: ['paced rhythm', 'Look for pacing spikes. ST changes cannot be judged in the usual way.', a => a.rhythm('Paced rhythm')],
    lbbb: ['left bundle branch block', 'Check for a broad QRS with a deep S in V1. Use the Sgarbossa criteria for infarction.', a => a.finding('lbbb')],
    rbbb: ['right bundle branch block', 'Check for a broad QRS with RSR’ in V1.', a => a.finding('rbbb')],
    mi: ['infarct pattern, old or recent', 'Look for Q waves, loss of R waves and ST change, and compare with an old ECG.', a => a.other('Possible infarct pattern, age undetermined')],
    isch: ['ischaemic ST or T wave changes', 'Look for ST depression and T wave inversion in neighbouring leads.', a => a.other('Possible ischaemic ST/T changes')],
    lvh: ['left ventricular hypertrophy', 'Check the voltages in V1, V5, V6 and aVL.', a => a.finding('lvh')] };
  const list = ls => ls.length > 1 ? ls.slice(0, -1).join(', ') + ' and ' + ls[ls.length - 1] : ls[0] || '', mm = v => (v * 10).toFixed(1).replace(/\.0$/, '');
  function verdict(a, opt) {
    opt = opt || {}; const V = { flags: [], bad: '' }, child = opt.age != null && opt.age < 18;
    if (a.cover < 0.6 || a.score < 1.6 || a.beats < 4) V.bad = 'The tracing was not followed well enough to say anything. Lay the paper flat, fill the frame with the whole sheet, and photograph the paper itself, not a screen.';
    else if (opt.rate && Math.abs(a.rate - opt.rate) / opt.rate > 0.12) V.bad = 'The rate measured from the tracing (' + Math.round(a.rate) + '/min) does not match the printed rate (' + opt.rate + '/min), so the tracing was not followed reliably. Nothing more is shown.';
    if (V.bad) return V;
    V.measured = 'Measured from the tracing: rate about ' + Math.round(a.rate) + '/min, ' + (a.jump >= 0.1 ? 'irregular' : a.jump >= 0.06 ? 'slightly irregular' : 'regular') + '.' + (opt.rate ? ' This matches the printed rate (' + opt.rate + '/min).' : ' No printed rate to check this against.');
    // A bundle branch block needs a broad QRS: use the printed width when there is one.
    if (opt.says && opt.says.includes('Pacemaker')) a = Object.assign({}, a, { prob: Object.assign({}, a.prob, { paced: 1, lbbb: 0, rbbb: 0 }) });   // the machine saw pacing spikes
    const q = opt.qrs, broad = !q || q >= 120, near = !broad && q >= 110, wide = broad && ['paced', 'lbbb', 'rbbb'].some(k => a.prob[k] >= CUT[k][0]) || q >= 120, st = k => a.stf[k].map(l => l + ' ' + mm(Math.abs(a.st[l].st)) + ' mm');
    if (a.stf.up.length) V.flags.push({ key: 'ste', level: wide ? 'maybe' : 'strong', title: 'ST elevation in ' + list(a.stf.up), text: 'Measured: ' + st('up').join(', ') + '. ' + (wide ? 'This can come from the broad QRS itself.' : 'Check it against the tracing now. If it is real, treat it as time-critical.'), agree: x => x.leads('ste', a.stf.up) });
    if (a.stf.down.length) V.flags.push({ key: 'std', level: 'maybe', title: 'ST depression in ' + list(a.stf.down), text: 'Measured: ' + st('down').join(', ') + '.', agree: x => x.leads('std', a.stf.down) });
    Object.keys(TEXT).forEach(k => { const p = a.prob[k]; if (p < CUT[k][0]) return; if (child && k !== 'af' && k !== 'paced') return; if (k === 'af' && a.jump < 0.06 && p < CUT.af[1]) return; if ((k === 'mi' || k === 'isch' || k === 'lvh') && (a.prob.paced >= CUT.paced[0] || (broad && a.prob.lbbb >= CUT.lbbb[0]))) return; if (/bbb/.test(k) && !broad && !near) return; const weak = /bbb/.test(k) && !broad; V.flags.push({ key: k, level: p >= CUT[k][1] && !weak ? 'strong' : 'maybe', title: TEXT[k][0], text: (weak ? 'The printed QRS is only ' + q + ' ms, so at most incomplete. ' : '') + TEXT[k][1], agree: TEXT[k][2] }); });
    if (a.jump >= 0.1 && !V.flags.some(f => f.key === 'af')) V.flags.push({ key: 'irreg', level: a.jump >= 0.15 && a.beats > 9 ? 'strong' : 'maybe', title: 'irregular rhythm', text: 'The gaps between beats vary. Look for P waves: atrial fibrillation, ectopic beats or sinus arrhythmia.' });
    if (!V.flags.length && !child && a.prob.abn >= CUT.abn[0]) V.flags.push({ key: 'abn', level: 'maybe', title: 'something not typical of a normal ECG', text: 'No single pattern stood out. Go through the tracing lead by lead.' });
    V.flags.sort((x, y) => (x.level === 'strong' ? 0 : 1) - (y.level === 'strong' ? 0 : 1));
    V.limits = (child ? 'Trained on adults, so most patterns are not reported for a child. ' : '') + 'This is a second look, not a diagnosis. It misses real abnormalities and flags normal ones, and it has not been tested on patients here. Never use it to rule out a STEMI or to discharge anyone.';
    return V;
  }
  // The tracing part of the photo only (the name and details at the top are left out), with what was followed drawn just below it.
  function picture(a) {
    const T = a.trace, R = T.rows, by = R.map(r => median(r.tr.base.slice(Math.max(0, r.x0), r.x1))), y0 = Math.max(0, Math.round(by[0] - T.gap * 0.62)), y1 = Math.min(a.canvas.height, Math.round(by[3] + T.gap * 0.6)), x0 = Math.max(0, Math.round(Math.min(...R.map(r => r.x0)) - 50)), x1 = Math.min(2000, Math.round(Math.max(...R.map(r => r.x1)) + 20));
    const c = document.createElement('canvas'); c.width = x1 - x0; c.height = y1 - y0; c.className = 'ecg-strip'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Your tracing with the line that was followed drawn just below it'); const g = c.getContext('2d'); g.drawImage(a.canvas, x0, y0, c.width, c.height, 0, 0, c.width, c.height); g.translate(-x0, -y0); g.lineWidth = 3; g.lineJoin = 'round';
    R.forEach((r, i) => { g.strokeStyle = ['#1c4fd6', '#c02626', '#137a3a', '#8a1fa8'][i]; g.beginPath(); for (let k = 0; k < 1000; k++) { const x = r.x0 + (r.x1 - r.x0) * (k + 0.5) / 1000, b = r.tr.base[Math.max(0, Math.min(1999, Math.round(x)))]; g[k ? 'lineTo' : 'moveTo'](x, b - r.sig[k] * 10 * r.mm + 16); } g.stroke(); }); return c;
  }
  // Share of each finding caught, and share of ECGs without it left unflagged, at the "possible" cut-off: 770 simulated
  // photos of ECGs from patients never used in training (PTB-XL fold 10).
  const TESTED = [['Atrial fibrillation or flutter', 89, 95], ['Left bundle branch block', 96, 96], ['Right bundle branch block', 94, 99], ['Paced rhythm', 67, 99], ['Ischaemic ST/T changes', 78, 87], ['LVH', 73, 86], ['Infarct pattern', 53, 88]];
  const api = { TESTED, analyse, verdict, picture, CUT, stLevels, stFindings, forNetwork, summary, NAMES, LEADS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.edEcgAI = api;
})(typeof window !== 'undefined' ? window : globalThis);
