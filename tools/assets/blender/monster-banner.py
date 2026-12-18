# 자작 적 모델 「구호를 외치는 깃발」(2026-12-18) → assets/models/monsters/banner.glb
# 실행: npm run assets:banner. 공용 도구 mkit.py
# 세 발 달린 무쇠 받침에 선 깃대, 펄럭이는 빨간 깃발에 성난 눈과 소리치는 입이 그려져 있고, 깃대 위엔 머리띠, 아래엔 확성기.
# 뼈: Root(받침) > Pole(깃대) > Flag1 > Flag2 > Flag3(깃발 안→밖)·Mega(확성기)
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mkit import *
OUT = out_path()
begin(["Root", "Pole", "Flag1", "Flag2", "Flag3", "Mega"])

IRON, WOOD, GOLD, RED, RED_D, WHITE, INK, TONGUE, BAND, MEGA, MEGA_R = (
    mat("Iron", "#2d3036", 0.6), mat("Wood", "#7a5232", 0.6), mat("Gold", "#d9a83f", 0.3), mat("Main", "#cc2f28", 0.85),
    mat("Main_Dark", "#7d1a17", 0.9), mat("Eye", "#f6efe2", 0.6), mat("Ink", "#1b1414", 0.7), mat("Tongue", "#e0605a", 0.7),
    mat("Band", "#f4f0e8", 0.9), mat("Mega", "#ece6da", 0.4), mat("MegaRed", "#c0392b", 0.4))

BZ = 0.12                    # 받침 위
PZ1 = 1.78                   # 깃대 끝
FX0, FX1 = 0.035, 0.9        # 깃발 안·밖 x
FZ0, FZ1 = 1.0, 1.62         # 깃발 아래·위
BX = [FX0, 0.32, 0.61]       # 깃발 뼈 x

def ripple(x, z=0.0):
    """천 주름: 깃대에서 멀수록 크게"""
    t = max(0.0, (x - FX0) / (FX1 - FX0))
    return math.sin(x * 9.0 + z * 1.5) * 0.045 * (0.25 + 0.75 * t)
def flagw(co):
    """x 를 따라 Flag1 → Flag2 → Flag3 로 넘어가는 가중치"""
    x = co.x
    if x <= BX[1]:
        t = max(0.0, (x - BX[0]) / (BX[1] - BX[0])); return {"Flag1": 1 - t, "Flag2": t}
    t = min(1.0, (x - BX[1]) / (BX[2] - BX[1])); return {"Flag2": 1 - t, "Flag3": t}
def rippled(bm):
    for v in bm.verts: v.co.y += ripple(v.co.x, v.co.z)
    return bm

# ---------- 받침(세 발) ----------
add(bevel_all(cyl(0.24, 0.2, 0.09, 24), 0.02, 2), IRON, T(0, 0, 0.05), "Root")
add(bevel_all(cyl(0.09, 0.07, 0.08, 16), 0.015, 1), IRON, T(0, 0, 0.13), "Root")
for k in range(3):
    a = k / 3 * TAU + math.pi / 2
    add(bevel_all(cube(0.09, 0.12, 0.06), 0.02, 2), IRON, T(math.cos(a) * 0.2, math.sin(a) * 0.2, 0.03) @ R('Z', a), "Root")
add(cyl(0.05, 0.05, 0.04, 16), GOLD, T(0, 0, BZ + 0.08), blend("Root", "Pole", BZ + 0.05, BZ + 0.12))

# ---------- 깃대 ----------
add(cyl(0.032, 0.028, PZ1 - BZ, 12), WOOD, T(0, 0, BZ + 0.05), "Pole")
add(sphere(0.055, 16, 8), GOLD, T(0, 0, PZ1 + 0.06), "Pole")
add(cyl(0.04, 0.04, 0.03, 12), GOLD, T(0, 0, PZ1 - 0.02), "Pole")
# 머리띠: 깃대를 두른 흰 띠 + 빨간 동그라미 + 뒤로 날리는 끈 둘
HB = FZ1 + 0.09
add(cyl(0.05, 0.05, 0.06, 16, cap=False), BAND, T(0, 0, HB - 0.03), "Pole")
add(cyl(0.022, 0.022, 0.006, 12), RED, T(0, -0.052, HB) @ R('X', math.pi / 2), "Pole")
for k, ang in enumerate((0.5, -0.25)):
    tail = [Vector((-0.02 - i * 0.03, 0.05 + i * 0.03, HB - 0.01 - i * 0.012 + math.sin(i * 1.3 + k) * 0.01)) for i in range(7)]
    add(tube(tail, 0.012, 4, lambda t: 1.0 - 0.3 * t), BAND, R('Z', ang), "Pole", ang=80)

