# 자작 적 모델 「굳게 닫힌 철문」(2026-12-18) → assets/models/monsters/gate.glb, 보스 변형 「쟁의의 철문」 → gate_boss.glb
# 실행: npm run assets:gate (보스: python3 monster-gate.py -- <glb> boss). 공용 도구 mkit.py
# 보스 변형: 더 넓고 높은 붉은 녹 틀, 빨간 눈, 기둥마다 세로 투쟁 현수막(빨강 천 + 흰 글자 칸), 위에 가시철사 고리.
# 직장폐쇄된 공장 철문: 기둥 둘(=다리) + 위 가로대(틈새 안 호박색 눈, 위로 창살 끝 가시), 여닫는 문짝 둘(위는 창살, 아래는 리벳 판 + 노랑·검정 경고 띠),
# 문짝을 가로지르는 쇠사슬에 커다란 자물쇠.
# 뼈: Root > Body(틀) > DoorL·DoorR(경첩 = 바깥 기둥 안쪽)·Lock(자물쇠, 사슬 가운데에 매달림)
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mkit import *
OUT = out_path()
BOSS = sys.argv[-1] == "boss"
begin(["Root", "Body", "DoorL", "DoorR", "Lock"])

FRAME, DOOR, DOOR_D, RUST, BAR, YEL, BLK, CHAIN, BRASS, BRASS_D, SLOT, EYE = (
    mat("Main_Dark", "#2c3138", 0.5), mat("Main", "#56606b", 0.45), mat("Door_Dark", "#3a424b"), mat("Rust", "#8a4a2b", 0.8),
    mat("Bar", "#3e464f", 0.4), mat("Hazard", "#f2c21b", 0.4), mat("HazardDark", "#1d1f22"), mat("Chain", "#b9c0c8", 0.3),
    mat("Brass", "#d6a43e", 0.3), mat("BrassDark", "#7a5a1c"), mat("Slot", "#0d0f12", 0.2), mat("Eye", "#ff3a2e" if BOSS else "#ffc93a", 0.2))
if BOSS:
    MATS[FRAME].node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (*lin("#5a2620"), 1)
    MATS[DOOR].node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (*lin("#4c545e"), 1)
    CLOTH, INK = mat("Cloth", "#c8322a", 0.9), mat("Ink", "#f3ece0", 0.9)

W, H, DEP = (1.2, 1.5, 0.18) if BOSS else (1.04, 1.36, 0.16)   # 전체 폭·키·두께
PW = 0.13                      # 기둥 폭
FOOT = 0.08                    # 발 높이
DZ0, DZ1 = (0.14, 1.2) if BOSS else (0.14, 1.08)         # 문짝 아래·위
LZ0, LZ1 = DZ1, H              # 가로대
HX = W / 2 - PW                # 경첩 x(기둥 안쪽)
DW = HX                        # 문짝 하나 폭(가운데에서 만남)

def slab(outline, th, y0=0.0):
    """(x, z) 닫힌 선 → y0 에서 앞(-y)으로 두께 th 인 판"""
    bm = new(); f = [bm.verts.new((x, y0, z)) for x, z in outline]; b = [bm.verts.new((x, y0 - th, z)) for x, z in outline]; n = len(outline)
    for i in range(n): j = (i + 1) % n; bm.faces.new((f[i], f[j], b[j], b[i]))
    bm.faces.new(f[::-1]); bm.faces.new(b); return bm

# ---------- 틀: 기둥(다리) 둘 + 가로대 ----------
for s in (-1, 1):
    x = s * (W / 2 - PW / 2)
    add(bevel_all(cube(PW, DEP, H - FOOT), 0.02, 2), FRAME, T(x, 0, FOOT + (H - FOOT) / 2))
    add(bevel_all(cube(PW + 0.07, DEP + 0.1, FOOT + 0.02), 0.02, 2), FRAME, T(x, -0.01, FOOT / 2 + 0.01), blend("Root", "Body", 0.0, FOOT + 0.02))
    add(bevel_all(cube(PW + 0.03, DEP + 0.03, 0.05), 0.012, 1), RUST, T(x, 0, FOOT + 0.06))
    add(bevel_all(cube(PW + 0.03, DEP + 0.03, 0.05), 0.012, 1), RUST, T(x, 0, LZ0 - 0.04))
    for z in (DZ0 + 0.15, DZ1 - 0.15):   # 경첩 통
        add(cyl(0.03, 0.03, 0.12, 10), BAR, T(s * HX, -0.02, z - 0.06))
