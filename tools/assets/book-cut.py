"""큰 책 표지 그림(초록 바탕, 한 권이 300px 이상) → assets/books/book-N.webp (281×360). 키우지 않고 앞표지 자리만 자른다
  python3 tools/assets/book-cut.py <나올 폴더> <그림.png> <번호>:<x0>,<y0>,<x1>,<y1> [<번호>:… …]
  자리는 책등·걸쇠·매달린 것을 뺀 앞표지. 그 안에 남은 초록(닳은 모서리)은 가까운 책 색으로 메운다. 작은 시트는 book-sheet.py """
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
out,src=sys.argv[1:3]
A=np.asarray(Image.open(src).convert("RGB")).astype(int);r,g,b=A[...,0],A[...,1],A[...,2]
lab,n=nd.label((g>140)&(g-np.maximum(r,b)>90));size=nd.sum(np.ones_like(lab),lab,range(n+1));size[0]=0
ix=nd.distance_transform_edt(nd.binary_dilation((size>25)[lab],iterations=3),return_distances=False,return_indices=True)
F=Image.fromarray(A[ix[0],ix[1]].astype("u1"))
for a in sys.argv[3:]:
    k,box=a.split(":");F.crop(tuple(map(int,box.split(",")))).resize((281,360),Image.LANCZOS).save(f"{out}/book-{k}.webp",quality=86,method=6)
