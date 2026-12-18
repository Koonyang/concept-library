# 자작 적 모델 「핏줄의 자물쇠」(2026-12-18) → assets/models/monsters/kinlock.glb
# 실행: npm run assets:kinlock. 공용 도구 mkit.py
# 친족상도례: 핏빛 큰 자물쇠(열쇠 구멍 = 입, 금테 두른 눈 둘, 몸을 휘감은 검붉은 핏줄)가
# 옆구리 쇠사슬 끝에 꼭 닮은 작은 자물쇠(가족)를 매달고 다닌다. 짧은 금빛 다리 둘.
# 뼈: Root > Body > Shackle(고리, 왼쪽 다리가 축)·Kid(사슬 + 작은 자물쇠, 사슬 고정점이 축)
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mkit import *
OUT = out_path()
begin(["Root", "Body", "Shackle", "Kid"])

RED, RED_D, VEIN, GOLD, GOLD_D, STEEL, HOLE, WHITE, PUPIL, BLUSH = (
    mat("Main", "#a3202f", 0.35), mat("Main_Dark", "#5e121b", 0.5), mat("Vein", "#6e1220", 0.4), mat("Gold", "#d8a640", 0.3),
    mat("GoldDark", "#8a6420", 0.4), mat("Steel", "#c4cad2", 0.25), mat("Hole", "#140809", 0.3), mat("Eye", "#fbf4e8", 0.2),
    mat("Pupil", "#1a1012", 0.2), mat("Blush", "#e2717b", 0.6))

LEG = 0.2
W, D, H = 0.66, 0.34, 0.56
Z0, Z1 = LEG, LEG + H
FY = -D / 2

def lock_body(w, d, h, z0):
    """아래가 둥근 자물쇠 몸통(위는 평평)"""
    bm = cube(1, 1, 1)
    for v in bm.verts:
        v.co = (v.co.x * w, v.co.y * d, z0 + (v.co.z + 0.5) * h)
    bevel_all(bm, min(w, h) * 0.22, 4)
    return bm

# ---------- 큰 자물쇠 ----------
add(lock_body(W, D, H, Z0), RED, ang=40)
add(bevel_all(cube(W + 0.02, D + 0.02, 0.05), 0.015, 2), GOLD, T(0, 0, Z1 - 0.02))           # 윗테
add(bevel_all(cube(W - 0.08, 0.02, H - 0.12), 0.03, 2), RED_D, T(0, FY - 0.002, Z0 + H / 2 - 0.02))   # 앞판
# 열쇠 구멍 입(둥근 머리 + 아래로 벌어진 꼬리) + 금테
KZ = Z0 + 0.17
add(cyl(0.07, 0.07, 0.02, 20), GOLD, T(0, FY - 0.006, KZ + 0.04) @ R('X', math.pi / 2))
add(cyl(0.05, 0.05, 0.02, 18), HOLE, T(0, FY - 0.014, KZ + 0.04) @ R('X', math.pi / 2))
kh = new(); pts = [(-0.022, KZ + 0.03), (0.022, KZ + 0.03), (0.045, KZ - 0.09), (-0.045, KZ - 0.09)]
f = [kh.verts.new((x, FY - 0.03, z)) for x, z in pts]; b = [kh.verts.new((x, FY - 0.005, z)) for x, z in pts]
for i in range(4): j = (i + 1) % 4; kh.faces.new((f[i], f[j], b[j], b[i]))
kh.faces.new(f[::-1]); kh.faces.new(b); add(kh, HOLE)
for x in (-0.03, 0.03):   # 송곳니
    add(cyl(0.012, 0.0, 0.035, 6), WHITE, T(x, FY - 0.025, KZ + 0.02) @ R('X', math.pi), ang=80)