# ---------- 깃발(천 + 얼굴) ----------
cl = new(); NX, NZ = 22, 10
grid = [[cl.verts.new((FX0 + (FX1 - FX0) * i / NX, 0, FZ0 + (FZ1 - FZ0) * j / NZ)) for j in range(NZ + 1)] for i in range(NX + 1)]
for i in range(NX):
    for j in range(NZ): cl.faces.new((grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]))
for v in cl.verts:   # 바깥 끝은 아래가 처지고 들쭉날쭉
    t = (v.co.x - FX0) / (FX1 - FX0); v.co.z -= t * t * 0.08 * (1 - (v.co.z - FZ0) / (FZ1 - FZ0))
bmesh.ops.solidify(cl, geom=cl.faces, thickness=0.012)
add(rippled(cl), RED, Matrix(), flagw, ang=70)
# 깃대 쪽 감싼 단(어두운 빨강)
add(rippled(cube(0.06, 0.03, FZ1 - FZ0 + 0.02)), RED_D, T(FX0 + 0.02, 0, (FZ0 + FZ1) / 2), flagw)
for z in (FZ0 + 0.04, FZ1 - 0.04):
    add(cyl(0.04, 0.04, 0.03, 12), GOLD, T(0, 0, z - 0.015), "Pole")

def decal(outline, mi, depth=0.016):
    """천 앞면(-y)에 붙은 납작한 그림. outline 은 (x, z) — 천 주름을 따라 휜다"""
    bm = new(); n = len(outline); c = Vector((sum(p[0] for p in outline) / n, 0, sum(p[1] for p in outline) / n))
    f = [bm.verts.new((x, -depth, z)) for x, z in outline]; cf = bm.verts.new((c.x, -depth, c.z))
    b = [bm.verts.new((x, -0.004, z)) for x, z in outline]
    for i in range(n):
        j = (i + 1) % n; bm.faces.new((f[j], f[i], cf)); bm.faces.new((f[i], f[j], b[j], b[i]))
    add(rippled(bm), mi, Matrix(), flagw, ang=70)
def ellipse(cx, cz, rx, rz, n=18, a0=0.0, a1=TAU):
    return [(cx + math.cos(a0 + (a1 - a0) * i / n) * rx, cz + math.sin(a0 + (a1 - a0) * i / n) * rz) for i in range(n)]
EZ = 1.43
for s, ex in ((-1, 0.33), (1, 0.62)):
    # 흰자: 안쪽 위가 깎인 모양
    o = ellipse(ex, EZ, 0.085, 0.06, 18)
    o = [(x, min(z, EZ + 0.035 - s * (x - ex) * -0.55)) for x, z in o]
    decal(o, WHITE, 0.016)
    decal(ellipse(ex + s * -0.012, EZ - 0.01, 0.032, 0.035, 12), INK, 0.021)
    # 눈썹(굵은 붓 획): 바깥이 높고 안쪽이 낮다
    x0, x1 = ex - 0.1, ex + 0.1
    zi = EZ + 0.06; zo = EZ + 0.13
    zl, zr = (zo, zi) if s < 0 else (zi, zo)
    decal([(x0, zl), (x1, zr), (x1, zr + 0.045), (x0, zl + 0.04)], INK, 0.018)
# 소리치는 입: 크게 벌린 사다리꼴 + 혀 + 윗니
MZ = 1.17
mouth = [(0.36, MZ + 0.08), (0.6, MZ + 0.08), (0.56, MZ - 0.06), (0.4, MZ - 0.06)]
decal(mouth, INK, 0.016)
decal(ellipse(0.48, MZ - 0.035, 0.07, 0.03, 12, 0, math.pi), TONGUE, 0.02)
decal([(0.38, MZ + 0.075), (0.58, MZ + 0.075), (0.575, MZ + 0.05), (0.385, MZ + 0.05)], WHITE, 0.02)

