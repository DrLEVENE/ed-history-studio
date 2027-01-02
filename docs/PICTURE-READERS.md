# Picture readers: audit, design, data, retraining and deployment

Status words used here and in the app:
- **Tested**: code checks pass, and accuracy was measured on people the network never saw (`vendor/validation.json`, shown on `validation.html`).
- **Experimental**: works, shown to the clinician as a second look, not clinically validated. Every picture finding is in this group.
- **Awaiting a model**: no network covers it. The clinician fills in a checklist, and the app says there is no automatic reading.
- **Awaiting clinical validation**: everything. Nothing has been tested on patients in Jamaica.

## 1. Audit of version 84
| Found | Effect | Changed to |
|---|---|---|
| One class for every infarct, old or new, learned from one German set | Infarct pattern caught in 53% (balanced accuracy 70.5%) | Separate anterior, inferior, lateral and posterior labels; larger network |
| Training data had few rare rhythms (73 flutter, 51 SVT, 30 high-grade block) | SVT, flutter and block could not be offered | Added 43,868 patients from the Chapman-Shaoxing-Ningbo set |
| The network was trained on clean signals with made-up errors, then used on photos | Infarct AUROC fell from 0.89 (clean) to 0.83 (photo) | Fine-tuned on photos of training patients, read by the app's own code |
| 25 mm/s and 10 mm/mV were assumed | Wrong millimetres on a non-standard sheet | Calibration pulse height and printed rate are checked; otherwise the clinician confirms |
| PR, QRS, QT and axis were not measured | Only the printed numbers could be used | Estimated from the tracing, kept in a separate column |
| The tracing flags went straight into the form | No way to reject or review together | Accept, Reject, then Add to the note |
| Networks sat in the page cache, which is wiped at every update | About 18 MB downloaded again after each update | Separate cache that holds no patient data |
| X-ray section recorded the film only | No reading or report | Five regions with checklists; tested network for the chest |

## 2. Files
- `viewer.js` picture viewer, callipers, take / upload / paste. `dicom.js` uncompressed DICOM. 
- ECG: `ecgread.js` (print), `ecgtrace.js` (tracing to signal, five sheet layouts), `ecgmorph.js` (shape of every lead), `ecgpatterns.js` (ten advanced patterns), `ecgadv.js` (their screen), `ecgai.js` (findings, report), `ecg.js` (form). Limits of normal: `vendor/ecg/norms.json`. Settings: `vendor/ecg/model.json`.
- X-ray: `xray.js` (number, date, films), `xrread.js` (regions, report), `cxrai.js` (chest network). Settings: `vendor/cxr/model.json`.
- `validation.html` accuracy page. `review.html` tally of clinician, app and final answer.

## 3. Rules built into the readers
- A finding is switched on only if its test has at least 30 cases and its balanced accuracy reaches the target (80% for ECG; 75% for chest films, on films and on simulated photos) on both the validation and the test patients. The scripts write the settings; do not edit cut-offs by hand.
- These are engineering targets, not clinical acceptance limits. A consultant should set those for each finding, with sensitivity first for time-critical ones.
- Two choices were made after seeing test results, so the figures may be slightly optimistic: the ECG cut-off rule was moved once towards sensitivity for urgent findings, and the chest reader was limited to heart size on PA films.
- No percentages of certainty are shown, because the networks' scores have not been calibrated for patients here.
- A part left blank is reported as not assessed, never as normal.
- Under 18: most ECG patterns and the whole chest network are off.
- No treatment, discharge decision or diagnosis is started by a picture.