# 눈: 금테 + 흰자 + 동공, 찡그린 금빛 눈꺼풀
EZ = Z1 - 0.17
for s in (-1, 1):
    ex = s * 0.15
    add(cyl(0.085, 0.085, 0.02, 22), GOLD, T(ex, FY - 0.004, EZ) @ R('X', math.pi / 2))
    add(dome(0.072, 0.45, 22, 10), WHITE, T(ex, FY - 0.014, EZ) @ R('X', math.pi / 2), ang=80)
    add(dome(0.036, 0.35, 16, 8), PUPIL, T(ex - s * 0.012, FY - 0.042, EZ - 0.008) @ R('X', math.pi / 2), ang=80)
    add(sphere(0.011, 8, 5), WHITE, T(ex - s * 0.012 - 0.012, FY - 0.054, EZ + 0.008))
    lid = bevel_all(cube(0.19, 0.035, 0.05), 0.015, 2)
    add(lid, GOLD, T(ex + s * 0.005, FY - 0.03, EZ + 0.065) @ R('Y', s * -0.35))
# 핏줄: 몸을 감고 지나가는 굵은 선 몇 가닥(옆·앞 가장자리)
def vein(pts, r=0.016):
    add(tube(catmull([Vector(p) for p in pts], 8), r, 6, lambda t: 1.0 - 0.55 * t), VEIN, Matrix(), ang=80)
vein([(-0.32, FY - 0.01, Z1 - 0.08), (-0.27, FY - 0.03, Z1 - 0.2), (-0.3, FY - 0.02, Z0 + 0.25), (-0.24, FY - 0.03, Z0 + 0.1)])
vein([(0.33, FY + 0.02, Z1 - 0.04), (0.29, FY - 0.03, Z1 - 0.3), (0.25, FY - 0.035, Z0 + 0.18), (0.31, FY - 0.02, Z0 + 0.05)])
for s in (-1, 1):   # 옆구리 핏줄
    vein([(s * 0.335, -0.1, Z1 - 0.05), (s * 0.345, 0.0, Z0 + 0.3), (s * 0.335, 0.12, Z0 + 0.1)], 0.018)
for s in (-1, 1):
    add(dome(0.035, 0.3, 12, 6), BLUSH, T(s * 0.24, FY - 0.01, EZ - 0.12) @ R('X', math.pi / 2), ang=80)

# ---------- 고리(shackle) ----------
SX = 0.19; SZ = Z1 + 0.02; SR = 0.045
arc = [Vector((-SX, 0, SZ))] + [Vector((math.cos(math.pi - math.pi * i / 14) * SX, 0, SZ + 0.18 + math.sin(math.pi - math.pi * i / 14) * SX)) for i in range(15)] + [Vector((SX, 0, SZ))]
add(tube(arc, SR, 14), STEEL, Matrix(), "Shackle", ang=50)
add(cyl(SR + 0.012, SR + 0.012, 0.04, 14), GOLD_D, T(-SX, 0, SZ - 0.02), "Shackle")

# ---------- 다리 둘 ----------
for s in (-1, 1):
    x = s * 0.17
    add(cyl(0.06, 0.07, LEG + 0.05, 14), GOLD, T(x, 0, 0.03), blend("Root", "Body", 0.04, LEG))
    add(bevel_all(cube(0.17, 0.22, 0.06), 0.025, 2), GOLD_D, T(x, -0.03, 0.03), "Root")

# ---------- 쇠사슬 + 작은 자물쇠 ----------
AX, AZ = W / 2 + 0.01, Z0 + 0.36           # 사슬 고정점(오른쪽 옆구리)
add(cyl(0.05, 0.05, 0.03, 14), GOLD, T(AX - 0.01, 0, AZ) @ R('Y', math.pi / 2))
links = 6
for i in range(links):
    t = (i + 0.5) / links
    p = Vector((AX + 0.08 * t + 0.03, -0.02, AZ - 0.34 * t))
    lk = bevel_all(cube(0.022, 0.05, 0.075), 0.008, 1)
    add(lk, STEEL, T(*p) @ (R('Z', math.pi / 2) if i % 2 else Matrix()), "Kid", ang=50)
