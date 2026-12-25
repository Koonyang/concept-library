# 자작 적 「책을 갉는 나방」(2026-12-25) → assets/models/monsters/bookmoth.glb
# 날개가 펼친 책장인 나방. 솜털 목도리, 겹눈, 빗살 더듬이, 배는 책갈피 끈이 늘어진 두루마리. 늘 떠서 날갯짓한다.
# 뼈: Root > Body > WingL, WingR (안쪽) > TipL, TipR , Tail, AntL, AntR
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from facekit import *
OUT = out_path(); begin(["Root", "Body", "WingL", "WingR", "TipL", "TipR", "Tail", "AntL", "AntR"])
FUR, FUR_D, PAPER, INK, COVER, GOLD, EYE, SHINE, RIB, BODY = (mat("Fur", "#e9dcc0"), mat("FurDark", "#bfa27a"), mat("Paper", "#f3e8cb"), mat("Ink", "#5a4335"), mat("Cover", "#7d3040"), mat("Gold", "#dcab49"), mat("Eye", "#2b1a2e"), mat("Shine", "#ffffff"), mat("Ribbon", "#c2414b"), mat("Body", "#8f6b4a"))
Z = 0.92
# 몸통 세 마디
add(sphere(0.165, 22, 14), BODY, T(0, 0, Z) @ Matrix.Diagonal((1, 1, 1.05, 1)), "Body", ang=80)
for i in range(4): k = i / 3; add(sphere(0.15 - k * 0.055, 18, 12), FUR_D if i % 2 else BODY, T(0, 0.05 + k * 0.05, Z - 0.17 - k * 0.27) @ Matrix.Diagonal((1, 1, 0.8, 1)), "Tail", ang=80)
rb = catmull([Vector((0, 0.1, Z - 0.46)), Vector((0.03, 0.08, Z - 0.58)), Vector((-0.02, 0.05, Z - 0.7)), Vector((0.03, 0.06, Z - 0.8))], 5)
add(tube(rb, 0.028, 6, lambda t: 1.0), RIB, Matrix.Diagonal((1.2, 1, 1, 1)), "Tail", ang=60)
# 솜털 목도리
for i in range(16): a = i / 16 * TAU; add(sphere(0.075, 10, 8), FUR if i % 2 else FUR_D, T(math.cos(a) * 0.17, math.sin(a) * 0.15 - 0.01, Z + 0.15 + 0.02 * math.sin(i * 2.2)) @ R('Z', a) @ Matrix.Diagonal((1.2, 0.85, 0.95, 1)), "Body", ang=80)
# 머리·겹눈
HZ = Z + 0.31
add(sphere(0.2, 26, 16), FUR, T(0, -0.03, HZ) @ Matrix.Diagonal((1.08, 0.95, 0.92, 1)), "Body", ang=80)
for s in (-1, 1):
    add(sphere(0.105, 20, 14), EYE, T(s * 0.115, -0.165, HZ + 0.005) @ Matrix.Diagonal((0.92, 0.75, 1.1, 1)), "Body", ang=80); add(sphere(0.026, 8, 6), SHINE, T(s * 0.115 - 0.028, -0.238, HZ + 0.05), "Body", ang=80); add(sphere(0.013, 8, 6), SHINE, T(s * 0.115 + 0.03, -0.24, HZ - 0.02), "Body", ang=80)
    add(bevel_all(cube(0.2, 0.09, 0.05), 0.018, 2), FUR_D, T(s * 0.115, -0.19, HZ + 0.108) @ R('Y', s * -0.4), "Body")
    # 더듬이(빗살)
    b = "AntR" if s > 0 else "AntL"; P = catmull([Vector((s * 0.06, -0.07, HZ + 0.15)), Vector((s * 0.12, -0.12, HZ + 0.3)), Vector((s * 0.23, -0.14, HZ + 0.4)), Vector((s * 0.36, -0.12, HZ + 0.42))], 5)
    add(tube(P, 0.015, 6), INK, Matrix(), b, ang=80)
    for i in range(4, len(P)): k = 1 - abs((i - 9) / 7); add(tube([P[i], P[i] + Vector((s * 0.02, 0, 0.065 * k + 0.02))], 0.009, 5), INK, Matrix(), b, ang=80); add(tube([P[i], P[i] + Vector((s * 0.02, 0, -0.065 * k - 0.02))], 0.009, 5), INK, Matrix(), b, ang=80)
    for i in range(2): add(tube([Vector((s * 0.08, -0.12, Z - 0.02 - i * 0.09)), Vector((s * 0.16, -0.21, Z - 0.06 - i * 0.09)), Vector((s * 0.12, -0.26, Z - 0.13 - i * 0.09))], 0.02, 6), INK, Matrix(), "Body", ang=80)
