# 중앙 홀 부품(2026-12-24 리뉴얼). 실행: npm run assets:hall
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

def furnace():
    P = Piece("furnace"); o8 = RZ(TAU / 16)
    P.add(lathe([(1.86, 0), (1.86, .12), (1.78, .2), (1.66, .2)], 8), STONE_L, o8)          # 아래 단
    P.add(lathe([(1.6, .2), (1.6, .3), (1.44, .38), (1.4, .74), (1.5, .8), (1.5, .9), (1.3, .92)], 8), STONE, o8)
    for k in range(8):                                                                        # 면마다 아치 감실 + 놋쇠 별
        M = RZ(k * TAU / 8) @ T(0, -1.33, 0)
        for x in (-.36, .36): P.add(mcube(.1, .14, .4), STONE_L, M @ T(x, -.02, .56)); P.add(mcube(.05, .05, .3), BRASS_L, M @ T(x, -.1, .56))
        P.add(tube([Vector((math.cos(a) * .3, 0, math.sin(a) * .14)) for a in [i / 6 * math.pi for i in range(7)]], .045, 5), BRASS, M @ T(0, -.06, .6))
        P.add(ico(.085, 0), EMBER_V, M @ T(0, -.05, .55) @ Matrix.Diagonal((1, .5, 1.5, 1)))
        P.add(cyl(.05, .035, .1, 6), BRASS_D, RZ(k * TAU / 8 + TAU / 16) @ T(0, -1.52, .9))     # 모서리 못
    bowl = [(.34, .84), (.42, .9), (.3, .98), (.46, 1.04), (.9, 1.08), (1.2, 1.2), (1.3, 1.36), (1.36, 1.44), (1.36, 1.5), (1.2, 1.5), (1.12, 1.38), (.6, 1.3)]
    P.add(lathe(bowl[:5], 24), BRASS_D); P.add(lathe(bowl[4:7], 48, 16, .05, cap=False), BRASS); P.add(lathe(bowl[6:], 32, cap=False), BRASS_L)
    P.add(lathe([(.01, 1.36), (1.13, 1.38)], 20), CHAR)
    for k in range(28): P.add(ico(.035, 0), BRASS_L, RZ(k / 28 * TAU) @ T(1.36, 0, 1.47))
    for k in range(4):                                                                         # 짐승 발 + 휘어 오르는 팔
        M = RZ(k * TAU / 4 + TAU / 8)
        P.add(tube(catmull(V((.95, 0, 1.2), (1.3, 0, 1.12), (1.36, 0, .98), (1.2, 0, .92)), 4), .1, 7, lambda t: 1.15 - .35 * t), BRASS, M)
        P.add(sphere(.13, 8, 5), BRASS_L, M @ T(1.28, 0, .97) @ Matrix.Diagonal((1.2, 1, .7, 1)))
        P.add(tube(catmull(V((1.3, 0, 1.46), (1.56, 0, 1.75), (1.5, 0, 2.1), (1.16, 0, 2.36), (1.02, 0, 2.6)), 5), .055, 6, lambda t: 1.2 - .5 * t), BRASS, M)
        P.add(tube(catmull(V((1.5, 0, 2.1), (1.7, 0, 2.2), (1.74, 0, 2.38), (1.6, 0, 2.42), (1.6, 0, 2.3)), 4), .032, 5), BRASS_L, M)
        P.add(lathe([(.03, 0), (.1, .05), (.12, .12), (.07, .12)], 8), BRASS_L, M @ T(1.02, 0, 2.55))
        P.add(ico(.1, 0), CRYST, M @ T(1.02, 0, 2.79) @ Matrix.Diagonal((.8, .8, 1.5, 1)))
    for i in range(44):                                                                        # 숯
        a, r = RN.random() * TAU, 1.0 * math.sqrt(RN.random()); m = (CHAR, CHAR, CHAR, EMBER, EMBER_V)[i % 5]
        P.add(ico(RN.uniform(.09, .17), 0), m, T(math.cos(a) * r, math.sin(a) * r, 1.42 + (1 - r) * .12) @ RZ(a) @ R('X', RN.random() * 3))
    P.done()

def rail():
    """난간 1m(x 가운데)"""
    P = Piece("rail"); P.box(WOOD_L, 0, 0, 0, 1, .1, .07); P.box(WOOD_L, 0, 0, .66, 1, .13, .05); P.box(BRASS, 0, 0, .71, 1, .07, .025)
    for i in range(4): P.add(lathe([(.034, .07), (.02, .16), (.047, .3), (.022, .46), (.034, .56), (.026, .66)], 6, cap=False), WOOD, T(-.375 + i * .25, 0, 0), 60)
    P.done()
