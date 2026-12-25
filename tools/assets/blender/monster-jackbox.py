# 자작 적 「튀어나온 반례」(2026-12-25) → assets/models/monsters/jackbox.glb
# 물음표가 그려진 장난감 상자에서 용수철 목의 광대 머리가 튀어나온다. 방울 달린 두 갈래 모자, 별 눈과 화난 눈, 장갑 낀 손.
# 뼈: Root > Body(상자) > S1 > S2 > Head > HatL·HatR , Lid , HandL·HandR(S2 에 매달림) , Crank
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from facekit import *
OUT = out_path(); begin(["Root", "Body", "S1", "S2", "Head", "HatL", "HatR", "Lid", "HandL", "HandR", "Crank"])
A, A_D, BB, GOLD, SPR, SKIN, WHITE, PUPIL, RED, COL, MOUTH = (mat("BoxA", "#7a3b8f"), mat("BoxDark", "#432052"), mat("BoxB", "#e0a63a"), mat("Gold", "#e8c46a"), mat("Spring", "#aeb6c0"), mat("Skin", "#f4e6d2"), mat("Eye", "#ffffff"), mat("Pupil", "#201018"), mat("Red", "#cf3a3a"), mat("Collar", "#2f8f8a"), mat("Mouth", "#5b1420"))
W, H, L = 0.66, 0.5, 0.08; TOP = L + H
add(bevel_all(cube(W, W, H), 0.02, 2), A, T(0, 0, L + H / 2))
for sx in (-1, 1):
    for sy in (-1, 1): add(bevel_all(cube(0.07, 0.07, H + 0.03), 0.014, 2), BB, T(sx * (W / 2 - 0.015), sy * (W / 2 - 0.015), L + H / 2)); add(sphere(0.055, 14, 8), GOLD, T(sx * W * 0.45, sy * W * 0.45, 0.045), "Root", ang=80)
for z in (L + 0.03, TOP - 0.03):
    for a in range(4): add(bevel_all(cube(W + 0.02, 0.05, 0.06), 0.014, 2), BB, R('Z', a * HALF) @ T(0, -W / 2 + 0.01, z))
# 앞면 물음표
q = [Vector((math.cos(a) * 0.085, 0, math.sin(a) * 0.085 + 0.06)) for a in [math.pi * (1.0 - i * 0.14) for i in range(10)]] + [Vector((0.01, 0, -0.04)), Vector((0, 0, -0.085))]
add(tube(q, 0.026, 8), GOLD, T(0, -W / 2 - 0.005, L + H / 2 + 0.03), ang=80); add(sphere(0.032, 12, 8), GOLD, T(0, -W / 2 - 0.008, L + H / 2 - 0.12), ang=80)
for s in (-1, 1):   # 옆면 마름모
    d = plate([(0, 0.14), (0.11, 0), (0, -0.14), (-0.11, 0)], 0.02); add(d, RED, T(s * (W / 2 + 0.002), 0, L + H / 2) @ R('Z', HALF))
