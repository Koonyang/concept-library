# 자작 적 모델 「멈춰 선 작업장」(2026-12-18) → assets/models/monsters/workshop.glb
# 실행: npm run assets:workshop. 공용 도구 mkit.py
# 멈춘 공장 기계: 무한궤도 위 노란 기계 몸통, 압력계 두 개가 눈(바늘 = 눈동자, 위에 찡그린 철판 눈썹), 이를 앙다문 환기 격자 입,
# 왼쪽 옆구리 큰 톱니(걸려서 덜컥덜컥), 뒤 굴뚝, 오른쪽 유압 팔 끝 망치, 몸에 붙은 작업 중지 테이프.
# 뼈: Root(궤도) > Body > Gear·NeedleL·NeedleR·Arm > Hammer
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mkit import *
OUT = out_path()
begin(["Root", "Body", "Gear", "NeedleL", "NeedleR", "Arm", "Hammer"])

YEL, YEL_D, GRAY, GRAY_D, TREAD, GAUGE, RIM, NEEDLE, INK, TAPE_Y, TAPE_K, STEEL, RUST, LAMP = (
    mat("Main", "#e0a92a", 0.45), mat("Main_Dark", "#9c711a", 0.5), mat("Gray", "#59616b", 0.4), mat("GrayDark", "#30353c", 0.5),
    mat("Tread", "#1f2226", 0.8), mat("Gauge", "#f1ebdc", 0.3), mat("Rim", "#c9ced4", 0.25), mat("Needle", "#d22f27", 0.3),
    mat("Ink", "#15171a", 0.4), mat("TapeY", "#f5d11e", 0.6), mat("TapeK", "#1b1c1e", 0.6), mat("Steel", "#aab2bb", 0.3),
    mat("Rust", "#8b4a28", 0.8), mat("Lamp", "#ff4434", 0.2))

TH = 0.24                       # 궤도 높이(몸 바닥)
W, D, H = 0.78, 0.6, 0.78
Z0, Z1 = TH, TH + H
FY = -D / 2

# ---------- 궤도 둘 ----------
for s in (-1, 1):
    x = s * (W / 2 - 0.08)
    tr = bevel_all(cube(0.17, D + 0.16, TH - 0.02), 0.08, 3)
    add(tr, TREAD, T(x, 0, TH / 2), "Root", ang=50)
    for k in range(4):
        add(cyl(0.065, 0.065, 0.03, 16), GRAY, T(x + s * 0.09, -0.24 + k * 0.16, TH / 2) @ R('Y', math.pi / 2), "Root")
        add(cyl(0.02, 0.02, 0.035, 8), STEEL, T(x + s * 0.1, -0.24 + k * 0.16, TH / 2) @ R('Y', math.pi / 2), "Root")
    for k in range(9):   # 궤도 마디
        add(cube(0.18, 0.025, 0.012), GRAY_D, T(x, -0.32 + k * 0.08, TH - 0.015), "Root")
add(bevel_all(cube(W - 0.2, D - 0.1, 0.06), 0.015, 1), GRAY_D, T(0, 0, TH - 0.02), blend("Root", "Body", TH - 0.05, TH))

# ---------- 몸통 ----------
add(bevel_all(cube(W, D, H), 0.05, 3), YEL, T(0, 0, Z0 + H / 2))
add(bevel_all(cube(W + 0.03, D + 0.03, 0.06), 0.015, 2), GRAY_D, T(0, 0, Z1))
add(bevel_all(cube(W + 0.03, D + 0.03, 0.05), 0.015, 2), GRAY_D, T(0, 0, Z0 + 0.03))
for sx in (-1, 1):   # 모서리 리벳
    for z in (Z0 + 0.1, Z1 - 0.1):
        add(dome(0.016, 0.8, 8, 4), STEEL, T(sx * (W / 2 - 0.05), FY - 0.002, z) @ R('X', math.pi / 2))
