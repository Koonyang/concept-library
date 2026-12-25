# 자작 적의 얼굴·손발·기본 동작 부품(2026-12-25). mkit.py 위에 얹는다: `from facekit import *` (mkit 도 같이 들어옴)
# 얼굴은 늘 -y(앞)를 본다. F(x, y, z) = 앞면에 붙는 좌표계(z 가 바깥, y 가 위)
from mkit import *
HALF = math.pi / 2

def F(x, y, z, tilt=0.0, yaw=0.0):
    """앞면 자리: 부품의 z 축이 앞(-y)으로, y 축이 위로"""
    return T(x, y, z) @ R('Z', yaw) @ R('X', HALF - tilt)

def eye(x, y, z, r, white, pupil, look=(0, 0), ring=None, bone=None, lid=None, mood=0.0, shine=True):
    """눈 하나: 테 → 흰자 → 동공 → 반짝임 → 눈꺼풀. mood>0 이면 화난 눈(안쪽이 내려감). look = 동공 치우침(반지름 비율)"""
    s = 1 if x >= 0 else -1
    if ring is not None: add(cyl(r * 1.18, r * 1.12, r * 0.26, 24), ring, F(x, y + r * 0.06, z), bone)
    add(dome(r, 0.45, 24, 10), white, F(x, y - r * 0.12, z), bone, ang=80)
    px, pz = x + look[0] * r, z + look[1] * r
    add(dome(r * 0.52, 0.4, 18, 8), pupil, F(px, y - r * 0.44, pz), bone, ang=80)
    if shine: add(sphere(r * 0.15, 8, 6), white, T(px - r * 0.18, y - r * 0.64, pz + r * 0.2), bone, ang=80)
    if lid is not None:
        add(bevel_all(cube(r * 2.35, r * 0.7, r * 0.55), r * 0.16, 2), lid, T(x, y - r * 0.32, z + r * 0.78) @ R('Y', s * -mood), bone)

def slit(x, y, z, w, h, mi, bone=None, tilt=0.0):
    """빛나는 가는 눈"""
    add(bevel_all(cube(w, 0.02, h), min(w, h) * 0.3, 2), mi, T(x, y, z) @ R('Y', tilt), bone)

def teeth(x0, x1, y, z, n, size, mi, bone=None, down=True, depth=None):
    """뾰족 이빨 줄. down 이면 아래로"""
    for i in range(n):
        x = x0 + (x1 - x0) * ((i + 0.5) / n)
        m = T(x, y, z) @ (R('X', math.pi) if down else Matrix())
        add(cyl(size * 0.5, 0.002, size * (1.25 if i % 2 else 1.0), 5), mi, m, bone, ang=60)

def leg(x, y, h, r, mi, shoe, w=0.16, d=0.22, body="Body", root="Root", seg=12):
    """몸이 들썩여도 발은 바닥에 붙은 짧은 다리"""
    add(cyl(r, r * 0.9, h + 0.05, seg), mi, T(x, y, 0.03), blend(root, body, 0.04, h))
    add(bevel_all(cube(w, d, 0.07), 0.028, 3), shoe, T(x, y - d * 0.14, 0.035), root)

def rod(p0, p1, r, mi, bone=None, seg=10, ang=50):
    """두 점을 잇는 막대"""
    a, b = Vector(p0), Vector(p1); add(tube([a, a.lerp(b, 0.5), b], r, seg), mi, Matrix(), bone, ang=ang)

def ring(R_, r_, seg=28, sides=8, a0=0.0, a1=TAU):
    """z 축 둘레 고리(bmesh). a0~a1 만 만들면 호"""
    full = abs(a1 - a0 - TAU) < 1e-6
    if not full: return tube([Vector((math.cos(a0 + (a1 - a0) * i / seg) * R_, math.sin(a0 + (a1 - a0) * i / seg) * R_, 0)) for i in range(seg + 1)], r_, sides)
    bm = new(); g = [[bm.verts.new(((R_ + r_ * math.cos(j / sides * TAU)) * math.cos(i / seg * TAU), (R_ + r_ * math.cos(j / sides * TAU)) * math.sin(i / seg * TAU), r_ * math.sin(j / sides * TAU))) for j in range(sides)] for i in range(seg)]
    for i in range(seg):
        for j in range(sides): bm.faces.new((g[i][j], g[(i + 1) % seg][j], g[(i + 1) % seg][(j + 1) % sides], g[i][(j + 1) % sides]))
    return bm

def lathe(prof, seg=28, cap=True):
    """옆모습 [(반지름, 높이)…] 을 z 축으로 돌린 몸(항아리·받침·기둥)"""
    bm = new(); rows = [[bm.verts.new((r * math.cos(k / seg * TAU), r * math.sin(k / seg * TAU), z)) for k in range(seg)] for r, z in prof]
    for i in range(len(rows) - 1):
        for k in range(seg): bm.faces.new((rows[i][k], rows[i][(k + 1) % seg], rows[i + 1][(k + 1) % seg], rows[i + 1][k]))
    if cap: bm.faces.new(rows[0][::-1]); bm.faces.new(rows[-1])
    return bm

