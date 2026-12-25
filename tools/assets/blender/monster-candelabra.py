# 자작 적 「꺼지지 않는 촛대」(2026-12-25) → assets/models/monsters/candelabra.glb
# 굵은 가운데 초가 얼굴(흘러내린 촛농 눈썹·처진 입), 양팔 놋쇠 가지 끝에 작은 초. 불꽃 셋이 흔들린다. 불을 뿜거나 가지로 후려친다.
# 뼈: Root > Body > ArmL·ArmR(어깨) > FireL·FireR , Fire(머리 불꽃)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from facekit import *
OUT = out_path(); begin(["Root", "Body", "ArmL", "ArmR", "Fire", "FireL", "FireR"])
BR, BR_D, BR_L, WAX, WAX_D, FL, FL_I, WICK, WHITE, PUPIL, MOUTH = (mat("Brass", "#b8833a"), mat("BrassDark", "#6b451d"), mat("BrassLight", "#e6bf68"), mat("Wax", "#f1e3c6"), mat("WaxDark", "#d9bd8c"), glow("Flame", "#ff8a2a", 1.3), glow("FlameIn", "#ffe58a", 1.6), mat("Wick", "#2a1c18"), mat("Eye", "#ffffff"), mat("Pupil", "#2a1410"), mat("Mouth", "#5a2018"))
def flame(x, y, z, k, b):
    prof = [(0.012, 0), (0.05, 0.035), (0.07, 0.085), (0.058, 0.14), (0.032, 0.2), (0.012, 0.25), (0.001, 0.29)]
    f = lathe([(r * k, h * k) for r, h in prof], 12)
    for v in f.verts: t = v.co.z / (0.29 * k); v.co.x += math.sin(t * 3.0) * 0.022 * k
    add(f, FL, T(x, y, z), b, ang=80)
    g = lathe([(r * k * 0.6, h * k * 0.62) for r, h in prof], 10); add(g, FL_I, T(x, y - 0.045 * k, z + 0.012 * k), b, ang=80)
def drips(x, y, z0, r, n, b, seed=0, k=1.0):
    for i in range(n):
        a = i / n * TAU + seed; L = (0.09 + 0.12 * abs(math.sin(i * 2.3 + seed))) * k; w = 0.026 * k * (1 + 0.3 * math.sin(i * 1.7))
        px, py = x + math.cos(a) * r, y + math.sin(a) * r
        add(tube([Vector((px, py, z0 + 0.01)), Vector((px, py, z0 - L * 0.5)), Vector((px, py, z0 - L))], w, 8, lambda t: 0.75 + 0.45 * t), WAX, Matrix(), b, ang=80); add(sphere(w * 1.25, 10, 6), WAX, T(px, py, z0 - L), b, ang=80)
