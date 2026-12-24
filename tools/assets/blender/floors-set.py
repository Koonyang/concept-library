# 전투 층 무대 부품(2026-12-24 리뉴얼). 실행: npm run assets:floors — 짓는 규칙·재질은 setkit.py
# 돌(S)·나무(W) 색은 무대가 층 색으로 다시 물들인다(hall-models.js tint). 나머지는 여기 색 그대로.
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from setkit import *

IRON = mat("M_iron", "#4a4a54"); STEEL = mat("M_steel", "#8a8c98"); COPPER = mat("M_copper", "#b8683c")
VELVET = mat("C_velvet", "#7a1a28"); GLASS = mat("P_glass", "#a9d2ee"); SAND = mat("P_sand", "#dcb878"); FACE = mat("P_face", "#e6e2d6"); BLACK = mat("P_black", "#1a1820")
LEAF = mat("P_leaf", "#3f8a42"); LEAF_L = mat("P_leafl", "#6cb052"); LEAF_D = mat("P_leafd", "#28603a"); POT = mat("P_pot", "#a85c3c"); POT_D = mat("P_potd", "#7c4030"); PINK = mat("P_pink", "#e08aa0"); CREAM = mat("P_cream", "#f2e2c0"); WATER = mat("G_water", "#8fd8dc")
GREENL = mat("G_green", "#8ff0b0"); BLUEL = mat("G_blue", "#a9c8ff")
D = Matrix.Diagonal

def leaf(L, w, bend, seg=5, fold=.12):
    """잎 하나: 뿌리 원점, 앞(-y)으로 뻗다 처짐. 가운데 골이 접힘"""
    b = bmesh.new(); rows = []
    for i in range(seg + 1):
        t = i / seg; q = w * math.sin(min(1, t * 1.05 + .06) * math.pi) ** .8 if t < 1 else .002
        y, z = -L * math.sin(bend * t) / max(bend, .01), L * (t * .75 - bend * .5 * t * t); rows.append([b.verts.new((-q, y, z + fold * q * 2)), b.verts.new((0, y, z)), b.verts.new((q, y, z + fold * q * 2))])
    for i in range(seg):
        for k in range(2): b.faces.new((rows[i][k], rows[i][k + 1], rows[i + 1][k + 1], rows[i + 1][k]))
    d = b.copy(); bmesh.ops.reverse_faces(d, faces=d.faces)      # 뒷면
    vm = {v: b.verts.new(v.co - Vector((0, 0, .004))) for v in d.verts}
    for f in d.faces: b.faces.new([vm[v] for v in f.verts])
    d.free(); return b
def addleaf(P, m, b, M):                                              # 두 겹이라 법선을 다시 세지 않는다
    b.transform(M); i = P.mats.index(m) if m in P.mats else (P.mats.append(m) or len(P.mats) - 1); vm = {v: P.bm.verts.new(v.co) for v in b.verts}
    for f in b.faces: nf = P.bm.faces.new([vm[v] for v in f.verts]); nf.material_index = i; nf.smooth = False
    b.free()

# ---------- 법정 ----------
def justice():
    """정의의 여신상: 받침 0.9 + 몸 1.9. 눈가리개, 오른손 저울, 왼손 칼"""
    P = Piece("justice"); P.box(STONE_D, 0, 0, 0, .95, .95, .14); P.box(STONE, 0, 0, .14, .8, .8, .62, bev=.03); P.box(STONE_L, 0, 0, .76, .92, .92, .1); P.box(BRASS, 0, -.41, .34, .44, .03, .2)
    P.add(lathe([(.33, .86), (.31, 1.0), (.24, 1.4), (.19, 1.72), (.17, 1.82), (.21, 2.0), (.24, 2.16), (.15, 2.3), (.07, 2.34), (.065, 2.44)], 32, 8, .2), STONE_L, ang=60)
    P.add(tube(catmull(V((-.22, -.05, 2.2), (0, -.21, 2.0), (.2, -.16, 1.78), (.26, -.02, 1.5)), 4), .05, 5), STONE_L)          # 흘러내린 천
    P.add(sphere(.135, 12, 9), STONE_L, T(0, -.01, 2.56) @ D((.92, 1, 1.12, 1))); P.add(sphere(.11, 8, 6), STONE_L, T(0, .1, 2.62)); P.add(ring(.133, .022, 14, 4), VELVET, T(0, -.01, 2.58))
    P.add(tube(catmull(V((-.2, 0, 2.2), (-.4, -.05, 2.12), (-.52, -.12, 2.36), (-.52, -.14, 2.58)), 3), .055, 6, lambda t: 1.15 - .4 * t), STONE_L)
    P.box(BRASS, -.52, -.14, 2.6, .66, .03, .03); P.add(ico(.04, 0), BRASS_L, T(-.52, -.14, 2.68))
    for s in (-1, 1):
        x = -.52 + s * .31; P.box(BRASS_D, x, -.14, 2.26, .012, .012, .35); P.add(lathe([(.02, 0), (.1, .03), (.13, .08), (.115, .08)], 10), BRASS_L, T(x, -.14, 2.19))
    P.add(tube(catmull(V((.2, 0, 2.2), (.34, -.04, 1.98), (.35, -.2, 1.84)), 3), .055, 6, lambda t: 1.15 - .4 * t), STONE_L)
    P.box(STEEL, .35, -.24, .95, .07, .02, .85); P.box(BRASS, .35, -.24, 1.8, .24, .05, .045); P.box(BRASS_D, .35, -.24, 1.84, .04, .04, .16); P.add(ico(.04, 0), BRASS_L, T(.35, -.24, 2.03)); P.done()
