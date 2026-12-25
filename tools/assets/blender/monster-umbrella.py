# 자작 적 「잃어버린 우산」(2026-12-25) → assets/models/monsters/umbrella.glb
# 분실물 우산. 접힌 천 가운데 외눈, 삐죽한 입에 늘어진 혀, 손잡이는 외다리(갈고리 끝에 고무 장화). 공격하면 천이 활짝 펴진다.
# 뼈: Root > Body > Can0..7(살 여덟) , Tongue
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from facekit import *
N = 8; RB = ["Rib%d" % i for i in range(N)]
OUT = out_path(); begin(["Root", "Body", "Lid", "Tongue"] + RB)
CL, CL_D, WOOD, GOLD, EYE, IRIS, PUP, TONG, BOOT, TAG, MOUTH = (mat("Cloth", "#3d6a8a"), mat("ClothDark", "#29495f"), mat("Wood", "#8a5633"), mat("Gold", "#d9ab4c"), mat("Eye", "#fbf5e4"), mat("Iris", "#d99a2b"), mat("Pupil", "#1a1014"), mat("Tongue", "#c8505c"), mat("Boot", "#d6452f"), mat("Tag", "#efe3c4"), mat("Mouth", "#1b1118"))
TOP, BOT = 1.62, 0.52
# 자루 다리 + 장화
add(cyl(0.035, 0.035, 0.62, 12), WOOD, T(0, 0, 0.12), blend("Root", "Body", 0.15, 0.6)); add(lathe([(0.075, 0.0), (0.085, 0.08), (0.095, 0.2), (0.1, 0.24), (0.085, 0.25)], 18), BOOT, T(0, 0.02, 0.05), "Root", ang=50); add(sphere(0.1, 16, 10), BOOT, T(0, -0.09, 0.07) @ Matrix.Diagonal((0.95, 1.5, 0.72, 1)), "Root", ang=80); add(bevel_all(cube(0.2, 0.36, 0.03), 0.012, 2), MOUTH, T(0, -0.06, 0.015), "Root")
add(cyl(0.03, 0.016, 0.12, 12), GOLD, T(0, 0, TOP - 0.02), "Body"); add(cyl(0.055, 0.03, 0.05, 14), GOLD, T(0, 0, TOP - 0.05), "Body"); add(sphere(0.018, 8, 6), GOLD, T(0, 0, TOP + 0.11), "Body", ang=80)
# 천: 살마다 한 쪽. 접힌 모습(볼록한 자루), 살 뼈가 벌어지면 우산처럼 펴진다
def rad(k): return 0.03 + 0.27 * math.sin(min(1, k * 1.05) * math.pi * 0.62) ** 0.9
bm = new(); g = []; M_ = 12; SUB = 4
for i in range(M_ + 1):
    k = i / M_; row = []
    for j in range(N * SUB):
        a = j / (N * SUB) * TAU; f = (j % SUB) / SUB; pleat = 1 - 0.16 * math.sin(math.pi * f) * min(1, k * 2); scal = 0.05 * math.sin(math.pi * f) if i == M_ else 0
        r = rad(k) * pleat; row.append(bm.verts.new((math.cos(a) * r, math.sin(a) * r, TOP - 0.03 - (TOP - BOT) * k + scal)))
    g.append(row)
nn = N * SUB
for i in range(M_):
    for j in range(nn): bm.faces.new((g[i][j], g[i + 1][j], g[i + 1][(j + 1) % nn], g[i][(j + 1) % nn]))
bm.normal_update(); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=0.016)
def rw(co):
    a = (math.atan2(co.y, co.x) % TAU) / TAU * N; i = int(a) % N; f = a - int(a); k = max(0, min(1, (TOP - 0.1 - co.z) / 0.25)); f = f * f * (3 - 2 * f)
    return {"Body": 1 - k, RB[i]: k * (1 - f), RB[(i + 1) % N]: k * f} if RB[i] != RB[(i + 1) % N] else {"Body": 1 - k, RB[i]: k}
