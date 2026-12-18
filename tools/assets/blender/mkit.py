# 자작 적 모델 공용 도구(2026-12-18). monster-<이름>.py 가 `from mkit import *` 로 쓴다.
# 흐름: begin(뼈 이름들) → mat(...) 로 재질 → add(부품 bmesh, 재질, 행렬, 뼈) 로 메시 하나에 모음 → rig(머리 위치, 부모) → clip(...) 동작들 → finish(OUT)
# 좌표: Blender z 위, -y 앞(→ glTF +z 카메라 쪽). 뼈는 위(+z)를 향해 세우므로 뼈 좌표 = (x 오른쪽, y 위, z 앞).
#   pose 값: loc=(오른쪽, 위, 앞), rot=(앞으로 숙임, 돌기, 옆 기울기 — 양수면 왼쪽으로), scl=(x, 위, 앞). 30fps.
# 동작 이름은 몬스터 표준(js/stage/characters.js MON_ACT): Idle·Run·Attack·Attack2·Hit·Block·Dodge·Death. 꼭 있는 건 Idle. 환호(Cheer)는 만들지 않는다(적은 환호할 일이 없음, 2026-12-18).
import bpy, bmesh, sys, math
from mathutils import Vector, Matrix
TAU = math.pi * 2
FPS = 30

def out_path():
    return sys.argv[sys.argv.index("--") + 1]

# ---------- 재질 ----------
def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)
MATS = []
def mat(name, hexc, rough=0.5):
    """재질 하나 → 번호. 무대는 phong 으로 바꾸므로 색만 의미 있다(손님 색으로 15% 물들임)"""
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*lin(hexc), 1)
    b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = 0.0
    MATS.append(m); return len(MATS) - 1

# ---------- 하나의 메시로 모으기 ----------
S = {}
def begin(bones):
    """새 장면 + 뼈 이름 목록(첫 번째가 바닥 Root, 두 번째가 기본 몸)"""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = FPS
    MATS.clear()
    S["bm"] = bmesh.new(); S["def"] = S["bm"].verts.layers.deform.verify()
    S["bones"] = list(bones); S["bi"] = {n: i for i, n in enumerate(bones)}; S["body"] = bones[1] if len(bones) > 1 else bones[0]

def smooth_split(bm, ang):
    """모든 면을 부드럽게 + 각이 ang(도) 넘는 모서리는 갈라서 날을 세운다"""
    for f in bm.faces: f.smooth = True
    sharp = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(ang)]
    if sharp: bmesh.ops.split_edges(bm, edges=sharp)

def add(part, mi, M=Matrix(), weight=None, ang=38):
    """part(bmesh) 를 M 으로 옮겨 모은 메시에 붙인다(part 는 해제).
    weight: 뼈 이름 하나, 또는 함수(옮긴 뒤 꼭짓점 위치 → {뼈: 가중치}). 없으면 기본 몸 뼈"""
    BM, DEF, BI = S["bm"], S["def"], S["bi"]
    bmesh.ops.recalc_face_normals(part, faces=part.faces)
    smooth_split(part, ang)
    part.transform(M)
    vm = {}
    for v in part.verts:
        nv = BM.verts.new(v.co); vm[v] = nv
        w = weight(v.co) if callable(weight) else {weight or S["body"]: 1.0}
        for b, x in w.items():
            if x > 1e-4: nv[DEF][BI[b]] = x
    for f in part.faces:
        try:
            nf = BM.faces.new([vm[v] for v in f.verts]); nf.material_index = mi; nf.smooth = f.smooth
        except ValueError: pass
    part.free()

def blend(a, b, z0, z1):
    """높이 z0(아래) → z1(위) 사이에서 뼈 a → b 로 넘어가는 가중치 함수(다리처럼 늘어나는 부분)"""
    def w(co):
        t = max(0.0, min(1.0, (co.z - z0) / (z1 - z0))); return {a: 1 - t, b: t}
    return w

# ---------- 부품 ----------
def new(): return bmesh.new()
def cube(sx, sy, sz):
    """가운데 원점 상자"""
    bm = new(); bmesh.ops.create_cube(bm, size=1.0); bm.transform(Matrix.Diagonal((sx, sy, sz, 1))); return bm
def cyl(r1, r2, depth, seg=20, cap=True):
    """z 축 기둥(아래 반지름 r1, 위 r2), 밑면 z=0"""
    bm = new(); bmesh.ops.create_cone(bm, cap_ends=cap, cap_tris=False, segments=seg, radius1=r1, radius2=r2, depth=depth)
    bm.transform(Matrix.Translation((0, 0, depth / 2))); return bm
def sphere(r, seg=20, rings=12):
    bm = new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r); return bm
def dome(r, flat=0.5, seg=24, rings=12):
    """반구를 납작하게(z 배율 flat) — 눈·단추. 밑면 z≈0"""
    bm = sphere(r, seg, rings)
    for v in bm.verts: v.co.z = max(v.co.z, -0.01 * r / 0.1) * flat
    return bm
def bevel_all(bm, w, seg=3):
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=w, offset_type='OFFSET', segments=seg, profile=0.5, affect='EDGES', clamp_overlap=True)
    return bm
