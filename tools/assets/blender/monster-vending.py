# 자작 적 「정답 자판기」(2026-12-25) → assets/models/monsters/vending.glb
# 네온 테 두른 자판기. 화면이 얼굴(픽셀 눈·입), 진열창엔 색색 캡슐, 아래 배출구가 입처럼 덜컥. 고무 호스 팔 끝에 집게와 캡슐 주먹.
# 뼈: Root > Body > Flap(배출구) , ArmL·ArmR > HandL·HandR , Sign
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from facekit import *
OUT = out_path(); begin(["Root", "Body", "Flap", "ArmL", "HandL", "ArmR", "HandR", "Sign"])
RED, RED_D, CREAM, DARK, SCR, NEON, STEEL, STEEL_D, C1, C2, C3, C4, CAP, GL, YEL = (mat("Main", "#c0392f"), mat("MainDark", "#71201c"), mat("Cream", "#f2e4c4"), mat("Dark", "#1f2026"), mat("Screen", "#10262b"), glow("Neon", "#7ff0dc", 1.3), mat("Steel", "#a7b0ba"), mat("SteelDark", "#5c6470"), mat("Cap1", "#f0b33c"), mat("Cap2", "#4f9ad0"), mat("Cap3", "#6cbb62"), mat("Cap4", "#d46aa0"), mat("Cap", "#fbf6ea"), glass("Glass", "#bfe6ee", 0.22), glow("Lamp", "#ffcf5a", 1.0))
L = 0.1; W, D, H = 0.74, 0.56, 1.24; FY = -D / 2; TOP = L + H
b = cube(W, D, H); bevel_all(b, 0.07, 4); add(b, RED, T(0, 0, L + H / 2), ang=40)
add(bevel_all(cube(W + 0.03, D + 0.03, 0.09), 0.03, 2), RED_D, T(0, 0, L + 0.06)); 
for s in (-1, 1): add(bevel_all(cube(0.05, 0.03, H - 0.22), 0.012, 2), CREAM, T(s * (W / 2 - 0.05), FY - 0.006, L + H / 2 + 0.02)); [leg(s * 0.25, y, L, 0.06, STEEL_D, DARK, 0.15, 0.16) for y in (-0.17, 0.17)]
# 간판
add(bevel_all(cube(0.62, 0.16, 0.17), 0.05, 4), CREAM, T(0, -0.05, TOP + 0.08), "Sign"); 
for i in range(9): add(sphere(0.02, 10, 6), YEL if i % 2 else RED, T(-0.26 + i * 0.065, -0.135, TOP + 0.145), "Sign", ang=80); add(sphere(0.02, 10, 6), RED if i % 2 else YEL, T(-0.26 + i * 0.065, -0.135, TOP + 0.02), "Sign", ang=80)
for i, c in enumerate((C2, RED, C3)):   # 간판 무늬: 동그라미 가위표 세모
    x = -0.14 + i * 0.14
    if i == 0: add(ring(0.032, 0.011, 18, 6), c, F(x, -0.135, TOP + 0.083), "Sign")
    elif i == 1: [add(bevel_all(cube(0.08, 0.018, 0.02), 0.005, 1), c, T(x, -0.135, TOP + 0.083) @ R('Y', a), "Sign") for a in (0.78, -0.78)]
    else: add(ring(0.038, 0.011, 3, 6), c, F(x, -0.135, TOP + 0.078) @ R('Z', HALF), "Sign")
# 화면 얼굴
SZ = L + 1.0; add(bevel_all(cube(0.56, 0.05, 0.32), 0.04, 3), DARK, T(0, FY - 0.005, SZ)); add(bevel_all(cube(0.5, 0.05, 0.26), 0.03, 3), SCR, T(0, FY - 0.012, SZ))
PX = lambda x, z, w, h: add(bevel_all(cube(w, 0.012, h), 0.004, 1), NEON, T(x, FY - 0.041, SZ + z))
for s in (-1, 1):
    PX(s * 0.12, 0.025, 0.07, 0.07); PX(s * 0.165, 0.09, 0.05, 0.026); PX(s * 0.115, 0.074, 0.05, 0.026); PX(s * 0.07, 0.058, 0.04, 0.022)