add(bevel_all(cube(W + 0.04, DEP + 0.03, LZ1 - LZ0), 0.025, 2), FRAME, T(0, 0, (LZ0 + LZ1) / 2))
# 눈 틈새(찡그린 사다리꼴) + 눈 둘
EZ = (LZ0 + LZ1) / 2
FY = -DEP / 2 - 0.015
slot = [(-0.36, -0.06), (0.36, -0.06), (0.38, 0.05), (0.06, 0.02), (0.0, -0.005), (-0.06, 0.02), (-0.38, 0.05)]
add(slab([(x, z + EZ) for x, z in slot], 0.012, FY + 0.012), SLOT, Matrix(), ang=60)
for s in (-1, 1):
    eye = [(0.08, -0.04), (0.26, -0.04), (0.27, 0.03), (0.08, 0.0)]
    add(slab([(s * x, z) for x, z in (eye if s > 0 else eye[::-1])], 0.012, FY), EYE, T(0, 0, EZ), ang=60)
# 가로대 위 창살 끝 가시
for i in range(9):
    x = -W / 2 + 0.08 + i * (W - 0.16) / 8
    add(cyl(0.022, 0.022, 0.08, 8), BAR, T(x, 0, LZ1 - 0.01))
    add(cyl(0.045, 0.0, 0.1, 4), BAR, T(x, 0, LZ1 + 0.07) @ R('Z', math.pi / 4))
# 가로대 리벳
for i in range(10):
    for z in (LZ0 + 0.04, LZ1 - 0.04):
        add(dome(0.014, 0.8, 8, 4), CHAIN, T(-W / 2 + 0.05 + i * (W - 0.1) / 9, FY + 0.005, z) @ R('X', math.pi / 2))

# ---------- 문짝 둘 ----------
GZ = DZ0 + (DZ1 - DZ0) * 0.48   # 아래 판 / 위 창살 경계
for s, bone in ((-1, "DoorL"), (1, "DoorR")):
    hx = s * HX; cx = s * HX / 2   # 경첩 / 문짝 가운데
    t = 0.045
    # 테두리 틀
    for z in (DZ0 + 0.025, GZ, DZ1 - 0.025):
        add(bevel_all(cube(DW - 0.01, t + 0.01, 0.05), 0.01, 1), DOOR_D, T(cx, 0, z), bone)
    for x in (hx - s * 0.03, s * 0.025):
        add(bevel_all(cube(0.05, t + 0.01, DZ1 - DZ0), 0.01, 1), DOOR_D, T(x, 0, (DZ0 + DZ1) / 2), bone)
    # 아래 판 + 리벳 + 녹
    add(bevel_all(cube(DW - 0.06, t, GZ - DZ0 - 0.04), 0.01, 1), DOOR, T(cx, 0.005, (DZ0 + GZ) / 2), bone)
    for i in range(3):
        for z in (DZ0 + 0.07, GZ - 0.05):
            add(dome(0.013, 0.8, 8, 4), CHAIN, T(cx + (i - 1) * 0.13, -t / 2 - 0.004, z) @ R('X', math.pi / 2), bone)
    add(slab([(0, 0), (0.09, 0.01), (0.12, 0.08), (0.04, 0.12), (-0.03, 0.06)], 0.004, -t / 2 + 0.001), RUST, T(cx - s * 0.08, 0, DZ0 + 0.06), bone)
    # 경고 띠(노랑 바탕 + 검정 빗금)
    BZ = DZ0 + (GZ - DZ0) * 0.55
    add(cube(DW - 0.07, 0.012, 0.1), YEL, T(cx, -t / 2 - 0.004, BZ), bone)
    for k in range(5):
        x0 = cx - (DW - 0.07) / 2 + 0.02 + k * 0.075
        add(slab([(x0, BZ - 0.05), (x0 + 0.035, BZ - 0.05), (x0 + 0.075, BZ + 0.05), (x0 + 0.04, BZ + 0.05)], 0.004, -t / 2 - 0.01), BLK, Matrix(), bone, ang=60)
    # 위 창살 + 가운데 가로 막대
    for i in range(4):
        x = hx - s * (0.09 + i * (DW - 0.12) / 4)
        add(cyl(0.017, 0.017, DZ1 - GZ - 0.04, 8), BAR, T(x, 0, GZ + 0.02), bone)
    add(cube(DW - 0.06, 0.03, 0.03), DOOR_D, T(cx, 0, (GZ + DZ1) / 2), bone)

# ---------- 쇠사슬(문짝마다 절반) + 자물쇠 ----------
LKZ = GZ + 0.04
def chain(p0, p1, n, bone):
    for i in range(n):
        t = (i + 0.5) / n; p = p0.lerp(p1, t); p.z -= math.sin(math.pi * t) * 0.03
        d = (p1 - p0).normalized(); ang = math.atan2(d.z, d.x)
        link = bevel_all(cube(0.075, 0.018, 0.04), 0.008, 1)
        tw = R('X', math.pi / 2) if i % 2 else Matrix()
        add(link, CHAIN, T(p.x, p.y, p.z) @ R('Y', -ang) @ tw, bone, ang=50)
