"""손님 책 표지 시트(초록 바탕 6×6, 1152×864) → assets/books/book-N.webp (281×360)
  python3 tools/assets/book-sheet.py <시트.png> <RealESRGAN_x4plus_anime_6B.pth> assets/books <첫 번호>
  모델: github.com/xinntao/Real-ESRGAN 릴리스 v0.2.2.4. 필요: pip install onnx onnxruntime pillow scipy numpy (torch 없이 가중치만 읽어 ONNX 로 짠다)
  초록 바탕을 가까운 책 색으로 메운 뒤 4배로 키우고 앞표지만 자른다. 시트 칸 크기가 다르면 아래 192·144·40·8 과 crop 을 고친다 """
import zipfile,pickle,io,sys,numpy as np,onnx,onnxruntime as ort
from onnx import helper as h,numpy_helper as nh,TensorProto as T
from collections import OrderedDict
from PIL import Image
from scipy import ndimage as nd
SHEET,MODEL,OUT,FIRST=sys.argv[1:5]
z=zipfile.ZipFile(MODEL);root=z.namelist()[0].split("/")[0]
def rebuild(st,off,size,stride,*a):
    return np.lib.stride_tricks.as_strided(st[off:],size,[s*4 for s in stride]).copy()
class U(pickle.Unpickler):
    def find_class(s,m,n):
        if n=="_rebuild_tensor_v2":return rebuild
        if n=="OrderedDict":return OrderedDict
        if n=="FloatStorage":return "f4"
        raise Exception((m,n))
    def persistent_load(s,p): return np.frombuffer(z.read(f"{root}/data/{p[2]}"),p[1])
W=U(io.BytesIO(z.read(root+"/data.pkl"))).load();W=W.get("params_ema",W)
N=[];I=[];c=[0]
def nm(): c[0]+=1;return f"t{c[0]}"
def op(t,ins,**k): o=nm();N.append(h.make_node(t,ins,[o],**k));return o
def conv(x,n):
    for s in("weight","bias"): I.append(nh.from_array(W[f"{n}.{s}"],f"{n}.{s}"))
    return op("Conv",[x,n+".weight",n+".bias"],pads=[1]*4)
lr=lambda x:op("LeakyRelu",[x],alpha=.2)
I+= [nh.from_array(np.float32(.2),"p2"),nh.from_array(np.float32([1,1,2,2]),"sc")]
res=lambda o,x:op("Add",[op("Mul",[o,"p2"]),x])
up=lambda x:op("Resize",[x,"","sc"],mode="nearest",coordinate_transformation_mode="asymmetric",nearest_mode="floor")
f=conv("x","conv_first");x=f
for b in range(6):
    r=x
    for d in(1,2,3):
        L=[x]
        for k in range(1,6):
            o=conv(op("Concat",L,axis=1) if k>1 else x,f"body.{b}.rdb{d}.conv{k}")
            if k<5:L.append(lr(o))
        x=res(o,x)
    x=res(x,r)
x=op("Add",[conv(x,"conv_body"),f])
x=lr(conv(up(x),"conv_up1"));x=lr(conv(up(x),"conv_up2"));x=conv(lr(conv(x,"conv_hr")),"conv_last")
g=h.make_graph(N,"g",[h.make_tensor_value_info("x",T.FLOAT,[1,3,None,None])],[h.make_tensor_value_info(x,T.FLOAT,None)],I)
S=ort.InferenceSession(h.make_model(g,opset_imports=[h.make_opsetid("",13)],ir_version=8).SerializeToString())
A=np.asarray(Image.open(SHEET).convert("RGB")).astype(np.float32)
green=(A[...,1]>185)&(A[...,0]<95)&(A[...,2]<95)
lab,n=nd.label(green);big=np.isin(lab,[i for i,s in enumerate(nd.sum(green,lab,range(n+1))) if s>400 and i]) 
pure=(A[...,1]>225)&(A[...,0]<50)&(A[...,2]<50);l2,n2=nd.label(pure);big|=np.isin(l2,[i for i,s in enumerate(nd.sum(pure,l2,range(n2+1))) if s>12 and i]) # 바탕만(책 속 초록은 남김)
bg=nd.binary_dilation(big,iterations=2)
ix=nd.distance_transform_edt(bg,return_distances=False,return_indices=True);F=A[ix[0],ix[1]]
for r in range(6):
    for q in range(6):
        x0=q*192+40;y0=r*144+8;P=F[y0:y0+132,x0:x0+116]
        o=S.run(None,{"x":(P/255).transpose(2,0,1)[None].astype(np.float32)})[0][0].transpose(1,2,0)
        Image.fromarray((o.clip(0,1)*255).astype("u1")).crop((76,34,404,454)).resize((281,360),Image.LANCZOS).save(f"{OUT}/book-{int(FIRST)+r*6+q}.webp",quality=86,method=6)
