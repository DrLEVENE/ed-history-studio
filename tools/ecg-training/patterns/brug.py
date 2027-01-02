# Brugada-HUCA 2.0.0 (363 people, 100 Hz, 12 s) -> first 10 s, int16 uV, lead order as elsewhere.
import urllib.request,numpy as np,csv,concurrent.futures as cf,os
B='https://physionet-open.s3.amazonaws.com/brugada-huca/2.0.0/';M=list(csv.DictReader(open('brug/metadata.csv')));L=['I','II','III','AVR','AVL','AVF','V1','V2','V3','V4','V5','V6']
def one(r):
    i=r['patient_id'];h=urllib.request.urlopen(B+f'files/{i}/{i}.hea').read().decode().split('\n');d=urllib.request.urlopen(B+f'files/{i}/{i}.dat').read();open(f'brug/{i}.hea','w').write('\n'.join(h));open(f'brug/{i}.dat','wb').write(d)
with cf.ThreadPoolExecutor(12) as e: list(e.map(one,M))
import wfdb
X=[];Q=[]
for r in M:
    s=wfdb.rdrecord('brug/'+r['patient_id']);n=[a.upper() for a in s.sig_name];x=np.nan_to_num(s.p_signal[:1000,[n.index(l) for l in L]]);X.append((x*1000).clip(-32000,32000).astype(np.int16));Q.append([r['patient_id'],r['any_basal_pattern'],r['basal_pattern'],r['brugada']])
np.save('brug/x.npy',np.stack(X));csv.writer(open('brug/m.csv','w')).writerows(Q);print(len(X),s.fs,s.units,np.abs(np.stack(X)).max())
