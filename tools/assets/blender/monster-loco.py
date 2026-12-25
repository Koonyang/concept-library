# 자작 적 「멈추지 않는 기관차」(2026-12-25) → assets/models/monsters/loco.glb
# 짧고 통통한 증기 기관차. 둥근 앞판이 얼굴, 전조등이 이마 눈, 배장기가 이빨. 굴뚝에서 뭉게 연기, 바퀴가 돈다.
# 뼈: Root > Body > Stack(굴뚝), Smoke , WheelF, WheelB , Jaw
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from facekit import *
OUT = out_path(); begin(["Root", "Body", "Jaw", "Stack", "Smoke", "WF", "WB", "Rod"])
GR, GR_D, BLK, BLK_L, BRASS, RED, EYE, PUP, LAMP, SMK, MOUTH, WIN = (mat("Green", "#2f6a55"), mat("GreenDark", "#1f4539"), mat("Black", "#26282e"), mat("BlackLight", "#4a4e58"), mat("Brass", "#d2a245"), mat("Red", "#b0342c"), mat("Eye", "#fbf5e4"), mat("Pupil", "#17120f"), glow("Lamp", "#ffe08a", 1.2), mat("Smoke", "#c9ccd2"), mat("Mouth", "#1a0f10"), glow("Window", "#ffb84a", 0.8))
BZ = 0.66
# 차대·보일러(앞 -y)
add(bevel_all(cube(0.62, 1.12, 0.12), 0.03, 2), RED, T(0, 0.08, 0.34)); add(cyl(0.33, 0.33, 0.74, 28), GR, T(0, 0.22, BZ) @ R('X', HALF), "Body"); add(cyl(0.355, 0.355, 0.17, 28), BLK, T(0, -0.36, BZ) @ R('X', HALF), "Body")
for y in (-0.38, -0.12, 0.14): add(ring(0.34 if y > -0.3 else 0.36, 0.02, 30, 8), BRASS, T(0, y, BZ) @ R('X', HALF), "Body")
# 얼굴 앞판
FY = -0.54
add(cyl(0.34, 0.32, 0.035, 30), BLK_L, F(0, FY + 0.02, BZ), "Body")
for i in range(12): a = i / 12 * TAU; add(dome(0.02, 0.7, 8, 4), BRASS, F(math.cos(a) * 0.31, FY - 0.012, BZ + math.sin(a) * 0.31), "Body")
eye(-0.125, FY - 0.04, BZ + 0.07, 0.098, EYE, PUP, look=(0.1, -0.12), ring=BRASS, bone="Body", lid=BLK, mood=0.42); eye(0.125, FY - 0.04, BZ + 0.07, 0.098, EYE, PUP, look=(-0.1, -0.12), ring=BRASS, bone="Body", lid=BLK, mood=0.42)
add(sphere(0.045, 12, 8), BRASS, T(0, FY - 0.035, BZ - 0.02), "Body", ang=80); mo = sphere(0.12, 18, 8); add(mo, MOUTH, T(0, FY - 0.0, BZ - 0.14) @ Matrix.Diagonal((1.5, 0.35, 0.55, 1)), "Body", ang=80); teeth(-0.15, 0.15, FY - 0.032, BZ - 0.105, 6, 0.045, EYE, "Body")
# 전조등
add(cyl(0.1, 0.12, 0.16, 18), BRASS, F(0, -0.42, BZ + 0.43), "Body"); add(dome(0.1, 0.4, 18, 8), LAMP, F(0, -0.575, BZ + 0.43), "Body", ang=80)
# 배장기 = 아래턱
for i in range(7): x = (i - 3) * 0.095; add(bevel_all(cube(0.055, 0.045, 0.3), 0.012, 1), RED, T(x, -0.62 + abs(i - 3) * 0.035, 0.2) @ R('X', -0.5), "Jaw")
add(bevel_all(cube(0.72, 0.1, 0.09), 0.025, 2), RED, T(0, -0.53, 0.34), "Jaw"); add(bevel_all(cube(0.6, 0.06, 0.05), 0.015, 1), BRASS, T(0, -0.68, 0.09), "Jaw")
for s in (-1, 1): add(cyl(0.055, 0.055, 0.1, 14), BLK_L, F(s * 0.25, -0.56, 0.35), "Jaw"); add(cyl(0.075, 0.075, 0.03, 14), BRASS, F(s * 0.25, -0.65, 0.35), "Jaw")
# 굴뚝·종·돔
add(lathe([(0.085, 0.0), (0.08, 0.16), (0.12, 0.27), (0.165, 0.33), (0.15, 0.37), (0.1, 0.37)], 20), BLK, T(0, -0.33, BZ + 0.3), "Stack", ang=45) if False else add(lathe([(0.085, 0.0), (0.08, 0.16), (0.12, 0.27), (0.165, 0.33), (0.15, 0.37), (0.1, 0.37)], 20), BLK, T(0, -0.18, BZ + 0.3), "Stack", ang=45)
add(ring(0.155, 0.018, 22, 8), BRASS, T(0, -0.18, BZ + 0.65), "Stack"); add(dome(0.12, 1.1, 18, 10), BRASS, T(0, 0.1, BZ + 0.29), "Body", ang=80)
for i, (x, y, z, r) in enumerate(((0, 0, 0.04, 0.1), (0.07, 0.05, 0.16, 0.12), (-0.05, 0.12, 0.28, 0.135), (0.06, 0.2, 0.4, 0.11), (-0.02, 0.28, 0.5, 0.08))): add(sphere(r, 14, 10), SMK, T(x, -0.18 + y, BZ + 0.7 + z), "Smoke", ang=80)
# 기관실
add(bevel_all(cube(0.72, 0.42, 0.72), 0.04, 2), GR, T(0, 0.46, 0.78)); add(bevel_all(cube(0.86, 0.58, 0.08), 0.035, 2), BLK, T(0, 0.45, 1.17)); add(bevel_all(cube(0.74, 0.44, 0.05), 0.015, 1), BRASS, T(0, 0.46, 0.5))
for s in (-1, 1): add(bevel_all(cube(0.02, 0.22, 0.24), 0.008, 1), WIN, T(s * 0.36, 0.46, 0.92)); add(bevel_all(cube(0.17, 0.02, 0.17), 0.006, 1), WIN, T(s * 0.22, 0.245, 1.02))
# 바퀴
for y, b, r in ((-0.22, "WF", 0.18), (0.36, "WB", 0.22)):
    for s in (-1, 1):
        M = T(s * 0.36, y, r) @ R('Y', HALF); add(cyl(r, r, 0.08, 24), BLK, M @ T(0, 0, -0.04), b); add(ring(r * 0.8, 0.02, 24, 6), RED, M @ T(0, 0, s * 0.045), b)
        for i in range(3): add(cube(r * 1.5, 0.03, 0.03), RED, M @ T(0, 0, s * 0.04) @ R('Z', i * math.pi / 3), b)
        add(cyl(0.045, 0.045, 0.05, 12), BRASS, M @ T(0, 0, s * 0.055 - 0.025), b)
