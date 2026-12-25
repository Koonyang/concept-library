# 자작 적 「거꾸로 선 모래시계」(2026-12-25) → assets/models/monsters/hourglass.glb
# 나무 틀과 나선 기둥 셋 사이의 유리 두 방울. 위 방울 모래 속에서 눈 둘이 내다보고, 가운데 목으로 모래가 샌다. 모래로 뭉친 두 손이 틀 밖에 떠 있다. 공격할 때 몸이 통째로 뒤집힌다.
# 뼈: Root > Body > Flip(시계 전체, 가운데가 축) > SandT·SandB , HandL·HandR
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from facekit import *
OUT = out_path(); begin(["Root", "Body", "Flip", "SandT", "SandB", "HandL", "HandR"])
WOOD, WOOD_D, GOLD, GL, SAND, SAND_D, WHITE, PUPIL = (mat("Wood", "#6d3c26"), mat("WoodDark", "#432216"), mat("Gold", "#d9ab4a"), glass("Glass", "#bfe3f0", 0.3), mat("Sand", "#e7b765"), mat("SandDark", "#b9833a"), mat("Eye", "#fffaf0"), mat("Pupil", "#25140c"))
H0, HT = 0.12, 1.32; CZ = (H0 + HT) / 2
def base(z, s):
    add(lathe([(0.37, 0), (0.41, 0.03), (0.41, 0.075), (0.36, 0.1), (0.3, 0.125)], 8), WOOD, T(0, 0, z) @ (R('X', math.pi) if s < 0 else Matrix()) @ R('Z', math.pi / 8), "Flip", ang=25)
    add(ring(0.31, 0.02, 28, 8), GOLD, T(0, 0, z + s * 0.127), "Flip")
base(H0, 1); base(HT, -1)
for k in range(3):   # 나선 기둥
    a = k / 3 * TAU + HALF; x, y = math.cos(a) * 0.335, math.sin(a) * 0.335; n = 40
    for ph in (0, math.pi): add(tube([Vector((x + math.cos(i / n * TAU * 3 + ph) * 0.022, y + math.sin(i / n * TAU * 3 + ph) * 0.022, H0 + 0.1 + (HT - H0 - 0.2) * i / n)) for i in range(n + 1)], 0.024, 7), WOOD_D if ph else WOOD, Matrix(), "Flip", ang=80)
    for z in (H0 + 0.13, HT - 0.13, CZ): add(sphere(0.052, 14, 8), GOLD, T(x, y, z), "Flip", ang=80)
R0 = 0.265
def bulb(s, k=1.0): return [(0.035 * k, s * 0.0), (0.05 * k, s * 0.05), (0.13 * k, s * 0.12), (0.22 * k, s * 0.2), (R0 * k, s * 0.3), (0.262 * k, s * 0.39), (0.21 * k, s * 0.455)]
add(lathe(bulb(1)[::-1] and bulb(1), 26, False), GL, T(0, 0, CZ), "Flip", ang=80); add(lathe(bulb(-1), 26, False), GL, T(0, 0, CZ), "Flip", ang=80)
add(ring(0.055, 0.02, 18, 8), GOLD, T(0, 0, CZ), "Flip")
# 위 모래(머리) — 눈이 유리 바깥으로 살짝
add(lathe([(0.02, 0.0), (0.045, 0.06), (0.12, 0.13), (0.2, 0.2), (0.243, 0.28), (0.246, 0.335), (0.17, 0.365), (0.06, 0.40)], 24), SAND, T(0, 0, CZ), "SandT", ang=60)
for s in (-1, 1): eye(s * 0.105, -0.245, CZ + 0.27, 0.08, WHITE, PUPIL, look=(0, -0.18), ring=SAND_D, bone="SandT", lid=SAND_D, mood=0.3)
add(sphere(0.045, 14, 8), PUPIL, T(0, -0.2, CZ + 0.155) @ Matrix.Diagonal((1, 0.6, 1.1, 1)), "SandT", ang=80)
# 아래 모래(쌓인 산) + 흐르는 줄기
add(lathe([(0.2, -0.45), (0.245, -0.38), (0.235, -0.33), (0.13, -0.27), (0.03, -0.2)], 24), SAND, T(0, 0, CZ), "SandB", ang=60); add(cyl(0.012, 0.016, 0.24, 8), SAND, T(0, 0, CZ - 0.23), "Flip")
# 모래 손
for s, b in ((-1, "HandL"), (1, "HandR")):
    M = T(s * 0.56, -0.12, 0.6); add(sphere(0.105, 16, 10), SAND, M @ Matrix.Diagonal((0.85, 1, 1.05, 1)), b, ang=80)
    for i in range(3): add(sphere(0.05, 12, 8), SAND, M @ T(s * (-0.02), -0.085 + 0.0, 0.055 - i * 0.055) , b, ang=80)
    add(sphere(0.045, 12, 8), SAND, M @ T(-s * 0.085, -0.04, 0.05), b, ang=80)
    for i, (dx, dz, r) in enumerate(((0.05, -0.15, 0.03), (0.0, -0.21, 0.02), (0.06, -0.25, 0.013))): add(sphere(r, 8, 6), SAND_D, M @ T(s * dx, 0.02, dz), b, ang=80)
