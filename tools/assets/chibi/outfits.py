# 꼬마 사서 옷: 리깅된 Chibi.glb(머리카락 포함)에 옷 메시를 더해 다시 내보낸다.
# 실행: python tools/assets/chibi/outfits.py -- <in.glb> <out.glb>   (보통은 npm run assets:chibi)
# - 몸에 붙는 옷(셔츠·바지·신발·갑옷)은 몸 메시를 복사해 해당 부위만 남기고 법선 방향으로 조금 부풀린 껍질(가중치 그대로 → 같이 움직임)
# - 치마·망토·어깨받이·허리띠·모자는 새로 만든 메시에 뼈 가중치를 직접 준다
# 재질 이름이 칠하는 역할: cloth(장서복 주색) · cloth2(보조색) · leather · metal · trim — 무대(js/stage/characters.js)가 이 이름으로 색을 정한다.
import bpy, bmesh, sys, math
from mathutils import Vector
A = sys.argv[sys.argv.index("--") + 1:]
SRC, OUT = A[0], A[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
SRCS = SRC.split(",")   # 머리 모양을 나눠 구운 glb 여러 개(같은 뼈대): 첫 파일의 뼈대에 머리카락만 모은다
bpy.ops.import_scene.gltf(filepath=SRCS[0])
RIG = [o for o in bpy.context.scene.objects if o.type == "ARMATURE"][0]
for f in SRCS[1:]:
    had = set(bpy.context.scene.objects); bpy.ops.import_scene.gltf(filepath=f)
    for o in [o for o in bpy.context.scene.objects if o not in had]:
        if o.type == "MESH" and o.name.startswith("Hair_"):
            o.parent = RIG
            for m in o.modifiers:
                if m.type == "ARMATURE": m.object = RIG
            for i, m in enumerate(o.data.materials):   # 같은 이름 재질은 하나로
                b = m and bpy.data.materials.get(m.name.rsplit(".", 1)[0] if m.name[-4:-3] == "." else m.name)
                if b: o.data.materials[i] = b
        else: bpy.data.objects.remove(o)
for o in list(bpy.context.scene.objects):
    if o.type == "MESH" and not (o.name == "Chibi" or o.name.startswith("Hair_")): bpy.data.objects.remove(o)
BODY = bpy.data.objects["Chibi"]

MATS = {}
def mat(role):
    if role in MATS: return MATS[role]
    if role in bpy.data.materials: MATS[role] = bpy.data.materials[role]; return MATS[role]   # 머리끈이 먼저 만든 cloth
    base = {"cloth": (0.6, 0.6, 0.6), "cloth2": (0.35, 0.35, 0.35), "leather": (0.16, 0.08, 0.04), "metal": (0.55, 0.56, 0.6), "trim": (0.75, 0.6, 0.3),
            "shirt": (0.9, 0.88, 0.84), "sole": (0.85, 0.8, 0.72), "gold": (0.7, 0.5, 0.15), "ink": (0.05, 0.04, 0.06), "sock": (0.9, 0.9, 0.88)}[role]
    m = bpy.data.materials.new(role); m.use_nodes = True; m.use_backface_culling = True
    b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*base, 1); b.inputs["Roughness"].default_value = 0.8
    MATS[role] = m; return m

def shell(name, keep, off, role, cuts=()):
    """몸 메시 복사본을 cuts(평면: (축, 값))로 반듯하게 자른 뒤, 면 중심이 keep(co) 인 피부 면만 남기고 off 만큼 부풀림"""
    o = BODY.copy(); o.data = BODY.data.copy(); o.name = name; bpy.context.collection.objects.link(o)
    skin = [i for i, m in enumerate(o.data.materials) if m and m.name.startswith("skin")]
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index not in skin or f.calc_center_median().z > NECK + 0.03], context="FACES")
    for cut in cuts:   # ("x"|"z", 값) 또는 (평면 위 점, 법선)
        if isinstance(cut[0], str):
            n = Vector((1, 0, 0)) if cut[0] == "x" else Vector((0, 0, 1)); co = n * cut[1]
        else: co, n = Vector(cut[0]), Vector(cut[1]).normalized()
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=n)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if not keep(f.calc_center_median())], context="FACES")
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
    bm.normal_update()
    for v in bm.verts: v.co = v.co + v.normal * off
    for f in bm.faces: f.material_index = 0
    bm.to_mesh(o.data); bm.free()
    o.data.materials.clear(); o.data.materials.append(mat(role))
    return o

def rigged(o, weights):
    """새 메시 o 에 가중치(co → {뼈: w}) 를 주고 뼈대에 묶는다"""
    groups = {}
    for v in o.data.vertices:
        for b, w in weights(o.matrix_world @ v.co).items():
            if w <= 0: continue
            g = groups.get(b) or o.vertex_groups.new(name=b); groups[b] = g
            g.add([v.index], w, "ADD")
    o.parent = RIG; a = o.modifiers.new("Armature", "ARMATURE"); a.object = RIG
    return o

def new_obj(name, bm, role):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    me.materials.append(mat(role))
    for p in me.polygons: p.use_smooth = True
    return o

