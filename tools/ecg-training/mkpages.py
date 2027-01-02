# Which ECGs become simulated photos: all rare positives plus a random sample, from the validation and test patients only.
import numpy as np
from lab2 import Y,fold,src,K,age
r=np.random.default_rng(7);import json
import os
done=set().union(*[json.load(open(f)) for f in ('pga.json','pgb.json') if os.path.exists(f)]);out=[]
for f,n,cap in ((9,500,45),(10,700,70)):
    q=np.where(fold==f)[0];have=[int(i) for i in done if fold[int(i)]==f];pick=set(r.choice(q[src[q]==1],n,replace=False).tolist())
    for k in range(len(K)):
        pos=q[(Y[q,k]==1)];h=sum(1 for i in list(pick)+have if Y[i,k]==1);need=max(0,cap-h);left=[i for i in pos if i not in pick and i not in have];pick|=set(r.choice(left,min(need,len(left)),replace=False).tolist()) if need and left else set()
    new=sorted(pick-set(have));out+=new;print(f,'new',len(new),'total',len(new)+len(have),{K[k]:int((Y[new+have,k]==1).sum()) for k in range(len(K))})
np.random.default_rng(1).shuffle(out);np.savetxt('l2a.txt',out[::2],'%d');np.savetxt('l2b.txt',out[1::2],'%d')
# training patients, for teaching the network what digitising errors look like
q=np.where(fold<=8)[0];w=1+np.clip(((Y[q]==1)*np.clip(900/np.maximum((Y[q]==1).sum(0),1),0,5)).max(1),0,5);t=r.choice(q,3000,replace=False,p=w/w.sum());np.savetxt('t2a.txt',t[::2],'%d');np.savetxt('t2b.txt',t[1::2],'%d')
