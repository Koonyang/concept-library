# 꼬마 사서 옷: 리깅된 Chibi.glb(머리카락 포함)에 옷 메시를 더해 다시 내보낸다.
# 실행: python tools/assets/chibi/outfits.py -- <in.glb> <out.glb>   (보통은 npm run assets:chibi)
# - 몸에 붙는 옷(셔츠·바지·신발·갑옷)은 몸 메시를 복사해 해당 부위만 남기고 법선 방향으로 조금 부풀린 껍질(가중치 그대로 → 같이 움직임)
# - 치마·망토·어깨받이·허리띠·모자는 새로 만든 메시에 뼈 가중치를 직접 준다
# 재질 이름이 칠하는 역할: cloth(장서복 주색) · cloth2(보조색) · leather · metal · trim · sock(양말, 흰색) — 무대(js/stage/characters.js)가 이 이름으로 색을 정한다.
import bpy, bmesh, sys, math
from mathutils import Vector
A = sys.argv[sys.argv.index("--") + 1:]
SRC, OUT = A[0], A[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
RIG = [o for o in bpy.context.scene.objects if o.type == "ARMATURE"][0]
for o in list(bpy.context.scene.objects):
    if o.type == "MESH" and not (o.name == "Chibi" or o.name.startswith("Hair_")): bpy.data.objects.remove(o)
BODY = bpy.data.objects["Chibi"]

MATS = {}
def mat(role):
    if role in MATS: return MATS[role]
    base = {"cloth": (0.6, 0.6, 0.6), "cloth2": (0.35, 0.35, 0.35), "leather": (0.16, 0.08, 0.04), "metal": (0.55, 0.56, 0.6), "trim": (0.75, 0.6, 0.3), "sock": (0.95, 0.95, 0.95)}[role]
    m = bpy.data.materials.new(role); m.use_nodes = True; m.use_backface_culling = True
    b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*base, 1); b.inputs["Roughness"].default_value = 0.8
    MATS[role] = m; return m

def shell(name, keep, off, role, cuts=()):
    """몸 메시 복사본을 cuts(평면: (축, 값))로 반듯하게 자른 뒤, 면 중심이 keep(co) 인 피부 면만 남기고 off 만큼 부풀림"""
    o = BODY.copy(); o.data = BODY.data.copy(); o.name = name; bpy.context.collection.objects.link(o)
    skin = [i for i, m in enumerate(o.data.materials) if m and m.name.startswith("skin")]
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index not in skin or f.calc_center_median().z > NECK + 0.03], context="FACES")
    for ax, val in cuts:
        n = Vector((1, 0, 0)) if ax == "x" else Vector((0, 0, 1))
        co = n * val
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

def _sq(a, n):   # 초타원: n=2 원, 클수록 네모(몸통이 둥근 네모라서 허리띠·치마 위쪽을 맞춤)
    c, s = math.cos(a), math.sin(a)
    return math.copysign(abs(c) ** (2 / n), c), math.copysign(abs(s) ** (2 / n), s)
def lathe(name, prof, role, seg=40, weights=None, n=2.0):
    """회전체: prof = [(z, rx, ry), ...] 위에서 아래로. 위·아래는 뚫림. n: 단면 초타원 지수"""
    bm = bmesh.new(); rings = []
    for z, rx, ry in prof:
        rings.append([bm.verts.new((rx * _sq(2 * math.pi * i / seg, n)[0], -ry * _sq(2 * math.pi * i / seg, n)[1], z)) for i in range(seg)])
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

def join(name, parts):
    for p in parts: apply_all(p)
    for x in bpy.context.scene.objects: x.select_set(False)
    for p in parts: p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join()
    o = bpy.context.object; o.name = o.data.name = name
    if len(o.data.polygons) > 3500:   # 휴대폰용으로 면 줄이기(가중치는 남음), 옷 하나 약 3500면
        d = o.modifiers.new("d", "DECIMATE"); d.ratio = 3500 / len(o.data.polygons); bpy.ops.object.modifier_apply(modifier="d")
    arms = [m for m in o.modifiers if m.type == "ARMATURE"]
    for m in arms[1:]: o.modifiers.remove(m)
    if not arms: a = o.modifiers.new("Armature", "ARMATURE"); a.object = RIG
    o.parent = RIG
    return o

