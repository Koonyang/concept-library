# 아공간 「핏빛 정원」 무대 부품(2026-12-20). js/stage/sets/garden.js 가 이름으로 꺼내 쓴다.
# 실행: python3 tools/assets/blender/garden-set.py -- assets/models/sets/blood-garden.glb  (npm run assets:garden)
# 뿌리 노드 하나 = 부품 하나: fountain(뒤 가운데 얼굴) · rosebush · arch · thorns · rose(적 발밑 꽃·장식) · petal(떨어지는 꽃잎)
# 재질 이름이 G_ 로 시작하면 빛나는 부품(피 수면 등). 색은 재질 Base Color 만 쓴다(무대가 정점 색으로 구움).
# 좌표: Blender z 위, -y 앞(→ glTF +z 카메라 쪽). 부품마다 밑면 가운데가 원점.
import bpy, bmesh, sys, math, random
from mathutils import Vector, Matrix

TAU = math.pi * 2
R = random.Random(20261220)

def out_path():
    return sys.argv[sys.argv.index("--") + 1]

bpy.ops.wm.read_factory_settings(use_empty=True)

def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)
MATS = {}
def mat(name, hexc):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*lin(hexc), 1)
    b.inputs["Roughness"].default_value = 0.6
    MATS[name] = m; return m

ROSE = mat("rose", "#9a1024"); ROSE2 = mat("rose_dark", "#5e0a16"); ROSE3 = mat("rose_hi", "#c4283a")
LEAF = mat("leaf", "#1e2b1d"); LEAF2 = mat("leaf_dark", "#141c14"); STEM = mat("stem", "#2b1a16")
STONE = mat("stone", "#6a5a60"); STONE2 = mat("stone_dark", "#45383e"); IRON = mat("iron", "#2a2226")
BLOOD = mat("G_blood", "#7a0614"); BLOOD2 = mat("G_blood_hi", "#b0142a")

class Piece:
    """메시 하나에 부품을 모은다(재질 여러 개)."""
    def __init__(self, name):
        self.name = name; self.bm = bmesh.new(); self.mats = []
    def mi(self, m):
        if m not in self.mats: self.mats.append(m)
        return self.mats.index(m)
    def take(self, bm2, m, M=Matrix()):
        bm2.transform(M); idx = self.mi(m)
        vmap = {}
        for v in bm2.verts: vmap[v] = self.bm.verts.new(v.co)
        for f in bm2.faces:
            try:
                nf = self.bm.faces.new([vmap[v] for v in f.verts]); nf.material_index = idx; nf.smooth = f.smooth
            except ValueError: pass
        bm2.free()
    def finish(self):
        me = bpy.data.meshes.new(self.name); self.bm.normal_update(); self.bm.to_mesh(me); self.bm.free()
        for m in self.mats: me.materials.append(m)
        ob = bpy.data.objects.new(self.name, me); bpy.context.collection.objects.link(ob); return ob

def cyl(r1, r2, h, seg=8, cap=True):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=cap, segments=seg, radius1=r1, radius2=r2, depth=h)
    bmesh.ops.translate(bm, verts=bm.verts, vec=(0, 0, h / 2)); return bm
def cube(x, y, z):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(x, y, z), verts=bm.verts)
    bmesh.ops.translate(bm, verts=bm.verts, vec=(0, 0, z / 2)); return bm
def ico(r, sub=1):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r); return bm
def T(x=0, y=0, z=0): return Matrix.Translation((x, y, z))
def RZ(a): return Matrix.Rotation(a, 4, 'Z')
def RX(a): return Matrix.Rotation(a, 4, 'X')
def RY(a): return Matrix.Rotation(a, 4, 'Y')
def S(s): return Matrix.Scale(s, 4)

def petal_bm(w=0.5, h=0.62, cup=0.32, curl=0.18, nx=4, ny=4):
    """꽃잎 하나: 아래가 좁고 위가 넓은 오목한 판, 끝이 바깥으로 말림. 밑점이 원점, +z 로 자람, 안쪽 면이 -y."""
    bm = bmesh.new(); grid = []
    for j in range(ny + 1):
        t = j / ny; row = []
        width = w * (0.25 + 0.75 * math.sin(min(1, t * 1.15) * math.pi / 2)) * (1 - 0.35 * max(0, t - 0.8) / 0.2)
        for i in range(nx + 1):
            u = i / nx - 0.5; x = u * width
            y = -cup * (1 - (2 * u) ** 2) * (0.4 + 0.6 * t) + curl * t ** 3   # 오목 + 끝이 바깥(+y)으로 말림
            z = h * t
            row.append(bm.verts.new((x, y, z)))
        grid.append(row)
    for j in range(ny):
        for i in range(nx):
            f = bm.faces.new([grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]]); f.smooth = True
    return bm

