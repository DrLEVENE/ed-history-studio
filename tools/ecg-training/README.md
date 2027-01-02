# ECG tracing reader: how the two small networks were made
Data: PTB-XL 1.0.3 (Wagner P. et al., Scientific Data 2020; PhysioNet), CC BY 4.0. No patient photos from the hospital were used for training.
1. `gen.py` draws simulated photo patches from folds 1-8; `seg.py` trains the trace finder (114k weights).
2. `cls.py` trains the pattern network on folds 1-8 in the printed 3x4 + rhythm layout, with digitising errors added (634k weights).
3. `page.py` draws whole simulated photos of fold 9 and 10 patients; `digall.js` digitises them with `ecgtrace.js`; `evalp.py` and `cut.py` set cut-offs on fold 9 and report fold 10.
Labels: AF = AFIB/AFLT; MI = any infarct class, mostly old; ISCH = ischaemic ST/T codes. Acute STEMI is not labelled separately in PTB-XL.

## Version 2 (app version 85)
Order: `chap.py` (convert the Chapman-Shaoxing-Ningbo set), `lab2.py` (labels, patient split), `cls2.py` (30 findings, PR, QRS, QT, axis), `mkpages.py` + `page2.py` + `digall2.js` (simulated photos read by the app's own code), `tune.py` (fine-tune on photos of training patients), `report.py` (cut-offs on validation patients, results on test patients), `export.py`. Then `../build-validation.py` writes the app's settings and the accuracy page data. `evalp.py`, `cut.py`, `page.py` and `digall.js` are version 1. See `docs/PICTURE-READERS.md`.

## Ten advanced patterns (app version 86)
See `patterns/` and docs/PICTURE-READERS.md, part 8. `fit_local.py` is for labelled local cases.
