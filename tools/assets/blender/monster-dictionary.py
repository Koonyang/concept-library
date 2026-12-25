# 자작 적 「이빨 난 사전」(2026-12-25) → assets/models/monsters/dictionary.glb
# 눕혀 놓은 두꺼운 가죽 사전이 뒤쪽 책등을 경첩 삼아 입을 벌린다. 종이 가장자리가 위아래 이빨, 진홍 가름끈이 혀, 뚜껑 위에 금테 눈 둘. 금장 모서리·잠금 띠·색인 홈.
# 뼈: Root > Body(아래 표지·종이) > Lid(위 표지) , Tongue1 > Tongue2(가름끈)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from facekit import *
OUT = out_path(); begin(["Root", "Body", "Lid", "Tongue1", "Tongue2"])
LE, LE_D, PAGE, PAGE_D, GOLD, RIB, WHITE, PUPIL, GUM, TOOTH = (mat("Leather", "#2f4d6b"), mat("LeatherDark", "#1b2c40"), mat("Page", "#f0e4c8"), mat("PageDark", "#c9b68e"), mat("Gold", "#dcae4a"), mat("Ribbon", "#b3272f"), mat("Eye", "#fbf4e8"), mat("Pupil", "#1b1512"), mat("Gum", "#6a1d27"), mat("Tooth", "#fffaf0"))
W, D, L0 = 0.98, 0.74, 0.17; H1, H2 = 0.2, 0.24; Z = L0 + H1 + 0.05; HY = D / 2 - 0.02
def half(z, h, bone, M, flip):
    """표지 한 장 + 종이 한 뭉치. flip = 위 표지"""
    cz = z + (h + 0.025 if flip else -0.025)
    add(bevel_all(cube(W, D, 0.05), 0.016, 2), LE, M @ T(0, 0, cz), bone)
    zz = z + h / 2 if flip else z + h / 2
    add(cube(W - 0.09, D - 0.07, h), PAGE, M @ T(0, 0.0, zz), bone)
    for i in range(1, 6): add(cube(W - 0.082, D - 0.062, 0.006), PAGE_D, M @ T(0, 0, z + h * i / 6), bone)   # 종이 결
    for sx in (-1, 1):   # 금장 모서리(앞)
        g = plate([(0, 0), (0.15, 0), (0, 0.15)], 0.062); g.transform(R('X', -HALF)); add(bevel_all(g, 0.006, 1), GOLD, M @ T(sx * (W / 2 + 0.006), -D / 2 - 0.006, cz) @ (R('Z', math.pi) @ R('X', math.pi) if sx > 0 else Matrix()) , bone)
half(L0 + 0.05, H1 - 0.02, "Body", Matrix(), False)
LZ = Z + 0.03
half(LZ, H2 - 0.02, "Lid", Matrix(), True)
# 책등(뒤): 아래 몸 뼈, 둥근 등 + 금띠
sp = cyl(0.27, 0.27, W, 24); sp.transform(R('Y', HALF) @ T(0, 0, -W / 2))
for v in sp.verts: v.co.y = max(v.co.y, 0.0) * 0.42
add(sp, LE_D, T(0, HY + 0.0, Z + 0.02), blend("Body", "Lid", Z - 0.05, Z + 0.2), ang=50)
for x in (-0.33, -0.12, 0.12, 0.33):
    rb = tube([Vector((x, HY + math.cos(a) * 0.125, Z + 0.02 + math.sin(a) * 0.285)) for a in [(-HALF + math.pi * i / 10) for i in range(11)]], 0.017, 8); add(rb, GOLD, Matrix(), blend("Body", "Lid", Z - 0.05, Z + 0.2), ang=70)
