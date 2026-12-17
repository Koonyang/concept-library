# 자작 적 모델 「끊이지 않는 전화벨」(2026-12-17) → assets/models/monsters/phone.glb
# 실행: npm run assets:phone   (= python3 tools/assets/blender/monster-phone.py -- <glb> 그다음 pack.mjs)
# 옛 다이얼 전화기가 살아난 적: 다이얼 한가운데가 눈 하나, 위에 수화기(벨이 울리면 들썩임), 뒤에 놋쇠 벨 둘과 망치, 꼬인 전화선, 짧은 다리 넷.
# 뼈: Root(바닥) > Body(몸, 다리 윗부분 포함) > Handset(수화기)·Clapper(벨 망치). 메시는 하나(재질 여럿), 다리·전화선은 두 뼈 사이로 가중치를 나눠 늘어난다.
# 동작 이름은 몬스터 표준(js/stage/characters.js MON_ACT): Idle·Run·Attack·Attack2·Hit·Block·Dodge·Death·Cheer. 30fps.
# 좌표: Blender z 위, -y 앞(→ glTF +z 카메라 쪽). 크기는 무대가 표의 키(h)에 맞춰 줄인다.
import bpy, bmesh, sys, math
from mathutils import Vector, Matrix, Euler
OUT = sys.argv[sys.argv.index("--") + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
TAU = math.pi * 2
FPS = 30
bpy.context.scene.render.fps = FPS

# ---------- 재질 ----------
def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)
MATS = []
def mat(name, hexc, rough=0.5):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*lin(hexc), 1)
    b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = 0.0
    MATS.append(m); return len(MATS) - 1
RED, RED_D, CREAM, HOLE, BRASS, RUBBER, WHITE, IRIS, PUPIL, CORD = (
    mat("Main", "#b8352c", 0.35), mat("Main_Dark", "#6e1d1a"), mat("Dial", "#efe3c8"), mat("Hole", "#2a1f1d"),
    mat("Brass", "#d9a646", 0.3), mat("Rubber", "#2b2626", 0.8), mat("Eye", "#fbf6ea", 0.2), mat("Iris", "#f2b632", 0.3),
    mat("Pupil", "#161012", 0.2), mat("Cord", "#8e2620"))

# ---------- 하나의 메시로 모으기 ----------
BM = bmesh.new()
DEF = BM.verts.layers.deform.verify()
BONES = ["Root", "Body", "Handset", "Clapper"]
BI = {n: i for i, n in enumerate(BONES)}

def smooth_split(bm, ang):
    """모든 면을 부드럽게 + 각이 ang(도) 넘는 모서리는 갈라서 날을 세운다"""
    for f in bm.faces: f.smooth = True
    sharp = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(ang)]
    if sharp: bmesh.ops.split_edges(bm, edges=sharp)

def add(part, mi, M=Matrix(), weight=None, ang=38):
    """part(bmesh) 를 M 으로 옮겨 BM 에 붙인다. weight: 꼭짓점 위치(옮긴 뒤) → {뼈: 가중치} 또는 뼈 이름 하나"""
    bmesh.ops.recalc_face_normals(part, faces=part.faces)
    smooth_split(part, ang)
    part.transform(M)
    vm = {}
    for v in part.verts:
        nv = BM.verts.new(v.co); vm[v] = nv
        w = weight(v.co) if callable(weight) else {weight or "Body": 1.0}
        for b, x in w.items():
            if x > 1e-4: nv[DEF][BI[b]] = x
    for f in part.faces:
        try:
            nf = BM.faces.new([vm[v] for v in f.verts]); nf.material_index = mi; nf.smooth = f.smooth
        except ValueError: pass
    part.free()

def new(): return bmesh.new()
def cube(sx, sy, sz):
    bm = new(); bmesh.ops.create_cube(bm, size=1.0); bm.transform(Matrix.Diagonal((sx, sy, sz, 1))); return bm
def cyl(r1, r2, depth, seg=20, cap=True):
    """z 축 기둥(아래 반지름 r1, 위 r2), 밑면 z=0"""
    bm = new(); bmesh.ops.create_cone(bm, cap_ends=cap, cap_tris=False, segments=seg, radius1=r1, radius2=r2, depth=depth)
    bm.transform(Matrix.Translation((0, 0, depth / 2))); return bm
def sphere(r, seg=20, rings=12):
    bm = new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r); return bm
