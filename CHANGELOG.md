# Changelog

## Version 86 · 1 January 2027
- "Patterns to look for yourself" is now Advanced ECG Pattern Analysis. The app measures every lead of the photo and checks Wellens, De Winter, modified Sgarbossa, hyperacute T waves, Brugada type 1, high and low potassium, pericarditis, right heart strain and LV aneurysm against their published criteria. Research mode.
  - Each pattern shows its leads, every criterion with the number behind it, what else it could be, what to ask, and how well it was tested. View affected leads, Show measurements, Confirm, Reject, Edit, Add to clinical note. The app never confirms anything.
  - Caught / wrongly flagged: Wellens pattern 95% / 6.6%; De Winter pattern 96.7% / 2.4%; Modified Sgarbossa (LBBB or paced only) 73.3% / 24.4%; Hyperacute T waves 90% / 2.3%; Hyperkalaemia pattern 95% / 1.5%; Hypokalaemia pattern 95% / 11.5%; Pericarditis pattern 78.3% / 1.4%; Right heart strain pattern 96.7% / 9.1%; Brugada type 1 pattern 59.1% / 13.8%; Left ventricular aneurysm pattern 48.6% / 6.3%. Brugada and aneurysm were tested on real patients. The other eight were tested on engineered examples, which show that the reading works, not how many real patients would be found. Sgarbossa, Brugada and aneurysm are below the 80% target.
- More sheets: 3 x 4 with or without a strip, 6 x 2 with or without a strip, and 12 x 1; 25 and 50 mm/s; 5, 10 and 20 mm/mV. The layout is recognised, and can be corrected.
- Safety: an upside-down photo is recognised and turned; leads that do not fit the printed axis are refused; a lead where the line was lost is not measured. Landmarks can be moved by hand.
- SVT is flagged less often: 75.3% caught, 0.5% wrongly flagged (was 90.4% and 9.5%). It had leaned almost only on a fast rate.
- Fixed: Show annotations brings back the layers you had on.
- The tally page covers the ten patterns, measurements can be saved as numbers only, and a script tests the patterns on labelled local cases. Report: docs/PICTURE-READERS.md, part 8.
- Tests: 287 checks.

## Version 85 · 1 January 2027
- ECG reader, second version. A larger network, trained on PTB-XL and on 43,868 patients of the Chapman-Shaoxing-Ningbo set, then taught on photos read by the app's own code. Split by patient; results are from people never used in training, through simulated photos.
  - 20 patterns are switched on. Caught / wrongly flagged: Atrial fibrillation or flutter 95.3% / 5.3%; Atrial flutter on its own 91.1% / 8.4%; SVT 90.4% / 9.5%; Paced rhythm 82.9% / 1.5%; First-degree AV block 89.8% / 7.5%; LBBB 94.2% / 1.5%; RBBB 97.7% / 1.8%; Left anterior fascicular block 90.6% / 5.2%; Ventricular ectopics 91.3% / 5.9%; Atrial ectopics 93.2% / 9.7%; LVH 84.1% / 11.6%; Anterior infarct pattern 89.2% / 17.5%; Inferior infarct pattern 74.1% / 14.2%; Ischaemic ST/T changes 88.4% / 21.6%; Subendocardial injury 93.5% / 11.2%; ST elevation (labelled) 80.3% / 16.2%; ST depression (labelled) 90.6% / 10.1%; T wave inversion 94.9% / 8.4%; Early repolarisation 84.4% / 6.6%; Low voltage QRS 78.6% / 6.7%.
  - Of 218 ECGs labelled normal, 33.9% got at least one flag and 7.8% got a strong one.
  - Switched off, because there were too few test cases or the 80% balanced accuracy target was missed: junctional rhythm, high-grade AV block, left posterior fascicular block, WPW, RVH, lateral, posterior and "any" infarct pattern.
  - New: PR, QRS, QT and axis estimated from the tracing (typical error against the machine 8, 7 and 11 ms and 5°); on 14 real printouts the typical difference was 9, 5 and 14 ms and 5°.
  - The paper scale is checked from the calibration pulse and the printed rate. If it cannot be, the app asks before measuring anything.
  - Zoom, pan, layers, callipers, comparison with a previous ECG, PDF and pasted screenshots, a 16-part preliminary report, and Accept, Reject, then Add to the note. Printed, app and clinician values are kept in separate columns.
  - "Patterns to look for yourself": Wellens, De Winter, Sgarbossa and seven others with their criteria. The app does not detect these.
- Read an X-ray: chest, abdomen, cervical spine, lumbar spine and skull, each with views, film quality, a normal / abnormal checklist, impression and limits. Several views, a previous film, DICOM (uncompressed), PDF and photos. Anything left blank is written as not assessed, never as normal.
- Chest film, heart size only, adults, PA view: 89.2% of large hearts caught, 17.9% wrongly flagged, tested on the official NIH test patients. Pneumothorax, effusion, oedema, consolidation and seven others were tested and failed, so they stay off.
- New pages: validation.html (every measured result, with confidence intervals) and review.html (a tally of you, the app and the final answer; no names, pictures or free text).
- Networks now have their own cache, so an app update no longer downloads them again. First use: about 20 MB for ECG and 14 MB for the chest.
- Nothing here has been tested on patients in Jamaica. Audit, data licences, retraining, roll back and deployment: docs/PICTURE-READERS.md. Notebook: tools/colab/retrain.ipynb.
- Tests: 230 checks.

## Version 84 · 1 January 2027
- Second look at the ECG tracing (experimental). "Read an ECG photo" now also follows the tracing itself, on the device:
  - a small network separates the pen trace from the grid, print and shadows; the trace is turned into 12 leads plus the rhythm strip and drawn on your photo for checking
  - measured directly: heart rate, regularity and the ST level in each lead
  - a second small network flags atrial fibrillation or flutter, LBBB, RBBB, paced rhythm, ischaemic ST/T changes, LVH and infarct pattern
- Safeguards: nothing is shown if the measured rate does not match the printed one or the trace was followed poorly; bundle branch block must fit the printed QRS; an irregular rhythm always asks about AF; most patterns are switched off under 18; it never says "normal"; nothing enters the note until "I agree, add it" is tapped. The accuracy table is in the panel.
- Accuracy on 770 simulated photos of ECGs from patients never used in training (PTB-XL fold 10), caught / wrongly flagged: AF 89% / 5%, LBBB 96% / 4%, RBBB 94% / 1%, paced 67% / 1%, ischaemic ST/T 78% / 13%, LVH 73% / 14%, infarct pattern 53% / 12%. Acute STEMI not tested separately. On 15 real printouts (kept private) the heart rate was within 5% in 14, and the other, a photo of a screen, was refused.
- This brings back AI, for this one feature, at Dr Levene's request. Both networks were trained for this app on open data, run on the device, and send nothing anywhere. Training scripts: tools/ecg-training. Credits: vendor/ecg/NOTICE.txt. About 18 MB is loaded the first time it is used.
- Tests: 200 checks.

