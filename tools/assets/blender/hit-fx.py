# 종류별 타격 이펙트 모델(2026-12-18) → assets/models/fx/hit-fx.glb
# 실행: python3 tools/assets/blender/hit-fx.py -- assets/models/fx/hit-fx.glb   (bpy 모듈) 그다음 node tools/assets/pack.mjs <glb>
# 무대(js/stage/fx.js typeFx)가 자기 셰이더(fxSweep)로 그린다. 재질은 쓰지 않고 UV 만 쓴다:
#   u(uv.x) = "진행 방향" 0→1 (띠: 꼬리→머리, 별·방패: 가운데→가장자리). 셰이더가 꼬리~머리 사이만 보여 준다.
#   v(uv.y) = 가로 0→1 (띠의 안쪽→바깥쪽, 가운데 0.5 가 가장 밝음). 방패는 타일마다 무작위 값(흩어지는 순서).
# 크기는 몸 높이 1.6 기준(맞는 자리 = 몸 가운데). Blender z 위 → glTF y 위, Blender -y = glTF +z(카메라 쪽).
#   화면 평면 = Blender XZ. 공격은 -x 쪽에서 +x 로 들어온다(무대가 반대쪽이면 거울).
#  - SlashArc   : 초승달 칼자국(두께 있는 휜 띠, 바깥 가장자리 톱니). SlashCore: 안쪽 가는 심
#  - PierceLance: 나선 홈 파인 6각 창(+x 가 끝). PierceCone: 끝에서 터지는 충격 원뿔 겹 3개
#  - ImpactStar : 들쭉날쭉 9갈래 별(가운데가 카메라 쪽으로 솟음). ImpactRing: 7조각으로 끊긴 굵은 고리
#  - GuardShield: 육각 타일 곡면 방패(구 반지름 0.62, 구면 일부, 타일마다 테두리 턱) — 볼록한 쪽이 -x(공격 오는 쪽)
#  - WindRibbon : 몸을 감아 오르는 바람 띠(1.1바퀴 나선, 양끝 가늘게)
#  - Shard0~2   : 길쭉한 결정 파편 세 가지
import bpy, bmesh, sys, math, random
from mathutils import Vector
OUT = sys.argv[sys.argv.index("--") + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
TAU = math.pi * 2
random.seed(7)
M = bpy.data.materials.new("fx")

def finish(bm, name):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    me.materials.append(M)
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    for p in me.polygons: p.use_smooth = False
    return o

def grid(bm, uv, nu, nv, pos):
    """pos(u, v) -> Vector. (nu+1)×(nv+1) 격자 면, UV = (u, v)"""
    vs = [[bm.verts.new(pos(i / nu, j / nv)) for j in range(nv + 1)] for i in range(nu + 1)]
    for i in range(nu):
        for j in range(nv):
            f = bm.faces.new((vs[i][j], vs[i + 1][j], vs[i + 1][j + 1], vs[i][j + 1]))
            for l, (a, b) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))):
                l[uv].uv = (a / nu, b / nv)
    return vs

def xz(x, z, y=0.0): return Vector((x, y, z))

# ---------- 참격 ----------
def slash(name, r, w, jag, depth, n=44):
    bm = bmesh.new(); uv = bm.loops.layers.uv.new()
    A0, A1 = math.radians(-70), math.radians(95)   # 꼬리(아래 뒤) → 머리(위 앞)
    jit = [random.uniform(-1, 1) for _ in range(n + 1)]
    def pos(u, v):
        a = A0 + (A1 - A0) * u
        prof = math.sin(math.pi * min(1, u * 1.15)) ** 0.7       # 머리 쪽이 두껍고 끝은 뾰족
        hw = w * prof * (0.35 + 0.65 * u)
        i = round(u * n); rr = r + (v - 0.5) * 2 * hw
        if v > 0.99: rr += jag * jit[i] * prof                  # 바깥 가장자리 톱니
        y = -depth * math.sin(math.pi * u) - 0.15 * (v - 0.5) * prof   # 몸을 감싸듯 카메라 쪽으로 휨 + 단면 비틀림
        return xz(math.cos(a) * rr, math.sin(a) * rr, y)
    grid(bm, uv, n, 4, pos)
    return finish(bm, name)