def bevel_all(bm, w, seg=3):
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=w, offset_type='OFFSET', segments=seg, profile=0.5, affect='EDGES', clamp_overlap=True)
def T(x, y, z): return Matrix.Translation((x, y, z))
def R(ax, a): return Matrix.Rotation(a, 4, ax)

LEG = 0.23                     # 다리 높이(몸 바닥)
BW, BD, BH = 0.92, 0.80, 0.42  # 몸 폭·깊이·높이
TOP = LEG + BH                 # 몸 윗면

# ---------- 몸 ----------
def body():
    bm = cube(1, 1, 1)
    for v in bm.verts:
        x, y, z = v.co
        z = LEG + (z + 0.5) * BH
        if v.co.z > 0:   # 윗면: 좁아지고 앞이 뒤로 물러나 다이얼 경사면이 된다
            x *= BW * 0.80; y = -0.10 if y < 0 else BD * 0.40
        else:
            x *= BW; y = -BD / 2 if y < 0 else BD / 2
        v.co = (x, y, z)
    bevel_all(bm, 0.075, 3)
    return bm
add(body(), RED, ang=40)
# 바닥 띠(어두운 받침): 몸보다 살짝 넓은 납작한 판
pl = cube(BW + 0.01, BD + 0.01, 0.05); bevel_all(pl, 0.02, 2); add(pl, RED_D, T(0, 0, LEG + 0.02))

# 경사면(다이얼 자리) 좌표계: 원점 = 면 가운데, z = 면 바깥 방향
fy0, fz0, fy1, fz1 = -BD / 2, LEG, -0.10, TOP
nrm = Vector((0, -(fz1 - fz0), (fy1 - fy0))).normalized()
tilt = math.atan2(-nrm.y, nrm.z)
FACE = T(0, (fy0 + fy1) / 2 - 0.012, (fz0 + fz1) / 2 + 0.008) @ R('X', tilt)

# ---------- 다이얼 = 눈 ----------
plate = cyl(0.225, 0.215, 0.035, 32); bevel_all(plate, 0.008, 2); add(plate, CREAM, FACE @ T(0, 0, 0.0))
wheel = cyl(0.205, 0.2, 0.02, 32); add(wheel, CREAM, FACE @ T(0, 0, 0.035))
for i in range(10):   # 손가락 구멍 열 개(오른쪽 아래가 비고 거기 멈춤쇠)
    a = math.radians(70 + i * 30)
    hole = cyl(0.026, 0.026, 0.012, 14); add(hole, HOLE, FACE @ T(math.cos(a) * 0.168, math.sin(a) * 0.168, 0.048))
stop = cube(0.025, 0.06, 0.03); bevel_all(stop, 0.008, 1)
add(stop, BRASS, FACE @ R('Z', math.radians(-55)) @ T(0.2, 0, 0.06))
eye = sphere(0.13, 28, 14)
for v in eye.verts: v.co.z = max(v.co.z, -0.01) * 0.5
add(eye, WHITE, FACE @ T(0, 0, 0.05), ang=80)
iris = sphere(0.085, 24, 12)
for v in iris.verts: v.co.z = max(v.co.z, -0.005) * 0.35
add(iris, IRIS, FACE @ T(0, -0.012, 0.096), ang=80)
pup = sphere(0.05, 18, 9)
for v in pup.verts: v.co.z = max(v.co.z, -0.003) * 0.3
add(pup, PUPIL, FACE @ T(0, -0.016, 0.115), ang=80)
hi = sphere(0.02, 10, 6); add(hi, WHITE, FACE @ T(-0.03, 0.012, 0.128), ang=80)
hi2 = sphere(0.01, 8, 5); add(hi2, WHITE, FACE @ T(0.022, -0.04, 0.124), ang=80)
# 찡그린 눈썹(V 자): 다이얼 위 경사면에
for s in (-1, 1):
    br = cube(0.17, 0.05, 0.035); bevel_all(br, 0.015, 2)
    add(br, HOLE, FACE @ T(s * 0.105, 0.245, 0.025) @ R('Z', s * 0.4))

# ---------- 받침(수화기 거치대) ----------
HY, HZ = 0.10, TOP + 0.13      # 수화기 중심
for s in (-1, 1):
    post = cube(0.10, 0.12, 0.10); bevel_all(post, 0.025, 2); add(post, RED, T(s * 0.27, HY, TOP + 0.03))
    for dy in (-0.055, 0.055):
        f = cube(0.11, 0.035, 0.07); bevel_all(f, 0.012, 2); add(f, RED_D, T(s * 0.27, HY + dy, TOP + 0.1))

