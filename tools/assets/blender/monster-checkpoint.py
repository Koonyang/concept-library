# 자작 적 모델 「구멍 난 심사대」(2026-12-18) → assets/models/monsters/checkpoint.glb
# 실행: npm run assets:checkpoint. 공용 도구 mkit.py
# 위계(속임)로 뚫린 심사 창구: 구멍이 숭숭 난 관공서 책상(다리 넷), 위에 서류 더미·인주,
# 뒤에 굽은 팔 스탠드 전등(갓 안 전구가 눈 하나), 오른쪽에 기계 팔이 쥔 커다란 고무도장.
# 뼈: Root > Body > Arm1 > Head(전등)·Stamp(도장 팔, 어깨가 축)
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mkit import *
OUT = out_path()
begin(["Root", "Body", "Arm1", "Head", "Stamp"])

DESK, DESK_D, TOP_, HOLE, RIM, METAL, METAL_D, PAPER, PAPER_D, INKPAD, LAMP, BULB, PUPIL, WOOD, RUBBER = (
    mat("Main", "#5d7a6d", 0.5), mat("Main_Dark", "#3c5148"), mat("Top", "#d9ccb0", 0.6), mat("Hole", "#120f0d", 0.3),
    mat("Rim", "#2c3a34", 0.5), mat("Metal", "#b9bfc6", 0.3), mat("MetalDark", "#4c535b", 0.4), mat("Paper", "#f3eee2", 0.8),
    mat("PaperDark", "#cfc6b2", 0.8), mat("InkPad", "#b3262d", 0.5), mat("Lamp", "#2f6f5c", 0.35), mat("Bulb", "#fff1b8", 0.15),
    mat("Pupil", "#1a1410", 0.2), mat("Wood", "#7d5634", 0.6), mat("Rubber", "#c0332f", 0.7))

LEG = 0.2
W, D, H = 0.95, 0.5, 0.52
Z0, Z1 = LEG, LEG + H
FY = -D / 2

# ---------- 책상 ----------
add(bevel_all(cube(W, D, H), 0.025, 2), DESK, T(0, 0, Z0 + H / 2))
add(bevel_all(cube(W + 0.08, D + 0.08, 0.05), 0.015, 2), TOP_, T(0, 0.0, Z1 + 0.02))
add(bevel_all(cube(W - 0.08, 0.02, H - 0.1), 0.012, 1), DESK_D, T(0, FY - 0.004, Z0 + H / 2))   # 앞판
# 구멍들: 테두리(눌린 쇠) + 검은 속, 크기·자리 제각각
for (x, z, r) in ((-0.3, 0.36, 0.06), (-0.1, 0.22, 0.045), (0.18, 0.4, 0.07), (0.33, 0.2, 0.04), (0.02, 0.43, 0.03), (-0.34, 0.14, 0.035), (0.1, 0.12, 0.03)):
    add(cyl(r + 0.016, r + 0.012, 0.018, 16), RIM, T(x, FY - 0.01, Z0 + z) @ R('X', math.pi / 2))
    add(cyl(r, r, 0.02, 16), HOLE, T(x, FY - 0.016, Z0 + z) @ R('X', math.pi / 2))
    for k in range(5):   # 찢긴 가장자리 조각
        a = k / 5 * TAU + x * 7
        add(cube(0.018, 0.008, 0.012), RIM, T(x + math.cos(a) * (r + 0.02), FY - 0.022, Z0 + z + math.sin(a) * (r + 0.02)) @ R('Y', a))
# 서랍 손잡이 줄
for x in (-0.22, 0.22):
    add(bevel_all(cube(0.12, 0.025, 0.022), 0.008, 1), METAL, T(x, FY - 0.02, Z1 - 0.07))
