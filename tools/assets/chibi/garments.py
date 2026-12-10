# 꼬마 사서 옷 부품(2026-12-10): 몸 껍질만 부풀리던 옷 위에 "진짜 옷" 부품을 얹는다.
# outfits.py 가 init(globals()) 로 BODY·RIG·mat·new_obj·rigged·lathe·join 을 넘겨 준다.
# - 둥근 띠(band): 몸 단면을 따라 감는 말린 밑단·소매 끝동·양말 줄·벨트(장난감 피규어풍의 도톰한 테두리)
# - 판(slab): 둥글린 직육면체 — 주머니·옷깃·턱 밑 장식띠·버클
# - 리본(strip): 몸 표면을 따라 흐르는 띠 — 법복 앞섶 장식선
# - 단추(button)
# 가중치는 bind() 가 몸 메시에서 가장 가까운 면의 가중치를 옮겨 온다(Data Transfer) → 아무 모양이나 같이 움직인다.
import bpy, bmesh, math
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

E = {}
def init(g): E.update(g)

# ---- 표면 찾기 ----
class Surf:
    """메시들(월드 좌표, 모디파이어 무시)로 BVH 를 만들어 광선으로 표면 점·법선을 찾는다"""
    def __init__(self, objs, keep=None):
        """keep(면 중심) 이면 그 면만(목 깃이 T 자세 팔에 걸리지 않게 몸통만 등)"""
        vs, fs = [], []
        for o in objs:
            base = len(vs); mw = o.matrix_world
            vs += [mw @ v.co for v in o.data.vertices]
            fs += [[base + i for i in p.vertices] for p in o.data.polygons if keep is None or keep(mw @ p.center)]
        self.t = BVHTree.FromPolygons(vs, fs)
    def out(self, c, d):
        """c(속) 에서 d 방향으로 나가며 처음 만나는 표면"""
        d = Vector(d).normalized(); h = self.t.ray_cast(Vector(c), d, 1.0)
        return (h[0], (h[1] if h[1].dot(d) > 0 else -h[1])) if h[0] is not None else (Vector(c) + d * 0.05, d)
    def into(self, c, d, start=0.4):
        """c 에서 d 쪽으로 start 만큼 나간 곳에서 거꾸로 들어오며 처음 만나는 표면(바깥 면)"""
        d = Vector(d).normalized(); o = Vector(c) + d * start; h = self.t.ray_cast(o, -d, start)
        return (h[0], (h[1] if h[1].dot(d) > 0 else -h[1])) if h[0] is not None else (Vector(c), d)

def perp(axis):
    a = Vector(axis).normalized(); u = Vector((0, 0, 1)) if abs(a.z) < 0.9 else Vector((0, -1, 0))
    u = (u - a * u.dot(a)).normalized(); return a, u, a.cross(u)

def ring(S, center, axis, off, n=36):
    """center(속)을 지나 axis 에 수직인 단면: 표면에서 off 만큼 밖으로 민 점 n 개(정면 -y 쪽부터)"""
    a, u, w = perp(axis); pts = []
    for i in range(n):
        t = 2 * math.pi * i / n; d = u * math.cos(t) + w * math.sin(t)
        p, nr = S.out(center, d); pts.append(p + d.lerp(nr, 0.5).normalized() * off)
    return pts

def loft(rings, closed=True):
    bm = bmesh.new(); R = [[bm.verts.new(p) for p in r] for r in rings]; n = len(rings[0])
    for a, b in zip(R, R[1:]):
        for i in range(n if closed else n - 1):
            j = (i + 1) % n; bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm

