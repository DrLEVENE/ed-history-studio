import numpy as np,cv2,pandas as pd,sys,multiprocessing as mp
D='data/';db=pd.read_csv(D+'ptbxl_database.csv');TR=db[db.strat_fold<=8].filename_lr.values
def load(f): return np.fromfile(D+f+'.dat','<i2').reshape(1000,12)/1000.
LAB=['I','II','III','aVR','aVL','aVF','V1','V2','V3','V4','V5','V6']
def patch(r,S=256):
    pm=r.uniform(4.3,8.8);N=int(S*1.7);ss=2;n=N*ss;p=pm*ss           # canvas at 2x
    tint=np.array([r.uniform(215,250),r.uniform(195,248),r.uniform(200,250)]);im=np.ones((n,n,3),np.float32)*tint  # RGB
    kind=r.random();c=(np.array([r.uniform(170,235),r.uniform(70,170),r.uniform(80,175)]) if kind<.62 else np.array([r.uniform(90,170)]*3)*np.array([1.12,1,1]) if kind<.92 else tint)
    for major in (0,1):
        st=p*(5 if major else 1);o=r.uniform(0,st,2) if not major else om;om=o if not major else om
        a=(r.uniform(.15,.6) if not major else r.uniform(.45,1.0));w=(1 if not major else int(r.integers(1,4)));ly=np.zeros((n,n),np.float32)
        for k in np.arange(o[0]%st,n,st): cv2.line(ly,(int(k),0),(int(k),n),1.,w)
        for k in np.arange(o[1]%st,n,st): cv2.line(ly,(0,int(k)),(n,int(k)),1.,w)
        if r.random()<.2: ly*=(r.random((n,1))>.25)            # broken grid (screens)
        im=im*(1-a*ly[...,None])+c*a*ly[...,None]
    tx=np.zeros((n,n),np.uint8);M=np.zeros((n,n),np.float32);ink=np.zeros((n,n),np.float32);dark=r.uniform(15,75);nt=int(r.choice([1,2,2,3,3]));gapmm=r.uniform(17,34);y0=r.uniform(.05,.6)*n
    for t in range(nt):
        s=load(r.choice(TR));yc=y0+t*gapmm*p if t else y0
        x=0.;cur=r.integers(12);gain=10*p*r.choice([1,1,1,.5,2],p=[.3,.3,.3,.05,.05]);lw=r.uniform(.14,.4)*p/1.;fade=r.uniform(0,.65);brk=r.random()<.2
        if r.random()<.25:                                       # calibration pulse first
            px=r.uniform(0,.5)*n;wd=p*r.choice([2.5,5]);P=np.array([[px-3*p,yc],[px,yc],[px,yc-10*p],[px+wd,yc-10*p],[px+wd,yc],[px+wd+p,yc]]);cv2.polylines(ink,[np.int32(P*8)],False,1.,max(1,round(lw)),cv2.LINE_AA,3);cv2.polylines(M,[np.int32(P*8)],False,1.,max(2,round(lw)),cv2.LINE_8,3);x=px+wd+p
        while x<n:
            L=min(n-x,62.5*p*r.uniform(.2,1));m=int(L/p/25*100)
            if m<4: break
            i=r.integers(0,1000-m) if m<1000 else 0;y=s[i:i+m,cur%12];y=y-np.median(s[:,cur%12])
            if r.random()<.25: y=y+r.normal(0,r.uniform(.01,.05),m)
            f=4;xx=np.linspace(0,m-1,m*f);y=np.interp(xx,np.arange(m),y);y=y+np.sin(np.linspace(0,r.uniform(1,4),m*f)+r.uniform(0,6))*r.uniform(0,.08)
            X=x+xx/100*25*p;Y=yc-y*gain;P=np.stack([X,Y],1);d=np.abs(np.diff(Y))/np.maximum(np.diff(X),1e-6)
            for q in range(len(P)-1):
                if brk and d[q]<.25 and (int(X[q]/(p*3))%5==0): continue
                al=1-fade*min(1,d[q]/8);a,b=np.int32(P[q]*8),np.int32(P[q+1]*8)
                if max(abs(a[0]),abs(a[1]),abs(b[0]),abs(b[1]))>30000: continue
                tmp=max(1,round(lw*(1-.35*min(1,d[q]/8))));cv2.line(ink,tuple(map(int,a)),tuple(map(int,b)),float(al),tmp,cv2.LINE_AA,3);cv2.line(M,tuple(map(int,a)),tuple(map(int,b)),1.,max(2,tmp),cv2.LINE_8,3)
            x+=L;cur+=1
            if x<n:
                if r.random()<.4:
                    for yy in np.arange(yc-9*p,yc+9*p,3*p): cv2.line(tx,(int(x),int(yy)),(int(x),int(yy+1.8*p)),255,max(1,round(lw)))
                cv2.putText(tx,LAB[cur%12],(int(x+p*r.uniform(.5,2)),int(yc-p*r.uniform(5,11))),int(r.choice([0,2,4])),p*r.uniform(.08,.14),255,int(r.integers(1,4)),cv2.LINE_AA)
    if r.random()<.3:
        for _ in range(int(r.integers(1,4))): cv2.putText(tx,''.join(chr(r.integers(48,90)) for _ in range(int(r.integers(4,18)))),(int(r.uniform(-.2,.8)*n),int(r.uniform(0,1)*n)),int(r.choice([0,2,4,6])),p*r.uniform(.08,.16),255,int(r.integers(1,4)),cv2.LINE_AA)
    ink=np.clip(np.maximum(ink,tx/255.),0,1)[...,None];im=im*(1-ink)+dark*ink
    im=cv2.resize(im,(N,N),interpolation=cv2.INTER_AREA);M=cv2.resize(M,(N,N),interpolation=cv2.INTER_AREA)
    c0=(N-S)/2;src=np.float32([[c0,c0],[c0+S,c0],[c0+S,c0+S],[c0,c0+S]])+r.normal(0,S*.035,(4,2)).astype(np.float32);R=cv2.getRotationMatrix2D((N/2,N/2),r.normal(0,3.5),1);src=(np.c_[src,np.ones(4)]@R.T).astype(np.float32)
    H=cv2.getPerspectiveTransform(src,np.float32([[0,0],[S,0],[S,S],[0,S]]));im=cv2.warpPerspective(im.astype(np.float32),H,(S,S),flags=1,borderMode=cv2.BORDER_REFLECT);M=cv2.warpPerspective(M,H,(S,S),flags=1)
    yy,xx=np.mgrid[0:S,0:S]/S;g=1+r.normal(0,.3)*(xx-.5)+r.normal(0,.3)*(yy-.5)+r.normal(0,.2)*np.sin(r.uniform(1,7)*(xx*r.normal()+yy*r.normal())+r.uniform(0,6));tone=np.array([1,r.uniform(.75,1.02),r.uniform(.6,1.02)])
    im=im*np.clip(g,.3,1.5)[...,None]*r.uniform(.45,1.05)*tone
    if r.random()<.15: im=im*(1+r.uniform(.02,.12)*np.sin((xx*r.uniform(-1,1)+yy*r.uniform(-1,1))*S*r.uniform(.5,2.5)))[...,None]  # moire
    b=r.uniform(0,1.35)
    if b>.3: im=cv2.GaussianBlur(im,(0,0),b)
    im=np.clip(im+r.normal(0,r.uniform(.5,5),im.shape),0,255).astype(np.uint8);_,e=cv2.imencode('.jpg',im,[1,int(r.integers(45,96))]);im=cv2.imdecode(e,1)
    return im,(np.clip(M,0,1)*255).astype(np.uint8)
def job(a):
    sd,n=a;cv2.setNumThreads(1);r=np.random.default_rng(sd);o=[patch(r) for _ in range(n)];return np.stack([x for x,_ in o]),np.stack([y for _,y in o])
if __name__=='__main__':
    n=int(sys.argv[1]);out=sys.argv[2];sd=int(sys.argv[3])
    with mp.Pool(2) as P: R=P.map(job,[(sd+i,50) for i in range(n//50)],chunksize=1)
    np.save(out+'_x.npy',np.concatenate([a for a,_ in R]));np.save(out+'_y.npy',np.concatenate([b for _,b in R]))