add(sphere(0.03, 10, 6), INK, T(0, -0.218, HZ - 0.1) @ Matrix.Diagonal((1.4, 0.7, 0.8, 1)), "Body", ang=80); teeth(-0.03, 0.03, -0.232, HZ - 0.105, 2, 0.028, SHINE, "Body")
# 책장 날개
def wing(s):
    b, tp = ("WingR", "TipR") if s > 0 else ("WingL", "TipL")
    ww = lambda co: (lambda t: {b: 1 - t, tp: t})(max(0, min(1, (abs(co.x) - 0.42) / 0.14)))
    up = [(0.05, 0.02), (0.2, 0.26), (0.46, 0.42), (0.72, 0.44), (0.8, 0.34), (0.76, 0.12), (0.62, -0.02), (0.3, -0.06), (0.05, -0.06)]
    lo = [(0.05, -0.02), (0.32, -0.05), (0.56, -0.08), (0.62, -0.22), (0.54, -0.4), (0.4, -0.46), (0.22, -0.34), (0.07, -0.16)]
    def shape(pts, th, mi, y, k=1.0, cx=0.0, cz=0.0):
        P = catmull([Vector((x, 0, z)) for x, z in pts + [pts[0]]], 4)[:-1]; bm = new()
        # 여러 줄로 쪼개 휘어지게: 가운데로 부채꼴
        g = plate([(s * (cx + (p.x - cx) * k), cz + (p.z - cz) * k) for p in (P if s > 0 else P[::-1])], th)
        for x in (0.2, 0.35, 0.42, 0.49, 0.56): bmesh.ops.bisect_plane(g, geom=g.verts[:] + g.edges[:] + g.faces[:], plane_co=(s * x, 0, 0), plane_no=(1, 0, 0))
        add(g, mi, T(0, y, Z + 0.06), ww, ang=40)
    shape(up, 0.034, COVER, 0.09); shape(up, 0.03, PAPER, 0.063, 0.91, 0.42, 0.18); shape(up, 0.024, PAPER, 0.043, 0.83, 0.4, 0.17); shape(lo, 0.03, COVER, 0.12); shape(lo, 0.03, PAPER, 0.095, 0.88, 0.36, -0.22)
    for i in range(5): z = 0.31 - i * 0.066; x0, x1 = 0.25 + (0.03 if i == 0 else 0) - i * 0.02, 0.68 - i * 0.012 - (0.14 if i == 4 else 0); g = cube(x1 - x0, 0.012, 0.014); bmesh.ops.subdivide_edges(g, edges=[e for e in g.edges if abs(e.verts[0].co.x - e.verts[1].co.x) > 0.1], cuts=5); add(g, INK, T(s * (x0 + x1) / 2, 0.027, Z + 0.06 + z), ww)
    # 아랫날개 눈무늬
    add(cyl(0.085, 0.085, 0.012, 22), GOLD, F(s * 0.42, 0.076, Z - 0.17), tp if False else ww); add(cyl(0.055, 0.055, 0.018, 20), EYE, F(s * 0.42, 0.074, Z - 0.17), ww); add(sphere(0.016, 8, 6), SHINE, T(s * 0.42 - 0.018, 0.055, Z - 0.148), ww, ang=80)
    add(sphere(0.03, 8, 6), GOLD, T(s * 0.775, 0.08, Z + 0.44), tp, ang=80)
wing(-1); wing(1)
rig({"Root": (0, 0, 0), "Body": (0, 0, Z), "WingL": (-0.06, 0.08, Z + 0.05), "WingR": (0.06, 0.08, Z + 0.05), "TipL": (-0.48, 0.08, Z + 0.1), "TipR": (0.48, 0.08, Z + 0.1), "Tail": (0, 0.04, Z - 0.1), "AntL": (-0.06, -0.07, HZ + 0.15), "AntR": (0.06, -0.07, HZ + 0.15)}, {"Body": "Root", "WingL": "Body", "WingR": "Body", "TipL": "WingL", "TipR": "WingR", "Tail": "Body", "AntL": "Body", "AntR": "Body"})
# 날갯짓: q>0 앞으로 접힘(책 덮듯), 끝은 늦게 따라옴
def flap(ks, z=0.0):
    o = {"WingL": [], "WingR": [], "TipL": [], "TipR": []}
    for i, (f, q) in enumerate(ks):
        pr = ks[max(0, i - 1)][1]
        for s, n in ((-1, "L"), (1, "R")): o["Wing" + n].append((f, {"rot": (0, -s * q, -s * z)})); o["Tip" + n].append((f, {"rot": (0, -s * (q - pr) * -0.55, 0)}))
    return o