## Version 83 · 1 January 2027
- ECG: "Read the printed numbers from a photo". Reads date, time, rate, PR, QRS, QT and axis from the top of the printout, in both layouts used at May Pen (Mortara style and Edan style). Sideways photos are turned by themselves and the paper grid is filtered out. The numbers are shown next to a close-up of the print, and only ticked ones are filled.
- It does not read the tracing. The machine's own wording (rhythm, infarct and so on) is shown but never copied; a printed "acute MI" or ST elevation asks for an immediate look at the tracing.
- Rate and QT are ticked only when the machine's own sums agree (RR, QTcB, QTcF or Hodges QTc); PR, QRS, axis, date and time only when separate readings agree. Anything else is left unticked.
- Runs on the device. The photo is not uploaded or saved, and the strip shown leaves out the patient details column.
- Checked privately on 15 real printouts (none are in this repository): 90 of 105 values read correctly and ticked, 6 correct but left for checking, 2 wrong and left unticked, 7 not read, none wrong and ticked.
- Tests: 193 checks, with two made-up printouts (tests/fixtures/make-ecg.py).

## Version 82 · 31 December 2026
- ECG, under Investigations: date, time, rhythm, rate, PR, QRS, QT, axis, findings (with leads for ST elevation, ST depression and T wave inversion), comparison with an old ECG and free text, written as one line. It records the clinician's own reading; the app does not read ECG pictures.
- QTc is worked out with Fridericia's formula. Prompts on the page only, never in the note: ST elevation in neighbouring leads, possible posterior infarct, aVR pattern, VT or complete heart block, peaked T waves, long PR, broad QRS, and QTc of 450 ms (men), 460 ms (women) or over 500 ms (AHA/ACCF/HRS 2009). Adult interval limits are not applied under 18.
- ECG and X-ray now start closed ("Add an ECG", "Add an X-ray") to keep the page short.
- Tests: 186 checks.

## Version 81 · 31 December 2026
- X-rays, under Investigations: X-ray number, date (today by default), hospital (May Pen Hospital by default), films (trauma series, chest, spine, pelvis, abdomen, skull / face, soft-tissue neck), extremities with side, other views and optional findings. Each makes one line: "X-ray no. 4521, 31 December 2026, May Pen Hospital: trauma series; right wrist and hand. Findings: no fracture seen." The line is previewed under the fields, with a reminder when the number or the side is missing. A second X-ray is available for repeat films or films from elsewhere.
- Tests: 178 checks.

## Version 80 · 30 December 2026
- Estimated weight for children, from the ED card (Best Guess formulas; Tinning and Acworth, Emerg Med Australas 2007): under 12 months (age in months + 9) / 2; 1 to 5 years 2 x (age in years + 5); 6 to 14 years 4 x age in years. Shown under the age, and offered beside the weight in the drug list.
- The estimate is used only when "Not weighed: use the estimated weight" is ticked. Doses then read "15 mg/kg x 16 kg estimated" and the plan says "Weight 16 kg, estimated from age; child not weighed." It follows a change of age, is replaced by any typed weight, and is removed for an adult age or on Clear. No estimate under 1 month (weigh the baby) or from 15 years.
- Weights in the dose working now show one decimal (14.5 kg, not 15 kg); the doses themselves were already worked out from the exact weight.
- Fixed: since Version 75 the date, time and Now row was too wide for a phone and pushed the page off the right edge. The date now has its own line on phones.
- Tests: 173 checks. New: every presentation is measured at 390, 360 and 320 px wide.

## Version 79 · 29 December 2026
- New complaint: Chemical injury to the eye.
  - History: chemical (alkali, acid, solvent, detergent, pepper spray, unknown), product name, eye(s) affected, how it happened, time since exposure, first aid before arrival, contact lenses, other exposure (face, inhaled, swallowed), eye history.
  - Examination: pH of each eye before and after irrigation and at 30 minutes; irrigation in the ED (anaesthetic drops, litres, lids everted, particles removed); visual acuity; lids, conjunctiva and limbus (limbal ischaemia, white quiet eye); cornea with fluorescein; pupils and anterior chamber; ophthalmology referral.
  - Diagnosis support: mild chemical conjunctivitis, corneal epithelial injury (Roper-Hall I–II), severe burn with limbal ischaemia (III–IV), chemical still present, inhalation injury or facial burns.
  - Bedside guidance: irrigate first, pH targets and rechecks, alkali vs acid, white quiet eye, when to refer (Royal College of Ophthalmologists FOCUS 2018; NHS Highland 2023; EyeWiki). Drug list: paracetamol, chloramphenicol eye drops.
- MAP: whenever SBP and DBP are entered, the mean arterial pressure is shown and written next to the BP ("BP 220/130 mmHg (MAP 160 mmHg)"). At 180/120 or higher, the first-hour target is shown: a fall of no more than 25% (MAP and systolic figures worked out), then 160/100–110 over 2–6 hours, with the different targets for aortic dissection, pre-eclampsia / eclampsia / phaeochromocytoma and stroke (JNC 7; ACC/AHA 2017). A tick box adds the first-hour target to the note.
- Fixed: tick boxes in the observations were not carried over correctly when switching presentation.
- Tests: 164 checks.

## Version 78 · 28 December 2026
- "No known chronic illness" tick box under Chronic illnesses. Ticking it clears and greys out the text box, and the HPC opens "40-year-old man with no known chronic illness presents with…". Clear unticks it.
- Tests: 160 checks.

