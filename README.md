# ED History Studio

A bedside tool for drafting emergency department histories and examination notes. Everything runs in the browser: no patient entries are stored or sent anywhere.

Live site: https://drlevene.github.io/ed-history-studio/

- Works offline after the first visit, and can be added to a phone's home screen.
- "Check wording" suggests spelling, grammar and wording fixes for the HPC using [Harper](https://github.com/Automattic/harper) (Apache-2.0), which runs on the device. The note is never sent anywhere.
- "Read obs from a photo" reads a photo or screenshot of triage observations with [Tesseract.js](https://github.com/naptha/tesseract.js) (Apache-2.0), on the device. The photo is never uploaded or saved, and every value is checked by the clinician before it fills the form.
- The Investigations card reads blood results from a photo, a pasted screenshot or pasted text, on the device, and flags results outside the range.
- ECG photos: reads the printed numbers and takes a second look at the tracing with small networks that run on the device. Advanced ECG Pattern Analysis measures each lead and checks ten patterns against their published criteria (research mode, tested mostly on engineered examples). X-rays: five checklists, and a heart-size check on adult PA chest films. Experimental, not clinically validated: results are in `validation.html`, details in `docs/PICTURE-READERS.md`.
- Diagnosis support ranks the three most likely diagnoses for the presentation, plus must-not-miss diagnoses, from rules on the device (`dx.js`) using the findings recorded. No AI is used and nothing is sent. Only diagnoses the doctor ticks go into the note.
- The Scores card has 11 published scores (NEWS2, qSOFA, GCS, HEART, Wells PE, PERC, Wells DVT, CURB-65, McIsaac, Glasgow-Blatchford, 4AT). The definitions are in `scores.js`, each with its source.
- My drug list (`meds.js`): common medicines for private practice in Jamaica, with adult and paediatric doses. Drugs for the presentation are offered in the Plan card; first-line ones go into the plan automatically, child doses are worked out from the weight, and allergy, pregnancy and dengue flags stop automatic adding. Check every order before signing.
- No build step. Edit `app.js` (content and behaviour), `scores.js` (scores), `photo.js` (photo reading), `labs.js` (lab results), `dx.js` (diagnosis rules), `meds.js` (drug list) and `styles.css` (appearance).
- Automated checks: `npm install`, then `npm test`. They run on GitHub for every push.

See `HANDOFF.md` for the rules to preserve when editing and `CHANGELOG.md` for version history.

This tool documents the clinician's own entries. It does not assess severity. Drug doses come from the doctor's own drug list (`meds.js`) and must be checked by the prescriber; they are not validated by the tool.