def lathe(name, prof, role, seg=40, weights=None):
    """회전체: prof = [(z, rx, ry), ...] 위에서 아래로. 위·아래는 뚫림"""
    bm = bmesh.new(); rings = []
    for z, rx, ry in prof:
        rings.append([bm.verts.new((rx * math.cos(2 * math.pi * i / seg), -ry * math.sin(2 * math.pi * i / seg), z)) for i in range(seg)])
    for a, b in zip(rings, rings[1:]):
        for i in range(seg): bm.faces.new((a[i], b[i], b[(i + 1) % seg], a[(i + 1) % seg]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = new_obj(name, bm, role)
    s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = 0.006
    return rigged(o, weights or (lambda c: {"hips": 1.0}))

def ball(name, c, r, role, weights):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=14, radius=1)
    for v in bm.verts: v.co = Vector((c[0] + v.co.x * r[0], c[1] + v.co.y * r[1], c[2] + v.co.z * r[2]))
    return rigged(new_obj(name, bm, role), weights)

def apply_all(o):
    for x in bpy.context.scene.objects: x.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active = o
    for m in list(o.modifiers):
        if m.type != "ARMATURE": bpy.ops.object.modifier_apply(modifier=m.name)

FULL = set()
def join(name, parts):
    for p in parts: apply_all(p)
    for x in bpy.context.scene.objects: x.select_set(False)
    for p in parts: p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join()
    o = bpy.context.object; o.name = o.data.name = name
    if len(o.data.polygons) > 3000 and name not in FULL:   # 휴대폰용으로 면 줄이기(가중치는 남음). 새 옷(wardrobe.py)은 그대로
        d = o.modifiers.new("d", "DECIMATE"); d.ratio = 0.5; bpy.ops.object.modifier_apply(modifier="d")
    arms = [m for m in o.modifiers if m.type == "ARMATURE"]
    for m in arms[1:]: o.modifiers.remove(m)
    if not arms: a = o.modifiers.new("Armature", "ARMATURE"); a.object = RIG
    o.parent = RIG
    return o

# ---- 부위 판정(몸 좌표: z 위, x 옆, -y 앞, 팔은 T 자세로 z≈0.40 에서 x 로 뻗음) ----
NECK = 0.485
def torso(c): return abs(c.x) <= (0.15 if c.z < 0.37 else 0.105) and 0.165 <= c.z <= NECK   # 배 옆(반지름 0.12)까지 덮어야 옆구리가 안 비침
def arm(c, to): return 0.08 <= abs(c.x) <= to and 0.33 <= c.z <= 0.48
def legs(c, top, bot): return abs(c.x) <= 0.16 and bot <= c.z <= top
def shirt(to): return lambda c: (torso(c) or arm(c, to)) and c.z >= 0.165
def shirt_cuts(to, hem=0.165): return [("x", to), ("x", -to), ("z", NECK), ("z", hem)]
def pants_cuts(top, bot): return [("z", top), ("z", bot)]
HIPS1 = lambda c: {"hips": 1.0}
def cape_w(c):
    t = min(1, max(0, (c.z - 0.25) / 0.15))
    return {"chest": t, "spine": (1 - t) * 0.7, "hips": (1 - t) * 0.3}

def skirt(name, hem, flare, role="cloth"):
    return lathe(name, [(0.245, 0.112, 0.102), (0.205, 0.128, 0.112), (0.16, 0.15 + flare * 0.3, 0.125 + flare * 0.2), (hem, 0.16 + flare, 0.135 + flare * 0.6)], role)
def belt(name):
    return lathe(name, [(0.236, 0.109, 0.099), (0.214, 0.112, 0.102)], "leather")
def shoes(name, top=0.062):
    return shell(name, lambda c: c.z <= top and abs(c.x) <= 0.16, 0.011, "leather", [("z", top)])
def pads(name):
    return [ball(name + str(s), (0.098 * s, 0.0, 0.43), (0.055, 0.058, 0.04), "metal", (lambda c, s=s: {"upperarm.l" if s > 0 else "upperarm.r": 1.0})) for s in (1, -1)]

OUT_FITS = {
    "Basic": lambda: [shell("a", shirt(0.17), 0.012, "cloth", shirt_cuts(0.17)), shell("b", lambda c: legs(c, 0.235, 0.06), 0.010, "cloth2", pants_cuts(0.235, 0.06)), shoes("c")],
    "Robe": lambda: [shell("a", shirt(0.196), 0.012, "cloth", shirt_cuts(0.196)), shell("b", lambda c: legs(c, 0.235, 0.06), 0.009, "cloth2", pants_cuts(0.235, 0.06)), skirt("s", 0.07, 0.03), belt("t"), shoes("c")],
    "Coat": lambda: [shell("a", shirt(0.196), 0.013, "cloth", shirt_cuts(0.196)), shell("b", lambda c: legs(c, 0.235, 0.06), 0.010, "cloth2", pants_cuts(0.235, 0.06)), skirt("s", 0.125, 0.01), belt("t"), shoes("c", 0.075)],
    "Light": lambda: [shell("a", shirt(0.135), 0.012, "cloth", shirt_cuts(0.135)), shell("b", lambda c: legs(c, 0.235, 0.12), 0.011, "cloth2", pants_cuts(0.235, 0.12)), shoes("c")],
    "Armor": lambda: [shell("a", shirt(0.196), 0.016, "metal", shirt_cuts(0.196)), shell("b", lambda c: legs(c, 0.235, 0.06), 0.010, "cloth2", pants_cuts(0.235, 0.06)), skirt("s", 0.15, 0.0, "cloth"), belt("t"), shoes("c", 0.085)] + pads("p"),
}
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import garments as G; G.init(globals())
from wardrobe import WARDROBE, HATS, ACCS, FACES
_W = WARDROBE(globals()); FULL.update("Outfit_" + n for n in _W); OUT_FITS.update(_W)
made = [join("Outfit_" + n, fn()) for n, fn in OUT_FITS.items()]

# ---- 모자·망토 ----
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from dims import HEAD_C
HC = Vector(HEAD_C)
HEAD1 = lambda c: {"head": 1.0}
def wizard():
    prof = [(0.835, 0.31, 0.30), (0.85, 0.30, 0.29), (0.86, 0.19, 0.18), (0.98, 0.14, 0.135), (1.08, 0.08, 0.08), (1.16, 0.03, 0.03), (1.19, 0.004, 0.004)]
    o = lathe("Hat_Wizard", prof, "cloth", weights=HEAD1)
    for v in o.data.vertices:   # 끝이 뒤로 살짝 꺾임
        t = max(0, v.co.z - 0.98); v.co.y += 0.9 * t * t * 4
    return join("Hat_Wizard", [o])
def helmet():
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=1)
    kill = []
    for v in bm.verts:
        x, y, z = v.co; ph = math.degrees(math.asin(max(-1, min(1, z)))); th = abs(math.degrees(math.atan2(x, -y)))
        lim = 12 if th < 60 else (-25 if th > 110 else 12 - 37 * (th - 60) / 50)
        if ph < lim: kill.append(v)
        else: v.co = HC + Vector((x * 0.305, y * 0.285, z * 0.268))
    bmesh.ops.delete(bm, geom=kill, context="VERTS")
    o = rigged(new_obj("Hat_Helmet", bm, "metal"), HEAD1)
    s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = 0.012
    return join("Hat_Helmet", [o])
