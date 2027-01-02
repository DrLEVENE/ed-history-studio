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
- ECG: `ecgread.js` (print), `ecgtrace.js` (tracing to signal), `ecgai.js` (findings, report), `ecg.js` (form). Settings: `vendor/ecg/model.json`.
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
