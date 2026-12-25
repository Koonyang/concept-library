# 꼬마 사서 머리카락: 리깅된 Chibi.glb 에 머리 모양 메시(Hair_<이름>)를 더해 head 뼈에 고정(가중치 1)하고 다시 내보낸다.
# 실행: python tools/assets/chibi/hair.py -- <in Chibi.glb> <out.glb> [이름,이름,...]   (보통은 npm run assets:chibi)
# 모양마다 거리장(SDF)으로 머리를 감싸는 둥근 덩어리에서 얼굴 창·아래를 깎고(앞머리 끝 홈 포함) 마칭 큐브로 매끈한 한 덩어리를 만든다.
# 필요: numpy, scikit-image (Blender 파이썬에 pip install scikit-image).
import bpy, bmesh, sys, math
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index("--") + 1:]
SRC, OUT = A[0], A[1]
ONLY = set(A[2].split(",")) if len(A) > 2 and A[2] else None
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
RIG = [o for o in bpy.context.scene.objects if o.type == "ARMATURE"][0]
for o in list(bpy.context.scene.objects):
    if o.type == "MESH" and o.name != "Chibi": bpy.data.objects.remove(o)   # 뼈 모양용 Icosphere 등

import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from dims import HEAD_C, HEAD_R
C = Vector(HEAD_C); R = Vector(HEAD_R)   # 머리 중심·반지름(dims.py)
def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92) if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)
def mat(name, hexc):
    m = bpy.data.materials.new(name); m.use_nodes = True; m.use_backface_culling = True
    b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*srgb(hexc), 1); b.inputs["Roughness"].default_value = 0.7
    return m

# ---- 거리장(SDF)으로 매끈한 한 덩어리 머리를 만든다(2026-12-03 큐 양: 장난감 피규어풍, 가닥 X) ----
import numpy as np
from skimage.measure import marching_cubes
H = 0.0035   # 격자 간격
LO = np.array([C.x - 0.30, C.y - 0.30, C.z - 0.30]); N = int(0.62 / H)
_ax = [LO[i] + H * np.arange(N) for i in range(3)]
X, Y, Z = np.meshgrid(*_ax, indexing="ij")
def grid(lo, hi, h):
    """격자 바꾸기(긴 머리·꼬리머리는 머리 상자 밖까지). lo·hi 는 머리 중심 기준"""
    global LO, H, X, Y, Z, TH
    H = h; LO = np.array([C.x + lo[0], C.y + lo[1], C.z + lo[2]])
    X, Y, Z = np.meshgrid(*[LO[i] + H * np.arange(int((hi[i] - lo[i]) / H)) for i in range(3)], indexing="ij")
    TH = np.degrees(np.arctan2(X - C.x, -(Y - C.y)))
def ell(c, r):   # 타원체 거리(근사)
    px, py, pz = (X - c[0]) / r[0], (Y - c[1]) / r[1], (Z - c[2]) / r[2]
    k0 = np.sqrt(px * px + py * py + pz * pz)
    k1 = np.sqrt((px / r[0]) ** 2 + (py / r[1]) ** 2 + (pz / r[2]) ** 2) + 1e-9
    return k0 * (k0 - 1) / k1