# ---------- 수화기 ----------
def handset():
    """손잡이(살짝 휜 둥근 막대) + 양끝 아래로 향한 컵 두 개. 중심 = (0,0,0)"""
    out = []
    pts = [(x, 0.05 * (1 - (x / 0.36) ** 2)) for x in [i / 10 * 0.72 - 0.36 for i in range(11)]]
    bm = new(); rings = []; sides = 14; rad = 0.058
    for i, (x, z) in enumerate(pts):
        j0, j1 = max(0, i - 1), min(len(pts) - 1, i + 1)
        tx, tz = pts[j1][0] - pts[j0][0], pts[j1][1] - pts[j0][1]; L = math.hypot(tx, tz); tx, tz = tx / L, tz / L
        nx, nz = -tz, tx   # 위쪽 법선
        ring = []
        for k in range(sides):
            a = k / sides * TAU
            ring.append(bm.verts.new((x + nx * math.cos(a) * rad, math.sin(a) * rad * 1.15, z + nz * math.cos(a) * rad)))
        rings.append(ring)
    for i in range(len(rings) - 1):
        for k in range(sides):
            a, b = rings[i][k], rings[i][(k + 1) % sides]; c, d = rings[i + 1][(k + 1) % sides], rings[i + 1][k]
            bm.faces.new((a, b, c, d))
    bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    out.append((bm, RED, Matrix()))
    for s in (-1, 1):
        cup = cyl(0.105, 0.07, 0.12, 22); bevel_all(cup, 0.02, 2)
        out.append((cup, RED, T(s * 0.4, 0, -0.085) @ R('Y', s * -0.12)))
        face = cyl(0.085, 0.085, 0.012, 20); out.append((face, RED_D, T(s * 0.4 - s * 0.01, 0, -0.094) @ R('Y', s * -0.12)))
        for k in range(6):   # 구멍 점
            a = k / 6 * TAU; dot = cyl(0.012, 0.012, 0.006, 8)
            out.append((dot, HOLE, T(s * 0.4 - s * 0.01 + math.cos(a) * 0.045, math.sin(a) * 0.045, -0.1) @ R('Y', s * -0.12)))
        neck = cyl(0.06, 0.06, 0.06, 14); out.append((neck, RED, T(s * 0.37, 0, -0.03) @ R('Y', s * -0.5)))
    return out
for bm, mi, M in handset(): add(bm, mi, T(0, HY, HZ) @ M, "Handset", ang=45)

# ---------- 벨 둘 + 망치 ----------
BY, BZ = 0.26, TOP + 0.26
for s in (-1, 1):
    post = cyl(0.025, 0.02, BZ - TOP + 0.01, 10); add(post, BRASS, T(s * 0.17, BY, TOP - 0.02))
    bell = sphere(0.105, 24, 12)
    for v in bell.verts:
        if v.co.z < 0: v.co.z = 0
    bmesh.ops.remove_doubles(bell, verts=bell.verts, dist=1e-4)
    bot = [f for f in bell.faces if all(abs(v.co.z) < 1e-5 for v in f.verts)]
    bmesh.ops.delete(bell, geom=bot, context='FACES')
    bmesh.ops.solidify(bell, geom=bell.faces, thickness=0.012)
    add(bell, BRASS, T(s * 0.17, BY, BZ - 0.075) @ R('Y', s * 0.5), ang=60)
    knob = sphere(0.022, 10, 6); add(knob, BRASS, T(s * 0.17 + s * 0.05, BY, BZ + 0.02))
rod = cyl(0.012, 0.012, 0.2, 8); add(rod, HOLE, T(0, BY, TOP - 0.01), "Clapper")
ball = sphere(0.034, 12, 8); add(ball, BRASS, T(0, BY, TOP + 0.2), "Clapper")

# ---------- 다리 넷(위는 몸, 아래는 바닥을 따른다) ----------
def legw(co):
    t = max(0.0, min(1.0, (co.z - 0.04) / (LEG - 0.04)))
    return {"Root": 1 - t, "Body": t}
for sx in (-1, 1):
    for sy in (-1, 1):
        x, y = sx * 0.31, sy * 0.25
        lg = cyl(0.062, 0.07, LEG + 0.05, 14); add(lg, RED_D, T(x, y, 0.02), legw)
        ft = cyl(0.095, 0.085, 0.05, 16); bevel_all(ft, 0.015, 2); add(ft, RUBBER, T(x, y - 0.015, 0), "Root")

