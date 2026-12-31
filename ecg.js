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
  host.innerHTML = '<summary>Add an ECG</summary><p class="hint">Record your own reading. The app does not read ECG pictures; it works out the QTc and points out findings that need attention.</p>' +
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
  function clear() {
    host.querySelectorAll('input,select').forEach(e => { if (e.type === 'checkbox') e.checked = false; else e.value = ''; });
    host.querySelectorAll('select').forEach(e => { if (e.syncButtons) e.syncButtons(); });
    $('ecg-date').value = window.edRecord.isoDate(new Date()); refresh(); host.open = false;
  }
  window.edEcgLines = () => { const l = line(); return l ? [l] : []; };
  window.edEcg = { qtc, alerts };
  window.edEcgClear = clear;
  clear();
})();