## Version 77 · 28 December 2026
- New complaint: Foreign body — fish / chicken bone in throat.
  - History: what was swallowed, what they were eating, time since swallowing, where the sharp feeling is, one-finger localisation, swallowing now, what was tried before arrival, previous episodes and oesophageal problems (including dentures), blood thinners, last ate and drank.
  - Symptoms (Y / N / N/A): foreign body sensation, sharp or painful swallowing, unable to swallow saliva, drooling, blood, voice change, noisy breathing, neck swelling, chest pain, pain between the shoulder blades, fever, crackling under the skin of the neck, and more.
  - Examination: airway and voice; oropharynx with good light (tonsil, base of tongue, posterior wall, bone removed); neck (laryngeal tenderness, swelling, surgical emphysema); chest and abdomen perforation signs; indirect laryngoscopy / nasendoscopy (vallecula, piriform fossae); imaging.
  - Diagnosis support: mucosal scratch only, bone in tonsil or base of tongue, bone in vallecula or piriform fossa, bone impacted in the oesophagus, perforation / deep neck abscess / mediastinitis, airway compromise.
  - Bedside guidance from the ESGE guideline (Birk et al., Endoscopy 2016) and Becq et al. (Frontline Gastroenterology 2021): where bones lodge, plain X-ray misses many fish bones, CT when a complication is suspected, no barium swallow, red flags, and emergency endoscopy within 2–6 hours for a sharp object in the oesophagus. NEWS2 and paracetamol in the drug list.
- Tests: 158 checks.

## Version 76 · 27 December 2026
- The age band is now part of the general examination line instead of a line of its own: "Middle-aged male in no distress. Mucous membranes pink and moist…", or with the area and position, "Middle-aged male seen in Majors, lying on trolley, in no distress." Abnormal states join the same way ("Elderly female seen in Resus, drowsy."). The chaperone sentence follows it.
- Labs from a PDF: "Read labs from a photo, PDF or file" now takes PDF lab reports. The text inside the PDF is read directly (exact, no guessing from a picture); a scanned PDF with no text is drawn as a picture and read like a screenshot (up to three pages). The interpretation and calculations follow automatically when the results are added, as with photos: corrected sodium, calculated serum osmolality (and osmolar gap when measured osmolality is reported), anion gap with albumin correction and delta ratio, eGFR (CKD-EPI 2021, needs age and sex), urea:creatinine ratio, DKA / HHS criteria. Read on this device with pdf.js 3.11 (Apache 2.0, vendor/pdfjs), loaded only when a PDF is chosen; scripts inside PDFs are not run.
- Fixed: a unit written "mmol / l" (as on May Pen reports) at the end of a row was taken as a "L" (low) flag, so high potassium, urea, creatinine and glucose were left unticked with a "the report flags it low" warning.
- Tests: 157 checks. New: the age band joined to "in no distress", a fictional May Pen-style PDF (values, ticks and all four calculations in the note), and a scanned PDF.