# ---- 부위 판정(몸 좌표: z 위, x 옆, -y 앞, 팔은 T 자세로 z≈0.385 에서 x 로 뻗음) — build.py 몸 기준 ----
# 모양 기준(2026-12-03 큐 양): 장난감 피규어 옷 — 소매·밑단에 띠(trim), 깃, 양말(sock) + 밑창(trim) 있는 두툼한 신발
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from dims import *
NECK = 0.83
AZ = ARM_Z   # 팔 높이
def torso(c): return abs(c.x) <= 0.155 and 0.36 <= c.z <= NECK
def arm(c, to): return 0.08 <= abs(c.x) <= to and AZ - 0.075 <= c.z <= AZ + 0.075
def legs(c, top, bot): return abs(c.x) <= 0.15 and bot <= c.z <= top
def shirt(to, hem): return lambda c: (torso(c) or arm(c, to)) and c.z >= hem
def shirt_cuts(to, hem): return [("x", to), ("x", -to), ("z", NECK), ("z", hem)]
HIPS1 = lambda c: {"hips": 1.0}
def cape_w(c):
    t = min(1, max(0, (c.z - 0.5) / 0.25))
    return {"chest": t, "spine": (1 - t) * 0.7, "hips": (1 - t) * 0.3}
def top(to, hem, off=0.011, role="cloth"):
    """윗옷 + 소매 끝 띠 + 밑단 띠"""
    P = [shell("a", shirt(to, hem), off, role, shirt_cuts(to, hem))]
    if to > 0.12: P.append(shell("cf", lambda c: arm(c, to) and abs(c.x) >= to - 0.028, off + 0.006, "trim", [("x", to), ("x", -to), ("x", to - 0.028), ("x", -(to - 0.028))]))
    P.append(shell("hm", lambda c: torso(c) and hem <= c.z <= hem + 0.028, off + 0.006, "trim", [("z", hem), ("z", hem + 0.028)]))
    return P
def bottoms(topz, bot, off=0.01, role="cloth2"):
    return [shell("b", lambda c: legs(c, topz, bot), off, role, [("z", topz), ("z", bot)])]
def socks(topz=0.2):
    return [shell("k", lambda c: legs(c, topz, 0.08), 0.007, "sock", [("z", topz), ("z", 0.08)])]
def shoes(topz=0.11):
    """두툼한 신발 + 밝은 밑창"""
    return [shell("c", lambda c: c.z <= topz and abs(c.x) <= 0.15, 0.018, "leather", [("z", topz)]),
            shell("so", lambda c: c.z <= 0.024 and abs(c.x) <= 0.15, 0.024, "trim", [("z", 0.024)])]
def collar():
    return lathe("cl", [(0.865, 0.05, 0.048), (0.84, 0.058, 0.056), (0.815, 0.078, 0.07)], "trim", weights=lambda c: {"chest": 1.0})
def skirt(name, hem, flare, role="cloth"):
    return lathe(name, [(0.545, 0.132, 0.096), (0.47, 0.142, 0.104), (0.38, 0.156 + flare * 0.3, 0.115 + flare * 0.2), (hem, 0.168 + flare, 0.125 + flare * 0.6)], role, n=3.0)
def hemband(name, hem, flare):   # 치마 밑단 띠
    r0, r1 = 0.168 + flare, 0.125 + flare * 0.6
    return lathe(name, [(hem + 0.03, r0 * 0.985 + 0.004, r1 * 0.985 + 0.004), (hem, r0 + 0.004, r1 + 0.004)], "trim", n=3.0)
def belt(name):
    return lathe(name, [(0.565, 0.136, 0.1), (0.53, 0.14, 0.104)], "leather", n=3.2)
def pads(name):
    return [ball(name + str(s), (0.12 * s, 0.0, 0.79), (0.062, 0.064, 0.044), "metal", (lambda c, s=s: {"upperarm.l" if s > 0 else "upperarm.r": 1.0})) for s in (1, -1)]

