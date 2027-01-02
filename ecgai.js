// Reads the tracing of a 12-lead ECG photo on this device: nothing is uploaded, and the photo is not kept.
// 1. A small network separates the pen trace from the grid, print and shadows. 2. ecgtrace.js turns it into signals.
// 3. Rate, regularity, ST level and T wave are measured on the signal. 4. A second network estimates PR, QRS, QT and axis and looks for patterns.
// Trained for this app on PTB-XL (Wagner 2020) and the Chapman-Shaoxing-Ningbo set (Zheng 2020, 2022), both CC BY 4.0. It never says "normal".
// Which findings may be shown, and their cut-offs, come from vendor/ecg/model.json, written by the test scripts from measured results only.
(function (root) {
  'use strict';
  const LEADS = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'], ROW = [['I', 'aVR', 'V1', 'V4'], ['II', 'aVL', 'V2', 'V5'], ['III', 'aVF', 'V3', 'V6']];
  const median = a => { const b = Array.from(a).filter(v => v === v).sort((x, y) => x - y); return b.length ? b[b.length >> 1] : NaN; }, list = ls => ls.length > 1 ? ls.slice(0, -1).join(', ') + ' and ' + ls[ls.length - 1] : ls[0] || '', mm = v => (v * 10).toFixed(1).replace(/\.0$/, '');

  // ST level in each lead: the average beat, 60 ms after the end of the QRS, against the flat part just before the QRS. In mV. Also the T wave peak.
  function stLevels(rows, beatsAt, qrsMs) {
    const half = Math.max(4, Math.min(9, Math.round((qrsMs || 95) / 20))), out = {}, rr = median(beatsAt.slice(1).map((b, i) => b - beatsAt[i])) || 80, tEnd = Math.round(Math.min(44, rr * 0.6));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const a = c * 250, v = [], amp = [], T = [], R = [], S = [];
      for (const b0 of beatsAt) { if (b0 < a + 16 || b0 > a + 228) continue; const s = rows[r]; let b = b0, g = -1; for (let k = b0 - 3; k <= b0 + 3; k++) { const d = Math.abs(s[k + 1] - s[k - 1]) + Math.abs(s[k] - s[k - 2]); if (d > g) { g = d; b = k; } }
        // Centre on the whole QRS (the middle of its steep part), not on one edge of it.
        let w = 0, t = 0; for (let k = b0 - 9; k <= b0 + 9; k++) { const z = Math.max(0, Math.abs(s[k + 1] - s[k - 1]) - 0.25 * g / 2); w += z; t += z * k; } if (w > 0) b = Math.round(t / w);
        const pre = median(s.slice(b - half - 5, b - half - 1)), st = median(s.slice(b + half + 4, b + half + 8)); v.push(st - pre); let hi = -9, lo = 9; for (let k = b - 6; k <= b + 6; k++) { hi = Math.max(hi, s[k]); lo = Math.min(lo, s[k]); } amp.push(hi - lo); R.push(Math.max(0, hi - pre)); S.push(Math.max(0, pre - lo));
        if (b + tEnd < a + 249) { let p = 0; for (let k = b + half + 8; k <= b + tEnd; k++) { const q = (s[k - 1] + s[k] + s[k + 1]) / 3 - pre; if (Math.abs(q) > Math.abs(p)) p = q; } T.push(p); } }
      out[ROW[r][c]] = v.length ? { st: median(v), n: v.length, all: v, qrs: median(amp), t: T.length ? median(T) : NaN, r: median(R), s: median(S) } : null; }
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
  function ort() { // shared with the chest X-ray reader
    const base = new URL('vendor/ecg/', location.href).href; return new Promise((ok, no) => { if (root.ort) return ok(); const s = document.createElement('script'); s.src = 'vendor/ecg/ort.wasm.min.js'; s.onload = ok; s.onerror = () => no(new Error('The picture reader could not load. Open the page once with a connection, then try again.')); document.head.append(s); }).then(() => { const w = root.ort.env.wasm; w.wasmPaths = base; w.numThreads = 1; w.proxy = true; return root.ort; });
  }
  const session = (o, f) => o.InferenceSession.create(new URL(f, location.href).href, { executionProviders: ['wasm'] });
  const manifest = async f => { const r = await fetch(f); if (!r.ok) throw new Error('The reader files could not load. Open the page once with a connection, then try again.'); return r.json(); };
  function load() {
    if (loading) return loading;
    return loading = Promise.race([(async () => { const o = await ort(), m = await manifest('vendor/ecg/model.json'); return { m, seg: await session(o, 'vendor/ecg/' + m.trace), cls: await session(o, 'vendor/ecg/' + m.pattern) }; })(), new Promise((_, no) => setTimeout(() => no(new Error('The ECG reader took too long to load. Check the connection and try again.')), 240000))]).catch(e => { loading = null; throw e; });
  }
  function planes(canvas) { // red and green divided by the brightness around them: removes shadows and uneven light
    const w = canvas.width, h = canvas.height, d = canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data, x = new Float32Array(2 * w * h), green = new Uint8Array(w * h), R = 24;
    for (let c = 0; c < 2; c++) { const S = new Float64Array((w + 1) * (h + 1)); for (let y = 0; y < h; y++) { let row = 0; for (let i = 0; i < w; i++) { const v = d[(y * w + i) * 4 + c]; row += v; S[(y + 1) * (w + 1) + i + 1] = S[y * (w + 1) + i + 1] + row; if (c) green[y * w + i] = v; } }
      for (let y = 0; y < h; y++) { const a = Math.max(0, y - R), b = Math.min(h, y + R + 1); for (let i = 0; i < w; i++) { const l = Math.max(0, i - R), r = Math.min(w, i + R + 1), m = (S[b * (w + 1) + r] - S[a * (w + 1) + r] - S[b * (w + 1) + l] + S[a * (w + 1) + l]) / ((r - l) * (b - a)); x[c * w * h + y * w + i] = Math.max(-1, Math.min(0.3, d[(y * w + i) * 4 + c] / Math.max(8, m) - 1)); } } }
    return { x, green, w, h };
  }
  function turned(bmp, deg) { const q = deg % 180 !== 0, W = q ? bmp.height : bmp.width, H = q ? bmp.width : bmp.height, k = 2000 / W, c = document.createElement('canvas'); c.width = 2000; c.height = Math.min(2400, Math.round(H * k)) >> 3 << 3; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.translate(1000, H * k / 2); g.rotate(deg * Math.PI / 180); g.drawImage(bmp, -bmp.width * k / 2, -bmp.height * k / 2, bmp.width * k, bmp.height * k); return c; }

  async function analyse(blob, opt) {
    opt = opt || {}; const say = opt.progress || (() => { }), stop = () => { if (opt.signal && opt.signal.aborted) throw new Error('Stopped.'); };
    say('Loading the ECG reader (about 20 MB the first time)…'); const M = await load(); stop();
    const bmp = blob.getContext ? blob : await root.edOCR.decode(blob), wide = Math.max(bmp.width, bmp.height), degs = opt.deg != null ? [opt.deg] : bmp.width >= bmp.height ? [0, 180] : [270, 90]; let best = null;
    for (const deg of degs) { say('Following the tracing…'); const canvas = turned(bmp, deg), p = planes(canvas), r = await M.seg.run({ x: new root.ort.Tensor('float32', p.x, [1, 2, p.h, p.w]) }); stop();
      const q = r.p.data, P = new Uint8Array(p.w * p.h); for (let i = 0; i < P.length; i++) P[i] = q[i] * 255; const d = root.edEcgTrace.digitise(P, p.w, p.h, { green: p.green }); if (d && (!best || d.score > best.d.score)) best = { d, canvas, deg }; if (best && best.d.score > 2.4) break; }
    if (!best) return null; const d = best.d, rows = d.rows.map(r => r.sig), B = root.edEcgTrace.beats(d);
    say('Checking rhythm, intervals and patterns…'); const o = await M.cls.run({ x: new root.ort.Tensor('float32', forNetwork(rows), [1, 4, 1000]) }); stop();
    return Object.assign(summary(d, B, Array.from(o.p.data), Array.from(o.m.data), opt, M.m), { canvas: best.canvas, trace: d, photo: root.edView ? root.edView.quality(best.canvas) : null, wide });
  }
  function summary(d, B, p, m, opt, M) {
    const rows = d.rows.map(r => r.sig), prob = {}; M.names.forEach((n, i) => { prob[n] = p[i]; });
    const ms = x => Math.round(x * 50) * 2, est = { pr: ms(m[0]), qrs: ms(m[1]), qt: ms(m[2]), axis: Math.round(Math.atan2(m[4], m[3]) * 180 / Math.PI) }, st = stLevels(rows, B.at, opt.qrs || est.qrs);
    // A lead counts as seen when the pen was followed across most of it.
    const seen = {}; d.rows.slice(0, 3).forEach((r, i) => ROW[i].forEach((l, c) => { let n = 0; if (r.ok) for (let k = c * 250; k < c * 250 + 250; k++) n += r.ok[k]; else n = 250; seen[l] = n / 250; }));
    return { rate: B.rate, beats: B.at.length, at: B.at, jump: B.jump, st, stf: stFindings(st, opt.sex, opt.age), prob, est, seen, cover: Math.min(...d.cover), score: d.score, pulses: d.pulses, pulseMm: d.pulseMm, M };
  }

  // What each pattern is called, what to check by eye, its colour when strong, and what "Accept" fills in.
  const other = t => x => x.other(t), find = k => x => x.finding(k), rhy = r => x => x.rhythm(r);
  const TEXT = {
    af: ['atrial fibrillation or flutter', 'Look for P waves or flutter waves in II and V1.', 'orange', rhy('Atrial fibrillation')], flutter: ['atrial flutter', 'Look for sawtooth waves in II, III, aVF and V1. Suspect 2:1 block at a steady rate near 150.', 'orange', rhy('Atrial flutter')],
    svt: ['supraventricular tachycardia', 'Regular, narrow and fast. Check for hidden P waves and for flutter with 2:1 block.', 'red', rhy('SVT')], junc: ['junctional rhythm', 'Look for absent or inverted P waves in II.', 'orange', rhy('Junctional rhythm')], paced: ['paced rhythm', 'Look for pacing spikes. ST changes cannot be judged in the usual way.', 'orange', rhy('Paced rhythm')],
    avb1: ['first-degree AV block', 'Measure the PR interval: over 200 ms.', 'orange', find('av1')], avbhi: ['second- or third-degree AV block', 'Map the P waves against the QRS complexes now.', 'red', other('Possible high-grade AV block')],
    lbbb: ['left bundle branch block', 'Broad QRS with a deep S in V1. Use the modified Sgarbossa criteria for infarction.', 'orange', find('lbbb')], rbbb: ['right bundle branch block', 'Broad QRS with RSR’ in V1.', 'orange', find('rbbb')], lafb: ['left anterior fascicular block', 'Left axis beyond −45°, small q in aVL, small r in II, III and aVF.', 'orange', find('lafb')], lpfb: ['left posterior fascicular block', 'Right axis with no other cause.', 'orange', find('lpfb')], wpw: ['pre-excitation (WPW pattern)', 'Short PR with a slurred start to the QRS.', 'orange', find('wpw')],
    pvc: ['ventricular ectopics', 'Early broad beats with no P wave before them.', 'orange', find('pvc')], pac: ['atrial ectopics', 'Early narrow beats with a different P wave.', 'yellow', find('pac')],
    ami: ['anterior infarct pattern, old or recent', 'Look for Q waves, loss of R waves and ST change in V1 to V4.', 'red', other('Possible anterior infarct pattern, age undetermined')], imi: ['inferior infarct pattern, old or recent', 'Look for Q waves and ST change in II, III and aVF. Record V4R if acute.', 'red', other('Possible inferior infarct pattern, age undetermined')], lmi: ['lateral infarct pattern, old or recent', 'Look for Q waves and ST change in I, aVL, V5 and V6.', 'red', other('Possible lateral infarct pattern, age undetermined')], pmi: ['posterior infarct pattern', 'Look for tall R waves and ST depression in V1 to V3. Record V7 to V9.', 'red', other('Possible posterior infarct pattern')], mi: ['infarct pattern, old or recent', 'Look for Q waves, loss of R waves and ST change, and compare with an old ECG.', 'red', other('Possible infarct pattern, age undetermined')],
    isch: ['ischaemic ST or T wave changes', 'Look for ST depression and T wave inversion in neighbouring leads.', 'orange', other('Possible ischaemic ST/T changes')], inj: ['subendocardial injury pattern', 'Look for marked ST depression now.', 'red', other('Possible subendocardial injury pattern')], ste: ['ST elevation', 'Measure the ST segments yourself in every lead now.', 'red', other('Possible ST elevation, leads to be confirmed')], std: ['ST depression', 'Measure the ST segments yourself.', 'orange', other('Possible ST depression, leads to be confirmed')], twi: ['T wave inversion', 'Note which leads, and compare with an old ECG.', 'orange', other('Possible T wave inversion, leads to be confirmed')],
    lvh: ['left ventricular hypertrophy', 'Check the voltages in V1, V5, V6 and aVL.', 'orange', find('lvh')], rvh: ['right ventricular hypertrophy', 'Right axis with a dominant R in V1.', 'orange', find('rvh')], early: ['early repolarisation pattern', 'Only after infarction has been ruled out.', 'yellow', find('early')], lowv: ['low voltage QRS', 'Think of effusion, obesity, emphysema and hypothyroidism.', 'yellow', find('lowv')] };
  const NEEDS_NARROW = ['mi', 'ami', 'imi', 'lmi', 'pmi', 'isch', 'inj', 'ste', 'std', 'twi', 'lvh', 'rvh', 'early'], RHYTHM = ['af', 'flutter', 'svt', 'junc', 'paced', 'avbhi'];

  // Has the printed scale been checked? Height of the calibration pulse, and the measured rate against the printed rate.
  function calibration(a, opt) { const volts = a.pulses >= 2 && Math.abs(a.pulseMm - 10) <= 2.2, speed = !!opt.rate && Math.abs(a.rate - opt.rate) / opt.rate <= 0.12; return { volts, speed, ok: (volts && speed) || !!opt.confirmed, how: opt.confirmed && !(volts && speed) ? 'confirmed by you' : [volts && 'calibration pulse measures ' + a.pulseMm.toFixed(0) + ' mm', speed && 'measured rate matches the printed rate'].filter(Boolean).join('; '), odd: a.pulses >= 2 && (a.pulseMm < 7 || a.pulseMm > 14) ? Math.round(a.pulseMm) : 0 }; }

  function verdict(a, opt) {
    opt = opt || {}; const M = a.M, CUT = M.cut, V = { flags: [], bad: '', quality: [] }, child = opt.age != null && opt.age < 18, P0 = a.prob;
    const dim = Object.keys(a.seen || {}).filter(l => a.seen[l] < 0.75), ph = a.photo; if (dim.length) V.quality.push('Not followed fully: ' + list(dim) + '.'); if (a.wide && a.wide < 1100) V.quality.push('Low resolution.'); if (ph && ph.hot > 0.15) V.quality.push('Glare on part of the paper.');
    if (a.cover < 0.6 || a.score < 1.6 || a.beats < 4) V.bad = 'The tracing was not followed well enough to say anything. Lay the paper flat, fill the frame with the whole sheet, and photograph the paper itself, not a screen.';
    else if (opt.rate && Math.abs(a.rate - opt.rate) / opt.rate > 0.12) V.bad = 'The rate measured from the tracing (' + Math.round(a.rate) + '/min) does not match the printed rate (' + opt.rate + '/min), so the tracing was not followed reliably, or the paper speed is not 25 mm/s. Nothing more is shown.';
    if (V.bad) return V; V.cal = calibration(a, opt); if (!V.cal.ok) return V;
    V.measured = 'Measured from the tracing: rate about ' + Math.round(a.rate) + '/min, ' + (a.jump >= 0.1 ? 'irregular' : a.jump >= 0.06 ? 'slightly irregular' : 'regular') + '.' + (opt.rate ? ' This matches the printed rate (' + opt.rate + '/min).' : ' No printed rate to check this against.');
    let p = Object.assign({}, P0); if (opt.says && opt.says.includes('Pacemaker')) { p.paced = 1; p.lbbb = p.rbbb = 0; }   // the machine saw pacing spikes
    // A bundle branch block needs a broad QRS: use the printed width when there is one.
    const on = (k, i) => CUT[k] && p[k] >= CUT[k][i || 0], q = opt.qrs, broad = !q || q >= 120, near = !broad && q >= 110, wide = (broad && ['paced', 'lbbb', 'rbbb'].some(k => on(k))) || q >= 120, st = k => a.stf[k].map(l => l + ' ' + mm(Math.abs(a.st[l].st)) + ' mm'), add = f => V.flags.push(f);
    if (a.stf.up.length) { const U = a.stf.up, D = a.stf.down, inf = ['II', 'III', 'aVF'].filter(l => U.includes(l)).length > 1, rec = inf ? D.filter(l => l === 'I' || l === 'aVL') : D.filter(l => ['II', 'III', 'aVF'].includes(l)); add({ key: 'ste-m', level: wide ? 'maybe' : 'strong', color: wide ? 'yellow' : 'red', leads: U, title: 'ST elevation in ' + list(U), text: 'Measured: ' + st('up').join(', ') + '. ' + (rec.length ? 'ST depression in ' + list(rec) + ' may be reciprocal. ' : '') + (wide ? 'This can come from the broad QRS itself.' : 'Check it against the tracing now. If it is real, treat it as time-critical.'), agree: x => x.leads('ste', U) }); }
    if (a.stf.down.length) add({ key: 'std-m', level: 'maybe', color: 'orange', leads: a.stf.down, title: 'ST depression in ' + list(a.stf.down), text: 'Measured: ' + st('down').join(', ') + '.' + (['V1', 'V2', 'V3'].filter(l => a.stf.down.includes(l)).length > 1 ? ' In V1 to V3 this can be a posterior infarct: record V7 to V9.' : ''), agree: x => x.leads('std', a.stf.down) });
    // ST/T findings overlap: show only the one the network is surest of.
    const STT = ['isch', 'inj', 'std', 'twi'], margin = k => (p[k] - CUT[k][0]) / Math.max(0.01, 1 - CUT[k][0]), terr = ['ami', 'imi', 'lmi', 'pmi'].some(k => on(k));
    Object.keys(TEXT).forEach(k => { if (!on(k)) return; if (child && !['af', 'flutter', 'paced'].includes(k)) return; if (k === 'flutter' && on('af') && !on('flutter', 1)) return; if (k === 'af' && on('flutter', 1)) return; if (NEEDS_NARROW.includes(k) && (on('paced') || (broad && on('lbbb')))) return; if (/bbb/.test(k) && !broad && !near) return; if (k === 'mi' && terr) return; if (STT.includes(k) && (STT.some(o => o !== k && on(o) && margin(o) > margin(k)))) return; if ((k === 'ste' && a.stf.up.length) || (k === 'std' && a.stf.down.length)) return;
      if (k === 'avb1' && opt.pr && opt.pr <= 200) return; if (k === 'svt' && (a.rate < 120 || a.jump >= 0.15)) return; if (k === 'early' && (terr || on('mi') || a.stf.down.length)) return;
      const weak = /bbb/.test(k) && !broad, strong = on(k, 1) && !weak, T = TEXT[k]; add({ key: k, level: strong ? 'strong' : 'maybe', color: strong ? T[2] : T[2] === 'red' ? 'orange' : 'yellow', title: T[0], text: (weak ? 'The printed QRS is only ' + q + ' ms, so at most incomplete. ' : '') + T[1], agree: T[3] }); });
    if (!child && on('rbbb') && broad && (on('lafb') || on('lpfb'))) add({ key: 'bifas', level: 'maybe', color: 'orange', title: 'bifascicular block', text: 'Right bundle branch block with a fascicular block: ask about syncope.', agree: other('Bifascicular block pattern') });
    if (a.jump >= 0.1 && !V.flags.some(f => f.key === 'af')) { const s = a.jump >= 0.15 && a.beats > 9; add({ key: 'irreg', level: s ? 'strong' : 'maybe', color: s ? 'orange' : 'yellow', title: 'irregular rhythm', text: 'The gaps between beats vary. Look for P waves: atrial fibrillation, ectopic beats or sinus arrhythmia.' }); }
    if (!V.flags.length && !child && on('abn')) add({ key: 'abn', level: 'maybe', color: 'yellow', title: 'something not typical of a normal ECG', text: 'No single pattern stood out. Go through the tracing lead by lead.' });
    const rank = { red: 0, orange: 1, yellow: 2 }; V.flags.sort((x, y) => rank[x.color] - rank[y.color]);
    V.report = report(a, V, opt, p, on, child);
    V.limits = (child ? 'Trained and tested on adults, so most patterns are not reported for a child. ' : '') + 'This is a second look, not a diagnosis. It misses real abnormalities and flags normal ones, and it has not been tested on patients here. Never use it to rule out a STEMI or to discharge anyone.';
    return V;
  }
  // The structured preliminary report. Printed, app and clinician values are kept apart; the clinician's are the ones in the form.
  function report(a, V, opt, p, on, child) {
    const E = a.est, rate = Math.round(a.rate), c = Math.cbrt(60 / a.rate), b = Math.sqrt(60 / a.rate), sinus = on('sinus') && !RHYTHM.some(k => on(k)), noP = ['af', 'flutter', 'paced', 'svt', 'junc', 'avbhi'].some(k => on(k)), T = V.flags, has = k => T.some(f => f.key === k), twi = a.M.twave ? LEADS.filter(l => !['aVR', 'V1', 'III'].includes(l) && a.st[l] && a.st[l].n > 1 && a.st[l].t <= -0.1) : [], ax = E.axis;
    const rhythm = T.filter(f => RHYTHM.includes(f.key)).map(f => (f.level === 'strong' ? '' : 'possible ') + f.title), say = (k, v, u) => v + ' ' + u + (a.M.error && a.M.error[k] ? ' (±' + a.M.error[k] + ')' : '');
    const alt = []; if (has('ste-m') || has('ste')) alt.push('ST elevation: infarction until shown otherwise; also early repolarisation, pericarditis, LVH, LBBB or an old aneurysm'); if (has('std-m') || has('std') || has('isch') || has('twi')) alt.push('ST/T changes: ischaemia; also LVH strain, low potassium, digoxin, rate-related or bundle branch block'); if (['mi', 'ami', 'imi', 'lmi'].some(has)) alt.push('Infarct pattern: may be old; also LVH, LBBB, cardiomyopathy or lead placement'); if (has('af') || has('irreg')) alt.push('Irregular rhythm: atrial fibrillation; also ectopics, sinus arrhythmia or second-degree block'); if (has('svt')) alt.push('Fast regular rhythm: also sinus tachycardia or flutter with 2:1 block');
    const urgent = T.filter(f => f.color === 'red').map(f => f.title), oth = T.filter(f => !/^(ste|std|ste-m|std-m|twi|irreg|abn)$/.test(f.key) && !RHYTHM.includes(f.key)).map(f => (f.level === 'strong' ? '' : 'possible ') + f.title), aff = [...new Set(T.flatMap(f => f.leads || []))], Cap = t => t.charAt(0).toUpperCase() + t.slice(1);
    return { rows: [['Image quality', V.quality.length ? V.quality.join(' ') : 'Adequate: all 12 leads followed.'], ['Calibration', '25 mm/s, 10 mm/mV (' + V.cal.how + ').'], ['Rate', rate + '/min'], ['Rhythm', Cap(rhythm.length ? rhythm.join('; ') : (sinus && !child ? 'looks sinus' + (rate > 100 ? ' tachycardia' : rate < 60 ? ' bradycardia' : a.jump >= 0.1 ? ', irregular' : '') : 'not classified') + '; confirm P waves') + '.'],
      ['Axis', child ? 'Not reported under 18.' : (ax >= -30 && ax <= 90 ? 'Normal' : ax < -30 && ax >= -90 ? 'Left deviation' : ax > 90 && ax <= 180 ? 'Right deviation' : 'Extreme') + ', about ' + ax + '°.'], ['PR interval', child ? 'Not reported under 18.' : noP ? 'Not reported with this rhythm.' : say('pr', E.pr, 'ms')], ['QRS duration', child ? 'Not reported under 18.' : say('qrs', E.qrs, 'ms')], ['QT and QTc', child ? 'Not reported under 18.' : say('qt', E.qt, 'ms') + '; QTc ' + Math.round(E.qt / b) + ' ms (Bazett), ' + Math.round(E.qt / c) + ' ms (Fridericia)'],
      ['ST segments', a.stf.up.length || a.stf.down.length ? [a.stf.up.length && 'elevated in ' + list(a.stf.up), a.stf.down.length && 'depressed in ' + list(a.stf.down)].filter(Boolean).map(Cap).join('; ') + '.' : 'No change measured beyond the limits. Small changes can be missed.'], ['T waves', has('twi') || twi.length > 1 ? 'Possible inversion' + (twi.length > 1 ? ' in ' + list(twi) : '') + '.' : 'None flagged.'], ['Other abnormalities', oth.length ? Cap(oth.join('; ')) + '.' : 'None flagged.'], ['Affected leads', aff.length ? list(LEADS.filter(l => aff.includes(l))) : 'None measured.'],
      ['Preliminary impression', T.length ? Cap(T.filter(f => f.key !== 'abn').slice(0, 4).map(f => (f.level === 'strong' ? '' : 'possible ') + f.title).join('; ') || T[0].title) + '. For clinician review.' : 'Nothing flagged. This does not mean the ECG is normal.'], ['Other explanations', alt.length ? alt.join('. ') + '.' : 'None listed.'], ['Urgent review', urgent.length ? Cap(urgent.join('; ')) + '. Look at the tracing now.' : 'Nothing flagged as urgent. If the story suggests ACS, repeat the ECG and check troponin.'], ['Limitations', 'Second look only. A normal result does not exclude ACS, and NSTEMI cannot be diagnosed from an ECG alone.']], est: child ? null : { rate, pr: noP ? null : E.pr, qrs: E.qrs, qt: E.qt, axis: ax } };
  }

  // The tracing part of the photo only (the name and details at the top are left out), and the layers that can be drawn on it.
  function picture(a) {
    const T = a.trace, R = T.rows, by = R.map(r => median(r.tr.base.slice(Math.max(0, r.x0), r.x1))), y0 = Math.max(0, Math.round(by[0] - T.gap * 0.62)), y1 = Math.min(a.canvas.height, Math.round(by[3] + T.gap * 0.6)), x0 = Math.max(0, Math.round(Math.min(...R.map(r => r.x0)) - 50)), x1 = Math.min(2000, Math.round(Math.max(...R.map(r => r.x1)) + 20));
    const c = document.createElement('canvas'); c.width = x1 - x0; c.height = y1 - y0; c.getContext('2d').drawImage(a.canvas, x0, y0, c.width, c.height, 0, 0, c.width, c.height);
    const X = (r, k) => r.x0 + (r.x1 - r.x0) * (k + 0.5) / 1000 - x0, Y = (r, x) => r.tr.base[Math.max(0, Math.min(1999, Math.round(x + x0)))] - y0, cell = (l, f) => R.slice(0, 3).forEach((r, i) => { const q = ROW[i].indexOf(l); if (q >= 0) f(r, q * 250, q * 250 + 250); });
    const layers = [
      { name: 'Line followed', draw: g => { g.lineWidth = 3; g.lineJoin = 'round'; R.forEach((r, i) => { g.strokeStyle = ['#1c4fd6', '#c02626', '#137a3a', '#8a1fa8'][i]; g.beginPath(); for (let k = 0; k < 1000; k++) { const x = X(r, k); g[k ? 'lineTo' : 'moveTo'](x, Y(r, x) - r.sig[k] * 10 * r.mm + 16); } g.stroke(); }); } },
      { name: 'Beats (QRS)', draw: g => { g.fillStyle = '#0b5cad'; const r = R[3]; (a.at || []).forEach(k => { const x = X(r, k), y = Y(r, x) - T.gap * 0.42; g.beginPath(); g.moveTo(x - 8, y - 12); g.lineTo(x + 8, y - 12); g.lineTo(x, y); g.fill(); }); } },
      { name: 'ST change', draw: g => { g.font = '600 26px system-ui,sans-serif'; [['up', '#b3261e', '+'], ['down', '#0b5cad', '−']].forEach(([k, col, s]) => a.stf[k].forEach(l => cell(l, (r, p, q) => { const xa = X(r, p), xb = X(r, q - 1), y = Y(r, (xa + xb) / 2); g.fillStyle = col; g.globalAlpha = 0.12; g.fillRect(xa + 4, y - T.gap * 0.45, xb - xa - 8, T.gap * 0.9); g.globalAlpha = 1; g.fillText('ST ' + s + mm(Math.abs(a.st[l].st)) + ' mm', xa + 10, y + T.gap * 0.42); }))); } },
      { name: 'Uncertain parts', draw: g => { g.fillStyle = '#6b7280'; g.globalAlpha = 0.35; R.forEach(r => { if (!r.ok) return; for (let k = 0; k < 1000; k += 10) { let n = 0; for (let j = k; j < k + 10; j++) n += r.ok[j]; if (n < 5) { const x = X(r, k), w = X(r, k + 10) - x; g.fillRect(x, Y(r, x) - T.gap * 0.4, w, T.gap * 0.8); } } }); } }];
    const r = R[3]; return { canvas: c, layers, scale: { ms: 10000 / (r.x1 - r.x0), mm: 1 / r.mm } };
  }
  const api = { analyse, verdict, picture, stLevels, stFindings, forNetwork, summary, calibration, TEXT, LEADS, load, ort, session, manifest };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.edEcgAI = api;
})(typeof window !== 'undefined' ? window : globalThis);
