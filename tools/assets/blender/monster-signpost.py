# 자작 적 「엇갈린 이정표」(2026-12-25) → assets/models/monsters/signpost.glb
# 서로 다른 곳을 가리키는 화살 판 셋. 맨 위 판이 얼굴(외눈은 갈고리, 삐뚠 입), 가운데·아래 판이 팔처럼 돈다. 뿌리가 발이 되어 걷는다.
# 뼈: Root > Body > Top, Mid, Low
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from facekit import *
OUT = out_path(); begin(["Root", "Body", "Top", "Mid", "Low"])
W1, W2, W3, POLE, POLE_D, PAINT, RED, EYE, PUP, NAIL, MOSS, LAMP = (mat("Board1", "#c08a4e"), mat("Board2", "#a86f3a"), mat("Board3", "#8d5a34"), mat("Pole", "#6e4a30"), mat("PoleDark", "#48301f"), mat("Paint", "#f0e6cc"), mat("Red", "#b8392f"), mat("Eye", "#fbf4e0"), mat("Pupil", "#1c1210"), mat("Nail", "#6b7078"), mat("Moss", "#6a8a3e"), glow("Lamp", "#ffc850", 1.0))
# 뿌리 발
for i in range(5):
    a = i / 5 * TAU + 0.35; dx, dy = math.cos(a), math.sin(a); add(tube(catmull([Vector((0, 0, 0.3)), Vector((dx * 0.12, dy * 0.12, 0.17)), Vector((dx * 0.26, dy * 0.26, 0.07)), Vector((dx * 0.4, dy * 0.4, 0.025))], 5), 0.072, 8, lambda t: 1.15 - 0.75 * t), POLE_D, Matrix(), blend("Root", "Body", 0.08, 0.3), ang=80)
add(lathe([(0.1, 0.2), (0.075, 0.35), (0.07, 0.9), (0.065, 1.5), (0.075, 1.6), (0.03, 1.66)], 10), POLE, Matrix(), "Body", ang=35)
for z, r in ((0.5, 0.03), (1.2, 0.022)): add(sphere(r * 1.6, 8, 6), POLE_D, T(0.05, -0.05, z), "Body", ang=80)
for i in range(7): add(sphere(0.045, 8, 6), MOSS, T(math.cos(i * 0.9) * 0.1, math.sin(i * 0.9) * 0.1, 0.27 + 0.03 * math.sin(i * 2)), "Body", ang=80)
def board(z, L, h, s, mi, bone, tilt=0.0, y=-0.1):
    """화살 판: s 방향으로 뾰족"""
    M = T(0, y, z) @ R('Y', tilt); p = [(-L * 0.42, -h / 2), (-L * 0.44, h * 0.1), (-L * 0.4, h / 2), (L * 0.36, h / 2), (L * 0.6, 0), (L * 0.36, -h / 2)]; p = [(x * s, q) for x, q in p]; p = p if s > 0 else p[::-1]
    add(bevel_all(plate(p, 0.07), 0.012, 2), mi, M, bone, ang=40); q = [(x * 0.86 + 0.012 * s, v * 0.76) for x, v in p]
    for i in range(6): a, b = q[i], q[(i + 1) % 6]; add(tube([Vector((a[0], -0.04, a[1])), Vector(((a[0] + b[0]) / 2, -0.04, (a[1] + b[1]) / 2)), Vector((b[0], -0.04, b[1]))], 0.008, 4), PAINT, M, bone, ang=80)
    for x in (-0.3, 0.26): add(dome(0.022, 0.6, 8, 4), NAIL, M @ F(x * L * s, -0.036, -h * 0.28), bone)
    return M
