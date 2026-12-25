# 자작 적 「멈추지 않는 타자기」(2026-12-25) → assets/models/monsters/typewriter.glb
# 검은 옻칠 타자기. 둥근 글쇠 두 줄이 이빨, 활자 바구니가 콧구멍, 위 종이는 갈기처럼 길게 뽑혀 나와 글자 줄이 찍혀 있다. 캐리지가 좌우로 달깍이고 거미 다리 여섯으로 걷는다.
# 뼈: Root > Body > Carr(캐리지) > Paper1 > Paper2 , Keys , LegA·LegB(세 다리씩 번갈아)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from facekit import *
OUT = out_path(); begin(["Root", "Body", "Carr", "Paper1", "Paper2", "Keys", "LegA", "LegB", "Lever"])
BLK, BLK_L, STEEL, GOLD, KEY, INK, PAPER, RED, EYE, PUP, LEG = (mat("Lacquer", "#26323a"), mat("LacquerLight", "#3e4f59"), mat("Steel", "#b4bcc5"), mat("Gold", "#d3a347"), mat("Key", "#f3ead4"), mat("Ink", "#1b1618"), mat("Paper", "#f4ead0"), mat("Ribbon", "#b03030"), mat("Eye", "#fff7e6"), mat("Pupil", "#2a0f0f"), mat("Leg", "#59646e"))
L = 0.3; W, D = 0.86, 0.68
# 몸: 옆모습을 민 덩어리(앞이 낮고 뒤가 높음)
pr = [(-0.36, 0.0), (-0.38, 0.06), (-0.34, 0.12), (-0.12, 0.2), (-0.07, 0.42), (0.02, 0.48), (0.27, 0.48), (0.32, 0.4), (0.32, 0.0)]
bm = plate(pr, W); bevel_all(bm, 0.03, 3); bm.transform(R('Z', -HALF)); 
for v in bm.verts: v.co.y = v.co.y
xs = [v.co.y for v in bm.verts]
bm.transform(Matrix.Scale(-1, 4, (0, 1, 0))) if sum(1 for v in bm.verts if v.co.z > 0.4 and v.co.y < 0) > sum(1 for v in bm.verts if v.co.z > 0.4 and v.co.y > 0) else None
add(bm, BLK, T(0, 0, L), ang=40)
add(bevel_all(cube(W + 0.04, D + 0.06, 0.05), 0.02, 2), BLK_L, T(0, -0.03, L + 0.02))
for s in (-1, 1): add(tube([Vector((s * (W / 2 + 0.004), -0.33, L + 0.12)), Vector((s * (W / 2 + 0.004), -0.12, L + 0.21)), Vector((s * (W / 2 + 0.004), -0.07, L + 0.41)), Vector((s * (W / 2 + 0.004), 0.26, L + 0.45))], 0.011, 6), GOLD, ang=80); add(cyl(0.1, 0.1, 0.05, 24), STEEL, T(s * 0.26, 0.06, L + 0.475)); add(cyl(0.045, 0.045, 0.062, 16), RED, T(s * 0.26, 0.06, L + 0.475)); add(ring(0.095, 0.014, 24, 6), GOLD, T(s * 0.26, 0.06, L + 0.52))
# 활자 바구니 + 눈
add(cyl(0.16, 0.13, 0.04, 28), INK, T(0, -0.105, L + 0.3) @ R('X', HALF - 0.25))
for i in range(11): a = math.pi * (0.12 + 0.76 * i / 10); rod((math.cos(a) * 0.05, -0.135, L + 0.235), (math.cos(a) * 0.15, -0.135, L + 0.235 + math.sin(a) * 0.155), 0.007, STEEL, seg=5)
for s in (-1, 1): eye(s * 0.27, -0.13, L + 0.325, 0.09, EYE, PUP, look=(-s * 0.15, -0.2), ring=GOLD, lid=BLK_L, mood=0.4)
# 글쇠: 세 줄(이빨 노릇)
for r in range(3):
    n = 9 - r % 2; y = -0.16 - r * 0.085; z = L + 0.245 - r * 0.045
    for c in range(n):
        x = (c - (n - 1) / 2) * 0.084; rod((x, y + 0.02, z - 0.08), (x, y, z), 0.008, STEEL, "Keys", 5); add(cyl(0.034, 0.034, 0.02, 14), KEY if (r * 5 + c) % 11 else RED, T(x, y, z) @ R('X', 0.25), "Keys", ang=50); add(ring(0.034, 0.006, 16, 5), GOLD, T(x, y - 0.004, z + 0.019) @ R('X', 0.25), "Keys")
