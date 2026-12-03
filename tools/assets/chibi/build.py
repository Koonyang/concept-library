# 꼬마 사서 기본 몸(키 약 1.3, z 위, 정면 -y, T 자세) → GLB. 치수는 dims.py
# 기준(2026-12-03 큐 양): 매끈한 장난감 피규어풍 — 구에 가까운 큰 머리, 크고 아래쪽에 놓인 눈(굵은 윗속눈썹 선·반짝임 둘),
# 작은 입, 통 같은 몸통(아래로 살짝 넓어짐)·짧은 목, 곧은 다리, 손목 구분 없는 젤리 팔, 뭉툭한 발(신발이 덮음).
import bpy, bmesh, sys, math
from mathutils import Vector
OUT = sys.argv[sys.argv.index("--")+1]
bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name, rgb):
    m = bpy.data.materials.new(name); m.use_nodes = True
    m.use_backface_culling = True
    b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*rgb, 1); b.inputs["Roughness"].default_value = 0.8
    return m
def srgb(h):
    c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92) if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)
SKIN, WHITE, DARK, IRIS, IRIS2, BLUSH = (mat("skin", srgb("f8dfcf")), mat("eye_white", srgb("ffffff")), mat("line", srgb("2a1a1a")),
    mat("iris", srgb("6b3a22")), mat("iris_dark", srgb("2e1610")), mat("blush", srgb("f4b3a6")))

# --- 몸: 거리장(SDF) 한 덩어리 — 통 같은 몸통(아래로 살짝 넓어짐), 짧은 목, 곧은 다리, 손목 구분 없는 젤리 팔 ---
import os, numpy as np
from skimage.measure import marching_cubes
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from dims import *
def ell(c, r, name):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=1, location=c)
    o = bpy.context.object; o.scale = r; bpy.ops.object.transform_apply(scale=True); o.name = name; return o
H = 0.0055; LO = np.array([-0.5, -0.2, -0.02]); NX, NY, NZ = int(1.0 / H), int(0.4 / H), int(0.95 / H)
X, Y, Z = np.meshgrid(LO[0] + H * np.arange(NX), LO[1] + H * np.arange(NY), LO[2] + H * np.arange(NZ), indexing="ij")
def smin(a, b, k): h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def cone(a, b, ra, rb):   # 굵기가 변하는 캡슐
    a, b = np.array(a), np.array(b); ba = b - a; L2 = ba.dot(ba)
    t = np.clip(((X - a[0]) * ba[0] + (Y - a[1]) * ba[1] + (Z - a[2]) * ba[2]) / L2, 0, 1)
    return np.sqrt((X - a[0] - t * ba[0]) ** 2 + (Y - a[1] - t * ba[1]) ** 2 + (Z - a[2] - t * ba[2]) ** 2) - (ra + (rb - ra) * t)
def ellf(c, r):
    px, py, pz = (X - c[0]) / r[0], (Y - c[1]) / r[1], (Z - c[2]) / r[2]
    k0 = np.sqrt(px * px + py * py + pz * pz); k1 = np.sqrt((px / r[0]) ** 2 + (py / r[1]) ** 2 + (pz / r[2]) ** 2) + 1e-9
    return k0 * (k0 - 1) / k1
def trunk(z0, z1, w0, w1, d0, d1, rr):   # 둥근 모서리 통: 아래(z0) 폭 w0·두께 d0 → 위(z1) w1·d1
    t = np.clip((Z - z0) / (z1 - z0), 0, 1); w = w0 + (w1 - w0) * t; d = d0 + (d1 - d0) * t
    qx, qy, qz = np.abs(X) - w + rr, np.abs(Y) - d + rr, np.abs(Z - (z0 + z1) / 2) - (z1 - z0) / 2 + rr
    return np.sqrt(np.maximum(qx, 0) ** 2 + np.maximum(qy, 0) ** 2 + np.maximum(qz, 0) ** 2) + np.minimum(np.maximum(np.maximum(qx, qy), qz), 0) - rr