OUT_FITS = {   # 장서복 모양(looks.js 가 고름): 초보·기본 / 로브 / 코트 / 가벼운 옷 / 갑옷
    "Basic": lambda: top(0.35, 0.42) + [collar()] + bottoms(0.48, 0.33) + socks() + shoes(),
    "Robe": lambda: top(0.35, 0.42) + [collar(), skirt("s", 0.1, 0.04), hemband("sh", 0.1, 0.04), belt("t")] + bottoms(0.48, 0.12) + shoes(),
    "Coat": lambda: top(0.35, 0.42, 0.012) + [collar(), skirt("s", 0.24, 0.015), hemband("sh", 0.24, 0.015), belt("t")] + bottoms(0.48, 0.12) + shoes(0.13),
    "Light": lambda: top(0.17, 0.42) + bottoms(0.48, 0.34) + socks(0.22) + shoes(),
    "Armor": lambda: top(0.35, 0.42, 0.016, "metal") + [skirt("s", 0.3, 0.0, "cloth"), hemband("sh", 0.3, 0.0), belt("t")] + bottoms(0.48, 0.12) + shoes(0.14) + pads("p"),
}
made = [join("Outfit_" + n, fn()) for n, fn in OUT_FITS.items()]

# ---- 모자·망토 ---- (머리 HC·HR 은 build.py, 머리카락은 바깥으로 약 0.045)
HC = Vector(HEAD_C)
HEAD1 = lambda c: {"head": 1.0}
def wizard():
    prof = [(z + DZ, rx, ry) for z, rx, ry in [(0.785, 0.30, 0.295), (0.80, 0.29, 0.285), (0.81, 0.24, 0.235), (0.9, 0.195, 0.19), (0.98, 0.13, 0.13), (1.06, 0.07, 0.07), (1.13, 0.025, 0.025), (1.16, 0.004, 0.004)]]
    o = lathe("Hat_Wizard", prof, "cloth", weights=HEAD1)
    for v in o.data.vertices:   # 끝이 뒤로 살짝 꺾임
        t = max(0, v.co.z - 0.98 - DZ); v.co.y += 0.9 * t * t * 4
    band = lathe("hb", [(0.84 + DZ, 0.228, 0.223), (0.81 + DZ, 0.245, 0.24)], "trim", weights=HEAD1)
    return join("Hat_Wizard", [o, band])
def helmet():
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=1)
    kill = []
    for v in bm.verts:
        x, y, z = v.co; ph = math.degrees(math.asin(max(-1, min(1, z)))); th = abs(math.degrees(math.atan2(x, -y)))
        lim = 22 if th < 55 else (-24 if th > 110 else 22 - 46 * (th - 55) / 55)
        if ph < lim: kill.append(v)
        else: v.co = HC + Vector((x * 0.29, 0.012 + y * 0.282, 0.012 + z * 0.272))
    bmesh.ops.delete(bm, geom=kill, context="VERTS")
    o = rigged(new_obj("Hat_Helmet", bm, "metal"), HEAD1)
    s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = 0.012
    return join("Hat_Helmet", [o])
def cape():
    bm = bmesh.new(); W, H = 10, 12; G = []
    for j in range(H + 1):
        z = 0.82 - (0.82 - 0.2) * j / H; row = []
        for i in range(W + 1):
            u = -1 + 2 * i / W; w = 0.13 + 0.08 * j / H
            row.append(bm.verts.new((u * w, 0.098 + 0.03 * (1 - u * u) + 0.05 * j / H, z)))
        G.append(row)
    for j in range(H):
        for i in range(W): bm.faces.new((G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = rigged(new_obj("Cape", bm, "cloth"), cape_w)
    s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = 0.008
    return join("Cape", [o])
made += [wizard(), helmet(), cape()]
for o in made: print("outfit", o.name, len(o.data.polygons))

for o in bpy.context.scene.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_selection=True, export_animations=False, export_skins=True, export_apply=False)
print("OK", OUT)