# 눈: 압력계 둘(왼쪽이 더 큼), 바늘 = 눈동자
EZ = Z1 - 0.2
EYES = ((-1, 0.17, 0.125, "NeedleL"), (1, 0.15, 0.1, "NeedleR"))
for s, ex, r, nb in EYES:
    x = s * ex
    add(bevel_all(cyl(r + 0.025, r + 0.02, 0.04, 24), 0.01, 1), RIM, T(x, FY + 0.005, EZ) @ R('X', math.pi / 2))
    add(cyl(r, r, 0.01, 24), GAUGE, T(x, FY - 0.03, EZ) @ R('X', math.pi / 2))
    for k in range(9):   # 눈금
        a = math.radians(-135 + k * 33.75)
        add(cube(0.008, 0.006, 0.025 if k % 2 == 0 else 0.015), INK, T(x + math.sin(a) * r * 0.8, FY - 0.038, EZ + math.cos(a) * r * 0.8) @ R('Y', a))
    add(slab := cube(0.012, 0.008, r * 0.85), NEEDLE, T(x, FY - 0.045, EZ + r * 0.38), nb)
    add(cyl(0.018, 0.018, 0.012, 10), INK, T(x, FY - 0.05, EZ) @ R('X', math.pi / 2), nb)
    # 찡그린 철판 눈썹: 바깥이 높다
    add(bevel_all(cube(r * 2.2, 0.05, 0.05), 0.012, 1), GRAY_D, T(x + s * 0.01, FY - 0.03, EZ + r + 0.05) @ R('Y', s * -0.32))
# 입: 환기 격자(앙다문 이)
MZ = Z0 + 0.25
add(bevel_all(cube(0.44, 0.03, 0.17), 0.015, 1), GRAY_D, T(0, FY - 0.008, MZ))
for k in range(7):
    add(cube(0.03, 0.02, 0.12), STEEL, T(-0.18 + k * 0.06, FY - 0.025, MZ))
# 작업 중지 테이프(왼쪽 아래 → 오른쪽 위로 비스듬히 두 줄 엇갈림)
def tape(x0, z0, x1, z1):
    L = math.hypot(x1 - x0, z1 - z0); a = math.atan2(z1 - z0, x1 - x0)
    M = T((x0 + x1) / 2, FY - 0.016, (z0 + z1) / 2) @ R('Y', -a)
    add(cube(L, 0.006, 0.06), TAPE_Y, M)
    for k in range(int(L / 0.07)):
        add(cube(0.03, 0.006, 0.062), TAPE_K, M @ T(-L / 2 + 0.04 + k * 0.07, -0.003, 0) @ R('Y', 0.6))
tape(-W / 2 + 0.02, Z0 + 0.05, -0.05, Z0 + 0.44)
tape(W / 2 - 0.02, Z0 + 0.09, 0.08, Z0 + 0.42)
# 녹 자국
for (x, z) in ((-0.3, Z0 + 0.5), (0.32, Z0 + 0.36)):
    add(cube(0.07, 0.006, 0.05), RUST, T(x, FY - 0.004, z) @ R('Y', 0.4))

# ---------- 굴뚝 + 경고등 ----------
add(cyl(0.07, 0.06, 0.42, 16), GRAY, T(0.2, 0.12, Z1))
add(cyl(0.09, 0.09, 0.05, 16), GRAY_D, T(0.2, 0.12, Z1 + 0.42))
add(cyl(0.075, 0.075, 0.06, 16), RUST, T(0.2, 0.12, Z1 + 0.15))
add(cyl(0.05, 0.05, 0.04, 12), GRAY_D, T(-0.22, 0.1, Z1 + 0.02))
add(dome(0.05, 1.0, 14, 7), LAMP, T(-0.22, 0.1, Z1 + 0.06), ang=80)

# ---------- 왼쪽 큰 톱니 ----------
GX, GZ = -W / 2 - 0.02, Z0 + 0.42
def gear(r, teeth, th):
    bm = new(); pts = []
    for i in range(teeth * 4):
        a = i / (teeth * 4) * TAU; rr = r if (i % 4) in (1, 2) else r * 0.84
        pts.append((math.cos(a) * rr, math.sin(a) * rr))
    f = [bm.verts.new((th / 2, y, z)) for y, z in pts]; b = [bm.verts.new((-th / 2, y, z)) for y, z in pts]; n = len(pts)
    for i in range(n): j = (i + 1) % n; bm.faces.new((f[i], f[j], b[j], b[i]))
    bm.faces.new(f[::-1]); bm.faces.new(b); return bm
add(gear(0.27, 12, 0.05), GRAY, T(GX - 0.02, 0.02, GZ), "Gear", ang=30)
add(cyl(0.09, 0.09, 0.07, 16), GRAY_D, T(GX - 0.06, 0.02, GZ) @ R('Y', math.pi / 2), "Gear")
for k in range(4):
    a = k / 4 * TAU
    add(cyl(0.035, 0.035, 0.06, 10), GRAY_D, T(GX - 0.03, 0.02 + math.cos(a) * 0.16, GZ + math.sin(a) * 0.16) @ R('Y', math.pi / 2), "Gear")
add(cube(0.03, 0.1, 0.06), RUST, T(GX - 0.06, 0.2, GZ + 0.2) @ R('X', 0.6))   # 톱니에 낀 쇠막대(멈춘 까닭)

