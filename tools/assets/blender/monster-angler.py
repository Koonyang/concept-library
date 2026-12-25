# 자작 적 「깊은 곳의 아귀」(2026-12-25) → assets/models/monsters/angler.glb
# 등불 미끼를 단 심해 아귀. 몸의 절반이 입, 바늘 이빨, 흐린 눈. 지느러미로 헤엄치듯 떠 있다. 아래턱이 크게 벌어져 삼킨다.
# 뼈: Root > Body > Jaw , Lure1>Lure2 , Tail , FinL, FinR
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from facekit import *
import random; random.seed(8)
OUT = out_path(); begin(["Root", "Body", "Jaw", "Lure1", "Lure2", "Tail", "FinL", "FinR"])
SK, SK_D, BEL, FIN, TOOTH, EYE, PUP, MOUTH, LURE, SPOT = (mat("Skin", "#3a4a6a"), mat("SkinDark", "#26304a"), mat("Belly", "#8a9ab0"), mat("Fin", "#5a6f98"), mat("Tooth", "#f2ecd4"), mat("Eye", "#dff0e8"), mat("Pupil", "#0f141c"), mat("Mouth", "#6b2238"), glow("Lure", "#ffe27a", 1.2), glow("Spot", "#4fd0c8", 0.8))
C = 0.82
# 위 몸: 뒤로 갈수록 가늘어지는 덩어리, 앞은 입으로 파임
bd = sphere(0.5, 32, 22)
for v in bd.verts:
    x, y, z = v.co; k = max(0, y / 0.5); f = 1 - 0.55 * k * k; x *= f * 1.05; z *= f * (0.95 if z > 0 else 0.75); y = y * 1.18 if y > 0 else y * 0.98; n = 0.012 * math.sin(x * 26) * math.sin(y * 21 + z * 17); v.co = Vector((x + n, y, z + n))
bmesh.ops.bisect_plane(bd, geom=bd.verts[:] + bd.edges[:] + bd.faces[:], plane_co=(0, -0.1, -0.05), plane_no=(0, 0.42, -1), clear_outer=False, clear_inner=False)
up = bd.copy(); bmesh.ops.bisect_plane(up, geom=up.verts[:] + up.edges[:] + up.faces[:], plane_co=(0, 0.1, -0.04), plane_no=(0, 0.35, -1), clear_outer=True)
e = [x for x in up.edges if x.is_boundary]; bmesh.ops.contextual_create(up, geom=e); add(up, SK, T(0, 0, C), "Body", ang=50)
lo = bd; bmesh.ops.bisect_plane(lo, geom=lo.verts[:] + lo.edges[:] + lo.faces[:], plane_co=(0, 0.1, -0.055), plane_no=(0, 0.35, -1), clear_inner=True)
e = [x for x in lo.edges if x.is_boundary]; bmesh.ops.contextual_create(lo, geom=e); lo.transform(Matrix.Diagonal((1.07, 1.05, 1.15, 1))); add(lo, BEL, T(0, -0.02, C - 0.02), "Jaw", ang=50)
ip = dome(0.36, 0.25, 20, 8); add(ip, MOUTH, T(0, -0.1, C - 0.045) @ R('X', 0.33) @ Matrix.Diagonal((1.05, 0.95, -0.6, 1)), "Body", ang=80); add(sphere(0.2, 16, 8), MOUTH, T(0, -0.16, C - 0.12) @ Matrix.Diagonal((1.0, 1.35, 0.35, 1)), "Jaw", ang=80)
# 이빨
for i in range(13):
    a = -1.35 + i * 0.225; L = 0.13 + 0.07 * (i % 2) + random.uniform(0, 0.03); x, y = math.sin(a) * 0.43, -math.cos(a) * 0.43
    add(cyl(0.026, 0.002, L, 6), TOOTH, T(x, y, C - 0.18 - y * 0.0 + 0.0) @ R('X', math.pi) if False else T(x, y, C - 0.02 + (y + 0.1) * 0.35) @ R('X', math.pi - 0.15), "Body", ang=60)
    if i % 2 == 0 or abs(a) < 0.7: add(cyl(0.028, 0.002, L * 1.25, 6), TOOTH, T(x * 1.05, y * 1.06 - 0.02, C - 0.07 + (y + 0.1) * 0.35) @ R('X', 0.12), "Jaw", ang=60)
# 눈
for s in (-1, 1):
    add(sphere(0.135, 18, 12), SK_D, T(s * 0.27, -0.24, C + 0.27), "Body", ang=80); M = F(s * 0.29, -0.33, C + 0.29, 0.15, s * 0.45); add(dome(0.1, 0.6, 20, 10), EYE, M, "Body", ang=80); add(dome(0.04, 0.5, 14, 8), PUP, M @ T(-s * 0.02, 0.01, 0.045), "Body", ang=80); add(bevel_all(cube(0.22, 0.09, 0.05), 0.02, 2), SK_D, T(s * 0.285, -0.34, C + 0.4) @ R('Y', s * -0.45) @ R('Z', s * 0.45), "Body")
