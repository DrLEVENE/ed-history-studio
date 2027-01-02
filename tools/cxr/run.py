# Scores of three published chest networks (torchxrayvision, DenseNet-121, 224 px) on NIH films they never saw: as they are, and as simulated phone photos.
import numpy as np,torch,cv2,torchxrayvision as xrv,sys,time
torch.set_num_threads(2);cv2.setNumThreads(1)
def photo(a,r):  # a phone photo of the film on a light box or screen
    n=a.shape[0];m=r.uniform(0,.07);q=np.float32([[0,0],[n,0],[n,n],[0,n]]);p=q*(1-2*m)+n*m+r.normal(0,.012*n,(4,2)).astype(np.float32);th=np.deg2rad(r.normal(0,2.5));c=n/2;R=np.array([[np.cos(th),-np.sin(th)],[np.sin(th),np.cos(th)]],np.float32);p=((p-c)@R.T+c).astype(np.float32);M=cv2.getPerspectiveTransform(q,p);im=cv2.warpPerspective(a.astype(np.float32),M,(n,n),borderValue=float(r.uniform(10,120)))
    im=255*np.clip(im/255,0,1)**r.uniform(.65,1.5);y,x=np.mgrid[0:n,0:n]/n;im=im*(1+r.normal(0,.15)*(x-.5)+r.normal(0,.15)*(y-.5));
    if r.random()<.5: im=im+r.uniform(20,110)*np.exp(-(((x-r.random())/r.uniform(.05,.2))**2+((y-r.random())/r.uniform(.05,.2))**2))
    if r.random()<.4: f=r.uniform(60,150);im=im+r.uniform(1,7)*np.sin(f*(x*np.cos(t:=r.uniform(0,3))+y*np.sin(t))*6.28)
    im=cv2.GaussianBlur(im,(0,0),r.uniform(.3,1.1));im=im*r.uniform(.6,1.)+r.uniform(0,35)+r.normal(0,r.uniform(1,6),im.shape);_,e=cv2.imencode('.jpg',np.clip(im,0,255).astype(np.uint8),[1,int(r.integers(50,92))]);return cv2.imdecode(e,0)
def prep(a): return (cv2.resize(a,(224,224),interpolation=cv2.INTER_AREA).astype(np.float32)/255*2-1)*1024
def stretch(a):  # the app stretches brightness to the middle 98% first
    lo,hi=np.percentile(a,[1,99]);return np.clip((a.astype(np.float32)-lo)/max(1,hi-lo)*255,0,255).astype(np.uint8)
if __name__=='__main__':
    ws=sys.argv[1].split(',');sets=sys.argv[2].split(',')
    for w in ws:
        m=torch.load(w+'.pt',map_location='cpu',weights_only=False);net=xrv.models.DenseNet(num_classes=18,in_channels=1,**xrv.models.get_densenet_params('densenet121') if hasattr(xrv.models,'get_densenet_params') else {});net.load_state_dict(m.state_dict());net.apply_sigmoid=False;net.op_threshs=None;net.eval();out={}
        for s in sets:
            d=np.load(s+'.npz');X=d['X']
            for kind in ('film','photo'):
                P=[];t=time.time()
                with torch.no_grad():
                    for j in range(0,len(X),32):
                        b=[X[i] if kind=='film' else photo(X[i],np.random.default_rng(i)) for i in range(j,min(len(X),j+32))];x=torch.from_numpy(np.stack([prep(stretch(a)) for a in b]))[:,None]
                        P.append(net.classifier(net.features2(x)).numpy())
                        if j==0: print(w,s,kind,round(time.time()-t,1),'s for first 32',flush=True)
                out[s+'_'+kind]=np.concatenate(P)
        old=dict(np.load('out_'+w+'.npz')) if __import__('os').path.exists('out_'+w+'.npz') else {};np.savez('out_'+w+'.npz',**{**old,**out});print('saved',w,flush=True)
