import numpy as np,torch,torch.nn as nn,torch.nn.functional as F,time,sys,os
from cls import page,norm,aug,Rs
from lab2 import Y,R,fold,K
torch.set_num_threads(2);NK=len(K)
class Net2(nn.Module):  # two branches: the 12 short lead segments (shape) and the whole 10 s page (rhythm); then findings and intervals
    def __init__(s):
        super().__init__();s.a=nn.Sequential(Rs(12,48,1),Rs(48,64,2),Rs(64,96,2),Rs(96,128,2),Rs(128,128,1,5));s.b=nn.Sequential(Rs(4,32,2,9),Rs(32,48,2,9),Rs(48,64,2,9),Rs(64,96,2,9),Rs(96,96,2,9));s.g=nn.GRU(96,48,batch_first=True,bidirectional=True)
        s.h=nn.Sequential(nn.Dropout(.3),nn.Linear(2*128+2*96,128),nn.ReLU(),nn.Dropout(.2));s.o=nn.Linear(128,NK);s.m=nn.Linear(128,5)
    def forward(s,o):
        L=torch.cat([o[:,r:r+1,c*250:c*250+250] for c in range(4) for r in range(3)],1);a=s.a(L);b=s.b(o);b,_=s.g(b.transpose(1,2));b=b.transpose(1,2);h=s.h(torch.cat([a.mean(2),a.amax(2),b.mean(2),b.amax(2)],1));return s.o(h),s.m(h)
BASE=torch.tensor([1.6,.96,3.95,.9,.3])
def loss(z,r,y,t,w):
    k=y>=0;l=(F.binary_cross_entropy_with_logits(z,y.clamp(min=0)*.98+.01,reduction='none',pos_weight=w)*k).sum()/k.sum()*3;q=torch.isfinite(t);return l+.6*(F.smooth_l1_loss(r+BASE,torch.nan_to_num(t),reduction='none',beta=.1)*q).sum()/q.sum().clamp(min=1)*1.
if __name__=='__main__':
    from sklearn.metrics import roc_auc_score
    X=torch.from_numpy(np.concatenate([np.load('sig.npy'),np.load('chap/x.npy')]));yt=torch.from_numpy(Y).float();rt=torch.from_numpy(R);tr=np.where(fold<=8)[0];va=np.where(fold==9)[0][::2];T=float(sys.argv[1]);E=int(sys.argv[2]);bs=64
    yp=(Y[tr]==1).sum(0);yn=(Y[tr]==0).sum(0);w=torch.tensor(np.clip((yn/np.maximum(yp,1))**.35,1,6),dtype=torch.float32)
    sw=1+np.clip(((Y[tr]==1)*np.clip(1200/np.maximum(yp,1),0,6)).max(1),0,6);sw=sw/sw.sum();spe=44000//bs
    net=Net2();print('params',sum(p.numel() for p in net.parameters()));opt=torch.optim.AdamW(net.parameters(),2e-3,weight_decay=.03);sch=torch.optim.lr_scheduler.OneCycleLR(opt,4e-3,total_steps=E*spe+1,pct_start=.2);ep=0;t0=time.time()
    if os.path.exists('cls2.pt'): k=torch.load('cls2.pt');net.load_state_dict(k['n']);opt.load_state_dict(k['o']);sch.load_state_dict(k['s']);ep=k['e']
    while ep<E and time.time()-t0<T:
        net.train();p=np.random.choice(tr,spe*bs,p=sw);l_=0
        for j in range(spe):
            i=p[j*bs:j*bs+bs];x=X[i].float()/1000
            if np.random.rand()<.5: x=torch.cat([x[:,(q:=int(np.random.randint(1000))):],x[:,:q]],1)
            with torch.autocast('cpu',torch.bfloat16): z,r=net(norm(aug(page(x))))
            l=loss(z.float(),r.float(),yt[i],rt[i],w);opt.zero_grad();l.backward();nn.utils.clip_grad_norm_(net.parameters(),2.);opt.step();sch.step();l_+=l.item()
        ep+=1;net.eval()
        with torch.no_grad(): o=[net(norm(page(X[va[j:j+256]].float()/1000))) for j in range(0,len(va),256)]
        q=torch.cat([a for a,_ in o]).numpy();r=(torch.cat([b for _,b in o])+BASE).numpy();A=[]
        for k,n in enumerate(K):
            m=Y[va,k]>=0;y=Y[va[m],k];A.append(f'{n} {roc_auc_score(y,q[m,k]):.2f}' if 1<y.sum()<len(y) else n+' -')
        e=np.abs(r-R[va]);print(ep,round(l_/spe,4),' '.join(A),'| med err PR %.0f QRS %.0f QT %.0f'%tuple(np.nanmedian(e[:,:3],0)*100),round((time.time()-t0)/60,1),'min',flush=True)
        torch.save({'n':net.state_dict(),'o':opt.state_dict(),'s':sch.state_dict(),'e':ep},'cls2.pt')
