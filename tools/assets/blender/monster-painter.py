# 보스 전용 「여섯 손가락의 초상화가」(생성형 AI의 대서고, 2027-01-01) → assets/models/monsters/painter.glb
# 펼친 대서에서 자라난 화가(畫架) 몸. 캔버스에 반쯤 그린 웃는 얼굴(왼쪽은 완성, 오른쪽은 아직 잡음 칸), 손가락 여섯인 흰 장갑 두 손(붓·팔레트),
# 베레모, 입에서 흘러나오는 토큰 띠(LLM), 틀에 핀으로 꽂은 주문서(프롬프트).
# 뼈: Root > Body > Canvas > EyeL·EyeR·Jaw·Hat·Strip, ArmL1 > ArmL2 > HandL, ArmR1 > ArmR2 > HandR
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import random
from bosskit import *
OUT = out_path(); begin(["Root", "Body", "Canvas", "LidL", "LidR", "Hat", "Strip", "ArmL1", "ArmL2", "HandL", "ArmR1", "ArmR2", "HandR"])
WOOD, WOOD_D, GOLD, GOLD_D = mat("Wood", "#7a4a2c"), mat("WoodDark", "#4e2c1c"), mat("Gold", "#d8a242"), mat("GoldDark", "#9c6a26")
CAN, SKIN, SKIN_D, BLUSH, LIP, INK = mat("Canvas", "#efe2c6"), mat("Skin", "#f0b98e"), mat("SkinDark", "#cf8a63"), mat("Blush", "#e0705e"), mat("Lip", "#a82638"), mat("Ink", "#1d1526")
WHITE, GLOVE, GLOVE_D, CLOTH, CLOTH_D = mat("White", "#fff6e4"), mat("Glove", "#f4ece0"), mat("GloveDark", "#c9b8a6"), mat("Cloth", "#a3263a"), mat("ClothDark", "#64162a")
LEA, LEA_D, PAGE, PAGE_D, STEEL = mat("Leather", "#3a1624"), mat("LeatherDark", "#220c16"), mat("Page", "#eadcbc"), mat("PageDark", "#c0a77c"), mat("Steel", "#c8ccd6")
IRIS = glow("Iris", "#3fc0c8", 0.5); N1, N2, N3, N4 = mat("Noise1", "#5c6a8c"), mat("Noise2", "#c9a0b8"), mat("Noise3", "#2e3350"), mat("Noise4", "#8fd0c8")
tome(1.34, 0.94, LEA, LEA_D, PAGE, PAGE_D, GOLD, torn=8, hole=0.32)
# ---------- 화가 다리·기둥 ----------
legw = blend("Root", "Body", 0.15, 0.45)
for s in (-1, 1):
    rod((s * 0.36, -0.14, 0.16), (s * 0.13, 0.05, 1.0), 0.036, WOOD, legw, 8); add(sphere(0.052, 10, 8), GOLD, T(s * 0.36, -0.14, 0.18), "Root", ang=80)
rod((0, 0.38, 0.16), (0, 0.08, 1.0), 0.036, WOOD_D, legw, 8); rod((-0.28, -0.07, 0.42), (0.28, -0.07, 0.42), 0.026, WOOD_D, "Body", 8)
# ---------- 액자와 캔버스(가운데 z=1.13) ----------
CZ, W, H_ = 1.14, 0.72, 0.86
add(bevel_all(cube(W, 0.05, H_), 0.01, 1), CAN, T(0, 0, CZ), "Canvas")
for s in (-1, 1):
    add(bevel_all(cube(0.085, 0.12, H_ + 0.15), 0.028, 3), GOLD, T(s * (W / 2 + 0.02), 0, CZ), "Canvas"); add(bevel_all(cube(W + 0.15, 0.12, 0.085), 0.028, 3), GOLD, T(0, 0, CZ + s * (H_ / 2 + 0.02)), "Canvas")
    add(cube(0.03, 0.02, H_ - 0.02), GOLD_D, T(s * (W / 2 - 0.022), -0.045, CZ), "Canvas")
    for t in (-1, 1):   # 모서리 소용돌이 장식
        c = T(s * (W / 2 + 0.03), -0.05, CZ + t * (H_ / 2 + 0.03)); add(ring(0.062, 0.02, 18, 7), GOLD_D, c @ R('X', HALF), "Canvas", ang=80); add(sphere(0.036, 10, 8), GOLD, c, "Canvas", ang=80)
