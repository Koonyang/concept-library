# 보스 전용 「모든 말과 눈을 맞추는 공작」(신경망의 대서고, 2026-12-29) → assets/models/monsters/peacock.glb
# 펼친 대서 위에 선 외눈 공작. 꼬리 깃 끝마다 눈(어텐션), 얼굴 돋보기와 가슴의 3×3 칸(CNN 필터), 목에 감긴 종이 띠와 번진 잉크(RNN 메모).
# 뼈: Root > Body > Neck > Head > Lid , WingL, WingR , Fan > T0~T8
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit import *
TN = [f"T{i}" for i in range(9)]
OUT = out_path(); begin(["Root", "Body", "Neck", "Head", "Lid", "WingL", "WingR", "Fan", "Strip", *TN])
BLUE, BLUE_D, TEAL, GREEN, GREEN_D = mat("Blue", "#2456b8"), mat("BlueDark", "#16306e"), mat("Teal", "#1f9a96"), mat("Green", "#2fae7a"), mat("GreenDark", "#17605a")
GOLD, WHITE, PUP, INK = mat("Gold", "#e0ac45"), mat("White", "#fff5e0"), mat("Pupil", "#120d1c"), mat("Ink", "#1b1a33"); IRIS = glow("Iris", "#ffb23a", 0.6); LENS = glow("LensIris", "#5ff0e0", 0.7)
LEA, LEA_D, PAGE, PAGE_D, PX = mat("Leather", "#1d3a46"), mat("LeatherDark", "#11242d"), mat("Page", "#eadcbc"), mat("PageDark", "#c0a77c"), mat("Pixel", "#a9ece0")
tome(1.3, 0.92, LEA, LEA_D, PAGE, PAGE_D, GOLD, torn=8, hole=0.3)
def ell(x, y, z, a, b, c): s = sphere(1, 20, 14); s.transform(T(x, y, z) @ Matrix.Diagonal((a, b, c, 1))); return s
# ---------- 몸·목·머리(이음매 없는 한 덩어리) ----------
NK = [Vector((0, -0.1, 0.74)), Vector((0, -0.2, 0.92)), Vector((0, -0.17, 1.1)), Vector((0, -0.12, 1.24))]; HC = Vector((0, -0.17, 1.35))
body = organic([ell(0, 0.02, 0.58, 0.27, 0.33, 0.26), ell(0, -0.13, 0.64, 0.21, 0.2, 0.22), tube(catmull(NK, 5), 0.13, 14, lambda t: 1.15 - 0.45 * math.sin(math.pi * min(1, t * 0.8 + 0.1))), ell(HC.x, HC.y, HC.z, 0.185, 0.18, 0.175), ell(0, 0.26, 0.6, 0.15, 0.2, 0.13)], 0.02, 5, 3600)
def pick(c): return BLUE_D if c.y > 0.12 else TEAL if c.z < 0.5 else BLUE
paint(body, pick, weight=near({"Body": ((0, 0.1, 0.42), (0, -0.05, 0.72)), "Neck": ((0, -0.18, 0.88), (0, -0.14, 1.16)), "Head": ((0, -0.17, 1.32), (0, -0.17, 1.42))}))
# 다리
for s in (-1, 1):
    rod((s * 0.12, -0.02, 0.4), (s * 0.13, -0.05, 0.16), 0.026, GOLD, blend("Root", "Body", 0.2, 0.36))
    for i in (-1, 0, 1): add(tube([Vector((s * 0.13, -0.05, 0.2)), Vector((s * 0.13 + i * 0.05, -0.16, 0.2)), Vector((s * 0.13 + i * 0.075, -0.24, 0.185))], 0.02, 6, lambda t: 1.1 - 0.7 * t), GOLD, Matrix(), "Root", ang=80)
# 가슴 3×3 필터 칸
for r_ in range(3):
    for c_ in range(3):
        x, z = (c_ - 1) * 0.088, 0.735 - r_ * 0.088; y = -0.325 + 0.35 * x * x + (0.05 if r_ == 2 else 0) + (0.012 if r_ == 0 else 0); add(bevel_all(cube(0.076, 0.035, 0.076), 0.01, 1), PX if (r_, c_) in ((0, 0), (1, 1), (2, 2), (0, 2)) else BLUE_D, T(x, y, z) @ R('Z', x * 1.6) @ R('X', 0.1 * (r_ - 0.7)), "Body")