## Version 75 · 26 December 2026
- Examination now opens with who was examined, where and how: an age band and sex, the area, the position and the chaperone. Examples: "Middle-aged male seen in Majors, lying on trolley. Chaperone present: Nurse Brown, RN." / "Young female seen in Minors, sitting in chair." / "Elderly male seen in Resus." Bands: young 18–39, middle-aged 40–64, elderly 65 and over; children are neonate, infant, child or adolescent. New chips in the General examination card: Seen in, Position when examined, Chaperone (present with name, offered and declined, not required). Body habitus and oxygen lines now read "He / She has…" instead of "The man has…".
- Medico-legal record keeping (good practice, not legal advice):
  - Date seen next to time seen (Now fills both); the note header reads "DATE / TIME SEEN: 26 December 2026, 14:05".
  - New Record and sign-off card under Plan: your name, grade and registration number (kept on this device, never the patient's details), senior discussed with and when, the senior's advice, and safety-netting given and understood.
  - Every note ends with "Documented by", "Written" (date and time) and a signature line. A note written more than an hour after the time seen is marked as a retrospective entry.
  - Finalise note locks the note and stamps the time, your name and a check code (the first 12 characters of a SHA-256 hash of the note). Later changes go in a timed, signed addendum with its own code. Check codes recomputes every code: any changed word shows; pasting into another system (line endings, trailing spaces) does not.
  - Wording check: "drunk", "uncooperative", "frequent flyer", "attention seeking", "NAD" and similar opinion words are flagged so you can describe what you saw or heard instead. You are also reminded when your name is missing.
- Tests: 152 checks. New: age bands for both sexes and for children, chaperone wording, sign-off lines, clinician details kept on the device, wording flag, finalise and lock, copying a finalised note, addendum, and check codes catching a changed word.

## Version 74 · 14 December 2026
- Audit with the Impeccable design checklist and the Ponytail code review (same look, nothing restyled):
  - Safety: the drug list and the paediatric calculator each had their own "Measured weight (kg)" box, so two different weights could be entered for one patient. They are now one shared weight: typing in either fills the other.
  - The paediatric switch lines up with its label like the other tick boxes, and is a full 44 px tap target (it was 23 px on desktop).
  - Placeholder text in boxes is darker (contrast 4.5:1, was 2.9:1).
  - Selected text and the typing cursor use the app's teal instead of the browser's default blue.
  - Four style rules nothing used any more were removed (left over from the AI feature and older score and symptom layouts).
- Tests: 138 checks. New: the shared weight. Fixed: the renal-angle check clicked hidden boxes by screen position and could hit a neighbouring chip on some screens; it now presses the box itself.

## Version 73 · 12 December 2026
- My drug list: 48 more drugs (161 in all), with adult and child doses.
  - Antibiotics and anti-infectives: flucloxacillin or cloxacillin, clarithromycin, erythromycin (safe in pregnancy), levofloxacin, cefixime, tinidazole, mebendazole (Vermox), ivermectin (by weight band), tobramycin eye drops; cefuroxime now offered for ear infection.
  - Pain: celecoxib, etoricoxib (Arcoxia), meloxicam, Norgesic, methocarbamol (Robaxin), Tylenol No. 3, morphine (0.1 mg/kg in children), naloxone, amitriptyline and gabapentin for nerve pain.
  - Stomach: pantoprazole, domperidone (Motilium), simeticone, dicycloverine (Bentyl), Pepto-Bismol, normal saline IV bolus (10 mL/kg in children).
  - Skin: Betnovate, ketoconazole (Nizoral), Selsun for tinea versicolor, Daktarin oral gel, benzoyl peroxide and adapalene for acne.
  - Allergy and breathing: fexofenadine (Telfast), desloratadine (Aerius), hydroxyzine (Atarax), montelukast, beclometasone inhaler, ambroxol (Mucosolvan).
  - Women's health and blood: norethisterone (Primolut N), ferrous sulfate, folic acid, tamsulosin.
  - Blood pressure, diabetes and heart: amlodipine, losartan, hydrochlorothiazide, furosemide, clopidogrel, metformin, gliclazide (offered only, never added automatically).
  - Nervous system: lorazepam (status epilepticus), meclizine, cinnarizine (Stugeron).
- New complaint groups, from the typed complaint: sickle cell pain crisis, kidney stone, nerve pain, abdominal cramps or IBS, wind or bloating, heavy periods, anaemia, acne, anxiety, motion sickness, leptospirosis risk, raised blood pressure, high blood sugar, opioid overdose. Existing groups (sore throat, cough, itch, fungal skin, worms, back pain, gout and others) offer the new drugs too.
- Tests: 137 checks, including every drug's dose at six ages and weights.

## Version 72 · 12 December 2026
- Quick triage removed at Dr Levene's request: the Triage card, its section-menu button, the TRIAGE section of the note and its Copy section button are gone. Everything else is as in version 70.

## Version 71 · 12 December 2026 (withdrawn in version 72)
- Quick triage card: a five-level CTAS-style urgency from the observations, AVPU, GCS, pain score, glucose and one-tap findings, with a TRIAGE section in the note.

## Version 70 · 12 December 2026
- My drug list now also follows the presenting complaint as typed and the symptoms marked present, whatever presentation is chosen. Each match gets its own group, for example "Sore throat (from the complaint)":
  - Sore throat: paracetamol, ibuprofen, benzydamine (Difflam), lozenges (Strepsils), penicillin V, benzathine penicillin (Bicillin L-A), amoxicillin for 10 days, azithromycin for 5 days, cefalexin.
  - Ear pain or infection: paracetamol, ibuprofen, amoxicillin for otitis media (45 mg/kg twice daily in children), Augmentin, azithromycin, Ciprodex and Otosporin drops; olive oil drops for wax.
  - Also: blocked or runny nose and sinusitis (Otrivin, Flonase), cough (honey, Robitussin DM, guaifenesin), wheeze, mouth sores and oral thrush (chlorhexidine, nystatin, aciclovir cream), toothache, red sticky eye, heartburn (famotidine added), nausea, diarrhoea, constipation, period pain, back, joint or muscle pain (naproxen added), gout (colchicine), itch, fungal skin and thrush (terbinafine cream), scabies, worms, minor burns (Flamazine), wounds and bites, genital herpes, fever, dizziness and headache.
  - Antibiotics are never added automatically from a complaint or symptom: tick them.
- Tests: 135 checks.

## Version 69 · 12 December 2026
- My drug list (Plan card): common medicines prescribed in private practice in Jamaica, with adult and paediatric doses and frequency (about 75 drugs, with the brand names used locally: Panadol, Voltaren, Augmentin, Gravol, Phenergan, Buscopan, Piriton, Flagyl and others).
  - Each presentation offers its own drugs. First-line ones (for example paracetamol for fever, nitrofurantoin for UTI, ORS and zinc for vomiting and diarrhoea, salbutamol and prednisolone for asthma, adrenaline and chlorphenamine for anaphylaxis) go into PLAN automatically under "Medications:". Untick to remove; tick others to add; "Add any drug from my list" adds a drug not offered for that presentation. Automatic adding can be switched off.
  - Children (under 12, or under 18 and under 40 kg): enter the measured weight and the dose is worked out in mg/kg with the volume of the usual syrup, never above the adult maximum; other drugs use age or weight bands. Drugs not on the list for children, or below their minimum age, are not offered.
  - Safety flags stop a drug being added automatically (it can still be ticked): penicillin, cephalosporin, sulfonamide or NSAID mentioned in the history (check for allergy); fever recorded (avoid NSAIDs and aspirin until dengue is excluded); recorded as pregnant.
  - The list is in meds.js (DRUGS for doses, FOR for each presentation) so it can be edited. Every dose needs checking against the current BNF/BNFc or local formulary.
  - Synced between linked devices; cleared with Clear encounter.
- Tests: 131 checks, including child mg/kg doses, the adult cap, and the allergy and dengue flags.

## Version 68 · 29 November 2026
- Polish, same look (no new colours, fonts or layout):
  - Desktop header back on one row at every common width (it had wrapped to two since Link devices was added): 57 px instead of 103 px. Section menu spacing tightened; on narrower screens it scrolls sideways with a soft edge instead of wrapping.
  - Phone header: title, Link and Clear on one row, presentation below; 118 px instead of 162 px, so the form starts higher. Header buttons are 44 px tall for thumbs.
  - "Link devices" and "Clear encounter" show as "Link" and "Clear" in the header; the full names stay for screen readers and as hover tooltips.
  - Investigations: space between the photo buttons and the "paste as text" box.
- Checked against the UI/UX guidelines: no horizontal scrolling, no low-contrast text, no script errors; tap targets on phones 44 px.

## Version 67 · 28 November 2026
- Fixed "The requested file could not be read, typically due to permission problems…" on phones. Android lets a page read a picked photo (fresh from the camera, Google Photos or a cloud folder) only briefly; since the area step, the photo was read again after that permission had lapsed. Every photo, chosen or pasted, for labs and for observations, is now copied into memory the moment it arrives and only the copy is used. If a phone refuses even that first read, a plain message says to choose it again or save it to the phone first.
- Choosing the same photo twice in a row now works (the picker is reset after each photo).
- Tests: 121 checks, including a photo whose original file disappears while the area is being chosen.

## Version 66 · 28 November 2026
- Camera photos of lab results: choose the area first.
  - After picking a photo, a box is placed around the report (found from where the text is, so the taskbar, monitor edge, desk and paper are left out). Drag it, or drag a corner, to cover the test names, results and ranges; keyboard: arrows move it, Shift+arrows resize it. "Read the whole photo" and "Cancel" are there too. Screenshots skip this step.
  - Reading is faster and cleaner with only that area.
  - Uneven lighting (glare, a dim top edge) is evened out before reading, so the top rows of a photo (sodium, potassium, chloride) are no longer lost.
  - One progress count from 0 to 100% (it used to run twice), and a Cancel button while reading.
- Safety: a result whose reference range beside it does not fit that test (WBC with MCH's "26.0 - 38.0") is left unticked: the row was probably shifted, so the result may belong to another test.
- The report's "*" flag is taken from any reading of the row, and "not flagged on the report" warnings are only given when the flags were clearly read.
- Tests: 120 checks, including a fictional May Pen report with haematology results printed half a row below their names, and the crop step for camera photos.

## Version 65 · 28 November 2026
- Link devices (test version): take the history on the phone and carry on at the desktop, live.
  - On the desktop, Link devices ▸ Show a code on this screen; scan the QR code with the phone's camera. Linked for one shift (12 hours) or until unlinked.
  - Everything syncs both ways: presentation, history, Y/N/N/A answers, examination, labs, scores, diagnosis ticks and the note (including typed edits). Nothing is typed over while you are in a box.
  - The devices connect directly (WebRTC). A public relay, ntfy.sh, passes only the few connection set-up messages, scrambled with a key that lives only in the QR code (after "#", so it is never sent to any server); cache and Firebase are off, so nothing is kept. No accounts, no notes stored anywhere.
  - Use made-up patients until hospital IT has approved it.
- QR codes are drawn on the device (qrcode-generator 1.4.4, MIT, in vendor/qrcode).
- Tests: 118 checks, including two linked pages syncing both ways.

## Version 64 · 28 November 2026
- "The source image could not be decoded": pictures are now opened several ways in turn (with and without orientation, shrunk while opening for very large phone photos, or as a plain image), so far fewer fail.
- HEIC ("high efficiency") photos, which Chrome cannot open, now get a clear message with how to switch the camera to JPEG, instead of the browser's error.

## Version 63 · 28 November 2026
- May Pen Hospital lab:
  - Its reference ranges are now the default when a report's own range is not read (chemistry, LFTs, CK, LDH, magnesium, glucose and the full blood count). A setting under Investigations switches to typical adult ranges; the choice is remembered on this device.
  - Its report layout reads correctly: Test | Result | Reference range | * | Units, with units after the range.
  - Its test names are recognised: "Urea/Bun" (urea, not BUN), "Creatine Jaffe" (creatinine), "Creatine Kinase Liquid 2" (CK), "Phosphorus", "ALP Phos" (not phosphate), "Alanine/Asparate Amino Trans." (ALT/AST), "Billiubin Total", "CO2 - Bicarbonate".
- New results read: total protein, globulin, LDH, urate, MCH, MCHC, RBC.
- Pasted text from the lab system (tab-separated columns) keeps its columns apart.
- Photos of a monitor: low-contrast photos are enlarged and contrast-stretched before reading, sloped rows are straightened, and lost decimal points are caught ("26" for 2.6, "074" for 0.74, "147" when the same row's range also lost its decimals). Corrected or doubtful values, and values equal to a range limit, are left unticked with a reason.
- Tests: 111 checks, including a fictional report in the May Pen layout.

## Version 62 · 28 November 2026
- Lab screenshots from results systems are now read properly:
  - Tables were often read column by column (all test names, then all results), so nothing paired up and no results were recognised. Rows are now rebuilt from where each word sits on the image.
  - Phone layouts with the result beside or under the test name, and "Ref 3.5 - 5.1" lines under a result, are read.
  - Ranges labelled "Ref", "Reference range", "Normal range" or "Range" are used as the local range.
  - If one reading pass misreads a range, the other pass's range for the same value is used.
  - Only the bound that lost its decimal point is corrected ("3.5-51" becomes 3.5–5.1, not 0.35–5.1).
- Tests: 108 checks, including a fictional results table and phone result cards.

## Version 61 · 27 November 2026
- HPC reads more smoothly whatever is answered Y, N or N/A:
  - N answers become plain negatives ("No VTE risk factors", "Does not smoke or vape", "No anticoagulants, antiplatelets or NSAIDs") instead of "X: none"; qualifiers such as "if volunteered" or "and findings" are dropped.
  - Questions where "no" means nothing (status, dates, plans, baseline, consent, follow-up and similar) offer Y and N/A only.
  - Slashes between words read as "or" (units such as mg/kg are kept).
  - Form-style headings become sentences ("Medication history includes …", "Pregnancy status is …").
  - Denial lists no longer stack "or": "She denies nausea or vomiting, palpitations and syncope."
  - Smoother wording for several anaphylaxis, hypoxia and dementia questions.
- Tests: 106 checks, including new fluency checks.

## Version 60 — 27 November 2026
Simpler answering with Y / N / N/A, at Dr Levene's request ("the checklist is getting too laborious").
- Symptoms: each row has Y (present), N (denied) and N/A (not relevant). Tap again to clear. Only Y and N go into the note. "Mark the rest N" replaces "Mark the rest as asked and denied".
- History: questions with a typed box or a multiple-choice list collapse to one line with Y / N / N/A.
  - Y opens the box or chips for detail.
  - N writes "…: none" (for example "VTE risk factors: none.").
  - N/A hides the question and writes nothing.
  - Descriptive questions (duration, site, onset, measured values) offer only Y and N/A.
  - One-tap descriptive chips (onset, site, character, severity, progression) are unchanged.
- Examination: each system has "Normal? Y / N / N/A". Y ticks that system's normal findings and closes the card. N opens it to choose abnormal findings. N/A clears it and writes nothing. Choosing findings by hand still works and updates the buttons.
- Scores: each criterion (Wells, PERC, CURB-65 and others) is one row with Y / N / N/A; N/A scores zero. "Mark the rest N" answers the remainder.
- Answers are kept per presentation and cleared by Clear encounter.
- 5 new automated checks (102 in total).

## Version 59 — 26 November 2026
- The HPC opens with the demographics ("64-year-old man presents with…") instead of "This 64-year-old man…".
- New Calculations section under INVESTIGATIONS, in the card and in the note, worked from the results and age and sex. Each line names its formula:
  - Sodium corrected for glucose (Hillier). A low sodium explained by hyperglycaemia is said so in the interpretation.
  - Calculated serum osmolality (2 × Na + glucose + urea), and the osmolar gap when a measured osmolality is reported.
  - JBDS DKA criteria with the markers of severe DKA (ketones over 6, bicarbonate under 5, pH under 7.0, potassium under 3.5, anion gap over 16, and heart rate, systolic BP and SpO₂ from the observations). JBDS HHS criteria, and a mixed DKA and HHS picture.
  - Anion gap, corrected for albumin, and the delta ratio.
  - eGFR by CKD-EPI 2021 (creatinine, age, sex, without race) when the report gives none, with the CKD stage range and a warning that it is not valid in AKI. Urea:creatinine ratio, or BUN:creatinine for US units.
  - Liver: R ratio, AST:ALT ratio, and ALP with GGT (liver or bone source).
  - Adjusted calcium from albumin.
- Measured osmolality is now read from lab reports.
- Abnormal still means outside the laboratory's own range from the report.
- 3 new automated checks (97 in total).

## Version 58 — 25 November 2026
- New presentation: Dementia, for a person with known or suspected dementia who has deteriorated, or whose care at home has broken down.
  - History: who is giving it, type of dementia, usual baseline, what has changed and since when, onset and course, behaviour, function compared with usual, recent medicine changes, bowels and urine, living situation, carer coping, concerns about neglect or harm, and capacity, advance care plan and ceiling of treatment.
  - 19 associated symptoms.
  - Examination: alertness, attention and orientation; hydration and nutrition; signs of an acute cause (palpable bladder, faecal loading, chest crackles, suprapubic tenderness, pain on movement); injuries, skin and pressure areas; neurology.
  - Bedside reminder: delirium first, its common causes, subdural haematoma after falls, antipsychotic sensitivity in Lewy body dementia, carer and safeguarding questions, capacity. Sources: NICE NG97 and CG103, the 4AT.
- Suggested scores: 4AT, NEWS2, GCS.
- Diagnosis support for Dementia ranks 13 diagnoses: delirium; infection; retention or constipation; medicines; metabolic causes; subdural haematoma; stroke; pain; progression of dementia; behavioural symptoms; carer strain; neglect or abuse; depression.
- Eponyms (Alzheimer, Lewy, Parkinson and others) keep their capital letter in the note.
- 2 new automated checks (94 in total). Needs clinical review.

## Version 57 — 25 November 2026
- Lab interpretation. After the results in the Investigations card, and in the note under INVESTIGATIONS, an "Interpretation" list describes what is abnormal. It covers:
  - Anaemia with WHO severity and MCV type; high or low white cells, neutrophils and platelets.
  - Sodium and potassium graded; raised creatinine (compare with baseline, KDIGO); urea out of proportion to creatinine.
  - Glucose and ketones, and whether the JBDS DKA criteria are met.
  - Blood gas: acidaemia or alkalaemia with metabolic or respiratory cause, compensation by Winter's formula, anion gap, lactate.
  - CRP; liver pattern (hepatocellular, cholestatic or mixed, by R ratio), bilirubin, albumin.
  - Calcium, with adjusted calcium calculated from albumin when not reported; magnesium; phosphate; INR.
  - Troponin, CK, D-dimer, BNP and lipase or amylase, against the assay limit on the report.
- Abnormal means outside the laboratory's own reference range read from the report. A typical adult range is used only when the report shows none, and that is labelled. Severity grades and named criteria use their published cut-offs.
- Descriptive only: no treatment advice. A tick box leaves the interpretation out of the note.
- 3 new automated checks (92 in total).

## Version 56 — 25 November 2026
Wording fixes found in a full test encounter (fictional 64-year-old man with chest pain, obs from a screenshot, bloods from a pasted lab report):
- Radiation sites are written in lower case ("left arm and jaw", not "Jaw").
- Aggravating and relieving factors read as plain sentences ("The pain is worse on exertion and reproduced by palpation" instead of "factors include exertion worsens").
- The examination no longer repeats SpO₂ and room air, which the observations line already gives.

## Version 55 — 24 November 2026
- Diagnosis support no longer uses AI. The Claude connection, API key settings and every network request were removed; nothing leaves the device again.
- The top 3 diagnoses now come from rules on the device. Each presentation (all except sexual assault) has a curated list of common and must-not-miss diagnoses, about 300 in total. The list is ranked by what has been recorded: symptoms marked present or denied, history and exam chips, observations, lab results, age and sex.
- Each diagnosis shows the recorded findings that fit or argue against it, what would help distinguish it, and why it must not be missed where that applies. Must-not-miss diagnoses outside the top 3 are listed below them.
- Diagnoses the record rules out by sex, age or pregnancy status are not offered. With few findings recorded, the card says it is showing the usual order. Only ticked diagnoses go under IMPRESSION, and the list updates live.
- Every rule was checked against the page's own wording (0 mismatches). Twelve clinical scenarios ranked as expected, including ACS, chest wall pain, dissection, subarachnoid haemorrhage, ectopic pregnancy, meningococcal sepsis, DKA and dengue. The rules are a bedside prompt list, not a validated diagnostic model, and need clinical review.
- 89 automated checks, including one that no feature sends anything off the device.

## Version 54 — 24 November 2026
- New Investigations card. It reads blood results from a photo, a saved image, a pasted screenshot (Paste button, or tap the box and paste) or pasted text. Images are read on this device by the same reader as the observations; nothing is uploaded or saved. It recognises about 45 tests: FBC, U&E, LFTs, bone profile, CRP, troponin, BNP, lactate and blood gas, coagulation, D-dimer, glucose, ketones and more, in SI or US units. High and low flags use the laboratory's range printed on the report when it is found; otherwise a typical adult range, labelled as such. Assay-specific tests are flagged only against the report's range.
- Safeguards for misreads: values the reader was unsure of, implausible values, and values whose flag disagrees with the report's own H or L are left unticked, each with the reason. Ranges read without their decimal points are corrected and labelled. Checked results go into the note under INVESTIGATIONS, grouped by panel. Tested on a fictional report image and a blurred phone photo of it.
- Lab results feed the scores: urea (CURB-65, Glasgow-Blatchford), haemoglobin (Glasgow-Blatchford), and troponin (HEART, only when the report gives the assay's upper limit).
- The observations photo reader also accepts a pasted screenshot, and leaves values it was unsure of unticked.
- New Diagnosis support card. It asks Claude (Anthropic) for the three most likely diagnoses from the current note: what fits, what argues against, and what would help distinguish them, plus must-not-miss diagnoses and missing information. This is the only feature that sends anything off the device. It needs the doctor's own Anthropic API key (kept for the session, or remembered on this device if chosen) and sends only after Send is tapped, showing first the exact text to be sent, with likely identifiers (names after a title, phone numbers, record numbers, emails, dates) removed and editable. Only diagnoses the doctor ticks go into the note under IMPRESSION. If the note changes afterwards, the card says the suggestions may be out of date. No treatment advice is requested.
- 15 new automated checks (84 in total). Diagnosis support is tested against a mocked API, not a live one.

## Version 53 — 24 November 2026
- Scores now go into the note automatically. The suggested scores for the presentation (for example HEART, Wells PE and PERC for chest pain, or Glasgow-Blatchford and NEWS2 for an upper GI bleed) appear under SCORES once every item is answered, and stay up to date as answers change. "Add the suggested scores to the note automatically" in the Scores card turns this off. A score removed from the note stays out for the encounter.
- Scores use answers given elsewhere on the page, shown for checking: observations and age; symptoms marked present or denied (haemoptysis, unilateral leg swelling, cough, new confusion, melaena, syncope); history chips (previous DVT or PE, active cancer, oestrogen therapy); and exam chips (Alert, Orientated, Drowsy, Confused) for NEWS2 consciousness, qSOFA mentation and CURB-65 confusion.
- Safety: each criterion of Wells PE, PERC, Wells DVT, CURB-65, McIsaac and Glasgow-Blatchford now needs an explicit Present or Absent. An unanswered criterion is never counted as absent, so no score reaches the note on assumptions. "Mark the rest absent" answers the remaining ones in one tap once reviewed.
- The Scores card lists each suggested score with how many items are left, and an Answer button.
- 8 new automated checks replace the earlier score interface checks (69 in total).

## Version 52 — 24 November 2026
- New presentation: Hypoxia. History (how the low SpO₂ was found, onset, usual SpO₂ or target range, home oxygen or ventilation, lung and heart disease, previous CO₂ retention, VTE risk factors, exposures including indoor fuel-burning heaters), 21 associated symptoms, and examination prompts for confirming the oximeter reading, work of breathing, colour, CO₂ retention, and heart failure and VTE signs. The bedside reminder covers the BTS oxygen targets (94–98%, or 88–92% if at risk of CO₂ retention) and oximeter limits (darker skin, carbon monoxide). Needs clinical review.
- New Scores card with 11 published scores: NEWS2, qSOFA, GCS, HEART, Wells PE, PERC, Wells DVT, CURB-65 (CRB-65 when urea is not available), Centor with McIsaac age adjustment, Glasgow-Blatchford, and 4AT. Suggested scores change with the presentation. Age and observations are filled in for checking. A score cannot be added until every item is answered, and goes into the note under SCORES only when added. If an input changes afterwards, the card says the note has an earlier version. Each score shows its published band and source, and says the band is not a recommendation. The calculations were checked against 41 worked cases, including every NEWS2 boundary.
- New "Read obs from a photo" in Observations. A photo or screenshot of the triage observations is read on this device by Tesseract.js (Apache-2.0, copied into vendor/tesseract; about 7 MB, downloaded on first use). Nothing is uploaded or saved, and the photo is discarded when the panel closes. Every value is shown beside the photo to check, and only ticked values fill the observations. It reads labelled values and flowsheet tables, °F (converted to °C), room air and oxygen devices. When a photo holds several sets of readings, one switch moves every value to the same set. GCS, glucose, pain and weight are listed but not filled. Tested on fictional screenshots, a dark-mode screen, a skewed and blurred phone photo, and a flowsheet table. Not tested on handwriting, which it is unlikely to read reliably.
- Copy section now includes Scores.
- 13 new automated checks (65 in total).

## Version 51 — 24 November 2026
Phone feel, checked against Emil Kowalski's skills (mobile-native, review-animations, break-ui; MIT licence). The look at rest is unchanged: the phone view is pixel-identical to version 50.
- Pulling down at the top of the page no longer triggers the browser's pull-to-refresh, which reloaded the page and wiped the encounter.
- Tapping a chip no longer leaves it stuck in its hover colour on phones and tablets. Hover colours now apply only with a mouse.
- No grey flash when tapping; buttons and chips respond as soon as the finger lands (no double-tap-zoom delay) and shrink slightly while pressed.
- Long-pressing a chip or button no longer selects its text. The note and all typed text stay selectable.
- Fields no longer zoom the page on landscape phones and tablets (16 px text on touch screens, not only on narrow ones).
- Removed the fade-in on cards while scrolling, and section jumps are now instant. Both repeat many times per encounter; the fade could leave a card half-visible after a jump.
- With very large phone text settings, "View note" no longer squeezes "Jump to section" to a sliver.
- Worst-case data (a 103-year-old with a long medication list, a long complaint and a long unbroken string) at 320 px, landscape and large text: nothing overflows or is clipped.
- Needs a real phone to confirm: pull-to-refresh, tap delay and long-press behaviour cannot be reproduced in a desktop browser.

## Version 50 — 23 November 2026
(Version 49, a new colour theme, was withdrawn; this builds on version 48.) Checked against the ui-ux-pro-max accessibility and form guidelines. No change to how the page looks or to clinical content.
- Privacy: the browser no longer keeps form history of what is typed. Before, Chrome and Safari could remember names, complaints and medicines and offer them as suggestions on the next patient.
- An out-of-range age or observation (for example HR 999) is now flagged in orange right under that field and announced to screen readers. Before, the note silently stopped updating and the only message sat under the note.
- On phones, a field reached with the keyboard or the "next field" arrows is no longer hidden behind the bottom bar (7 of the first 40 fields were).
- Number fields open the decimal keypad on phones.
- Each "Add detail" button now tells screen readers which question it belongs to.
- Already met before this version: text contrast, visible focus rings, labels on every field, 44 px touch targets on phones, reduced motion, no sideways scrolling.
- Five new automated checks (52 in total).

## Version 48 — 23 November 2026
Faster at the bedside. No change to clinical content.
- Observations moved to the top, under Patient, with an optional "Time seen" and a Now button. Vital signs now carry over when the presentation is changed. "TIME SEEN: hh:mm" heads the note when set.
- Copy by section: PC, HPC, Examination and Plan can each be copied on their own, beside "Copy all".
- Keyboard: each chip group and the symptom list is a single Tab stop, with arrow keys inside. Age to Complaint fell from 26 Tab presses to 8.
- After "My quick normal exam", a non-blocking prompt appears when the observations or symptoms sit oddly with the normal findings (heart rate of 100 or more or 50 or less, systolic BP under 90, respiratory rate of 22 or more, SpO₂ under 94 %, temperature of 38 °C or more, or reported breathlessness).
- "Mark the rest as asked and denied" only ever applies to symptoms on screen.
- Tried and withdrawn: showing only the first history items and symptoms. The lists are not in clinical priority order, and it hid red flags (for example fever, loin pain and new confusion in UTI / Dysuria).
- Nine new automated checks (47 in total).

## Version 47 — 21 November 2026
(Version 46 was withdrawn; this builds on version 45.)
- New "My quick normal exam" button in the examination section. One tap ticks Dr Levene's usual normal findings for general appearance, abdomen, respiratory and cardiovascular systems; a second tap removes them. It is applied only when tapped.
- General, abdominal, respiratory and cardiovascular sections now appear on every presentation, so the button works everywhere.
- "Air entry equal bilaterally" added as a respiratory normal finding.
- The button never overrides a real finding: if a contradicting abnormal finding is already ticked (for example Wheeze), the matching normal ("No wheeze") is skipped and the skipped items are listed. Ticking an abnormal finding now clears any normal finding it contradicts, in these four systems.
- Four new automated checks.

## Version 45 — 19 November 2026
Smoother pertinent positives and negatives. Still built only from what was selected.
- Positives: "Associated symptoms include dysuria, frequency and suprapubic pain." (was "The patient reports …").
- Negatives: "She denies fever, loin pain, or vaginal discharge." (was "Patient denies: fever, loin pain, and vaginal discharge."). "She" or "He" is used only when sex is entered; otherwise "The patient".
- History from someone else stays attributed: "According to the family member, associated symptoms include …" and "The family member reports no …".
- Uncertain and declined symptoms follow the negatives; the closing line also uses "She" or "He" when sex is entered.

## Version 44 — 19 November 2026
- New "Check wording" button under the note. It checks the HPC for spelling, grammar and wording (for example "She have" → "has", "Their was" → "There was", "too the back", repeated words, missing apostrophes, double spaces) and offers one-tap fixes, Ignore, and Add to dictionary.
- Uses Harper (https://github.com/Automattic/harper, Apache-2.0), served from this site and run on the device in a background worker. Nothing is sent. The first check downloads about 20 MB; later checks are near-instant and work offline.
- British English. Every word used in the site's own presentations, plus a list of common ED terms, drugs and abbreviations, is treated as correctly spelt.
- Applying a fix counts as editing the note, so automatic updates pause in the usual way. Suggestions clear when the note changes.
- Four new automated checks (33 in total).

## Version 43 — 19 November 2026
- New presentation: UTI / Dysuria, with bedside history, symptoms, examination by system (including urine dipstick and samples sent, renal angles, catheter findings and bladder scan) and a bedside reminder. 45 presentations in total.
- Ticking an examination finding now clears every finding it conflicts with, not only the first. For example, "No renal angle tenderness" clears both left and right.

## Version 42 — 14 November 2026
- Footer added: "Created by Dr. J. Levene", alongside the version number.

## Version 41 — 14 November 2026
Authorised by Dr J. Levene. No change to clinical content, note wording or safeguards.
- Works offline after the first visit and can be added to a phone's home screen. Only the page files are kept on the device, never anything entered.
- Page split into index.html, styles.css and app.js; the duplicate dist folder is removed.
- Phones: examination systems start collapsed (each shows how many items are recorded), and every button and field is at least 44 px tall. Median length per presentation on an iPhone fell from 15 screens to 12.
- Icon, page description and theme colour added.
- 28 automated checks with fictional entries (tests/run.js) run on every push to GitHub.

## Version 40 — 12 November 2026
- Every typed history box shows, in grey, the sentence it becomes in the note ("Note reads: The patient was found …"), so answers can be phrased to fit.
- The complaint box shows an example for the selected presentation, with a reminder that it reads after "presents with". The PC line is capitalised and drops a leading "a", "an" or "the".
- New "How the history was obtained" options (in person, by telephone, via an interpreter, from ambulance handover, from medical records, limited by the patient's condition). The note states who gave the history and how. "Family member" and "Bystander" added as history sources.
- Typed answers in the presentations added since version 35 now read as "Label: answer" instead of being forced into a sentence.
- Examination items where side matters have Right / Left / Bilateral chips.
- Examination lines made only of tapped findings no longer repeat the item label ("Pulse irregular." instead of "Pulse rhythm / heart sounds after fall — Pulse irregular."). Labels stay before typed text and Normal / Deferred / Declined.

## Version 39 — 12 November 2026
- New presentations: Unwitnessed fall and Surgical site infection, each with bedside history, symptoms, examination by system and a bedside reminder. 44 presentations in total.
- Anaphylaxis: "Conscious level" now offers its tick options (Alert, Confused, Drowsy, Unresponsive); it was showing as a plain text box.
- Examination section counts no longer count a ticked finding twice.

## Version 38 — 11 November 2026
Interface redesign aimed at fewer taps and less on-screen clutter. No change to clinical content, note wording or safeguards.
- The note builds itself as you enter findings; there is no Generate step. Typing in the note pauses automatic updates so edits are never overwritten without asking. "Update note" rebuilds it.
- Dropdowns with short lists are now one-tap chips (sex, age unit, history source, compliance, progression, site, character, severity 0–10, body habitus, general appearance). The duplicate dropdown under each chip row is gone.
- Each examination item has Normal / Deferred / Declined chips in place of a six-option dropdown.
- Optional "specify" boxes are tucked behind an "Add detail" chip until needed.
- One slim bar holds the presentation, section links and Clear encounter. The large banner is removed.
- Sections renamed in plain words (Patient, History, Symptoms, Examination, Plan); "Other relevant history" now sits inside History.
- Symptoms show present in teal and denied in slate; each examination system shows how many items are recorded.
- Instructions shortened to one line per section.

## Version 37 — 11 November 2026
- New presentations: Anaphylaxis, Itching, and Pain and aches, each with bedside history, symptoms, examination by system and a bedside reminder. 42 presentations in total.
- Interface: smooth scrolling; on desktop the presentation bar stays at the top with section pills (History, Details, Context, Symptoms, Examination, Plan) that highlight the current section; a thin bar at the top of the screen shows position in the form; cards fade in as they come into view; softer card shadows and hover, press and focus feedback on buttons and fields.
- Motion is switched off for anyone whose device is set to reduce motion.

## Version 36 — 11 November 2026
- Vital signs outside each field's limits (for example SpO₂ 150 %, a negative heart rate, or a Fahrenheit temperature) are refused with a message instead of being written into the note.
- "Mark all remaining symptoms as asked and denied" now asks for confirmation and states how many symptoms it will record.
- Generating again, or switching presentation, asks before replacing text typed directly into the note.
- The browser warns before a refresh or tab close discards an encounter in progress.
- Durations written as /24 are read as hours.
- Phones and tablets: a bar fixed to the bottom of the screen offers "Jump to section" and "Generate & view note"; input text is 16 px on phones so iPhones no longer zoom on every field.
- The note box has a screen-reader label.

## Version 35 — 11 November 2026
- New presentation: Foreign body (ear, nose, throat, airway, swallowed, eye, soft tissue, rectal, vaginal, urethral) with bedside history, symptoms, examination by system and a bedside reminder. 39 presentations in total.

## Version 34 — 10 November 2026
- Symptom hint now matches behaviour: only symptoms marked − are recorded as denied; unselected symptoms are omitted.
- Changing any entry after generating marks the note as out of date, and Copy is blocked until it is regenerated.
- Negative or implausible ages are rejected before a note is generated.
- Medication orders use the same rounding as the calculator (no more values such as 1.2300000000000002 mg).
- The calculator warns when the entered weight exceeds 150 kg.
- Clear encounter also unticks and closes the paediatric medication panel.
- Version and date shown at the foot of the page.
- No change to the 38 presentations, their history or examination content, or the consent checks.

## Version 33
Imported as published at levene-ed-history.jlevene1997.chatgpt.site (source commit 98012a08428574b60a7db80f51445b5d947b8d97).
