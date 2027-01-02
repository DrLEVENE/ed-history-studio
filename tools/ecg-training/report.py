# Cut-offs from the validation patients, results from the test patients, all through simulated photos read by the app's own ecgtrace.js.
# Writes vendor/ecg/model.json (what the app uses) and ecg_results.json (what the accuracy page shows). Nothing is typed in by hand.
import json,numpy as np,torch,sys,os
from cls import norm,page
from cls2 import Net2,BASE
from lab2 import Y,R,fold,src,K
from metrics import full,wil
pt=sys.argv[1];D={}
for f in ('pga','pgb','pna','pnb'):
    if os.path.exists(f+'.json'): D|=json.load(open(f+'.json'))
ids=np.array([int(k) for k in D]);ids=ids[fold[ids]>=9];okd=np.array([D[str(i)] is not None for i in ids])
net=Net2();net.load_state_dict(torch.load(pt,weights_only=False)['n']);net.eval()
def run(o):
    with torch.no_grad(): z,m=zip(*[net(norm(o[j:j+256])) for j in range(0,len(o),256)]);return torch.sigmoid(torch.cat(z)).numpy(),(torch.cat(m)+BASE).numpy()
I=ids[okd];rows=torch.tensor(np.stack([np.array(D[str(i)]['rows'],np.float32)/1000 for i in I]));P,M=run(rows)
A=np.load('sig.npy',mmap_mode='r');B=np.load('chap/x.npy',mmap_mode='r');cl=page(torch.from_numpy(np.stack([(A[i] if i<len(A) else B[i-len(A)]) for i in I]).astype(np.float32)/1000));Pc,Mc=run(cl)
# the app also refuses a page when the trace was followed poorly
# the app's own rules are part of the test: SVT only at 120/min or more and not in a clearly irregular rhythm
rate=np.array([D[str(i)]['rate'] or 0 for i in I]);jump=np.array([D[str(i)]['jump'] or 0 for i in I]);P[(rate<120)|(jump>=.15),K.index('svt')]=0
good=np.array([min(D[str(i)]['cover'])>=.6 and D[str(i)]['score']>=1.6 for i in I]);v=(fold[I]==9)&good;t=(fold[I]==10)&good;nt=(fold[ids]==10).sum();miss=int(nt-t.sum());print('test pages',nt,'not readable',miss)
LAB=dict(af='Atrial fibrillation or flutter',flutter='Atrial flutter on its own',sinus='Sinus rhythm',svt='SVT',junc='Junctional rhythm',paced='Paced rhythm',avb1='First-degree AV block',avbhi='Second- or third-degree AV block',lbbb='LBBB',rbbb='RBBB',lafb='Left anterior fascicular block',lpfb='Left posterior fascicular block',wpw='Pre-excitation (WPW)',pvc='Ventricular ectopics',pac='Atrial ectopics',lvh='LVH',rvh='RVH',ami='Anterior infarct pattern',imi='Inferior infarct pattern',lmi='Lateral infarct pattern',pmi='Posterior infarct pattern',mi='Any infarct pattern',isch='Ischaemic ST/T changes',inj='Subendocardial injury',ste='ST elevation (labelled)',std='ST depression (labelled)',twi='T wave inversion',early='Early repolarisation',lowv='Low voltage QRS',abn='Anything not typical of normal')
CRIT={'mi','ami','imi','lmi','pmi','isch','inj','ste','std','svt','avbhi'};MINOR={'pac','early','lowv','lafb'}  # sensitivity first for time-critical findings; fewer false alarms for minor ones
MINPOS=30;cut={};out=[];base=json.load(open('baseline84.json'));alltest=fold==10
for k,n in enumerate(K):
    yv=Y[I[v],k];yt=Y[I[t],k];a,b=yv>=0,yt>=0;y,p=yv[a]>0,P[v][a,k];yy,pp=yt[b]>0,P[t][b,k]
    if y.sum()<5 or yy.sum()<5: out.append(dict(key=n,label=LAB[n],status='off',why='Too few cases in the test sets.',pos=int(yy.sum()),neg=int((~yy).sum())));continue
    # possible: best trade-off on validation patients above a floor for specificity. strong: 99% specificity.
    gate=p>0 if n=='svt' else np.ones(len(p),bool)  # judged among fast regular rhythms only, or the rate alone would decide
    y0,p0=y,p;y,p=y[gate],p[gate];c=np.unique(p);se=np.array([(p[y]>=x).mean() for x in c]);sp=np.array([(p[~y]<x).mean() for x in c]);ok=sp>=(.80 if n in CRIT else .92 if n in MINOR else .88);q=(se+(1. if n in CRIT else 1.3)*sp)*ok;lo=float(c[q.argmax()]);hi=float(np.quantile(p[~y],.99));hi=max(hi,lo+.05) if lo<.94 else max(hi,lo)
    y,p=y0,p0
    prev=(Y[alltest,k]==1).sum()/(Y[alltest,k]>=0).sum();r=full(yy,pp,lo,prev);rv=full(y,p,lo,prev,boot=20);s=full(yy,pp,hi,prev,boot=20);r.update(key=n,label=LAB[n],cut=[round(lo,3),round(hi,3)],strong=dict(sens=s['sens'],spec=s['spec']),clean=round(float(__import__('sklearn.metrics',fromlist=['x']).roc_auc_score(yy,Pc[t][b,k])),3),valbal=rv['bal'])
    why='' if r['pos']>=MINPOS else f"Only {r['pos']} cases in the test: too few to know.";
    if not why and min(r['bal'],rv['bal'])<80: why='Balanced accuracy below the 80% target.'
    r['status']='off' if why else 'on';r['why']=why or None
    if n in base: r['before']=dict(sens=base[n]['sens'],bal=base[n]['bal'])
    out.append(r);cut[n]=r['cut']
    print(f"{n:8s} {r['status']:3s} pos {r['pos']:4d} neg {r['neg']:4d} sens {r['sens']:5.1f} spec {r['spec']:5.1f} bal {r['bal']:5.1f} {r['balCI']} auc {r['auroc']:.3f} clean {r['clean']:.3f} | strong {s['sens']:.0f}/{s['spec']:.0f} | val bal {rv['bal']} {why} {('was '+str(base[n]['bal'])) if n in base else ''}")
