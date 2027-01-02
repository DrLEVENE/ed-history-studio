// Opens an uncompressed DICOM X-ray on this device and draws it as a picture. Only the picture, body part, view and date are used:
// the patient's name and number in the file are never read out, shown or kept.
(function (root) {
  'use strict';
  const LONG = new Set(['OB', 'OW', 'OF', 'SQ', 'UT', 'UN', 'OD', 'OL', 'UC', 'UR']);
  function parse(buf) {
    const v = new DataView(buf), n = buf.byteLength, s = (o, l) => { let t = ''; for (let i = 0; i < l; i++) { const c = v.getUint8(o + i); if (c) t += String.fromCharCode(c); } return t.trim(); };
    if (n < 140 || s(128, 4) !== 'DICM') throw new Error('This is not a DICOM file the app can open.');
    let p = 132, ts = '1.2.840.10008.1.2.1', meta = true, explicit = true; const d = {};
    while (p + 8 <= n) {
      let g = v.getUint16(p, true); if (meta && g !== 2) { meta = false; explicit = ts !== '1.2.840.10008.1.2'; if (ts === '1.2.840.10008.1.2.2' || !/^1\.2\.840\.10008\.1\.2(\.1)?$/.test(ts)) throw new Error('This DICOM file is compressed in a way the app cannot open. Export it as JPEG or PNG, or photograph the screen.'); }
      const e = v.getUint16(p + 2, true), tag = (g * 65536 + e).toString(16).padStart(8, '0'); p += 4; let vr = '', len;
      if (g === 0xfffe) { len = v.getUint32(p, true); p += 4; if (len !== 0xffffffff && e === 0xe000) continue; continue; }
      if (explicit || meta) { vr = s(p, 2); if (LONG.has(vr)) { len = v.getUint32(p + 4, true); p += 8; } else { len = v.getUint16(p + 2, true); p += 4; } } else { len = v.getUint32(p, true); p += 4; }
      if (tag === '7fe00010') { if (len === 0xffffffff) throw new Error('This DICOM file is compressed in a way the app cannot open. Export it as JPEG or PNG, or photograph the screen.'); d.at = p; d.len = Math.min(len, n - p); break; }
      if (len === 0xffffffff || vr === 'SQ') { if (len === 0xffffffff) continue; p += len; continue; }
      if (p + len > n) break; const us = () => v.getUint16(p, true), num = () => parseFloat(s(p, len).split('\\')[0]);
      const take = { '00020010': () => { ts = s(p, len); }, '00080020': () => { d.date = s(p, len); }, '00080060': () => { d.modality = s(p, len); }, '00180015': () => { d.part = s(p, len); }, '00185101': () => { d.view = s(p, len); }, '00280002': () => { d.samples = us(); }, '00280004': () => { d.photo = s(p, len); }, '00280010': () => { d.rows = us(); }, '00280011': () => { d.cols = us(); }, '00280100': () => { d.bits = us(); }, '00280103': () => { d.signed = us(); }, '00281050': () => { d.wc = num(); }, '00281051': () => { d.ww = num(); }, '00281052': () => { d.b = num(); }, '00281053': () => { d.m = num(); } }[tag];
      if (take) take(); p += len;
    }
    if (!d.at || !d.rows || !d.cols) throw new Error('No picture was found in this DICOM file.');
    if (d.rows > 8000 || d.cols > 8000 || (d.samples || 1) !== 1 || ![8, 16].includes(d.bits)) throw new Error('This kind of DICOM picture is not supported. Export it as JPEG or PNG.');
    const N = d.rows * d.cols, B = d.bits / 8; if (d.len < N * B) throw new Error('This DICOM file is incomplete.');
    const a = new Float32Array(N), m = d.m || 1, b = d.b || 0; for (let i = 0; i < N; i++) { const o = d.at + i * B; a[i] = (B === 1 ? v.getUint8(o) : d.signed ? v.getInt16(o, true) : v.getUint16(o, true)) * m + b; }
    // The file's own window when it has one; otherwise the middle 99% of the brightness range.
    let lo, hi; if (d.ww > 1 && d.wc === d.wc) { lo = d.wc - d.ww / 2; hi = d.wc + d.ww / 2; } else { const t = []; for (let i = 0; i < N; i += Math.max(1, N / 40000 | 0)) t.push(a[i]); t.sort((x, y) => x - y); lo = t[t.length * 0.005 | 0]; hi = t[Math.min(t.length - 1, t.length * 0.995 | 0)]; }
    const px = new Uint8ClampedArray(N), inv = d.photo === 'MONOCHROME1'; for (let i = 0; i < N; i++) { const q = (a[i] - lo) / Math.max(1e-6, hi - lo) * 255; px[i] = inv ? 255 - q : q; }
    return { w: d.cols, h: d.rows, px, part: d.part || '', view: d.view || '', date: /^\d{8}$/.test(d.date || '') ? d.date.slice(0, 4) + '-' + d.date.slice(4, 6) + '-' + d.date.slice(6) : '', modality: d.modality || '' };
  }
  function toCanvas(r) { const c = document.createElement('canvas'); c.width = r.w; c.height = r.h; const g = c.getContext('2d'), im = g.createImageData(r.w, r.h); for (let i = 0; i < r.px.length; i++) { im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = r.px[i]; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); return c; }
  const is = async b => /\.dcm$|dicom/i.test((b.name || '') + ' ' + (b.type || '')) || new TextDecoder('latin1').decode(await b.slice(128, 132).arrayBuffer()) === 'DICM';
  const api = { parse, toCanvas, is }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.edDicom = api;
})(typeof window !== 'undefined' ? window : globalThis);