def add_rose(P, M, s=1.0, open_=1.0, lod=0):
    """장미 한 송이: 가운데 꽉 다문 봉오리 + 바깥으로 갈수록 크고 벌어지는 꽃잎 4겹. lod 0 자세히 · 1 보통 · 2 멀리(삼각형 아끼기)"""
    g = (4, 3, 2)[lod]
    P.take(ico(0.11 * s, 1 if lod == 0 else 0), ROSE2, M @ T(0, 0, 0.12 * s) @ Matrix.Diagonal((1, 1, 1.25, 1)))
    layers = [(3, 0.20, 0.30, 0.15, ROSE2), (5, 0.30, 0.40, 0.6, ROSE), (6, 0.40, 0.48, 1.0, ROSE), (7, 0.50, 0.54, 1.4, ROSE3)]
    for li, (n, w, h, tilt, m) in enumerate(layers):
        if li == 3 and (open_ < 0.6 or lod == 2): continue
        off = R.random() * TAU
        for k in range(n):
            a = off + k / n * TAU
            pb = petal_bm(w * s, h * s, cup=0.2 * s, curl=0.12 * s * (1 + li * 0.4), nx=g, ny=g)
            P.take(pb, m, M @ T(0, 0, 0.04 * s) @ RZ(a) @ T(0, -0.04 * s * li, 0) @ RX(tilt * open_))
    # 받침잎
    for k in range(5 if lod < 2 else 3):
        a = k / (5 if lod < 2 else 3) * TAU + 0.3
        P.take(petal_bm(0.16 * s, 0.32 * s, cup=0.05 * s, curl=0.1 * s, nx=2, ny=2), LEAF, M @ RZ(a) @ RX(1.75))

def leaf_bm(L=0.32, W=0.14):
    bm = bmesh.new()
    pts = [(0, 0, 0), (W / 2, 0.02, L * 0.35), (W * 0.35, 0.03, L * 0.75), (0, 0.05, L), (-W * 0.35, 0.03, L * 0.75), (-W / 2, 0.02, L * 0.35)]
    vs = [bm.verts.new(p) for p in pts]; c = bm.verts.new((0, -0.02, L * 0.45))
    for i in range(len(vs)): bm.faces.new([c, vs[i], vs[(i + 1) % len(vs)]])
    return bm

def tube(P, pts, r, m, seg=6, thorn=0.0, taper=True):
    """점들을 잇는 줄기(마디마다 고리) + 가시."""
    rings = []; bm = bmesh.new()
    for i, p in enumerate(pts):
        p = Vector(p); d = (Vector(pts[min(i + 1, len(pts) - 1)]) - Vector(pts[max(i - 1, 0)])).normalized()
        up = Vector((0, 0, 1)) if abs(d.z) < 0.9 else Vector((1, 0, 0))
        a = d.cross(up).normalized(); b = d.cross(a).normalized()
        rr = r * (1 - 0.6 * i / (len(pts) - 1) if taper else 1)
        rings.append([bm.verts.new(p + (a * math.cos(t) + b * math.sin(t)) * rr) for t in [k / seg * TAU for k in range(seg)]])
        if thorn and 0 < i < len(pts) - 1 and R.random() < 0.7:
            q = R.random() * TAU; dirv = (a * math.cos(q) + b * math.sin(q))
            cb = cyl(rr * 0.9, 0.0, thorn, 4)
            rot = dirv.to_track_quat('Z', 'Y').to_matrix().to_4x4()
            P.take(cb, STEM, T(*(p + dirv * rr * 0.6)) @ rot)
    for i in range(len(rings) - 1):
        for k in range(seg):
            f = bm.faces.new([rings[i][k], rings[i][(k + 1) % seg], rings[i + 1][(k + 1) % seg], rings[i + 1][k]]); f.smooth = True
    P.take(bm, m)

# ---------- 부품 ----------
def build_rose():
    P = Piece("rose"); add_rose(P, Matrix(), 1.0, lod=1); P.finish()

def build_petal():
    P = Piece("petal"); P.take(petal_bm(0.12, 0.14, cup=0.04, curl=0.03, nx=2, ny=2), ROSE); P.finish()

