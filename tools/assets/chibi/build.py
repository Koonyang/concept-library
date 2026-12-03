# 꼬마 사서 기본 몸(키 약 0.95, z 위, 정면 -y, T 자세) → GLB. 치수는 dims.py
# 기준(2026-12-03 큐 양): 큰 머리 2등신 몸(스킨 모디파이어) + 구에 가까운 머리, 크고 아래쪽에 놓인 눈(굵은 윗속눈썹 선·반짝임 둘), 작은 입.
# (몸을 피규어 비율로 늘렸던 판은 인게임에서 KayKit 적들과 등신이 안 맞아 되돌림)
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

sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__))); from dims import *
def ell(c, r, name):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=1, location=c)
    o = bpy.context.object; o.scale = r; bpy.ops.object.transform_apply(scale=True); o.name = name; return o

# --- 몸: 스킨 모디파이어(관절 점 + 반지름) ---
J = {  # 이름: (x, y, z, 반지름x, 반지름y)
 "pelvis": (0, 0, 0.17, 0.088, 0.075), "belly": (0, 0, 0.24, 0.100, 0.085), "chest": (0, 0, 0.34, 0.085, 0.070), "neck": (0, 0, 0.45, 0.040, 0.040),
}
pts, rad, edges = [], [], []
def add(p, r): pts.append(Vector(p)); rad.append(r); return len(pts) - 1
ip = add((0, 0, 0.225), (0.100, 0.090)); ib = add((0, 0, 0.295), (0.112, 0.100)); ic = add((0, 0, 0.385), (0.096, 0.084)); inn = add((0, 0, 0.505), (0.048, 0.046))
edges += [(ip, ib), (ib, ic), (ic, inn)]
for s in (1, -1):
    hj = add((0.068 * s, 0, 0.17), (0.062, 0.064)); kn = add((0.072 * s, 0, 0.10), (0.056, 0.058)); an = add((0.074 * s, -0.008, 0.045), (0.058, 0.064))
    edges += [(ip, hj), (hj, kn), (kn, an)]
    sh = add((0.085 * s, 0, 0.415), (0.050, 0.048)); el = add((0.15 * s, 0, 0.415), (0.045, 0.045)); wr = add((0.20 * s, 0, 0.415), (0.043, 0.043)); hd = add((0.232 * s, 0, 0.415), (0.050, 0.046))
    edges += [(ic, sh), (sh, el), (el, wr), (wr, hd)]
me = bpy.data.meshes.new("body"); me.from_pydata([tuple(p) for p in pts], edges, []); body = bpy.data.objects.new("body", me); bpy.context.collection.objects.link(body)
sk = body.modifiers.new("skin", "SKIN"); sk.use_smooth_shade = True
for i, r in enumerate(rad): body.data.skin_vertices[0].data[i].radius = r
body.data.skin_vertices[0].data[ip].use_root = True
sub = body.modifiers.new("sub", "SUBSURF"); sub.levels = 2
bpy.context.view_layer.objects.active = body; body.select_set(True)
bpy.ops.object.modifier_apply(modifier="skin"); bpy.ops.object.modifier_apply(modifier="sub")
# 발바닥 평평하게
for v in body.data.vertices:
    if v.co.z < 0.0: v.co.z = 0.0
body.data.materials.append(SKIN)
# 손: 팔 끝(평평한 마개)을 공으로 덮어 둥글게
for s_ in (1, -1):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=1, location=(0.236 * s_, 0, 0.415))
    h = bpy.context.object; h.scale = (0.049, 0.046, 0.047); bpy.ops.object.transform_apply(scale=True); bpy.ops.object.shade_smooth(); h.data.materials.append(SKIN); h.name = "hand"
    bpy.ops.object.select_all(action="DESELECT"); h.select_set(True); body.select_set(True); bpy.context.view_layer.objects.active = body; bpy.ops.object.join()
# 손과 팔을 하나로 녹여 붙이기: 복셀 리메시 → 살짝 부드럽게(이음매 없음)
bpy.ops.object.select_all(action="DESELECT"); body.select_set(True); bpy.context.view_layer.objects.active = body
rm = body.modifiers.new("rm", "REMESH"); rm.mode = "VOXEL"; rm.voxel_size = 0.0065; rm.use_smooth_shade = True
bpy.ops.object.modifier_apply(modifier="rm")
sm = body.modifiers.new("sm", "SMOOTH"); sm.factor = 0.6; sm.iterations = 6
bpy.ops.object.modifier_apply(modifier="sm")
dc = body.modifiers.new("dc", "DECIMATE"); dc.ratio = 0.45
bpy.ops.object.modifier_apply(modifier="dc"); bpy.ops.object.shade_smooth()
for v in body.data.vertices:
    if v.co.z < 0.0: v.co.z = 0.0
print("body tris", sum(len(p.vertices) - 2 for p in body.data.polygons))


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
# 머리·얼굴을 몸 위 자리로 옮기고 키우기(만든 자리 HC → dims.HEAD_C, 배율 HEAD_K)
for o in bpy.context.scene.objects:
    if o.type == "MESH" and o != body:
        for v in o.data.vertices: v.co = Vector(HEAD_C) + (v.co - HC) * HEAD_K
# 하나로 합치기
bpy.ops.object.select_all(action="SELECT"); bpy.context.view_layer.objects.active = body; bpy.ops.object.join()
o = bpy.context.object; o.name = "Chibi"
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_selection=False)
