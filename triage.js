// Quick triage: a five-level acuity (CTAS-style levels and target times) from what is recorded.
// The level is the most urgent of: the findings ticked here, the observations (Observations card),
// conscious level, pain score and glucose. Every reason is shown and goes into the note.
// The clinician can change the level, with a reason. Runs on this device; nothing is sent.
// The thresholds are a bedside prompt, not a validated triage system, and need clinical review.
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const card = $('triage-card');
  if (!card) return;

  const LEVELS = {
    1: ['Resuscitation', 'immediately'],
    2: ['Emergent', 'within 15 min'],
    3: ['Urgent', 'within 30 min'],
    4: ['Less urgent', 'within 60 min'],
    5: ['Non-urgent', 'within 120 min']
  };
  // Findings to tick, by the level they set. Ids are fixed so linked devices stay in step: add new ones at the end of a list.
  const FINDINGS = {
    1: ['Cardiac or respiratory arrest', 'Airway compromised or obstructed', 'Severe respiratory distress (exhausted, cannot speak)', 'Shock (cold, clammy, poor perfusion)', 'Seizing now', 'Major trauma, unstable'],
    2: ['Chest pain that may be cardiac', 'New stroke signs (face, arm, speech)', 'Confused or drowsy (new)', 'Moderate respiratory distress (speaks in phrases)', 'Anaphylaxis or swelling of lips, tongue or throat', 'Vomiting or passing blood, or black stool, now', 'Looks septic (fever with rigors, mottled, unwell)', 'Overdose or poisoning', 'Suicidal, violent or a danger to others', 'Open fracture, or limb cold or numb', 'Pregnant with bleeding or abdominal pain', 'Sudden severe headache (worst ever)', 'Sudden testicular pain', 'Chemical in the eye or sudden loss of vision', 'Sexual assault', 'Infant under 3 months with fever'],
    3: ['Mild respiratory distress or wheeze', 'Vomiting or diarrhoea with dehydration', 'Head injury with brief loss of consciousness', 'Looks unwell', 'Fever in someone immunosuppressed, on chemotherapy or with sickle cell disease', 'Bleeding controlled, wound needs closure', 'Possible fracture or dislocation (limb warm and sensate)', 'Acute urinary retention', 'Seizure now over, back to baseline', 'Hypertension with headache or chest symptoms'],
    4: ['Minor injury (sprain, bruise, small cut)', 'Earache or sore throat', 'Urinary symptoms, looks well', 'Constipation, looks well', 'Rash, looks well', 'Fever, looks well'],
    5: ['Prescription or medicine refill', 'Dressing change or wound check', 'Long-standing minor problem, unchanged', 'Review of results or a certificate']
  };

  // ---------- Build the findings ----------
  const disc = $('tri-disc');
  Object.entries(FINDINGS).forEach(([lvl, list]) => {
    const g = document.createElement('fieldset'); g.className = 'tri-group tri-l' + lvl;
    const lg = document.createElement('legend'); lg.textContent = 'Level ' + lvl + ' · ' + LEVELS[lvl][0]; g.append(lg);
    const wrap = document.createElement('div'); wrap.className = 'quick-options';
    list.forEach((t, i) => {
      const l = document.createElement('label'); const cb = document.createElement('input');
      cb.type = 'checkbox'; cb.id = 'tri-f' + lvl + '-' + i; cb.dataset.level = lvl; cb.value = t;
      l.append(cb, t); wrap.append(l);
    });
    g.append(wrap); disc.append(g);
  });

  // ---------- Work out the level ----------
  const num = id => { const e = typeof id === 'string' ? $(id) : id; const v = e && e.value !== '' ? Number(e.value) : NaN; return Number.isFinite(v) ? v : null; };
  const ob = k => num(document.querySelector('#obs-slot [id$="-v-' + k + '"]'));
  function ageYears() {
    const a = num('age'); if (a == null) return null;
    return a / ({ years: 1, months: 12, weeks: 52.18, days: 365.25 }[$('ageunit').value] || 1);
  }
  // Upper limits of heart and respiratory rate for children (APLS-style); above them is abnormal.
  function childLimits(y) {
    if (y < 1) return { hr: 160, rr: 50, hrLow: 100 };
    if (y < 5) return { hr: 140, rr: 40, hrLow: 80 };
    if (y < 12) return { hr: 120, rr: 30, hrLow: 70 };
    return { hr: 100, rr: 20, hrLow: 60 };
  }
  function assess() {
    const why = []; // [level, reason]
    const add = (l, t) => why.push([l, t]);
    document.querySelectorAll('#tri-disc input:checked').forEach(cb => add(+cb.dataset.level, cb.value));
    const y = ageYears(), child = y != null && y < 16;
    const hr = ob('hr'), rr = ob('rr'), sbp = ob('sbp'), spo2 = ob('spo2'), t = ob('temp');
    if (spo2 != null) { if (spo2 < 85) add(1, 'SpO₂ ' + spo2 + '%'); else if (spo2 < 92) add(2, 'SpO₂ ' + spo2 + '%'); else if (spo2 < 95) add(3, 'SpO₂ ' + spo2 + '%'); }
    if (!child) {
      if (hr != null) { if (hr < 40 || hr > 150) add(1, 'HR ' + hr + '/min'); else if (hr < 50 || hr >= 130) add(2, 'HR ' + hr + '/min'); else if (hr > 110) add(3, 'HR ' + hr + '/min'); }
      if (rr != null) { if (rr < 8 || rr > 35) add(1, 'RR ' + rr + '/min'); else if (rr < 10 || rr >= 30) add(2, 'RR ' + rr + '/min'); else if (rr > 22) add(3, 'RR ' + rr + '/min'); }
      if (sbp != null) { if (sbp < 80) add(1, 'SBP ' + sbp + ' mmHg'); else if (sbp < 90 || sbp >= 220) add(2, 'SBP ' + sbp + ' mmHg'); else if (sbp < 100 || sbp >= 200) add(3, 'SBP ' + sbp + ' mmHg'); }
    } else {
      const L = childLimits(y);
      if (hr != null) { if (hr > L.hr * 1.2 || hr < L.hrLow) add(2, 'HR ' + hr + '/min (abnormal for age)'); else if (hr > L.hr) add(3, 'HR ' + hr + '/min (above the range for age)'); }
      if (rr != null) { if (rr > L.rr * 1.2) add(2, 'RR ' + rr + '/min (abnormal for age)'); else if (rr > L.rr) add(3, 'RR ' + rr + '/min (above the range for age)'); }
    }
    if (t != null) {
      if (t < 35) add(2, 'temperature ' + t + ' °C');
      else if (t >= 38) {
        if (y != null && y < 0.25) add(2, 'fever ' + t + ' °C under 3 months');
        else if (!child && ((hr != null && hr > 100) || (rr != null && rr >= 22) || (sbp != null && sbp <= 100))) add(2, 'fever ' + t + ' °C with abnormal vital signs (possible sepsis)');
        else add(t >= 40 ? 3 : 4, 'fever ' + t + ' °C');
      }
    }
    const avpu = $('tri-avpu').value, gcs = num('tri-gcs');
    if (avpu === 'Unresponsive' || avpu === 'Pain') add(1, 'responds to ' + (avpu === 'Pain' ? 'pain only' : 'nothing (U on AVPU)'));
    else if (avpu === 'Voice') add(2, 'responds to voice only');
    if (gcs != null && gcs >= 3 && gcs <= 15) { if (gcs <= 9) add(1, 'GCS ' + gcs); else if (gcs <= 13) add(2, 'GCS ' + gcs); else if (gcs === 14) add(3, 'GCS 14'); }
    const pain = $('tri-pain').value;
    if (pain !== '') { const p = +pain; if (p >= 8) add(2, 'severe pain ' + p + '/10'); else if (p >= 4) add(3, 'moderate pain ' + p + '/10'); else if (p >= 1) add(4, 'mild pain ' + p + '/10'); }
    let glu = num('tri-glu');
    if (glu != null) {
      const mg = $('tri-gluunit').value === 'mg/dL', mmol = mg ? glu / 18 : glu, shown = 'glucose ' + glu + ' ' + $('tri-gluunit').value;
      if (mmol < 3) add(2, shown); else if (mmol > 18) add(3, shown);
    }
    why.sort((a, b) => a[0] - b[0]);
    const level = why.length ? why[0][0] : null;
    return { level, why, child };
  }
  function chosen() {
    const a = assess(), o = $('tri-override').value;
    return Object.assign(a, { final: o ? +o : a.level, overridden: !!o && +o !== a.level });
  }

  // ---------- Show it ----------
  const out = $('tri-out');
  let last = '';
  function render() {
    const a = chosen();
    const sig = JSON.stringify(a);
    if (sig === last) return; last = sig;
    out.replaceChildren();
    if (!a.final) {
      const p = document.createElement('p'); p.className = 'tri-none';
      p.textContent = 'No level yet. Enter the observations and tick the main finding. Vital signs alone set a level only when they are abnormal.';
      out.append(p); return;
    }
    const b = document.createElement('div'); b.className = 'tri-badge tri-l' + a.final;
    const h = document.createElement('strong'); h.textContent = 'Level ' + a.final + ' · ' + LEVELS[a.final][0];
    const s = document.createElement('span'); s.textContent = 'See ' + LEVELS[a.final][1];
    b.append(h, s); out.append(b);
    if (a.why.length) {
      const ul = document.createElement('ul'); ul.className = 'tri-why';
      a.why.forEach(([l, t]) => { const li = document.createElement('li'); li.textContent = t + ' (level ' + l + ')'; ul.append(li); });
      out.append(ul);
    }
    if (a.overridden) { const p = document.createElement('p'); p.className = 'hint'; p.textContent = 'Changed by you from ' + (a.level ? 'level ' + a.level : 'no level') + '.'; out.append(p); }
    if (a.child) { const p = document.createElement('p'); p.className = 'hint'; p.textContent = 'Child: heart and respiratory rates are judged against the range for age; blood pressure is not used.'; out.append(p); }
  }

  // ---------- Note ----------
  window.edTriageLines = () => {
    const a = chosen(); if (!a.final) return [];
    let s = 'Level ' + a.final + ' – ' + LEVELS[a.final][0] + ' (to be seen ' + LEVELS[a.final][1] + ').';
    const reasons = [...new Set(a.why.map(w => w[1]))];
    if (reasons.length) s += ' Based on: ' + reasons.map((r, i) => i && /^[A-Z][a-z]+\b/.test(r) ? r.charAt(0).toLowerCase() + r.slice(1) : r).join('; ') + '.';
    if (a.overridden) s += ' Changed by the clinician from ' + (a.level ? 'level ' + a.level : 'no level') + (($('tri-why').value.trim()) ? ': ' + $('tri-why').value.trim().replace(/\.$/, '') : '') + '.';
    return [s];
  };
  window.edTriageClear = () => {
    card.querySelectorAll('input[type=checkbox]').forEach(e => { e.checked = false; });
    ['tri-avpu', 'tri-gcs', 'tri-pain', 'tri-glu', 'tri-override', 'tri-why'].forEach(id => { $(id).value = ''; });
    $('tri-gluunit').value = 'mmol/L'; last = ''; render();
  };
  window.edTriage = { LEVELS, FINDINGS, assess };

  // One tap instead of a dropdown, like the other short lists on the page.
  if (typeof chipify === 'function') ['tri-avpu', 'tri-pain', 'tri-gluunit'].forEach(id => chipify($(id)));

  let q = false;
  const later = () => { if (q) return; q = true; setTimeout(() => { q = false; render(); }, 60); };
  ['input', 'change', 'click'].forEach(t => document.addEventListener(t, later));
  render();
})();
