# NIH ChestX-ray14: the official test patients (test) and a part of the training patients (val, for cut-offs). The networks used were
# trained on other hospitals' films (CheXpert, MIMIC-CXR, PadChest), never on NIH films, so every NIH film is new to them.
import pyarrow.parquet as pq,numpy as np,io,csv
from PIL import Image
L=['Atelectasis','Cardiomegaly','Effusion','Infiltration','Mass','Nodule','Pneumonia','Pneumothorax','Consolidation','Edema','Emphysema','Fibrosis','Pleural_Thickening','Hernia']
r=np.random.default_rng(3);tp={}
def load(s):
    F=[];Y=[];for_=[]
    for i in range(12):
        t=pq.read_table(f'{s}-{i:02d}.parquet',columns=['labels','filename']);
        for j,(a,b) in enumerate(zip(t['labels'].to_pylist(),t['filename'].to_pylist())): F.append((i,j,b));Y.append([x in a.split('|') for x in L])
    return F,np.array(Y)
names={}
Ft,Yt=load('test');pt={f[2].split('_')[0] for f in Ft};Fv,Yv=load('validation');ok=[i for i,f in enumerate(Fv) if f[2].split('_')[0] not in pt];print('val dropped for shared patient',len(Fv)-len(ok))
def choose(F,Y,idx,n,cap):
    idx=np.array(idx);p=set(r.choice(idx,n,replace=False).tolist())
    for k in range(14):
        pos=idx[Y[idx,k]];have=[i for i in pos if i in p];left=[i for i in pos if i not in p]
        if len(have)<cap and left: p|=set(r.choice(left,min(cap-len(have),len(left)),replace=False).tolist())
    return sorted(p)
for s,F,Y,idx,n,cap in (('val',Fv,Yv,ok,2000,120),('test',Ft,Yt,range(len(Ft)),4000,300)):
    p=choose(F,Y,idx,n,cap);src='validation' if s=='val' else 'test';X=np.zeros((len(p),320,320),np.uint8);by={}
    for q,i in enumerate(p): by.setdefault(F[i][0],[]).append((q,F[i][1]))
    for sh,lst in by.items():
        im=pq.read_table(f'{src}-{sh:02d}.parquet',columns=['image'])['image']
        for q,j in lst: X[q]=np.array(Image.open(io.BytesIO(im[j].as_py()['bytes'])).convert('L'))
    # which of the chosen films were in the random sample (prevalence as in the archive) is kept for predictive values
    np.savez_compressed(s+'.npz',X=X,Y=Y[p],name=np.array([F[i][2] for i in p]));print(s,len(p),dict(zip(L,Y[p].sum(0))),'none',(Y[p].sum(1)==0).sum(),'prevalence all',dict(zip(L,(Y[np.array(list(idx))].mean(0)*100).round(1))))