for a in range(4): t = a / 4 * TAU + math.pi / 4; leg(math.cos(t) * 0.26, math.sin(t) * 0.26, H0, 0.05, WOOD_D, GOLD, 0.13, 0.14)
rig({"Root": (0, 0, 0), "Body": (0, 0, H0), "Flip": (0, 0, CZ), "SandT": (0, 0, CZ), "SandB": (0, 0, CZ - 0.45), "HandL": (-0.56, -0.12, 0.6), "HandR": (0.56, -0.12, 0.6)}, {"Body": "Root", "Flip": "Body", "SandT": "Flip", "SandB": "Flip", "HandL": "Body", "HandR": "Body"})
def hands(n, amp=0.05): return {"HandL": [(f, {"loc": (0, amp * math.sin(TAU * f / n), 0.02 * math.cos(TAU * f / n) - 0.02)}) for f in range(0, n + 1, 5)], "HandR": [(f, {"loc": (0, amp * math.sin(TAU * f / n + 1.2) - amp * math.sin(1.2), 0)}) for f in range(0, n + 1, 5)]}
clip("Idle", 60, merge(hands(60), {"SandT": [(15, {"scl": (1.0, 0.95, 1.0)}), (30, {}), (45, {"scl": (1.0, 0.95, 1.0)})], "SandB": [(30, {"scl": (1, 1.12, 1)})], "Flip": [(20, {"rot": (0, 0, 0.03)}), (40, {"rot": (0, 0, -0.03)})]}))
# Attack: 몸을 통째로 한 바퀴 돌리며 틀로 내려침(돌기 전 뒤로 젖힘)
clip("Attack", 28, {"Flip": [(6, {"rot": (-0.4, 0, 0)}), (12, {"rot": (2.2, 0, 0), "loc": (0, 0.22, 0.3)}), (15, {"rot": (3.6, 0, 0), "loc": (0, 0.1, 0.34)}), (22, {"rot": (TAU + 0.1, 0, 0), "loc": (0, 0.05, 0.1)}), (28, {"rot": (TAU, 0, 0)})], "HandL": [(6, {"loc": (-0.1, 0.3, -0.1)}), (14, {"loc": (0.1, -0.1, 0.35)}), (28, {})], "HandR": [(6, {"loc": (0.1, 0.3, -0.1)}), (14, {"loc": (-0.1, -0.1, 0.35)}), (28, {})]})
# Attack2: 두 모래 손이 커지며 손뼉 치듯 짓누름
clip("Attack2", 26, {"HandL": [(7, {"loc": (-0.35, 0.35, 0), "scl": (1.6, 1.6, 1.6)}), (12, {"loc": (0.42, 0.2, 0.75), "scl": (2.1, 2.1, 2.1)}), (16, {"loc": (0.38, 0.2, 0.72), "scl": (2.0, 2.0, 2.0)}), (26, {})], "HandR": [(7, {"loc": (0.35, 0.35, 0), "scl": (1.6, 1.6, 1.6)}), (12, {"loc": (-0.42, 0.2, 0.75), "scl": (2.1, 2.1, 2.1)}), (16, {"loc": (-0.38, 0.2, 0.72), "scl": (2.0, 2.0, 2.0)}), (26, {})], "Body": [(7, {"rot": (-0.18, 0, 0)}), (12, {"rot": (0.2, 0, 0)}), (26, {})], "SandT": [(12, {"scl": (1.0, 0.85, 1.0)}), (26, {})]})
drop = {"HandL": [(8, {"loc": (-0.1, 0.25, 0)}), (18, {"loc": (0, -0.55, 0), "scl": (1.3, 0.35, 1.3)}), (40, {"loc": (0, -0.55, 0), "scl": (1.3, 0.3, 1.3)})], "HandR": [(8, {"loc": (0.1, 0.25, 0)}), (18, {"loc": (0, -0.55, 0), "scl": (1.3, 0.35, 1.3)}), (40, {"loc": (0, -0.55, 0), "scl": (1.3, 0.3, 1.3)})], "SandT": [(14, {"scl": (0.9, 0.7, 0.9)}), (30, {"scl": (0.5, 0.35, 0.5)}), (40, {"scl": (0.5, 0.35, 0.5)})], "SandB": [(30, {"scl": (1, 1.7, 1)}), (40, {"scl": (1, 1.7, 1)})]}
basics(0.38, extra={"Death": drop, "Run": {"HandL": [(4, {"loc": (0, 0.1, 0.2)}), (12, {"loc": (0, -0.05, -0.2)})], "HandR": [(4, {"loc": (0, -0.05, -0.2)}), (12, {"loc": (0, 0.1, 0.2)})]}, "Hit": {"HandL": [(3, {"loc": (-0.2, 0.15, -0.1)}), (15, {})], "HandR": [(3, {"loc": (0.2, 0.15, -0.1)}), (15, {})]}, "Block": {"HandL": [(4, {"loc": (0.38, 0.12, 0.3), "scl": (1.5, 1.5, 1.5)}), (11, {"loc": (0.38, 0.12, 0.3), "scl": (1.5, 1.5, 1.5)})], "HandR": [(4, {"loc": (-0.38, 0.12, 0.3), "scl": (1.5, 1.5, 1.5)}), (11, {"loc": (-0.38, 0.12, 0.3), "scl": (1.5, 1.5, 1.5)})]}})
finish(OUT)
