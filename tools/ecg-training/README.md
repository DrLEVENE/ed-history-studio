# ECG tracing reader: how the two small networks were made
Data: PTB-XL 1.0.3 (Wagner P. et al., Scientific Data 2020; PhysioNet), CC BY 4.0. No patient photos from the hospital were used for training.
1. `gen.py` draws simulated photo patches from folds 1-8; `seg.py` trains the trace finder (114k weights).
2. `cls.py` trains the pattern network on folds 1-8 in the printed 3x4 + rhythm layout, with digitising errors added (634k weights).
3. `page.py` draws whole simulated photos of fold 9 and 10 patients; `digall.js` digitises them with `ecgtrace.js`; `evalp.py` and `cut.py` set cut-offs on fold 9 and report fold 10.
Labels: AF = AFIB/AFLT; MI = any infarct class, mostly old; ISCH = ischaemic ST/T codes. Acute STEMI is not labelled separately in PTB-XL.
