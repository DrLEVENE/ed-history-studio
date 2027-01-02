# Engineered examples: real ECGs of validation (fold 9) and test (fold 10) patients whose ST-T segment is reshaped to the PUBLISHED definition of a pattern,
# with sizes spread from just over the criterion to obvious. P waves, QRS, rhythm and noise stay the patient's own (unless the pattern itself changes them).
# They test whether the app can measure and recognise the definition through a photo. They are NOT patients with the disease.
import numpy as np,pandas as pd,json,ast
from lab2 import Y,fold,K,age
LN=['I','II','III','aVR','aVL','aVF','V1','V2','V3','V4','V5','V6'];ix={l:i for i,l in enumerate(LN)};A=np.load('sig.npy',mmap_mode='r');F=pd.read_csv('data/12sl.csv',usecols=['ecg_id','QRS_Dur_Global','PR_Int_Global','QT_Int_Global','HR_Ventr_Global','QRS_Count_Global']).set_index('ecg_id').reindex(pd.read_csv('data/ptbxl_database.csv',usecols=['ecg_id']).ecg_id)
ss=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
def beats(s):
    g=np.zeros(1000);d=np.abs(np.gradient(s,axis=0));g=(d/np.maximum(np.quantile(d,.98,0),1e-3)).clip(0,2).sum(1);g=np.convolve(g,np.ones(7)/7,'same');pk=[]
    for k in np.argsort(-g):
        if g[k]<.45*np.quantile(g,.985): break
        if all(abs(k-p)>32 for p in pk): pk.append(k)
    return np.sort(pk)