def judgechair():
    """판사 의자(가운데 등받이만 보임): 밑 z=0, 높이 2.3"""
    P = Piece("judgechair"); P.box(WOOD, 0, .06, 0, 1.06, .16, 2.0); P.box(VELVET, 0, -.03, .5, .78, .1, 1.3, bev=.03)
    for x in (-.52, .52): P.add(lathe([(.075, 0), (.05, .3), (.08, .5), (.05, .8), (.055, 1.7), (.09, 1.9), (.05, 2.0)], 7, cap=False), WOOD_L, T(x, 0, 0), 60); P.add(ico(.09, 1), BRASS_L, T(x, 0, 2.08))
    P.add(tube(catmull(V((-.5, 0, 1.96), (-.32, 0, 2.06), (-.16, 0, 2.26), (0, 0, 2.32), (.16, 0, 2.26), (.32, 0, 2.06), (.5, 0, 1.96)), 3), .055, 5), WOOD_L); P.add(cyl(.15, .15, .06, 12), BRASS, T(0, 0, 2.08) @ R('X', TAU / 4))
    for i in range(5):
        for z in (.6, 1.7): P.add(ico(.022, 0), BRASS_L, T(-.32 + i * .16, -.085, z))
    P.done()
def gavel():
    P = Piece("gavel"); P.add(cyl(.17, .15, .05, 14), WOOD, Matrix()); P.add(lathe([(.075, -.15), (.085, -.11), (.06, -.08), (.075, 0), (.06, .08), (.085, .11), (.075, .15)], 10), WOOD_L, T(0, 0, .13) @ R('Y', TAU / 4)); P.add(tube(V((0, 0, .13), (.05, -.42, .1)), .022, 6), WOOD_L); P.add(ring(.065, .012, 12, 4), BRASS_L, T(0, 0, .13) @ R('Y', TAU / 4)); P.done()

# ---------- 문서고 ----------
def cardcab():
    """카드 목록장: 폭 1.5, 높이 1.35. 작은 서랍 5×4"""
    P = Piece("cardcab"); P.box(WOOD, 0, 0, .16, 1.46, .5, 1.1); P.box(WOOD_L, 0, 0, 1.26, 1.58, .6, .07); P.box(WOOD_L, 0, 0, .1, 1.54, .56, .08)
    for x in (-.64, .64):
        for y in (-.18, .18): P.add(cyl(.03, .05, .12, 6), WOOD_L, T(x, y, 0))
    for r in range(4):
        for c in range(5):
            x, z, o = -.56 + c * .28, .22 + r * .255, .16 if (r, c) in ((2, 1), (1, 3)) else 0
            P.box(WOOD_L, x, -.255 - o / 2, z, .25, .03 + o, .225); P.box(PAPER, x, -.275 - o, z + .12, .13, .008, .06); P.add(ico(.018, 0), BRASS_L, T(x, -.285 - o, z + .065))
            if o: P.box(PAPER, x, -.25 - o / 2, z + .03, .2, o * .8, .235)
    P.done()
def bookpile():
    """바닥에 쌓은 책 두 더미"""
    P = Piece("bookpile")
    for cx, cy, n in ((-.2, 0, 6), (.32, -.1, 3)):
        z = 0
        for i in range(n):
            h, w, d = RN.uniform(.06, .1), RN.uniform(.34, .44), RN.uniform(.26, .32); M = T(cx + RN.uniform(-.03, .03), cy, z + h / 2) @ RZ(RN.uniform(-.5, .5)); c = RN.choice((RED, BLUE, GREEN, BRASS_D, WOOD_L))
            P.add(mcube(w, d, h * .72), PAPER, M @ T(.012, 0, 0)); P.add(mcube(w + .02, d + .02, .012), c, M @ T(0, 0, h / 2 - .006)); P.add(mcube(w + .02, d + .02, .012), c, M @ T(0, 0, -h / 2 + .006)); P.add(mcube(.014, d + .02, h), c, M @ T(-w / 2 - .005, 0, 0)); z += h
    P.done()
