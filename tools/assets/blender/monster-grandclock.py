# 자작 적 「자정을 치는 괘종시계」(2026-12-25, 우두머리감) → assets/models/monsters/grandclock.glb
# 키 큰 마호가니 괘종시계. 시계판이 얼굴(로마 숫자 눈금, 바늘이 콧수염처럼), 유리문 안 추가 심장처럼 흔들린다. 옆구리에서 나온 톱니 어깨에 커다란 시침·분침 칼을 양손으로.
# 뼈: Root > Body > Pend , HourH·MinH , ArmL > BladeL , ArmR > BladeR , Door
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from facekit import *
OUT = out_path(); begin(["Root", "Body", "Top", "Pend", "HourH", "MinH", "ArmL", "BladeL", "ArmR", "BladeR", "Bell"])
WD, WD_D, WD_L, GOLD, GOLD_D, FACE, INK, STEEL, EYE, PUP, DARK = (mat("Wood", "#6a2f22"), mat("WoodDark", "#3a1813"), mat("WoodLight", "#8d4a30"), mat("Gold", "#dcae4c"), mat("GoldDark", "#8b6426"), mat("Face", "#f3e8cc"), mat("Ink", "#271a1c"), mat("Steel", "#b9c0c9"), glow("Eye", "#ff5a3c", 1.2), mat("Pupil", "#fff0c8"), mat("Inside", "#160d0f"))
def box(w, d, h, x, y, z, m, bone=None, bv=0.02): add(bevel_all(cube(w, d, h), bv, 2), m, T(x, y, z + h / 2), bone)
# 받침·몸통
box(0.66, 0.46, 0.09, 0, 0, 0.0, WD_D, "Root"); box(0.6, 0.41, 0.26, 0, 0, 0.09, WD); box(0.64, 0.44, 0.05, 0, 0, 0.34, WD_L); box(0.42, 0.03, 0.16, 0, -0.205, 0.14, WD_L); d = plate([(0, 0.06), (0.1, 0), (0, -0.06), (-0.1, 0)], 0.02); add(d, GOLD, T(0, -0.222, 0.22), ang=30)
BZ, BH = 0.39, 0.66
for s in (-1, 1): box(0.1, 0.34, BH, s * 0.2, 0, BZ, WD); add(lathe([(0.028, 0), (0.034, 0.05), (0.026, 0.1), (0.026, BH - 0.1), (0.034, BH - 0.05), (0.028, BH)], 12), GOLD, T(s * 0.2, -0.185, BZ), ang=45)
box(0.34, 0.05, BH, 0, 0.14, BZ, DARK); box(0.34, 0.32, 0.05, 0, 0, BZ, WD_D); 
for i in range(12): a = i / 12 * TAU; pass
# 추
add(cyl(0.012, 0.012, 0.42, 8), GOLD_D, T(0, -0.03, BZ + 0.2), "Pend"); add(cyl(0.1, 0.1, 0.035, 28), GOLD, F(0, -0.02, BZ + 0.2), "Pend"); add(ring(0.085, 0.012, 24, 6), GOLD_D, F(0, -0.055, BZ + 0.2), "Pend"); add(dome(0.05, 0.5, 16, 8), EYE, F(0, -0.052, BZ + 0.2), "Pend", ang=80)
for s in (-1, 1): add(cyl(0.028, 0.028, 0.16, 12), GOLD, T(s * 0.085, 0.05, BZ + 0.3 + s * 0.04)); rod((s * 0.085, 0.05, BZ + 0.44), (s * 0.085, 0.05, BZ + BH), 0.006, STEEL)
# 머리: 시계판
TZ = BZ + BH; box(0.62, 0.44, 0.06, 0, 0, TZ, WD_L, "Top"); CZ = TZ + 0.36; box(0.6, 0.38, 0.6, 0, 0.01, TZ + 0.05, WD, "Top", 0.04)
for s in (-1, 1): add(lathe([(0.03, 0), (0.04, 0.06), (0.028, 0.12), (0.028, 0.46), (0.04, 0.53), (0.03, 0.58)], 12), GOLD, T(s * 0.285, -0.185, TZ + 0.06), "Top", ang=45); add(lathe([(0.035, 0), (0.05, 0.05), (0.02, 0.1), (0.001, 0.2)], 12), GOLD, T(s * 0.27, -0.05, TZ + 0.66), "Top", ang=45)
add(cyl(0.262, 0.262, 0.04, 40), GOLD_D, F(0, -0.17, CZ), "Top"); add(cyl(0.245, 0.24, 0.03, 40), FACE, F(0, -0.2, CZ), "Top"); add(ring(0.255, 0.02, 40, 8), GOLD, F(0, -0.21, CZ), "Top")
for i in range(12):
    a = i / 12 * TAU; big = i % 3 == 0; add(bevel_all(cube(0.018 if big else 0.01, 0.01, 0.045 if big else 0.028), 0.003, 1), INK, T(math.sin(a) * 0.205, -0.232, CZ + math.cos(a) * 0.205) @ R('Y', a), "Top")
