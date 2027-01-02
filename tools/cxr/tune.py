# Retrains the last block of the PadChest network on NIH training-list patients (films and simulated photos). Validation patients pick the best round.
import numpy as np,torch,torchxrayvision as xrv,copy,sys,time
from run import prep,stretch,photo
from sklearn.metrics import roc_auc_score
torch.set_num_threads(2);torch.manual_seed(0);L=['Atelectasis','Cardiomegaly','Effusion','Infiltration','Mass','Nodule','Pneumonia','Pneumothorax','Consolidation','Edema','Emphysema','Fibrosis','Pleural_Thickening','Hernia']
m=torch.load('pc.pt',map_location='cpu',weights_only=False);net=xrv.models.DenseNet();net.load_state_dict(m.state_dict());low=torch.nn.Sequential(*[l for n,l in net.features.named_children() if n not in('denseblock4','norm5')]).eval()
class Head(torch.nn.Module):
    def __init__(s):
        super().__init__();s.b=copy.deepcopy(net.features.denseblock4);s.n=copy.deepcopy(net.features.norm5);s.c=torch.nn.Linear(1024,14);P=xrv.datasets.default_pathologies;s.c.weight.data=net.classifier.weight.data[[P.index(l) for l in L]].clone();s.c.bias.data=net.classifier.bias.data[[P.index(l) for l in L]].clone()
    def maps(s,x): return torch.relu(s.n(s.b(x)))
    def forward(s,x): return s.c(torch.nn.functional.dropout(s.maps(x).mean((2,3)),.3,s.training))
def feats(X,kind):
    o=[]
    with torch.no_grad():
        for j in range(0,len(X),32): o.append(low(torch.from_numpy(np.stack([prep(stretch(X[i] if kind=='film' else photo(X[i],np.random.default_rng(i)))) for i in range(j,min(len(X),j+32))]))[:,None]))
    return torch.cat(o)
def auc(y,p): return np.array([roc_auc_score(y[:,k],p[:,k]) for k in range(14)])
if __name__=='__main__':
    V=np.load('val.npz');y=V['Y'];f,g=torch.load('valfeat.pt');F=np.load('feat.npy',mmap_mode='r');T=torch.from_numpy(np.load('feat_y.npz')['Y'].astype(np.float32));n=len(T);h=Head();E=int(sys.argv[1]);bs=64;S=n//bs
    def pr(x):
        h.eval()
        with torch.no_grad(),torch.autocast('cpu',torch.bfloat16): return torch.cat([h(x[j:j+128]).float() for j in range(0,len(x),128)]).numpy()
    print('start',auc(y,pr(f)).round(3),flush=True);pw=((n-T.sum(0))/T.sum(0)).pow(.4).clamp(1,6);opt=torch.optim.AdamW(h.parameters(),2e-4,weight_decay=.05);sch=torch.optim.lr_scheduler.OneCycleLR(opt,[1.2e-3],total_steps=E*S+1,pct_start=.2);best=0;ema=copy.deepcopy(h)
    for e in range(E):
        t=time.time();h.train();h.b.eval() if False else None;p=np.random.permutation(n)
        for j in range(S):
            i=np.sort(p[j*bs:j*bs+bs]);x=torch.from_numpy(F[2*i+np.random.randint(0,2,bs)].astype(np.float32));l_=T[i]
            if np.random.rand()<.5: x=x.flip(3) if np.random.rand()<.3 else x
            lam=float(np.random.beta(.3,.3));q=torch.randperm(bs);x=lam*x+(1-lam)*x[q];l_=lam*l_+(1-lam)*l_[q]
            
            with torch.autocast('cpu',torch.bfloat16): z=h(x)
            loss=torch.nn.functional.binary_cross_entropy_with_logits(z.float(),l_,pos_weight=pw);opt.zero_grad();loss.backward();opt.step();sch.step()
            with torch.no_grad():
                for a,b in zip(ema.state_dict().values(),h.state_dict().values()): a.copy_(a*.995+b*.005 if a.is_floating_point() else b)
        k=h;h=ema;a,b=auc(y,pr(f)),auc(y,pr(g));h=k;s=(a+b)[[0,1,2,4,7,8,9]].mean()/2;print(e+1,round(s,4),'film',a.round(3),'photo',b.round(3),round((time.time()-t)/60,1),'min',flush=True)
        if s>best: best=s;torch.save(ema.state_dict(),'head.pt')
