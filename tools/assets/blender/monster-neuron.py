# 자작 적 「끝없이 되뇌는 신경세포」(2026-12-25) → assets/models/monsters/neuron.glb
# 별 모양 세포체 가운데 큰 눈 하나, 사방으로 갈라진 가지돌기, 아래로 뻗은 축삭(마디 껍질)과 바닥을 짚은 말단 발. 신호가 마디를 타고 번쩍인다.
# 뼈: Root > Ax1 > Ax2 > Soma > D0..D5 , Lid
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from facekit import *
import random; random.seed(11)
ND = 7; DB = ["D%d" % i for i in range(ND)]
OUT = out_path(); begin(["Root", "Ax1", "Ax2", "Soma", "Lid", "Sig"] + DB)
C1, C2, MY, MY_D, SPARK, EYE, IRIS, PUP, FOOT = (mat("Cell", "#8a4f8f"), mat("CellDark", "#5c3266"), mat("Myelin", "#e6c79a"), mat("MyelinDark", "#b78f60"), glow("Spark", "#ffb52e", 1.1), mat("Eye", "#fdf5e6"), mat("Iris", "#2fa3a0"), mat("Pupil", "#170f1a"), mat("Knob", "#d9628a"))
C = 1.08
# 축삭: 살짝 휜 관 + 마디 껍질
AX = catmull([Vector((0, 0.02, C - 0.2)), Vector((0.05, 0.03, 0.72)), Vector((-0.04, 0.02, 0.48)), Vector((0.02, 0, 0.27)), Vector((0, 0, 0.17))], 8)
def aw(co):
    z = co.z
    if z > 0.72: t = min(1, (z - 0.72) / 0.12); return {"Ax2": 1 - t, "Soma": t}
    if z > 0.42: t = min(1, (z - 0.42) / 0.14); return {"Ax1": 1 - t, "Ax2": t}
    t = max(0, min(1, (z - 0.12) / 0.12)); return {"Root": 1 - t, "Ax1": t}
add(tube(AX, 0.045, 12), C1, Matrix(), aw, ang=80)
for i in (3, 10, 17, 24):
    seg = AX[i:i + 6]; add(tube(seg, 0.088, 16, lambda t: 0.78 + 0.32 * math.sin(math.pi * t)), MY, Matrix(), aw, ang=60)
    add(tube(seg[1:3], 0.1, 14), MY_D, Matrix(), aw, ang=50) if False else None
for i in (9, 16, 23): add(sphere(0.052, 12, 8), SPARK, T(*AX[i]), aw, ang=80)
# 말단 발
for i in range(5):
    a = i / 5 * TAU + 0.3 - HALF; dx, dy = math.cos(a), math.sin(a); P = catmull([Vector((0, 0, 0.2)), Vector((dx * 0.14, dy * 0.14, 0.17)), Vector((dx * 0.27, dy * 0.27, 0.06)), Vector((dx * 0.38, dy * 0.38, 0.05))], 5)
    add(tube(P, 0.038, 8, lambda t: 1.15 - 0.4 * t), C1, Matrix(), "Root", ang=80); add(sphere(0.066, 14, 10), FOOT, T(P[-1].x, P[-1].y, 0.052) @ Matrix.Diagonal((1.1, 1.1, 0.78, 1)), "Root", ang=80)
# 세포체: 울퉁불퉁한 공 + 별 돌기
dirs = [(0.95, 0.35), (0.42, 0.95), (-0.45, 0.95), (-0.97, 0.32), (-0.9, -0.42), (0.9, -0.38), (0.0, 1.05)]
so = sphere(0.3, 36, 24)
for v in so.verts:
    n = v.co.normalized(); k = 0
    for x, z in dirs: d = Vector((x, 0.12, z)).normalized(); k += max(0, n.dot(d) - 0.72) * 0.75
    v.co = n * (0.3 + k * 0.36)