def cape():
    """망토(2026-12-25 새로): 어깨를 감싸고 아래로 갈수록 주름이 깊어지는 천 + 보조색 단·깃 + 금 걸쇠. 아래쪽은 흔들리는 뼈 cape.b"""
    def w(c):
        t = min(1, max(0, (0.42 - c.z) / 0.2)); return {"chest": 1 - t * 0.9, "cape.b": t * 0.9}
    def at(u, v, out=0.0):   # u -1..1 옆, v 0..1 아래로
        a = u * math.radians(74 + 6 * v); e = max(0.0, v) ** 0.75; rx, ry = 0.118 + 0.074 * e, 0.108 + 0.082 * e; f = (0.004 + 0.016 * v) * math.cos(u * math.pi * 3.5); k = 1 + (f + out) / 0.15
        lift = 0.03 * v * u * u   # 옆단이 살짝 올라간 둥근 밑단
        return Vector((rx * math.sin(a) * k, ry * math.cos(a) * k, 0.468 - 0.385 * v + lift - 0.02 * (1 - v) * u * u))
    def sheet(name, v0, v1, nv, role, out, th):
        bm = bmesh.new(); W = 40; R = [[bm.verts.new(at(-1 + 2 * i / W, v0 + (v1 - v0) * j / nv, out)) for i in range(W + 1)] for j in range(nv + 1)]
        for j in range(nv):
            for i in range(W): bm.faces.new((R[j][i], R[j + 1][i], R[j + 1][i + 1], R[j][i + 1]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = rigged(new_obj(name, bm, role), w); s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = th; s.offset = 0; return o
    P = [sheet("Cape0", 0, 0.94, 14, "cloth", 0, 0.012), sheet("Cape1", 0.93, 1.0, 1, "cloth2", 0.003, 0.02), sheet("Cape2", -0.02, 0.05, 1, "cloth2", 0.006, 0.024)]
    for s in (1, -1): p = at(s * 0.98, 0.02, 0.012); P.append(ball(f"Capek{s}", tuple(p), (0.017, 0.017, 0.017), "gold", lambda c: {"chest": 1.0}))
    return join("Cape", P)
made += [wizard(), helmet(), cape()] + [join("Hat_" + n, fn()) for n, fn in HATS(globals()).items()] + [join("Acc_" + n, fn()) for n, fn in ACCS(globals()).items()] + [join("Face_" + n, fn()) for n, fn in FACES(globals()).items()]
for o in made: print("outfit", o.name, len(o.data.polygons))

for o in bpy.context.scene.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_selection=True, export_animations=False, export_skins=True, export_apply=False, export_texcoords=False)
print("OK", OUT)
