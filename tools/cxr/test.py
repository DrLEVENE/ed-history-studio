# The retrained chest network on validation films and, once, on the official NIH test patients: films as they are and as simulated phone photos.
import numpy as np,torch
from run import prep,stretch,photo
from tune import Head,low
torch.set_num_threads(2);h=Head();h.load_state_dict(torch.load('head.pt'));h.eval();out={};vf=torch.load('valfeat.pt')
with torch.no_grad():
    for k,f in zip(('film','photo'),vf): out['val_'+k]=torch.cat([h(f[j:j+64]) for j in range(0,len(f),64)]).numpy()
    X=np.load('test.npz')['X']
    for k in ('film','photo'):
        P=[]
        for j in range(0,len(X),32): P.append(h(low(torch.from_numpy(np.stack([prep(stretch(X[i] if k=='film' else photo(X[i],np.random.default_rng(i)))) for i in range(j,min(len(X),j+32))]))[:,None])).numpy())
        out['test_'+k]=np.concatenate(P);print(k,flush=True)
np.savez('out_ed.npz',**out)