def bump(t,c,l,r): return np.where(t<c,np.exp(-.5*((t-c)/l)**2),np.exp(-.5*((t-c)/r)**2))
def make(i,pat,r):
    s=A[i].astype(float)/1000;s=s-np.median(s,0);f=F.iloc[i];B=beats(s)
    if len(B)<6 or not np.isfinite([f.QRS_Dur_Global,f.PR_Int_Global,f.QT_Int_Global]).all(): return None
    rr=np.diff(B);RR=np.median(rr)
    if rr.std()/RR>.12 or RR<55: return None
    h=f.QRS_Dur_Global/20;pr=int(round(f.PR_Int_Global/10));B=B[(B>6)&(B<996)];W=int(RR);pre=int(h)+pr+2;M=np.full((len(B),W,12),np.nan)
    for q,b in enumerate(B):
        for k in range(W):
            j=b-pre+k
            if 0<=j<1000: M[q,k]=s[j]
    med=np.nanmedian(M,0);on=pre-int(round(h));J=pre+int(round(h))+1
    if pat=='sgarb':  # broad QRS: find its real end, where the leads stop moving
        v=np.sqrt(np.nanmean(np.minimum(.64,np.gradient(med,axis=0)**2),1));p=pre-int(h)+int(np.argmax(v[pre-int(h):pre+int(h)+1]));thr=max(.12*v[p],.012);J=p
        while J<pre+int(h)+9 and not (v[J:J+3]<thr).all(): J+=1
    iso=med[on-2:on].mean(0);med=med-iso;n=W-J;t=np.arange(n)*10.;D=np.zeros((W,12));tp=med[J:].copy();tend=min(n-3,int((f.QT_Int_Global-f.QRS_Dur_Global)/10)+2);tail=ss((tend*10+40-t)/60.);rep=tp*tail[:,None];info={};sc=float(np.sqrt(RR/85));u=lambda a,b:float(r.uniform(a,b))
    def put(l,w): D[J:,ix[l]]=w*ss((t+12)/30.)-rep[:,ix[l]]
    pp={l:med[on:J,ix[l]].max()-med[on:J,ix[l]].min() for l in LN};S={l:-min(0,med[on:J,ix[l]].min()) for l in LN}
    if pat=='wellens':
        typ='A' if r.random()<.4 else 'B';ls=['V2','V3']+(['V4'] if r.random()<.7 else [])+(['V1'] if r.random()<.3 else [])
        for l in ls:
            g=1 if l in('V2','V3') else .7
            if typ=='A': a,b=u(.15,.45)*g,u(.15,.4)*g;put(l,u(.0,.06)*np.exp(-t/90)+a*bump(t,125*sc,45*sc,30*sc)-b*bump(t,235*sc,32*sc,38*sc))
            else: b=u(.35,1.0)*g;put(l,u(.0,.06)*np.exp(-t/60)-b*bump(t,210*sc,55*sc,55*sc))
        info=dict(type=typ,leads=ls)
    elif pat=='dewinter':
        ls=['V2','V3','V4']+(['V5'] if r.random()<.7 else [])+(['V6'] if r.random()<.3 else [])
        for l in ls: g=1 if l in('V3','V4') else .85;d=u(.16,.34);put(l,-d*np.exp(-np.maximum(0,t-20)/u(70,110))+max(.55,u(.6,1.4)*g)*bump(t,195*sc,52*sc,45*sc))
        if r.random()<.8: put('aVR',u(.05,.15)*np.exp(-t/120)-.12*bump(t,200*sc,50,45))
        info=dict(leads=ls)
    elif pat=='hyper':
        reg=['V2','V3','V4','V5'] if r.random()<.65 else ['II','III','aVF']
        for l in reg: a=max(u(.55,1.0)*pp[l],.35);put(l,u(.02,.1)*np.exp(-t/200)+a*bump(t,190*sc,u(68,85)*sc,u(58,70)*sc))
        if reg[0]=='II':
            for l in('aVL',): put(l,-u(.05,.12)*np.exp(-t/150)-u(.1,.25)*bump(t,190*sc,60,55))
        info=dict(leads=reg)
    elif pat=='hyperk':
        sev=r.random()
        for l in LN:
            o=rep[:,ix[l]];pk=o[np.abs(o).argmax()];sg=-1 if l=='aVR' else (1 if pk>-.05 else -1);g=dict(V2=1.2,V3=1.3,V4=1.2,II=.8,V5=1).get(l,.5);put(l,sg*u(.65,1.3)*g*(.75 if l in('I','III','aVL','V1') else 1)*bump(t,(185-20*sev)*sc,u(26,34)*sc,u(22,29)*sc))
        info=dict(severity=round(sev,2))
    elif pat=='hypok':
        for l in LN:
            g=dict(V2=1,V3=1.1,V4=.9,V5=.6,II=.5).get(l,.25)*(-1 if l=='aVR' else 1);tend2=min(n*10-60,300*sc);put(l,-u(.05,.14)*(0 if l in('aVR','V1') else 1)*np.exp(-t/130)+rep[:,ix[l]].max()*u(0,.15)*bump(t,190*sc,45,40)+u(.13,.26)*g*bump(t,min(tend2+70,n*10-90),40,42))
    elif pat=='peric':
        for l,g in dict(I=.7,II=1,aVL=.35,aVF=.8,III=.5,V2=.9,V3=1.1,V4=1.1,V5=1,V6=.8).items(): e=u(.12,.24)*g;o=rep[:,ix[l]];put(l,e*np.exp(-t/170)+max(.15*pp[l],.15*g)*bump(t,205*sc,62*sc,45*sc))
        put('aVR',-u(.08,.16)*np.exp(-t/170)-.15*bump(t,205*sc,60,45));put('V1',-u(0,.06)*np.exp(-t/170)+u(-.1,.1)*bump(t,205*sc,50,45));pd_=u(.06,.13);z=np.zeros(W);z[max(0,on-5):on]=1;z=np.convolve(z,[.25,.5,.25],'same')
        # the PR segment moves, so the line before the P wave is the true zero: shift PR segment only
        for l,g in dict(II=1,I=.7,aVF=.8,V4=.8,V5=.9,V6=.8,V3=.6,aVR=-1).items(): D[:,ix[l]]-=pd_*g*z
    elif pat=='rhs':
        for l in ('V1','V2','V3','V4'): put(l,-u(.15,.4)*(1 if l!='V4' else .7)*bump(t,195*sc,50*sc,48*sc))
        put('III',-u(.12,.28)*bump(t,195*sc,48,46));put('aVF',-u(.02,.14)*bump(t,195*sc,48,46));w=np.arange(W);D[:,ix['I']]-=u(.25,.5)*bump(w,J-3,2.,2.);D[:,ix['III']]-=u(.2,.35)*bump(w,on+2.5,1.5,1.5);D[:,ix['III']]+=u(.15,.4)*bump(w,pre+1,1.5,1.5)
        info=dict(s1q3t3=True)
    elif pat=='sgarb':
        c=int(r.integers(1,4));sh=np.where(t<100,1,np.cos(np.clip((t-100)/220,0,1)*np.pi/2)**2);jv={l:med[J:J+3,ix[l]].mean() for l in LN};net={l:med[on:J,ix[l]].sum() for l in LN};ok=[]
        if c==1:
            g=[x for x in(['V5','V6'],['I','aVL'],['II','aVF']) if all(net[l]>.3 and med[on:J,ix[l]].max()>1.3*S[l] for l in x)]
            if not g: return None
            for l in g[int(r.integers(len(g)))]: D[J:,ix[l]]+=(u(.13,.3)-jv[l])*sh*ss((t+22)/30);ok.append(l)
        elif c==2:
            for l in ['V1','V2','V3'][:int(r.integers(2,4))]: D[J:,ix[l]]+=(-u(.13,.3)-jv[l])*sh*ss((t+22)/30);ok.append(l)
        else:
            g=[l for l in('V1','V2','V3','V4','III') if net[l]<-.2 and S[l]>.5]
            if not g: return None
            for l in g[:2]: D[J:,ix[l]]+=(max(.12,u(.3,.5)*S[l])-jv[l])*sh*ss((t+22)/30);ok.append(l)
        info=dict(criterion=c,leads=ok)
    out=s.copy();scl=r.normal(1,.05,len(B))
    for q,b in enumerate(B):
        for k in range(W):
            j=b-pre+k
            if 0<=j<1000 and (q+1>=len(B) or j<B[q+1]-pre): out[j]+=D[k]*(scl[q] if k>=J else 1)
    if pat=='hyperk':  # flatter P waves, and a broader QRS when severe
        sev=info['severity']
        for b in B:
            a0,a1=max(0,b-pre),max(0,b-int(h)-3)
            if a1-a0>4: L=np.linspace(0,1,a1-a0)[:,None];ln=out[a0]*(1-L)+out[a1-1]*L;out[a0:a1]=ln+(out[a0:a1]-ln)*max(0,1-1.3*sev)
        if sev>.5:
            k=1+.8*(sev-.5);z=out.copy()
            for b in B:
                n0,n1=int(h)+1,int(round((h+1)*k))
                if b-n1>0 and b+n1<999:
                    x=np.arange(-n1,n1+1)
                    for c in range(12): z[b-n1:b+n1+1,c]=np.interp(x/k,np.arange(-n0,n0+1),out[b-n0:b+n0+1,c])
            out=z
    return (out*1000).clip(-9000,9000).astype(np.int16),info
if __name__=='__main__':
    r=np.random.default_rng(2027);X=[];M=[];n=len(A);used=set()
    for pat in ('wellens','dewinter','sgarb','hyper','hyperk','hypok','peric','rhs'):
        for f,N in ((9,30),(10,60)):
            b=np.where((fold[:n]==f)&((Y[:n,K.index('lbbb')]==1) if pat=='sgarb' else (Y[:n,K.index('abn')]==0)&(age[:n]>=18)))[0];b=r.permutation(b);b=np.concatenate([b]*(4 if pat=='sgarb' else 1));c=0
            for i in b:
                if pat!='sgarb' and i in used: continue
                o=make(int(i),pat,r)
                if o is None: continue
                used.add(i);X.append(o[0]);M.append(dict(base=int(i),pat=pat,fold=f,**o[1]));c+=1
                if c==N: break
            print(pat,f,c,len({m['base'] for m in M if m['pat']==pat and m['fold']==f}),'people')
    np.save('eng2.npy',np.stack(X));json.dump(M,open('eng2.json','w'));print(len(X))