# 다리 넷
for sx in (-1, 1):
    for sy in (-1, 1):
        x, y = sx * (W / 2 - 0.07), sy * (D / 2 - 0.07)
        add(cyl(0.035, 0.03, LEG + 0.04, 10), METAL_D, T(x, y, 0.02), blend("Root", "Body", 0.04, LEG))
        add(cyl(0.05, 0.05, 0.03, 12), RUBBER, T(x, y, 0.0), "Root")

# ---------- 책상 위: 서류 더미 + 인주 ----------
TZ = Z1 + 0.045
for k in range(6):
    add(cube(0.24, 0.17, 0.012), PAPER if k % 2 else PAPER_D, T(-0.22 + math.sin(k) * 0.01, -0.06, TZ + 0.006 + k * 0.013) @ R('Z', math.sin(k * 2.1) * 0.08))
add(cube(0.24, 0.17, 0.004), HOLE, T(-0.22, -0.06, TZ + 0.08))   # 맨 위 서류 구멍(아래 Paper 가 덮음)
add(cube(0.24, 0.17, 0.012), PAPER, T(-0.21, -0.065, TZ + 0.085) @ R('Z', 0.05))
add(cyl(0.035, 0.035, 0.014, 12), HOLE, T(-0.2, -0.07, TZ + 0.09))
add(bevel_all(cube(0.13, 0.09, 0.03), 0.01, 1), METAL_D, T(0.08, -0.1, TZ + 0.015))
add(cube(0.11, 0.07, 0.01), INKPAD, T(0.08, -0.1, TZ + 0.032))

# ---------- 스탠드 전등(머리) ----------
LX, LY = -0.18, 0.13
add(bevel_all(cyl(0.11, 0.1, 0.04, 20), 0.01, 1), LAMP, T(LX, LY, TZ))
add(sphere(0.03, 10, 6), METAL, T(LX, LY, TZ + 0.06))
A1 = Vector((LX, LY, TZ + 0.06)); A2 = A1 + Vector((0.0, 0.1, 0.5))
add(tube([A1, A2], 0.016, 8), METAL, Matrix(), "Arm1")
add(sphere(0.03, 10, 6), METAL, T(*A2), "Arm1")
HD = A2 + Vector((0.0, -0.06, 0.02))
add(tube([A2, HD + Vector((0, -0.06, 0))], 0.014, 8), METAL, Matrix(), "Head")
# 갓: 앞(-y)으로 기울어진 원뿔, 안에 전구 눈
SH = T(*(HD + Vector((0, -0.05, 0)))) @ R('X', math.pi / 2 + 0.3)
shade = cyl(0.06, 0.2, 0.22, 24, cap=False); bmesh.ops.solidify(shade, geom=shade.faces, thickness=0.012)
add(shade, LAMP, SH @ T(0, 0, -0.1), "Head", ang=60)
add(cyl(0.065, 0.065, 0.05, 16), LAMP, SH @ T(0, 0, -0.13), "Head")
add(dome(0.13, 0.6, 24, 12), BULB, SH @ T(0, 0, 0.0), "Head", ang=80)
add(dome(0.05, 0.5, 16, 8), PUPIL, SH @ T(0, -0.015, 0.075), "Head", ang=80)
add(sphere(0.016, 8, 5), BULB, SH @ T(-0.02, 0.0, 0.1), "Head")
# 눈꺼풀(갓 위쪽 테에 찡그린 띠)
for s in (-1, 1): add(bevel_all(cube(0.15, 0.04, 0.035), 0.01, 1), METAL_D, SH @ T(s * 0.07, 0.17, 0.12) @ R('X', 0.6) @ R('Y', s * 0.35), "Head")