def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def sstep(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
TH = np.degrees(np.arctan2(X - C.x, -(Y - C.y)))   # 방위: 0=정면, ±180=뒤
def head_out(top=0.038, side=0.042, back=0.048):
    """머리를 감싸는 바깥 덩어리: 정수리·뒤통수가 넉넉한 둥근 버섯 모양"""
    return ell((C.x, C.y + (back - side) * 0.5, C.z + top * 0.35), (R.x + side, R.y + (back + side) * 0.5, R.z + top))
def bottom(z_side, z_back, z_front=None):
    """덩어리 아래 끝 높이(방위에 따라): 옆 z_side → 뒤 z_back 로 부드럽게. 위쪽만 남긴다(거리: 아래면 +)"""
    a = np.abs(TH); zb = z_side + (z_back - z_side) * sstep(95, 165, a)
    if z_front is not None: zb = z_front + (zb - z_front) * sstep(40, 70, a)
    return zb - Z
def face_open(z_bang, xw, slope=0.0, curve=0.012, notches=(), round_=0.018):
    """얼굴 창: 앞쪽(y<중심)에서 |x|<xw, z<앞머리 끝. slope: 앞머리 끝을 비스듬히(+x 쪽이 높게), notches: 앞머리 끝 갈라짐 x 위치"""
    xn = (X - C.x) / xw
    zb = z_bang + slope * xn + curve * xn * xn
    d = np.maximum(np.abs(X - C.x) - xw, Z - zb)          # 2D 사각형(위 끝 zb, 아래는 끝없이)
    d = np.maximum(d, (Y - C.y) + 0.06)                   # 앞쪽만
    for x0, depth in notches:                             # 앞머리 끝을 살짝 가르는 V 홈
        w = 0.006 + 0.012 * np.clip(1 - (Z - zb) / depth, 0, 1) * (depth > 0.04)   # 깊은 홈은 넓게(뾰족한 갈래)
        v = np.maximum(np.abs(X - C.x - x0) - w, np.maximum(Z - zb - depth, (Y - C.y) + 0.06))
        d = np.minimum(d, v)
    return d - 0.0   # 음수 = 깎을 곳
def carve(solid, hole, k=0.012): return smax(solid, -hole, k)
def to_mesh(F, name):
    v, f, _, _ = marching_cubes(F, 0.0, spacing=(H, H, H))
    v = v + LO
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in v], [], [tuple(t) for t in f]); me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me)
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o

# ---- 모양 ----
# 첫 세 사서(2026-12-25 다듬기): 모양·색은 큐 양이 고른 그대로(투블럭·흰 단발·금발 옆넘김, 매끈한 한 덩어리).
# 네모로 파인 얼굴 창 → 둥근 아치, 앞머리는 도톰한 갈래(끝이 둥글게 모임), 잘린 정수리 고침
def arch(z_bang, xw, zs=-0.03, slope=0.0, scallop=(), depth=0.014, soft=0.05):
    """둥근 얼굴 창(음수 = 깎을 곳). scallop: 앞머리 갈래 경계 x 들 — 갈래마다 끝이 볼록하게 내려오고 경계는 살짝 올라간다"""
    x = X - C.x; zb = z_bang + slope * x / xw - soft * np.clip(np.abs(x) / xw - 0.62, 0, 1) ** 2 * 6
    if len(scallop):
        e = np.array([-xw * 1.15, *scallop, xw * 1.15]); k = np.clip(np.searchsorted(e, x.ravel()).reshape(x.shape) - 1, 0, len(e) - 2); u = np.clip((x - e[k]) / (e[k + 1] - e[k]), 0, 1); zb = zb - depth * np.sin(np.pi * u) ** 0.7
    w = xw + 0.012 * np.clip((C.z + zs - Z) / 0.1, 0, 1)   # 볼 아래로 갈수록 조금 넓게
    return np.maximum(smax(np.abs(x) - w, Z - zb, 0.03), (Y - C.y) + 0.06)
TALL = ((-0.31, -0.32, -0.30), (0.31, 0.33, 0.37), 0.0035)
def s_mushroom(swept=True, tuft=True):
    """남자 옆넘김: 비스듬한 앞머리 세 갈래, 귀 중간까지 옆머리, 목덜미가 안으로 모이는 뒷머리, 뒤로 뻗친 한 줌"""
    F = head_out(0.042, 0.042, 0.05); F = smax(F, bottom(C.z - 0.05, C.z - 0.17), 0.028)
    F = carve(F, arch(C.z + 0.062, 0.162, slope=0.036, scallop=(-0.055, 0.068), depth=0.02, soft=0.035), 0.016)
    a = chain([(P(-0.01, 0.06, 0.232), 0.045), (P(0.0, 0.14, 0.27), 0.034), (P(0.02, 0.2, 0.285), 0.016), (P(0.035, 0.235, 0.275), 0.004)], 0.03)
    return smin(F, a, 0.045)
def s_bob():
    """여자 단발: 턱까지 내려오는 둥근 단발, 갈래진 일자 앞머리, 끝은 안으로 말리고 얼굴 옆 머리가 볼을 감쌈"""
    F = smin(head_out(0.042, 0.046, 0.05), ell((C.x, C.y + 0.02, C.z - 0.07), (R.x + 0.054, R.y + 0.047, 0.17)), 0.05)
    F = smax(F, bottom(C.z - 0.178, C.z - 0.165), 0.04)
    return carve(F, arch(C.z + 0.044, 0.152, scallop=(-0.08, 0.0, 0.08), depth=0.014, soft=0.03), 0.016)