add(cube(W - 0.1, W - 0.1, 0.01), A_D, T(0, 0, TOP + 0.004))
add(bevel_all(cube(W + 0.03, W + 0.03, 0.055), 0.016, 2), A, T(0, W / 2 + 0.02, TOP + W / 2 + 0.01) @ R('X', HALF - 0.12), "Lid"); add(bevel_all(cube(W - 0.12, W - 0.12, 0.02), 0.01, 1), BB, T(0, W / 2 - 0.012, TOP + W / 2 + 0.01) @ R('X', HALF - 0.12), "Lid")
# 용수철
SZ0, SZ1 = TOP, TOP + 0.42; n = 84
def sw(co): t = max(0, min(1, (co.z - SZ0) / (SZ1 - SZ0))); return {"S1": max(0, 1 - t * 1.4), "S2": min(1, t * 1.4)} 
add(tube([Vector((math.cos(i / n * TAU * 5) * 0.105, math.sin(i / n * TAU * 5) * 0.105, SZ0 + (SZ1 - SZ0) * i / n)) for i in range(n + 1)], 0.019, 7), SPR, Matrix(), sw, ang=80)
# 목 주름 + 머리
HZ = SZ1 + 0.2
for i in range(10): a = i / 10 * TAU; add(sphere(0.07, 12, 8), COL if i % 2 else GOLD, T(math.cos(a) * 0.14, math.sin(a) * 0.14, SZ1 + 0.02) @ Matrix.Diagonal((1, 1, 0.6, 1)), "Head", ang=80)
add(sphere(0.2, 28, 18), SKIN, T(0, 0, HZ) @ Matrix.Diagonal((1.05, 1, 1, 1)), "Head", ang=80); add(sphere(0.048, 16, 10), RED, T(0, -0.215, HZ - 0.02), "Head", ang=80)
eye(-0.082, -0.165, HZ + 0.06, 0.055, WHITE, PUPIL, look=(0.1, -0.05), ring=A_D, bone="Head", lid=A_D, mood=0.45)
st = [(math.cos(HALF + i / 10 * TAU) * (0.068 if i % 2 == 0 else 0.03), math.sin(HALF + i / 10 * TAU) * (0.068 if i % 2 == 0 else 0.03)) for i in range(10)]; add(plate(st, 0.03), GOLD, T(0.088, -0.18, HZ + 0.06) @ R('Z', 0.45), "Head", ang=30); add(sphere(0.02, 10, 6), PUPIL, T(0.09, -0.2, HZ + 0.06), "Head", ang=80)
sm = [Vector((math.sin(a) * 0.135, -math.cos(a) * 0.17, HZ - 0.045 - math.cos(a) * 0.05)) for a in [(-1.0 + i * 0.2) for i in range(11)]]; add(tube(sm, 0.027, 8, lambda t: 0.35 + 1.0 * math.sin(math.pi * t)), MOUTH, Matrix(), "Head", ang=80); teeth(-0.09, 0.09, -0.185, HZ - 0.075, 6, 0.03, WHITE, "Head", True)
for s in (-1, 1): add(dome(0.035, 0.3, 12, 6), RED, F(s * 0.14, -0.14, HZ - 0.03, 0, s * 0.75), "Head", ang=80)
# 두 갈래 모자
add(ring(0.165, 0.032, 26, 8), GOLD, T(0, 0.02, HZ + 0.125) @ R('X', -0.12), "Head")
for s, b, c in ((-1, "HatL", RED), (1, "HatR", A)):
    P = catmull([Vector((s * 0.05, 0.02, HZ + 0.12)), Vector((s * 0.12, 0.02, HZ + 0.26)), Vector((s * 0.27, 0.02, HZ + 0.3)), Vector((s * 0.36, 0.02, HZ + 0.17))], 6); add(tube(P, 0.125, 14, lambda t: 1.0 - 0.78 * t), c, Matrix(), lambda co, s=s, b=b: (lambda t: {"Head": 1 - t, b: t})(max(0, min(1, (abs(co.x) - 0.05) / 0.12))), ang=80); add(sphere(0.045, 14, 10), GOLD, T(s * 0.365, 0.02, HZ + 0.135), b, ang=80); add(cube(0.05, 0.02, 0.012), A_D, T(s * 0.365, -0.015, HZ + 0.12), b)
# 장갑 손
for s, b in ((-1, "HandL"), (1, "HandR")):
    P = [Vector((s * 0.12, 0, SZ1 - 0.02)), Vector((s * 0.27, -0.03, SZ1 - 0.1)), Vector((s * 0.38, -0.12, SZ1 + 0.0))]; add(tube(catmull(P, 6), 0.026, 8), COL, Matrix(), b, ang=80); add(ring(0.05, 0.022, 16, 7), GOLD, T(s * 0.385, -0.125, SZ1 + 0.01) @ R('Y', s * 0.5), b)
    add(sphere(0.07, 14, 10), WHITE, T(s * 0.4, -0.14, SZ1 + 0.075), b, ang=80)
    for k in range(3): add(tube([Vector((s * (0.365 + k * 0.035), -0.145, SZ1 + 0.1)), Vector((s * (0.355 + k * 0.045), -0.16, SZ1 + 0.165)), Vector((s * (0.355 + k * 0.05), -0.185, SZ1 + 0.19))], 0.024, 8), WHITE, Matrix(), b, ang=80)