def plate(pts, th):
    """(x, z) 다각형을 앞뒤 두께 th 로 민 판(가운데 y=0)"""
    bm = new(); f = [bm.verts.new((x, -th / 2, z)) for x, z in pts]; b = [bm.verts.new((x, th / 2, z)) for x, z in pts]; n = len(pts)
    for i in range(n): j = (i + 1) % n; bm.faces.new((f[i], f[j], b[j], b[i]))
    bm.faces.new(f[::-1]); bm.faces.new(b); return bm

def gear(r, th, n, depth=0.22):
    """톱니바퀴(z 가 축)"""
    pts = []
    for i in range(n):
        for a, k in ((0.05, 1.0), (0.38, 1.0), (0.5, 1 - depth), (0.92, 1 - depth)):
            t = (i + a) / n * TAU; pts.append((math.cos(t) * r * k, math.sin(t) * r * k))
    bm = plate(pts, th); bm.transform(R('X', -HALF)); return bm

def pend(frames, amp, n=1, step=4, phase=0.0, axis=2, key="rot", base=(0, 0, 0)):
    """흔들흔들(처음 = 끝)"""
    return [(f, {key: tuple(base[a] + (amp * math.sin(TAU * n * f / frames + phase) if a == axis else 0) for a in range(3))}) for f in range(0, frames + 1, step)]

def basics(back, death=None, extra=None, run="hop", only=None):
    """Run·Hit·Block·Dodge·Death 기본 동작. back = 뒤로 넘어질 때 축이 되는 뒤꿈치 거리.
    extra = {클립: {뼈: keys}} 로 딸린 부품의 움직임을 더한다. Attack 류는 모델마다 직접 짠다"""
    ex = extra or {}
    def go(name, n, keys):
        if only is None or name in only: clip(name, n, merge(keys, ex.get(name, {})))
    if run == "hop":
        go("Run", 16, {"Root": [(4, {"loc": (0, 0.09, 0), "rot": (0.1, 0, 0.1)}), (8, {}), (12, {"loc": (0, 0.09, 0), "rot": (0.1, 0, -0.1)}), (16, {})],
                       "Body": [(1, {"scl": (1.05, 0.93, 1.05)}), (4, {"scl": (0.97, 1.05, 0.97)}), (8, {"scl": (1.05, 0.93, 1.05)}), (12, {"scl": (0.97, 1.05, 0.97)})]})
    elif run == "glide":
        go("Run", 20, {"Root": [(0, {"rot": (0.16, 0, 0)}), (5, {"loc": (0, 0.05, 0), "rot": (0.18, 0, 0.04)}), (10, {"rot": (0.16, 0, 0)}), (15, {"loc": (0, 0.05, 0), "rot": (0.18, 0, -0.04)}), (20, {"rot": (0.16, 0, 0)})]})
    go("Hit", 15, {"Body": [(3, {"loc": (0, 0, -0.07), "rot": (-0.24, 0, 0.1), "scl": (1.04, 0.94, 1.04)}), (8, {"rot": (0.06, 0, -0.03)}), (15, {})]})
    go("Block", 15, {"Body": [(4, {"rot": (-0.08, 0, 0), "scl": (1.06, 0.88, 1.06)}), (11, {"rot": (-0.08, 0, 0), "scl": (1.06, 0.88, 1.06)})]})
    go("Dodge", 15, {"Root": [(5, {"loc": (0, 0.12, -0.34), "rot": (-0.16, 0, 0)}), (10, {"loc": (0, 0, -0.36)})]})
    if death is None:
        fall = lambda phi: pivot(phi, back)
        death = {"Root": [(6, {"loc": fall(0.12), "rot": (0.12, 0, 0)}), (12, {"loc": fall(-0.3), "rot": (-0.3, 0, 0)}), (22, {"loc": fall(-1.5), "rot": (-1.5, 0, 0)}),
                          (26, {"loc": fall(-1.38), "rot": (-1.38, 0, 0)}), (30, {"loc": fall(-1.5), "rot": (-1.5, 0, 0)}), (40, {"loc": fall(-1.5), "rot": (-1.5, 0, 0)})]}
    go("Death", 40, death)

def glass(name, hexc, alpha=0.4):
    """비치는 유리(무대 phongOf 가 transparent·opacity 를 이어받음)"""
    i = mat(name, hexc, 0.1); m = MATS[i]; m.node_tree.nodes["Principled BSDF"].inputs["Alpha"].default_value = alpha
    if hasattr(m, "surface_render_method"): m.surface_render_method = 'BLENDED'
    return i
def glow(name, hexc, k=1.0):
    """스스로 빛나는 재질(불꽃·램프)"""
    i = mat(name, hexc, 0.4); b = MATS[i].node_tree.nodes["Principled BSDF"]; b.inputs["Emission Color"].default_value = (*lin(hexc), 1); b.inputs["Emission Strength"].default_value = k; return i
