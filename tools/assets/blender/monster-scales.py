# 자작 적 「기울어진 저울」(2026-12-25) → assets/models/monsters/scales.glb   공용 도구 mkit·facekit
# 놋쇠 저울: 둥근 받침이 얼굴(찌푸린 눈·꾹 다문 입), 기둥 위 가로대 양끝에 사슬 접시. 한쪽엔 두꺼운 법전, 한쪽엔 금화 몇 닢 → 늘 한쪽으로 기울어 있다.
# 뼈: Root > Body > Beam(가로대) > PanL·PanR
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from facekit import *
OUT = out_path(); begin(["Root", "Body", "Beam", "PanL", "PanR"])
BR, BR_D, BR_L, STEEL, WHITE, PUPIL, BOOK, PAGE, COIN, FELT = (mat("Brass", "#c08a35"), mat("BrassDark", "#7c5320"), mat("BrassLight", "#e9c46c"), mat("Steel", "#8d8a86"), mat("Eye", "#fbf4e8"), mat("Pupil", "#22160e"), mat("Book", "#8e2b2b"), mat("Page", "#efe2c4"), mat("Coin", "#ffd35c"), mat("Felt", "#3c2a2a"))
# 받침 = 머리
add(lathe([(0.30, 0.06), (0.36, 0.10), (0.37, 0.2), (0.33, 0.36), (0.24, 0.48), (0.13, 0.54), (0.09, 0.58)], 32), BR, ang=55)
add(ring(0.365, 0.028, 32, 8), BR_D, T(0, 0, 0.13)); add(ring(0.13, 0.03, 24, 8), BR_L, T(0, 0, 0.55))
for a in range(8): add(sphere(0.02, 10, 6), BR_L, R('Z', a / 8 * TAU + 0.39) @ T(0, 0.395, 0.13))
for s in (-1, 1):
    eye(s * 0.13, -0.31, 0.34, 0.085, WHITE, PUPIL, look=(-s * 0.1 - 0.18, -0.1), ring=BR_D, lid=BR_D, mood=0.38)
add(tube(catmull([Vector((-0.1, -0.375, 0.185)), Vector((-0.03, -0.385, 0.215)), Vector((0.04, -0.385, 0.205)), Vector((0.11, -0.37, 0.18))], 5), 0.016, 8), FELT)
for x, y in ((-0.2, -0.16), (0.2, -0.16), (0, 0.24)): leg(x, y, 0.09, 0.05, BR_D, BR_D, 0.14, 0.15)
# 기둥
add(lathe([(0.06, 0.56), (0.045, 0.62), (0.075, 0.68), (0.04, 0.74), (0.036, 1.05), (0.06, 1.1), (0.045, 1.15), (0.07, 1.2)], 20), BR, ang=45)
add(ring(0.058, 0.018, 18, 8), BR_L, T(0, 0, 0.68)); 
# 가로대(굽은 뿔 모양) + 왕관 장식
BZ = 1.24
arm = [Vector((-0.56, 0, BZ + 0.02)), Vector((-0.42, 0, BZ + 0.07)), Vector((-0.2, 0, BZ - 0.01)), Vector((0, 0, BZ)), Vector((0.2, 0, BZ - 0.01)), Vector((0.42, 0, BZ + 0.07)), Vector((0.56, 0, BZ + 0.02))]
add(tube(catmull(arm, 6), 0.034, 10, lambda t: 0.65 + 0.75 * (1 - abs(t * 2 - 1))), BR, Matrix(), "Beam", ang=70)
add(cyl(0.085, 0.085, 0.09, 24), BR_L, T(0, 0.045, BZ) @ R('X', HALF), "Beam"); add(dome(0.05, 0.5, 16, 8), BOOK, F(0, -0.046, BZ), "Beam", ang=80)
add(lathe([(0.04, 0), (0.055, 0.03), (0.02, 0.06), (0.035, 0.09), (0.0015, 0.17)], 14), BR_L, T(0, 0, BZ + 0.06), "Beam", ang=50)
# 접시 둘
for s, b in ((-1, "PanL"), (1, "PanR")):
    x = s * 0.555; pz = BZ - 0.50
    add(ring(0.03, 0.01, 14, 6), STEEL, T(x, 0, BZ - 0.02) @ R('X', HALF), b)
    for k in range(3):
        a = k / 3 * TAU + HALF; e = Vector((x + math.cos(a) * 0.17, math.sin(a) * 0.17, pz + 0.03)); p = Vector((x, 0, BZ - 0.05)); n = 9
        for i in range(n):
            q = p.lerp(e, (i + 0.5) / n); d = (e - p).normalized(); add(bevel_all(cube(0.012, 0.028, 0.056), 0.005, 1), STEEL, T(*q) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ R('Z', HALF if i % 2 else 0), b, ang=50)
    add(lathe([(0.05, -0.05), (0.13, -0.035), (0.19, 0.01), (0.205, 0.035), (0.185, 0.035), (0.12, -0.005)], 26), BR, T(x, 0, pz), b, ang=60)
    add(ring(0.2, 0.012, 26, 6), BR_L, T(x, 0, pz + 0.036), b)
    if s < 0:
        add(bevel_all(cube(0.2, 0.25, 0.09), 0.012, 2), BOOK, T(x, 0, pz + 0.08) @ R('Z', 0.25), b); add(cube(0.185, 0.24, 0.06), PAGE, T(x + 0.012, 0, pz + 0.08) @ R('Z', 0.25), b)
        add(bevel_all(cube(0.15, 0.2, 0.06), 0.01, 2), FELT, T(x + 0.01, 0, pz + 0.155) @ R('Z', -0.3), b); add(cube(0.14, 0.19, 0.036), PAGE, T(x + 0.018, 0, pz + 0.155) @ R('Z', -0.3), b)
    else:
        for i, (cx, cy) in enumerate(((0, 0), (0.06, 0.05), (-0.06, 0.03), (0.02, -0.07), (0.01, 0.005))):
            add(cyl(0.05, 0.05, 0.016, 16), COIN, T(x + cx, cy, pz + 0.01 + i * 0.013) @ R('X', 0.2 * (i % 3 - 1)), b, ang=50)
