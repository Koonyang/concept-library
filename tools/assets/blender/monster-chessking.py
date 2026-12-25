# 자작 적 「한 칸의 왕」(2026-12-25) → assets/models/monsters/chessking.glb
# 상아빛 체스 왕. 몸이 돌림 기둥, 왕관 아래 그늘진 눈 둘과 콧수염, 양옆에 떠 있는 장갑 손, 오른손엔 왕홀, 등 뒤로 짧은 붉은 망토.
# 뼈: Root > Body > Head , HandL, HandR, Cape
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from facekit import *
OUT = out_path(); begin(["Root", "Body", "Head", "HandL", "HandR", "Cape"])
IV, IV_D, GOLD, RED, RED_D, EYE, PUP, FUR, GEM = (mat("Ivory", "#ead9b6"), mat("IvoryDark", "#bfa477"), mat("Gold", "#e0ae42"), mat("Cape", "#a02f3c"), mat("CapeDark", "#6b1d2a"), mat("Eye", "#fffaf0"), mat("Pupil", "#23151a"), mat("Fur", "#f6f1e6"), mat("Gem", "#3f8fbf"))
add(lathe([(0.4, 0.0), (0.42, 0.04), (0.4, 0.1), (0.35, 0.13), (0.36, 0.17), (0.33, 0.22), (0.24, 0.27), (0.2, 0.36), (0.175, 0.5), (0.17, 0.62), (0.19, 0.7)], 34), IV, Matrix(), blend("Root", "Body", 0.02, 0.1), ang=42)
add(ring(0.372, 0.022, 34, 8), GOLD, T(0, 0, 0.13)); add(ring(0.2, 0.03, 28, 8), GOLD, T(0, 0, 0.34))
add(lathe([(0.17, 0.68), (0.27, 0.71), (0.285, 0.745), (0.25, 0.78), (0.18, 0.8)], 30), IV_D, ang=42)
# 털깃
for i in range(14): a = i / 14 * TAU; add(sphere(0.068, 10, 8), FUR, T(math.cos(a) * 0.225, math.sin(a) * 0.225, 0.81 + 0.012 * (i % 2)), "Body", ang=80)
# 머리: 위로 벌어진 잔 모양
add(lathe([(0.15, 0.8), (0.19, 0.88), (0.235, 1.0), (0.265, 1.12), (0.285, 1.2)], 32), IV, Matrix(), "Head", ang=50); add(cyl(0.28, 0.28, 0.02, 32), IV_D, T(0, 0, 1.195), "Head")
# 왕관
add(cyl(0.292, 0.312, 0.085, 34), GOLD, T(0, 0, 1.18), "Head")
for i in range(8):
    a = i / 8 * TAU + TAU / 16; m = T(math.cos(a) * 0.305, math.sin(a) * 0.305, 1.255) @ R('Z', a)
    add(cyl(0.07, 0.008, 0.15, 4), GOLD, m, "Head", ang=30); add(sphere(0.03, 10, 6), EYE, m @ T(0, 0, 0.16), "Head", ang=80); add(dome(0.026, 0.7, 10, 6), GEM if i % 2 else RED, T(math.cos(a) * 0.303, math.sin(a) * 0.303, 1.222) @ R('Z', a) @ R('Y', HALF), "Head", ang=80)