add(bevel_all(cube(0.44, 0.045, 0.022), 0.01, 2), KEY, T(0, -0.41, L + 0.13) @ R('X', 0.2), "Keys")
# 캐리지 + 종이
CZ = L + 0.58; add(cyl(0.068, 0.068, 0.92, 22), INK, T(-0.46, 0.13, CZ) @ R('Y', HALF), "Carr"); add(bevel_all(cube(0.96, 0.17, 0.05), 0.015, 2), STEEL, T(0, 0.17, CZ - 0.075), "Carr")
for s in (-1, 1): add(cyl(0.08, 0.08, 0.05, 20), GOLD, T(s * 0.46, 0.13, CZ) @ R('Y', s * HALF), "Carr"); add(cyl(0.052, 0.058, 0.05, 14), BLK_L, T(s * 0.51, 0.13, CZ) @ R('Y', s * HALF), "Carr")
rod((-0.47, 0.1, CZ + 0.02), (-0.56, -0.06, CZ + 0.13), 0.013, STEEL, "Lever"); add(sphere(0.03, 12, 8), RED, T(-0.565, -0.07, CZ + 0.14), "Lever", ang=80)
def sheet(w, P, bone):
    bm = new(); pv = None
    for i, p in enumerate(P):
        a, b = P[max(0, i - 1)], P[min(len(P) - 1, i + 1)]; t = (b - a).normalized(); nr = Vector((0, t.z, -t.y)) * 0.006; q = [bm.verts.new(p + Vector((sx * w / 2, 0, 0)) + nr * k) for sx, k in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        if pv: [bm.faces.new((pv[k], pv[(k + 1) % 4], q[(k + 1) % 4], q[k])) for k in range(4)]
        else: bm.faces.new(q[::-1])
        pv = q
    bm.faces.new(pv); return bm
PP = catmull([Vector((0, 0.09, CZ + 0.03)), Vector((0, 0.12, CZ + 0.16)), Vector((0, 0.2, CZ + 0.32)), Vector((0, 0.27, CZ + 0.46)), Vector((0, 0.24, CZ + 0.62)), Vector((0, 0.1, CZ + 0.7))], 5)
def pw(co): t = max(0, min(1, (co.z - CZ - 0.2) / 0.25)); return {"Paper1": 1 - t, "Paper2": t}
add(sheet(0.56, PP, None), PAPER, Matrix(), pw, ang=60)
for i in range(3, 20, 2):   # 찍힌 글자 줄
    p, q2 = PP[i], PP[i + 1]; t = (q2 - p).normalized(); nr = Vector((0, -t.z, t.y)); w = 0.4 * (0.55 + 0.45 * abs(math.sin(i * 1.7))); m = Matrix.Translation(p + nr * 0.008 + Vector((-(0.42 - w) / 2, 0, 0))) @ R('X', math.atan2(t.z, t.y) - HALF); add(cube(w, 0.006, 0.014), RED if i == 9 else INK, m, pw)
# 거미 다리 여섯
for i, (s, y) in enumerate([(s, y) for y in (-0.26, 0.0, 0.26) for s in (-1, 1)]):
    b = "LegA" if (i + i // 2) % 2 == 0 else "LegB"; ky = y * 1.5; P = [Vector((s * 0.36, y, L + 0.04)), Vector((s * 0.55, y * 1.25, L + 0.17)), Vector((s * 0.64, ky, 0.03))]
    rod(P[0], P[1], 0.026, LEG, b); rod(P[1], P[2], 0.02, LEG, b); add(sphere(0.036, 12, 8), GOLD, T(*P[1]), b, ang=80); add(cyl(0.034, 0.034, 0.02, 14), KEY, T(P[2].x, P[2].y, 0.0), b, ang=50)
rig({"Root": (0, 0, 0), "Body": (0, 0, L), "Carr": (0, 0.13, CZ), "Paper1": (0, 0.1, CZ + 0.02), "Paper2": (0, 0.2, CZ + 0.3), "Keys": (0, -0.1, L + 0.2), "LegA": (0, 0, L), "LegB": (0, 0, L), "Lever": (-0.47, 0.1, CZ)}, {"Body": "Root", "Carr": "Body", "Paper1": "Carr", "Paper2": "Paper1", "Keys": "Body", "LegA": "Root", "LegB": "Root", "Lever": "Carr"})
def clack(f0, f1, st=2, a=0.045): return [(f, {"rot": (a if ((f - f0) // st) % 2 else 0, 0, 0)}) for f in range(f0, f1 + 1, st)] + [(f1 + 1, {})]
carr = lambda n, ks: {"Carr": [(f, {"loc": (x, 0, 0)}) for f, x in ks]}
clip("Idle", 60, merge(carr(60, [(0, 0.1), (6, 0.07), (12, 0.04), (18, 0.01), (24, -0.03), (30, -0.07), (36, -0.11), (42, -0.15), (48, -0.15), (53, 0.1), (60, 0.1)]), {"Keys": clack(2, 42, 3), "Lever": [(46, {}), (49, {"rot": (0, -0.7, 0)}), (54, {}), (60, {})], "Paper1": pend(60, 0.05, 1, 6, axis=0), "Paper2": pend(60, 0.1, 1, 6, 0.0, axis=0), "Body": [(15, {"loc": (0, -0.015, 0)}), (30, {}), (45, {"loc": (0, -0.015, 0)})]}))
# Attack: 캐리지를 끝까지 밀었다가 쾅 되돌리며 옆구리 치기
clip("Attack", 26, merge({"Carr": [(8, {"loc": (-0.4, 0, 0)}), (12, {"loc": (0.5, 0.02, 0.3)}), (16, {"loc": (0.44, 0, 0.26)}), (26, {})], "Lever": [(8, {"rot": (0, -0.8, 0)}), (12, {}), (26, {})], "Body": [(8, {"rot": (-0.1, 0.5, 0)}), (12, {"rot": (0.16, -0.4, 0), "loc": (0, 0, 0.18)}), (16, {"rot": (0.1, -0.35, 0), "loc": (0, 0, 0.16)}), (26, {})], "Paper1": [(12, {"rot": (-0.3, 0, -0.4)}), (26, {})]}))
# Attack2: 앞다리를 들고 글쇠로 연달아 두드림
clip("Attack2", 30, {"Root": [(7, {"loc": pivot(-0.5, 0.4), "rot": (-0.5, 0, 0)}), (11, {"loc": (0, 0, 0.2), "rot": (0.12, 0, 0)}), (14, {"loc": (0, 0.05, 0.2), "rot": (-0.12, 0, 0)}), (17, {"loc": (0, 0, 0.24), "rot": (0.12, 0, 0)}), (20, {"loc": (0, 0.05, 0.2), "rot": (-0.1, 0, 0)}), (23, {"loc": (0, 0, 0.2), "rot": (0.1, 0, 0)}), (30, {})], "Keys": clack(7, 25, 2, 0.12), "Paper1": [(7, {"rot": (0.4, 0, 0)}), (12, {"rot": (-0.4, 0, 0)}), (30, {})], "Paper2": [(7, {"rot": (0.4, 0, 0)}), (12, {"rot": (-0.5, 0, 0)}), (30, {})]})
walk = {"LegA": [(4, {"loc": (0, 0.08, 0.1)}), (8, {}), (12, {"loc": (0, 0, -0.1)}), (16, {})], "LegB": [(4, {"loc": (0, 0, -0.1)}), (8, {}), (12, {"loc": (0, 0.08, 0.1)}), (16, {})], "Body": [(4, {"loc": (0, 0.03, 0), "rot": (0.05, 0, 0.03)}), (8, {}), (12, {"loc": (0, 0.03, 0), "rot": (0.05, 0, -0.03)}), (16, {})], "Paper2": [(4, {"rot": (0.25, 0, 0)}), (12, {"rot": (-0.1, 0, 0)})], "Keys": clack(0, 14, 2)}
clip("Run", 16, walk)
basics(0.4, only=["Hit", "Block", "Dodge", "Death"], death={"Body": [(6, {"loc": (0, 0.08, 0), "rot": (-0.1, 0, 0.12)}), (14, {"loc": (0, -0.24, 0), "rot": (0.06, 0, -0.1)}), (18, {"loc": (0, -0.2, 0)}), (22, {"loc": (0, -0.25, 0), "rot": (0.04, 0, -0.06)}), (40, {"loc": (0, -0.25, 0), "rot": (0.04, 0, -0.06)})], "LegA": [(14, {"scl": (1.25, 0.6, 1.2), "loc": (0, -0.1, 0)}), (40, {"scl": (1.25, 0.6, 1.2), "loc": (0, -0.1, 0)})], "LegB": [(14, {"scl": (1.3, 0.5, 1.25), "loc": (0, -0.13, 0)}), (40, {"scl": (1.3, 0.5, 1.25), "loc": (0, -0.13, 0)})], "Carr": [(16, {"loc": (0.3, 0, 0)}), (24, {"loc": (0.42, -0.06, 0), "rot": (0, 0, -0.18)}), (40, {"loc": (0.42, -0.06, 0), "rot": (0, 0, -0.18)})], "Paper1": [(20, {"rot": (0.6, 0, 0)}), (30, {"rot": (1.3, 0, 0)}), (40, {"rot": (1.3, 0, 0)})], "Paper2": [(20, {"rot": (0.5, 0, 0)}), (30, {"rot": (0.7, 0, 0)}), (40, {"rot": (0.7, 0, 0)})], "Keys": clack(2, 12, 2, 0.1)},
       extra={"Hit": {"Carr": [(3, {"loc": (0.25, 0, -0.03)}), (8, {"loc": (-0.1, 0, 0)}), (15, {})], "Paper2": [(3, {"rot": (-0.6, 0, 0)}), (9, {"rot": (0.3, 0, 0)}), (15, {})], "Keys": clack(2, 13, 2, 0.08)}, "Block": {"Paper1": [(4, {"rot": (0.8, 0, 0)}), (11, {"rot": (0.8, 0, 0)})], "Paper2": [(4, {"rot": (0.9, 0, 0)}), (11, {"rot": (0.9, 0, 0)})]}})
finish(OUT)