# ---------- 도장 팔(오른쪽) ----------
SX, SY, SZ0 = W / 2 - 0.08, 0.12, TZ
add(bevel_all(cube(0.12, 0.12, 0.08), 0.02, 1), METAL_D, T(SX, SY, SZ0 + 0.04))
S0 = Vector((SX, SY, SZ0 + 0.1)); S1 = S0 + Vector((0, -0.12, 0.42)); S2 = S1 + Vector((0, -0.24, -0.02))
add(sphere(0.04, 12, 6), METAL, T(*S0), "Stamp")
add(tube([S0, S1], 0.022, 8), METAL, Matrix(), "Stamp")
add(sphere(0.035, 12, 6), METAL, T(*S1), "Stamp")
add(tube([S1, S2], 0.02, 8), METAL, Matrix(), "Stamp")
# 도장: 둥근 손잡이(나무) + 목 + 몸통 + 빨간 고무판(아래) — 크게
add(sphere(0.08, 14, 8), WOOD, T(*(S2 + Vector((0, 0, 0.1)))), "Stamp")
add(cyl(0.035, 0.05, 0.1, 12), WOOD, T(*(S2 + Vector((0, 0, -0.02)))), "Stamp")
add(bevel_all(cube(0.26, 0.18, 0.11), 0.02, 2), METAL_D, T(*(S2 + Vector((0, 0, -0.08)))), "Stamp")
add(cube(0.25, 0.17, 0.035), RUBBER, T(*(S2 + Vector((0, 0, -0.15)))), "Stamp")

# ---------- 뼈 ----------
rig({"Root": (0, 0, 0), "Body": (0, 0, LEG), "Arm1": tuple(A1), "Head": tuple(A2), "Stamp": tuple(S0)},
    {"Body": "Root", "Arm1": "Body", "Head": "Arm1", "Stamp": "Body"})

def tap(f):
    """도장 꾹: 들었다(앞으로 숙임 음수) 내리찍기"""
    return [(f, {}), (f + 3, {"rot": (-0.35, 0, 0)}), (f + 6, {"rot": (0.32, 0, 0)}), (f + 8, {"rot": (0.28, 0, 0)}), (f + 11, {})]

clip("Idle", 48, {
    "Head": [(0, {}), (10, {"rot": (0.05, 0.4, 0)}), (20, {"rot": (0.05, 0.4, 0)}), (28, {"rot": (0, -0.35, 0)}), (40, {"rot": (0, -0.35, 0)}), (48, {})],
    "Arm1": [(12, {"rot": (0.04, 0, 0)}), (24, {}), (36, {"rot": (0.04, 0, 0)})],
    "Stamp": tap(14) + tap(28),
    "Body": [(20, {}), (21, {"scl": (1.01, 0.98, 1)}), (23, {}), (34, {}), (35, {"scl": (1.01, 0.98, 1)}), (37, {})]})

clip("Run", 16, {
    "Root": [(4, {"loc": (0, 0.06, 0), "rot": (0.06, 0, 0.06)}), (8, {}), (12, {"loc": (0, 0.06, 0), "rot": (0.06, 0, -0.06)}), (16, {})],
    "Head": [(4, {"rot": (-0.15, 0, 0)}), (12, {"rot": (-0.1, 0, 0)})], "Stamp": [(4, {"rot": (-0.2, 0, 0)}), (12, {"rot": (-0.15, 0, 0)})]})

# Attack: 도장 팔을 크게 들어 앞으로 쾅
clip("Attack", 24, {
    "Body": [(6, {"rot": (-0.08, 0.12, 0)}), (11, {"loc": (0, 0, 0.1), "rot": (0.12, -0.1, 0)}), (24, {})],
    "Stamp": [(6, {"rot": (-0.9, 0, 0)}), (10, {"rot": (0.9, 0, 0)}), (12, {"rot": (0.82, 0, 0)}), (14, {"rot": (0.9, 0, 0)}), (24, {})],
    "Head": [(10, {"rot": (0.2, 0.2, 0)}), (24, {})]})