# ---------- 확성기(깃대에 묶여 앞을 향함) ----------
MZ0 = 0.86
add(cyl(0.035, 0.035, 0.06, 12), INK, T(0, 0, MZ0 - 0.03), "Pole")
mg = cyl(0.045, 0.14, 0.26, 20, cap=False); bmesh.ops.solidify(mg, geom=mg.faces, thickness=0.01)
add(mg, MEGA, T(0, -0.05, MZ0) @ R('X', math.pi / 2), "Mega", ang=60)
add(cyl(0.145, 0.145, 0.03, 20, cap=False), MEGA_R, T(0, -0.29, MZ0) @ R('X', math.pi / 2), "Mega")
add(cyl(0.05, 0.05, 0.08, 12), MEGA_R, T(0, 0.03, MZ0) @ R('X', math.pi / 2), "Mega")
add(bevel_all(cube(0.04, 0.05, 0.1), 0.01, 1), INK, T(0, -0.04, MZ0 - 0.08), "Mega")

# ---------- 뼈 ----------
rig({"Root": (0, 0, 0), "Pole": (0, 0, BZ), "Flag1": (BX[0], 0, (FZ0 + FZ1) / 2), "Flag2": (BX[1], 0, (FZ0 + FZ1) / 2),
     "Flag3": (BX[2], 0, (FZ0 + FZ1) / 2), "Mega": (0, 0, MZ0)},
    {"Pole": "Root", "Flag1": "Pole", "Flag2": "Flag1", "Flag3": "Flag2", "Mega": "Pole"})

def wave(frames, amp=0.22, n=1, step=3, extra=0.0):
    """깃발 물결: 뼈마다 위상을 늦춰 돌기(+extra 만큼 한쪽으로 쏠림)"""
    out = {}
    for k, b in enumerate(("Flag1", "Flag2", "Flag3")):
        out[b] = [(f, {"rot": (0, extra * (k + 1) / 3 + amp * (0.5 + 0.5 * k) * math.sin(TAU * n * f / frames - k * 1.1), 0)}) for f in range(0, frames + 1, step)]
    return out

clip("Idle", 48, merge(wave(48, 0.22, 2),
    {"Pole": [(f, {"rot": (0, 0, 0.03 * math.sin(TAU * f / 48))}) for f in range(0, 49, 6)],
     "Mega": [(12, {"loc": (0, 0.01, 0)}), (24, {}), (36, {"loc": (0, 0.01, 0)})]}))

clip("Run", 16, merge(wave(16, 0.3, 1, 2, -0.5),
    {"Root": [(4, {"loc": (0, 0.1, 0), "rot": (0.15, 0, 0)}), (8, {"rot": (0.1, 0, 0)}), (12, {"loc": (0, 0.1, 0), "rot": (0.15, 0, 0)}), (16, {})]}))

# Attack: 깃대를 뒤로 젖혔다가 앞으로 내리쳐 깃발로 후려침
clip("Attack", 24, merge(
    {"Pole": [(6, {"rot": (-0.35, 0, 0)}), (11, {"rot": (0.75, 0, 0)}), (14, {"rot": (0.65, 0, 0)}), (24, {})],
     "Flag1": [(6, {"rot": (0, 0.5, 0)}), (11, {"rot": (0, -0.6, 0)}), (15, {"rot": (0, 0.2, 0)}), (20, {"rot": (0, -0.1, 0)})],
     "Flag2": [(6, {"rot": (0, 0.4, 0)}), (12, {"rot": (0, -0.7, 0)}), (16, {"rot": (0, 0.3, 0)})],
     "Flag3": [(7, {"rot": (0, 0.3, 0)}), (13, {"rot": (0, -0.8, 0)}), (17, {"rot": (0, 0.4, 0)})]}))