def readdesk():
    """열람 책상: 폭 1.5, 높이 0.78. 펼친 장부·놋쇠 등"""
    P = Piece("readdesk"); P.box(WOOD_L, 0, 0, .72, 1.5, .8, .07, bev=.012); P.box(WOOD, 0, 0, .58, 1.34, .66, .14)
    for x in (-.62, .62):
        for y in (-.28, .28): P.add(lathe([(.055, 0), (.035, .06), (.06, .2), (.035, .34), (.055, .5), (.055, .58)], 7), WOOD_L, T(x, y, 0), 60)
    P.add(lathe([(.11, .79), (.12, .81), (.03, .84), (.022, 1.1)], 10), BRASS, T(-.48, .16, 0)); P.add(lathe([(.17, 1.05), (.15, 1.13), (.06, 1.2), (.01, 1.21)], 10, cap=False), GREEN, T(-.48, .16, 0)); P.add(ico(.06, 1), FLAME, T(-.48, .16, 1.06))
    P.box(RED, .1, -.04, .79, .52, .36, .02, RZ(.12)); P.box(PAPER, -.02, -.055, .81, .23, .32, .03, RZ(.12) @ R('Y', -.08)); P.box(PAPER, .22, -.025, .81, .23, .32, .03, RZ(.12) @ R('Y', .08))
    for i in range(3): P.box((BLUE, RED, GREEN)[i], .55, .14, .79 + i * .06, .3, .22, .055, RZ(i * .3))
    P.done()

# ---------- 시계 ----------
def hourglass():
    """모래시계: 높이 1"""
    P = Piece("hourglass")
    for z in (0, .94): P.add(cyl(.27, .27, .06, 10), WOOD_L, T(0, 0, z)); P.add(ring(.27, .016, 16, 4), BRASS_L, T(0, 0, z + .03))
    P.add(lathe([(.17, .06), (.2, .16), (.17, .32), (.035, .5), (.17, .68), (.2, .84), (.17, .94)], 12, cap=False), GLASS); P.add(lathe([(.19, .062), (.205, .13), (.1, .24), (.01, .3)], 12), SAND); P.add(lathe([(.045, .52), (.182, .69), (.19, .74)], 12), SAND)
    for k in range(4): P.add(lathe([(.02, .06), (.032, .3), (.018, .5), (.032, .7), (.02, .94)], 5, cap=False), BRASS, RZ(k * TAU / 4 + .78) @ T(.235, 0, 0), 60)
    P.done()
def grandclock():
    """괘종시계: 폭 0.8, 높이 2.7"""
    P = Piece("grandclock"); P.box(WOOD_L, 0, 0, 0, .84, .5, .14); P.box(WOOD, 0, 0, .14, .74, .42, .5); P.box(WOOD, 0, .06, .64, .56, .3, 1.1); P.box(WOOD_L, 0, 0, .62, .8, .46, .05); P.box(BLACK, 0, -.092, .72, .38, .01, .92)
    for x in (-.24, .24): P.box(WOOD_L, x, -.09, .64, .07, .06, 1.1)
    P.box(WOOD_L, 0, 0, 1.72, .84, .46, .06); P.box(WOOD, 0, 0, 1.78, .74, .4, .66); P.add(cyl(.29, .29, .02, 24), FACE, T(0, -.2, 2.1) @ R('X', TAU / 4)); P.add(ring(.29, .025, 24, 4), BRASS_L, T(0, -.215, 2.1) @ R('X', TAU / 4))
    for i in range(12): P.add(mcube(.018, .01, .05), BLACK, T(0, -.225, 2.1) @ R('Y', i / 12 * TAU) @ T(0, 0, .23))
    for a, L in ((-.9, .14), (.5, .2)): P.add(mcube(.02, .01, L), BLACK, T(0, -.235, 2.1) @ R('Y', a) @ T(0, 0, L / 2))
    P.add(tube(catmull(V((-.42, -.1, 2.46), (-.2, -.1, 2.52), (0, -.1, 2.7), (.2, -.1, 2.52), (.42, -.1, 2.46)), 4), .045, 5), WOOD_L); P.box(WOOD_L, 0, 0, 2.42, .84, .46, .05); P.add(ico(.06, 1), BRASS_L, T(0, -.1, 2.78))
    P.box(BRASS, 0, -.105, .98, .018, .01, .64); P.add(cyl(.11, .11, .02, 16), BRASS_L, T(0, -.1, .96) @ R('X', TAU / 4))
    for x in (-.1, .1): P.add(cyl(.03, .03, .26, 7), BRASS, T(x, -.11, 1.22 + x))
    P.done()
