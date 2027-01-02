# Full-page simulated photos of ECGs from patients never used in training (fold 9 to set thresholds, fold 10 to test).
import numpy as np,cv2,pandas as pd,sys,torch,os
from seg import Seg
torch.set_num_threads(1);cv2.setNumThreads(1)
db=pd.read_csv('data/ptbxl_database.csv');LAB=['I','II','III','aVR','aVL','aVF','V1','V2','V3','V4','V5','V6'];ROW=[[0,3,6,9],[1,4,7,10],[2,5,8,11]]
LAY={'3x4+1':(4,4),'3x4':(3,4),'6x2':(6,2),'6x2+1':(7,2),'12x1':(12,1)}
def draw(s,r,lay='3x4+1',speed=25,gain=10,turn=0):
    NR,NC=LAY[lay];HZ=100.*25/speed;G=gain
    pm=r.uniform(5.2,7.6);ss=2;p=pm*ss;Wm,Hm=r.uniform(278,297),r.uniform(200,214);W,H=int(Wm*p),int(Hm*p);edan=r.random()<.45
    im=np.ones((H,W,3),np.float32)*np.array([r.uniform(225,250),r.uniform(212,246),r.uniform(212,248)]);top=0 if edan else int(42*p)
    c=np.array([r.uniform(190,235),r.uniform(110,175),r.uniform(115,180)]) if (not edan or r.random()<.4) else np.array([r.uniform(110,165)]*3)*[1.1,1,1]
    for st,a,w in ((p,r.uniform(.2,.5),1),(5*p,r.uniform(.5,.9),int(r.integers(1,3)))):
        for k in np.arange(0,W,st): cv2.line(im,(int(k),top),(int(k),H),(im[min(H-1,top+1),0]*(1-a)+c*a).tolist(),w)
        for k in np.arange(top,H,st): cv2.line(im,(0,int(k)),(W,int(k)),(im[min(H-1,top+1),0]*(1-a)+c*a).tolist(),w)
    dark=r.uniform(15,60);ink=np.zeros((H,W),np.float32);tx=np.zeros((H,W),np.uint8);x0=r.uniform(14,22)*p;gap=r.uniform(33,37) if NR<5 else r.uniform(21.5,23.5) if NR==6 else r.uniform(19,20.5) if NR==7 else r.uniform(11.2,12);y1=(r.uniform(58,64) if NR<12 else r.uniform(54,58))*p;lw=r.uniform(.18,.34)*p;fade=r.uniform(.1,.6)
    for q in range(8): cv2.putText(tx,''.join(chr(r.integers(48,90)) for _ in range(12)),(int((60+(q%2)*55)*p),int((8+q//2*6)*p)),0,p*.1,255,2,cv2.LINE_AA)
    def tr(y,x,yc):
        X=x+np.arange(len(y))/HZ*25*p;Y=yc-y*G*p;f=4;xx=np.linspace(0,len(y)-1,len(y)*f);X=np.interp(xx,np.arange(len(y)),X);Y=np.interp(xx,np.arange(len(y)),Y);d=np.abs(np.diff(Y))/np.maximum(np.diff(X),1e-6)
        for q in range(len(X)-1):
            if edan and d[q]<.1 and int(X[q]/(p*9))%4==0: continue
            cv2.line(ink,(int(X[q]*8),int(Y[q]*8)),(int(X[q+1]*8),int(Y[q+1]*8)),float(1-fade*min(1,d[q]/8)),max(1,round(lw*(1-.35*min(1,d[q]/8)))),cv2.LINE_AA,3)
    med=np.median(s,0)
    for rr in range(NR):
        yc=y1+rr*gap*p;wd=(2.5 if edan else 5)*p;cv2.polylines(ink,[np.int32([[x0-wd-p,yc],[x0-wd,yc],[x0-wd,yc-G*p],[x0,yc-G*p],[x0,yc]])],False,1.,max(1,round(lw)),cv2.LINE_AA)
        strip=(lay.endswith('+1') and rr==NR-1);n=1000*25//speed//NC
        if not strip:
            for c4 in range(NC):
                L=ROW[rr][c4] if NC==4 else rr+6*c4 if NC==2 else rr;xs=x0+c4*250/NC*p;tr(s[c4*n:c4*n+n,L]-med[L],xs,yc);cv2.putText(tx,LAB[L],(int(xs+2*p),int(yc-r.uniform(.22,.33)*gap*p)),0,p*.1,255,2,cv2.LINE_AA)
                if edan and c4:
                    for yy in np.arange(-10,10,3)*min(1,gap/30): cv2.line(tx,(int(xs),int(yc+yy*p)),(int(xs),int(yc+(yy+1.8)*p)),255,max(1,round(lw)))
        else: tr(s[:1000*25//speed,1]-med[1],x0,yc)
    k=np.clip(np.maximum(ink,tx/255.),0,1)[...,None];im=im*(1-k)+dark*k;im=cv2.resize(im,None,fx=1/ss,fy=1/ss,interpolation=cv2.INTER_AREA);h,w=im.shape[:2]
    OW=2000;OH=int(r.uniform(1150,1500));sc=min(OW*.97/w,OH*.97/h)*r.uniform(.8,1);cx,cy=OW/2,OH/2;q=np.float32([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]])*sc;th=r.normal(0,.03);R=np.array([[np.cos(th),-np.sin(th)],[np.sin(th),np.cos(th)]]);q=(q@R.T+[cx,cy]+r.normal(0,1,(4,2))*[OW*.012,OH*.012]).astype(np.float32)
    bg=np.ones((OH,OW,3),np.float32)*r.uniform(20,140,3)+cv2.resize(r.normal(0,18,(OH//20,OW//20,3)).astype(np.float32),(OW,OH));HM=cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),q);M=cv2.warpPerspective(np.ones((h,w),np.float32),HM,(OW,OH));im=cv2.warpPerspective(im.astype(np.float32),HM,(OW,OH))*M[...,None]+bg*(1-M[...,None])
    yy,xx=np.mgrid[0:OH,0:OW];
    amp=r.uniform(0,5);ph=r.uniform(0,6);im=cv2.remap(im,(xx+amp*.4*np.sin(yy/300+ph)).astype(np.float32),(yy+amp*np.sin(xx/r.uniform(200,500)+ph)).astype(np.float32),1)
    g=1+r.normal(0,.22)*(xx/OW-.5)+r.normal(0,.22)*(yy/OH-.5)+r.normal(0,.1)*np.sin(xx/r.uniform(150,600)+yy/r.uniform(150,600)+ph);im=im*np.clip(g,.4,1.4)[...,None]*r.uniform(.6,1.03)*np.array([1,r.uniform(.85,1),r.uniform(.75,1)])
    im=cv2.GaussianBlur(im,(0,0),r.uniform(.4,1.2));im=np.clip(im+r.normal(0,r.uniform(1,5),im.shape),0,255).astype(np.uint8);_,e=cv2.imencode('.jpg',im,[1,int(r.integers(55,92))]);return cv2.imdecode(e,1)
def finder(im,n):
    h,w=im.shape[0]//8*8,im.shape[1]//8*8;im=im[:h,:w];t=[]
    for c in (0,1): a=im[:,:,c].astype(np.float32);t.append(np.clip(a/np.maximum(cv2.blur(a,(49,49)),8)-1,-1,.3))
    with torch.no_grad(),torch.autocast('cpu',torch.bfloat16): p=torch.sigmoid(n(torch.from_numpy(np.stack(t))[None]).float())[0,0].numpy()
    return np.int32([w,h]).tobytes()+(p*255).astype(np.uint8).tobytes()+im[:,:,1].tobytes()
if __name__=='__main__':  # python3 page3.py LIST OUTDIR ; each line: name source index layout speed gain
    os.makedirs(sys.argv[2],exist_ok=True);n=Seg();n.load_state_dict(torch.load('seg.pt')['n']);n.eval();SRC=dict(ptb='sig.npy',chap='chap/x.npy',eng='eng.npy',brug='brug/x.npy');SRC={k:np.load(v,mmap_mode='r') for k,v in SRC.items()}
    for l in open(sys.argv[1]):
        nm,src,i,lay,sp,g=l.split();im=draw(SRC[src][int(i)]/1000.,np.random.default_rng(abs(hash((src,int(i),lay)))%2**31 if 0 else int(i)*7+len(src)*1000003+len(lay)),lay,int(sp),int(g))
        if nm.endswith('7'): cv2.imwrite(f'{sys.argv[2]}/{nm}.jpg',im[:,:,::-1])
        open(f'{sys.argv[2]}/{nm}.bin','wb').write(finder(im,n))