# ---------- 꼬인 전화선(수화기 왼쪽 컵 → 몸 왼쪽 옆구리) ----------
def catmull(P, n):
    out = []
    for i in range(len(P) - 1):
        p0, p1, p2, p3 = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
        for k in range(n):
            t = k / n
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(P[-1]); return out
CP = [Vector(p) for p in ((-0.44, HY, HZ - 0.15), (-0.58, HY - 0.06, HZ - 0.24), (-0.66, 0.02, LEG + 0.22), (-0.58, 0.16, LEG + 0.06), (-0.44, 0.22, LEG + 0.16))]
C = catmull(CP, 40)
turns, cr, wr, sides = 16, 0.028, 0.011, 6
coil = []
for i, p in enumerate(C):
    tng = (C[min(i + 1, len(C) - 1)] - C[max(i - 1, 0)]).normalized()
    n = tng.cross(Vector((0, 0, 1)));
    if n.length < 1e-3: n = tng.cross(Vector((1, 0, 0)))
    n.normalize(); b = tng.cross(n)
    a = i / (len(C) - 1) * turns * TAU
    coil.append(p + (n * math.cos(a) + b * math.sin(a)) * cr)
cb = new(); rings = []
for i, q in enumerate(coil):
    tng = (coil[min(i + 1, len(coil) - 1)] - coil[max(i - 1, 0)]).normalized()
    n = tng.cross(Vector((0, 0, 1)))
    if n.length < 1e-3: n = tng.cross(Vector((1, 0, 0)))
    n.normalize(); b = tng.cross(n)
    rings.append([cb.verts.new(q + (n * math.cos(k / sides * TAU) + b * math.sin(k / sides * TAU)) * wr) for k in range(sides)])
for i in range(len(rings) - 1):
    for k in range(sides):
        cb.faces.new((rings[i][k], rings[i][(k + 1) % sides], rings[i + 1][(k + 1) % sides], rings[i + 1][k]))
N = len(C)
tpos = {}
for i, ring in enumerate(rings):
    for v in ring: tpos[v.co.to_tuple(5)] = i / (N - 1)
def cordw(co):
    t = tpos.get(co.to_tuple(5), 0.5)
    h = max(0.0, min(1.0, 1 - t * 1.6))   # 수화기 쪽 1/3 은 수화기를 많이 따른다
    return {"Handset": h, "Body": 1 - h}
add(cb, CORD, Matrix(), cordw, ang=80)
gm = cyl(0.045, 0.04, 0.05, 12); bevel_all(gm, 0.01, 1); add(gm, RED_D, T(-0.43, 0.22, LEG + 0.16) @ R('Y', -math.pi / 2 - 0.2))

# ---------- 메시·뼈 ----------
me = bpy.data.meshes.new("Phone"); BM.to_mesh(me); BM.free()
for m in MATS: me.materials.append(m)
obj = bpy.data.objects.new("Phone", me); bpy.context.collection.objects.link(obj)
for b in BONES: obj.vertex_groups.new(name=b)

arm_d = bpy.data.armatures.new("PhoneRig"); arm = bpy.data.objects.new("PhoneRig", arm_d); bpy.context.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
HEADS = {"Root": (0, 0, 0), "Body": (0, 0, LEG), "Handset": (0, HY, HZ), "Clapper": (0, BY, TOP - 0.01)}
PARENT = {"Body": "Root", "Handset": "Body", "Clapper": "Body"}
for b in BONES:
    e = arm_d.edit_bones.new(b); h = Vector(HEADS[b]); e.head = h; e.tail = h + Vector((0, 0, 0.15)); e.roll = 0
for b, p in PARENT.items(): arm_d.edit_bones[b].parent = arm_d.edit_bones[p]
bpy.ops.object.mode_set(mode='OBJECT')
obj.parent = arm; mod = obj.modifiers.new("Armature", 'ARMATURE'); mod.object = arm