# 받침
add(lathe([(0.32, 0.0), (0.33, 0.04), (0.27, 0.075), (0.15, 0.1), (0.09, 0.16), (0.12, 0.2), (0.12, 0.23), (0.06, 0.27), (0.055, 0.36), (0.1, 0.42), (0.16, 0.45), (0.235, 0.47), (0.25, 0.5), (0.23, 0.51)], 28), BR, Matrix(), blend("Root", "Body", 0.08, 0.3), ang=45)
add(ring(0.31, 0.022, 28, 8), BR_L, T(0, 0, 0.05), "Root"); add(ring(0.122, 0.018, 24, 8), BR_L, T(0, 0, 0.215)); add(ring(0.24, 0.02, 28, 8), BR_L, T(0, 0, 0.5))
for i in range(3): a = i / 3 * TAU - HALF; add(bevel_all(cube(0.11, 0.13, 0.07), 0.025, 3), BR_D, T(math.cos(a) * 0.3, math.sin(a) * 0.3, 0.03) @ R('Z', a + HALF), "Root")
# 가운데 초 = 머리
add(lathe([(0.185, 0.5), (0.18, 0.56), (0.17, 0.75), (0.172, 0.95), (0.178, 1.02), (0.165, 1.045), (0.1, 1.03), (0.03, 1.025)], 26), WAX, ang=55); drips(0, 0, 1.03, 0.165, 9, "Body", 0.6)
add(lathe([(0.21, 0.5), (0.215, 0.52), (0.19, 0.55)], 20), WAX_D, ang=60)
add(cyl(0.012, 0.01, 0.07, 6), WICK, T(0, 0, 1.02)); flame(0, 0, 1.065, 1.15, "Fire")
for s in (-1, 1): eye(s * 0.078, -0.15, 0.82, 0.06, WHITE, PUPIL, look=(-s * 0.1, -0.1), ring=WAX_D, lid=WAX_D, mood=-0.32)
add(sphere(0.045, 14, 8), MOUTH, T(0, -0.155, 0.665) @ Matrix.Diagonal((1.3, 0.55, 0.85, 1)), ang=80); add(sphere(0.02, 10, 6), WAX_D, T(0, -0.185, 0.645) @ Matrix.Diagonal((1.3, 0.5, 0.7, 1)), ang=80)
# 가지 팔
for s, b, fb in ((-1, "ArmL", "FireL"), (1, "ArmR", "FireR")):
    P = catmull([Vector((s * 0.07, 0, 0.36)), Vector((s * 0.24, 0, 0.3)), Vector((s * 0.42, 0, 0.38)), Vector((s * 0.46, 0, 0.56)), Vector((s * 0.46, 0, 0.66))], 6)
    add(tube(P, 0.03, 10, lambda t: 1.15 - 0.35 * t), BR, Matrix(), b, ang=70); cu = [Vector((s * (0.3 + math.cos(a) * r), 0, 0.44 + math.sin(a) * r)) for a, r in [(-HALF + i * 0.45, 0.115 - i * 0.008) for i in range(12)]]; add(tube(cu, 0.016, 8), BR_L, Matrix(), b, ang=70)
    add(sphere(0.045, 12, 8), BR_L, T(s * 0.42, 0, 0.375), b, ang=80); add(lathe([(0.03, 0.62), (0.07, 0.65), (0.12, 0.665), (0.125, 0.69), (0.1, 0.69)], 20), BR, T(s * 0.46, 0, 0), b, ang=50)
    add(lathe([(0.075, 0.68), (0.072, 0.8), (0.075, 0.9), (0.06, 0.91), (0.02, 0.905)], 18), WAX, T(s * 0.46, 0, 0), b, ang=55); drips(s * 0.46, 0, 0.9, 0.068, 6, b, 1.2 + s, 0.62)
    add(cyl(0.008, 0.007, 0.05, 6), WICK, T(s * 0.46, 0, 0.9), b); flame(s * 0.46, 0, 0.935, 0.78, fb)
rig({"Root": (0, 0, 0), "Body": (0, 0, 0.2), "ArmL": (-0.08, 0, 0.36), "ArmR": (0.08, 0, 0.36), "Fire": (0, 0, 1.065), "FireL": (-0.46, 0, 0.935), "FireR": (0.46, 0, 0.935)}, {"Body": "Root", "ArmL": "Body", "ArmR": "Body", "Fire": "Body", "FireL": "ArmL", "FireR": "ArmR"})
def fires(n, k=1.0): 
    o = {}
    for j, b in enumerate(("Fire", "FireL", "FireR")): o[b] = [(f, {"scl": tuple(k * v for v in (1 + 0.07 * math.sin(f * 1.3 + j * 2), 1 + 0.14 * math.sin(f * 0.9 + j * 2.4), 1 + 0.07 * math.sin(f * 1.3 + j * 2))), "rot": (0.08 * math.sin(f * 0.7 + j), 0, 0.14 * math.sin(f * 0.55 + j * 1.7))} if f not in (0, n) else {}) for f in range(0, n + 1, 3)]
    return o
