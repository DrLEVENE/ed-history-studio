// Automated checks for ED History Studio. Run with: npm test
// Uses fictional entries only. Exits with code 1 if any check fails.
const path = require('path');
const { chromium, devices } = require('playwright');

const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');
const results = [];
const g0Sym = (pg, t, v) => pg.locator('#symptoms .rapid-row').filter({ has: pg.locator('span', { hasText: new RegExp('^' + t + '$') }) }).locator('button[data-value=' + v + ']').click();
const check = (name, ok, detail = '') => results.push({ name, ok: !!ok, detail });

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  page.on('pageerror', e => errors.push(e.message));
  let acceptDialogs = true;
  page.on('dialog', d => (acceptDialogs ? d.accept() : d.dismiss()));
  const note = () => page.inputValue('#output');
  const status = () => page.textContent('#status');
  const settle = () => page.waitForTimeout(450);
  const clear = async () => { acceptDialogs = true; await page.click('#reset'); await settle(); };

  await page.goto(PAGE);

  // 1. Presentation list
  const names = await page.evaluate(() => [...document.querySelectorAll('#condition option')].map(o => o.value));
  const sorted = [...names].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
  check('Presentations load (at least 45)', names.length >= 45, names.length + ' found');
  check('Presentations are alphabetical', JSON.stringify(names) === JSON.stringify(sorted));

  // 2. Every presentation produces a note from typical entries
  const failed = [];
  for (const name of names) {
    await page.selectOption('#condition', name);
    await page.fill('#pc0', 'test complaint');
    await page.evaluate(() => {
      document.querySelectorAll('#fields input:not([type=hidden]):not([type=checkbox])').forEach(e => {
        if (!e.hidden) { e.value = 'x'; e.dispatchEvent(new Event('input', { bubbles: true })); }
      });
      document.querySelectorAll('#fields .shortcuts').forEach(g => g.querySelector('button').click());
    });
    const minus = await page.$('#symptoms button[data-value=absent]');
    if (minus) await minus.click();
    await settle();
    if (!(await note()).includes('HPC:') || !/^Note up to date/.test(await status())) failed.push(name + ': ' + (await status()));
  }
  check('Every presentation generates a note', failed.length === 0, failed.join(' | '));

  // 3. Nothing is assumed
  await clear();
  await page.selectOption('#condition', 'Chest pain');
  await page.fill('#pc0', 'chest pain');
  await settle();
  let text = await note();
  check('Untouched symptoms are not recorded as denied', !/denies|reports no/i.test(text), text.slice(0, 120));
  check('No examination is written when none was entered', !/EXAMINATION:/.test(text));
  check('No normal findings are assumed', !/normal/i.test(text));

  // 4. Only symptoms marked − are denied
  const row = t => page.locator('#symptoms .rapid-row', { hasText: new RegExp('^' + t) });
  await row('Dyspnoea').locator('button[data-value=present]').click();
  await row('Syncope').locator('button[data-value=absent]').click();
  await settle();
  text = await note();
  check('Present symptom is reported', /Associated symptoms include dyspnoea\./.test(text), text.match(/Associated[^.]*\./)?.[0]);
  check('Denied symptom is listed', /The patient denies syncope\./.test(text), text.match(/denies[^.]*\./i)?.[0]);

  // 5. Durations
  await page.fill('#dur0', '2/24');
  await settle();
  check('6/24-style durations read as hours', /for 2 hours/.test(await note()));

  // 6. Age validation
  await page.fill('#age', '-3');
  await settle();
  check('Negative age is refused', /non-negative age/i.test(await status()) && (await note()) === '');
  await page.fill('#age', '58');
  await settle();

  // 7. Vital signs outside limits are refused and Copy is blocked
  await page.fill('#e1-v-spo2', '150');
  await settle();
  check('Impossible SpO2 is refused', /outside/.test(await status()), await status());
  await page.click('#copy');
  check('Copy is blocked while a vital sign is out of range', /outside/.test(await status()));
  await page.fill('#e1-v-spo2', '97');
  await settle();
  check('Valid SpO2 is recorded', /SpO₂ 97 %/.test(await note()));

  // 8. Manual edits are never overwritten without asking
  await page.locator('#output').focus();
  await page.keyboard.press('Control+End');
  await page.keyboard.type(' EDITED');
  await page.fill('#plan', 'ECG');
  await settle();
  check('Typing in the note pauses automatic updates', (await note()).includes('EDITED'));
  acceptDialogs = false;
  await page.click('#generate');
  check('Declining Update note keeps the edit', (await note()).includes('EDITED'));
  acceptDialogs = true;
  await page.click('#generate');
  check('Accepting Update note rebuilds it', !(await note()).includes('EDITED') && /ECG/.test(await note()));

  // 9. "Mark the rest as denied" asks first
  acceptDialogs = false;
  await page.locator('#symptoms button', { hasText: 'Mark the rest' }).click();
  const absentAfterDismiss = await page.evaluate(() => [...document.querySelectorAll('#symptoms .rapid-row input')].filter(e => e.value === 'absent').length);
  check('Mark-the-rest does nothing when cancelled', absentAfterDismiss === 1, absentAfterDismiss + ' denied');
  acceptDialogs = true;

  // 10. Consent gate for intimate findings
  await clear();
  await page.selectOption('#condition', 'Penile Discharge');
  await page.fill('#pc0', 'discharge');
  await page.evaluate(() => {
    const c = [...document.querySelectorAll('#normal-exam input[data-finding]')].find(e => e.dataset.system === 'Male genitourinary');
    c.closest('details').open = true; c.click();
  });
  await settle();
  check('Intimate findings need recorded consent', /Record specific consent/.test(await status()) && (await note()) === '', await status());

  // 11. History source and how it was obtained
  await clear();
  await page.selectOption('#condition', 'Unwitnessed fall');
  await page.fill('#pc0', 'an unwitnessed fall at home');
  await page.locator('#intro button:text-is("Family member")').click();
  await page.locator('#how label', { hasText: 'By telephone' }).click();
  await settle();
  text = await note();
  check('Note states who gave the history and how', /History was obtained from the family member by telephone\./.test(text));
  await g0Sym(page, 'Head strike', 'present'); await g0Sym(page, 'Neck pain', 'absent'); await g0Sym(page, 'Vomiting', 'absent');
  await settle();
  text = await note();
  check('Symptoms from someone else are attributed to them', /According to the family member, associated symptoms include head strike\./.test(text) && /The family member reports no vomiting or neck pain\.|The family member reports no neck pain or vomiting\./.test(text), text.match(/(According|The family member reports)[^.]*\./g)?.join(' '));
  check('PC line is capitalised without a leading article', /PC:\nUnwitnessed fall at home/.test(text));

  // 12. Side chips
  await page.evaluate(() => document.querySelectorAll('#normal-exam > details').forEach(d => (d.open = true)));
  const hip = page.locator('#normal-exam .exam-quick', { hasText: 'Hips / limbs / weight-bearing' });
  await hip.locator('label', { hasText: 'Leg shortened and externally rotated' }).click();
  await hip.locator('.side button:text-is("Right")').click();
  await settle();
  check('Side is recorded with the finding', /Right side: leg shortened and externally rotated/.test(await note()));

  // 12b. A finding clears every finding it conflicts with
  await clear();
  await page.selectOption('#condition', 'UTI / Dysuria');
  await page.evaluate(() => document.querySelectorAll('#normal-exam > details').forEach(d => (d.open = true)));
  for (const t of ['Right renal angle tenderness', 'Left renal angle tenderness', 'No renal angle tenderness'])
    await page.locator('input[aria-label="Renal angles — ' + t + '"]').evaluate(e => e.click());   // the box itself is hidden behind its chip; a position click can land on a neighbour
  const angles = await page.evaluate(() => [...document.querySelectorAll('input[aria-label^="Renal angles —"]')].filter(e => e.checked).map(e => e.getAttribute('aria-label')));
  check('Conflicting findings are cleared (no renal angle tenderness clears both sides)', angles.length === 1 && /No renal/.test(angles[0]), angles.join(', '));

  // 12c. My quick normal exam: exact wording, clash protection, removal
  await clear();
  await page.selectOption('#condition', 'Fracture');
  await page.fill('#pc0', 'a painful wrist');
  await page.click('#quicknormal');
  await settle();
  const quickTarget = 'General appearance and observations\nPatient in no distress. Mucous membranes pink and moist. Anicteric and acyanotic.\n\nAbdominal examination\nAbdomen not distended. Abdomen soft and non-tender. No guarding or rigidity. No palpable masses. No palpable hepatomegaly or splenomegaly. Bowel sounds heard.\n\nRespiratory system\nChest expansion symmetrical. No crackles or wheeze. No increased work of breathing. Air entry equal bilaterally.\n\nCardiovascular system\nPulse regular with normal volume. S1 and S2 heard. No murmurs or added heart sounds.';
  const examPart = async () => ((await note()).split('EXAMINATION:\n')[1] || '').split('\n\nPLAN')[0].trim();
  check('Quick normal exam writes Dr Levene\'s wording exactly', (await examPart()) === quickTarget, await examPart());
  await page.click('#quicknormal');
  await settle();
  check('Quick normal exam can be removed in one tap', (await examPart()) === '');
  await page.evaluate(() => { const w = document.querySelector('#normal-exam input[data-system="Respiratory"][data-finding="Wheeze"]'); w.closest('details').open = true; w.click(); });
  await page.click('#quicknormal');
  await settle();
  check('Quick normal exam never overrides a ticked abnormal finding', !/No crackles or wheeze|No wheeze/.test(await examPart()) && /Wheeze\./.test(await examPart()));
  await page.evaluate(() => document.querySelector('#normal-exam input[data-system="Cardiovascular"][data-finding="Murmur"]').click());
  await settle();
  check('Ticking an abnormal finding clears the normal it contradicts', /Murmur\./.test(await examPart()) && !/No murmurs?/.test(await examPart()));

  // 12d. Version 48: observations at the top, time seen, copy by section, keyboard, essentials, quick normal check
  await clear();
  await page.selectOption('#condition', 'Chest pain');
  check('Observations sit at the top of the form', await page.evaluate(() => !!document.querySelector('#obs-slot #e1-v-hr') && !document.querySelector('#exam #e1-v-hr')));
  await page.fill('#pc0', 'chest pain');
  await page.fill('#e1-v-hr', '120');
  await settle();
  await page.selectOption('#condition', 'UTI / Dysuria');
  await settle();
  check('Observations survive switching presentation', (await page.inputValue('#e1-v-hr')) === '120' && /HR 120 \/min/.test(await note()));
  await page.click('#timenow');
  await settle();
  check('Time seen is added to the note when set', /^DATE \/ TIME SEEN: \d{1,2} [A-Z][a-z]+ \d{4}, \d\d:\d\d\n\nPC:/.test(await note()), (await note()).slice(0, 40));
  const hpcOnly = await page.evaluate(() => noteSection(document.getElementById('output').value, 'HPC')?.body || '');
  check('Copy section picks out just that section', hpcOnly.length > 0 && !/PC:|EXAMINATION:|TIME SEEN/.test(hpcOnly), hpcOnly.slice(0, 60));
  await page.uncheck('#rx-auto'); await settle();   // first-line drugs would otherwise fill the plan (version 69)
  await page.click('.copyparts button[data-part="PLAN"]');
  check('Copying a missing section says so', /no Plan section/.test(await status()), await status());
  await page.check('#rx-auto'); await settle();
  await page.click('#quicknormal');
  await settle();
  const prompts = await page.evaluate(() => [...document.querySelectorAll('#quicknormal-check li')].map(l => l.textContent));
  check('Quick normal exam prompts when heart rate is abnormal', prompts.some(t => /Heart rate 120/.test(t)), prompts.join(' | '));
  check('The prompt never blocks the note', /Pulse regular with normal volume/.test(await note()));
  await page.focus('#age');
  let tabs = 0;
  for (; tabs < 40; tabs++) { await page.keyboard.press('Tab'); if (await page.evaluate(() => document.activeElement.id === 'pc0')) break; }
  check('Age to Complaint takes at most 10 Tab presses', tabs + 1 <= 10, (tabs + 1) + ' presses');
  await page.locator('#intro .quick-options button:text-is("Male")').focus();
  await page.keyboard.press('ArrowRight');
  check('Arrow keys move within a chip group', await page.evaluate(() => document.activeElement.textContent === 'Female'));
  // 13. Clear encounter
  await clear();
  const leftovers = await page.evaluate(() => ({
    note: document.getElementById('output').value,
    how: [...document.querySelectorAll('#how input')].filter(e => e.checked || !e.value).length,
    paeds: document.getElementById('paeds').checked,
    complaint: document.getElementById('pc0').value
  }));
  check('Clear encounter empties everything', !leftovers.note && !leftovers.how && !leftovers.paeds && !leftovers.complaint, JSON.stringify(leftovers));

  // 14. Medication order arithmetic
  await page.check('#paeds');
  for (const [id, v] of [['weight', '12.3'], ['medname', 'Testamol'], ['route', 'PO'], ['frequency', 'q6h'], ['dose', '0.1'], ['maxdose', '1000'], ['reference', 'test reference']]) await page.fill('#' + id, v);
  await page.check('#verified');
  await page.click('#addorder');
  check('Order uses rounded dose (12.3 kg × 0.1 mg/kg = 1.23 mg)', /Testamol 1\.23 mg /.test(await page.textContent('#medlist')), await page.textContent('#medlist'));

  // 15. Phone layout
  const phone = await (await browser.newContext({ ...devices['iPhone 13'] })).newPage();
  phone.on('pageerror', e => errors.push(e.message));
  await phone.goto(PAGE);
  const layout = await phone.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > innerWidth,
    openSystems: [...document.querySelectorAll('#normal-exam > details')].filter(d => d.open).length,
    quickbar: getComputedStyle(document.querySelector('.quickbar')).display
  }));
  check('Phone: no sideways scrolling', !layout.overflow);
  check('Phone: examination systems start collapsed', layout.openSystems === 1, layout.openSystems + ' open');
  check('Phone: quick bar is shown', layout.quickbar === 'flex');

  // 16. Privacy: no outside requests
  const outside = [];
  const fresh = await browser.newPage();
  fresh.on('request', r => { if (!r.url().startsWith('file:')) outside.push(r.url()); });
  await fresh.goto(PAGE);
  await fresh.waitForTimeout(500);
  check('No requests leave the page', outside.length === 0, outside.join(', '));

  // 17. Check wording (Harper) runs on the device and fixes the HPC
  const http = require('http'), fs = require('fs'), ROOT = path.resolve(__dirname, '..');
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.json': 'application/json', '.png': 'image/png', '.gz': 'application/gzip', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json' };
  const server = http.createServer((req, res) => {
    const rel = decodeURIComponent(req.url.split('?')[0]), file = path.join(ROOT, rel === '/' ? 'index.html' : rel);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port;
  const g = await browser.newPage();
  const leaving = [];
  g.on('pageerror', e => errors.push(e.message));
  g.on('request', r => { if (!r.url().startsWith(base) && !r.url().startsWith('blob:' + base)) leaving.push(r.url()); });
  g.on('dialog', d => d.accept());
  const clearG = async () => { await g.click('#reset'); await g.waitForTimeout(450); };
  await g.goto(base + '/index.html');
  await g.selectOption('#condition', 'UTI / Dysuria');
  await g.fill('#pc0', 'burning on passing urine');
  await g.evaluate(() => window.edYN.open([...document.querySelectorAll('#fields label')].find(l => /Onset \/ duration \/ course/.test(l.textContent))));
  await g.locator('#fields label', { hasText: 'Onset / duration / course' }).first().locator('input').fill('started 3 days ago with no recall of of any trigger');
  await g.locator('#symptoms .rapid-row').filter({ has: g.locator('span', { hasText: /^Dysuria$/ }) }).locator('button[data-value=present]').click();
  await g.locator('#symptoms .rapid-row').filter({ has: g.locator('span', { hasText: /^Suprapubic pain$/ }) }).locator('button[data-value=present]').click();
  await g.waitForTimeout(500);
  const ready = () => g.waitForFunction(() => !document.getElementById('checkwording').disabled && !/Loading|Checking/.test(document.getElementById('grammar-note').textContent), null, { timeout: 120000 });
  await g.click('#checkwording');
  await ready();
  const found = await g.evaluate(() => [...document.querySelectorAll('#grammar-list .lint mark')].map(m => m.textContent));
  check('Check wording finds a repeated word', found.includes('of of'), found.join(', ') || await g.textContent('#grammar-note'));
  check('Check wording does not flag the site\'s medical words', !found.some(w => /dysuria|suprapubic/i.test(w)), found.join(', '));
  await g.locator('#grammar-list .lint', { hasText: 'of of' }).locator('button', { hasText: 'Change to' }).first().click();
  await g.waitForTimeout(1500);
  check('Applying a suggestion corrects the note', !(await g.inputValue('#output')).includes('of of'));
  check('Check wording sends nothing off the device', leaving.length === 0, leaving.join(', '));

  // 18. Read observations from a photo, on the device (fictional test images)
  const fx = f => path.join(__dirname, 'fixtures', f);
  const readPhoto = async f => { await g.setInputFiles('#photo-file', fx(f)); await g.waitForSelector('#photo-panel .actions button', { timeout: 120000 }); };
  const photoVals = () => g.$$eval('.photo-row', rs => Object.fromEntries(rs.map(r => [r.querySelector('label').textContent.trim(), r.querySelector('input[type=number]')?.value || r.querySelector('.photo-unit')?.textContent])));
  await clearG();
  await readPhoto('triage-photo-fictional.jpg');
  let pv = await photoVals();
  check('Photo: reads BP, HR, RR, SpO₂, temperature and room air from a skewed, blurred photo', pv.SBP === '142' && pv.DBP === '88' && pv.HR === '104' && pv.RR === '22' && pv['SpO₂'] === '91' && pv.Temperature === '38.4' && pv.Oxygen === 'Room air', JSON.stringify(pv));
  const unclear = await g.$$eval('.photo-row', rs => rs.filter(r => /unclear in the image/.test(r.textContent)).map(r => r.querySelector('label').textContent.trim()));
  check('Photo: values the reader was unsure of are left unticked for checking', await g.$$eval('.photo-row', rs => rs.every(r => !/unclear in the image/.test(r.textContent) || !r.querySelector('input[type=checkbox]').checked)), unclear.join(', '));
  for (const cb of await g.$$('.photo-row input[type=checkbox]')) await cb.check();
  await g.click('#photo-fill'); await g.waitForTimeout(500);
  check('Photo: Fill observations puts the values in the note and discards the photo', /BP 142\/88 mmHg \(MAP 106 mmHg\)\. HR 104 \/min\. RR 22 \/min\. SpO₂ 91 %\. Temperature 38\.4 °C\. Room air/.test(await g.inputValue('#output')) && (await g.locator('#photo-panel > *').count()) === 0);
  await readPhoto('fahrenheit-fictional.png');
  pv = await photoVals();
  check('Photo: converts °F and reads nasal cannula oxygen', pv.Temperature === '38.5' && pv['SpO₂'] === '95' && /Nasal cannula, 2 L\/min/.test(pv.Oxygen), JSON.stringify(pv));
  await g.locator('#photo-panel .actions button', { hasText: 'Discard' }).click();
  await readPhoto('flowsheet-photo-fictional.jpg');
  await g.locator('.photo-sets button', { hasText: '2nd' }).click();
  pv = await photoVals();
  check('Photo: a flowsheet\'s second reading switches every value together', pv.SBP === '128' && pv.DBP === '80' && pv.HR === '96' && pv['SpO₂'] === '94' && pv.Temperature === '37.9', JSON.stringify(pv));
  await g.locator('#photo-panel .actions button', { hasText: 'Discard' }).click();
  check('Photo: nothing leaves the device', leaving.length === 0, leaving.join(', '));

  // 19. Labs: image, photo safeguards, pasted text, links to scores (fictional reports)
  await clearG();
  await g.selectOption('#condition', 'Cough / Cold / Flu'); await g.fill('#age', '70');
  // Camera photos (JPEG) first show the crop step; the suggested area is accepted as is.
  let cropSeen = null;
  const readLabs = async f => {
    await g.setInputFiles('#labs-file', fx(f));
    await g.waitForSelector('#labs-panel .crop-step, #labs-panel .labs-review, #labs-panel .photo-body .actions button', { timeout: 120000 });
    if (await g.$('#labs-panel .crop-step')) {
      cropSeen = await g.$eval('.crop-box', e => ({ w: parseFloat(e.style.width), h: parseFloat(e.style.height) }));
      await g.click('#labs-panel .crop-step button:has-text("Read this area")');
    }
    await g.waitForSelector('#labs-panel .photo-body .actions button:not(:has-text("Cancel"))', { timeout: 120000 });
  };
  const labRows = () => g.$$eval('.labs-review .photo-row', rs => Object.fromEntries(rs.map(r => [r.querySelector('label').textContent.trim(), { v: r.querySelector('input[type=number]').value, flag: r.querySelector('.labs-flag').textContent, on: r.querySelector('input[type=checkbox]').checked, warn: r.querySelector('.photo-note').textContent }])));
  await readLabs('lab-report-fictional.png');
  let lr = await labRows();
  const want = { Hb: ['112', 'Low'], WCC: ['14.2', 'High'], neutrophils: ['11.8', 'High'], platelets: ['250', ''], Na: ['133', 'Low'], K: ['4.1', ''], urea: ['9.1', 'High'], creatinine: ['112', 'High'], CRP: ['87', 'High'], troponin: ['45', 'High'], lactate: ['2.8', 'High'] };
  const labBad = Object.entries(want).filter(([n, [v, f]]) => !lr[n] || lr[n].v !== v || lr[n].flag !== f).map(([n]) => n + '=' + JSON.stringify(lr[n]));
  check('Labs: reads 11 results with correct high and low flags from a report image', labBad.length === 0, labBad.join(' | '));
  await g.click('#labs-add'); await g.waitForTimeout(500);
  const ln = await g.inputValue('#output');
  check('Labs: results go into the note under INVESTIGATIONS, grouped', /INVESTIGATIONS:\nFBC: Hb 112 g\/L \(low\), WCC 14\.2 ×10⁹\/L \(high\), neutrophils 11\.8 ×10⁹\/L \(high\), platelets 250 ×10⁹\/L\.\nU&E: Na 133 mmol\/L \(low\), K 4\.1 mmol\/L, urea 9\.1 mmol\/L \(high\), creatinine 112 µmol\/L \(high\)\./.test(ln) && /Cardiac: troponin 45 ng\/L \(high\) \(assay upper limit 34\)\./.test(ln), ln.slice(ln.indexOf('INVESTIGATIONS')));
  check('Labs: urea from the report answers CURB-65', await g.evaluate(() => window.edScores.evaluate('curb65') && window.edScores.state.curb65.values.u === 2));
  await readLabs('lab-photo-fictional.jpg');
  lr = await labRows();
  const wrongTicked = Object.entries(lr).filter(([n, r]) => r.on && want[n] && r.v !== want[n][0]).map(([n, r]) => n + '=' + r.v);
  check('Labs: a blurred photo never leaves a misread value ticked; doubtful ones carry a reason', wrongTicked.length === 0 && Object.values(lr).every(r => r.on || r.warn) && lr.WCC && lr.WCC.on, wrongTicked.join(' ') + ' ' + JSON.stringify(lr));
  await g.locator('#labs-panel .actions button', { hasText: 'Discard' }).click();
  // Lab-system tables are often read column by column; phone layouts put the result beside or under the name.
  const tableWant = { Hb: ['10.9', 'Low'], platelets: ['412', 'High'], Na: ['128', 'Low'], K: ['5.9', 'High'], creatinine: ['186', 'High'], CRP: ['96', 'High'], albumin: ['31', 'Low'] };
  for (const [f, label] of [['lab-table-fictional.png', 'a results table'], ['lab-phone-fictional.png', 'phone result cards']]) {
    await readLabs(f); lr = await labRows();
    const ranges = await g.$$eval('.labs-review .photo-row .labs-range', rs => rs.map(r => r.textContent));
    const bad = Object.entries(tableWant).filter(([n, [v, fl]]) => !lr[n] || lr[n].v !== v || lr[n].flag !== fl).map(([n]) => n + '=' + JSON.stringify(lr[n]));
    check('Labs: reads ' + label + ' with the local ranges (' + Object.keys(lr).length + ' results)', Object.keys(lr).length >= 12 && bad.length === 0 && ranges.filter(r => /report/.test(r)).length >= 11 && ranges.some(r => /3\.5–5\.1/.test(r)), bad.join(' | ') + ' ' + ranges.join(', '));
    await g.locator('#labs-panel .actions button', { hasText: 'Discard' }).click();
  }
  // A phone photo that stops being readable after it was picked (Android camera or Google Photos) must still be
  // read: here the original file is deleted while the area is being chosen.
  {
    const fs = require('fs'), os = require('os'), tmp = path.join(os.tmpdir(), 'ed-vanish-' + Date.now() + '.jpg');
    fs.copyFileSync(fx('lab-photo-fictional.jpg'), tmp);
    await g.setInputFiles('#labs-file', tmp);
    await g.waitForSelector('#labs-panel .crop-step', { timeout: 60000 });
    fs.unlinkSync(tmp);
    await g.click('#labs-panel .crop-step button:has-text("Read this area")');
    await g.waitForSelector('#labs-panel .photo-body .actions button:not(:has-text("Cancel"))', { timeout: 120000 });
    const rowsN = await g.$$eval('.labs-review .photo-row', r => r.length), st = await g.textContent('#labs-status').catch(() => '');
    check('Labs: a photo that becomes unreadable after it was picked is still read (copied on arrival)', rowsN >= 5 && !/could not be read|permission/i.test(st), rowsN + ' rows; ' + st);
    await g.locator('#labs-panel .actions button', { hasText: 'Discard' }).click().catch(() => {});
  }
  check('Labs: a camera photo first offers the area to read, suggested around the results', cropSeen && cropSeen.w > 20 && cropSeen.h > 20, JSON.stringify(cropSeen));
  // May Pen Hospital haematology prints each result about half a row below its test name.
  await readLabs('lab-maypen-offset-fictional.png'); lr = await labRows();
  const off = { Hb: '10.2', haematocrit: '31.5', RBC: '3.9', MCV: '84.2', MCH: '26.2', WCC: '13.4', platelets: '310', Na: '128', K: '5.8', ALT: '31', AST: '27', ALP: '96' };
  const offBad = Object.entries(off).filter(([n, v]) => !lr[n] || lr[n].v !== v).map(([n]) => n + '=' + JSON.stringify(lr[n]));
  check('Labs: results printed half a row below their names are still paired with the right test', offBad.length === 0 && !(await g.$('.labs-review')) === false, offBad.join(' | '));
  await g.locator('#labs-panel .actions button', { hasText: 'Discard' }).click();
  // May Pen Hospital layout (fictional values): Test | Result | Range | * | Unit, with the hospital's test names.
  await readLabs('lab-maypen-fictional.png'); lr = await labRows();
  const mp = { Na: '128', K: '5.8', 'HCO₃': '16.2', urea: '12.4', creatinine: '188', calcium: '2.3', albumin: '33', bilirubin: '9.8', ALP: '96', ALT: '31', AST: '27', CK: '180', magnesium: '0.81', glucose: '11.6', Hb: '10.2', WCC: '13.4', MCV: '84.2' };
  const mpBad = Object.entries(mp).filter(([n, v]) => !lr[n] || lr[n].v !== v).map(([n]) => n + '=' + JSON.stringify(lr[n]));
  const mpRanges = await g.$$eval('.labs-review .photo-row', rs => rs.filter(r => /\(report\)/.test(r.querySelector('.labs-range').textContent)).length);
  check('Labs: reads the May Pen Hospital report layout, names and ranges (' + Object.keys(lr).length + ' results)', mpBad.length === 0 && Object.keys(lr).length >= 25 && mpRanges >= 25 && lr.ALP.flag === 'High' && lr.K.flag === 'High', mpBad.join(' | ') + ' ranges ' + mpRanges);
  await g.locator('#labs-panel .actions button', { hasText: 'Discard' }).click();
  const mpText = await g.evaluate(() => window.edLabs.parse('Urea/Bun Liquid\t6.5\t3.5 - 7.1\t\tmmol / l\nCreatine Jaffe Gen2 Comp\t115\t44 - 132\t\tumol / l\nCreatine Kinase Liquid 2\t224\t45 - 235\t\tU / l\nALP Phos\t110\t35 - 92\t*\tU / l\nRandom Glucose\t39.9\t3.9 - 7.8\t*\tmmol / l'));
  check('Labs: pasted May Pen text keeps urea, creatinine, CK, ALP and glucose apart', mpText.urea.value === 6.5 && !mpText.bun && mpText.creat.value === 115 && mpText.ck.value === 224 && mpText.alp.value === 110 && !mpText.phos && mpText.glu.value === 39.9 && mpText.glu.unit === 'mmol/L', JSON.stringify(Object.values(mpText).map(r => r.k + '=' + r.value + r.unit)));
  // ECG printouts (version 83): only the printed numbers are read, from a sideways photo and from one with a grid behind the text.
  {
    const P = await g.evaluate(() => [edEcgRead.parseOnce('16-Nov-2026 17:31:46\nVent rate: 15O BPM\nPR int: * ms\nQRS dur: 114 ms\nQT/QTc: 290/375 ms\nP-R-T axes: * 38 113\nAvg RR: 399 ms\nQTcB: 459 ms\nQTcF: 393 ms'), edEcgRead.parseOnce('2025-08-30 12:26:29 AM\nVent. Rate 57 bpm\nPR Interval 144 ms\nQRS Duration 96 ms\nQT/QTc Interval 422/417 ms\nP/QRS/T Axes 71/-34/59 deg')]);
    check('ECG: both printout layouts are parsed', P[0].rate === 150 && P[0].prNone && P[0].pr == null && P[0].qrs === 114 && P[0].qt === 290 && P[0].axis === 38 && P[0].date === '2026-11-16' && P[0].time === '17:31' && P[1].rate === 57 && P[1].pr === 144 && P[1].qt === 422 && P[1].axis === -34 && P[1].time === '00:26', JSON.stringify(P));
    const C = await g.evaluate(() => { const r = (rate, qt) => ({ rate, qt, rr: 600, f: 443, qrs: 105 }); const a = edEcgRead.combine([r(100, 374), r(100, 314), r(109, 374)]), b = edEcgRead.combine([{ rate: 100, qt: 374, qrs: 98 }, { rate: 100, qt: 374, qrs: 96 }, { rate: 100, qt: 374, qrs: 98 }]); return [a.values.rate, a.values.qt, a.sure.rate, a.sure.qt, b.sure.rate, b.sure.qt, b.sure.qrs]; });
    check('ECG: the machine\'s own sums settle a misread digit, and unproven numbers are not ticked', C.join() === '100,374,true,true,false,false,false', C.join());
    const readEcg = async f => { await g.evaluate(() => { document.getElementById('ecg').open = true; }); await g.setInputFiles('#ecg-file', path.join(__dirname, 'fixtures', f)); await g.waitForSelector('#ecg-fill', { timeout: 120000 }); return g.$$eval('#ecg-panel .photo-row', rs => Object.fromEntries(rs.map(r => [r.querySelector('input[type=checkbox]').dataset.k, r.querySelector('input:not([type=checkbox])').value + (r.querySelector('input[type=checkbox]').checked ? '' : '?')]))); };
    let e = await readEcg('ecg-mortara-fictional.jpg');
    check('ECG: a sideways photo is turned and its numbers read', e.date === '2026-03-05' && e.time === '14:22' && e.rate === '96' && e.pr === '156' && e.qrs === '92' && e.qt === '352' && e.axis === '-41', JSON.stringify(e));
    const pt = await g.textContent('#ecg-panel');
    check('ECG: the machine\'s opinion is shown but not copied, and a printed infarct call is raised', /also printed: .*Sinus rhythm.*not copied/.test(pt) && /possible acute infarct/.test(pt) && !/Fictional/.test(pt), pt);
    await g.click('#ecg-fill'); await g.waitForTimeout(400);
    const line = await g.evaluate(() => edEcgLines()[0]);
    check('ECG: ticked numbers fill the ECG line', line === 'ECG, 5 March 2026, 14:22: rate 96/min, left axis deviation. PR 156 ms, QRS 92 ms, QT 352 ms, QTc 412 ms (Fridericia).' && (await g.locator('#ecg-panel img').count()) === 0, line);
    await g.evaluate(() => edEcgClear());
    e = await readEcg('ecg-edan-fictional.jpg');
    check('ECG: print over the grid is read too', e.date === '2026-02-11' && e.time === '16:05' && e.rate === '108' && e.pr === '148' && e.qrs === '94' && e.qt === '336' && e.axis === '37', JSON.stringify(e));
    await g.locator('#ecg-panel button', { hasText: 'Discard' }).click();
    check('ECG: Discard fills nothing', (await g.evaluate(() => edEcgLines().length)) === 0);
  }
  // Second look at the tracing (version 84): a simulated photo of a de-identified PTB-XL recording with atrial fibrillation.
  {
    const V = await g.evaluate(() => { const names = ['af', 'sinus', 'paced', 'lbbb', 'rbbb', 'mi', 'imi', 'isch', 'lvh', 'abn'], M = { names, cut: Object.fromEntries(names.map(n => [n, [0.3, 0.6]])), error: {} };
      const base = { M, cover: 1, score: 3, beats: 14, rate: 100, jump: 0.02, pulses: 4, pulseMm: 10, lost: [], sheet: '3x4+1', speed: 25, gain: 10, seen: {}, stf: { up: [], down: [] }, st: {}, est: { pr: 160, qrs: 90, qt: 360, axis: 40 }, prob: Object.fromEntries(names.map(n => [n, 0])) }; const v = (o, p, opt) => edEcgAI.verdict({ ...base, ...o, prob: { ...base.prob, ...p } }, { confirmed: true, ...(opt || {}) });
      const k = x => x.bad ? 'bad' : !x.cal.ok ? 'scale?' : x.flags.map(f => f.key + ':' + f.level).join(); return [k(v({}, {})), k(v({ rate: 130 }, { af: 1 }, { rate: 100 })), k(v({ cover: 0.4 }, { af: 1 })), k(v({}, { lbbb: 0.97 }, { qrs: 90 })), k(v({}, { lbbb: 0.97 }, { qrs: 114 })), k(v({}, { lbbb: 0.97, mi: 0.9 }, { qrs: 150 })), k(v({ jump: 0.17 }, {})), k(v({}, { lvh: 0.9 }, { age: 9 })), k(v({}, { abn: 0.95 })), v({}, {}).limits, k(v({}, { mi: 0.9 }, { says: ['Pacemaker'], qrs: 170 })), k(v({}, { af: 0.4 })), k(v({}, { mi: 0.9, imi: 0.9 })), k(v({}, {}, { confirmed: false })), k(v({}, {}, { confirmed: false, rate: 98 })), k(v({ pulseMm: 5 }, {}, { confirmed: false, rate: 98 })), v({ pulseMm: 5 }, {}, { confirmed: false }).cal.odd, v({}, { sinus: 0.9 }).report.rows.map(r => r[0]).join('|'), JSON.stringify(v({}, { af: 0.9 }).report.rows.find(r => r[0] === 'PR interval')), v({}, {}, { age: 9 }).report.est]; });
    check('ECG tracing: cross-checks (printed rate, poor trace, QRS width, irregular rhythm, children)', V.slice(0, 9).join(' ') === ' bad bad  lbbb:maybe lbbb:strong irreg:strong  abn:maybe' && V[10] === 'paced:strong' && V[11] === 'af:maybe', JSON.stringify(V));
    const AX = await g.evaluate(() => [[40, -40], [40, 20], [175, -175], [-60, 80]].map(([e, p]) => { const M = { names: [], cut: {}, error: {} }; return !!edEcgAI.verdict({ M, cover: 1, score: 3, beats: 14, rate: 80, jump: 0, pulses: 4, pulseMm: 10, lost: [], sheet: '3x4', speed: 25, gain: 10, seen: {}, stf: { up: [], down: [] }, st: {}, est: { pr: 160, qrs: 90, qt: 360, axis: e }, prob: {} }, { confirmed: true, axis: p }).bad; })); check('ECG tracing: leads that do not fit the printed axis are refused', AX.join() === 'true,false,false,true', AX.join());
    check('ECG tracing: a named infarct territory replaces the general one', V[12] === 'imi:strong', V[12]);
    check('ECG tracing: the scale is never assumed', V[13] === 'scale?' && V[14] === '' && V[15] === 'scale?' && V[16] === 5, V.slice(13, 17).join());
    check('ECG report has all 16 parts, no PR in AF and no adult intervals for a child', V[17].split('|').length === 16 && /Not reported/.test(V[18]) && V[19] === null, V[17] + V[18]);
    check('ECG tracing: never claims normal and never clears a STEMI', /not a diagnosis/.test(V[9]) && /Never use it to rule out a STEMI/.test(V[9]));
    const S = await g.evaluate(() => { const L = {}; edEcgAI.LEADS.forEach(l => { const up = /^(II|III|aVF)$/.test(l); L[l] = { st: up ? 0.3 : 0, n: 3, all: up ? [0.3, 0.29, 0.31] : [0, 0, 0] }; }); const one = { ...L, II: L.I, III: L.I }; return [edEcgAI.stFindings(L).up.join(), edEcgAI.stFindings(one).up.join(), edEcgAI.stFindings({ ...L, II: null, III: null, aVF: null }).up.join()]; });
    check('ECG tracing: ST elevation needs two neighbouring leads, and a lost lead is never counted', S.join('|') === 'II,III,aVF||', S.join('|'));
    await g.evaluate(() => { edEcgClear(); document.getElementById('ecg').open = true; });
    await g.setInputFiles('#ecg-file', path.join(__dirname, 'fixtures', 'ecg-af-simulated.jpg'));
    await g.waitForSelector('#ecg-tracing .ecg-end button', { timeout: 300000 });
    check('ECG tracing: asks for the paper scale when it cannot be checked, and measures nothing before that', (await g.locator('#ecg-cal').count()) === 1 && (await g.locator('#ecg-tracing .ecg-flag').count()) === 0, await g.textContent('#ecg-tracing'));
    await g.click('#ecg-cal'); const t = await g.textContent('#ecg-tracing');
    check('ECG tracing: atrial fibrillation is flagged from a photo, on this device', /Significant: atrial fibrillation or flutter/.test(t) && /irregular/.test(t) && (await g.locator('#ecg-tracing canvas').count()) === 1, t.slice(0, 700));
    check('ECG tracing: nothing enters the note until you agree', (await g.evaluate(() => edEcgLines().length)) === 0 && await g.isDisabled('#ecg-add'));
    const row = g.locator('#ecg-tracing .ecg-flag', { hasText: 'atrial fibrillation' }); await row.locator('button', { hasText: 'Reject' }).click();
    check('ECG tracing: Reject adds nothing', await g.isDisabled('#ecg-add')); await row.locator('button', { hasText: 'Accept' }).click();
    check('ECG tracing: Accept alone does not write the note', (await g.evaluate(() => edEcgLines().length)) === 0); await g.click('#ecg-add'); await g.waitForTimeout(200);
    check('ECG tracing: "Add accepted findings" adds that one finding', /atrial fibrillation/.test((await g.evaluate(() => edEcgLines()[0])) || '') && (await g.evaluate(() => edEcgLines()[0])).split('.').length < 4, await g.evaluate(() => edEcgLines()[0]));
    const px = () => g.evaluate(() => { const c = document.querySelector('#ecg-tracing .vw-view'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 16) n = (n * 31 + d[i] + d[i + 1] * 3) | 0; return n; });
    const a1 = await px(); await g.click('#ecg-tracing .vw-all'); const a2 = await px(); await g.click('#ecg-tracing .vw-all'); const a3 = await px();
    check('Viewer: Hide annotations shows the original picture', a1 !== a2 && a1 === a3);
    await g.locator('#ecg-tracing .vw-btn', { hasText: 'Callipers' }).click(); check('Viewer: callipers read in ms and mm', /\d+ ms.*mm high/.test(await g.textContent('#ecg-tracing .vw-read')));
    await g.evaluate(() => { document.getElementById('ecg-numbers').open = true; }); await g.locator('#ecg-numbers button', { hasText: 'Use app value' }).first().click(); check('ECG: an app value fills the form only when chosen', /rate \d+\/min/.test(await g.evaluate(() => edEcgLines()[0])));
    await g.setInputFiles('#ecg-oldfile', path.join(__dirname, 'fixtures', 'ecg-af-simulated.jpg')); await g.waitForFunction(() => /difference|lower|higher|slower|faster|Flagged/.test(document.getElementById('ecg-compare').textContent), null, { timeout: 120000 });
    check('ECG: compared with itself, a previous ECG shows no difference', /No difference was measured/.test(await g.textContent('#ecg-compare')) && (await g.locator('#ecg-tracing canvas').count()) === 2, await g.textContent('#ecg-compare'));
    await g.evaluate(() => edEcgClear()); check('ECG tracing: Clear removes it', (await g.locator('#ecg-tracing *').count()) === 0);
  }
  // Advanced ECG Pattern Analysis (version 86). The detector rules have their own fast tests in ecg-patterns.js; here the whole path from photo to note is checked.
  require('./ecg-patterns.js')(check);
  {
    const age = v => g.evaluate(v => { const e = document.getElementById('age'); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, v), st = () => g.evaluate(() => Object.fromEntries([...document.querySelectorAll('.adv-btn')].map(b => [b.dataset.p, b.className.replace('adv-btn ', '').split(' ')[0]]))), lines = () => g.evaluate(() => edEcgLines());
    const load = async (src, turn) => { await g.evaluate(() => { edEcgClear(); document.getElementById('ecg').open = true; }); let file = path.join(__dirname, 'fixtures', src); if (turn) { const b64 = fs.readFileSync(file).toString('base64'), out = await g.evaluate(async ([b, t]) => { const i = new Image(); i.src = 'data:image/jpeg;base64,' + b; await i.decode(); const c = document.createElement('canvas'), x = c.getContext('2d'), w = c.width = i.width, h = c.height = i.height; if (t === 'down') { x.translate(w, h); x.rotate(Math.PI); } if (t === 'blur') x.filter = 'blur(14px)'; if (t === 'tilt') { x.fillStyle = '#555'; x.fillRect(0, 0, w, h); x.transform(0.95, 0.02, -0.02, 0.95, w * 0.03, h * 0.01); } x.drawImage(i, 0, 0); return c.toDataURL('image/jpeg', 0.9).split(',')[1]; }, [b64, turn]); file = { name: 'x.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(out, 'base64') }; }
      await g.setInputFiles('#ecg-file', file); await g.waitForFunction(() => document.querySelector('#ecg-tracing .ecg-end button') || /rows of the tracing could not be found/.test(document.getElementById('ecg-tracing').textContent), null, { timeout: 300000 }); if (await g.$('#ecg-cal')) { await g.click('#ecg-cal'); await g.waitForTimeout(300); } return g.textContent('#ecg-tracing'); };
    await age('58'); check('ECG patterns: nothing is analysed before there is a tracing', Object.values(await st()).every(v => v === 'off'), JSON.stringify(await st()));
    await load('ecg-wellens-engineered.jpg'); let a = await st(); check('ECG patterns: an engineered Wellens photo is flagged, and the rest are not', a.wellens === 'red' && Object.entries(a).every(([k, v]) => k === 'wellens' || v === 'blue' || v === 'grey'), JSON.stringify(a));
    const pan = await g.textContent('#adv-panel'); check('ECG patterns: the panel gives leads, criteria, look-alikes, what to ask, urgency and how it was tested', ['Leads: ', 'Criteria and measurements', 'Could also be', 'What you need to know', 'Urgency', 'engineered examples, not real patients'].every(t => pan.includes(t)) && /V2 −\d/.test(pan), pan.slice(0, 500));
    check('ECG patterns: research mode is stated', /Research mode/.test(await g.textContent('#adv')));
    check('ECG patterns: nothing is in the note, and it cannot be added before you confirm', (await lines()).length === 0 && await g.isDisabled('#adv-add'));
    const pix = () => g.evaluate(() => { const c = document.querySelector('#ecg-tracing .vw-view'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 16) n = (n * 31 + d[i] + d[i + 1] * 3) | 0; return n; }); const p0 = await pix(); await g.click('#adv-view'); await g.waitForTimeout(300); const p1 = await pix(); check('ECG patterns: View affected leads zooms the picture to them', p0 !== p1);
    await g.click('#adv-show'); check('ECG patterns: Show measurements lists the leads in mm', (await g.locator('#adv-meas tr').count()) >= 3 && /In mm at 10 mm\/mV/.test(await g.textContent('#adv-meas')));
    await g.click('#adv-no'); check('ECG patterns: Reject keeps it out of the note', (await lines()).length === 0 && /Rejected by you/.test(await g.textContent('#adv-panel')) && await g.isDisabled('#adv-add')); await g.click('#adv-yes'); check('ECG patterns: Confirm alone does not write', (await lines()).length === 0);
    await g.click('#adv-ed'); await g.fill('#adv-e-leads', 'V2 to V4'); await g.fill('#adv-e-note', 'deep and symmetrical'); await g.click('#adv-add'); await g.waitForTimeout(200); check('ECG patterns: the edited wording is what goes into the note', /Wellens pattern \(type B\) in V2 to V4 \(deep and symmetrical\)/.test((await lines()).join()), (await lines()).join()); await g.click('#adv-add'); check('ECG patterns: it can be taken out again', !/Wellens/.test((await lines()).join()));
    await g.evaluate(() => { document.getElementById('adv-more').open = true; }); const before = await g.evaluate(() => JSON.stringify(edEcgAdv.numbers(7))); await g.locator('.adv-nudge', { hasText: 'J point' }).locator('button', { hasText: '+10' }).click(); await g.locator('.adv-nudge', { hasText: 'J point' }).locator('button', { hasText: '+10' }).click(); const moved = await g.evaluate(() => JSON.stringify(edEcgAdv.numbers(7))); check('ECG patterns: moving the J point measures everything again', before !== moved && /\+20 ms/.test(await g.textContent('#adv-more')));
    check('ECG patterns: saved measurements hold numbers only', !/name|dob|date|\bage\b|sex|data:image/i.test(moved) && JSON.parse(moved).case === 7 && Object.keys(JSON.parse(moved).leads).length === 12);
    await g.locator('#adv-more label', { hasText: 'Check the ten patterns automatically' }).click(); check('ECG patterns: switched off, you can still mark one yourself', Object.entries(await st()).every(([k, v]) => v === (k === 'wellens' ? 'purple' : 'off')) && (await g.locator('#adv-yes').count()) === 1); await g.locator('#adv-more label', { hasText: 'Check the ten patterns automatically' }).click();
    await g.evaluate(() => edEcgClear()); await age('9'); await load('ecg-wellens-engineered.jpg'); check('ECG patterns: not analysed under 18', Object.values(await st()).every(v => v === 'off') && /nothing is analysed under 18/.test(await g.textContent('#adv'))); await age('58');
    let t = await load('ecg-wellens-engineered.jpg', 'down'); a = await st(); check('ECG photo upside down: turned, and it says so', /looked upside down, so it was turned/.test(t) && a.wellens === 'red' && a.rhs !== 'red', JSON.stringify(a));
    await load('ecg-wellens-engineered.jpg', 'tilt'); a = await st(); check('ECG photo tilted: Wellens is still flagged', /red|amber/.test(a.wellens), JSON.stringify(a));
    t = await load('ecg-wellens-engineered.jpg', 'blur'); check('ECG photo too blurred: refused, and not called normal', /This is not a normal result/.test(t) && Object.values(await st()).every(v => v === 'off'), t.slice(0, 200));
    t = await load('ecg-dewinter-6x2-engineered.jpg'); a = await st(); check('ECG 6 x 2 sheet: layout recognised and De Winter flagged', /Paper: 6 x 2, 25 mm\/s/.test(t) && a.dewinter === 'red', JSON.stringify(a));
    await load('ecg-50mm-engineered.jpg'); const r25 = await g.evaluate(() => edEcgAdv.numbers(1).rate); await g.evaluate(() => { document.getElementById('ecg-paper').open = true; }); await g.selectOption('#ecg-paper-speed', '50'); await g.click('#ecg-paper-go'); await g.waitForFunction(() => { const s = document.querySelector('#ecg-paper summary'); return s && /50 mm\/s/.test(s.textContent); }, null, { timeout: 60000 }); if (await g.$('#ecg-cal')) await g.click('#ecg-cal'); await g.waitForFunction(() => edEcgAdv.results(), null, { timeout: 20000 }); const r50 = await g.evaluate(() => edEcgAdv.numbers(1).rate); check('ECG at 50 mm/s: choosing the speed doubles the measured rate', Math.abs(r50 / r25 - 2) < 0.25, r25 + ' ' + r50);
    await g.evaluate(() => edEcgClear()); check('ECG patterns: Clear removes results and marks', Object.values(await st()).every(v => v === 'off') && (await lines()).length === 0); await age('70');
    const MA = require('../vendor/ecg/model.json').adv, VA = require('../vendor/validation.json').groups.find(x => /Ten advanced/.test(x.title)); check('ECG patterns: all ten have a measured test record, marked engineered or real, and stay in research mode', Object.keys(MA).length === 10 && VA.rows.every(r => r.status === 'research' && /^(engineered|real)$/.test(r.kind) && r.pos >= 20 && MA[r.key][0] === r.sens));
  }
  // X-ray reading (version 86): five regions, DICOM, and a second look at chest films only.
  {
    await g.evaluate(() => { const e = document.getElementById('age'); e.value = '60'; e.dispatchEvent(new Event('input', { bubbles: true })); document.getElementById('xr-reading').open = true; });
    const open = k => g.click('.xrr-tabs button[data-k=' + k + ']'), press = (row, v) => g.click('.xrr-row[data-key=' + row + '] button[data-v=' + v + ']'), pick = async (row, t) => g.locator('.xrr-row[data-key=' + row + '] label', { hasText: t }).first().click(), lines = () => g.evaluate(() => edXrRead.lines());
    await open('cxr'); check('X-ray reading: nothing is written as normal unless marked', /never written as normal/.test(await g.textContent('#xrr-line')) && await g.isDisabled('#xrr-add'));
    await press('bones', 'ok'); await press('lungs', 'ab'); await pick('lungs', 'consolidation'); await g.fill('#xrr-site', 'right lower zone'); check('X-ray reading: not in the note until added', (await lines()).length === 0); await g.click('#xrr-add');
    let x = (await lines())[0]; check('X-ray reading: marked findings, what was not assessed and the limits are written', /^Chest X-ray.*Findings: Consolidation \(right lower zone\)\. No bony injury seen\. Not assessed: airway, pleura, heart and mediastinum, diaphragm\./.test(x) && !/lung fields clear|effusion seen/.test(x) && /formal radiology report awaited/.test(x), x);
    await press('lungs', 'ok'); x = (await lines())[0]; check('X-ray reading: a part cannot be both normal and abnormal', /lung fields clear/i.test(x) && !/onsolidation/.test(x), x);
    for (const [k, re] of [['axr', /does not exclude obstruction or perforation/], ['cs', /do not clear the cervical spine/], ['ls', /need further imaging/], ['sk', /never excludes intracranial bleeding/]]) { await open(k); const none = await g.textContent('.xrr-pics'), key = { axr: 'stool', cs: 'deg', ls: 'deg', sk: 'sut' }[k]; await press(key, 'ok'); await g.click('#xrr-add'); const l = (await lines()).pop(); check('X-ray reading: ' + k + ' has no automatic reading, and its limits are written', /No automatic reading/.test(none) && (await g.locator('#xrr-go').count()) === 0 && re.test(l), l); }
    await open('cs'); await press('align', 'ab'); await pick('align', 'subluxation'); check('X-ray reading: a dangerous finding raises a prompt on the page only', /Potentially critical: subluxation/.test(await g.textContent('#xrr-alert')) && !/Potentially critical/.test((await lines()).join()));
    await open('cxr'); await g.setInputFiles('#xrr-file', path.join(__dirname, 'fixtures', 'dicom-fictional.dcm')); await g.waitForSelector('.xrr-fig canvas'); const fig = await g.textContent('.xrr-pics'); check('DICOM: opens, uses the view and date, and never shows the name', /DICOM chest PA/.test(fig) && !/FICTIONAL/.test(await g.textContent('body')) && /31 December 2026/.test((await lines())[0]), fig);
    await g.locator('.xrr-pics button', { hasText: 'Clear images' }).click(); check('X-ray reading: Clear images removes them', (await g.locator('.xrr-fig').count()) === 0);
    const age = v => g.evaluate(v => { const e = document.getElementById('age'); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
    await g.setInputFiles('#xrr-file', path.join(__dirname, 'fixtures', 'cxr-nih-cardiomegaly.jpg')); await g.waitForSelector('#xrr-go'); await age('6'); await g.click('#xrr-go'); check('Chest reader: switched off under 18', /switched off under 18/.test(await g.textContent('#xrr-ai'))); await age('60');
    const view = v => g.locator('#xr-read [aria-label^="View"] label', { hasText: new RegExp('^\\s*' + v + '$') }).click(); await view('PA'); await view('AP'); await g.click('#xrr-go'); check('Chest reader: an AP film is not analysed', /Only a PA film can be analysed/.test(await g.textContent('#xrr-ai'))); await view('AP'); await view('PA');
    await g.click('#xrr-go'); await g.waitForSelector('#xrr-ai .ecg-flag', { timeout: 300000 }); const c = await g.textContent('#xrr-ai');
    check('Chest reader: a large heart is flagged on this device, and it says what it does not check', /cardiomegaly/.test(c) && /heart size only/.test(c) && /pneumothorax/.test(c) && (await g.locator('#xrr-ai .ecg-flag').count()) === 1, c.slice(0, 600));
    const before = (await lines())[0]; await g.locator('#xrr-ai .ecg-flag button', { hasText: 'Accept' }).click(); const after = (await lines())[0]; check('Chest reader: only an accepted finding reaches the report', !/ardiomegaly/.test(before) && /ardiomegaly/.test(after), before + ' | ' + after);
    await g.evaluate(() => edXrReadClear()); check('X-ray reading: Clear empties it', (await lines()).length === 0 && (await g.locator('#xr-read canvas').count()) === 0); await g.evaluate(() => { edXrayClear(); const e = document.getElementById('age'); e.value = '70'; e.dispatchEvent(new Event('input', { bubbles: true })); });
    const M = require('../vendor/ecg/model.json'), CM = require('../vendor/cxr/model.json'), VR = require('../vendor/validation.json'), on = i => VR.groups.find(x => x.title.startsWith(i)).rows.filter(r => r.status === 'on').map(r => r.key).sort().join();
    check('Only findings that passed their test are switched on', Object.keys(M.cut).sort().join() === on('ECG tracing') && Object.keys(CM.cut).sort().join() === on('Chest'), on('ECG tracing') + ' / ' + on('Chest'));
    check('Every network file named in the settings exists', [M.trace, M.pattern, M.previous].every(f => fs.existsSync(path.join(__dirname, '../vendor/ecg', f))) && fs.existsSync(path.join(__dirname, '../vendor/cxr', CM.file)));
    const q = await browser.newPage({ viewport: { width: 360, height: 760 } }); const base = g.url().replace(/[^/]*$/, ''); await q.goto(base + 'validation.html'); await q.waitForSelector('.val-item');
    check('Accuracy page: says it is not clinically validated, lists every finding, fits a phone', /Not yet clinically validated/.test(await q.textContent('body')) && (await q.locator('.val-item').count()) === VR.groups.reduce((n, gr) => n + gr.rows.length, 0) && await q.evaluate(() => document.documentElement.scrollWidth <= 360));
    await q.goto(base + 'review.html'); await q.locator('[data-who=app] input[data-k=af]').check({ force: true }); await q.locator('[data-who=ref] input[data-k=af]').check({ force: true }); await q.locator('input[data-k=settled]').check({ force: true }); await q.click('#rv-save'); const rv = await q.textContent('#rv-out');
    check('Tally page: counts you and the app against the final answer, with no free text box', /0 of 1.*1 of 1/.test(rv) && (await q.locator('input[type=text],textarea,input:not([type])').count()) === 0 && await q.evaluate(() => document.documentElement.scrollWidth <= 360), rv); await q.evaluate(() => localStorage.removeItem('ed-review-v1')); await q.close();
  }
  // Lab PDFs (version 76): the text inside the PDF is read directly, and the calculations follow automatically.
  {
    const keptBefore = await g.evaluate(() => window.edLabs.dump());
    await g.evaluate(() => { const e = document.getElementById('sex'); e.value = 'Female'; e.dispatchEvent(new Event('change', { bubbles: true })); });
    await readLabs('lab-maypen-fictional.pdf'); lr = await labRows();
    const pv = { Na: '128', K: '5.8', Cl: '96', 'HCO₃': '16.2', urea: '12.4', creatinine: '188', glucose: '28.4', albumin: '33' };
    const pBad = Object.entries(pv).filter(([n, v]) => !lr[n] || lr[n].v !== v || !lr[n].on).map(([n]) => n + '=' + JSON.stringify(lr[n]));
    check('Labs: a PDF report is read from its text, every result ticked ("mmol / l" is not a Low flag)', pBad.length === 0 && /text inside the PDF/.test(await g.textContent('#labs-status')), pBad.join(' | '));
    await g.click('#labs-add'); await g.waitForTimeout(500);
    const inv = ((await g.inputValue('#output')).split('INVESTIGATIONS:')[1] || '').split('\n\nPLAN')[0];
    check('Labs: a PDF brings corrected sodium, osmolality, anion gap and eGFR into the note automatically',
      /Corrected sodium 138 mmol\/L/.test(inv) && /Calculated serum osmolality 297/.test(inv) && /Anion gap 16/.test(inv) && /Calculated eGFR 25 mL\/min\/1\.73m²/.test(inv), inv);
    await g.evaluate(j => window.edLabs.load(j), keptBefore); await g.waitForTimeout(300);
    await readLabs('lab-scan-fictional.pdf'); lr = await labRows();
    check('Labs: a scanned PDF (no text inside) is read as a picture', lr.Hb && lr.Hb.v === '112' && lr.Na && lr.Na.v === '133' && Object.keys(lr).length >= 8, JSON.stringify(Object.keys(lr)));
    await g.locator('#labs-panel .actions button', { hasText: 'Discard' }).click();
  }
  const loc = await g.evaluate(() => { const r = window.edLabs.parse('Potassium 5.4'); return r.k.range.join('-') + ' ' + r.k.rangeFrom; });
  check('Labs: May Pen Hospital ranges are used when the report shows none', loc === '3.5-5.5 local', loc);
  await g.fill('#labs-text', 'pH 7.28  pCO2 7.9 kPa  HCO3 27  Glucose 6.2'); await g.click('#labs-textbtn'); await g.click('#labs-add'); await g.waitForTimeout(500);
  check('Labs: pasted text is read too', /Gas: lactate 2\.8 mmol\/L \(high\), pH 7\.28 \(low\), pCO₂ 7\.9 kPa \(high\), HCO₃ 27 mmol\/L\./.test(await g.inputValue('#output')));
  const shot = fs.readFileSync(fx('lab-report-fictional.png')).toString('base64');
  await g.evaluate(b64 => { const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); const dt = new DataTransfer(); dt.items.add(new File([bin], 'shot.png', { type: 'image/png' })); const z = document.getElementById('labs-paste-zone'); z.hidden = false; z.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }, shot);
  await g.waitForSelector('#labs-panel .actions button', { timeout: 120000 });
  check('Labs: a pasted screenshot is read', (await g.locator('.labs-review .photo-row').count()) >= 10);
  await g.locator('#labs-panel .actions button', { hasText: 'Discard' }).click();
  check('Labs: nothing leaves the device', leaving.length === 0, leaving.join(', '));

  // 20. Diagnosis support: rule-based, on the device
  await clearG();
  const H = async t => { await g.evaluate(t => { const el = [...document.querySelectorAll('#fields label, #fields button')].find(x => x.textContent.trim() === t); if (el) window.edYN.open(el); }, t); await g.locator('#fields label:visible, #fields button:visible', { hasText: new RegExp('^' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') }).first().click(); };
  const SY = (n, v) => g.locator(`#symptoms button[aria-label="${n} — ${v || 'present'}"]`).click();
  const dxTop = async () => { await g.waitForTimeout(400); return g.$$eval('#dx-out .ai-dx:not(.ai-mnm) h3', hs => hs.map(h => h.textContent.replace(/^\d\.\s*/, ''))); };
  await g.selectOption('#condition', 'Chest pain'); await g.fill('#age', '62');
  for (const h of ['Central / retrosternal', 'Pressure', 'Left arm', 'Exertion worsens']) await H(h);
  await SY('Diaphoresis');
  await g.fill('#labs-text', 'Troponin I 120 ng/L (<14)'); await g.click('#labs-textbtn'); await g.click('#labs-add');
  let top3 = await dxTop();
  check('Diagnosis: typical ACS history with a raised troponin ranks ACS first', top3[0] === 'Acute coronary syndrome' && top3.length === 3, top3.join(' > '));
  const fits = await g.locator('#dx-out .ai-dx').first().textContent();
  check('Diagnosis: shows the recorded findings behind the ranking', /Fits.*Pressure.*Diaphoresis.*age 62.*troponin 120 ng\/L/s.test(fits), fits);
  check('Diagnosis: must-not-miss diagnoses are listed when not in the top 3', /Must not miss/.test(await g.textContent('#dx-out')));
  check('Diagnosis: nothing enters the note until ticked', !/IMPRESSION/.test(await g.inputValue('#output')));
  await g.locator('#dx-out .ai-dx').first().locator('.ai-tick input').check(); await g.waitForTimeout(600);
  check('Diagnosis: ticked diagnoses go under IMPRESSION', /\n\nIMPRESSION:\nDifferential: 1\. Acute coronary syndrome\./.test(await g.inputValue('#output')));
  await clearG();
  check('Diagnosis: Clear encounter removes the impression', !/IMPRESSION/.test(await g.inputValue('#output')));
  await g.selectOption('#condition', 'Chest pain'); await g.fill('#age', '24');
  for (const h of ['Sharp', 'Palpation reproduces', 'Movement worsens']) await H(h);
  top3 = await dxTop();
  check('Diagnosis: reproducible chest wall pain in a young adult ranks musculoskeletal first', top3[0] === 'Musculoskeletal chest wall pain', top3.join(' > '));
  await clearG(); await g.selectOption('#condition', 'Headache'); await H('Sudden'); await SY('Thunderclap onset');
  top3 = await dxTop();
  check('Diagnosis: thunderclap headache ranks subarachnoid haemorrhage first', top3[0] === 'Subarachnoid haemorrhage', top3.join(' > '));
  await clearG(); await g.selectOption('#condition', 'PV Bleeding'); await H('Pregnancy possible / status unknown'); await SY('Shoulder-tip pain'); await SY('Syncope');
  top3 = await dxTop();
  check('Diagnosis: shoulder-tip pain and syncope with possible pregnancy ranks ectopic first', top3[0] === 'Ectopic pregnancy', top3.join(' > '));
  await clearG(); await g.selectOption('#condition', 'Acute abdomen — atraumatic'); await g.locator('#intro button:visible, #intro label:visible', { hasText: /^Female$/ }).first().click(); await g.waitForTimeout(400);
  const sexSet = await g.inputValue('#sex');
  check('Diagnosis: diagnoses ruled out by sex are not offered (no testicular torsion for a woman)', sexSet === 'Female' && !/Testicular torsion/.test(await g.textContent('#dx-out')), sexSet);
  const rulesOk = await g.evaluate(() => Object.keys(window.edDx.RULES).length);
  check('Diagnosis: rules cover every presentation except sexual assault', rulesOk === (await g.$$eval('#condition option', o => o.filter(x => x.value).length)) - 1, String(rulesOk));
  // 21. Lab interpretation against the laboratory's own ranges
  await clearG(); await g.selectOption('#condition', 'DKA');
  await g.fill('#labs-text', 'Hb 9.2 g/dL (13.0-17.0)\nMCV 72 fL (80-100)\nSodium 127 mmol/L (135-145)\nPotassium 6.2 mmol/L (3.5-5.3)\nChloride 100 mmol/L (98-107)\nGlucose 22.1 mmol/L (3.9-7.8)\nKetones 4.2 mmol/L (<0.6)\npH 7.18 (7.35-7.45)\npCO2 3.1 kPa (4.7-6.0)\nHCO3 9 mmol/L (22-29)\nCalcium 2.05 mmol/L (2.20-2.60)\nAlbumin 31 g/L (35-50)');
  await g.click('#labs-textbtn'); await g.click('#labs-add'); await g.waitForTimeout(500);
  let it = await g.inputValue('#output');
  check('Lab interpretation: grades and patterns go into the note under Investigations', /Interpretation:\n- Anaemia, moderate \(Hb 9\.2 g\/dL\), microcytic/.test(it) && /Hyponatraemia, moderate/.test(it) && /Hyperkalaemia, moderate/.test(it) && /Meets the JBDS biochemical criteria for diabetic ketoacidosis/.test(it) && /metabolic acidosis, appropriately compensated/.test(it) && /Anion gap 18 mmol\/L/.test(it) && /Calculations:\n- Corrected sodium/.test(it) && /Adjusted calcium 2\.23 mmol\/L/.test(it), it.slice(it.indexOf('Interpretation')));
  await clearG(); await g.selectOption('#condition', 'Fever');
  await g.fill('#labs-text', 'Sodium 133 mmol/L (133-146)\nPotassium 5.6 mmol/L (3.5-5.8)\nWBC 10.8 (4.0-10.0)'); await g.click('#labs-textbtn'); await g.click('#labs-add'); await g.waitForTimeout(500);
  it = await g.inputValue('#output');
  check('Lab interpretation: abnormal means outside the laboratory\'s own range from the report', !/Hyponatraemia|Hyperkalaemia/.test(it) && /Leucocytosis \(WCC 10\.8/.test(it), it.slice(it.indexOf('INVESTIGATIONS')));
  await g.uncheck('#labs-interp'); await g.waitForTimeout(500);
  check('Lab interpretation: can be left out of the note', !/Interpretation:/.test(await g.inputValue('#output')));
  await clearG();
  // 21b. Lab calculations
  await clearG(); await g.selectOption('#condition', 'DKA'); await g.fill('#pc0', 'vomiting'); await g.fill('#age', '24');
  await g.locator('#intro button:visible, #intro label:visible', { hasText: /^Female$/ }).first().click();
  await g.fill('#labs-text', 'Sodium 129 mmol/L (135-145)\nPotassium 3.2 mmol/L (3.5-5.3)\nChloride 98 mmol/L (98-107)\nUrea 8.9 mmol/L (2.5-7.8)\nCreatinine 118 umol/L (45-90)\nGlucose 26.4 mmol/L (3.9-7.8)\nKetones 6.4 mmol/L (<0.6)\npH 6.98 (7.35-7.45)\nHCO3 4 mmol/L (22-29)\nAlbumin 38 g/L (35-50)');
  await g.click('#labs-textbtn'); await g.click('#labs-add'); await g.waitForTimeout(500);
  it = await g.inputValue('#output');
  check('Lab calculations: corrected sodium, osmolality, anion gap, delta ratio and eGFR', /Corrected sodium 138 mmol\/L/.test(it) && /Calculated serum osmolality 293 mOsm\/kg/.test(it) && /Anion gap 27 mmol\/L .*corrected for albumin 27\.5: raised/.test(it) && /Delta ratio 0\.8: consistent with a pure raised anion gap acidosis/.test(it) && /Calculated eGFR 57 mL\/min\/1\.73m² \(CKD-EPI 2021/.test(it), it.slice(it.indexOf('Calculations')));
  check('Lab calculations: JBDS severe DKA markers and sodium explained by glucose', /Markers of severe DKA present \(JBDS\): ketones over 6, bicarbonate under 5, pH under 7\.0, potassium under 3\.5, anion gap over 16/.test(it) && /so the low sodium is explained by the high glucose/.test(it));
  check('HPC opens with the demographics, not "This"', /\nHPC:\n24-year-old woman presents with vomiting/.test(it), it.slice(0, 200));
  await clearG();

  // 22. Dementia presentation
  await clearG(); await g.selectOption('#condition', 'Dementia'); await g.fill('#age', '84');
  await g.fill('#pc0', 'increased confusion over 2 days');
  for (const h of ['Alzheimer disease', 'Over a day or two', 'Fluctuating through the day']) await H(h);
  await SY('Fever'); await g.evaluate(() => { const l = [...document.querySelectorAll('#exam label')].find(l => l.textContent.trim() === 'Inattentive'); l.querySelector('input').click(); });
  top3 = await dxTop(); const dn = await g.inputValue('#output');
  check('Dementia: an acute fluctuating change with fever ranks delirium first, then infection', top3[0] === 'Delirium superimposed on dementia' && top3[1] === 'Infection (urinary, chest or skin)', top3.join(' > '));
  check('Dementia: the note keeps eponyms capitalised and suggests 4AT', /The dementia is described as Alzheimer disease\./.test(dn) && (await g.locator('#score-suggest button').allTextContents())[0] === '4AT', dn.slice(0, 400));
  await clearG();
  // 23. Y / N / N/A answering
  await clearG(); await g.selectOption('#condition', 'Hypoxia'); await g.fill('#pc0', 'low oxygen');
  const YN = (name, v) => g.locator(`button[aria-label="${name} — ${{ Y: 'Yes', N: 'No', NA: 'Not applicable' }[v]}"]`).first().click();
  await YN('VTE risk factors', 'N'); await YN('Possible exposures', 'NA');
  await YN('Smoking / vaping', 'Y'); await g.fill('#f9', 'never smoked');
  await SY('Cough'); await g.locator('#symptoms button[aria-label="Fever — not applicable"]').click();
  await YN('General appearance and observations normal', 'Y');
  await g.waitForTimeout(600); let yn = await g.inputValue('#output');
  check('Y/N/N/A: N writes a plain negative, Y with detail writes the detail, N/A writes nothing', /No VTE risk factors\./.test(yn) && /Smoking and vaping history includes never smoked\./.test(yn) && !/exposures/i.test(yn) && !/fever/i.test(yn), yn.slice(0, 500));
  check('Y/N/N/A: "Normal? Y" on an exam system records its normal findings', /General appearance and observations\nPatient in no distress/.test(yn));
  check('Y/N/N/A: history questions collapse until Y', await g.isHidden('#f0') && await g.isVisible('#f9'));
  await g.selectOption('#condition', 'Chest pain'); await g.waitForTimeout(300); await g.selectOption('#condition', 'Hypoxia'); await g.waitForTimeout(500);
  check('Y/N/N/A: answers survive switching presentation and back', (await g.getAttribute('button[aria-label="VTE risk factors — No"]', 'aria-pressed')) === 'true' && await g.inputValue('#f9') === 'never smoked');
  await clearG();
  check('Y/N/N/A: Clear encounter clears the answers', (await g.getAttribute('button[aria-label="VTE risk factors — No"]', 'aria-pressed')) !== 'true');
  check('No feature sends anything off the device', leaving.length === 0, leaving.join(', '));
  server.close();

  // Version 50: form safety and accessibility
  await clear();
  await page.selectOption('#condition', 'Chest pain'); await settle();
  const v50 = await page.evaluate(() => ({
    autofill: [...document.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=hidden]),textarea')].filter(e => e.autocomplete !== 'off').length,
    keypad: [...document.querySelectorAll('input[type=number]')].filter(e => e.inputMode !== 'decimal').length,
    unnamed: [...document.querySelectorAll('button.more')].filter(b => !/^Add detail: ./.test(b.getAttribute('aria-label') || '')).length }));
  check('Browser form history is off for every field', v50.autofill === 0, v50.autofill + ' fields allow autofill');
  check('Number fields use the decimal keypad', v50.keypad === 0, v50.keypad + ' without');
  check('Each Add detail button names its question', v50.unnamed === 0, v50.unnamed + ' unnamed');
  await page.fill('#e1-v-hr', '999'); await settle();
  const err = await page.locator('#e1-v-hr-err').textContent().catch(() => '');
  check('Out-of-range observation is flagged beside the field', /Outside 1–400/.test(err) && await page.getAttribute('#e1-v-hr', 'aria-invalid') === 'true', err);
  await page.fill('#e1-v-hr', '99'); await settle();
  check('Correcting it clears the flag and resumes the note', !(await page.locator('#e1-v-hr-err').count()) && /HR 99 \/min/.test(await note()));
  await clear();

  // Version 52: Hypoxia presentation
  await page.selectOption('#condition', 'Hypoxia'); await settle();
  await page.fill('#pc0', 'low oxygen saturations');
  await page.locator('#fields label:visible, #fields button:visible', { hasText: 'Over hours' }).first().click();
  await page.evaluate(() => window.edYN.open([...document.querySelectorAll('#fields label')].find(x => x.textContent.trim() === 'COPD')));
  await page.locator('#fields label:visible, #fields button:visible', { hasText: 'COPD' }).first().click();
  await page.locator('#exam label:visible', { hasText: 'Good oximeter waveform' }).first().click();
  await settle();
  const hyp = await note();
  check('Hypoxia: history and oximeter findings read correctly', /The onset was over hours\. Known conditions include COPD\./.test(hyp) && /Good oximeter waveform/.test(hyp), hyp);
  check('Hypoxia: bedside reminder covers CO₂ retention targets and oximeter limits', await page.evaluate(() => /88–92%/.test(document.getElementById('exam').textContent) && /darker skin/.test(document.getElementById('exam').textContent)));
  await clear();

  // Version 52: scores
  const sres = (k, v) => page.evaluate(([k, v]) => { const S = window.edScores, vals = { ...v }; S.SCORES[k].items.forEach(i => { if (i.kind === 'check' && vals[i.k] == null) vals[i.k] = false; }); S.state[k] = { values: vals, touched: new Set(S.SCORES[k].items.map(i => i.k)) }; return S.result(k).text; }, [k, v]);
  const sc = [
    ['NEWS2 boundaries', await sres('news2', { rr: '25', scale: 0, o2: 1, spo2: '93', sbp: '90', hr: '131', acvpu: 1, temp: '39.1' }), /^NEWS2 18 \(RR 3, air or oxygen 2, SpO₂ 2, SBP 3, pulse 3, consciousness 3, temperature 2\): high/],
    ['NEWS2 scale 2 on oxygen', await sres('news2', { rr: '16', scale: 1, o2: 1, spo2: '97', sbp: '120', hr: '72', acvpu: 0, temp: '36.8' }), /^NEWS2 5 .*SpO₂ 3, .*: medium clinical risk band/],
    ['HEART', await sres('heart', { h: 1, e: 1, a: '64', r: 1, t: 1 }), /^HEART 5\/10 .*moderate risk band \(4–6\)/],
    ['Wells PE', await sres('wellspe', { dvt: true, hr: true }), /^Wells PE 4\.5\/12\.5 .*PE likely/],
    ['PERC', await sres('perc', {}), /^PERC negative/],
    ['Wells DVT', await sres('wellsdvt', { tend: true, alt: true }), /^Wells DVT −1\/9|^Wells DVT -1\/9/],
    ['CURB-65 and CRB-65', (await sres('curb65', { c: true, u: 2, r: true, b: true, a: true })) + (await sres('curb65', { u: 0, a: true })), /^CURB-65 5\/5 .*high severity.*CRB-65 1\/4 .*intermediate/],
    ['GCS', await sres('gcs', { e: 1, v: 1, m: 0 }), /^GCS 13\/15 \(E3 V4 M6\)/],
    ['Glasgow-Blatchford (BUN and g/L)', await sres('gbs', { urea: '25', urea_unit: 1, sex: 1, hb: '110', hb_unit: 1, sbp: '120' }), /^Glasgow-Blatchford 4\/23 \(urea 3, Hb 1, SBP 0\)/],
    ['McIsaac', await sres('mcisaac', { ex: true, node: true, temp: true, cough: true, age: '50' }), /^McIsaac score 3 .*28–35%/],
    ['qSOFA', await sres('qsofa', { rr: '22', mental: 0, sbp: '100' }), /^qSOFA 2\/3/],
    ['4AT', await sres('fourat', { alert: 0, amt: 1, att: 1, acute: 1 }), /^4AT 6\/12 .*possible delirium/]
  ];
  const scBad = sc.filter(([, t, re]) => !re.test(t));
  check('Scores give the published totals and bands (12 worked cases)', scBad.length === 0, scBad.map(([n, t]) => n + ': ' + t).join(' | '));
  await clear();
  await page.selectOption('#condition', 'Chest pain'); await settle();
  await page.fill('#pc0', 'chest pain');
  await page.fill('#age', '58'); await page.fill('#e1-v-hr', '112'); await settle();
  check('Auto scores: nothing reaches the note before every item is answered', !/SCORES/.test(await note()) && /HEART: not in the note yet/.test(await page.textContent('#score-added')), await note());
  await page.locator('#score-suggest button', { hasText: 'HEART' }).click();
  check('Auto scores: age is filled from the page', await page.inputValue('#sc-heart-a') === '58');
  for (const [k, i] of [['h', 1], ['e', 0], ['r', 1], ['t', 0]]) await page.locator('input[name="sc-heart-' + k + '"]').nth(i).check({ force: true });
  await settle();
  check('Auto scores: HEART enters the note on its own once answered', /\n\nSCORES:\nHEART 3\/10 \(history 1, ECG 0, age 1, risk factors 1, troponin 0\): low risk band \(0–3\)\./.test(await note()), await note());
  await page.fill('#age', '66'); await settle();
  check('Auto scores: the note follows a changed answer (age 66 gives HEART 4)', /HEART 4\/10/.test(await note()) && !/HEART 3\/10/.test(await note()));
  await g0Sym(page, 'Haemoptysis', 'present'); await settle();
  await page.locator('#score-suggest button', { hasText: 'Wells PE' }).click();
  check('Auto scores: Wells PE waits until every criterion is answered', !/Wells PE/.test(await note()));
  const autoHr = (await page.getAttribute('#sc-wellspe-hr button[data-v="true"]', 'aria-pressed')) === 'true', autoHaem = (await page.getAttribute('#sc-wellspe-haem button[data-v="true"]', 'aria-pressed')) === 'true';
  await page.click('#score-rest'); await settle();
  check('Auto scores: heart rate and a haemoptysis symptom fill Wells PE; the rest marked absent', autoHr && autoHaem && /Wells PE 2\.5\/12\.5 \(heart rate over 100 \+1\.5, haemoptysis \+1\): PE unlikely/.test(await note()), await note());
  await page.locator('#score-added button[aria-label="Remove HEART from the note"]').click(); await settle();
  await page.fill('#e1-v-rr', '18'); await settle();
  check('Auto scores: a removed score stays out of the note', !/HEART/.test(await note()) && /Wells PE/.test(await note()));
  await page.uncheck('#score-auto'); await page.fill('#e1-v-rr', '19'); await settle();
  check('Auto scores: turning automatic off leaves only scores added by hand', !/SCORES/.test(await note()));
  await clear();
  check('Auto scores: Clear encounter removes scores and turns automatic back on', !/SCORES/.test(await note()) && await page.isChecked('#score-auto') && (await page.locator('#score-added li:not(.waiting)').count()) === 0);

  // 24. HPC fluency helpers
  const fl = await page.evaluate(() => ({
    neg: ['Cofactors: alcohol / exercise / NSAID / intercurrent illness', 'Anticoagulants / antiplatelets / NSAIDs / last doses', 'Smoking / vaping', 'Weapons / ongoing threats / relationship if volunteered'].map(ynNegative),
    pol: polishHPC('Medication history: Ramipril. Pregnancy status: not pregnant. Nausea/vomiting noted at 10 mg/kg.'),
    or3: joinOr(['nausea or vomiting', 'palpitations', 'syncope'])
  }));
  check('Fluency: N answers become plain negatives', fl.neg[0] === 'No cofactors (alcohol, exercise, NSAID or intercurrent illness)' && fl.neg[1] === 'No anticoagulants, antiplatelets or NSAIDs' && fl.neg[2] === 'Does not smoke or vape' && !/volunteered/.test(fl.neg[3]), fl.neg.join(' | '));
  check('Fluency: form-style headings and slashes read as prose', fl.pol === 'Medication history includes ramipril. Pregnancy status is not pregnant. Nausea or vomiting noted at 10 mg/kg.', fl.pol);
  check('Fluency: denial lists with an "or" inside join cleanly', fl.or3 === 'nausea or vomiting, palpitations and syncope', fl.or3);
  const note0 = await note();
  check('Fluency: no "X: none" stubs or "is/are …: none" left in the note', !/: none\b/i.test(note0), note0);

  // 25. Link devices: two pages, a stand-in relay (BroadcastChannel) and a direct connection between them.
  {
    const http = require('http'), fs = require('fs'), root = path.resolve(__dirname, '..');
    const srv = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith(path.sep)) f += 'index.html';
      fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' }[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
    await new Promise(r => srv.listen(0, r)); const base = 'http://localhost:' + srv.address().port + '/';
    const ctx = await browser.newContext();
    await ctx.addInitScript(`(() => { const of = window.fetch; window.__relay = 0;
      window.fetch = (u, o) => { if (String(u).startsWith('https://ntfy.sh/')) { window.__relay++; new BroadcastChannel('r-' + String(u).slice(16).split('?')[0]).postMessage(JSON.stringify({ event: 'message', message: o.body })); return Promise.resolve(new Response('{}')); } return of(u, o); };
      window.EventSource = class { constructor(u) { this.c = new BroadcastChannel('r-' + String(u).slice(16).replace('/sse', '')); this.c.onmessage = e => this.onmessage && this.onmessage({ data: e.data }); setTimeout(() => this.onopen && this.onopen(), 50); } close() { this.c.close(); } }; })();`);
    const desk = await ctx.newPage(), ph = await ctx.newPage(), sErr = [];
    [desk, ph].forEach(p => p.on('pageerror', e => sErr.push(e.message)));
    await desk.goto(base); await desk.click('#sync-btn'); await desk.click('text=Show a code on this screen');
    await desk.waitForSelector('.sync-qr svg', { timeout: 10000 });
    const link = await desk.inputValue('#sync-url');
    check('Link devices: a QR code and a link are shown; the key stays after "#" so it is never sent to a server', /#link=edhs-[\w-]{20,}\.[\w-]{40,}$/.test(link), link);
    await ph.goto(base + link.slice(link.indexOf('#')));
    await ph.selectOption('#condition', 'Chest pain'); await ph.fill('#age', '58'); await ph.fill('#pc0', 'chest pain');
    await ph.locator('#intro button:visible', { hasText: /^Male$/ }).first().click();
    let live = true; try { await desk.waitForFunction(() => document.getElementById('sync-btn').dataset.state === 'live', null, { timeout: 20000 }); } catch (e) { live = false; }
    check('Link devices: the phone and desktop connect directly', live);
    await desk.waitForFunction(() => document.getElementById('sex').value === 'Male', null, { timeout: 8000 }).catch(() => {});
    const got = await desk.evaluate(() => [document.getElementById('condition').value, document.getElementById('age').value, document.getElementById('sex').value, document.getElementById('pc0').value].join('|'));
    check('Link devices: what was entered on the phone appears on the desktop', got === 'Chest pain|58|Male|chest pain', got);
    await desk.locator('#symptoms button[aria-label="Dyspnoea — present"]').click();
    await desk.fill('#labs-text', 'Sodium 128 mmol/L (135-145)'); await desk.click('#labs-textbtn'); await desk.click('#labs-add');
    await ph.waitForFunction(() => window.edLabs && window.edLabs.kept.na, null, { timeout: 8000 }).catch(() => {});
    await ph.waitForTimeout(1200);
    const pressed = await ph.locator('#symptoms button[aria-label="Dyspnoea — present"]').getAttribute('aria-pressed', { timeout: 5000 }).catch(e => 'missing: ' + e.message.slice(0, 80));
    const [n1, n2] = [await desk.inputValue('#output'), await ph.inputValue('#output')];
    check('Link devices: symptoms and labs entered on the desktop appear on the phone, and both notes match', pressed === 'true' && n1 === n2 && /dyspnoea/i.test(n2) && /Na 128/.test(n2), pressed + ' | ' + n2.slice(0, 200));
    await ph.fill('#pc0', 'central chest pain');
    const typed = await desk.waitForFunction(() => document.getElementById('pc0').value === 'central chest pain', null, { timeout: 5000 }).then(() => true, () => false);
    const relay = (await desk.evaluate(() => window.__relay)) + (await ph.evaluate(() => window.__relay));
    check('Link devices: typing carries over live; the relay is used only to connect (' + relay + ' messages)', typed && relay <= 8, 'relay ' + relay);
    await ph.click('#sync-btn'); await ph.click('text=Unlink this device');
    check('Link devices: unlinking stops it on that device', (await ph.$eval('#sync-btn', e => e.dataset.state)) === 'off' && !(await ph.evaluate(() => localStorage.getItem('ed-link'))));
    check('Link devices: no script errors', sErr.length === 0, sErr.join(' | '));
    await ctx.close(); srv.close();
  }

  // My drug list (version 69)
  {
    await page.goto(PAGE); await settle();
    const map = await page.evaluate(() => { const names = [...document.querySelectorAll('#condition option')].map(o => o.value); const F = edRx.FOR; return { missing: names.filter(n => !(n in F)), extra: Object.keys(F).filter(k => !names.includes(k)), bad: Object.values(F).flat().map(x => x.replace('*', '')).filter(id => !edRx.DRUGS[id]) }; });
    check('Drug list: every presentation has an entry and every drug exists', !map.missing.length && !map.extra.length && !map.bad.length, JSON.stringify(map));
    const plan = async () => ((await note()).split('PLAN:')[1] || '');
    await page.selectOption('#condition', 'UTI / Dysuria'); await page.fill('#pc0', 'dysuria'); await page.fill('#age', '34'); await settle();
    check('Drug list: first-line adult drug enters the plan automatically', /Medications:\n- Nitrofurantoin MR \(Macrobid\) 100 mg PO every 12 h/.test(await plan()), await plan());
    await page.uncheck('#rx-out input[data-rx=nitrofurantoin]'); await page.check('#rx-out input[data-rx=phenazopyridine]'); await settle();
    let p = await plan();
    check('Drug list: unticking removes a drug, ticking adds one', !/Nitrofurantoin/.test(p) && /Phenazopyridine/.test(p), p);
    await page.fill('#age', '4'); await settle();
    p = await plan();
    check('Drug list: a child gets no mg/kg dose until the weight is entered', !/Cefalexin|Nitrofurantoin/.test(p) && await page.isDisabled('#rx-out input[data-rx=cefalexin]'), p);
    await page.fill('#rx-weight', '16'); await settle();
    p = await plan();
    check('Drug list: child dose = mg/kg × weight, with the volume', /Cefalexin \(Keflex\) 200 mg \(4 mL of 250 mg\/5 mL suspension\)/.test(p) && /Paracetamol \(Panadol, Tylenol\) 240 mg \(10 mL of 120 mg\/5 mL syrup\)/.test(p), p);
    await page.fill('#rx-weight', '90'); await page.fill('#age', '11'); await settle();
    p = await plan();
    check('Drug list: child doses never exceed the adult maximum', /Paracetamol \(Panadol, Tylenol\) 1000 mg .*capped/.test(p), p);
    await page.fill('#age', '30'); await page.fill('#rx-weight', ''); await page.selectOption('#condition', 'Fever'); await page.fill('#pc0', 'fever'); await settle();
    await page.check('#rx-out input[data-rx=ibuprofen]'); await settle();
    const flagged = await page.textContent('#rx-out');
    check('Drug list: NSAIDs carry a dengue warning when fever is recorded', /avoid NSAIDs and aspirin until dengue is excluded/.test(flagged));
    await page.selectOption('#condition', 'Cough / Cold / Flu'); await page.fill('#pc0', 'cough'); await page.fill('#extra', 'Allergic to penicillin (rash).'); await page.check('#rx-out input[data-rx=amoxicillin]').catch(() => {}); await settle();
    check('Drug list: a penicillin mentioned in the history flags amoxicillin', /Penicillin mentioned in the history/.test(await page.textContent('#rx-out')));
    await page.uncheck('#rx-auto'); await settle();
    p = await plan();
    check('Drug list: turning automatic off leaves only drugs ticked by hand', !/Paracetamol/.test(p) && /Amoxicillin/.test(p), p);
    await page.check('#rx-auto');
    const missingRx = await page.evaluate(() => edRx.SYMPTOMS.flatMap(t => t[3]).map(x => x.replace('*', '')).filter(id => !edRx.DRUGS[id]));
    check('Drug list: every complaint and symptom group names drugs that exist', !missingRx.length, missingRx.join(', '));
    await page.fill('#extra', ''); await page.selectOption('#condition', 'Fever'); await page.fill('#pc0', 'sore throat'); await page.fill('#age', '25'); await settle();
    p = await plan();
    check('Drug list: a sore throat typed as the complaint adds throat drugs (no antibiotic automatically)', /Benzydamine/.test(p) && !/penicillin|Amoxicillin/i.test(p) && /Sore throat \(from the complaint\)/.test(await page.textContent('#rx-out')), p);
    await page.fill('#pc0', 'earache'); await page.fill('#age', '3'); await page.fill('#rx-weight', '14'); await settle();
    await page.check('#rx-out input[data-rx=amoxaom]'); await settle();
    p = await plan();
    check('Drug list: earache in a child offers otitis media amoxicillin at 45 mg/kg twice daily', /Amoxicillin \(acute otitis media, sinusitis\) \(Amoxil\) 630 mg \(12.5 mL of 250 mg\/5 mL suspension\) PO every 12 h/.test(p), p);
    await page.fill('#pc0', 'heartburn'); await page.fill('#age', '40'); await settle();
    const heads = await page.$$eval('#rx-out .rx-group', h => h.map(e => e.textContent));
    check('Drug list: heartburn offers heartburn drugs, not burn care', heads.includes('Heartburn or indigestion (from the complaint)') && !heads.some(h => /Minor burn/.test(h)), heads.join(' | '));
    const sweep = await page.evaluate(() => { const bad = []; const Ps = [{ child: false, years: 40, kg: 70 }, { child: true, years: 0.1, kg: 4 }, { child: true, years: 1.5, kg: 11 }, { child: true, years: 4, kg: 16 }, { child: true, years: 9, kg: 30 }, { child: true, years: 4, kg: null }]; for (const id in edRx.DRUGS) for (const P of Ps) { const x = edRx.doseFor(id, P); if ((!x.text && !x.why) || (x.text && /undefined|NaN/.test(x.text))) bad.push(id); } return { n: Object.keys(edRx.DRUGS).length, bad: [...new Set(bad)] }; });
    check('Drug list: every drug (' + sweep.n + ') gives a dose or a reason at every age and weight tested', sweep.n >= 150 && !sweep.bad.length, sweep.bad.join(', '));
    await page.fill('#pc0', 'sickle cell crisis'); await page.fill('#age', '9'); await page.fill('#rx-weight', '30'); await settle();
    p = await plan();
    check('Drug list: a sickle cell crisis typed as the complaint offers crisis drugs; morphine is weight-based for a child', /Sickle cell pain crisis \(from the complaint\)/.test(await page.textContent('#rx-out')) && /3 mg IV/.test(await page.locator('.rx-row', { has: page.locator('input[data-rx=morphine]') }).textContent()), p);
    // One patient, one weight: the drug list and the paediatric calculator never disagree.
    await page.fill('#rx-weight', '18'); const w1 = await page.inputValue('#weight');
    await page.evaluate(() => { const w = document.getElementById('weight'); w.value = '21'; w.dispatchEvent(new Event('input', { bubbles: true })); });
    const w2 = await page.inputValue('#rx-weight');
    check('Drug list: the weight is shared with the paediatric calculator both ways', w1 === '18' && w2 === '21', w1 + ' / ' + w2);
    await clear();
    const cAuto = await page.isChecked('#rx-auto'), cW = await page.inputValue('#rx-weight'), cNote = await note();
    check('Drug list: Clear encounter empties it and turns automatic back on', cAuto && cW === '' && !/Medications:/.test(cNote), 'auto ' + cAuto + ', weight "' + cW + '", note: ' + (cNote.match(/Medications:.*/) || [''])[0]);
  }

  // Version 81: one-line X-ray entries.
  {
    await clear();
    const long = await page.evaluate(() => edRecord.longDate(edRecord.isoDate(new Date())));
    await page.selectOption('#condition', 'Chest pain'); await page.fill('#pc0', 'chest pain'); await settle();
    check('No X-ray line until something is entered', !/X-ray/.test(await note()));
    const tick = id => page.evaluate(id => document.getElementById(id).click(), id);
    await page.evaluate(() => { document.getElementById('xr-first').open = true; }); await page.fill('#xr1-no', '# 4521'); await tick('xr1-f-trauma-series'); await tick('xr1-l-wrist'); await tick('xr1-l-hand'); await settle();
    check('Asks for the side when an extremity has none', /Choose right or left/.test(await page.textContent('#xr1-line')));
    await tick('xr1-s-right'); await page.fill('#xr1-find', 'no fracture seen.'); await settle();
    const want = 'X-ray no. 4521, ' + long + ', May Pen Hospital: trauma series; right wrist and hand. Findings: no fracture seen.';
    check('X-ray is one line in Investigations', (await note()).includes('INVESTIGATIONS:\n' + want), (await note()).split('INVESTIGATIONS:')[1]);
    await page.evaluate(() => { document.getElementById('xr-second').open = true; });
    await page.fill('#xr2-date', '2026-12-01'); await page.fill('#xr2-hosp', 'Mandeville Regional Hospital'); await tick('xr2-f-c-spine'); await tick('xr2-f-chest'); await settle();
    check('A second X-ray has its own date and hospital', (await note()).includes(want + '\nX-ray, 1 December 2026, Mandeville Regional Hospital: chest, C-spine.'), (await note()).split('INVESTIGATIONS:')[1]);
    await clear();
    check('Clear empties the X-rays and restores the hospital', !(await page.isChecked('#xr1-f-trauma-series')) && (await page.inputValue('#xr1-no')) === '' && (await page.inputValue('#xr2-hosp')) === 'May Pen Hospital' && (await page.evaluate(() => edXrayLines().length)) === 0);
  }

  // Version 82: ECG, the clinician's own reading.
  {
    await clear();
    const long = await page.evaluate(() => edRecord.longDate(edRecord.isoDate(new Date())));
    const setSel = (id, v) => page.evaluate(([id, v]) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]);
    const tick = id => page.evaluate(id => document.getElementById(id).click(), id);
    const inv = async () => ((await note()).split('INVESTIGATIONS:\n')[1] || '').split('\n\n')[0];
    await page.selectOption('#condition', 'Chest pain'); await page.fill('#pc0', 'chest pain'); await page.fill('#age', '58'); await setSel('sex', 'Male'); await settle();
    check('No ECG line until something is entered, and the section starts closed', !/ECG/.test(await inv()) && !(await page.evaluate(() => document.getElementById('ecg').open)));
    await page.evaluate(() => { document.getElementById('ecg').open = true; });
    await page.fill('#ecg-time', '09:45'); await setSel('ecg-rhythm', 'Sinus rhythm'); await setSel('ecg-axis', 'Normal'); await page.fill('#ecg-rate', '60'); await page.fill('#ecg-pr', '160'); await page.fill('#ecg-qrs', '90'); await page.fill('#ecg-qt', '400'); await tick('ecg-f-none'); await settle();
    check('ECG is written as one line with the QTc worked out', (await inv()) === 'ECG, ' + long + ', 09:45: sinus rhythm, rate 60/min, normal axis. PR 160 ms, QRS 90 ms, QT 400 ms, QTc 400 ms (Fridericia). No acute ST or T wave changes.' && await page.isHidden('#ecg-alert'), await inv());
    check('QTc uses Fridericia', (await page.evaluate(() => [edEcg.qtc(400, 100), edEcg.qtc(380, 75), edEcg.qtc(440, 50)].join())) === '474,409,414');
    await tick('ecg-f-ste'); for (const l of ['II', 'III', 'aVF']) await tick('ecg-ste-' + l); await tick('ecg-f-std'); await tick('ecg-std-aVL'); await settle();
    let a = await page.textContent('#ecg-alert');
    check('ST elevation clears "no acute changes", names the leads and shows an urgent prompt', /ST elevation in II, III and aVF; ST depression in aVL\./.test(await inv()) && !/No acute/.test(await inv()) && /neighbouring inferior leads.*time-critical.*V4R/.test(a) && !/time-critical/.test(await note()), a + ' | ' + await inv());
    await page.fill('#ecg-rate', '100'); await settle(); a = await page.textContent('#ecg-alert');
    await setSel('sex', 'Female'); await page.fill('#ecg-qt', '385'); await settle(); const w = await page.textContent('#ecg-alert');
    check('QTc limits follow sex', /QTc 474 ms: prolonged for a male patient/.test(a) && !/QTc/.test(w), a + ' | ' + w);
    await page.fill('#ecg-qt', '440'); await settle();
    check('QTc over 500 is flagged as high risk', /QTc 522 ms is over 500/.test(await page.textContent('#ecg-alert')));
    await page.fill('#age', '4'); await settle();
    check('Adult interval limits are not applied to a child', !/over 500/.test(await page.textContent('#ecg-alert')) && /age-specific/.test(await page.textContent('#ecg-alert')));
    await clear();
    check('Clear empties the ECG', (await page.evaluate(() => edEcgLines().length)) === 0 && (await page.inputValue('#ecg-rhythm')) === '' && (await page.locator('#ecg button[aria-pressed=true]').count()) === 0);
  }

  // The page must fit a phone: nothing may push it wider than the screen, in any presentation.
  {
    await clear();
    const size = page.viewportSize(), wide = [];
    // Slightly wider lettering stands in for phones whose font is wider than this machine's.
    const wider = await page.addStyleTag({ content: '*{letter-spacing:.04em!important}' });
    await page.evaluate(() => document.querySelectorAll('.add-inv').forEach(d => { d.open = true; }));
    for (const w of [390, 360, 320]) {
      await page.setViewportSize({ width: w, height: 800 });
      for (const n of await page.$$eval('#condition option', o => o.map(x => x.value).filter(Boolean))) {
        await page.selectOption('#condition', n);
        const sw = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, ...[...document.querySelectorAll('.card')].map(c => Math.ceil(c.getBoundingClientRect().right))));
        if (sw > w) wide.push(w + ' ' + n + ' ' + sw);
      }
    }
    check('Every presentation fits phone screens of 390, 360 and 320 px', !wide.length, wide.slice(0, 6).join(' | '));
    await wider.evaluate(e => e.remove());
    if (size) await page.setViewportSize(size);
  }

  // Version 80: estimated weight for children (Best Guess formulas).
  {
    await clear();
    const est = await page.evaluate(() => [[6, 'months'], [11, 'months'], [12, 'months'], [1, 'years'], [3, 'years'], [5, 'years'], [6, 'years'], [10, 'years'], [14, 'years'], [15, 'years'], [30, 'years'], [10, 'days'], [26, 'weeks']].map(([a, u]) => { const e = edWeight.estimate(a, u); return e ? e.newborn ? 'newborn' : e.kg : null; }));
    check('Estimated weight follows the card at every age band', JSON.stringify(est) === JSON.stringify([7.5, 10, 12, 12, 16, 20, 24, 40, 56, null, null, 'newborn', 7.5]), JSON.stringify(est));
    await page.selectOption('#condition', 'Fever'); await page.fill('#pc0', 'fever'); await page.fill('#age', '3'); await settle();
    check('The estimate is offered but not used until ticked', (await page.inputValue('#rx-weight')) === '' && /Estimated weight at this age: 16 kg/.test(await page.textContent('#est-age')) && !/mg\/kg ×/.test(await note()));
    await page.check('#rx-est'); await settle();
    let n = await note();
    check('Ticked: doses use the estimate and the note says the child was not weighed', /Weight 16 kg, estimated from age; child not weighed\.\nMedications:/.test(n) && /× 16 kg estimated\]/.test(n) && (await page.inputValue('#weight')) === '16', n.slice(-500));
    await page.fill('#age', '4'); await settle(); n = await note();
    check('Changing the age updates the estimate and the doses', (await page.inputValue('#rx-weight')) === '18' && /× 18 kg estimated\]/.test(n) && !/16 kg/.test(n), n.slice(-300));
    await page.fill('#rx-weight', '14.5'); await settle(); n = await note();
    check('A measured weight replaces the estimate and is not labelled as one', !(await page.isChecked('#rx-est')) && /× 14\.5 kg\]/.test(n) && !/estimated/.test(n) && await page.isHidden('#rx-est') && /For comparison/.test(await page.textContent('#est-hint')), n.slice(-300));
    await page.fill('#age', '5'); await settle();
    check('A measured weight is kept when the age changes', (await page.inputValue('#rx-weight')) === '14.5');
    await page.fill('#rx-weight', ''); await page.check('#rx-est'); await page.fill('#age', '40'); await settle();
    check('An adult age removes the estimate instead of leaving a child weight behind', (await page.inputValue('#rx-weight')) === '' && await page.isHidden('#est-box') && !/estimated/.test(await note()));
    await page.fill('#age', '3'); await page.check('#rx-est'); await clear();
    check('Clear removes the estimate', (await page.inputValue('#rx-weight')) === '' && !(await page.isChecked('#rx-est')) && await page.isHidden('#est-box'));
  }

  // Version 79: chemical injury to the eye, and MAP with the first-hour target.
  {
    await clear();
    const N = 'Chemical injury to the eye';
    await page.selectOption('#condition', N); await page.fill('#pc0', 'chemical splash to the right eye');
    await page.evaluate(() => { const c = document.getElementById('f4-choice'); c.value = 'Under 1 hour ago'; c.dispatchEvent(new Event('change', { bubbles: true })); });
    await settle();
    const body = await page.evaluate(() => document.body.innerText);
    check('Chemical eye complaint: history, irrigation guidance and graded diagnoses', /The exposure was under 1 hour ago\./.test(await note()) && /Irrigate first/.test(body) && /Severe burn with limbal ischaemia/.test(body), (await note()).slice(0, 300));
    await page.fill('#e1-v-sbp', '220'); await page.fill('#e1-v-dbp', '130'); await settle();
    const hint = await page.textContent('#e1-v-map');
    check('MAP is calculated and the 25% first-hour target shown for severe BP', /^MAP 160 mmHg\. Severe hypertension.*to about 120 mmHg, not lower \(systolic about 165\)/.test(hint) && /BP 220\/130 mmHg \(MAP 160 mmHg\)/.test(await note()), hint);
    await page.check('#e1-v-maptarget'); await settle();
    check('MAP target goes into the note only when ticked', /first-hour target MAP about 120 mmHg \(a fall of no more than 25%\)/.test(await note()));
    await page.fill('#e1-v-sbp', '130'); await page.fill('#e1-v-dbp', '80'); await settle();
    check('Normal BP shows only the MAP, and the target is withdrawn', (await page.textContent('#e1-v-map')) === 'MAP 97 mmHg.' && !/first-hour target/.test(await note()) && await page.isHidden('#e1-v-maptarget'));
  }

  // Version 78: "No known chronic illness" tick box.
  {
    await clear();
    await page.fill('#pc0', 'chest pain'); await page.fill('#age', '40'); await page.fill('#comorb', 'HTN');
    await page.check('#no-comorb'); await settle();
    const n = await note();
    check('No known chronic illness: written into the opening line and clears the typed history',
      /40-year-old patient with no known chronic illness presents with chest pain/.test(n) && (await page.inputValue('#comorb')) === '' && await page.isDisabled('#comorb'), n.slice(0, 200));
    await clear();
    check('Clear unticks No known chronic illness', !(await page.isChecked('#no-comorb')) && !(await page.isDisabled('#comorb')));
  }

  // Version 77: fish / chicken bone in the throat.
  {
    await clear();
    const N = 'Foreign body — fish / chicken bone in throat';
    await page.selectOption('#condition', N); await page.fill('#pc0', 'fish bone stuck in throat'); await page.fill('#age', '45');
    await page.evaluate(() => { const c = document.getElementById('f2-choice'); c.value = 'Under 6 hours ago'; c.dispatchEvent(new Event('change', { bubbles: true })); });
    await settle();
    const n = await note();
    const dxText = await page.evaluate(() => document.body.innerText);
    check('Fish / chicken bone complaint: history, sources and diagnoses', /It was swallowed under 6 hours ago\./.test(n) && /Bone in the tonsil or base of tongue/.test(dxText) && /Perforation, deep neck abscess or mediastinitis/.test(dxText) && /ESGE/.test(dxText), n);
  }

  // Version 75: examination opening line (age band, sex, where seen) and record / sign-off.
  {
    await clear();
    const setSel = (id, v) => page.evaluate(([id, v]) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]);
    await page.selectOption('#condition', 'Chest pain');
    await page.fill('#pc0', 'chest pain');
    await setSel('sex', 'Male'); await page.fill('#age', '52'); await settle();
    await setSel('exam-seenin', 'Majors'); await setSel('exam-position', 'Lying on trolley'); await settle();
    const exLine = async () => ((await note()).split('EXAMINATION:\n')[1] || '').split('\n').slice(0, 2).join(' | ');
    let ex = await exLine();
    check('Exam opens with age band, sex and where seen (middle-aged male)', ex === 'General appearance and observations | Middle-aged male seen in Majors, lying on trolley.', ex);
    await page.click('#quicknormal'); await settle(); ex = await exLine();
    check('Age band joins "in no distress" in the general line', /^General appearance and observations \| Middle-aged male seen in Majors, lying on trolley, in no distress\. Mucous membranes pink and moist\./.test(ex), ex);
    await setSel('exam-seenin', ''); await setSel('exam-position', ''); await settle(); ex = await exLine();
    check('Without the area it reads "Middle-aged male in no distress."', /\| Middle-aged male in no distress\. Mucous/.test(ex), ex);
    await setSel('exam-seenin', 'Majors'); await setSel('exam-position', 'Lying on trolley'); await settle();
    await page.fill('#age', '24'); await setSel('exam-chaperone', 'Present'); await page.fill('#exam-chaperone-name', 'Nurse Brown, RN'); await settle();
    ex = await exLine();
    check('Young adult band and chaperone are written', /\| Young male seen in Majors, lying on trolley, in no distress\. Chaperone present: Nurse Brown, RN\. Mucous/.test(ex), ex);
    await page.fill('#age', '78'); await setSel('sex', 'Female'); await settle();
    ex = await exLine();
    check('Elderly band works for a female patient', /\| Elderly female seen in Majors/.test(ex), ex);
    await setSel('ageunit', 'months'); await page.fill('#age', '8'); await settle();
    ex = await exLine();
    check('Children get infant / child terms, not young / elderly', /\| Female infant seen in Majors/.test(ex), ex);

    await page.fill('#rec-name', 'Dr Test Clinician'); await page.fill('#rec-grade', 'SHO'); await page.fill('#rec-reg', '1234');
    await page.fill('#rec-senior', 'Dr Senior, consultant'); await page.fill('#rec-senior-time', '14:40');
    await page.check('#rec-safetynet'); await page.fill('#rec-safetynet-details', 'return if pain worsens'); await settle();
    let n = await note();
    check('Sign-off: author, written time, senior discussion and safety-netting are in the note',
      /Documented by: Dr Test Clinician, SHO, Reg\. no\. 1234/.test(n) && /\nWritten: \d{1,2} [A-Z][a-z]+ \d{4}, \d\d:\d\d/.test(n) && /Discussed with Dr Senior, consultant at 14:40\./.test(n) && /Safety-netting: return advice given \(return if pain worsens\)/.test(n), n.slice(-400));
    const saved = await page.evaluate(() => localStorage.getItem('ed-clinician'));
    check('Clinician details are kept on this device only', /Dr Test Clinician/.test(saved || ''), saved);

    await page.fill('#extra', 'He appeared drunk on arrival.'); await settle();
    check('Subjective wording is flagged for review', /Wording to review.*drunk/.test(await page.textContent('#status')), await page.textContent('#status'));
    await page.fill('#extra', ''); await settle();

    await page.click('#finalise'); await page.waitForTimeout(400);
    n = await note();
    const ro = await page.evaluate(() => document.getElementById('output').readOnly);
    check('Finalise stamps a check code and locks the note', /\n— Finalised .* by Dr Test Clinician\. Check code [0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}/.test(n) && ro, n.slice(-200));
    await page.fill('#plan', 'Discharge'); await settle();
    check('A finalised note is not rewritten by later entries', (await note()) === n);
    await page.click('.copyparts button[data-part="EXAMINATION"]'); await page.waitForTimeout(200);
    check('A finalised note can still be copied', /copied|Copy the selected/.test(await page.textContent('#status')), await page.textContent('#status'));
    await page.click('#verify'); await page.waitForTimeout(300);
    check('Check codes match an unchanged note', /matches/.test(await page.textContent('#status')), await page.textContent('#status'));
    await page.fill('#addendum', 'Troponin result reviewed: normal.'); await page.click('#add-addendum'); await page.waitForTimeout(400);
    const n2 = await note();
    check('Addendum is timed, signed and given its own code', n2.startsWith(n) && /\n\nADDENDUM .*Dr Test Clinician, SHO, Reg\. no\. 1234:\nTroponin result reviewed: normal\.\n— Addendum signed .* Check code /.test(n2), n2.slice(-300));
    const tampered = await page.evaluate(async t => (await window.edRecord.verify(t)).map(r => r.ok), n2.replace('chest pain', 'abdominal pain'));
    const intact = await page.evaluate(async t => (await window.edRecord.verify(t)).map(r => r.ok), n2.replace(/\n/g, '  \r\n'));
    check('Check codes catch a changed word and ignore line-ending changes', tampered.join() === 'false,false' && intact.every(Boolean) && intact.length === 2, tampered.join() + ' / ' + intact.join());
    await clear();
    check('Clear unlocks the note and keeps your name', !(await page.evaluate(() => document.getElementById('output').readOnly)) && (await page.inputValue('#rec-name')) === 'Dr Test Clinician' && (await page.inputValue('#rec-senior')) === '');
    await page.evaluate(() => { localStorage.removeItem('ed-clinician'); ['rec-name','rec-grade','rec-reg'].forEach(i => document.getElementById(i).value = ''); });
  }

  check('No script errors', errors.length === 0, errors.join(' | '));
  await browser.close();

  const failures = results.filter(r => !r.ok);
  for (const r of results) console.log((r.ok ? 'PASS ' : 'FAIL ') + r.name + (r.ok || !r.detail ? '' : ' — ' + r.detail));
  console.log(`\n${results.length - failures.length}/${results.length} checks passed`);
  process.exit(failures.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