for s, bone in ((-1, "DoorL"), (1, "DoorR")):
    chain(Vector((s * (HX - 0.04), -0.045, DZ1 - 0.12)), Vector((s * 0.05, -0.05, LKZ + 0.03)), 7, bone)
# 자물쇠: 몸통 + 고리 + 열쇠 구멍
LK = Vector((0, -0.07, LKZ))
add(bevel_all(cube(0.17, 0.07, 0.15), 0.03, 3), BRASS, T(LK.x, LK.y - 0.02, LK.z - 0.12), "Lock")
sh = [Vector((math.cos(a) * 0.055, 0, math.sin(a) * 0.06)) for a in [math.pi * i / 10 for i in range(11)]]
add(tube([LK + Vector((0, -0.02, -0.05)) + v for v in sh], 0.014, 8), CHAIN, Matrix(), "Lock")
add(cyl(0.02, 0.02, 0.012, 10), SLOT, T(LK.x, LK.y - 0.058, LK.z - 0.11) @ R('X', math.pi / 2), "Lock")
add(cube(0.012, 0.012, 0.04), SLOT, T(LK.x, LK.y - 0.058, LK.z - 0.14), "Lock")

# ---------- 보스: 기둥 현수막 + 가시철사 ----------
if BOSS:
    for s in (-1, 1):
        x = s * (W / 2 - PW / 2); z0, z1 = FOOT + 0.25, LZ0 - 0.08
        cl = cube(PW + 0.05, 0.012, z1 - z0)
        for v in cl.verts: v.co.y += math.sin(v.co.z * 9) * 0.006
        add(cl, CLOTH, T(x, -DEP / 2 - 0.012, (z0 + z1) / 2), ang=60)
        for k in range(5):   # 흰 글자 칸(구호)
            zc = z1 - 0.1 - k * (z1 - z0 - 0.15) / 5
            add(cube(0.07, 0.006, 0.07 if k % 2 else 0.09), INK, T(x + (0.01 if k % 2 else -0.008), -DEP / 2 - 0.021, zc))
        add(cube(PW + 0.1, 0.03, 0.03), BAR, T(x, -DEP / 2 - 0.012, z1 + 0.01))   # 현수막 막대
        for zz in (z0 - 0.03,):
            add(cube(0.02, 0.012, 0.06), CLOTH, T(x - 0.03, -DEP / 2 - 0.012, zz) @ R('Y', 0.3))
            add(cube(0.02, 0.012, 0.06), CLOTH, T(x + 0.03, -DEP / 2 - 0.012, zz) @ R('Y', -0.3))
    # 가시철사 고리(가로대 위, 창살 끝 사이를 감고 지나감)
    pts = []; N = 220
    for i in range(N + 1):
        t = i / N; a = t * 26 * TAU
        pts.append(Vector((-W / 2 + 0.04 + t * (W - 0.08), math.cos(a) * 0.085, LZ1 + 0.09 + math.sin(a) * 0.085)))
    add(tube(pts, 0.007, 5), CHAIN, Matrix(), ang=80)
    for i in range(0, N, 9):
        p = pts[i]; add(cube(0.035, 0.006, 0.006), CHAIN, T(*p) @ R('Z', i * 0.7) @ R('Y', 0.8))

# ---------- 뼈 ----------
rig({"Root": (0, 0, 0), "Body": (0, 0, FOOT), "DoorL": (-HX, 0, DZ0), "DoorR": (HX, 0, DZ0), "Lock": tuple(LK)},
    {"Body": "Root", "DoorL": "Body", "DoorR": "Body", "Lock": "Body"})

# 문 여닫기: 돌기 축. 왼 문짝은 음수, 오른 문짝은 양수면 앞으로 열린다
def doors(*fk):
    """fk: (프레임, 열림 각) … → 두 문짝 키"""
    return {"DoorL": [(f, {"rot": (0, -a, 0)}) for f, a in fk], "DoorR": [(f, {"rot": (0, a, 0)}) for f, a in fk]}
def swing(frames, amp, n=1, phase=0.0, step=4):
    return [(f, {"rot": (0, 0, amp * math.sin(TAU * n * f / frames + phase))}) for f in range(0, frames + 1, step)]

clip("Idle", 40, merge(
    {"Lock": swing(40, 0.18, 1)},
    {"Body": [(10, {"scl": (1, 1.015, 1)}), (20, {}), (30, {"scl": (1, 1.015, 1)})]},
    doors((18, 0), (20, 0.06), (22, 0), (24, 0.04), (26, 0))))