for i in range(7): PX(-0.09 + i * 0.03, -0.07 + (0.018 if i % 2 else 0), 0.027, 0.02)
# 진열창과 캡슐
WZ = L + 0.6; add(bevel_all(cube(0.44, 0.05, 0.36), 0.03, 2), DARK, T(-0.06, FY - 0.004, WZ)); add(bevel_all(cube(0.4, 0.02, 0.32), 0.02, 2), RED_D, T(-0.06, FY - 0.022, WZ))
cs = (C1, C2, C3, C4)
for r in range(3):
    add(cube(0.4, 0.06, 0.012), STEEL, T(-0.06, FY - 0.045, WZ - 0.155 + r * 0.108))
    for c in range(4): x, z = -0.195 + c * 0.09, WZ - 0.11 + r * 0.108; up = sphere(0.04, 14, 10); add(up, cs[(r * 3 + c) % 4], T(x, FY - 0.045, z), ang=80); add(sphere(0.0415, 14, 10), CAP, T(x, FY - 0.045, z - 0.004) @ Matrix.Diagonal((1, 1, 0.55, 1)), ang=80)
add(bevel_all(cube(0.42, 0.012, 0.34), 0.004, 1), GL, T(-0.06, FY - 0.098, WZ))
# 단추·동전 구멍
for r in range(4): add(cyl(0.026, 0.022, 0.03, 14), cs[r], F(0.23, FY - 0.0, WZ + 0.13 - r * 0.075))
add(bevel_all(cube(0.08, 0.03, 0.11), 0.012, 2), STEEL, T(0.23, FY - 0.006, WZ - 0.2)); add(cube(0.012, 0.034, 0.06), DARK, T(0.23, FY - 0.008, WZ - 0.195))
# 배출구 입
MZ = L + 0.25; add(bevel_all(cube(0.5, 0.05, 0.2), 0.03, 2), STEEL_D, T(-0.03, FY - 0.004, MZ)); add(cube(0.42, 0.03, 0.13), DARK, T(-0.03, FY - 0.02, MZ)); add(bevel_all(cube(0.42, 0.025, 0.125), 0.015, 2), STEEL, T(-0.03, FY - 0.045, MZ), "Flap"); add(bevel_all(cube(0.2, 0.02, 0.022), 0.006, 1), RED_D, T(-0.03, FY - 0.062, MZ - 0.03), "Flap")
add(sphere(0.045, 14, 10), C1, T(0.05, FY - 0.03, MZ - 0.02), ang=80)
# 호스 팔
for s, b1, b2 in ((-1, "ArmL", "HandL"), (1, "ArmR", "HandR")):
    add(cyl(0.075, 0.075, 0.05, 18), STEEL_D, T(s * W / 2, 0, L + 0.78) @ R('Y', s * HALF)); P = catmull([Vector((s * W / 2, 0, L + 0.78)), Vector((s * 0.52, 0, L + 0.74)), Vector((s * 0.6, -0.04, L + 0.56)), Vector((s * 0.58, -0.14, L + 0.42))], 9); n = len(P)
    add(tube(P, 0.04, 10, lambda t, n=n: 1.0 + 0.16 * math.sin(t * 40)), DARK, Matrix(), b1, ang=80); hx, hy, hz = s * 0.58, -0.15, L + 0.4
    add(cyl(0.05, 0.062, 0.05, 14), STEEL, T(hx, hy, hz - 0.02), b2)
    if s < 0:   # 집게 셋
        for k in range(3): a = k / 3 * TAU + 0.5; dx, dy = math.cos(a), math.sin(a); add(tube(catmull([Vector((hx + dx * 0.04, hy + dy * 0.04, hz - 0.02)), Vector((hx + dx * 0.11, hy + dy * 0.11, hz - 0.08)), Vector((hx + dx * 0.09, hy + dy * 0.09, hz - 0.17)), Vector((hx + dx * 0.02, hy + dy * 0.02, hz - 0.21))], 5), 0.02, 7), STEEL, Matrix(), b2, ang=80)
        add(sphere(0.055, 14, 10), C4, T(hx, hy, hz - 0.13), b2, ang=80)
    else:       # 커다란 캡슐 주먹
        up = sphere(0.125, 20, 14); add(up, C2, T(hx, hy, hz - 0.11), b2, ang=80); add(sphere(0.128, 20, 14), CAP, T(hx, hy, hz - 0.125) @ Matrix.Diagonal((1, 1, 0.55, 1)), b2, ang=80); add(ring(0.122, 0.014, 24, 6), STEEL, T(hx, hy, hz - 0.085), b2)