for s in (-1, 1):   # 눈: 숫자판을 뚫은 붉은 구멍 + 눈썹
    add(cyl(0.05, 0.05, 0.012, 22), INK, F(s * 0.088, -0.226, CZ + 0.055), "Top"); add(dome(0.038, 0.5, 18, 8), EYE, F(s * 0.088, -0.234, CZ + 0.052), "Top", ang=80); add(sphere(0.013, 8, 6), PUP, T(s * 0.08, -0.256, CZ + 0.056), "Top", ang=80); add(bevel_all(cube(0.125, 0.026, 0.03), 0.008, 2), INK, T(s * 0.088, -0.245, CZ + 0.108) @ R('Y', s * -0.42), "Top")
add(tube(catmull([Vector((-0.08, -0.234, CZ - 0.125)), Vector((-0.03, -0.236, CZ - 0.1)), Vector((0.03, -0.236, CZ - 0.1)), Vector((0.08, -0.234, CZ - 0.125))], 5), 0.012, 6), INK, Matrix(), "Top", ang=80)
def hand(L_, w, bone, y): h = plate([(-w * 0.35, 0), (-w * 0.3, L_ * 0.55), (-w, L_ * 0.68), (0, L_), (w, L_ * 0.68), (w * 0.3, L_ * 0.55), (w * 0.35, 0)], 0.012); add(h, INK, T(0, y, CZ - 0.02), bone, ang=30)
hand(0.13, 0.026, "HourH", -0.25); hand(0.19, 0.02, "MinH", -0.262); add(sphere(0.026, 14, 8), GOLD, T(0, -0.262, CZ - 0.02), "Top", ang=80)
# 지붕: 백조목 + 종
rf = plate([(-0.33, 0), (-0.33, 0.07), (-0.2, 0.17), (-0.1, 0.22), (-0.055, 0.16), (0.055, 0.16), (0.1, 0.22), (0.2, 0.17), (0.33, 0.07), (0.33, 0)], 0.36); add(bevel_all(rf, 0.014, 2), WD_D, T(0, 0, TZ + 0.63), "Top", ang=35)
for s in (-1, 1): add(ring(0.038, 0.017, 18, 7), GOLD, F(s * 0.105, -0.185, TZ + 0.83), "Top")
add(lathe([(0.1, 0), (0.092, 0.02), (0.07, 0.06), (0.058, 0.11), (0.03, 0.135), (0.012, 0.16)], 20), GOLD, T(0, 0, TZ + 0.8), "Bell", ang=50); add(sphere(0.026, 10, 8), GOLD_D, T(0, 0, TZ + 0.79), "Bell", ang=80)
# 팔: 톱니 어깨 → 놋쇠 팔 → 바늘 칼
for s, b1, b2 in ((-1, "ArmL", "BladeL"), (1, "ArmR", "BladeR")):
    SX, SZ = s * 0.28, BZ + BH - 0.12; add(gear(0.13, 0.05, 10), GOLD, T(SX + s * 0.02, 0, SZ) @ R('Y', HALF), b1, ang=30); add(cyl(0.05, 0.05, 0.05, 14), GOLD_D, T(SX, 0, SZ) @ R('Y', s * HALF), b1)
    rod((SX + s * 0.05, 0, SZ), (s * 0.47, -0.05, SZ - 0.2), 0.032, STEEL, b1); add(sphere(0.05, 14, 10), GOLD, T(s * 0.47, -0.05, SZ - 0.2), b1, ang=80); rod((s * 0.47, -0.05, SZ - 0.2), (s * 0.5, -0.24, SZ - 0.16), 0.028, STEEL, b1); add(sphere(0.058, 14, 10), GOLD_D, T(s * 0.5, -0.26, SZ - 0.155), b2, ang=80)
    L_ = 0.62 if s < 0 else 0.84; w = 0.085 if s < 0 else 0.06; M = T(s * 0.5, -0.26, SZ - 0.155)
    bl = plate([(-0.02, -0.16), (-0.02, L_ * 0.45), (-w, L_ * 0.62), (-w * 0.4, L_ * 0.74), (0, L_), (w * 0.4, L_ * 0.74), (w, L_ * 0.62), (0.02, L_ * 0.45), (0.02, -0.16)], 0.03); add(bl, INK, M, b2, ang=30); add(plate([(-0.007, 0.1), (-0.007, L_ * 0.5), (0, L_ * 0.86), (0.007, L_ * 0.5), (0.007, 0.1)], 0.036), GOLD, M, b2, ang=30); add(ring(0.04, 0.014, 18, 6), GOLD, M @ F(0, 0, L_ * 0.6), b2); add(sphere(0.03, 10, 8), GOLD, M @ T(0, 0, -0.17), b2, ang=80)
