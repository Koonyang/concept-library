# 자작 적 모델 「멈춰 선 서버」(2026-12-18) → assets/models/monsters/server.glb
# 실행: npm run assets:server. 공용 도구 mkit.py
# 바퀴 달린 서버 랙: 윗단 화면에 빨간 픽셀 눈(찡그림), 칸칸이 꽂힌 서버(불빛), 옆구리 팬, 위에 경광등,
# 양 어깨 구멍에서 나온 케이블 팔(왼쪽 노랑·오른쪽 파랑) 끝에 플러그.
# 뼈: Root(바닥·바퀴) > Body > Drawer(가운데 서버 한 칸)·Fan·CableL > PlugL·CableR > PlugR
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mkit import *
OUT = out_path()
begin(["Root", "Body", "Drawer", "Fan", "CableL", "PlugL", "CableR", "PlugR"])

CASE, CASE_D, TRIM, BLADE, VENT, LED_G, LED_A, LED_R, SCREEN, EYE, CAB_Y, CAB_B, PLUG, METAL, RUBBER, BEACON = (
    mat("Main", "#33404f", 0.4), mat("Main_Dark", "#1c232c"), mat("Trim", "#5b6b7e", 0.35), mat("Blade", "#9aa6b5", 0.35),
    mat("Vent", "#141a20"), mat("LedG", "#5dff95", 0.2), mat("LedA", "#ffbb3d", 0.2), mat("LedR", "#ff4f4f", 0.2),
    mat("Screen", "#0c1116", 0.15), mat("Eye", "#ff3b3b", 0.2), mat("CableY", "#e8c13f"), mat("CableB", "#3c7be0"),
    mat("Plug", "#e9e4da", 0.4), mat("Metal", "#c9ced6", 0.25), mat("Rubber", "#22252a", 0.8), mat("Beacon", "#ffae2e", 0.2))

WH = 0.15                      # 바퀴 높이(몸 바닥)
W, D, H = 0.64, 0.56, 1.22     # 몸 폭·깊이·높이
TOP = WH + H
FY = -D / 2                    # 앞면

# ---------- 몸 ----------
add(bevel_all(cube(W, D, H), 0.035, 3), CASE, T(0, 0, WH + H / 2))
# 앞 테두리(밝은 틀) + 안쪽 어두운 판
for x in (-1, 1):
    add(bevel_all(cube(0.05, 0.03, H - 0.08), 0.01, 1), TRIM, T(x * (W / 2 - 0.035), FY - 0.006, WH + H / 2))
add(bevel_all(cube(W - 0.06, 0.03, 0.05), 0.01, 1), TRIM, T(0, FY - 0.006, WH + 0.045))
add(bevel_all(cube(W - 0.06, 0.03, 0.05), 0.01, 1), TRIM, T(0, FY - 0.006, TOP - 0.045))
add(cube(W - 0.12, 0.02, H - 0.12), CASE_D, T(0, FY + 0.004, WH + H / 2))
# 위 뚜껑 테 + 경광등
add(bevel_all(cube(W + 0.02, D + 0.02, 0.05), 0.015, 2), TRIM, T(0, 0, TOP + 0.01))
add(cyl(0.07, 0.065, 0.05, 16), CASE_D, T(0.16, 0.06, TOP + 0.035))
add(dome(0.07, 1.0, 16, 8), BEACON, T(0.16, 0.06, TOP + 0.085), ang=80)
for x in (-0.12, -0.05):   # 짧은 안테나 둘
    add(cyl(0.008, 0.006, 0.16, 6), METAL, T(x - 0.06, 0.16, TOP + 0.03))
    add(sphere(0.016, 8, 5), LED_R if x < -0.1 else LED_G, T(x - 0.06, 0.16, TOP + 0.2))

# ---------- 화면 얼굴(윗단) ----------
SZ = TOP - 0.17                # 화면 가운데 높이
add(bevel_all(cube(0.5, 0.03, 0.2), 0.012, 2), TRIM, T(0, FY - 0.012, SZ))
add(cube(0.44, 0.02, 0.15), SCREEN, T(0, FY - 0.024, SZ))
def slab(outline, th):
    """(x, z) 닫힌 선 → 앞(-y)으로 두께 th 인 판"""
    bm = new(); f = [bm.verts.new((x, 0, z)) for x, z in outline]; b = [bm.verts.new((x, -th, z)) for x, z in outline]; n = len(outline)
    for i in range(n): j = (i + 1) % n; bm.faces.new((f[i], f[j], b[j], b[i]))
    bm.faces.new(f[::-1]); bm.faces.new(b); return bm
