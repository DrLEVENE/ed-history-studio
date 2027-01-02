// ECG: the clinician's own reading, written as one short paragraph in Investigations.
// The form is the clinician's. The readers (ecgread.js for the print, ecgai.js for the tracing) only suggest; nothing enters the form until it is accepted.
// QTc: Fridericia, QT / cube root of RR. Prolonged at 450 ms (men) or 460 ms (women) or more; above 500 ms high risk (AHA/ACCF/HRS 2009).
(() => {
  const $ = id => document.getElementById(id), host = $('ecg');
  const SELECTS = { rhythm: ['Rhythm', ['Sinus rhythm', 'Sinus tachycardia', 'Sinus bradycardia', 'Atrial fibrillation', 'Atrial flutter', 'SVT', 'Ventricular tachycardia', 'Paced rhythm', 'Junctional rhythm', 'Other']], axis: ['Axis', ['Normal', 'Left', 'Right', 'Extreme']], old: ['Compared with an old ECG', ['Unchanged', 'New changes', 'No old ECG available']] };
  const LEADS = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'];
  const NONE = 'No acute ST or T wave changes';
  const LEADED = { ste: 'ST elevation', std: 'ST depression', twi: 'T wave inversion' };
  const FINDINGS = [['none', NONE], ['ste', LEADED.ste], ['std', LEADED.std], ['twi', LEADED.twi], ['peaked', 'Peaked T waves'], ['q', 'Pathological Q waves'], ['lbbb', 'LBBB'], ['rbbb', 'RBBB'], ['av1', 'First-degree AV block'], ['av2', 'Second-degree AV block'], ['av3', 'Complete heart block'], ['lvh', 'LVH by voltage'], ['pvc', 'Ventricular ectopics'], ['lafb', 'Left anterior fascicular block'], ['lpfb', 'Left posterior fascicular block'], ['wpw', 'Pre-excitation (WPW pattern)'], ['rvh', 'RVH'], ['pac', 'Atrial ectopics'], ['early', 'Early repolarisation pattern'], ['lowv', 'Low voltage QRS']];
  // The ten patterns of the advanced section (ecgadv.js), with their published criteria in one line. [key, name for the note, criteria, urgent]
  const PATTERNS = [['wellens', 'Wellens pattern', 'biphasic or deeply inverted T waves in V2 and V3, with little or no ST elevation and no Q waves, usually when pain-free', 1], ['dewinter', 'De Winter pattern', 'upsloping ST depression of over 1 mm at the J point in the chest leads, running into tall symmetrical T waves', 1], ['sgarbossa', 'Modified Sgarbossa criteria met', 'in LBBB or pacing, any one of: concordant ST elevation of 1 mm; concordant ST depression of 1 mm in V1 to V3; discordant ST elevation of 1 mm and at least 25% of the S wave', 1], ['hyper', 'Hyperacute T waves', 'broad, tall T waves out of proportion to the QRS in neighbouring leads; repeat the ECG in minutes', 1], ['brugada', 'Brugada type 1 pattern', 'coved ST elevation of 2 mm or more with an inverted T wave in V1 or V2', 1], ['hyperk', 'Hyperkalaemia pattern', 'tall narrow T waves, flat P waves, broad QRS or a sine wave; check potassium now', 1], ['hypok', 'Hypokalaemia pattern', 'flat T waves, U waves and ST depression; check potassium and magnesium', 0], ['peric', 'Pericarditis pattern', 'widespread concave ST elevation with PR depression, and the reverse in aVR', 0], ['rhs', 'Right heart strain pattern', 'T wave inversion in V1 to V4, with right axis, RBBB or S1Q3T3; think of pulmonary embolism', 1], ['aneur', 'Left ventricular aneurysm pattern', 'persistent ST elevation with Q waves and small T waves, unchanged from an old ECG', 0]];
  const ACUTE = ['ste', 'std', 'twi', 'peaked'];
  const group = (title, body, id) => '<div class="xr-group"' + (id ? ' id="' + id + '" hidden' : '') + '><span class="xr-title">' + title + '</span>' + body + '</div>';
  const chips = (title, list) => '<div class="quick-options" role="group" aria-label="' + title + '">' + list.map(([id, t]) => '<label><input type="checkbox" id="' + id + '"> ' + t + '</label>').join('') + '</div>';
  const select = k => group(SELECTS[k][0], '<select id="ecg-' + k + '" aria-label="' + SELECTS[k][0] + '"><option value="">Not entered</option>' + SELECTS[k][1].map(o => '<option>' + o + '</option>').join('') + '</select>');
  const num = (id, label, ph) => '<label>' + label + '<input type="number" min="0" step="any" inputmode="decimal" id="ecg-' + id + '" placeholder="' + ph + '"></label>';
  host.innerHTML = '<summary>Add an ECG</summary><p class="hint">Record your own reading. Add a photo, screenshot or PDF and the app copies the printed numbers and takes a second look at the tracing. You make the reading.</p>' +
    '<div id="ecg-pick"></div><p class="hint" id="ecg-msg" role="status"></p><div id="ecg-panel"></div><div id="ecg-tracing"></div>' +
    '<div class="fields"><label>Date of ECG<input type="date" id="ecg-date"></label><label>Time of ECG<input type="time" id="ecg-time"></label></div>' + select('rhythm') +
    '<div class="vitals-grid">' + num('rate', 'Rate (/min)', 'e.g. 88') + num('pr', 'PR (ms)', '120–200') + num('qrs', 'QRS (ms)', 'under 120') + num('qt', 'QT (ms)', 'e.g. 380') + '</div>' + select('axis') +
    group('Findings', chips('ECG findings', FINDINGS.map(([k, t]) => ['ecg-f-' + k, t]))) +
    Object.entries(LEADED).map(([k, t]) => group(t + ' in', chips(t + ' leads', LEADS.map(l => ['ecg-' + k + '-' + l, l])), 'ecg-' + k + '-leads')).join('') +
    window.edEcgAdv.html() +
    select('old') + '<label>Other ECG findings or your impression<input id="ecg-other" placeholder="e.g. pattern suggests pericarditis"></label><p class="hint xr-preview" id="ecg-line" role="status"></p><p class="hint ecg-alert" id="ecg-alert" role="status"></p>';
  window.edEcgAdv.init(PATTERNS, () => refresh());
  Object.keys(SELECTS).forEach(k => { if (typeof chipify === 'function') chipify($('ecg-' + k)); });

  const v = id => $('ecg-' + id).value.replace(/\s+/g, ' ').trim(), n = id => { const x = parseFloat(v(id)); return x > 0 ? x : null; };
  const f = k => $('ecg-f-' + k).checked, leads = k => f(k) ? LEADS.filter(l => $('ecg-' + k + '-' + l).checked) : [];
  const and = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
  const qtc = (qt, rate) => qt && rate ? Math.round(qt / Math.cbrt(60 / rate)) : null;
  const TERRITORY = { inferior: ['II', 'III', 'aVF'], lateral: ['I', 'aVL', 'V5', 'V6'], anterior: ['V1', 'V2', 'V3', 'V4'] };
  const territories = ls => Object.keys(TERRITORY).filter(t => TERRITORY[t].filter(l => ls.includes(l)).length >= 2);
  const isAdult = () => { const a = parseFloat($('age').value), u = $('ageunit').value; return a >= 0 ? u === 'years' && a >= 18 : null; };

  function line() {
    const rate = n('rate'), pr = n('pr'), qrs = n('qrs'), qt = n('qt'), c = qtc(qt, rate), other = v('other').replace(/[.;,\s]+$/, ''), rhythm = v('rhythm');
    const first = [rhythm && (rhythm === 'SVT' ? rhythm : rhythm === 'Other' ? 'rhythm as described' : rhythm.toLowerCase()), rate && 'rate ' + rate + '/min', v('axis') && (v('axis') === 'Normal' ? 'normal axis' : v('axis') === 'Extreme' ? 'extreme axis deviation' : v('axis').toLowerCase() + ' axis deviation')].filter(Boolean);
    const second = [pr && 'PR ' + pr + ' ms', qrs && 'QRS ' + qrs + ' ms', qt && 'QT ' + qt + ' ms', c && 'QTc ' + c + ' ms (Fridericia)'].filter(Boolean);
    const found = FINDINGS.filter(([k]) => f(k)).map(([k, t]) => { const ls = k in LEADED ? leads(k) : []; return t + (ls.length ? ' in ' + and(ls) : ''); });
    PATTERNS.forEach(([k]) => { if ($('ecg-p-' + k).checked) found.push(window.edEcgAdv.text(k)); }); const old = v('old');
    if (!first.length && !second.length && !found.length && !old && !other) return '';
    const low = t => /^(?:ST|T|LBBB|RBBB|LVH|RVH|Wellens|De Winter|Brugada)\b/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);
    const s = [first.join(', '), second.join(', '), found.map((t, i) => i ? low(t) : t).join('; '), old === 'Unchanged' ? 'Unchanged from the old ECG' : old === 'New changes' ? 'New changes compared with the old ECG' : old, other && other.charAt(0).toUpperCase() + other.slice(1)].filter(Boolean);
    return 'ECG' + ($('ecg-date').value ? ', ' + window.edRecord.longDate($('ecg-date').value) : '') + (v('time') ? ', ' + v('time') : '') + ': ' + s.join('. ') + '.';
  }
  // Shown on the page only, never written into the note.
  function alerts() {
    const out = [], rate = n('rate'), pr = n('pr'), qrs = n('qrs'), qt = n('qt'), c = qtc(qt, rate), adult = isAdult(), sex = $('sex').value, ste = leads('ste'), std = leads('std');
    const t = territories(ste);
    if (t.length) out.push('ST elevation in neighbouring ' + and(t) + ' leads: if this meets STEMI criteria it is time-critical. Get senior or cardiology review now.' + (t.includes('inferior') ? ' Record right-sided leads (V4R).' : ''));
    else if (f('ste') && !ste.length) out.push('Choose the leads with ST elevation.');
    if (std.filter(l => ['V1', 'V2', 'V3', 'V4'].includes(l)).length >= 2) out.push('ST depression in V1 to V4 can be a posterior infarct: record V7 to V9.');
    if (ste.includes('aVR') && std.length >= 5) out.push('ST elevation in aVR with widespread ST depression can mean left main or multivessel disease: urgent senior review.');
    if (v('rhythm') === 'Ventricular tachycardia' || f('av3')) out.push('Potentially unstable rhythm: check the patient and call for senior help now.');
    const seen = PATTERNS.filter(([k, , , u]) => u && $('ecg-p-' + k).checked).map(p => p[1]); if (seen.length) out.push(and(seen) + ': potentially time-critical. Get senior or cardiology review now.');
    if (f('peaked')) out.push('Peaked T waves: check the potassium urgently.');
    if (adult === false && (pr || qrs || qt || rate)) out.push('Child: rate and intervals must be judged against age-specific ranges, so none are flagged here.');
    else {
      if (pr > 200 && !f('av1')) out.push('PR over 200 ms: prolonged.');
      if (qrs >= 120) out.push('QRS 120 ms or more: broad' + (c ? ', which also lengthens the QTc.' : '.'));
      if (c > 500) out.push('QTc ' + c + ' ms is over 500: high risk of torsades. Check potassium, magnesium and calcium, and review QT-prolonging drugs.');
      else if (c && (sex === 'Male' ? c >= 450 : sex === 'Female' ? c >= 460 : c >= 450)) out.push('QTc ' + c + ' ms: ' + (sex ? 'prolonged for a ' + sex.toLowerCase() + ' patient' : 'prolonged for a man; for a woman the limit is 460') + '.');
    }
    if (qt && !rate) out.push('Enter the rate to work out the QTc.');
    if ((qt && (qt < 200 || qt > 800)) || (pr && (pr < 60 || pr > 600)) || (qrs && (qrs < 40 || qrs > 300)) || (rate && (rate < 15 || rate > 350))) out.push('One of the numbers looks unlikely. Check it is in milliseconds (380, not 0.38 or 38).');
    return out;
  }
  function refresh() {
    Object.keys(LEADED).forEach(k => { $('ecg-' + k + '-leads').hidden = !f(k); });
    const l = line(), a = alerts();
    $('ecg-line').textContent = l ? 'In the note: ' + l : ''; $('ecg-alert').textContent = a.join(' '); $('ecg-alert').hidden = !a.length;
    if (l) host.open = true;
  }
  host.addEventListener('change', e => {
    if (e.target.id === 'ecg-f-none' && e.target.checked) ACUTE.forEach(k => { $('ecg-f-' + k).checked = false; });
    else if (ACUTE.some(k => e.target.id === 'ecg-f-' + k) && e.target.checked) $('ecg-f-none').checked = false;
  });
  ['input', 'change'].forEach(t => { host.addEventListener(t, refresh); ['age', 'ageunit', 'sex'].forEach(id => $(id).addEventListener(t, refresh)); });
  // ---------- Printed numbers from a photo ----------
  const panel = $('ecg-panel'), msg = $('ecg-msg'); let stop = null;
  const pick = window.edView.picker({ id: 'ecg', accept: 'image/*,application/pdf,.pdf', upload: 'Read an ECG photo', onerror: t => { msg.textContent = t; }, onfile: async b => { msg.textContent = ''; try { fromPhoto(await asPicture(b)); } catch (e) { msg.textContent = e.message || 'This file could not be opened.'; } } });
  $('ecg-pick').append(pick.el, ...pick.inputs);
  async function asPicture(b) { if (!await window.edLabs.isPdf(b)) return b; const c = await window.edLabs.pdfPage(b); return new Promise((ok, no) => c.toBlob(x => x ? ok(x) : no(new Error('This PDF could not be drawn.')), 'image/png')); }
  const axisName = d => d >= -30 && d <= 90 ? 'Normal' : d < -30 && d >= -90 ? 'Left' : d > 90 && d <= 180 ? 'Right' : 'Extreme';
  const closePanel = () => { if (stop) { stop.abort(); stop = null; } panel.replaceChildren(); $('ecg-photo').disabled = false; };
  const button = (t, cls, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (cls) b.className = cls; b.onclick = fn; return b; };
  const say = (t, cls) => { const p = document.createElement('p'); p.className = cls || 'hint'; p.textContent = t; return p; };
  async function fromPhoto(blob) {
    closePanel(); msg.textContent = ''; $('ecg-photo').disabled = true;
    const me = stop = new AbortController(), status = say('Preparing the text reader on this device…'); status.id = 'ecg-status'; status.setAttribute('role', 'status');
    const row = document.createElement('div'); row.className = 'actions'; row.append(button('Cancel', 'secondary', closePanel)); panel.append(status, row);
    let r; try { r = await window.edEcgRead.read(blob, t => { status.textContent = t; }, me.signal); }
    catch (e) { if (me.signal.aborted) return; closePanel(); msg.textContent = e.message || 'The photo could not be read.'; return; }
    if (me.signal.aborted) return;
    stop = null; review(r); tracing(blob, r);
  }
  function review(r) {
    panel.replaceChildren(); $('ecg-photo').disabled = false;
    const got = r ? r.values : {}, FIELDS = [['date', 'Date', ''], ['time', 'Time', ''], ['rate', 'Rate', '/min'], ['pr', 'PR', 'ms'], ['qrs', 'QRS', 'ms'], ['qt', 'QT', 'ms'], ['axis', 'Axis', '°']];
    if (!FIELDS.some(([k]) => got[k] != null)) { msg.textContent = 'The printed numbers could not be read. Take the photo closer, so the top strip with the numbers fills the screen, in good light and without glare. Or type them in.'; return; }
    if (r.picture) { const im = document.createElement('img'); im.className = 'ecg-strip'; im.alt = 'The printed numbers in the photo, to compare'; im.src = r.picture.toDataURL('image/png'); panel.append(im); }
    const st = say('Compare each number with the strip above. Only ticked values are filled.'); st.id = 'ecg-status'; panel.append(st);
    const list = document.createElement('div'); list.className = 'photo-list';
    FIELDS.forEach(([k, name, unit]) => {
      const v = got[k]; if (v == null) return;
      const row = document.createElement('div'), lab = document.createElement('label'), cb = document.createElement('input'), inp = document.createElement('input'), u = document.createElement('span');
      row.className = 'photo-row'; lab.className = 'photo-check'; cb.type = 'checkbox'; cb.checked = !!r.sure[k]; cb.dataset.k = k; lab.append(cb, name);
      inp.type = k === 'date' || k === 'time' ? k : 'number'; inp.value = v; inp.setAttribute('aria-label', name + ' read from the photo'); inp.oninput = () => { cb.checked = inp.value !== ''; };
      u.className = 'photo-unit'; u.textContent = unit; row.append(lab, inp, u);
      const notes = []; if (!r.sure[k]) notes.push('unclear in the photo: check it, then tick'); if (k === 'rate' && got.rateFromRR) notes.push('worked out from the printed RR');
      if (k === 'date' && v !== window.edRecord.isoDate(new Date())) notes.push('not today: make sure this is the right ECG');
      if (k === 'axis') notes.push('recorded as ' + (axisName(Number(v)) === 'Normal' ? 'normal' : axisName(Number(v)).toLowerCase() + ' axis'));
      if (notes.length) { const s = document.createElement('span'); s.className = 'photo-note'; s.textContent = notes.join('; '); row.append(s); }
      list.append(row);
    });
    panel.append(list);
    const miss = FIELDS.filter(([k]) => got[k] == null && !(k === 'pr' && got.prNone)).map(f => f[1]);
    if (got.prNone) panel.append(say('The machine printed no PR interval (*).'));
    if (miss.length) panel.append(say('Not read, enter by hand: ' + miss.join(', ') + '.'));
    if (r.says.length) panel.append(say('The machine also printed: ' + r.says.join('; ') + '. This is not copied. Machines get rhythm and infarct calls wrong, so choose the rhythm and findings from the tracing yourself.'));
    if (r.says.some(x => x === 'Acute MI' || x === 'ST elevation')) panel.append(say('The machine has raised a possible acute infarct. Look at the tracing now and get it reviewed.', 'hint ecg-alert'));
    const acts = document.createElement('div'); acts.className = 'actions';
    const fill = button('Fill the ECG', '', () => {
      list.querySelectorAll('.photo-row').forEach(row => { const cb = row.querySelector('input[type=checkbox]'), val = row.querySelector('input:not([type=checkbox])').value; if (!cb.checked || val === '') return;
        const el = $('ecg-' + cb.dataset.k); el.value = cb.dataset.k === 'axis' ? axisName(Number(val)) : val; ['input', 'change'].forEach(t => el.dispatchEvent(new Event(t, { bubbles: true }))); });
      closePanel(); msg.textContent = 'Filled from the photo, which has been discarded. Now add the rhythm and findings.';
    }); fill.id = 'ecg-fill'; acts.append(fill, button('Discard', 'secondary', closePanel)); panel.append(acts);
  }
  // ---------- Second look at the tracing (experimental) ----------
  const tbox = $('ecg-tracing'); let tstop = null, views = [], now = null, got = {};
  const shut = () => { views.forEach(w => w.close()); views = []; };
  const closeTracing = () => { if (tstop) { tstop.abort(); tstop = null; } shut(); if (now && now.a) { now.a.canvas.width = now.a.canvas.height = 1; now.a.trace = now.a.raw = null; } now = null; window.edEcgAdv.off(); tbox.replaceChildren(); };
  const fire = el => ['input', 'change'].forEach(t => el.dispatchEvent(new Event(t, { bubbles: true })));
  const tick = (id, on = true) => { const e = $(id); if (e.checked !== on) { e.checked = on; fire(e); } };
  const FORM = { rhythm: v => { $('ecg-rhythm').value = v; fire($('ecg-rhythm')); }, finding: k => tick('ecg-f-' + k), leads: (k, ls) => { tick('ecg-f-' + k); LEADS.forEach(l => tick('ecg-' + k + '-' + l, ls.includes(l))); }, other: v => { const o = $('ecg-other'); if (!o.value.includes(v)) { o.value = (o.value ? o.value.replace(/[.;\s]+$/, '') + '; ' : '') + v; fire(o); } } };
  const options = r => { const g = r ? r.values : {}; return { deg: r ? r.turned : null, qrs: g.qrs, pr: g.pr, rate: g.rate, axis: g.axis, says: r ? r.says : [], sex: $('sex').value, age: $('ageunit').value === 'years' ? parseFloat($('age').value) || null : 1 }; };
  async function tracing(blob, r) {
    closeTracing(); const me = tstop = new AbortController(), st = say('Starting a second look at the tracing…'); st.id = 'ecg-trace-status'; st.setAttribute('role', 'status'); tbox.append(st);
    got = r ? r.values : {}; const opt = Object.assign(options(r), { signal: me.signal, progress: t => { st.textContent = t; } });
    let a; try { a = await window.edEcgAI.analyse(blob, opt); } catch (e) { if (me.signal.aborted) return; st.textContent = 'The tracing could not be read: ' + (e.message || e); return; }
    if (me.signal.aborted) return; tstop = null; now = { a, opt }; showTracing(a, opt);
  }
  let pic = null; function viewer(a, title, h) { const P = window.edEcgAI.picture(a), w = window.edView.make(P.canvas, { title, layers: P.layers, scale: P.scale, height: h }); views.push(w); if (!h) { pic = { P, w }; } return w.el; }
  function showTracing(a, opt) {
    shut(); tbox.replaceChildren(); const title = document.createElement('h3'); title.className = 'ecg-t'; title.textContent = 'Second look at the tracing (experimental)'; tbox.append(title);
    const fin = (...more) => { const d = document.createElement('div'); d.className = 'actions ecg-end'; d.append(...more, button('Clear image', 'secondary', closeTracing)); tbox.append(d); };
    window.edEcgAdv.off();
    if (!a || a.none) { tbox.append(say('The rows of the tracing could not be found. Lay the paper flat, keep the whole sheet in the picture and photograph the paper itself, not a screen. This is not a normal result.', 'hint ecg-alert')); if (a) tbox.append(paper(a, opt)); return fin(); }
    tbox.append(viewer(a, 'Your ECG'), say('Coloured lines show what was followed, drawn just below your tracing. If they do not match it, ignore everything here. Hide annotations shows the original.')); const V = window.edEcgAI.verdict(a, opt); tbox.append(paper(a, opt));
    if (V.bad) { tbox.append(say(V.bad, 'hint ecg-alert')); return fin(); }
    if (!V.cal.ok) { tbox.append(say((V.cal.odd ? 'The calibration pulse measures about ' + V.cal.odd + ' mm instead of ' + a.gain + ', so the voltage scale may not be standard. ' : 'The printed scale could not be checked from this photo. ') + 'Look at the edge of the paper: does it say ' + a.speed + ' mm/s and ' + a.gain + ' mm/mV? If not, choose the right settings above.', 'hint ecg-alert'));
      const d = document.createElement('div'); d.className = 'actions'; const y = button('Yes, ' + a.speed + ' mm/s and ' + a.gain + ' mm/mV', '', () => { opt.confirmed = true; showTracing(a, opt); }); y.id = 'ecg-cal'; d.append(y, button('No, or I cannot tell', 'secondary', () => { d.remove(); tbox.insertBefore(say('Then nothing is measured from this tracing. Read it yourself, or take a photo that shows the calibration mark.'), tbox.querySelector('.ecg-end')); })); tbox.append(d); return fin(); }
    window.edEcgAdv.update(a, opt, pic.w, pic.P); const hot = Object.values(window.edEcgAdv.results() || {}).filter(r => /red|amber/.test(r.status)).sort((x, y) => (x.status === 'red' ? 0 : 1) - (y.status === 'red' ? 0 : 1));
    tbox.append(say(V.measured)); const list = document.createElement('div'); list.className = 'ecg-flags'; const LABEL = { red: 'Potentially critical', orange: 'Significant', yellow: 'Uncertain' };
    const add = button('Add accepted findings to the note', '', () => { V.flags.filter(f => f.state === 'yes' && !f.done).forEach(f => { f.agree(FORM); f.done = true; }); paint(); added.textContent = 'Added. Check the line under the form, and edit anything there.'; }), added = say(''); add.id = 'ecg-add'; added.setAttribute('role', 'status');
    const paint = () => { list.querySelectorAll('.ecg-flag').forEach((row, i) => { const f = V.flags[i]; row.querySelectorAll('button').forEach(b => { b.setAttribute('aria-pressed', String(f.state === b.dataset.v)); b.disabled = !!f.done; }); const n = row.querySelector('.ecg-done'); if (n) n.hidden = !f.done; }); add.disabled = !V.flags.some(f => f.state === 'yes' && !f.done); };
    V.flags.forEach(f => { const row = document.createElement('div'); row.className = 'ecg-flag ' + f.color + ' ' + f.level; const t = document.createElement('div'), b = document.createElement('strong'), s = document.createElement('span'); b.textContent = LABEL[f.color] + ': ' + (f.level === 'strong' ? '' : 'possible ') + f.title; s.textContent = f.text; t.append(b, s); row.append(t);
      if (f.agree) { const g = document.createElement('div'); g.className = 'xrr-ar'; [['yes', 'Accept'], ['no', 'Reject']].forEach(([v, n]) => { const y = button(n, 'secondary', () => { f.state = f.state === v ? '' : v; added.textContent = ''; paint(); }); y.dataset.v = v; g.append(y); }); const d = say('In the note'); d.className = 'hint ecg-done'; d.hidden = true; row.append(g, d); } list.append(row); });
    if (!V.flags.length) list.append(say('Nothing was flagged. That does not mean the ECG is normal.')); tbox.append(list);
    if (V.flags.some(f => f.agree)) { const d = document.createElement('div'); d.className = 'actions'; d.append(add, button('Edit by hand', 'secondary', () => { $('ecg-rhythm').closest('.xr-group').scrollIntoView({ block: 'start', behavior: 'smooth' }); })); tbox.append(d, added); paint(); }
    if (window.edEcgAdv.results()) { const d = document.createElement('div'); d.className = 'actions'; d.id = 'ecg-to-adv'; d.append(button(hot.length ? 'See advanced patterns: ' + hot.map(r => r.name + (r.status === 'red' ? ' (high risk)' : ' (possible)')).slice(0, 2).join(', ') + (hot.length > 2 ? ' and ' + (hot.length - 2) + ' more' : '') : 'Advanced patterns: none of the ten found', hot.length ? '' : 'secondary', () => { const p = $('ecg-patterns'); p.open = true; p.scrollIntoView({ block: 'start', behavior: 'smooth' }); })); tbox.append(d); }
    if (V.report.est) tbox.append(numbers(V.report.est));
    const rep = document.createElement('details'); rep.className = 'add-inv'; rep.id = 'ecg-report'; const rs = document.createElement('summary'); rs.textContent = 'Full preliminary report'; const dl = document.createElement('dl'); dl.className = 'ecg-dl'; V.report.rows.forEach(([k, t]) => { const a1 = document.createElement('dt'), b1 = document.createElement('dd'); a1.textContent = k; b1.textContent = t; dl.append(a1, b1); }); rep.append(rs, dl); tbox.append(rep);
    const cmp = document.createElement('div'); cmp.id = 'ecg-compare'; const how = say(''), link = document.createElement('a'); link.href = 'validation.html'; link.target = '_blank'; link.textContent = 'See how accurate it is, finding by finding'; const tally = document.createElement('a'); tally.href = 'review.html'; tally.target = '_blank'; tally.textContent = 'Check it against your own readings'; how.append(link, document.createElement('br'), tally); tbox.append(cmp, say(V.limits), how);
    const old = document.createElement('input'); old.type = 'file'; old.accept = 'image/*,application/pdf,.pdf'; old.hidden = true; old.id = 'ecg-oldfile'; old.onchange = async () => { const f = old.files[0]; if (!f) return; let b; try { b = await asPicture(await window.edOCR.hold(f)); } catch (e) { cmp.replaceChildren(say(e.message)); return; } old.value = ''; compare(b, a, V, opt, cmp); }; tbox.append(old);
    fin(button('Compare previous ECG', 'secondary', () => old.click()));
  }
  // What sheet it is: found by the app, changed by the clinician. Speed is never guessed.
  function paper(a, opt) {
    const d = document.createElement('details'), sm = document.createElement('summary'), box = document.createElement('div'), S = { sheet: [['3x4+1', '3 x 4 with a rhythm strip'], ['3x4', '3 x 4, no strip'], ['6x2', '6 x 2'], ['6x2+1', '6 x 2 with a rhythm strip'], ['12x1', '12 x 1']], speed: [['25', '25 mm/s'], ['50', '50 mm/s']], gain: [['10', '10 mm/mV'], ['5', '5 mm/mV'], ['20', '20 mm/mV']] }, NAME = { sheet: 'Sheet', speed: 'Paper speed', gain: 'Gain' }, val = { sheet: a.sheet || '3x4+1', speed: String(opt.speed || 25), gain: String(opt.gain || 10) };
    d.className = 'add-inv'; d.id = 'ecg-paper'; sm.textContent = a.none ? 'Choose the sheet and try again' : 'Paper: ' + S.sheet.find(s => s[0] === val.sheet)[1] + ', ' + val.speed + ' mm/s, ' + val.gain + ' mm/mV. Wrong?'; box.className = 'fields'; d.open = !!a.none;
    Object.keys(S).forEach(k => { const l = document.createElement('label'), s = document.createElement('select'); l.textContent = NAME[k]; s.id = 'ecg-paper-' + k; S[k].forEach(([v, t]) => { const o = document.createElement('option'); o.value = v; o.textContent = t; s.append(o); }); s.value = val[k]; l.append(s); box.append(l); }); const act = document.createElement('div'), st = say(''); act.className = 'actions'; st.setAttribute('role', 'status');
    const go = button('Read again with these settings', 'secondary', async () => { go.disabled = true; st.textContent = 'Reading again…'; Object.assign(opt, { sheet: $('ecg-paper-sheet').value, speed: +$('ecg-paper-speed').value, gain: +$('ecg-paper-gain').value, confirmed: true }); let b; try { b = await window.edEcgAI.again(a, opt); } catch (e) { st.textContent = e.message; go.disabled = false; return; } if (!now || now.a !== a) return; now = { a: b, opt }; showTracing(b, opt); }); go.id = 'ecg-paper-go'; act.append(go); d.append(sm, box, act, st); return d;
  }
  // Printed, measured by the app, and yours (the form): three separate columns. "Use" copies the app's estimate into your form.
  function numbers(est) {
    const box = document.createElement('details'); box.className = 'add-inv'; box.id = 'ecg-numbers'; const sm = document.createElement('summary'); sm.textContent = 'Printed and measured intervals'; const t = document.createElement('table'); t.className = 'ecg-tested'; t.innerHTML = '<thead><tr><th>Value</th><th>Printed</th><th>App</th><th>Yours</th></tr></thead>'; const b = document.createElement('tbody'), cell = x => { const d = document.createElement('td'); d.textContent = x; return d; };
    [['rate', 'Rate', '/min'], ['pr', 'PR', 'ms'], ['qrs', 'QRS', 'ms'], ['qt', 'QT', 'ms'], ['axis', 'Axis', '°']].forEach(([k, n, u]) => { const tr = document.createElement('tr'), last = document.createElement('td'); tr.append(cell(n + ' (' + u.replace('/', 'per ') + ')'), cell(got[k] != null ? got[k] : '–'), cell(est[k] != null ? est[k] : '–')); if (est[k] != null) { const y = button('Use app value', 'secondary', () => { const e = $('ecg-' + k); e.value = k === 'axis' ? axisName(est.axis) : est[k]; fire(e); y.textContent = 'Filled'; }); last.append(y); } tr.append(last); b.append(tr); });
    t.append(b); box.append(sm, say('App values are estimates from the picture. Where the machine printed a number, that is usually the better one. Measure with the callipers if they disagree.'), t); return box;
  }
  async function compare(blob, a, V, opt, out) {
    out.replaceChildren(); const st = say('Reading the previous ECG…'); st.setAttribute('role', 'status'); out.append(st); let o; try { o = await window.edEcgAI.analyse(blob, { sex: opt.sex, age: opt.age, progress: t => { st.textContent = t; } }); } catch (e) { st.textContent = 'The previous ECG could not be read: ' + (e.message || e); return; }
    if (!now || now.a !== a) return; out.replaceChildren(); const h = document.createElement('h3'); h.className = 'ecg-t'; h.textContent = 'Previous ECG'; out.append(h); if (!o || o.none) { out.append(say('The tracing on the previous ECG could not be found.')); return; } out.append(viewer(o, 'Previous ECG', 260));
    const W = window.edEcgAI.verdict(o, { sex: opt.sex, age: opt.age, confirmed: true }); if (W.bad) { out.append(say(W.bad, 'hint ecg-alert')); return; }
    const d = [], dr = Math.round(a.rate - o.rate); if (Math.abs(dr) >= 10) d.push('Rate ' + Math.abs(dr) + '/min ' + (dr > 0 ? 'faster' : 'slower') + ' now.'); LEADS.forEach(l => { const x = a.st[l], y = o.st[l]; if (x && y && Math.abs(x.st - y.st) >= 0.1) d.push('ST in ' + l + ' ' + Math.abs((x.st - y.st) * 10).toFixed(1) + ' mm ' + (x.st > y.st ? 'higher' : 'lower') + ' now.'); }); const key = f => f.key, was = W.flags.map(key), is = V.flags.map(key), nw = V.flags.filter(f => !was.includes(f.key)).map(f => f.title), gone = W.flags.filter(f => !is.includes(f.key)).map(f => f.title); if (nw.length) d.push('Flagged now but not before: ' + nw.join('; ') + '.'); if (gone.length) d.push('Flagged before but not now: ' + gone.join('; ') + '.');
    window.edEcgAdv.previous(o); out.append(say(d.length ? d.join(' ') : 'No difference was measured. Compare them by eye as well.'), say('This assumes the previous ECG was also printed at 25 mm/s and 10 mm/mV. Record your own comparison in the form below.'));
  }

  function clear() {
    closePanel(); closeTracing(); window.edEcgAdv.clear(); msg.textContent = '';
    host.querySelectorAll('input,select').forEach(e => { if (e.type === 'file') return; if (e.type === 'checkbox') e.checked = false; else e.value = ''; });
    host.querySelectorAll('select').forEach(e => { if (e.syncButtons) e.syncButtons(); });
    $('ecg-date').value = window.edRecord.isoDate(new Date()); refresh(); host.open = false;
  }
  window.edEcgLines = () => { const l = line(); return l ? [l] : []; };
  window.edEcg = { qtc, alerts, axisName, showTracing: (a, o) => { closeTracing(); now = { a, opt: o }; showTracing(a, o); } };
  window.edEcgClear = clear;
  clear();
})();
