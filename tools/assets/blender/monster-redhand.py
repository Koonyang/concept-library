# 보스 전용 「반항을 꺾는 붉은 손」(강도죄의 대서고, 2026-12-28) → assets/models/monsters/redhand.glb
# 펼쳐진 대서에서 솟은 거대한 붉은 손. 손바닥에 외눈, 손목에 끊어진 족쇄, 족쇄 사슬 끝에 칼 쥔 손(왼쪽)과 주머니 쥔 손(오른쪽).
# 뼈: Root > Arm > Wrist > Palm > 손가락 A/B/C ×4 · 엄지 A/B · Lid ,  Root > HandL, HandR
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit import *
FN = ["I", "M", "N", "P"]; FB = [f + s for f in FN for s in "ABC"]
OUT = out_path(); begin(["Root", "Arm", "Wrist", "Palm", *FB, "TA", "TB", "Lid", "HandL", "HandR"])
SKIN, SKIN_D, SKIN_L, TIP, NAIL = mat("Skin", "#d42a34"), mat("SkinDark", "#a01a28"), mat("SkinLight", "#ea5a50"), mat("Tip", "#5c101d"), mat("Nail", "#1a0c12")
IRON, IRON_D, IRON_L, GOLD, STEEL = mat("Iron", "#4a4c58"), mat("IronDark", "#2a2b34"), mat("IronLight", "#7d8090"), mat("Gold", "#d9a441"), mat("Steel", "#d3dbe4")
EYE, IRIS, PUP = mat("Eye", "#fff3dc"), glow("Iris", "#ffb52e", 0.7), mat("Pupil", "#1c0a10")
LEA, LEA_D, PAGE, PAGE_D, SACK, WOOD = mat("Leather", "#3a1a22"), mat("LeatherDark", "#241016"), mat("Page", "#eadcbc"), mat("PageDark", "#c0a77c"), mat("Sack", "#8a5a34"), mat("Wood", "#4a2c1e")
tome(1.36, 0.94, LEA, LEA_D, PAGE, PAGE_D, GOLD)

def fk(base, lens, angs, side):
    """손가락 관절 위치: angs = 세로에서 앞으로 숙인 누적 각, side = 옆 벌어짐"""
    P = [Vector(base)]
    for l, a in zip(lens, angs): P.append(P[-1] + Vector((math.sin(side) * math.cos(a), -math.sin(a), math.cos(side) * math.cos(a))) * l)
    return P
# ---------- 큰 손 ----------
Zw, Zp = 0.74, 1.3
F4 = {"I": fk((0.235, -0.01, Zp - 0.03), (0.25, 0.2, 0.15), (-0.06, 0.26, 0.72), 0.3), "M": fk((0.08, 0.0, Zp + 0.01), (0.29, 0.23, 0.16), (-0.12, 0.16, 0.6), 0.09),
      "N": fk((-0.08, 0.0, Zp), (0.27, 0.21, 0.15), (-0.02, 0.36, 0.85), -0.12), "P": fk((-0.225, -0.01, Zp - 0.05), (0.21, 0.16, 0.13), (0.08, 0.52, 1.05), -0.33)}
TH = [Vector((0.24, -0.05, Zw + 0.18)), Vector((0.47, -0.15, Zw + 0.35)), Vector((0.55, -0.27, Zw + 0.55))]
RF = {"I": 0.083, "M": 0.088, "N": 0.083, "P": 0.072}
def finger(P, r):   # 마디가 볼록한 손가락
    out = []
    for i in range(len(P) - 1):
        out += [tube([P[i].lerp(P[i + 1], t / 4) for t in range(5)], r * (1 - 0.1 * i), 12, lambda t: 1.04 - 0.2 * math.sin(math.pi * t)), ]
    for i, p in enumerate(P): s = sphere(r * (1.12 - 0.12 * i), 14, 10); s.transform(Matrix.Translation(p)); out.append(s)
    return out
