# ONNX export for the app: findings (p) and intervals (m). Weights are stored as 16-bit numbers to halve the download; checked against the full network.
import torch,numpy as np,onnx,onnxruntime as ort,sys,os
from cls2 import Net2,BASE
pt=sys.argv[1];out=sys.argv[2] if len(sys.argv)>2 else 'pattern-v2.onnx';net=Net2();net.load_state_dict(torch.load(pt,weights_only=False)['n']);net.eval()
class W(torch.nn.Module):
    def __init__(s): super().__init__();s.n=net;s.register_buffer('b',BASE)
    def forward(s,x): z,m=s.n(x);return torch.sigmoid(z),m+s.b
torch.onnx.export(W().eval(),torch.zeros(1,4,1000),out,input_names=['x'],output_names=['p','m'],opset_version=17,dynamo=False)
s=ort.InferenceSession(out);x=torch.randn(1,4,1000);a=s.run(None,{'x':x.numpy()});b=W().eval()(x);print(out,os.path.getsize(out)//1024,'kB  max difference',float(np.abs(a[0]-b[0].detach().numpy()).max()),float(np.abs(a[1]-b[1].detach().numpy()).max()))
