# 자작 적 「되풀이하는 축음기」(2026-12-25) → assets/models/monsters/gramophone.glb
# 나무 상자 앞판이 심술난 얼굴, 위에선 음반이 돌고, 커다란 나팔이 입처럼 벌어져 소리를 지른다. 옆구리 태엽 손잡이.
# 뼈: Root > Body > Disc , Neck(나팔 목) > Horn(나팔 입) , Crank , Needle
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from facekit import *
OUT = out_path(); begin(["Root", "Body", "Disc", "Neck", "Horn", "Crank", "Needle"])
WOOD, WOOD_D, GOLD, GOLD_D, HORN, HORN_I, DISC, LABEL, WHITE, PUPIL, STEEL = (mat("Wood", "#7d4327"), mat("WoodDark", "#4b2416"), mat("Gold", "#dba94a"), mat("GoldDark", "#8c6224"), mat("Horn", "#2f6d6a"), mat("HornIn", "#e8c987"), mat("Disc", "#1a171c"), mat("Label", "#b8372f"), mat("Eye", "#fff8ea"), mat("Pupil", "#1c1210"), mat("Steel", "#b6bcc4"))
L = 0.14; W, D, H = 0.72, 0.62, 0.36; TOP = L + H
b = cube(1, 1, 1)
for v in b.verts: k = 1.0 if v.co.z < 0 else 0.9; v.co = Vector((v.co.x * W * k, v.co.y * D * k, L + (v.co.z + 0.5) * H))
add(bevel_all(b, 0.03, 3), WOOD)
add(bevel_all(cube(W + 0.06, D + 0.06, 0.055), 0.02, 2), WOOD_D, T(0, 0, L + 0.03)); add(bevel_all(cube(W * 0.96, D * 0.96, 0.05), 0.018, 2), WOOD_D, T(0, 0, TOP + 0.005))
for sx in (-1, 1):
    for sy in (-1, 1): add(lathe([(0.03, 0.05), (0.035, 0.12), (0.028, 0.24), (0.034, 0.34)], 12), GOLD, T(sx * 0.33, sy * 0.28, L), ang=50); leg(sx * 0.27, sy * 0.22, L, 0.055, WOOD_D, GOLD_D, 0.15, 0.17)
FY = -D * 0.475
for s in (-1, 1): eye(s * 0.155, FY - 0.0, L + 0.235, 0.078, WHITE, PUPIL, look=(-s * 0.12, -0.05), ring=GOLD, lid=WOOD_D, mood=0.36)
for i in range(6): add(bevel_all(cube(0.022, 0.03, 0.075 + 0.02 * math.sin(i * 1.3)), 0.006, 1), GOLD, T(-0.125 + i * 0.05, FY - 0.022, L + 0.105))   # 격자 입
add(bevel_all(cube(0.36, 0.02, 0.12), 0.03, 2), DISC, T(0, FY - 0.012, L + 0.105))
# 음반
DZ = TOP + 0.05; DX, DY = -0.05, -0.05
add(cyl(0.05, 0.05, 0.04, 14), GOLD, T(DX, DY, TOP + 0.02)); add(cyl(0.265, 0.265, 0.018, 36), DISC, T(DX, DY, DZ), "Disc")
for r in (0.13, 0.17, 0.21, 0.245): add(ring(r, 0.004, 32, 4), STEEL if r == 0.17 else WOOD_D, T(DX, DY, DZ + 0.018), "Disc")
add(cyl(0.085, 0.085, 0.022, 24), LABEL, T(DX, DY, DZ), "Disc"); add(cyl(0.012, 0.01, 0.05, 8), GOLD, T(DX, DY, DZ), "Disc"); add(bevel_all(cube(0.06, 0.02, 0.005), 0.002, 1), WHITE, T(DX + 0.05, DY, DZ + 0.022), "Disc")
# 바늘 팔
add(sphere(0.035, 12, 8), GOLD, T(0.24, 0.2, DZ + 0.06), "Needle", ang=80); add(tube(catmull([Vector((0.24, 0.2, DZ + 0.06)), Vector((0.2, 0.08, DZ + 0.1)), Vector((0.12, -0.04, DZ + 0.09))], 6), 0.017, 8), GOLD, Matrix(), "Needle", ang=80); add(cyl(0.045, 0.045, 0.03, 16), STEEL, T(0.1, -0.06, DZ + 0.075) @ R('X', 0.4), "Needle"); add(cyl(0.004, 0.009, 0.05, 6), STEEL, T(0.09, -0.07, DZ + 0.02), "Needle")
# 나팔: 뒤에서 올라와 앞으로 굽음
N0 = Vector((0.0, 0.26, TOP + 0.02)); N1 = Vector((0.0, 0.16, 1.12))
add(tube(catmull([N0, Vector((0, 0.33, TOP + 0.22)), Vector((0, 0.3, 0.98)), N1], 7), 0.05, 12, lambda t: 0.75 + 0.5 * t), GOLD, Matrix(), "Neck", ang=80); add(ring(0.065, 0.02, 18, 8), GOLD_D, T(*N0), "Neck")
ax = Vector((0, -0.86, 0.32)).normalized(); MH = T(*N1) @ ax.to_track_quat('Z', 'Y').to_matrix().to_4x4()
prof = [(0.055, 0.0), (0.075, 0.1), (0.105, 0.2), (0.16, 0.29), (0.25, 0.36), (0.36, 0.4), (0.4, 0.405)]
def petals(pf, seg=48, n=8, amp=0.07, off=0.0):
    bm = lathe(pf, seg, False)
    for v in bm.verts:
        r = math.hypot(v.co.x, v.co.y); a = math.atan2(v.co.y, v.co.x); k = max(0, (r - 0.1) / 0.3); f = 1 + amp * k * math.cos(a * n); v.co.x *= f; v.co.y *= f; v.co.z += off
    return bm