# ---------- 오른쪽 유압 팔 + 망치 ----------
AX, AZ = W / 2 + 0.03, Z1 - 0.15
add(bevel_all(cube(0.08, 0.18, 0.18), 0.02, 1), GRAY_D, T(AX, 0.02, AZ))
A0 = Vector((AX + 0.06, 0.02, AZ)); A1 = A0 + Vector((0.12, -0.12, -0.08))
add(sphere(0.06, 14, 8), GRAY, T(*A0), "Arm")
add(tube([A0, A1], 0.05, 12), YEL_D, Matrix(), "Arm")
add(tube([A0 + Vector((0.02, 0, 0.0)), A1 + Vector((0.0, 0.0, 0.0))], 0.03, 10), STEEL, T(0.03, 0, 0.05), "Arm")
add(sphere(0.05, 12, 6), GRAY, T(*A1), "Hammer")
A2 = A1 + Vector((0.02, -0.26, -0.02))
add(tube([A1, A2], 0.035, 10), STEEL, Matrix(), "Hammer")
add(bevel_all(cube(0.28, 0.14, 0.15), 0.03, 2), GRAY_D, T(*(A2 + Vector((0, -0.04, 0)))), "Hammer")
add(bevel_all(cube(0.06, 0.16, 0.17), 0.01, 1), STEEL, T(*(A2 + Vector((-0.15, -0.04, 0)))), "Hammer")
add(bevel_all(cube(0.06, 0.16, 0.17), 0.01, 1), STEEL, T(*(A2 + Vector((0.15, -0.04, 0)))), "Hammer")

# ---------- 뼈 ----------
rig({"Root": (0, 0, 0), "Body": (0, 0, TH), "Gear": (GX, 0.02, GZ),
     "NeedleL": (-0.17, FY - 0.045, EZ), "NeedleR": (0.15, FY - 0.045, EZ), "Arm": tuple(A0), "Hammer": tuple(A1)},
    {"Body": "Root", "Gear": "Body", "NeedleL": "Body", "NeedleR": "Body", "Arm": "Body", "Hammer": "Arm"})

# 바늘은 앞(-y)을 보는 판 위에서 돌아야 함 → 뼈 좌표 z(앞) 축 = 기울기 축
def needles(*fk):
    return {"NeedleL": [(f, {"rot": (0, 0, a)}) for f, a, b in fk], "NeedleR": [(f, {"rot": (0, 0, b)}) for f, a, b in fk]}
def gear_ticks(frames, every=8, step=0.26, start=0.0):
    """걸린 톱니: 덜컥 돌았다가 살짝 되돌아옴"""
    out = []; a = start
    for f in range(0, frames + 1, every):
        out.append((f, {"rot": (a, 0, 0)}))
        if f + 2 <= frames: out.append((f + 2, {"rot": (a + step * 1.2, 0, 0)}))
        if f + 4 <= frames: out.append((f + 4, {"rot": (a + step, 0, 0)}))
        a += step
    return out

clip("Idle", 48, merge(
    {"Gear": gear_ticks(48)},
    needles((0, 0.4, -0.3), (6, 0.55, -0.2), (10, 0.35, -0.45), (16, 0.6, -0.25), (24, 0.4, -0.3), (30, 0.5, -0.1), (36, 0.3, -0.4), (42, 0.55, -0.2), (48, 0.4, -0.3)),
    {"Body": rattle(0, 48, 3, 0.012), "Hammer": [(10, {"rot": (0.05, 0, 0)}), (24, {}), (34, {"rot": (0.05, 0, 0)})]}))

clip("Run", 16, merge({"Root": rattle(0, 16, 2, 0.02), "Gear": gear_ticks(16, 4, 0.4)},
    {"Body": [(4, {"rot": (0.05, 0, 0)}), (12, {"rot": (0.03, 0, 0)})]}))

# Attack: 유압 팔을 들어 망치를 앞으로 내리찍음
clip("Attack", 24, merge(
    {"Arm": [(6, {"rot": (-0.7, 0, 0.3)}), (11, {"rot": (0.6, 0, 0.1)}), (14, {"rot": (0.5, 0, 0.1)}), (24, {})],
     "Hammer": [(6, {"rot": (-0.5, 0, 0)}), (11, {"rot": (0.7, 0, 0)}), (14, {"rot": (0.6, 0, 0)}), (24, {})],
     "Body": [(6, {"rot": (-0.06, 0.15, 0)}), (11, {"loc": (0, 0, 0.08), "rot": (0.08, -0.15, 0)}), (24, {})]},
    needles((0, 0.4, -0.3), (8, 1.4, -1.2), (12, 2.2, -2.0), (20, 0.6, -0.4), (24, 0.4, -0.3))))