def s_twoblock():
    """남자 투블럭: 옆·뒤는 짧은 아랫단, 그 위를 볼륨 있는 윗머리가 덮어 층이 진다. 앞머리 네 갈래를 한쪽으로 살짝 넘김"""
    under = ell((C.x, C.y + 0.004, C.z), (R.x + 0.013, R.y + 0.014, R.z + 0.012)); under = smax(under, bottom(C.z - 0.075, C.z - 0.165, C.z - 0.03), 0.012)
    under = carve(under, face_open(C.z + 0.09, 0.172, curve=0.0), 0.01)   # 이마엔 안 비치게 앞머리보다 위까지 비운다
    top = ell((C.x, C.y + 0.01, C.z + 0.04), (R.x + 0.036, R.y + 0.05, R.z + 0.06)); top = smax(top, bottom(C.z + 0.035, C.z - 0.012, C.z - 0.12) - 0.012 * np.abs(np.sin(np.radians(TH) * 3.5)) * (np.abs(TH) > 60), 0.018)
    top = carve(top, arch(C.z + 0.062, 0.196, slope=0.03, scallop=(-0.105, -0.018, 0.075), depth=0.026, soft=0.02), 0.012)
    return np.minimum(top, under)   # 날카롭게 합쳐 층이 보이게
TWO_SHADE = {"kyu": 0.024}   # 머리에서 이만큼(바깥으로) 이내인 면 = 아랫단 → 조금 밝은 색(민 머리 느낌)
def ahoge():   # 바보털: 정수리에서 앞으로 휘는 작은 한 가닥
    return smin(ell((C.x, C.y - 0.02, C.z + R.z + 0.05), (0.008, 0.03, 0.02)), ell((C.x, C.y - 0.055, C.z + R.z + 0.06), (0.007, 0.02, 0.012)), 0.01)
STYLES = {   # 이름: (거리장 함수, 머리색) — 색은 분명하게(검정·하양·금발)
    "kyu": (s_twoblock, "2a2636"),                                   # 첫 번째 사서(남): 검은 투블럭
    "lib2": (s_bob, "eeecf3"),                                       # 두 번째 사서(여): 흰 단발
    "lib3": (lambda: s_mushroom(swept=True, tuft=True), "f2c14e"),  # 세 번째 사서(남): 금발, 옆으로 넘긴 앞머리 + 뒤 뻗침
}

# ---- 새 머리 모양(2026-12-25 작업장): 넷째 사서부터. 꼬리머리는 뼈 hair.l·hair.r·hair.b 에 실려 흔들린다(js/stage/characters.js sway) ----
TAIL = {"hair.b": (0, C.y + 0.17, C.z + 0.06), "hair.l": (0.2, C.y + 0.03, C.z + 0.09), "hair.r": (-0.2, C.y + 0.03, C.z + 0.09)}
def P(x, y, z): return np.array([C.x + x, C.y + y, C.z + z])
def cap(a, b, ra, rb):
    """굵기가 변하는 캡슐"""
    d = b - a; L = float(d @ d) + 1e-9; t = np.clip(((X - a[0]) * d[0] + (Y - a[1]) * d[1] + (Z - a[2]) * d[2]) / L, 0, 1)
    return np.sqrt((X - a[0] - t * d[0]) ** 2 + (Y - a[1] - t * d[1]) ** 2 + (Z - a[2] - t * d[2]) ** 2) - (ra + (rb - ra) * t)
def chain(pts, k=0.02):
    """[(점, 굵기)…] 을 잇는 가닥"""
    F = None
    for (a, ra), (b, rb) in zip(pts, pts[1:]): f = cap(a, b, ra, rb); F = f if F is None else smin(F, f, k)
    return F
def union(*fs, k=0.02):
    F = fs[0]
    for f in fs[1:]: F = smin(F, f, k)
    return F
def grooves(F, n, depth, zmax=0.16, phase=0.0, sharp=3.0):
    """빗질한 결: 방위로 도는 얕은 홈(정수리에 가까울수록 옅게)"""
    a = np.abs(np.sin(np.radians(TH) * n / 2 + phase)) ** sharp
    return F + depth * a * np.clip((zmax - (Z - C.z)) / 0.12, 0, 1)