def beat(n, per, amp, base): return [(f, base + amp * math.sin(TAU * f / per)) for f in range(0, n + 1, max(1, per // 6))]
air = lambda n: {"Body": [(f, {"loc": (0, 0.05 * math.sin(TAU * f / n), 0), "rot": (0.06, 0, 0.05 * math.sin(TAU * f / n))}) for f in range(0, n + 1, 6)], "Tail": pend(n, 0.14, 1, 6, 0, 0), "AntL": pend(n, 0.1, 2, 6), "AntR": pend(n, -0.1, 2, 6)}
clip("Idle", 72, merge(air(72), flap(beat(72, 24, 0.5, 0.25))))
clip("Run", 24, merge({"Body": [(0, {"rot": (0.45, 0, 0)}), (6, {"loc": (0, 0.05, 0), "rot": (0.45, 0, 0.08)}), (12, {"rot": (0.45, 0, 0)}), (18, {"loc": (0, 0.05, 0), "rot": (0.45, 0, -0.08)}), (24, {"rot": (0.45, 0, 0)})], "Tail": [(0, {"rot": (0.4, 0, 0)}), (24, {"rot": (0.4, 0, 0)})]}, flap(beat(24, 12, 0.7, 0.2))))
# Attack: 책을 탁 덮어 물기 / Attack2: 날개를 뒤로 젖혔다 바람 일으키기
clip("Attack", 24, merge({"Body": [(7, {"loc": (0, 0.1, -0.12), "rot": (-0.3, 0, 0)}), (11, {"loc": (0, 0, 0.42), "rot": (0.35, 0, 0)}), (15, {"loc": (0, 0, 0.38), "rot": (0.3, 0, 0)}), (24, {})], "Tail": [(7, {"rot": (-0.4, 0, 0)}), (11, {"rot": (0.6, 0, 0)}), (24, {})]}, flap([(0, 0.25), (7, -0.6), (11, 1.42), (15, 1.35), (20, 0.3), (24, 0.25)])))
clip("Attack2", 28, merge({"Body": [(8, {"loc": (0, 0.28, -0.1), "rot": (-0.4, 0, 0)}), (13, {"loc": (0, 0.16, 0.12), "rot": (0.25, 0, 0)}), (28, {})], "Tail": [(8, {"rot": (0.5, 0, 0)}), (13, {"rot": (-0.4, 0, 0)}), (28, {})]}, flap([(0, 0.25), (8, -0.75), (12, 1.0), (15, -0.5), (18, 0.95), (21, -0.2), (28, 0.25)])))
clip("Hit", 15, merge({"Body": [(3, {"loc": (0, 0.03, -0.16), "rot": (-0.45, 0, 0.3)}), (9, {"rot": (0.15, 0, -0.08)}), (15, {})], "AntL": [(3, {"rot": (0.6, 0, 0)}), (15, {})], "AntR": [(3, {"rot": (0.6, 0, 0)}), (15, {})]}, flap([(0, 0.25), (3, 0.9), (8, -0.2), (15, 0.25)])))
clip("Block", 15, merge({"Body": [(4, {"rot": (0.15, 0, 0)}), (11, {"rot": (0.15, 0, 0)})]}, flap([(0, 0.25), (4, 1.4), (11, 1.4), (15, 0.25)])))
clip("Dodge", 15, merge({"Body": [(5, {"loc": (0, 0.3, -0.35), "rot": (-0.35, 0, 0)}), (10, {"loc": (0, 0.12, -0.36)})]}, flap([(0, 0.25), (3, -0.5), (6, 0.9), (10, -0.2), (15, 0.25)])))
clip("Death", 40, merge({"Body": [(5, {"loc": (0, 0.14, -0.05), "rot": (-0.3, 0, 0)}), (12, {"loc": (0.05, -0.1, 0), "rot": (0.3, 0.6, 0.4)}), (18, {"loc": (-0.05, -0.42, 0), "rot": (0.7, 0.2, -0.3)}), (24, {"loc": (0, -0.78, 0.05), "rot": (1.5, 0, 0.05)}), (40, {"loc": (0, -0.78, 0.05), "rot": (1.5, 0, 0.05)})], "Tail": [(24, {"rot": (0.15, 0, 0)}), (40, {"rot": (0.1, 0, 0)})]}, flap([(0, 0.25), (6, -0.5), (12, 0.6), (18, -0.3), (24, -0.18), (27, 0.1), (30, -0.14), (40, -0.14)])))
finish(OUT)
