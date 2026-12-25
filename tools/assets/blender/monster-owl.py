# 자작 적 「밤의 사서장 부엉이」(2026-12-25) → assets/models/monsters/owl.glb
# 책 더미 위에 앉은 덩치 큰 부엉이. 커다란 둥근 눈테, 학사모, 가슴 깃털 층, 한 발로 열쇠 꾸러미를 쥠. 날개를 펴면 두 배로 커진다.
# 뼈: Root > Body > Head , WingL, WingR, Keys
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from facekit import *
OUT = out_path(); begin(["Root", "Body", "Head", "WingL", "WingR", "Keys", "LidL", "LidR"])
F1, F2, F3, CR, EYE, IRIS, PUP, BEAK, CAP, GOLD, PAPER, B1, B2 = (mat("Feather", "#6b4a34"), mat("FeatherDark", "#452e22"), mat("FeatherLight", "#a67c52"), mat("Cream", "#ecd9b4"), mat("Eye", "#fff6dc"), mat("Iris", "#f0a22e"), mat("Pupil", "#180f10"), mat("Beak", "#e3a53c"), mat("Cap", "#26304d"), mat("Gold", "#e2b04a"), mat("Paper", "#f0e4c8"), mat("Book1", "#8c3036"), mat("Book2", "#2f5b57"))
# 책 두 권
for i, (m, rz, w, d, h) in enumerate(((B1, 0.12, 0.86, 0.66, 0.13), (B2, -0.16, 0.74, 0.58, 0.11))):
    z = 0.065 if i == 0 else 0.187; M = T(0, 0.02, z) @ R('Z', rz)
    add(bevel_all(cube(w - 0.05, d - 0.05, h - 0.045), 0.01, 1), PAPER, M @ T(0.02, 0, 0), "Root")
    for s in (-1, 1): add(bevel_all(cube(w, d, 0.026), 0.009, 2), m, M @ T(0, 0, s * (h / 2 - 0.013)), "Root")
    add(bevel_all(cube(0.05, d, h), 0.018, 2), m, M @ T(-w / 2 + 0.02, 0, 0), "Root"); add(cube(0.054, 0.05, h + 0.004), GOLD, M @ T(-w / 2 + 0.02, 0.16, 0), "Root"); add(cube(0.054, 0.05, h + 0.004), GOLD, M @ T(-w / 2 + 0.02, -0.16, 0), "Root")
Z = 0.245
# 몸(달걀)
bd = lathe([(0.16, Z + 0.02), (0.3, Z + 0.1), (0.38, Z + 0.25), (0.4, Z + 0.42), (0.37, Z + 0.6), (0.31, Z + 0.74), (0.22, Z + 0.84)], 32); bd.transform(Matrix.Diagonal((1, 0.88, 1, 1))); add(bd, F1, ang=80)
be = sphere(0.33, 26, 18); add(be, CR, T(0, -0.14, Z + 0.4) @ Matrix.Diagonal((0.88, 0.82, 1.12, 1)), ang=80)
# 가슴 깃털: 비늘 층
for r_ in range(4):
    n = (3, 4, 5, 4)[r_]; z = Z + 0.62 - r_ * 0.12
    for i in range(n):
        x = (i - (n - 1) / 2) * 0.115; rz = 1 - ((z - (Z + 0.4)) / 0.37) ** 2 - (x / 0.29) ** 2
        if rz <= 0.04: continue
        y = -0.14 - 0.27 * math.sqrt(rz); add(dome(0.052, 0.4, 12, 6), F3 if (i + r_) % 2 else F1, T(x, y + 0.006, z) @ R('Z', x * 2.6) @ R('X', HALF + (z - Z - 0.4) * 1.2) @ Matrix.Diagonal((0.8, 1.15, 1, 1)), ang=80)
