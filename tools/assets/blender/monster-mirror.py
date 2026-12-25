# 자작 적 「나를 보는 거울」(2026-12-25) → assets/models/monsters/mirror.glb
# 금빛 덩굴 틀의 전신 거울. 유리 속 창백한 얼굴이 앞으로 배어 나오고, 유리를 뚫고 나온 두 손이 틀을 잡고 있다. 위엔 왕관 장식, 아래엔 사자 발.
# 뼈: Root > Body(틀) > Face , HandL·HandR
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from facekit import *
OUT = out_path(); begin(["Root", "Body", "Face", "HandL", "HandR", "Jaw"])
GOLD, GOLD_D, GOLD_L, GLA, GLB, SK, SK_D, EYE, PUP, GEM = (mat("Gold", "#c9983f"), mat("GoldDark", "#7d5722"), mat("GoldLight", "#f0cf82"), mat("Mirror", "#7fa9b8"), mat("MirrorDeep", "#3f6b80"), mat("Ghost", "#cfe4e6"), mat("GhostDark", "#8db2ba"), mat("Eye", "#132029"), glow("Pupil", "#fff2b8", 1.0), mat("Gem", "#a62a4a"))
CZ, RX, RZ = 0.86, 0.37, 0.56
E = lambda a, k=1.0, y=0.0, dx=0.0: Vector((math.cos(a) * (RX * k + dx), y, CZ + math.sin(a) * (RZ * k + dx)))
def ell(r, y, k=1.0, dx=0.0, n=52, f=None, sides=10):
    pts = [E(i / n * TAU, k, y, dx) for i in range(n + 1)]; return tube(pts, r, sides, f)
# 유리: 겹 타원판(가운데 밝게)
for k, m, y in ((1.0, GLB, 0.0), (0.86, GLA, -0.008), (0.62, GLB, -0.014)):
    pl = plate([(math.cos(i / 44 * TAU) * RX * k, math.sin(i / 44 * TAU) * RZ * k) for i in range(44)], 0.03); add(pl, m, T(0, y, CZ), ang=30)
for x, z, L_ in ((-0.2, 0.28, 0.2), (-0.14, 0.33, 0.11)): add(bevel_all(cube(0.022, 0.01, L_), 0.004, 1), SK, T(x, -0.026, CZ + z) @ R('Y', 0.5))
# 틀: 굵은 겹 테 + 꼬임 + 잎
add(ell(0.05, 0.0, 1.0, 0.035), GOLD, ang=80); add(ell(0.02, -0.045, 1.0, 0.0), GOLD_L, ang=80); add(ell(0.018, -0.035, 1.0, 0.078), GOLD_D, ang=80)
add(plate([(math.cos(i / 44 * TAU) * (RX + 0.05), math.sin(i / 44 * TAU) * (RZ + 0.05)) for i in range(44)], 0.03), GOLD_D, T(0, 0.045, CZ), ang=30)
for i in range(18):
    a = (i + 0.5) / 18 * TAU; p = E(a, 1.0, -0.02, 0.095); lf = sphere(0.045, 10, 8); add(lf, GOLD_L if i % 2 else GOLD, T(*p) @ R('Y', -a) @ Matrix.Diagonal((1.35, 0.5, 0.6, 1)), ang=80)
def curl(cx, cz, r, a0, turns, w, m, s=1):
    n = 22; add(tube([Vector((cx + s * math.cos(a0 + turns * TAU * i / n) * r * (1 - 0.75 * i / n), -0.02, cz + math.sin(a0 + turns * TAU * i / n) * r * (1 - 0.75 * i / n))) for i in range(n + 1)], w, 8, lambda t: 1.1 - 0.5 * t), m, ang=80)
for s in (-1, 1):
    curl(s * 0.17, CZ + RZ + 0.12, 0.1, math.pi * 0.9, 1.1, 0.024, GOLD, s); curl(s * 0.34, CZ - RZ + 0.03, 0.1, -0.5, -1.0, 0.026, GOLD, s); curl(s * 0.45, CZ + 0.3, 0.06, -1.4, 0.9, 0.018, GOLD_D, s)
