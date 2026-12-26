// Record and sign-off: who wrote the note and when, senior discussion, safety-netting,
// and a finalise step that stamps a check code (SHA-256 of the note) so later changes show.
// Everything runs on this device. Only the clinician's own name, grade and number are saved here.
(() => {
  const $ = id => document.getElementById(id);
  const KEY = 'ed-clinician';
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const pad = n => String(n).padStart(2, '0');
  const isoDate = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const longDate = iso => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso || ''); return m ? Number(m[3]) + ' ' + MONTHS[Number(m[2]) - 1] + ' ' + m[1] : iso; };
  const stamp = d => longDate(isoDate(d)) + ', ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  const val = id => ($(id)?.value || '').trim();
  const tidy = t => t.replace(/\s+/g, ' ').replace(/[.;,\s]+$/, '');
  let locked = false;

  // SHA-256: Web Crypto where the page is secure; a small built-in version otherwise (opened from a file, older browsers).
  function sha256Fallback(str) {
    const bytes = new TextEncoder().encode(str), K = [], H = [];
    const isPrime = n => { for (let f = 2; f * f <= n; f++) if (n % f === 0) return false; return true; };
    for (let n = 2, i = 0; i < 64; n++) if (isPrime(n)) { if (i < 8) H[i] = (Math.pow(n, 1 / 2) % 1) * 2 ** 32 | 0; K[i++] = (Math.pow(n, 1 / 3) % 1) * 2 ** 32 | 0; }
    const len = bytes.length, total = ((len + 9 + 63) >> 6) << 6, buf = new Uint8Array(total);
    buf.set(bytes); buf[len] = 0x80;
    const dv = new DataView(buf.buffer); dv.setUint32(total - 4, len * 8 >>> 0); dv.setUint32(total - 8, Math.floor(len / 0x20000000));
    const w = new Int32Array(64), r = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < total; o += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getInt32(o + i * 4);
      for (let i = 16; i < 64; i++) {
        const a = w[i - 15], b = w[i - 2];
        w[i] = (w[i - 16] + (r(a, 7) ^ r(a, 18) ^ (a >>> 3)) + w[i - 7] + (r(b, 17) ^ r(b, 19) ^ (b >>> 10))) | 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
        const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      [a, b, c, d, e, f, g, h].forEach((x, i) => { H[i] = (H[i] + x) | 0; });
    }
    return H.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }
  async function sha256(str) {
    try {
      if (crypto?.subtle) return [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)))].map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (e) { /* fall through */ }
    return sha256Fallback(str);
  }
  // Pasting into another system can change line endings and trailing spaces; the code ignores those.
  const canonical = text => text.replace(/\r\n?/g, '\n').split('\n').map(l => l.replace(/\s+$/, '')).join('\n').trim();
  const code = async text => (await sha256(canonical(text))).slice(0, 12).toUpperCase().replace(/(.{4})(?=.)/g, '$1-');
  const STAMP = /^— (?:Finalised|Addendum signed) .*?Check code ([0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4})/;

  function author() {
    const bits = [val('rec-name'), val('rec-grade'), val('rec-reg') && 'Reg. no. ' + val('rec-reg')].filter(Boolean);
    return bits.join(', ');
  }

  function lines(now = new Date()) {
    const out = [], comms = [];
    const senior = tidy(val('rec-senior')), time = val('rec-senior-time'), advice = tidy(val('rec-senior-advice'));
    if (senior) comms.push('Discussed with ' + senior + (time ? ' at ' + time : '') + '.' + (advice ? ' Advice: ' + advice + '.' : ''));
    const sn = $('rec-safetynet')?.checked, snd = tidy(val('rec-safetynet-details'));
    if (sn) comms.push('Safety-netting: return advice given' + (snd ? ' (' + snd + ')' : '') + '. The patient (or carer) said they understood it.');
    else if (snd) comms.push('Safety-netting: ' + snd + '.');
    if (!comms.length && !author()) return [];
    if (comms.length) out.push('COMMUNICATION:', ...comms, '');
    out.push('Documented by: ' + (author() || '(add your name under Record and sign-off)'));
    let written = 'Written: ' + stamp(now);
    const d = val('dateseen'), t = val('timeseen');
    if (d && t) {
      const seen = new Date(d + 'T' + t), mins = Math.round((now - seen) / 60000);
      if (mins > 60) written += ' (retrospective entry; patient seen ' + longDate(d) + ', ' + t + ')';
    }
    out.push(written, 'Signature: ______________________');
    return out;
  }

  // Words that tend to read as opinion in a record; the advice is to describe what was seen or said instead.
  const SUBJECTIVE = /\b(drunk|difficult patient|uncooperative|frequent (?:flyer|flier|attender)|malingering|hysterical|attention[- ]seeking|lazy|rude|NAD)\b/gi;
  function advice(text) {
    const hits = [...new Set((text.match(SUBJECTIVE) || []).map(w => w.toLowerCase()))];
    let s = '';
    if (hits.length) s += ' Wording to review (describe what you saw or heard instead): ' + hits.map(h => '“' + (h === 'nad' ? 'NAD' : h) + '”').join(', ') + '.';
    if (!val('rec-name')) s += ' Add your name under Record and sign-off so the note is attributable.';
    return s;
  }

  function setLocked(on) {
    locked = on;
    const out = $('output');
    out.readOnly = on;
    out.classList.toggle('finalised', on);
    $('addendum-box').hidden = !on;
    const f = $('finalise'); f.disabled = on; f.textContent = on ? 'Finalised' : 'Finalise note';
  }

  async function finalise() {
    const status = $('status');
    if (!val('rec-name')) { status.textContent = 'Add your name under Record and sign-off before finalising.'; $('rec-name').focus(); return; }
    if (typeof noteEdited !== 'undefined' && !noteEdited) generate(true);
    const text = $('output').value;
    if (!text.trim()) { status.textContent = 'Nothing to finalise yet.'; return; }
    if (!confirm('Finalise this note? It is then locked, and any later change goes in a timed addendum.')) return;
    const now = new Date(), c = await code(text);
    $('output').value = canonical(text) + '\n\n— Finalised ' + stamp(now) + ' by ' + (val('rec-name')) + '. Check code ' + c + ' (covers everything above this line).';
    setLocked(true);
    status.textContent = 'Finalised at ' + stamp(now) + '. Check code ' + c + '. Copy it into the record now; later changes go in an addendum.';
  }

  async function addAddendum() {
    const status = $('status'), body = $('addendum').value.trim();
    if (!locked) return;
    if (!body) { status.textContent = 'Type the addendum first: what changed, and why.'; $('addendum').focus(); return; }
    const now = new Date();
    const text = canonical($('output').value) + '\n\nADDENDUM ' + stamp(now) + ', ' + author() + ':\n' + body;
    const c = await code(text);
    $('output').value = text + '\n— Addendum signed ' + stamp(now) + ' by ' + val('rec-name') + '. Check code ' + c + ' (covers everything above this line).';
    $('addendum').value = '';
    status.textContent = 'Addendum added at ' + stamp(now) + '. Check code ' + c + '.';
  }

  // Recomputes every check code in the note box. Paste a finalised note into the box (after Clear) to check it.
  async function verify(text = $('output').value) {
    const ls = text.replace(/\r\n?/g, '\n').split('\n'), results = [];
    for (let i = 0; i < ls.length; i++) {
      const m = STAMP.exec(ls[i]);
      if (m) results.push({ line: i + 1, code: m[1], ok: (await code(ls.slice(0, i).join('\n'))) === m[1] });
    }
    return results;
  }

  function clear() {
    ['rec-senior', 'rec-senior-time', 'rec-senior-advice', 'rec-safetynet-details', 'addendum'].forEach(id => { if ($(id)) $(id).value = ''; });
    if ($('rec-safetynet')) $('rec-safetynet').checked = false;
    setLocked(false);
  }

  // Load and keep the clinician's own details on this device.
  try { const saved = JSON.parse(localStorage.getItem(KEY) || '{}'); ['name', 'grade', 'reg'].forEach(k => { if (saved[k] && !$('rec-' + k).value) $('rec-' + k).value = saved[k]; }); } catch (e) { /* storage unavailable */ }
  ['name', 'grade', 'reg'].forEach(k => $('rec-' + k).addEventListener('input', () => {
    try { localStorage.setItem(KEY, JSON.stringify({ name: val('rec-name'), grade: val('rec-grade'), reg: val('rec-reg') })); } catch (e) { /* storage unavailable */ }
  }));
  if (!$('dateseen').value) $('dateseen').value = isoDate(new Date());

  $('finalise').onclick = finalise;
  $('add-addendum').onclick = addAddendum;
  $('verify').onclick = async () => {
    const r = await verify(), status = $('status');
    if (!r.length) { status.textContent = 'No check codes in the note box. Finalise a note, or paste a finalised note here (after Clear) to check it.'; return; }
    const bad = r.filter(x => !x.ok);
    status.textContent = bad.length
      ? 'Check code ' + bad.map(x => x.code).join(', ') + ' does not match: the text above it has changed since it was signed.'
      : (r.length === 1 ? 'Check code matches' : 'All ' + r.length + ' check codes match') + ': the text is unchanged since it was signed.';
  };

  window.edRecord = { lines, advice, locked: () => locked, finalise, addAddendum, verify, code, isoDate, longDate, sha256, sha256Fallback };
  window.edRecordClear = clear;
})();
