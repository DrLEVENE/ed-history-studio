// X-ray reading: five regions, each with its own checklist, several views, and a short structured report for the note.
// Nothing is ever recorded as normal unless the clinician marks it so. Heart size on a PA film can also get a second look from
// a tested network (cxrai.js); nothing else has one that passed its test, and the app says so instead of guessing.
(() => {
  const $ = id => document.getElementById(id), host = $('xr-read'); if (!host) return;
  // item: [key, name, what "normal" means in the note, [abnormal options]]
  const R = {
    cxr: { name: 'Chest', film: 'chest', title: 'Chest X-ray', views: ['PA', 'AP', 'AP supine', 'AP portable', 'Lateral'], ai: true,
      quality: [['rot', 'Rotation', ['Not rotated', 'Rotated']], ['insp', 'Inspiration', ['Adequate inspiration', 'Poor inspiration']], ['exp', 'Exposure', ['Adequate exposure', 'Under-exposed', 'Over-exposed']]],
      items: [['trachea', 'A: Airway', 'trachea central, hila unremarkable', ['tracheal deviation', 'hilar enlargement']],
        ['lungs', 'B: Lung fields', 'lung fields clear', ['consolidation', 'collapse (atelectasis)', 'pulmonary oedema', 'pulmonary vascular congestion', 'interstitial opacities', 'hyperinflation', 'cavitating lesion', 'pulmonary nodule or mass', 'other lung opacity']],
        ['pleura', 'B: Pleura', 'no pneumothorax or pleural effusion seen', ['pneumothorax', 'pleural effusion', 'pleural thickening']],
        ['heart', 'C: Heart and mediastinum', 'heart size normal, mediastinum not widened', ['cardiomegaly', 'widened mediastinum', 'mediastinal shift']],
        ['dia', 'D: Diaphragm', 'diaphragm clear, no free air seen beneath it', ['free air under the diaphragm', 'blunted costophrenic angle', 'raised hemidiaphragm']],
        ['bones', 'E: Bones and soft tissues', 'no bony injury seen', ['rib fracture', 'clavicle fracture', 'subcutaneous emphysema', 'bony lesion']],
        ['tubes', 'Tubes and lines', 'tubes and lines satisfactory', ['endotracheal tube position unsatisfactory', 'nasogastric tube position unsatisfactory', 'central venous catheter position unsatisfactory']]],
      red: ['pneumothorax', 'free air under the diaphragm', 'widened mediastinum', 'mediastinal shift', 'tracheal deviation', 'endotracheal tube position unsatisfactory', 'nasogastric tube position unsatisfactory'],
      warn: s => [s.view && /^AP/.test(s.view) && 'AP film: the heart and mediastinum look larger than they are.', /supine/.test(s.view || '') && 'Supine film: a pneumothorax, an effusion or free air can be hidden.', has(s, 'pneumothorax') && 'Tension pneumothorax is a clinical diagnosis: treat the patient, not the film.'],
      limit: 'A chest film can miss a small pneumothorax, early pneumonia, rib fractures and pulmonary embolism.' },
    axr: { name: 'Abdomen', film: 'abdomen', title: 'Abdominal X-ray', views: ['Supine', 'Erect', 'Left lateral decubitus'],
      quality: [['cov', 'Coverage', ['Diaphragm to pubis included', 'Incomplete coverage']], ['exp', 'Exposure', ['Adequate exposure', 'Under-exposed', 'Over-exposed']]],
      items: [['gas', 'Bowel gas pattern', 'bowel gas pattern unremarkable, gas seen distally', ['dilated small bowel with valvulae conniventes', 'dilated large bowel with haustral markings', 'no distal bowel gas', 'generalised dilatation suggesting ileus', 'air-fluid levels']],
        ['volv', 'Volvulus pattern', 'no volvulus pattern seen', ['pattern suggesting sigmoid volvulus', 'pattern suggesting caecal volvulus']],
        ['air', 'Gas outside the bowel lumen', 'no free, intramural or portal venous gas seen', ['pneumoperitoneum', 'pneumatosis intestinalis', 'portal venous gas']],
        ['stool', 'Faecal loading', 'no marked faecal loading', ['faecal loading']],
        ['calc', 'Calcification and stones', 'no radiopaque calculus or abnormal calcification seen', ['possible urinary tract calculus', 'abnormal calcification', 'possible gallstone']],
        ['fb', 'Foreign body', 'no radiopaque foreign body seen', ['radiopaque foreign body']], ['bones', 'Bones', 'visible bones unremarkable', ['bony abnormality']]],
      red: ['pneumoperitoneum', 'pneumatosis intestinalis', 'portal venous gas', 'pattern suggesting sigmoid volvulus', 'pattern suggesting caecal volvulus', 'dilated large bowel with haustral markings', 'dilated small bowel with valvulae conniventes'],
      warn: s => [s.view === 'Supine' && 'Supine film: fluid levels and free air cannot be excluded. An erect chest X-ray is better for free air.'],
      limit: 'A negative abdominal film does not exclude obstruction or perforation.' },
    cs: { name: 'C-spine', film: 'c-spine', title: 'Cervical spine X-ray', views: ['Lateral', 'AP', 'Open-mouth (odontoid)'],
      quality: [['cov', 'Coverage', ['C1 to C7/T1 seen', 'C7/T1 not seen', 'C1/C2 not seen']], ['rot', 'Rotation', ['Not rotated', 'Rotated']]],
      items: [['align', 'Alignment (anterior, posterior and spinolaminar lines)', 'alignment maintained', ['step in the anterior line', 'step in the posterior line', 'step in the spinolaminar line', 'subluxation', 'dislocation']],
        ['body', 'Vertebral bodies', 'vertebral body heights maintained', ['possible fracture', 'loss of vertebral body height']], ['disc', 'Disc spaces', 'disc spaces preserved', ['disc space narrowing', 'disc space widening']],
        ['soft', 'Prevertebral soft tissues', 'prevertebral soft tissues not widened', ['prevertebral soft tissue swelling']], ['dens', 'Odontoid and C1/C2', 'odontoid and atlantoaxial alignment unremarkable', ['possible odontoid fracture', 'widened atlantodental interval', 'asymmetry of the lateral masses']],
        ['deg', 'Degenerative change', 'no significant degenerative change', ['degenerative changes']]],
      red: ['subluxation', 'dislocation', 'possible fracture', 'possible odontoid fracture', 'step in the anterior line', 'step in the posterior line', 'step in the spinolaminar line', 'widened atlantodental interval', 'prevertebral soft tissue swelling'],
      warn: s => [/not seen/.test(s.q.cov || '') && 'The film is inadequate: the part not seen needs further imaging.', s.views.length < 3 && 'A trauma series needs lateral, AP and open-mouth views.'],
      limit: 'Plain films do not clear the cervical spine. Keep immobilisation until cleared clinically or by CT.' },
    ls: { name: 'L-spine', film: 'lumbar spine', title: 'Lumbar spine X-ray', views: ['Lateral', 'AP', 'Oblique'],
      quality: [['cov', 'Coverage', ['L1 to S1 seen', 'Incomplete coverage']], ['exp', 'Exposure', ['Adequate exposure', 'Under-exposed', 'Over-exposed']]],
      items: [['align', 'Alignment', 'alignment maintained', ['spondylolisthesis', 'scoliosis', 'loss of lumbar lordosis']], ['body', 'Vertebral bodies', 'vertebral body heights maintained', ['compression deformity', 'possible fracture']], ['pars', 'Posterior elements', 'no pars defect seen', ['possible spondylolysis', 'possible posterior element fracture']],
        ['disc', 'Disc spaces', 'disc spaces preserved', ['disc space narrowing']], ['deg', 'Degenerative change', 'no significant degenerative change', ['osteophytes', 'degenerative changes']], ['les', 'Bone lesions', 'no focal bony lesion seen', ['lytic lesion', 'sclerotic lesion']], ['si', 'Sacroiliac joints', 'sacroiliac joints unremarkable', ['sacroiliac joint abnormality']]],
      red: ['possible fracture', 'possible posterior element fracture', 'compression deformity', 'lytic lesion'], warn: () => [],
      limit: 'Plain films can miss fractures and do not show the cord, cauda equina or discs. Red flags or neurological signs need further imaging.' },
    sk: { name: 'Skull', film: 'skull / face', title: 'Skull X-ray', views: ['AP', 'Lateral', "Towne's", 'Occipitomental'],
      quality: [['rot', 'Rotation', ['Not rotated', 'Rotated']], ['exp', 'Exposure', ['Adequate exposure', 'Under-exposed', 'Over-exposed']]],
      items: [['vault', 'Skull vault', 'no vault fracture seen', ['possible linear fracture', 'possible depressed fracture', 'displaced fracture']], ['sut', 'Sutures', 'sutures not widened', ['sutural widening']], ['face', 'Facial bones', 'no facial bone injury seen', ['possible facial bone fracture']],
        ['sinus', 'Sinuses', 'sinuses clear', ['sinus opacification', 'air-fluid level in a sinus']], ['fb', 'Foreign body', 'no radiopaque foreign body seen', ['radiopaque foreign body']], ['les', 'Bone lesions', 'no focal bony lesion seen', ['lytic lesion', 'sclerotic lesion']]],
      red: ['possible linear fracture', 'possible depressed fracture', 'displaced fracture', 'air-fluid level in a sinus', 'sutural widening'], warn: () => ['Sutures and vessel grooves can look like fractures.'],
      limit: 'A skull film never excludes intracranial bleeding, brain injury or a significant skull injury.' }
  };
  const KEYS = Object.keys(R), fresh = () => ({ view: '', views: [], q: {}, st: {}, ab: {}, site: '', imp: '', add: false, pics: [], ai: null, date: '', time: '', edited: null }); let S = {}, cur = '', job = null;
  const has = (s, t) => Object.keys(s.ab).some(k => s.st[k] === 'ab' && s.ab[k].includes(t)), and = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '', cap = t => t.charAt(0).toUpperCase() + t.slice(1), bare = t => t.replace(/\s+/g, ' ').trim().replace(/[.;,\s]+$/, '');
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, B = (t, c, fn) => { const b = el('button', c, t); b.type = 'button'; b.onclick = fn; return b; };
  const age = () => { const a = parseFloat($('age').value); return a >= 0 ? $('ageunit').value === 'years' ? a : 0 : null; };

  // ---------- Report ----------
  function report(k) {
    const s = S[k], r = R[k], ab = [], ok = [], no = [];
    r.items.forEach(([key, name, norm]) => { const v = s.st[key]; if (v === 'ab' && (s.ab[key] || []).length) ab.push(and(s.ab[key])); else if (v === 'ok') ok.push(norm); else if (v !== 'na' && key !== 'tubes') no.push(name.replace(/^[A-E]: /, '').toLowerCase()); });
    const q = r.quality.map(([key]) => s.q[key]).filter(Boolean), slug = r.film.replace(/[^a-z]+/g, '-'), second = $('xr2-f-' + slug) && $('xr2-f-' + slug).checked && !$('xr1-f-' + slug).checked, xr = window.edXrayHead ? window.edXrayHead(second ? 2 : 1) : '', site = bare(s.site), when = [s.date && window.edRecord.longDate(s.date), s.time].filter(Boolean).join(', ');
    return { examination: r.title, when, film: xr, views: s.views.length ? and(s.views) : '', quality: q.length ? cap(q.join(', ').toLowerCase().replace(/\b(c1|c2|c7|t1|l1|s1)\b/g, x => x.toUpperCase())) : '', findings: [ab.length && cap(ab.join('; ')) + (site ? ' (' + site + ')' : ''), ok.length && cap(ok.join('; '))].filter(Boolean).join('. '), notAssessed: no, impression: bare(s.imp), limitations: r.limit, abnormal: ab.length, any: ab.length + ok.length > 0 || !!bare(s.imp) };
  }
  function line(k) {
    const s = S[k]; if (!s || !s.add) return ''; const p = report(k); if (!p.any) return '';
    return p.examination + (p.views ? ', ' + p.views + (s.views.length > 1 ? ' views' : ' view') : '') + (p.film ? ', ' + p.film : '') + (p.when ? ', ' + p.when : '') + '. ' + (p.quality ? 'Image quality: ' + p.quality.charAt(0).toLowerCase() + p.quality.slice(1) + '. ' : '') + (p.findings ? 'Findings: ' + p.findings + '. ' : '') + (p.notAssessed.length && p.findings ? 'Not assessed: ' + p.notAssessed.join(', ') + '. ' : '') + (p.impression ? 'Impression: ' + cap(p.impression) + '. ' : '') + 'Limitations: ' + p.limitations.charAt(0).toLowerCase() + p.limitations.slice(1).replace(/\.$/, '') + '. Preliminary ED reading; formal radiology report awaited.';
  }
  const alerts = k => { const s = S[k], r = R[k], red = r.red.filter(t => has(s, t)), w = (r.warn(s) || []).filter(Boolean), a = age(); if (red.length) w.unshift('Potentially critical: ' + and(red) + '. Review the patient and get senior review now.'); if (k === 'cxr' && a != null && a < 18) w.push('Child: a normal thymus can look like a wide mediastinum, and adult heart-size limits do not apply.'); return w; };
  const tell = () => host.dispatchEvent(new Event('change', { bubbles: true }));

  // ---------- Screen ----------
  function set(k, key, v, opt) { const s = S[k]; s.edited = null; if (v === s.st[key] && !opt) v = ''; s.st[key] = v; if (v !== 'ab') s.ab[key] = []; if (opt) { const a = s.ab[key] = s.ab[key] || [], i = a.indexOf(opt); if (i < 0) a.push(opt); else a.splice(i, 1); } render(); tell(); }
  function chipset(title, opts, on, fn) { const g = el('div', 'xr-group'), d = el('div', 'quick-options'); g.append(el('span', 'xr-title', title)); d.setAttribute('role', 'group'); d.setAttribute('aria-label', title); opts.forEach(o => { const l = el('label'), c = el('input'); c.type = 'checkbox'; c.checked = on(o); c.onchange = e => { e.stopPropagation(); fn(o, c.checked); }; l.append(c, ' ' + o); d.append(l); }); g.append(d); return g; }
  function render() {
    host.querySelector('.xrr-tabs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === cur))); const body = host.querySelector('.xrr-body'); const keep = body.querySelector('.xrr-pics'); if (keep && keep.dataset.k === cur) keep.remove(); body.replaceChildren(); if (!cur) { body.append(el('p', 'hint', 'Choose the part that was X-rayed.')); return; }
    const k = cur, s = S[k], r = R[k]; const pics = keep && keep.dataset.k === k && !s.redraw ? keep : pictures(k); s.redraw = false; body.append(pics);
    body.append(chipset('View' + (s.pics.length > 1 ? 's' : '') + ': confirm what you have', r.views, v => s.views.includes(v), (v, on) => { if (on) s.views.push(v); else s.views = s.views.filter(x => x !== v); s.view = s.views.find(x => x !== 'Lateral') || s.views[0] || ''; render(); tell(); }));
    r.quality.forEach(([key, name, o]) => body.append(chipset(name, o, x => s.q[key] === x, (x, on) => { s.q[key] = on ? x : ''; render(); tell(); })));
    const list = el('div', 'xrr-list'); r.items.forEach(([key, name, norm, opts]) => { const row = el('div', 'xrr-row ' + (s.st[key] || '')), top = el('div', 'xrr-top'), g = el('div', 'xrr-yn'); top.append(el('span', 'xrr-name', name)); g.setAttribute('role', 'group'); g.setAttribute('aria-label', name); [['ok', 'Normal'], ['ab', 'Abnormal']].concat(key === 'tubes' ? [['na', 'None']] : []).forEach(([v, t]) => { const b = B(t, '', () => set(k, key, v)); b.setAttribute('aria-pressed', String(s.st[key] === v)); b.dataset.v = v; g.append(b); }); top.append(g); row.append(top); row.dataset.key = key;
      if (s.st[key] === 'ab') { row.append(chipset('What is abnormal?', opts, x => (s.ab[key] || []).includes(x), x => set(k, key, 'ab', x))); if (!(s.ab[key] || []).length) row.append(el('p', 'hint', 'Choose at least one, or nothing is written for this row.')); } else if (s.st[key] === 'ok') row.append(el('p', 'hint', cap(norm) + '.')); list.append(row); }); body.append(list);
    const f = el('div', 'fields'), inp = (lab, val, ph, fn, id) => { const l = el('label', null, lab), i = el('input'); i.value = val; i.placeholder = ph; i.id = id; i.oninput = e => { e.stopPropagation(); fn(i.value); preview(); tell(); }; l.append(i); return l; }; f.append(inp('Side and site of the abnormality', s.site, 'e.g. right lower zone', v => { s.site = v; }, 'xrr-site'), inp('Your impression', s.imp, 'e.g. right lower lobe pneumonia', v => { s.imp = v; }, 'xrr-imp')); body.append(f);
    const pv = el('p', 'hint xr-preview'); pv.id = 'xrr-line'; pv.setAttribute('role', 'status'); const al = el('p', 'hint ecg-alert'); al.id = 'xrr-alert'; al.setAttribute('role', 'status'); const act = el('div', 'actions'), add = B(s.add ? 'Remove from the note' : 'Add to clinical note', s.add ? 'secondary' : '', () => { s.add = !s.add; render(); tell(); }); add.id = 'xrr-add'; act.append(add, B('Clear this region', 'secondary', () => { closePics(s); S[k] = fresh(); S[k].date = window.edRecord.isoDate(new Date()); s.redraw = true; S[k].redraw = true; render(); tell(); })); body.append(al, pv, act); preview();
  }
  function preview() { const k = cur, s = S[k]; if (!s || !$('xrr-line')) return; const was = s.add; s.add = true; const l = line(k); s.add = was; $('xrr-line').textContent = l ? (was ? 'In the note: ' : 'Not in the note yet: ') + l : 'Nothing marked yet. Anything you leave blank is never written as normal.'; const a = alerts(k); $('xrr-alert').textContent = a.join(' '); $('xrr-alert').hidden = !a.length; $('xrr-add').disabled = !l && !was; }

  // ---------- Pictures ----------
  const closePics = s => { s.pics.forEach(p => { p.viewer && p.viewer.close(); p.canvas.width = p.canvas.height = 1; }); s.pics = []; s.ai = null; };
  function pictures(k) {
    const s = S[k], box = el('div', 'xrr-pics'); box.dataset.k = k; const note = el('p', 'hint'); note.setAttribute('role', 'status'); note.id = 'xrr-msg';
    const p = window.edView.picker({ id: 'xrr', accept: 'image/*,.dcm,application/dicom,application/pdf,.pdf', multiple: true, onerror: t => { note.textContent = t; }, onfile: async (b, f) => { note.textContent = 'Opening the picture on this device…'; try { await addPic(k, b, f); note.textContent = ''; } catch (e) { note.textContent = e.message || 'This picture could not be opened.'; } } });
    box.append(el('p', 'hint', r1(k)), p.el, ...p.inputs, note); s.pics.forEach((q, i) => box.append(figure(k, q, i))); if (s.pics.length) { const a = el('div', 'actions'); if (R[k].ai) { const b = B('Analyse heart size', '', () => analyse(k)); b.id = 'xrr-go'; a.append(b); } a.append(B('Clear images', 'secondary', () => { closePics(s); s.redraw = true; render(); })); box.append(a); }
    const out = el('div'); out.id = 'xrr-ai'; box.append(out); if (R[k].ai) out.append(el('p', 'hint xrr-none', 'Automatic reading covers heart size on an adult PA film only. It was tested for pneumothorax, effusion, oedema and consolidation too, and was not good enough, so those stay off.')); else out.append(el('p', 'hint xrr-none', 'No automatic reading for this region: there is no tested network for it, so the app does not guess. Use the checklist.')); return box;
  }
  const r1 = k => (S[k].pics.length ? 'Use the same buttons to add another view or a previous film. ' : 'Add the film if you want it beside the checklist. ') + 'Pictures stay on this device and go when you clear them.';
  function figure(k, q, i) { const s = S[k], f = el('div', 'xrr-fig'), h = el('div', 'xrr-cap'); h.append(el('strong', null, (q.old ? 'Previous film' : 'Image ' + (i + 1)) + (q.from ? ': ' + q.from : ''))); const t = B(q.old ? 'Mark as current' : 'Mark as previous', 'secondary', () => { q.old = !q.old; s.redraw = true; render(); }); t.setAttribute('aria-pressed', String(!!q.old)); h.append(t); f.append(h); if (!q.viewer) q.viewer = window.edView.make(q.canvas, { title: R[k].title + ', image ' + (i + 1), layers: q.layers || [] }); f.append(q.viewer.el); if (q.warn) f.append(el('p', 'hint', q.warn)); return f; }
  async function addPic(k, blob, file) {
    const s = S[k]; let c, from = ''; const tagged = Object.assign(blob, {}); const name = (file && file.name) || '';
    if (/\.dcm$/i.test(name) || await window.edDicom.is(blob)) { const d = window.edDicom.parse(await blob.arrayBuffer()); c = window.edDicom.toCanvas(d); from = ['DICOM', d.part.toLowerCase(), d.view].filter(Boolean).join(' '); const v = { PA: 'PA', AP: 'AP', LL: 'Lateral', RL: 'Lateral', LAT: 'Lateral' }[d.view.toUpperCase()]; if (v && R[k].views.includes(v) && !s.views.includes(v)) { s.views.push(v); s.view = s.view || v; } if (d.date) s.date = d.date; }
    else if (/pdf/i.test(tagged.type || '') || /\.pdf$/i.test(name)) c = await window.edLabs.pdfPage(blob);
    else { const b = await window.edOCR.decode(blob), z = Math.min(1, 2000 / Math.max(b.width, b.height)); c = document.createElement('canvas'); c.width = Math.round(b.width * z); c.height = Math.round(b.height * z); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); b.close && b.close(); }
    const q = window.edView.quality(c), w = []; if (Math.min(c.width, c.height) < 320) w.push('The picture is very small.'); if (q.hot > 0.12) w.push('Large parts are burnt out: check for glare from the light box or flash.'); if (q.dark > 0.6 || q.mean < 25) w.push('The picture is very dark.'); if (q.sd < 18) w.push('Very little contrast.');
    s.pics.push({ canvas: c, from, warn: w.length ? 'Image quality: ' + w.join(' ') + ' Take it again if you can.' : '', poor: w.length > 1 }); s.ai = null; s.redraw = true; if (cur === k) render();
  }

  // ---------- Second look (chest only) ----------
  async function analyse(k) {
    const s = S[k], out = $('xrr-ai'), pic = s.pics.find(p => !p.old); out.replaceChildren(); const say = (t, c) => { const p = el('p', c || 'hint', t); out.append(p); return p; };
    if (!pic) return say('Add a current film first.'); const a = age(); if (a != null && a < 18) return say('The chest reader was tested on adults only, so it is switched off under 18. Use the checklist.', 'hint ecg-alert'); if (!s.views.includes('PA')) return say(s.views.length ? 'Only a PA film can be analysed: the app looks at heart size, and AP or supine films make the heart look large. Use the checklist.' : 'Confirm the view above first. Only a PA film can be analysed.', 'hint ecg-alert');
    const st = say('Loading the chest reader…'); st.setAttribute('role', 'status'); const me = job = {}; let r; try { r = await window.edCxrAI.analyse(pic.canvas, { view: s.view, progress: t => { st.textContent = t; } }); } catch (e) { st.textContent = 'The film could not be read: ' + (e.message || e); return; } if (job !== me || cur !== k) return; s.ai = r; show(k, pic, r);
  }
  function show(k, pic, r) {
    const s = S[k], out = $('xrr-ai'); if (!out) return; out.replaceChildren(); out.append(el('h3', 'ecg-t', 'Second look at the film (experimental)')); if (pic.poor) out.append(el('p', 'hint ecg-alert', 'The picture quality is poor, so this is less reliable.'));
    const list = el('div', 'ecg-flags'); r.flags.forEach(f => { const row = el('div', 'ecg-flag ' + f.color), t = el('div'); t.append(el('strong', null, f.label + ': ' + f.title), el('span', null, f.text)); const g = el('div', 'xrr-ar'), done = v => { f.state = v; g.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v))); }; const yes = B('Accept', 'secondary', () => { const [key, opt] = f.item; if (!(s.ab[key] || []).includes(opt)) set(k, key, 'ab', opt); done('yes'); }), no = B('Reject', 'secondary', () => { const [key, opt] = f.item; if ((s.ab[key] || []).includes(opt)) { set(k, key, 'ab', opt); if (!s.ab[key].length) set(k, key, ''); } done('no'); }); yes.dataset.v = 'yes'; no.dataset.v = 'no'; g.append(yes, no); done(f.state || ''); row.append(t, g); list.append(row); });
    if (!r.flags.length) list.append(el('p', 'hint', 'The heart was not flagged as large. Nothing else was checked.')); out.append(list, el('p', 'hint', r.limits));
    const how = el('p', 'hint'), a = el('a', null, 'See the full test results'); a.href = 'validation.html'; a.target = '_blank'; const t2 = el('a', null, 'Check it against your own readings'); t2.href = 'review.html'; t2.target = '_blank'; how.append(a, el('br'), t2); out.append(how);
  }

  // ---------- Start, clear ----------
  host.innerHTML = '<div class="xrr-tabs quick-tabs" role="group" aria-label="Region"></div><div class="xrr-body"></div>';
  KEYS.forEach(k => { const b = B(R[k].name, 'secondary', () => { cur = cur === k ? '' : k; if (cur) { S[k].redraw = true; const c = document.querySelector('#xr1-f-' + R[k].film.replace(/[^a-z]+/g, '-')); if (c && !c.checked && !document.querySelector('#xr2-f-' + R[k].film.replace(/[^a-z]+/g, '-') + ':checked')) { c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); } } render(); }); b.dataset.k = k; host.querySelector('.xrr-tabs').append(b); });
  function clear() { job = null; KEYS.forEach(k => { if (S[k]) closePics(S[k]); S[k] = fresh(); S[k].date = window.edRecord.isoDate(new Date()); }); cur = ''; const d = host.closest('details'); render(); if (d) d.open = false; }
  ['age', 'ageunit'].forEach(id => $(id).addEventListener('input', preview));
  window.edXrRead = { lines: () => KEYS.map(line).filter(Boolean), report, regions: R, state: () => S, clear, addPic, show: k => { cur = k; S[k].redraw = true; render(); } };
  window.edXrReadClear = clear; clear();
})();
