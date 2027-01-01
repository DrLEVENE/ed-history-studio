import json,numpy as np,torch,sys,os
from sklearn.metrics import roc_auc_score,roc_curve
from cls import Net,norm,page,Y,fold,N
torch.set_num_threads(1)
D={}
for s in 'ab':
    if os.path.exists(f'pg{s}.json'): D|=json.load(open(f'pg{s}.json'))
ids=np.array([int(k) for k in D]);ok=np.array([D[str(i)] is not None for i in ids]);net=Net();net.load_state_dict(torch.load('cls.pt')['n']);net.eval()
def P(o):
    with torch.no_grad(): return torch.sigmoid(net(norm(o))).numpy()
S=np.load('sig.npy',mmap_mode='r');R=torch.tensor(np.stack([np.array(D[str(i)]['rows'],np.float32)/1000 for i in ids[ok]]));I=ids[ok];cl=page(torch.from_numpy(np.stack([S[i] for i in I]).astype(np.float32)/1000));pp,pc=P(R),P(cl)
np.savez('ev.npz',I=I,pp=pp,pc=pc);print('pages',len(ids),'not traced',(~ok).sum(),{f:int((fold[I]==f).sum()) for f in (9,10)})
for f in (9,10):
    m=fold[I]==f
    if m.sum()<50: continue
    print('fold',f);
    for k,n in enumerate(N):
        y=Y[I[m],k]
        if 2<y.sum()<len(y)-2: print(f'  {n:5s} pos {int(y.sum()):4d}  from photo {roc_auc_score(y,pp[m,k]):.3f}   from clean signal {roc_auc_score(y,pc[m,k]):.3f}')
