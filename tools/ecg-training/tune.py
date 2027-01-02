# Fine-tunes the pattern network on photos of TRAINING patients as the app really digitises them, mixed with clean signals. Validation patients choose the best round.
import json,numpy as np,torch,time,sys,os
from cls import page,norm,aug
from cls2 import Net2,loss,BASE
from lab2 import Y,R,fold,K
from sklearn.metrics import roc_auc_score
torch.set_num_threads(2);T=json.load(open('pta.json'))|json.load(open('ptb.json'))|json.load(open('ptc.json'));tid=np.array([int(k) for k in T if T[k]]);assert (fold[tid]<=8).all();TR=torch.tensor(np.stack([np.array(T[str(i)]['rows'],np.float32)/1000 for i in tid]))
V={}
for f in ('pga','pgb','pna','pnb'):
    if os.path.exists(f+'.json'): V|=json.load(open(f+'.json'))
vid=np.array([int(k) for k in V if V[k] and fold[int(k)]==9]);VR=torch.tensor(np.stack([np.array(V[str(i)]['rows'],np.float32)/1000 for i in vid]))
X=torch.from_numpy(np.concatenate([np.load('sig.npy'),np.load('chap/x.npy')]));yt=torch.from_numpy(Y).float();rt=torch.from_numpy(R);tr=np.where(fold<=8)[0];yp=(Y[tr]==1).sum(0);yn=(Y[tr]==0).sum(0);w=torch.tensor(np.clip((yn/np.maximum(yp,1))**.35,1,6),dtype=torch.float32);sw=1+np.clip(((Y[tr]==1)*np.clip(1200/np.maximum(yp,1),0,6)).max(1),0,6);sw=sw/sw.sum()
net=Net2();net.load_state_dict(torch.load('cls2.pt',weights_only=False)['n']);E=int(sys.argv[1]) if len(sys.argv)>1 else 10;S=450;opt=torch.optim.AdamW(net.parameters(),3e-4,weight_decay=.03);sch=torch.optim.lr_scheduler.CosineAnnealingLR(opt,E*S);best=0
def score():
    net.eval()
    with torch.no_grad(): z,m=net(norm(VR))
    q=z.numpy();a=[roc_auc_score(Y[vid[g],k],q[g,k]) for k in range(len(K)) if 20<=(Y[vid,k]==1).sum() for g in [Y[vid,k]>=0]];e=np.nanmedian(np.abs((m+BASE).numpy()-R[vid])[:,:3],0)*100;return np.mean(a),e
print('before',score(),len(tid),'training photos',flush=True);r=np.random.default_rng(0)
ema={k:v.clone() for k,v in net.state_dict().items()}
for ep in range(E):
    net.train();t=time.time()
    for _ in range(S):
        a=r.integers(0,len(tid),26);b=r.choice(tr,38,p=sw);o=TR[a]*(1+.06*torch.randn(26,1,1));
        if r.random()<.5: o=o+.02*torch.randn_like(o)*torch.rand(26,1,1)
        x=torch.cat([norm(o),norm(aug(page(X[b].float()/1000)))]);i=np.r_[tid[a],b]
        with torch.autocast('cpu',torch.bfloat16): z,m=net(x)
        l=loss(z.float(),m.float(),yt[i],rt[i],w);opt.zero_grad();l.backward();torch.nn.utils.clip_grad_norm_(net.parameters(),2.);opt.step();sch.step()
    s,e=score();print(ep+1,round(s,4),e.round(1),round((time.time()-t)/60,1),'min',flush=True)
    if s>best: best=s;torch.save({'n':net.state_dict(),'score':s},'cls2t.pt')