rig({"Root": (0, 0, 0), "Body": (0, 0, L), "Flap": (-0.03, FY - 0.045, MZ + 0.062), "ArmL": (-W / 2, 0, L + 0.78), "HandL": (-0.58, -0.15, L + 0.4), "ArmR": (W / 2, 0, L + 0.78), "HandR": (0.58, -0.15, L + 0.4), "Sign": (0, -0.05, TOP)}, {"Body": "Root", "Flap": "Body", "ArmL": "Body", "HandL": "ArmL", "ArmR": "Body", "HandR": "ArmR", "Sign": "Body"})
clip("Idle", 48, {"Body": [(12, {"scl": (1.012, 0.985, 1.012)}), (24, {}), (36, {"scl": (1.012, 0.985, 1.012)})], "ArmL": pend(48, 0.1, 1, 6), "ArmR": pend(48, 0.1, 1, 6), "Flap": [(26, {}), (28, {"rot": (-0.5, 0, 0)}), (30, {}), (32, {"rot": (-0.35, 0, 0)}), (34, {})], "Sign": rattle(38, 46, 2, 0.05)})
clip("Attack", 26, {"Body": [(7, {"rot": (-0.12, -0.55, 0)}), (12, {"rot": (0.25, 0.7, 0), "loc": (0, 0, 0.12)}), (17, {"rot": (0.18, 0.6, 0), "loc": (0, 0, 0.1)}), (26, {})], "ArmR": [(7, {"rot": (0.7, 0, -0.4)}), (12, {"rot": (-1.5, 0, 0.2), "scl": (1.1, 1.5, 1.1)}), (17, {"rot": (-1.3, 0, 0.2), "scl": (1.1, 1.3, 1.1)}), (26, {})], "HandR": [(7, {"scl": (1.2, 1.2, 1.2)}), (12, {"scl": (1.55, 1.1, 1.55)}), (17, {"scl": (1.4, 1.1, 1.4)}), (26, {})], "ArmL": [(7, {"rot": (0, 0, 0.3)}), (12, {"rot": (0.6, 0, 0.5)}), (26, {})]})
# Attack2: 배출구를 확 열고 몸을 앞으로 기울여 쾅쾅
clip("Attack2", 28, {"Root": [(7, {"loc": pivot(-0.3, 0.26), "rot": (-0.3, 0, 0)}), (12, {"loc": pivot(0.5, -0.28), "rot": (0.5, 0, 0)}), (15, {"loc": pivot(0.42, -0.28), "rot": (0.42, 0, 0)}), (18, {"loc": pivot(0.5, -0.28), "rot": (0.5, 0, 0)}), (28, {})], "Flap": [(7, {"rot": (-0.2, 0, 0)}), (12, {"rot": (-1.7, 0, 0)}), (18, {"rot": (-1.5, 0, 0)}), (21, {}), (28, {})], "ArmL": [(7, {"rot": (0.5, 0, 0.3)}), (12, {"rot": (-0.9, 0, 0.7)}), (28, {})], "ArmR": [(7, {"rot": (0.5, 0, -0.3)}), (12, {"rot": (-0.9, 0, -0.7)}), (28, {})]})
basics(0.29, extra={"Run": {"ArmL": [(4, {"rot": (0.6, 0, 0.1)}), (12, {"rot": (-0.6, 0, 0.1)})], "ArmR": [(4, {"rot": (-0.6, 0, -0.1)}), (12, {"rot": (0.6, 0, -0.1)})], "Flap": [(4, {"rot": (-0.4, 0, 0)}), (8, {}), (12, {"rot": (-0.4, 0, 0)})]}, "Hit": {"Flap": [(3, {"rot": (-1.0, 0, 0)}), (8, {}), (11, {"rot": (-0.4, 0, 0)}), (15, {})], "Sign": rattle(2, 14, 2, 0.12)}, "Block": {"ArmL": [(4, {"rot": (-1.3, 0, -0.8)}), (11, {"rot": (-1.3, 0, -0.8)})], "ArmR": [(4, {"rot": (-1.3, 0, 0.8)}), (11, {"rot": (-1.3, 0, 0.8)})]}, "Death": {"Flap": [(22, {}), (26, {"rot": (-1.5, 0, 0)}), (40, {"rot": (-1.2, 0, 0)})], "ArmL": [(22, {"rot": (0, 0, 0.9)}), (40, {"rot": (0, 0, 1.0)})], "ArmR": [(22, {"rot": (0, 0, -0.9)}), (40, {"rot": (0, 0, -1.0)})], "Sign": [(12, {"rot": (0, 0, 0.2)}), (40, {"rot": (0, 0, 0.35)})]}})
finish(OUT)
