# 자작 적 「삼키는 금고」(2026-12-25) → assets/models/monsters/safe.glb
# 네모난 철제 금고. 번호판이 코, 문짝이 얼굴 전체라 문이 벌컥 열리면 안쪽 이빨과 금화가 보인다. 짧은 두 다리.
# 뼈: Root > Body > Door > Dial / Coins
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from facekit import *
OUT = out_path(); begin(["Root", "Body", "Door", "Dial"])
ST, ST_D, BRASS, DARK, EYE, PUP, GOLD, TOOTH, LID, RED = (mat("Steel", "#56697a"), mat("SteelDark", "#37454f"), mat("Brass", "#d2a24a"), mat("Inside", "#1c1518"), mat("Eye", "#f7f1df"), mat("Pupil", "#1b1216"), mat("Gold", "#f0bd3c"), mat("Tooth", "#efe6cf"), mat("Lid", "#45576a"), mat("Tongue", "#a83a44"))
Z = 0.2; W, D, H = 0.94, 0.72, 0.98; C = Z + H / 2
for s in (-1, 1): leg(s * 0.25, 0.02, Z + 0.02, 0.1, ST_D, DARK, 0.24, 0.32)
# 몸통: 앞이 뚫린 상자(벽 다섯)
t = 0.09
for sx, sy, sz, x, y, z in ((W, t, H, 0, D / 2 - t / 2, C), (t, D, H, -W / 2 + t / 2, 0, C), (t, D, H, W / 2 - t / 2, 0, C), (W, D, t, 0, 0, Z + t / 2), (W, D, t, 0, 0, Z + H - t / 2)): add(bevel_all(cube(sx, sy, sz), 0.025, 2), ST, T(x, y, z))
add(cube(W - 0.14, 0.02, H - 0.14), DARK, T(0, D / 2 - t - 0.02, C)); add(cube(W - 0.16, D * 0.7, 0.03), DARK, T(0, 0, C - 0.05))
for x, z in ((-1, -1), (1, -1), (-1, 1), (1, 1)): add(bevel_all(cube(0.17, D + 0.05, 0.17), 0.03, 2), ST_D, T(x * (W / 2 - 0.065), 0, C + z * (H / 2 - 0.065)))
add(tube(catmull([Vector((-0.2, 0, Z + H)), Vector((-0.17, 0, Z + H + 0.11)), Vector((0.17, 0, Z + H + 0.11)), Vector((0.2, 0, Z + H))], 5), 0.028, 8), BRASS)
# 안: 금화 무더기 + 혀
import random; random.seed(4)
for i in range(16): add(cyl(0.075, 0.075, 0.024, 14), GOLD, T(random.uniform(-0.28, 0.28), random.uniform(-0.22, 0.12), Z + 0.12 + random.uniform(0, 0.1)) @ R('X', random.uniform(-0.5, 0.5)) @ R('Y', random.uniform(-0.5, 0.5)))
tg = catmull([Vector((0, 0.2, C - 0.02)), Vector((0, -0.05, C + 0.01)), Vector((0.02, -0.3, C - 0.05)), Vector((0.03, -0.42, C - 0.2))], 5); add(tube(tg, 0.085, 10, lambda k: 1 - 0.3 * k), RED, ang=80)
teeth(-0.36, 0.36, -D / 2 + 0.05, Z + H - t, 7, 0.09, TOOTH); teeth(-0.36, 0.36, -D / 2 + 0.05, Z + t, 7, 0.08, TOOTH, down=False)
# 문짝(왼쪽 경첩)
Y = -D / 2 - 0.045
add(bevel_all(cube(W - 0.08, 0.1, H - 0.08), 0.03, 3), ST, T(0, Y, C), "Door"); add(bevel_all(cube(W - 0.22, 0.03, H - 0.22), 0.012, 2), ST_D, T(0, Y - 0.052, C), "Door")
for x, z in ((-1, -1), (1, -1), (-1, 1), (1, 1)): add(dome(0.026, 0.6, 10, 6), BRASS, F(x * 0.385, Y - 0.05, C + z * 0.405), "Door")
eye(-0.19, Y - 0.075, C + 0.19, 0.125, EYE, PUP, look=(0.12, -0.1), ring=BRASS, bone="Door", lid=LID, mood=0.38); eye(0.19, Y - 0.075, C + 0.19, 0.125, EYE, PUP, look=(-0.12, -0.1), ring=BRASS, bone="Door", lid=LID, mood=0.38)
for z in (-0.3, 0.3): add(cyl(0.035, 0.035, 0.16, 12), BRASS, T(-W / 2 + 0.01, Y, C + z - 0.08), "Door")
# 번호판 코 + 손잡이 바퀴
add(cyl(0.15, 0.14, 0.045, 28), BRASS, F(0, Y - 0.065, C - 0.08), "Dial"); add(cyl(0.115, 0.105, 0.04, 28), DARK, F(0, Y - 0.105, C - 0.08), "Dial"); add(cyl(0.045, 0.04, 0.06, 14), BRASS, F(0, Y - 0.14, C - 0.08), "Dial")
for i in range(12): a = i / 12 * TAU; add(cube(0.012, 0.012, 0.03 if i % 3 else 0.045), EYE, T(0.09 * math.sin(a), Y - 0.148, C - 0.08 + 0.09 * math.cos(a)) @ R('Y', a), "Dial")
for i in range(3): a = i / 3 * TAU + 0.5; rod((0, Y - 0.18, C - 0.08), (0.13 * math.sin(a), Y - 0.18, C - 0.08 + 0.13 * math.cos(a)), 0.016, BRASS, "Dial"); add(sphere(0.03, 10, 8), BRASS, T(0.13 * math.sin(a), Y - 0.18, C - 0.08 + 0.13 * math.cos(a)), "Dial", ang=80)
# 다문 입(문 아래 홈)
add(bevel_all(cube(0.5, 0.03, 0.035), 0.01, 2), DARK, T(0, Y - 0.066, C - 0.32), "Door"); teeth(-0.2, 0.2, Y - 0.075, C - 0.31, 5, 0.05, TOOTH, "Door")
rig({"Root": (0, 0, 0), "Body": (0, 0, Z), "Door": (-W / 2 + 0.01, Y, C), "Dial": (0, Y - 0.06, C - 0.08)}, {"Body": "Root", "Door": "Body", "Dial": "Door"})
dl = lambda ks: {"Dial": [(f, {"rot": (0, 0, a)}) for f, a in ks]}; dr = lambda ks: {"Door": [(f, {"rot": (0, a, 0)}) for f, a in ks]}
clip("Idle", 60, merge({"Body": [(15, {"scl": (1.015, 0.985, 1.015)}), (30, {}), (45, {"scl": (1.015, 0.985, 1.015)}), (60, {})]}, dl([(0, 0), (12, 0), (20, 1.2), (28, 0.7), (40, 0.7), (50, -0.4), (60, 0)]), dr([(0, 0), (38, 0), (42, -0.1), (46, 0), (60, 0)])))
# Attack: 문을 벌컥 열었다가 물어 닫음 / Attack2: 통째로 뛰어 짓누름
clip("Attack", 26, merge({"Body": [(7, {"rot": (-0.22, 0, 0)}), (12, {"rot": (0.3, 0, 0), "loc": (0, 0.06, 0.24)}), (16, {"rot": (0.2, 0, 0), "loc": (0, 0, 0.2)}), (26, {})]}, dr([(0, 0), (6, -1.9), (10, -1.95), (13, 0.0), (15, -0.18), (17, 0), (26, 0)]), dl([(0, 0), (6, 2), (26, 0)])))
clip("Attack2", 28, {"Root": [(5, {"loc": (0, 0, -0.04)}), (11, {"loc": (0, 0.62, 0.2), "rot": (-0.35, 0, 0)}), (15, {"loc": (0, 0, 0.34), "rot": (0.32, 0, 0)}), (20, {"loc": (0, 0, 0.3), "rot": (0.1, 0, 0)}), (28, {})], "Body": [(5, {"scl": (1.1, 0.82, 1.1)}), (11, {"scl": (0.95, 1.08, 0.95)}), (15, {"scl": (1.14, 0.78, 1.14)}), (20, {}), (28, {})], "Dial": [(11, {"rot": (0, 0, 3)}), (28, {})]})
basics(0.3, extra={"Run": {"Door": [(4, {"rot": (0, -0.22, 0)}), (8, {}), (12, {"rot": (0, -0.22, 0)}), (16, {})]}, "Hit": merge(dr([(0, 0), (4, -0.55), (9, -0.1), (12, -0.2), (15, 0)]), dl([(0, 0), (4, 2.2), (15, 0)])), "Block": dl([(0, 0), (4, 1.5), (11, 1.5), (15, 0)]), "Death": merge(dr([(0, 0), (10, -0.4), (22, -2.3), (30, -2.1), (40, -2.2)]), dl([(0, 0), (20, 5), (40, 6)]))})
finish(OUT)
