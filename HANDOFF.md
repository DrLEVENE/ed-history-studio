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

# ED History Studio — version 55

Open index.html directly in a browser, or use the live site. No build or dependency installation is needed to run it.

Files:
- index.html: page markup only.
- styles.css: all styling.
- app.js: all presentation content and behaviour.
- grammar.js: the "Check wording" button. It uses Harper (vendor/harper, Apache-2.0, fetched from npm by .github/workflows/vendor-harper.yml), which runs on the device in a background worker and sends nothing. Words used anywhere in the site's presentations, plus the clinical word list in grammar.js, count as correct spellings.
- sw.js, manifest.webmanifest and the PNG icons: offline use and "add to home screen". sw.js keeps a copy of these page files only, never anything entered. Change the CACHE name in sw.js when releasing a new version.
- tests/run.js: automated checks with fictional entries. Run `npm install` once, then `npm test`. They also run on GitHub for every push (.github/workflows/test.yml).

For Claude: edit app.js and styles.css. Preserve the 45 alphabetical complaints, complaint-specific history and examination systems, and the PC × duration section before the HPC. The HPC opens with demographics, chronic illnesses and maintenance medication. Additional context comes before associated symptoms. Only explicitly denied symptoms enter the negatives; symptomSentences() writes the positives and negatives. Keep patient entries in browser memory and preserve consent checks for intimate findings. Keep the page free of external fonts, scripts and network requests.

The note rebuilds itself after every entry (liveUpdate) and pauses once the clinician types in the note. Short dropdowns are shown as chips by chipify(); the original select stays in the page as the stored value, so read and write values through the select, not the chips.

Run `npm test` before publishing, and add a check to tests/run.js for any new safeguard.

Bedside reminders added from version 35 onwards (Foreign body, Anaphylaxis, Itching, Pain and aches, Unwitnessed fall, Surgical site infection, UTI / Dysuria) have not yet had clinical review.

My quick normal exam (version 47): Dr Levene's usual normal general, abdominal, respiratory and cardiovascular findings, applied with one tap and removed with a second. These four systems appear on every presentation. normalClashes lists which abnormal findings contradict each normal one; the button skips any normal finding whose abnormal is already ticked, and ticking an abnormal finding clears the contradicted normal.

Version 48: observations (vital signs) live in the Observations card at the top and belong to the patient, not the presentation (obsValues, moveObservations). Each chip group and the symptom list is one Tab stop with arrow keys inside (rove). Copy by section uses noteSection(). quickNormalCheck() shows non-blocking prompts. Do not hide history or symptom items by position: the lists are not ordered by clinical priority, and folding them hid red flags (tried and withdrawn in version 48).

Version 50: an IIFE at the end of app.js sets autocomplete="off" and inputmode="decimal" on every field (a MutationObserver reapplies it to fields built later), names each "Add detail" button, and shows inline .fielderr messages with aria-invalid for out-of-range age and vital signs (the note still pauses, as before). styles.css adds scroll-padding-bottom on phones so focused fields clear the fixed bottom bar. Version 49 (blue glass theme) was withdrawn at Dr Levene's request; keep the current look unless he asks for a change.

Version 51: phone feel per Emil Kowalski's mobile-native and animation rules. Every :hover rule is wrapped in @media(hover:hover) and (pointer:fine) in place (not moved, so selected-state rules after it still win). html has overscroll-behavior-y:none (stops pull-to-refresh wiping an encounter), no tap highlight, no smooth scrolling; jumps use behavior 'auto'; the card reveal was removed. Press feedback is scale(.97) with a 120 ms strong ease-out. Keep new hover rules inside that media query.

Version 52:
- Hypoxia uses addBedsideChecklist like the other newer presentations (app.js, before complaintExamSystems).
- scores.js holds the 11 scores as data: items are choice, check or num, with optional auto() from the page. result() builds the note line. window.edScoreLines() feeds a SCORES section in generate(), and window.edScoresClear() is called from Clear encounter. Values filled from the page update in place (syncPanel), never by rebuilding the panel: a rebuild on blur swallowed taps on "Update in note".
- photo.js loads vendor/tesseract on demand (fetched by .github/workflows/vendor-tesseract.yml) and runs two passes (sparse and block). parse() handles labelled values, flowsheet tables, °F and oxygen. The test images in tests/fixtures are fictional.
- Clinical content for Hypoxia, and the choice and wording of score bands, still need clinical review.

