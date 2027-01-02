# The app's own pattern network on digitised pages -> findings (as on/off at the app's cut-offs) and intervals.
import json,sys,numpy as np,torch
from cls import norm,page
from cls2 import Net2,BASE
from lab2 import K
net=Net2();net.load_state_dict(torch.load('cls2t.pt',weights_only=False)['n']);net.eval();cut={k:v[0] for k,v in json.load(open('ecg_model.json'))['allcut'].items()}
def go(rows,names,out):
    o={}
    with torch.no_grad():
        for j in range(0,len(rows),256):
            z,m=net(norm(torch.tensor(np.stack(rows[j:j+256]))));p=torch.sigmoid(z).numpy();m=(m+BASE).numpy()
            for n,a,b in zip(names[j:j+256],p,m): o[n]=dict(on=[k for q,k in enumerate(K) if k in cut and a[q]>=cut[k]],pr=round(float(b[0])*50)*2,qrs=round(float(b[1])*50)*2,qt=round(float(b[2])*50)*2,axis=round(float(np.degrees(np.arctan2(b[4],b[3])))))
    json.dump(o,open(out,'w'));print(out,len(o))
if __name__=='__main__':
    if sys.argv[1]=='cleaneng': X=torch.from_numpy(np.load('eng.npy').astype(np.float32)/1000);P=page(X).numpy();go(list(P),['eng'+str(i) for i in range(len(P))],'p_cleng.json');sys.exit()
    D={}
    for f in sys.argv[2:]: D|=json.load(open(f+'.json'))
    k=[a for a in D if D[a] and len(D[a]['rows'])==4 and len(D[a]['rows'][0])==1000];go([np.array(D[a]['rows'],np.float32)/1000 for a in k],k,sys.argv[1])
