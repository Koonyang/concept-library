# 자작 적 「눈을 떼지 않는 감시기」(2026-12-25) → assets/models/monsters/watcher.glb
# 삼각대 위 낡은 사진기. 커다란 렌즈가 외눈(조리개 날개가 눈꺼풀처럼 여닫힘), 주름상자 목, 옆엔 섬광 전등 귀, 위엔 빨간 녹화등. 렌즈가 쑥 나와 찌른다.
# 뼈: Root > Body(삼각대 목) > Head > Lens , Flash
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from facekit import *
OUT = out_path(); begin(["Root", "Body", "Head", "Lens", "Flash", "LidT", "LidB"])
WOOD, WOOD_D, BRASS, BLACK, GREY, WHITE, IRIS, PUPIL, RED, BULB, BELLOW = (mat("Wood", "#7a4a2c"), mat("WoodDark", "#4a2a1a"), mat("Brass", "#c99a45"), mat("Leather", "#262329"), mat("Metal", "#8f97a3"), mat("Eye", "#f6f1e4"), mat("Iris", "#d2452f"), mat("Pupil", "#120d10"), glow("Rec", "#ff3b2f", 1.2), glow("Bulb", "#fff1c4", 0.5), mat("Bellows", "#6d2a2a"))
HZ = 0.98
# 삼각대
for a in (HALF + math.pi, HALF + math.pi / 3, HALF - math.pi / 3):
    ft = Vector((math.cos(a) * 0.36, math.sin(a) * 0.36, 0.02)); tp = Vector((math.cos(a) * 0.07, math.sin(a) * 0.07, HZ - 0.2)); md = tp.lerp(ft, 0.5)
    add(tube([tp, tp.lerp(ft, 0.25), md], 0.036, 8), WOOD, Matrix(), blend("Root", "Body", 0.1, HZ - 0.2), ang=50); add(tube([md, ft], 0.024, 8), WOOD_D, Matrix(), blend("Root", "Body", 0.1, HZ - 0.2), ang=50)
    add(cyl(0.045, 0.045, 0.05, 12), BRASS, T(*md) @ (ft - tp).normalized().to_track_quat('Z', 'Y').to_matrix().to_4x4(), blend("Root", "Body", 0.1, HZ - 0.2)); add(sphere(0.04, 12, 8), BRASS, T(ft.x, ft.y, 0.035), "Root")