add(bevel_all(cube(W + 0.24, 0.16, 0.055), 0.016, 2), WOOD, T(0, -0.05, CZ - H_ / 2 - 0.075), "Canvas")   # 물감 턱
# ---------- 그린 얼굴: 왼쪽(-x)은 완성, 오른쪽은 잡음 ----------
FY = -0.03
def half_oval(rx, rz, cz, x1, n=26):   # x<=x1 쪽만 남긴 타원
    return [(max(-9, min(x1, math.cos(TAU * i / n) * rx)), cz + math.sin(TAU * i / n) * rz) for i in range(n)]
def flat(pts, th, mi, y): add(plate(pts, th), mi, T(0, y, 0), "Canvas", ang=25)
flat([(-0.31, CZ - 0.38), (-0.3, CZ - 0.24), (-0.16, CZ - 0.17), (0.12, CZ - 0.17), (0.12, CZ - 0.38)], 0.02, CLOTH, FY)   # 옷깃
flat([(-0.1, CZ - 0.33), (-0.1, CZ - 0.1), (0.09, CZ - 0.1), (0.09, CZ - 0.33)], 0.028, SKIN_D, FY - 0.003)   # 목
oval = [(math.cos(TAU * i / 30) * 0.225, CZ + 0.06 + math.sin(TAU * i / 30) * 0.275) for i in range(30)]
flat([(min(0.07, x), z) for x, z in oval if x < 0.12], 0.05, SKIN, FY - 0.008)
flat([(-0.25, CZ + 0.02), (-0.26, CZ + 0.24), (-0.16, CZ + 0.37), (0.07, CZ + 0.38), (0.07, CZ + 0.27), (-0.1, CZ + 0.26), (-0.19, CZ + 0.14), (-0.2, CZ + 0.02)], 0.075, INK, FY - 0.01)   # 머리카락
add(dome(0.045, 0.2, 16, 5), BLUSH, F(-0.14, FY - 0.03, CZ - 0.02), "Canvas", ang=85)
add(tube(catmull([Vector((0.035, FY - 0.045, CZ + 0.12)), Vector((-0.005, FY - 0.055, CZ + 0.02)), Vector((0.045, FY - 0.055, CZ + 0.005))], 5), 0.011, 6), SKIN_D, Matrix(), "Canvas", ang=80)   # 코
smile = [Vector((-0.13, FY - 0.045, CZ - 0.05)), Vector((-0.06, FY - 0.055, CZ - 0.105)), Vector((0.04, FY - 0.055, CZ - 0.115)), Vector((0.15, FY - 0.05, CZ - 0.085)), Vector((0.22, FY - 0.045, CZ - 0.01))]
add(tube(catmull(smile, 6), 0.022, 8, lambda t: 0.35 + 0.65 * math.sin(math.pi * min(0.97, max(0.03, t)))), LIP, Matrix(), "Canvas", ang=80)   # 그럴듯하게 조금 더 긴 웃음
def face_eye(x, lid, r):
    z = CZ + 0.12; w = dome(r, 0.32, 22, 8); w.transform(Matrix.Diagonal((1.25, 0.95, 1, 1))); add(w, WHITE, F(x, FY - 0.03, z), "Canvas", ang=85)
    add(dome(r * 0.62, 0.36, 16, 6), IRIS, F(x - 0.008, FY - 0.03 - r * 0.2, z), "Canvas", ang=85); add(dome(r * 0.33, 0.42, 12, 5), INK, F(x - 0.01, FY - 0.03 - r * 0.33, z), "Canvas", ang=85); add(sphere(r * 0.12, 6, 5), WHITE, T(x - 0.03, FY - 0.035 - r * 0.45, z + r * 0.25), "Canvas", ang=85)
    l = sphere(1, 18, 9); bmesh.ops.bisect_plane(l, geom=l.verts[:] + l.edges[:] + l.faces[:], plane_co=(0, 0, 0), plane_no=(0, 0, 1), clear_inner=True); l.transform(Matrix.Diagonal((r * 1.34, r * 0.56, r * 1.08, 1))); add(l, SKIN if x < 0 else N1, T(x, FY - 0.026, z) @ R('X', -0.8), lid, ang=85)
    add(tube([Vector((x - r * 1.2, FY - 0.05, z + r * 1.25)), Vector((x, FY - 0.055, z + r * 1.7)), Vector((x + r * 1.2, FY - 0.05, z + r * 1.3))], 0.013, 6), INK, Matrix(), "Canvas", ang=80)