def post():
    P = Piece("post"); P.box(WOOD, 0, 0, 0, .15, .15, .78); P.box(WOOD_L, 0, 0, 0, .19, .19, .1); P.box(WOOD_L, 0, 0, .78, .19, .19, .05); P.add(ico(.075, 1), BRASS_L, T(0, 0, .89)); P.done()
def corbel():
    """복도 받침(위 끝 z=0, 앞으로 0.75)"""
    P = Piece("corbel"); P.box(WOOD_L, 0, -.36, -.1, .13, .76, .1)
    P.add(tube(catmull(V((0, -.68, -.12), (0, -.6, -.36), (0, -.28, -.42), (0, -.06, -.8)), 5), .055, 5, lambda t: 1 - .2 * t), WOOD_L); P.add(sphere(.075, 7, 5), BRASS, T(0, -.66, -.16)); P.done()
def ladder():
    """사다리: 밑 z=0, 위 3.5, 살짝 기댐은 놓을 때"""
    P = Piece("ladder")
    for x in (-.24, .24):
        P.box(WOOD_L, x, 0, .1, .07, .09, 3.55); P.add(cyl(.09, .09, .05, 10), BRASS, T(x - .025, 0, .09) @ R('Y', TAU / 4)); P.add(tube(V((x, 0, 3.6), (x, .12, 3.72), (x, .3, 3.7)), .025, 5), BRASS)
    for i in range(10): P.box(WOOD, 0, 0, .38 + i * .33, .46, .11, .035)
    P.done()
def globe():
    P = Piece("globe")
    for k in range(3):
        a = k / 3 * TAU + .5; P.add(tube(catmull(V((math.cos(a) * .3, math.sin(a) * .3, .02), (math.cos(a) * .2, math.sin(a) * .2, .12), (0, 0, .2)), 3), .035, 5), WOOD_L)
    P.add(lathe([(.05, .18), (.03, .3), (.07, .38), (.03, .46), (.05, .5)], 8), BRASS); P.add(sphere(.36, 16, 10), SEA, T(0, 0, .92))
    for a, e, r in ((.3, .4, .2), (1.6, .2, .17), (2.4, -.3, .2), (3.6, .5, .19), (4.6, -.1, .22), (5.5, .1, .15)):
        P.add(ico(r, 1), LAND, T(0, 0, .92) @ RZ(a) @ R('Y', -e) @ T(.29, 0, 0) @ Matrix.Diagonal((.42, 1, .8, 1)))
    P.add(ring(.44, .02, 28, 4), BRASS_L, T(0, 0, .92) @ R('X', TAU / 4 - .4)); P.add(ring(.47, .035, 28, 4), WOOD_L, T(0, 0, .9)); P.done()
def candle():
    P = Piece("candle"); P.add(lathe([(.09, 0), (.1, .02), (.03, .04), (.025, .1), (.06, .12), (.05, .13)], 8), BRASS); P.add(cyl(.035, .032, .17, 7), WAX, T(0, 0, .12)); P.add(ico(.03, 0), FLAME, T(0, 0, .34) @ Matrix.Diagonal((.8, .8, 1.9, 1))); P.done()
def scrolls():
    P = Piece("scrolls")
    for x, z, a in ((-.11, .06, .1), (.02, .06, -.06), (.14, .06, .05), (-.05, .165, -.04), (.08, .165, .08)):
        P.add(cyl(.055, .055, .36, 7), PAPER, T(x, .18, z) @ RZ(a) @ R('X', TAU / 4)); P.add(cyl(.024, .024, .4, 5), WOOD_L, T(x, .2, z) @ RZ(a) @ R('X', TAU / 4)); P.add(cyl(.059, .059, .05, 7), RED, T(x, .02, z) @ RZ(a) @ R('X', TAU / 4))
    P.done()
def frame():
    P = Piece("frame"); M = R('X', -.16)
    P.add(mcube(.34, .035, .44), BRASS, M @ T(0, 0, .23)); P.add(mcube(.27, .04, .36), BLUE, M @ T(0, -.005, .23)); P.add(sphere(.05, 7, 5), WAX, M @ T(.05, -.02, .3) @ Matrix.Diagonal((1, .3, 1, 1)))
    P.add(cyl(.12, 0, .16, 3), GREEN, M @ T(-.02, -.024, .06) @ Matrix.Diagonal((1, .05, 1, 1))); P.done()