# 발
for s in (-1, 1):
    for i in (-1, 0, 1): add(tube([Vector((s * 0.15, -0.16, Z + 0.06)), Vector((s * 0.15 + i * 0.05, -0.27, Z + 0.045)), Vector((s * 0.15 + i * 0.07, -0.34, Z + 0.01))], 0.028, 8, lambda t: 1.1 - 0.6 * t), BEAK, Matrix(), "Body", ang=80)
# 꼬리
for i in (-1, 0, 1): add(bevel_all(plate([(-0.07, 0), (0.07, 0), (0.09, -0.3), (0, -0.36), (-0.09, -0.3)], 0.03), 0.01, 2), F2, T(i * 0.1, 0.33, Z + 0.26) @ R('X', 0.7) @ R('Y', -i * 0.25))
# 머리
HZ = Z + 1.0
hd = sphere(0.36, 30, 20); add(hd, F1, T(0, -0.02, HZ) @ Matrix.Diagonal((1.08, 0.92, 0.88, 1)), "Head", ang=80)
for s in (-1, 1):
    add(cyl(0.09, 0.006, 0.26, 8), F2, T(s * 0.29, -0.05, HZ + 0.18) @ R('Y', s * 0.55) @ Matrix.Diagonal((1, 0.6, 1, 1)), "Head", ang=80)
    # 얼굴판
    add(dome(0.215, 0.32, 28, 10), CR, F(s * 0.155, -0.275, HZ + 0.02, 0, s * 0.28), "Head", ang=80)
    for i in range(12): a = i / 12 * TAU; add(sphere(0.03, 8, 6), F3, F(s * 0.155, -0.29, HZ + 0.02, 0, s * 0.28) @ T(math.cos(a) * 0.2, math.sin(a) * 0.2, 0) @ R('Z', a) @ Matrix.Diagonal((1.5, 0.8, 0.8, 1)), "Head", ang=80)
    M = F(s * 0.155, -0.33, HZ + 0.02, 0, s * 0.2)
    add(ring(0.142, 0.021, 28, 8), GOLD, M @ T(0, 0, 0.03), "Head"); add(dome(0.135, 0.5, 26, 10), EYE, M, "Head", ang=80); add(dome(0.097, 0.42, 22, 10), IRIS, M @ T(-s * 0.012, 0, 0.036), "Head", ang=80); add(dome(0.055, 0.45, 16, 8), PUP, M @ T(-s * 0.018, 0, 0.057), "Head", ang=80); add(sphere(0.02, 8, 6), EYE, M @ T(-0.03, 0.04, 0.078), "Head", ang=80)
    d = sphere(0.148, 22, 12); bmesh.ops.bisect_plane(d, geom=d.verts[:] + d.edges[:] + d.faces[:], plane_co=(0, 0, 0), plane_no=(0, 0, 1), clear_inner=True); d.transform(Matrix.Diagonal((1, 0.6, 1, 1))); add(d, F2, T(s * 0.155, -0.33, HZ + 0.02) @ R('Z', s * 0.2) @ R('Y', s * 0.28) @ R('X', -0.62), "LidR" if s > 0 else "LidL", ang=60)
