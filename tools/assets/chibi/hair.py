# 꼬마 사서 머리카락: 리깅된 Chibi.glb 에 머리 모양 메시(Hair_<이름>)를 더해 head 뼈에 고정(가중치 1)하고 다시 내보낸다.
# 실행: python tools/assets/chibi/hair.py -- <in Chibi.glb> <out.glb> [이름,이름,...]   (보통은 npm run assets:chibi)
# 모양마다 머리 덮개(머리보다 조금 큰 공에서 얼굴 창·아래를 깎음) + 앞머리 가닥 + 꾸밈(옆머리·뒷머리·포니테일·경단·곱슬)을
# 합친 뒤 복셀 리메시로 하나의 매끈한 덩어리로 만든다.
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

C = Vector((0, 0.006, 0.708)); R = Vector((0.233, 0.230, 0.217))   # 머리(타원체) 중심·반지름 — Chibi.glb 에서 잰 값
def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92) if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)
def mat(name, hexc):
    m = bpy.data.materials.new(name); m.use_nodes = True; m.use_backface_culling = True
    b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*srgb(hexc), 1); b.inputs["Roughness"].default_value = 0.7
    return m
def hp(th, ph, off=0.0):   # 머리 표면 점: th 방위(0=정면, +=왼쪽(+x)), ph 높이각(도)
    t, p = math.radians(th), math.radians(ph)
    k = 1 + 0.06 * max(0, -math.sin(p))   # 아래쪽 볼살
    return C + Vector(((R.x * k + off) * math.cos(p) * math.sin(t), -(R.y + off) * math.cos(p) * math.cos(t), (R.z + off) * math.sin(p)))
def link(me, name):
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o
def blob(center, size, down=None, out=None, taper=0.45):
    """타원체 가닥. size=(폭, 두께, 길이). down=길이 방향(끝이 향하는 쪽), out=두께 방향. taper: 끝(아래)으로 갈수록 폭 줄임"""
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=12, radius=1)
    for v in bm.verts:
        u = (1 - v.co.z) / 2   # 0=위(뿌리) 1=끝
        f = 1 - taper * u
        v.co = Vector((v.co.x * size[0] * f, v.co.y * size[1] * f, v.co.z * size[2]))   # 끝(-z)이 down 쪽
    me = bpy.data.meshes.new("b"); bm.to_mesh(me); o = link(me, "b")
    if down is None: down = Vector((0, 0, -1))
    if out is None: out = Vector((0, -1, 0))
    d = down.normalized(); n = (out - d * out.dot(d)).normalized(); x = n.cross(d).normalized() * -1
    M = Matrix((x, n, -d)).transposed().to_4x4()   # 로컬 x→x, y→n(바깥), z→-d(위)
    o.matrix_world = Matrix.Translation(center) @ M
    return o
def surf_down(th, ph):   # 표면을 따라 아래로 가는 방향(접선)
    return (hp(th, ph - 2) - hp(th, ph + 2)).normalized()
def normal(th, ph): return (hp(th, ph, 0.01) - hp(th, ph)).normalized()
def strand(th, ph, length, width, thick=0.05, off=0.045, taper=0.5, tilt=0.0):
    """머리 표면에 붙어 아래로 흐르는 가닥. 뿌리 (th, ph). tilt: 옆으로 기울이기(+=왼쪽)"""
    d = surf_down(th, ph); n = normal(th, ph)
    side = n.cross(d).normalized()
    d = (d + side * tilt).normalized()
    c = hp(th, ph, off) + d * length * 0.5
    return blob(c, (width, thick, length * 0.5), d, n, taper)
def sstep(a, b, x): t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def hairline(a, ph_front, ph_back, th_window, ph_side=None):
    """방위 a(0=정면, 180=뒤)에서 머리카락이 끝나는 높이각: 얼굴 앞은 ph_front, 옆은 ph_side, 뒤는 ph_back — 부드럽게 이어짐"""
    side = ph_back if ph_side is None else ph_side + (ph_back - ph_side) * sstep(95, 160, a)
    return ph_front + (side - ph_front) * sstep(th_window - 12, th_window + 45, a)
def cap(ph_front, ph_back, th_window=58, off=0.034, ph_side=None):
    """머리 덮개: 얼굴 창(|th|<th_window, ph<ph_front)과 ph<ph_back(옆·뒤) 아래를 깎은 껍질"""
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=32, radius=1)
    kill = []
    for v in bm.verts:
        x, y, z = v.co; ph = math.degrees(math.asin(max(-1, min(1, z)))); th = math.degrees(math.atan2(x, -y))
        if ph < hairline(abs(th), ph_front, ph_back, th_window, ph_side): kill.append(v)
        else: v.co = hp(th, ph, off)
    bmesh.ops.delete(bm, geom=kill, context="VERTS")
    me = bpy.data.meshes.new("cap"); bm.to_mesh(me); o = link(me, "cap")
    s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = 0.05; s.offset = -1   # 안쪽으로 두께: 머리와 머리카락 사이 틈이 안 보이게
    return o
def ball(center, r): return blob(center, (r, r, r), taper=0)

# ---- 모양 ----
def bangs(n, th0, th1, ph, length, width, tilt=0.0, thick=0.05):
    width *= 1.25
    # 끝이 뾰족한 가닥, 길이는 하나 걸러 조금 짧게(들쭉날쭉)
    return [strand(th0 + (th1 - th0) * i / (n - 1), ph, length * (1 - 0.15 * abs(i - (n - 1) / 2) / ((n - 1) / 2)) * (0.82 if i % 2 else 1.0), width, thick, tilt=tilt, taper=0.78) for i in range(n)]