def clockcrown():
    """큰 시계 둘레 장식(가운데 원점, 반지름 1.8 시계판용): 돌 소용돌이 + 해·달 메달"""
    P = Piece("clockcrown")
    for s in (-1, 1):
        for a0, sg in ((.62, 1), (-.62, -1)):
            c = [(s * (2.06 + .1 * math.sin(t * math.pi)) * math.cos(a0 * (1 - t * .92)), 0, (2.06 + .1 * math.sin(t * math.pi)) * math.sin(a0 * (1 - t * .92))) for t in [i / 8 for i in range(9)]]
            P.add(tube(V(*c), .1, 6, lambda t: .5 + .7 * math.sin(t * math.pi * .8 + .2)), STONE_L); P.add(sphere(.13, 8, 6), BRASS, T(*c[0]))
        P.add(cyl(.2, .2, .12, 12), BRASS, T(s * 2.12, .02, 0) @ R('X', TAU / 4)); P.add(ico(.1, 0), BLUEL, T(s * 2.12, -.1, 0))
    P.add(cyl(.34, .34, .14, 20), BRASS, T(0, .04, 2.06) @ R('X', TAU / 4)); P.add(sphere(.22, 14, 8), FACE, T(0, -.08, 2.06) @ D((1, .4, 1, 1))); P.add(sphere(.2, 14, 8), BLUE, T(.09, -.11, 2.11) @ D((1, .4, 1, 1)))
    for i in range(12): P.add(cyl(.05, 0, .16, 4), BRASS_L, T(0, .02, 2.06) @ R('Y', i / 12 * TAU) @ T(0, 0, .34))
    P.done()

# ---------- 천문 ----------
def telescope():
    """놋쇠 망원경 + 삼각대. 경통은 -y(뒤로 놓을 때 돌림) 위로 향함"""
    P = Piece("telescope")
    for k in range(3): a = k / 3 * TAU + .5; P.add(tube(V((0, 0, 1.3), (math.cos(a) * .3, math.sin(a) * .3, .62), (math.cos(a) * .56, math.sin(a) * .56, 0)), .04, 5), WOOD_L); P.add(ico(.05, 0), BRASS, T(math.cos(a) * .56, math.sin(a) * .56, .04)); P.box(BRASS, math.cos(a) * .15, math.sin(a) * .15, .6, .3, .025, .025, RZ(a))
    P.add(lathe([(.1, 1.26), (.13, 1.3), (.07, 1.38), (.07, 1.5)], 10), BRASS); P.add(sphere(.12, 10, 6), BRASS_L, T(0, 0, 1.55)); M = T(0, 0, 1.62) @ R('X', .95)
    P.add(lathe([(.1, -.75), (.1, -.1), (.13, -.06), (.13, .0), (.15, .04), (.15, 1.0), (.19, 1.04), (.19, 1.2), (.16, 1.2)], 14), BRASS, M); P.add(cyl(.16, .16, .01, 14), GLASS, M @ T(0, 0, 1.17)); P.add(lathe([(.05, -1.0), (.07, -.98), (.05, -.9), (.05, -.74)], 10), BRASS_D, M)
    for z in (-.4, .3, .7): P.add(ring(.15 if z > 0 else .1, .018, 14, 4), BRASS_L, M @ T(0, 0, z))
    P.add(cyl(.035, .035, .5, 7), BRASS_D, M @ T(0, .2, .1)); P.done()
def starstand():
    """탁상 태양계 모형 + 받침 기둥(높이 1.35)"""
    P = Piece("starstand"); P.add(lathe([(.3, 0), (.32, .06), (.2, .12), (.1, .2), (.08, .7), (.12, .76), (.34, .82), (.36, .88), (.3, .88)], 12), STONE_L); P.add(cyl(.025, .025, .32, 6), BRASS, T(0, 0, .88)); P.add(sphere(.1, 10, 7), FLAME, T(0, 0, 1.26))
    for r, a, q, m in ((.24, .4, .04, BLUEL), (.36, 2.3, .055, EMBER), (.48, 4.4, .045, GREENL)): P.add(ring(r, .008, 28, 4), BRASS_L, T(0, 0, 1.2)); P.add(sphere(q, 8, 6), m, T(math.cos(a) * r, math.sin(a) * r, 1.22))
    P.done()

# ---------- 지하 ----------
def monk():
    """두건 쓴 돌 수도사(등불을 듦): 높이 2.5"""
    P = Piece("monk"); P.box(STONE_D, 0, 0, 0, .95, .9, .3, bev=.03)
    P.add(lathe([(.4, .3), (.37, .5), (.29, 1.1), (.28, 1.5), (.33, 1.75), (.24, 1.92), (.12, 1.98)], 28, 7, .16), STONE, ang=60)
    b = sphere(.25, 14, 10)
    for v in b.verts:
        if v.co.y < -.12: v.co.y = -.12 + (v.co.y + .12) * .2
        if v.co.z > 0: v.co.y += v.co.z * .25
    P.add(b, STONE, T(0, -.03, 2.1) @ D((1, 1.05, 1.15, 1))); P.add(sphere(.17, 10, 8), BLACK, T(0, -.1, 2.08) @ D((1, .5, 1.15, 1)))
    for s in (-1, 1): P.add(tube(catmull(V((s * .28, 0, 1.75), (s * .36, -.12, 1.45), (s * .14, -.36, 1.38)), 4), .1, 7, lambda t: 1 + .25 * t), STONE)
    P.box(IRON, 0, -.44, 1.3, .03, .03, .12); P.add(lathe([(.12, 1.26), (.04, 1.32)], 6), IRON, T(0, -.44, 0)); P.add(cyl(.085, .085, .24, 6), GREENL, T(0, -.44, 1.0)); P.add(cyl(.12, .12, .03, 6), IRON, T(0, -.44, .97)); P.done()