# 입 안쪽(잇몸) + 이빨
add(cube(W - 0.14, D - 0.14, 0.012), GUM, T(0, 0, Z - 0.012), "Body"); add(cube(W - 0.14, D - 0.14, 0.012), GUM, T(0, 0, LZ - 0.003), "Lid")
FYY = -D / 2 + 0.06
teeth(-0.42, 0.42, FYY, LZ + 0.005, 9, 0.105, TOOTH, "Lid", True); teeth(-0.4, 0.4, FYY + 0.03, Z - 0.015, 8, 0.095, TOOTH, "Body", False)
for s in (-1, 1):
    for i in range(4):
        y = -0.2 + i * 0.13; add(cyl(0.042, 0.002, 0.1, 5), TOOTH, T(s * 0.42, y, LZ + 0.005) @ R('X', math.pi), "Lid", ang=60); add(cyl(0.038, 0.002, 0.085, 5), TOOTH, T(s * 0.41, y + 0.06, Z - 0.015), "Body", ang=60)
# 눈: 뚜껑 앞쪽 위에 볼록
EZ = LZ + H2 + 0.09
for s in (-1, 1):
    add(sphere(0.125, 22, 14), LE_D, T(s * 0.22, -0.2, EZ - 0.045), "Lid", ang=80); eye(s * 0.22, -0.31, EZ, 0.1, WHITE, PUPIL, look=(-s * 0.15, -0.12), ring=GOLD, bone="Lid", lid=LE, mood=0.4)