def hw(co): d = (co - N1).dot(ax); t = max(0, min(1, d / 0.25)); return {"Neck": 1 - t, "Horn": t}
add(petals(prof), HORN, MH, hw, ang=80); add(petals([(r * 0.965, z) for r, z in prof], off=0.012), HORN_I, MH, hw, ang=80)
rim = [Vector((math.cos(a) * 0.4 * (1 + 0.07 * math.cos(a * 8)), math.sin(a) * 0.4 * (1 + 0.07 * math.cos(a * 8)), 0.408)) for a in [i / 64 * TAU for i in range(65)]]; add(tube(rim, 0.017, 6), GOLD, MH, "Horn", ang=80)
for i in range(8): a = (i + 0.5) / 8 * TAU; add(tube([Vector((math.cos(a) * r, math.sin(a) * r, z + 0.016)) for r, z in [(0.07, 0.1), (0.1, 0.2), (0.15, 0.285), (0.235, 0.355), (0.35, 0.402)]], 0.008, 5), GOLD_D, MH, "Horn", ang=80)
add(cyl(0.05, 0.05, 0.01, 16), DISC, MH @ T(0, 0, 0.09), "Horn")
# 태엽
CX = W / 2 * 0.95; add(cyl(0.03, 0.03, 0.09, 12), GOLD, T(CX - 0.02, 0.05, L + 0.18) @ R('Y', HALF), "Crank"); rod((CX + 0.06, 0.05, L + 0.18), (CX + 0.06, 0.05, L + 0.36), 0.016, STEEL, "Crank"); add(lathe([(0.018, 0), (0.03, 0.03), (0.03, 0.08), (0.015, 0.1)], 12), WOOD_D, T(CX + 0.05, 0.05, L + 0.36) @ R('Y', HALF), "Crank")
rig({"Root": (0, 0, 0), "Body": (0, 0, L), "Disc": (DX, DY, DZ), "Neck": tuple(N0), "Horn": tuple(N1), "Crank": (CX, 0.05, L + 0.18), "Needle": (0.24, 0.2, DZ + 0.06)}, {"Body": "Root", "Disc": "Body", "Neck": "Body", "Horn": "Neck", "Crank": "Body", "Needle": "Body"})
def spin(n, turns): return {"Disc": [(f, {"rot": (0, TAU * turns * f / n, 0)}) for f in range(0, n + 1, 4)] , "Crank": [(f, {"rot": (TAU * turns * 0.5 * f / n, 0, 0)}) for f in range(0, n + 1, 4)]}
clip("Idle", 48, merge(spin(48, 2), {"Horn": [(6, {"scl": (1.05, 1.05, 1.0)}), (12, {}), (18, {"scl": (1.05, 1.05, 1.0)}), (24, {}), (30, {"scl": (1.08, 1.08, 1.0)}), (36, {}), (42, {"scl": (1.04, 1.04, 1.0)})], "Neck": pend(48, 0.06, 1, 6), "Needle": pend(48, 0.05, 2, 4, axis=1), "Body": [(12, {"scl": (1.02, 0.97, 1.02)}), (24, {}), (36, {"scl": (1.02, 0.97, 1.02)})]}))
# Attack: 나팔을 뒤로 젖혔다 앞으로 내밀며 크게 고함
clip("Attack", 28, merge(spin(28, 3), {"Neck": [(7, {"rot": (-0.4, 0, 0), "scl": (1, 0.9, 1)}), (12, {"rot": (0.6, 0, 0), "loc": (0, 0, 0.12)}), (20, {"rot": (0.5, 0, 0), "loc": (0, 0, 0.12)}), (28, {})], "Horn": [(7, {"scl": (0.72, 0.72, 0.85)}), (12, {"scl": (1.45, 1.45, 1.3)}), (14, {"scl": (1.25, 1.25, 1.2)}), (16, {"scl": (1.42, 1.42, 1.3)}), (18, {"scl": (1.25, 1.25, 1.2)}), (20, {"scl": (1.35, 1.35, 1.2)}), (28, {})], "Body": [(7, {"rot": (-0.1, 0, 0), "scl": (1.04, 0.92, 1.04)}), (12, {"rot": (0.14, 0, 0)}), (28, {})]}))
# Attack2: 음반을 원반처럼 날렸다가 되받음
clip("Attack2", 30, {"Disc": [(0, {}), (6, {"loc": (0, 0.16, -0.1), "rot": (0, 2, 0)}), (12, {"loc": (0.05, 0.1, 1.0), "rot": (0.2, 9, 0), "scl": (1.25, 1, 1.25)}), (15, {"loc": (0, 0.1, 1.05), "rot": (0.1, 12, 0), "scl": (1.25, 1, 1.25)}), (24, {"loc": (0, 0.1, 0), "rot": (0, 17, 0)}), (30, {"rot": (0, TAU * 3, 0)})], "Needle": [(4, {"rot": (0, 1.0, 0)}), (24, {"rot": (0, 1.0, 0)}), (30, {})], "Body": [(6, {"rot": (-0.2, 0.25, 0)}), (11, {"rot": (0.22, -0.25, 0)}), (30, {})], "Neck": [(6, {"rot": (-0.2, 0, 0.2)}), (12, {"rot": (0.1, 0, -0.2)}), (30, {})]})
basics(0.34, extra={"Run": {"Neck": [(4, {"rot": (0.15, 0, 0.15)}), (12, {"rot": (0.15, 0, -0.15)})]}, "Hit": {"Neck": [(3, {"rot": (-0.45, 0, 0.2)}), (8, {"rot": (0.2, 0, -0.1)}), (15, {})], "Horn": [(3, {"scl": (0.75, 0.75, 0.9)}), (8, {"scl": (1.1, 1.1, 1)}), (15, {})], "Disc": [(4, {"loc": (0, 0.09, 0), "rot": (0.2, 0.5, 0.2)}), (9, {})]}, "Block": {"Neck": [(4, {"rot": (0.95, 0, 0)}), (11, {"rot": (0.95, 0, 0)})], "Horn": [(4, {"scl": (1.2, 1.2, 0.7)}), (11, {"scl": (1.2, 1.2, 0.7)})]},
       "Death": {"Neck": [(10, {"rot": (0.3, 0, 0)}), (22, {"rot": (-0.5, 0, 0.3)}), (40, {"rot": (0.2, 0, 0.5)})], "Horn": [(12, {"scl": (1.2, 1.2, 1)}), (24, {"scl": (0.8, 0.8, 0.8)}), (40, {"scl": (0.8, 0.8, 0.8)})], "Disc": [(8, {"loc": (0, 0.2, 0.1)}), (16, {"loc": (0, 0.45, 0.35), "rot": (0.5, 4, 0.3)}), (24, {"loc": (0.1, 0.2, 0.75), "rot": (1.4, 6, 0)}), (40, {"loc": (0.1, 0.1, 0.78), "rot": (1.5, 6, 0)})]}})
finish(OUT)