# Attack2: 전등 머리를 앞으로 쭉 내밀어 째려봄(눈부신 일격)
clip("Attack2", 24, {
    "Arm1": [(5, {"rot": (-0.3, 0, 0)}), (10, {"rot": (0.75, 0, 0)}), (15, {"rot": (0.7, 0, 0)}), (24, {})],
    "Head": [(5, {"rot": (-0.2, 0, 0)}), (10, {"rot": (0.5, 0, 0), "scl": (1.2, 1.2, 1.2)}), (12, {"rot": (0.45, 0, 0), "scl": (1.1, 1.1, 1.1)}), (15, {"rot": (0.5, 0, 0)}), (24, {})],
    "Body": [(10, {"loc": (0, 0, 0.08), "rot": (0.06, 0, 0)}), (24, {})]})

clip("Hit", 15, {
    "Body": [(3, {"loc": (0, 0, -0.05), "rot": (-0.12, 0, 0.06)}), (8, {"rot": (0.03, 0, -0.02)}), (15, {})],
    "Head": [(3, {"rot": (-0.4, 0.3, 0)}), (8, {"rot": (0.15, -0.1, 0)}), (12, {})], "Stamp": [(3, {"rot": (-0.4, 0, 0)}), (8, {"rot": (0.1, 0, 0)})]})

clip("Block", 15, {"Body": [(4, {"rot": (-0.05, 0, 0), "scl": (1.03, 0.94, 1)}), (11, {"rot": (-0.05, 0, 0), "scl": (1.03, 0.94, 1)})],
                   "Arm1": [(4, {"rot": (-0.35, 0, 0)}), (11, {"rot": (-0.35, 0, 0)})], "Head": [(4, {"rot": (-0.3, 0, 0)}), (11, {"rot": (-0.3, 0, 0)})],
                   "Stamp": [(4, {"rot": (0.4, 0, 0)}), (11, {"rot": (0.4, 0, 0)})]})

clip("Dodge", 15, {"Root": [(5, {"loc": (0, 0.06, -0.34), "rot": (-0.1, 0, 0)}), (10, {"loc": (0, 0, -0.36)})],
                   "Head": [(5, {"rot": (0.3, 0, 0)}), (10, {})]})

# Death: 오른쪽 앞다리 쪽으로 털썩 주저앉고(옆으로 기욺) 전등이 고개를 떨굼, 도장 팔 축 늘어짐
def side(phi, px):
    x, z = px, 0.0
    rx, rz = x * math.cos(phi) - z * math.sin(phi), x * math.sin(phi) + z * math.cos(phi)
    return (x - rx, z - rz, 0)
clip("Death", 40, {
    "Root": [(8, {"loc": side(-0.05, W / 2), "rot": (0, 0, -0.05)}), (18, {"loc": (0.0, -0.12, 0.0), "rot": (0.18, 0, -0.32)}),
             (22, {"loc": (0.0, -0.1, 0.0), "rot": (0.15, 0, -0.27)}), (26, {"loc": (0.0, -0.12, 0.0), "rot": (0.18, 0, -0.32)}), (40, {"loc": (0.0, -0.12, 0.0), "rot": (0.18, 0, -0.32)})],
    "Arm1": [(10, {"rot": (0.2, 0, 0)}), (24, {"rot": (1.0, 0, 0.3)}), (40, {"rot": (1.0, 0, 0.3)})],
    "Head": [(12, {"rot": (0.3, 0, 0)}), (26, {"rot": (1.1, 0, 0)}), (40, {"rot": (1.1, 0, 0)})],
    "Stamp": [(10, {"rot": (-0.3, 0, 0)}), (24, {"rot": (0.9, 0, -0.3)}), (40, {"rot": (0.9, 0, -0.3)})]})

clip("Cheer", 24, {
    "Root": [(4, {"scl": (1.03, 0.93, 1.03)}), (8, {"loc": (0, 0.12, 0)}), (12, {}), (16, {"loc": (0, 0.12, 0)}), (20, {"scl": (1.03, 0.95, 1.03)})],
    "Stamp": tap(2) + tap(13), "Head": [(6, {"rot": (-0.3, 0.3, 0)}), (12, {"rot": (-0.3, -0.3, 0)}), (18, {"rot": (-0.3, 0.3, 0)}), (24, {})]})

finish(OUT)