# 미끼 등
L1 = catmull([Vector((0, -0.12, C + 0.42)), Vector((0, -0.2, C + 0.66)), Vector((0, -0.42, C + 0.78))], 5); add(tube(L1, 0.028, 8), SK_D, Matrix(), "Lure1", ang=80); L2 = catmull([Vector((0, -0.42, C + 0.78)), Vector((0, -0.62, C + 0.78)), Vector((0, -0.72, C + 0.62))], 5); add(tube(L2, 0.024, 8), SK_D, Matrix(), "Lure2", ang=80)
add(sphere(0.095, 16, 12), LURE, T(0, -0.73, C + 0.54), "Lure2", ang=80); add(cyl(0.05, 0.035, 0.05, 10), SK_D, T(0, -0.725, C + 0.6), "Lure2")
for i in range(3): a = i * 2.1; add(tube([Vector((0, -0.73, C + 0.46)), Vector((math.cos(a) * 0.05, -0.73 + math.sin(a) * 0.05, C + 0.38)), Vector((math.cos(a) * 0.03, -0.73 + math.sin(a) * 0.03, C + 0.31))], 0.012, 5), LURE, Matrix(), "Lure2", ang=80)
# 지느러미: 등·꼬리·옆
def fin(pts, M, b, mi=FIN): add(bevel_all(plate(pts, 0.03), 0.008, 1), mi, M, b, ang=35)
fin([(-0.1, 0), (0.16, 0), (0.24, 0.14), (0.14, 0.12), (0.1, 0.22), (0.0, 0.15), (-0.06, 0.2)], T(0, 0.22, C + 0.33) @ R('Z', HALF) @ R('Y', 0.35), "Body")
add(cyl(0.16, 0.08, 0.24, 14), SK, T(0, 0.46, C + 0.02) @ R('X', -HALF), "Tail", ang=60); fin([(0, 0.05), (0.2, 0.26), (0.3, 0.24), (0.26, 0.08), (0.32, 0), (0.26, -0.08), (0.3, -0.24), (0.2, -0.22), (0, -0.05)], T(0, 0.64, C + 0.02) @ R('Z', HALF), "Tail")
for s, b in ((-1, "FinL"), (1, "FinR")): fin([(0, 0.07), (s * 0.2, 0.15), (s * 0.34, 0.06), (s * 0.28, 0.0), (s * 0.34, -0.1), (s * 0.2, -0.13), (0, -0.07)][:: s], T(s * 0.45, 0.06, C - 0.1) @ R('Z', s * 0.5) @ R('X', 0.4), b)
for i in range(7): s = 1 if i % 2 else -1; add(dome(0.02 + 0.008 * (i % 3), 0.6, 10, 5), SPOT, T(s * (0.44 - 0.02 * i), 0.02 + i * 0.05, C + 0.12 + 0.05 * math.sin(i * 2)) @ R('Y', s * HALF), "Body", ang=80)
rig({"Root": (0, 0, 0), "Body": (0, 0, C), "Jaw": (0, 0.2, C - 0.06), "Lure1": (0, -0.12, C + 0.42), "Lure2": (0, -0.42, C + 0.78), "Tail": (0, 0.42, C + 0.02), "FinL": (-0.43, 0.06, C - 0.1), "FinR": (0.43, 0.06, C - 0.1)}, {"Body": "Root", "Jaw": "Body", "Lure1": "Body", "Lure2": "Lure1", "Tail": "Body", "FinL": "Body", "FinR": "Body"})
def swim(n, w, a=1.0): return {"Tail": pend(n, 0.35 * a, w, max(1, n // (w * 8)), 0, 1), "FinL": pend(n, 0.35 * a, w, max(1, n // (w * 8))), "FinR": pend(n, -0.35 * a, w, max(1, n // (w * 8)))}
jaw = lambda ks: {"Jaw": [(f, {"rot": (a, 0, 0)}) for f, a in ks]}
clip("Idle", 72, merge({"Body": [(f, {"loc": (0, 0.05 * math.sin(TAU * f / 72), 0), "rot": (0.04 * math.sin(TAU * f / 72 + 1), 0.08 * math.sin(TAU * f / 72), 0)}) for f in range(0, 73, 6)], "Lure1": pend(72, 0.08, 1, 6), "Lure2": pend(72, 0.14, 1, 6, -0.6)}, swim(72, 3), jaw([(0, 0), (18, 0.14), (36, 0.02), (54, 0.16), (72, 0)])))
clip("Run", 20, merge({"Body": [(0, {"rot": (0.1, 0, 0)}), (5, {"rot": (0.1, 0.14, 0), "loc": (0, 0.04, 0)}), (10, {"rot": (0.1, 0, 0)}), (15, {"rot": (0.1, -0.14, 0), "loc": (0, 0.04, 0)}), (20, {"rot": (0.1, 0, 0)})], "Lure1": [(0, {"rot": (-0.4, 0, 0)}), (20, {"rot": (-0.4, 0, 0)})]}, swim(20, 2, 1.4), jaw([(0, 0.1), (10, 0.2), (20, 0.1)])))
clip("Attack", 26, merge({"Body": [(8, {"loc": (0, 0.04, -0.18), "rot": (-0.2, 0, 0)}), (12, {"loc": (0, 0.02, 0.45), "rot": (0.05, 0, 0), "scl": (1.1, 1.1, 1.1)}), (14, {"loc": (0, 0, 0.42), "rot": (0.18, 0, 0)}), (18, {"loc": (0, 0, 0.3), "rot": (0.05, 0, 0.1)}), (26, {})], "Lure1": [(8, {"rot": (0.3, 0, 0)}), (12, {"rot": (-0.8, 0, 0)}), (26, {})]}, jaw([(0, 0), (8, 0.55), (11, 1.0), (13, -0.04), (16, 0.12), (18, 0), (26, 0)]), swim(26, 2)))
clip("Attack2", 28, merge({"Lure1": [(8, {"rot": (-0.7, 0, 0)}), (13, {"rot": (0.7, 0, 0), "scl": (1, 1.2, 1)}), (18, {"rot": (0.5, 0, 0)}), (28, {})], "Lure2": [(8, {"rot": (-0.5, 0, 0), "scl": (0.8, 0.8, 0.8)}), (13, {"rot": (0.4, 0, 0), "scl": (1.8, 1.8, 1.8)}), (18, {"scl": (1.5, 1.5, 1.5), "rot": (0.3, 0, 0)}), (28, {})], "Body": [(8, {"rot": (-0.25, 0, 0)}), (13, {"rot": (0.3, 0, 0), "loc": (0, 0, 0.12)}), (28, {})]}, jaw([(0, 0), (8, 0.1), (13, 0.4), (20, 0.2), (28, 0)]), swim(28, 2)))
clip("Hit", 15, merge({"Body": [(3, {"loc": (0, 0.02, -0.14), "rot": (-0.3, 0.2, 0.25)}), (9, {"rot": (0.1, -0.1, -0.06)}), (15, {})], "Lure1": [(3, {"rot": (0.6, 0, 0)}), (9, {"rot": (-0.3, 0, 0)}), (15, {})]}, jaw([(0, 0), (3, 0.6), (15, 0)])))
clip("Block", 15, merge({"Body": [(4, {"scl": (1.1, 0.92, 1.0), "rot": (0.2, 0, 0)}), (11, {"scl": (1.1, 0.92, 1.0), "rot": (0.2, 0, 0)})], "FinL": [(4, {"rot": (0, 0.9, 0)}), (11, {"rot": (0, 0.9, 0)})], "FinR": [(4, {"rot": (0, -0.9, 0)}), (11, {"rot": (0, -0.9, 0)})]}, jaw([(0, 0), (4, -0.05), (15, 0)])))
clip("Dodge", 15, merge({"Body": [(5, {"loc": (0, 0.24, -0.36), "rot": (-0.35, 0.3, 0)}), (10, {"loc": (0, 0.08, -0.36)})]}, swim(15, 1, 1.6)))
clip("Death", 40, merge({"Body": [(6, {"loc": (0, 0.1, -0.05), "rot": (-0.3, 0, 0.2)}), (16, {"loc": (0, -0.1, 0), "rot": (0, 0, 1.6)}), (26, {"loc": (0, -0.42, 0), "rot": (0, 0, 2.9)}), (30, {"loc": (0, -0.38, 0), "rot": (0, 0, 2.95)}), (34, {"loc": (0, -0.42, 0), "rot": (0, 0, 2.95)}), (40, {"loc": (0, -0.42, 0), "rot": (0, 0, 2.95)})], "Lure1": [(16, {"rot": (0.4, 0, 0)}), (28, {"rot": (-0.9, 0, 0)}), (40, {"rot": (-1.0, 0, 0)})], "Lure2": [(16, {"scl": (1.2, 1.2, 1.2)}), (30, {"scl": (0.6, 0.6, 0.6), "rot": (-0.8, 0, 0)}), (40, {"scl": (0.45, 0.45, 0.45), "rot": (-0.8, 0, 0)})], "Tail": [(10, {"rot": (0, 0.5, 0)}), (18, {"rot": (0, -0.4, 0)}), (30, {"rot": (0, 0.2, 0)}), (40, {"rot": (0, 0.2, 0)})]}, jaw([(0, 0), (8, 0.6), (24, 0.35), (40, 0.4)])))
finish(OUT)