M = board(1.36, 1.0, 0.42, 1, W1, "Top", -0.08)
eye(-0.16, -0.155, 1.4, 0.092, EYE, PUP, look=(0.25, 0), bone="Top", lid=W2, mood=0.35); eye(0.1, -0.155, 1.42, 0.115, EYE, PUP, look=(0.2, 0), bone="Top", lid=W2, mood=0.35)
mo = sphere(0.1, 16, 8); add(mo, PUP, T(-0.02, -0.135, 1.24) @ R('Y', -0.12) @ Matrix.Diagonal((1.75, 0.35, 0.5, 1)), "Top", ang=80); teeth(-0.16, 0.12, -0.168, 1.272, 6, 0.036, EYE, "Top")
M = board(0.95, 0.92, 0.27, -1, W2, "Mid", 0.1, -0.1)
for i, w in enumerate((0.1, 0.05, 0.13, 0.07, 0.09)): add(cube(w, 0.012, 0.03), PAINT, M @ T(-0.24 + i * 0.12, -0.04, 0.03), "Mid")
add(plate([(0, 0.03), (0.08, 0), (0, -0.03)], 0.014), RED, M @ T(-0.36, -0.04, -0.045) @ R('Y', math.pi), "Mid"); add(cube(0.3, 0.012, 0.022), RED, M @ T(-0.21, -0.04, -0.045), "Mid")
M = board(0.64, 0.74, 0.23, 1, W3, "Low", -0.14, -0.1)
for a in (0.7, -0.7): add(cube(0.2, 0.014, 0.035), RED, M @ T(0.02, -0.04, 0) @ R('Y', a), "Low")
# 처마 등
add(tube(catmull([Vector((0, 0, 1.62)), Vector((-0.12, -0.03, 1.74)), Vector((-0.28, -0.05, 1.72))], 5), 0.018, 6), NAIL, Matrix(), "Body", ang=80); add(lathe([(0.03, 0.0), (0.085, -0.05), (0.08, -0.07)], 12), NAIL, T(-0.28, -0.05, 1.71), "Body"); add(sphere(0.055, 12, 8), LAMP, T(-0.28, -0.05, 1.63), "Body", ang=80)
rig({"Root": (0, 0, 0), "Body": (0, 0, 0.2), "Top": (0, 0, 1.36), "Mid": (0, 0, 0.95), "Low": (0, 0, 0.64)}, {"Body": "Root", "Top": "Body", "Mid": "Body", "Low": "Body"})
sp = lambda b, ks: {b: [(f, {"rot": (0, a, 0)}) for f, a in ks]}
clip("Idle", 72, merge({"Body": pend(72, 0.035, 1, 6)}, {"Top": [(10, {"rot": (0, 0.25, 0.04)}), (30, {"rot": (0, 0.25, 0.04)}), (36, {"rot": (0, -0.3, -0.04)}), (60, {"rot": (0, -0.3, -0.04)}), (72, {})]}, sp("Mid", [(0, 0), (14, 0), (22, 0.5), (26, 0.42), (50, 0.42), (58, -0.1), (72, 0)]), sp("Low", [(0, 0), (30, 0), (38, -0.6), (42, -0.5), (62, -0.5), (72, 0)])))
clip("Attack", 26, merge({"Body": [(7, {"rot": (-0.1, 0, 0)}), (12, {"rot": (0.3, 0, 0), "loc": (0, 0, 0.12)}), (17, {"rot": (0.2, 0, 0), "loc": (0, 0, 0.1)}), (26, {})]}, {"Top": [(7, {"rot": (0, 0.9, 0)}), (12, {"rot": (0.1, -1.45, 0), "loc": (0, 0, 0.12)}), (17, {"rot": (0.1, -1.35, 0), "loc": (0, 0, 0.1)}), (26, {})]}, sp("Mid", [(0, 0), (7, -0.6), (12, 0.5), (26, 0)]), sp("Low", [(0, 0), (7, 0.5), (12, -0.5), (26, 0)])))
clip("Attack2", 30, merge({"Body": [(6, {"scl": (1.06, 0.92, 1.06)}), (11, {"rot": (0.15, 0, 0), "loc": (0, 0.06, 0.16)}), (20, {"rot": (0.1, 0, 0), "loc": (0, 0, 0.14)}), (30, {})]}, sp("Top", [(0, 0), (6, -0.4), (12, 3.2), (20, 6.283), (30, 6.283)]), sp("Mid", [(0, 0), (6, 0.6), (12, -4.0), (20, -12.566), (30, -12.566)]), sp("Low", [(0, 0), (6, -0.6), (12, 4.0), (20, 12.566), (30, 12.566)])))
basics(0.3, extra={"Run": merge(sp("Mid", [(0, 0), (4, 0.35), (12, -0.35), (16, 0)]), sp("Low", [(0, 0), (4, -0.35), (12, 0.35), (16, 0)])), "Hit": merge({"Top": [(3, {"rot": (-0.3, 0.6, 0.2)}), (9, {"rot": (0.1, -0.2, 0)}), (15, {})]}, sp("Mid", [(0, 0), (5, 1.4), (15, 0)]), sp("Low", [(0, 0), (5, -1.4), (15, 0)])), "Block": {"Mid": [(4, {"loc": (0, 0.2, 0.1)}), (11, {"loc": (0, 0.2, 0.1)})], "Low": [(4, {"loc": (0, 0.22, 0.12)}), (11, {"loc": (0, 0.22, 0.12)})]}, "Death": merge(sp("Mid", [(0, 0), (12, 2.4), (22, 3.4), (40, 3.3)]), sp("Low", [(0, 0), (12, -1.8), (22, -2.6), (40, -2.5)]), {"Top": [(22, {"rot": (0, 0.4, 0.3)}), (40, {"rot": (0, 0.4, 0.35)})]})})
finish(OUT)