def candelabra():
    """쇠 촛대(바닥): 높이 1.7, 초 다섯"""
    P = Piece("candelabra")
    for k in range(3): P.add(tube(catmull(V((0, 0, .3), (math.cos(k * TAU / 3) * .16, math.sin(k * TAU / 3) * .16, .2), (math.cos(k * TAU / 3) * .28, math.sin(k * TAU / 3) * .28, 0)), 3), .026, 5), IRON)
    P.add(lathe([(.03, .25), (.03, .7), (.06, .76), (.03, .82), (.03, 1.35)], 6), IRON)
    for i, x in enumerate((-.42, -.22, 0, .22, .42)):
        z = 1.4 + (.12 if i == 2 else .05 if i in (1, 3) else 0)
        if x: P.add(tube(catmull(V((0, 0, 1.0), (x * .8, 0, 1.02), (x, 0, z)), 4), .018, 4), IRON)
        P.add(lathe([(.02, 0), (.07, .02), (.08, .05), (.06, .05)], 7), IRON, T(x, 0, z)); h = (.2, .13, .24, .17, .1)[i]; P.add(cyl(.036, .032, h, 6), WAX, T(x, 0, z + .04)); P.add(ico(.03, 0), FLAME, T(x, 0, z + h + .09) @ D((.8, .8, 1.9, 1)))
        P.add(ico(.03, 0), WAX, T(x + .035, -.02, z + .04) @ D((.7, .7, 1.6, 1)))
    P.done()
def biglock():
    """큰 자물쇠(가운데 원점, 폭 0.9)"""
    P = Piece("biglock"); P.add(bevel_all(mcube(.8, .2, .66), .06, 2), BRASS_D, T(0, 0, -.14)); P.add(bevel_all(mcube(.66, .06, .52), .04, 1), BRASS, T(0, -.1, -.14)); P.add(tube(catmull(V((-.26, 0, .15), (-.26, 0, .4), (0, 0, .62), (.26, 0, .4), (.26, 0, .15)), 5), .065, 7), STEEL)
    P.add(cyl(.1, .1, .03, 12), BLACK, T(0, -.12, -.08) @ R('X', TAU / 4)); P.add(mcube(.08, .03, .2), GREENL, T(0, -.14, -.18)); P.add(cyl(.06, .06, .04, 10), GREENL, T(0, -.12, -.08) @ R('X', TAU / 4))
    for x in (-.28, .28):
        for z in (-.36, .08): P.add(ico(.035, 0), BRASS_L, T(x, -.13, z))
    P.done()
def rubble():
    P = Piece("rubble")
    for x, y, r in ((0, 0, .3), (.42, -.1, .2), (-.36, -.14, .17), (.12, -.38, .13), (.62, .12, .11), (-.1, .3, .22)):
        b = ico(r, 1)
        for v in b.verts: v.co *= RN.uniform(.82, 1.12)
        P.add(b, STONE if r > .15 else STONE_L, T(x, y, r * .5) @ RZ(RN.random() * 6) @ D((1.1, .9, .75, 1)), 12)
    P.done()

# ---------- 온실 ----------
def potbase(P, r, h, m=None):
    P.add(lathe([(r * .66, 0), (r * .7, .03), (r * .92, h * .78), (r * 1.06, h * .8), (r * 1.06, h), (r * .9, h), (r * .86, h * .88)], 12, cap=False), m or POT); P.add(cyl(r * .88, r * .88, .02, 10), POT_D, T(0, 0, h * .86))
def palm():
    """큰 화분 야자: 높이 약 2.6"""
    P = Piece("palm"); potbase(P, .42, .55)
    P.add(tube(catmull(V((0, 0, .45), (.05, 0, .9), (-.03, .03, 1.35), (.02, 0, 1.75)), 4), .075, 7, lambda t: 1.2 - .45 * t + .08 * math.sin(t * 40)), WOOD_L)
    for i in range(13):
        a, up = i * 2.4, i / 13; addleaf(P, (LEAF, LEAF_L, LEAF_D)[i % 3], leaf(1.0 + .15 * (i % 3), .15, 1.9 - up * 1.1, 6), T(.02, 0, 1.74) @ RZ(a) @ R('X', .5 - up * .7))
    P.done()