def FACE(zb=0.03, xw=0.152, slope=0.0, curve=0.0, notches=()):
    """둥근 얼굴 창(arch): notches 의 x 가 앞머리 갈래 경계"""
    return arch(C.z + zb + (0.014 if notches else 0), xw, slope=slope, scallop=sorted(x for x, _ in notches), depth=0.018, soft=0.03)
LONG = ((-0.36, -0.31, -0.56), (0.36, 0.47, 0.34), 0.0046)
def h_pony():
    """높은 포니테일: 머리에 붙게 묶어 올리고 옆머리 두 가닥, 뒤로 크게 휘어 내려오는 꼬리"""
    grid(*LONG); b = head_out(0.028, 0.028, 0.03); b = smax(b, bottom(C.z - 0.09, C.z - 0.15), 0.02); b = grooves(b, 26, 0.004, 0.24)
    b = carve(b, FACE(0.045, 0.15, slope=-0.045, curve=0.0, notches=((-0.05, 0.03), (0.06, 0.022))), 0.012)
    side = [chain([(P(s * 0.205, -0.115, 0.05), 0.024), (P(s * 0.225, -0.115, -0.08), 0.022), (P(s * 0.205, -0.125, -0.175), 0.008)]) for s in (1, -1)]
    t = chain([(P(0, 0.19, 0.17), 0.05), (P(0, 0.29, 0.2), 0.07), (P(0, 0.36, 0.1), 0.085), (P(0, 0.36, -0.06), 0.08), (P(0.01, 0.32, -0.2), 0.055), (P(0.03, 0.34, -0.3), 0.012)], 0.05)
    a = np.arctan2(X - C.x, Y - C.y - 0.3); t = t + 0.007 * np.abs(np.sin(a * 5)) ** 2
    return union(b, *side, k=0.015), t, t
def h_twin():
    """양갈래: 귀 위에서 묶은 두 꼬리가 옆으로 부풀었다 가늘어짐 + 가지런한 앞머리"""
    grid((-0.43, -0.31, -0.45), (0.43, 0.36, 0.34), 0.0046); b = head_out(0.032, 0.028, 0.03); b = smax(b, bottom(C.z - 0.05, C.z - 0.12), 0.02); b = carve(b, FACE(0.03, 0.155, curve=0.012, notches=((-0.09, 0.03), (-0.03, 0.02), (0.03, 0.02), (0.09, 0.03))), 0.008)
    ts = [chain([(P(s * 0.225, 0.03, 0.1), 0.036), (P(s * 0.285, 0.05, 0.08), 0.058), (P(s * 0.31, 0.07, -0.05), 0.064), (P(s * 0.29, 0.07, -0.2), 0.05), (P(s * 0.31, 0.05, -0.33), 0.03), (P(s * 0.285, 0.03, -0.39), 0.008)], 0.04) for s in (1, -1)]
    t = np.minimum(*ts); t = t + 0.005 * np.abs(np.sin((Z - C.z) * 22 + np.abs(X) * 30)) ** 2
    return b, t, t
def h_bun():
    """만두머리 둘 + 옆머리 가닥"""
    b = head_out(0.032, 0.03, 0.034); b = smax(b, bottom(C.z - 0.07, C.z - 0.15), 0.02); b = grooves(b, 22, 0.004, 0.2)
    b = carve(b, FACE(0.04, 0.152, curve=0.02, notches=((0.0, 0.032), (-0.07, 0.022), (0.07, 0.022))), 0.008)
    side = [chain([(P(s * 0.2, -0.12, 0.04), 0.022), (P(s * 0.215, -0.13, -0.07), 0.02), (P(s * 0.195, -0.135, -0.13), 0.007)]) for s in (1, -1)]
    bs = []
    for s in (1, -1):
        c = P(s * 0.155, 0.055, 0.225); q = np.sqrt((X - c[0]) ** 2 + (Y - c[1]) ** 2 + (Z - c[2]) ** 2); sw = np.arctan2(Z - c[2], X - c[0]); bs.append(q - 0.082 + 0.006 * np.abs(np.sin(sw * 1.5 + (Y - c[1]) * 40)) ** 3)
    return union(b, *side, k=0.015), np.minimum(*bs), None
