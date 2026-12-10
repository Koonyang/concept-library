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
def s_mushroom(swept=False, tuft=False):
    """남자 짧은 버섯머리: 일자 앞머리(눈썹 위), 귀 중간까지 옆머리, 목덜미까지 뒷머리"""
    F = head_out()
    F = smax(F, bottom(C.z - 0.045, C.z - 0.175), 0.02)
    if swept: F = carve(F, face_open(C.z + 0.05, 0.158, slope=0.035, curve=0.0, notches=((0.07, 0.03), (-0.04, 0.02))))
    else: F = carve(F, face_open(C.z + 0.035, 0.158, notches=((-0.06, 0.022), (0.05, 0.022))))
    if tuft:   # 정수리 뒤쪽 뻗친 머리 한 줌
        t = ell((C.x + 0.01, C.y + 0.12, C.z + R.z + 0.035), (0.03, 0.06, 0.025)); F = smin(F, t, 0.03)
    return F
def s_bob():
    """여자 단발: 턱까지 내려오는 둥근 버섯 단발, 일자 앞머리, 끝은 안으로 말림"""
    F = smin(head_out(0.04, 0.046, 0.05), ell((C.x, C.y + 0.02, C.z - 0.07), (R.x + 0.052, R.y + 0.045, 0.17)), 0.05)
    F = smax(F, bottom(C.z - 0.175, C.z - 0.17), 0.02)
    F = carve(F, face_open(C.z + 0.03, 0.152, curve=0.008, notches=((-0.075, 0.024), (0.0, 0.018), (0.07, 0.024))))
    return F
def s_twoblock():
    """남자 투블럭(2026-12-03 큐 양): 옆·뒤는 머리에 붙은 짧은 아랫단, 그 위를 볼륨 있는 윗머리가 덮어 층이 진다.
    앞머리는 이마를 덮고 한쪽으로 살짝 넘김"""
    under = ell((C.x, C.y + 0.004, C.z), (R.x + 0.013, R.y + 0.014, R.z + 0.012))          # 짧게 민 아랫단
    under = smax(under, bottom(C.z - 0.07, C.z - 0.17, C.z - 0.02), 0.01)
    under = carve(under, face_open(C.z + 0.02, 0.165, curve=0.0), 0.008)
    top = ell((C.x, C.y + 0.01, C.z + 0.04), (R.x + 0.034, R.y + 0.048, R.z + 0.062))     # 위로 볼륨 있는 윗머리(옆으로는 덜 퍼짐)
    top = smax(top, bottom(C.z + 0.04, C.z - 0.01, C.z - 0.12), 0.012)                   # 옆은 관자놀이 높이에서 끊김(층), 앞은 내려와 앞머리
    top = carve(top, face_open(C.z + 0.03, 0.2, slope=0.035, curve=0.0, notches=((0.1, 0.05), (0.035, 0.06), (-0.035, 0.05), (-0.11, 0.045))), 0.006)
    for th0 in (62, -62, 95, -95, 130, -130, 165, -165):   # 윗머리 끝을 몇 갈래로 갈라 결 느낌
        t = math.radians(th0); px, py = C.x + math.sin(t) * (R.x + 0.036), C.y - math.cos(t) * (R.y + 0.045)
        w = ell((px, py, C.z + 0.04), (0.02, 0.02, 0.045))
        top = smax(top, -w, 0.008)
    return np.minimum(top, under)   # 날카롭게 합쳐 층이 보이게
TWO_SHADE = {"kyu": 0.024}   # 머리에서 이만큼(바깥으로) 이내인 면 = 아랫단 → 조금 밝은 색(민 머리 느낌)
def ahoge():   # 바보털: 정수리에서 앞으로 휘는 작은 한 가닥
    return smin(ell((C.x, C.y - 0.02, C.z + R.z + 0.05), (0.008, 0.03, 0.02)), ell((C.x, C.y - 0.055, C.z + R.z + 0.06), (0.007, 0.02, 0.012)), 0.01)
STYLES = {   # 이름: (거리장 함수, 머리색) — 색은 분명하게(검정·하양·금발)
    "kyu": (s_twoblock, "2a2636"),                                   # 첫 번째 사서(남): 검은 투블럭
    "lib2": (s_bob, "eeecf3"),                                       # 두 번째 사서(여): 흰 단발
    "lib3": (lambda: s_mushroom(swept=True, tuft=True), "f2c14e"),  # 세 번째 사서(남): 금발, 옆으로 넘긴 앞머리 + 뒤 뻗침
}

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
def bake(F, name, color, mname=None):
    mname = mname or name   # 재질 이름(모자용 눌린 머리도 같은 머리색 재질: js 머리색 바꾸기가 hair_<모양> 을 찾는다)
    h = to_mesh(F, "Hair_" + name); h.data.name = h.name
    for o in bpy.context.scene.objects: o.select_set(False)
    h.select_set(True); bpy.context.view_layer.objects.active = h
    s = h.modifiers.new("s", "SMOOTH"); s.factor = 0.5; s.iterations = 3; bpy.ops.object.modifier_apply(modifier="s")
    d = h.modifiers.new("d", "DECIMATE"); d.ratio = min(1.0, 5000 / max(1, len(h.data.polygons))); bpy.ops.object.modifier_apply(modifier="d")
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

for nm, (fn, col) in STYLES.items():
    if ONLY and nm not in ONLY: continue
    F = fn(); bake(F, nm, col)
    bake(hatted(F), nm + "_hat", col, nm)
for o in bpy.context.scene.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_selection=True, export_animations=False, export_skins=True, export_apply=False)
print("OK", OUT)