def monstera():
    P = Piece("monstera"); potbase(P, .3, .4, CHINA)
    for i in range(9):
        a, h = i * 2.4, .45 + .07 * (i % 5); top = Vector((math.sin(a) * .22, -math.cos(a) * .22, .36 + h)); P.add(tube(catmull([Vector((0, 0, .34)), top * .6 + Vector((0, 0, .2)), top], 2), .014, 4), LEAF_D); addleaf(P, (LEAF, LEAF_D, LEAF_L)[i % 3], leaf(.44, .19, 1.5, 4, .2), T(*top) @ RZ(a) @ R('X', .75))
    P.done()
def fern():
    """매달린 화분(위 끝 z=0 에서 내려옴) — 늘어진 잎"""
    P = Piece("fern"); P.add(lathe([(.02, -.98), (.17, -.92), (.27, -.74), (.29, -.7), (.24, -.7)], 12), BRASS_D)
    for k in range(3): P.add(tube(V((math.cos(k * TAU / 3) * .27, math.sin(k * TAU / 3) * .27, -.7), (0, 0, 0)), .008, 3), BRASS)
    for i in range(16): addleaf(P, (LEAF, LEAF_L)[i % 2], leaf(.6 + .12 * (i % 3), .06, 2.5, 6), T(0, 0, -.74) @ RZ(i * 2.4) @ T(0, -.12, 0) @ R('X', .1 + .5 * (i % 2)))
    P.done()
def roses():
    """길쭉한 화단: 폭 1.4. 꽃 덤불"""
    P = Piece("roses"); P.box(POT, 0, 0, 0, 1.4, .42, .3, bev=.02); P.box(POT_D, 0, 0, .28, 1.3, .34, .04); P.box(POT, 0, 0, .26, 1.46, .48, .06)
    for i in range(9):
        x = -.56 + i * .14; b = ico(.17, 1)
        for v in b.verts: v.co *= RN.uniform(.8, 1.15)
        P.add(b, (LEAF, LEAF_D, LEAF_L)[i % 3], T(x, RN.uniform(-.08, .08), .42 + .08 * (i % 2)), 8)
    for i in range(13): P.add(lathe([(.01, 0), (.055, .03), (.05, .07), (.015, .075)], 6), (PINK, CREAM, PINK, VELVET)[i % 4], T(RN.uniform(-.6, .6), -.12 + RN.uniform(-.06, .1), .52 + RN.uniform(-.02, .14)) @ R('X', RN.uniform(.2, .9)))
    P.done()
def fountain():
    """작은 두 단 분수: 폭 1.9, 높이 1.55"""
    P = Piece("fountain"); P.add(lathe([(.92, 0), (.95, .08), (.86, .14), (.86, .34), (.95, .4), (.95, .46), (.82, .46), (.8, .36)], 12, cap=False), STONE_L); P.add(cyl(.82, .82, .01, 12), WATER, T(0, 0, .38))
    P.add(lathe([(.2, .3), (.12, .44), (.1, .7), (.16, .8), (.42, .92), (.48, 1.0), (.4, 1.0), (.36, .96)], 14, cap=False), STONE_L); P.add(cyl(.4, .4, .01, 12), WATER, T(0, 0, .975)); P.add(lathe([(.08, .95), (.06, 1.2), (.12, 1.28), (.05, 1.36), (.02, 1.5)], 8), STONE_L)
    for k in range(8): P.add(tube(catmull([RZ(k * TAU / 8) @ q for q in V((.05, 0, 1.46), (.2, 0, 1.52), (.3, 0, 1.3), (.33, 0, .98))], 2), .011, 3), WATER)
    for k in range(6): P.add(tube(V(*[(RZ(k * TAU / 6 + .3) @ Vector(q)) for q in ((.47, 0, 1.0), (.55, 0, .8), (.6, 0, .39))]), .014, 3), WATER)
    P.done()

# ---------- 공방 ----------
def anvil():
    P = Piece("anvil"); P.add(lathe([(.36, 0), (.38, .04), (.33, .4), (.35, .44)], 9), WOOD_L); P.add(ring(.36, .02, 14, 4), IRON, T(0, 0, .12)); P.add(ring(.345, .02, 14, 4), IRON, T(0, 0, .34)); P.box(IRON, 0, 0, .44, .5, .34, .08, bev=.02); P.box(IRON, 0, 0, .52, .28, .2, .16); P.box(STEEL, .02, 0, .67, .74, .26, .16, bev=.02)
    P.add(cyl(.12, .01, .42, 10), STEEL, T(.38, 0, .76) @ R('Y', TAU / 4)); P.add(tube(V((-.1, -.02, .85), (-.28, -.42, .88)), .022, 5), WOOD_L); P.add(mcube(.1, .22, .1), IRON, T(-.08, .02, .89) @ RZ(1.1)); P.box(EMBER, .16, .02, .835, .3, .05, .03, RZ(.2)); P.done()