add(lathe([(0.05, HZ - 0.34), (0.1, HZ - 0.28), (0.12, HZ - 0.2), (0.12, HZ - 0.16), (0.06, HZ - 0.13), (0.06, HZ - 0.06)], 18), BRASS, ang=45)
# 몸통 상자
C = HZ + 0.2
add(bevel_all(cube(0.56, 0.3, 0.46), 0.035, 3), BLACK, T(0, 0.1, C), "Head"); add(bevel_all(cube(0.6, 0.33, 0.07), 0.02, 2), WOOD, T(0, 0.1, C + 0.215), "Head"); add(bevel_all(cube(0.6, 0.33, 0.07), 0.02, 2), WOOD, T(0, 0.1, C - 0.215), "Head")
for s in (-1, 1): add(bevel_all(cube(0.05, 0.32, 0.4), 0.015, 2), WOOD, T(s * 0.282, 0.1, C), "Head"); add(cyl(0.035, 0.035, 0.05, 14), BRASS, T(s * 0.3, 0.12, C + 0.06) @ R('Y', s * HALF), "Head")
# 뒤 암막 천
cl = lathe([(0.24, 0.0), (0.235, 0.1), (0.25, 0.22), (0.2, 0.34)], 18, True)
for v in cl.verts: v.co.x += 0.025 * math.sin(v.co.z * 40)
add(cl, BELLOW, T(0, 0.22, C + 0.06) @ R('X', -HALF - 0.35) @ T(0, 0, -0.02), "Head", ang=50)
# 주름상자(머리 ↔ 렌즈로 늘어남)
fz = -0.05
pr = []; n = 7
for i in range(n * 2 + 1): pr.append((0.19 - i * 0.003 + (0.022 if i % 2 else 0), i * 0.017))
bw = lathe(pr, 8, True); bw.transform(R('Z', math.pi / 8))
add(bw, BELLOW, T(0, fz, C) @ R('X', HALF), lambda co: (lambda t: {"Head": 1 - t, "Lens": t})(max(0, min(1, (fz - co.y) / (n * 2 * 0.017)))), ang=20)
# 렌즈 통 + 눈
LY = fz - 0.235
add(cyl(0.215, 0.2, 0.1, 30), BRASS, F(0, LY + 0.03, C), "Lens"); add(cyl(0.18, 0.21, 0.09, 30), WOOD_D, F(0, LY - 0.05, C), "Lens"); add(ring(0.205, 0.02, 32, 8), BRASS, F(0, LY - 0.135, C), "Lens")
add(dome(0.18, 0.38, 28, 12), WHITE, F(0, LY - 0.115, C), "Lens", ang=80); add(dome(0.11, 0.35, 24, 10), IRIS, F(0, LY - 0.152, C), "Lens", ang=80); add(dome(0.058, 0.4, 18, 8), PUPIL, F(0, LY - 0.178, C), "Lens", ang=80); add(sphere(0.02, 8, 6), WHITE, T(-0.05, LY - 0.196, C + 0.055), "Lens", ang=80); add(sphere(0.011, 8, 6), WHITE, T(0.035, LY - 0.2, C - 0.04), "Lens", ang=80)
# 눈꺼풀 둘(조리개처럼)
for b, sg in (("LidT", 1), ("LidB", -1)):
    d = sphere(0.198, 26, 16); bmesh.ops.bisect_plane(d, geom=d.verts[:] + d.edges[:] + d.faces[:], plane_co=(0, 0, 0), plane_no=(0, 0, sg), clear_inner=True)
    bmesh.ops.bisect_plane(d, geom=d.verts[:] + d.edges[:] + d.faces[:], plane_co=(0, 0.05, 0), plane_no=(0, 1, 0), clear_outer=True)
    d.transform(Matrix.Diagonal((1, 0.62, 1, 1))); add(d, WOOD_D, T(0, LY - 0.085, C) @ R('X', -sg * 0.62), b, ang=60)