# 왕관
cr = plate([(-0.12, 0), (-0.15, 0.15), (-0.075, 0.08), (0, 0.2), (0.075, 0.08), (0.15, 0.15), (0.12, 0)], 0.05); add(cr, GOLD, T(0, -0.01, CZ + RZ + 0.08), ang=30); add(sphere(0.036, 14, 10), GEM, T(0, -0.045, CZ + RZ + 0.135), ang=80)
for x, z in ((-0.15, 0.16), (0, 0.215), (0.15, 0.16)): add(sphere(0.022, 10, 8), GOLD_L, T(x, -0.01, CZ + RZ + 0.08 + z), ang=80)
# 받침 다리(사자 발)
add(bevel_all(cube(0.34, 0.1, 0.1), 0.03, 3), GOLD_D, T(0, 0, CZ - RZ - 0.1))
for s in (-1, 1):
    add(tube(catmull([Vector((s * 0.12, 0, 0.24)), Vector((s * 0.26, -0.03, 0.22)), Vector((s * 0.34, -0.08, 0.12)), Vector((s * 0.36, -0.15, 0.06))], 6), 0.045, 10, lambda t: 1.15 - 0.3 * t), GOLD, Matrix(), blend("Root", "Body", 0.06, 0.2), ang=80)
    for k in (-1, 0, 1): add(sphere(0.037, 10, 8), GOLD_L, T(s * 0.36 + k * 0.042, -0.19 + abs(k) * 0.016, 0.036), "Root", ang=80)
    rod((s * 0.1, 0.03, 0.26), (s * 0.13, 0.3, 0.03), 0.028, GOLD_D, blend("Root", "Body", 0.06, 0.2))
# 유리 속 얼굴
FZ = CZ + 0.1; f = sphere(0.24, 26, 18)
for v in f.verts: v.co.x *= 0.82 - 0.12 * max(0, -v.co.z / 0.24); v.co.z *= 1.12; v.co.y *= 0.55
add(f, SK, T(0, -0.02, FZ), "Face", ang=80)
for s in (-1, 1):
    add(dome(0.066, 0.4, 18, 8), EYE, F(s * 0.082, -0.135, FZ + 0.055) @ Matrix.Diagonal((1, 1.25, 1, 1)), "Face", ang=80); add(sphere(0.017, 10, 6), PUP, T(s * 0.078, -0.165, FZ + 0.05), "Face", ang=80)
    add(tube(catmull([Vector((s * 0.035, -0.15, FZ + 0.115)), Vector((s * 0.09, -0.142, FZ + 0.155)), Vector((s * 0.15, -0.1, FZ + 0.135))], 5), 0.013, 6), SK_D, Matrix(), "Face", ang=80); add(tube([Vector((s * 0.085, -0.14, FZ - 0.015)), Vector((s * 0.09, -0.135, FZ - 0.08)), Vector((s * 0.085, -0.115, FZ - 0.15))], 0.011, 6), GLB, Matrix(), "Face", ang=80)
add(tube([Vector((0, -0.145, FZ + 0.06)), Vector((0, -0.17, FZ)), Vector((0.0, -0.165, FZ - 0.025))], 0.018, 8, lambda t: 0.6 + 0.7 * t), SK, Matrix(), "Face", ang=80)
add(sphere(0.05, 16, 10), EYE, T(0, -0.128, FZ - 0.115) @ Matrix.Diagonal((0.95, 0.45, 1.0, 1)), "Jaw", ang=80)
# 손: 유리에서 뻗어 틀을 쥠
for s, b in ((-1, "HandL"), (1, "HandR")):
    hz = CZ - 0.12 if s < 0 else CZ + 0.02
    add(tube(catmull([Vector((s * 0.14, 0.0, hz - 0.1)), Vector((s * 0.2, -0.12, hz - 0.08)), Vector((s * 0.33, -0.16, hz))], 7), 0.04, 10, lambda t: 0.85 + 0.25 * t), SK, Matrix(), b, ang=80); add(sphere(0.062, 14, 10), SK, T(s * 0.35, -0.155, hz + 0.01) @ Matrix.Diagonal((1.1, 0.8, 1.1, 1)), b, ang=80)
    for k in range(4): z = hz + 0.06 - k * 0.036; add(tube([Vector((s * 0.36, -0.165, z)), Vector((s * 0.43, -0.14, z + 0.008)), Vector((s * 0.475, -0.07, z + 0.004)), Vector((s * 0.485, -0.02, z))], 0.017, 7, lambda t: 1.1 - 0.4 * t), SK, Matrix(), b, ang=80)