F = trunk(CROTCH - 0.02, SHOULDER, 0.128, 0.102, 0.088, 0.074, 0.055)
F = smin(F, cone((0, 0, SHOULDER - 0.05), (0, 0, 0.855), 0.042, 0.038), 0.02)                       # 짧은 목
for s in (1, -1):
    F = smin(F, cone((LEG_X * s, 0, CROTCH + 0.02), (LEG_X * s, 0, 0.08), 0.058, 0.052), 0.03)    # 곧은 다리
    F = smin(F, ellf((LEG_X * s, -0.024, 0.048), (0.062, 0.094, 0.054)), 0.02)                      # 뭉툭한 발(신발이 덮음)
    # 팔 = 손과 하나인 젤리 같은 통(손목 구분 없음, 끝만 둥글게·살짝 통통)
    F = smin(F, cone((0.07 * s, 0, ARM_Z + 0.01), (0.24 * s, 0, ARM_Z), 0.05, 0.046), 0.035)
    F = smin(F, cone((0.24 * s, 0, ARM_Z), ((ARM_END - 0.049) * s, 0, ARM_Z - 0.004), 0.046, 0.049), 0.02)
v, f, _, _ = marching_cubes(F, 0.0, spacing=(H, H, H)); v = v + LO
me = bpy.data.meshes.new("body"); me.from_pydata([tuple(p) for p in v], [], [tuple(t) for t in f]); me.update()
_b = bmesh.new(); _b.from_mesh(me); bmesh.ops.recalc_face_normals(_b, faces=_b.faces); _b.to_mesh(me); _b.free()
body = bpy.data.objects.new("body", me); bpy.context.collection.objects.link(body); body.data.materials.append(SKIN)
bpy.ops.object.select_all(action="DESELECT"); body.select_set(True); bpy.context.view_layer.objects.active = body
sm = body.modifiers.new("sm", "SMOOTH"); sm.factor = 0.5; sm.iterations = 3; bpy.ops.object.modifier_apply(modifier="sm")
dc = body.modifiers.new("dc", "DECIMATE"); dc.ratio = min(1.0, 16000 / len(body.data.polygons)); bpy.ops.object.modifier_apply(modifier="dc")
sm = body.modifiers.new("sm", "SMOOTH"); sm.factor = 0.5; sm.iterations = 2; bpy.ops.object.modifier_apply(modifier="sm")   # 줄인 뒤 가는 삼각형 다듬기(외곽선 긁힘 방지)
bpy.ops.object.shade_smooth()
for v in body.data.vertices:
    if v.co.z < 0.0: v.co.z = 0.0
print("body tris", sum(len(p.vertices) - 2 for p in body.data.polygons))
del X, Y, Z, F

# --- 머리: 구에 가깝게, 볼만 살짝 통통 ---
HC, HR = Vector((0, 0.004, 0.665)), Vector((0.212, 0.205, 0.205))
bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=40, radius=1, location=(0, 0, 0))
head = bpy.context.object; head.name = "head"
for v in head.data.vertices:
    x, y, z = v.co
    rx, ry, rz = HR
    if z < 0: rx *= 1 + 0.03 * (-z) ** 1.2; rz *= 0.95   # 아래쪽 볼살
    v.co = Vector((x * rx, y * ry, z * rz)) + HC
bpy.ops.object.shade_smooth(); head.data.materials.append(SKIN)
for s in (1, -1):   # 귀
    e = ell((0.206 * s, 0.02, 0.625), (0.028, 0.04, 0.05), "ear"); bpy.ops.object.shade_smooth(); e.data.materials.append(SKIN)
# 코는 없음: 외곽선 셰이더가 작은 혹을 동그라미로 그려서(피규어처럼 얼굴은 눈·입·볼만)

# --- 얼굴: 머리 표면에 붙인 얇은 판(눈·속눈썹·눈썹·입·볼터치) ---
from mathutils.bvhtree import BVHTree
_bm = bmesh.new(); _bm.from_mesh(head.data); BVH = BVHTree.FromBMesh(_bm)
def surf(x, z):  # 머리 앞 표면의 y (정면에서 쏜 광선)
    hit = BVH.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0)))
    return hit[0].y if hit[0] is not None else -0.2