def h_hime():
    """히메컷: 일자 앞머리, 턱에서 자른 옆머리, 허리까지 곧은 뒷머리"""
    grid(*LONG); b = head_out(0.034, 0.034, 0.04)
    bk = ell((C.x, C.y + 0.075, C.z - 0.2), (0.235, 0.165, 0.42)); bk = smax(bk, 0.035 - (Y - C.y), 0.03); bk = smax(bk, (C.z - 0.47) - Z, 0.012); bk = smax(bk, Z - (C.z + 0.1), 0.05)
    b2 = smin(smax(b, bottom(C.z - 0.1, C.z - 0.15), 0.02), bk, 0.03); b2 = grooves(b2, 34, 0.0045, 0.12)
    b2 = carve(b2, FACE(0.022, 0.148, curve=0.004, notches=((-0.05, 0.012), (0.05, 0.012))), 0.005)
    lock = []
    for s in (1, -1):
        q = np.maximum(np.abs(X - C.x - s * 0.205) - 0.03, np.abs(Y - C.y + 0.095) - 0.055); q = np.maximum(q, np.maximum(Z - (C.z + 0.06), (C.z - 0.165) - Z)); lock.append(q - 0.012)
    return union(b2, *lock, k=0.012), None, None
def h_wave():
    """어깨까지 오는 물결 머리, 옆 가르마"""
    grid((-0.34, -0.32, -0.42), (0.34, 0.36, 0.34), 0.0042); b = smin(head_out(0.044, 0.044, 0.05), ell((C.x, C.y + 0.05, C.z - 0.13), (R.x + 0.055, R.y + 0.03, 0.21)), 0.06)
    w = np.clip((0.06 - (Z - C.z)) / 0.2, 0, 1); b = b - w * (0.014 * np.sin((Z - C.z) * 62 + np.radians(TH) * 1.0)) + w * 0.008 * np.abs(np.sin(np.radians(TH) * 7)) ** 2
    b = smax(b, (C.z - 0.3 + 0.018 * np.sin(np.radians(TH) * 9)) - Z, 0.02); b = carve(b, ell((C.x, C.y - 0.2, C.z - 0.24), (0.17, 0.2, 0.2)), 0.02)   # 턱·목 앞은 비운다
    b = carve(b, FACE(0.05, 0.158, slope=0.045, curve=-0.01, notches=((-0.04, 0.035), (0.05, 0.022))), 0.012)
    return b, None, None
def h_curly():
    """곱슬: 크고 작은 동글동글한 곱슬이 머리를 덮음"""
    b = smax(head_out(0.016, 0.014, 0.018), bottom(C.z - 0.06, C.z - 0.15), 0.015); b = carve(b, FACE(0.055, 0.16), 0.01); F = b; g = math.pi * (3 - math.sqrt(5)); n = 120
    for i in range(n):
        z = 1 - (i + 0.5) / n * 1.62; r = math.sqrt(max(0, 1 - z * z)); a = i * g; d = np.array([math.cos(a) * r, math.sin(a) * r, z]); front = d[1] < -0.35
        if front and z < 0.30: continue
        if z < -0.05 and d[1] < 0.05: continue
        q = P(d[0] * (R.x + 0.02), d[1] * (R.y + 0.022) + 0.004, d[2] * (R.z + 0.026)); rr = 0.036 + 0.011 * math.sin(i * 2.4); F = smin(F, np.sqrt((X - q[0]) ** 2 + (Y - q[1]) ** 2 + (Z - q[2]) ** 2) - rr, 0.008)
    return F, None, None