add(so, C1, T(0, 0, C) @ Matrix.Diagonal((1, 0.9, 1, 1)), "Soma", ang=80)
# 가지돌기
for i, (x, z) in enumerate(dirs):
    d = Vector((x, 0.12, z)).normalized(); s = d.cross(Vector((0, 1, 0))).normalized(); p0 = Vector((0, 0, C)) + d * 0.29; L = (0.42, 0.4, 0.38, 0.44, 0.34, 0.33, 0.36)[i]
    P = catmull([p0, p0 + d * L * 0.4 + s * 0.05, p0 + d * L * 0.75 - s * 0.03, p0 + d * L], 4); add(tube(P, 0.062, 10, lambda t: 1.1 - 0.62 * t), C1, Matrix(), DB[i], ang=80)
    for sg, at in ((1, 5), (-1, 7), (1, 9)):
        q = P[at]; e = q + (d * 0.5 + s * sg * 0.85).normalized() * (0.17 - (at - 5) * 0.012) + Vector((0, 0.05 * sg, 0)); add(tube(catmull([q, q.lerp(e, 0.5) + d * 0.03, e], 4), 0.028, 7, lambda t: 1.0 - 0.45 * t), C2, Matrix(), DB[i], ang=80); add(sphere(0.03, 10, 6), FOOT, T(*e), DB[i], ang=80)
    add(sphere(0.043, 12, 8), SPARK if i % 2 == 0 else FOOT, T(*P[-1]), DB[i], ang=80)
# 눈
ey = -0.225
add(ring(0.178, 0.03, 30, 8), C2, F(0, ey, C), "Soma"); add(dome(0.175, 0.5, 28, 12), EYE, F(0, ey, C), "Soma", ang=80); add(dome(0.1, 0.42, 22, 10), IRIS, F(0, ey - 0.068, C), "Soma", ang=80); add(dome(0.052, 0.45, 16, 8), PUP, F(0, ey - 0.092, C), "Soma", ang=80); add(sphere(0.023, 8, 6), EYE, T(-0.045, ey - 0.108, C + 0.055), "Soma", ang=80)
d = sphere(0.195, 26, 14); bmesh.ops.bisect_plane(d, geom=d.verts[:] + d.edges[:] + d.faces[:], plane_co=(0, 0, 0), plane_no=(0, 0, 1), clear_inner=True); d.transform(Matrix.Diagonal((1, 0.62, 1, 1))); add(d, C2, T(0, ey + 0.01, C) @ R('X', -0.7), "Lid", ang=60)
# 신호 고리(쉴 땐 껍질 안에 숨고, 공격 때 축삭을 타고 올라감)
add(ring(0.07, 0.036, 20, 8), SPARK, T(0, 0, 0.3), "Sig")
heads = {"Root": (0, 0, 0), "Ax1": (0, 0, 0.17), "Ax2": (-0.02, 0.02, 0.48), "Soma": (0.03, 0.02, 0.84), "Lid": (0, ey + 0.01, C), "Sig": (0, 0, 0.3)}
for i, (x, z) in enumerate(dirs): d_ = Vector((x, 0.12, z)).normalized(); heads[DB[i]] = tuple(Vector((0, 0, C)) + d_ * 0.27)
rig(heads, {"Ax1": "Root", "Ax2": "Ax1", "Soma": "Ax2", "Lid": "Soma", "Sig": "Ax1", **{b: "Soma" for b in DB}})
lid = lambda ks: {"Lid": [(f, {"rot": (c, 0, 0)}) for f, c in ks]}
def arms(ks, n, wav=0.0, w=1):   # (프레임, 오므림 q). 앞으로 오므리면 양수
    o = {}
    for i, (x, z) in enumerate(dirs): o[DB[i]] = [(f, {"rot": (z * q + wav * math.sin(TAU * w * f / n + i) * 0.5, -x * q, wav * math.sin(TAU * w * f / n + i * 1.7)), "scl": (1 + 0.12 * max(0, q), ) * 3}) for f, q in ks]
    return o