def bind(o, keep=None):
    """몸(BODY)의 뼈 가중치를 가장 가까운 면에서 옮겨 와 뼈대에 묶는다. keep(뼈 이름 집합)이면 그 밖의 뼈는 버림"""
    BODY, RIG = E["BODY"], E["RIG"]
    for x in bpy.context.scene.objects: x.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active = o
    for m in list(o.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)
    dt = o.modifiers.new("dt", "DATA_TRANSFER"); dt.object = BODY; dt.use_vert_data = True
    dt.data_types_verts = {"VGROUP_WEIGHTS"}; dt.vert_mapping = "POLYINTERP_NEAREST"
    dt.layers_vgroup_select_src = "ALL"; dt.layers_vgroup_select_dst = "NAME"
    bpy.ops.object.datalayout_transfer(modifier="dt"); bpy.ops.object.modifier_apply(modifier="dt")
    if keep:
        for g in list(o.vertex_groups):
            if g.name not in keep: o.vertex_groups.remove(g)
    bpy.ops.object.vertex_group_normalize_all(lock_active=False)
    o.parent = RIG; a = o.modifiers.new("Armature", "ARMATURE"); a.object = RIG
    return o

def obj(name, bm, role, smooth=True):
    o = E["new_obj"](name, bm, role)
    if not smooth:
        for p in o.data.polygons: p.use_smooth = False
    return o

# ---- 부품 ----
def band(name, S, center, axis, off, h, bulge, role, n=36, keep=None):
    """말린 밑단·끝동: 단면을 따라 도는 도톰한 띠(폭 h, 가운데가 bulge 만큼 볼록)"""
    a = Vector(axis).normalized(); c = Vector(center); prof = []
    for k in range(7):
        t = -1 + 2 * k / 6; prof.append((t * h / 2, off * 0.55 + (off * 0.45 + bulge) * math.sqrt(max(0, 1 - t * t))))
    bm = loft([ring(S, c + a * z, a, o, n) for z, o in prof])
    return bind(obj(name, bm, role), keep)

def tube(name, S, c0, c1, offs, role, n=32, keep=None, rings=8):
    """c0→c1 축을 따라 단면 off 가 offs(0..1 → 값) 로 변하는 열린 통(나팔 소매 등)"""
    c0, c1 = Vector(c0), Vector(c1); a = (c1 - c0).normalized(); R = []
    for k in range(rings + 1):
        t = k / rings; R.append(ring(S, c0.lerp(c1, t), a, offs(t), n))
    o = obj(name, loft(R), role); s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = 0.006; s.offset = -1
    return bind(o, keep)

def frame(pos, normal, up=(0, 0, 1)):
    nz = Vector(normal).normalized(); u = Vector(up); u = (u - nz * u.dot(nz)).normalized(); x = u.cross(nz)
    m = Matrix((x, u, nz)).transposed().to_4x4(); m.translation = Vector(pos); return m