clip("Idle", 60, merge(fires(60), {"Body": [(15, {"rot": (0, 0, 0.03), "scl": (1.01, 0.985, 1.01)}), (30, {}), (45, {"rot": (0, 0, -0.03), "scl": (1.01, 0.985, 1.01)})], "ArmL": [(20, {"rot": (0, 0, 0.06)}), (40, {"rot": (0, 0, -0.03)})], "ArmR": [(20, {"rot": (0, 0, -0.06)}), (40, {"rot": (0, 0, 0.03)})]}))
# Attack: 몸을 뒤로 젖혔다 숙이며 머리 불꽃을 길게 뿜음
big = {"Fire": [(7, {"scl": (0.7, 0.5, 0.7)}), (12, {"scl": (2.1, 3.0, 2.1), "rot": (0.5, 0, 0)}), (16, {"scl": (1.9, 2.6, 1.9), "rot": (0.35, 0, 0.1)}), (21, {"scl": (1.1, 1.2, 1.1)}), (26, {})]}
clip("Attack", 26, merge(big, {"Body": [(7, {"rot": (-0.34, 0, 0), "scl": (1.04, 0.94, 1.04)}), (12, {"rot": (0.85, 0, 0), "loc": (0, 0, 0.1)}), (17, {"rot": (0.75, 0, 0), "loc": (0, 0, 0.1)}), (26, {})], "ArmL": [(7, {"rot": (0, 0.3, 0.2)}), (12, {"rot": (0, -0.5, -0.4)}), (26, {})], "ArmR": [(7, {"rot": (0, -0.3, -0.2)}), (12, {"rot": (0, 0.5, 0.4)}), (26, {})]}))
# Attack2: 몸을 비틀어 오른 가지로 크게 후려침
clip("Attack2", 26, {"Body": [(7, {"rot": (-0.1, 0.9, 0)}), (12, {"rot": (0.25, -1.1, 0), "loc": (0, 0, 0.14)}), (17, {"rot": (0.15, -1.0, 0), "loc": (0, 0, 0.12)}), (26, {})], "ArmR": [(7, {"rot": (0, 0.4, -0.5)}), (12, {"rot": (0, -0.5, 0.35)}), (26, {})], "ArmL": [(7, {"rot": (0, 0.2, 0.2)}), (12, {"rot": (0, -0.4, 0.4)}), (26, {})], "FireR": [(7, {"scl": (1.2, 1.3, 1.2), "rot": (0, 0, 0.4)}), (12, {"scl": (2, 2.2, 2), "rot": (0, 0, -0.7)}), (17, {"scl": (1.5, 1.6, 1.5)}), (26, {})]})
out = {b: [(6, {"scl": (1.3, 1.3, 1.3)}), (14 + i * 3, {"scl": (0.7, 0.5, 0.7)}), (20 + i * 3, {"scl": (0.02, 0.02, 0.02)}), (40, {"scl": (0.02, 0.02, 0.02)})] for i, b in enumerate(("FireL", "FireR", "Fire"))}
basics(0.3, death=merge(out, {"Body": [(8, {"rot": (-0.2, 0, 0)}), (16, {"rot": (0.1, 0, 0.1)}), (26, {"rot": (0.55, 0, 0.12), "scl": (1.05, 0.86, 1.05)}), (40, {"rot": (0.62, 0, 0.12), "scl": (1.12, 0.74, 1.12)})], "ArmL": [(26, {"rot": (0, 0, 0.75)}), (40, {"rot": (0, 0, 0.85)})], "ArmR": [(26, {"rot": (0, 0, -0.75)}), (40, {"rot": (0, 0, -0.85)})]}),
       extra={"Run": {b: [(4, {"rot": (-0.5, 0, 0)}), (12, {"rot": (-0.5, 0, 0)})] for b in ("Fire", "FireL", "FireR")}, "Hit": {b: [(3, {"scl": (0.6, 0.45, 0.6), "rot": (-0.5, 0, 0)}), (9, {"scl": (1.2, 1.3, 1.2)}), (15, {})] for b in ("Fire", "FireL", "FireR")}, "Block": {"ArmL": [(4, {"rot": (0, -1.1, -0.2)}), (11, {"rot": (0, -1.1, -0.2)})], "ArmR": [(4, {"rot": (0, 1.1, 0.2)}), (11, {"rot": (0, 1.1, 0.2)})]}})
finish(OUT)