def openbook():
    P = Piece("openbook"); P.box(RED, 0, 0, 0, .5, .36, .018)
    for s in (-1, 1):
        b = bmesh.new(); g = [[b.verts.new((s * (.01 + .23 * i / 4), y, .02 + .05 * math.sin(min(1, i / 4 * 1.4 + .25) * math.pi) * (1 if i < 4 else .3))) for y in (-.165, .165)] for i in range(5)]
        for i in range(4): b.faces.new((g[i][0], g[i + 1][0], g[i + 1][1], g[i][1]))
        P.add(b, PAPER)
        for j in range(4): P.box(INK, s * .125, -.1 + j * .065, .073, .15, .012, .002, R('Y', s * .12))
    P.done()
def papers():
    P = Piece("papers")
    for i in range(6):
        P.box(PAPER, RN.uniform(-.45, .45), RN.uniform(-.35, .35), .004 + i * .004, .24, .32, .004, RZ(RN.random() * 3))
    P.done()
def tea():
    P = Piece("tea"); P.add(lathe([(.05, 0), (.12, .02), (.13, .03), (.04, .02)], 12), CHINA); P.add(lathe([(.04, .02), (.075, .07), (.085, .13), (.075, .13), (.07, .115)], 12), CHINA); P.add(cyl(.07, .07, .004, 10), TEA, T(0, 0, .112))
    P.add(tube(V((.075, 0, .11), (.13, 0, .1), (.12, 0, .06), (.065, 0, .055)), .011, 4), CHINA); P.done()
def cart():
    """책 수레"""
    P = Piece("cart")
    for x in (-.5, .5):
        for y in (-.2, .2): P.box(WOOD_L, x, y, .1, .06, .06, .82); P.add(cyl(.08, .08, .04, 10), BRASS, T(x - .02, y, .08) @ R('Y', TAU / 4))
    for z in (.2, .58): P.box(WOOD, 0, 0, z, 1.0, .46, .04); P.box(WOOD_L, 0, -.22, z + .04, 1.0, .03, .06)
    P.add(tube(V((.5, -.2, .9), (.66, -.2, 1.0), (.66, .2, 1.0), (.5, .2, .9)), .022, 5), BRASS)
    for z in (.24, .62):
        x = -.44
        while x < .4:
            w = RN.uniform(.05, .1); h = RN.uniform(.22, .3); m = RN.choice((RED, BLUE, GREEN, BRASS_D, WOOD_L)); t = R('Y', .0 if x < .26 else -.28)
            P.box(m, x + w / 2, -.02, z, w, .3, h, t); P.box(PAPER, x + w / 2, -.01, z + .012, w * .7, .29, h - .005, t); x += w + .008
    P.done()
def capital():
    """기둥머리 장식(가운데, 밑 z=0, 폭 약 0.95)"""
    P = Piece("capital"); P.add(ring(.3, .035, 14, 4), BRASS, T(0, 0, .02)); P.add(lathe([(.27, 0), (.31, .2), (.44, .38), (.44, .42)], 12), STONE_L)
    for k in range(8): P.add(tube(catmull(V((.29, 0, .04), (.36, 0, .22), (.47, 0, .33), (.44, 0, .25)), 3), .045, 4, lambda t: 1.1 - .5 * t), STONE_L, RZ(k / 8 * TAU))
    P.box(STONE_L, 0, 0, .42, .96, .96, .1); P.done()
def sconce():
    """벽등(뒤 y=0 에 붙음)"""
    P = Piece("sconce"); P.box(BRASS_D, 0, -.02, -.16, .12, .04, .32); P.add(tube(catmull(V((0, -.03, -.05), (0, -.18, -.12), (0, -.27, -.02), (0, -.27, .06)), 4), .022, 5), BRASS)
    P.add(lathe([(.03, 0), (.1, .04), (.12, .08), (.09, .08)], 9), BRASS_L, T(0, -.27, .05)); P.add(cyl(.04, .038, .13, 7), WAX, T(0, -.27, .1)); P.add(ico(.045, 0), FLAME, T(0, -.27, .29) @ Matrix.Diagonal((.8, .8, 1.8, 1))); P.done()
def crest():
    """책장 머리 장식(폭 2, 밑 z=0): 물결 박공 + 책 문장"""
    P = Piece("crest"); P.add(tube(catmull(V((-.95, 0, .03), (-.55, 0, .08), (-.3, 0, .26), (0, 0, .34), (.3, 0, .26), (.55, 0, .08), (.95, 0, .03)), 4), .05, 5), WOOD_L)
    P.add(cyl(.16, .16, .06, 12), BRASS, T(0, .03, .17) @ R('X', TAU / 4)); P.add(ico(.08, 0), BRASS_L, T(0, -.04, .17)); P.done()

for f in (furnace, rail, post, corbel, ladder, globe, candle, scrolls, frame, openbook, papers, tea, cart, capital, sconce, crest): f()
bpy.ops.export_scene.gltf(filepath=out_path(), export_format='GLB', export_yup=True, export_apply=False, export_animations=False)
