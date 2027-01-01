import numpy as np,json
from cls import Y,fold,N
e=np.load('ev.npz');I,p=e['I'],e['pp'];v=fold[I]==9;t=fold[I]==10;out={}
key=['af','paced','lbbb','rbbb','mi','isch','lvh','abn']
for k,n in enumerate(N):
    y=Y[I,k]>0;neg=np.sort(p[v&~y,k]);lo=max(.12,np.quantile(neg,.90));hi=max(lo+.1,np.quantile(neg,.975)) if n!='ABN' else .9
    if n in('LBBB','RBBB','PACE'): lo=max(lo,.2);hi=max(hi,.5)
    out[key[k]]=[round(float(lo),2),round(float(hi),2)]
    f=lambda c:(f'sens {(p[t&y,k]>=c).mean():.2f} spec {(p[t&~y,k]<c).mean():.2f}')
    print(f'{n:5s} test pos {(t&y).sum():4d} neg {(t&~y).sum():4d} | possible>={lo:.2f} {f(lo)} | flag>={hi:.2f} {f(hi)}')
print(json.dumps(out))
# truly normal ECGs: how many get any flag
nm=t&(Y[I,7]==0);K=range(7);print('normal ECGs',nm.sum(),'any strong',np.mean([any(p[i,k]>=out[key[k]][1] for k in K) for i in np.where(nm)[0]]).round(3),'any possible+',np.mean([any(p[i,k]>=out[key[k]][0] for k in K) for i in np.where(nm)[0]]).round(3))
