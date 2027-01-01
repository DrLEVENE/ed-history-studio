// ECG: the clinician's own reading, written as one short paragraph in Investigations.
// Nothing here looks at an ECG picture. The app only does the arithmetic (QTc) and points out combinations that need attention.
// QTc: Fridericia, QT / cube root of RR. Prolonged at 450 ms (men) or 460 ms (women) or more; above 500 ms high risk (AHA/ACCF/HRS 2009).
(() => {
  const $ = id => document.getElementById(id), host = $('ecg');
  const SELECTS = { rhythm: ['Rhythm', ['Sinus rhythm', 'Sinus tachycardia', 'Sinus bradycardia', 'Atrial fibrillation', 'Atrial flutter', 'SVT', 'Ventricular tachycardia', 'Paced rhythm', 'Junctional rhythm', 'Other']], axis: ['Axis', ['Normal', 'Left', 'Right', 'Extreme']], old: ['Compared with an old ECG', ['Unchanged', 'New changes', 'No old ECG available']] };
  const LEADS = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'];
  const NONE = 'No acute ST or T wave changes';
  const LEADED = { ste: 'ST elevation', std: 'ST depression', twi: 'T wave inversion' };
  const FINDINGS = [['none', NONE], ['ste', LEADED.ste], ['std', LEADED.std], ['twi', LEADED.twi], ['peaked', 'Peaked T waves'], ['q', 'Pathological Q waves'], ['lbbb', 'LBBB'], ['rbbb', 'RBBB'], ['av1', 'First-degree AV block'], ['av2', 'Second-degree AV block'], ['av3', 'Complete heart block'], ['lvh', 'LVH by voltage'], ['pvc', 'Ventricular ectopics']];
  const ACUTE = ['ste', 'std', 'twi', 'peaked'];
  const group = (title, body, id) => '<div class="xr-group"' + (id ? ' id="' + id + '" hidden' : '') + '><span class="xr-title">' + title + '</span>' + body + '</div>';
  const chips = (title, list) => '<div class="quick-options" role="group" aria-label="' + title + '">' + list.map(([id, t]) => '<label><input type="checkbox" id="' + id + '"> ' + t + '</label>').join('') + '</div>';
  const select = k => group(SELECTS[k][0], '<select id="ecg-' + k + '" aria-label="' + SELECTS[k][0] + '"><option value="">Not entered</option>' + SELECTS[k][1].map(o => '<option>' + o + '</option>').join('') + '</select>');
  const num = (id, label, ph) => '<label>' + label + '<input type="number" min="0" step="any" inputmode="decimal" id="ecg-' + id + '" placeholder="' + ph + '"></label>';
  host.innerHTML = '<summary>Add an ECG</summary><p class="hint">Record your own reading. The app can copy the printed numbers from a photo and take a second look at the tracing. You make the reading.</p>' +
    '<div class="actions reader-actions"><button type="button" class="secondary" id="ecg-photo">Read an ECG photo</button></div><input type="file" id="ecg-file" accept="image/*" hidden><p class="hint" id="ecg-msg" role="status"></p><div id="ecg-panel"></div><div id="ecg-tracing"></div>' +
    '<div class="fields"><label>Date of ECG<input type="date" id="ecg-date"></label><label>Time of ECG<input type="time" id="ecg-time"></label></div>' + select('rhythm') +
    '<div class="vitals-grid">' + num('rate', 'Rate (/min)', 'e.g. 88') + num('pr', 'PR (ms)', '120–200') + num('qrs', 'QRS (ms)', 'under 120') + num('qt', 'QT (ms)', 'e.g. 380') + '</div>' + select('axis') +
    group('Findings', chips('ECG findings', FINDINGS.map(([k, t]) => ['ecg-f-' + k, t]))) +
    Object.entries(LEADED).map(([k, t]) => group(t + ' in', chips(t + ' leads', LEADS.map(l => ['ecg-' + k + '-' + l, l])), 'ecg-' + k + '-leads')).join('') +
    select('old') + '<label>Other ECG findings or your impression<input id="ecg-other" placeholder="e.g. pattern suggests pericarditis"></label><p class="hint xr-preview" id="ecg-line" role="status"></p><p class="hint ecg-alert" id="ecg-alert" role="status"></p>';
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
    const old = v('old');
    if (!first.length && !second.length && !found.length && !old && !other) return '';
    const low = t => /^(?:ST|T|LBBB|RBBB|LVH)\b/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);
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
  const panel = $('ecg-panel'), msg = $('ecg-msg'), file = $('ecg-file'); let stop = null;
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
  const tbox = $('ecg-tracing'); let tstop = null;
  const closeTracing = () => { if (tstop) { tstop.abort(); tstop = null; } tbox.replaceChildren(); };
  const fire = el => ['input', 'change'].forEach(t => el.dispatchEvent(new Event(t, { bubbles: true })));
  const tick = (id, on = true) => { const e = $(id); if (e.checked !== on) { e.checked = on; fire(e); } };
  async function tracing(blob, r) {
    closeTracing(); const me = tstop = new AbortController(), st = say('Starting a second look at the tracing…'); st.id = 'ecg-trace-status'; st.setAttribute('role', 'status'); tbox.append(st);
    const got = r ? r.values : {}, opt = { deg: r ? r.turned : null, qrs: got.qrs, rate: got.rate, says: r ? r.says : [], sex: $('sex').value, age: $('ageunit').value === 'years' ? parseFloat($('age').value) || null : 1, signal: me.signal, progress: t => { st.textContent = t; } };
    let a; try { a = await window.edEcgAI.analyse(blob, opt); } catch (e) { if (me.signal.aborted) return; st.textContent = 'The tracing could not be read: ' + (e.message || e); return; }
    if (me.signal.aborted) return; tstop = null; showTracing(a, opt);
  }
  function showTracing(a, opt) {
    tbox.replaceChildren(); const title = document.createElement('h3'); title.className = 'ecg-t'; title.textContent = 'Second look at the tracing (experimental)'; tbox.append(title);
    const fin = () => { const d = document.createElement('div'); d.className = 'actions'; d.append(button('Close', 'secondary', closeTracing)); tbox.append(d); };
    if (!a) { tbox.append(say('The four rows of the tracing could not be found. Lay the paper flat, keep the whole sheet in the picture and photograph the paper itself, not a screen.')); return fin(); }
    const roll = document.createElement('div'); roll.className = 'ecg-roll'; roll.tabIndex = 0; roll.setAttribute('role', 'region'); roll.setAttribute('aria-label', 'Tracing, scrolls sideways'); roll.append(window.edEcgAI.picture(a)); tbox.append(roll); const V = window.edEcgAI.verdict(a, opt);
    tbox.append(say('Coloured lines show what was followed, drawn just below your tracing (swipe sideways to see it all). If they do not match it, ignore everything here.'));
    if (V.bad) { tbox.append(say(V.bad, 'hint ecg-alert')); return fin(); }
    tbox.append(say(V.measured));
    const list = document.createElement('div'); list.className = 'ecg-flags';
    V.flags.forEach(f => { const row = document.createElement('div'); row.className = 'ecg-flag ' + f.level; const t = document.createElement('div'), b = document.createElement('strong'), s = document.createElement('span'); b.textContent = (f.level === 'strong' ? 'Flag: ' : 'Possible: ') + f.title; s.textContent = f.text; t.append(b, s); row.append(t);
      if (f.agree) { const y = button('I agree, add it', 'secondary', () => { f.agree(({ rhythm: v => { $('ecg-rhythm').value = v; fire($('ecg-rhythm')); }, finding: k => tick('ecg-f-' + k), leads: (k, ls) => { tick('ecg-f-' + k); LEADS.forEach(l => tick('ecg-' + k + '-' + l, ls.includes(l))); }, other: v => { const o = $('ecg-other'); if (!o.value.includes(v)) { o.value = (o.value ? o.value.replace(/[.;\s]+$/, '') + '; ' : '') + v; fire(o); } } })); y.textContent = 'Added'; y.disabled = true; }); row.append(y); } list.append(row); });
    if (!V.flags.length) list.append(say('Nothing was flagged. That does not mean the ECG is normal.'));
    const how = document.createElement('details'); how.className = 'add-inv'; const sm = document.createElement('summary'); sm.textContent = 'How good is it?'; const tb = document.createElement('table'); tb.className = 'ecg-tested'; tb.innerHTML = '<thead><tr><th>Finding</th><th>Caught</th><th>Wrongly flagged</th></tr></thead><tbody>' + window.edEcgAI.TESTED.map(([n, a1, b1]) => '<tr><td>' + n + '</td><td>' + a1 + '%</td><td>' + (100 - b1) + '%</td></tr>').join('') + '</tbody>';
    how.append(sm, say('Tested on 770 simulated photos of ECGs it had never seen, labelled by cardiologists (PTB-XL, Germany). Real photos will do worse. Acute STEMI was not tested separately. ST levels were within 1 mm in about 9 of 10 leads.'), tb);
    tbox.append(list, say(V.limits), how); fin();
  }

  $('ecg-photo').onclick = () => { msg.textContent = ''; file.click(); };
  file.onchange = async () => { const f = file.files[0]; if (!f) return; let b; try { b = await window.edOCR.hold(f); } catch (e) { msg.textContent = e.message; file.value = ''; return; } file.value = ''; fromPhoto(b); };

  function clear() {
    closePanel(); closeTracing(); msg.textContent = '';
    host.querySelectorAll('input,select').forEach(e => { if (e.type === 'file') return; if (e.type === 'checkbox') e.checked = false; else e.value = ''; });
    host.querySelectorAll('select').forEach(e => { if (e.syncButtons) e.syncButtons(); });
    $('ecg-date').value = window.edRecord.isoDate(new Date()); refresh(); host.open = false;
  }
  window.edEcgLines = () => { const l = line(); return l ? [l] : []; };
  window.edEcg = { qtc, alerts, axisName };
  window.edEcgClear = clear;
  clear();
})();