face_eye(-0.1, "LidL", 0.064); face_eye(0.155, "LidR", 0.078)
rnd = random.Random(13); q = 0.058   # 아직 걷히지 않은 잡음 칸(높이가 들쭉날쭉)
for i in range(5):
    for j in range(13):
        x, z = 0.1 + i * q, CZ - 0.365 + j * q; near_eye = abs(x - 0.155) < 0.09 and abs(z - CZ - 0.12) < 0.085; near_lip = abs(z - (CZ - 0.085 + max(0, x - 0.12) * 0.7)) < 0.04
        if near_eye or near_lip or (i == 0 and rnd.random() < 0.45): continue
        th = 0.03 + rnd.random() * 0.05; add(cube(q * 0.94, th, q * 0.94), (N1, N2, N3, N4, SKIN, CAN)[int(rnd.random() * 6)], T(x, FY - th / 2, z), "Canvas")
for x, y, z, k in ((0.5, -0.1, 1.42, 0.05), (0.57, -0.06, 1.28, 0.034), (0.49, -0.12, 1.15, 0.04), (0.56, -0.05, 1.56, 0.03)): add(cube(k, k, k), (N1, N4, N2, N3)[int(x * 100) % 4], T(x, y, z) @ R('Y', x * 5), "Canvas")
# ---------- 베레모 ----------
hb = T(-0.1, -0.01, CZ + H_ / 2 + 0.075) @ R('Y', -0.2); add(lathe([(0.17, 0), (0.19, 0.02), (0.19, 0.05), (0.17, 0.06)], 22), CLOTH_D, hb, "Hat", ang=50)
b = sphere(1, 24, 14); b.transform(Matrix.Diagonal((0.3, 0.25, 0.1, 1))); add(b, CLOTH, hb @ T(-0.05, 0, 0.11), "Hat", ang=85); rod(tuple((hb @ Vector((-0.04, 0, 0.2)))), tuple((hb @ Vector((-0.02, 0, 0.28)))), 0.016, CLOTH_D, "Hat", 7)
# ---------- 토큰 띠(입꼬리에서 아래로, 조각마다 글자 점) ----------
P = catmull([Vector((-0.03, -0.1, CZ - 0.12)), Vector((-0.1, -0.21, CZ - 0.23)), Vector((-0.02, -0.24, CZ - 0.42)), Vector((-0.17, -0.25, CZ - 0.6)), Vector((-0.1, -0.31, CZ - 0.78)), Vector((-0.28, -0.35, CZ - 0.9))], 2)
for i in range(len(P) - 1):
    a, c = P[i], P[i + 1]; d = c - a; M = Matrix.Translation((a + c) / 2) @ Vector((0, 0, -1)).rotation_difference(d.normalized()).to_matrix().to_4x4()
    add(bevel_all(cube(0.13, 0.012, d.length * 0.93), 0.005, 1), PAGE if i % 2 else WHITE, M, "Strip"); add(cube(0.07 if i % 3 else 0.045, 0.016, 0.014), INK, M, "Strip")
# ---------- 핀으로 꽂은 주문서 ----------
M = T(-0.4, -0.085, CZ - 0.2) @ R('Y', 0.16); add(cube(0.2, 0.01, 0.25), PAGE, M, "Canvas"); add(sphere(0.022, 8, 6), LIP, M @ T(0, -0.016, 0.1), "Canvas", ang=80)
for k in range(4): add(cube(0.13 - 0.03 * (k % 2), 0.014, 0.012), INK if k < 3 else LIP, M @ T(-0.01, 0, 0.055 - k * 0.042), "Canvas")
# ---------- 팔과 여섯 손가락 ----------
def arm(s, sh, el, wr):
    L = "L" if s < 0 else "R"; A1, A2, HN = "Arm" + L + "1", "Arm" + L + "2", "Hand" + L
    add(sphere(0.085, 14, 10), CLOTH_D, Matrix.Translation(sh), A1, ang=80); sl = tube([sh, sh.lerp(el, 0.5), el], 0.07, 12, lambda t: 1.1 - 0.15 * math.sin(math.pi * t)); add(sl, CLOTH, Matrix(), A1, ang=80); add(sphere(0.078, 12, 9), CLOTH, Matrix.Translation(el), A2, ang=80)
    add(tube([el, el.lerp(wr, 0.5), wr], 0.066, 12, lambda t: 1 + 0.35 * t), CLOTH, Matrix(), A2, ang=80); d = (wr - el).normalized(); Q = Matrix.Translation(wr) @ Vector((0, 0, 1)).rotation_difference(d).to_matrix().to_4x4()
    add(lathe([(0.085, -0.03), (0.115, -0.02), (0.12, 0.025), (0.085, 0.035)], 16), WHITE, Q, A2, ang=40)
    return Q, HN