# 표지 문장(금색 마름모) + 잠금 띠
add(ring(0.12, 0.012, 4, 6), GOLD, T(0, 0.1, LZ + H2 + 0.036), "Lid"); add(ring(0.075, 0.01, 24, 6), GOLD, T(0, 0.1, LZ + H2 + 0.036), "Lid")
# 색인 홈(옆면 계단식 반원)
for i in range(5): add(cyl(0.032, 0.032, 0.012, 14), (RIB, GOLD, LE, RIB, GOLD)[i], T(W / 2 - 0.047, -0.22 + i * 0.1, L0 + 0.09 + (i % 2) * 0.05) @ R('Y', HALF), "Body")
# 혀 = 가름끈: 입 안에서 나와 앞으로 늘어짐
P = catmull([Vector((0.1, 0.12, Z + 0.004)), Vector((0.1, -0.2, Z + 0.012)), Vector((0.11, -0.4, Z + 0.01)), Vector((0.13, -0.47, Z - 0.1)), Vector((0.13, -0.47, Z - 0.26))], 6)
rb = new(); prev = None
for i, p in enumerate(P):
    t = i / (len(P) - 1); w = 0.075 * (1 - 0.15 * t); a, b = P[max(0, i - 1)], P[min(len(P) - 1, i + 1)]; tn = (b - a).normalized(); nr = Vector((0, -tn.z, tn.y)) * 0.012
    q = [rb.verts.new(p + Vector((sx * w, 0, 0)) + nr * k) for sx, k in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    if prev: [rb.faces.new((prev[k], prev[(k + 1) % 4], q[(k + 1) % 4], q[k])) for k in range(4)]
    else: rb.faces.new(q[::-1])
    prev = q
rb.faces.new(prev)
def tw(co): t = max(0, min(1, (-0.36 - co.y) / 0.08)) if co.z > Z - 0.03 else 1; return {"Tongue1": 1 - t, "Tongue2": t}
add(rb, RIB, Matrix(), tw)
for s in (-1, 1):
    for y in (-0.2, 0.2): leg(s * 0.34, y, L0, 0.055, LE_D, GOLD, 0.15, 0.18)
rig({"Root": (0, 0, 0), "Body": (0, 0, L0), "Lid": (0, HY, Z + 0.02), "Tongue1": (0.1, 0.1, Z), "Tongue2": (0.11, -0.4, Z)}, {"Body": "Root", "Lid": "Body", "Tongue1": "Body", "Tongue2": "Tongue1"})
o = lambda a: {"rot": (-a, 0, 0)}     # 입 벌림
clip("Idle", 48, {"Lid": [(0, o(0.42)), (12, o(0.5)), (24, o(0.38)), (36, o(0.5)), (48, o(0.42))], "Tongue2": pend(48, 0.16, 2, 4, axis=0), "Body": [(12, {"scl": (1.01, 0.98, 1.01)}), (24, {}), (36, {"scl": (1.01, 0.98, 1.01)})]})
# Attack: 크게 벌렸다 앞으로 튀어 나가며 덥석
clip("Attack", 24, {"Lid": [(0, o(0.42)), (7, o(1.25)), (11, o(1.35)), (13, o(0.02)), (17, o(0.06)), (24, o(0.42))], "Root": [(7, {"loc": (0, 0, -0.12), "rot": (-0.18, 0, 0)}), (11, {"loc": (0, 0.24, 0.22), "rot": (0.12, 0, 0)}), (13, {"loc": (0, 0.1, 0.36), "rot": (0.2, 0, 0)}), (17, {"loc": (0, 0, 0.28)}), (24, {})],
                    "Tongue1": [(7, {"rot": (0.25, 0, 0)}), (13, {"loc": (0, 0, -0.22)}), (17, {"loc": (0, 0, -0.22)}), (24, {})], "Tongue2": [(7, {"rot": (-0.8, 0, 0)}), (13, {"rot": (0.4, 0, 0)}), (24, {})]})
# Attack2: 가름끈 혀를 채찍처럼 내뻗음
clip("Attack2", 26, {"Lid": [(0, o(0.42)), (6, o(0.25)), (11, o(1.0)), (17, o(0.9)), (26, o(0.42))], "Body": [(6, {"rot": (-0.2, 0, 0)}), (11, {"rot": (0.12, 0, 0), "loc": (0, 0, 0.1)}), (18, {"rot": (0.05, 0, 0)}), (26, {})],
                     "Tongue1": [(6, {"loc": (0, 0, -0.2)}), (11, {"loc": (0, 0.06, 0.45), "scl": (1, 1, 1.5), "rot": (-0.1, 0, 0)}), (14, {"loc": (0, 0.06, 0.45), "scl": (1, 1, 1.5), "rot": (-0.06, 0, 0)}), (26, {})], "Tongue2": [(6, {"rot": (0.3, 0, 0)}), (11, {"rot": (-1.5, 0, 0), "scl": (1, 1.7, 1)}), (14, {"rot": (-1.3, 0, 0), "scl": (1, 1.6, 1)}), (20, {"rot": (0.3, 0, 0)}), (26, {})]})
fall = lambda phi: pivot(phi, D / 2)
basics(0.4, death={"Root": [(5, {"loc": (0, 0.16, 0), "rot": (-0.2, 0, 0.1)}), (10, {}), (40, {})], "Body": [(10, {}), (14, {"loc": (0, -0.13, 0)}), (17, {"loc": (0, -0.1, 0)}), (20, {"loc": (0, -0.13, 0)}), (40, {"loc": (0, -0.13, 0)})], "Lid": [(0, o(0.42)), (6, o(1.2)), (14, o(2.2)), (20, o(2.75)), (23, o(2.6)), (26, o(2.75)), (40, o(2.75))], "Tongue2": [(10, {"rot": (-0.9, 0, 0)}), (16, {"rot": (0.1, 0, 0)}), (40, {"rot": (-0.95, 0, 0)})]},
       extra={"Run": {"Lid": [(0, o(0.3)), (4, o(0.75)), (8, o(0.15)), (12, o(0.75)), (16, o(0.3))], "Tongue2": [(4, {"rot": (-0.9, 0, 0)}), (8, {"rot": (-0.3, 0, 0)}), (12, {"rot": (-0.9, 0, 0)})]}, "Hit": {"Lid": [(0, o(0.42)), (3, o(0.95)), (8, o(0.2)), (15, o(0.42))]}, "Block": {"Lid": [(0, o(0.42)), (3, o(0.0)), (11, o(0.0)), (15, o(0.42))], "Tongue1": [(3, {"loc": (0, 0, -0.25)}), (11, {"loc": (0, 0, -0.25)})]}, "Dodge": {"Lid": [(0, o(0.42)), (5, o(0.1)), (15, o(0.42))]}})
finish(OUT)