def slab(name, pos, normal, w, h, t, role, up=(0, 0, 1), round_=0.45, tilt=0.0, keep=None):
    """둥글린 판: 표면 pos 에 법선 normal 로 붙음(두께 t 의 절반이 밖으로). tilt 는 법선축 둘레 회전(라디안)"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=(w, h, t), verts=bm.verts)
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(w, h, t) * round_, segments=3, affect="EDGES", profile=0.5)
    M = frame(pos, normal, up) @ Matrix.Rotation(tilt, 4, "Z") @ Matrix.Translation((0, 0, t * 0.15))
    bmesh.ops.transform(bm, matrix=M, verts=bm.verts)
    return bind(obj(name, bm, role), keep)

def button(name, pos, normal, r, role, keep=None):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=14, v_segments=8, radius=1)
    bmesh.ops.scale(bm, vec=(r, r, r * 0.45), verts=bm.verts)
    bmesh.ops.transform(bm, matrix=frame(pos, normal, (0, 0, 1)), verts=bm.verts)
    return bind(obj(name, bm, role), keep)

def strip(name, pts, w, t, role, keep=None, weights=None):
    """표면 점 [(p, n)] 을 따라 가는 폭 w 두께 t 의 리본"""
    bm = bmesh.new(); L, R = [], []
    for i, (p, nr) in enumerate(pts):
        q = pts[min(i + 1, len(pts) - 1)][0] - pts[max(i - 1, 0)][0]; side = q.cross(nr).normalized()
        L.append(bm.verts.new(p + nr * t + side * w / 2)); R.append(bm.verts.new(p + nr * t - side * w / 2))
    for i in range(len(pts) - 1): bm.faces.new((L[i], R[i], R[i + 1], L[i + 1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = obj(name, bm, role); s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = t; s.offset = -1
    if weights: return E["rigged"](o, weights)
    return bind(o, keep)

def surface_path(S, z0, z1, x, n, front=True, start=0.4):
    """정면(-y) 에서 몸 쪽으로 들어오는 광선으로, 높이 z0→z1, 옆 x 의 표면 점들"""
    d = Vector((0, -1 if front else 1, 0)); out = []
    for k in range(n + 1):
        z = z0 + (z1 - z0) * k / n; p, nr = S.into(Vector((x, 0, z)), d, start); out.append((p, nr))
    return out

def mirror_x(fn):
    return [fn(s) for s in (1, -1)]

def drape(name, prof, role, weights, a0=0.0, a1=360.0, seg=48, thick=0.007):
    """치마·코트 자락: prof=[(z, rx, ry)] 위→아래, 각도 a0~a1(도, 90 = 정면 -y) 만 두름(앞이 트인 코트·뒷자락)"""
    full = abs(a1 - a0) >= 359.9; n = seg if full else seg + 1; bm = bmesh.new(); R = []
    for z, rx, ry in prof:
        row = []
        for i in range(n):
            t = math.radians(a0 + (a1 - a0) * i / seg); row.append(bm.verts.new((rx * math.cos(t), -ry * math.sin(t), z)))
        R.append(row)
    for a, b in zip(R, R[1:]):
        for i in range(seg): j = (i + 1) % n if full else i + 1; bm.faces.new((a[i], b[i], b[j], a[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = obj(name, bm, role); s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = thick
    return E["rigged"](o, weights)

def disc(name, pos, normal, r, t, role, keep=None, seg=24, up=(0, 0, 1)):
    """납작한 원판(배지·눈동자·단추 큰 것)"""
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r * 0.9, depth=t)
    bmesh.ops.transform(bm, matrix=frame(pos, normal, up) @ Matrix.Translation((0, 0, t * 0.3)), verts=bm.verts)
    return bind(obj(name, bm, role), keep)

def star(name, pos, normal, r, t, role, keep=None, pts=5, inner=0.45, up=(0, 0, 1)):
    bm = bmesh.new(); top, bot = [], []
    for i in range(pts * 2):
        a = math.pi / 2 + math.pi * i / pts; rr = r if i % 2 == 0 else r * inner
        top.append(bm.verts.new((rr * math.cos(a), rr * math.sin(a), t / 2))); bot.append(bm.verts.new((rr * math.cos(a), rr * math.sin(a), -t / 2)))
    bm.faces.new(top); bm.faces.new(bot[::-1])
    for i in range(len(top)): j = (i + 1) % len(top); bm.faces.new((bot[i], bot[j], top[j], top[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.ops.transform(bm, matrix=frame(pos, normal, up) @ Matrix.Translation((0, 0, t * 0.3)), verts=bm.verts)
    return bind(obj(name, bm, role, smooth=False), keep)

def crescent(name, pos, normal, r, t, role, keep=None, up=(0, 0, 1)):
    """초승달: 원에서 비낀 원을 뺀 모양을 둘레 점으로"""
    bm = bmesh.new(); top, bot = [], []; N = 16
    for i in range(N + 1):   # 바깥 호
        a = math.radians(-120 + 240 * i / N); top.append((r * math.cos(a), r * math.sin(a)))
    for i in range(N + 1):   # 안쪽 호(되돌아옴)
        a = math.radians(105 - 210 * i / N); top.append((r * 0.35 + r * 0.8 * math.cos(a), r * 0.8 * math.sin(a)))
    T = [bm.verts.new((x, y, t / 2)) for x, y in top]; B = [bm.verts.new((x, y, -t / 2)) for x, y in top]
    for i in range(len(T)): j = (i + 1) % len(T); bm.faces.new((B[i], B[j], T[j], T[i]))
    bmesh.ops.contextual_create(bm, geom=T); bmesh.ops.contextual_create(bm, geom=B)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.ops.transform(bm, matrix=frame(pos, normal, up) @ Matrix.Translation((0, 0, t * 0.3)), verts=bm.verts)
    return bind(obj(name, bm, role), keep)