# 얼굴: 커다란 돋보기 외눈
EY, EZ, ER = -0.31, 1.37, 0.145
add(ring(ER * 1.1, 0.027, 30, 8), GOLD, F(0, EY, EZ), "Head", ang=80); add(dome(ER * 1.05, 0.34, 28, 10), WHITE, F(0, EY + 0.012, EZ), "Head", ang=85)
add(dome(ER * 0.66, 0.42, 24, 9), LENS, F(0, EY - 0.027, EZ), "Head", ang=85); add(dome(ER * 0.34, 0.5, 18, 7), PUP, F(0, EY - 0.056, EZ), "Head", ang=85); add(sphere(0.022, 8, 6), WHITE, T(-0.045, EY - 0.088, EZ + 0.05), "Head", ang=85)
rod((0.105, EY, EZ - 0.105), (0.2, EY + 0.01, EZ - 0.215), 0.018, GOLD, "Head"); add(sphere(0.026, 10, 8), GOLD, T(0.206, EY + 0.012, EZ - 0.222), "Head", ang=80)   # 돋보기 손잡이
lid = sphere(1, 24, 12); bmesh.ops.bisect_plane(lid, geom=lid.verts[:] + lid.edges[:] + lid.faces[:], plane_co=(0, 0, 0), plane_no=(0, 0, 1), clear_inner=True); lid.transform(Matrix.Diagonal((ER * 1.1, 0.105, ER * 1.08, 1))); add(lid, BLUE_D, T(0, EY + 0.005, EZ) @ R('X', -0.95), "Lid", ang=85)
bk = cyl(0.05, 0.004, 0.17, 4); bk.transform(R('Z', math.pi / 4)); add(bk, GOLD, T(0, -0.36, 1.185) @ R('X', math.pi - 0.75), "Head", ang=25)
for i, a in enumerate((-0.42, -0.14, 0.14, 0.42)):   # 머리 깃: 작은 눈 구슬
    p = Vector((math.sin(a) * 0.26, -0.13, 1.5 + math.cos(a) * 0.22)); rod((math.sin(a) * 0.05, -0.15, 1.49), tuple(p), 0.009, GOLD, "Head"); add(sphere(0.036, 12, 8), TEAL, Matrix.Translation(p), "Head", ang=80); add(sphere(0.02, 8, 6), WHITE, Matrix.Translation(p + Vector((0, -0.024, 0))), "Head", ang=80); add(sphere(0.011, 6, 5), PUP, Matrix.Translation(p + Vector((0, -0.041, 0))), "Head", ang=80)
# 목에 감긴 쪽지 띠: 위는 희고 아래로 갈수록 잉크에 번짐
def strip(pts, w, wt, pickm):
    bm = new(); V_ = []
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized(); up = Vector((0, 0, 1)); up = (up - d * up.dot(d)).normalized(); o = Vector((p.x, p.y + 0.15, 0)).normalized() * 0.006; V_.append([bm.verts.new(p + up * w * k + o * e) for k, e in ((-0.5, 1), (0.5, 1), (0.5, -1), (-0.5, -1))])
    for a, b in zip(V_, V_[1:]):
        for j in range(4): bm.faces.new((a[j], b[j], b[(j + 1) % 4], a[(j + 1) % 4]))
    bm.faces.new(V_[0][::-1]); bm.faces.new(V_[-1]); paint(bm, pickm, weight=wt, ang=40)
sp = []
for i in range(41):
    t = i / 40; a = -0.6 + t * TAU * 2.15; z = 1.17 - 0.36 * t; j = min(2, int((z - 0.74) / 0.17)) ; c = Vector((0, -0.17 - 0.02 * math.sin((z - 0.8) * 7), z)); R_ = 0.128 + 0.075 * t * t; sp.append(c + Vector((math.cos(a) * R_, math.sin(a) * R_, 0)))
strip(sp, 0.085, blend("Body", "Neck", 0.76, 0.92), lambda c: INK if c.z < 0.9 and int(c.z * 90 + c.x * 40) % 3 else PAGE)
e = sp[-1]; tail = catmull([e, e + Vector((0.1, -0.03, -0.09)), e + Vector((0.2, 0.0, -0.26)), e + Vector((0.17, -0.06, -0.42)), e + Vector((0.28, -0.05, -0.5))], 6)
strip(tail, 0.09, lambda co: {"Strip": 1.0}, lambda c: INK if c.z < 0.56 or int(c.z * 60) % 3 == 0 else PAGE)
for x, y, r_ in ((0.42, -0.36, 0.05), (0.5, -0.29, 0.03), (0.33, -0.4, 0.028)): add(dome(r_, 0.25, 12, 5), INK, T(x, y, 0.165), "Root", ang=80)   # 떨어진 잉크
# 날개(접힘)
for s, b in ((-1, "WingL"), (1, "WingR")):
    M = T(s * 0.265, 0.02, 0.76) @ R('Y', s * -0.12); sh = sphere(0.14, 14, 9); add(sh, TEAL, M @ Matrix.Diagonal((0.5, 1.15, 0.85, 1)), b, ang=80)
    for i in range(5):
        L = 0.46 - i * 0.05; pts = [(-0.05, 0), (0.05, 0), (0.06, -L * 0.6), (0.035, -L * 0.93), (0, -L), (-0.035, -L * 0.93), (-0.06, -L * 0.6)]; add(bevel_all(plate(pts, 0.026), 0.008, 1), (GREEN_D, BLUE_D)[i % 2], M @ T(s * (0.035 - 0.005 * i), 0.13 - i * 0.062, 0) @ R('Z', HALF) @ R('Y', 0.5 - i * 0.09), b, ang=40)