add(bm, CL, Matrix(), rw, ang=70)
for i in range(N): a = i / N * TAU; pts = [Vector((math.cos(a) * (rad(k / 8) + 0.012), math.sin(a) * (rad(k / 8) + 0.012), TOP - 0.03 - (TOP - BOT) * k / 8)) for k in range(9)]; add(tube(pts, 0.014, 6), CL_D, Matrix(), rw, ang=80); add(sphere(0.026, 8, 6), GOLD, T(*(pts[-1] + Vector((0, 0, -0.012)))), RB[i], ang=80)
# 얼굴은 몸 뼈(펴져도 가운데 남음)
EY, EZ = -0.3, 1.06
add(sphere(0.19, 24, 16), CL, T(0, -0.14, EZ), "Body", ang=80); add(ring(0.158, 0.03, 28, 8), GOLD, F(0, EY + 0.03, EZ), "Body")
add(dome(0.155, 0.5, 26, 12), EYE, F(0, EY + 0.02, EZ), "Body", ang=80); add(dome(0.088, 0.4, 20, 10), IRIS, F(0, EY - 0.042, EZ - 0.01), "Body", ang=80); add(dome(0.046, 0.45, 16, 8), PUP, F(0, EY - 0.062, EZ - 0.01), "Body", ang=80); add(sphere(0.02, 8, 6), EYE, T(-0.045, EY - 0.078, EZ + 0.045), "Body", ang=80)
d = sphere(0.172, 24, 14); bmesh.ops.bisect_plane(d, geom=d.verts[:] + d.edges[:] + d.faces[:], plane_co=(0, 0, 0), plane_no=(0, 0, 1), clear_inner=True); d.transform(Matrix.Diagonal((1, 0.62, 1, 1))); add(d, CL_D, T(0, EY + 0.03, EZ) @ R('X', -0.75), "Lid", ang=60)
mo = sphere(0.13, 20, 10); add(mo, MOUTH, T(0, -0.255, 0.8) @ Matrix.Diagonal((1.15, 0.42, 0.42, 1)), "Body", ang=80); teeth(-0.11, 0.11, -0.3, 0.835, 5, 0.042, EYE, "Body")
tw = catmull([Vector((0, -0.26, 0.79)), Vector((0.02, -0.36, 0.76)), Vector((0.04, -0.4, 0.64)), Vector((0.02, -0.39, 0.5)), Vector((0.05, -0.42, 0.42))], 6); tb = tube(tw, 0.055, 10, lambda t: 1.0 - 0.25 * t); add(tb, TONG, Matrix(), "Tongue", ang=80)
# 분실물 꼬리표
add(tube([Vector((0.2, -0.2, 0.7)), Vector((0.29, -0.28, 0.64)), Vector((0.31, -0.3, 0.58))], 0.007, 5), GOLD, Matrix(), RB[7], ang=80); add(bevel_all(plate([(-0.07, 0), (0, 0.05), (0.07, 0), (0.07, -0.17), (-0.07, -0.17)], 0.014), 0.004, 1), TAG, T(0.31, -0.31, 0.54) @ R('Z', 0.5), RB[7]); add(cube(0.08, 0.004, 0.012), BOOT, T(0.306, -0.32, 0.47) @ R('Z', 0.5), RB[7]); add(cube(0.08, 0.004, 0.012), BOOT, T(0.306, -0.32, 0.44) @ R('Z', 0.5), RB[7])
heads = {"Root": (0, 0, 0), "Body": (0, 0, 0.3), "Lid": (0, EY + 0.03, EZ), "Tongue": (0, -0.26, 0.79)}
for i in range(N): heads[RB[i]] = (0, 0, TOP - 0.1)
rig(heads, {"Body": "Root", "Lid": "Body", "Tongue": "Body", **{b: "Body" for b in RB}})
# 살 벌리기: 뼈 좌표는 (오른쪽 x, 위, 앞). 바깥 방향 (cos a, sin a) 로 눕힌다. ang>0 이면 펴짐
def ribs(ks, wob=0.0):
    out = {}
    for i in range(N):
        a = i / N * TAU; dx, dy = math.cos(a), math.sin(a); out[RB[i]] = [(f, {"rot": (dy * q * (1 + wob * math.sin(i * 2.1 + f)), 0, dx * q * (1 + wob * math.sin(i * 2.1 + f))), "scl": (1 + 0.0 * q, 1, 1)}) for f, q in ks]
    return out