# ---------- 관통 ----------
def lance():
    bm = bmesh.new(); uv = bm.loops.layers.uv.new(); L, S = 1.25, 6
    def pos(u, v):
        x = -L * 0.75 + L * u
        rad = 0.075 * (1 - u ** 3) * (0.55 + 0.45 * math.sin(math.pi * min(1, u * 1.4) * 0.5 + 0.6))
        a = v * TAU + u * 5.0                                    # 나선으로 꼬인 면
        groove = 0.7 if (round(v * S * 2) % 2) else 1.0          # 홈: 각 사이 꺾임
        return Vector((x, math.cos(a) * rad * groove, math.sin(a) * rad * groove))
    grid(bm, uv, 30, S * 2, pos)
    return finish(bm, "PierceLance")

def cone():
    bm = bmesh.new(); uv = bm.loops.layers.uv.new()
    for k, (x0, len_, r) in enumerate(((0.0, 0.5, 0.42), (0.18, 0.42, 0.3), (0.34, 0.34, 0.19))):
        def pos(u, v, x0=x0, len_=len_, r=r):
            x = x0 + len_ * (1 - u); rad = r * u ** 0.8 * (1 + 0.08 * math.sin(v * TAU * 5))
            a = v * TAU; return Vector((x, math.cos(a) * rad, math.sin(a) * rad))
        grid(bm, uv, 6, 18, pos)
    return finish(bm, "PierceCone")

# ---------- 타격 ----------
def star():
    bm = bmesh.new(); uv = bm.loops.layers.uv.new(); K = 9
    tips = [(i / K * TAU + random.uniform(-0.15, 0.15), random.uniform(0.4, 0.66)) for i in range(K)]
    c = bm.verts.new(xz(0, 0, -0.22))
    ring = []
    for i, (a, r) in enumerate(tips):
        a2 = a + TAU / K / 2; r2 = r * random.uniform(0.32, 0.42)
        ring.append((bm.verts.new(xz(math.cos(a) * r, math.sin(a) * r, 0.04)), 1.0, a))
        ring.append((bm.verts.new(xz(math.cos(a2) * r2, math.sin(a2) * r2, -0.06)), 0.4, a2))
    mid = []
    for (vv, uu, a) in ring:   # 가운데와 끝 사이 중간 고리(면을 잘게, 끝까지 디졸브가 고르게)
        p = vv.co * 0.45 + c.co * 0.55; mid.append(bm.verts.new(p))
    n = len(ring)
    for i in range(n):
        j = (i + 1) % n
        f = bm.faces.new((c, mid[i], mid[j]))
        for l, uu in zip(f.loops, (0.0, ring[i][1] * 0.45, ring[j][1] * 0.45)): l[uv].uv = (uu, 0.5)
        f = bm.faces.new((mid[i], ring[i][0], ring[j][0], mid[j]))
        for l, uu in zip(f.loops, (ring[i][1] * 0.45, ring[i][1], ring[j][1], ring[j][1] * 0.45)): l[uv].uv = (uu, 0.5)
    return finish(bm, "ImpactStar")

def impact_ring():
    bm = bmesh.new(); uv = bm.loops.layers.uv.new(); K = 7
    for k in range(K):
        a0 = k / K * TAU + random.uniform(0, 0.12); a1 = a0 + TAU / K * random.uniform(0.62, 0.8)
        th = random.uniform(0.05, 0.085)
        def pos(u, v, a0=a0, a1=a1, th=th):
            a = a0 + (a1 - a0) * u; prof = math.sin(math.pi * u) ** 0.5
            r = 0.36 + (v - 0.5) * 2 * th * prof
            return xz(math.cos(a) * r, math.sin(a) * r, -0.05 * prof * (1 - abs(v - 0.5) * 2))
        grid(bm, uv, 8, 2, pos)
    return finish(bm, "ImpactRing")