Version 53: scores are live. included() = scores added by hand, plus (when #score-auto is ticked) SUGGEST[presentation] minus any the clinician removed. window.edScoreLines() returns only complete results, recomputed at every note build. context() exposes yn(symptom), hist(chip) and exam(chip) for item auto() functions. Check items are tri-state (true, false, unanswered); unanswered blocks completion. Keep it that way: an unticked box must never be read as "absent" in the note.

Version 54:
- labs.js: the analyte table A (aliases; units with SI factor and typical range), parse() line by line, consuming each match so several results can share a line. Short symbols (Na, K, Ca, Mg, Cr, PT, BE, CO2) are case-sensitive on purpose: "mg/dL" must not read as magnesium. PLAUSIBLE limits, report-flag disagreement, decimal repair of ranges, and Tesseract's word confidence (edOCR.unsure()) all leave a result unticked. kept{} feeds edLabLines() (INVESTIGATIONS) and edLabs.get() (scores).
- (Version 54's AI diagnosis support was removed in version 55.)

Version 55: ai.js is gone. Dr Levene asked for no AI. dx.js holds RULES per presentation as D(name, prior, [[token, weight]], distinguishing tests, must-not-miss reason). Tokens: s: and s-: (symptom present or denied), h: (history chip), e: (exam chip), o: (observation), l: (lab in SI units, or >uln for report limits), a: (age), x: (sex). Rule labels must match the page's wording exactly. Run tools/dxcheck-style validation (extract every presentation's symptoms and chips, then compare) after editing either app.js content or dx.js. A score more than 4 below its prior means the record rules it out: it is not offered. edImpression() feeds IMPRESSION with ticked names only.

Version 57: labs.js interpret() builds the Interpretation lines. Every "abnormal" test goes through flagOf(), so the laboratory's own range from the report decides; typical ranges are a labelled fallback. Severity grades (WHO, Na and K grades, DKA criteria, Winter's formula, anion gap, R ratio, Atlanta) use fixed published cut-offs. Keep it descriptive: no treatment advice.

Version 60: yn.js turns history questions with a typed box or a multi-choice chip list into Y / N / N/A rows. The state is in a hidden #fN-yn input. app.js turns N into "<short label>: none" (ynLabel). Questions matching DESCRIPTIVE get Y and N/A only. Exam system cards get "Normal? Y / N / N/A" in their summary. Scores criteria are rapid-row style Y / N / N/A rows; 'na' counts as answered with 0 points. yn.js keeps answers per presentation (memory) because drafts are restored before the rows exist; Clear encounter calls edYNClear(). Tests open a collapsed question with window.edYN.open(element).

Version 69: meds.js is Dr Levene's drug list. DRUGS holds d(name, brand, adult order, child dose, flags): child is null (not for children), {kg, max, unit, conc, form, route, freq, tail, min} (per kg, capped at max), {age:[[upTo, text]]} or {wt:[[upTo, text]]} bands ('' = not at that age or weight), {same:true} or {text}. FOR maps every presentation (names must match exactly; a test checks) to drug ids; '*' marks first line, added automatically when #rx-auto is ticked unless flags() finds an allergy mention, fever (NSAIDs: dengue) or pregnancy. CHILD_FIRST overrides first line for children. Child = under 12 years, or under 18 and under 40 kg (#rx-weight). window.edRxLines() feeds PLAN under "Medications:"; edRx.dump/load sync ticks; edRxClear() runs from Clear encounter. The doses and choices need clinical review against the current BNF/BNFc.

Version 70: meds.js SYMPTOMS lists [title, regex on the typed presenting complaints (#pcs inputs), regex on symptom names marked present (or null), drug ids with '*' = first line]. groups() builds the presentation group, then one group per match, then drugs added by hand; a drug appears once, in the first group that offers it. Keep antibiotics unstarred in SYMPTOMS. Watch for regex overlaps (heartburn vs burn, throat tightness vs sore throat).

Version 71's quick triage (triage.js) was withdrawn in version 72 at Dr Levene's request; do not bring it back unless he asks.