def h_wolf():
    """울프컷: 삐죽삐죽 뻗친 윗머리와 목덜미"""
    grid((-0.36, -0.35, -0.36), (0.36, 0.38, 0.36), 0.0042); b = smax(head_out(0.03, 0.026, 0.03), bottom(C.z - 0.03, C.z - 0.13), 0.02); b = carve(b, FACE(0.05, 0.158, slope=0.02), 0.01); F = b
    def tuft(th, z0, out, z1, r=0.05, ln=1.0):
        t = math.radians(th); s, c = math.sin(t), -math.cos(t); k = math.sqrt(max(0.05, 1 - (z0 / 0.25) ** 2)); a = P(s * R.x * k * 0.93, c * R.y * k * 0.93, z0); m = P(s * (R.x * k + out * 0.55), c * (R.y * k + out * 0.55), z0 + (z1 - z0) * 0.4); e = P(s * (R.x * k + out), c * (R.y * k + out), z1)
        return chain([(a, r), (m, r * 0.72), (e, 0.003)], 0.02)
    for th, z0, out, z1, r in ((-28, 0.16, 0.055, 0.045, 0.042), (4, 0.17, 0.06, 0.03, 0.045), (34, 0.16, 0.055, 0.05, 0.042), (62, 0.1, 0.06, -0.02, 0.045), (-60, 0.1, 0.06, -0.02, 0.045), (88, 0.02, 0.055, -0.12, 0.042), (-88, 0.02, 0.055, -0.12, 0.042),
                               (120, 0.12, 0.1, 0.1, 0.055), (-120, 0.12, 0.1, 0.1, 0.055), (165, 0.15, 0.12, 0.15, 0.058), (-158, 0.05, 0.12, -0.0, 0.055), (140, 0.02, 0.11, -0.05, 0.055), (112, -0.06, 0.08, -0.2, 0.045), (-112, -0.06, 0.08, -0.2, 0.045), (150, -0.1, 0.09, -0.27, 0.05), (180, -0.1, 0.1, -0.3, 0.052), (-150, -0.1, 0.09, -0.27, 0.05), (20, 0.225, 0.02, 0.29, 0.05), (-150, 0.215, 0.07, 0.29, 0.055), (110, 0.215, 0.07, 0.28, 0.052)):
        F = smin(F, tuft(th, z0, out, z1, r), 0.018)
    F = np.maximum(F, -np.maximum(np.maximum(np.abs(X - C.x) - 0.14, Z - (C.z + 0.035)), (Y - C.y) + 0.12))
    return F, None, None
def h_slick():
    """넘긴 머리: 이마를 드러내고 뒤로 빗어 넘긴 결, 흘러내린 한 가닥"""
    b = ell((C.x, C.y + 0.03, C.z + 0.03), (R.x + 0.022, R.y + 0.03, R.z + 0.045)); b = smax(b, bottom(C.z - 0.03, C.z - 0.14), 0.015)
    ln = np.abs(np.sin((X - C.x) * 62)) ** 2; b = b + 0.007 * ln * np.clip((Z - C.z + 0.02) / 0.1, 0, 1); b = carve(b, FACE(0.112, 0.2, curve=-0.035), 0.012)
    q = smin(b, ell((C.x, C.y - 0.13, C.z + 0.175), (0.15, 0.085, 0.052)), 0.03); q = q + 0.006 * ln * np.clip((Z - C.z - 0.08) / 0.08, 0, 1)
    st = chain([(P(0.05, -0.2, 0.17), 0.016), (P(0.075, -0.255, 0.11), 0.014), (P(0.06, -0.255, 0.05), 0.004)], 0.01)
    return union(q, st, k=0.01), None, None
def h_braid():
    """땋은 머리: 한쪽 어깨 앞으로 넘긴 굵은 땋음"""
    grid(*LONG); b = head_out(0.034, 0.034, 0.038); b = smax(b, bottom(C.z - 0.1, C.z - 0.17), 0.02); b = grooves(b, 24, 0.004, 0.2); b = carve(b, FACE(0.045, 0.15, slope=0.05, curve=0.0, notches=((-0.06, 0.05), (0.03, 0.03))), 0.01)
    F = None; path = [P(0.17, 0.1, -0.13), P(0.235, 0.03, -0.17), P(0.245, -0.06, -0.22), P(0.225, -0.115, -0.28), P(0.205, -0.135, -0.35), P(0.195, -0.135, -0.42)]; n = 9
    for i in range(n):
        u = i / (n - 1) * (len(path) - 1); j = min(int(u), len(path) - 2); q = path[j] + (path[j + 1] - path[j]) * (u - j); r = 0.05 * (1 - 0.32 * i / n)
        for s in (1, -1): e = ell((q[0] + s * r * 0.42, q[1], q[2]), (r * 0.78, r * 0.85, r * 0.72)); F = e if F is None else smin(F, e, 0.006)
    end = chain([(P(0.195, -0.135, -0.445), 0.022), (P(0.195, -0.137, -0.485), 0.03), (P(0.195, -0.135, -0.525), 0.006)], 0.01)
    return b, np.minimum(F, end), np.minimum(F, end)