# ---------- 방어 ----------
def shield():
    bm = bmesh.new(); uv = bm.loops.layers.uv.new()
    R, CAP = 0.62, math.radians(55)          # 구 반지름, 방패가 덮는 각
    s = 0.105                                 # 타일 크기(평면 육각 격자)
    tiles = []
    for q in range(-6, 7):
        for r in range(-6, 7):
            px = s * math.sqrt(3) * (q + r / 2); pz = s * 1.5 * r
            d = math.hypot(px, pz)
            if d / R < CAP: tiles.append((px, pz, d))
    def onsphere(px, pz, lift=0.0):
        # 평면 (px, pz) → 볼록한 쪽이 -x 인 구면. 극점이 (-R, 0, 0)
        d = math.hypot(px, pz); t = d / R
        if d < 1e-6: dirv = Vector((0, 0, 0))
        else: dirv = Vector((0, -px / d, pz / d))           # 화면 쪽 가로는 y(깊이)로: 방패가 옆을 보며 카메라 쪽으로 감싼다
        n = Vector((-math.cos(t), 0, 0)) + dirv * math.sin(t)
        return n * (R + lift)
    for (px, pz, d) in tiles:
        rnd = random.random(); u = min(1.0, d / (R * CAP))
        inner = [(px + math.cos(k / 6 * TAU + math.pi / 6) * s * 0.78, pz + math.sin(k / 6 * TAU + math.pi / 6) * s * 0.78) for k in range(6)]
        outer = [(px + math.cos(k / 6 * TAU + math.pi / 6) * s * 0.94, pz + math.sin(k / 6 * TAU + math.pi / 6) * s * 0.94) for k in range(6)]
        cv = bm.verts.new(onsphere(px, pz, 0.0))
        iv = [bm.verts.new(onsphere(a, b, 0.0)) for a, b in inner]
        ov = [bm.verts.new(onsphere(a, b, 0.025)) for a, b in outer]   # 테두리 턱(바깥으로 솟음)
        for k in range(6):
            j = (k + 1) % 6
            f = bm.faces.new((cv, iv[k], iv[j]))
            for l in f.loops: l[uv].uv = (u, rnd)
            f = bm.faces.new((iv[k], ov[k], ov[j], iv[j]))
            for l in f.loops: l[uv].uv = (u, rnd)
    return finish(bm, "GuardShield")

# ---------- 회피 ----------
def wind():
    bm = bmesh.new(); uv = bm.loops.layers.uv.new()
    def pos(u, v):
        a = u * TAU * 1.1; r = 0.42 + 0.12 * math.sin(u * math.pi)
        prof = math.sin(math.pi * u) ** 0.8; hw = 0.1 * prof
        z = -0.55 + 1.1 * u + (v - 0.5) * 2 * hw
        return Vector((math.cos(a) * r, math.sin(a) * r, z))
    grid(bm, uv, 48, 2, pos)
    return finish(bm, "WindRibbon")

# ---------- 파편 ----------
def shard(name, L, w):
    bm = bmesh.new(); uv = bm.loops.layers.uv.new()
    top = bm.verts.new((L * 0.6, 0, 0)); bot = bm.verts.new((-L * 0.4, 0, 0))
    mid = [bm.verts.new((random.uniform(-0.03, 0.03), math.cos(k / 4 * TAU) * w * random.uniform(0.7, 1.2), math.sin(k / 4 * TAU) * w * random.uniform(0.7, 1.2))) for k in range(4)]
    for k in range(4):
        j = (k + 1) % 4
        for f in (bm.faces.new((top, mid[k], mid[j])), bm.faces.new((bot, mid[j], mid[k]))):
            for l in f.loops: l[uv].uv = (1.0, 0.5)
    return finish(bm, name)

slash("SlashArc", 0.6, 0.16, 0.04, 0.22)
slash("SlashCore", 0.6, 0.045, 0.0, 0.22)
lance(); cone(); star(); impact_ring(); shield(); wind()
shard("Shard0", 0.16, 0.035); shard("Shard1", 0.11, 0.03); shard("Shard2", 0.2, 0.025)

bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", export_materials="NONE", export_normals=True, export_texcoords=True, export_apply=True)
print("ok", OUT)