def ell(x, y, z, a, b, c): s = sphere(1, 18, 12); s.transform(T(x, y, z) @ Matrix.Diagonal((a, b, c, 1))); return s
palm = bevel_all(cube(0.57, 0.23, 0.54), 0.09, 4); palm.transform(T(0.0, 0.015, (Zw + Zp) / 2 + 0.03))
fore = tube([Vector((0, 0.03, z)) for z in (0.06, 0.2, 0.36, 0.52, 0.66, 0.8)], 1, 20, lambda t: 0.225 - 0.03 * t + 0.035 * math.sin(math.pi * min(1, t * 1.3)) - (0.03 if t > 0.75 else 0))
parts = [palm, fore, ell(0.2, -0.05, Zw + 0.17, 0.15, 0.14, 0.2), ell(-0.2, -0.04, Zw + 0.2, 0.11, 0.12, 0.22), ell(0, -0.04, Zp - 0.07, 0.29, 0.13, 0.09)]
for k, P in F4.items(): parts += finger(P, RF[k])
parts += finger(TH, 0.098)
for x in (-0.13, -0.045, 0.045, 0.13): parts.append(tube([Vector((x * 0.6, 0.125, Zw)), Vector((x, 0.145, Zw + 0.3)), Vector((x * 1.75, 0.12, Zp))], 0.024, 8))   # 손등 힘줄
flesh = organic(parts, 0.02, 5, 6500)
SEG = {"Arm": ((0, 0.03, 0.0), (0, 0.03, 0.42)), "Wrist": ((0, 0.03, 0.46), (0, 0.03, Zw)), "Palm": ((0, 0, Zw + 0.1), (0, 0, Zp - 0.08))}
for k, P in F4.items(): SEG.update({k + s: (P[i], P[i + 1]) for i, s in enumerate("ABC")})
SEG.update({"TA": (TH[0], TH[1]), "TB": (TH[1], TH[2])}); base_w = near(SEG)
def w_big(co):   # 손바닥 안쪽은 손바닥 뼈가 꽉 잡는다(눈 둘레가 울지 않게)
    if Zw + 0.06 < co.z < Zp - 0.1 and abs(co.x) < 0.24: return {"Palm": 1.0}
    return base_w(co)
def pick(c):
    for k, P in F4.items():
        if (c - P[3]).length < 0.125: return TIP
        if (c - P[2]).length < 0.1: return SKIN_D
    if (c - TH[2]).length < 0.13: return TIP
    if c.y > 0.09 and c.z > Zw: return SKIN_D
    if c.z < 0.3: return SKIN_D
    return SKIN
paint(flesh, pick, weight=w_big)
def claw(P, r, bone):
    d = (P[-1] - P[-2]).normalized(); a = P[-1] + d * r * 0.35; b = a + d * r * 1.25 + Vector((0, -0.015, -0.03)); c = a + d * r * 2.0 + Vector((0, -0.01, -0.085)); add(tube([a, b, c], r * 0.72, 8, lambda t: 1 - 0.93 * t), NAIL, Matrix(), bone, ang=70)
for k, P in F4.items(): claw(P, RF[k], k + "C")
claw(TH, 0.09, "TB")
# 손금·흉터(손바닥 앞면)
def on_palm(pts, r, mi): add(tube(catmull([Vector((x, y, z)) for x, y, z in pts], 5), r, 6, lambda t: 0.35 + 0.65 * math.sin(math.pi * min(0.97, max(0.03, t)))), mi, Matrix(), "Palm", ang=80)
on_palm([(0.1, -0.165, 0.83), (0.075, -0.17, 0.9), (0.15, -0.165, 0.98)], 0.012, TIP); on_palm([(-0.22, -0.125, 1.19), (-0.08, -0.15, 1.225), (0.1, -0.15, 1.215), (0.2, -0.13, 1.235)], 0.012, TIP)
# 손바닥 외눈
EY, EZ, ER = -0.1, 1.045, 0.135
sock = ring(ER * 1.12, 0.035, 28, 10); sock.transform(Matrix.Diagonal((1.18, 0.92, 1, 1))); add(sock, SKIN_D, F(0, EY - 0.02, EZ), "Palm", ang=85)
for mi, r, dy in ((EYE, ER, 0.0), (IRIS, ER * 0.6, 0.052), (PUP, ER * 0.36, 0.071)):
    q = dome(r, 0.5, 26, 12)
    if mi == PUP: q.transform(Matrix.Diagonal((0.42, 1.25, 1, 1)))
    elif mi == EYE: q.transform(Matrix.Diagonal((1.15, 0.9, 1, 1)))
    add(q, mi, F(0, EY - dy, EZ), "Palm", ang=85)