def tube(pts, rad, sides=8, rad_fn=None):
    """점 목록(Vector)을 따라가는 관. rad_fn(i/n) 로 굵기 바꿈. 양끝 막음"""
    bm = new(); rings = []; n = len(pts); a = None
    for i, p in enumerate(pts):
        tng = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized()
        if a is None:   # 첫 고리만 정하고, 다음부터는 앞 고리 방향을 이어 받아 꼬이지 않게(평행 이동)
            a = tng.cross(Vector((0, 0, 1)))
            if a.length < 1e-3: a = tng.cross(Vector((1, 0, 0)))
        else:
            a = a - tng * a.dot(tng)
            if a.length < 1e-6: a = tng.orthogonal()
        a.normalize(); b = tng.cross(a); r = rad * (rad_fn(i / (n - 1)) if rad_fn else 1)
        rings.append([bm.verts.new(p + (a * math.cos(k / sides * TAU) + b * math.sin(k / sides * TAU)) * r) for k in range(sides)])
    for i in range(n - 1):
        for k in range(sides):
            bm.faces.new((rings[i][k], rings[i][(k + 1) % sides], rings[i + 1][(k + 1) % sides], rings[i + 1][k]))
    bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    return bm
def catmull(P, n):
    """조절점 P(Vector) 를 지나는 부드러운 선, 구간마다 n 점"""
    out = []
    for i in range(len(P) - 1):
        p0, p1, p2, p3 = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
        for k in range(n):
            t = k / n
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(P[-1]); return out
def T(x, y, z): return Matrix.Translation((x, y, z))
def R(ax, a): return Matrix.Rotation(a, 4, ax)
def slope_frame(y0, z0, y1, z1, lift=0.0):
    """앞면 경사(옆에서 본 (y0,z0)→(y1,z1)) 가운데에 붙는 좌표계: z = 면 바깥, y = 면 위쪽"""
    nrm = Vector((0, -(z1 - z0), (y1 - y0))).normalized()
    tilt = math.atan2(-nrm.y, nrm.z)
    c = Vector(((0, (y0 + y1) / 2, (z0 + z1) / 2))) + nrm * lift
    return T(*c) @ R('X', tilt)

# ---------- 뼈·동작 ----------
def rig(heads, parents):
    """heads: {뼈: (x,y,z) 머리}, parents: {뼈: 부모}. 메시 + 뼈대를 만들고 뼈대 오브젝트를 돌려준다"""
    me = bpy.data.meshes.new("Body"); S["bm"].to_mesh(me); S["bm"].free()
    for m in MATS: me.materials.append(m)
    obj = bpy.data.objects.new("Body", me); bpy.context.collection.objects.link(obj)
    for b in S["bones"]: obj.vertex_groups.new(name=b)
    ad = bpy.data.armatures.new("Rig"); arm = bpy.data.objects.new("Rig", ad); bpy.context.collection.objects.link(arm)
    bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
    for b in S["bones"]:
        e = ad.edit_bones.new(b); h = Vector(heads[b]); e.head = h; e.tail = h + Vector((0, 0, 0.15)); e.roll = 0
    for b, p in parents.items(): ad.edit_bones[b].parent = ad.edit_bones[p]
    bpy.ops.object.mode_set(mode='OBJECT')
    obj.parent = arm; mod = obj.modifiers.new("Armature", 'ARMATURE'); mod.object = arm
    for pb in arm.pose.bones: pb.rotation_mode = 'XYZ'
    arm.animation_data_create(); S["arm"] = arm; S["verts"] = len(me.vertices)
    return arm

def clip(name, frames, keys):
    """keys: {뼈: [(프레임, dict(loc=, rot=, scl=))]}. 모든 뼈의 0·끝 프레임은 쉼 자세로 채운다(따로 적으면 그 값)"""
    arm = S["arm"]
    act = bpy.data.actions.new(name); act.use_fake_user = True; arm.animation_data.action = act
    for pb in arm.pose.bones:
        ks = sorted(keys.get(pb.name) or [], key=lambda k: k[0])
        if not ks or ks[0][0] != 0: ks = [(0, {})] + ks
        if ks[-1][0] != frames: ks = ks + [(frames, {})]
        for f, k in ks:
            pb.location = k.get("loc", (0, 0, 0)); pb.rotation_euler = k.get("rot", (0, 0, 0)); pb.scale = k.get("scl", (1, 1, 1))
            for path in ("location", "rotation_euler", "scale"): pb.keyframe_insert(path, frame=f)
    return act

def rattle(f0, f1, step, amp, key="rot", axis=2):
    """f0~f1 사이 step 프레임마다 ±amp 로 떨림(양끝은 0)"""
    out = []; s = 1; f = f0
    while f <= f1:
        v = [0, 0, 0]; v[axis] = amp * s if f not in (f0, f1) else 0
        out.append((f, {key: tuple(v)})); s = -s; f += step
    return out

def merge(*ds):
    out = {}
    for d in ds:
        for b, ks in d.items(): out.setdefault(b, []).extend(ks)
    for b in out: out[b].sort(key=lambda k: k[0])
    return out

def pivot(phi, py, pz=0.0, axis="X"):
    """뼈 머리가 아닌 점(앞뒤 py, 높이 pz — 뼈 머리 기준 월드 값)을 축으로 숙임 phi 만큼 돌 때 필요한 뼈 이동값.
    rot=(phi,0,0) 과 함께 쓴다. 뒤로 넘어짐 = phi 음수, py 양수(뒤 모서리)"""
    y, z = py, pz
    ry, rz = y * math.cos(phi) - z * math.sin(phi), y * math.sin(phi) + z * math.cos(phi)
    return (0, z - rz, -(y - ry))

def finish(out):
    """쉼 자세로 돌려놓고 glb 로 내보낸다(동작마다 클립 하나)"""
    arm = S["arm"]; arm.animation_data.action = None
    for pb in arm.pose.bones: pb.location = (0, 0, 0); pb.rotation_euler = (0, 0, 0); pb.scale = (1, 1, 1)
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_animation_mode='ACTIONS', export_skins=True,
                              export_yup=True, export_apply=False, export_force_sampling=True, export_frame_step=1)
    print("→", out, S["verts"], "verts")
