# 전설 책장 「세 갈래의 봉인」 연출 모델(2026-12-10) → assets/models/fx/legend-seal.glb
# 실행: python3 tools/assets/blender/legend-seal.py -- assets/models/fx/legend-seal.glb   (bpy 모듈) 그다음 node tools/assets/pack.mjs <glb>
# 크기는 1 기준(무대에서 몸 크기에 맞춰 줄인다). Blender z 위 → glTF y 위.
#  - SealBand : 몸을 두르는 금 띠(반지름 1). 위·아래 테, 세 갈래 걸쇠 3개, 걸쇠 사이마다 새긴 글자 3개씩
#  - LockBody : 자물쇠 몸통(둥근 상자, 열쇠 구멍 뚫림, 위에 징 3개), 앞이 -y(glTF 에선 +z = 카메라 쪽)
#  - Keyhole  : 열쇠 구멍 안쪽 판(빛나는 부분)
#  - Shackle  : U 자 고리(원점 = 다리 아래 끝, 내려와 잠김)
#  - Sigil    : 바닥 문양(반지름 1, 납작): 겹고리 + 세 갈래 살 + 살 끝 작은 고리 + 가운데 삼각형. 살 셋은 SigilSpoke0~2 로 따로(하나씩 켜짐)
import bpy, bmesh, sys, math
from mathutils import Vector, Matrix
OUT = sys.argv[sys.argv.index("--") + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
TAU = math.pi * 2

def mat(name, rgb, metal=0.9, rough=0.3):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Metallic"].default_value = metal; b.inputs["Roughness"].default_value = rough
    return m
GOLD, DARK, GLOW = mat("gold", (1.0, 0.72, 0.18)), mat("gold_dark", (0.45, 0.28, 0.06), 0.8, 0.45), mat("glow", (1.0, 0.9, 0.6), 0.0, 1.0)

def link(me, name):
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o
def apply_all(o):
    bpy.context.view_layer.objects.active = o
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
def flat(o):
    for p in o.data.polygons: p.use_smooth = False
def box(bm, center, size, rot=None, mat_index=0):
    r = bmesh.ops.create_cube(bm, size=1.0)
    vs = r["verts"]; M = Matrix.Diagonal((*size, 1)).to_4x4()
    if rot is not None: M = rot @ M
    M = Matrix.Translation(center) @ M
    bmesh.ops.transform(bm, matrix=M, verts=vs)
    for f in {f for v in vs for f in v.link_faces}: f.material_index = mat_index
    return vs

# ---------- SealBand ----------
def seal_band():
    bm = bmesh.new(); N, R, H, T = 48, 1.0, 0.16, 0.035
    # 띠: 바깥·안 원통면(뚜껑 없음) + 위아래 테두리 면
    rings = []
    for (r, z) in ((R, -H / 2), (R, H / 2), (R - T, H / 2), (R - T, -H / 2)):
        rings.append([bm.verts.new((math.cos(i / N * TAU) * r, math.sin(i / N * TAU) * r, z)) for i in range(N)])
    for a in range(4):
        b = (a + 1) % 4
        for i in range(N):
            j = (i + 1) % N; bm.faces.new((rings[a][i], rings[a][j], rings[b][j], rings[b][i])).material_index = 1 if a == 2 else 0
    # 위·아래 테(둥근 굵은 테두리)
    for z in (-H / 2, H / 2):
        r = bmesh.ops.create_circle(bm, cap_ends=False, segments=N, radius=R + 0.012)
        bmesh.ops.translate(bm, vec=(0, 0, z), verts=r["verts"])
        ext = bmesh.ops.extrude_edge_only(bm, edges=[e for e in bm.edges if all(v in r["verts"] for v in e.verts)])
        nv = [v for v in ext["geom"] if isinstance(v, bmesh.types.BMVert)]
        for v in nv: v.co.z += 0.03 if z > 0 else -0.03
        bmesh.ops.translate(bm, vec=(0, 0, -0.015 if z > 0 else 0.015), verts=r["verts"] + nv)
        for v in r["verts"] + nv:
            d = Vector((v.co.x, v.co.y, 0)).normalized(); v.co.x += d.x * 0.0; v.co.y += d.y * 0.0
    # 세 갈래 걸쇠(바깥으로 튀어나온 쐐기 블록) + 걸쇠 위아래 작은 징
    for k in range(3):
        a = k / 3 * TAU + math.pi / 2
        rot = Matrix.Rotation(a, 4, "Z")
        box(bm, Vector((math.cos(a) * (R + 0.04), math.sin(a) * (R + 0.04), 0)), (0.08, 0.2, 0.26), rot)
        box(bm, Vector((math.cos(a) * (R + 0.09), math.sin(a) * (R + 0.09), 0)), (0.05, 0.1, 0.12), rot @ Matrix.Rotation(math.pi / 4, 4, "X"))
    # 걸쇠 사이 새긴 글자: 칸마다 짧은 획 2~3개(세로·사선·가로), 정해진 무늬
    strokes = [[(0, 0, 90), (0.02, 0.0, 35)], [(-0.02, 0, 90), (0.02, 0, 90), (0, 0, 0)], [(0, 0.02, 60), (0, -0.02, -60)],
               [(0, 0, 90), (0, 0.03, 0)], [(-0.015, 0, 30), (0.015, 0, -30), (0, -0.035, 0)], [(0, 0, 90), (0.0, 0.0, 0)],
               [(0, 0, 45), (0, 0, -45)], [(-0.02, 0, 90), (0.015, 0.02, 20)], [(0, 0.03, 0), (0, -0.03, 0), (0, 0, 90)]]
    for k in range(3):
        for s in range(3):
            a = k / 3 * TAU + math.pi / 2 + (s + 1) / 4 * TAU / 3
            rot = Matrix.Rotation(a, 4, "Z")
            for (du, dz, ang) in strokes[(k * 3 + s) % len(strokes)]:
                c = Vector((math.cos(a) * (R + 0.006), math.sin(a) * (R + 0.006), dz))
                tang = Vector((-math.sin(a), math.cos(a), 0)); c += tang * du
                box(bm, c, (0.012, 0.012, 0.085), rot @ Matrix.Rotation(math.radians(90 - ang), 4, "X"), 1)
    me = bpy.data.meshes.new("SealBand"); bm.to_mesh(me); bm.free()
    o = link(me, "SealBand"); me.materials.append(GOLD); me.materials.append(DARK); flat(o); return o

# ---------- Lock ----------
def lock():
    bpy.ops.mesh.primitive_cube_add(size=1); b = bpy.context.active_object; b.name = "LockBody"
    b.scale = (0.62, 0.24, 0.52); bpy.ops.object.transform_apply(scale=True)
    bv = b.modifiers.new("bv", "BEVEL"); bv.width = 0.09; bv.segments = 3; bv.limit_method = "ANGLE"
    apply_all(b)
    # 열쇠 구멍: 원 + 아래로 벌어진 쐐기, 앞쪽(-y)으로 뚫는다
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.065, depth=0.3, location=(0, -0.12, 0.06), rotation=(math.pi / 2, 0, 0)); c1 = bpy.context.active_object
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.07, radius2=0.025, depth=0.17, location=(0, -0.12, -0.05), rotation=(math.pi / 4 * 0, 0, math.pi / 4)); c2 = bpy.context.active_object
    c2.scale = (1, 0.6, 1); bpy.ops.object.transform_apply(scale=True)
    for cut in (c1, c2):
        m = b.modifiers.new("cut", "BOOLEAN"); m.operation = "DIFFERENCE"; m.object = cut; m.solver = "EXACT"; apply_all(b)
        bpy.data.objects.remove(cut)
    # 앞판 테두리(살짝 도드라진 틀)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -0.125, 0)); fr = bpy.context.active_object
    fr.scale = (0.5, 0.02, 0.4); bpy.ops.object.transform_apply(scale=True)
    sol = fr.modifiers.new("w", "WIREFRAME"); sol.thickness = 0.035; apply_all(fr)
    fr.location.y = -0.005
    # 위 징 셋(세 갈래)
    studs = []
    for x in (-0.18, 0, 0.18):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.045, location=(x, -0.11, 0.2)); studs.append(bpy.context.active_object)
    for o in [fr] + studs: o.data.materials.clear(); o.data.materials.append(DARK)
    b.data.materials.clear(); b.data.materials.append(GOLD)
    for p in b.data.polygons: p.material_index = 0
    bpy.ops.object.select_all(action="DESELECT")
    for o in [b, fr] + studs: o.select_set(True)
    bpy.context.view_layer.objects.active = b; bpy.ops.object.join(); flat(b)
    # 열쇠 구멍 안쪽 판(빛)
    bm = bmesh.new()
    circ = bmesh.ops.create_circle(bm, cap_ends=True, segments=12, radius=0.062)
    bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, "X"), verts=circ["verts"])
    bmesh.ops.translate(bm, vec=(0, -0.085, 0.06), verts=circ["verts"])
    w = [bm.verts.new(p) for p in ((-0.022, -0.085, 0.03), (0.022, -0.085, 0.03), (0.06, -0.085, -0.13), (-0.06, -0.085, -0.13))]
    bm.faces.new(w)
    kme = bpy.data.meshes.new("Keyhole"); bm.to_mesh(kme); bm.free(); k = link(kme, "Keyhole"); kme.materials.append(GLOW)
    # 고리: 반원 관 + 두 다리. 원점 = 바닥(몸통 윗면 높이)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.2, minor_radius=0.045, major_segments=20, minor_segments=8, location=(0, 0, 0.42), rotation=(math.pi / 2, 0, 0))
    t = bpy.context.active_object; bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    bm = bmesh.new(); bm.from_mesh(t.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -0.001], context="VERTS"); bm.to_mesh(t.data); bm.free()
    legs = []
    for x in (-0.2, 0.2):
        bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.045, depth=0.34, location=(x, 0, 0.25)); legs.append(bpy.context.active_object)
    bpy.ops.object.select_all(action="DESELECT")
    for o in [t] + legs: o.select_set(True)
    bpy.context.view_layer.objects.active = t; bpy.ops.object.join(); t.name = "Shackle"; t.data.name = "Shackle"
    t.data.materials.clear(); t.data.materials.append(GOLD)
    bpy.context.scene.cursor.location = (0, 0, 0.08); bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
    flat(t)
    return b, k, t

