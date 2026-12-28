# 「떨어진 깃눈」 = 곁눈(공작 보스 꼬리에서 떨어져 나온 것, 2026-12-29) → assets/models/monsters/sidelong.glb
# 솜털 공 하나에 큰 외눈, 꽁무니에 눈 달린 깃 하나. 보스전에선 딸린 적, 전설 책장에선 사서를 따라다닌다(js/stage/pet.js).
# 뼈: Root > Body > Lid, Tail, WingL, WingR, Tuft ; Root > FootL, FootR
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit import *
OUT = out_path(); begin(["Root", "Body", "Lid", "Tail", "WingL", "WingR", "Tuft", "FootL", "FootR"])
FUR, FUR_D, FUR_L, GREEN, GREEN_D = mat("Fur", "#2f8f9a"), mat("FurDark", "#1c5566"), mat("FurLight", "#8fdccf"), mat("Green", "#2fae7a"), mat("GreenDark", "#17605a")
GOLD, WHITE, PUP = mat("Gold", "#e8b24a"), mat("White", "#fff5e0"), mat("Pupil", "#120d1c"); IRIS = glow("Iris", "#ffb23a", 0.6)
Z = 0.42
b = sphere(0.3, 24, 16); add(b, FUR, T(0, 0, Z) @ Matrix.Diagonal((1.04, 0.96, 0.98, 1)), ang=80)
add(sphere(0.24, 20, 12), FUR_L, T(0, -0.085, Z - 0.09) @ Matrix.Diagonal((1.0, 0.92, 0.84, 1)), ang=80)
for i in range(11):   # 아랫단 솜털
    a = TAU * i / 11; add(cyl(0.062, 0.004, 0.13, 5), FUR_D if i % 2 else FUR, T(math.cos(a) * 0.215, math.sin(a) * 0.2, Z - 0.2) @ R('Z', a) @ R('Y', math.pi - 0.75), ang=80)
EY, EZ, ER = -0.255, Z + 0.06, 0.178   # 몸의 절반이 눈
add(ring(ER * 1.06, 0.026, 28, 8), GOLD, F(0, EY + 0.03, EZ, 0.12), "Body", ang=80); add(dome(ER, 0.42, 28, 11), WHITE, F(0, EY + 0.035, EZ, 0.12), "Body", ang=85)
add(dome(ER * 0.64, 0.42, 24, 9), IRIS, F(0.03, EY - 0.013, EZ + 0.014, 0.12), "Body", ang=85); add(dome(ER * 0.4, 0.45, 18, 7), PUP, F(0.036, EY - 0.036, EZ + 0.018, 0.12), "Body", ang=85); add(sphere(0.029, 8, 6), WHITE, T(-0.012, EY - 0.068, EZ + 0.066), "Body", ang=85)
lid = sphere(1, 24, 12); bmesh.ops.bisect_plane(lid, geom=lid.verts[:] + lid.edges[:] + lid.faces[:], plane_co=(0, 0, 0), plane_no=(0, 0, 1), clear_inner=True); lid.transform(Matrix.Diagonal((ER * 1.09, 0.125, ER * 1.08, 1))); add(lid, FUR_D, T(0, EY + 0.03, EZ + 0.004) @ R('X', -0.72), "Lid", ang=85)
bk = cyl(0.05, 0.004, 0.13, 4); bk.transform(R('Z', math.pi / 4)); add(bk, GOLD, T(0, -0.325, Z - 0.165) @ R('X', math.pi - 1.1), "Body", ang=25)
for i, a in enumerate((-0.45, 0.0, 0.45)): add(tube([Vector((0, 0, 0)), Vector((math.sin(a) * 0.06, 0.02, 0.09)), Vector((math.sin(a) * 0.15, 0.01, 0.15))], 0.021, 6, lambda t: 1 - 0.7 * t), FUR_L if i == 1 else FUR_D, T(0, 0, Z + 0.28), "Tuft", ang=80)
for s, w in ((-1, "WingL"), (1, "WingR")):
    for i in range(3): L = 0.2 - 0.035 * i; add(bevel_all(plate([(-0.045, 0), (0.045, 0), (0.05, -L * 0.6), (0, -L), (-0.05, -L * 0.6)], 0.026), 0.008, 1), FUR_D if i % 2 else GREEN, T(s * (0.3 - 0.005 * i), 0.06 - i * 0.05, Z + 0.06) @ R('Y', -s * 0.35) @ R('Z', HALF) @ R('Y', 0.35 - 0.2 * i), w, ang=40)
for s, w in ((-1, "FootL"), (1, "FootR")):
    rod((s * 0.1, 0, 0.2), (s * 0.1, -0.01, 0.03), 0.02, GOLD, blend(w, "Body", 0.1, 0.2))
    for i in (-1, 0, 1): add(tube([Vector((s * 0.1, 0, 0.03)), Vector((s * 0.1 + i * 0.035, -0.07, 0.025)), Vector((s * 0.1 + i * 0.05, -0.125, 0.015))], 0.018, 6, lambda t: 1.1 - 0.6 * t), GOLD, Matrix(), w, ang=80)
