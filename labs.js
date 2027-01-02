// Read laboratory results from a photo, an uploaded file, a pasted screenshot or pasted text.
// Images are read on this device by the same text reader as the observations (photo.js); nothing is uploaded or saved.
// The clinician checks every value before it goes into the note under INVESTIGATIONS.
// Ranges: the laboratory's own range printed on the report is used when it is found; otherwise a typical adult range,
// which the review always labels as such. Assay-specific tests (troponin, D-dimer, BNP, lipase, coagulation) are only
// flagged against the range printed on the report.
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const card = $('labs-card');
  if (!card) return;

  // k, name in the note, group, alias pattern, units [[label, test, factor to SI, typical range in that unit]]
  // The first unit is the default (SI). A unit applies when its label text follows the value, or when test(value) is true.
  const U = (label, test, toSI, range) => ({ label, test, toSI, range });
  const A = [
    ['nt', 'NT-proBNP', 'Cardiac', /\bNT[-\s]?pro[-\s]?BNP\b/i, [U('ng/L', null, 1, null), U('pg/mL', null, 1, null)]],
    ['bnp', 'BNP', 'Cardiac', /\bBNP\b/i, [U('ng/L', null, 1, null), U('pg/mL', null, 1, null)]],
    ['trop', 'troponin', 'Cardiac', /\b(?:hs[-\s]?)?(?:c?Tn[IT]|troponin(?:\s*[IT])?)\b/i, [U('ng/L', null, 1, null), U('ng/mL', v => v < 5 && v % 1 !== 0, 1000, null)]],
    ['hba1c', 'HbA1c', 'Other', /\bHb\s?A1c\b/i, [U('mmol/mol', v => v > 20, 1, [20, 41]), U('%', v => v <= 20, 1, [4, 6])]],
    ['hb', 'Hb', 'FBC', /\b(?:ha?emoglobin|Hb|HGB)\b(?!\s?A1c)/i, [U('g/dL', v => v <= 30, 1, [12, 17]), U('g/L', v => v > 30, 0.1, [120, 170])]],
    ['wcc', 'WCC', 'FBC', /\b(?:WBC|WCC|white\s*(?:blood\s*)?(?:cell|count)s?(?:\s*count)?|leu[ck]ocytes)\b/i, [U('×10⁹/L', v => v < 300, 1, [4, 11]), U('/µL', v => v >= 300, 0.001, [4000, 11000])]],
    ['neut', 'neutrophils', 'FBC', /\b(?:neutrophils?|neut|ANC)\b(?!\s*%)/i, [U('×10⁹/L', v => v < 100, 1, [2, 7.5]), U('/µL', v => v >= 100, 0.001, [2000, 7500])]],
    ['lymph', 'lymphocytes', 'FBC', /\b(?:lymphocytes?|lymphs?)\b(?!\s*%)/i, [U('×10⁹/L', v => v < 100, 1, [1, 4]), U('/µL', v => v >= 100, 0.001, [1000, 4000])]],
    ['plt', 'platelets', 'FBC', /\b(?:platelets?|PLT|plt\s*count)\b/i, [U('×10⁹/L', v => v < 5000, 1, [150, 400]), U('/µL', v => v >= 5000, 0.001, [150000, 400000])]],
    ['mcv', 'MCV', 'FBC', /\bMCV\b/i, [U('fL', null, 1, [80, 100])]],
    ['mch', 'MCH', 'FBC', /\bMCH\b(?!C)/i, [U('pg', null, 1, [27, 33])]],
    ['mchc', 'MCHC', 'FBC', /\bMCHC\b/i, [U('g/dL', v => v < 100, 1, [32, 36]), U('g/L', v => v >= 100, 0.1, [320, 360])]],
    ['rbc', 'RBC', 'FBC', /\bRBC\b/i, [U('×10¹²/L', null, 1, [4, 6])]],
    ['hct', 'haematocrit', 'FBC', [/\bha?ematocrit\b/i, /\b(?:HCT|Hct|PCV)\b/], [U('L/L', v => v <= 1, 1, [0.36, 0.5]), U('%', v => v > 1, 0.01, [36, 50])]],
    ['na', 'Na', 'U&E', [/\bsodium\b/i, /\bNa\+?(?=[^A-Za-z]|$)/, /^\s*odium\b/i], [U('mmol/L', null, 1, [135, 145])]],
    ['k', 'K', 'U&E', [/\bpotassium\b/i, /\bK\+?(?=[^A-Za-z]|$)/, /^\s*o?tassium\b/i], [U('mmol/L', null, 1, [3.5, 5.3])]],
    ['cl', 'Cl', 'U&E', [/\bchloride\b/i, /\bCl-?(?=[^A-Za-z]|$)/, /^\s*hloride\b/i], [U('mmol/L', null, 1, [98, 107])]],
    ['bun', 'BUN', 'U&E', /(?<![A-Za-z]{3,5}\s*\/\s*)\bBUN\b/i, [U('mg/dL', null, 1 / 2.8, [7, 20])]],
    ['urea', 'urea', 'U&E', [/\burea\b(?!\s*nitrogen)/i, /\bU[a-z]{2}a\s*\/\s*BUN\b/i], [U('mmol/L', v => v < 40, 1, [2.5, 7.8]), U('mg/dL', v => v >= 40, 1 / 6, [15, 47])]],
    ['egfr', 'eGFR', 'U&E', /\beGFR\b/i, [U('mL/min/1.73m²', null, 1, null)]],
    ['creat', 'creatinine', 'U&E', [/\bcreat(?:inine|ine)?\b(?!\s*(?:kinase|kin|phospho))/i, /\bCr\b/], [U('µmol/L', v => v >= 20, 1, [45, 110]), U('mg/dL', v => v < 20, 88.4, [0.5, 1.25])]],
    ['adjca', 'adjusted calcium', 'Bone', /\b(?:adjusted|corrected|adj\.?|corr\.?)\s*(?:calcium|Ca)\b/i, [U('mmol/L', v => v < 4, 1, [2.2, 2.6]), U('mg/dL', v => v >= 4, 0.25, [8.8, 10.4])]],
    ['ca', 'calcium', 'Bone', [/\bcalcium\b/i, /\bCa\+?\+?(?=[^A-Za-z]|$)/], [U('mmol/L', v => v < 4, 1, [2.2, 2.6]), U('mg/dL', v => v >= 4, 0.25, [8.8, 10.4])]],
    ['mg', 'magnesium', 'Bone', [/\bmagnesium\b/i, /\bMg\+?\+?(?=[^A-Za-z/]|$)/], [U('mmol/L', v => v < 1.6, 1, [0.7, 1]), U('mg/dL', v => v >= 1.6, 0.41, [1.7, 2.4])]],
    ['phos', 'phosphate', 'Bone', /(?<!(?:ALP|AL[EF]|alk\w*)\s*)\b(?:phosphate|phosphorus|phos|PO4)\b/i, [U('mmol/L', v => v < 2.2, 1, [0.8, 1.5]), U('mg/dL', v => v >= 2.2, 0.32, [2.5, 4.5])]],
    ['glu', 'glucose', 'Other', /\b(?:glucose|GLU|CBG|RBS|blood\s*sugar)\b/i, [U('mmol/L', v => v < 35, 1, [3.9, 7.8]), U('mg/dL', v => v >= 35, 1 / 18, [70, 140])]],
    ['crp', 'CRP', 'Inflammation', /\b(?:CRP|C[-\s]?reactive\s*protein)\b/i, [U('mg/L', null, 1, [0, 5])]],
    ['esr', 'ESR', 'Inflammation', /\bESR\b/i, [U('mm/h', null, 1, null)]],
    ['lact', 'lactate', 'Gas', /\b(?:lactate|lactic\s*acid|lac)\b(?!\s*dehydrogenase)/i, [U('mmol/L', null, 1, [0.5, 2])]],
    ['ph', 'pH', 'Gas', /\bpH\b/, [U('', null, 1, [7.35, 7.45])]],
    ['pco2', 'pCO₂', 'Gas', /\b(?:p[av]?\s?CO2|Pa\s?CO2|Pv\s?CO2|pCO₂)\b/i, [U('kPa', v => v < 20, 1, [4.7, 6]), U('mmHg', v => v >= 20, 0.133, [35, 45])]],
    ['po2', 'pO₂', 'Gas', /\b(?:p[av]?\s?O2|Pa\s?O2|Pv\s?O2|pO₂)\b/i, [U('kPa', v => v < 40, 1, null), U('mmHg', v => v >= 40, 0.133, null)]],
    ['hco3', 'HCO₃', 'Gas', [/\b(?:HCO3-?|bicarbonate|bicarb|TCO2|total\s*CO2)\b/i, /(?<![pP][aAvV]?\s?)\bCO2\b/], [U('mmol/L', null, 1, [22, 29])]],
    ['be', 'base excess', 'Gas', [/\bbase\s*excess\b/i, /\bBE(?:\s*\(?(?:ecf|b)\)?)?\b/], [U('mmol/L', null, 1, [-2, 2])]],
    ['ket', 'ketones', 'Other', /\b(?:ketones?|beta[-\s]?hydroxybutyrate|β[-\s]?hydroxybutyrate|BHB)\b/i, [U('mmol/L', null, 1, [0, 0.6])]],
    ['bili', 'bilirubin', 'LFT', /\b(?:(?:total\s*)?bi[a-z]{2,6}bin(?:\s*total)?|T\.?\s?bili|TBIL)\b(?!\s*(?:direct|conj|indirect))/i, [U('µmol/L', v => v >= 3, 1, [3, 21]), U('mg/dL', v => v < 3, 17.1, [0.2, 1.2])]],
    ['alt', 'ALT', 'LFT', /\b(?:ALT|SGPT|alanine\s*(?:amino)?transferase)\b|\balanine\s*amino\b/i, [U('U/L', null, 1, [0, 40])]],
    ['ast', 'AST', 'LFT', /\b(?:AST|SGOT|aspartate\s*(?:amino)?transferase)\b|\basp[a-z]{3,6}\s*amino\b/i, [U('U/L', null, 1, [0, 40])]],
    ['alp', 'ALP', 'LFT', /\b(?:ALP|alk(?:aline)?\s*phos(?:phatase)?)\b/i, [U('U/L', null, 1, [30, 130])]],
    ['ggt', 'GGT', 'LFT', /\b(?:GGT|gamma[-\s]?GT|γ[-\s]?GT)\b/i, [U('U/L', null, 1, [0, 60])]],
    ['alb', 'albumin', 'LFT', [/\balbumin\b/i, /\bALB\b/], [U('g/L', v => v >= 10, 1, [35, 50]), U('g/dL', v => v < 10, 10, [3.5, 5])]],
    ['tp', 'total protein', 'LFT', /\btotal\s*protein\b/i, [U('g/L', v => v >= 15, 1, [60, 80]), U('g/dL', v => v < 15, 10, [6, 8])]],
    ['glob', 'globulin', 'LFT', /\bglobulin\b/i, [U('g/L', null, 1, null)]],
    ['ldh', 'LDH', 'Other', /\b(?:LDH|lactate\s*dehydrogenase)\b/i, [U('U/L', null, 1, null)]],
    ['urate', 'urate', 'Other', /^(?!\s*calc).*?\b(?:uric\s*acid|urate)\b/i, [U('µmol/L', v => v >= 20, 1, [200, 430]), U('mmol/L', v => v < 20, 1000, [0.2, 0.43])]],
    ['amyl', 'amylase', 'Other', /\bamylase\b/i, [U('U/L', null, 1, [30, 110])]],
    ['lip', 'lipase', 'Other', /\blipase\b/i, [U('U/L', null, 1, null)]],
    ['ck', 'CK', 'Other', /\b(?:CK|CPK|cre[a-z]{2,5}\s*(?:phospho)?kinase)\b/i, [U('U/L', null, 1, null)]],
    ['inr', 'INR', 'Coagulation', /\bINR\b/i, [U('', null, 1, [0.8, 1.2])]],
    ['pt', 'PT', 'Coagulation', [/\bprothrombin\s*time\b/i, /\bPT\b/], [U('s', null, 1, null)]],
    ['aptt', 'APTT', 'Coagulation', /\b(?:a?PTT|APTT|activated\s*partial\s*thromboplastin\s*time)\b/i, [U('s', null, 1, null)]],
    ['ddim', 'D-dimer', 'Coagulation', /\bD[-\s]?dimer\b/i, [U('', null, 1, null), U('mg/L FEU', null, 1, null), U('ng/mL FEU', null, 1, null), U('µg/mL FEU', null, 1, null), U('ng/mL DDU', null, 1, null)]],
    ['osm', 'measured osmolality', 'U&E', /\b(?:serum\s*|plasma\s*)?osmolality\b|\bosmo?\b(?!lar)/i, [U('mOsm/kg', null, 1, [275, 295])]],
    ['hcg', 'β-hCG', 'Other', /\b(?:β|beta|b)[-\s]?hCG\b|\bhCG\b/i, [U('IU/L', null, 1, null)]]
  ].map(([k, name, group, rx, units]) => ({ k, name, group, rx, units }));
  const BY = Object.fromEntries(A.map(a => [a.k, a]));
  // Values outside these limits (in SI units) are almost certainly misread; they are left unticked.
  const PLAUSIBLE = { hb: [3, 25], wcc: [0.1, 300], neut: [0, 250], lymph: [0, 250], plt: [1, 2500], mcv: [50, 140], hct: [0.08, 0.8], na: [100, 185], k: [1.5, 9.5], cl: [60, 140],
    urea: [0.3, 70], bun: [1, 200], creat: [15, 3000], adjca: [1, 5], ca: [1, 5], mg: [0.1, 4], phos: [0.1, 6], glu: [0.5, 80], crp: [0, 700], lact: [0, 30], ph: [6.6, 7.9],
    pco2: [1, 25], hco3: [2, 60], be: [-35, 35], ket: [0, 15], bili: [1, 1000], alt: [1, 20000], ast: [1, 20000], alp: [5, 5000], ggt: [1, 5000], alb: [5, 70], inr: [0.5, 15], egfr: [1, 200], tp: [20, 150], mch: [10, 50], mchc: [20, 45], rbc: [0.5, 9], urate: [20, 2000] };
  // Local laboratory ranges, used when the report's own range is not read. Values in the unit given.
  const LOCAL = {
    maypen: { name: 'May Pen Hospital lab', r: {
      na: [135, 145, 'mmol/L'], k: [3.5, 5.5, 'mmol/L'], cl: [98, 107, 'mmol/L'], hco3: [22, 34, 'mmol/L'], urea: [3.5, 7.1, 'mmol/L'],
      creat: [44, 132, 'µmol/L'], urate: [180, 420, 'µmol/L'], ca: [2.2, 2.7, 'mmol/L'], phos: [1.0, 1.4, 'mmol/L'], tp: [65, 82, 'g/L'],
      alb: [35, 55, 'g/L'], bili: [0, 17.1, 'µmol/L'], ggt: [8, 63, 'U/L'], alp: [35, 92, 'U/L'], alt: [6, 37, 'U/L'], ast: [0, 30, 'U/L'],
      ck: [45, 235, 'U/L'], ldh: [109, 193, 'U/L'], mg: [0.64, 1.06, 'mmol/L'], glu: [3.9, 7.8, 'mmol/L'],
      hb: [11, 18, 'g/dL'], hct: [36, 54, '%'], mchc: [31, 37, 'g/dL'], rbc: [3.5, 6.5, '×10¹²/L'], mcv: [80, 95, 'fL'], mch: [26, 38, 'pg'],
      wcc: [4, 10, '×10⁹/L'], plt: [150, 400, '×10⁹/L'] } }
  };
  let localKey = 'maypen';
  try { const v = localStorage.getItem('ed-lab-ranges'); if (v === 'typical' || LOCAL[v]) localKey = v; } catch (e) { }
  // The local range in the unit the result was read in.
  function localRange(a, unit) {
    const L = LOCAL[localKey], r = L && L.r[a.k]; if (!r) return null;
    const ru = a.units.find(u => u.label === r[2]) || a.units[0];
    const f = ru.toSI / unit.toSI, round = x => Math.round(x * f * 1000) / 1000;
    return [round(r[0]), round(r[1])];
  }
  const own = r => r && (r.rangeFrom === 'report' || r.rangeFrom === 'local');
  const GROUPS = ['FBC', 'U&E', 'LFT', 'Bone', 'Inflammation', 'Cardiac', 'Coagulation', 'Gas', 'Other'];
  const NUM = '([<>≤≥]?\\s?-?\\d+(?:\\.\\d+)?)';

  // ---------- Parsing ----------
  function clean(text) {
    return text.replace(/(^|\s)0(\d{2,3})(?=\s|$)/gm, '$10.$2').replace(/(\d)[oO](?=\d)/g, '$10').replace(/(\d),(\d)/g, '$1.$2').replace(/\t+/g, '\u0001').replace(/[ ]{3,}/g, '\u0001').replace(/[ \t]+/g, ' ').replace(/\u0001/g, '   ').replace(/[–—]/g, '-');
  }
  function unitFor(a, value, after) {
    const t = after.toLowerCase().replace(/\s/g, '');
    for (const u of a.units) if (u.label && t.startsWith(u.label.toLowerCase().replace(/\s/g, ''))) return u;
    if (/^(?:x?10\^?9|10\*9|10e9|k\/[uµ]l|x?10\^?3\/[uµ]l)/.test(t) && a.units[0].label.includes('10⁹')) return a.units[0];
    if (/^mg\/dl/.test(t)) return a.units.find(u => u.label === 'mg/dL') || a.units[0];
    if (/^mmol\/l/.test(t)) return a.units.find(u => u.label === 'mmol/L') || a.units[0];
    if (/^g\/l/.test(t)) return a.units.find(u => u.label === 'g/L') || a.units[0];
    if (/^g\/dl/.test(t)) return a.units.find(u => u.label === 'g/dL') || a.units[0];
    // Some reports print the unit after the range (Result | Range | Flag | Unit): look further along the line.
    const far = t.replace(/\/[1|i{!]/g, '/l').replace(/µ|μ|p(?=mol)/g, 'u').slice(0, 70);
    const generic = [['mmol/l', 'mmol/L'], ['umol/l', 'µmol/L'], ['mg/dl', 'mg/dL'], ['g/dl', 'g/dL'], ['g/l', 'g/L'], ['mg/l', 'mg/L'], ['u/l', 'U/L']];
    for (const [g, lab] of generic) {
      const i = far.search(new RegExp('(^|[^a-z])' + g.replace('/', '\\/')));
      if (i >= 0) { const u = a.units.find(x => x.label.replace('µ', 'u').toLowerCase() === g); if (u) return u; if (lab === a.units[0].label) return a.units[0]; break; }
    }
    return a.units.find(u => u.test && u.test(value)) || a.units[0];
  }

  function parse(raw) {
    const out = {}, lines = clean(raw).split('\n');
    // A name alone on its line (phone layouts, wrapped tables) takes its result from the next line or two,
    // as long as that line does not start with another test name or a reference range.
    const bare = l => { const t = l.trim(); return t && !/\d/.test(t) && A.some(a => (Array.isArray(a.rx) ? a.rx : [a.rx]).some(rx => rx.test(t))); };
    const nameOf = l => A.some(a => (Array.isArray(a.rx) ? a.rx : [a.rx]).some(rx => { const m = l.match(rx); return m && m.index < 3; }));
    for (let i = 0; i < lines.length; i++) if (bare(lines[i])) {
      const nx = lines.slice(i + 1, i + 3).filter(l => l.trim() && !nameOf(l.trim()));
      const val = nx.find(l => /^\s*[<>≤≥]?\s?-?\d/.test(l)), ref = nx.find(l => /^\s*(?:ref|range|normal)/i.test(l));
      if (val) lines[i] = lines[i] + ' ' + val.trim() + (ref ? ' ' + ref.trim() : '');
    }
    // "Ref 3.5 - 5.1 mmol/L" printed on the line under a result belongs to it.
    for (let i = 0; i + 1 < lines.length; i++) if (/^\s*(?:ref(?:erence)?|range|normal)\b/i.test(lines[i + 1]) && nameOf(lines[i].trim()) && !/^\s*(?:ref|range|normal)/i.test(lines[i])) lines[i] += ' ' + lines[i + 1].trim();
    for (let line of lines) {
      for (const a of A) {
        // A result already found keeps its value; a later reading of the same value may still supply the report's range.
        const prev = out[a.k];
        if (prev && prev.rangeFrom === 'report' && !prev.decimal && prev.reportFlag) continue;
        // Every place the name appears is tried in turn ("CO2 - Bicarbonate Liquid": "CO2" gives no value, "Bicarbonate" does).
        const ms = (Array.isArray(a.rx) ? a.rx : [a.rx]).map(rx => line.match(rx)).filter(Boolean).sort((x, y) => x.index - y.index);
        let m = null, rest = '', v = null;
        for (const mm of ms) {
          let r = line.slice(mm.index + mm[0].length);
          // Rebuilt table rows separate columns with wide gaps: words after the name ("Jaffe Gen2 Comp", "Liquid 2")
          // are still the name, so the result is the first thing after the gap.
          const gap = r.search(/\s{3,}/);
          if (gap > 0 && /[A-Za-z]/.test(r.slice(0, gap)) && !/(^|\s)[<>≤≥]?\d+(?:\.\d+)?\s*$/.test(r.slice(0, gap))) r = r.slice(gap);
          const vv = r.match(new RegExp('^[^\\d<>≤≥\\n-]{0,14}?' + NUM + '\\s*(\\*|H{1,2}(?![\\/\\w])|L{1,2}(?![\\/\\w])|high\\b|low\\b)?'));
          // A digit that is part of the test's name ("Gen2", "Liquid 2") is skipped when a result follows it.
          if (vv && (/[A-Za-z]$/.test(r.slice(0, vv.index + vv[0].indexOf(vv[1].trim()))) || (/^[1-9]$/.test(vv[1].trim()) && /^\s*\d{2,}/.test(r.slice(vv.index + vv[0].length - (vv[2] || '').length))))) {
            const cut = vv.index + vv[0].indexOf(vv[1].trim()) + vv[1].trim().length; r = ' ' + r.slice(cut).replace(/^[A-Za-z]*/, '');
            const v2 = r.match(new RegExp('^[^\\d<>≤≥\\n-]{0,14}?' + NUM + '\\s*(\\*|H{1,2}(?![\\/\\w])|L{1,2}(?![\\/\\w])|high\\b|low\\b)?'));
            if (v2) { m = mm; rest = r; v = v2; break; }
            continue;
          }
          if (vv) { m = mm; rest = r; v = vv; break; }
        }
        if (!v) continue;
        const rawVal = v[1].replace(/\s/g, ''), cmp = rawVal.match(/^[<>≤≥]/) ? rawVal[0] : '', value = Number(rawVal.replace(/^[<>≤≥]/, ''));
        if (!Number.isFinite(value)) continue;
        if (a.k === 'ph' && (value < 6.5 || value > 8)) continue;
        const after = rest.slice(v.index + v[0].length);
        const unit = unitFor(a, value, after.trim());
        // The laboratory's range: "13.0 - 17.0", "(3.5-5.3)", "<14" or "< 5" after the value.
        let range = null, rangeFrom = '';
        const near = after.replace(/\b(?:ref(?:erence)?\.?(?:\s*(?:range|interval|int\.?))?|normal(?:\s*range)?|range|N\.?R\.?)\s*[:=]?\s*/gi, ' ').replace(/\s+/g, ' ').slice(0, 40).split(/\s(?=[A-Za-z]{2,}(?![\w/]*\/))(?!mmol|umol|µmol|mg|g\/|U\/|IU|ng|pg|fL|kPa|mmHg|mm\/|s\b|L\/|x10|×10|10\^|FEU|DDU)/)[0];
        const rr = near.match(/\(?\s*(-?\d+(?:\.\d+)?)\s*-\s*(-?\d+(?:\.\d+)?)\s*\)?/);
        const ru = near.match(/(?:^|\s|\()(?:<|≤|up\s*to)\s*(\d+(?:\.\d+)?)/i);
        if (rr && Number(rr[1]) < Number(rr[2])) { range = [Number(rr[1]), Number(rr[2])]; rangeFrom = 'report'; }
        else if (ru) { range = [null, Number(ru[1])]; rangeFrom = 'report'; }
        else if (localRange(a, unit)) { range = localRange(a, unit); rangeFrom = 'local'; }
        else if (unit.range) { range = unit.range.slice(); rangeFrom = 'typical'; }
        // A range with its decimal points lost by the reader ("20-75" for "2.0-7.5") is ten times the typical one.
        let repaired = false;
        if (range && rangeFrom === 'report' && unit.range && range[0] != null) {
          // Each bound is checked on its own: "35-51" for "3.5-5.1", or "3.5-51" for "3.5-5.1".
          const fix = range.map((x, i) => { const t = unit.range[i]; return t > 0 && x / t > 6 && x / t < 16 ? x / 10 : x; });
          if (fix.some((x, i) => x !== range[i]) && fix[0] < fix[1]) { range = fix; repaired = true; }
        }
        // A result whose decimal point was lost in the image ("26" for 2.6, "36" for 3.6): only when the value as read
        // is impossible and a tenth of it is plausible. It is left unticked for checking.
        let value2 = value, decimal = false;
        const lim = PLAUSIBLE[a.k];
        if (lim && !cmp && Number.isInteger(value) && (value * unit.toSI < lim[0] || value * unit.toSI > lim[1]) && value / 10 * unit.toSI >= lim[0] && value / 10 * unit.toSI <= lim[1]) { value2 = value / 10; decimal = true; }
        // The same row's range lost its decimal points too ("147" with "00-171" for 14.7 with 0.0-17.1).
        else if (repaired && !cmp && Number.isInteger(value) && value >= 10 && range[1] != null && value > range[1] * 2 && value / 10 <= range[1] * 1.5) { value2 = value / 10; decimal = true; }
        const tail = after.match(/(?<!\/\s*)(?:^|\s)(HH|LL|H|L|\*|high|low|critical)\s*$/i);   // not the litre of a unit written "mmol / l"
        const star = /(^|\s)\*(\s|$)/.test(after.slice(0, 50));
        const flagText = (v[2] || (tail ? tail[1] : '') || (star ? '*' : '')).toUpperCase();
        if (prev && prev.decimal && !decimal && value2 === prev.value) { Object.assign(prev, { decimal: false }); }
        // Another reading of the same row may have caught the report's flag ("*", H, L) that the first one missed.
        if (prev && value2 === prev.value && !prev.reportFlag && flagText) prev.reportFlag = flagText.startsWith('H') ? 'high' : flagText.startsWith('L') ? 'low' : 'flagged';
        if (prev && prev.rangeFrom === 'report' && !prev.decimal) { line = line.slice(0, m.index) + ' ' + after; continue; }
        if (prev && (value2 !== prev.value || rangeFrom !== 'report')) { line = line.slice(0, m.index) + ' ' + after; continue; }
        if (prev) { Object.assign(prev, { range, rangeFrom, repaired }); line = line.slice(0, m.index) + ' ' + after; continue; }
        out[a.k] = { k: a.k, value: value2, decimal, cmp, unit: unit.label, toSI: unit.toSI, range, rangeFrom, reportFlag: flagText.startsWith('H') ? 'high' : flagText.startsWith('L') ? 'low' : flagText === '*' || flagText === 'CRITICAL' ? 'flagged' : '', repaired };
        line = line.slice(0, m.index) + ' ' + after;   // the rest of the line can hold the next result
      }
    }
    // Reports that mark abnormal results with "*" let each reading be checked against the laboratory's own flag.
    // Only trusted when most results outside their range did get a "*": a small "*" is easily missed in a photo.
    const outside = Object.values(out).filter(r => r.range && r.rangeFrom === 'report' && r.range[0] != null && r.range[1] != null && (r.value < r.range[0] || r.value > r.range[1]));
    const starred = outside.filter(r => r.reportFlag).length;
    Object.defineProperty(out, 'stars', { value: lines.filter(l => /\d\s+\*(\s|$)/.test(l)).length >= 2 && outside.length >= 2 && starred / outside.length >= 0.7 });
    // A range read from the report that does not fit the test (WBC with "26.0 - 38.0", which is MCH's) means the
    // row was paired with the wrong line: the result is very likely another test's.
    Object.values(out).forEach(r => {
      if (r.rangeFrom !== 'report' || !r.range || r.range[0] == null || r.range[1] == null) return;
      const a = BY[r.k], u = a.units.find(x => x.label === r.unit) || a.units[0], ref = localRange(a, u) || u.range;
      if (!ref || ref[1] == null) return;
      const m1 = (r.range[0] + r.range[1]) / 2, m2 = (ref[0] + ref[1]) / 2;
      if (m2 > 0 && (m1 / m2 > 3 || m1 / m2 < 1 / 3)) r.misfit = fmt(r.range[0]) + '–' + fmt(r.range[1]);
    });
    // A value equal to its own range limit is often the range read in place of the result.
    Object.values(out).forEach(r => { if (r.range && (r.value === r.range[0] || r.value === r.range[1]) && own(r)) r.edge = true; });
    return out;
  }

  function flagOf(r) {
    if (r.range) {
      const [lo, hi] = r.range;
      if (lo != null && r.value < lo && r.cmp !== '>') return 'low';
      if (hi != null && r.value > hi && r.cmp !== '<') return 'high';
      if (own(r)) return '';
    }
    return r.reportFlag || '';
  }
  const fmt = n => String(Math.round(n * 1000) / 1000);
  const show = r => r.cmp + fmt(r.value) + (r.unit ? ' ' + r.unit : '');
  const rangeText = r => !r.range ? 'no range: compare with your laboratory' : (r.range[0] == null ? '<' + r.range[1] : r.range[0] + '–' + r.range[1]) + (r.rangeFrom === 'report' ? ' (report)' : r.rangeFrom === 'local' ? ' (' + (LOCAL[localKey] ? LOCAL[localKey].name : 'local lab') + ')' : ' (typical adult)');

  // ---------- Results kept for this encounter ----------
  const kept = {};   // k -> result
  let interpOn = true;
  function lines() {
    const groups = {};
    Object.values(kept).forEach(r => { const a = BY[r.k]; (groups[a.group] = groups[a.group] || []).push(r); });
    return GROUPS.filter(g => groups[g]).map(g => g + ': ' + groups[g].sort((x, y) => A.indexOf(BY[x.k]) - A.indexOf(BY[y.k])).map(r => {
      const f = flagOf(r), a = BY[r.k];
      const lim = r.k === 'trop' && r.range && r.range[1] != null ? ' (assay upper limit ' + r.range[1] + ')' : '';
      return a.name + ' ' + show(r) + (f ? ' (' + f + ')' : '') + lim;
    }).join(', ') + '.').concat((() => {
      const box = $('labs-interp'), c = Object.keys(kept).length && (!box || box.checked) ? interpret() : [];
      const k2 = Object.keys(kept).length && (!box || box.checked) ? calculations() : [];
      return (c.length ? ['Interpretation:'].concat(c.map(x => '- ' + x)) : []).concat(k2.length ? ['Calculations:'].concat(k2.map(x => '- ' + x)) : []);
    })());
  }
  // For the scores: value in SI units, and the troponin upper limit from the report.
  function get(k) {
    const r = kept[k];
    if (!r) { if (k === 'urea' && kept.bun) return { si: kept.bun.value / 2.8, value: kept.bun.value, unit: 'mg/dL BUN' }; return null; }
    return { si: r.value * r.toSI, value: r.value, unit: r.unit, cmp: r.cmp, uln: own(r) && r.range ? r.range[1] : null };
  }

  // ---------- Interpretation ----------
  // Plain statements about abnormal results and recognised patterns. Descriptive only: no treatment advice.
  // Thresholds: WHO anaemia grades; European hyponatraemia grades; UK Renal Association hyperkalaemia grades;
  // JBDS DKA criteria; Winter's formula; R ratio for liver tests; Atlanta criterion for pancreatitis.
  // ---------- Calculations ----------
  // Worked from the results kept, plus age and sex from the page. Each line names its formula.
  function calculations() {
    const v = k => { const r = get(k); return r ? r.si : null; };
    const sex = $('sex') ? $('sex').value : '';
    const ctx = window.edScores && window.edScores.context ? window.edScores.context() : {};
    const age = ctx.age, c = [], r1 = x => Math.round(x * 10) / 10, r0 = x => Math.round(x);
    const na = v('na'), glu = v('glu'), urea = v('urea'), cr = v('creat'), cl = v('cl'), hco3 = v('hco3'), alb = v('alb'), k = v('k'), ket = v('ket'), ph = v('ph');
    // Sodium corrected for glucose
    if (na != null && glu != null && glu > 10) c.push('Corrected sodium ' + r0(na + 2.4 * (glu - 5.5) / 5.5) + ' mmol/L (Hillier: add 2.4 for every 5.5 mmol/L of glucose above 5.5).');
    // Osmolality
    let osm = null;
    if (na != null && glu != null && urea != null) {
      osm = 2 * na + glu + urea;
      c.push('Calculated serum osmolality ' + r0(osm) + ' mOsm/kg (2 × Na + glucose + urea; usual 275–295)' + (osm >= 320 ? ', 320 or more' : '') + '.');
      const m = v('osm');
      if (m != null) { const gap = m - osm; c.push('Osmolar gap ' + r0(gap) + ' (measured ' + r0(m) + ' minus calculated)' + (gap > 10 ? ': raised (over 10), seen with toxic alcohols, ethanol, mannitol and severe ketoacidosis or lactic acidosis.' : '.')); }
    } else if (na != null && glu != null) c.push('Serum osmolality cannot be calculated without urea.');
    // DKA and HHS (JBDS)
    const dka = ket != null && ket >= 3 && glu != null && glu > 11 && ((ph != null && ph < 7.3) || (hco3 != null && hco3 < 15));
    const hhs = glu != null && glu >= 30 && osm != null && osm >= 320 && (ket == null || ket < 3) && (ph == null || ph >= 7.3) && (hco3 == null || hco3 >= 15);
    let ag = null;
    if (na != null && cl != null && hco3 != null) ag = na - (cl + hco3);
    if (dka) {
      const sev = [];
      if (ket > 6) sev.push('ketones over 6');
      if (hco3 != null && hco3 < 5) sev.push('bicarbonate under 5');
      if (ph != null && ph < 7) sev.push('pH under 7.0');
      if (k != null && k < 3.5) sev.push('potassium under 3.5');
      if (ag != null && ag > 16) sev.push('anion gap over 16');
      if (ctx.sbp != null && ctx.sbp < 90) sev.push('systolic BP under 90');
      if (ctx.hr != null && (ctx.hr > 100 || ctx.hr < 60)) sev.push('heart rate ' + ctx.hr);
      if (ctx.spo2 != null && ctx.spo2 < 92) sev.push('SpO₂ under 92%');
      c.push('DKA: meets the JBDS biochemical criteria' + (sev.length ? '. Markers of severe DKA present (JBDS): ' + sev.join(', ') + '.' : '; none of the JBDS markers of severe DKA found in the results and observations.'));
      if (glu >= 30 && osm != null && osm >= 320) c.push('Glucose 30 or more with osmolality 320 or more as well: features of both DKA and HHS (mixed picture).');
    } else if (hhs) c.push('HHS: meets the JBDS biochemical criteria (glucose 30 or more, osmolality 320 or more, ketones under 3, no acidosis). Hypovolaemia is a clinical criterion.');
    else if (glu != null && glu > 11 && ket == null) c.push('Glucose over 11 without a ketone result: DKA cannot be assessed; check blood ketones.');
    // Anion gap, albumin-corrected, delta ratio
    if (ag != null) {
      let t = 'Anion gap ' + r0(ag) + ' mmol/L (Na − (Cl + HCO₃); usual about 8–16)';
      let agc = ag;
      if (alb != null) { agc = ag + 0.25 * (40 - alb); t += '; corrected for albumin ' + r1(agc); }
      if (agc > 16) t += ': raised';
      c.push(t + '.');
      if (agc > 16 && hco3 < 24) {
        const dr = r1((agc - 12) / (24 - hco3));
        c.push('Delta ratio ' + r1(dr) + ': ' + (dr < 0.4 ? 'suggests a normal anion gap (hyperchloraemic) acidosis' : dr < 0.8 ? 'suggests a mixed raised and normal anion gap acidosis' : dr <= 2 ? 'consistent with a pure raised anion gap acidosis' : 'suggests a raised anion gap acidosis with a coexisting metabolic alkalosis') + '.');
      }
    }
    // Kidney function
    const eg = kept.egfr;
    if (eg) {
      const e = eg.value * eg.toSI;
      c.push('eGFR ' + show(eg) + ' (reported): ' + stage(e) + '.');
    } else if (cr != null && age != null && age >= 18 && (sex === 'Male' || sex === 'Female')) {
      const scr = cr / 88.4, f = sex === 'Female', kap = f ? 0.7 : 0.9, al = f ? -0.241 : -0.302;
      const e = 142 * Math.pow(Math.min(scr / kap, 1), al) * Math.pow(Math.max(scr / kap, 1), -1.2) * Math.pow(0.9938, age) * (f ? 1.012 : 1);
      c.push('Calculated eGFR ' + r0(e) + ' mL/min/1.73m² (CKD-EPI 2021 creatinine equation, age ' + Math.floor(age) + ', ' + sex.toLowerCase() + '): ' + stage(e) + '. Not valid while creatinine is changing, as in acute kidney injury.');
    } else if (cr != null) c.push('eGFR not calculated: needs age (18 or over) and sex.');
    if (urea != null && cr != null) {
      const bun = kept.bun, crMg = kept.creat && kept.creat.unit === 'mg/dL';
      if (bun && crMg) { const rr = bun.value / kept.creat.value; c.push('BUN:creatinine ratio ' + r0(rr) + (rr > 20 ? ' (over 20, a pre-renal pattern)' : '') + '.'); }
      else { const rr = urea * 1000 / cr; c.push('Urea:creatinine ratio ' + r0(rr) + (rr > 100 ? ' (over 100: a pre-renal pattern, or upper GI bleeding)' : '') + '.'); }
    }
    // Liver
    const alt = v('alt'), ast = v('ast'), alp = v('alp'), ggt = v('ggt');
    const up = (kk, typ) => { const r = kept[kk]; return r && own(r) && r.range && r.range[1] != null ? r.range[1] * r.toSI : typ; };
    const hiK = kk => kept[kk] && flagOf(kept[kk]) === 'high';
    if (alt != null && alp != null && (hiK('alt') || hiK('alp'))) { const R = (alt / up('alt', 40)) / (alp / up('alp', 130)); c.push('R ratio ' + r1(R) + ' ((ALT ÷ its upper limit) ÷ (ALP ÷ its upper limit)): ' + (R >= 5 ? 'hepatocellular' : R <= 2 ? 'cholestatic' : 'mixed') + ' pattern.'); }
    if (ast != null && alt != null && (hiK('ast') || hiK('alt'))) { const q = ast / alt; c.push('AST:ALT ratio ' + r1(q) + (q > 2 ? ' (over 2: often seen in alcohol-related liver disease)' : q < 1 ? ' (under 1: more typical of viral or fatty liver disease)' : '') + '.'); }
    if (hiK('alp') && ggt != null) c.push(hiK('ggt') ? 'ALP and GGT both raised: the ALP is likely to be from the liver or biliary tree.' : 'ALP raised with a normal GGT: the ALP may be from bone.');
    // Calcium
    const ca = v('ca');
    if (!kept.adjca && ca != null && alb != null) c.push('Adjusted calcium ' + (Math.round((ca + 0.02 * (40 - alb)) * 100) / 100) + ' mmol/L (calcium + 0.02 × (40 − albumin)).');
    return c;
  }
  function stage(e) { return e >= 90 ? 'stage G1 range' : e >= 60 ? 'stage G2 range' : e >= 45 ? 'stage G3a range' : e >= 30 ? 'stage G3b range' : e >= 15 ? 'stage G4 range' : 'stage G5 range'; }

  function interpret() {
    const sex = $('sex') ? $('sex').value : '';
    const v = k => { const r = get(k); return r ? r.si : null; };
    const val = k => kept[k] ? BY[k].name + ' ' + show(kept[k]) : (k === 'urea' && kept.bun ? 'BUN ' + show(kept.bun) : '');
    const upper = (k, typical) => { const r = kept[k]; return r && own(r) && r.range && r.range[1] != null ? r.range[1] * r.toSI : typical; };
    const lower = (k, typical) => { const r = kept[k]; return r && own(r) && r.range && r.range[0] != null ? r.range[0] * r.toSI : typical; };
    // Abnormal means outside the laboratory's own range from the report (typical adult range only when none was printed).
    const F = k => kept[k] ? flagOf(kept[k]) : '', HI = k => F(k) === 'high', LO = k => F(k) === 'low';
    const fromReport = k => own(kept[k]);
    const o = [];
    // Full blood count
    const hb = v('hb');
    if (hb != null) {
      const lo = sex === 'Male' ? 13 : 12;
      if (fromReport('hb') ? LO('hb') : hb < lo) {
        let t = 'Anaemia, ' + (hb < 8 ? 'severe' : hb < 11 ? 'moderate' : 'mild') + ' (' + val('hb') + (sex || fromReport('hb') ? '' : '; sex not recorded, female threshold used') + ')';
        const mcv = v('mcv');
        if (mcv != null) t += mcv < 80 ? ', microcytic (MCV ' + fmt(mcv) + ' fL)' : mcv > 100 ? ', macrocytic (MCV ' + fmt(mcv) + ' fL)' : ', normocytic';
        o.push(t + '.');
      } else if (fromReport('hb') ? HI('hb') : hb > (sex === 'Female' ? 16.5 : 17.5)) o.push('Raised haemoglobin (' + val('hb') + ').');
    }
    const wcc = v('wcc'), neut = v('neut');
    if (HI('wcc')) o.push('Leucocytosis (' + val('wcc') + ')' + (HI('neut') ? ' with neutrophilia (' + val('neut') + ')' : '') + '.');
    else if (HI('neut')) o.push('Neutrophilia (' + val('neut') + ').');
    if (LO('neut')) o.push('Neutropenia' + (neut < 0.5 ? ', severe' : '') + ' (' + val('neut') + ').');
    else if (LO('wcc')) o.push('Leucopenia (' + val('wcc') + ').');
    const plt = v('plt');
    if (LO('plt')) o.push('Thrombocytopenia' + (plt < 50 ? ', below 50' : '') + ' (' + val('plt') + ').');
    else if (HI('plt')) o.push('Thrombocytosis (' + val('plt') + ').');
    // Sodium and potassium
    const na = v('na'), k = v('k');
    const gl0 = v('glu'), cNa = na != null && gl0 != null && gl0 > 10 ? na + 2.4 * (gl0 - 5.5) / 5.5 : null;
    if (LO('na')) o.push('Hyponatraemia, ' + (na < 125 ? 'severe' : na < 130 ? 'moderate' : 'mild') + ' (' + val('na') + ')' + (cNa != null && cNa >= 135 ? '; corrected for glucose it is ' + Math.round(cNa) + ', so the low sodium is explained by the high glucose' : '') + '.');
    else if (HI('na')) o.push('Hypernatraemia' + (na > 155 ? ', marked' : '') + ' (' + val('na') + ').');
    if (LO('k')) o.push('Hypokalaemia' + (k < 2.5 ? ', severe' : k < 3 ? ', moderate' : ', mild') + ' (' + val('k') + ').');
    else if (HI('k')) o.push('Hyperkalaemia' + (k >= 6.5 ? ', severe' : k >= 6 ? ', moderate' : k >= 5.5 ? ', mild' : '') + ' (' + val('k') + ').');
    // Kidney function
    const urea = v('urea'), cr = v('creat'), egfr = v('egfr');
    if (HI('creat')) o.push('Raised creatinine (' + val('creat') + '): compare with a previous result to stage any acute kidney injury (KDIGO).');
    if (egfr != null && (fromReport('egfr') ? LO('egfr') : egfr < 60)) o.push('eGFR below 60 (' + val('egfr') + ').');
    if (urea != null && cr != null && (HI('urea') || HI('bun')) && urea * 1000 / cr > 100) o.push('Urea raised out of proportion to creatinine (' + val('urea') + ', ' + val('creat') + '): seen with dehydration and upper GI bleeding.');
    else if (HI('urea') || HI('bun')) o.push('Raised urea (' + val('urea') + ').');
    // Glucose and ketones
    const glu = v('glu'), ket = v('ket'), ph = v('ph'), hco3 = v('hco3'), pco2 = v('pco2'), lact = v('lact');
    if (glu != null && (glu < 4 || LO('glu'))) o.push((glu < 4 ? 'Hypoglycaemia' : 'Low glucose') + (glu < 3 ? ', marked' : '') + ' (' + val('glu') + ').');
    else if (glu != null && glu >= 11.1) o.push('Hyperglycaemia (' + val('glu') + ').');
    else if (HI('glu')) o.push('Glucose above the laboratory range (' + val('glu') + ').');
    if (ket != null && (ket >= 0.6 || HI('ket'))) o.push((ket >= 3 ? 'High' : ket >= 1.5 ? 'Raised' : 'Mildly raised') + ' blood ketones (' + val('ket') + ').');
    if (ket != null && ket >= 3 && glu != null && glu > 11 && ((ph != null && ph < 7.3) || (hco3 != null && hco3 < 15)))
      o.push('Meets the JBDS biochemical criteria for diabetic ketoacidosis (ketones 3 or more, glucose over 11, and pH below 7.3 or bicarbonate below 15).');
    // Blood gas
    if (ph != null) {
      if (fromReport('ph') ? LO('ph') : ph < 7.35) {
        const met = hco3 != null && (fromReport('hco3') ? LO('hco3') : hco3 < 22), resp = pco2 != null && (fromReport('pco2') ? HI('pco2') : pco2 > 6);
        let t = 'Acidaemia (pH ' + fmt(ph) + ')';
        if (met) {
          t += ': metabolic acidosis';
          const exp = (1.5 * hco3 + 8) * 0.133;   // Winter's formula, kPa
          if (pco2 != null) t += pco2 > exp + 0.3 ? ' with an additional respiratory acidosis (pCO₂ above the expected ' + fmt(Math.round(exp * 10) / 10) + ' kPa)' : pco2 < exp - 0.3 ? ' with an additional respiratory alkalosis (pCO₂ below the expected ' + fmt(Math.round(exp * 10) / 10) + ' kPa)' : ', appropriately compensated';
        } else if (resp) t += ': respiratory acidosis' + (hco3 != null && hco3 > 29 ? ' with metabolic compensation (chronic or acute-on-chronic)' : '');
        o.push(t + '.');
      } else if (fromReport('ph') ? HI('ph') : ph > 7.45) {
        const t = pco2 != null && pco2 < 4.7 ? ': respiratory alkalosis' : hco3 != null && hco3 > 29 ? ': metabolic alkalosis' : '';
        o.push('Alkalaemia (pH ' + fmt(ph) + ')' + t + '.');
      }
    }
    if (HI('lact')) o.push((lact >= 4 ? 'Markedly raised' : 'Raised') + ' lactate (' + val('lact') + ').');
    // Inflammation
    const crp = v('crp');
    if (HI('crp')) o.push((crp > 100 ? 'Markedly raised' : 'Raised') + ' CRP (' + val('crp') + ').');
    // Liver
    const alt = v('alt'), alp = v('alp'), altU = upper('alt', 40), alpU = upper('alp', 130);
    if (HI('alt') || HI('alp')) {
      if (alt != null && alp != null) {
        const R = (alt / altU) / (alp / alpU);
        o.push('Abnormal liver tests, ' + (R >= 5 ? 'hepatocellular' : R <= 2 ? 'cholestatic' : 'mixed') + ' pattern (R ratio ' + fmt(Math.round(R * 10) / 10) + '; ' + val('alt') + ', ' + val('alp') + ').');
      } else o.push('Raised ' + (HI('alt') ? val('alt') : val('alp')) + '.');
    }
    const bili = v('bili'), alb = v('alb');
    if (HI('bili')) o.push('Raised bilirubin (' + val('bili') + ').');
    if (LO('alb')) o.push('Low albumin (' + val('alb') + ').');
    // Calcium, magnesium, phosphate
    let ca = v('adjca'), calc = false;
    if (ca == null && v('ca') != null && alb != null) { ca = v('ca') + 0.02 * (40 - alb); calc = true; }
    if (ca != null) {
      const cat = calc ? 'calculated adjusted calcium ' + fmt(Math.round(ca * 100) / 100) + ' mmol/L' : val('adjca');
      if (calc ? ca > 2.6 : HI('adjca')) o.push('Hypercalcaemia' + (ca >= 3.5 ? ', severe' : ca >= 3 ? ', moderate' : '') + ' (' + cat + ').');
      else if (calc ? ca < 2.2 : LO('adjca')) o.push('Hypocalcaemia' + (ca < 1.9 ? ', marked' : '') + ' (' + cat + ').');
    }
    const mg = v('mg'), phos = v('phos');
    if (LO('mg')) o.push('Hypomagnesaemia (' + val('mg') + ').');
    if (LO('phos')) o.push('Hypophosphataemia (' + val('phos') + ').');
    else if (HI('phos')) o.push('Hyperphosphataemia (' + val('phos') + ').');
    // Coagulation
    const inr = v('inr');
    if (HI('inr')) o.push('Raised INR (' + fmt(inr) + '): anticoagulant effect, liver disease or coagulopathy.');
    // Assay-specific results: only against the limit printed on the report
    const tr = get('trop');
    if (tr) {
      if (tr.uln == null) o.push('Troponin ' + show(kept.trop) + ': compare with the assay\'s 99th centile; the report\'s limit was not read.');
      else if (tr.value > tr.uln) o.push('Troponin above the assay\'s upper limit (' + show(kept.trop) + ', limit ' + tr.uln + ')' + (tr.value > 5 * tr.uln ? ', more than 5 times the limit' : '') + '. Interpret with the time since symptom onset and the change on a repeat sample.');
      else o.push('Troponin within the assay\'s limit (' + show(kept.trop) + '). A single early result does not exclude myocardial infarction; interpret with the time since symptom onset.');
    }
    const ck = get('ck'), ckU = ck && ck.uln != null ? ck.uln : 200;
    if (ck && ck.value > 5 * ckU) o.push('CK more than 5 times the upper limit (' + show(kept.ck) + '), in the range seen in rhabdomyolysis.');
    else if (ck && ck.value > ckU) o.push('Raised CK (' + show(kept.ck) + ').');
    const dd = get('ddim');
    if (dd && dd.uln != null) o.push(dd.value > dd.uln ? 'D-dimer above the assay cut-off (' + show(kept.ddim) + '): non-specific; it helps exclude VTE only when the clinical probability is low.' : 'D-dimer below the assay cut-off (' + show(kept.ddim) + ').');
    ['bnp', 'nt'].forEach(x => { const r = get(x); if (r && r.uln != null && r.value > r.uln) o.push(BY[x].name + ' above the assay limit (' + show(kept[x]) + '): supports heart failure as a cause of breathlessness; also raised in renal impairment, atrial fibrillation, PE and sepsis.'); });
    const lip = get('lip'), amy = get('amyl');
    if (lip && lip.uln != null && lip.value > 3 * lip.uln) o.push('Lipase more than 3 times the upper limit (' + show(kept.lip) + '): meets the biochemical criterion for acute pancreatitis (revised Atlanta).');
    else if (amy && amy.value > 3 * (amy.uln != null ? amy.uln : 110)) o.push('Amylase more than 3 times the upper limit (' + show(kept.amyl) + '): meets the biochemical criterion for acute pancreatitis (revised Atlanta).');
    const a1c = kept.hba1c;
    if (a1c && ((a1c.unit === '%' && a1c.value >= 6.5) || (a1c.unit !== '%' && a1c.value >= 48))) o.push('HbA1c in the diabetes range (' + show(a1c) + ').');
    return o;
  }

  // ---------- Interface ----------
  const panel = $('labs-panel'), msg = $('labs-msg'), file = $('labs-file'), list = $('labs-kept');
  let photoURL = '';
  function closePanel() { if (photoURL) URL.revokeObjectURL(photoURL); photoURL = ''; file.value = ''; panel.replaceChildren(); }
  function changed() { renderKept(); card.dispatchEvent(new Event('change', { bubbles: true })); }

  async function fromImage(blob) {
    closePanel(); msg.textContent = '';
    photoURL = URL.createObjectURL(blob);
    const wrap = document.createElement('div'); wrap.className = 'photo-wrap';
    const a = document.createElement('a'); a.href = photoURL; a.target = '_blank'; a.rel = 'noopener'; a.className = 'photo-thumb'; a.setAttribute('aria-label', 'Open the image full size to compare');
    const img = document.createElement('img'); img.src = photoURL; img.alt = 'The lab results being read'; a.append(img);
    const body = document.createElement('div'); body.className = 'photo-body';
    const status = document.createElement('p'); status.className = 'hint'; status.id = 'labs-status'; status.setAttribute('role', 'status'); status.textContent = 'Preparing the text reader on this device…';
    body.append(status); wrap.append(a, body); panel.append(wrap);
    // Camera photos: choose the part with the results first, so the frame, taskbar and desk are not read.
    let crop = null;
    const photo = !!(window.edOCR.isPhoto && await window.edOCR.isPhoto(blob));
    if (photo) {
      status.textContent = 'Finding the results on the photo…';
      let guess = { x: 0, y: 0, w: 1, h: 1 }; try { guess = await window.edOCR.suggestCrop(blob); } catch (e) { }
      wrap.hidden = true;
      crop = await chooseArea(photoURL, guess);
      wrap.hidden = false;
      if (crop === 'cancel') { closePanel(); return; }
    }
    let text = '';
    const stop = new AbortController();
    const cancel = btn('Cancel', () => { stop.abort(); closePanel(); }, 'secondary'); body.append(cancel);
    try { text = await window.edOCR.recognise(blob, t => { status.textContent = t; }, { labs: true, photo, crop, signal: stop.signal }); }
    catch (e) { if (stop.signal.aborted) return; status.textContent = (e && e.message) || 'The image could not be read.'; cancel.remove(); body.append(btn('Close', closePanel, 'secondary')); return; }
    cancel.remove();
    // Rows rebuilt from word positions come first, so a table read column by column still pairs names with results.
    const rows = window.edOCR.rows ? window.edOCR.rows() : '';
    review(parse(rows + '\n' + text), rows || text, body, status, window.edOCR.unsure ? window.edOCR.unsure() : null);
  }
  // A box over the photo: drag to move, drag a corner to resize. Keyboard: arrows move, Shift+arrows resize.
  function chooseArea(url, r0) {
    return new Promise(done => {
      let r = Object.assign({}, r0);
      const box = document.createElement('div'); box.className = 'crop-step';
      const hint = document.createElement('p'); hint.className = 'hint'; hint.id = 'crop-hint';
      hint.textContent = 'Drag the box over the test names, results and ranges. Leave out the screen edges, taskbar and desk: the smaller the area, the faster and more accurate the reading.';
      const stage = document.createElement('div'); stage.className = 'crop';
      const img = document.createElement('img'); img.src = url; img.alt = 'The photo of the lab results'; img.draggable = false;
      const sel = document.createElement('div'); sel.className = 'crop-box'; sel.tabIndex = 0; sel.setAttribute('role', 'group');
      sel.setAttribute('aria-label', 'Area to read. Arrow keys move it; Shift and arrow keys resize it.'); sel.setAttribute('aria-describedby', 'crop-hint');
      ['nw', 'ne', 'sw', 'se'].forEach(c => { const h = document.createElement('span'); h.className = 'crop-h ' + c; h.dataset.c = c; sel.append(h); });
      stage.append(img, sel);
      const place = () => { sel.style.left = r.x * 100 + '%'; sel.style.top = r.y * 100 + '%'; sel.style.width = r.w * 100 + '%'; sel.style.height = r.h * 100 + '%'; };
      const clamp = () => { const m = 0.06; r.w = Math.max(m, Math.min(1, r.w)); r.h = Math.max(m, Math.min(1, r.h)); r.x = Math.max(0, Math.min(1 - r.w, r.x)); r.y = Math.max(0, Math.min(1 - r.h, r.y)); };
      place();
      let drag = null;
      sel.addEventListener('pointerdown', e => { e.preventDefault(); sel.setPointerCapture(e.pointerId); const b = stage.getBoundingClientRect(); drag = { c: e.target.dataset.c || 'move', x: e.clientX, y: e.clientY, r: Object.assign({}, r), W: b.width, H: b.height }; });
      sel.addEventListener('pointermove', e => {
        if (!drag) return;
        const dx = (e.clientX - drag.x) / drag.W, dy = (e.clientY - drag.y) / drag.H, o = drag.r;
        if (drag.c === 'move') { r.x = o.x + dx; r.y = o.y + dy; r.w = o.w; r.h = o.h; }
        else {
          let x0 = o.x, y0 = o.y, x1 = o.x + o.w, y1 = o.y + o.h;
          if (drag.c.includes('w')) x0 = Math.min(x1 - 0.06, Math.max(0, x0 + dx)); else x1 = Math.max(x0 + 0.06, Math.min(1, x1 + dx));
          if (drag.c.includes('n')) y0 = Math.min(y1 - 0.06, Math.max(0, y0 + dy)); else y1 = Math.max(y0 + 0.06, Math.min(1, y1 + dy));
          r = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
        }
        clamp(); place();
      });
      const end = () => { drag = null; };
      sel.addEventListener('pointerup', end); sel.addEventListener('pointercancel', end);
      sel.addEventListener('keydown', e => {
        const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!k) return;
        e.preventDefault(); const st = 0.02;
        if (e.shiftKey) { r.w += k[0] * st; r.h += k[1] * st; } else { r.x += k[0] * st; r.y += k[1] * st; }
        clamp(); place();
      });
      const acts = document.createElement('div'); acts.className = 'actions';
      const finish = v => { box.remove(); done(v); };
      acts.append(btn('Read this area', () => finish(Object.assign({}, r))), btn('Read the whole photo', () => finish(null), 'secondary'), btn('Cancel', () => finish('cancel'), 'secondary'));
      box.append(hint, stage, acts);
      panel.append(box);
      sel.focus({ preventScroll: true });
      box.scrollIntoView({ block: 'nearest' });
    });
  }

  function fromText(text) {
    closePanel(); msg.textContent = '';
    const body = document.createElement('div'); body.className = 'photo-body';
    const status = document.createElement('p'); status.className = 'hint'; status.id = 'labs-status'; status.setAttribute('role', 'status');
    body.append(status); panel.append(body);
    review(parse(text), text, body, status);
  }
  function btn(text, fn, cls, id) { const b = document.createElement('button'); b.type = 'button'; if (cls) b.className = cls; if (id) b.id = id; b.textContent = text; b.onclick = fn; return b; }

  function review(found, text, body, status, unsure) {
    const img = !!unsure;   // image-only checks: pasted or typed text is exact
    unsure = unsure || new Set();
    const keys = A.map(a => a.k).filter(k => found[k]);
    status.textContent = keys.length ? 'Check each result against the report. Only ticked results go into the note; anything unclear is left unticked.' : 'No results were recognised. Try a sharper, straight-on image, or paste the results as text.';
    const table = document.createElement('div'); table.className = 'labs-review';
    keys.forEach(k => {
      const r = found[k], a = BY[k], row = document.createElement('div'); row.className = 'photo-row';
      const lab = document.createElement('label'); lab.className = 'photo-check';
      const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = true; cb.dataset.k = k; lab.append(cb, a.name);
      const inp = document.createElement('input'); inp.type = 'number'; inp.step = 'any'; inp.inputMode = 'decimal'; inp.value = fmt(r.value); inp.dataset.k = k;
      inp.setAttribute('aria-label', a.name + ' value read from the report');
      const u = document.createElement('span'); u.className = 'photo-unit'; u.textContent = (r.cmp ? r.cmp + ' ' : '') + r.unit;
      const flag = document.createElement('span'); flag.className = 'labs-flag';
      const note = document.createElement('span'); note.className = 'labs-range'; note.textContent = 'Range ' + rangeText(r);
      const warn = document.createElement('span'); warn.className = 'photo-note';
      const paint = () => {
        const val = Number(inp.value), f = flagOf({ ...r, value: val }); flag.textContent = f ? f.charAt(0).toUpperCase() + f.slice(1) : ''; flag.dataset.flag = f;
        const w = [], lim = PLAUSIBLE[k], si = val * r.toSI;
        if (lim && (si < lim[0] || si > lim[1])) w.push('unusual value: check it against the report');
        if (r.reportFlag && (r.reportFlag === 'high' || r.reportFlag === 'low') && f && f !== r.reportFlag) w.push('the report flags it ' + r.reportFlag + ': check the value and range');
        if (r.reportFlag && (r.reportFlag === 'high' || r.reportFlag === 'low') && !f && r.range) w.push('the report flags it ' + r.reportFlag + ' but it is inside the range read: check');
        if (img && found.stars && val === r.value && f && f !== 'flagged' && !r.reportFlag) w.push('outside the range but not flagged on the report: check the value');
        if (img && found.stars && val === r.value && !f && r.reportFlag === 'flagged' && r.range && !(r.value === r.range[0] || r.value === r.range[1])) w.push('flagged on the report but inside the range read: check');
        if (r.misfit) w.push('the range beside it (' + r.misfit + ') does not fit this test: the row may be shifted, so this result may belong to another test');
        if (img && r.edge && val === r.value) w.push('same as a range limit: check it is the result');
        if (r.decimal && val === r.value) w.push('decimal point missing in the image? read as ' + fmt(r.value * 10) + ', shown as ' + fmt(r.value) + ': check');
        if (r.repaired) w.push('range read without decimal points; corrected to ' + r.range.join('–'));
        if (unsure.has(String(r.value)) && val === r.value) w.push('unclear in the image: check it, then tick');
        warn.textContent = w.join('; '); return w.length && !(w.length === 1 && r.repaired);
      };
      inp.oninput = () => { paint(); cb.checked = inp.value !== ''; };
      if (paint()) cb.checked = false;
      row.append(lab, inp, u, flag, note, warn); table.append(row);
    });
    body.append(table);
    const raw = document.createElement('details'); raw.className = 'photo-raw';
    const sum = document.createElement('summary'); sum.textContent = 'Text read from the report';
    const pre = document.createElement('pre'); pre.textContent = text.split('\n').filter(l => l.trim()).slice(0, 80).join('\n');
    raw.append(sum, pre); body.append(raw);
    const actions = document.createElement('div'); actions.className = 'actions';
    if (keys.length) actions.append(btn('Add to note', () => {
      table.querySelectorAll('input[type=checkbox]').forEach(cb => {
        if (!cb.checked) return;
        const k = cb.dataset.k, v = Number(table.querySelector('input[type=number][data-k="' + k + '"]').value);
        if (Number.isFinite(v)) kept[k] = { ...found[k], value: v };
      });
      closePanel(); msg.textContent = 'Results added to the note. The image has been discarded.'; changed();
    }, '', 'labs-add'));
    actions.append(btn(keys.length ? 'Discard' : 'Close', () => { closePanel(); }, 'secondary'));
    body.append(actions);
  }

  function renderKept() {
    list.replaceChildren();
    const ks = A.map(a => a.k).filter(k => kept[k]);
    if (!ks.length) return;
    const lbl = document.createElement('span'); lbl.className = 'lbl'; lbl.textContent = 'Results in the note';
    const ul = document.createElement('ul'); ul.className = 'score-list';
    ks.forEach(k => {
      const r = kept[k], f = flagOf(r), li = document.createElement('li'), t = document.createElement('span');
      t.textContent = BY[k].name + ' ' + show(r) + (f ? ' (' + f + ')' : '') + ' · range ' + rangeText(r);
      if (f) li.className = 'labs-abn';
      li.append(t, btn('Remove', () => { delete kept[k]; changed(); }, 'secondary'));
      li.lastChild.setAttribute('aria-label', 'Remove ' + BY[k].name + ' from the note');
      ul.append(li);
    });
    list.append(lbl, ul);
    const c = interpret();
    const box = document.createElement('div'); box.className = 'labs-interp-box';
    const h = document.createElement('span'); h.className = 'lbl'; h.textContent = 'Interpretation';
    const p = document.createElement('p'); p.className = 'hint'; p.textContent = c.length ? '' : 'No abnormal results or patterns found.';
    const ul2 = document.createElement('ul'); ul2.className = 'labs-interp-list'; ul2.id = 'labs-interp-list';
    c.forEach(t => { const li = document.createElement('li'); li.textContent = t; ul2.append(li); });
    const l = document.createElement('label'); l.className = 'photo-check';
    const cb = document.createElement('input'); cb.type = 'checkbox'; cb.id = 'labs-interp'; cb.checked = interpOn;
    cb.onchange = () => { interpOn = cb.checked; card.dispatchEvent(new Event('change', { bubbles: true })); };
    l.append(cb, 'Include the interpretation and calculations in the note');
    box.append(h); if (c.length) box.append(ul2); else box.append(p);
    const cs = calculations();
    if (cs.length) { const h2 = document.createElement('span'); h2.className = 'lbl'; h2.textContent = 'Calculations'; const ul3 = document.createElement('ul'); ul3.className = 'labs-interp-list'; ul3.id = 'labs-calc-list'; cs.forEach(t => { const li = document.createElement('li'); li.textContent = t; ul3.append(li); }); box.append(h2, ul3); }
    box.append(l);
    const src = document.createElement('p'); src.className = 'hint'; src.textContent = 'Worked out on this device. Abnormal means outside your laboratory\'s range read from the report; where the report shows none, the ' + (LOCAL[localKey] ? LOCAL[localKey].name + ' range' : 'typical adult range') + ' is used. Severity grades and criteria: WHO, KDIGO, JBDS, revised Atlanta. It describes abnormalities; it does not recommend treatment.';
    box.append(src); list.append(box);
  }

  // Which ranges to use when a report's own range is not read.
  {
    const lab = document.createElement('label'); lab.className = 'labs-local';
    lab.append('Ranges when the report\'s range is not read');
    const sel = document.createElement('select'); sel.id = 'labs-local';
    [...Object.entries(LOCAL).map(([k, L]) => [k, L.name]), ['typical', 'Typical adult ranges']].forEach(([k, n]) => { const o = document.createElement('option'); o.value = k; o.textContent = n; sel.append(o); });
    sel.value = localKey;
    sel.onchange = () => { localKey = sel.value; try { localStorage.setItem('ed-lab-ranges', localKey); } catch (e) { }
      // Results already kept switch to the chosen ranges unless their range came from the report.
      Object.values(kept).forEach(r => { if (r.rangeFrom === 'report') return; const a = BY[r.k], u = a.units.find(x => x.label === r.unit) || a.units[0], lr = localRange(a, u);
        if (lr) { r.range = lr; r.rangeFrom = 'local'; } else if (u.range) { r.range = u.range.slice(); r.rangeFrom = 'typical'; } else { r.range = null; r.rangeFrom = ''; } });
      changed(); };
    lab.append(sel); $('labs-msg').before(lab);
  }

  // PDF reports: the text inside the PDF is read directly (exact, no OCR). A scanned PDF has no text,
  // so its pages are drawn as a picture and read like a screenshot. All on this device.
  let pdfLib = null;
  function loadPdf() {
    if (pdfLib) return pdfLib;
    pdfLib = new Promise((res, rej) => {
      const done = () => { const L = window.pdfjsLib; L.GlobalWorkerOptions.workerSrc = 'vendor/pdfjs/pdf.worker.min.js'; res(L); };
      if (window.pdfjsLib) return done();
      const sc = document.createElement('script'); sc.src = 'vendor/pdfjs/pdf.min.js'; sc.onload = done;
      sc.onerror = () => { pdfLib = null; rej(new Error('The PDF reader could not load. Open the page once with a connection; after that it works offline.')); };
      document.head.append(sc);
    });
    return pdfLib;
  }
  const isPdf = async b => /pdf/i.test(b.type || '') || /\.pdf$/i.test(b.name || '') || (await b.slice(0, 5).text().catch(() => '')) === '%PDF-';
  // Rebuilds printed rows from the PDF's text pieces: same height = same row, wide gaps become tabs (one column each).
  function pdfRows(items) {
    const bits = items.filter(it => it.str && it.str.trim()).map(it => ({ s: it.str, x: it.transform[4], y: it.transform[5], w: it.width || 0, h: Math.abs(it.transform[3]) || 10 }));
    bits.sort((a, b) => b.y - a.y || a.x - b.x);
    const rows = [];
    for (const b of bits) { const r = rows.find(r => Math.abs(r.y - b.y) <= Math.max(2, b.h * 0.35)); r ? r.bits.push(b) : rows.push({ y: b.y, bits: [b] }); }
    rows.sort((a, b) => b.y - a.y);
    return rows.map(r => { r.bits.sort((a, b) => a.x - b.x); let out = '', end = null;
      for (const b of r.bits) { if (end != null) out += b.x - end > b.h * 1.2 ? '\t' : (b.x - end > b.h * 0.15 ? ' ' : ''); out += b.s; end = b.x + b.w; }
      return out.trim(); }).filter(Boolean).join('\n');
  }
  async function fromPdf(blob) {
    closePanel(); msg.textContent = 'Opening the PDF on this device…';
    let doc;
    try { doc = await (await loadPdf()).getDocument({ data: new Uint8Array(await blob.arrayBuffer()), isEvalSupported: false, disableFontFace: true }).promise; }
    catch (e) { msg.textContent = /password/i.test(e && e.name || '') ? 'This PDF is password-protected. Open it, take a screenshot, and read that instead.' : (e.message && /PDF reader/.test(e.message) ? e.message : 'This PDF could not be opened. Try a screenshot of it instead.'); return; }
    const n = Math.min(doc.numPages, 6); let text = '';
    for (let i = 1; i <= n; i++) text += pdfRows((await (await doc.getPage(i)).getTextContent()).items) + '\n';
    if (text.replace(/\s/g, '').length >= 30) { msg.textContent = ''; fromText(text); if ($('labs-status')) $('labs-status').textContent = 'Read from the text inside the PDF (' + n + (n === 1 ? ' page' : ' pages') + (doc.numPages > n ? ' of ' + doc.numPages : '') + '). ' + $('labs-status').textContent; return; }
    // Scanned PDF: draw up to three pages, one under the other, and read the picture.
    msg.textContent = 'This PDF is a scan; reading it as a picture…';
    const pages = [];
    for (let i = 1; i <= Math.min(n, 3); i++) { const pg = await doc.getPage(i), vp0 = pg.getViewport({ scale: 1 }), vp = pg.getViewport({ scale: Math.min(3, 1700 / vp0.width) });
      const c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height); const cx = c.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, c.width, c.height);
      await pg.render({ canvasContext: cx, viewport: vp }).promise; pages.push(c); }
    const all = document.createElement('canvas'); all.width = Math.max(...pages.map(c => c.width)); all.height = pages.reduce((h, c) => h + c.height, 0);
    const ax = all.getContext('2d'); ax.fillStyle = '#fff'; ax.fillRect(0, 0, all.width, all.height); let y = 0; for (const c of pages) { ax.drawImage(c, 0, y); y += c.height; }
    const png = await new Promise(r => all.toBlob(r, 'image/png'));
    msg.textContent = ''; fromImage(png);
  }

  // One page of a PDF as a picture, for the ECG and X-ray readers.
  async function pdfPage(blob) { const doc = await (await loadPdf()).getDocument({ data: new Uint8Array(await blob.arrayBuffer()), isEvalSupported: false }).promise, pg = await doc.getPage(1), v0 = pg.getViewport({ scale: 1 }), vp = pg.getViewport({ scale: Math.min(4, 2200 / Math.max(v0.width, v0.height)) }), c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); await pg.render({ canvasContext: x, viewport: vp }).promise; return c; }

  $('labs-btn').onclick = () => { msg.textContent = ''; file.click(); };
  // Copied into memory straight away: a picked phone photo can stop being readable while the area is chosen.
  file.onchange = async () => {
    const f = file.files && file.files[0]; if (!f) return;
    let b; try { b = await window.edOCR.hold(f); } catch (e) { msg.textContent = e.message; file.value = ''; return; }
    file.value = ''; if (await isPdf(b)) fromPdf(b).catch(e => { msg.textContent = 'This PDF could not be read: ' + (e.message || e); }); else fromImage(b);
  };
  window.edOCR.pasteSupport($('labs-paste'), $('labs-paste-zone'), msg, async blob => { $('labs-paste-zone').hidden = true; try { fromImage(await window.edOCR.hold(blob)); } catch (e) { msg.textContent = e.message; } }, text => { $('labs-paste-zone').hidden = true; fromText(text); });
  $('labs-textbtn').onclick = () => { const t = $('labs-text').value; if (t.trim()) { fromText(t); $('labs-text').value = ''; } };

  window.edLabLines = lines;
  window.edLabs = { pdfPage, isPdf, parse, get, kept, flagOf, fromText, fromPdf, pdfRows, interpret, calculations };
  window.edLabs.dump = () => JSON.stringify({ k: kept, i: interpOn });
  window.edLabs.load = j => { const d = JSON.parse(j); for (const k in kept) delete kept[k]; Object.assign(kept, d.k || {}); interpOn = d.i !== false; renderKept(); };
  // Sex affects anaemia thresholds: refresh the list when it changes.
  document.addEventListener('click', e => { if (Object.keys(kept).length && e.target.closest && e.target.closest('#intro')) setTimeout(renderKept, 0); });
  document.addEventListener('input', e => { if (Object.keys(kept).length && e.target && /^(age|ageunit)$|-v-/.test(e.target.id || '')) { clearTimeout(window.__labsT); window.__labsT = setTimeout(renderKept, 300); } });
  window.edLabsClear = () => { interpOn = true; for (const k in kept) delete kept[k]; closePanel(); msg.textContent = ''; renderKept(); };
})();
