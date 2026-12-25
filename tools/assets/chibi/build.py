# 둥근 2등신 기본 몸(키 약 0.95, z 위, 정면 -y, T 자세) → GLB. 머리 중심·반지름은 dims.py 와 맞출 것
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
SKIN, WHITE, DARK, IRIS, BLUSH = mat("skin", srgb("f6dccb")), mat("eye_white", srgb("ffffff")), mat("line", srgb("2a1a1a")), mat("iris", srgb("3b2a4a")), mat("blush", srgb("f3a9a0"))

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
bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=40, radius=1, location=(0, 0, 0))
head = bpy.context.object; head.name = "head"
HC = Vector((0, 0.005, 0.735))
for v in head.data.vertices:
    x, y, z = v.co
    rx, ry, rz = 0.255, 0.255, 0.252   # 구에 가깝게(2026-12-03 큐 양)
    if z < 0: rx *= 1 + 0.02 * (-z) ** 1.2; rz *= 0.92   # 아래쪽 볼살, 턱은 살짝 납작
    if z > 0.3: rz *= 1.0
    v.co = Vector((x * rx, y * ry, z * rz)) + HC
bpy.ops.object.shade_smooth(); head.data.materials.append(SKIN)
# 귀
for s in (1, -1):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=14, radius=1, location=(0.25 * s, 0.03, 0.67))
    e = bpy.context.object; e.scale = (0.03, 0.045, 0.058); bpy.ops.object.transform_apply(scale=True); bpy.ops.object.shade_smooth(); e.data.materials.append(SKIN)

# --- 얼굴: 머리 표면에 붙인 얇은 판(눈·눈썹·입·볼터치) ---
from mathutils.bvhtree import BVHTree
_bm = bmesh.new(); _bm.from_mesh(head.data); BVH = BVHTree.FromBMesh(_bm)
def surf(x, z):  # 머리 앞 표면의 y (정면에서 쏜 광선)
    hit = BVH.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0)))
    return hit[0].y if hit[0] is not None else -0.25