# 눈: 안쪽 위가 비스듬히 깎인 판(째려봄)
for s in (-1, 1):
    o = [(0.045, -0.028), (0.15, -0.028), (0.15, 0.04), (0.045, 0.006)]
    add(slab([(s * x, z) for x, z in (o if s > 0 else o[::-1])], 0.012), EYE, T(0, FY - 0.026, SZ), ang=60)
# 화면 아래 작은 상태 글자줄(어두운 녹색 점들)
for i in range(7): add(cube(0.014, 0.01, 0.01), LED_A if i == 6 else LED_G, T(-0.17 + i * 0.022, FY - 0.036, SZ - 0.062))

# ---------- 서버 칸(가운데 칸 = 서랍 뼈) ----------
ROWS = 6; Z0, Z1 = WH + 0.08, SZ - 0.13
RH = (Z1 - Z0) / ROWS; DRAWER = 2
for r in range(ROWS):
    z = Z0 + RH * (r + 0.5); bone = "Drawer" if r == DRAWER else None
    w = W - 0.13
    add(bevel_all(cube(w, 0.06, RH - 0.022), 0.008, 2), BLADE, T(0, FY + 0.0, z), bone)
    for k in range(5):   # 통풍 홈
        add(cube(0.012, 0.012, RH * 0.5), VENT, T(-0.05 + k * 0.03, FY - 0.03, z), bone)
    leds = [LED_G, LED_G, LED_A] if r != DRAWER else [LED_R, LED_A, LED_R]
    for k, m in enumerate(leds):
        add(cube(0.022, 0.012, 0.022), m, T(0.12 + k * 0.035, FY - 0.03, z), bone)
    add(cube(0.1, 0.012, RH * 0.35), VENT, T(-0.16, FY - 0.03, z), bone)   # 하드 디스크 칸
    for x in (-1, 1):   # 손잡이
        add(bevel_all(cube(0.022, 0.03, RH * 0.55), 0.006, 1), METAL, T(x * (w / 2 - 0.02), FY - 0.04, z), bone)
    if r == DRAWER:   # 서랍은 뒤로 길게(내지를 때 몸통에서 빠져나와 보이게)
        add(cube(w - 0.04, 0.4, RH - 0.04), BLADE, T(0, FY + 0.23, z), bone)
DZ = Z0 + RH * (DRAWER + 0.5)

# ---------- 옆 팬(오른쪽 옆구리) + 왼쪽 통풍 격자 ----------
FX, FZ = W / 2 + 0.012, WH + 0.62
add(bevel_all(cube(0.03, 0.3, 0.3), 0.01, 1), TRIM, T(FX, 0.02, FZ))
ring = cyl(0.13, 0.13, 0.03, 24); add(ring, CASE_D, T(FX + 0.01, 0.02, FZ) @ R('Y', math.pi / 2))
add(cyl(0.035, 0.035, 0.05, 12), METAL, T(FX + 0.005, 0.02, FZ) @ R('Y', math.pi / 2), "Fan")
for k in range(5):
    bl = bevel_all(cube(0.012, 0.045, 0.11), 0.004, 1)
    add(bl, BLADE, T(FX + 0.03, 0.02, FZ) @ R('X', k / 5 * TAU) @ T(0, 0, 0.06) @ R('Z', 0.5), "Fan")
for k in range(6):
    add(cube(0.012, 0.3, 0.018), VENT, T(-W / 2 - 0.004, 0.0, WH + 0.35 + k * 0.05))

# ---------- 바퀴 넷 ----------
for sx in (-1, 1):
    for sy in (-1, 1):
        x, y = sx * (W / 2 - 0.07), sy * (D / 2 - 0.08)
        add(bevel_all(cube(0.07, 0.07, 0.05), 0.01, 1), METAL, T(x, y, WH - 0.01), blend("Root", "Body", WH - 0.06, WH))
        add(cube(0.05, 0.03, 0.06), METAL, T(x, y, WH - 0.05), "Root")
        add(bevel_all(cyl(0.05, 0.05, 0.04, 16), 0.008, 1), RUBBER, T(x - 0.02, y, 0.05) @ R('Y', math.pi / 2), "Root")