TB = Vector((0, 0.24, Z + 0.06)); gaze_feather(Matrix.Translation(TB) @ R('X', -0.38) @ R('Y', 0.1), 0.52, 0.12, "Tail", GREEN, GREEN_D, GOLD, WHITE, IRIS, PUP, look=(0.1, -0.05))
rig({"Root": (0, 0, 0), "Body": (0, 0, 0.2), "Lid": (0, EY + 0.03, EZ + 0.004), "Tail": TB, "WingL": (-0.29, 0.02, Z + 0.07), "WingR": (0.29, 0.02, Z + 0.07), "Tuft": (0, 0, Z + 0.27), "FootL": (-0.1, 0, 0.1), "FootR": (0.1, 0, 0.1)}, {"Body": "Root", "Lid": "Body", "Tail": "Body", "WingL": "Body", "WingR": "Body", "Tuft": "Body", "FootL": "Root", "FootR": "Root"})
lidk = lambda ks: {"Lid": [(f, {"rot": (a, 0, 0)}) for f, a in ks]}
wing = lambda ks: {"WingL": [(f, {"rot": (0, 0, -a)}) for f, a in ks], "WingR": [(f, {"rot": (0, 0, a)}) for f, a in ks]}
clip("Idle", 72, merge({"Body": [(9, {"scl": (1.03, 0.97, 1.03)}), (18, {}), (24, {"rot": (0, 0.4, 0.12)}), (38, {"rot": (0, 0.4, 0.12)}), (44, {"rot": (0, -0.3, -0.08)}), (58, {"rot": (0, -0.3, -0.08)}), (64, {})], "Tail": pend(72, 0.16, 2, 9), "Tuft": pend(72, 0.12, 3, 6, 0.0, 0)}, lidk([(0, 0), (20, 0), (22, 1.2), (25, 0), (40, 0), (42, 1.2), (45, 0.35), (58, 0.35), (62, 0), (72, 0)])))
# 웅크렸다가 튀어 올라 부리로 콕
clip("Attack", 22, merge({"Root": [(6, {"loc": (0, 0, -0.06)}), (10, {"loc": (0, 0.2, 0.2)}), (13, {"loc": (0, 0.14, 0.34)}), (17, {"loc": (0, 0.04, 0.1)})], "Body": [(6, {"rot": (-0.3, 0, 0), "scl": (1.12, 0.84, 1.12)}), (10, {"rot": (0.2, 0, 0), "scl": (0.93, 1.1, 0.93)}), (13, {"rot": (0.95, 0, 0)}), (17, {"rot": (0.2, 0, 0), "scl": (1.06, 0.93, 1.06)})], "Tail": [(6, {"rot": (0.5, 0, 0)}), (13, {"rot": (-0.7, 0, 0)})]}, wing([(0, 0), (6, 0.2), (10, 1.3), (13, 0.7), (22, 0)]), lidk([(0, 0), (6, 0.55), (12, -0.2), (22, 0)])))
clip("Attack2", 24, merge({"Body": [(6, {"rot": (0, -0.7, 0), "scl": (1.08, 0.9, 1.08)}), (13, {"rot": (0, 2.6, 0)}), (18, {"rot": (0, 0.3, 0)})], "Tail": [(6, {"rot": (0, 0, -0.5)}), (12, {"rot": (-0.9, 0, 0.6), "scl": (1.25, 1.25, 1.25)}), (18, {"rot": (0, 0, 0.1)})], "Root": [(12, {"loc": (0, 0.1, 0.22)}), (18, {})]}, wing([(0, 0), (12, 1.2), (24, 0)])))
basics(0.18, extra={"Run": {"FootL": [(4, {"rot": (0.7, 0, 0), "loc": (0, 0.05, 0.03)}), (12, {"rot": (-0.5, 0, 0)})], "FootR": [(4, {"rot": (-0.5, 0, 0)}), (12, {"rot": (0.7, 0, 0), "loc": (0, 0.05, 0.03)})], "Tail": [(4, {"rot": (-0.3, 0, 0.2)}), (12, {"rot": (-0.3, 0, -0.2)})], **wing([(0, 0.3), (4, 0.9), (8, 0.3), (12, 0.9), (16, 0.3)])}, "Hit": lidk([(0, 0), (3, 1.3), (10, 0.7), (15, 0)]), "Block": merge(lidk([(0, 0), (4, 1.25), (11, 1.25), (15, 0)]), {"Tail": [(4, {"rot": (0.9, 0, 0)}), (11, {"rot": (0.9, 0, 0)})]}), "Death": lidk([(0, 0), (8, -0.2), (24, 1.3), (40, 1.35)])})
finish(OUT)