# ---------- 동작 ----------
# 뼈 쉼 자세는 위(+z)를 향함 → 뼈 좌표: x = 오른쪽, y = 위, z = 앞(-y 월드). 회전 (앞으로 숙임, 돌기, 옆 기울기)
for pb in arm.pose.bones: pb.rotation_mode = 'XYZ'
arm.animation_data_create()
def clip(name, frames, keys):
    """keys: {뼈: [(프레임, dict(loc=(x,위,앞), rot=(숙임,돌기,기울기), scl=(x,위,앞)))]}"""
    act = bpy.data.actions.new(name); act.use_fake_user = True; arm.animation_data.action = act
    for pb in arm.pose.bones:
        ks = keys.get(pb.name) or []
        if not ks or ks[0][0] != 0: ks = [(0, {})] + ks
        if ks[-1][0] != frames: ks = ks + [(frames, {})]
        for f, k in ks:
            pb.location = k.get("loc", (0, 0, 0)); pb.rotation_euler = k.get("rot", (0, 0, 0)); pb.scale = k.get("scl", (1, 1, 1))
            for path in ("location", "rotation_euler", "scale"): pb.keyframe_insert(path, frame=f)
    return act
def rattle(f0, f1, step, amp, key="rot", axis=2, extra=None):
    """f0~f1 사이 step 프레임마다 ±amp 로 떨림"""
    out = []; s = 1; f = f0
    while f <= f1:
        v = [0, 0, 0]; v[axis] = amp * s if f not in (f0, f1) else 0
        d = {key: tuple(v)}
        if extra: d.update(extra(f))
        out.append((f, d)); s = -s; f += step
    return out

def ring_burst(f0, f1, hop=0.06):
    """벨이 울리는 동안: 수화기 들썩, 망치 좌우, 몸 떨림"""
    hs = []; f = f0; s = 1
    while f <= f1:
        up = hop if (f - f0) % 4 == 2 else 0.0
        hs.append((f, {"loc": (0, up, 0), "rot": (0, 0, 0.09 * s if up else 0)})); f += 2
        if up: s = -s
    return {"Handset": hs, "Clapper": rattle(f0, f1, 1, 0.42), "Body": rattle(f0, f1, 2, 0.025)}

def merge(*ds):
    out = {}
    for d in ds:
        for b, ks in d.items(): out.setdefault(b, []).extend(ks)
    for b in out: out[b].sort(key=lambda k: k[0])
    return out

# Idle 1.4초: 따르릉(0~16) 쉼 따르릉(20~34) 쉼
idle = merge(ring_burst(0, 14), ring_burst(20, 34, 0.05))
idle["Body"] += [(16, {"scl": (1, 0.97, 1)}), (18, {}), (40, {"scl": (1, 0.98, 1)})]
idle["Body"].sort(key=lambda k: k[0])
clip("Idle", 42, idle)

clip("Run", 16, {
    "Root": [(4, {"loc": (0, 0.12, 0), "rot": (0.12, 0, 0)}), (8, {}), (12, {"loc": (0, 0.12, 0), "rot": (0.12, 0, 0)}), (16, {})],
    "Handset": [(2, {}), (6, {"loc": (0, 0.06, 0)}), (10, {}), (14, {"loc": (0, 0.06, 0)})],
    "Clapper": rattle(0, 16, 2, 0.3)})

# Attack: 뒤로 젖혔다가 수화기를 앞으로 내던져(전화선에 매달린 채) 때리고 거둬들임
clip("Attack", 26, {
    "Body": [(6, {"rot": (-0.28, 0, 0), "scl": (1, 0.94, 1)}), (11, {"loc": (0, 0, 0.14), "rot": (0.32, 0, 0)}), (16, {"loc": (0, 0, 0.1), "rot": (0.22, 0, 0)}), (26, {})],
    "Handset": [(6, {"loc": (0, 0.1, -0.04), "rot": (-0.3, 0, 0)}), (11, {"loc": (0, 0.0, 0.55), "rot": (1.4, 0, 0.3)}),
                (14, {"loc": (0, -0.12, 0.78), "rot": (2.6, 0, 0.2)}), (19, {"loc": (0, 0.08, 0.3), "rot": (1.0, 0, 0)}), (26, {})],
    "Clapper": rattle(8, 22, 1, 0.5)})

# Attack2: 펄쩍 뛰어 내리찍기
clip("Attack2", 26, {
    "Root": [(4, {"scl": (1.06, 0.88, 1.06)}), (10, {"loc": (0, 0.3, 0.12), "rot": (-0.15, 0, 0)}), (14, {"loc": (0, 0, 0.2), "rot": (0.18, 0, 0), "scl": (1.12, 0.82, 1.12)}), (18, {"loc": (0, 0, 0.18)}), (26, {})],
    "Handset": [(10, {"loc": (0, 0.2, 0), "rot": (0, 0, -0.3)}), (14, {"loc": (0, -0.02, 0)}), (17, {"loc": (0, 0.14, 0), "rot": (0, 0, 0.25)}), (21, {}), (26, {})],
    "Clapper": rattle(12, 24, 1, 0.55)})