add(dome(0.265, 0.55, 28, 10), RED, T(0, 0, 1.22), "Head", ang=80); add(sphere(0.045, 12, 8), GOLD, T(0, 0, 1.38), "Head", ang=80)
add(bevel_all(cube(0.055, 0.05, 0.2), 0.012, 2), GOLD, T(0, 0, 1.49), "Head"); add(bevel_all(cube(0.16, 0.05, 0.055), 0.012, 2), GOLD, T(0, 0, 1.51), "Head")
# 얼굴
eye(-0.095, -0.232, 1.075, 0.07, EYE, PUP, look=(0.1, -0.1), bone="Head", lid=IV_D, mood=0.42); eye(0.095, -0.232, 1.075, 0.07, EYE, PUP, look=(-0.1, -0.1), bone="Head", lid=IV_D, mood=0.42)
add(sphere(0.045, 12, 8), IV_D, T(0, -0.25, 1.0) @ Matrix.Diagonal((0.85, 1, 1.15, 1)), "Head", ang=80)
for s in (-1, 1): add(tube(catmull([Vector((s * 0.01, -0.235, 0.955)), Vector((s * 0.09, -0.25, 0.94)), Vector((s * 0.17, -0.215, 0.965)), Vector((s * 0.2, -0.19, 1.02))], 5), 0.036, 8, lambda t: 1.15 - 0.85 * t), FUR, Matrix(), "Head", ang=80)
add(lathe([(0.012, 0), (0.05, 0.05), (0.075, 0.13), (0.06, 0.17)], 14), FUR, T(0, -0.19, 0.77) @ R('X', -0.2), "Head", ang=80)
# 떠 있는 장갑 손
def glove(s, bone):
    M = T(s * 0.44, -0.16, 0.62)
    add(sphere(0.085, 14, 10), FUR, M @ Matrix.Diagonal((0.9, 1, 1.05, 1)), bone, ang=80)
    for i in range(3): add(sphere(0.038, 10, 8), FUR, M @ T(-s * 0.02 + (i - 1) * 0.045, -0.075, 0.0), bone, ang=80)
    add(sphere(0.036, 10, 8), FUR, M @ T(-s * 0.075, -0.03, 0.045), bone, ang=80); add(cyl(0.075, 0.095, 0.07, 16), RED, M @ T(0, 0.02, -0.13), bone); add(ring(0.092, 0.014, 18, 6), GOLD, M @ T(0, 0.02, -0.07), bone)
glove(-1, "HandL"); glove(1, "HandR")
# 왕홀
add(cyl(0.022, 0.022, 0.78, 12), GOLD, T(0.44, -0.225, 0.3), "HandR"); add(sphere(0.075, 16, 10), GEM, T(0.44, -0.225, 1.14), "HandR", ang=80); add(ring(0.08, 0.016, 18, 6), GOLD, T(0.44, -0.225, 1.14), "HandR"); add(lathe([(0.02, 0), (0.05, 0.03), (0.035, 0.06)], 14), GOLD, T(0.44, -0.225, 1.04), "HandR"); add(sphere(0.032, 10, 8), GOLD, T(0.44, -0.225, 0.29), "HandR", ang=80)
# 망토(등 쪽 반 바퀴)
def cape(r0, r1, mi, off):
    bm = new(); g = []
    for i in range(9):
        k = i / 8; r = r0 + (r1 - r0) * k ** 0.8 + off
        g.append([bm.verts.new((math.cos(a) * r * (1 + 0.05 * k * math.sin(j * 1.9)), math.sin(a) * r * (1 + 0.05 * k * math.sin(j * 1.9)), 0.79 - 0.68 * k)) for j, a in enumerate([-0.35 + (math.pi + 0.7) * q / 20 for q in range(21)])])
    for i in range(8):
        for j in range(20): bm.faces.new((g[i][j], g[i][j + 1], g[i + 1][j + 1], g[i + 1][j]))
    bm.normal_update(); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=0.022); add(bm, mi, Matrix(), lambda co: (lambda t: {"Body": 1 - t, "Cape": t})(max(0, min(1, (0.78 - co.z) / 0.5))), ang=60)