rig({"Root": (0, 0, 0), "Body": (0, 0, 0.2), "Face": (0, 0, FZ), "Jaw": (0, -0.1, FZ - 0.085), "HandL": (-0.14, 0, CZ - 0.2), "HandR": (0.14, 0, CZ - 0.08)}, {"Body": "Root", "Face": "Body", "Jaw": "Face", "HandL": "Body", "HandR": "Body"})
clip("Idle", 72, {"Face": [(12, {"loc": (0.03, 0.01, 0.02), "rot": (0, 0.15, 0.08)}), (30, {"loc": (-0.03, 0, 0.05), "rot": (0, -0.15, -0.08)}), (48, {"loc": (0, 0.02, 0.0)}), (60, {"loc": (0.02, 0, 0.03)}), (72, {})], "Jaw": [(24, {}), (30, {"scl": (0.9, 1.6, 1)}), (38, {})], "HandL": pend(72, 0.04, 2, 6), "HandR": pend(72, 0.04, 2, 6), "Body": pend(72, 0.02, 1, 9)})
# Attack: 얼굴이 유리를 뚫고 튀어나와 비명
clip("Attack", 28, {"Face": [(7, {"loc": (0, 0, -0.06), "scl": (0.8, 0.8, 0.6)}), (12, {"loc": (0, -0.02, 0.5), "scl": (1.45, 1.5, 2.2)}), (18, {"loc": (0, -0.02, 0.45), "scl": (1.35, 1.45, 2.0)}), (28, {})], "Jaw": [(7, {}), (12, {"scl": (1.3, 2.4, 1.2), "loc": (0, -0.03, 0)}), (18, {"scl": (1.2, 2.2, 1.2), "loc": (0, -0.03, 0)}), (24, {}), (28, {})], "Body": [(7, {"rot": (-0.2, 0, 0)}), (12, {"rot": (0.24, 0, 0)}), (28, {})], "HandL": [(12, {"rot": (0, 0.3, 0)}), (28, {})], "HandR": [(12, {"rot": (0, -0.3, 0)}), (28, {})]})
# Attack2: 두 손이 길게 뻗어 움켜쥠
clip("Attack2", 28, {"HandL": [(7, {"rot": (0, -0.5, 0), "loc": (0, 0, -0.05)}), (12, {"rot": (-0.2, 0.9, 0), "loc": (0.05, 0.1, 0.45), "scl": (1.6, 1.6, 1.9)}), (17, {"rot": (-0.1, 1.2, 0), "loc": (0.12, 0.1, 0.45), "scl": (1.6, 1.6, 1.9)}), (28, {})], "HandR": [(7, {"rot": (0, 0.5, 0), "loc": (0, 0, -0.05)}), (12, {"rot": (-0.2, -0.9, 0), "loc": (-0.05, 0.0, 0.45), "scl": (1.6, 1.6, 1.9)}), (17, {"rot": (-0.1, -1.2, 0), "loc": (-0.12, 0.0, 0.45), "scl": (1.6, 1.6, 1.9)}), (28, {})], "Face": [(12, {"loc": (0, 0, 0.08), "scl": (1.1, 1.1, 1.2)}), (28, {})], "Body": [(7, {"rot": (-0.12, 0, 0)}), (12, {"rot": (0.14, 0, 0)}), (28, {})]})
basics(0.28, extra={"Hit": {"Face": [(3, {"loc": (0, 0, -0.06), "scl": (1.1, 0.8, 0.7)}), (9, {"loc": (0, 0, 0.05)}), (15, {})], "Jaw": [(3, {"scl": (1.2, 1.8, 1)}), (12, {})]}, "Block": {"HandL": [(4, {"rot": (0, 0.9, 0), "loc": (0, 0, 0.1), "scl": (1.3, 1.3, 1.2)}), (11, {"rot": (0, 0.9, 0), "loc": (0, 0, 0.1), "scl": (1.3, 1.3, 1.2)})], "HandR": [(4, {"rot": (0, -0.9, 0), "loc": (0, 0, 0.1), "scl": (1.3, 1.3, 1.2)}), (11, {"rot": (0, -0.9, 0), "loc": (0, 0, 0.1), "scl": (1.3, 1.3, 1.2)})]},
       "Death": {"Face": [(10, {"scl": (1.2, 1.3, 1.4), "loc": (0, 0, 0.1)}), (24, {"scl": (0.4, 0.4, 0.2), "loc": (0, 0, -0.05)}), (40, {"scl": (0.01, 0.01, 0.01), "loc": (0, 0, -0.05)})], "HandL": [(12, {"rot": (0, -0.5, 0)}), (24, {"scl": (0.3, 0.3, 0.3)}), (40, {"scl": (0.01, 0.01, 0.01)})], "HandR": [(12, {"rot": (0, 0.5, 0)}), (24, {"scl": (0.3, 0.3, 0.3)}), (40, {"scl": (0.01, 0.01, 0.01)})]}})
finish(OUT)
