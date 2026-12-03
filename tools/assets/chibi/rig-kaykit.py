# 따로 만든 2등신 모델(GLB, 정면 A-pose, 키 1 로 맞춘 것)에 KayKit 뼈대(Rig_Medium)를 입혀 기존 동작(anims.glb)을 그대로 쓰게 한다.
# 실행: pip install bpy (Blender 5.x 파이썬 모듈) 후
#   python tools/assets/chibi/rig-kaykit.py -- <원본.glb> <출력.glb> tools/assets/chibi/land.txt   (보통은 npm run assets:chibi)
# 랜드마크 파일: 관절 (x, 높이) — 왼쪽(+x) 기준, 오른쪽은 대칭. clean: 손목 높이 아래에서 소매(팔 선에서 sleeve_r 안)가 아닌 곳은 팔 가중치를 몸으로 옮김.
# 하는 일: 자동 가중치로 묶기 → 팔 가중치 다듬기 → 팔을 T 자세로 돌려 메시를 굽기 → 뼈 방향·롤을 KayKit 과 같게 → 텍스처 1024 로 내보내기.
# 원본 KayKit 은 tools/assets/.cache/Mage.glb (npm run assets:characters 가 받음).
import bpy, sys, mathutils
from mathutils import Vector, Matrix
SRC, OUT = sys.argv[sys.argv.index("--")+1:][:2]
bpy.ops.wm.read_factory_settings(use_empty=True)
import os
KK = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".cache", "Mage.glb")
bpy.ops.import_scene.gltf(filepath=KK)
arm = [o for o in bpy.context.scene.objects if o.type == "ARMATURE"][0]
for o in list(bpy.context.scene.objects):
    if o.type == "MESH": bpy.data.objects.remove(o)
for a in list(bpy.data.actions): bpy.data.actions.remove(a)
arm.animation_data_clear()
bpy.ops.import_scene.gltf(filepath=SRC)
mesh = [o for o in bpy.context.scene.objects if o.type == "MESH"][0]
# 메시 변환을 굽는다(부모·회전 제거)
bpy.ops.object.select_all(action="DESELECT"); mesh.select_set(True); bpy.context.view_layer.objects.active = mesh
bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM"); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in list(bpy.context.scene.objects):
    if o.type == "EMPTY": bpy.data.objects.remove(o)
V = [v.co.copy() for v in mesh.data.vertices]
def ycen(x, z, r=0.035):
    near = [v.y for v in V if abs(v.x - x) < r and abs(v.z - z) < r]
    return sum(near) / len(near) if near else 0.0
L = eval(open(sys.argv[sys.argv.index("--")+3]).read())   # 랜드마크 dict
# 원래(KayKit) 뼈 방향·롤 기억
bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode="EDIT")
eb = arm.data.edit_bones
orig = {b.name: (b.matrix.copy(), b.length) for b in eb}
def P(name, side=None):
    x, z = L[name]; return Vector((x, ycen(x, z), z))
def setb(name, h, t):
    b = eb[name]; b.head = h; b.tail = t
spine = [("root",(0,0,0),(0,0,L["hips"][1]*0.6)),]
eb["root"].head = Vector((0,0,0)); eb["root"].tail = Vector((0,0,0.1))
setb("hips", P("hips"), P("spine")); setb("spine", P("spine"), P("chest")); setb("chest", P("chest"), P("neck")); setb("head", P("neck"), P("headtop"))
for s, sx in (("l", 1), ("r", -1)):
    def Q(n):
        x, z = L[n]; x *= sx; return Vector((x, ycen(x, z), z))
    setb("upperleg."+s, Q("hipj"), Q("knee")); setb("lowerleg."+s, Q("knee"), Q("ankle"))
    a = Q("ankle"); toe = Vector((a.x, L["toe_y"], 0.015)); ball = Vector((a.x, (a.y + L["toe_y"]) / 2, 0.02))
    setb("foot."+s, a, ball); setb("toes."+s, ball, toe)
    setb("upperarm."+s, Q("shoulder"), Q("elbow")); setb("lowerarm."+s, Q("elbow"), Q("wrist"))
    w = Q("wrist"); hd = Q("handend"); mid = w.lerp(hd, 0.4)
    setb("wrist."+s, w, mid); setb("hand."+s, mid, hd)
    hs = eb["handslot."+s]; c = w.lerp(hd, 0.7); hs.head = c; hs.tail = c + Vector((0, -0.05, 0))
bpy.ops.object.mode_set(mode="OBJECT")
DEFORM = {"hips","spine","chest","head"} | {f"{n}.{s}" for s in "lr" for n in ("upperleg","lowerleg","foot","toes","upperarm","lowerarm","wrist","hand")}
for b in arm.data.bones: b.use_deform = b.name in DEFORM
# 자동 가중치로 묶기
_C0 = eval(open(sys.argv[sys.argv.index("--")+3]).read()).get("clean", {})
headpart = None
if _C0.get("head_z") is not None:
    # 머리(목 위: 얼굴 판·귀 포함, 닫힌 메시가 아니라 열 가중치가 실패함)는 떼어 두었다가 머리 뼈에 통째로 붙인다
    bpy.ops.object.select_all(action="DESELECT"); mesh.select_set(True); bpy.context.view_layer.objects.active = mesh
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="DESELECT"); bpy.ops.object.mode_set(mode="OBJECT")
    for v in mesh.data.vertices: v.select = v.co.z > _C0["head_z"]
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_linked(delimit=set()); bpy.ops.mesh.separate(type="SELECTED"); bpy.ops.object.mode_set(mode="OBJECT")
    headpart = [o for o in bpy.context.selected_objects if o != mesh][0]