rod((-0.03, -0.375, HZ + 0.04), (0.03, -0.375, HZ + 0.04), 0.016, GOLD, "Head")
bk = cyl(0.062, 0.004, 0.17, 4); bk.transform(R('Z', math.pi / 4)); add(bk, BEAK, T(0, -0.35, HZ - 0.05) @ R('X', math.pi - 0.42), "Head", ang=25)
# 학사모
add(cyl(0.2, 0.22, 0.1, 24), CAP, T(0.03, 0, HZ + 0.26) @ R('Y', 0.12), "Head"); add(bevel_all(cube(0.54, 0.54, 0.034), 0.01, 2), CAP, T(0.04, 0, HZ + 0.375) @ R('Y', 0.12) @ R('Z', 0.6), "Head"); add(sphere(0.026, 10, 6), GOLD, T(0.04, 0, HZ + 0.4), "Head", ang=80)
add(tube(catmull([Vector((0.04, 0, HZ + 0.405)), Vector((0.22, -0.12, HZ + 0.38)), Vector((0.33, -0.19, HZ + 0.33)), Vector((0.345, -0.2, HZ + 0.17))], 5), 0.012, 6), GOLD, Matrix(), "Head", ang=80); add(cyl(0.035, 0.018, 0.09, 10), GOLD, T(0.345, -0.2, HZ + 0.09), "Head")
# 날개(접힘): 큰 깃 세 겹
for s, b in ((-1, "WingL"), (1, "WingR")):
    M = T(s * 0.36, 0.02, Z + 0.68) @ R('Y', s * -0.1)
    sh = sphere(0.17, 16, 10); add(sh, F2, M @ Matrix.Diagonal((0.55, 1.2, 0.9, 1)), b, ang=80)
    for i in range(5):
        L = 0.62 - i * 0.075; pts = [(-0.06, 0), (0.06, 0), (0.075, -L * 0.6), (0.045, -L * 0.93), (0, -L), (-0.045, -L * 0.93), (-0.075, -L * 0.6)]
        add(bevel_all(plate(pts, 0.032), 0.01, 2), F2 if i % 2 else F1, M @ T(s * (0.045 - 0.006 * i), 0.15 - i * 0.078, 0.02) @ R('Z', HALF) @ R('Y', (i - 2) * -0.07), b, ang=40)
    for i in range(3): add(bevel_all(plate([(-0.055, 0), (0.055, 0), (0.05, -0.2), (0, -0.27), (-0.05, -0.2)], 0.03), 0.01, 2), F3, M @ T(s * 0.082, 0.1 - i * 0.1, 0.02) @ R('Z', HALF), b, ang=40)
# 열쇠 꾸러미
KM = T(0.2, -0.4, Z + 0.02)
add(ring(0.055, 0.01, 20, 6), GOLD, KM @ T(0, 0.03, 0) @ R('X', HALF), "Keys")
for i, a in enumerate((-0.35, 0.05, 0.4)):
    m = KM @ T(0, 0.022 - i * 0.014, -0.05) @ R('Y', a); add(cyl(0.011, 0.011, 0.15, 8), GOLD, m @ T(0, 0, -0.17), "Keys"); add(ring(0.028, 0.01, 14, 6), GOLD, m @ T(0, 0, -0.01) @ R('X', HALF), "Keys"); add(cube(0.04, 0.012, 0.016), GOLD, m @ T(0.022, 0, -0.16), "Keys"); add(cube(0.03, 0.012, 0.016), GOLD, m @ T(0.018, 0, -0.125), "Keys")