## 4. Data and licences
| Resource | Used for | Licence or access |
|---|---|---|
| PTB-XL 1.0.3, PTB-XL+ 1.0.1 | ECG training and testing, interval measurements | CC BY 4.0 |
| Chapman-Shaoxing-Ningbo 1.0.0 | ECG training and testing | CC BY 4.0 |
| Brugada-HUCA 2.0.0 | Testing the Brugada type 1 detector (34 people with the pattern on this ECG, 329 without) | CC BY-SA 4.0. Used for testing only; nothing from it ships in the app |
| NIH ChestX-ray14 | Retraining the last block (training list), testing (official test list) | No restriction on use; credit the NIH Clinical Center and cite Wang et al., CVPR 2017 |
| torchxrayvision PadChest weights | Starting point of the chest network | Code and weights Apache 2.0. PadChest films have their own research use terms. **Check this with the hospital before any use beyond evaluation.** |
| PhysioNet Challenge 2024, MIT-BIH | Not used | 2024 set is made from PTB-XL, so it would leak; MIT-BIH has two leads and 47 people |
| CheXpert and MIMIC-CXR films, VinDr-CXR, VinDr-SpineXR | Not downloaded | Need a signed agreement in your own name |
| NIH expert labels (Google) | Not used | Needs a form; would give radiologist labels for the same films and a better test |
| CSXA cervical atlas | Not used | Degenerative alignment, not trauma; licence of the copy found is not stated |
| Abdomen, skull | None found | No openly licensed set with film-level labels was found |

In the Ningbo part, atrial flutter is labelled in 7,597 people and atrial fibrillation in none, so those two labels are joined as "fibrillation or flutter". Flutter on its own uses PTB-XL and the original Chapman part only.

Chest results in short: three published networks did poorly on NIH films. Retraining the last block helped, but only heart size on PA films passed. An 8-bit version of the file was tried and failed its test (9% caught instead of 89%), so 16-bit weights ship. Always test the exact file that ships: `tools/cxr/shipped.py`.

## 5. Retraining
`tools/colab/retrain.ipynb` runs everything; or run the scripts in `tools/ecg-training` and `tools/cxr` in the order given there. Training never happens in the browser, and the tally page does not train anything.

To add local cases later you need: hospital approval, consent or a waiver, identifiers removed from file details and from the picture itself, a confirmed answer from a cardiologist or radiologist, and a split by patient. Keep those files outside this public repository.

**Roll back:** in `vendor/ecg/model.json` set `pattern` back to the older file together with that version's settings (`git log -- vendor/ecg/model.json` shows older settings), then publish. Old network files are kept.

## 6. Deployment
GitHub Pages serves the repository as it is; pushing to `main` publishes it and runs the tests. Change the version in `index.html` and `CACHE` in `sw.js` each time. Give a new network a new file name.

## 7. If a server is ever wanted
Not needed now: everything runs on the phone. A larger network would need a server inside the hospital network, run by the Ministry or hospital IT, with staff sign-in, encryption, no storage of pictures, an access log without patient details, and written approval under the Data Protection Act. The app would keep working without it.

## 8. Advanced ECG patterns (version 86)
**Why version 85 could not do it.** It measured only the ST level per lead, in one sheet layout, and its network had 30 labels, none of them these ten. The list on the page was a reminder to look, not an analysis.

**How it works now.** The pen trace is followed as before. `ecgmorph.js` averages the beats and measures P, PR segment, Q, R, S, J point, ST level, slope and curve, T height, width, symmetry and area, U wave and QT in each lead. `ecgpatterns.js` tests published criteria on those numbers and lists each one as met, not met or unknown. T wave size and width are compared with normal ECGs of the same sex and lead, measured through the same photos. The pattern network supplies only the setting (LBBB, pacing, LVH and so on). No score or certainty is shown. A lead that was not followed is left out, and a pattern that needs it is "could not be judged", never normal.

**Labels that exist.** No open set we could reach labels Wellens, De Winter, Sgarbossa or hyperacute T waves. Real labels were found for Brugada type 1 (34 people), ventricular aneurysm ST change (104, PTB-XL) and abnormal U waves (136, Chapman-Ningbo). A handful of reports mention right heart strain, pericarditis or potassium: too few to use.

**So eight patterns were tested on engineered examples.** Real ECGs of unseen people had their ST segments and T waves reshaped to the published description (`engineer.py`), then were drawn as photos and read by the app. The detector uses the same descriptions, so this proves that reading and measuring work from photo to result. It does **not** show how many real patients would be found. Expect worse.

**Results.** Rules were set on PTB-XL fold 9 and a separate part of the real labelled sets, then tested on other people. False alarms were counted on 1815 real ECGs of unseen people through simulated photos. Of 216 normal ECGs, 8.8% had at least one of the ten flagged (1.9% in red). Of all 1815, 30.7% had at least one. Some of these may be true cases nobody labelled.