def build_rosebush():
    P = Piece("rosebush")
    # 잎 덩어리: 찌그러진 구 여러 개 + 겉에 잎
    for _ in range(6):
        x, y = R.uniform(-0.55, 0.55), R.uniform(-0.35, 0.35); z = R.uniform(0.25, 0.75); r = R.uniform(0.28, 0.42)
        P.take(ico(r, 1), LEAF2 if R.random() < 0.5 else LEAF, T(x, y, z) @ Matrix.Diagonal((1, 0.9, 0.8, 1)))
    for _ in range(22):
        a = R.random() * TAU; el = R.uniform(-0.2, 1.2); rr = R.uniform(0.55, 0.75)
        p = Vector((math.cos(a) * rr, math.sin(a) * rr * 0.65, 0.45 + math.sin(el) * 0.35))
        rot = (p - Vector((0, 0, 0.4))).normalized().to_track_quat('Z', 'Y').to_matrix().to_4x4()
        P.take(leaf_bm(R.uniform(0.2, 0.3), R.uniform(0.1, 0.15)), LEAF, T(*p) @ rot @ RX(0.5))
    # 장미 6~7 송이, 앞(-y)쪽 많이
    for k in range(6):
        a = -math.pi / 2 + R.uniform(-1.6, 1.6); rr = R.uniform(0.45, 0.68)
        p = Vector((math.cos(a) * rr, math.sin(a) * rr * 0.7, R.uniform(0.55, 0.95)))
        out = (p - Vector((0, 0, 0.3))).normalized()
        rot = out.lerp(Vector((0, 0, 1)), 0.4).normalized().to_track_quat('Z', 'Y').to_matrix().to_4x4()
        add_rose(P, T(*p) @ rot, R.uniform(0.32, 0.45), R.uniform(0.7, 1.0), lod=2)
    P.finish()

def build_thorns():
    """바닥을 기는 가시덩굴 한 줄기(길이 ~2.4)."""
    P = Piece("thorns")
    for strand in range(2):
        pts = []; y0 = R.uniform(-0.15, 0.15)
        for i in range(14):
            t = i / 13; pts.append((-1.2 + 2.4 * t, y0 + math.sin(t * 9 + strand * 2) * 0.12, 0.05 + abs(math.sin(t * 7 + strand)) * 0.12))
        tube(P, pts, 0.035, STEM, 4, thorn=0.09, taper=False)
    for k in range(2):
        add_rose(P, T(R.uniform(-1, 1), R.uniform(-0.1, 0.1), 0.16) @ RX(0.2), 0.28, 0.9, lod=2)
    for _ in range(10):
        P.take(leaf_bm(0.16, 0.08), LEAF, T(R.uniform(-1.1, 1.1), R.uniform(-0.15, 0.15), 0.1) @ RZ(R.random() * TAU) @ RX(1.2))
    P.finish()

def build_arch():
    """가시덩굴이 감긴 뾰족 아치(너비 ~2.8, 높이 ~3.6). 철 틀 + 감긴 줄기 + 장미."""
    P = Piece("arch"); W, H, Hs = 1.4, 3.6, 2.2
    def frame(t):   # 0..1 왼쪽 밑 → 꼭대기 → 오른쪽 밑
        if t < 0.35: u = t / 0.35; return Vector((-W, 0, Hs * u))
        if t > 0.65: u = (1 - t) / 0.35; return Vector((W, 0, Hs * u))
        u = (t - 0.35) / 0.3; ang = u * math.pi
        # 뾰족 아치: 두 원호
        side = -1 if u < 0.5 else 1; k = u * 2 if u < 0.5 else (1 - u) * 2
        a = k * math.pi / 2.6
        return Vector((side * (W - (W * math.sin(a) / math.sin(math.pi / 2.6))) , 0, Hs + (H - Hs) * math.sin(k * math.pi / 2)))
    pts = [frame(i / 30) for i in range(31)]
    tube(P, [tuple(p) for p in pts], 0.06, IRON, 5, taper=False)
    for side in (-1, 1): P.take(cube(0.28, 0.28, 0.2), STONE2, T(side * W, 0, 0))
    # 감기는 줄기 두 가닥
    for ph in (0, math.pi):
        sp = []
        for i in range(56):
            t = i / 55; p = frame(t); q = t * 22 + ph
            sp.append(tuple(p + Vector((math.cos(q) * 0.12, math.sin(q) * 0.12, math.sin(q) * 0.05))))
        tube(P, sp, 0.03, STEM, 4, thorn=0.08, taper=False)
    for i in range(9):
        t = R.uniform(0.05, 0.95); p = frame(t) + Vector((0, -0.12, 0))
        add_rose(P, T(*p) @ RX(-1.2) @ RZ(R.random() * TAU), R.uniform(0.25, 0.4), 1.0, lod=2)
    for _ in range(26):
        t = R.random(); p = frame(t) + Vector((R.uniform(-0.12, 0.12), R.uniform(-0.15, 0.1), R.uniform(-0.1, 0.1)))
        P.take(leaf_bm(0.18, 0.09), LEAF, T(*p) @ RZ(R.random() * TAU) @ RX(R.uniform(0.6, 1.6)))
    P.finish()