cape(0.24, 0.47, RED, 0)
for q in range(11): a = -0.35 + (math.pi + 0.7) * q / 10; add(sphere(0.045, 8, 6), FUR, T(math.cos(a) * 0.478, math.sin(a) * 0.478, 0.12), "Cape", ang=80)
rig({"Root": (0, 0, 0), "Body": (0, 0, 0.08), "Head": (0, 0, 0.8), "HandL": (-0.44, -0.14, 0.62), "HandR": (0.44, -0.14, 0.62), "Cape": (0, 0.2, 0.75)}, {"Body": "Root", "Head": "Body", "HandL": "Body", "HandR": "Body", "Cape": "Body"})
bob = lambda n, p: [(f, {"loc": (0, 0.03 * math.sin(TAU * f / 60 + p), 0)}) for f in range(0, 61, 6)]
clip("Idle", 60, {"Head": [(15, {"rot": (0.05, 0.12, 0)}), (30, {"rot": (0, 0, 0.04)}), (45, {"rot": (0.05, -0.12, 0)}), (60, {})], "HandL": bob(60, 0), "HandR": bob(60, 0.0), "Cape": [(20, {"rot": (-0.06, 0, 0)}), (40, {"rot": (0.03, 0, 0)}), (60, {})]})
# Attack: 왕홀로 내려침 / Attack2: 한 칸 성큼 뛰어 몸으로 잡아먹음
clip("Attack", 24, {"Body": [(7, {"rot": (-0.14, 0.3, 0)}), (11, {"rot": (0.25, -0.25, 0), "loc": (0, 0, 0.12)}), (16, {"rot": (0.18, -0.2, 0), "loc": (0, 0, 0.1)}), (24, {})], "HandR": [(7, {"loc": (0, 0.42, -0.1), "rot": (-0.7, 0, 0)}), (11, {"loc": (-0.12, -0.05, 0.3), "rot": (1.35, 0, 0)}), (16, {"loc": (-0.12, -0.05, 0.28), "rot": (1.25, 0, 0)}), (24, {})], "HandL": [(7, {"loc": (0, 0.1, 0.1)}), (11, {"loc": (0, 0, -0.12)}), (24, {})], "Cape": [(7, {"rot": (0.1, 0, 0)}), (12, {"rot": (-0.45, 0, 0)}), (24, {})]})
clip("Attack2", 30, {"Root": [(6, {"loc": (0, 0, -0.05)}), (12, {"loc": (0, 0.5, 0.2)}), (15, {"loc": (0, 0.46, 0.32)}), (18, {"loc": (0, 0, 0.42)}), (23, {"loc": (0, 0, 0.36)}), (30, {})], "Body": [(6, {"scl": (1.08, 0.84, 1.08)}), (12, {"scl": (0.95, 1.1, 0.95)}), (18, {"scl": (1.16, 0.76, 1.16)}), (23, {}), (30, {})], "HandL": [(12, {"loc": (-0.12, 0.35, 0)}), (18, {"loc": (-0.1, -0.1, 0.1)}), (30, {})], "HandR": [(12, {"loc": (0.12, 0.35, 0)}), (18, {"loc": (0.1, -0.1, 0.1)}), (30, {})], "Cape": [(12, {"rot": (-0.7, 0, 0)}), (16, {"rot": (-0.9, 0, 0)}), (20, {"rot": (0.05, 0, 0)}), (30, {})]})
basics(0.38, extra={"Run": {"Cape": [(4, {"rot": (-0.4, 0, 0)}), (8, {"rot": (-0.15, 0, 0)}), (12, {"rot": (-0.4, 0, 0)})], "HandL": [(4, {"loc": (0, 0.05, 0.1)}), (12, {"loc": (0, 0.05, -0.1)})], "HandR": [(4, {"loc": (0, 0.05, -0.1)}), (12, {"loc": (0, 0.05, 0.1)})]}, "Hit": {"Head": [(3, {"rot": (-0.3, 0, 0.2)}), (9, {"rot": (0.1, 0, 0)}), (15, {})], "Cape": [(4, {"rot": (0.2, 0, 0)}), (15, {})]}, "Block": {"HandL": [(4, {"loc": (0.3, 0.12, 0.2)}), (11, {"loc": (0.3, 0.12, 0.2)})], "HandR": [(4, {"loc": (-0.3, 0.05, 0.2), "rot": (0, 0, 0.9)}), (11, {"loc": (-0.3, 0.05, 0.2), "rot": (0, 0, 0.9)})]}, "Death": {"HandL": [(16, {"loc": (0, 0.1, 0)}), (26, {"loc": (0, -0.1, -0.1)}), (40, {"loc": (0, -0.1, -0.1)})], "HandR": [(16, {"loc": (0.1, 0.1, 0)}), (26, {"loc": (0.15, 0, -0.1), "rot": (0, 0, -0.8)}), (40, {"loc": (0.15, 0, -0.1), "rot": (0, 0, -0.8)})]}})
finish(OUT)
