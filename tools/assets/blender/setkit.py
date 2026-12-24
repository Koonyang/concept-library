# 무대 세트 모델 공용 도구(2026-12-24). hall-set.py · floors-set.py 가 `from setkit import *` 로 쓴다.
# 부품마다 원점에서 짓는다(밑면 z=0, 앞 = -y → glTF +z). 재질 이름 앞 글자 = 무대 재질 묶음: W 나무 · S 돌 · M 놋쇠 · C 천 · P 칠 · G 빛남
import os, sys, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
from mathutils import Vector, Matrix
from mkit import lin, smooth_split, cube as mcube, cyl, sphere, tube, catmull, bevel_all, T, R, TAU, out_path

bpy.ops.wm.read_factory_settings(use_empty=True)
RN = random.Random(17)
def mat(n, h):
    m = bpy.data.materials.new(n); m.use_nodes = True; m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (*lin(h), 1); return m
STONE = mat("S_stone", "#8279a4"); STONE_D = mat("S_dark", "#5a5080"); STONE_L = mat("S_light", "#a89dc6")
BRASS = mat("M_brass", "#d0a55a"); BRASS_L = mat("M_bright", "#f0cc80"); BRASS_D = mat("M_deep", "#8a6636")
WOOD = mat("W_wood", "#4a2f35"); WOOD_L = mat("W_light", "#6e4638"); WOOD_D = mat("W_dark", "#33202c")
PAPER = mat("P_paper", "#e8d9b4"); INK = mat("P_ink", "#6b5a48"); SEA = mat("P_sea", "#3f5f86"); LAND = mat("P_land", "#b59a5e"); WAX = mat("P_wax", "#eadcc0")
RED = mat("P_red", "#7e2f3c"); BLUE = mat("P_blue", "#3f4d8a"); GREEN = mat("P_green", "#3e6a58"); CHAR = mat("P_char", "#241a26"); CHINA = mat("P_china", "#d9d2e6"); TEA = mat("P_tea", "#6a3a20")
FLAME = mat("G_flame", "#ffcf86"); CRYST = mat("G_crystal", "#ffc890"); EMBER = mat("G_ember", "#ff7a3a"); EMBER_V = mat("G_emberv", "#a884ff")

class Piece:
    def __init__(s, name): s.name = name; s.bm = bmesh.new(); s.mats = []
    def add(s, b, m, M=Matrix(), ang=35):
        bmesh.ops.recalc_face_normals(b, faces=b.faces); smooth_split(b, ang); b.transform(M)
        if m not in s.mats: s.mats.append(m)
        i = s.mats.index(m); vm = {v: s.bm.verts.new(v.co) for v in b.verts}
        for f in b.faces:
            nf = s.bm.faces.new([vm[v] for v in f.verts]); nf.material_index = i; nf.smooth = f.smooth
        b.free(); return s
    def box(s, m, x, y, z, w, d, h, rot=None, bev=0):
        """가운데 x,y · 밑면 z"""
        b = mcube(w, d, h)
        if bev: bevel_all(b, bev, 1)
        return s.add(b, m, T(x, y, z + h / 2) @ (rot or Matrix()))
    def done(s):
        me = bpy.data.meshes.new(s.name); s.bm.to_mesh(me); s.bm.free()
        for m in s.mats: me.materials.append(m)
        o = bpy.data.objects.new(s.name, me); bpy.context.collection.objects.link(o)
        print(f"{s.name:12s} tris", sum(len(p.vertices) - 2 for p in me.polygons))

def lathe(pr, seg=16, flute=0, depth=0.0, cap=True):
    """옆선 [(반지름, 높이)] 을 돌린 모양. flute: 세로 골 수"""
    b = bmesh.new(); rows = []
    for r, z in pr:
        row = []
        for k in range(seg):
            q = r * (1 - depth * (0.5 - 0.5 * math.cos(k / seg * TAU * flute))) if flute else r
            row.append(b.verts.new((q * math.cos(k / seg * TAU), q * math.sin(k / seg * TAU), z)))
        rows.append(row)
    for i in range(len(rows) - 1):
        for k in range(seg): b.faces.new((rows[i][k], rows[i][(k + 1) % seg], rows[i + 1][(k + 1) % seg], rows[i + 1][k]))
    if cap: b.faces.new(rows[0][::-1]); b.faces.new(rows[-1])
    return b
def ico(r, sub=1):
    b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=sub, radius=r); return b
def ring(R0, r, seg=24, side=5):
    b = bmesh.new(); rs = [[b.verts.new(((R0 + r * math.cos(j / side * TAU)) * math.cos(i / seg * TAU), (R0 + r * math.cos(j / side * TAU)) * math.sin(i / seg * TAU), r * math.sin(j / side * TAU))) for j in range(side)] for i in range(seg)]
    for i in range(seg):
        for j in range(side): b.faces.new((rs[i][j], rs[(i + 1) % seg][j], rs[(i + 1) % seg][(j + 1) % side], rs[i][(j + 1) % side]))
    return b
def V(*p): return [Vector(q) for q in p]
RZ = lambda a: R('Z', a)


def export():
    bpy.ops.export_scene.gltf(filepath=out_path(), export_format='GLB', export_yup=True, export_apply=False, export_animations=False)
