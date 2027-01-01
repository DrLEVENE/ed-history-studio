import pandas as pd,numpy as np,ast,torch,torch.nn as nn,torch.nn.functional as F,time,sys,os
torch.set_num_threads(2);D='data/';db=pd.read_csv(D+'ptbxl_database.csv');S=pd.read_csv(D+'scp_statements.csv',index_col=0)
C=db.scp_codes.apply(ast.literal_eval);sup=S[S.diagnostic==1].diagnostic_class.to_dict()
ISCH={'ISC_','ISCAL','ISCAS','ISCLA','ISCIN','ISCIL','ISCAN','STD_','ANEUR'};
def lab(c):
    k=set(c);sc={sup[x] for x in k if x in sup and c[x]>0}
    return [bool(k&{'AFIB','AFLT'}),'PACE' in k,'CLBBB' in k,'CRBBB' in k,'MI' in sc,bool(k&ISCH),bool(k&{'LVH'}) ,not('NORM' in k and not (sc-{'NORM'}) and not (k&{'AFIB','AFLT','PACE'}))]
N=['AF','PACE','LBBB','RBBB','MI','ISCH','LVH','ABN'];Y=np.array([lab(c) for c in C],np.float32)
if not os.path.exists('sig.npy'): np.save('sig.npy',np.stack([np.fromfile(D+f+'.dat','<i2').reshape(1000,12) for f in db.filename_lr]))
fold=db.strat_fold.values
LI=['I','II','III','aVR','aVL','aVF','V1','V2','V3','V4','V5','V6'];ROW=[[0,3,6,9],[1,4,7,10],[2,5,8,11]]
def page(x):  # B,1000,12 mV -> rows B,4,1000 as printed
    o=torch.zeros(x.shape[0],4,1000)
    for r in range(3):
        for c in range(4): o[:,r,c*250:c*250+250]=x[:,c*250:c*250+250,ROW[r][c]]
    o[:,3]=x[:,:,1];return o
def norm(o): # each lead segment centred on its median; rhythm strip too
    o=o.clone();s=o[:,:3].reshape(-1,3,4,250);s=s-s.median(-1,keepdim=True)[0];o[:,:3]=s.reshape(-1,3,1000);o[:,3]-=o[:,3].median(-1,keepdim=True)[0];return o.clamp(-3,3)
def aug(o):
    B=len(o);t=torch.linspace(-1,1,1000)[None,None].expand(B,4,-1);g=t*(1+.05*torch.randn(B,1,1)).clamp(.88,1.12)+.03*torch.randn(B,4,1)+.01*torch.randn(B,4,1)*torch.sin(3*t)
    i=((g+1)/2*999);lo=i.floor().clamp(0,998).long();f=(i-lo).clamp(0,1);o=o.gather(2,lo)*(1-f)+o.gather(2,lo+1)*f
    o=o*(1+.13*torch.randn(B,1,1)+.05*torch.randn(B,4,1)).clamp(.5,1.6)
    m=torch.rand(B,1,1)<.5;k=(.55+.45*torch.rand(B,1,1));big=o.abs()>.5;o=torch.where(m&big,torch.sign(o)*(.5+(o.abs()-.5)*k),o)
    o=o+torch.randn(B,4,1000)*(.03*torch.rand(B,1,1))+.06*torch.randn(B,4,1)*torch.sin(t*6*torch.rand(B,4,1)+6*torch.rand(B,4,1))
    for _ in range(3):
        a=torch.randint(0,950,(B,4));L=torch.randint(0,45,(B,4));x=torch.arange(1000)[None,None];w=(x>=a[...,None])&(x<(a+L)[...,None])&(torch.rand(B,4,1)<.3);o=torch.where(w,o.gather(2,a[...,None]).expand(-1,-1,1000),o)
    sp=torch.rand(B,4,1000)<.0015*(torch.rand(B,1,1)<.3);o=o+sp*torch.randn(B,4,1000)*1.
    return o
class Rs(nn.Module):
    def __init__(s,a,b,st,k=7): super().__init__();s.c1=nn.Conv1d(a,b,k,st,k//2,bias=False);s.b1=nn.BatchNorm1d(b);s.c2=nn.Conv1d(b,b,k,1,k//2,bias=False);s.b2=nn.BatchNorm1d(b);s.p=nn.Sequential(nn.Conv1d(a,b,1,st,bias=False),nn.BatchNorm1d(b))
    def forward(s,x): return F.relu(s.b2(s.c2(F.relu(s.b1(s.c1(x)))))+s.p(x))
class Net(nn.Module):
    def __init__(s):
        super().__init__();s.a=nn.Sequential(Rs(12,48,1),Rs(48,64,2),Rs(64,96,2),Rs(96,128,2));s.b=nn.Sequential(Rs(4,24,2,9),Rs(24,32,2,9),Rs(32,48,2,9),Rs(48,64,2,9),Rs(64,64,2,9));s.o=nn.Sequential(nn.Dropout(.35),nn.Linear(2*128+2*64,64),nn.ReLU(),nn.Dropout(.2),nn.Linear(64,8))
    def forward(s,o):
        L=torch.cat([o[:,r:r+1,c*250:c*250+250] for c in range(4) for r in range(3)],1);a=s.a(L);b=s.b(o);return s.o(torch.cat([a.mean(2),a.amax(2),b.mean(2),b.amax(2)],1))
if __name__=='__main__':
    from sklearn.metrics import roc_auc_score
    X=torch.from_numpy(np.load('sig.npy'));yt=torch.from_numpy(Y);tr=np.where(fold<=8)[0];va=np.where(fold==9)[0];print(dict(zip(N,Y.sum(0).astype(int))),'train',len(tr))
    net=Net();print('params',sum(p.numel() for p in net.parameters()));T=float(sys.argv[1]);E=int(sys.argv[2]);bs=64;spe=len(tr)//bs;opt=torch.optim.AdamW(net.parameters(),2e-3,weight_decay=.03);sch=torch.optim.lr_scheduler.OneCycleLR(opt,4e-3,total_steps=E*spe+1,pct_start=.2);ep=0;t0=time.time()
    if os.path.exists('cls.pt'): k=torch.load('cls.pt');net.load_state_dict(k['n']);opt.load_state_dict(k['o']);sch.load_state_dict(k['s']);ep=k['e']
    def pred(idx,f=lambda o:o):
        net.eval()
        with torch.no_grad(): return torch.cat([torch.sigmoid(net(norm(f(page(X[idx[j:j+256]].float()/1000))))) for j in range(0,len(idx),256)]).numpy()
    while ep<E and time.time()-t0<T:
        net.train();p=np.random.permutation(tr);l_=0
        for j in range(spe):
            i=p[j*bs:j*bs+bs];x=X[i].float()/1000
            if np.random.rand()<.7: x=torch.roll(x,int(np.random.randint(1000)),1)
            o=norm(aug(page(x)));y=yt[i]*.98+.01
            with torch.autocast('cpu',torch.bfloat16): z=net(o)
            l=F.binary_cross_entropy_with_logits(z.float(),y);opt.zero_grad();l.backward();opt.step();sch.step();l_+=l.item()
        ep+=1;q=pred(va);print(ep,round(l_/spe,4),' '.join(f'{n} {roc_auc_score(Y[va,k],q[:,k]):.3f}' for k,n in enumerate(N)),round((time.time()-t0)/60,1),flush=True)
        torch.save({'n':net.state_dict(),'o':opt.state_dict(),'s':sch.state_dict(),'e':ep},'cls.pt')