def hand(Q, HN, s, fist):
    """손바닥 + 손가락 여섯(엄지 포함 일곱 아님: 다섯 + 하나 더). fist 면 자루를 감싼 모양"""
    k = [bevel_all(cube(0.2, 0.095, 0.17), 0.04, 3)]; k[0].transform(T(0, 0, 0.11)); tips = []
    for i in range(5):
        a = (i - 2) * 0.2; x = (i - 2) * 0.048; b0 = Vector((x, 0, 0.17)); up = Vector((math.sin(a), 0, math.cos(a)))
        pts = [b0, b0 + up * 0.09, b0 + up * 0.12 + Vector((0, -0.085, 0)), b0 + up * 0.03 + Vector((0, -0.125, 0))] if fist else [b0, b0 + up * 0.1, b0 + up * (0.2 - 0.02 * abs(i - 2)) + Vector((0, -0.02, 0))]
        k.append(tube(catmull(pts, 4), 0.026, 9)); e = sphere(0.027, 9, 7); e.transform(Matrix.Translation(pts[-1])); k.append(e)
    th = [Vector((-s * 0.08, 0, 0.07)), Vector((-s * 0.15, -0.03, 0.12)), Vector((-s * (0.06 if fist else 0.2), -0.12 if fist else -0.05, 0.17 if fist else 0.2))]; k.append(tube(catmull(th, 4), 0.031, 9)); e = sphere(0.032, 9, 7); e.transform(Matrix.Translation(th[-1])); k.append(e)
    add(organic(k, 0.0105, 2, 1700), GLOVE, Q, HN, ang=85)
    for i in (-1, 0, 1): add(tube([Vector((i * 0.045, 0.05, 0.07)), Vector((i * 0.05, 0.05, 0.16))], 0.008, 5), GLOVE_D, Q, HN, ang=80)   # 장갑 등 솔기
SL, EL, WL = Vector((-0.4, 0.03, CZ + 0.12)), Vector((-0.66, -0.06, CZ - 0.12)), Vector((-0.72, -0.24, CZ + 0.12))
SR_, ER_, WR_ = Vector((0.4, 0.03, CZ + 0.12)), Vector((0.68, -0.04, CZ - 0.16)), Vector((0.7, -0.26, CZ - 0.04))
Q, HN = arm(-1, SL, EL, WL); hand(Q, HN, -1, True)
B = Q @ T(0, -0.075, 0.19) @ R('Y', 1.25)   # 붓: 손을 가로질러 쥠
add(cyl(0.017, 0.026, 0.62, 10), WOOD_D, B @ T(0, 0, -0.42), HN); add(cyl(0.03, 0.034, 0.09, 12), STEEL, B @ T(0, 0, 0.2), HN); add(lathe([(0.032, 0), (0.052, 0.05), (0.045, 0.11), (0.018, 0.19), (0.002, 0.23)], 14), INK, B @ T(0, 0, 0.29), HN, ang=70); add(lathe([(0.046, 0.0), (0.034, 0.05), (0.004, 0.125)], 12), LIP, B @ T(0, 0, 0.398), HN, ang=70)
Q, HN = arm(1, SR_, ER_, WR_); hand(Q, HN, 1, False)
pal = [(math.cos(TAU * i / 26) * 0.25 * (1 - 0.18 * max(0, math.cos(TAU * i / 26 - 0.6)) ** 6), math.sin(TAU * i / 26) * 0.18) for i in range(26)]
PM = Matrix.Translation(WR_ + Vector((0.03, -0.11, 0.17))) @ R('X', -0.35); add(bevel_all(plate(pal, 0.026), 0.008, 1), WOOD, PM, HN, ang=40)
for i, m in enumerate((LIP, IRIS, GOLD, N4, N2, WHITE)): a = 0.5 + i * 0.72; add(dome(0.036, 0.55, 12, 5), m, PM @ F(math.cos(a) * 0.165, -0.014, math.sin(a) * 0.11), HN, ang=85)
# ---------- 뼈·동작 ----------
rig({"Root": (0, 0, 0), "Body": (0, 0.03, 0.3), "Canvas": (0, 0.03, 0.68), "LidL": (-0.1, FY - 0.026, CZ + 0.12), "LidR": (0.155, FY - 0.026, CZ + 0.12), "Hat": (-0.1, 0, CZ + H_ / 2 + 0.07), "Strip": (-0.03, -0.1, CZ - 0.12),
     "ArmL1": SL, "ArmL2": EL, "HandL": WL, "ArmR1": SR_, "ArmR2": ER_, "HandR": WR_},
    {"Body": "Root", "Canvas": "Body", "LidL": "Canvas", "LidR": "Canvas", "Hat": "Canvas", "Strip": "Canvas", "ArmL1": "Canvas", "ArmL2": "ArmL1", "HandL": "ArmL2", "ArmR1": "Canvas", "ArmR2": "ArmR1", "HandR": "ArmR2"})