# Attack2: 확성기로 외침 — 몸을 젖혔다가 앞으로, 확성기가 부풀고 깃발이 뒤로 날림
clip("Attack2", 26, merge(
    {"Pole": [(6, {"rot": (-0.2, 0, 0)}), (10, {"rot": (0.15, 0, 0)}), (20, {"rot": (0.1, 0, 0)}), (26, {})],
     "Mega": [(6, {"loc": (0, 0, -0.04)}), (10, {"loc": (0, 0, 0.06), "scl": (1.35, 1.35, 1.35)}), (13, {"scl": (1.15, 1.15, 1.15)}),
              (16, {"scl": (1.3, 1.3, 1.3)}), (20, {"scl": (1.1, 1.1, 1.1)}), (26, {})]},
    {b: ks for b, ks in wave(26, 0.25, 2, 2, 1.0).items()}))

clip("Hit", 15, merge(
    {"Pole": [(3, {"rot": (-0.3, 0, 0.12)}), (8, {"rot": (0.08, 0, -0.04)}), (15, {})]},
    {"Flag1": [(3, {"rot": (0, 0.5, 0)}), (8, {"rot": (0, -0.2, 0)})], "Flag2": [(4, {"rot": (0, 0.6, 0)}), (9, {"rot": (0, -0.3, 0)})],
     "Flag3": [(5, {"rot": (0, 0.7, 0)}), (10, {"rot": (0, -0.3, 0)})]}))

clip("Block", 15, {"Pole": [(4, {"rot": (-0.15, 0, 0)}), (11, {"rot": (-0.15, 0, 0)})],
                   "Flag1": [(4, {"rot": (0, -0.6, 0)}), (11, {"rot": (0, -0.6, 0)})], "Flag2": [(4, {"rot": (0, -0.7, 0)}), (11, {"rot": (0, -0.7, 0)})],
                   "Flag3": [(4, {"rot": (0, -0.6, 0)}), (11, {"rot": (0, -0.6, 0)})]})

clip("Dodge", 15, merge({"Root": [(5, {"loc": (0, 0.12, -0.34), "rot": (-0.15, 0, 0)}), (10, {"loc": (0, 0, -0.36)})]}, wave(15, 0.3, 1, 3, 0.6)))

# Death: 깃대가 옆으로 쓰러짐(받침 가장자리 축 — 받침째 기울어짐), 깃발은 축 늘어짐
def side_fall(phi, px=-0.22):
    """받침 가장자리(x = px)를 축으로 옆 기울기 phi(양수 = 왼쪽으로)"""
    x, z = px, 0.0
    rx, rz = x * math.cos(phi) - z * math.sin(phi), x * math.sin(phi) + z * math.cos(phi)
    return (x - rx, z - rz, 0)
clip("Death", 40, {
    "Root": [(6, {"loc": side_fall(-0.08, 0.22), "rot": (0, 0, -0.08)}), (12, {"loc": side_fall(0.25), "rot": (0, 0, 0.25)}),
             (22, {"loc": side_fall(1.45), "rot": (0, 0, 1.45)}), (26, {"loc": side_fall(1.33), "rot": (0, 0, 1.33)}),
             (30, {"loc": side_fall(1.45), "rot": (0, 0, 1.45)}), (40, {"loc": side_fall(1.45), "rot": (0, 0, 1.45)})],
    "Flag1": [(10, {"rot": (0, 0.3, 0)}), (24, {"rot": (0.2, -0.2, 0)}), (40, {"rot": (0.2, -0.2, 0)})],
    "Flag2": [(12, {"rot": (0, 0.4, 0)}), (26, {"rot": (0.3, -0.3, 0)}), (40, {"rot": (0.3, -0.3, 0)})],
    "Flag3": [(14, {"rot": (0, 0.5, 0)}), (28, {"rot": (0.4, -0.4, 0)}), (40, {"rot": (0.4, -0.4, 0)})]})

clip("Cheer", 24, merge(wave(24, 0.4, 3, 2),
    {"Root": [(4, {"scl": (1.05, 0.9, 1.05)}), (8, {"loc": (0, 0.18, 0)}), (12, {}), (16, {"loc": (0, 0.18, 0)}), (20, {"scl": (1.05, 0.92, 1.05)})],
     "Pole": [(8, {"rot": (0, 0, 0.12)}), (16, {"rot": (0, 0, -0.12)}), (24, {})]}))

finish(OUT)