# ---------- 꼬리 부채: 깃마다 눈 ----------
FC = Vector((0, 0.3, 0.66)); ANG = [(i - 4) * 0.4 for i in range(9)]
for i, a in enumerate(ANG):
    L = 1.02 + 0.1 * math.cos(a) + (0.0 if i % 2 else 0.06); M = Matrix.Translation(FC + Vector((0, 0.04 + 0.016 * (i % 2), 0))) @ R('Y', a) @ R('X', -0.1)
    gaze_feather(M, L, 0.135, TN[i], GREEN if i % 2 else TEAL, GREEN_D, GOLD, WHITE, IRIS, PUP, look=(-0.22 * math.sin(a), -0.12), px=PX)
for i in range(8):   # 안쪽 줄: 작은 눈
    a = (ANG[i] + ANG[i + 1]) / 2; gaze_feather(Matrix.Translation(FC + Vector((0, -0.03, 0))) @ R('Y', a) @ R('X', -0.05), 0.66, 0.085, TN[i + 1 if i < 4 else i], TEAL if i % 2 else GREEN, BLUE_D, GOLD, WHITE, IRIS, PUP, look=(-0.2 * math.sin(a), -0.1), lite=True)
# ---------- 뼈·동작 ----------
H = {"Root": (0, 0, 0), "Body": (0, 0.02, 0.36), "Neck": NK[0], "Head": (0, -0.14, 1.22), "Lid": (0, EY + 0.005, EZ), "WingL": (-0.25, 0.02, 0.8), "WingR": (0.25, 0.02, 0.8), "Fan": FC, "Strip": tail[0]}
PA = {"Body": "Root", "Neck": "Body", "Head": "Neck", "Lid": "Head", "WingL": "Body", "WingR": "Body", "Fan": "Body", "Strip": "Body"}
for t in TN: H[t] = FC; PA[t] = "Fan"
rig(H, PA)
def fan(ks, lag=0):
    """[(프레임, 접힘)] : 0 = 활짝, 1 = 모두 가운데로 접힘. 바깥 깃은 lag 프레임씩 늦게"""
    end = ks[-1][0]; out = {}
    for i, t in enumerate(TN): out[t] = [(f if f in (0, end) else min(end - 1, f + abs(i - 4) * lag), {"rot": (0, 0, ANG[i] * 0.86 * k)}) for f, k in ks]
    return out
