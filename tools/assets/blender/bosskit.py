# 보스 전용 모델 공용 도구(2026-12-28). facekit·mkit 위에 얹는다: `from bosskit import *`
# 보스는 저마다 하나뿐인 모델을 갖는다(docs/decisions.md 2026-12-28). 공통 표식 = 펼쳐진 대서(tome)에서 몸이 솟는다.
from facekit import *

def organic(parts, voxel=0.022, smooth=6, tris=4000):
    """겹친 덩어리들(bmesh 목록)을 이음매 없는 살 한 덩어리로 녹인다(voxel remesh → 다듬기 → 삼각형 줄이기) → bmesh"""
    bm = new()
    for p in parts:
        bmesh.ops.recalc_face_normals(p, faces=p.faces); me = bpy.data.meshes.new("t"); p.to_mesh(me); p.free(); bm.from_mesh(me); bpy.data.meshes.remove(me)
    me = bpy.data.meshes.new("org"); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new("org", me); bpy.context.collection.objects.link(ob)
    m = ob.modifiers.new("r", 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel
    m = ob.modifiers.new("s", 'SMOOTH'); m.factor = 0.5; m.iterations = smooth
    dg = bpy.context.evaluated_depsgraph_get(); n = sum(len(p.vertices) - 2 for p in ob.evaluated_get(dg).data.polygons)
    m = ob.modifiers.new("d", 'DECIMATE'); m.ratio = min(1.0, tris / max(1, n))
    dg = bpy.context.evaluated_depsgraph_get(); out = new(); out.from_mesh(ob.evaluated_get(dg).to_mesh())
    bpy.data.objects.remove(ob); return out

def near(segs, p=7):
    """뼈 토막 {뼈: (머리, 끝)} 과의 거리로 가중치(가까운 셋)를 정하는 함수"""
    S_ = {b: (Vector(a), Vector(c)) for b, (a, c) in segs.items()}
    def w(co):
        ds = []
        for b, (a, c) in S_.items():
            ab = c - a; t = max(0, min(1, (co - a).dot(ab) / max(1e-9, ab.length_squared))); ds.append(((co - a - ab * t).length + 0.01, b))
        ds.sort(); ds = ds[:3]; k = [(ds[0][0] / d) ** p for d, _ in ds]; s = sum(k); return {b: x / s for x, (_, b) in zip(k, ds)}
    return w

def paint(part, pick, M=Matrix(), weight=None, ang=85):
    """add 와 같지만 재질을 면마다 고른다: pick(면 가운데) → 재질 번호"""
    bm = S["bm"]; n = len(bm.faces); add(part, 0, M, weight, ang); bm.faces.ensure_lookup_table()
    for i in range(n, len(bm.faces)): bm.faces[i].material_index = pick(bm.faces[i].calc_center_median())

def chain(pts, r, mi, weight=None, skip=()):
    """점마다 사슬 고리 하나(번갈아 90도). weight(i/n) → {뼈: 가중치}: 고리마다 한 값이라 찌그러지지 않는다"""
    n = len(pts)
    for i in range(n - 1):
        if i in skip: continue
        a, b = pts[i], pts[i + 1]; d = b - a; L = ring(r, r * 0.3, 12, 6); L.transform(Matrix.Diagonal((max(1.0, d.length / r * 0.72), 1, 1, 1)))
        q = Vector((1, 0, 0)).rotation_difference(d.normalized()).to_matrix().to_4x4(); w = weight(i / max(1, n - 2)) if callable(weight) else None
        add(L, mi, Matrix.Translation((a + b) / 2) @ q @ R('X', HALF if i % 2 else 0), (lambda co, w=w: w) if w else weight, ang=70)

def tome(w, d, leather, leather_d, page, page_d, gold, bone="Root", torn=9, hole=0.24):
    """바닥에 펼쳐진 큰 책: 가죽 표지·금 모서리·부푼 책장 두 쪽·가운데서 찢겨 일어난 낱장. 책 윗면 높이를 돌려준다"""
    add(bevel_all(cube(w, d, 0.05), 0.016, 2), leather, T(0, 0, 0.028), bone); add(bevel_all(cube(0.13, d * 1.01, 0.065), 0.02, 2), leather_d, T(0, 0, 0.034), bone)
    for s in (-1, 1):
        prof = [(0.02, 0.05)] + [(0.02 + (w * 0.47 - 0.02) * t, 0.105 + 0.085 * math.sin(math.pi * min(1, t * 1.25 + 0.08)) * (1 - t * 0.45)) for t in [i / 9 for i in range(10)]] + [(w * 0.47, 0.05)]
        add(plate([(s * x, z) for x, z in (prof if s < 0 else prof[::-1])], d * 0.9), page, Matrix(), bone, ang=35)
        for k in range(3): add(cube(w * 0.44, d * 0.905, 0.006), page_d, T(s * w * 0.247, 0, 0.066 + k * 0.016), bone)
        for y in (-1, 1): add(bevel_all(cube(0.13, 0.13, 0.066), 0.014, 2), gold, T(s * (w / 2 - 0.05), y * (d / 2 - 0.05), 0.03), bone)
        for k in range(5): add(cube(w * (0.26 if k % 2 else 0.31), 0.012, 0.004), page_d, T(s * w * 0.31, -d * 0.36 + k * d * 0.17, 0.176 - (0.012 if k % 2 else 0)) @ R('Y', s * 0.2), bone)
    for i in range(torn):
        a = TAU * i / torn + 0.3; h = 0.17 + 0.07 * ((i * 7) % 3); pw = 0.15 + 0.03 * (i % 2)
        P = plate([(-pw / 2, 0), (pw / 2, 0), (pw * 0.55, h * 0.7), (pw * 0.2, h * 0.86), (0, h * 1.05), (-pw * 0.28, h * 0.8), (-pw * 0.5, h * 0.92)], 0.012)
        add(P, page if i % 3 else page_d, T(math.cos(a) * hole, math.sin(a) * hole * 0.85, 0.13) @ R('Z', a + HALF) @ R('X', 0.42 + 0.16 * (i % 3)), bone, ang=30)
    return 0.17

def gaze_feather(M, L, r, bone, vane, vane_d, gold, white, iris, pupil, look=(0, 0), px=None, lite=False):
    """눈 달린 깃 하나(z 위로 자람, 앞 = -y): 깃대 → 깃판 → 금테 → 눈. px = 끝에서 흩어지는 네모 칸 재질(없으면 안 붙임)"""
    add(tube([Vector((0, 0, 0)), Vector((0, 0.012, L * 0.5)), Vector((0, 0, L))], r * 0.16, 6, lambda t: 1 - 0.55 * t), gold, M, bone, ang=80)
    n = 4 if lite else 7
    for s in (-1, 1):   # 옆으로 갈라진 깃가지
        for i in range(n):
            t = 0.3 + 0.52 * i / (n - 1); w = r * (0.5 + 0.75 * math.sin(math.pi * (t - 0.12))); add(plate([(0, 0), (w * 0.45, r * 0.12), (w, r * 0.62), (w * 0.4, r * 0.42), (0, r * 0.36)] if s > 0 else [(0, 0), (0, r * 0.36), (-w * 0.4, r * 0.42), (-w, r * 0.62), (-w * 0.45, r * 0.12)], 0.014), vane_d if i % 2 else vane, M @ T(0, 0.004 * i, L * t), bone, ang=30)
    C = M @ T(0, 0, L); h = []
    for k in range(24):
        a = TAU * k / 24; q = 1.32 + (0.32 * max(0, math.sin(a)) ** 3); h.append((math.cos(a) * r * 1.18 * (1 if q < 1.4 else 0.96), math.sin(a) * r * q))
    add(plate(h, 0.03), vane, C, bone, ang=30); add(plate([(x * 0.84, z * 0.84) for x, z in h], 0.046), vane_d, C, bone, ang=30)
    add(ring(r * 0.86, r * 0.1, 14 if lite else 20, 4 if lite else 5), gold, C @ F(0, -0.02, 0), bone, ang=80)
    add(dome(r * 0.82, 0.38, 12 if lite else 18, 4 if lite else 5), white, C @ F(0, -0.012, 0), bone, ang=85); add(dome(r * 0.5, 0.42, 10 if lite else 14, 3 if lite else 4), iris, C @ F(look[0] * r, -0.012 - r * 0.19, look[1] * r), bone, ang=85); add(dome(r * 0.27, 0.5, 8 if lite else 10, 3 if lite else 4), pupil, C @ F(look[0] * r * 1.15, -0.012 - r * 0.33, look[1] * r * 1.15), bone, ang=85)
    add(sphere(r * 0.09, 6, 4), white, C @ T(look[0] * r - r * 0.13, -0.012 - r * 0.47, look[1] * r + r * 0.16), bone, ang=85)
    if px is not None:
        for i, (x, z, q) in enumerate(((-0.5, 1.75, 0.2), (0.12, 1.95, 0.26), (0.62, 1.68, 0.17), (0.38, 2.28, 0.14))): add(cube(q * r, 0.02, q * r), px if i % 2 else vane, C @ T(x * r, 0, z * r), bone)