lids = lambda ks: {b: [(f, {"rot": (a, 0, 0)}) for f, a in ks] for b in ("LidL", "LidR")}
K = lambda *ks: [(f, {n: v for n, v in zip(("rot", "loc"), k)}) for f, *k in ks]
clip("Idle", 72, merge({"Body": pend(72, 0.022, 1, 6, 0, 2), "Canvas": [(18, {"rot": (0.02, 0.05, 0)}), (54, {"rot": (0.02, -0.05, 0)})], "Hat": pend(72, 0.05, 2, 6, 0.6, 2), "Strip": pend(72, 0.14, 2, 6, 0, 2),
     "ArmL1": K((16, (-0.08, 0, 0.05)), (40, (0.05, 0, -0.04))), "ArmL2": K((12, (-0.22, 0.1, 0)), (20, (0.05, -0.1, 0)), (28, (-0.2, 0.1, 0)), (38, (0.05, 0, 0))), "HandL": K((12, (0, 0, 0.2)), (20, (0, 0, -0.22)), (28, (0, 0, 0.2)), (40, (0, 0, 0))), "ArmR1": K((30, (0.06, 0, -0.05))), "HandR": K((36, (0.08, 0, 0.08)))},
     lids([(0, 0), (40, 0), (43, 1.2), (46, 0), (50, 0), (53, 1.2), (56, 0), (72, 0)])))
# 붓을 치켜들었다 한 획 내려긋기
clip("Attack", 30, merge({"Root": [(8, {"loc": (0, 0, -0.1)}), (13, {"loc": (0, 0.03, 0.26)}), (20, {"loc": (0, 0, 0.16)})], "Canvas": K((8, (-0.16, 0.3, 0.05)), (13, (0.26, -0.3, -0.05)), (20, (0.2, -0.22, 0))), "ArmL1": K((8, (-1.3, 0, 0.3)), (13, (0.35, 0, -0.5)), (20, (0.4, 0, -0.55))), "ArmL2": K((8, (-0.7, 0, 0)), (13, (0.5, 0, -0.2)), (20, (0.5, 0, -0.2))), "HandL": K((8, (-0.4, 0, 0.4)), (13, (0.6, 0, -0.5)), (20, (0.5, 0, -0.4))),
     "ArmR1": K((8, (0.2, 0, -0.2)), (13, (-0.3, 0, -0.25))), "Hat": K((8, (-0.1, 0, 0)), (14, (0.25, 0, 0)), (19, (-0.1, 0, 0))), "Strip": K((9, (0.35, 0, 0)), (14, (-0.6, 0, 0.3)), (21, (0.2, 0, 0)))}, lids([(0, 0), (8, -0.25), (14, 0.5), (22, 0.2), (30, 0)])))