KX, KZ2 = AX + 0.12, AZ - 0.5
kw, kh_, kd = 0.24, 0.2, 0.13
KM = T(KX, 0, 0)
add(lock_body(kw, kd, kh_, KZ2 - kh_ / 2), RED, KM, "Kid", ang=40)
add(bevel_all(cube(kw + 0.01, kd + 0.01, 0.025), 0.008, 1), GOLD, KM @ T(0, 0, KZ2 + kh_ / 2 - 0.01), "Kid")
small_arc = [Vector((math.cos(math.pi - math.pi * i / 10) * 0.07, 0, KZ2 + kh_ / 2 + 0.03 + math.sin(math.pi - math.pi * i / 10) * 0.07)) for i in range(11)]
add(tube(small_arc, 0.018, 10), STEEL, KM, "Kid")
for s in (-1, 1):
    add(dome(0.03, 0.5, 14, 7), WHITE, KM @ T(s * 0.05, -kd / 2 - 0.004, KZ2 + 0.02) @ R('X', math.pi / 2), "Kid", ang=80)
    add(dome(0.016, 0.4, 10, 5), PUPIL, KM @ T(s * 0.05, -kd / 2 - 0.018, KZ2 + 0.015) @ R('X', math.pi / 2), "Kid", ang=80)
add(cyl(0.018, 0.018, 0.01, 10), HOLE, KM @ T(0, -kd / 2 - 0.004, KZ2 - 0.05) @ R('X', math.pi / 2), "Kid")

# ---------- 뼈 ----------
rig({"Root": (0, 0, 0), "Body": (0, 0, LEG), "Shackle": (-SX, 0, SZ), "Kid": (AX + 0.02, 0, AZ)},
    {"Body": "Root", "Shackle": "Body", "Kid": "Body"})

def pend(frames, amp, n=1, step=3, phase=0.0, axis=2):
    return [(f, {"rot": tuple(amp * math.sin(TAU * n * f / frames + phase) if a == axis else 0 for a in range(3))}) for f in range(0, frames + 1, step)]

clip("Idle", 40, {
    "Body": [(10, {"scl": (1.02, 0.97, 1.02)}), (20, {}), (30, {"scl": (1.02, 0.97, 1.02)})],
    "Kid": [(f, {"rot": (0.12 * math.sin(TAU * f / 40 + 1.0), 0, 0.15 * math.sin(TAU * f / 40))}) for f in range(0, 41, 4)],
    "Shackle": [(26, {}), (28, {"loc": (0, 0.03, 0)}), (30, {}), (32, {"loc": (0, 0.02, 0)}), (34, {})]})

clip("Run", 16, {
    "Root": [(4, {"loc": (0, 0.08, 0), "rot": (0.1, 0, 0.1)}), (8, {}), (12, {"loc": (0, 0.08, 0), "rot": (0.1, 0, -0.1)}), (16, {})],
    "Kid": [(4, {"rot": (-0.4, 0, 0.1)}), (12, {"rot": (-0.3, 0, -0.1)})]})

# Attack: 고리가 쑥 빠져 열렸다가 앞으로 숙이며 콱 물기
clip("Attack", 24, {
    "Body": [(6, {"rot": (-0.15, 0, 0)}), (12, {"loc": (0, 0, 0.18), "rot": (0.35, 0, 0)}), (16, {"loc": (0, 0, 0.14), "rot": (0.28, 0, 0)}), (24, {})],
    "Shackle": [(4, {"loc": (0, 0.14, 0)}), (8, {"loc": (0, 0.16, 0), "rot": (0, -1.3, 0)}), (12, {"loc": (0, 0.0, 0)}), (14, {"loc": (0, 0.02, 0)}), (16, {}), (24, {})],
    "Kid": [(8, {"rot": (0.3, 0, 0)}), (13, {"rot": (-0.4, 0, 0)}), (18, {"rot": (0.2, 0, 0)})]})

