# Labels, splits and targets for the second pattern network. Split is by patient; -1 = this source does not say, so it is not used for that finding.
import pandas as pd,numpy as np,ast,hashlib,os
D='data/';db=pd.read_csv(D+'ptbxl_database.csv');S=pd.read_csv(D+'scp_statements.csv',index_col=0);C=db.scp_codes.apply(ast.literal_eval);sup=S[S.diagnostic==1].diagnostic_class.to_dict()
K=['af','flutter','sinus','svt','junc','paced','avb1','avbhi','lbbb','rbbb','lafb','lpfb','wpw','pvc','pac','lvh','rvh','ami','imi','lmi','pmi','mi','isch','inj','ste','std','twi','early','lowv','abn']
ISCH={'ISC_','ISCAL','ISCAS','ISCLA','ISCIN','ISCIL','ISCAN','STD_','ANEUR'};INJ={'INJAS','INJAL','INJIN','INJLA','INJIL'}
def ptb(c):
    k=set(c);sc={sup[x] for x in k if x in sup and c[x]>0};h=lambda *a:int(bool(k&set(a)));norm=int('NORM' in k and not (sc-{'NORM'}) and not (k&{'AFIB','AFLT','PACE'}));rh=k&{'SR','SBRAD','STACH','SARRH','AFIB','AFLT','PACE','SVTAC','PSVT','SVARR'}
    return [h('AFIB','AFLT'),h('AFLT'),h('SR','SBRAD','STACH','SARRH') if rh else -1,h('SVTAC','PSVT'),-1 if not rh else 0,h('PACE'),h('1AVB'),h('2AVB','3AVB'),h('CLBBB'),h('CRBBB'),h('LAFB'),h('LPFB'),h('WPW'),h('PVC','BIGU','TRIGU') if not (k&{'PRC(S)'}) else -1,h('PAC'),h('LVH'),h('RVH'),h('AMI','ASMI','ALMI'),h('IMI','ILMI','IPMI','IPLMI'),h('LMI','ALMI','ILMI','IPLMI'),h('PMI','IPMI','IPLMI'),int('MI' in sc),int(bool(k&ISCH)),int(bool(k&INJ)),-1,int('STD_' in k) if ('STD_' in k or norm) else -1,int('INVT' in k) if ('INVT' in k or norm) else -1,0 if norm else -1,h('LVOLT') if ('LVOLT' in k or norm) else -1,1-norm]
Yp=np.array([ptb(c) for c in C],np.int8)
m=pd.read_csv('chap/m.csv',dtype=str).fillna('')
def chp(i,dx):
    k=set(dx.split(','));h=lambda *a:int(bool(k&set(a)));num=int(i[2:]);o=[-1]*len(K)
    def s(n,v): o[K.index(n)]=v
    af=h('164889003','164890007');s('af',af);s('flutter',(h('164890007') if num<=10646 or not af else -1));s('sinus',h('426177001','426783006','427084000','427393009'));s('svt',h('426761007','713422000','233896004','233897008'));s('junc',h('29320008','426648003'));s('paced',h('10370003'))
    s('avb1',h('270492004'));s('avbhi',h('195042002','54016002','28189009','27885002') if not h('233917008') else -1);s('lbbb',h('733534002') if not h('164909002','6374002') else -1);s('rbbb',h('713427006') if not h('59118001','6374002') else -1);s('lafb',h('445118002'));s('lpfb',h('445211001') if h('445211001') else 0);s('wpw',h('74390002','195060002'))
    s('pvc',h('427172004','17338001','11157007','251180001','164884008'));s('pac',h('284470004','251173003','63593006'));s('lvh',h('164873001') if h('164873001') or not h('55827005') else -1);s('rvh',h('89792004'))
    if h('54329005'): s('ami',1);s('mi',1)
    if h('164865005','57054005'): s('mi',1)
    s('ste',h('164930006') if h('164930006') or not h('55930002','428750005') else -1);s('std',h('429622005') if h('429622005') or not h('55930002','428750005') else -1);s('twi',h('59931005') if h('59931005') or not h('164934002','428750005') else -1);s('early',h('428417006'));s('lowv',h('251146004'))
    return o
Yc=np.array([chp(a,b) for a,b in zip(m.id,m.dx)],np.int8);hs=np.array([int(hashlib.md5(('ed'+i).encode()).hexdigest(),16)%10 for i in m.id])
Sc=np.where(hs==9,10,np.where(hs==8,9,1));Sp=db.strat_fold.values
Y=np.concatenate([Yp,Yc]);fold=np.concatenate([Sp,Sc]);src=np.r_[np.zeros(len(Yp),int),np.ones(len(Yc),int)]
age=np.r_[db.age.values.astype(float),pd.to_numeric(m.age,errors='coerce').values]
f=pd.read_csv(D+'12sl.csv',usecols=['ecg_id','QRS_Dur_Global','PR_Int_Global','QT_Int_Global','R_AxisFrontal_Global','HR_Ventr_Global','P_Found_Global']).set_index('ecg_id').reindex(db.ecg_id)
# targets: PR, QRS, QT in units of 100 ms; axis as cos, sin. NaN = not available
R=np.full((len(Y),5),np.nan,np.float32);R[:len(Yp),0]=np.where(f.P_Found_Global==1,f.PR_Int_Global,np.nan)/100;R[:len(Yp),1]=f.QRS_Dur_Global/100;R[:len(Yp),2]=f.QT_Int_Global/100;a=np.deg2rad(f.R_AxisFrontal_Global.values);R[:len(Yp),3]=np.cos(a);R[:len(Yp),4]=np.sin(a)
if __name__=='__main__':
    for i,n in enumerate(K): print(f'{n:8s}',*[f'{t}: {int((Y[q,i]==1).sum())}/{int((Y[q,i]==0).sum())}' for t,q in (('train',fold<=8),('val',fold==9),('test',fold==10))],'  by source',[(int((Y[src==s,i]==1).sum())) for s in (0,1)])
    print(len(Y),[(fold==k).sum() for k in (9,10)], 'patients shared across PTB folds', db.groupby('patient_id').strat_fold.nunique().max())