clip("Run", 16, {
    "Root": [(4, {"loc": (0, 0.06, 0), "rot": (0, 0, 0.1)}), (8, {}), (12, {"loc": (0, 0.06, 0), "rot": (0, 0, -0.1)}), (16, {})],
    "Lock": swing(16, 0.25, 1, step=2)})

# Attack: 문을 활짝 열었다가 앞으로 쏠리며 쾅 닫음
clip("Attack", 26, merge(
    doors((3, 0.2), (8, 1.25), (12, 1.3), (15, -0.05), (17, 0.08), (20, 0), (26, 0)),
    {"Body": [(8, {"rot": (-0.1, 0, 0)}), (15, {"loc": (0, 0, 0.18), "rot": (0.18, 0, 0)}), (20, {"loc": (0, 0, 0.1), "rot": (0.05, 0, 0)}), (26, {})],
     "Lock": [(8, {"rot": (-0.5, 0, 0)}), (15, {"rot": (0.7, 0, 0.2)}), (19, {"rot": (-0.3, 0, -0.15)}), (23, {"rot": (0.1, 0, 0)})]}))

# Attack2: 뒤로 버텼다가 몸통 박치기
clip("Attack2", 24, {
    "Root": [(6, {"loc": (0, 0, -0.08), "rot": (-0.14, 0, 0), "scl": (1.03, 0.95, 1)}), (11, {"loc": (0, 0.06, 0.32), "rot": (0.22, 0, 0)}), (14, {"loc": (0, 0, 0.3), "rot": (0.1, 0, 0)}), (24, {})],
    "Lock": [(6, {"rot": (0.4, 0, 0)}), (11, {"rot": (-0.8, 0, 0)}), (15, {"rot": (0.6, 0, 0)}), (19, {"rot": (-0.2, 0, 0)})],
    "DoorL": [(11, {"rot": (0, 0.06, 0)}), (14, {})], "DoorR": [(11, {"rot": (0, -0.06, 0)}), (14, {})]})

clip("Hit", 15, merge(
    {"Body": [(3, {"loc": (0, 0, -0.06), "rot": (-0.15, 0, 0.05)}), (8, {"rot": (0.04, 0, -0.02)}), (15, {})],
     "Lock": [(3, {"rot": (-0.6, 0, 0.3)}), (7, {"rot": (0.4, 0, -0.2)}), (11, {"rot": (-0.1, 0, 0)})]},
    doors((2, 0), (4, 0.15), (6, -0.02), (8, 0.06), (10, 0))))

clip("Block", 15, {"Body": [(4, {"rot": (-0.05, 0, 0), "scl": (1.04, 0.93, 1)}), (11, {"rot": (-0.05, 0, 0), "scl": (1.04, 0.93, 1)})],
                   "Lock": [(4, {"rot": (0.2, 0, 0)}), (8, {"rot": (-0.1, 0, 0)})]})

clip("Dodge", 15, {"Root": [(5, {"loc": (0, 0.05, -0.34), "rot": (-0.12, 0, 0)}), (10, {"loc": (0, 0, -0.36)})],
                   "Lock": [(5, {"rot": (0.5, 0, 0)}), (10, {"rot": (-0.2, 0, 0)})]})

# Death: 뒤로 쿵 넘어짐(뒤 바닥 모서리 축), 문짝이 힘없이 열리고 자물쇠가 툭
fall = lambda phi: pivot(phi, DEP / 2 + 0.04)
clip("Death", 40, merge(
    {"Root": [(6, {"loc": fall(0.08), "rot": (0.08, 0, 0)}), (12, {"loc": fall(-0.3), "rot": (-0.3, 0, 0)}), (22, {"loc": fall(-1.52), "rot": (-1.52, 0, 0)}),
              (26, {"loc": fall(-1.42), "rot": (-1.42, 0, 0)}), (30, {"loc": fall(-1.52), "rot": (-1.52, 0, 0)}), (40, {"loc": fall(-1.52), "rot": (-1.52, 0, 0)})],
     "Lock": [(8, {"rot": (0.6, 0, 0)}), (22, {"rot": (-0.4, 0, 0.5)}), (40, {"rot": (-0.4, 0, 0.5)})]},
    doors((6, 0), (14, 0.5), (24, 0.35), (40, 0.35))))

clip("Cheer", 24, merge(
    {"Root": [(4, {"scl": (1.04, 0.92, 1)}), (8, {"loc": (0, 0.14, 0)}), (12, {}), (16, {"loc": (0, 0.14, 0)}), (20, {"scl": (1.04, 0.94, 1)})],
     "Lock": swing(24, 0.35, 2, step=2)},
    doors((2, 0), (6, 0.9), (10, 0), (14, 0.9), (18, 0), (24, 0))))

finish(OUT)