# ---------- 케이블 팔 ----------
SH = TOP - 0.3   # 어깨 높이
ARM = {}
for s, cab, cb, pb in ((-1, CAB_Y, "CableL", "PlugL"), (1, CAB_B, "CableR", "PlugR")):
    sx = s * (W / 2)
    add(bevel_all(cyl(0.06, 0.06, 0.04, 16), 0.01, 1), TRIM, T(sx + s * 0.01, -0.06, SH) @ R('Y', s * math.pi / 2))   # 어깨 구멍
    CP = [Vector(p) for p in ((sx, -0.06, SH), (sx + s * 0.16, -0.08, SH - 0.04), (sx + s * 0.26, -0.12, SH - 0.26),
                              (sx + s * 0.25, -0.2, SH - 0.52), (sx + s * 0.18, -0.3, SH - 0.66))]
    C = catmull(CP, 12); n = len(C); mid = n // 2
    tb = tube(C, 0.034, 10)
    # 꼭짓점 → 선 위 위치: 가장 가까운 점 번호
    def cw(co, C=C, cb=cb, pb=pb):
        i = min(range(len(C)), key=lambda k: (C[k] - co).length_squared); t = i / (len(C) - 1)
        h = max(0.0, min(1.0, (t - 0.35) / 0.3)); return {cb: 1 - h, pb: h}
    add(tb, cab, Matrix(), cw, ang=70)
    end = C[-1]; tng = (C[-1] - C[-3]).normalized()
    rot = tng.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    add(bevel_all(cube(0.085, 0.065, 0.12), 0.015, 2), PLUG, T(*end) @ rot @ T(0, 0, 0.05), pb)
    for px_ in (-0.02, 0.02):
        add(cube(0.012, 0.03, 0.06), METAL, T(*end) @ rot @ T(px_, 0, 0.13), pb)
    ARM[cb] = C[0]; ARM[pb] = C[mid]

# ---------- 뼈 ----------
rig({"Root": (0, 0, 0), "Body": (0, 0, WH), "Drawer": (0, FY, DZ), "Fan": (FX, 0.02, FZ),
     "CableL": tuple(ARM["CableL"]), "PlugL": tuple(ARM["PlugL"]), "CableR": tuple(ARM["CableR"]), "PlugR": tuple(ARM["PlugR"])},
    {"Body": "Root", "Drawer": "Body", "Fan": "Body", "CableL": "Body", "PlugL": "CableL", "CableR": "Body", "PlugR": "CableR"})

def spin(frames, turns=1.0, step=3):
    """팬: 숙임 축으로 계속 돈다(고르게 키를 촘촘히)"""
    return [(f, {"rot": (turns * TAU * f / frames, 0, 0)}) for f in range(0, frames + 1, step)]
def sway(bone, frames, amp, phase=0.0, axis=2, n=2):
    return [(f, {"rot": tuple(amp * math.sin(TAU * (n * f / frames) + phase) if a == axis else 0 for a in range(3))}) for f in range(0, frames + 1, 6)]

# Idle 1.6초: 웅웅 떨림, 케이블 흔들, 서랍 딸깍, 팬 회전
clip("Idle", 48, merge(
    {"Body": rattle(0, 48, 2, 0.006)},
    {"CableL": sway("CableL", 48, 0.08), "PlugL": sway("PlugL", 48, 0.18, 1.2, axis=0),
     "CableR": sway("CableR", 48, 0.08, 1.6), "PlugR": sway("PlugR", 48, 0.18, 2.4, axis=0)},
    {"Drawer": [(18, {}), (21, {"loc": (0, 0, 0.05)}), (24, {}), (27, {"loc": (0, 0, 0.035)}), (30, {})]},
    {"Fan": spin(48, 2)}))

clip("Run", 16, {
    "Root": [(4, {"loc": (0, 0.02, 0), "rot": (0.08, 0, 0)}), (8, {}), (12, {"loc": (0, 0.02, 0), "rot": (0.08, 0, 0)}), (16, {})],
    "CableL": [(4, {"rot": (-0.35, 0, 0)}), (12, {"rot": (-0.25, 0, 0)})], "CableR": [(4, {"rot": (-0.3, 0, 0)}), (12, {"rot": (-0.35, 0, 0)})],
    "Fan": spin(16, 1, 2)})

# Attack: 오른쪽 케이블을 뒤로 감았다가 앞으로 채찍질(플러그가 늦게 따라와 꺾임)
clip("Attack", 24, {
    "Body": [(5, {"rot": (-0.06, 0.15, 0)}), (11, {"rot": (0.1, -0.2, 0)}), (24, {})],
    "CableR": [(5, {"rot": (-0.7, 0, 0.6)}), (10, {"rot": (1.2, 0, 0.3)}), (13, {"rot": (1.35, 0, 0.1)}), (18, {"rot": (0.4, 0, 0)}), (24, {})],
    "PlugR": [(5, {"rot": (-0.4, 0, 0)}), (8, {"rot": (-0.9, 0, 0)}), (11, {"rot": (1.3, 0, 0)}), (14, {"rot": (0.5, 0, 0)}), (24, {})],
    "CableL": [(10, {"rot": (0.2, 0, -0.2)}), (24, {})], "Fan": spin(24, 2)})