bpy.ops.object.select_all(action="DESELECT"); mesh.select_set(True); arm.select_set(True); bpy.context.view_layer.objects.active = arm
bpy.ops.object.parent_set(type="ARMATURE_AUTO")
if headpart:
    for g in mesh.vertex_groups:
        hg = headpart.vertex_groups.new(name=g.name)
    headpart.vertex_groups["head"].add([v.index for v in headpart.data.vertices], 1.0, "REPLACE")
    bpy.ops.object.select_all(action="DESELECT"); headpart.select_set(True); mesh.select_set(True); bpy.context.view_layer.objects.active = mesh
    bpy.ops.object.join()
# 가중치 다듬기: 몸통·코트(팔 안쪽, 손목 높이 아래)는 팔 뼈를 따라가지 않게
C = eval(open(sys.argv[sys.argv.index("--")+3]).read()).get("clean", {})
armg = {g.index for g in mesh.vertex_groups if any(g.name.startswith(n) for n in ("upperarm", "lowerarm", "wrist", "hand"))}
bodyg = mesh.vertex_groups.get("hips"); spg = mesh.vertex_groups.get("spine")
fixed = 0
import mathutils.geometry as G
LM = eval(open(sys.argv[sys.argv.index("--")+3]).read())
chain = [Vector((LM[n][0], 0, LM[n][1])) for n in ("shoulder", "elbow", "wrist", "handend")]
def darm(p):
    q = Vector((abs(p.x), 0, p.z)); best = 9
    for a, b in zip(chain, chain[1:]):
        c, t = G.intersect_point_line(q, a, b); t = min(1, max(0, t)); best = min(best, (q - a.lerp(b, t)).length)
    return best
for v in mesh.data.vertices:
    x, z = abs(v.co.x), v.co.z
    if z < C.get("torso_z", 0.5) and darm(v.co) > C.get("sleeve_r", 0.055):
        rm = [g.group for g in v.groups if g.group in armg and g.weight > 0]
        if rm:
            w = sum(g.weight for g in v.groups if g.group in armg)
            for gi in rm: mesh.vertex_groups[gi].remove([v.index])
            (spg if z > 0.33 else bodyg).add([v.index], w, "ADD"); fixed += 1
print("arm-weights cleaned", fixed)
bpy.context.view_layer.objects.active = mesh; bpy.ops.object.mode_set(mode="WEIGHT_PAINT")
bpy.ops.object.vertex_group_smooth(group_select_mode="ALL", factor=0.5, repeat=2)
bpy.ops.object.vertex_group_limit_total(group_select_mode="ALL", limit=4)
bpy.ops.object.vertex_group_normalize_all(group_select_mode="ALL", lock_active=False)
bpy.ops.object.mode_set(mode="OBJECT")
# 머리(목 위)는 통째로 머리 뼈에: 큰 머리가 말랑하게 휘지 않게
HZ = C.get("head_z")
if HZ is not None:
    hg = mesh.vertex_groups["head"]; allg = [g.index for g in mesh.vertex_groups]
    ids = [v.index for v in mesh.data.vertices if v.co.z > HZ]
    for g in mesh.vertex_groups:
        if g.name != "head": g.remove(ids)
    hg.add(ids, 1.0, "REPLACE"); print("head rigid", len(ids))

# 팔을 T 자세로 돌려 메시를 굽는다
bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode="POSE")
for pb in arm.pose.bones: pb.matrix_basis = Matrix.Identity(4)   # KayKit 기본 자세(다리 벌림 등)가 메시에 구워지지 않게
bpy.context.view_layer.update()
for s, sx in (("l", 1), ("r", -1)):
    for n in ("upperarm", "lowerarm", "wrist", "hand"):
        pb = arm.pose.bones[n + "." + s]; bpy.context.view_layer.update()
        M = pb.matrix.copy(); cur = (M.to_3x3() @ Vector((0, 1, 0))).normalized()
        want = (orig[pb.name][0].to_3x3() @ Vector((0, 1, 0))).normalized()
        q = cur.rotation_difference(want)
        R = q.to_matrix().to_4x4(); loc = M.translation.copy()
        pb.matrix = Matrix.Translation(loc) @ R @ Matrix.Translation(-loc) @ M
        bpy.context.view_layer.update()
bpy.ops.object.mode_set(mode="OBJECT")
bpy.context.view_layer.objects.active = mesh
mod = [m for m in mesh.modifiers if m.type == "ARMATURE"][0]
bpy.ops.object.modifier_apply(modifier=mod.name)
bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode="POSE"); bpy.ops.pose.armature_apply(selected=False); bpy.ops.object.mode_set(mode="EDIT")
# 뼈 방향·롤을 KayKit 그대로(위치·길이는 새 몸)
for b in arm.data.edit_bones:
    M, _ = orig[b.name]; h = b.head.copy(); ln = b.length
    R = M.to_3x3(); b.tail = h + (R @ Vector((0, 1, 0))) * ln
    b.align_roll(R @ Vector((0, 0, 1)))
bpy.ops.object.mode_set(mode="OBJECT")
m = mesh.modifiers.new("Armature", "ARMATURE"); m.object = arm
# 텍스처 1024, 번들거림 줄이기
for img in bpy.data.images:
    if img.size[0] > 1024: img.scale(1024, 1024)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_selection=True, export_animations=False, export_image_format="JPEG", export_jpeg_quality=85, export_skins=True, export_apply=False)
print("OK", OUT)
