import numpy as np
from sklearn.metrics import roc_auc_score,average_precision_score
def wil(k,n,z=1.96):
    if n==0: return [None,None]
    p=k/n;d=1+z*z/n;c=p+z*z/2/n;h=z*np.sqrt(p*(1-p)/n+z*z/4/n/n);return [round(float((c-h)/d)*100,1),round(float((c+h)/d)*100,1)]
def full(y,p,cut,prev=None,boot=400,seed=0):
    y=np.asarray(y)>0;p=np.asarray(p,float);f=p>=cut;tp=int((f&y).sum());fn=int((~f&y).sum());fp=int((f&~y).sum());tn=int((~f&~y).sum());P,N=tp+fn,tn+fp
    se,sp=tp/max(P,1),tn/max(N,1);r=np.random.default_rng(seed);a=np.where(y)[0];b=np.where(~y)[0];A=[];BA=[]
    for _ in range(boot):
        i=np.r_[r.choice(a,P),r.choice(b,N)];A.append(roc_auc_score(y[i],p[i]));BA.append(((f[i]&y[i]).sum()/P+(~f[i]&~y[i]).sum()/N)/2)
    pc=lambda v:round(float(v)*100,1);q=prev if prev is not None else P/(P+N);ppv=se*q/max(1e-9,se*q+(1-sp)*(1-q));npv=sp*(1-q)/max(1e-9,sp*(1-q)+(1-se)*q)
    return dict(pos=P,neg=N,tp=tp,fp=fp,fn=fn,tn=tn,sens=pc(se),sensCI=wil(tp,P),spec=pc(sp),specCI=wil(tn,N),bal=pc((se+sp)/2),balCI=[pc(np.quantile(BA,.025)),pc(np.quantile(BA,.975))],ppv=pc(ppv),npv=pc(npv),f1=round(2*ppv*se/max(1e-9,ppv+se),3),fpr=pc(1-sp),fnr=pc(1-se),auroc=round(float(roc_auc_score(y,p)),3),aurocCI=[round(float(np.quantile(A,.025)),3),round(float(np.quantile(A,.975)),3)],auprc=round(float(average_precision_score(y,p)),3),prev=pc(q))