# 팔레트를 원반처럼 휘두르고 캔버스째로 들이밀기
clip("Attack2", 30, merge({"Root": [(9, {"loc": (0, 0, -0.1)}), (14, {"loc": (0, 0.08, 0.34)}), (19, {"loc": (0, 0, 0.22)})], "Body": K((9, (-0.14, 0, 0)), (14, (0.2, 0, 0)), (20, (0.12, 0, 0))), "Canvas": [(9, {"rot": (-0.2, -0.35, 0)}), (14, {"rot": (0.3, 0.35, 0), "scl": (1.07, 1.07, 1.07)}), (20, {"rot": (0.15, 0.2, 0)})], "ArmR1": K((9, (0.1, 0.2, -0.7)), (14, (-0.9, 0.2, 0.35)), (20, (-0.6, 0, 0.2))), "ArmR2": K((9, (0.2, 0, -0.2)), (14, (-0.3, 0.6, 0.2)), (20, (-0.1, 0.3, 0))), "HandR": K((9, (0, -0.6, 0)), (14, (0, 0.9, 0)), (20, (0, 0.5, 0))),
     "ArmL1": K((9, (-0.3, 0, 0.2)), (14, (0.3, 0, 0.2))), "Strip": K((9, (0.3, 0, 0)), (15, (-0.5, 0, -0.3)))}, lids([(0, 0), (9, -0.25), (15, 0.35), (30, 0)])))
fall = lambda phi: pivot(phi, 0.4)
basics(0.4, extra={"Run": {"Strip": K((4, (0.3, 0, 0.15)), (12, (0.3, 0, -0.15))), "ArmL1": K((4, (-0.25, 0, 0)), (12, (0.15, 0, 0))), "ArmR1": K((4, (0.15, 0, 0)), (12, (-0.25, 0, 0))), "Hat": K((4, (0.12, 0, 0)), (8, (-0.06, 0, 0)), (12, (0.12, 0, 0)))},
    "Hit": merge({"Canvas": K((3, (-0.2, 0.25, 0.08)), (9, (0.05, -0.06, 0))), "Hat": [(4, {"loc": (0, 0.09, 0), "rot": (-0.3, 0, 0.2)}), (9, {})], "ArmL1": K((3, (-0.5, 0, 0.4))), "ArmR1": K((3, (-0.5, 0, -0.4))), "Strip": K((3, (-0.5, 0, 0)))}, lids([(0, 0), (3, 1.2), (10, 0.7), (15, 0)])),
    "Block": merge({"ArmR1": K((4, (-0.5, 0, 0.45)), (11, (-0.5, 0, 0.45))), "ArmR2": K((4, (-0.3, 0.3, 0.5)), (11, (-0.3, 0.3, 0.5))), "ArmL1": K((4, (-0.2, 0, -0.4)), (11, (-0.2, 0, -0.4)))}, lids([(0, 0), (4, 0.7), (11, 0.7), (15, 0)])), "Dodge": {"Strip": K((5, (-0.5, 0, 0)))}},
  death=merge({"Root": [(6, {"loc": fall(0.1), "rot": (0.1, 0, 0)}), (13, {"loc": fall(-0.25), "rot": (-0.25, 0, 0)}), (24, {"loc": fall(-0.35), "rot": (-0.35, 0, 0.1)}), (40, {"loc": fall(-0.35), "rot": (-0.35, 0, 0.1)})], "Body": [(14, {}), (25, {"loc": (0, -0.12, 0), "rot": (-0.55, 0, 0.1), "scl": (1, 0.8, 1)}), (40, {"loc": (0, -0.12, 0), "rot": (-0.58, 0, 0.1), "scl": (1, 0.8, 1)})], "Canvas": K((12, (0.1, 0, 0)), (26, (-0.45, 0.1, 0.1)), (30, (-0.36, 0.1, 0.1)), (40, (-0.42, 0.1, 0.1))),
    "ArmL1": K((8, (-0.7, 0, 0.3)), (24, (0.7, 0, 0.35)), (40, (0.75, 0, 0.35))), "ArmR1": K((8, (-0.6, 0, -0.3)), (26, (0.7, 0, -0.35)), (40, (0.75, 0, -0.35))), "HandL": K((26, (0.6, 0, 0)), (40, (0.6, 0, 0))), "Hat": [(10, {"loc": (0, 0.15, 0), "rot": (-0.3, 0, 0)}), (26, {"loc": (-0.05, -0.03, 0.14), "rot": (0.7, 0, -0.2)}), (40, {"loc": (-0.05, -0.03, 0.14), "rot": (0.7, 0, -0.2)})], "Strip": K((12, (-0.3, 0, 0)), (26, (0.5, 0, 0)), (40, (0.5, 0, 0)))}, lids([(0, 0), (6, -0.25), (18, 0.6), (28, 1.35), (40, 1.4)])))
finish(OUT)