# Attack2: 작은 자물쇠를 사슬째 앞으로 크게 휘둘러 내리침
clip("Attack2", 26, {
    "Body": [(6, {"rot": (0, 0.3, -0.06)}), (12, {"rot": (0.1, -0.35, 0.08)}), (20, {}), (26, {})],
    "Kid": [(4, {"rot": (-0.6, 0, 0.3)}), (8, {"rot": (-1.4, 0, 0.9)}), (12, {"rot": (1.5, 0, 0.6)}), (15, {"rot": (1.2, 0, 0.3)}),
            (19, {"rot": (0.4, 0, 0)}), (23, {"rot": (-0.15, 0, 0)})]})

clip("Hit", 15, {
    "Body": [(3, {"loc": (0, 0, -0.06), "rot": (-0.22, 0, 0.1)}), (8, {"rot": (0.05, 0, -0.03)}), (15, {})],
    "Shackle": [(3, {"loc": (0, 0.06, 0)}), (6, {})],
    "Kid": [(3, {"rot": (0.5, 0, -0.4)}), (8, {"rot": (-0.3, 0, 0.2)}), (12, {"rot": (0.1, 0, 0)})]})

clip("Block", 15, {"Body": [(4, {"rot": (-0.1, 0, 0), "scl": (1.05, 0.9, 1.05)}), (11, {"rot": (-0.1, 0, 0), "scl": (1.05, 0.9, 1.05)})],
                   "Kid": [(4, {"rot": (0.6, 0, -0.3)}), (11, {"rot": (0.6, 0, -0.3)})]})

clip("Dodge", 15, {"Root": [(5, {"loc": (0, 0.1, -0.34), "rot": (-0.15, 0, 0)}), (10, {"loc": (0, 0, -0.36)})],
                   "Kid": [(5, {"rot": (0.6, 0, 0)}), (10, {"rot": (-0.2, 0, 0)})]})

# Death: 고리가 풀려 활짝 열리고, 몸은 뒤로 벌렁. 작은 자물쇠는 옆에 털썩
fall = lambda phi: pivot(phi, D / 2 + 0.06)
clip("Death", 40, {
    "Root": [(6, {"loc": fall(0.1), "rot": (0.1, 0, 0)}), (12, {"loc": fall(-0.3), "rot": (-0.3, 0, 0)}), (22, {"loc": fall(-1.5), "rot": (-1.5, 0, 0)}),
             (26, {"loc": fall(-1.38), "rot": (-1.38, 0, 0)}), (30, {"loc": fall(-1.5), "rot": (-1.5, 0, 0)}), (40, {"loc": fall(-1.5), "rot": (-1.5, 0, 0)})],
    "Shackle": [(4, {"loc": (0, 0.14, 0)}), (10, {"loc": (0, 0.16, 0), "rot": (0, -1.6, 0)}), (40, {"loc": (0, 0.16, 0), "rot": (0, -1.6, 0)})],
    "Kid": [(10, {"rot": (0.5, 0, 0)}), (22, {"rot": (1.3, 0, 0.3)}), (26, {"rot": (1.1, 0, 0.3)}), (40, {"rot": (1.2, 0, 0.3)})]})

clip("Cheer", 24, {
    "Root": [(4, {"scl": (1.06, 0.9, 1.06)}), (8, {"loc": (0, 0.2, 0)}), (12, {}), (16, {"loc": (0, 0.2, 0)}), (20, {"scl": (1.06, 0.92, 1.06)})],
    "Kid": [(f, {"rot": (0.2 * math.sin(TAU * 2 * f / 24 + 1.0), 0, 0.5 * math.sin(TAU * 2 * f / 24))}) for f in range(0, 25, 2)],
    "Shackle": [(8, {"loc": (0, 0.1, 0)}), (12, {}), (16, {"loc": (0, 0.1, 0)}), (20, {})]})

finish(OUT)
