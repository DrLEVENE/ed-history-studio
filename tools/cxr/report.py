# Chest network: cut-offs from NIH training-list patients, results on the official NIH test patients. The network never saw NIH films.
import numpy as np,pandas as pd,json,sys;sys.path.insert(0,'..')
from metrics import full
import torchxrayvision as xrv
from sklearn.metrics import roc_auc_score
L=['Atelectasis','Cardiomegaly','Effusion','Infiltration','Mass','Nodule','Pneumonia','Pneumothorax','Consolidation','Edema','Emphysema','Fibrosis','Pleural_Thickening','Hernia'];PX=xrv.datasets.default_pathologies;PA=L if len(sys.argv)>1 and sys.argv[1]=='ed' else PX
v,t=np.load('val.npz'),np.load('test.npz');S=dict(ed=None) if PA is L else dict(chex=None,mimic_ch=None,pc=None);O={w:np.load(f'out_{w}.npz') for w in S}
trained=dict(ed=L,chex='Atelectasis Consolidation Pneumothorax Edema Effusion Pneumonia Cardiomegaly'.split(),mimic_ch='Atelectasis Consolidation Pneumothorax Edema Effusion Pneumonia Cardiomegaly'.split(),pc='Atelectasis Consolidation Infiltration Pneumothorax Edema Emphysema Fibrosis Effusion Pneumonia Pleural_Thickening Cardiomegaly Nodule Mass Hernia'.split())
F=['Pneumothorax','Effusion','Cardiomegaly','Edema','Consolidation','Pneumonia','Atelectasis','Mass','Nodule','Emphysema','Fibrosis','Pleural_Thickening']
if __name__=='__main__': print('AUROC on validation patients (used to choose the network)');
for n in (F if __name__=='__main__' else []): print(f'{n:20s}',*[f"{w} {roc_auc_score(v['Y'][:,L.index(n)],O[w]['val_film'][:,PA.index(n)]):.3f}/{roc_auc_score(v['Y'][:,L.index(n)],O[w]['val_photo'][:,PA.index(n)]):.3f}" if n in trained[w] else w+' not trained  ' for w in S])
W=sys.argv[1] if len(sys.argv)>1 and __name__=='__main__' else None
if W:
    sg=lambda x:1/(1+np.exp(-x));D=pd.read_csv('Data_Entry_2017_v2020.csv').set_index('Image Index');tl={x.strip() for x in open('test_list.txt')};assert all(n in tl for n in t['name']);vp={n.split('_')[0] for n in v['name']};assert not vp&{n.split('_')[0] for n in t['name']}
    ag=D.loc[t['name'],'Patient Age'].values;av=D.loc[v['name'],'Patient Age'].values;vw=D.loc[t['name'],'View Position'].values;At=ag>=18;Av=av>=18;T=D[D.index.isin(tl)];print('adults in test',At.sum(),'AP',(vw=='AP')[At].sum());out=[];cut={}
    for n in F:
        k,j=L.index(n),PA.index(n)
        if n not in trained[W]: continue
        # thresholds from films and simulated photos together, so they hold for both
        y=np.r_[v['Y'][Av,k],v['Y'][Av,k]];p=sg(np.r_[O[W]['val_film'][Av,j],O[W]['val_photo'][Av,j]]);c=np.unique(p);c=c[::max(1,len(c)//800)];se=np.array([(p[y]>=x).mean() for x in c]);sp=np.array([(p[~y]<x).mean() for x in c]);ok=sp>=.75;lo=float(c[((se+1.1*sp)*ok).argmax()]);hi=max(float(np.quantile(p[~y],.96)),lo)
        # Heart size can only be judged on a PA film, so cardiomegaly is set and tested on PA films alone.
        if n=='Cardiomegaly': av_,at_=Av&(D.loc[v['name'],'View Position'].values=='PA'),At&(vw=='PA')
        else: av_,at_=Av,At
        if n=='Cardiomegaly':
            y=np.r_[v['Y'][av_,k],v['Y'][av_,k]];p=sg(np.r_[O[W]['val_film'][av_,j],O[W]['val_photo'][av_,j]]);c=np.unique(p);se=np.array([(p[y]>=x).mean() for x in c]);sp=np.array([(p[~y]<x).mean() for x in c]);ok=sp>=.75;lo=float(c[((se+1.1*sp)*ok).argmax()]);hi=max(float(np.quantile(p[~y],.96)),lo)
        prev=T['Finding Labels'].str.contains(n).mean();yy=t['Y'][at_,k];r=full(yy,sg(O[W]['test_film'][at_,j]),lo,prev);f=full(yy,sg(O[W]['test_photo'][at_,j]),lo,prev);s=full(yy,sg(O[W]['test_film'][at_,j]),hi,prev,boot=20);rv=full(v['Y'][av_,k],sg(O[W]['val_film'][av_,j]),lo,prev,boot=20)
        why=None if min(r['bal'],f['bal'],rv['bal'])>=75 and r['auroc']>=.8 else 'Balanced accuracy below 75% or AUROC below 0.80.';r.update(key=n,label=n.replace('_',' ')+(', PA films only' if n=='Cardiomegaly' else ''),valbal=rv['bal'],cut=[round(lo,4),round(hi,4)],photo=dict(sens=f['sens'],fpr=f['fpr'],bal=f['bal'],auroc=f['auroc']),strong=dict(sens=s['sens'],spec=s['spec']),status='off' if why else 'on',why=why);out.append(r);cut[n]=r['cut']
        a=vw[At]=='AP';yy=t['Y'][At,k];sx=[full(yy[q],sg(O[W]['test_film'][At,j])[q],lo,prev,boot=10) for q in (~a,a)];r['pa']=dict(sens=sx[0]['sens'],spec=sx[0]['spec']);r['ap']=dict(sens=sx[1]['sens'],spec=sx[1]['spec'])
        print(f"{n:20s} {r['status']} pos {r['pos']} sens {r['sens']} spec {r['spec']} bal {r['bal']} auc {r['auroc']} | photo {f['sens']}/{f['spec']} bal {f['bal']} auc {f['auroc']} | strong {s['sens']}/{s['spec']} | PA {r['pa']} AP {r['ap']}")
    on=[r['key'] for r in out if r['status']=='on'];pa=At&(vw=='PA');nf=(t['Y'][pa].sum(1)==0);P=sg(O[W]['test_film'][pa]);fl=lambda q:np.mean([any(P[i,PA.index(k)]>=cut[k][q] for k in on) for i in np.where(nf)[0]])*100
    nm=dict(n=int(nf.sum()),possible=round(fl(0),1),strong=round(fl(1),1));print('films with no finding: flagged',nm)
    json.dump(dict(rows=out,on=on,normal=nm,n=int(At.sum())),open('cxr_results.json','w'));json.dump(dict(names=PA,cut={k:cut[k] for k in on},allcut=cut,model=W),open('cxr_model.json','w'))