lid = lambda ks: {"Lid": [(f, {"rot": (c, 0, 0)}) for f, c in ks]}
clip("Idle", 60, merge({"Body": [(10, {"scl": (1.02, 0.97, 1.02)}), (20, {"loc": (0, 0.03, 0)}), (30, {"rot": (0, 0, 0.05), "scl": (1.02, 0.97, 1.02)}), (45, {"loc": (0, 0.03, 0)}), (60, {})], "Tongue": [(15, {"rot": (0.1, 0, 0.2)}), (30, {"rot": (-0.05, 0, 0)}), (45, {"rot": (0.1, 0, -0.2)}), (60, {})]}, ribs([(0, 0), (30, 0.06), (60, 0)], 0.5), lid([(0, 0), (36, 0), (38, 1.1), (41, 0), (60, 0)])))
clip("Attack", 26, merge({"Root": [(7, {"loc": (0, 0, -0.08), "rot": (-0.2, 0, 0)}), (12, {"loc": (0, 0.14, 0.28), "rot": (0.5, 0, 0)}), (17, {"loc": (0, 0.06, 0.24), "rot": (0.4, 0, 0)}), (26, {})], "Tongue": [(7, {"rot": (0.4, 0, 0)}), (12, {"rot": (-1.1, 0, 0), "scl": (1, 1.8, 1)}), (17, {"rot": (-0.6, 0, 0)}), (26, {})]}, ribs([(0, 0), (7, -0.06), (11, 1.05), (17, 0.9), (26, 0)]), lid([(0, 0), (7, 0.5), (11, -0.3), (26, 0)])))
clip("Attack2", 30, merge({"Root": [(6, {"rot": (0.1, 0, 0)}), (30, {})], "Body": [(6, {"rot": (0, 0.6, 0), "scl": (1.05, 0.9, 1.05)}), (12, {"rot": (0.2, -3.0, 0), "loc": (0, 0.25, 0.12)}), (18, {"rot": (0.2, -6.0, 0), "loc": (0, 0.18, 0.2)}), (23, {"rot": (0, -6.283, 0)}), (30, {"rot": (0, -6.283, 0)})]}, ribs([(0, 0), (6, 0.1), (12, 0.95), (18, 1.1), (24, 0.3), (30, 0)])))
basics(0.12, extra={"Run": merge(ribs([(0, 0), (4, 0.2), (8, 0), (12, 0.2), (16, 0)]), {"Tongue": [(4, {"rot": (-0.4, 0, 0)}), (8, {"rot": (0.1, 0, 0)}), (12, {"rot": (-0.4, 0, 0)})]}), "Hit": merge(ribs([(0, 0), (4, 0.35), (15, 0)], 0.4), lid([(0, 0), (3, 1.1), (9, 0.6), (15, 0)])), "Block": merge(ribs([(0, 0), (4, 1.0), (11, 1.0), (15, 0)]), {"Root": [(4, {"rot": (0.55, 0, 0)}), (11, {"rot": (0.55, 0, 0)})]}), "Death": merge(ribs([(0, 0), (12, 0.6), (24, 0.25), (40, 0.32)], 0.6), lid([(0, 0), (12, -0.2), (26, 1.0), (40, 1.1)]))})
finish(OUT)