def s_bob():   # 단발 + 일자 앞머리
    P = [cap(14, -48, ph_side=-30)] + bangs(9, -50, 50, 30, 0.10, 0.055)
    P += [strand(s * 72, 0, 0.17, 0.065, taper=0.35) for s in (1, -1)]   # 옆머리(볼 옆)
    P += [strand(s * a, -15, 0.12, 0.08, taper=0.3) for s in (1, -1) for a in (110, 145)]
    P += [strand(180, -10, 0.13, 0.10, taper=0.3)]
    return P
def s_long():  # 긴 생머리 + 옆으로 넘긴 앞머리 + 바보털
    P = [cap(16, -40, ph_side=-25)] + bangs(8, -55, 40, 32, 0.11, 0.055, tilt=0.35)
    P += [strand(s * 75, 5, 0.26, 0.07, taper=0.3) for s in (1, -1)]
    P += [strand(s * a, -5, 0.34, 0.09, taper=0.25) for s in (1, -1) for a in (110, 140)] + [strand(180, -5, 0.36, 0.12, taper=0.25)]
    P += [blob(hp(0, 88, 0.02) + Vector((0, 0, 0.03)), (0.012, 0.012, 0.05), Vector((0, -0.6, 0.8)), Vector((0, 0, 1)), taper=0.6)]   # 바보털
    return P
def s_short():  # 짧은 머리, 가볍게 뻗친 결
    P = [cap(20, -32, ph_side=-5)] + bangs(6, -40, 40, 38, 0.08, 0.06, tilt=-0.2)
    P += [strand(a, 15, 0.09, 0.07, taper=0.55, tilt=0.3 * (1 if a > 0 else -1)) for a in (70, -70, 100, -100, 130, -130, 160, -160)]
    return P
def s_pony():   # 포니테일 + 가운데 가르마
    P = [cap(18, -30, ph_side=-15)] + bangs(4, 8, 48, 36, 0.10, 0.06, tilt=0.3) + bangs(4, -8, -48, 36, 0.10, 0.06, tilt=-0.3)
    P += [strand(s * 70, 8, 0.14, 0.05, taper=0.4) for s in (1, -1)]
    root = hp(180, 30, 0.04)
    P += [ball(root, 0.045), blob(root + Vector((0, 0.10, -0.15)), (0.085, 0.07, 0.19), Vector((0, 0.45, -1)), Vector((0, 1, 0)), taper=0.6)]
    return P
def s_buns():   # 양 경단(번)
    P = [cap(16, -45, ph_side=-20)] + bangs(7, -45, 45, 30, 0.09, 0.06)
    P += [ball(hp(s * 125, 48, 0.04), 0.072) for s in (1, -1)]
    P += [strand(s * 74, 0, 0.13, 0.05, taper=0.4) for s in (1, -1)]
    return P
def s_curly():  # 몽글몽글 곱슬 중단발
    P = [cap(18, -45, ph_side=-25)] + bangs(7, -45, 45, 32, 0.08, 0.065, thick=0.045)
    for ph, n, rr in ((-20, 14, 0.06), (-40, 12, 0.055), (5, 10, 0.055)):
        for i in range(n):
            th = 70 + (290 - 70) * i / (n - 1)
            if ph == 5 and 300 > th % 360 > 60 and abs(((th + 180) % 360) - 180) < 75: continue
            P.append(ball(hp(th, ph, 0.03), rr))
    return P
def temples(length=0.17):   # 앞머리와 옆머리 사이(관자놀이) 채우기
    return [strand(s * a, 26, length * k, 0.065, tilt=0.18 * s, taper=0.45) for s in (1, -1) for a, k in ((56, 0.85), (66, 1.0))]
STYLES = {   # 이름: (만드는 함수, 머리색) — 색은 분명하게(2026-12-03 큐 양: 어중간한 녹색·칙칙한 색 싫음, 차라리 검정·하양)
    "kyu_a": (lambda: s_bob() + temples(), "2a2636"), "kyu_b": (lambda: s_long() + temples(0.2), "2a2636"),
    "lib2_a": (lambda: s_short() + temples(0.12), "eeecf3"), "lib2_b": (lambda: s_pony() + temples(0.15), "eeecf3"),
    "lib3_a": (lambda: s_buns() + temples(), "f2c14e"), "lib3_b": (lambda: s_curly() + temples(0.14), "f2c14e"),
}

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
def bake(parts, name, color):
    for o in bpy.context.scene.objects: o.select_set(False)
    for o in parts:
        o.select_set(True); bpy.context.view_layer.objects.active = o
        for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.ops.object.join(); h = bpy.context.object; h.name = h.data.name = "Hair_" + name
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    r = h.modifiers.new("r", "REMESH"); r.mode = "VOXEL"; r.voxel_size = 0.0055; bpy.ops.object.modifier_apply(modifier="r")
    s = h.modifiers.new("s", "SMOOTH"); s.factor = 0.5; s.iterations = 4; bpy.ops.object.modifier_apply(modifier="s")
    d = h.modifiers.new("d", "DECIMATE"); d.ratio = 0.09; bpy.ops.object.modifier_apply(modifier="d")
    bpy.ops.object.shade_smooth(); h.data.materials.append(mat("hair_" + name, color))
    ring = halo(h, color)
    if ring: h.data.materials.append(ring)
    g = h.vertex_groups.new(name="head"); g.add(range(len(h.data.vertices)), 1.0, "REPLACE")
    h.parent = RIG; a = h.modifiers.new("Armature", "ARMATURE"); a.object = RIG
    print("hair", name, len(h.data.polygons))
    return h

for nm, (fn, col) in STYLES.items():
    if ONLY and nm not in ONLY: continue
    bake(fn(), nm, col)
for o in bpy.context.scene.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_selection=True, export_animations=False, export_skins=True, export_apply=False)
print("OK", OUT)
