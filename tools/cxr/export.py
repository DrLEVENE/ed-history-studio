# ONNX export of the retrained chest network.
import torch,torchxrayvision as xrv,sys,numpy as np,onnx,onnxruntime as ort,json
from run import prep,stretch,photo
from tune import Head,low
h=Head();h.load_state_dict(torch.load('head.pt'));h.eval()
class X(torch.nn.Module):
    def __init__(s): super().__init__();s.l=low;s.h=h;pass
    def forward(s,x): return torch.sigmoid(s.h.c(s.h.maps(s.l(x)).mean((2,3))))
torch.onnx.export(X().eval(),torch.zeros(1,1,224,224),'f32.onnx',input_names=['x'],output_names=['p'],opset_version=17,dynamo=False)
# 16-bit weights, turned back into 32-bit when the phone loads them: half the download, same answers. (8-bit was tried and failed its test badly.)
from onnx import numpy_helper,helper,TensorProto
g=onnx.load('f32.onnx');keep=[];casts=[]
for t in g.graph.initializer:
    a=numpy_helper.to_array(t)
    if a.dtype==np.float32 and a.size>64: keep.append(numpy_helper.from_array(a.astype(np.float16),t.name+'_h'));casts.append(helper.make_node('Cast',[t.name+'_h'],[t.name],to=TensorProto.FLOAT))
    else: keep.append(t)
del g.graph.initializer[:];g.graph.initializer.extend(keep);n=list(g.graph.node);del g.graph.node[:];g.graph.node.extend(casts+n);onnx.checker.check_model(g);onnx.save(g,'ship.onnx')
import os;a,b=ort.InferenceSession('f32.onnx'),ort.InferenceSession('ship.onnx');print({f:os.path.getsize(f)//1024 for f in('f32.onnx','ship.onnx')});T=dict(np.load('test.npz'))['X'][:40]
print('largest difference',max(float(np.abs(a.run(None,{'x':(x:=prep(stretch(i))[None,None])})[0]-b.run(None,{'x':x})[0]).max()) for i in T))