on=[r['key'] for r in out if r['status']=='on'];use={k:cut[k] for k in on};ab=K.index('abn');nm=t&(Y[I,ab]==0);X=[k for k in on if k not in('sinus','abn')]
fl=lambda i,j:any(P[i,K.index(k)]>=cut[k][j] for k in X);ix=np.where(nm)[0];norm_=dict(n=len(ix),strong=round(100*np.mean([fl(i,1) for i in ix]),1),possible=round(100*np.mean([fl(i,0) for i in ix]),1));print('normal ECGs',norm_)
# intervals against the GE 12SL measurements published with PTB-XL+
E=[];err={}
for j,(n,u) in enumerate((('pr','PR'),('qrs','QRS'),('qt','QT'))):
    m=t&np.isfinite(R[I,j]);e=(M[m,j]-R[I[m],j])*100;q=np.abs(e);E.append([u,int(m.sum()),f'{np.median(q):.0f} ms',f'{np.quantile(q,.9):.0f} ms',f'{e.mean():+.0f} ms']);err[n]=f'{np.quantile(q,.9):.0f} ms'
m=t&np.isfinite(R[I,3]);d=np.rad2deg(np.arctan2(M[m,4],M[m,3])-np.arctan2(R[I[m],4],R[I[m],3]));d=(d+180)%360-180;E.append(['Axis',int(m.sum()),f'{np.median(abs(d)):.0f}°',f'{np.quantile(abs(d),.9):.0f}°',f'{d.mean():+.0f}°']);[print(x) for x in E]
json.dump(dict(rows=out,on=on,normal=norm_,intervals=E,cannot=dict(n=miss,total=int(nt)),n=int(t.sum())),open('ecg_results.json','w'))
json.dump(dict(names=K,cut=use,error=err,allcut=cut),open('ecg_model.json','w'))