rig({"Root": (0, 0, 0), "Body": (0, 0, Z), "Head": (0, 0, Z + 0.8), "WingL": (-0.33, 0.02, Z + 0.76), "WingR": (0.33, 0.02, Z + 0.76), "Keys": (0.2, -0.38, Z + 0.07), "LidL": (-0.155, -0.33, HZ + 0.02), "LidR": (0.155, -0.33, HZ + 0.02)}, {"Body": "Root", "Head": "Body", "WingL": "Body", "WingR": "Body", "Keys": "Body", "LidL": "Head", "LidR": "Head"})
# 날개: a = 옆으로 들기, f = 앞으로 휘두르기
def wings(ks): return {"WingL": [(k[0], {"rot": (-(k[2] if len(k) > 2 else 0), 0, -k[1]), "scl": (1 + 0.1 * min(1, abs(k[1])), 1 + 0.45 * min(1, abs(k[1])), 1 + 0.25 * min(1, abs(k[1])))}) for k in ks], "WingR": [(k[0], {"rot": (-(k[2] if len(k) > 2 else 0), 0, k[1]), "scl": (1 + 0.1 * min(1, abs(k[1])), 1 + 0.45 * min(1, abs(k[1])), 1 + 0.25 * min(1, abs(k[1])))}) for k in ks]}
lids = lambda ks: {b: [(f, {"rot": (c, 0, 0)}) for f, c in ks] for b in ("LidL", "LidR")}
clip("Idle", 80, merge({"Body": [(20, {"scl": (1.02, 0.98, 1.02)}), (40, {}), (60, {"scl": (1.02, 0.98, 1.02)}), (80, {})], "Head": [(12, {}), (18, {"rot": (0, 0.75, 0)}), (34, {"rot": (0, 0.75, 0.12)}), (42, {}), (52, {"rot": (0, 0, 0.42)}), (66, {"rot": (0, 0, 0.42)}), (73, {})], "Keys": [(20, {"rot": (0, 0, 0.2)}), (40, {"rot": (0, 0, -0.15)}), (60, {"rot": (0, 0, 0.15)}), (80, {})]}, wings([(0, 0), (20, 0.05), (40, 0), (60, 0.05), (80, 0)]), lids([(0, 0), (24, 0), (26, 0.95), (28, 0), (58, 0), (60, 0.95), (63, 0), (80, 0)])))
clip("Attack", 26, merge({"Root": [(26, {})], "Body": [(7, {"rot": (-0.25, 0, 0), "loc": (0, 0.05, -0.06)}), (12, {"rot": (0.5, 0, 0), "loc": (0, 0.06, 0.3)}), (16, {"rot": (0.4, 0, 0), "loc": (0, 0.02, 0.26)}), (26, {})], "Head": [(7, {"rot": (-0.3, 0, 0)}), (12, {"rot": (0.35, 0, 0), "loc": (0, 0, 0.1)}), (16, {"rot": (0.3, 0, 0)}), (26, {})]}, wings([(0, 0), (7, 1.3, 0.3), (12, 0.7, -0.6), (17, 0.4, -0.3), (26, 0)]), lids([(0, 0), (7, 0.3), (12, -0.2), (26, 0)])))
clip("Attack2", 30, merge({"Body": [(6, {"scl": (1.06, 0.9, 1.06)}), (11, {"loc": (0, 0.3, -0.05), "rot": (-0.35, 0, 0)}), (16, {"loc": (0, 0.2, 0.22), "rot": (0.25, 0, 0)}), (21, {"loc": (0, 0.08, 0.12)}), (30, {})], "Head": [(11, {"rot": (0.2, 0, 0)}), (16, {"rot": (0.1, 0, 0)}), (30, {})], "Keys": [(11, {"rot": (0.5, 0, 0)}), (16, {"rot": (-0.8, 0, 0)}), (30, {})]}, wings([(0, 0), (6, -0.05), (11, 2.0, 0.5), (14, 1.3, -0.7), (17, 0.7, -1.2), (22, 0.5, -0.4), (30, 0)])))
basics(0.35, extra={"Run": wings([(0, 0), (4, 1.0), (8, 0.3), (12, 1.0), (16, 0)]), "Hit": merge(wings([(0, 0), (4, 0.7), (9, 0.2), (15, 0)]), lids([(0, 0), (3, 1.0), (10, 0.6), (15, 0)]), {"Head": [(4, {"rot": (-0.2, 0.3, 0.2)}), (15, {})]}), "Block": merge(wings([(0, 0), (4, 0.35, -1.35), (11, 0.35, -1.35), (15, 0)]), lids([(0, 0), (4, 0.4), (11, 0.4), (15, 0)])), "Dodge": wings([(0, 0), (5, 1.4), (10, 0.5), (15, 0)]), "Death": merge(wings([(0, 0), (8, 1.2), (14, 0.5), (22, 1.3), (30, 1.15), (40, 1.2)]), lids([(0, 0), (14, 0), (24, 1.1), (40, 1.15)]))})
finish(OUT)
