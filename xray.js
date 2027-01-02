// X-rays: one line each in Investigations: number, date, hospital, films and (if entered) findings.
// "X-ray no. 4521, 31 December 2026, May Pen Hospital: trauma series; right wrist and hand. Findings: …"
(() => {
  const $ = id => document.getElementById(id), host = $('xrays'), HOSPITAL = 'May Pen Hospital';
  const FILMS = ['Trauma series', 'Chest', 'C-spine', 'Thoracic spine', 'Lumbar spine', 'Pelvis', 'Abdomen', 'Skull / face', 'Soft-tissue neck'];
  const LIMBS = ['Clavicle', 'Shoulder', 'Humerus', 'Elbow', 'Forearm', 'Wrist', 'Hand', 'Hip', 'Femur', 'Knee', 'Tibia / fibula', 'Ankle', 'Foot'];
  const slug = s => s.toLowerCase().replace(/[^a-z]+/g, '-');
  const today = () => window.edRecord.isoDate(new Date());
  const val = id => $(id).value.replace(/\s+/g, ' ').trim();
  const bare = s => s.replace(/[.;,\s]+$/, '');
  const and = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
  const chips = (n, title, names, key) => '<div class="xr-group"><span class="xr-title">' + title + '</span><div class="quick-options" role="group" aria-label="' + title + '">' +
    names.map(x => '<label><input type="checkbox" id="xr' + n + '-' + key + '-' + slug(x) + '"> ' + x + '</label>').join('') + '</div></div>';
  const row = n => '<div class="fields"><label>X-ray number<input id="xr' + n + '-no" autocomplete="off" placeholder="e.g. 4521"></label><label>Date of X-ray<input type="date" id="xr' + n + '-date"></label><label class="wide">Hospital<input id="xr' + n + '-hosp"></label></div>' +
    chips(n, 'Films', FILMS, 'f') + chips(n, 'Extremities', LIMBS, 'l') + chips(n, 'Side of the extremity', ['Right', 'Left'], 's') +
    '<div class="fields"><label>Other films or views<input id="xr' + n + '-other" placeholder="e.g. scaphoid views"></label><label>Findings (optional)<input id="xr' + n + '-find" placeholder="e.g. no fracture seen; formal report awaited"></label></div><p class="hint xr-preview" id="xr' + n + '-line" role="status"></p>';
  host.innerHTML = row(1) + '<details id="xr-second"><summary>Second X-ray (e.g. after reduction, or from another hospital)</summary>' + row(2) + '</details>';

  const on = (n, key, names) => names.filter(x => $('xr' + n + '-' + key + '-' + slug(x)).checked);
  function line(n) {
    const no = bare(val('xr' + n + '-no')).replace(/^(?:x-?ray\s*)?(?:no\.?|number|#)\s*/i, ''), films = on(n, 'f', FILMS), limbs = on(n, 'l', LIMBS), side = on(n, 's', ['Right', 'Left']);
    const other = bare(val('xr' + n + '-other')), find = bare(val('xr' + n + '-find'));
    if (!no && !films.length && !limbs.length && !other && !find) return '';
    const what = [];
    if (films.length) what.push(films.map(f => f === 'C-spine' ? f : f.toLowerCase()).join(', '));
    if (limbs.length) what.push((side.length ? side.join(' and ').toLowerCase() + ' ' : '') + and(limbs.map(l => l.toLowerCase())));
    if (other) what.push(other);
    const head = ['X-ray' + (no ? ' no. ' + no : ''), $('xr' + n + '-date').value && window.edRecord.longDate($('xr' + n + '-date').value), bare(val('xr' + n + '-hosp'))].filter(Boolean).join(', ');
    return head + (what.length ? ': ' + what.join('; ') : '') + '.' + (find ? ' Findings: ' + find + '.' : '');
  }
  function preview() {
    [1, 2].forEach(n => {
      const l = line(n), miss = [];
      if (l) {
        if (!val('xr' + n + '-no')) miss.push('X-ray number not entered.');
        if (on(n, 'l', LIMBS).length && !on(n, 's', ['Right', 'Left']).length) miss.push('Choose right or left.');
        if ($('xr' + n + '-date').value > today()) miss.push('The date is in the future.');
      }
      $('xr' + n + '-line').textContent = l ? 'In the note: ' + l + (miss.length ? ' (' + miss.join(' ') + ')' : '') : '';
    });
    if (line(1) || line(2)) $('xr-first').open = true;
    if (line(2)) $('xr-second').open = true;
  }
  function clear() {
    host.querySelectorAll('input').forEach(e => { if (e.type === 'checkbox') e.checked = false; else e.value = ''; });
    [1, 2].forEach(n => { $('xr' + n + '-date').value = today(); $('xr' + n + '-hosp').value = HOSPITAL; });
    preview(); $('xr-second').open = $('xr-first').open = false;
  }
  ['input', 'change'].forEach(t => host.addEventListener(t, preview));
  // Short reference used by the reading section: "no. 4521".
  window.edXrayHead = n => { const no = bare(val('xr' + n + '-no')).replace(/^(?:x-?ray\s*)?(?:no\.?|number|#)\s*/i, ''); return no ? 'no. ' + no : ''; };
  window.edXrayLines = () => [1, 2].map(line).filter(Boolean).concat(window.edXrRead ? window.edXrRead.lines() : []);
  window.edXrayClear = clear;
  clear();
})();