clip("Hit", 15, {
    "Body": [(3, {"loc": (0, 0, -0.06), "rot": (-0.26, 0, 0.1)}), (8, {"rot": (0.06, 0, -0.03)}), (15, {})],
    "Handset": [(3, {"loc": (0, 0.2, 0.02), "rot": (0, 0, 0.35)}), (7, {"loc": (0, 0.04, 0), "rot": (0, 0, -0.1)}), (10, {}), (15, {})],
    "Clapper": rattle(2, 12, 1, 0.45)})

clip("Block", 15, {
    "Body": [(4, {"loc": (0, -0.03, 0), "rot": (-0.12, 0, 0), "scl": (1.06, 0.86, 1)}), (11, {"loc": (0, -0.03, 0), "rot": (-0.12, 0, 0), "scl": (1.06, 0.86, 1)}), (15, {})],
    "Handset": [(4, {"loc": (0, -0.02, 0)}), (15, {})]})

clip("Dodge", 15, {
    "Root": [(5, {"loc": (0, 0.1, -0.32), "rot": (-0.2, 0, 0)}), (10, {"loc": (0, 0, -0.34)}), (15, {})],
    "Handset": [(5, {"loc": (0, 0.08, 0)}), (10, {}), (15, {})]})

# Death: 수화기가 떨어져 옆으로 구르고, 몸은 뒤로 벌렁 누워 다리가 하늘로
def fall(phi, py):
    """뒤 모서리(앞뒤 py, 바닥) 를 축으로 숙임 phi 만큼 → 뼈 이동값"""
    y, z = py, 0.0
    ry, rz = y * math.cos(phi) - z * math.sin(phi), y * math.sin(phi) + z * math.cos(phi)
    # 월드 (y, z) → 뼈 (위, 앞) = (z, -y)
    return (0, z - rz, -(y - ry))
clip("Death", 40, {
    "Root": [(6, {"rot": (0.1, 0, 0)}), (12, {"loc": fall(-0.25, 0.33), "rot": (-0.25, 0, 0)}), (22, {"loc": fall(-1.5, 0.33), "rot": (-1.5, 0, 0)}),
             (26, {"loc": fall(-1.38, 0.33), "rot": (-1.38, 0, 0)}), (30, {"loc": fall(-1.5, 0.33), "rot": (-1.5, 0, 0)}), (40, {"loc": fall(-1.5, 0.33), "rot": (-1.5, 0, 0)})],
    "Handset": [(4, {"loc": (0, 0.28, 0.05), "rot": (0, 0, 0.6)}), (12, {"loc": (0.45, 0.2, 0.15), "rot": (0.3, 0, -1.2)}),
                (20, {"loc": (0.62, -0.05, 0.2), "rot": (0.4, 0, -2.4)}), (24, {"loc": (0.62, 0.0, 0.18), "rot": (0.4, 0, -2.6)}), (40, {"loc": (0.62, 0.0, 0.18), "rot": (0.4, 0, -2.6)})],
    "Clapper": rattle(0, 18, 1, 0.5) + [(40, {"rot": (0, 0, 0.3)})]})

clip("Cheer", 24, {
    "Root": [(4, {"scl": (1.05, 0.9, 1.05)}), (8, {"loc": (0, 0.2, 0)}), (12, {}), (16, {"loc": (0, 0.2, 0)}), (20, {"scl": (1.05, 0.92, 1.05)}), (24, {})],
    "Handset": [(6, {"loc": (0, 0.3, 0), "rot": (0, 0.8, 0)}), (12, {"loc": (0, 0.02, 0), "rot": (0, TAU / 2, 0)}), (16, {"loc": (0, 0.28, 0), "rot": (0, TAU * 0.75, 0)}), (22, {"rot": (0, TAU, 0)}), (24, {"rot": (0, TAU, 0)})],
    "Clapper": rattle(0, 24, 1, 0.5)})

arm.animation_data.action = None
for pb in arm.pose.bones: pb.location = (0, 0, 0); pb.rotation_euler = (0, 0, 0); pb.scale = (1, 1, 1)

bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_animation_mode='ACTIONS', export_skins=True,
                          export_yup=True, export_apply=False, export_force_sampling=True, export_frame_step=1)
print("→", OUT, len(me.vertices), "verts")