add(sphere(0.02, 8, 6), EYE, T(-0.045, EY - 0.122, EZ + 0.045), "Palm", ang=85)
lid = sphere(1, 26, 14); bmesh.ops.bisect_plane(lid, geom=lid.verts[:] + lid.edges[:] + lid.faces[:], plane_co=(0, 0, 0), plane_no=(0, 0, 1), clear_inner=True); lid.transform(Matrix.Diagonal((ER * 1.24, 0.118, ER * 1.02, 1)))
add(lid, SKIN_D, T(0, EY - 0.012, EZ + 0.005) @ R('X', -0.75), "Lid", ang=85)
for s in (-1, 1): add(tube([Vector((s * 0.02, EY - 0.09, EZ + 0.105)), Vector((s * 0.1, EY - 0.085, EZ + 0.15)), Vector((s * 0.19, EY - 0.045, EZ + 0.17))], 0.03, 8, lambda t: 1 - 0.5 * t), TIP, Matrix(), "Palm", ang=80)   # 찌푸린 눈썹 살
# 족쇄
def cuff(z, R_, h, bone, M=Matrix()):
    add(lathe([(R_ - 0.03, -h / 2), (R_ + 0.02, -h / 2), (R_ + 0.032, -h / 2 + 0.02), (R_ + 0.032, h / 2 - 0.02), (R_ + 0.02, h / 2), (R_ - 0.03, h / 2)], 24, cap=False), IRON, M @ T(0, 0.03, z), bone, ang=30)
    for e in (-1, 1): add(ring(R_ + 0.03, 0.014, 24, 6), IRON_L, M @ T(0, 0.03, z + e * h * 0.42), bone, ang=70)
cuff(0.6, 0.225, 0.15, "Wrist")
for i in range(8): a = TAU * i / 8; add(dome(0.02, 0.8, 8, 5), GOLD, T(math.cos(a) * 0.257, 0.03 + math.sin(a) * 0.257, 0.6) @ R('Z', a) @ R('Y', HALF), "Wrist")
add(bevel_all(cube(0.17, 0.06, 0.19), 0.016, 2), IRON_D, T(0, -0.245, 0.59), "Wrist"); add(cyl(0.024, 0.024, 0.02, 12), GOLD, F(0, -0.273, 0.615), "Wrist"); add(cube(0.02, 0.02, 0.055), GOLD, T(0, -0.279, 0.583), "Wrist")
for s in (-1, 1): add(ring(0.05, 0.017, 14, 6), IRON_L, T(s * 0.285, 0.0, 0.6) @ R('X', HALF), "Wrist", ang=70)
# ---------- 사슬 끝 작은 손 둘(이미 쥔 모양) ----------
def small(s, bone, C):
    """주먹: 손등이 바깥, 손가락이 앞에서 물건 자루(z 축)를 감싼다"""
    k = [bevel_all(cube(0.2, 0.13, 0.22), 0.05, 3)]; k[0].transform(T(0, 0.05, 0)); wr = tube([Vector((0, 0.09, -0.06)), Vector((0, 0.17, -0.13)), Vector((0, 0.24, -0.19))], 0.072, 12); k.append(wr)
    for i in range(4):
        z = 0.083 - i * 0.055; k.append(tube(catmull([Vector((s * 0.09, 0.05, z)), Vector((s * 0.115, -0.03, z)), Vector((s * 0.05, -0.095, z)), Vector((-s * 0.05, -0.085, z)), Vector((-s * 0.07, -0.04, z))], 4), 0.032 - 0.002 * i, 10))
    k.append(tube(catmull([Vector((-s * 0.08, 0.04, 0.02)), Vector((-s * 0.12, -0.04, 0.05)), Vector((-s * 0.05, -0.11, 0.09)), Vector((s * 0.02, -0.12, 0.09))], 4), 0.034, 10))
    paint(organic(k, 0.011, 3, 1500), lambda c: SKIN_D if c.y > C.y + 0.09 else SKIN_L if c.y < C.y - 0.085 else SKIN, Matrix.Translation(C), bone)
    M = Matrix.Translation(C + Vector((0, 0.21, -0.165))) @ R('X', 0.9); add(lathe([(0.06, -0.035), (0.1, -0.035), (0.1, 0.035), (0.06, 0.035)], 16, cap=False), IRON, M, bone, ang=30)
