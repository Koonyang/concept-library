# 전설 책장 「밤에 들어 올린 것」 연출 모델(2026-12-12) → assets/models/fx/legend-night.glb
# 실행: python3 tools/assets/blender/legend-night.py -- assets/models/fx/legend-night.glb   (bpy 모듈) 그다음 node tools/assets/pack.mjs <glb>
# 크기는 1 기준(무대에서 몸 크기에 맞춰 줄인다). Blender z 위 → glTF y 위, Blender -y(앞) → glTF +z(카메라 쪽).
#  - Moon      : 초승달(반지름 1, 두께 0.16). 금 + 새긴 무늬(어두운 금) 두 재질. 오목한 쪽이 +x
#  - MoonFill  : 초승달의 빈 쪽을 채우는 렌즈 모양 판(기수 때 차올라 보름달이 됨, 빛나는 재질)
#  - HandOpen  : 위에서 뻗어 내려오는 손(손목 = 원점, 손끝 = z -1). 손바닥은 +y(상대 쪽), 손등·소매 테가 카메라 쪽
#  - HandGrip  : 같은 손, 손가락을 말아 쥔 모양(보석을 쥠)
#  - Gem       : 브릴리언트 컷 보석(반지름 1, 가운데 원점)
#  - NightPool : 바닥 밤 웅덩이 무늬(반지름 1, 납작): 겹고리 + 별 열둘 + 가운데 초승달 문양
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
def finish(bm, name, mats):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = link(me, name)
    for m in mats: me.materials.append(m)
    for p in me.polygons: p.use_smooth = False
    return o
def prism(bm, outline, y0, y1, mi=0):
    """outline: [(x,z)…] 볼록하지 않아도 되는 닫힌 선 → y0~y1 두께의 기둥(앞뒤 면은 부채꼴로 채움)"""
    f = [bm.verts.new((x, y0, z)) for x, z in outline]; b = [bm.verts.new((x, y1, z)) for x, z in outline]; n = len(outline)
    for i in range(n):
        j = (i + 1) % n; bm.faces.new((f[i], f[j], b[j], b[i])).material_index = mi
    return f, b

# ---------- Moon ----------
def crescent_outline(N=40, R=1.0, off=0.42, r2=0.86):
    """바깥 원(반지름 R) 왼쪽 호 + 안쪽 원(중심 +off, 반지름 r2) 호로 만든 초승달. 두 원이 만나는 점부터"""
    # 교점: x^2+z^2=R^2, (x-off)^2+z^2=r2^2 → x = (R^2 - r2^2 + off^2)/(2 off)
    xi = (R * R - r2 * r2 + off * off) / (2 * off); zi = math.sqrt(max(0, R * R - xi * xi))
    a0 = math.atan2(zi, xi); b0 = math.atan2(zi, xi - off)
    pts = []
    for i in range(N + 1):   # 바깥 호: a0 → 2π-a0 (왼쪽으로 돌아감)
        a = a0 + (TAU - 2 * a0) * i / N; pts.append((math.cos(a) * R, math.sin(a) * R))
    for i in range(1, N):    # 안쪽 호: -b0 → b0 거꾸로
        a = (TAU - b0) - (TAU - 2 * b0) * i / N; pts.append((off + math.cos(a) * r2, math.sin(a) * r2))
    return pts, xi, zi, off, r2
