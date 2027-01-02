"""Fit and test one advanced ECG pattern on local, specialist-labelled cases.

  python3 fit_local.py CASES_DIR app-check.csv PATTERN [patients.csv]

CASES_DIR     ecg-case-N.json files saved with "Save the measurements" in the app (numbers only).
app-check.csv export of the tally page. The "final" column is the consultant's answer.
PATTERN       wellens, dewinter, sgarbossa, hyper, brugada, hyperk, hypok, peric, rhs or aneur
patients.csv  optional "case,patient" list, kept by you, so that two ECGs of one person are never split between training and test.

It compares the app's fixed rules with a small logistic model on the same cases, by 5-fold cross-validation grouped by patient.
It refuses to report with fewer than 30 cases with and 30 without the pattern. It never changes the app: a person decides that."""
import csv, glob, json, math, os, sys
import numpy as np
LEADS = 'I II III aVR aVL aVF V1 V2 V3 V4 V5 V6'.split(); F = 'r sw q jlo st60 curve t tHalf tr u'.split()
def row(d):
    v = [d.get(k) for k in ('rate', 'pr', 'qrs', 'qt', 'axis')]
    for l in LEADS:
        o = d['leads'].get(l) or {}; v += [o.get(f) for f in F]
    return [np.nan if x is None else float(x) for x in v]
def wilson(a, n):
    if not n: return (float('nan'),) * 2
    z, p = 1.96, a / n; d = 1 + z * z / n; c = p + z * z / 2 / n; s = z * math.sqrt(p * (1 - p) / n + z * z / 4 / n / n); return (c - s) / d, (c + s) / d
def fit(X, y, l2=3.0, it=400, lr=.3):
    w = np.zeros(X.shape[1] + 1); A = np.c_[np.ones(len(X)), X]; W = np.where(y == 1, .5 / max(1, y.sum()), .5 / max(1, (1 - y).sum()))
    for _ in range(it):
        p = 1 / (1 + np.exp(-A @ w)); g = A.T @ (W * (p - y)) + l2 / len(X) * np.r_[0, w[1:]]; w -= lr * g
    return w
def report(name, hit, y):
    P, N = int(y.sum()), int((1 - y).sum()); tp, fp = int((hit & (y == 1)).sum()), int((hit & (y == 0)).sum()); se, sp = tp / P, 1 - fp / N; ci = lambda t: '%.0f to %.0f%%' % (t[0] * 100, t[1] * 100)
    print(f'{name}: sensitivity {se:.0%} ({ci(wilson(tp, P))}), specificity {sp:.0%} ({ci(wilson(N - fp, N))}), balanced accuracy {(se + sp) / 2:.0%}, precision {tp / max(1, tp + fp):.0%}, F1 {2 * tp / max(1, 2 * tp + fp + P - tp):.2f}')
def main(folder, tally, pat, patients=None):
    final = {int(r['case']): r['final'].split() for r in csv.DictReader(open(tally)) if r['type'] == 'adv' and r['final_complete'] == '1' and r['under18'] == '0'}
    who = {int(r['case']): r['patient'] for r in csv.DictReader(open(patients))} if patients else {}
    D = [json.load(open(f)) for f in sorted(glob.glob(os.path.join(folder, 'ecg-case-*.json')))]; D = [d for d in D if d['case'] in final]
    y = np.array([pat in final[d['case']] for d in D], int); print(f'{pat}: {int(y.sum())} with, {int(len(y) - y.sum())} without')
    if y.sum() < 30 or len(y) - y.sum() < 30: sys.exit('Too few cases to say anything. Collect at least 30 with the pattern and 30 without, including look-alikes.')
    grey = np.array([d['app'][pat] == 'grey' for d in D]); print(f'The app could not judge {int(grey.sum())} of {len(D)}. They count as not flagged.')
    X = np.array([row(d) for d in D]); g = [who.get(d['case'], d['case']) for d in D]; u = sorted(set(g), key=str); np.random.default_rng(1).shuffle(u); fold = {p: i % 5 for i, p in enumerate(u)}; k = np.array([fold[p] for p in g]); out = np.zeros(len(y), bool)
    for f in range(5):
        tr, te = k != f, k == f; m = np.nan_to_num(np.nanmedian(X[tr], 0)); Z = np.where(np.isnan(X), m, X); mu, sd = Z[tr].mean(0), Z[tr].std(0) + 1e-6; Z = np.clip((Z - mu) / sd, -4, 4); w = fit(Z[tr], y[tr]); out[te] = (np.c_[np.ones(te.sum()), Z[te]] @ w) > 0
    report('App rules', np.array([d['app'][pat] in ('red', 'amber') for d in D]), y); report('Logistic model (cross-validated)', out, y)
    print('Compare both with the clinician column of the tally page before changing anything in the app.')
if __name__ == '__main__': 
    if len(sys.argv) < 4: sys.exit(__doc__)
    main(*sys.argv[1:5])