# ---------- Sigil ----------
def annulus(bm, r0, r1, n, a0=0, a1=TAU, mat_index=0):
    full = abs(a1 - a0 - TAU) < 1e-6; m = n if full else n + 1
    inner = [bm.verts.new((math.cos(a0 + (a1 - a0) * i / n) * r0, math.sin(a0 + (a1 - a0) * i / n) * r0, 0)) for i in range(m)]
    outer = [bm.verts.new((math.cos(a0 + (a1 - a0) * i / n) * r1, math.sin(a0 + (a1 - a0) * i / n) * r1, 0)) for i in range(m)]
    for i in range(n):
        j = (i + 1) % m; bm.faces.new((inner[i], inner[j], outer[j], outer[i])).material_index = mat_index
def bar(bm, p, q, w):
    d = (q - p).normalized(); nrm = Vector((-d.y, d.x, 0)) * w / 2
    bm.faces.new([bm.verts.new(v) for v in (p - nrm, p + nrm, q + nrm, q - nrm)])
def sigil():
    out = []
    bm = bmesh.new()
    annulus(bm, 0.95, 1.0, 64); annulus(bm, 0.86, 0.885, 64)
    # 바깥 두 고리 사이 눈금(36개)
    for i in range(36):
        a = i / 36 * TAU; bar(bm, Vector((math.cos(a) * 0.89, math.sin(a) * 0.89, 0)), Vector((math.cos(a) * (0.94 if i % 3 else 0.95), math.sin(a) * (0.94 if i % 3 else 0.95), 0)), 0.012 if i % 3 else 0.03)
    # 가운데 삼각형(테두리)
    P = [Vector((math.cos(math.pi / 2 + k / 3 * TAU) * 0.42, math.sin(math.pi / 2 + k / 3 * TAU) * 0.42, 0)) for k in range(3)]
    for k in range(3): bar(bm, P[k], P[(k + 1) % 3], 0.03)
    annulus(bm, 0.18, 0.21, 24)
    me = bpy.data.meshes.new("Sigil"); bm.to_mesh(me); bm.free(); o = link(me, "Sigil"); me.materials.append(GOLD); out.append(o)
    # 세 갈래 살(하나씩 켜짐): 가운데 고리에서 바깥 고리까지 + 끝의 작은 고리 + 살 위 마름모
    for k in range(3):
        a = math.pi / 2 + k / 3 * TAU + math.pi / 3; d = Vector((math.cos(a), math.sin(a), 0))
        bm = bmesh.new(); bar(bm, d * 0.22, d * 0.62, 0.03); bar(bm, d * 0.74, d * 0.86, 0.03)
        c = d * 0.68
        n = 16; inner = [bm.verts.new(c + Vector((math.cos(i / n * TAU), math.sin(i / n * TAU), 0)) * 0.05) for i in range(n)]
        outer = [bm.verts.new(c + Vector((math.cos(i / n * TAU), math.sin(i / n * TAU), 0)) * 0.07) for i in range(n)]
        for i in range(n): j = (i + 1) % n; bm.faces.new((inner[i], inner[j], outer[j], outer[i]))
        side = Vector((-d.y, d.x, 0)); m0 = d * 0.42
        bm.faces.new([bm.verts.new(v) for v in (m0 - d * 0.08, m0 + side * 0.04, m0 + d * 0.08, m0 - side * 0.04)])
        me = bpy.data.meshes.new(f"SigilSpoke{k}"); bm.to_mesh(me); bm.free(); o = link(me, f"SigilSpoke{k}"); me.materials.append(GLOW); out.append(o)
    return out

objs = [seal_band(), *lock(), *sigil()]
for o in bpy.data.objects:
    if o not in objs: bpy.data.objects.remove(o)
for o in objs: o.location = (0, 0, 0) if o.name != "Shackle" else (0, 0, 0.08)
for o in objs:
    print(o.name, len(o.data.polygons), "faces")
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", export_apply=True, export_yup=True, export_normals=True, export_materials="EXPORT", export_animations=False)
print("wrote", OUT)