def moon():
    bm = bmesh.new(); pts, xi, zi, off, r2 = crescent_outline()
    f, b = prism(bm, pts, -0.08, 0.08)
    # 앞뒤 면: 오목한 ngon 하나씩(내보낼 때 귀 자르기로 삼각형이 되어 오목해도 맞게 채워짐)
    bm.faces.new(f[::-1]); bm.faces.new(b)
    # 새긴 무늬(어두운 금): 앞면 위 얕게 솟은 작은 원 셋(분화구) + 끝을 따라 별 둘
    for (cx, cz, r) in ((-0.62, 0.18, 0.11), (-0.5, -0.42, 0.08), (-0.78, -0.12, 0.06)):
        n = 12; ring = [bm.verts.new((cx + math.cos(i / n * TAU) * r, -0.095, cz + math.sin(i / n * TAU) * r)) for i in range(n)]
        cen = bm.verts.new((cx, -0.1, cz))
        for i in range(n): bm.faces.new((ring[(i + 1) % n], ring[i], cen)).material_index = 1
    for (cx, cz, s) in ((-0.05, 0.86, 0.07), (-0.08, -0.84, 0.06)):
        st = [bm.verts.new((cx + math.cos(i / 8 * TAU + TAU / 16) * (s if i % 2 == 0 else s * 0.35), -0.096, cz + math.sin(i / 8 * TAU + TAU / 16) * (s if i % 2 == 0 else s * 0.35))) for i in range(8)]
        c = bm.verts.new((cx, -0.1, cz))
        for i in range(8): bm.faces.new((st[(i + 1) % 8], st[i], c)).material_index = 1
    o_moon = finish(bm, "Moon", [GOLD, DARK])
    # MoonFill: 안쪽 원과 바깥 원이 겹치는 렌즈(빈 쪽) — 얇게, 달 바로 뒤
    bm = bmesh.new(); lens = []; a0 = math.atan2(zi, xi); b0 = math.atan2(zi, xi - off); M = 24
    for i in range(M + 1):   # 바깥 원 오른쪽 호: -a0 → a0
        a = -a0 + 2 * a0 * i / M; lens.append((math.cos(a) * 0.985, math.sin(a) * 0.985))
    for i in range(1, M):    # 안쪽 원 왼쪽 호: b0 → 2π-b0
        a = b0 + (TAU - 2 * b0) * i / M; lens.append((off + math.cos(a) * r2 * 1.01, math.sin(a) * r2 * 1.01))
    f, b = prism(bm, lens, -0.03, 0.03)
    for side in (f, b):
        c = bm.verts.new((sum(p[0] for p in lens) / len(lens), side[0].co.y, 0))
        for i in range(len(side)): bm.faces.new((side[i], side[(i + 1) % len(side)], c) if side is b else (side[(i + 1) % len(side)], side[i], c))
    o_fill = finish(bm, "MoonFill", [GLOW])
    return [o_moon, o_fill]