MORE = {"pony": (h_pony, "7a4630"), "twin": (h_twin, "e79aae"), "bun": (h_bun, "4a2f3f"), "hime": (h_hime, "23253a"), "wave": (h_wave, "c98a4b"), "curly": (h_curly, "8a4a2c"), "wolf": (h_wolf, "6f7d8f"), "slick": (h_slick, "5c4636"), "braid": (h_braid, "a9863f")}
# 머리끈(장서복 색): 이름 → [(자리, 축, 반지름)]
TIES = {"pony": [((0, 0.225, 0.185), (0, 1, 0.15), 0.052)], "twin": [((s * 0.235, 0.033, 0.098), (s, 0, -0.2), 0.041) for s in (1, -1)], "braid": [((0.195, -0.135, -0.437), (0, 0, 1), 0.026)], "bun": [((s * 0.13, 0.045, 0.185), (s * 0.55, 0.15, 1), 0.06) for s in (1, -1)]}
def tail_weight(o, name):
    """꼬리 부분 꼭짓점을 흔들리는 뼈로 넘김(머리에서 멀어질수록)"""
    reach = {"pony": ("hair.b", lambda v: (v.y - C.y - 0.2) / 0.12), "hime": ("hair.b", lambda v: (C.z - 0.12 - v.z) / 0.3 * 0.8 if v.y > C.y - 0.02 else 0), "wave": ("hair.b", lambda v: (C.z - 0.12 - v.z) / 0.3 * 0.5), "twin": (None, lambda v: (abs(v.x) - 0.235) / 0.04), "braid": ("hair.l", lambda v: (C.z - 0.13 - v.z) / 0.2 if v.x > 0.1 else 0)}.get(name)
    if not reach: return
    G_ = {b: o.vertex_groups.new(name=b) for b in TAIL}; hd = o.vertex_groups["head"]
    for v in o.data.vertices:
        w = max(0.0, min(1.0, reach[1](v.co)))
        if w > 0: b = reach[0] or ("hair.l" if v.co.x > 0 else "hair.r"); G_[b].add([v.index], w, "REPLACE"); hd.add([v.index], 1 - w, "REPLACE")
def tail_bones():
    bpy.context.view_layer.objects.active = RIG; bpy.ops.object.mode_set(mode="EDIT"); eb = RIG.data.edit_bones; inv = RIG.matrix_world.inverted()
    for n, p in TAIL.items(): b = eb.new(n); b.head = inv @ Vector(p); b.tail = b.head + (inv.to_3x3() @ Vector((0, 0, 0.1))); b.parent = eb["head"]
    b = eb.new("cape.b"); b.head = inv @ Vector((0, 0.1, 0.45)); b.tail = b.head + (inv.to_3x3() @ Vector((0, 0, 0.1))); b.parent = eb["chest"]   # 망토(outfits.py cape)
    bpy.ops.object.mode_set(mode="OBJECT")
def tie(name, hat):
    """머리끈 고리 → 머리카락 메시에 붙임(재질 cloth)"""
    out = []
    for p, ax, r in TIES.get(name, []):
        if hat and name == "bun": continue
        bpy.ops.mesh.primitive_torus_add(major_segments=20, minor_segments=8, major_radius=r, minor_radius=0.013, location=(C.x + p[0], C.y + p[1], C.z + p[2]), rotation=Vector(ax).to_track_quat("Z", "Y").to_euler()); o = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); bpy.ops.object.shade_smooth()
        o.data.materials.append(bpy.data.materials.get("cloth") or mat("cloth", "8a8a8a")); g = o.vertex_groups.new(name="head"); g.add(range(len(o.data.vertices)), 1.0, "REPLACE"); out.append(o)
    return out
def more(name):
    global LO, H, X, Y, Z, TH
    fn, col = MORE[name]; keep = (LO, H, X, Y, Z, TH); F, ex, exh = fn()
    for hat in (False, True):
        E_ = exh if hat else ex; A_ = hatted(F) if hat else F
        if hat and name in ("hime", "wave"): A_ = drop(A_, F)   # 모자 밑으로 나오는 긴 머리는 그대로
        if E_ is not None: A_ = smin(A_, E_, 0.012)
        o = bake(A_, name + ("_hat" if hat else ""), col, name, 5200 if name in ("curly", "wolf", "braid", "pony", "twin") else 4200); nm = o.name; T_ = tie(name, hat)
        if T_:
            for x in bpy.context.scene.objects: x.select_set(False)
            for x in T_: x.select_set(True)
            o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.join(); o = bpy.context.object; o.name = o.data.name = nm
        tail_weight(o, name)
    LO, H, X, Y, Z, TH = keep