def ripple(n, amp): return {t: [(f, {"rot": (amp * math.sin(TAU * f / n - i * 0.7), 0, amp * 0.35 * math.sin(TAU * f / n - i * 0.7 + 1))}) for f in range(0, n + 1, n // 8)] for i, t in enumerate(TN)}
lidk = lambda ks: {"Lid": [(f, {"rot": (a, 0, 0)}) for f, a in ks]}
wing = lambda ks: {"WingL": [(f, {"rot": (0, 0, -a)}) for f, a in ks], "WingR": [(f, {"rot": (0, 0, a)}) for f, a in ks]}
clip("Idle", 80, merge(ripple(80, 0.05), {"Neck": [(20, {"rot": (0.05, 0, 0)}), (40, {}), (60, {"rot": (-0.04, 0, 0)})], "Head": [(14, {}), (18, {"rot": (0, 0.55, 0.1)}), (32, {"rot": (0, 0.55, 0.1)}), (37, {"rot": (0.05, -0.45, -0.12)}), (54, {"rot": (0.05, -0.45, -0.12)}), (60, {})], "Strip": pend(80, 0.14, 2, 10)}, lidk([(0, 0), (33, 0), (35, 1.35), (38, 0), (66, 0), (68, 1.35), (71, 0), (80, 0)])))
# 목을 뒤로 당겼다 렌즈째 내리쪼기
clip("Attack", 28, merge(fan([(0, 0), (8, -0.06), (13, 0.42), (19, 0.3), (28, 0)]), {"Root": [(8, {"loc": (0, 0, -0.1)}), (13, {"loc": (0, 0.03, 0.3)}), (18, {"loc": (0, 0, 0.24)})], "Body": [(8, {"rot": (-0.22, 0, 0)}), (13, {"rot": (0.42, 0, 0)}), (18, {"rot": (0.34, 0, 0)})], "Neck": [(8, {"rot": (-0.5, 0, 0)}), (13, {"rot": (0.6, 0, 0)}), (18, {"rot": (0.5, 0, 0)})], "Head": [(8, {"rot": (0.4, 0, 0)}), (13, {"rot": (-0.25, 0, 0), "scl": (1.1, 1.1, 1.1)}), (18, {"rot": (-0.2, 0, 0)})]}, wing([(0, 0), (8, 0.5), (13, 0.95), (19, 0.5), (28, 0)]), lidk([(0, 0), (8, 0.6), (12, -0.2), (18, 0), (28, 0)])))
# 꼬리를 접었다가 한꺼번에 펼쳐 노려봄
clip("Attack2", 32, merge(fan([(0, 0), (9, 1), (12, 1), (16, -0.1), (22, 0.02), (32, 0)]), {"Fan": [(9, {"rot": (-0.35, 0, 0), "scl": (0.86, 0.86, 0.86)}), (16, {"rot": (0.4, 0, 0), "loc": (0, 0.1, 0.12), "scl": (1.16, 1.16, 1.16)}), (22, {"rot": (0.3, 0, 0), "scl": (1.1, 1.1, 1.1)})], "Body": [(9, {"rot": (-0.12, 0, 0), "scl": (1.04, 0.92, 1.04)}), (16, {"rot": (0.1, 0, 0), "scl": (0.97, 1.05, 0.97)}), (24, {})], "Head": [(9, {"rot": (0.35, 0, 0)}), (16, {"rot": (-0.15, 0, 0)})], "Root": [(16, {"loc": (0, 0, 0.12)}), (22, {"loc": (0, 0, 0.1)})]}, lidk([(0, 0), (8, 1.35), (13, 1.35), (16, -0.25), (32, 0)]), wing([(0, 0), (9, 0.1), (16, 0.8), (32, 0)])))
basics(0.4, extra={"Run": merge(fan([(0, 0.5), (8, 0.42), (16, 0.5)]), wing([(0, 0), (4, 0.6), (8, 0.1), (12, 0.6), (16, 0)])),
    "Hit": merge(fan([(0, 0), (3, 0.3), (9, -0.04), (15, 0)]), {"Neck": [(3, {"rot": (-0.4, 0, 0.15)}), (9, {"rot": (0.08, 0, 0)})], "Head": [(3, {"rot": (-0.2, 0.4, 0.2)})]}, lidk([(0, 0), (3, 1.35), (10, 0.7), (15, 0)])),
    "Block": merge(fan([(0, 0), (4, 0.2), (11, 0.2), (15, 0)]), {"Fan": [(4, {"rot": (0.75, 0, 0), "loc": (0, 0.05, 0.35)}), (11, {"rot": (0.75, 0, 0), "loc": (0, 0.05, 0.35)})], "Head": [(4, {"rot": (0.4, 0, 0)}), (11, {"rot": (0.4, 0, 0)})]}, lidk([(0, 0), (4, 0.8), (11, 0.8), (15, 0)])),
    "Dodge": fan([(0, 0), (5, 0.7), (10, 0.5), (15, 0)])},
  death=merge(fan([(0, 0), (6, -0.1), (16, 0.55), (28, 0.95), (40, 1)], 1), {"Body": [(6, {"rot": (-0.2, 0, 0)}), (16, {"rot": (0.1, 0, 0.1)}), (28, {"rot": (0.45, 0, 0.35), "loc": (0, -0.14, 0)}), (40, {"rot": (0.48, 0, 0.38), "loc": (0, -0.16, 0)})], "Neck": [(6, {"rot": (-0.4, 0, 0)}), (18, {"rot": (0.35, 0, 0)}), (30, {"rot": (1.15, 0, 0.2)}), (40, {"rot": (1.2, 0, 0.2)})], "Head": [(18, {"rot": (0.3, 0, 0)}), (30, {"rot": (0.6, 0, 0.3)}), (40, {"rot": (0.62, 0, 0.3)})], "Fan": [(16, {"rot": (-0.4, 0, 0)}), (30, {"rot": (-1.3, 0, 0)}), (33, {"rot": (-1.22, 0, 0)}), (40, {"rot": (-1.3, 0, 0)})]}, lidk([(0, 0), (6, -0.3), (20, 0.7), (30, 1.4), (40, 1.4)])))
finish(OUT)