for s in (-1, 1): add(bevel_all(cube(0.03, 0.62, 0.05), 0.01, 1), BRASS, T(s * 0.435, 0.07, 0.21), "Rod")
rig({"Root": (0, 0, 0), "Body": (0, 0.1, 0.34), "Jaw": (0, -0.42, 0.34), "Stack": (0, -0.18, BZ + 0.3), "Smoke": (0, -0.18, BZ + 0.68), "WF": (0, -0.22, 0.18), "WB": (0, 0.36, 0.22), "Rod": (0, 0.07, 0.21)}, {"Body": "Root", "Jaw": "Body", "Stack": "Body", "Smoke": "Stack", "WF": "Root", "WB": "Root", "Rod": "Root"})
def roll(ks): return {"WF": [(f, {"rot": (a, 0, 0)}) for f, a in ks], "WB": [(f, {"rot": (a, 0, 0)}) for f, a in ks], "Rod": [(f, {"loc": (0, 0.05 * math.cos(a), 0.05 * math.sin(a))}) for f, a in ks]}
def spin(n, w): return roll([(f, TAU * w * f / n) for f in range(0, n + 1, max(1, n // (w * 8)))])
def puff(n, w=2, a=1.0): return {"Smoke": [(f, {"scl": (1 + 0.14 * a * math.sin(TAU * w * f / n),) * 3, "loc": (0, 0.05 * a * (1 - math.cos(TAU * w * f / n)), 0)}) for f in range(0, n + 1, max(1, n // (w * 6)))], "Stack": [(f, {"scl": (1 + 0.05 * a * math.sin(TAU * w * f / n), 1 - 0.07 * a * math.sin(TAU * w * f / n), 1 + 0.05 * a * math.sin(TAU * w * f / n))}) for f in range(0, n + 1, max(1, n // (w * 6)))]}
clip("Idle", 48, merge({"Body": [(f, {"scl": (1 + 0.012 * math.sin(TAU * f / 12), 1 - 0.018 * math.sin(TAU * f / 12), 1)}) for f in range(0, 49, 3)], "Jaw": [(20, {}), (24, {"rot": (0.18, 0, 0)}), (30, {}), (48, {})]}, puff(48), roll([(0, 0), (48, 0)])))
clip("Run", 16, merge(spin(16, 1), puff(16, 1, 1.4), {"Body": [(4, {"loc": (0, 0.025, 0), "rot": (0.03, 0, 0)}), (8, {}), (12, {"loc": (0, 0.025, 0), "rot": (0.03, 0, 0)}), (16, {})]}))
clip("Attack", 26, merge({"Root": [(8, {"loc": (0, 0, -0.26)}), (12, {"loc": (0, 0.02, 0.5)}), (17, {"loc": (0, 0, 0.42)}), (26, {})], "Body": [(8, {"rot": (-0.14, 0, 0), "scl": (1.04, 1.03, 0.94)}), (12, {"rot": (0.12, 0, 0), "scl": (0.97, 0.97, 1.08)}), (14, {"rot": (0.05, 0, 0), "scl": (1.08, 1.05, 0.88)}), (18, {}), (26, {})], "Jaw": [(8, {"rot": (0.35, 0, 0)}), (12, {"rot": (0.5, 0, 0)}), (14, {"rot": (-0.05, 0, 0)}), (26, {})]}, roll([(0, 0), (4, -1.2), (8, -2.4), (10, 1.5), (12, 5), (17, 4.4), (22, 2), (26, 0)]), puff(26, 2, 1.6)))
clip("Attack2", 28, {"Body": [(8, {"scl": (1.06, 0.94, 1.0), "rot": (0.08, 0, 0)}), (13, {"scl": (0.97, 1.06, 1), "rot": (-0.2, 0, 0)}), (20, {"rot": (-0.1, 0, 0)}), (28, {})], "Stack": [(8, {"scl": (1.2, 0.7, 1.2)}), (12, {"scl": (0.9, 1.35, 0.9), "rot": (0.45, 0, 0)}), (18, {"scl": (1, 1.1, 1), "rot": (0.3, 0, 0)}), (28, {})], "Smoke": [(8, {"scl": (0.6, 0.5, 0.6)}), (12, {"scl": (1.4, 1.4, 1.4), "loc": (0, 0.15, 0.25), "rot": (0.7, 0, 0)}), (18, {"scl": (1.6, 1.4, 1.6), "loc": (0, 0.12, 0.45), "rot": (0.9, 0, 0)}), (23, {"scl": (0.4, 0.4, 0.4)}), (28, {})], "Jaw": [(12, {"rot": (0.4, 0, 0)}), (28, {})], "WF": [(28, {})], "WB": [(28, {})]})
basics(0.6, only=("Hit", "Block", "Dodge"), extra={"Hit": {"Jaw": [(3, {"rot": (0.4, 0, 0)}), (15, {})], "Stack": [(3, {"rot": (-0.4, 0, 0.2)}), (9, {"rot": (0.2, 0, 0)}), (15, {})]}, "Block": {"Jaw": [(4, {"rot": (-0.5, 0, 0), "loc": (0, 0.06, 0.05)}), (11, {"rot": (-0.5, 0, 0), "loc": (0, 0.06, 0.05)})]}, "Dodge": roll([(0, 0), (5, -2.5), (10, -2.6), (15, 0)])})
clip("Death", 40, {"Root": [(8, {"rot": (0, 0, 0.12)}), (14, {"rot": (0, 0, -0.1)}), (24, {"loc": (0.3, 0.24, 0), "rot": (0, 0, -1.45)}), (27, {"loc": (0.28, 0.26, 0), "rot": (0, 0, -1.36)}), (30, {"loc": (0.3, 0.24, 0), "rot": (0, 0, -1.45)}), (40, {"loc": (0.3, 0.24, 0), "rot": (0, 0, -1.45)})], "WF": [(24, {"rot": (3, 0, 0)}), (40, {"rot": (5, 0, 0)})], "WB": [(24, {"rot": (3, 0, 0)}), (40, {"rot": (5, 0, 0)})], "Smoke": [(10, {"scl": (1.4, 1.4, 1.4)}), (26, {"scl": (0.7, 0.7, 0.7)}), (36, {"scl": (0.02, 0.02, 0.02)}), (40, {"scl": (0.02, 0.02, 0.02)})], "Jaw": [(24, {"rot": (0.5, 0, 0)}), (40, {"rot": (0.55, 0, 0)})], "Stack": [(26, {"rot": (0, 0, 0.4)}), (40, {"rot": (0, 0, 0.4)})]})
finish(OUT)