def build_fountain():
    """뒤 가운데 얼굴: 팔각 돌 수반 셋이 위로 작아지고, 꼭대기에 커다란 장미. 수반마다 피가 차서 넘친다."""
    P = Piece("fountain")
    def oct_ring(r1, r2, h, m, z=0):
        P.take(cyl(r1, r2, h, 8), m, T(0, 0, z) @ RZ(math.pi / 8))
    # 바닥 수반(지름 ~4.4)
    oct_ring(2.3, 2.3, 0.18, STONE2, 0)
    oct_ring(2.2, 2.25, 0.55, STONE, 0.18)
    P.take(cyl(2.02, 2.02, 0.02, 8), BLOOD, T(0, 0, 0.66) @ RZ(math.pi / 8))
    for k in range(8):   # 테두리 장식 돌기
        a = k / 8 * TAU; P.take(cube(0.22, 0.22, 0.24), STONE2, T(math.cos(a) * 2.22, math.sin(a) * 2.22, 0.73) @ RZ(a))
    # 기둥 + 가운데 수반
    P.take(cyl(0.42, 0.32, 1.3, 8), STONE, T(0, 0, 0.66))
    for z in (0.9, 1.5): P.take(cyl(0.48, 0.48, 0.08, 8), STONE2, T(0, 0, z))
    oct_ring(0.5, 1.3, 0.38, STONE, 1.96)
    P.take(cyl(1.18, 1.18, 0.02, 8), BLOOD, T(0, 0, 2.32) @ RZ(math.pi / 8))
    # 위 기둥 + 작은 수반
    P.take(cyl(0.22, 0.16, 0.9, 8), STONE, T(0, 0, 2.34))
    oct_ring(0.25, 0.7, 0.26, STONE, 3.2)
    P.take(cyl(0.62, 0.62, 0.02, 8), BLOOD2, T(0, 0, 3.44) @ RZ(math.pi / 8))
    # 꼭대기 장미(크게)
    add_rose(P, T(0, 0, 3.42), 1.35, 1.0)
    # 넘쳐 흐르는 피: 수반 가장자리에서 바깥으로 넘어 아래 수반까지 가늘어지며 흘러내리는 줄기(길이·굵기 제각각, 앞쪽 위주)
    for (rad, z0, z1, n, out) in ((1.28, 2.32, 0.66, 5, 0.35), (0.68, 3.44, 2.32, 3, 0.25)):
        for k in range(n):
            a = -math.pi / 2 + (k - (n - 1) / 2) * (1.5 / n) + R.uniform(-0.15, 0.15); L = R.uniform(0.75, 1.0)
            pts = []
            for i in range(9):
                t = i / 8; r = rad + out * math.sin(min(1, t * 1.6) * math.pi / 2); z = z0 - (z0 - z1) * L * t ** 1.3
                pts.append((math.cos(a) * r, math.sin(a) * r, z))
            tube(P, pts, R.uniform(0.05, 0.08), BLOOD2 if k % 2 else BLOOD, 5, taper=True)
            P.take(ico(0.07, 0), BLOOD2, T(*pts[-1]) @ Matrix.Diagonal((1, 1, 1.6, 1)))   # 끝 방울
    # 수반을 감는 가시덩굴
    sp = []
    for i in range(64):
        t = i / 63; a = t * TAU * 1.0; sp.append((math.cos(a) * 2.3, math.sin(a) * 2.3, 0.3 + math.sin(t * 30) * 0.12 + 0.1))
    tube(P, sp, 0.035, STEM, 4, thorn=0.08, taper=False)
    for k in range(8):
        a = k / 8 * TAU + 0.15
        add_rose(P, T(math.cos(a) * 2.32, math.sin(a) * 2.32, 0.5) @ RZ(a - math.pi / 2) @ RX(-1.1), 0.34, 1.0, lod=2)
    P.finish()

for f in (build_fountain, build_rosebush, build_arch, build_thorns, build_rose, build_petal): f()

bpy.ops.export_scene.gltf(filepath=out_path(), export_format='GLB', export_apply=True, export_yup=True, export_materials='EXPORT')
print("wrote", out_path(), "objects", len(bpy.data.objects))