# Attack2: 몸을 젖혔다가 가운데 서버 칸을 앞으로 내지름
clip("Attack2", 24, {
    "Body": [(5, {"rot": (-0.12, 0, 0)}), (9, {"loc": (0, 0, 0.08), "rot": (0.12, 0, 0)}), (16, {}), (24, {})],
    "Drawer": [(5, {"loc": (0, 0, -0.03)}), (9, {"loc": (0, 0, 0.5)}), (13, {"loc": (0, 0, 0.45)}), (18, {"loc": (0, 0, 0.05)}), (24, {})],
    "CableL": [(9, {"rot": (0, 0, -0.5)}), (24, {})], "CableR": [(9, {"rot": (0, 0, 0.5)}), (24, {})], "Fan": spin(24, 3)})

clip("Hit", 15, {
    "Body": [(3, {"loc": (0, 0, -0.05), "rot": (-0.14, 0, 0.06)}), (8, {"rot": (0.04, 0, -0.02)}), (15, {})],
    "CableL": [(3, {"rot": (-0.3, 0, -0.5)}), (9, {"rot": (0.1, 0, 0.1)})], "CableR": [(3, {"rot": (-0.3, 0, 0.5)}), (9, {"rot": (0.1, 0, -0.1)})],
    "PlugL": [(5, {"rot": (0.6, 0, 0)})], "PlugR": [(5, {"rot": (0.6, 0, 0)})],
    "Drawer": [(3, {"loc": (0, 0, 0.08)}), (8, {})]})

clip("Block", 15, {
    "Body": [(4, {"rot": (-0.06, 0, 0), "scl": (1.02, 0.95, 1)}), (11, {"rot": (-0.06, 0, 0), "scl": (1.02, 0.95, 1)})],
    "CableL": [(4, {"rot": (0.9, 0, 0.5)}), (11, {"rot": (0.9, 0, 0.5)})], "CableR": [(4, {"rot": (0.9, 0, -0.5)}), (11, {"rot": (0.9, 0, -0.5)})]})

clip("Dodge", 15, {
    "Root": [(5, {"loc": (0, 0, -0.34), "rot": (-0.08, 0, 0)}), (10, {"loc": (0, 0, -0.36)})],
    "CableL": [(5, {"rot": (0.5, 0, 0)})], "CableR": [(5, {"rot": (0.5, 0, 0)})]})

# Death: 앞으로 고꾸라짐(앞 바닥 모서리 축), 서랍이 반쯤 빠지고 케이블 축 늘어짐
fall = lambda phi: pivot(phi, -(D / 2 - 0.02))
clip("Death", 40, {
    "Root": [(6, {"loc": fall(-0.1), "rot": (-0.1, 0, 0)}), (14, {"loc": fall(0.3), "rot": (0.3, 0, 0)}), (24, {"loc": fall(1.48), "rot": (1.48, 0, 0)}),
             (28, {"loc": fall(1.38), "rot": (1.38, 0, 0)}), (32, {"loc": fall(1.48), "rot": (1.48, 0, 0)}), (40, {"loc": fall(1.48), "rot": (1.48, 0, 0)})],
    "Drawer": [(26, {}), (30, {"loc": (0, 0, 0.25)}), (40, {"loc": (0, 0, 0.25)})],
    "CableL": [(10, {"rot": (0, 0, -0.6)}), (26, {"rot": (-0.4, 0, 0.3)}), (40, {"rot": (-0.4, 0, 0.3)})],
    "CableR": [(10, {"rot": (0, 0, 0.6)}), (26, {"rot": (-0.4, 0, -0.3)}), (40, {"rot": (-0.4, 0, -0.3)})],
    "Fan": [(f, {"rot": (TAU * (1 - (1 - f / 30) ** 2) * 1.5, 0, 0)}) for f in range(0, 31, 3)] + [(40, {"rot": (TAU * 1.5, 0, 0)})]})

clip("Cheer", 24, {
    "Root": [(4, {"scl": (1.03, 0.93, 1.03)}), (8, {"loc": (0, 0.12, 0)}), (12, {}), (16, {"loc": (0, 0.12, 0)}), (20, {"scl": (1.03, 0.95, 1.03)})],
    "CableL": [(6, {"rot": (0, 0, -1.1)}), (12, {"rot": (0, 0, -0.9)}), (18, {"rot": (0, 0, -1.2)})],
    "CableR": [(6, {"rot": (0, 0, 1.1)}), (12, {"rot": (0, 0, 0.9)}), (18, {"rot": (0, 0, 1.2)})],
    "PlugL": [(9, {"rot": (0.6, 0, 0)}), (15, {"rot": (-0.4, 0, 0)})], "PlugR": [(9, {"rot": (-0.4, 0, 0)}), (15, {"rot": (0.6, 0, 0)})],
    "Fan": spin(24, 3)})

finish(OUT)
