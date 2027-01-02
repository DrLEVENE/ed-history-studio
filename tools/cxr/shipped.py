# The file that ships (16-bit weights) is tested itself, on adult PA films of the official NIH test patients, with the cut-offs already fixed.
import numpy as np,pandas as pd,onnxruntime as ort,json,sys;sys.path.insert(0,'..')
from metrics import full
from run import prep,stretch,photo
o=ort.SessionOptions();o.intra_op_num_threads=2;s=ort.InferenceSession('ship.onnx',o);t=dict(np.load('test.npz'));D=pd.read_csv('Data_Entry_2017_v2020.csv').set_index('Image Index').loc[t['name']];m=(D['View Position'].values=='PA')&(D['Patient Age'].values>=18);I=np.where(m)[0];y=t['Y'][I,1];cut=json.load(open('cxr_model.json'))['cut']['Cardiomegaly'];R=json.load(open('cxr_results.json'));r=[x for x in R['rows'] if x['key']=='Cardiomegaly'][0];out={}
for k in ('film','photo'):
    p=np.array([s.run(None,{'x':prep(stretch(t['X'][i] if k=='film' else photo(t['X'][i],np.random.default_rng(i))))[None,None]})[0][0][1] for i in I]);out[k]=p;f=full(y,p,cut[0],r['prev']/100);print(k,f['sens'],f['spec'],f['bal'],f['auroc'],flush=True)
    if k=='film': r.update({a:f[a] for a in f})
    else: r['photo']=dict(sens=f['sens'],fpr=f['fpr'],bal=f['bal'],auroc=f['auroc'])
n=t['Y'][I].sum(1)==0;R['normal']=dict(n=int(n.sum()),possible=round(100*float((out['film'][n]>=cut[0]).mean()),1),strong=round(100*float((out['film'][n]>=cut[1]).mean()),1));print(R['normal']);json.dump(R,open('cxr_results.json','w'))
