// Turns the "pen trace" picture (made by the small network in ecg-trace model) into 12-lead signals.
// Layouts: 3 x 4 with or without a lead II strip, 6 x 2 with or without one, and 12 x 1. Paper speed 25 or 50 mm/s, gain 5, 10 or 20 mm/mV.
// The number of rows is found from the picture; speed is never guessed. Only arithmetic; works on this device.
(function (root) {
  'use strict';
  const LAYOUT = [['I', 'aVR', 'V1', 'V4'], ['II', 'aVL', 'V2', 'V5'], ['III', 'aVF', 'V3', 'V6']], HZ = 100;
  const SHEETS = { '3x4+1': { rows: 4, grid: LAYOUT, strip: true }, '3x4': { rows: 3, grid: LAYOUT }, '6x2+1': { rows: 7, strip: true, grid: [['I', 'V1'], ['II', 'V2'], ['III', 'V3'], ['aVR', 'V4'], ['aVL', 'V5'], ['aVF', 'V6']] }, '12x1': { rows: 12, grid: ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'].map(l => [l]) } }; SHEETS['6x2'] = { rows: 6, grid: SHEETS['6x2+1'].grid };
  const sorted = a => Array.from(a).filter(v => v === v).sort((x, y) => x - y), median = a => { const b = sorted(a); return b.length ? b[b.length >> 1] : NaN; };

  // Everything off the paper (table, hand, keyboard, screen border) is blanked, with a small margin. green: the photo's green channel.
  function keepPaper(P, green, w, h) {
    const B = Math.max(8, Math.round(w / 125)), W = Math.ceil(w / B), H = Math.ceil(h / B), M = new Float32Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const v = []; for (let y = j * B; y < Math.min(h, j * B + B); y += 3) for (let x = i * B; x < Math.min(w, i * B + B); x += 3) v.push(green[y * w + x]); v.sort((a, b) => a - b); M[j * W + i] = v[v.length * 0.7 | 0]; }
    const mid = []; for (let j = H * 0.3 | 0; j < H * 0.8; j++) for (let i = W * 0.35 | 0; i < W * 0.65; i++) mid.push(M[j * W + i]); const ref = median(mid), ok = new Uint8Array(W * H), st = [];
    for (let j = H * 0.45 | 0; j < H * 0.65; j++) for (let i = W * 0.4 | 0; i < W * 0.6; i++) if (M[j * W + i] > ref * 0.55) { ok[j * W + i] = 1; st.push(j * W + i); }
    while (st.length) { const c = st.pop(), i = c % W, j = (c - i) / W; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + u, b = j + v; if (a < 0 || b < 0 || a >= W || b >= H) continue; const k = b * W + a; let edge = 0; for (let y = b * B; y < Math.min(h, b * B + B); y += 3) for (let x = a * B; x < Math.min(w, a * B + B); x++) if (P[y * w + x] > 150) edge++; if (!ok[k] && M[k] > ref * 0.4 && M[k] > M[c] * 0.82) { ok[k] = 1; st.push(k); } } }
    const good = (i, j) => i < 0 || j < 0 || i >= W || j >= H ? 1 : ok[j * W + i];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let bad = 0; for (let b = -1; b <= 1; b++) for (let a = -2; a <= 2; a++) if (!good(i + a, j + b)) bad++; if (bad > 3) for (let y = j * B; y < Math.min(h, j * B + B); y++) for (let x = i * B; x < Math.min(w, i * B + B); x++) P[y * w + x] = 0; }
  }
  // Long near-vertical lines are paper edges, not ECG: remove trace pieces taller than any wave could be.
  function dropEdges(P, w, h) { const lab = new Int32Array(w * h), st = []; let id = 0; for (let s = 0; s < w * h; s++) { if (P[s] < 90 || lab[s]) continue; id++; lab[s] = id; st.length = 0; st.push(s); const px = []; let x0 = w, x1 = 0, y0 = h, y1 = 0; while (st.length) { const c = st.pop(), x = c % w, y = (c - x) / w; px.push(c); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const a = x + u, b = y + v; if (a < 0 || b < 0 || a >= w || b >= h) continue; const k = b * w + a; if (!lab[k] && P[k] >= 90) { lab[k] = id; st.push(k); } } }
      if (y1 - y0 > h * 0.16 && x1 - x0 < (y1 - y0) * 0.5) for (const c of px) P[c] = 0; } }

  // The baselines, one per row: paths across the page where the trace stays near one height.
  function baselines(P, w, h, y0, want) {
    const N = 32, bw = w / N, step = 2, H = Math.floor((h - y0) / step), D = [], hw = Math.max(4, Math.round(h * 0.006));
    for (let n = 0; n < N; n++) { const f = new Float32Array(H), xa = Math.round(n * bw), xb = Math.round((n + 1) * bw);
      for (let x = xa; x < xb; x += 2) { const on = new Uint8Array(H); for (let y = y0; y < h; y++) if (P[y * w + x] > 110) { const k = (y - y0) / step | 0; for (let d = -hw >> 1; d <= hw >> 1; d++) if (k + d >= 0 && k + d < H) on[k + d] = 1; } for (let k = 0; k < H; k++) f[k] += on[k]; }
      const c = 2 / (xb - xa) * (n < N * 0.22 || n > N * 0.82 ? 0.3 : 1); for (let k = 0; k < H; k++) f[k] *= c; D.push(f); }
    const out = [], ms = Math.max(3, Math.round(bw * 0.16 / step));
    for (let t = 0; t < 15; t++) {
      let prev = Float32Array.from(D[0]); const back = [];
      for (let n = 1; n < N; n++) { const cur = new Float32Array(H), bk = new Int16Array(H); for (let k = 0; k < H; k++) { let best = -1e9, bi = k; for (let j = Math.max(0, k - ms); j <= Math.min(H - 1, k + ms); j++) { const v = prev[j] - 0.03 * Math.abs(j - k); if (v > best) { best = v; bi = j; } } cur[k] = best + D[n][k]; bk[k] = bi; } back.push(bk); prev = cur; }
      let k = 0; for (let j = 1; j < H; j++) if (prev[j] > prev[k]) k = j; const path = new Array(N), score = prev[k] / (N * 0.72); path[N - 1] = k; for (let n = N - 2; n >= 0; n--) { k = back[n][k]; path[n] = k; }
      out.push({ score, y: path.map(v => y0 + v * step) }); const clear = Math.round(h * 0.022 / step); path.forEach((v, n) => { for (let j = Math.max(0, v - clear); j <= Math.min(H - 1, v + clear); j++) D[n][j] = 0; });
    }
    // Evenly spaced sets of 3, 4, 6, 7 or 12 rows. A set must explain nearly all the trace there is: rows left over count against it.
    const mid = p => median(p.y.slice(N * 0.3 | 0, N * 0.7 | 0)), c = out.filter(p => p.score > 0.2).map(p => ({ score: Math.min(1, p.score), y: p.y, m: mid(p) })).sort((a, b) => a.m - b.m), sizes = want ? [want] : [3, 4, 6, 7, 12]; let best = null; const all = {};
    for (const n of sizes) { let bn = null; for (let a = 0; a < c.length; a++) for (let b = a + 1; b < c.length; b++) { const g0 = c[b].m - c[a].m; if (g0 < h * (n > 7 ? 0.03 : n > 4 ? 0.055 : 0.08) || g0 * (n - 1) > h) continue; const R = [c[a], c[b]]; let dev = 0, g = g0; for (let k = 2; k < n; k++) { const f = R[k - 1].m + g; let q = null; for (const p of c) if (p.m > R[k - 1].m + g * 0.5) { const d = Math.abs(p.m - f) / g; if (d < 0.4 && (!q || p.score - d * 1.6 > q.z)) q = { z: p.score - d * 1.6, p, d }; } if (!q) break; dev = Math.max(dev, q.d); R.push(q.p); g = (q.p.m - c[a].m) / k; }
        if (R.length < n) continue; const ys = R.map(p => p.m), gg = (ys[n - 1] - ys[0]) / (n - 1), dv = Math.max(...ys.slice(1).map((y, i) => Math.abs(y - ys[i] - gg))) / gg; const left = c.filter(p => !R.includes(p) && p.score > 0.45 && p.m > ys[0] - gg * 1.4).reduce((t, p) => t + p.score * (p.m < ys[n - 1] + gg * 1.4 ? 1 : 0.6), 0), mn = Math.min(...R.map(p => p.score)), q = R.reduce((t, p) => t + p.score, 0) / n, z = q + 0.5 * mn - dv * 0.7 - left * 0.28; if (dv < 0.42 && (!bn || z > bn.z)) bn = { z, rows: R, gap: gg, s: q * 4 - dv * 2.5, n }; }
      if (bn) { all[n] = bn.z; if (!best || bn.z > best.z + (n === 4 ? -0.05 : 0.02)) best = bn; } }
    if (best) best.all = all;
    return best && Object.assign(best, { N, bw });
  }

  function follow(P, w, h, row, N, bw, gap) {
    const on = (x, y) => P[y * w + x] > 100, base = new Float32Array(w), near = new Float32Array(w).fill(NaN), W = Math.max(5, gap * 0.05);
    for (let x = 0; x < w; x++) { const p = Math.max(0, Math.min(N - 1, x / bw - 0.5)), i = Math.min(N - 2, Math.floor(p)), f = p - i; base[x] = row.y[i] * (1 - f) + row.y[i + 1] * f; let s = 0, c = 0; for (let y = Math.max(0, Math.round(base[x] - W)); y <= Math.min(h - 1, base[x] + W); y++) { const v = P[y * w + x]; if (v > 60) { s += v * y; c += v; } } if (c > 90) near[x] = s / c; }
    const R = Math.round(w / 40), b2 = new Float32Array(w); for (let x = 0; x < w; x++) { const v = []; for (let k = Math.max(0, x - R); k < Math.min(w, x + R); k += 2) if (near[k] === near[k]) v.push(near[k]); b2[x] = v.length > 6 ? median(v) : base[x]; }
    const lim = gap * (gap < h * 0.06 ? 3 : gap < h * 0.11 ? 1.9 : 1.3), top = new Float32Array(w).fill(NaN), bot = new Float32Array(w).fill(NaN);
    // Runs of trace in every column, then the chain of runs that is smoothest and best joined (so a neighbour's tall wave is not taken).
    const C = []; for (let x = 0; x < w; x++) { const r = []; let s = -1; const ya = Math.max(0, Math.round(b2[x] - lim)), yb = Math.min(h - 1, Math.round(b2[x] + lim)); for (let y = ya; y <= yb + 1; y++) { const o = y <= yb && on(x, y); if (o && s < 0) s = y; if (!o && s >= 0) { r.push([s, y - 1]); s = -1; } } C.push(r); }
    const cost = (x, r) => { const d = Math.max(0, r[0] - b2[x], b2[x] - r[1]) / gap; return d * 1.1 + (r[1] - r[0] < 1 ? 0.3 : 0); }, SKIP = 0.55; let prev = [{ c: 0, r: null, x: -1, p: null }];
    for (let x = 0; x < w; x++) { const cur = []; for (const r of C[x]) { let best = null; for (const q of prev) { let j = 0; if (q.r) { const g = Math.max(0, r[0] - q.r[1], q.r[0] - r[1]) - 1, dx = x - q.x; j = g <= 0 ? 0 : g / gap * 7 / Math.sqrt(dx); } const c = q.c + j; if (!best || c < best.c) best = { c, q }; } cur.push({ c: best.c + cost(x, r), r, x, p: best.q }); }
      let sk = null; for (const q of prev) if (!sk || q.c < sk.c) sk = q; cur.push({ c: sk.c + SKIP * (C[x].length ? 1 : 0.02), r: sk.r, x: sk.x, p: sk.p, hold: 1 }); prev = cur; }
    let q = prev[0]; for (const a of prev) if (a.c < q.c) q = a; while (q && q.r) { top[q.x] = q.r[0]; bot[q.x] = q.r[1]; q = q.p; }
    const th = median(Array.from(top, (t, i) => bot[i] - t + 1)), y = new Float32Array(w).fill(NaN);
    for (let x = 0; x < w; x++) if (top[x] === top[x]) { const up = b2[x] - top[x], dn = bot[x] - b2[x], n = bot[x] - top[x] + 1; if (n <= th * 1.7) { let s = 0, c = 0; for (let k = top[x]; k <= bot[x]; k++) { const v = P[k * w + x]; s += v * k; c += v; } y[x] = s / c; } else y[x] = up >= dn ? top[x] + th / 2 : bot[x] - th / 2; }
    return { base: b2, y, top, bot, th };
  }

  // Places where a row could begin (dir -1) or end (dir 1): dense trace on one side, blank paper on the other.
  function edgesOf(tr, w, dir) { const has = new Uint8Array(w), C = new Float64Array(w + 1); for (let x = 0; x < w; x++) { has[x] = tr.y[x] === tr.y[x] && Math.abs(tr.y[x] - tr.base[x]) < w * 0.12 ? 1 : 0; C[x + 1] = C[x] + has[x]; }
    const cov = (a, b) => { if (a > b) [a, b] = [b, a]; a = Math.max(0, Math.round(a)); b = Math.min(w, Math.round(b)); return b > a ? (C[b] - C[a]) / (b - a) : 0; }, out = [];
    for (let x = 2; x < w - 2; x++) if (has[x] && !has[x + dir]) { if (dir > 0 ? x < w * 0.5 : x > w * 0.5) continue; const near = cov(x, x - dir * w * 0.02), far = cov(x, x - dir * w * 0.14), blank = 1 - cov(x + dir, x + dir * w * 0.016), all = cov(x, w * 0.5); const q = Math.min(near, 0.9) + Math.min(far, 0.9) + Math.min(all, 0.9) * 1.5 + blank * 1.2 + Math.abs(x - w / 2) / w * 1.6; if (near > 0.5 && all > 0.45) out.push({ x, q }); }
    if (has[dir > 0 ? w - 3 : 3]) out.push({ x: dir > 0 ? w - 3 : 3, q: 2.6 }); return out; }
  // The straight line down the page that best joins one such place from each row.
  function edgeLine(cs, w) { const n = cs.length; let best = null; const tol = w * 0.011; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (const p of cs[i]) for (const r of cs[j]) { const k = (r.x - p.x) / (j - i); if (Math.abs(k) > w * 0.105 / (n - 1)) continue; let q = 0; const v = []; for (let m = 0; m < n; m++) { const f = p.x + k * (m - i); let b = null; for (const c of cs[m]) { const d = Math.abs(c.x - f); if (d < tol) { const z = c.q - d / tol * 0.5; if (!b || z > b.z) b = { z, x: c.x }; } } if (b) { q += b.z; v.push(b.x); } else v.push(f); } if (!best || q > best.q) best = { q, v }; } return best; }
  // Calibration pulse near the left end: a stroke that rises 10 mm and falls again. Recording starts at its falling edge.
  function pulse(tr, P, w, h, a, mm, G) { const hi = G + 0.5, need = G < 8 ? 0.8 : 0.62; const tall = []; for (let x = Math.max(0, Math.round(a - 9 * mm)); x < a + 9 * mm; x++) { const b = tr.base[x]; let t = 0, n = 0; for (let y = Math.round(b - hi * mm); y < b - 1.5 * mm; y++) { n++; if (y >= 0 && (P[y * w + x] > 90 || P[y * w + x - 1] > 90 || P[y * w + x + 1] > 90 || P[y * w + x - 3] > 90 || P[y * w + x + 3] > 90)) t++; } tall.push(t / n > need); }
    const ed = []; for (let i = 0, s = -1; i <= tall.length; i++) { if (tall[i] && s < 0) s = i; if (!tall[i] && s >= 0) { ed.push((s + i - 1) / 2 + Math.max(0, Math.round(a - 9 * mm))); s = -1; } }
    for (let i = ed.length - 1; i > 0; i--) { const g = (ed[i] - ed[i - 1]) / mm; if (g > 1.6 && g < 6.2) { // How tall: follow the ink straight up each side of the pulse until it stops.
      const t = []; for (const e of [ed[i - 1], ed[i]]) { let best = 0; for (let x = Math.round(e - 4); x <= e + 4; x++) { const b = tr.base[x]; let top = 0, gap = 0; for (let y = Math.round(b - 1.5 * mm); y > Math.max(0, b - 24 * mm) && gap < 1.2 * mm; y--) { let k = 0; for (let u = -2; u <= 2; u++) if (P[y * w + x + u] > 90) k = 1; if (k) { top = b - y; gap = 0; } else gap++; } best = Math.max(best, top / mm); } t.push(best); } t.sort((a, b) => a - b); return { x: ed[i], wide: g, tall: t[0] }; } } return null; }
  // Row ends lie on straight lines down the page: replace a row that disagrees with the others.
  function line4(v, tol) { const N = v.length, I = v.map((_, k) => k); let best = null; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const s = (v[j] - v[i]) / (j - i), f = k => v[i] + s * (k - i), e = I.map(k => Math.abs(v[k] - f(k))), n = e.filter(t => t < tol).length, q = n * 1000 - e.filter(t => t < tol).reduce((a, b) => a + b, 0); if (!best || q > best.q) best = { q, n, f, e }; } return v.map((x, k) => best.e[k] < tol ? x : best.f(k)); }

  // opt: { green, sheet: one of SHEETS or '' to find it, speed: 25 | 50, gain: 5 | 10 | 20 }
  function digitise(P, w, h, opt) {
    opt = opt || {}; const speed = opt.speed || 25, gain = opt.gain || 10; if (opt.green) keepPaper(P, opt.green, w, h); dropEdges(P, w, h); const B = baselines(P, w, h, Math.round(opt.top || 0), opt.sheet ? SHEETS[opt.sheet].rows : 0); if (!B) return null; const n = B.n, sheet = opt.sheet || Object.keys(SHEETS).find(k => SHEETS[k].rows === n), SH = SHEETS[sheet];
    const T = B.rows.map(r => follow(P, w, h, r, B.N, B.bw, B.gap)), La = edgeLine(T.map(t => edgesOf(t, w, -1)), w), Lb = edgeLine(T.map(t => edgesOf(t, w, 1)), w), tol = w * 0.02; if (!La || !Lb) return null; const a = La.v, b = Lb.v;
    const mm0 = median(b.map((v, i) => (v - a[i]) / 255)), at = G => T.map((t, i) => pulse(t, P, w, h, a[i], mm0, G)), count = p => p.filter(Boolean).length; let pu = at(10); if (count(pu) < 2 && gain === 5) pu = at(5); const np = count(pu);
    let st; if (np >= 2) { const v = pu.map(p => p ? p.x : NaN), ok = v.map((x, i) => x === x ? i : -1).filter(i => i >= 0), i0 = ok[0], i1 = ok[ok.length - 1], s = (v[i1] - v[i0]) / (i1 - i0); st = line4(v.map((x, i) => x === x ? x : v[i0] + s * (i - i0)), tol * 0.5); } else st = a.slice();
    // A full row is 250 mm of paper: 10 s at 25 mm/s, 5 s at 50 mm/s.
    const N = Math.round(250 / speed * HZ), nc = SH.grid[0].length, seg = N / nc;
    const rows = T.map((t, i) => { const x0 = st[i], x1 = b[i], mm = (x1 - x0) / 250, sig = new Float32Array(N), ok = new Uint8Array(N);
      for (let k = 0; k < N; k++) { const xa = x0 + (x1 - x0) * k / N, xb = x0 + (x1 - x0) * (k + 1) / N; let m = 0, far = 0, s = 0; for (let x = Math.max(0, Math.floor(xa)); x < Math.min(w, Math.max(xb, Math.floor(xa) + 1)); x++) { const y = t.y[x]; if (y === y) { const d = t.base[x] - y; s += d; m++; if (Math.abs(d) > Math.abs(far)) far = d; } } if (m) { sig[k] = (Math.abs(far) > 2.5 * mm ? far : s / m) / (gain * mm); ok[k] = 1; } }
      let last = -1; for (let k = 0; k < N; k++) if (ok[k]) { if (last >= 0) for (let j = last + 1; j < k; j++) sig[j] = sig[last] + (sig[k] - sig[last]) * (j - last) / (k - last); else for (let j = 0; j < k; j++) sig[j] = sig[k]; last = k; } if (last >= 0) for (let j = last + 1; j < N; j++) sig[j] = sig[last];
      return { sig, x0, x1, mm, cover: ok.reduce((p, c) => p + c, 0) / N, ok, tr: t }; });
    const leads = {}, where = {}; SH.grid.forEach((g, r) => g.forEach((l, c) => { const s0 = Math.round(c * seg), s1 = Math.round((c + 1) * seg); leads[l] = rows[r].sig.slice(s0, s1); where[l] = { row: r, t0: s0, n: s1 - s0 }; }));
    return { rows, leads, where, sheet, speed, gain, cols: nc, rhythm: SH.strip ? rows[n - 1].sig : rows[SH.grid.findIndex(g => g.includes('II'))].sig, score: B.s, gap: B.gap, pulses: np, pulseMm: median(pu.filter(Boolean).map(p => p.tall)), cover: rows.map(r => r.cover), sizes: B.all };
  }

  // Beats in the 10 s strips: short steep deflections, pooled over all four rows, so a small QRS in one lead is not missed
  // and a tall T wave in one lead is not counted.
  function beats(d) {
    const rows = d.rows.map(r => r.sig || r), n = rows[0].length, E = new Float32Array(n), nc = d.cols || 4, W = Math.floor(n / nc), half = rows.length > 4 ? 4 / rows.length : 1;
    rows.forEach((s, ri) => { const strip = ri === rows.length - 1 && (rows.length === 4 || rows.length === 7); for (let c = 0; c < nc; c++) { const a = c * W, g = new Float32Array(W);
      for (let k = 4; k < W - 4; k++) g[k] = Math.abs(2 * s[a + k] - s[a + k - 3] - s[a + k + 3]) + 0.5 * Math.abs(s[a + k + 1] - s[a + k - 1]);
      const q = sorted(g), hi = q[Math.round(W * 0.972)], lo = q[W >> 1], z = Math.max(hi - lo, 0.06); for (let k = 0; k < W; k++) E[a + k] += half * Math.max(0, Math.min(1.3, (g[k] - lo) / z)) * (strip ? 1.3 : 1); } });
    const S = new Float32Array(n); for (let k = 0; k < n; k++) { let t = 0, m = 0; for (let j = -4; j <= 4; j++) if (k + j >= 0 && k + j < n) { t += E[k + j]; m++; } S[k] = t / m; }
    const hi = sorted(S)[Math.round(n * 0.965)]; let pk = []; for (let k = 2; k < n - 2; k++) if (S[k] > hi * 0.4 && S[k] >= S[k - 1] && S[k] > S[k + 1]) { const l = pk[pk.length - 1]; if (l != null && k - l < 27) { if (S[k] > S[l]) pk[pk.length - 1] = k; } else pk.push(k); }
    const mh = median(pk.map(k => S[k])); pk = pk.filter(k => S[k] > mh * 0.55);
    // A weak peak squeezed between two strong ones is a T wave or a mark on the paper.
    for (let again = true; again;) { again = false; const rr = pk.slice(1).map((v, i) => v - pk[i]), m = median(rr); let w = -1; for (let i = 1; i < pk.length - 1; i++) if (S[pk[i]] < 0.8 * Math.min(S[pk[i - 1]], S[pk[i + 1]]) && pk[i + 1] - pk[i - 1] < 1.45 * Math.max(m, sorted(rr)[rr.length * 0.75 | 0]) && (w < 0 || S[pk[i]] < S[pk[w]])) w = i; if (w > 0) { pk.splice(w, 1); again = true; } }
    const rr = pk.slice(1).map((v, i) => (v - pk[i]) / HZ), mean = rr.reduce((a, b) => a + b, 0) / rr.length, m = median(rr);
    // Irregularity that one missed or extra beat cannot cause: the typical beat-to-beat change, as a share of the interval.
    const dd = rr.slice(1).map((v, i) => Math.abs(v - rr[i])); const jump = dd.length > 2 ? median(dd) / m : NaN, near = rr.filter(v => Math.abs(v - m) < 0.2 * m);
    // In a steady rhythm one missed beat should not slow the rate: average the typical intervals only.
    return { at: pk, rr, rate: rr.length < 3 ? NaN : 60 / (jump < 0.08 ? near.reduce((a, b) => a + b, 0) / near.length : mean), jump };
  }
  const api = { digitise, beats, baselines, LAYOUT, SHEETS, HZ };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.edEcgTrace = api;
})(typeof window !== 'undefined' ? window : globalThis);