def bellows():
    """풀무: 길이 1.3(앞 = 불쪽 -y)"""
    P = Piece("bellows")
    for x in (-.32, .32): P.box(WOOD, x, .1, 0, .08, .08, .55); P.box(WOOD, x, .1, .0, .1, .5, .07)
    for z, s, t in ((.5, 1, 0), (.86, 1, -.22)): P.add(cyl(.42, .42, .05, 14), WOOD_L, T(0, .1, z) @ R('X', t) @ D((.9, 1.2, 1, 1)))
    for i in range(4): P.add(cyl(.39 - .03 * (i % 2), .39 - .03 * ((i + 1) % 2), .085, 14, False), VELVET, T(0, .1, .55 + i * .078) @ R('X', -.05 * i) @ D((.9, 1.2, 1, 1)))
    P.add(tube(V((0, -.35, .56), (0, -.62, .52), (0, -.85, .46)), .07, 8, lambda t: 1.2 - .6 * t), COPPER); P.add(tube(V((0, .55, .95), (0, .95, 1.1)), .03, 6), WOOD_L); P.done()
def bench():
    """작업대: 폭 2.1, 높이 0.92 + 연장판"""
    P = Piece("bench"); P.box(WOOD_L, 0, 0, .82, 2.1, .8, .1, bev=.015); P.box(WOOD, 0, 0, .24, 1.9, .66, .05)
    for x in (-.94, .94):
        for y in (-.3, .3): P.box(WOOD, x, y, 0, .12, .12, .82)
    P.box(WOOD, 0, .4, .92, 2.0, .05, .95)
    for i, (x, h) in enumerate(((-.8, .5), (-.58, .4), (-.38, .55), (.36, .5), (.56, .42), (.78, .55))): P.box(WOOD_L if i % 2 else IRON, x, .35, 1.18, .045, .035, h); P.box(STEEL, x, .34, 1.14 + h, .16 if i % 2 else .08, .05, .1)
    P.add(ring(.17, .03, 16, 5), COPPER, T(0, .34, 1.5) @ R('X', TAU / 4))
    for k in range(10): P.add(mcube(.05, .05, .06), COPPER, T(0, .34, 1.5) @ R('Y', k / 10 * TAU) @ T(0, 0, .21))
    P.box(IRON, .62, -.2, .92, .22, .3, .1); P.box(STEEL, .62, -.32, 1.0, .3, .06, .16); P.box(STEEL, .62, -.16, 1.0, .3, .06, .16); P.add(cyl(.02, .02, .3, 6), STEEL, T(.62, -.5, 1.05) @ R('X', -TAU / 4)); P.box(STEEL, .62, -.5, .95, .02, .02, .2)
    P.box(BLUE, -.35, -.08, .922, .7, .46, .006, RZ(.12)); P.add(cyl(.04, .04, .5, 7), BLUE, T(-.72, -.3, .96) @ R('X', -TAU / 4) @ RZ(.1))
    for i in range(3): P.box(CREAM, -.35, -.18 + i * .1, .93, .46 - i * .1, .012, .002, RZ(.12))
    P.add(lathe([(.09, 0), (.1, .16), (.085, .16)], 8), COPPER, T(.18, .1, .92))
    P.done()