rig({"Root": (0, 0, 0), "Body": (0, 0, 0.09), "Beam": (0, 0, BZ), "PanL": (-0.555, 0, BZ - 0.02), "PanR": (0.555, 0, BZ - 0.02)}, {"Body": "Root", "Beam": "Body", "PanL": "Beam", "PanR": "Beam"})
# 가로대가 기울면(옆 기울기 a, 양수 = 왼쪽이 내려감) 접시는 그만큼 되돌려 늘 곧게 매달린다
def tip(ks): return {"Beam": [(f, {"rot": (0, y, a)}) for f, a, y, *_ in ks], "PanL": [(f, {"rot": (sw, 0, -a + sd)}) for f, a, y, sw, sd in ks], "PanR": [(f, {"rot": (sw, 0, -a + sd)}) for f, a, y, sw, sd in ks]}
B0 = 0.16
clip("Idle", 60, merge(tip([(0, B0, 0, 0, 0), (15, B0 + 0.06, 0, 0.05, 0.05), (30, B0 - 0.05, 0, 0, -0.04), (45, B0 + 0.03, 0, -0.05, 0.03), (60, B0, 0, 0, 0)]), {"Body": [(15, {"scl": (1.015, 0.98, 1.015)}), (30, {}), (45, {"scl": (1.015, 0.98, 1.015)})]}))
swing = tip([(0, B0, 0, 0, 0), (4, 0.3, 0, -0.3, 0.2), (8, -0.25, 0, 0.3, -0.2), (12, 0.3, 0, -0.3, 0.2), (16, B0, 0, 0, 0)])
# Attack: 가로대를 뒤로 감았다가 크게 돌려 접시로 후려침
clip("Attack", 28, merge(tip([(0, B0, 0, 0, 0), (7, 0.1, -1.0, 0.2, 0.1), (13, 0, 1.75, -0.2, 0.9), (17, 0, 2.6, 0, 0.6), (22, 0.05, 5.6, 0, 0.25), (28, B0, TAU, 0, 0)]), {"Body": [(7, {"rot": (-0.12, -0.2, 0)}), (13, {"rot": (0.2, 0.2, 0), "loc": (0, 0, 0.16)}), (20, {"rot": (0.05, 0, 0)}), (28, {})]}))
# Attack2: 법전 접시를 번쩍 들었다가 몸째 앞으로 쾅
clip("Attack2", 28, merge(tip([(0, B0, 0, 0, 0), (8, -0.62, 0.9, 0.2, 0), (13, 0.75, 1.3, -0.4, 0), (17, 0.62, 1.3, 0.2, 0), (28, B0, 0, 0, 0)]), {"Body": [(8, {"rot": (-0.22, 0, 0)}), (13, {"rot": (0.42, 0, 0), "loc": (0, 0, 0.12)}), (17, {"rot": (0.36, 0, 0), "loc": (0, 0, 0.12)}), (28, {})]}))
basics(0.3, extra={"Run": swing, "Hit": tip([(0, B0, 0, 0, 0), (3, -0.35, 0.2, 0.6, 0.2), (8, 0.35, 0, -0.4, -0.2), (15, B0, 0, 0, 0)]), "Block": tip([(0, B0, 0, 0, 0), (4, 0, 0, 0, 0), (11, 0, 0, 0, 0), (15, B0, 0, 0, 0)]), "Dodge": tip([(0, B0, 0, 0, 0), (5, 0.1, 0, 0.6, 0), (10, 0.2, 0, -0.2, 0), (15, B0, 0, 0, 0)]),
                   "Death": tip([(0, B0, 0, 0, 0), (8, 0.7, 0, 0, 0), (14, -0.5, 0, 0.3, 0), (22, 0.3, 0, 1.0, 0.4), (30, 0.3, 0, 1.35, 0.5), (40, 0.3, 0, 1.35, 0.5)])})
finish(OUT)
