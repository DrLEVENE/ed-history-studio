# Chapman-Shaoxing-Ningbo 12-lead ECGs (45,152 patients, 500 Hz) -> 100 Hz int16, plus labels from the headers. One record per patient.
import zipfile,numpy as np,io,re,json,csv
from scipy.io import loadmat
from scipy.signal import decimate
from multiprocessing import Pool
Z='chap/c.zip'
def one(names):
    z=zipfile.ZipFile(Z);o=[]
    for n in names:
        try:
            h=z.read(n+'.hea').decode();m=loadmat(io.BytesIO(z.read(n+'.mat')))['val'].astype(np.float32)
            L=[l.split()[-1] for l in h.split('\n')[1:13]];g=[float(re.match(r'([\d.]+)',l.split()[2]).group(1)) for l in h.split('\n')[1:13]]
            if m.shape!=(12,5000) or L!=['I','II','III','aVR','aVL','aVF','V1','V2','V3','V4','V5','V6']: continue
            m=m/np.array(g)[:,None]*1000
            if not np.isfinite(m).all() or (m.std(1)<5).sum()>2: continue
            x=decimate(m,5,axis=1,ftype='fir',zero_phase=True);dx=re.search(r'#Dx: *(.*)',h).group(1).strip();a=re.search(r'#Age: *(\S+)',h).group(1);s=re.search(r'#Sex: *(\S+)',h).group(1)
            o.append((n.split('/')[-1],np.clip(x.T,-32000,32000).astype(np.int16),dx,a,s))
        except Exception as e: pass
    return o
if __name__=='__main__':
    names=sorted(n[:-4] for n in zipfile.ZipFile(Z).namelist() if n.endswith('.mat'));print(len(names));ch=[names[i:i+200] for i in range(0,len(names),200)]
    X=[];M=[]
    with Pool(2) as p:
        for r in p.imap(one,ch):
            for a in r: X.append(a[1]);M.append((a[0],)+a[2:])
    np.save('chap/x.npy',np.stack(X));csv.writer(open('chap/m.csv','w')).writerows([('id','dx','age','sex')]+M);print(len(X))