rod((W / 2, 0, L + 0.24), (W / 2 + 0.09, 0, L + 0.24), 0.02, GOLD, "Crank"); rod((W / 2 + 0.08, 0, L + 0.24), (W / 2 + 0.08, 0, L + 0.11), 0.016, SPR, "Crank"); add(sphere(0.036, 12, 8), RED, T(W / 2 + 0.1, 0, L + 0.1), "Crank", ang=80)
rig({"Root": (0, 0, 0), "Body": (0, 0, L), "S1": (0, 0, SZ0), "S2": (0, 0, SZ0 + 0.2), "Head": (0, 0, SZ1), "HatL": (-0.1, 0.02, HZ + 0.2), "HatR": (0.1, 0.02, HZ + 0.2), "Lid": (0, W / 2, TOP), "HandL": (-0.1, 0, SZ1 - 0.02), "HandR": (0.1, 0, SZ1 - 0.02), "Crank": (W / 2, 0, L + 0.24)}, {"Body": "Root", "S1": "Body", "S2": "S1", "Head": "S2", "HatL": "Head", "HatR": "Head", "Lid": "Body", "HandL": "S2", "HandR": "S2", "Crank": "Body"})
clip("Idle", 48, {"S1": pend(48, 0.12, 1, 4), "S2": pend(48, -0.2, 1, 4, 0.0), "Head": [(f, {"rot": (0, 0.12 * math.sin(TAU * f / 48), 0.16 * math.sin(TAU * f / 48)), "loc": (0, 0.03 * math.sin(TAU * f / 24), 0)}) for f in range(0, 49, 4)], "HatL": pend(48, 0.2, 2, 3), "HatR": pend(48, 0.2, 2, 3, 0.0), "HandL": pend(48, 0.15, 1, 4), "HandR": pend(48, 0.15, 1, 4), "Lid": pend(48, 0.05, 1, 6, axis=0), "Crank": [(f, {"rot": (TAU * f / 48, 0, 0)}) for f in range(0, 49, 6)]})
# Attack: 상자로 쏙 들어갔다 튀어나오며 박치기
clip("Attack", 28, {"S1": [(7, {"scl": (1, 0.12, 1)}), (11, {"scl": (1, 0.1, 1)}), (14, {"scl": (1, 1.9, 1), "rot": (0.75, 0, 0)}), (18, {"scl": (1, 1.5, 1), "rot": (0.65, 0, 0)}), (28, {})], "S2": [(14, {"rot": (0.35, 0, 0)}), (18, {"rot": (0.2, 0, 0)}), (28, {})], "Head": [(7, {"loc": (0, -0.24, 0)}), (11, {"loc": (0, -0.26, 0)}), (14, {"rot": (0.2, 0, 0)}), (28, {})], "Lid": [(5, {}), (8, {"rot": (1.0, 0, 0)}), (11, {"rot": (0.9, 0, 0)}), (13, {"rot": (-0.4, 0, 0)}), (28, {})], "HandL": [(8, {"rot": (0, 0, 1.2), "loc": (0.05, -0.1, 0)}), (14, {"rot": (-0.6, 0, -0.6)}), (28, {})], "HandR": [(8, {"rot": (0, 0, -1.2), "loc": (-0.05, -0.1, 0)}), (14, {"rot": (-0.6, 0, 0.6)}), (28, {})], "HatL": [(14, {"rot": (-0.9, 0, 0)}), (19, {"rot": (0.4, 0, 0)}), (28, {})], "HatR": [(14, {"rot": (-0.9, 0, 0)}), (19, {"rot": (0.4, 0, 0)}), (28, {})]})
# Attack2: 옆으로 크게 휘청였다가 용수철 채찍처럼 후려침
clip("Attack2", 28, {"S1": [(8, {"rot": (-0.2, 0, -0.8), "scl": (1, 1.2, 1)}), (13, {"rot": (0.6, 0, 0.9), "scl": (1, 1.5, 1)}), (17, {"rot": (0.4, 0, 0.7), "scl": (1, 1.3, 1)}), (22, {"rot": (0, 0, -0.25)}), (28, {})], "S2": [(8, {"rot": (0, 0, -0.5)}), (13, {"rot": (0.3, 0, 0.6)}), (22, {"rot": (0, 0, -0.3)}), (28, {})], "HandR": [(8, {"rot": (0, 0.8, -0.9)}), (13, {"rot": (0, -1.2, 0.3), "scl": (1.7, 1.7, 1.7)}), (17, {"rot": (0, -1.0, 0.3), "scl": (1.6, 1.6, 1.6)}), (28, {})], "Head": [(8, {"rot": (0, 0.4, 0)}), (13, {"rot": (0, -0.3, 0)}), (28, {})], "Body": [(8, {"rot": (0, 0, 0.08)}), (13, {"rot": (0.06, 0, -0.1)}), (28, {})]})
basics(0.36, death={"S1": [(6, {"scl": (1, 1.7, 1)}), (14, {"scl": (1, 0.8, 1), "rot": (0.2, 0, 0.6)}), (24, {"scl": (1, 0.9, 1), "rot": (0.5, 0, 1.2)}), (40, {"scl": (1, 0.9, 1), "rot": (0.5, 0, 1.3)})], "S2": [(14, {"rot": (0, 0, 0.4)}), (24, {"rot": (0.2, 0, 1.0)}), (28, {"rot": (0.2, 0, 0.85)}), (40, {"rot": (0.2, 0, 1.0)})], "Head": [(24, {"rot": (0.3, 0.3, 0.2)}), (40, {"rot": (0.4, 0.3, 0.25)})], "HandL": [(24, {"rot": (0, 0, 0.8)}), (40, {"rot": (0, 0, 0.9)})], "HandR": [(24, {"rot": (0, 0, -0.9)}), (40, {"rot": (0, 0, -1.0)})], "Lid": [(20, {}), (28, {"rot": (0.7, 0, 0)}), (32, {"rot": (0.5, 0, 0)}), (40, {"rot": (0.55, 0, 0)})], "Body": [(6, {"scl": (1.04, 0.94, 1.04)}), (14, {}), (40, {})]},
       extra={"Run": {"S1": [(4, {"rot": (-0.3, 0, 0.2), "scl": (1, 0.8, 1)}), (8, {"rot": (0.25, 0, 0), "scl": (1, 1.2, 1)}), (12, {"rot": (-0.3, 0, -0.2), "scl": (1, 0.8, 1)}), (16, {})]}, "Hit": {"S1": [(3, {"rot": (-0.8, 0, 0.2)}), (8, {"rot": (0.4, 0, -0.1)}), (12, {"rot": (-0.15, 0, 0)}), (15, {})], "S2": [(3, {"rot": (-0.5, 0, 0)}), (8, {"rot": (0.4, 0, 0)}), (15, {})]}, "Block": {"S1": [(4, {"scl": (1, 0.1, 1)}), (11, {"scl": (1, 0.1, 1)})], "Head": [(4, {"loc": (0, -0.26, 0)}), (11, {"loc": (0, -0.26, 0)})], "Lid": [(4, {"rot": (0.9, 0, 0)}), (11, {"rot": (0.9, 0, 0)})]}, "Dodge": {"S1": [(5, {"rot": (-0.9, 0, 0)}), (10, {"rot": (0.3, 0, 0)}), (15, {})]}})
finish(OUT)