CL, CR = Vector((-0.72, -0.2, 0.86)), Vector((0.78, -0.2, 0.74)); small(-1, "HandL", CL); small(1, "HandR", CR)
K = Matrix.Translation(CL) @ R('X', 0.35)   # 칼
add(cyl(0.026, 0.03, 0.3, 10), WOOD, K @ T(0, -0.03, -0.17), "HandL"); add(sphere(0.036, 10, 8), GOLD, K @ T(0, -0.03, -0.18), "HandL"); add(bevel_all(cube(0.05, 0.17, 0.035), 0.012, 2), GOLD, K @ T(0, -0.03, 0.15), "HandL")
bl = plate([(-0.045, 0), (0.05, 0), (0.062, 0.2), (0.045, 0.36), (-0.03, 0.5), (-0.045, 0.3)], 0.022); add(bl, STEEL, K @ T(0, -0.03, 0.16) @ R('Z', HALF), "HandL", ang=20)
add(plate([(0.02, 0.36), (0.045, 0.362), (-0.03, 0.502), (-0.034, 0.42)], 0.026), SKIN, K @ T(0, -0.03, 0.16) @ R('Z', HALF), "HandL", ang=20)
Q = Matrix.Translation(CR + Vector((0, -0.03, -0.12)))   # 돈주머니
sk = lathe([(0.012, -0.3), (0.1, -0.29), (0.155, -0.22), (0.16, -0.15), (0.115, -0.06), (0.05, -0.005), (0.045, 0.03)], 18); add(sk, SACK, Q, "HandR", ang=70); add(ring(0.052, 0.014, 16, 6), GOLD, Q @ T(0, 0, 0.0), "HandR", ang=70)
add(lathe([(0.04, 0.2), (0.075, 0.27), (0.1, 0.29), (0.05, 0.25)], 10), SACK, Q, "HandR", ang=40)
add(cyl(0.05, 0.05, 0.012, 18), GOLD, Q @ F(0.0, -0.155, -0.18), "HandR")
for x, y, a in ((0.5, -0.33, 0.1), (0.57, -0.26, -0.2), (0.44, -0.27, 0.25)): add(cyl(0.045, 0.045, 0.014, 16), GOLD, T(x, y, 0.175) @ R('X', a), "Root")   # 흘린 금화
for s, C, b in ((-1, CL, "HandL"), (1, CR, "HandR")):
    a, e = Vector((s * 0.32, 0.0, 0.6)), C + Vector((0, 0.25, -0.2)); m = a.lerp(e, 0.5) + Vector((0, 0.05, -0.2)); chain(catmull([a, m, e], 4), 0.034, IRON_L, lambda t, b=b: {"Wrist": 1 - t, b: t})
chain([Vector((0.03, -0.29, 0.5)), Vector((0.035, -0.31, 0.43)), Vector((0.02, -0.33, 0.36)), Vector((0.04, -0.34, 0.29))], 0.032, IRON_L, "Wrist")   # 끊어진 사슬

# ---------- 뼈·동작 ----------
H = {"Root": (0, 0, 0), "Arm": (0, 0.03, 0.12), "Wrist": (0, 0.03, 0.46), "Palm": (0, 0.02, Zw + 0.04), "TA": TH[0], "TB": TH[1], "Lid": (0, EY - 0.012, EZ + 0.005), "HandL": CL, "HandR": CR}; PA = {"Arm": "Root", "Wrist": "Arm", "Palm": "Wrist", "TA": "Palm", "TB": "TA", "Lid": "Palm", "HandL": "Root", "HandR": "Root"}
for k, P in F4.items():
    for i, s in enumerate("ABC"): H[k + s] = P[i]; PA[k + s] = k + "ABC"[i - 1] if i else "Palm"
