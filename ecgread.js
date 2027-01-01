// Reads the numbers an ECG machine prints at the top of the tracing (rate, PR, QRS, QT, axis, date) from a photo.
// It does NOT look at the tracing. Runs on this device with the same text reader as the labs; the photo is never uploaded or saved.
// Layouts known: Mortara / Burdick style ("Vent rate:", "PR int:", "QTcF:") and Edan style ("Vent. Rate", "PR Interval", "QTc:Hodges").
(() => {
  const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const digits = t => t.replace(/[oOQD]/g, '0').replace(/[lI|!\]]/g, '1').replace(/B/g, '8').replace(/S/g, '5').replace(/Z/g, '2');
  const LIM = { rate: [20, 300], pr: [60, 500], qrs: [40, 250], qt: [180, 750], rr: [200, 3000], b: [200, 800], f: [200, 800], c: [200, 800] };
  const cbrt = Math.cbrt, near = (a, b, t) => a != null && b != null && Math.abs(a - b) <= t;

  // One reading of the block of numbers -> the values on each labelled line.
  function parseOnce(text) {
    const o = {}, set = (k, v) => { v = Number(v); if (o[k] == null && v >= LIM[k][0] && v <= LIM[k][1]) o[k] = v; };
    const N = '([\\dOQDlIB|S]{2,4})';
    for (const raw of text.split('\n')) {
      const l = raw.replace(/\s+/g, ' ').trim(); let m;
      if (!o.date && (m = /(20[\dOlI]{2})[-.–—]\s?([\dOlI]{2})[-.–—]\s?([\dOlI]{2})/.exec(l))) { const [y, mo, d] = m.slice(1).map(digits); if (+mo >= 1 && +mo <= 12 && +d >= 1 && +d <= 31) o.date = y + '-' + mo + '-' + d; }
      if (!o.date && (m = /([\dOlI]{1,2})[-.–—]\s?([A-Za-z0]{3})[-.–—]\s?(20[\dOlI]{2})/.exec(l))) { const i = MON.indexOf(m[2].toLowerCase().replace(/^0/, 'o')), d = +digits(m[1]); if (i >= 0 && d >= 1 && d <= 31) o.date = digits(m[3]) + '-' + String(i + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0'); }
      if (!o.date && !o.time && (m = /(20\d\d)\W?([01]\d)\W?([0-3]\d)\W{0,3}([01]?\d)[.:]?([0-5]\d)[.:]([0-5]\d)\s*([AP])\.?M/i.exec(l))) { o.date = m[1] + '-' + m[2] + '-' + m[3]; o.time = String(+m[4] % 12 + (/p/i.test(m[7]) ? 12 : 0)).padStart(2, '0') + ':' + m[5]; }
      if (!o.time && (m = /(?:^|\s)([\dOlI]{1,2})[:.]([\dOlI]{2})[:.]([\dOlIB]{2})(?:\s*([AP])\.?M)?/i.exec(l))) { let h = +digits(m[1]); const mi = +digits(m[2]); if (m[4]) h = h % 12 + (/p/i.test(m[4]) ? 12 : 0); if (h < 24 && mi < 60) o.time = String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0'); }
      if (/^\W*\w?\W*(?:vent|ven[tl1]|yent)/i.test(l) || /^\W*\w*\W*(?:rate|fate)\b/i.test(l)) { if ((m = /([\dOQDlIBS]{2,3})\s*[bB8][pP]/.exec(l)) || (m = new RegExp('(?:[rf]ate?|ra[tl]e?)\\W*' + N + '(?![\\d/])').exec(l))) set('rate', digits(m[1])); continue; }
      if ((m = /(?:^|[^\d])([\dOQDlIBS]{2,3})\s*[bh][pm]{1,2}[mnh]?\b/i.exec(l)) && !/ms\b/.test(l)) { set('rate', digits(m[1])); continue; }
      if (/avg/i.test(l)) { if ((m = new RegExp('RR\\W*' + N, 'i').exec(l))) set('rr', digits(m[1])); continue; }
      if ((m = /[QO0G]T\s?c?\s?([BEF8])\W+([\dOQDlIB|S]{3})\b/i.exec(l)) && !/\//.test(l)) { set(/[F]/i.test(m[1]) ? 'f' : 'b', digits(m[2])); continue; }
      if ((m = /(?:[QO0G]?[T1]\W?[QO0G]?[T1]?[cec¢6]?\W?(?:Interval|lnterval)?)\D*?([\dOQDlIBS]{3})\s?[\/|]\s?([\dOQDlIBS]{3})(?!\s?\/)/i.exec(l)) && !/axe/i.test(l)) { set('qt', digits(m[1])); set('c', digits(m[2])); continue; }
      if (/[QO0G]RS\s*[dD]/.test(l) && !/axe/i.test(l)) { if ((m = /([\dOQDlIBS]{2,3})\s*m[sn]/.exec(l)) || (m = new RegExp('[QO0G]RS\\s*[dD]\\w*\\W*' + N).exec(l))) set('qrs', digits(m[1])); continue; }
      if (/\bPR?\b\s*[iIl1]n|PR\s?[iIl1]n/.test(l) || /^\W*PR\b/.test(l)) { if (/\*\s*m?s?/.test(l) && !/\d{2,3}\s*m/.test(l)) o.prNone = true; else if ((m = /([\dOQDlIBS]{3})\s*m[sn]/.exec(l)) || (m = new RegExp('(?:in\\w*|PR)\\W*' + N + '\\s*m?', 'i').exec(l.replace(/^.*?\bPR?\b\s*/, 'PR ')))) set('pr', digits(m[1])); continue; }
      if (/axe/i.test(l)) { const v = l.replace(/^.*?axe\w*\W*?(?=[-–—*%\d]|$)/i, '').replace(/[–—]/g, '-').replace(/\/-/g, ' -').replace(/\//g, ' ').match(/-?\s?\d{1,3}|[*%]/g); if (v && v.length === 3) { const q = Number(v[1].replace(/\s/g, '')); if (Math.abs(q) <= 360) o.axis = q > 180 ? q - 360 : q; } }
    }
    return o;
  }

  // Several readings -> one value each. "sure" means the machine's own sums agree, or separate readings gave the same number.
  function combine(reads) {
    const votes = k => { const m = new Map(); reads.forEach(r => { if (r[k] != null) m.set(r[k], (m.get(r[k]) || 0) + 1); }); return [...m].sort((a, b) => b[1] - a[1]); };
    const out = {}, sure = {}, V = {}; ['rate', 'pr', 'qrs', 'qt', 'c', 'rr', 'b', 'f', 'axis', 'date', 'time'].forEach(k => { V[k] = votes(k); });
    // The sums: RR = 60000 / rate; QTcF = QT / cube root of RR; QTcB = QT / square root of RR; Hodges QTc = QT + 1.75 x (rate - 60).
    let best = null;
    const qts = V.qt.length ? V.qt : [[null, 0]], rrs = [...V.rr.map(([v, n]) => [v, n, 'rr']), [null, 0]], rates = [...V.rate, [null, 0]];
    for (const [qt, n1] of qts) for (const [rr, n2] of rrs) for (const [rate, n3] of rates) {
      const R = rr ? rr / 1000 : rate ? 60 / rate : null; let ok = 0;
      const rateOK = rr && rate && near(rate, 60000 / rr, 1.2), fOK = qt && R && V.f.some(([f]) => near(f, qt / cbrt(R), 2.5)), bOK = qt && R && V.b.some(([b]) => near(b, qt / Math.sqrt(R), 3)), hOK = qt && rate && !rr && V.c.some(([c]) => near(c, qt + 1.75 * (rate - 60), 1.6));
      ok = (rateOK ? 2 : 0) + (fOK ? 2 : 0) + (bOK ? 2 : 0) + (hOK ? 3 : 0);
      const score = ok * 10 + n1 + n2 + n3;
      if (!best || score > best.score) best = { score, qt, rr, rate, rateOK, qtOK: fOK || bOK || hOK, hOK };
    }
    if (best.qt) { out.qt = best.qt; sure.qt = !!best.qtOK; }
    if (best.rate) { out.rate = best.rate; sure.rate = !!(best.rateOK || best.hOK || (best.qtOK && !best.rr)); }
    if (best.rr && best.qtOK && !best.rateOK) { out.rate = Math.round(60000 / best.rr); sure.rate = false; out.rateFromRR = true; }
    ['pr', 'qrs', 'axis', 'date', 'time'].forEach(k => { const v = V[k]; if (v.length) { out[k] = v[0][0]; sure[k] = v.length === 1 && v[0][1] >= 3 || v.length === 2 && v[0][1] >= 4 && v[1][1] === 1; } });
    if (out.pr == null && reads.some(r => r.prNone)) out.prNone = true;
    return { values: out, sure };
  }

  const SAYS = [['Sinus tachycardia', /SINUS\s*TACHY/i], ['Sinus bradycardia', /SINUS\s*BRADY/i], ['Sinus rhythm', /SINUS\s*RHYTHM/i], ['Atrial fibrillation', /ATRIAL\s*FIBRIL/i], ['Atrial flutter', /ATRIAL\s*FLUTTER/i], ['Pacemaker', /PACE\w*ER/i], ['Acute MI', /ACUTE/i], ['ST elevation', /ST\s*ELEVATION/i], ['ST depression', /ST\s*DEPRESS/i], ['LBBB', /LEFT\s*BUNDLE|\bLBBB/i], ['RBBB', /RIGHT\s*BUNDLE|\bRBBB/i], ['LVH voltage criteria', /VOLTAGE\s*CRIT|\bL[VU]H\b/i], ['Possible infarct', /INFARCT/i], ['T wave abnormality', /T.?\s?WAVE\s*ABN/i], ['Prolonged QT', /PROLONGED\s*QT/i], ['Poor data quality', /DATA\s*QUALITY/i]];
  const says = t => SAYS.filter(([, rx]) => rx.test(t)).map(([n]) => n).filter((n, i, a) => !(n === 'Sinus rhythm' && a.some(x => /tachy|brady/.test(x))));

  const LABEL = /^\W*(?:vent|yent|qrs|grs|ors|int|interval|duration|dur|axes|[qo0g]t\W?[qo0g]tc?|avg|[qo0g]tc[bef]|hodges)\W*$/i;
  const PASS1 = [0.4, 0.8];
  const wordsOf = d => d.words || (d.blocks || []).flatMap(bl => (bl.paragraphs || []).flatMap(pa => (pa.lines || []).flatMap(li => li.words || [])));

  async function read(blob, progress, signal) {
    const O = window.edOCR, T = await O.loadTesseract(), base = new URL('vendor/tesseract/', location.href).href;
    progress('Preparing the text reader on this device…');
    const worker = await T.createWorker('eng', 1, { workerPath: base + 'worker.min.js', corePath: base + 'core/', langPath: base + 'lang', gzip: true, cacheMethod: 'none', workerBlobURL: false });
    try {
      if (signal) signal.onabort = () => worker.terminate();
      const bmp = await O.decode(blob), W = bmp.width, H = bmp.height;
      // deg turns the picture; the rest picks a part of the turned picture (in its own pixels) at a given zoom.
      const view = (deg, zoom, box, tilt) => {
        const q = deg % 180 !== 0, tw = q ? H : W, th = q ? W : H; box = box || { x: 0, y: 0, w: tw, h: th };
        const c = document.createElement('canvas'); c.width = Math.max(8, Math.round(box.w * zoom)); c.height = Math.max(8, Math.round(box.h * zoom));
        const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high';
        g.scale(zoom, zoom);
        if (tilt) { g.translate(box.w / 2, box.h / 2); g.rotate(-Math.atan(tilt)); g.translate(-box.w / 2, -box.h / 2); }
        g.translate(-box.x, -box.y); g.translate(tw / 2, th / 2); g.rotate(deg * Math.PI / 180); g.drawImage(bmp, -W / 2, -H / 2); return c;
      };
      // The red channel: the pink grid nearly vanishes and black print stays dark.
      const red = c => { const g = c.getContext('2d', { willReadFrequently: true }), im = g.getImageData(0, 0, c.width, c.height), d = im.data; for (let i = 0; i < d.length; i += 4) d[i + 1] = d[i + 2] = d[i]; g.putImageData(im, 0, 0); return c; };
      // Keep only what is much darker than its surroundings: print stays, a grey or brown grid goes.
      const ink = (c, lo, hi) => { const w = c.width, hh = c.height, g = c.getContext('2d', { willReadFrequently: true }), im = g.getImageData(0, 0, w, hh), d = im.data, S = new Float64Array((w + 1) * (hh + 1));
        for (let y = 0; y < hh; y++) { let row = 0; for (let x = 0; x < w; x++) { row += d[(y * w + x) * 4]; S[(y + 1) * (w + 1) + x + 1] = S[y * (w + 1) + x + 1] + row; } }
        const R = Math.max(14, Math.round(Math.max(w, hh) / 50));
        for (let y = 0; y < hh; y++) { const a = Math.max(0, y - R), b = Math.min(hh, y + R + 1); for (let x = 0; x < w; x++) { const l = Math.max(0, x - R), r = Math.min(w, x + R + 1), m = (S[b * (w + 1) + r] - S[a * (w + 1) + r] - S[b * (w + 1) + l] + S[a * (w + 1) + l]) / ((r - l) * (b - a));
          const i = (y * w + x) * 4, v = m < 45 ? 255 : Math.max(0, Math.min(255, 255 * (d[i] / m - lo) / (hi - lo))); d[i] = d[i + 1] = d[i + 2] = v; } }
        g.putImageData(im, 0, 0); return c; };
      let hit = null;
      await worker.setParameters({ tessedit_pageseg_mode: '11', preserve_interword_spaces: '1' });
      const fit = Math.min(1.8, 2300 / Math.max(W, H));
      for (const deg of [0, 270, 90, 180]) {
        progress(deg ? 'Turning the picture to find the printed numbers…' : 'Looking for the printed numbers…');
        if (signal && signal.aborted) throw new Error('Stopped.');
        const d = (await worker.recognize(ink(red(view(deg, fit)), PASS1[0], PASS1[1]))).data, ws = wordsOf(d), ls = ws.filter(w => LABEL.test(w.text));
        if (!hit || ls.length > hit.ls.length) hit = { deg, ls, ws, slope: O.slopeOf(d) };
        if (ls.length >= 4) break;
      }
      if (!hit || hit.ls.length < 2) return null;
      // The block of numbers: labels on the left, values about 20 letter-heights across.
      const med = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)], h = Math.max(6, med(hit.ls.map(w => w.bbox.y1 - w.bbox.y0)));
      const mx = med(hit.ls.map(w => w.bbox.x0)), core = hit.ls.filter(w => Math.abs(w.bbox.x0 - mx) < h * 9), y0 = Math.min(...core.map(w => w.bbox.y0)), y1 = Math.max(...core.map(w => w.bbox.y1)), x0 = Math.min(...core.map(w => w.bbox.x0));
      const S = v => v / fit, tw = hit.deg % 180 ? H : W, th = hit.deg % 180 ? W : H;
      const clamp = b => { const x = Math.max(0, b.x), y = Math.max(0, b.y); return { x, y, w: Math.min(tw, b.x + b.w) - x, h: Math.min(th, b.y + b.h) - y }; };
      const missing = Math.max(0, 7 - core.length), up = h * (4 + missing * 1.2), down = h * (3 + missing * 1.2);
      const nums = clamp({ x: S(x0 - h * 6), y: S(y0 - up), w: S(h * 29), h: S(y1 - y0 + up + down) });
      const reads = [], texts = [hit.ws.map(w => w.text).join(' ')]; let n = 0;
      await worker.setParameters({ tessedit_pageseg_mode: '6' });
      const settled = () => { if (reads.length < 3) return false; const q = combine(reads), s = q.sure; return s.rate && s.qt && s.qrs && s.axis && s.date && s.time && (s.pr || q.values.prNone); };
      for (const [px, mode] of [[30, 'flat'], [32, [0.3, 0.72]], [42, 'flat'], [26, [0.4, 0.85]], [24, 'flat'], [40, [0.45, 0.8]]]) {
        if (settled()) break;
        progress('Reading the numbers… ' + Math.min(95, Math.round(++n / 7 * 100)) + '%'); if (signal && signal.aborted) throw new Error('Stopped.');
        let c = red(view(hit.deg, px / S(h) / 1, nums, hit.slope)); if (c.width > 3200) continue;
        c = mode === 'flat' ? O.forPhoto(c, true) : ink(c, mode[0], mode[1]);
        const d = (await worker.recognize(c)).data; texts.push(d.text); const one = parseOnce(d.text), two = parseOnce(O.rowsOf(wordsOf(d), 0)); reads.push(Object.assign(one, two));
      }
      // The machine's own wording sits to the right of the numbers.
      const right = clamp({ x: nums.x + nums.w * 0.8, y: nums.y, w: S(h * 75), h: nums.h });
      for (const m of [[0.35, 0.8], null]) { let c = red(view(hit.deg, Math.min(28 / S(h), 3200 / right.w), right, hit.slope)); c = m ? ink(c, m[0], m[1]) : O.forPhoto(c, true); texts.push((await worker.recognize(c)).data.text); }
      const r = combine(reads), strip = clamp({ x: S(x0 - h * 4), y: S(y0 - h * 3.5 - missing * h), w: S(h * 25), h: S(y1 - y0 + h * 6 + missing * 2 * h) });
      const pic = view(hit.deg, Math.min(4, 900 / strip.w), strip, hit.slope);
      return Object.assign(r, { says: says(texts.join(' ')), picture: pic, turned: hit.deg });
    } finally { try { await worker.terminate(); } catch (e) { } }
  }
  window.edEcgRead = { read, parseOnce, combine, says };
})();
