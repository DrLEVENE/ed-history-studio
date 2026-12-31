// My drug list: Dr Levene's common medicines for private practice in Jamaica, with adult and paediatric doses.
// Drugs for the chosen presentation are offered in the Plan card; first-line ones are added to the plan
// automatically (when "Add first-line drugs automatically" is ticked) unless a flag below stops it.
// Paediatric doses are worked out from the weight, measured or (if ticked) estimated from age (mg/kg, capped at the adult maximum) or taken
// from an age or weight band. Nothing is sent anywhere.
//
// To change the list, edit DRUGS (the doses) and FOR (which drugs each presentation offers; * = first line).
// Every dose here needs checking against the current BNF / BNFc or local formulary before clinical use.
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const box = $('rx-out');
  if (!box) return;

  // ---------- The drug list ----------
  // d(name, brand, adult, child, flags)
  //   adult: the adult order, as it should read in the plan ('' = not for adults on this list)
  //   child: null = not on this list for children
  //          { kg, max, unit, conc: [amount, mL], form, route, freq, tail, min }  dose per kg, capped at max
  //          { age: [[upTo, text], ...] } or { wt: [[upTo, text], ...] }      bands (years or kg, upper limit not included)
  //          { same: true }  same as adult         min = youngest age in years
  //   flags: cls (allergy groups: pen, ceph, sulfa, nsaid), preg ('avoid' or a caution), warn (always shown)
  const d = (name, brand, adult, child, f) => Object.assign({ name, brand, adult, child }, f || {});
  const DRUGS = {
    // Pain and fever
    paracetamol: d('Paracetamol', 'Panadol, Tylenol', '1 g PO every 6 h as needed for pain or fever; max 4 g in 24 h (max 15 mg/kg per dose if under 50 kg; max 2 g in 24 h in liver disease or heavy alcohol use)',
      { kg: 15, max: 1000, unit: 'mg', conc: [120, 5], form: '120 mg/5 mL syrup', route: 'PO', freq: 'every 6 h as needed for pain or fever', tail: 'max 4 doses in 24 h' }),
    ibuprofen: d('Ibuprofen', 'Advil, Motrin, Brufen', '400 mg PO every 8 h with food as needed; max 1.2 g in 24 h',
      { kg: 10, max: 400, unit: 'mg', conc: [100, 5], form: '100 mg/5 mL suspension', route: 'PO', freq: 'every 8 h with food as needed', tail: 'from 3 months and over 5 kg', min: 0.25 },
      { cls: ['nsaid'], preg: 'avoid', warn: 'Avoid in suspected dengue, GI bleeding or ulcer, kidney impairment, dehydration and NSAID-sensitive asthma.' }),
    diclofenac: d('Diclofenac', 'Voltaren, Cataflam', '50 mg PO every 8 h with food for up to 5 days; max 150 mg in 24 h', null,
      { cls: ['nsaid'], preg: 'avoid', warn: 'Avoid in suspected dengue, GI bleeding or ulcer, kidney impairment, heart disease and NSAID-sensitive asthma.' }),
    diclofenacim: d('Diclofenac injection', 'Voltaren', '75 mg deep IM (gluteal) once; max 150 mg in 24 h including oral doses', null,
      { cls: ['nsaid'], preg: 'avoid', warn: 'Avoid in suspected dengue, GI bleeding, kidney impairment and NSAID-sensitive asthma.' }),
    ketorolac: d('Ketorolac', 'Toradol', '30 mg IM once (15 mg if 65 or over, under 50 kg or kidney impairment)', null,
      { cls: ['nsaid'], preg: 'avoid', warn: 'Avoid in suspected dengue, GI bleeding, kidney impairment and NSAID-sensitive asthma.' }),
    diclofenacgel: d('Diclofenac gel 1%', 'Voltaren Emulgel', 'Apply thinly to the painful area 3 to 4 times a day for up to 2 weeks', { same: true, min: 14 }, { cls: ['nsaid'] }),
    tramadol: d('Tramadol', 'Tramal', '50 mg PO every 6 h as needed for severe pain, may increase to 100 mg; max 400 mg in 24 h (300 mg if over 75); 3 to 5 days', null,
      { preg: 'avoid', warn: 'Drowsiness; no driving. Lowers the seizure threshold; serotonin syndrome with SSRIs. Constipation.' }),
    cyclobenzaprine: d('Cyclobenzaprine', 'Flexeril', '5 to 10 mg PO every 8 h as needed for muscle spasm; up to 7 days', null,
      { warn: 'Drowsiness; no driving or alcohol. Avoid in the elderly, heart block, recent MI and with MAOIs.' }),
    hyoscine: d('Hyoscine butylbromide', 'Buscopan', '20 mg PO every 6 h as needed for cramps; max 80 mg in 24 h (or 20 mg IM/IV once)',
      { age: [[6, ''], [12, '10 mg PO every 8 h as needed for cramps']], min: 6 },
      { warn: 'Avoid in glaucoma, myasthenia, urinary retention and tachyarrhythmia.' }),
    mefenamic: d('Mefenamic acid', 'Ponstan', '500 mg PO every 8 h with food for up to 3 days (period pain or heavy bleeding)', null,
      { cls: ['nsaid'], preg: 'avoid', warn: 'Avoid in suspected dengue, GI bleeding, kidney impairment and NSAID-sensitive asthma.' }),
    tranexamic: d('Tranexamic acid', 'Cyklokapron', '1 g PO every 8 h for up to 4 days (heavy menstrual bleeding)', null,
      { warn: 'Avoid with past or current VTE, and with combined hormonal contraception.' }),
    sumatriptan: d('Sumatriptan', 'Imitrex', '50 mg PO at onset of migraine; may repeat once after 2 h if it returns; max 200 mg in 24 h (age 18 to 65)', null,
      { warn: 'Not for ischaemic heart disease, uncontrolled hypertension, previous stroke or hemiplegic migraine.' }),

    // Nausea, vomiting, dizziness
    ondansetron: d('Ondansetron', 'Zofran', '4 to 8 mg PO or IV every 8 h as needed for nausea; max 24 mg in 24 h',
      { kg: 0.15, max: 4, unit: 'mg', conc: [4, 5], form: '4 mg/5 mL syrup', route: 'PO or IV', freq: 'every 8 h as needed for vomiting', tail: 'from 6 months', min: 0.5 },
      { warn: 'Can prolong QT; constipation.' }),
    metoclopramide: d('Metoclopramide', 'Maxolon, Reglan', '10 mg PO, IM or IV every 8 h as needed; max 30 mg in 24 h, up to 5 days', null,
      { warn: 'Dystonic reactions, especially in young women. Avoid in bowel obstruction and Parkinson’s disease.' }),
    dimenhydrinate: d('Dimenhydrinate', 'Gravol', '50 mg PO or IM every 6 h as needed for nausea or vertigo; max 400 mg in 24 h',
      { age: [[2, ''], [6, '12.5 to 25 mg PO every 6 to 8 h as needed; max 75 mg in 24 h'], [12, '25 to 50 mg PO every 6 to 8 h as needed; max 150 mg in 24 h']], min: 2 },
      { warn: 'Drowsiness; no driving. Avoid in glaucoma and urinary retention.' }),
    prochlorperazine: d('Prochlorperazine', 'Stemetil', '5 to 10 mg PO every 8 h as needed for vertigo or nausea (or 12.5 mg deep IM once); up to 3 days', null,
      { warn: 'Drowsiness and dystonic reactions; caution in the elderly and in Parkinson’s disease.' }),
    betahistine: d('Betahistine', 'Serc', '16 mg PO every 8 h with food (Ménière’s-type vertigo)', null,
      { warn: 'Caution in asthma and peptic ulcer.' }),

    // Stomach and bowel
    omeprazole: d('Omeprazole', 'Losec', '20 mg PO once daily before breakfast for 4 weeks (40 mg daily for suspected ulcer)',
      { wt: [[10, '5 mg PO once daily'], [20, '10 mg PO once daily'], [999, '20 mg PO once daily']] }),
    pantoprazoleiv: d('Pantoprazole IV', 'Protonix', '40 mg IV (80 mg IV once if a bleeding ulcer is suspected; then per local protocol)', null),
    antacid: d('Aluminium and magnesium hydroxide', 'Maalox, Gaviscon', '10 to 20 mL PO after meals and at bedtime as needed', null,
      { warn: 'Take 2 h apart from other medicines (it blocks absorption of ciprofloxacin, doxycycline and iron).' }),
    ors: d('Oral rehydration salts', 'ORS', '200 to 400 mL PO after each loose stool; drink to thirst',
      { age: [[2, '50 to 100 mL PO after each loose stool, small frequent sips; continue breastfeeding'], [10, '100 to 200 mL PO after each loose stool, small frequent sips'], [18, '200 to 400 mL PO after each loose stool']] }),
    zinc: d('Zinc sulfate', '', '', { age: [[0.5, '10 mg PO once daily for 10 to 14 days'], [5, '20 mg PO once daily for 10 to 14 days'], [18, '']] }, { warn: 'WHO: for children under 5 with diarrhoea.' }),
    loperamide: d('Loperamide', 'Imodium', '4 mg PO first, then 2 mg after each loose stool; max 16 mg in 24 h, up to 2 days', null,
      { warn: 'Not with bloody stool, high fever or suspected C. difficile.' }),
    lactulose: d('Lactulose', 'Duphalac', '15 mL PO twice daily, adjusted to a soft stool',
      { age: [[1, '2.5 mL PO twice daily'], [5, '2.5 to 5 mL PO twice daily'], [12, '5 to 10 mL PO twice daily']] }),
    bisacodyl: d('Bisacodyl', 'Dulcolax', '5 to 10 mg PO at night as needed (or 10 mg suppository PR in the morning)', null,
      { warn: 'Not in suspected bowel obstruction.' }),
    senna: d('Senna', 'Senokot', '15 mg PO at night as needed', null, { warn: 'Not in suspected bowel obstruction.' }),
    haemcream: d('Hydrocortisone and lidocaine rectal cream', 'Anusol-HC, Proctosedyl', 'Apply PR twice daily and after each bowel movement for up to 7 days', null),

    // Antibiotics and anti-infectives
    amoxicillin: d('Amoxicillin', 'Amoxil', '500 mg PO every 8 h for 5 days (1 g every 8 h for pneumonia)',
      { kg: 25, max: 1000, unit: 'mg', conc: [250, 5], form: '250 mg/5 mL suspension', route: 'PO', freq: 'every 8 h', tail: 'for 5 days' },
      { cls: ['pen'] }),
    coamox: d('Amoxicillin–clavulanate', 'Augmentin', '625 mg PO every 8 h (or 1 g every 12 h) for 5 to 7 days',
      { kg: 22.5, max: 875, unit: 'mg', conc: [400, 5], form: '400 mg/57 mg per 5 mL suspension (dose as amoxicillin)', route: 'PO', freq: 'every 12 h', tail: 'for 5 to 7 days' },
      { cls: ['pen'] }),
    azithromycin: d('Azithromycin', 'Zithromax', '500 mg PO once daily for 3 days',
      { kg: 10, max: 500, unit: 'mg', conc: [200, 5], form: '200 mg/5 mL suspension', route: 'PO', freq: 'once daily', tail: 'for 3 days' },
      { warn: 'Can prolong QT.' }),
    azithrosti: d('Azithromycin (STI)', 'Zithromax', '1 g PO as a single dose', null),
    cefalexin: d('Cefalexin', 'Keflex', '500 mg PO every 6 h for 5 to 7 days',
      { kg: 12.5, max: 500, unit: 'mg', conc: [250, 5], form: '250 mg/5 mL suspension', route: 'PO', freq: 'every 6 h', tail: 'for 5 to 7 days' },
      { cls: ['ceph'] }),
    cefuroxime: d('Cefuroxime', 'Zinnat', '500 mg PO every 12 h for 5 to 7 days',
      { kg: 15, max: 500, unit: 'mg', conc: [125, 5], form: '125 mg/5 mL suspension', route: 'PO', freq: 'every 12 h', tail: 'for 5 to 7 days; from 3 months', min: 0.25 },
      { cls: ['ceph'] }),
    ceftriaxone: d('Ceftriaxone', 'Rocephin', '1 to 2 g IV or IM once daily',
      { kg: 50, max: 2000, unit: 'mg', route: 'IM or IV', freq: 'once daily' },
      { cls: ['ceph'] }),
    ceftriaxonesti: d('Ceftriaxone (gonorrhoea)', 'Rocephin', '500 mg IM as a single dose (1 g if 150 kg or more)', null, { cls: ['ceph'] }),
    ciprofloxacin: d('Ciprofloxacin', 'Cipro', '500 mg PO every 12 h (3 days for cystitis, 7 days for pyelonephritis, 3 days for dysentery)', null,
      { preg: 'avoid', warn: 'Tendon rupture, QT prolongation and C. difficile; avoid in under-18s and with antacids at the same time.' }),
    nitrofurantoin: d('Nitrofurantoin MR', 'Macrobid', '100 mg PO every 12 h with food for 5 days', null,
      { preg: 'Avoid at term (from 36 weeks).', warn: 'Avoid if eGFR under 45. Urine turns brown.' }),
    cotrimoxazole: d('Co-trimoxazole', 'Bactrim, Septrin', '960 mg PO every 12 h (3 days for cystitis, 5 to 7 days for skin infection)', null,
      { cls: ['sulfa'], preg: 'avoid', warn: 'Raises potassium; interacts with warfarin and methotrexate.' }),
    metronidazole: d('Metronidazole', 'Flagyl', '500 mg PO every 12 h for 7 days (2 g once for trichomonas)',
      { kg: 7.5, max: 400, unit: 'mg', conc: [200, 5], form: '200 mg/5 mL suspension', route: 'PO', freq: 'every 8 h', tail: 'for 7 days' },
      { warn: 'No alcohol during and for 48 h after. Metallic taste.' }),
    doxycycline: d('Doxycycline', 'Vibramycin', '100 mg PO every 12 h for 7 days, with water, sitting up', null,
      { preg: 'avoid', warn: 'Not under 12 years. Photosensitivity; take apart from antacids and iron.' }),
    clindamycin: d('Clindamycin', 'Dalacin C', '300 mg PO every 6 h for 5 to 7 days (penicillin allergy)',
      { kg: 6, max: 450, unit: 'mg', route: 'PO', freq: 'every 6 h', tail: 'for 5 to 7 days' },
      { warn: 'C. difficile diarrhoea.' }),
    fluconazole: d('Fluconazole', 'Diflucan', '150 mg PO as a single dose', null, { preg: 'avoid' }),
    clotrimazolepv: d('Clotrimazole vaginal', 'Canesten', '500 mg pessary PV at night once (or 2% cream PV at night for 3 nights)', null),
    clotrimazolecream: d('Clotrimazole cream 1%', 'Canesten', 'Apply 2 to 3 times a day, continuing 2 weeks after the rash clears', { same: true }),
    mupirocin: d('Mupirocin 2% ointment', 'Bactroban', 'Apply 3 times a day for 5 days', { same: true }),
    fusidic: d('Fusidic acid 2% cream', 'Fucidin', 'Apply 3 times a day for 5 to 7 days', { same: true }),
    valaciclovir: d('Valaciclovir', 'Valtrex', '1 g PO every 8 h for 7 days (shingles; best within 72 h of the rash)', null),
    aciclovir: d('Aciclovir', 'Zovirax', '800 mg PO 5 times a day for 7 days (shingles)',
      { kg: 20, max: 800, unit: 'mg', conc: [200, 5], form: '200 mg/5 mL suspension', route: 'PO', freq: '4 times a day', tail: 'for 5 days (chickenpox, within 24 h of the rash); from 2 years', min: 2 }),
    permethrin: d('Permethrin 5% cream', 'Lyclear', 'Apply to the whole body from the neck down, wash off after 8 to 12 h; repeat in 7 days; treat close contacts',
      { text: 'Apply to the whole body including scalp and face (not around the eyes and mouth), wash off after 8 to 12 h; repeat in 7 days; treat close contacts; from 2 months', min: 0.17 }),
    chloramphenicoleye: d('Chloramphenicol 0.5% eye drops', 'Chloromycetin', '1 drop to the affected eye every 2 h for 2 days, then 4 times a day; 5 days in all', { same: true }),
    ciproear: d('Ciprofloxacin–dexamethasone ear drops', 'Ciprodex', '4 drops to the affected ear twice daily for 7 days', { same: true, min: 0.5 }),
    oseltamivir: d('Oseltamivir', 'Tamiflu', '75 mg PO every 12 h for 5 days (best within 48 h)',
      { wt: [[15, '30 mg PO every 12 h for 5 days'], [23, '45 mg PO every 12 h for 5 days'], [40, '60 mg PO every 12 h for 5 days'], [999, '75 mg PO every 12 h for 5 days']], min: 1 }),
    albendazole: d('Albendazole', 'Zentel', '400 mg PO as a single dose', { age: [[1, ''], [2, '200 mg PO as a single dose'], [18, '400 mg PO as a single dose']], min: 1 }, { preg: 'avoid' }),

    // Allergy, itch, steroids
    cetirizine: d('Cetirizine', 'Zyrtec', '10 mg PO once daily',
      { age: [[2, ''], [6, '2.5 mg PO every 12 h (or 5 mg once daily)'], [12, '5 mg PO every 12 h (or 10 mg once daily)']], min: 2 }),
    loratadine: d('Loratadine', 'Claritin', '10 mg PO once daily',
      { wt: [[30, '5 mg PO once daily'], [999, '10 mg PO once daily']], min: 2 }),
    chlorphenamine: d('Chlorphenamine', 'Piriton', '4 mg PO every 6 h as needed; max 24 mg in 24 h (or 10 mg IM or slow IV)',
      { age: [[1, ''], [6, '1 mg PO every 6 h as needed; max 6 mg in 24 h'], [12, '2 mg PO every 6 h as needed; max 12 mg in 24 h']], min: 1 },
      { warn: 'Drowsiness; no driving.' }),
    diphenhydramine: d('Diphenhydramine', 'Benadryl', '25 to 50 mg PO, IM or IV every 6 h as needed; max 300 mg in 24 h',
      { kg: 1, max: 50, unit: 'mg', conc: [12.5, 5], form: '12.5 mg/5 mL syrup', route: 'PO', freq: 'every 6 h as needed', tail: 'from 2 years', min: 2 },
      { warn: 'Drowsiness; no driving. Caution in the elderly.' }),
    promethazine: d('Promethazine', 'Phenergan', '25 mg PO at night (or 10 to 20 mg every 8 h) as needed for itch; 25 mg IM for nausea',
      { age: [[2, ''], [5, '5 mg PO every 12 h (or 5 to 15 mg at night)'], [10, '5 to 10 mg PO every 12 h (or 10 to 25 mg at night)'], [12, '10 to 20 mg PO every 8 to 12 h (or 25 mg at night)']], min: 2 },
      { warn: 'Never under 2 years (fatal breathing depression). Drowsiness.' }),
    hydrocortisonecream: d('Hydrocortisone 1% cream', 'Cortaid', 'Apply thinly twice daily for up to 7 days; not on broken or infected skin', { same: true }),
    calamine: d('Calamine lotion', '', 'Apply to itchy areas as needed', { same: true }),
    prednisolone: d('Prednisolone', 'Prednesol', '40 to 50 mg PO once daily in the morning for 5 days',
      { kg: 1, max: 40, unit: 'mg', conc: [5, 5], form: '5 mg/5 mL solution', route: 'PO', freq: 'once daily', tail: 'for 3 days' },
      { warn: 'Raises blood glucose: check in diabetes.' }),
    dexamethasone: d('Dexamethasone', 'Decadron', '8 mg PO or IM once',
      { kg: 0.6, max: 16, unit: 'mg', route: 'PO', freq: 'once (asthma or croup; 0.15 mg/kg is enough for mild croup)' }),
    hydrocortisoneiv: d('Hydrocortisone IV', 'Solu-Cortef', '200 mg IV or IM',
      { age: [[0.5, '25 mg IV or IM'], [6, '50 mg IV or IM'], [12, '100 mg IV or IM']] }),
    adrenaline: d('Adrenaline (epinephrine) 1 mg/mL', '1:1000', '0.5 mg (0.5 mL) IM into the anterolateral thigh; repeat after 5 min if no better',
      { kg: 0.01, max: 0.5, unit: 'mg', conc: [1, 1], form: '1 mg/mL (1:1000)', route: 'IM (anterolateral thigh)', freq: 'once', tail: 'repeat after 5 min if no better' }),
    epipen: d('Adrenaline auto-injector', 'EpiPen', '0.3 mg auto-injector: carry 2; use IM into the thigh for anaphylaxis, then call for help',
      { wt: [[7.5, ''], [25, '0.15 mg auto-injector (EpiPen Jr): carry 2'], [999, '0.3 mg auto-injector: carry 2']] }),

    // Breathing
    oxygen: d('Oxygen', '', 'Titrate to SpO₂ 94 to 98% (88 to 92% if at risk of CO₂ retention)', { text: 'Titrate to SpO₂ 94 to 98%' }),
    salbutamol: d('Salbutamol inhaler 100 mcg', 'Ventolin', '4 to 10 puffs via spacer every 20 min for the first hour, then 2 to 4 puffs every 4 to 6 h as needed',
      { age: [[6, '2 to 6 puffs via spacer and mask every 20 min for the first hour, then 2 puffs every 4 h as needed'], [12, '4 to 10 puffs via spacer every 20 min for the first hour, then 2 to 4 puffs every 4 h as needed']] }),
    salbutamolneb: d('Salbutamol nebuliser', 'Ventolin', '5 mg nebulised with oxygen; repeat every 20 min as needed',
      { age: [[5, '2.5 mg nebulised with oxygen; repeat every 20 min as needed'], [12, '2.5 to 5 mg nebulised with oxygen; repeat every 20 min as needed']] }),
    ipratropium: d('Ipratropium nebuliser', 'Atrovent', '500 mcg nebulised every 20 min for 3 doses',
      { age: [[12, '250 mcg nebulised every 20 min for 3 doses']] }),
    magnesium: d('Magnesium sulfate', '', '2 g IV over 20 min (severe asthma)',
      { kg: 40, max: 2000, unit: 'mg', route: 'IV', freq: 'once over 20 min', tail: 'severe asthma' }),
    saline: d('Sodium chloride 0.9% nasal drops', '', '2 to 3 drops each nostril as needed',
      { text: '1 to 2 drops each nostril as needed, before feeds' }),
    pseudoephedrine: d('Pseudoephedrine', 'Sudafed', '60 mg PO every 6 h as needed; max 240 mg in 24 h, up to 5 days', null,
      { warn: 'Avoid in uncontrolled hypertension, heart disease and with MAOIs.' }),

    // Heart, clots, neurology
    aspirin: d('Aspirin', '', '300 mg PO chewed once', null,
      { cls: ['nsaid'], warn: 'Not with active bleeding, suspected aortic dissection or suspected dengue. In stroke, only once CT has excluded bleeding.' }),
    gtn: d('Glyceryl trinitrate (GTN)', 'Nitrostat', '400 mcg spray (or 0.5 mg tablet) SL; repeat every 5 min, max 3 doses, if systolic BP over 90', null,
      { warn: 'Not with sildenafil or tadalafil in the last 24 to 48 h, hypotension or right ventricular infarct.' }),
    enoxaparin: d('Enoxaparin', 'Clexane', '1 mg/kg SC every 12 h (or 1.5 mg/kg once daily)', null,
      { warn: 'Reduce to once daily if CrCl under 30. Check platelets and bleeding risk.' }),
    rivaroxaban: d('Rivaroxaban', 'Xarelto', '15 mg PO every 12 h with food for 21 days, then 20 mg once daily', null,
      { preg: 'avoid', warn: 'Avoid if CrCl under 15; caution under 30.' }),
    diazepam: d('Diazepam', 'Valium', '10 mg IV slowly (or 10 to 20 mg PR); may repeat once after 10 min',
      { age: [[1, '5 mg PR; may repeat once after 10 min'], [12, '5 to 10 mg PR; may repeat once after 10 min'], [18, '10 to 20 mg PR; may repeat once after 10 min']] },
      { warn: 'Watch breathing: have bag-valve-mask ready.' }),
    midazolam: d('Midazolam (buccal)', 'Buccolam', '10 mg buccal; may repeat once after 10 min',
      { kg: 0.3, max: 10, unit: 'mg', route: 'buccal', freq: 'once', tail: 'may repeat once after 10 min' },
      { warn: 'Watch breathing: have bag-valve-mask ready.' }),
    dextrose: d('Glucose 10% (hypoglycaemia)', '', '150 mL IV over 10 to 15 min (15 g); recheck glucose after 10 min',
      { kg: 2, max: 150, unit: 'mL', route: 'IV', freq: 'over 5 to 10 min', tail: '0.2 g/kg; recheck glucose after 10 min' }),
    thiamine: d('Thiamine', 'Pabrinex', '100 mg IV or IM before glucose (alcohol use or poor nutrition)', null),
    haloperidol: d('Haloperidol', 'Haldol', '5 mg IM once for severe agitation; consider promethazine 25 to 50 mg IM with it', null,
      { warn: 'Get an ECG (QT) when possible. Avoid in Parkinson’s and Lewy body dementia. Use 0.5 to 1 mg in the elderly.' }),
    charcoal: d('Activated charcoal', '', '50 g PO within 1 h of a significant ingestion, only if the airway is protected',
      { kg: 1, max: 50, unit: 'g', route: 'PO', freq: 'once', tail: 'within 1 h, only if the airway is protected' },
      { warn: 'Not for iron, lithium, alcohols, acids or alkalis, or hydrocarbons.' }),
    tetanus: d('Tetanus toxoid (Td)', '', '0.5 mL IM once if not boosted in the last 5 years (tetanus-prone wound) or 10 years (clean wound)',
      { text: '0.5 mL IM (Td from 7 years; DTaP under 7) if the childhood schedule is not complete', min: 0.17 }),

    // Urinary, sexual health
    phenazopyridine: d('Phenazopyridine', 'Pyridium', '200 mg PO every 8 h after meals for 2 days', null,
      { warn: 'Urine turns orange. Avoid in kidney impairment and G6PD deficiency.' }),
    levonorgestrel: d('Levonorgestrel (emergency contraception)', 'Postinor', '1.5 mg PO as a single dose as soon as possible, within 72 h (3 mg if over 70 kg or BMI over 30)', null),
    pep: d('HIV post-exposure prophylaxis', 'Tenofovir–emtricitabine + dolutegravir', 'Tenofovir disoproxil–emtricitabine 300/200 mg PO once daily plus dolutegravir 50 mg PO once daily for 28 days; start within 72 h', null,
      { warn: 'Baseline HIV, hepatitis B and creatinine. Refer to the treatment site for follow-up.' }),
    // Throat, ear, nose, mouth and teeth (version 70)
    penv: d('Phenoxymethylpenicillin (penicillin V)', 'Pen-Vee K', '500 mg PO every 6 h (or 1 g every 12 h) for 10 days',
      { age: [[1, '62.5 mg PO every 6 h for 10 days'], [6, '125 mg PO every 6 h for 10 days'], [12, '250 mg PO every 6 h for 10 days']] },
      { cls: ['pen'], warn: 'Take on an empty stomach. The full 10 days prevents rheumatic fever.' }),
    bpg: d('Benzathine benzylpenicillin', 'Bicillin L-A', '1.2 million units deep IM once (strep throat)',
      { wt: [[27, '600 000 units deep IM once'], [999, '1.2 million units deep IM once']] },
      { cls: ['pen'], warn: 'Observe for 30 min after the injection. Useful when a 10-day course is unlikely to be finished.' }),
    amoxthroat: d('Amoxicillin (strep throat)', 'Amoxil', '1 g PO once daily (or 500 mg every 12 h) for 10 days',
      { kg: 50, max: 1000, unit: 'mg', conc: [250, 5], form: '250 mg/5 mL suspension', route: 'PO', freq: 'once daily', tail: 'for 10 days' },
      { cls: ['pen'], warn: 'Avoid if glandular fever is possible (rash).' }),
    azithrothroat: d('Azithromycin (strep throat, penicillin allergy)', 'Zithromax', '500 mg PO on day 1, then 250 mg once daily on days 2 to 5',
      { kg: 12, max: 500, unit: 'mg', conc: [200, 5], form: '200 mg/5 mL suspension', route: 'PO', freq: 'once daily', tail: 'for 5 days' },
      { warn: 'Can prolong QT.' }),
    benzydamine: d('Benzydamine spray or gargle', 'Difflam', '4 to 8 sprays to the throat (or 15 mL gargle) every 1.5 to 3 h as needed',
      { age: [[6, '1 spray per 4 kg (max 4 sprays) to the throat every 1.5 to 3 h as needed'], [12, '4 sprays to the throat every 1.5 to 3 h as needed']] }),
    lozenge: d('Throat lozenges (amylmetacresol–dichlorobenzyl alcohol)', 'Strepsils', '1 lozenge dissolved in the mouth every 2 to 3 h; max 12 in 24 h', { same: true, min: 6 }),
    amoxaom: d('Amoxicillin (acute otitis media, sinusitis)', 'Amoxil', '500 mg PO every 8 h (1 g every 8 h if severe) for 5 days',
      { kg: 45, max: 1500, unit: 'mg', conc: [250, 5], form: '250 mg/5 mL suspension', route: 'PO', freq: 'every 12 h', tail: 'for 5 days (10 days under 2 years)' },
      { cls: ['pen'], warn: 'In children over 2 with mild ear pain and no discharge, a 48 to 72 h wait-and-see is reasonable.' }),
    otosporin: d('Neomycin–polymyxin B–hydrocortisone ear drops', 'Otosporin', '3 drops to the affected ear 3 to 4 times a day for 7 days', { text: '2 drops to the affected ear 3 to 4 times a day for 7 days', min: 1 },
      { warn: 'Not if the eardrum may be perforated or there are grommets (use ciprofloxacin–dexamethasone instead).' }),
    olive: d('Olive oil ear drops (wax)', '', '2 to 3 drops to the ear twice daily for 1 week', { same: true }),
    xylometazoline: d('Xylometazoline 0.1% nasal spray', 'Otrivin', '1 to 2 sprays each nostril up to 3 times a day; max 5 days',
      { age: [[6, ''], [12, '0.05% drops: 1 to 2 drops each nostril up to twice daily; max 5 days']], min: 6 },
      { warn: 'Rebound congestion after 5 to 7 days.' }),
    fluticasonenasal: d('Fluticasone nasal spray', 'Flonase', '2 sprays each nostril once daily', { age: [[4, ''], [12, '1 spray each nostril once daily']], min: 4 }),
    dextromethorphan: d('Dextromethorphan', 'Robitussin DM', '10 to 20 mg PO every 4 h (or 30 mg every 6 to 8 h) as needed for dry cough; max 120 mg in 24 h', null,
      { warn: 'Not with MAOIs or SSRIs (serotonin syndrome). Not for children on this list.' }),
    guaifenesin: d('Guaifenesin', 'Robitussin', '200 to 400 mg PO every 4 h as needed for chesty cough; max 2.4 g in 24 h', null),
    honey: d('Honey', '', '10 mL (2 teaspoons) at bedtime as needed for cough', { age: [[1, ''], [6, '2.5 mL (½ teaspoon) at bedtime as needed for cough'], [12, '5 mL (1 teaspoon) at bedtime as needed for cough']] },
      { warn: 'Never under 1 year (botulism).' }),
    chlorhexidine: d('Chlorhexidine 0.2% mouthwash', 'Corsodyl', 'Rinse with 10 mL for 1 min twice daily; do not swallow', { same: true, min: 6 }),
    nystatin: d('Nystatin oral suspension 100 000 units/mL', 'Mycostatin', '1 mL in the mouth 4 times a day after food for 7 days; continue 2 days after it clears', { same: true, min: 0.08 }),
    aciclovircream: d('Aciclovir 5% cream', 'Zovirax', 'Apply to the cold sore 5 times a day for 5 days, starting at the first tingle', { same: true }),

    // Stomach, joints, skin, genital (version 70)
    famotidine: d('Famotidine', 'Pepcid', '20 mg PO every 12 h for up to 6 weeks', { kg: 0.5, max: 20, unit: 'mg', route: 'PO', freq: 'every 12 h', min: 1 }),
    naproxen: d('Naproxen', 'Naprosyn', '500 mg PO every 12 h with food (gout: 750 mg first, then 250 mg every 8 h until settled)', null,
      { cls: ['nsaid'], preg: 'avoid', warn: 'Avoid in suspected dengue, GI bleeding, kidney impairment and NSAID-sensitive asthma.' }),
    colchicine: d('Colchicine', '', '500 mcg PO 2 to 4 times a day until pain settles or diarrhoea starts; max 6 mg per course', null,
      { preg: 'avoid', warn: 'Reduce in kidney impairment. Interacts with clarithromycin and statins.' }),
    terbinafinecream: d('Terbinafine 1% cream', 'Lamisil', 'Apply once to twice daily for 1 to 2 weeks (athlete’s foot, ringworm)', { same: true, min: 1 }),
    ssd: d('Silver sulfadiazine 1% cream', 'Flamazine', 'Apply to the burn daily under a dressing (not on the face)', { same: true, min: 0.17 },
      { cls: ['sulfa'], preg: 'Avoid near term.' }),
    valaciclovirhsv: d('Valaciclovir (genital herpes)', 'Valtrex', '1 g PO every 12 h for 7 to 10 days (first episode); 500 mg every 12 h for 3 days (recurrence)', null),
    // More antibiotics and anti-infectives (version 73)
    cloxacillin: d('Flucloxacillin or cloxacillin', 'Floxapen, Orbenin', '500 mg PO every 6 h, 1 h before food, for 5 to 7 days (cellulitis, infected wounds, mastitis)',
      { kg: 12.5, max: 500, unit: 'mg', conc: [125, 5], form: '125 mg/5 mL suspension', route: 'PO', freq: 'every 6 h, 1 h before food', tail: 'for 5 to 7 days' },
      { cls: ['pen'], warn: 'Flucloxacillin can cause cholestatic jaundice, more often in older people and after 2 weeks.' }),
    clarithromycin: d('Clarithromycin', 'Klacid', '500 mg PO every 12 h for 5 to 7 days',
      { kg: 7.5, max: 500, unit: 'mg', conc: [125, 5], form: '125 mg/5 mL suspension', route: 'PO', freq: 'every 12 h', tail: 'for 5 to 7 days' },
      { preg: 'avoid', warn: 'Can prolong QT. Many interactions: stop simvastatin during the course; check warfarin, colchicine and calcium-channel blockers.' }),
    erythromycin: d('Erythromycin', 'Erythrocin', '500 mg PO every 6 h for 5 to 7 days (safe in pregnancy)',
      { kg: 12.5, max: 500, unit: 'mg', conc: [125, 5], form: '125 mg/5 mL suspension', route: 'PO', freq: 'every 6 h', tail: 'for 5 to 7 days' },
      { warn: 'Nausea is common. Can prolong QT; interacts with statins and warfarin.' }),
    levofloxacin: d('Levofloxacin', 'Levaquin', '500 mg PO once daily for 5 to 7 days (750 mg for pneumonia)', null,
      { preg: 'avoid', warn: 'Tendon rupture, QT prolongation, low glucose in diabetes, C. difficile. Not under 18.' }),
    cefixime: d('Cefixime', 'Suprax', '400 mg PO once daily for 5 to 7 days (400 mg once for gonorrhoea when ceftriaxone cannot be given)',
      { kg: 8, max: 400, unit: 'mg', conc: [100, 5], form: '100 mg/5 mL suspension', route: 'PO', freq: 'once daily', tail: 'for 5 to 7 days; from 6 months', min: 0.5 },
      { cls: ['ceph'] }),
    tinidazole: d('Tinidazole', 'Fasigyn', '2 g PO as a single dose with food (trichomonas, bacterial vaginosis, giardia); treat partners for trichomonas',
      { kg: 50, max: 2000, unit: 'mg', route: 'PO', freq: 'as a single dose with food', tail: 'from 3 years', min: 3 },
      { preg: 'avoid', warn: 'No alcohol during and for 72 h after.' }),
    mebendazole: d('Mebendazole', 'Vermox', '100 mg PO twice daily for 3 days (or 500 mg once); 100 mg once for threadworm, repeat in 2 weeks', { same: true, min: 1 },
      { preg: 'avoid' }),
    ivermectin: d('Ivermectin', 'Stromectol', '200 mcg/kg PO as a single dose on an empty stomach (12 mg for 60 kg); repeat after 7 to 14 days for scabies',
      { wt: [[15, ''], [25, '3 mg PO as a single dose; repeat after 7 to 14 days for scabies'], [36, '6 mg PO as a single dose; repeat after 7 to 14 days for scabies'], [51, '9 mg PO as a single dose; repeat after 7 to 14 days for scabies'], [66, '12 mg PO as a single dose; repeat after 7 to 14 days for scabies'], [999, '15 mg PO as a single dose; repeat after 7 to 14 days for scabies']] },
      { preg: 'avoid', warn: 'Not under 15 kg. Treat close contacts at the same time.' }),
    tobramycineye: d('Tobramycin 0.3% eye drops', 'Tobrex', '1 to 2 drops to the affected eye every 4 h for 5 to 7 days', { same: true }),

    // Skin (version 73)
    betamethasone: d('Betamethasone valerate 0.1% cream', 'Betnovate', 'Apply thinly once or twice daily for up to 2 weeks; not on the face, groin or broken skin',
      { text: 'Apply thinly once daily for up to 5 days; not on the face or nappy area', min: 1 }),
    ketoconazole: d('Ketoconazole 2% cream or shampoo', 'Nizoral', 'Cream once or twice daily for 2 to 4 weeks; shampoo on the skin for 5 min, then rinse, daily for 5 days (tinea versicolor)', { same: true }),
    selenium: d('Selenium sulfide 2.5% shampoo', 'Selsun', 'Apply to the affected skin, leave 10 min, wash off; daily for 7 days (tinea versicolor)', { same: true, min: 5 }),
    miconazolegel: d('Miconazole oral gel', 'Daktarin', '2.5 mL in the mouth 4 times a day after food; continue 2 days after it clears',
      { age: [[0.33, ''], [2, '1.25 mL smeared inside the mouth (not the back of the throat) 4 times a day after feeds'], [12, '2.5 mL in the mouth 4 times a day after food']], min: 0.33 },
      { warn: 'Raises INR with warfarin: avoid together.' }),
    benzoyl: d('Benzoyl peroxide 5% gel', 'PanOxyl', 'Apply thinly once or twice daily to the whole affected area (acne)', { same: true, min: 12 }, { warn: 'Bleaches clothes and towels; dryness at first.' }),
    adapalene: d('Adapalene 0.1% gel', 'Differin', 'Apply thinly at night to the whole affected area (acne)', { same: true, min: 12 }, { preg: 'avoid', warn: 'Sun sensitivity and dryness at first.' }),

    // Allergy, breathing, cough (version 73)
    fexofenadine: d('Fexofenadine', 'Telfast, Allegra', '180 mg PO once daily', { age: [[2, ''], [12, '30 mg PO every 12 h']], min: 2 }),
    desloratadine: d('Desloratadine', 'Aerius', '5 mg PO once daily', { age: [[1, ''], [6, '1.25 mg (2.5 mL) PO once daily'], [12, '2.5 mg (5 mL) PO once daily']], min: 1 }),
    hydroxyzine: d('Hydroxyzine', 'Atarax', '25 mg PO every 6 to 8 h as needed for itch or anxiety; max 100 mg in 24 h (50 mg in the elderly)',
      { age: [[0.5, ''], [6, '5 mg PO up to 3 times a day as needed; max 15 mg in 24 h'], [12, '5 to 10 mg PO up to 3 times a day as needed; max 25 mg in 24 h']], min: 0.5 },
      { preg: 'avoid', warn: 'Drowsiness; no driving. Can prolong QT.' }),
    montelukast: d('Montelukast', 'Singulair', '10 mg PO at night', { age: [[0.5, ''], [6, '4 mg PO at night (granules or chewable)'], [15, '5 mg chewable PO at night']], min: 0.5 },
      { warn: 'Nightmares, mood change or agitation: stop if they occur.' }),
    beclomethasone: d('Beclometasone inhaler 100 mcg', 'Qvar, Clenil', '2 puffs (200 mcg) twice daily via spacer; rinse mouth after',
      { age: [[5, '1 puff (100 mcg) twice daily via spacer and mask; rinse mouth after'], [12, '1 to 2 puffs (100 to 200 mcg) twice daily via spacer; rinse mouth after']] }),
    ambroxol: d('Ambroxol', 'Mucosolvan', '30 mg PO every 8 h as needed for chesty cough',
      { age: [[2, ''], [6, '7.5 mg (2.5 mL of 15 mg/5 mL) PO every 8 h as needed'], [12, '15 mg (5 mL of 15 mg/5 mL) PO every 8 h as needed']], min: 2 }),

    // Pain (version 73)
    celecoxib: d('Celecoxib', 'Celebrex', '200 mg PO once daily (or 100 mg every 12 h); up to 7 days', null,
      { cls: ['nsaid', 'sulfa'], preg: 'avoid', warn: 'Avoid in suspected dengue, heart disease, previous stroke, kidney impairment and sulfonamide allergy.' }),
    etoricoxib: d('Etoricoxib', 'Arcoxia', '60 to 90 mg PO once daily (120 mg once daily for up to 8 days in acute gout)', null,
      { cls: ['nsaid'], preg: 'avoid', warn: 'Avoid in suspected dengue, uncontrolled hypertension, heart disease and kidney impairment.' }),
    meloxicam: d('Meloxicam', 'Mobic', '7.5 to 15 mg PO once daily with food', null,
      { cls: ['nsaid'], preg: 'avoid', warn: 'Avoid in suspected dengue, GI bleeding, kidney impairment and NSAID-sensitive asthma.' }),
    norgesic: d('Orphenadrine–paracetamol 35/450 mg', 'Norgesic', '2 tablets PO every 8 h as needed for muscle pain; up to 7 days', null,
      { warn: 'Contains paracetamol: no other paracetamol. Drowsiness; avoid in glaucoma, urinary retention and myasthenia.' }),
    methocarbamol: d('Methocarbamol', 'Robaxin', '750 to 1500 mg PO every 6 to 8 h for muscle spasm; up to 7 days', null,
      { warn: 'Drowsiness; no driving or alcohol.' }),
    codeinepara: d('Paracetamol–codeine 300/30 mg', 'Tylenol No. 3', '1 to 2 tablets PO every 4 to 6 h as needed; max 8 tablets in 24 h; up to 3 days', null,
      { preg: 'avoid', warn: 'Contains paracetamol: no other paracetamol. Not under 12 or when breastfeeding. Constipation and drowsiness.' }),
    morphine: d('Morphine', '', '2.5 to 5 mg IV over 5 min, titrated every 5 to 10 min to pain (max 10 mg), or 10 mg IM',
      { kg: 0.1, max: 5, unit: 'mg', route: 'IV', freq: 'over 5 min, titrated to pain', tail: 'repeat every 5 to 10 min as needed; from 6 months', min: 0.5 },
      { warn: 'Monitor breathing and sedation; have naloxone ready. Reduce in the elderly and kidney impairment.' }),
    naloxone: d('Naloxone', 'Narcan', '0.4 mg IV or IM; repeat every 2 to 3 min until breathing is adequate (0.1 mg steps in opioid dependence)',
      { kg: 0.1, max: 2, unit: 'mg', conc: [0.4, 1], form: '0.4 mg/mL', route: 'IV or IM', freq: 'once', tail: 'repeat every 2 to 3 min as needed' },
      { warn: 'Shorter-acting than most opioids: watch for re-sedation for at least 2 h.' }),
    amitriptyline: d('Amitriptyline', '', '10 mg PO at night for nerve pain, increasing slowly to 25 to 50 mg', null,
      { warn: 'Drowsiness, dry mouth. Dangerous in overdose; avoid after recent MI and in the elderly.' }),
    gabapentin: d('Gabapentin', 'Neurontin', '300 mg PO at night, increasing by 300 mg every 1 to 3 days to 300 mg 3 times a day (nerve pain)', null,
      { warn: 'Drowsiness and dizziness. Reduce in kidney impairment. Risk of misuse.' }),

    // Stomach and bowel (version 73)
    pantoprazole: d('Pantoprazole', 'Protonix', '40 mg PO once daily before breakfast for 4 to 8 weeks', null),
    domperidone: d('Domperidone', 'Motilium', '10 mg PO up to 3 times a day before meals; max 30 mg in 24 h, up to 7 days', null,
      { warn: 'Can prolong QT: avoid in heart disease and with QT-prolonging drugs. Only from 12 years and 35 kg.' }),
    simethicone: d('Simeticone', 'Gas-X', '80 to 125 mg PO after meals and at bedtime as needed for wind or bloating',
      { age: [[2, ''], [12, '40 mg PO after meals and at bedtime as needed']], min: 2 }),
    dicyclomine: d('Dicycloverine', 'Bentyl', '20 mg PO every 6 h as needed for abdominal cramps; up to 7 days', null,
      { warn: 'Dry mouth, blurred vision. Avoid in glaucoma, urinary retention and bowel obstruction.' }),
    bismuth: d('Bismuth subsalicylate', 'Pepto-Bismol', '30 mL (or 2 tablets) PO every 30 to 60 min as needed; max 8 doses in 24 h, up to 2 days', null,
      { cls: ['nsaid'], warn: 'A salicylate: not under 12, in suspected dengue, with warfarin or with aspirin allergy. Turns stool and tongue black.' }),
    nsbolus: d('Sodium chloride 0.9% IV bolus', 'Normal saline', '500 mL IV over 15 min, then reassess; repeat as needed (250 mL in heart failure, kidney failure or frailty)',
      { kg: 10, max: 500, unit: 'mL', route: 'IV', freq: 'over 10 to 15 min', tail: 'reassess after each bolus' },
      { warn: 'Dengue and DKA need their own fluid protocols. Stop if crackles or breathlessness develop.' }),

    // Urinary, women's health, blood (version 73)
    tamsulosin: d('Tamsulosin', 'Flomax', '0.4 mg PO once daily (kidney stone up to 10 mm, up to 4 weeks; or urinary retention)', null,
      { warn: 'Dizziness on standing. Tell the eye surgeon before cataract surgery.' }),
    norethisterone: d('Norethisterone', 'Primolut N', '5 mg PO 3 times a day for 10 days to stop heavy bleeding (once pregnancy is excluded); a withdrawal bleed follows', null,
      { preg: 'avoid', warn: 'Avoid with past VTE, liver disease or breast cancer.' }),
    ferrous: d('Ferrous sulfate (iron)', '', '200 mg tablet (65 mg iron) PO once daily (or on alternate days) for 3 months, apart from tea, antacids and doxycycline',
      { kg: 3, max: 65, unit: 'mg', conc: [15, 1], form: 'iron drops, 15 mg iron/mL', route: 'PO', freq: 'once daily (as elemental iron)', tail: 'for 3 months' },
      { warn: 'Black stools, constipation or stomach upset. Keep away from children (iron overdose is dangerous).' }),
    folic: d('Folic acid', '', '5 mg PO once daily (0.4 mg daily in early pregnancy)', { age: [[1, ''], [5, '2.5 mg PO once daily'], [18, '5 mg PO once daily']], min: 1 }),

    // Blood pressure, diabetes, heart (version 73)
    amlodipine: d('Amlodipine', 'Norvasc', '5 mg PO once daily (start 2.5 mg in the elderly)', null, { warn: 'Ankle swelling and flushing.' }),
    losartan: d('Losartan', 'Cozaar', '50 mg PO once daily', null, { preg: 'avoid', warn: 'Check potassium and creatinine in 1 to 2 weeks. Not in pregnancy.' }),
    hctz: d('Hydrochlorothiazide', '', '12.5 to 25 mg PO once daily in the morning', null, { warn: 'Low sodium and potassium; can bring on gout and raise glucose.' }),
    furosemide: d('Furosemide', 'Lasix', '40 mg PO once daily in the morning (20 to 40 mg IV for fluid overload)', null,
      { warn: 'Check potassium, sodium and creatinine. Dehydration and postural hypotension.' }),
    clopidogrel: d('Clopidogrel', 'Plavix', '300 mg PO once (loading dose with aspirin in suspected ACS), then 75 mg once daily', null,
      { warn: 'Bleeding risk; not with active bleeding. Discuss with cardiology before giving.' }),
    metformin: d('Metformin', 'Glucophage', '500 mg PO twice daily with meals, increasing over weeks to max 1 g twice daily', null,
      { warn: 'Not if eGFR under 30. Stop during vomiting, dehydration or before IV contrast. Stomach upset at first.' }),
    gliclazide: d('Gliclazide', 'Diamicron', '40 to 80 mg PO once daily with breakfast', null,
      { warn: 'Hypoglycaemia, especially in the elderly and kidney impairment; explain the warning signs.' }),

    // Nervous system (version 73)
    lorazepam: d('Lorazepam', 'Ativan', '4 mg IV slowly; may repeat once after 10 min (status epilepticus)',
      { kg: 0.1, max: 4, unit: 'mg', route: 'IV', freq: 'slowly over 1 min', tail: 'may repeat once after 10 min' },
      { warn: 'Watch breathing: have bag-valve-mask ready.' }),
    meclizine: d('Meclizine', 'Antivert, Bonine', '25 mg PO every 8 h as needed for vertigo or motion sickness (1 h before travel)', null,
      { warn: 'Drowsiness; no driving.' }),
    cinnarizine: d('Cinnarizine', 'Stugeron', '30 mg PO every 8 h as needed for vertigo (for travel: 30 mg 2 h before, then 15 mg every 8 h)',
      { age: [[5, ''], [12, '15 mg PO every 8 h as needed (for travel: 15 mg 2 h before)']], min: 5 },
      { warn: 'Drowsiness; avoid long-term use in the elderly (parkinsonism).' }),
    hepb: d('Hepatitis B vaccine', 'Engerix-B', '1 mL IM (20 mcg) now, then at 1 and 6 months if not immune',
      { text: '0.5 mL IM (10 mcg) now, then at 1 and 6 months if not immune' })
  };

  // ---------- Which drugs each presentation offers (* = first line, added automatically) ----------
  const FOR = {
    'Acute abdomen — atraumatic': ['hyoscine*', 'paracetamol*', 'ondansetron', 'omeprazole', 'antacid', 'ketorolac', 'diclofenacim', 'tramadol', 'metoclopramide', 'morphine', 'tamsulosin', 'dicyclomine', 'domperidone', 'nsbolus'],
    'Acute abdomen — traumatic': ['paracetamol*', 'tramadol', 'ondansetron', 'tetanus', 'morphine', 'nsbolus'],
    'Acute confusional state': ['dextrose', 'thiamine', 'paracetamol', 'haloperidol', 'naloxone'],
    'Anaphylaxis': ['adrenaline*', 'chlorphenamine*', 'oxygen', 'hydrocortisoneiv', 'salbutamolneb', 'diphenhydramine', 'prednisolone', 'cetirizine', 'epipen', 'nsbolus'],
    'Asthma': ['salbutamol*', 'prednisolone*', 'salbutamolneb', 'ipratropium', 'oxygen', 'dexamethasone', 'magnesium', 'montelukast', 'beclomethasone'],
    'Behavioural change': ['dextrose', 'thiamine', 'haloperidol', 'promethazine'],
    'Breast lump': ['paracetamol', 'cefalexin', 'ibuprofen', 'cloxacillin'],
    'Chest pain': ['aspirin', 'gtn', 'paracetamol', 'omeprazole', 'antacid', 'oxygen', 'clopidogrel'],
    'Constipation': ['lactulose*', 'bisacodyl', 'senna', 'paracetamol'],
    'Cough / Cold / Flu': ['paracetamol*', 'cetirizine', 'loratadine', 'saline', 'pseudoephedrine', 'oseltamivir', 'amoxicillin', 'azithromycin', 'coamox', 'ambroxol', 'fexofenadine', 'clarithromycin', 'erythromycin', 'levofloxacin'],
    'Decreased responsiveness — elderly': ['dextrose', 'thiamine', 'oxygen', 'naloxone'],
    'Dementia': ['paracetamol', 'lactulose'],
    'Diabetic foot': ['coamox', 'clindamycin', 'cotrimoxazole', 'paracetamol', 'tetanus', 'cloxacillin'],
    'Difficulty swallowing': ['omeprazole', 'antacid', 'paracetamol'],
    'Dizziness': ['dimenhydrinate*', 'betahistine', 'prochlorperazine', 'ondansetron', 'meclizine', 'cinnarizine'],
    'DKA': [],
    'Fall from height': ['paracetamol*', 'ibuprofen', 'tramadol', 'ondansetron', 'tetanus', 'morphine'],
    'Fever': ['paracetamol*', 'ors', 'ibuprofen'],
    'Foreign body': ['paracetamol', 'tetanus', 'chloramphenicoleye', 'ciproear'],
    'Foreign body — fish / chicken bone in throat': ['paracetamol'],
    'Chemical injury to the eye': ['paracetamol', 'chloramphenicoleye'],
    'Fracture': ['paracetamol*', 'ibuprofen', 'diclofenac', 'tramadol', 'tetanus', 'codeinepara', 'morphine'],
    'Haematuria': ['paracetamol'],
    'Hand swelling': ['cefalexin', 'coamox', 'clindamycin', 'paracetamol', 'ibuprofen', 'tetanus', 'cloxacillin'],
    'Headache': ['paracetamol*', 'ibuprofen', 'metoclopramide', 'sumatriptan', 'diclofenacim', 'prochlorperazine'],
    'Hernia': ['paracetamol', 'lactulose'],
    'Hypoxia': ['oxygen*', 'salbutamolneb', 'ipratropium', 'prednisolone'],
    'Itching': ['cetirizine*', 'loratadine', 'chlorphenamine', 'promethazine', 'hydrocortisonecream', 'calamine', 'permethrin', 'hydroxyzine', 'fexofenadine', 'desloratadine', 'betamethasone', 'ivermectin'],
    'Leg swelling': ['paracetamol', 'cefalexin', 'furosemide', 'cloxacillin'],
    'Motor vehicle / motorbike collision': ['paracetamol*', 'ibuprofen', 'tramadol', 'cyclobenzaprine', 'ondansetron', 'tetanus', 'codeinepara', 'morphine'],
    'Pain and aches': ['paracetamol*', 'ibuprofen', 'diclofenac', 'diclofenacgel', 'cyclobenzaprine', 'tramadol', 'celecoxib', 'etoricoxib', 'meloxicam', 'norgesic', 'methocarbamol', 'codeinepara', 'amitriptyline', 'gabapentin'],
    'Penile Discharge': ['ceftriaxonesti*', 'doxycycline*', 'azithrosti', 'cefixime'],
    'Physical assault': ['paracetamol*', 'ibuprofen', 'tramadol', 'tetanus', 'codeinepara'],
    'PR Bleeding': ['lactulose', 'haemcream', 'paracetamol'],
    'PV Bleeding': ['tranexamic', 'mefenamic', 'paracetamol', 'norethisterone', 'ferrous'],
    'PV Discharge': ['metronidazole', 'fluconazole', 'clotrimazolepv', 'ceftriaxonesti', 'doxycycline', 'tinidazole', 'cefixime'],
    'Rash': ['cetirizine', 'hydrocortisonecream', 'calamine', 'permethrin', 'clotrimazolecream', 'valaciclovir', 'aciclovir', 'fusidic', 'betamethasone', 'ketoconazole', 'selenium'],
    'Seizure': ['diazepam', 'midazolam', 'dextrose', 'paracetamol', 'lorazepam'],
    'Sexual assault': ['levonorgestrel', 'ceftriaxonesti', 'doxycycline', 'metronidazole', 'pep', 'hepb', 'tetanus'],
    'SOB / Shortness of breath': ['oxygen', 'salbutamolneb', 'ipratropium', 'prednisolone', 'furosemide'],
    'Surgical site infection': ['cefalexin*', 'coamox', 'clindamycin', 'cotrimoxazole', 'paracetamol*', 'cloxacillin'],
    'Suspected DVT': ['enoxaparin', 'rivaroxaban', 'paracetamol'],
    'Suspected stroke': ['aspirin', 'dextrose'],
    'Syncope': [],
    'Toxic ingestion': ['charcoal', 'naloxone'],
    'Unwitnessed fall': ['paracetamol*', 'tetanus'],
    'Upper GI bleed': ['pantoprazoleiv*', 'ondansetron', 'nsbolus'],
    'UTI / Dysuria': ['nitrofurantoin*', 'cefalexin', 'ciprofloxacin', 'cotrimoxazole', 'phenazopyridine', 'paracetamol', 'cefixime'],
    'Vomiting & diarrhoea': ['ors*', 'zinc*', 'ondansetron', 'dimenhydrinate', 'loperamide', 'azithromycin', 'ciprofloxacin', 'paracetamol', 'nsbolus', 'bismuth', 'domperidone', 'tinidazole']
  };
  const NONE = {
    'DKA': 'Follow the DKA protocol for fluids, insulin and potassium; none of these are on the drug list.',
    'Syncope': 'No routine medicines for syncope on the drug list. Treat the cause found.'
  };
  // First-line drugs for children, where they differ from adults.
  const CHILD_FIRST = { 'UTI / Dysuria': ['cefalexin', 'paracetamol'] };

  // ---------- Drugs offered from the complaint and the symptoms ----------
  // Matched against the presenting complaints as typed and the associated symptoms marked present,
  // whatever presentation is chosen. Antibiotics are never first line here: tick them yourself.
  // [title, pattern for the typed complaint, pattern for symptoms marked present (or null), drugs]
  const SYMPTOMS = [
    ['Sore throat', /sore throat|throat (pain|infection)|tonsil|pharyng|strep|quinsy|painful swallow/i, /^sore throat$|sore throat/i, ['paracetamol*', 'ibuprofen', 'benzydamine*', 'lozenge', 'penv', 'bpg', 'amoxthroat', 'azithrothroat', 'cefalexin', 'erythromycin', 'clarithromycin']],
    ['Ear pain or infection', /ear ?ache|ear (pain|infection|discharge)|otitis|otalgia|discharg\w* from (the |her |his )?ear/i, /^ear pain$/i, ['paracetamol*', 'ibuprofen', 'amoxaom', 'coamox', 'azithromycin', 'ciproear', 'otosporin', 'cefuroxime', 'clarithromycin']],
    ['Ear wax', /\bwax|cerumen|blocked ear/i, null, ['olive']],
    ['Blocked or runny nose, sinusitis', /sinus|blocked nose|runny nose|nasal congestion|coryza|rhinitis|catarrh|sneez/i, /rhinorrhoea|nasal congestion|sneezing|coryza/i, ['cetirizine', 'loratadine', 'saline', 'xylometazoline', 'fluticasonenasal', 'pseudoephedrine', 'amoxaom', 'fexofenadine', 'desloratadine']],
    ['Cough', /cough/i, /^cough$|^sputum production$/i, ['honey', 'dextromethorphan', 'guaifenesin', 'ambroxol']],
    ['Wheeze', /wheez/i, /^wheeze$|wheeze/i, ['salbutamol']],
    ['Mouth sores or thrush', /mouth (sore|ulcer)|ulcers? in (the )?mouth|oral thrush|thrush in (the )?mouth|cold sore|gingivitis|gum/i, /^mouth sores$/i, ['chlorhexidine', 'benzydamine', 'nystatin', 'aciclovircream', 'miconazolegel']],
    ['Toothache or dental abscess', /tooth|dental|teeth|gum swelling|abscess(ed)? tooth/i, null, ['ibuprofen*', 'paracetamol*', 'amoxicillin', 'metronidazole', 'chlorhexidine']],
    ['Red sticky eye', /conjunctivitis|pink eye|sticky eye|eye discharge|discharge from (the )?eye/i, null, ['chloramphenicoleye', 'tobramycineye']],
    ['Heartburn or indigestion', /heartburn|indigestion|dyspepsia|reflux|gastritis|acidity/i, null, ['omeprazole*', 'antacid', 'famotidine', 'pantoprazole', 'domperidone']],
    ['Nausea or vomiting', /nausea|vomit/i, /nausea|vomiting/i, ['ondansetron', 'dimenhydrinate', 'metoclopramide', 'domperidone']],
    ['Diarrhoea', /diarrh/i, /diarrh/i, ['ors*', 'zinc*', 'loperamide', 'bismuth']],
    ['Constipation', /constipat/i, /^constipation/i, ['lactulose', 'bisacodyl', 'senna']],
    ['Period pain', /period pain|dysmenorr|menstrual (pain|cramp)/i, null, ['mefenamic', 'ibuprofen', 'hyoscine', 'paracetamol']],
    ['Back, joint or muscle pain', /back pain|backache|joint pain|muscle|sprain|strain|neck pain|arthrit/i, /back pain|joint pain/i, ['paracetamol', 'ibuprofen', 'diclofenac', 'diclofenacgel', 'cyclobenzaprine', 'naproxen', 'celecoxib', 'etoricoxib', 'meloxicam', 'norgesic', 'methocarbamol', 'codeinepara']],
    ['Gout', /gout/i, null, ['naproxen', 'colchicine', 'paracetamol', 'etoricoxib', 'prednisolone']],
    ['Itch or allergic rash', /itch|hives|urticaria|allergic/i, /^itching$|vulval itching/i, ['cetirizine', 'loratadine', 'chlorphenamine', 'hydrocortisonecream', 'calamine', 'hydroxyzine', 'fexofenadine', 'desloratadine', 'betamethasone']],
    ['Fungal skin or vaginal thrush', /ringworm|tinea|athlete|fungal|fungus|thrush|yeast|versicolor|pityriasis|white patches/i, /vulval itching/i, ['clotrimazolecream', 'terbinafinecream', 'fluconazole', 'clotrimazolepv', 'ketoconazole', 'selenium']],
    ['Scabies or lice', /scabies|lice/i, null, ['permethrin', 'ivermectin']],
    ['Worms', /worm/i, null, ['albendazole', 'mebendazole', 'ivermectin']],
    ['Minor burn', /\bburns?\b|scald/i, /^oral burns$/i, ['paracetamol*', 'ssd', 'tetanus']],
    ['Wound or bite', /wound|lacerat|bite|cut\b|stab|puncture/i, /open wound|skin infection\/wound/i, ['tetanus', 'coamox', 'mupirocin', 'paracetamol', 'cloxacillin']],
    ['Genital sores', /genital (ulcer|sore|blister)|herpes/i, /genital ulcers/i, ['valaciclovirhsv']],
    ['Fever', /fever|pyrexi|hot to touch/i, /^fever$/i, ['paracetamol*']],
    ['Dizziness or vertigo', /dizz|vertigo|giddy/i, null, ['dimenhydrinate', 'betahistine', 'prochlorperazine', 'meclizine', 'cinnarizine']],
    ['Headache', /headache|migraine/i, null, ['paracetamol*', 'ibuprofen', 'sumatriptan']],
    ['Sickle cell pain crisis', /sickle|vaso-?occlusive|\bscd\b|painful crisis/i, null, ['paracetamol*', 'ibuprofen', 'morphine', 'oxygen', 'nsbolus', 'folic']],
    ['Kidney stone or renal colic', /kidney stone|renal colic|ureteric|loin to groin|\bstones?\b/i, null, ['paracetamol*', 'diclofenacim', 'ketorolac', 'tamsulosin', 'ondansetron']],
    ['Nerve pain', /sciatica|nerve pain|neuropath|post-?herpetic|shingles pain|pins and needles|burning feet/i, null, ['amitriptyline', 'gabapentin', 'paracetamol']],
    ['Abdominal cramps or irritable bowel', /(abdominal|stomach|belly) cramps?|\bibs\b|irritable bowel/i, null, ['hyoscine', 'dicyclomine', 'simethicone']],
    ['Wind or bloating', /\bgas\b|gassy|bloat|flatulen/i, null, ['simethicone']],
    ['Heavy periods', /heavy (period|menstrual|bleeding)|menorrhagia/i, null, ['tranexamic', 'mefenamic', 'norethisterone', 'ferrous']],
    ['Anaemia', /anaemi|anemi|low (iron|blood|hb|haemoglobin)/i, null, ['ferrous', 'folic']],
    ['Acne', /acne|pimple/i, null, ['benzoyl', 'adapalene', 'doxycycline']],
    ['Anxiety', /anxi|panic|nervous/i, /^anxiety$/i, ['hydroxyzine']],
    ['Motion sickness', /motion sick|sea ?sick|travel sick|car sick/i, null, ['dimenhydrinate', 'meclizine', 'cinnarizine']],
    ['Leptospirosis risk', /leptospir|rat urine|flood ?water|\brats?\b/i, null, ['doxycycline', 'ceftriaxone', 'paracetamol']],
    ['Raised blood pressure', /high blood pressure|hypertens|\bhtn\b|raised (bp|blood pressure)|\bbp\b (is )?(high|up|raised)/i, null, ['amlodipine', 'losartan', 'hctz']],
    ['High blood sugar', /high (blood )?sugar|hyperglyc|sugar (is )?(high|up)|uncontrolled diabet|new(ly diagnosed)? diabet/i, null, ['metformin', 'gliclazide']],
    ['Opioid overdose', /opioid|heroin|morphine|tramadol overdose|codeine overdose/i, null, ['naloxone']]
  ];
  function complaintText() { return [...document.querySelectorAll('#pcs input')].map(e => e.value).join(' . '); }

  // ---------- The patient on the page ----------
  function patient() {
    const a = parseFloat($('age').value), unit = $('ageunit').value;
    const years = Number.isFinite(a) ? a / ({ years: 1, months: 12, weeks: 52.18, days: 365.25 }[unit] || 1) : null;
    const w = parseFloat($('rx-weight').value);
    const kg = Number.isFinite(w) && w > 0 ? w : null;
    const child = years != null && (years < 12 || (years < 18 && kg != null && kg < 40));
    const text = [...document.querySelectorAll('#intro input, #fields input, #fields textarea, #extra, #plan')]
      .filter(e => e.type !== 'checkbox' && e.type !== 'hidden').map(e => e.value)
      .concat([...document.querySelectorAll('#fields button[aria-pressed="true"], #fields label')].filter(e => e.tagName === 'BUTTON' || e.querySelector('input:checked')).map(e => e.textContent))
      .join(' . ');
    const sym = {}; document.querySelectorAll('#symptoms .rapid-row').forEach(r => { const n = r.querySelector('span'), st = r.querySelector('input[type=hidden]'); if (n && st) sym[n.textContent.trim()] = st.value; });
    const temp = document.querySelector('#obs-slot [id$="-v-temp"]'), t = temp && temp.value !== '' ? Number(temp.value) : null;
    const cond = $('condition').value;
    const fever = cond === 'Fever' || Object.entries(sym).some(([k, v]) => /fever/i.test(k) && v === 'present') || (t != null && t >= 38);
    const preg = /\bpregnan/i.test(text) && !/\b(not|denies|no)\s+(currently\s+)?pregnan|pregnancy (test )?(is )?negative|negative pregnancy|not pregnant/i.test(text);
    const allergy = {
      pen: /penicillin|amoxicillin|augmentin|\bpcn\b/i.test(text),
      ceph: /cephalosporin|cefalexin|cephalexin|ceftriaxone|keflex/i.test(text),
      sulfa: /sulfa|sulpha|co-?trimoxazole|bactrim|septrin/i.test(text),
      nsaid: /nsaid|ibuprofen|diclofenac|aspirin|voltaren/i.test(text)
    };
    const present = Object.keys(sym).filter(k => sym[k] === 'present');
    return { years, kg, child, cond, fever, preg, allergy, present, pc: complaintText(), female: $('sex').value === 'Female' };
  }

  // ---------- Estimated weight for children ----------
  // Best Guess formulas (Tinning and Acworth, Emerg Med Australas 2007;19:528-34), as on the ED card.
  // Only used when the clinician ticks it, always labelled as an estimate, and replaced by any typed weight.
  function estimateWeight(age, unit) {
    const a = parseFloat(age); if (!Number.isFinite(a) || a < 0) return null;
    const months = a * ({ years: 12, months: 1, weeks: 12 / 52.18, days: 12 / 365.25 }[unit] || 12), years = months / 12;
    if (years >= 15) return null;
    if (months < 1) return { newborn: true };
    const [kg, how] = months < 12 ? [(months + 9) / 2, '(age in months + 9) ÷ 2'] : years < 6 ? [2 * (years + 5), '2 × (age in years + 5)'] : [4 * years, '4 × age in years'];
    return { kg: Math.round(kg * 10) / 10, how };
  }
  let estOn = false, setting = false;
  function setWeight(v) { setting = true; try { $('rx-weight').value = v; $('rx-weight').dispatchEvent(new Event('input', { bubbles: true })); } finally { setting = false; } }
  const estimate = () => ageProblem() ? null : estimateWeight($('age').value, $('ageunit').value);
  function showEstimate() {
    const e = estimate(), typed = !estOn && $('rx-weight').value !== '';
    $('est-box').hidden = !e; $('est-age').hidden = !e;
    $('rx-est').checked = estOn;
    if (!e) return;
    $('est-label').hidden = !!e.newborn || typed;
    if (e.newborn) { $('est-hint').textContent = $('est-age').textContent = 'Under 1 month: no weight estimate. Weigh the baby.'; return; }
    $('est-text').textContent = 'Not weighed: use the estimated weight for this age, ' + e.kg + ' kg';
    $('est-hint').textContent = typed ? 'For comparison, the estimated weight at this age is ' + e.kg + ' kg.'
      : e.how + ' (Best Guess formula). An estimate can be well off in a small or overweight child. Weigh the child as soon as you can; typing a weight replaces the estimate.';
    $('est-age').textContent = 'Estimated weight at this age: ' + e.kg + ' kg.' + (estOn ? ' Used for the doses.' : '');
  }
  // The estimate follows the age; if the age no longer gives one, the weight is emptied rather than left behind.
  function followAge() { if (estOn) { const e = estimate(); if (e && e.kg) setWeight(String(e.kg)); else { estOn = false; setWeight(''); } } showEstimate(); }
  ['input', 'change'].forEach(t => ['age', 'ageunit'].forEach(id => $(id).addEventListener(t, followAge)));
  ['weight', 'rx-weight'].forEach(id => $(id).addEventListener('input', () => { if (!setting) { estOn = false; showEstimate(); } }));
  $('rx-est').addEventListener('change', () => {
    const e = estimate(), on = $('rx-est').checked;
    if (on && e && e.kg) { estOn = true; setWeight(String(e.kg)); }
    else if (!on && estOn) { estOn = false; setWeight(''); }
    showEstimate();
  });
  window.edWeight = { estimate: estimateWeight, estimated: () => estOn };
  const kgText = x => String(Math.round(x * 10) / 10);
  const kgNote = () => estOn ? ' estimated' : '';

  // ---------- Dose for this patient ----------
  const num = x => { const r = x >= 100 ? Math.round(x / 5) * 5 : x >= 10 ? Math.round(x) : x >= 1 ? Math.round(x * 10) / 10 : Math.round(x * 100) / 100; return String(r); };
  const vol = x => String(x >= 10 ? Math.round(x * 2) / 2 : x >= 1 ? Math.round(x * 10) / 10 : Math.round(x * 100) / 100);
  function band(list, v) { for (const [upTo, text] of list) if (v < upTo) return text; return null; }
  // Returns { text } (the order) or { why } (it cannot be offered as is).
  function doseFor(id, P) {
    const g = DRUGS[id], who = g.name + (g.brand ? ' (' + g.brand + ')' : '');
    if (!P.child) {
      if (!g.adult) return { why: 'Children only on this list.' };
      return { text: who + ' ' + g.adult, adult: true };
    }
    const c = g.child;
    if (!c) return { why: 'Not on the drug list for children.' };
    if (c.min && P.years != null && P.years < c.min) return { why: 'Not on the list under ' + (c.min < 1 ? Math.round(c.min * 12) + ' months' : c.min + ' years') + '.' };
    if (c.same) return { text: who + ' ' + g.adult };
    if (c.text) return { text: who + ' ' + c.text };
    if (c.age) { const t = band(c.age, P.years); return t ? { text: who + ' ' + t } : t === '' ? { why: 'Not on the list at this age.' } : { text: who + ' ' + g.adult }; }
    if (c.wt) { if (P.kg == null) return { why: 'Enter the weight to choose the dose.', needKg: true }; const t = band(c.wt, P.kg); return t ? { text: who + ' ' + t } : { why: 'Not on the list at this weight.' }; }
    if (P.kg == null) return { why: 'Enter the weight to work out ' + c.kg + ' ' + c.unit + '/kg.', needKg: true };
    const raw = P.kg * c.kg, dose = Math.min(raw, c.max), capped = raw > c.max;
    let s = who + ' ' + num(dose) + ' ' + c.unit;
    if (c.conc) s += ' (' + vol(dose / c.conc[0] * c.conc[1]) + ' mL of ' + c.form + ')';
    s += ' ' + c.route + ' ' + c.freq + (c.tail ? '; ' + c.tail : '');
    s += ' [' + c.kg + ' ' + c.unit + '/kg × ' + kgText(P.kg) + ' kg' + kgNote() + (capped ? ', capped at the adult maximum of ' + c.max + ' ' + c.unit : '') + ']';
    return { text: s };
  }
  // Reasons not to add a drug automatically (shown beside it; the clinician can still tick it).
  function flags(id, P) {
    const g = DRUGS[id], out = [];
    const groupName = { pen: 'Penicillin', ceph: 'Cephalosporin', sulfa: 'Sulfonamide', nsaid: 'NSAID or aspirin' };
    (g.cls || []).forEach(k => { if (P.allergy[k]) out.push(groupName[k] + ' mentioned in the history: check for allergy first.'); });
    if ((g.cls || []).includes('ceph') && P.allergy.pen && !P.allergy.ceph) out.push('Penicillin mentioned: cross-reactivity is low, but avoid if the reaction was anaphylaxis.');
    if ((g.cls || []).includes('nsaid') && P.fever) out.push('Fever recorded: avoid NSAIDs and aspirin until dengue is excluded.');
    if (g.preg && P.preg) out.push(g.preg === 'avoid' ? 'Recorded as pregnant: avoid in pregnancy.' : 'Pregnancy: ' + g.preg);
    return out;
  }

  // ---------- State ----------
  const added = new Set();    // ticked by hand
  const removed = new Set();  // first-line drugs the clinician unticked
  const extra = new Set();    // drugs picked from the whole list
  const auto = () => $('rx-auto').checked;
  // Groups of drugs to offer: the presentation's own, then one per matching complaint or symptom, then any added by hand.
  function groups(P) {
    const out = [], seen = new Set();
    const add = (title, list, firstIds) => {
      const ids = list.map(x => x.replace('*', '')).filter(id => !seen.has(id));
      ids.forEach(id => seen.add(id));
      const first = new Set((firstIds || list.filter(x => x.endsWith('*')).map(x => x.slice(0, -1))).filter(id => ids.includes(id)));
      if (ids.length) out.push({ title, ids, first });
    };
    add(P.cond, FOR[P.cond] || [], P.child && CHILD_FIRST[P.cond] ? CHILD_FIRST[P.cond] : null);
    SYMPTOMS.forEach(([title, pcRe, symRe, list]) => {
      const why = pcRe.test(P.pc) ? 'complaint' : symRe && P.present.some(n => symRe.test(n)) ? 'symptom' : '';
      if (why) add(title + (why === 'complaint' ? ' (from the complaint)' : ' (symptom marked present)'), list);
    });
    add('Added from my list', [...extra]);
    return out;
  }
  function included(P) {
    const ids = [];
    groups(P).forEach(g => g.ids.forEach(id => {
      const r = doseFor(id, P); if (!r.text) return;
      const autoOn = auto() && g.first.has(id) && !removed.has(id) && !flags(id, P).length;
      if (added.has(id) || autoOn) ids.push(id);
    }));
    return ids;
  }

  // ---------- Interface ----------
  function changed() { box.dispatchEvent(new Event('change', { bubbles: true })); }
  let last = '';
  function render() {
    showEstimate();
    const P = patient(), cond = P.cond, gs = groups(P), inc = new Set(included(P));
    const view = gs.map(g => [g.title, g.ids.map(id => [id, doseFor(id, P), flags(id, P), g.first.has(id)])]);
    const sig = JSON.stringify([cond, P.child, P.kg, estOn, P.years, view, [...inc], auto()]);
    if (sig === last) return; last = sig;
    const focus = document.activeElement && box.contains(document.activeElement) ? document.activeElement.dataset.rx : null;
    box.replaceChildren();
    const who = document.createElement('p'); who.className = 'hint rx-who';
    who.textContent = P.child
      ? 'Child doses' + (P.kg ? ' for ' + kgText(P.kg) + ' kg' + (estOn ? ' (estimated from age, not weighed)' : '') : ': enter the weight to work out mg/kg doses') + '.'
      : P.years == null ? 'Adult doses (enter the age for child doses).' : 'Adult doses.';
    box.append(who);
    if (!(FOR[cond] || []).length) { const p = document.createElement('p'); p.className = 'hint'; p.textContent = NONE[cond] || 'No drugs on the list for this presentation yet.'; box.append(p); }
    view.forEach(([title, rows]) => {
      const h = document.createElement('h3'); h.className = 'rx-group'; h.textContent = title; box.append(h);
      rows.forEach(([id, r, fl, isFirst]) => {
        const g = DRUGS[id], row = document.createElement('div'); row.className = 'rx-row' + (inc.has(id) ? ' on' : '') + (r.text ? '' : ' off');
        const l = document.createElement('label'); l.className = 'photo-check rx-tick';
        const cb = document.createElement('input'); cb.type = 'checkbox'; cb.dataset.rx = id; cb.checked = inc.has(id); cb.disabled = !r.text;
        cb.onchange = () => {
          if (cb.checked) { added.add(id); removed.delete(id); }
          else { added.delete(id); if (isFirst) removed.add(id); }
          changed(); render();
        };
        const name = document.createElement('span'); name.className = 'rx-name'; name.textContent = g.name + (g.brand ? ' (' + g.brand + ')' : '') + (isFirst ? ' · first line' : '');
        l.append(cb, name); row.append(l);
        const p = document.createElement('p'); p.className = 'rx-dose'; p.textContent = r.text ? r.text.slice((g.name + (g.brand ? ' (' + g.brand + ')' : '')).length).trim() : r.why; row.append(p);
        fl.concat(g.warn ? [g.warn] : []).forEach((t, i) => { const w = document.createElement('p'); w.className = i < fl.length ? 'rx-flag' : 'rx-warn'; w.textContent = t; row.append(w); });
        box.append(row);
      });
    });
    const pick = $('rx-pick');
    if (pick.options.length <= 1) Object.keys(DRUGS).sort((a, b) => DRUGS[a].name.localeCompare(DRUGS[b].name)).forEach(id => pick.add(new Option(DRUGS[id].name + (DRUGS[id].brand ? ' (' + DRUGS[id].brand + ')' : ''), id)));
    if (focus) { const e = box.querySelector('input[data-rx="' + CSS.escape(focus) + '"]'); if (e) e.focus(); }
  }

  window.edRxLines = () => { const P = patient(); return included(P).map(id => doseFor(id, P).text); };
  window.edRxClear = () => { added.clear(); removed.clear(); extra.clear(); $('rx-auto').checked = true; estOn = false; $('rx-weight').value = ''; last = ''; render(); };
  window.edRx = {
    DRUGS, FOR, SYMPTOMS, groups, doseFor, patient,
    dump: () => JSON.stringify({ a: [...added], r: [...removed], x: [...extra] }),
    load: j => { const o = JSON.parse(j || '{}'); [[added, o.a], [removed, o.r], [extra, o.x]].forEach(([s, v]) => { s.clear(); (v || []).forEach(x => s.add(x)); }); last = ''; render(); }
  };

  $('rx-pick').onchange = () => { const id = $('rx-pick').value; if (!id) return; extra.add(id); added.add(id); removed.delete(id); $('rx-pick').value = ''; last = ''; render(); changed(); };
  $('condition').addEventListener('change', () => { added.clear(); removed.clear(); extra.clear(); last = ''; later(); });
  let q = false;
  const later = () => { if (q) return; q = true; setTimeout(() => { q = false; render(); }, 120); };
  ['input', 'change', 'click'].forEach(t => document.addEventListener(t, e => { if (!box.contains(e.target)) later(); }));
  render();
})();