rig(H, PA)
SPL = {"I": -0.16, "M": -0.04, "N": 0.06, "P": 0.18}
def grip(ks, lag=1):
    """[(프레임, 쥠)] : 1 = 꽉 쥠, 0 = 쉼, -1 = 활짝. 손가락마다 lag 프레임씩 늦게(검지 → 새끼)"""
    out = {}; end = ks[-1][0]
    for j, k in enumerate(FN):
        for i, s in enumerate("ABC"):
            amp = ((1.4, 1.25, 0.95), (0.4, 0.45, 0.5))
            out[k + s] = [(f if f in (0, end) else min(end - 1, f + j * lag), {"rot": ((amp[0][i] if g > 0 else amp[1][i]) * g, 0, SPL[k] * -min(0, g) * (1 if i == 0 else 0))}) for f, g in ks]
    out["TA"] = [(f, {"rot": (0.45 * max(0, g), -0.75 * max(0, g) - 0.25 * min(0, g), 0.55 * max(0, g) + 0.3 * min(0, g))}) for f, g in ks]; out["TB"] = [(f, {"rot": (0.3 * g, 0, 0.7 * max(0, g))}) for f, g in ks]
    return out
lidk = lambda ks: {"Lid": [(f, {"rot": (a, 0, 0)}) for f, a in ks]}
bob = lambda n: {b: [(f, {"loc": (0, 0.045 * math.sin(TAU * f / n + p), 0), "rot": (0.08 * math.sin(TAU * f / n + p), 0, 0.06 * math.sin(TAU * f / n + p))}) for f in range(0, n + 1, n // 8)] for b, p in (("HandL", 0.4), ("HandR", 2.6))}
clip("Idle", 72, merge({"Arm": [(18, {"rot": (0.03, 0, 0.035)}), (54, {"rot": (0.03, 0, -0.035)})], "Wrist": [(24, {"rot": (0.06, 0.08, 0)}), (54, {"rot": (0.02, -0.08, 0)})], "Palm": [(30, {"rot": (0.07, 0, -0.03)}), (60, {"rot": (0, 0, 0.03)})]},
     grip([(0, 0), (22, 0.22), (40, -0.12), (56, 0.12), (72, 0)], 3), bob(72), lidk([(0, 0), (30, 0), (33, 1.15), (36, 0), (50, 0.18), (72, 0)])))
# 덮쳐 움켜쥐기: 젖히며 활짝 → 내리꽂으며 꽉 → 붙잡고 당김
clip("Attack", 30, merge({"Root": [(8, {"loc": (0, 0, -0.12)}), (13, {"loc": (0, 0.04, 0.3)}), (22, {"loc": (0, 0, 0.18)})], "Arm": [(8, {"rot": (-0.2, 0, 0)}), (13, {"rot": (0.4, 0, 0)}), (18, {"rot": (0.36, 0, 0)}), (23, {"rot": (0.1, 0, 0)})],
     "Wrist": [(8, {"rot": (-0.2, 0.15, 0)}), (13, {"rot": (0.34, 0, 0)}), (18, {"rot": (0.3, 0, 0)}), (23, {"rot": (0.1, 0, 0)})], "Palm": [(8, {"rot": (-0.16, 0, 0)}), (13, {"rot": (0.3, 0, 0), "scl": (1.08, 1.04, 1.08)}), (18, {"rot": (0.25, 0, 0)}), (24, {})],
     "HandL": [(8, {"loc": (-0.12, 0.1, -0.15)}), (14, {"loc": (0.02, 0.1, 0.2)})], "HandR": [(8, {"loc": (0.12, 0.1, -0.15)}), (14, {"loc": (-0.02, 0.1, 0.2)})]}, grip([(0, 0), (8, -1), (12, -0.7), (15, 1), (22, 0.9), (30, 0)], 0), lidk([(0, 0), (7, -0.25), (18, 0.4), (30, 0)])))
# 칼 쥔 손이 크게 긋는다, 큰 손은 가리키듯 뒤에서 몬다
clip("Attack2", 30, merge({"HandL": [(8, {"loc": (-0.18, 0.42, -0.22), "rot": (-0.9, 0.3, 0.6)}), (13, {"loc": (0.42, 0.05, 0.62), "rot": (1.35, 0.2, -0.7)}), (17, {"loc": (0.6, -0.12, 0.55), "rot": (1.7, 0.1, -1.0)}), (24, {"loc": (0.1, 0.05, 0.1), "rot": (0.3, 0, -0.1)})],
     "HandR": [(9, {"loc": (0.1, 0.12, -0.12)}), (18, {"loc": (0.06, -0.04, -0.05), "rot": (0, 0, 0.25)})], "Arm": [(8, {"rot": (-0.16, 0.25, 0.1)}), (14, {"rot": (0.24, -0.3, -0.08)}), (22, {"rot": (0.08, -0.1, 0)})], "Palm": [(8, {"rot": (-0.2, 0.1, 0)}), (14, {"rot": (0.25, -0.15, 0)})]}, grip([(0, 0), (8, -0.6), (14, 0.65), (22, 0.4), (30, 0)]), lidk([(0, 0), (8, -0.2), (14, 0.45), (30, 0)])))
basics(0.4, extra={"Run": merge({"Arm": [(0, {"rot": (0.14, 0, 0)}), (8, {"rot": (0.24, 0, 0)}), (16, {"rot": (0.14, 0, 0)})]}, {"HandL": [(4, {"loc": (0, 0.06, 0.1)}), (12, {"loc": (0, 0, -0.08)})], "HandR": [(4, {"loc": (0, 0, -0.08)}), (12, {"loc": (0, 0.06, 0.1)})]}, grip([(0, 0), (8, 0.35), (16, 0)])),
    "Hit": merge({"Wrist": [(3, {"rot": (-0.35, 0, 0.15)}), (9, {"rot": (0.08, 0, -0.05)})], "Palm": [(3, {"rot": (-0.3, 0.2, 0)}), (9, {"rot": (0.05, 0, 0)})], "HandL": [(4, {"loc": (-0.1, 0.05, -0.12)})], "HandR": [(4, {"loc": (0.1, 0.05, -0.12)})]}, grip([(0, 0), (3, -1), (9, 0.3), (15, 0)], 0), lidk([(0, 0), (3, 1.3), (10, 0.7), (15, 0)])),
    "Block": merge({"Palm": [(4, {"rot": (0.12, 0, 0)}), (11, {"rot": (0.12, 0, 0)})], "HandL": [(4, {"loc": (0.38, 0.06, 0.3), "rot": (0, 0, -0.7)}), (11, {"loc": (0.38, 0.06, 0.3), "rot": (0, 0, -0.7)})], "HandR": [(4, {"loc": (-0.4, 0.1, 0.3), "rot": (0, 0, 0.5)}), (11, {"loc": (-0.4, 0.1, 0.3), "rot": (0, 0, 0.5)})]}, grip([(0, 0), (4, 1), (11, 1), (15, 0)], 0), lidk([(0, 0), (4, 0.6), (11, 0.6), (15, 0)])),
    "Dodge": grip([(0, 0), (5, 0.5), (15, 0)])},
  death=merge({"Arm": [(6, {"rot": (-0.25, 0, 0)}), (14, {"rot": (-0.12, 0, 0.15)}), (26, {"rot": (0.5, 0.1, 0.55)}), (40, {"rot": (0.55, 0.1, 0.6)})], "Wrist": [(6, {"rot": (-0.2, 0, 0)}), (14, {"rot": (0, 0, 0.1)}), (26, {"rot": (0.6, 0, 0.45)}), (29, {"rot": (0.52, 0, 0.4)}), (32, {"rot": (0.62, 0, 0.45)}), (40, {"rot": (0.62, 0, 0.45)})], "Palm": [(6, {"rot": (-0.3, 0, 0)}), (26, {"rot": (0.35, 0, 0.2)}), (40, {"rot": (0.35, 0, 0.2)})],
    "HandL": [(8, {"loc": (-0.05, 0.12, 0)}), (18, {"loc": (-0.08, -0.72, 0.05), "rot": (1.35, 0.2, 0.2)}), (40, {"loc": (-0.08, -0.72, 0.05), "rot": (1.4, 0.2, 0.2)})], "HandR": [(10, {"loc": (0.05, 0.1, 0)}), (21, {"loc": (0.06, -0.3, 0.02), "rot": (0.1, 0, -0.25)}), (40, {"loc": (0.06, -0.3, 0.02), "rot": (0.1, 0, -0.25)})]},
    grip([(0, 0), (6, -1), (13, -0.8), (26, 0.5), (40, 0.3)]), lidk([(0, 0), (6, -0.3), (18, 0.5), (28, 1.35), (40, 1.4)])))
finish(OUT)