def plate(name, ring_pts, centre, m, off):
    """닫힌 외곽선(ring_pts: (x,z) 목록)과 가운데 점으로 부채꼴 판을 만들어 얼굴 표면에 붙인다"""
    bm = bmesh.new(); c = bm.verts.new((centre[0], 0, centre[1])); R = 3; rings = []
    for k in range(1, R + 1):
        f = k / R; rings.append([bm.verts.new((centre[0] + (x - centre[0]) * f, 0, centre[1] + (z - centre[1]) * f)) for x, z in ring_pts])
    seg = len(ring_pts)
    for i in range(seg): bm.faces.new((c, rings[0][(i + 1) % seg], rings[0][i]))
    for a, b in zip(rings, rings[1:]):
        for i in range(seg): bm.faces.new((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    for v in me.vertices: v.co.y = surf(v.co.x, v.co.z) - off
    for poly in me.polygons: poly.flip()   # 면이 바깥(정면 -y)을 보게
    me.materials.append(m); return o
def oval(cx, cz, w, h, seg=28): return [(cx + w * math.cos(2 * math.pi * i / seg), cz + h * math.sin(2 * math.pi * i / seg)) for i in range(seg)]
def decal(name, cx, cz, w, h, m, off, seg=28): return plate(name, oval(cx, cz, w, h, seg), (cx, cz), m, off)
def lash(name, cx, cz, w, h, s, m, off):
    """굵은 윗속눈썹 선: 눈 위쪽 호(바깥 끝이 살짝 길고 들림) — 두께는 가운데가 가장 굵다"""
    out, inn = [], []
    for i in range(17):
        a = math.radians(12 + 156 * i / 16); t = math.sin(math.radians(156 * i / 16 + 12))
        x, z = math.cos(a), math.sin(a)
        if s * x > 0: x *= 1.12   # 바깥쪽(귀 쪽)으로 조금 길게
        out.append((cx + s * 0 + w * 1.08 * x, cz + h * (1.0 + 0.16 * t) * z + 0.004))
        inn.append((cx + w * 0.96 * x, cz + h * 0.9 * z))
    wing = (cx + s * w * 1.32, cz + h * 0.52)   # 바깥 꼬리
    ring = out + ([wing] if s > 0 else []) + inn[::-1] + ([wing] if s < 0 else [])
    return plate(name, ring, (cx, cz + h * 0.95), m, off)
for s in (1, -1):
    ex, ez, ew, eh = 0.083 * s, 0.6, 0.043, 0.05
    decal("eyewhite", ex, ez, ew, eh, WHITE, 0.0025)
    decal("iris", ex, ez - 0.002, ew * 0.86, eh * 0.9, IRIS, 0.0035)
    decal("iris2", ex, ez + 0.006, ew * 0.62, eh * 0.62, IRIS2, 0.0045)
    decal("pupil", ex, ez + 0.003, ew * 0.32, eh * 0.34, DARK, 0.0055)
    decal("hl", ex - 0.014 * s, ez + 0.02, 0.012, 0.013, WHITE, 0.0065, 14)
    decal("hl2", ex + 0.013 * s, ez - 0.022, 0.006, 0.006, WHITE, 0.0065, 12)
    lash("lash", ex, ez, ew, eh, s, DARK, 0.005)
    decal("brow", ex + 0.004 * s, ez + 0.085, 0.022, 0.0065, DARK, 0.002, 16)
    decal("blush", 0.128 * s, 0.548, 0.03, 0.017, BLUSH, 0.0015, 20)
mouth = [(0.011 * math.cos(math.pi * (1 + i / 12)), 0.529 + 0.006 * math.sin(math.pi * (1 + i / 12))) for i in range(13)]   # 작은 웃는 입(아래로 둥근 호)
mouth += [(x, z + 0.003) for x, z in mouth[::-1]]
plate("mouth", mouth, (0, 0.527), DARK, 0.002)
# 머리·얼굴을 새 자리로(몸이 길어진 만큼 위로)
for o in bpy.context.scene.objects:
    if o.type == "MESH" and o != body:
        for v in o.data.vertices: v.co.z += DZ
# 하나로 합치기
bpy.ops.object.select_all(action="SELECT"); bpy.context.view_layer.objects.active = body; bpy.ops.object.join()
o = bpy.context.object; o.name = "Chibi"
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_selection=False)