| Pattern | Cases | Sensitivity (95% CI) | Specificity (95% CI) | Balanced accuracy | 80% target met |
|---|---|---|---|---|---|
| Wellens pattern | 60 engineered | 95% (86.3 to 98.3) | 93.4% (92.1 to 94.6) | 94.2% (91.4 to 97) | yes |
| De Winter pattern | 60 engineered | 96.7% (88.6 to 99.1) | 97.6% (96.7 to 98.2) | 97.1% (94.8 to 99.4) | yes |
| Modified Sgarbossa (LBBB or paced only) | 60 engineered | 73.3% (61 to 82.9) | 75.6% (67.3 to 82.3) | 74.5% (67.7 to 81.2) | **no** |
| Hyperacute T waves | 60 engineered | 90% (79.9 to 95.3) | 97.7% (96.8 to 98.3) | 93.8% (90 to 97.7) | yes |
| Hyperkalaemia pattern | 60 engineered | 95% (86.3 to 98.3) | 98.5% (97.9 to 99) | 96.8% (94 to 99.5) | yes |
| Hypokalaemia pattern | 60 engineered | 95% (86.3 to 98.3) | 88.5% (86.8 to 90) | 91.7% (88.9 to 94.6) | yes |
| Pericarditis pattern | 60 engineered | 78.3% (66.4 to 86.9) | 98.6% (97.9 to 99) | 88.5% (83.2 to 93.7) | yes |
| Right heart strain pattern | 60 engineered | 96.7% (88.6 to 99.1) | 90.9% (89.3 to 92.2) | 93.8% (91.4 to 96.1) | yes |
| Brugada type 1 pattern | 22 real patients | 59.1% (38.7 to 76.7) | 86.2% (80.6 to 90.3) | 72.6% (62.1 to 83.2) | **no** |
| Left ventricular aneurysm pattern | 70 real patients | 48.6% (37.2 to 60) | 93.7% (92.5 to 94.8) | 71.2% (65.3 to 77) | **no** |

Changes made after the test was first run: low potassium is red less often, which changes no figure in this table. The upside-down check and the axis check were added for safety and were not part of this test. The ST level used for the simple ST flags was chosen on folds 9 and 10 together, to keep the accuracy of version 85.

Look-alikes, layouts, confidence intervals, error rates and how often a pattern could not be judged are on `validation.html`. Every detector stays in **research mode**: suggestions only, can be switched off, nothing confirmed by the app.

**Private check on 15 real May Pen printouts.** 14 were read. One, a photo of a monitor, was refused because the measured axis did not fit the printed one. Seven had at least one of the ten flagged, low potassium most often (5). There is no confirmed answer for them, so this is not an accuracy figure, but it suggests more flags in a real emergency department than in the test.

**Photos.** Tilted, bent and sideways pages give the same answer in tests. An upside-down page is recognised by the order of the waves and turned (94% recognised; 1.2% of upright pages suspected, at rates under 100). Blurred or cropped pages are refused.

**Not done.** A trained network for the ten patterns: there are no labels to train it on. ECGs under 18. Right-sided and posterior leads.

### Collecting labelled local cases
1. Get hospital approval first.
2. In the app, open "Clinical details and settings", type a tally case number and tap "Save the measurements". The file holds numbers only.
3. On `review.html` choose "Advanced ECG patterns" and tick what you saw, what the app flagged and, later, the consultant's answer.
4. With at least 30 cases with and 30 without a pattern, including look-alikes: `python3 tools/ecg-training/patterns/fit_local.py CASES_DIR app-check.csv hyperk`. It compares the app's rules with a small trained model, never splitting one person between training and test. It changes nothing in the app.

### Repeating the test
Scripts are in `tools/ecg-training/patterns`, run from a data folder in this order: `engineer.py`, `page3.py`, `digall3.js`, `probs.py`, `norms_photo.js`, `ev.js 9 photo` (tuning), then once `adv_results.js` and `layouts.js`, then `tools/build-validation.py`.
