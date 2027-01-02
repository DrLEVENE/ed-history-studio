# Films of NIH training-list patients (never the official test patients, nor the validation patients), run once through the fixed early part of the network.
import pyarrow.parquet as pq,numpy as np,io,torch,torchxrayvision as xrv,sys,time
from PIL import Image
from run import prep,stretch,photo
torch.set_num_threads(2);L=['Atelectasis','Cardiomegaly','Effusion','Infiltration','Mass','Nodule','Pneumonia','Pneumothorax','Consolidation','Edema','Emphysema','Fibrosis','Pleural_Thickening','Hernia'];SH=[int(a) for a in sys.argv[1].split(',')];N=int(sys.argv[2])
vp={n.split('_')[0] for n in np.load('val.npz')['name']};tl={x.strip().split('_')[0] for x in open('test_list.txt')};F=[];Y=[]
for i in SH:
    t=pq.read_table(f'train-{i:02d}.parquet',columns=['labels','filename'])
    for j,(a,b) in enumerate(zip(t['labels'].to_pylist(),t['filename'].to_pylist())):
        p=b.split('_')[0];assert p not in tl
        if p not in vp: F.append((i,j,b));Y.append([x in a.split('|') for x in L])
Y=np.array(Y);r=np.random.default_rng(11);w=.25+(Y*np.clip(1500/np.maximum(Y.sum(0),1),0,3)).max(1);pick=np.sort(r.choice(len(F),min(N,len(F)),replace=False,p=w/w.sum()));print(len(F),'available;',len(pick),dict(zip(L,Y[pick].sum(0))),flush=True)
m=torch.load('pc.pt',map_location='cpu',weights_only=False);net=xrv.models.DenseNet();net.load_state_dict(m.state_dict());net.eval();low=torch.nn.Sequential(*[l for n,l in net.features.named_children() if n not in('denseblock4','norm5')])
out=np.lib.format.open_memmap('feat.npy','w+',np.float16,(2*len(pick),512,7,7));t0=time.time();q=0;by={}
for k,p in enumerate(pick): by.setdefault(F[p][0],[]).append((k,F[p][1]))
with torch.no_grad():
    for sh,lst in by.items():
        im=pq.read_table(f'train-{sh:02d}.parquet',columns=['image'])['image']
        for a in range(0,len(lst),16):
            b=lst[a:a+16];x=[];ix=[]
            for k,j in b:
                g=np.array(Image.open(io.BytesIO(im[j].as_py()['bytes'])).convert('L'));rr=np.random.default_rng(k);x+= [prep(stretch(g)),prep(stretch(photo(g,rr)))];ix+=[2*k,2*k+1]
            out[ix]=low(torch.from_numpy(np.stack(x))[:,None]).numpy().astype(np.float16);q+=len(b)
            if q%1600==0: print(q,round((time.time()-t0)/60,1),'min',flush=True)
np.savez('feat_y.npz',Y=Y[pick],name=np.array([F[p][2] for p in pick]));print('done')