SZ = BZ + BH - 0.12
rig({"Root": (0, 0, 0), "Body": (0, 0, 0.09), "Top": (0, 0, TZ), "Pend": (0, -0.03, BZ + BH - 0.04), "HourH": (0, -0.25, CZ - 0.02), "MinH": (0, -0.262, CZ - 0.02), "ArmL": (-0.28, 0, SZ), "BladeL": (-0.5, -0.26, SZ - 0.155), "ArmR": (0.28, 0, SZ), "BladeR": (0.5, -0.26, SZ - 0.155), "Bell": (0, 0, TZ + 0.96)}, {"Body": "Root", "Top": "Body", "Pend": "Body", "HourH": "Top", "MinH": "Top", "ArmL": "Body", "BladeL": "ArmL", "ArmR": "Body", "BladeR": "ArmR", "Bell": "Top"})
h0, m0 = 0.85, -1.05     # 팔자수염처럼 벌린 바늘
def hands(n, a=0, b=0): return {"HourH": [(0, {"rot": (0, 0, h0)}), (n, {"rot": (0, 0, h0 - TAU * a)})], "MinH": [(0, {"rot": (0, 0, m0)}), (n, {"rot": (0, 0, m0 - TAU * b)})]}
still = hands(1)
clip("Idle", 60, merge(hands(60), {"Pend": pend(60, 0.24, 2, 3), "Top": [(f, {"rot": (0, 0, 0.03 * s)}) for f, s in ((8, 1), (15, 0), (23, -1), (30, 0), (38, 1), (45, 0), (53, -1))], "ArmL": pend(60, 0.07, 1, 6, axis=0), "ArmR": pend(60, 0.07, 1, 6, 0.0, axis=0), "MinH": [(15, {"rot": (0, 0, m0 - 0.08)}), (30, {"rot": (0, 0, m0)}), (45, {"rot": (0, 0, m0 - 0.08)})]}))
# Attack: 분침 칼을 높이 들었다 내려찍음(얼굴 바늘이 열두 시로 모임)
clip("Attack", 28, {"HourH": [(0, {"rot": (0, 0, h0)}), (8, {"rot": (0, 0, 0)}), (20, {"rot": (0, 0, 0)}), (28, {"rot": (0, 0, h0)})], "MinH": [(0, {"rot": (0, 0, m0)}), (8, {"rot": (0, 0, 0)}), (20, {"rot": (0, 0, 0)}), (28, {"rot": (0, 0, m0)})], "ArmR": [(8, {"rot": (-1.9, 0, 0.15)}), (12, {"rot": (-0.5, 0, 0.35)}), (17, {"rot": (-0.4, 0, 0.35)}), (28, {})], "BladeR": [(8, {"rot": (-0.4, 0, 0)}), (12, {"rot": (1.7, 0, 0.1)}), (17, {"rot": (1.6, 0, 0.1)}), (28, {})], "Body": [(8, {"rot": (-0.16, -0.3, 0)}), (12, {"rot": (0.3, 0.3, 0), "loc": (0, 0, 0.05)}), (17, {"rot": (0.25, 0.25, 0)}), (28, {})], "ArmL": [(8, {"rot": (0.4, 0, 0)}), (12, {"rot": (0.6, 0, 0)}), (28, {})], "Pend": rattle(4, 24, 4, 0.5), "Bell": rattle(8, 24, 2, 0.4)})
# Attack2: 두 칼을 가위처럼 벌렸다 교차 베기
clip("Attack2", 28, merge(hands(28, 1, 2), {"ArmL": [(8, {"rot": (-0.7, 1.0, 0.7)}), (13, {"rot": (-1.1, -0.9, 0)}), (18, {"rot": (-1.0, -0.8, 0)}), (28, {})], "ArmR": [(8, {"rot": (-0.7, -1.0, -0.7)}), (13, {"rot": (-1.1, 0.9, 0)}), (18, {"rot": (-1.0, 0.8, 0)}), (28, {})], "BladeL": [(8, {"rot": (0, 0, 0.9)}), (13, {"rot": (1.6, 0, -0.9)}), (18, {"rot": (1.5, 0, -0.9)}), (28, {})], "BladeR": [(8, {"rot": (0, 0, -0.9)}), (13, {"rot": (1.6, 0, 0.9)}), (18, {"rot": (1.5, 0, 0.9)}), (28, {})], "Body": [(8, {"rot": (-0.14, 0, 0)}), (13, {"rot": (0.22, 0, 0)}), (28, {})], "Pend": rattle(4, 24, 4, 0.4)}))
basics(0.26, extra={"Run": merge(hands(16), {"Pend": rattle(0, 16, 4, 0.4)}), "Hit": merge(hands(15, 0, -1), {"Pend": rattle(0, 15, 3, 0.6), "Top": [(3, {"rot": (-0.2, 0, 0.1)}), (9, {"rot": (0.06, 0, 0)}), (15, {})], "Bell": rattle(2, 14, 2, 0.5)}), "Block": merge(hands(15), {"ArmL": [(4, {"rot": (-0.9, -0.7, 0)}), (11, {"rot": (-0.9, -0.7, 0)})], "ArmR": [(4, {"rot": (-0.9, 0.7, 0)}), (11, {"rot": (-0.9, 0.7, 0)})], "BladeL": [(4, {"rot": (0.7, 0, -0.75)}), (11, {"rot": (0.7, 0, -0.75)})], "BladeR": [(4, {"rot": (0.7, 0, 0.75)}), (11, {"rot": (0.7, 0, 0.75)})]}), "Dodge": hands(15),
       "Death": merge(hands(40, -2, -5), {"Pend": [(8, {"rot": (0, 0, 0.6)}), (16, {"rot": (0, 0, -0.3)}), (24, {}), (40, {})], "ArmL": [(22, {"rot": (0, 0, 0.8)}), (40, {"rot": (0, 0, 0.9)})], "ArmR": [(22, {"rot": (0, 0, -0.8)}), (40, {"rot": (0, 0, -0.9)})], "Bell": rattle(4, 30, 2, 0.5)})})
finish(OUT)