# ---------- Hand ----------
def seg_box(bm, a, b, w0, w1, d, up):
    """a→b 마디(가늘어지는 상자). up = 손등 쪽 방향(두께 축)"""
    ax = (b - a).normalized(); side = ax.cross(up).normalized(); nup = side.cross(ax).normalized()
    ring = lambda c, w: [bm.verts.new(c + side * sx * w / 2 + nup * sy * d / 2) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    r0, r1 = ring(a, w0), ring(b, w1)
    for i in range(4):
        j = (i + 1) % 4; bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
    bm.faces.new(r0[::-1]); bm.faces.new(r1)
def hand(name, curl):
    bm = bmesh.new(); UP = Vector((0, -1, 0))   # 손등 = 카메라 쪽(-y)
    # 소매 테(손목 고리) + 손목
    n = 14
    for (z, r, h) in ((0.02, 0.17, 0.08),):
        lo = [bm.verts.new((math.cos(i / n * TAU) * r, math.sin(i / n * TAU) * r * 0.8, z - h / 2)) for i in range(n)]
        hi = [bm.verts.new((math.cos(i / n * TAU) * r, math.sin(i / n * TAU) * r * 0.8, z + h / 2)) for i in range(n)]
        for i in range(n):
            j = (i + 1) % n; bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
        bm.faces.new(lo[::-1]); bm.faces.new(hi)
    seg_box(bm, Vector((0, 0, -0.02)), Vector((0, 0, -0.14)), 0.2, 0.22, 0.12, UP)
    # 손바닥(위 좁고 아래 넓게)
    seg_box(bm, Vector((0, 0, -0.13)), Vector((0, 0, -0.44)), 0.27, 0.34, 0.12, UP)
    # 손가락 넷: 마디 셋, curl = 마디마다 손바닥(+y) 쪽으로 굽는 각
    for k, (x, L) in enumerate(((-0.12, 0.32), (-0.04, 0.38), (0.04, 0.36), (0.12, 0.29))):
        p = Vector((x * 1.05, 0.0, -0.43)); d = Vector((x * 0.25, 0, -1)).normalized(); lens = (L * 0.42, L * 0.33, L * 0.25)
        w = 0.082
        for s, ln in enumerate(lens):
            q = p + d * ln; seg_box(bm, p, q, w, w * 0.9, 0.078 - s * 0.008, UP); w *= 0.9
            ang = curl * (0.7 if s == 0 else 1.0)
            d = Matrix.Rotation(-ang, 3, Vector((1, 0, 0))) @ d   # x 축으로 돌려 +y(손바닥) 쪽으로
            p = q
    # 엄지: 손바닥 옆에서 비스듬히
    p = Vector((-0.15, 0.02, -0.2)); d = Vector((-0.45, 0.25 + curl * 0.5, -0.8)).normalized()
    for s, ln in enumerate((0.16, 0.13)):
        q = p + d * ln; seg_box(bm, p, q, 0.088, 0.075, 0.08, UP)
        d = (Matrix.Rotation(curl * 0.9, 3, Vector((0, 0, 1))) @ d).normalized(); p = q
    return finish(bm, name, [GOLD])

# ---------- Gem ----------
def gem():
    bm = bmesh.new(); n = 8
    table = [bm.verts.new((math.cos(i / n * TAU) * 0.55, math.sin(i / n * TAU) * 0.55, 0.42)) for i in range(n)]
    girdle = [bm.verts.new((math.cos((i + 0.5) / n * TAU), math.sin((i + 0.5) / n * TAU), 0.05)) for i in range(n)]
    tip = bm.verts.new((0, 0, -1.0))
    bm.faces.new(table)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((table[i], girdle[i], table[j]))
        bm.faces.new((girdle[i], girdle[j], table[j]))
        bm.faces.new((girdle[j], girdle[i], tip))
    return finish(bm, "Gem", [GLOW])

# ---------- NightPool ----------
def annulus(bm, r0, r1, n):
    a = [bm.verts.new((math.cos(i / n * TAU) * r0, math.sin(i / n * TAU) * r0, 0)) for i in range(n)]
    b = [bm.verts.new((math.cos(i / n * TAU) * r1, math.sin(i / n * TAU) * r1, 0)) for i in range(n)]
    for i in range(n):
        j = (i + 1) % n; bm.faces.new((a[i], a[j], b[j], b[i]))
def star(bm, c, s, pts=4):
    vs = [bm.verts.new(c + Vector((math.cos(i / (pts * 2) * TAU) * (s if i % 2 == 0 else s * 0.3), math.sin(i / (pts * 2) * TAU) * (s if i % 2 == 0 else s * 0.3), 0))) for i in range(pts * 2)]
    cv = bm.verts.new(c)
    for i in range(pts * 2): bm.faces.new((vs[i], vs[(i + 1) % (pts * 2)], cv))
def night_pool():
    bm = bmesh.new(); annulus(bm, 0.95, 1.0, 64); annulus(bm, 0.8, 0.82, 64)
    for i in range(12):
        a = i / 12 * TAU; r = 0.88 if i % 2 else 0.6
        star(bm, Vector((math.cos(a) * r, math.sin(a) * r, 0)), 0.07 if i % 3 == 0 else 0.045)
    # 가운데 초승달 문양(납작)
    pts, *_ = crescent_outline(24, 0.26, 0.11, 0.22)
    vs = [bm.verts.new((x, z, 0)) for x, z in pts]
    for i in range(len(vs)):
        nxt = vs[(i + 1) % len(vs)]; d = (nxt.co - vs[i].co)
        if d.length < 1e-6: continue
        nrm = Vector((-d.y, d.x, 0)).normalized() * 0.012
        bm.faces.new([bm.verts.new(v) for v in (vs[i].co - nrm, vs[i].co + nrm, nxt.co + nrm, nxt.co - nrm)])
    for v in vs: bm.verts.remove(v)
    return finish(bm, "NightPool", [GLOW])

objs = [*moon(), hand("HandOpen", 0.12), hand("HandGrip", 1.15), gem(), night_pool()]
for o in bpy.data.objects:
    if o not in objs: bpy.data.objects.remove(o)
for o in objs: print(o.name, len(o.data.polygons), "faces")
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", export_apply=True, export_yup=True, export_normals=True, export_materials="EXPORT", export_animations=False)
print("wrote", OUT)