# Attack2: 증기를 뿜듯 들썩였다가 궤도로 들이받음, 톱니가 확 돌아감
clip("Attack2", 24, merge(
    {"Root": [(5, {"loc": (0, 0, -0.06)}), (10, {"loc": (0, 0.04, 0.34), "rot": (0.1, 0, 0)}), (14, {"loc": (0, 0, 0.3)}), (24, {})],
     "Body": [(5, {"scl": (1.05, 0.93, 1.05)}), (8, {"scl": (0.97, 1.06, 0.97)}), (12, {}), (24, {})],
     "Gear": [(0, {}), (14, {"rot": (TAU * 0.6, 0, 0)}), (24, {"rot": (TAU * 0.6, 0, 0)})]},
    needles((0, 0.4, -0.3), (6, 2.3, -2.3), (14, 2.1, -2.0), (24, 0.4, -0.3))))

clip("Hit", 15, merge(
    {"Body": [(3, {"loc": (0, 0, -0.06), "rot": (-0.14, 0, 0.06)}), (8, {"rot": (0.03, 0, -0.02)}), (15, {})],
     "Arm": [(3, {"rot": (-0.3, 0, 0.2)}), (9, {"rot": (0.1, 0, 0)})], "Gear": [(3, {"rot": (-0.3, 0, 0)}), (8, {})]},
    needles((0, 0.4, -0.3), (3, -1.0, 1.0), (8, 0.8, -0.6), (15, 0.4, -0.3))))

clip("Block", 15, {"Body": [(4, {"rot": (-0.05, 0, 0), "scl": (1.03, 0.93, 1.03)}), (11, {"rot": (-0.05, 0, 0), "scl": (1.03, 0.93, 1.03)})],
                   "Arm": [(4, {"rot": (0.2, 0, -0.5)}), (11, {"rot": (0.2, 0, -0.5)})], "Hammer": [(4, {"rot": (0.3, 0, 0)}), (11, {"rot": (0.3, 0, 0)})]})

clip("Dodge", 15, {"Root": [(5, {"loc": (0, 0, -0.34)}), (10, {"loc": (0, 0, -0.36)})], "Body": [(5, {"rot": (-0.08, 0, 0)}), (10, {})]})

# Death: 옆(왼쪽, 톱니 쪽)으로 쿵 넘어지고 바늘이 바닥으로 뚝, 망치 팔 축
def side(phi, px):
    x, z = px, 0.0
    rx, rz = x * math.cos(phi) - z * math.sin(phi), x * math.sin(phi) + z * math.cos(phi)
    return (x - rx, z - rz, 0)
PX = -(W / 2 + 0.02)
clip("Death", 40, merge(
    {"Root": [(6, {"loc": side(-0.06, -PX), "rot": (0, 0, -0.06)}), (12, {"loc": side(0.25, PX), "rot": (0, 0, 0.25)}), (22, {"loc": side(1.5, PX), "rot": (0, 0, 1.5)}),
              (26, {"loc": side(1.38, PX), "rot": (0, 0, 1.38)}), (30, {"loc": side(1.5, PX), "rot": (0, 0, 1.5)}), (40, {"loc": side(1.5, PX), "rot": (0, 0, 1.5)})],
     "Arm": [(10, {"rot": (-0.3, 0, 0)}), (24, {"rot": (0.4, 0, 0.6)}), (40, {"rot": (0.4, 0, 0.6)})],
     "Hammer": [(24, {"rot": (0.6, 0, 0)}), (40, {"rot": (0.6, 0, 0)})], "Gear": [(0, {}), (20, {"rot": (0.4, 0, 0)}), (40, {"rot": (0.4, 0, 0)})]},
    needles((0, 0.4, -0.3), (10, 1.5, -1.5), (20, 2.5, -2.5), (28, 2.4, -2.4), (40, 2.4, -2.4))))

clip("Cheer", 24, merge(
    {"Root": [(4, {"scl": (1.04, 0.93, 1.04)}), (8, {"loc": (0, 0.12, 0)}), (12, {}), (16, {"loc": (0, 0.12, 0)}), (20, {"scl": (1.04, 0.95, 1.04)})],
     "Arm": [(6, {"rot": (-0.9, 0, 0.4)}), (12, {"rot": (-0.6, 0, 0.3)}), (18, {"rot": (-0.9, 0, 0.4)}), (24, {})],
     "Gear": [(0, {}), (24, {"rot": (TAU, 0, 0)})]},
    needles((0, 0.4, -0.3), (6, -0.6, 0.6), (12, 0.6, -0.6), (18, -0.6, 0.6), (24, 0.4, -0.3))))

finish(OUT)