# 섬광 전등 귀(왼쪽), 셔터 줄, 녹화등
add(cyl(0.018, 0.018, 0.22, 8), GREY, T(0.24, 0.05, C + 0.24), "Flash"); add(lathe([(0.03, 0), (0.1, 0.03), (0.15, 0.085), (0.155, 0.095), (0.1, 0.045), (0.03, 0.02)], 22), GREY, F(0.24, 0.05, C + 0.5), "Flash", ang=60); add(sphere(0.055, 14, 10), BULB, T(0.24, -0.02, C + 0.5), "Flash", ang=80)
add(cyl(0.04, 0.034, 0.035, 14), BRASS, T(-0.17, 0.02, C + 0.245), "Head"); add(dome(0.036, 0.9, 14, 8), RED, T(-0.17, 0.02, C + 0.28), "Head", ang=80)
add(bevel_all(cube(0.17, 0.12, 0.09), 0.015, 2), GREY, T(0.0, 0.08, C + 0.29), "Head"); add(cyl(0.035, 0.035, 0.02, 14), PUPIL, F(0, 0.022, C + 0.29), "Head")
sh = catmull([Vector((-0.32, 0.1, C - 0.02)), Vector((-0.42, 0.04, C - 0.12)), Vector((-0.38, 0, C - 0.3)), Vector((-0.42, -0.04, C - 0.42))], 6); add(tube(sh, 0.013, 6), BLACK, Matrix(), "Head", ang=80); add(sphere(0.05, 12, 8), RED, T(-0.42, -0.04, C - 0.46), "Head", ang=80)
rig({"Root": (0, 0, 0), "Body": (0, 0, HZ - 0.24), "Head": (0, 0.05, HZ - 0.06), "Lens": (0, fz, C), "Flash": (0.24, 0.05, C + 0.24), "LidT": (0, LY - 0.085, C), "LidB": (0, LY - 0.085, C)}, {"Body": "Root", "Head": "Body", "Lens": "Head", "Flash": "Head", "LidT": "Lens", "LidB": "Lens"})
# 눈꺼풀: 0 = 조금 뜸, c 만큼 감음(라디안)
def lid(ks): return {"LidT": [(f, {"rot": (c, 0, 0)}) for f, c in ks], "LidB": [(f, {"rot": (-c, 0, 0)}) for f, c in ks]}
clip("Idle", 80, merge({"Head": [(10, {"rot": (0, 0.42, 0)}), (30, {"rot": (0.06, 0.42, 0.05)}), (42, {"rot": (0, -0.42, 0)}), (64, {"rot": (0.06, -0.42, -0.05)}), (80, {})], "Lens": [(20, {"loc": (0, 0, 0.04)}), (28, {}), (52, {"loc": (0, 0, 0.05)}), (60, {})]}, lid([(0, 0), (34, 0), (36, 0.62), (38, 0), (54, 0), (56, 0.4), (70, 0.35), (72, 0), (80, 0)])))
# Attack: 렌즈를 쑥 뽑아 찌르기
clip("Attack", 24, merge({"Lens": [(6, {"loc": (0, 0, -0.08)}), (11, {"loc": (0, 0, 0.62), "scl": (1.12, 1.12, 1.1)}), (14, {"loc": (0, 0, 0.55), "scl": (1.05, 1.05, 1)}), (24, {})], "Body": [(6, {"rot": (-0.25, 0, 0)}), (11, {"rot": (0.3, 0, 0), "loc": (0, 0, 0.1)}), (16, {"rot": (0.2, 0, 0)}), (24, {})]}, lid([(0, 0), (6, 0.5), (10, -0.25), (16, -0.1), (24, 0)])))
# Attack2: 섬광 전등을 치켜들어 번쩍(전등이 커짐)
clip("Attack2", 26, merge({"Flash": [(7, {"rot": (-0.7, 0, 0.2), "scl": (0.8, 0.8, 0.8)}), (12, {"rot": (0.5, 0, 0), "scl": (1.75, 1.75, 1.75)}), (15, {"rot": (0.4, 0, 0), "scl": (1.6, 1.6, 1.6)}), (26, {})], "Head": [(7, {"rot": (-0.3, 0.3, 0)}), (12, {"rot": (0.3, -0.25, 0)}), (18, {"rot": (0.1, 0, 0)}), (26, {})]}, lid([(0, 0), (9, 0.62), (17, 0.62), (20, 0), (26, 0)])))
fold = {"Root": [(6, {"rot": (0.1, 0, 0.15)}), (12, {"rot": (-0.1, 0, -0.2)}), (40, {"rot": (0, 0, 0)})]}
fall = lambda phi: pivot(phi, 0.2)
basics(0.2, death=merge({"Root": [(6, {"rot": (0, 0, 0.14)}), (12, {"loc": fall(-0.3), "rot": (-0.3, 0, 0)}), (22, {"loc": fall(-1.42), "rot": (-1.42, 0, 0)}), (26, {"loc": fall(-1.3), "rot": (-1.3, 0, 0)}), (30, {"loc": fall(-1.42), "rot": (-1.42, 0, 0)}), (40, {"loc": fall(-1.42), "rot": (-1.42, 0, 0)})], "Head": [(6, {"rot": (0.2, 0.5, 0)}), (22, {"rot": (0.3, 0.2, 0.2)}), (40, {"rot": (0.3, 0.2, 0.2)})], "Lens": [(22, {"loc": (0, 0, 0.1)}), (27, {"loc": (0, 0, 0.3)}), (40, {"loc": (0, 0, 0.28), "rot": (0.3, 0, 0)})]}, lid([(0, 0), (10, -0.2), (24, 0.3), (30, 0.6), (40, 0.6)])),
       extra={"Run": {"Head": [(4, {"rot": (0.1, 0, 0.12)}), (12, {"rot": (0.1, 0, -0.12)})]}, "Hit": merge({"Lens": [(3, {"loc": (0, 0, -0.1)}), (8, {"loc": (0, 0, 0.12)}), (15, {})]}, lid([(0, 0), (3, 0.62), (9, 0.3), (15, 0)])), "Block": merge({"Lens": [(4, {"loc": (0, 0, -0.1)}), (11, {"loc": (0, 0, -0.1)})]}, lid([(0, 0), (3, 0.62), (11, 0.62), (15, 0)]))})
finish(OUT)