def drop(A_, F):
    """모자 아래(귀 높이부터)는 원래 부피로 되돌림: 긴 머리·단발에 귀가 비치지 않게"""
    t_ = 1 - sstep(C.z - 0.07, C.z + 0.07, Z); return A_ * (1 - t_) + F * t_
def hatted(F):
    """모자 쓸 때 머리(Hair_<이름>_hat, 2026-12-10): 머리에 바짝 눌린 머리카락. 모자 둘레(챙 높이 반지름 ≈0.27)보다 안쪽이라
    부푼 옆머리·정수리·뻗침이 모자를 뚫고 나오지 않는다. 얼굴 창·앞머리 끝은 그대로"""
    return smax(F, ell((C.x, C.y + 0.004, C.z), (R.x + 0.03, R.y + 0.034, R.z + 0.026)), 0.012)
def halo(h, color):
    """천사링: 정수리 앞쪽 띠 모양 면들에 밝은 재질(머리색 + 흰색 섞기)"""
    c = [int(color[i:i + 2], 16) for i in (0, 2, 4)]; lum = sum(c) / 765
    hl = "".join("%02x" % int(x + (255 - x) * 0.45) for x in c) if lum < 0.8 else "c9d0e6"
    m = mat("hair_hl", hl); idx = len(h.data.materials)
    n = 0
    for p in h.data.polygons:
        v = p.center - C; th = math.degrees(math.atan2(v.x, -v.y)); ph = math.degrees(math.asin(max(-1, min(1, v.z / (v.length or 1)))))
        band = 50 - 12 * (abs(th) / 70) ** 2
        if abs(th) < 70 and band - 4 < ph < band + 4 and v.length > R.z: p.material_index = idx; n += 1
    return m if n else None
def bake(F, name, color, mname=None, faces=5000):
    mname = mname or name   # 재질 이름(모자용 눌린 머리도 같은 머리색 재질: js 머리색 바꾸기가 hair_<모양> 을 찾는다)
    h = to_mesh(F, "Hair_" + name); h.data.name = h.name
    for o in bpy.context.scene.objects: o.select_set(False)
    h.select_set(True); bpy.context.view_layer.objects.active = h
    s = h.modifiers.new("s", "SMOOTH"); s.factor = 0.5; s.iterations = 3; bpy.ops.object.modifier_apply(modifier="s")
    d = h.modifiers.new("d", "DECIMATE"); d.ratio = min(1.0, faces / max(1, len(h.data.polygons))); bpy.ops.object.modifier_apply(modifier="d")
    bpy.ops.object.shade_smooth(); h.data.materials.append(mat("hair_" + mname, color))
    if mname in TWO_SHADE:   # 투블럭 아랫단: 머리 표면 가까운 면에 밝은 재질
        c = [int(color[i:i + 2], 16) for i in (0, 2, 4)]
        h.data.materials.append(mat("hair_" + mname + "_under", "".join("%02x" % int(x + (255 - x) * 0.22) for x in c)))
        for p in h.data.polygons:
            q = p.center - C; k = math.sqrt((q.x / R.x) ** 2 + (q.y / R.y) ** 2 + (q.z / R.z) ** 2)
            if (k - 1) * R.x < TWO_SHADE[mname] and p.center.z < C.z + 0.04: p.material_index = 1
    # 천사링(halo)은 줄임 메시에서 들쭉날쭉해 보여 뺐다 — 윤기는 툰 셰이딩으로
    g = h.vertex_groups.new(name="head"); g.add(range(len(h.data.vertices)), 1.0, "REPLACE")
    h.parent = RIG; a = h.modifiers.new("Armature", "ARMATURE"); a.object = RIG
    print("hair", name, len(h.data.polygons))
    return h

tail_bones()
for nm in MORE:
    if ONLY is None or nm in ONLY: more(nm)
grid(*TALL)
for nm, (fn, col) in STYLES.items():
    if ONLY and nm not in ONLY: continue
    F = fn(); bake(F, nm, col)
    bake(drop(hatted(F), F) if nm == "lib2" else hatted(F), nm + "_hat", col, nm)
for o in bpy.context.scene.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_selection=True, export_animations=False, export_skins=True, export_apply=False)
print("OK", OUT)