SG0 = {"scl": (0.45, 0.45, 0.45)}
up = lambda f0, f1, n: {"Sig": [(0, SG0), (f0, SG0), (f0 + 1, {"scl": (1.7, 1.7, 1.7)}), (f1, {"loc": (0, 0.42, 0), "scl": (1.9, 1.9, 1.9)}), (f1 + 1, {"loc": (0, 0.42, 0), "scl": (0.3, 0.3, 0.3)}), (f1 + 3, SG0), (n, SG0)]}
clip("Idle", 72, merge({"Ax1": pend(72, 0.06, 1, 6), "Ax2": pend(72, -0.08, 1, 6), "Soma": pend(72, 0.07, 1, 6, 0.5)}, arms([(f, 0) for f in range(0, 73, 6)], 72, 0.12, 2), up(30, 46, 72), lid([(0, 0), (10, 0), (12, 1.0), (15, 0), (48, 0), (49, -0.3), (56, 0), (72, 0)])))
clip("Attack", 26, merge({"Ax1": [(7, {"rot": (-0.35, 0, 0)}), (12, {"rot": (0.55, 0, 0)}), (16, {"rot": (0.45, 0, 0)}), (26, {})], "Ax2": [(7, {"rot": (-0.35, 0, 0)}), (12, {"rot": (0.45, 0, 0)}), (16, {"rot": (0.4, 0, 0)}), (26, {})], "Soma": [(7, {"rot": (0.3, 0, 0)}), (12, {"rot": (-0.35, 0, 0), "scl": (1.12, 1.12, 1.12)}), (16, {"rot": (-0.3, 0, 0)}), (26, {})]}, arms([(0, 0), (7, -0.5), (12, 1.25), (16, 1.1), (26, 0)], 26), up(2, 9, 26), lid([(0, 0), (7, 0.5), (12, -0.3), (26, 0)])))
clip("Attack2", 28, merge({"Soma": [(8, {"scl": (0.85, 0.85, 0.85), "rot": (0, 0, 0.3)}), (13, {"scl": (1.22, 1.22, 1.22), "loc": (0, 0.05, 0.1)}), (19, {"scl": (1.08, 1.08, 1.08)}), (28, {})], "Ax2": [(8, {"rot": (0.2, 0, -0.2)}), (13, {"rot": (0.15, 0, 0)}), (28, {})]}, arms([(0, 0), (8, 1.0), (13, -0.35), (15, -0.2), (17, -0.35), (28, 0)], 28, 0.1, 4), up(4, 12, 28), lid([(0, 0), (8, 1.0), (12, -0.3), (28, 0)])))
S0 = lambda n: {"Sig": [(0, SG0), (n, SG0)]}
basics(0.3, extra={"Run": merge({"Ax1": [(4, {"rot": (0.2, 0, 0.12)}), (12, {"rot": (0.2, 0, -0.12)})]}, arms([(0, 0), (4, -0.3), (8, 0), (12, -0.3), (16, 0)], 16), S0(16)), "Hit": merge({"Ax1": [(3, {"rot": (-0.4, 0, 0.2)}), (15, {})], "Ax2": [(3, {"rot": (-0.4, 0, 0.2)}), (9, {"rot": (0.2, 0, 0)}), (15, {})]}, arms([(0, 0), (4, 0.7), (15, 0)], 15), S0(15), lid([(0, 0), (3, 1.0), (10, 0.5), (15, 0)])), "Block": merge(arms([(0, 0), (4, 1.5), (11, 1.5), (15, 0)], 15), S0(15), lid([(0, 0), (4, 0.9), (11, 0.9), (15, 0)])), "Dodge": S0(15),
                   "Death": merge({"Ax1": [(10, {"rot": (0.2, 0, 0.2)}), (24, {"rot": (-0.1, 0, 0.1)}), (40, {"rot": (-0.05, 0, 0.1)})]}, arms([(0, 0), (8, -0.4), (22, 0.9), (40, 1.1)], 40), S0(40), lid([(0, 0), (10, -0.2), (24, 1.0), (40, 1.05)]))}, death={"Root": [(40, {})], "Ax1": [], "Ax2": [(10, {"rot": (-0.2, 0, 0.3)}), (18, {"rot": (0.7, 0, 0.5)}), (26, {"rot": (1.35, 0, 0.6), "loc": (0, -0.2, 0)}), (40, {"rot": (1.4, 0, 0.6), "loc": (0, -0.22, 0)})], "Soma": [(10, {"scl": (1.08, 1.08, 1.08)}), (18, {"rot": (0.5, 0, 0.1)}), (26, {"rot": (0.55, 0, 0.2), "scl": (1.05, 0.85, 1.05)}), (40, {"rot": (0.6, 0, 0.2), "scl": (1.05, 0.8, 1.05)})]})
finish(OUT)
