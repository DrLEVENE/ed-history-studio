// Read vital signs from a photo or screenshot of the triage observations.
// Text recognition runs on this device with Tesseract.js (Apache-2.0, https://github.com/naptha/tesseract.js),
// copied into vendor/tesseract. The photo is never uploaded or saved: it stays in memory until the panel closes.
// Every value is shown beside the photo for the clinician to check before it fills the observations.
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const btn = $('photo-btn'), file = $('photo-file'), panel = $('photo-panel');
  if (!btn || !file || !panel) return;

  // ---------- Parsing (also exported for tests) ----------
  const VITALS = [
    ['sbp', 'SBP', 'mmHg'], ['dbp', 'DBP', 'mmHg'], ['hr', 'HR', '/min'], ['rr', 'RR', '/min'], ['spo2', 'SpO₂', '%'], ['temp', 'Temperature', '°C']
  ];
  const LIMITS = { sbp: [1, 400], dbp: [1, 300], hr: [1, 400], rr: [1, 150], spo2: [1, 100], temp: [20, 45] };

  function clean(text) {
    return text
      .replace(/[“”]/g, '"').replace(/[‘’]/g, "'")
      .replace(/(\d)[oO](?=\d)/g, '$10').replace(/(?<=\d)[oO]\b/g, '0')         // O read in place of 0
      .replace(/(\d),(\d)\b/g, '$1.$2')                                         // decimal comma
      .replace(/[ \t]+/g, ' ');
  }

  const RX = {
    bp: /\b(?:N?I?BP|B\.\s?P\.?|blood\s*pressure|ABP)\b[^\d\n]{0,15}(?<![A-Za-z])(\d{2,3})\s*(?:\/|\\|\||over)\s*(\d{2,3})/gi,
    sbp: /\b(?:SBP|systolic(?:\s*BP)?|sys)\b[^\d\n]{0,12}(?<![A-Za-z])(\d{2,3})\b/gi,
    dbp: /\b(?:DBP|diastolic(?:\s*BP)?|dia)\b[^\d\n]{0,12}(?<![A-Za-z])(\d{2,3})\b/gi,
    hr: /\b(?:HR|H\.R\.?|heart\s*rate|pulse(?:\s*rate)?|PR|P(?=\s*[:=]))\b[^\d\n]{0,12}(?<![A-Za-z])(\d{2,3})\b/gi,
    rr: /\b(?:RR|R\.R\.?|resp(?:iratory)?\.?(?:\s*rate)?|resps|R(?=\s*[:=]))\b[^\d\n]{0,12}(?<![A-Za-z])(\d{1,2})\b/gi,
    spo2: /(?:\bSp\s?[O0o]{1,2}\s?[2z₂]|\bSa\s?[O0o]{1,2}\s?[2z₂]|\b[O0]2\s*sat(?:uration)?s?|\bsats?\b|\boxygen\s*sat(?:uration)?s?|\bpulse\s*ox(?:imetry)?)[^\d\n]{0,12}(?<![A-Za-z])(\d{2,3})\b/gi,
    temp: /\b(?:temp(?:erature)?|tympanic|T(?=\s*[:=]))\b\.?[^\d\n]{0,12}(?<![A-Za-z])(\d{2,3}(?:\.\d{1,2})?)\s*(°?\s*[CF])?/gi,
    gcs: /\bGCS\b[^\d\n]{0,10}(?<![A-Za-z])(\d{1,2})\b/gi,
    glucose: /\b(?:CBG|RBS|BGL|BM|glucose|blood\s*sugar|sugar)\b[^\d\n]{0,12}(?<![A-Za-z])(\d{1,3}(?:\.\d)?)\b/gi,
    pain: /\bpain(?:\s*score)?\b[^\d\n]{0,10}(?<![A-Za-z])(\d{1,2})\s*\/\s*10/gi,
    weight: /\b(?:weight|wt)\b[^\d\n]{0,10}(?<![A-Za-z])(\d{1,3}(?:\.\d)?)\s*kg/gi
  };

  function all(rx, text, map) { rx.lastIndex = 0; const out = []; let m; while ((m = rx.exec(text))) out.push(map(m)); return out; }

  // Flowsheet layout: a header row of labels with the values on the row(s) below, in the same order.
  const HEAD = [['bp', /^(?:N?I?BP|B\/P)$/i], ['sbp', /^(?:SBP|sys(?:tolic)?)$/i], ['dbp', /^(?:DBP|dia(?:stolic)?)$/i], ['hr', /^(?:HR|pulse|P)$/i],
    ['rr', /^(?:RR|resp(?:s|irations?)?|R)$/i], ['spo2', /^(?:Sp[O0o]{0,2}[2z₂]|SpO₂|sats?|[O0]2sat|Sa[O0o]{1,2}2)$/i], ['temp', /^(?:temp|T|temperature)$/i],
    ['time', /^time$/i], ['gcs', /^GCS$/i], ['pain', /^pain$/i], ['skip', /^(?:date|mmHg|bpm|%|°C|°F|C|F|\/min)$/i]];
  function table(text, add) {
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
    for (let i = 0; i < lines.length - 1; i++) {
      const toks = lines[i].split(/\s*\|\s*|\s+/).map(t => t.replace(/[:%()]/g, '')).filter(Boolean);
      const keys = toks.map(t => (HEAD.find(([, rx]) => rx.test(t)) || [null])[0]);
      const cols = keys.filter(k => k !== 'skip');          // unrecognised headings still take a column
      const real = cols.filter(Boolean);
      if (real.length < 3 || real.length < cols.length * 0.6) continue;
      for (let j = i + 1; j < lines.length; j++) {
        const vals = lines[j].split(/\s*\|\s*|\s+/).filter(t => /^\d{1,3}(?:[.:\/]\d{1,3})?%?$/.test(t)).map(t => t.replace('%', ''));
        if (vals.length < cols.length - 1) break;
        if (vals.length !== cols.length) continue;
        cols.forEach((k, n) => {
          const v = vals[n];
          if (k === 'bp') { const m = v.match(/^(\d{2,3})\/(\d{2,3})$/); if (m && +m[1] > +m[2]) { add('sbp', +m[1]); add('dbp', +m[2]); } }
          else if (['sbp', 'dbp', 'hr', 'rr', 'spo2'].includes(k) && /^\d+$/.test(v)) add(k, +v);
          else if (k === 'temp' && /^\d{2,3}(\.\d)?$/.test(v)) { const x = +v; if (x >= 90 && x <= 110) add('temp', Math.round((x - 32) * 5 / 9 * 10) / 10, 'converted from °F'); else add('temp', x); }
        });
      }
    }
  }

  function parse(raw) {
    const text = clean(raw), found = {}, notes = {};
    const add = (k, v, note) => { if (v == null || !Number.isFinite(v)) return; (found[k] = found[k] || []); if (!found[k].includes(v)) found[k].push(v); if (note) notes[k] = note; };
    table(text, add);
    all(RX.bp, text, m => [Number(m[1]), Number(m[2])]).forEach(([s, d]) => { if (s > d) { add('sbp', s); add('dbp', d); } });
    if (!found.sbp) {
      all(RX.sbp, text, m => Number(m[1])).forEach(v => add('sbp', v));
      all(RX.dbp, text, m => Number(m[1])).forEach(v => add('dbp', v));
    }
    if (!found.sbp) {   // an unlabelled "128/76" that looks like a blood pressure
      all(/(?<![\d./])(\d{2,3})\s*\/\s*(\d{2,3})(?![\d/])/g, text, m => [Number(m[1]), Number(m[2])])
        .filter(([s, d]) => s >= 60 && s <= 260 && d >= 30 && d <= 160 && s > d)
        .forEach(([s, d]) => { add('sbp', s, 'found without a BP label'); add('dbp', d, 'found without a BP label'); });
    }
    all(RX.hr, text, m => Number(m[1])).forEach(v => add('hr', v));
    all(RX.rr, text, m => Number(m[1])).forEach(v => add('rr', v));
    all(RX.spo2, text, m => Number(m[1])).forEach(v => add('spo2', v));
    all(RX.temp, text, m => [Number(m[1]), (m[2] || '').replace(/[°\s]/g, '').toUpperCase()]).forEach(([v, u]) => {
      if (u === 'F' || (!u && v >= 90 && v <= 110)) add('temp', Math.round((v - 32) * 5 / 9 * 10) / 10, 'converted from °F');
      else add('temp', v);
    });
    const extra = [];
    all(RX.gcs, text, m => Number(m[1])).filter(v => v >= 3 && v <= 15).forEach(v => extra.push('GCS ' + v));
    all(RX.glucose, text, m => m[1]).forEach(v => extra.push('glucose ' + v));
    all(RX.pain, text, m => m[1]).forEach(v => extra.push('pain ' + v + '/10'));
    all(RX.weight, text, m => m[1]).forEach(v => extra.push('weight ' + v + ' kg'));
    let oxygen = '', flow = '';
    if (/\b(?:room\s*air|on\s*air|R\/A|RA)\b/i.test(text)) oxygen = 'Room air';
    else if (/\b(?:non[-\s]?rebreather|NRB(?:M)?|reservoir\s*mask)\b/i.test(text)) oxygen = 'Non-rebreather mask';
    else if (/\b(?:nasal\s*(?:cannula|prongs)|NC|NP)\b/i.test(text)) oxygen = 'Nasal cannula';
    else if (/\b(?:face\s*mask|venturi|FM|simple\s*mask)\b/i.test(text)) oxygen = 'Face mask';
    else if (/\b(?:NIV|BiPAP|CPAP)\b/i.test(text)) oxygen = 'NIV';
    const l = text.match(/\b(\d{1,2}(?:\.\d)?)\s*(?:L|litres?|liters?)\s*(?:\/\s*min|pm|per\s*min)?\b/i);
    if (l && oxygen !== 'Room air') { flow = l[1] + ' L/min'; if (!oxygen) oxygen = 'Other'; }
    if (/\bFi\s?O2\b[^\d\n]{0,8}(\d{2,3})\s*%/i.test(text)) { const f = text.match(/\bFi\s?O2\b[^\d\n]{0,8}(\d{2,3})\s*%/i); flow = (flow ? flow + ', ' : '') + 'FiO₂ ' + f[1] + '%'; if (!oxygen) oxygen = 'Other'; }
    return { found, notes, extra: [...new Set(extra)], oxygen, flow };
  }

  // ---------- Recognition ----------
  let loading = null, lastUnsure = new Set();
  function loadTesseract() {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    if (loading) return loading;
    loading = new Promise((ok, fail) => {
      const s = document.createElement('script'); s.src = 'vendor/tesseract/tesseract.min.js';
      s.onload = () => ok(window.Tesseract); s.onerror = () => { loading = null; fail(new Error('The text reader could not load. Reload the page while online once, then try again.')); };
      document.head.append(s);
    });
    return loading;
  }

  // Greyscale and scale so small screenshots are large enough to read and big photos stay fast.
  // Photos of a monitor: grey text on an uneven grey background. A contrast stretch (darkest 2% to black, lightest 2%
  // to white) after enlarging reads these best in testing; crisp, high-contrast screenshots are left as they are.
  function lowContrast(c) {
    const d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height).data;
    let m = 0, q = 0, n = 0; for (let i = 0; i < d.length; i += 16) { m += d[i]; q += d[i] * d[i]; n++; } m /= n;
    return Math.sqrt(Math.max(0, q / n - m * m)) <= 70;
  }
  function forPhoto(src, flatten) {
    const up = Math.min(1.6, 3200 / Math.max(src.width, src.height));
    const c = document.createElement('canvas'); c.width = Math.round(src.width * up); c.height = Math.round(src.height * up);
    const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, c.width, c.height);
    const img = g.getImageData(0, 0, c.width, c.height), d = img.data, hist = new Uint32Array(256), n = d.length / 4;
    // Even out the lighting first: each pixel divided by the brightness around it (glare, a dim top edge and
    // screen gradients all become an even white page with dark text).
    if (flatten) { const w = c.width, h = c.height, S = new Float64Array((w + 1) * (h + 1));
      for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += d[(y * w + x) * 4]; S[(y + 1) * (w + 1) + x + 1] = S[y * (w + 1) + x + 1] + row; } }
      const R = Math.max(12, Math.round(Math.max(w, h) / 40));
      for (let y = 0; y < h; y++) { const y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1);
        for (let x = 0; x < w; x++) { const x0 = Math.max(0, x - R), x1 = Math.min(w, x + R + 1);
          const m = (S[y1 * (w + 1) + x1] - S[y0 * (w + 1) + x1] - S[y1 * (w + 1) + x0] + S[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
          const i = (y * w + x) * 4, v = Math.min(255, 235 * d[i] / Math.max(1, m)); d[i] = d[i + 1] = d[i + 2] = v; } } }
    for (let i = 0; i < d.length; i += 4) hist[d[i]]++;
    let lo = 0, hi = 255, acc = 0; while (acc < n * 0.02 && lo < 255) acc += hist[lo++]; acc = 0; while (acc < n * 0.02 && hi > 0) acc += hist[hi--];
    const k = 255 / Math.max(1, hi - lo);
    for (let i = 0; i < d.length; i += 4) { const v = Math.max(0, Math.min(255, (d[i] - lo) * k)); d[i] = d[i + 1] = d[i + 2] = v; }
    g.putImageData(img, 0, 0);
    return c;
  }

  // Opening a picture: some browsers refuse an option, a very large phone photo can run out of memory, and Chrome
  // cannot open HEIC ("high efficiency") photos. Try each route in turn, shrinking huge photos while opening them.
  async function decode(blob) {
    const tries = [
      () => createImageBitmap(blob, { imageOrientation: 'from-image' }),
      () => createImageBitmap(blob),
      () => createImageBitmap(blob, { resizeWidth: 2400, resizeQuality: 'high' }),
      () => new Promise((ok, no) => { const u = URL.createObjectURL(blob), im = new Image();
        im.onload = () => { URL.revokeObjectURL(u); ok(im); }; im.onerror = () => { URL.revokeObjectURL(u); no(new Error('img')); }; im.src = u; })
    ];
    for (const t of tries) { try { const b = await t(); if (b && b.width) return b; } catch (e) { } }
    const head = new Uint8Array(await blob.slice(0, 16).arrayBuffer());
    const brand = String.fromCharCode(...head.slice(4, 12));
    if (/heic|heif|ftypheic|ftypheix|ftypmif1|ftyphevc/i.test((blob.type || '') + ' ' + (blob.name || '') + ' ' + brand))
      throw new Error('This photo is in HEIC ("high efficiency") format, which this browser cannot open. Take a screenshot of the photo and use that, or set the camera to save JPEG: Samsung Camera ▸ Settings ▸ Advanced picture options ▸ High efficiency pictures off; iPhone Settings ▸ Camera ▸ Formats ▸ Most Compatible.');
    if (!blob.size) throw new Error('The picture was empty. Copy it again, or choose the file instead.');
    throw new Error('This picture could not be opened (format ' + (blob.type || 'unknown') + '). Try a screenshot of it, or save it as JPEG or PNG.');
  }

  // Phones (Android especially) let a page read a picked photo only briefly: a photo straight from the camera,
  // Google Photos or a cloud folder can become unreadable a few seconds later ("NotReadableError ... permission
  // problems"). So the photo is copied into memory the moment it arrives, and only the copy is used after that.
  async function hold(blob) {
    if (!blob) return blob;
    try { const buf = await blob.arrayBuffer(); return new Blob([buf], { type: blob.type || 'image/jpeg' }); }
    catch (e) {
      throw new Error('The phone did not let this page open that photo. Choose it again; if it keeps happening, save the photo to the phone first (or take a screenshot of it) and choose that copy.');
    }
  }

  // crop: {x, y, w, h} as fractions of the picture, to read only the part with the results.
  async function prepare(blob, crop) {
    let bmp = await decode(blob);
    if (crop && crop.w > 0.02 && crop.h > 0.02 && !(crop.x <= 0 && crop.y <= 0 && crop.w >= 1 && crop.h >= 1)) {
      const W = bmp.width, H = bmp.height, sx = Math.round(crop.x * W), sy = Math.round(crop.y * H), sw = Math.round(crop.w * W), sh = Math.round(crop.h * H);
      const c0 = document.createElement('canvas'); c0.width = sw; c0.height = sh; c0.getContext('2d').drawImage(bmp, sx, sy, sw, sh, 0, 0, sw, sh);
      bmp.close && bmp.close(); bmp = c0;
    }
    const longest = Math.max(bmp.width, bmp.height);
    const scale = longest < 1400 ? Math.min(2, 2000 / longest) : longest > 2600 ? 2600 / longest : 1;
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bmp, 0, 0, c.width, c.height); bmp.close && bmp.close();
    const img = g.getImageData(0, 0, c.width, c.height), d = img.data;
    let dark = 0;
    for (let i = 0; i < d.length; i += 4) { const y = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; d[i] = d[i + 1] = d[i + 2] = y; if (y < 110) dark++; }
    if (dark > d.length / 4 * 0.5) for (let i = 0; i < d.length; i += 4) { d[i] = d[i + 1] = d[i + 2] = 255 - d[i]; }   // dark-mode screens
    g.putImageData(img, 0, 0);
    return c;
  }

  let lastRows = '';
  // slope: how far a text line drops per pixel across, for photos taken at an angle.
  function rowsOf(ws, slope) {
    ws = (ws || []).filter(w => w.bbox && w.text && w.text.trim());
    if (!ws.length) return '';
    slope = slope || 0;
    const hs = ws.map(w => w.bbox.y1 - w.bbox.y0).sort((x, y) => x - y), h = hs[Math.floor(hs.length / 2)] || 10;
    const mid = w => (w.bbox.y0 + w.bbox.y1) / 2 - slope * (w.bbox.x0 + w.bbox.x1) / 2;
    const rows = [];
    ws.slice().sort((x, y) => mid(x) - mid(y)).forEach(w => {
      const r = rows.find(r => Math.abs(r.y - mid(w)) < h * 0.6);
      if (r) { r.ws.push(w); r.y = (r.y * (r.ws.length - 1) + mid(w)) / r.ws.length; } else rows.push({ y: mid(w), ws: [w] });
    });
    return rows.sort((x, y) => x.y - y.y).map(r => {
      const s = r.ws.sort((x, y) => x.bbox.x0 - y.bbox.x0); let out = '';
      s.forEach((w, i) => { out += (i ? (w.bbox.x0 - s[i - 1].bbox.x1 > h * 1.5 ? '   ' : ' ') : '') + w.text.trim(); });
      return out;
    }).join('\n');
  }

  function slopeOf(d) {
    const ls = (d.lines || (d.blocks || []).flatMap(bl => (bl.paragraphs || []).flatMap(pa => pa.lines || []))).map(l => l.baseline).filter(b => b && b.x1 - b.x0 > 150);
    if (ls.length < 3) return 0;
    const sl = ls.map(b => (b.y1 - b.y0) / (b.x1 - b.x0)).sort((x, y) => x - y), m = sl[Math.floor(sl.length / 2)];
    return Math.abs(m) < 0.25 ? m : 0;
  }

  // opts.labs: also clean up photos of screens (labs only; the observations reader keeps its tuned path).
  async function recognise(blob, progress, opts) {
    opts = opts || {};
    let pass = 0;
    const T = await loadTesseract();
    const base = new URL('vendor/tesseract/', location.href).href;
    const worker = await T.createWorker('eng', 1, {
      workerPath: base + 'worker.min.js', corePath: base + 'core/', langPath: base + 'lang', gzip: true,
      cacheMethod: 'none', workerBlobURL: false,
      // Two reading passes: one count from 0 to 100%, not two.
      logger: m => { if (m.status === 'recognizing text') progress('Reading the text… ' + Math.min(99, Math.round((pass + m.progress) / 2 * 100)) + '%'); else if (/load/.test(m.status)) progress('Preparing the text reader on this device…'); }
    });
    try {
      if (opts.signal) opts.signal.onabort = () => worker.terminate();
      const canvas = await prepare(blob, opts.crop);
      const shot = opts.labs && lowContrast(canvas) ? forPhoto(canvas, !!opts.photo) : canvas, ca = shot, cb = shot;
      await worker.setParameters({ tessedit_pageseg_mode: '11', preserve_interword_spaces: '1' });
      const a = (await worker.recognize(ca)).data;
      pass = 1; if (opts.signal && opts.signal.aborted) throw new Error('Stopped.');
      await worker.setParameters({ tessedit_pageseg_mode: '3' });
      const b = (await worker.recognize(cb)).data;
      // Numbers the reader was not confident about, from either pass. Reviews leave these unticked.
      const words = d => d.words || (d.blocks || []).flatMap(bl => (bl.paragraphs || []).flatMap(pa => (pa.lines || []).flatMap(li => li.words || [])));
      const unsure = new Set();
      [a, b].forEach(d => words(d).forEach(w => { if (/\d/.test(w.text) && w.confidence < 80) (w.text.match(/\d+(?:[.,]\d+)?/g) || []).forEach(n => unsure.add(String(Number(n.replace(',', '.'))))); }));
      lastUnsure = unsure;
      // Tables are often read column by column (all names, then all values). Rebuild the rows from where each word
      // sits on the image so a name, its result, unit and range end up on one line again.
      const sl = slopeOf(b);
      lastRows = rowsOf(words(a), sl) + '\n' + rowsOf(words(b), sl);
      return b.text + '\n' + a.text;
    } finally { try { await worker.terminate(); } catch (e) { } }
  }

  // Where the results probably are in a photo of a monitor: the screen (everything not near-black, so a dim top
  // edge still counts), then within it the biggest block of text lines. A blank band separates the report from the
  // taskbar or signature lines, so those are left out. Returns fractions of the picture.
  async function suggestCrop(blob) {
    const bmp = await decode(blob), W = bmp.width, H = bmp.height, k = 480 / Math.max(W, H);
    const w = Math.max(8, Math.round(W * k)), h = Math.max(8, Math.round(H * k));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bmp, 0, 0, w, h); bmp.close && bmp.close();
    const d = g.getImageData(0, 0, w, h).data, n = w * h, Y = new Float32Array(n);
    for (let i = 0; i < n; i++) Y[i] = (d[i * 4] * 299 + d[i * 4 + 1] * 587 + d[i * 4 + 2] * 114) / 1000;
    // Text = darker than its own surroundings (copes with glare and uneven light).
    const S = new Float64Array((w + 1) * (h + 1));
    for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += Y[y * w + x]; S[(y + 1) * (w + 1) + x + 1] = S[y * (w + 1) + x + 1] + row; } }
    const R = 7, ink = new Uint8Array(n);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - R), x1 = Math.min(w, x + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1);
      const m = (S[y1 * (w + 1) + x1] - S[y0 * (w + 1) + x1] - S[y1 * (w + 1) + x0] + S[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
      if (m > 70 && Y[y * w + x] < m - 18) ink[y * w + x] = 1;   // m > 70: not the black bezel or desk shadow
    }
    const rowInk = new Float32Array(h);
    for (let y = 0; y < h; y++) { let t = 0; for (let x = 0; x < w; x++) t += ink[y * w + x]; rowInk[y] = t / w; }
    // Runs of text lines, allowing the small gaps between lines.
    const gap = Math.max(4, Math.round(h * 0.03)), runs = [];
    let cur = null, blank = 0;
    for (let y = 0; y < h; y++) {
      if (rowInk[y] > 0.012) { if (!cur) cur = { y0: y, y1: y, ink: 0 }; cur.y1 = y; cur.ink += rowInk[y]; blank = 0; }
      else if (cur && ++blank > gap) { runs.push(cur); cur = null; blank = 0; }
    }
    if (cur) runs.push(cur);
    const best = runs.sort((a, b) => b.ink - a.ink)[0];
    if (!best || best.y1 - best.y0 < h * 0.12) return { x: 0, y: 0, w: 1, h: 1 };
    // Left and right edges of the text in that block.
    const colInk = x => { let t = 0; for (let y = best.y0; y <= best.y1; y++) t += ink[y * w + x]; return t / (best.y1 - best.y0 + 1); };
    let x0 = 0, x1 = w - 1; while (x0 < x1 && colInk(x0) < 0.004) x0++; while (x1 > x0 && colInk(x1) < 0.004) x1--;
    const px = Math.round(w * 0.02), py = Math.round(h * 0.015);
    x0 = Math.max(0, x0 - px); x1 = Math.min(w - 1, x1 + px); const y0 = Math.max(0, best.y0 - py), y1 = Math.min(h - 1, best.y1 + py);
    return { x: x0 / w, y: y0 / h, w: (x1 - x0 + 1) / w, h: (y1 - y0 + 1) / h };
  }

  // Is this a camera photo (low contrast, uneven light) rather than a crisp screenshot?
  async function isPhoto(blob) {
    try { const bmp = await decode(blob), k = 300 / Math.max(bmp.width, bmp.height), c = document.createElement('canvas');
      c.width = Math.max(8, Math.round(bmp.width * k)); c.height = Math.max(8, Math.round(bmp.height * k)); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); bmp.close && bmp.close();
      // Screenshots are usually PNG; camera photos are JPEG or HEIC.
      if (/png|gif|webp/i.test(blob.type || '')) return false;
      return /jpe?g|heic|heif/i.test(blob.type || '') || lowContrast(c); } catch (e) { return false; }
  }

  // ---------- Panel ----------
  let photoURL = '';
  function close() {
    if (photoURL) URL.revokeObjectURL(photoURL);
    photoURL = ''; file.value = ''; panel.replaceChildren(); btn.disabled = false; btn.focus();
  }
  const obsField = k => document.querySelector('#obs-slot [id$="-v-' + k + '"]');

  function show(blob) {
    photoURL = URL.createObjectURL(blob);
    panel.replaceChildren();
    const wrap = document.createElement('div'); wrap.className = 'photo-wrap';
    const fig = document.createElement('a'); fig.href = photoURL; fig.target = '_blank'; fig.rel = 'noopener'; fig.className = 'photo-thumb';
    fig.setAttribute('aria-label', 'Open the photo full size to compare');
    const img = document.createElement('img'); img.src = photoURL; img.alt = 'The photo being read'; fig.append(img);
    const body = document.createElement('div'); body.className = 'photo-body';
    const status = document.createElement('p'); status.className = 'hint'; status.id = 'photo-status'; status.setAttribute('role', 'status');
    status.textContent = 'Preparing the text reader on this device…';
    body.append(status); wrap.append(fig, body); panel.append(wrap);
    return { body, status };
  }

  async function run(blob) {
    btn.disabled = true;
    const { body, status } = show(blob);
    let text = '';
    try { text = await recognise(blob, t => { status.textContent = t; }); }
    catch (e) { status.textContent = (e && e.message) || 'The photo could not be read.'; body.append(closeButton('Close')); btn.disabled = false; return; }
    review(parse(text), text, body, status);
  }

  function closeButton(label) { const b = document.createElement('button'); b.type = 'button'; b.className = 'secondary'; b.textContent = label; b.onclick = close; return b; }

  function review(r, text, body, status) {
    const keys = VITALS.filter(([k]) => r.found[k]);
    status.textContent = keys.length
      ? 'Check each value against the photo. Only ticked values fill the observations.'
      : 'No observations were recognised. Try a sharper, straight-on photo in good light, or enter them by hand.';
    const list = document.createElement('div'); list.className = 'photo-list';
    const sets = Math.max(0, ...keys.map(([k]) => r.found[k].length));
    if (sets > 1) {   // several readings (e.g. a flowsheet): switch them together so one set is never mixed with another
      const lbl = document.createElement('span'); lbl.className = 'lbl'; lbl.id = 'photo-set-lbl'; lbl.textContent = 'This photo has ' + sets + ' sets of readings. Use:';
      const row = document.createElement('div'); row.className = 'quick-options'; row.setAttribute('role', 'group'); row.setAttribute('aria-labelledby', lbl.id);
      for (let n = 0; n < sets; n++) {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = ['1st', '2nd', '3rd'][n] || (n + 1) + 'th'; b.setAttribute('aria-pressed', String(n === 0));
        b.onclick = () => {
          row.querySelectorAll('button').forEach(o => o.setAttribute('aria-pressed', String(o === b)));
          keys.forEach(([k]) => { const x = r.found[k][n], [lo, hi] = LIMITS[k]; const alt = list.querySelector('.photo-alt[data-k="' + k + '"]');
            const btn = alt && [...alt.querySelectorAll('button')].find(o => o.textContent === String(x));
            if (btn) btn.click(); else if (x == null) { const cb = list.querySelector('input[type=checkbox][data-k="' + k + '"]'); if (cb) cb.checked = false; } });
        };
        row.append(b);
      }
      const box = document.createElement('div'); box.className = 'photo-sets'; box.append(lbl, row); body.append(box);
    }
    keys.forEach(([k, name, unit]) => {
      const vals = r.found[k], [lo, hi] = LIMITS[k], v = vals[0], ok = v >= lo && v <= hi;
      const current = obsField(k) ? obsField(k).value : '';
      const row = document.createElement('div'); row.className = 'photo-row';
      const lab = document.createElement('label'); lab.className = 'photo-check';
      const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = ok; cb.dataset.k = k;
      lab.append(cb, name);
      const inp = document.createElement('input'); inp.type = 'number'; inp.step = 'any'; inp.inputMode = 'decimal'; inp.value = String(v); inp.dataset.k = k;
      inp.setAttribute('aria-label', name + ' (' + unit + ') read from the photo');
      inp.oninput = () => { cb.checked = inp.value !== ''; };
      const u = document.createElement('span'); u.className = 'photo-unit'; u.textContent = unit;
      const notes = [];
      if (!ok) notes.push('outside ' + lo + '–' + hi + ', not ticked');
      if (ok && lastUnsure.has(String(v))) { cb.checked = false; notes.push('unclear in the image: check it, then tick'); }
      if (r.notes[k]) notes.push(r.notes[k]);
      if (current && current !== String(v)) notes.push('replaces ' + current);
      row.append(lab, inp, u);
      if (vals.length > 1) {
        const alt = document.createElement('span'); alt.className = 'photo-alt'; alt.dataset.k = k; alt.append('Also read: ');
        vals.forEach(x => { const b = document.createElement('button'); b.type = 'button'; b.className = 'secondary'; b.textContent = String(x);
          b.setAttribute('aria-label', 'Use ' + x + ' for ' + name); b.setAttribute('aria-pressed', String(x === v));
          b.onclick = () => { inp.value = String(x); cb.checked = x >= lo && x <= hi; alt.querySelectorAll('button').forEach(o => o.setAttribute('aria-pressed', String(o === b))); };
          alt.append(b); });
        row.append(alt);
      }
      if (notes.length) { const n = document.createElement('span'); n.className = 'photo-note'; n.textContent = notes.join('; '); row.append(n); }
      list.append(row);
    });
    if (r.oxygen && obsField('oxygen')) {
      const row = document.createElement('div'); row.className = 'photo-row';
      const lab = document.createElement('label'); lab.className = 'photo-check';
      const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = true; cb.dataset.k = 'oxygen'; cb.dataset.value = r.oxygen; cb.dataset.flow = r.flow;
      lab.append(cb, 'Oxygen'); const t = document.createElement('span'); t.className = 'photo-unit'; t.textContent = r.oxygen + (r.flow ? ', ' + r.flow : '');
      row.append(lab, t); list.append(row);
    }
    body.append(list);
    if (r.extra.length) { const p = document.createElement('p'); p.className = 'hint'; p.textContent = 'Also seen, not filled (enter where needed): ' + r.extra.join(', ') + '.'; body.append(p); }
    const raw = document.createElement('details'); raw.className = 'photo-raw';
    const sum = document.createElement('summary'); sum.textContent = 'Text read from the photo';
    const pre = document.createElement('pre'); pre.textContent = text.split('\n').filter(l => l.trim()).slice(0, 60).join('\n');
    raw.append(sum, pre); body.append(raw);
    const actions = document.createElement('div'); actions.className = 'actions';
    if (keys.length || r.oxygen) {
      const fill = document.createElement('button'); fill.type = 'button'; fill.id = 'photo-fill'; fill.textContent = 'Fill observations';
      fill.onclick = () => { apply(list); close(); $('photo-done').textContent = 'Observations filled from the photo. The photo has been discarded.'; };
      actions.append(fill);
    }
    actions.append(closeButton(keys.length ? 'Discard' : 'Close'));
    body.append(actions);
    btn.disabled = false;
  }

  function apply(list) {
    list.querySelectorAll('input[type=checkbox]').forEach(cb => {
      if (!cb.checked) return;
      const k = cb.dataset.k, target = obsField(k);
      if (!target) return;
      if (k === 'oxygen') {
        target.value = cb.dataset.value; target.dispatchEvent(new Event('change', { bubbles: true }));
        const flow = obsField('flow'); if (flow && cb.dataset.flow) { flow.value = cb.dataset.flow; flow.dispatchEvent(new Event('input', { bubbles: true })); }
        return;
      }
      const inp = list.querySelector('input[type=number][data-k="' + k + '"]');
      target.value = inp.value; target.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }

  btn.onclick = () => { $('photo-done').textContent = ''; file.click(); };
  file.onchange = async () => {
    const f = file.files && file.files[0]; if (!f) return;
    let b; try { b = await hold(f); } catch (e) { $('photo-done').textContent = e.message; file.value = ''; return; }
    file.value = ''; run(b);
  };
  $('reset').addEventListener('click', () => setTimeout(() => { if (!panel.children.length) return; close(); }, 0));

  // Pasting a screenshot: from the clipboard button, or by pasting into the page while the reader is in focus.
  async function clipboardImage() {
    if (!navigator.clipboard || !navigator.clipboard.read) throw new Error('This browser cannot read pasted images from a button. Tap the box below and choose Paste, or press Ctrl+V or ⌘V.');
    const items = await navigator.clipboard.read();
    for (const it of items) { const t = it.types.find(x => x.startsWith('image/')); if (t) return it.getType(t); }
    throw new Error('There is no image on the clipboard. Copy the screenshot first.');
  }
  function pastedImage(e) {
    const items = e.clipboardData ? [...e.clipboardData.items] : [];
    const it = items.find(x => x.kind === 'file' && x.type.startsWith('image/'));
    return it ? it.getAsFile() : null;
  }
  // A paste box and button for a reader. onImage(blob) runs the reader; onText(text) is optional.
  function pasteSupport(button, zone, msg, onImage, onText) {
    button.onclick = async () => {
      msg.textContent = '';
      try { onImage(await clipboardImage()); }
      catch (e) { msg.textContent = (e && e.name === 'NotAllowedError') ? 'Pasting was not allowed. Tap the box below and choose Paste, or press Ctrl+V or ⌘V.' : (e && e.message) || 'Could not paste.'; zone.hidden = false; zone.focus(); }
    };
    zone.addEventListener('paste', e => {
      const img = pastedImage(e); e.preventDefault(); zone.textContent = '';
      if (img) { msg.textContent = ''; onImage(img); return; }
      const text = e.clipboardData && e.clipboardData.getData('text/plain');
      if (text && onText) { msg.textContent = ''; onText(text); return; }
      msg.textContent = 'That was not an image. Copy a screenshot of the results, then paste.';
    });
    zone.addEventListener('beforeinput', e => { if (e.inputType !== 'insertFromPaste') e.preventDefault(); });
  }

  const pbtn = $('photo-paste'), pzone = $('photo-paste-zone');
  if (pbtn && pzone) pasteSupport(pbtn, pzone, $('photo-done'), async blob => { pzone.hidden = true; try { run(await hold(blob)); } catch (e) { $('photo-done').textContent = e.message; } });

  window.edPhoto = { parse, run };
  window.edOCR = { decode, loadTesseract, rowsOf, slopeOf, forPhoto, recognise, pasteSupport, unsure: () => lastUnsure, rows: () => lastRows, suggestCrop, isPhoto, hold };
})();