def hearth():
    """화덕 입 둘레(가운데 원점 바닥, 안쪽 폭 1.8·기둥 높이 1.6): 쐐기돌 아치 + 쇠 살대 + 숯"""
    P = Piece("hearth")
    for s in (-1, 1):
        for i in range(5): P.box(STONE_L if i % 2 else STONE, s * (1.08 + .03 * (i % 2)), 0, i * .33, .34 + .06 * (i % 2), .42, .31, bev=.025)
    n = 11
    for i in range(n): a = (i + .5) / n * math.pi; P.add(bevel_all(mcube(.32, .42 if i != n // 2 else .54, .36 if i != n // 2 else .46), .025, 1), STONE_L if i % 2 else STONE, T(math.cos(a) * 1.1, 0, 1.66 + math.sin(a) * 1.1) @ R('Y', TAU / 4 - a))
    P.box(IRON, 0, -.2, .3, 1.8, .06, .07)
    for i in range(9): P.box(IRON, -.8 + i * .2, -.2, .3, .04, .04, .34)
    for i in range(26): P.add(ico(RN.uniform(.08, .15), 0), (CHAR, CHAR, EMBER, CHAR)[i % 4], T(RN.uniform(-.78, .78), RN.uniform(-.1, .12), .34 + RN.random() * .14))
    P.done()

# ---------- 필사실 ----------
def scribe():
    """필사대: 비스듬한 상판, 채색 책, 잉크병, 초. 폭 1.3"""
    P = Piece("scribe"); M = T(0, 0, 1.0) @ R('X', .42)
    for x in (-.52, .52): P.box(WOOD, x, .02, 0, .09, .5, .1); P.add(lathe([(.05, .1), (.035, .25), (.06, .45), (.035, .65), (.05, .95)], 7), WOOD_L, T(x, .02, 0), 60)
    P.box(WOOD, 0, .02, .22, 1.0, .07, .07); P.add(mcube(1.3, .82, .07), WOOD_L, M); P.add(mcube(1.3, .05, .1), WOOD_L, M @ T(0, -.42, .04))
    for s in (-1, 1):
        P.add(mcube(.3, .42, .03), PAPER, M @ T(s * .155, 0, .055) @ R('Y', s * .06))
        for i in range(5): P.add(mcube(.2, .012, .004), INK, M @ T(s * .16 + (.03 if s < 0 and i < 2 else 0), .1 - i * .06, .075) @ R('Y', s * .06))
    P.add(mcube(.09, .1, .005), RED, M @ T(-.24, .11, .078)); P.add(mcube(.05, .06, .006), BRASS_L, M @ T(-.24, .11, .08)); P.add(mcube(.64, .46, .02), RED, M @ T(0, 0, .035))
    P.box(WOOD_L, 0, .44, 1.14, 1.3, .16, .05); P.add(lathe([(.05, 0), (.055, .07), (.025, .09), (.03, .11)], 8), BLUE, T(.46, .44, 1.19)); addleaf(P, CREAM, leaf(.5, .05, .7, 4), T(.46, .44, 1.28) @ RZ(.9))
    P.add(lathe([(.08, 0), (.09, .02), (.03, .04), (.03, .07)], 8), BRASS, T(-.5, .44, 1.19)); P.add(cyl(.036, .033, .2, 7), WAX, T(-.5, .44, 1.25)); P.add(ico(.032, 0), FLAME, T(-.5, .44, 1.51) @ D((.8, .8, 1.9, 1)))
    P.done()
def tracery():
    """뾰족 아치 창틀(밑 z=0, 안쪽 폭 1·높이 1.7 기준 — 놓을 때 늘림): 겹테 + 세로 살 + 세잎 고리"""
    P = Piece("tracery"); w, h = .5, 1.05
    def arc(o, r): 
        q = [(-w - o, 0, 0), (-w - o, 0, h)]; rr = 2 * w + o
        q += [(w - rr * math.cos(t), 0, h + rr * math.sin(t)) for t in [i / 6 * math.acos(w / rr) for i in range(1, 7)]]
        return V(*(q + [(-x, y, z) for x, y, z in q[-2::-1]]))
    P.add(tube(arc(.09, 0), .075, 6), STONE_L); P.add(tube(arc(.01, 0), .035, 5), STONE); P.box(STONE_L, 0, -.03, -.12, 1.4, .3, .12)
    P.box(STONE_L, 0, 0, 0, .045, .06, h + .1)
    for s in (-1, 1): P.add(tube(V(*[(s * .25 - .25 * math.cos(t), 0, h - .05 + .3 * math.sin(t)) for t in [i / 6 * math.pi for i in range(7)]]), .025, 4), STONE_L)
    for k in range(3): a = k / 3 * TAU + TAU / 4; P.add(ring(.1, .022, 12, 4), STONE_L, T(math.cos(a) * .09, 0, h + .43 + math.sin(a) * .09) @ R('X', TAU / 4))
    P.done()
def chandelier():
    """쇠 고리 촛대(위 끝 z=0 에서 1.2 내려옴)"""
    P = Piece("chandelier"); P.add(ring(.62, .035, 24, 5), IRON, T(0, 0, -1.2)); P.add(ring(.3, .02, 16, 4), IRON, T(0, 0, -1.12))
    for k in range(4): P.add(tube(V((math.cos(k * TAU / 4) * .62, math.sin(k * TAU / 4) * .62, -1.2), (0, 0, -.35)), .012, 3), IRON); P.box(IRON, 0, 0, -1.2, 1.24, .03, .03, RZ(k * TAU / 8))
    P.box(IRON, 0, 0, -.36, .02, .02, .36)
    for k in range(8): M = RZ(k * TAU / 8) @ T(.62, 0, -1.17); P.add(lathe([(.03, 0), (.07, .03), (.055, .03)], 7), BRASS, M); P.add(cyl(.035, .032, .16, 6), WAX, M @ T(0, 0, .03)); P.add(ico(.03, 0), FLAME, M @ T(0, 0, .25) @ D((.8, .8, 1.9, 1)))
    P.done()

for f in (justice, judgechair, gavel, cardcab, bookpile, readdesk, hourglass, grandclock, clockcrown, telescope, starstand, monk, candelabra, biglock, rubble, palm, monstera, fern, roses, fountain, anvil, bellows, bench, hearth, scribe, tracery, chandelier): f()
export()