def decal(name, cx, cz, w, h, m, off, seg=24, ring=None):
    bm = bmesh.new(); c = bm.verts.new((cx, 0, cz)); R = 4; rings = []
    for k in range(1, R + 1):
        f = k / R; rings.append([bm.verts.new((cx + w * f * math.cos(2 * math.pi * i / seg), 0, cz + h * f * math.sin(2 * math.pi * i / seg))) for i in range(seg)])
    for i in range(seg): bm.faces.new((c, rings[0][(i + 1) % seg], rings[0][i]))
    for a, b in zip(rings, rings[1:]):
        for i in range(seg): bm.faces.new((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    for v in me.vertices: v.co.y = surf(v.co.x, v.co.z) - off
    for poly in me.polygons: poly.flip()   # 면이 바깥(정면 -y)을 보게
    for m_ in [None]: pass
    me.materials.append(m); return o
def stroke(name, pts, wid, m, off):
    """[(x, z)] 를 따라 굵기 wid(t) 로 그은 획(끝이 가는 속눈썹·눈썹·입)"""
    bm = bmesh.new(); L, R = [], []; n = len(pts)
    for i, (x, z) in enumerate(pts):
        a, b = pts[max(0, i - 1)], pts[min(n - 1, i + 1)]; dx, dz = b[0] - a[0], b[1] - a[1]; k = math.hypot(dx, dz) or 1; w = wid(i / (n - 1)) / 2
        L.append(bm.verts.new((x - dz / k * w, 0, z + dx / k * w))); R.append(bm.verts.new((x + dz / k * w, 0, z - dx / k * w)))
    for i in range(n - 1): bm.faces.new((L[i], L[i + 1], R[i + 1], R[i]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    for v in me.vertices: v.co.y = surf(v.co.x, v.co.z) - off
    me.update()
    if sum(q.normal.y * q.area for q in me.polygons) > 0:
        for q in me.polygons: q.flip()
    me.materials.append(m); return o
def crescent(name, cx, cz, w, h, m, off, lo, hi, cut):
    """타원의 아래(또는 위) 초승달 조각: 각도 lo~hi(도), 안쪽은 cut 만큼 파임 — 눈동자 아래 밝은 빛, 눈 위 그늘"""
    bm = bmesh.new(); A, B = [], []; n = 20
    for i in range(n + 1):
        t = i / n; a = math.radians(lo + (hi - lo) * t); d = math.sin(math.pi * t) * cut; A.append(bm.verts.new((cx + w * math.cos(a), 0, cz + h * math.sin(a)))); B.append(bm.verts.new((cx + w * (1 - d) * math.cos(a), 0, cz + h * (1 - d) * math.sin(a))))
    for i in range(n): bm.faces.new((A[i], A[i + 1], B[i + 1], B[i]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); me = bpy.data.meshes.new(name); bm.to_mesh(me); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    for v in me.vertices: v.co.y = surf(v.co.x, v.co.z) - off
    me.update()
    if sum(q.normal.y * q.area for q in me.polygons) > 0:
        for q in me.polygons: q.flip()
    me.materials.append(m); return o
# 2026-12-25 얼굴 다듬기: 눈 크기·자리는 그대로, 눈동자 아래 밝은 빛·흰자 위 그늘·작은 코·살짝 웃는 입·귓속
IRIS_LO, SHADE, EARIN = mat("iris_lo", srgb("7a5f98")), mat("eye_shade", srgb("cfc6da")), mat("ear_in", srgb("eebfae"))
for s in (1, -1):
    ex, ez = 0.102 * s, 0.65
    decal("eyeline", ex, ez + 0.005, 0.050, 0.064, DARK, 0.002)   # 담백한 눈테(남녀 공통). 속눈썹은 여자 사서만: wardrobe.py FACES 의 Lash
    decal("eyewhite", ex, ez, 0.043, 0.055, WHITE, 0.003)
    decal("iris", ex + 0.003 * s, ez - 0.006, 0.036, 0.048, IRIS, 0.004)
    crescent("irislo", ex + 0.003 * s, ez - 0.006, 0.0335, 0.0455, IRIS_LO, 0.0046, 200, 340, 0.52)
    decal("pupil", ex + 0.003 * s, ez - 0.008, 0.017, 0.024, DARK, 0.0052)
    crescent("eyeshade", ex, ez, 0.043, 0.055, SHADE, 0.0056, 28, 152, 0.30)
    decal("hl", ex - 0.012 * s, ez + 0.017, 0.0125, 0.0135, WHITE, 0.0064, 14)
    decal("hl2", ex + 0.016 * s, ez - 0.027, 0.0065, 0.0065, WHITE, 0.0064, 10)
    stroke("brow", [(ex + (-0.03 + 0.06 * k / 10) * s, ez + 0.083 + 0.009 * math.sin(math.pi * (0.25 + 0.6 * k / 10))) for k in range(11)], lambda t: 0.013 * (0.55 + 0.45 * math.sin(math.pi * (0.15 + 0.6 * (1 - t)))) * (1 if 0.02 < t < 0.98 else 0.5), DARK, 0.002)
    decal("blush", 0.149 * s, 0.584, 0.027, 0.0155, BLUSH, 0.0015, 20)
    # 귓속
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=1, location=(0.262 * s, 0.022, 0.668)); e = bpy.context.object; e.scale = (0.021, 0.028, 0.038); bpy.ops.object.transform_apply(scale=True); bpy.ops.object.shade_smooth(); e.data.materials.append(EARIN)
stroke("mouth", [(-0.017 + 0.034 * k / 10, 0.5615 + 0.0065 * abs(k / 5 - 1) ** 2) for k in range(11)], lambda t: 0.0062 * (0.35 + 0.65 * math.sin(math.pi * t)), DARK, 0.002)
# 작은 코
bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=1, location=(0, surf(0, 0.607) + 0.002, 0.607)); e = bpy.context.object; e.scale = (0.0135, 0.0125, 0.0105); bpy.ops.object.transform_apply(scale=True); bpy.ops.object.shade_smooth(); e.data.materials.append(SKIN)
# 머리 크기 조금 줄이기(목 바로 위를 중심으로 0.9배) — 머리·귀·얼굴 판 전부
HEAD_K, PIV = 0.9, Vector((0, 0, 0.503))
for o in bpy.context.scene.objects:
    if o.type == "MESH" and o != body:
        for v in o.data.vertices: v.co = PIV + (v.co - PIV) * HEAD_K
# 하나로 합치기
bpy.ops.object.select_all(action="SELECT"); bpy.context.view_layer.objects.active = body; bpy.ops.object.join()
o = bpy.context.object; o.name = "Chibi"
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_selection=False)
print("OK", len(o.data.polygons))
