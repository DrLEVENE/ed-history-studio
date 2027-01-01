import torch,torch.nn as nn,torch.nn.functional as F,numpy as np,time,sys,os
torch.set_num_threads(2)
def C(a,b,s=1): return nn.Sequential(nn.Conv2d(a,b,3,s,1,bias=False),nn.BatchNorm2d(b),nn.ReLU(inplace=True))
class Seg(nn.Module):
    def __init__(s,c=(8,20,40,56)):
        super().__init__();s.a=C(2,c[0]);s.b=nn.Sequential(C(c[0],c[1],2),C(c[1],c[1]));s.c=nn.Sequential(C(c[1],c[2],2),C(c[2],c[2]));s.d=nn.Sequential(C(c[2],c[3],2),C(c[3],c[3]),C(c[3],c[2]))
        s.u=C(c[2]*2,c[1]);s.v=C(c[1]*2,c[0]);s.w=C(c[0]*2,c[0]);s.o=nn.Conv2d(c[0],1,1)
    def forward(s,x):
        a=s.a(x);b=s.b(a);c=s.c(b);d=s.d(c);U=lambda t:F.interpolate(t,scale_factor=2.,mode='nearest')
        u=s.u(torch.cat([U(d),c],1));v=s.v(torch.cat([U(u),b],1));return s.o(s.w(torch.cat([U(v),a],1)))
if __name__=='__main__':
    X=torch.from_numpy(np.load('tr_n.npy'));Y=torch.from_numpy(np.load('tr_y.npy'));vx=torch.from_numpy(np.load('va_n.npy'));vy=torch.from_numpy(np.load('va_y.npy')).float()/255
    net=Seg();print('params',sum(p.numel() for p in net.parameters()));T=float(sys.argv[1]);bs=16;steps=int(sys.argv[2]);opt=torch.optim.AdamW(net.parameters(),3e-3,weight_decay=1e-3);sch=torch.optim.lr_scheduler.OneCycleLR(opt,4e-3,total_steps=steps+1,pct_start=.15);st=0
    if os.path.exists('seg.pt'): k=torch.load('seg.pt');net.load_state_dict(k['n']);opt.load_state_dict(k['o']);sch.load_state_dict(k['s']);st=k['i']
    t0=time.time();L=[]
    while st<steps and time.time()-t0<T:
        net.train();i=torch.randint(0,len(X),(bs,));a,b=torch.randint(0,65,(2,)).tolist();x=X[i][:,:,a:a+192,b:b+192].float()/100;y=(Y[i][:,a:a+192,b:b+192].float()/255)[:,None]
        if torch.rand(1)<.5: x=x.flip(3);y=y.flip(3)
        if torch.rand(1)<.3: x=x.flip(2);y=y.flip(2)
        
        with torch.autocast('cpu',torch.bfloat16): o=net(x)
        o=o.float();p=torch.sigmoid(o);l=F.binary_cross_entropy_with_logits(o,y,pos_weight=torch.tensor(3.))+1-(2*(p*y).sum()+1)/(p.sum()+y.sum()+1);opt.zero_grad();l.backward();opt.step();sch.step();st+=1;L.append(l.item())
        if st%200==0: print(st,round(np.mean(L[-200:]),4),round((time.time()-t0)/60,1),'min',flush=True)
    torch.save({'n':net.state_dict(),'o':opt.state_dict(),'s':sch.state_dict(),'i':st},'seg.pt');net.eval()
    with torch.no_grad(): p=torch.cat([torch.sigmoid(net(vx[j:j+16].float()/100)) for j in range(0,400,16)])[:,0]>.5
    t=vy>.5;tp=(p&t).sum();print(st,'val precision %.3f recall %.3f'%(tp/p.sum(),tp/t.sum()))
