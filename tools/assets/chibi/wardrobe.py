# 장서복 전용 옷(2026-12-10~): 장서복마다 실루엣·부품이 다른 옷. outfits.py 가 WARDROBE(globals()) 를 부른다.
# 이름 = Outfit_<이름> (장서복 look.outfit), 모자 = Hat_<이름> (look.hat).
# 몸 좌표: z 위, x 옆(+x = 캐릭터 왼쪽, .l 뼈), -y 정면. 팔은 T 자세로 z≈0.415 에서 x 로 뻗음(손목 ≈0.20).
# 재질 이름 = 칠하는 역할(js/stage/characters.js ROLE): cloth·cloth2(장서복 색) · shirt · sock · sole · leather · gold · ink · metal · trim
import math
from mathutils import Vector
import garments as G

def WARDROBE(E):
    BODY, shell, shirt, shirt_cuts, legs, pants_cuts, NECK, lathe = (E[k] for k in ("BODY", "shell", "shirt", "shirt_cuts", "legs", "pants_cuts", "NECK", "lathe"))
    S = G.Surf([BODY])
    SN = G.Surf([BODY], keep=lambda c: abs(c.x) < 0.1)   # 몸통·목만(깃·목도리용)
    ST = G.Surf([BODY], keep=lambda c: abs(c.x) < 0.14 and c.z < 0.5)   # 몸통·어깨만(머리 뺌, 멜빵용)
    ARM_L, ARM_R = {"upperarm.l", "lowerarm.l", "wrist.l", "hand.l"}, {"upperarm.r", "lowerarm.r", "wrist.r", "hand.r"}
    TORSO = {"hips", "spine", "chest"}

    def lite(o, r=0.45):   # 몸 껍질은 몸 해상도 그대로라 무겁다 → 면 줄이기(join 때 적용)
        d = o.modifiers.new("d", "DECIMATE"); d.ratio = r; return o
    _shell = shell
    def shell(*a, **k): return lite(_shell(*a, **k))

    def front(x, z, off):
        """정면 표면 점(off 만큼 밖) 과 법선"""
        p, n = S.into(Vector((x, 0, z)), (0, -1, 0)); return p + n * off, n

    def socks_shoes(tag, sock_top=0.108, stripe=True, shoe_top=0.074):
        P = [shell(tag + "k", lambda c: legs(c, sock_top, 0.0), 0.008, "sock", pants_cuts(sock_top, 0.0))]
        for s in (1, -1):
            P.append(G.band(f"{tag}kt{s}", S, (0.07 * s, 0, sock_top - 0.004), (0, 0, 1), 0.010, 0.012, 0.004, "sock"))
            if stripe:
                P.append(G.band(f"{tag}ks{s}", S, (0.07 * s, 0, sock_top - 0.02), (0, 0, 1), 0.011, 0.007, 0.002, "cloth"))
            P.append(G.band(f"{tag}so{s}", S, (0.074 * s, -0.006, 0.058), (0, 0, 1), 0.012, 0.018, 0.007, "sole"))
        P.append(shell(tag + "h", lambda c: c.z <= shoe_top and abs(c.x) <= 0.16, 0.016, "leather", [("z", shoe_top)]))
        for s in (1, -1):
            P.append(G.band(f"{tag}ht{s}", S, (0.074 * s, -0.006, shoe_top - 0.004), (0, 0, 1), 0.016, 0.010, 0.004, "leather"))
        return P

    # ---- 열람실의 장서복: 흰 셔츠 + 장서복 색 니트 조끼(V넥·단추·가슴 주머니와 펜·리본 타이) + 반바지 + 줄무늬 긴 양말 ----
    def reading():
        P = [shell("ra", shirt(0.19), 0.010, "shirt", shirt_cuts(0.19))]
        for s in (1, -1):
            P.append(G.band(f"rc{s}", S, (0.19 * s, 0, 0.415), (1, 0, 0), 0.011, 0.022, 0.007, "shirt", keep=ARM_L if s > 0 else ARM_R))
        VZ, VK = 0.33, 2.3   # V넥: 가운데 z=VZ 에서 기울기 VK 로 올라감
        def vest(c):
            if not (0.17 <= c.z <= NECK): return False
            if abs(c.x) > (0.15 if c.z < 0.365 else 0.098): return False
            return not (c.y < 0 and c.z > VZ + VK * abs(c.x))
        cuts = [("z", 0.17), ("x", 0.098), ("x", -0.098), ((0, 0, VZ), (-VK, 0, 1)), ((0, 0, VZ), (VK, 0, 1))]
        P.append(shell("rv", vest, 0.024, "cloth", cuts))
        P.append(G.band("rvh", S, (0, 0, 0.183), (0, 0, 1), 0.024, 0.026, 0.008, "cloth", keep=TORSO))   # 고무단 밑단
        for z in (0.215, 0.255, 0.295):
            p, n = front(0, z, 0.026); P.append(G.button(f"rb{z}", p, n, 0.011, "gold", keep=TORSO))
        p, n = front(0.052, 0.285, 0.026); P.append(G.slab("rp", p, n, 0.046, 0.04, 0.009, "cloth2", keep=TORSO))   # 가슴 주머니
        P.append(G.slab("rpn", p + Vector((0.012, 0, 0.022)), n, 0.008, 0.034, 0.008, "gold", keep=TORSO, round_=0.5))   # 꽂힌 펜
        P.append(G.band("rfb", SN, (0, 0, 0.462), (0, 0, 1), 0.026, 0.02, 0.008, "shirt", keep={"chest"}))   # 단정한 셔츠 깃 + 리본 타이
        for s in (1, -1): p, n = front(0.031 * s, 0.443, 0.036); P.append(G.slab(f"rk{s}", p, n, 0.052, 0.03, 0.014, "shirt", tilt=-0.42 * s, keep={"chest"}, round_=0.35))
        p, n = front(0, 0.418, 0.034); P.append(G.slab("rt", p, n, 0.022, 0.022, 0.018, "cloth2", keep={"chest"}))
        for s in (1, -1): P.append(G.slab(f"rt{s}", p + Vector((0.027 * s, 0.002, 0)), n, 0.038, 0.032, 0.013, "cloth2", tilt=0.3 * s, keep={"chest"}))
        P.append(shell("rs", lambda c: legs(c, 0.235, 0.128), 0.013, "cloth2", pants_cuts(0.235, 0.128)))
        for s in (1, -1):
            P.append(G.band(f"rsh{s}", S, (0.07 * s, 0, 0.132), (0, 0, 1), 0.013, 0.016, 0.005, "cloth2"))
        return P + socks_shoes("r")

    # ---- 고전주의 재판관의 법복: 긴 법복(나팔 소매·금빛 앞섶선·끝동) + 턱 밑 흰 띠 + 허리띠·버클 + 검은 재판관 모자(Hat_Judge) ----
    def judge():
        P = [shell("ja", shirt(0.15), 0.016, "cloth", shirt_cuts(0.15))]
        for s in (1, -1):
            keep = ARM_L if s > 0 else ARM_R
            P.append(G.tube(f"js{s}", S, (0.10 * s, 0, 0.415), (0.205 * s, 0, 0.415), lambda t: 0.018 + 0.038 * t ** 1.6, "cloth", keep=keep))
            P.append(G.band(f"jc{s}", S, (0.205 * s, 0, 0.415), (1, 0, 0), 0.056, 0.016, 0.006, "gold", keep=keep))
        def robe_w(c):   # 아랫단은 다리를 조금 따라간다(걸을 때 다리가 덜 뚫고 나옴)
            t = min(1, max(0, (0.2 - c.z) / 0.12)) * 0.55; sl = min(1, max(0, 0.5 + c.x / 0.12))
            return {"hips": 1 - t, "upperleg.l": t * sl, "upperleg.r": t * (1 - sl)}
        prof = [(0.26, 0.114, 0.100), (0.22, 0.13, 0.112), (0.17, 0.155, 0.13), (0.12, 0.175, 0.145), (0.085, 0.19, 0.155)]
        sk = lathe("jk", prof, "cloth", seg=48, weights=robe_w)
        P.append(sk)
        hem = lathe("jkh", [(0.093, 0.193, 0.159), (0.08, 0.197, 0.162), (0.076, 0.19, 0.156)], "gold", seg=48, weights=robe_w)
        P.append(hem)
        SK = G.Surf([BODY, sk])   # 앞섶 금빛 선 두 줄: 목에서 단까지
        for s in (1, -1):
            pts = G.surface_path(SK, 0.44, 0.09, 0.03 * s, 26)
            pts = [(p + n * 0.017, n) for p, n in pts]
            P.append(G.strip(f"jf{s}", pts, 0.016, 0.005, "gold", weights=lambda c: robe_w(c) if c.z < 0.25 else {"chest": 1.0}))
        P.append(G.band("jb", S, (0, 0, 0.262), (0, 0, 1), 0.026, 0.02, 0.006, "ink", keep=TORSO))   # 허리띠
        p, n = front(0, 0.262, 0.036); P.append(G.slab("jbk", p, n, 0.03, 0.026, 0.008, "gold", keep=TORSO))
        for s in (1, -1):   # 턱 밑 흰 띠(법관 칼라 띠)
            p, n = front(0.0175 * s, 0.422, 0.032); P.append(G.slab(f"jt{s}", p, n, 0.03, 0.062, 0.012, "shirt", tilt=0.08 * s, keep={"chest"}))
        P.append(G.band("jtc", SN, (0, 0, 0.462), (0, 0, 1), 0.026, 0.024, 0.01, "shirt", keep={"chest"}))   # 깃
        return P + socks_shoes("j", stripe=False)

    # ================= 공용 조각 =================
    ARMS = lambda s: ARM_L if s > 0 else ARM_R
    def leg_w(zt=0.2, k=0.55):
        def w(c):   # 자락: 아래로 갈수록 다리를 조금 따라감
            t = min(1, max(0, (zt - c.z) / 0.12)) * k; sl = min(1, max(0, 0.5 + c.x / 0.12))
            return {"hips": 1 - t, "upperleg.l": t * sl, "upperleg.r": t * (1 - sl)}
        return w
    def sleeves(tag, to, off, role, cuff_role=None, cuff_h=0.02, cuff_b=0.007):
        P = [shell(tag + "sl", shirt(to), off, role, shirt_cuts(to))]
        for s in (1, -1):
            P.append(G.band(f"{tag}cf{s}", S, (to * s, 0, 0.415), (1, 0, 0), off + 0.001, cuff_h, cuff_b, cuff_role or role, keep=ARMS(s)))
        return P
    def bodice(tag, off, role, zlo=0.17, vz=None, vk=2.3, side=None, open_w=0.0):
        """몸통만(팔 없음). vz: V넥 시작 높이. side: +1/-1 이면 그쪽 반만. open_w: 앞 가운데 트임 반폭"""
        def keep(c):
            if not (zlo <= c.z <= NECK): return False
            if abs(c.x) > (0.15 if c.z < 0.365 else 0.098): return False
            if side and c.x * side < 0: return False
            if open_w and c.y < 0 and abs(c.x) < open_w: return False
            return not (vz is not None and c.y < 0 and c.z > vz + vk * abs(c.x))
        cuts = [("z", zlo), ("x", 0.098), ("x", -0.098)]
        if vz is not None: cuts += [((0, 0, vz), (-vk, 0, 1)), ((0, 0, vz), (vk, 0, 1))]
        if side: cuts += [("x", 0.0)]
        if open_w: cuts += [("x", open_w), ("x", -open_w)]
        return shell(tag + "bd", keep, off, role, cuts)
    def pants(tag, top, bot, role, off=0.013, hem=True):
        P = [shell(tag + "pn", lambda c: legs(c, top, bot), off, role, pants_cuts(top, bot))]
        if hem:
            for s in (1, -1): P.append(G.band(f"{tag}ph{s}", S, (0.07 * s, 0, bot + 0.004), (0, 0, 1), off, 0.016, 0.005, role))
        return P
    def boots(tag, top=0.135, role="leather", cuff="leather"):
        P = [shell(tag + "bt", lambda c: c.z <= top and abs(c.x) <= 0.16, 0.017, role, [("z", top)])]
        for s in (1, -1):
            P.append(G.band(f"{tag}bc{s}", S, (0.07 * s, 0, top - 0.006), (0, 0, 1), 0.018, 0.022, 0.007, cuff))
            P.append(G.band(f"{tag}bs{s}", S, (0.074 * s, -0.006, 0.058), (0, 0, 1), 0.016, 0.018, 0.007, "sole"))
        return P
    def waist(tag, z, role, off=0.024, h=0.022, buckle="gold"):
        P = [G.band(tag + "wb", S, (0, 0, z), (0, 0, 1), off, h, 0.006, role, keep=TORSO)]
        if buckle:
            p, n = front(0, z, off + 0.01); P.append(G.slab(tag + "wk", p, n, 0.03, 0.026, 0.008, buckle, keep=TORSO))
        return P
    def collar(tag, role, z=0.468, off=0.03, h=0.026):   # 목을 감는 세운 깃
        return G.band(tag + "co", SN, (0, 0, z), (0, 0, 1), off, h, 0.008, role, keep={"chest"})
    def lapels(tag, role, z=0.40, w=0.04, h=0.07, off=0.03, tilt=0.5, x=0.04):
        P = []
        for s in (1, -1):
            p, n = front(x * s, z, off); P.append(G.slab(f"{tag}lp{s}", p, n, w, h, 0.008, role, tilt=tilt * s, keep=TORSO))
        return P
    def buttons(tag, xs, zs, off, role="gold", r=0.01):
        P = []
        for x in xs:
            for z in zs:
                p, n = front(x, z, off); P.append(G.button(f"{tag}b{x}_{z}", p, n, r, role, keep=TORSO))
        return P
    def skirt(tag, zt, zb, rt, rb, role, a0=0.0, a1=360.0, hem_role=None, k=0.55):
        """허리 zt(반지름 rt=(rx,ry)) → 단 zb(rb) 자락. hem_role 이면 단에 도톰한 테두리"""
        prof = [(zt, *rt)]
        for i in range(1, 5):
            t = i / 4; e = t ** 0.8; prof.append((zt + (zb - zt) * t, rt[0] + (rb[0] - rt[0]) * e, rt[1] + (rb[1] - rt[1]) * e))
        w = leg_w(k=k); P = [G.drape(tag + "sk", prof, role, w, a0, a1)]
        if hem_role:
            P.append(G.drape(tag + "skh", [(zb + 0.012, rb[0] + 0.003, rb[1] + 0.003), (zb + 0.002, rb[0] + 0.008, rb[1] + 0.008), (zb - 0.004, rb[0] + 0.002, rb[1] + 0.002)], hem_role, w, a0, a1, thick=0.008))
        return P
    def hang(tag, x, z0, z1, off, w, role, t=0.012, surf=None, n=14):   # 몸 앞을 따라 늘어진 띠(영대·스카프 끝·앞섶선)
        pts = [(p + nr * off, nr) for p, nr in G.surface_path(surf or S, z0, z1, x, n)]
        return G.strip(tag, pts, w, t, role, keep=TORSO)

    # ---- 초보 사서: 소매 걷은 셔츠 + 장서복 색 앞치마(주머니·연필·허리끈 리본) + 반바지 + 양말 ----
    def flaps(tag, role="shirt", off=0.03, z=0.443):
        """단정한 셔츠 깃: 목을 감는 낮은 띠 + 앞으로 접힌 두 장(끝이 바깥 아래로)"""
        P = [G.band(tag + "fb", SN, (0, 0, 0.462), (0, 0, 1), 0.020, 0.02, 0.008, role, keep={"chest"})]
        for s in (1, -1): p, n = front(0.031 * s, z, off); P.append(G.slab(f"{tag}ff{s}", p, n, 0.052, 0.03, 0.014, role, tilt=-0.42 * s, keep={"chest"}, round_=0.35))
        return P
    def straps(tag, role, x=0.062, z0=0.37, w=0.024, off=0.022, back=True):
        """어깨를 넘어 등까지 이어지는 도톰한 멜빵"""
        P = []
        for s in (1, -1):
            f = [(p + n * off, n) for p, n in G.surface_path(ST, z0, 0.452, x * s, 9)]; b = [(p + n * off, n) for p, n in G.surface_path(ST, 0.452, z0 - (0.13 if back else 0), x * s, 14, front=False)]
            P.append(G.strip(f"{tag}st{s}", f + b, w, 0.013, role, keep=TORSO))
        return P
    def novice():
        P = sleeves("n", 0.15, 0.010, "shirt", cuff_h=0.03, cuff_b=0.012)
        P.append(shell("nt", lambda c: c.z >= 0.165 and abs(c.x) <= 0.15 and c.z <= NECK, 0.010, "shirt", [("z", 0.165)]))
        P += flaps("n")
        p, n = front(0, 0.424, 0.032); P.append(G.slab("nbw", p, n, 0.02, 0.02, 0.016, "cloth2", keep={"chest"}))   # 작은 리본 타이
        for s in (1, -1): P.append(G.slab(f"nbw{s}", p + Vector((0.024 * s, 0.002, 0)), n, 0.032, 0.026, 0.012, "cloth2", tilt=0.3 * s, keep={"chest"}))
        def apron(c): return c.y < -0.02 and abs(c.x) < 0.085 and 0.17 <= c.z <= 0.375
        P.append(shell("na", apron, 0.024, "cloth", [("x", 0.085), ("x", -0.085), ("z", 0.375), ("z", 0.17)]))
        pts = [(p + n * 0.026, n) for p, n in (S.into(Vector((-0.084 + 0.168 * i / 14, 0, 0.373)), (0, -1, 0)) for i in range(15))]; P.append(G.strip("nah", pts, 0.017, 0.011, "cloth2", keep=TORSO))   # 가슴단 도톰한 테
        P += skirt("nas", 0.215, 0.115, (0.128, 0.114), (0.152, 0.134), "cloth", 28, 152, hem_role="cloth2")   # 앞치마 아랫자락(앞만)
        P += straps("n", "cloth")
        for s in (1, -1): p, n = front(0.062 * s, 0.366, 0.036); P.append(G.button(f"nsb{s}", p, n, 0.012, "gold", keep=TORSO))
        P += waist("n", 0.215, "cloth2", off=0.028, h=0.022, buckle=None)
        p, n = front(0, 0.285, 0.027); P.append(G.slab("np", p, n, 0.086, 0.056, 0.012, "cloth2", keep=TORSO, round_=0.4)); P.append(G.slab("npt", p + Vector((0, 0, 0.022)) + n * 0.004, n, 0.09, 0.013, 0.012, "cloth", keep=TORSO, round_=0.5))   # 큰 주머니 + 접힌 윗단
        P.append(G.slab("npc", p + Vector((-0.024, 0, 0.036)), n, 0.010, 0.05, 0.010, "gold", tilt=0.08, keep=TORSO, round_=0.5)); P.append(G.slab("npn", p + Vector((0.016, 0.002, 0.036)), n, 0.034, 0.036, 0.008, "trim", tilt=-0.1, keep=TORSO, round_=0.2))   # 연필·쪽지
        for s in (1, -1):   # 등 뒤 리본(고리 + 늘어진 끝)
            p, n = S.into(Vector((0.026 * s, 0, 0.222)), (0, 1, 0)); P.append(G.slab(f"nr{s}", p + n * 0.034, n, 0.05, 0.038, 0.016, "cloth2", tilt=-0.35 * s, keep=TORSO)); P.append(G.slab(f"nq{s}", p + n * 0.034 + Vector((-0.008 * s, 0, -0.04)), n, 0.02, 0.055, 0.010, "cloth2", tilt=-0.22 * s, keep=TORSO))
        p, n = S.into(Vector((0, 0, 0.222)), (0, 1, 0)); P.append(G.slab("nrk", p + n * 0.04, n, 0.02, 0.022, 0.018, "cloth2", keep=TORSO))
        P += pants("n", 0.235, 0.13, "cloth2")
        return P + socks_shoes("n")

    # ---- 심야 사서: 별 단추 잠옷 겉옷(긴 자락·초승달 브로치) + 수면 모자(Hat_Night) ----
    def midnight():
        P = sleeves("m", 0.19, 0.014, "cloth", cuff_role="cloth2", cuff_h=0.028, cuff_b=0.01)
        P += skirt("m", 0.26, 0.1, (0.118, 0.103), (0.17, 0.145), "cloth", hem_role="cloth2")
        P.append(collar("m", "cloth2", z=0.462, off=0.032, h=0.03))
        for z in (0.24, 0.3, 0.36):
            p, n = front(0, z, 0.02); P.append(G.star(f"mst{z}", p, n, 0.021, 0.011, "gold", keep=TORSO))
        p, n = front(0.066, 0.365, 0.024); P.append(G.crescent("mmo", p, n, 0.03, 0.011, "gold", keep=TORSO))
        p, n = front(0.062, 0.27, 0.022); P.append(G.slab("mpk", p, n, 0.056, 0.048, 0.012, "cloth2", keep=TORSO))
        P += pants("m", 0.2, 0.075, "cloth2", off=0.012)
        return P + socks_shoes("m", stripe=False, sock_top=0.08)

    # ---- 소장관: 두 줄 금단추 제복(옷깃 접힘·견장·허리띠 열쇠 꾸러미·뒷자락) + 긴 장화 ----
    def archivist():
        P = sleeves("a", 0.19, 0.014, "cloth", cuff_role="gold", cuff_h=0.018)
        P.append(bodice("a", 0.024, "cloth", vz=0.36, vk=2.0))
        P += lapels("a", "cloth2", z=0.402, w=0.042, h=0.095, tilt=0.32, x=0.042)
        P += buttons("a", (0.036, -0.036), (0.225, 0.272, 0.319), 0.028, r=0.0135)
        P.append(collar("a", "cloth", z=0.466, off=0.03, h=0.022))
        for s in (1, -1):   # 견장
            p, n = S.into(Vector((0.11 * s, 0, 0.41)), (0, 0, 1)); P.append(G.slab(f"aep{s}", p + n * 0.014, n, 0.06, 0.05, 0.016, "gold", up=(0, -1, 0), round_=0.5, keep=ARMS(s)))
        P += waist("a", 0.2, "leather", off=0.028)
        P += skirt("a", 0.2, 0.1, (0.13, 0.115), (0.165, 0.14), "cloth", 130, 410, hem_role="gold")   # 앞이 트인 자락
        p, n = front(0.08, 0.19, 0.03)   # 열쇠 꾸러미
        P.append(G.disc("akr", p, n, 0.016, 0.006, "gold", keep=TORSO))
        for i, a in enumerate((-0.35, 0.0, 0.35)):
            P.append(G.slab(f"ak{i}", p + Vector((0.012 * math.sin(a), -0.004, -0.028)), n, 0.008, 0.035, 0.006, "gold", tilt=a, keep=TORSO, round_=0.4))
        P += pants("a", 0.235, 0.13, "cloth2", hem=False)
        return P + boots("a")

    # ---- 파놉티콘 감시관: 허리 묶은 긴 외투(큰 세운 깃·어깨 덮개·가슴의 눈 문장) + 장화 + 감시관 모자(Hat_Watch) ----
    def panopticon():
        P = sleeves("p", 0.19, 0.016, "cloth", cuff_role="cloth2", cuff_h=0.026)
        P.append(bodice("p", 0.024, "cloth"))
        P.append(collar("p", "cloth2", z=0.462, off=0.036, h=0.04))
        P += skirt("p", 0.23, 0.085, (0.13, 0.115), (0.175, 0.15), "cloth", 118, 422, hem_role="cloth2")
        P += waist("p", 0.235, "cloth2", off=0.03, h=0.026)
        for s in (1, -1):   # 어깨 덮개(외투 위 작은 망토)
            p, n = S.into(Vector((0.1 * s, 0, 0.41)), (0, 0, 1)); P.append(E["ball"](f"psh{s}", (0.1 * s, 0.0, 0.44), (0.07, 0.07, 0.045), "cloth2", (lambda c, s=s: {"upperarm.l" if s > 0 else "upperarm.r": 0.7, "chest": 0.3})))
        p, n = front(-0.045, 0.33, 0.026)   # 눈 문장: 금테 → 흰자 → 눈동자
        P += [G.disc("pe0", p, n, 0.026, 0.006, "gold", keep=TORSO), G.disc("pe1", p + n * 0.004, n, 0.02, 0.006, "shirt", keep=TORSO), G.disc("pe2", p + n * 0.008, n, 0.009, 0.006, "ink", keep=TORSO)]
        P += buttons("p", (0.0,), (0.28, 0.36), 0.026, role="leather", r=0.011)
        P += pants("p", 0.235, 0.13, "cloth2", hem=False)
        return P + boots("p", top=0.145)

    # ---- 진실과 공익: 금 단추 법복 + 어깨에 건 영대(양쪽으로 늘어진 띠, 금 술) + 등불 ----
    def truth():
        P = sleeves("t", 0.19, 0.015, "cloth", cuff_role="gold", cuff_h=0.022)
        P += skirt("t", 0.26, 0.085, (0.118, 0.103), (0.18, 0.15), "cloth", hem_role="gold")
        P.append(collar("t", "shirt", z=0.465, off=0.026, h=0.02))
        for s in (1, -1):
            P.append(hang(f"tst{s}", 0.05 * s, 0.452, 0.17, 0.028, 0.044, "cloth2"))   # 영대
            p, n = front(0.05 * s, 0.178, 0.046); P.append(G.slab(f"tsf{s}", p, n, 0.05, 0.028, 0.014, "gold", keep=TORSO))   # 술
            p, n = front(0.05 * s, 0.36, 0.046); P.append(G.star(f"tss{s}", p, n, 0.02, 0.01, "gold", keep=TORSO))
        P += buttons("t", (0.0,), (0.25, 0.3, 0.35, 0.4), 0.02, r=0.009)
        return P + socks_shoes("t", stripe=False)

    # ---- 사회상규: 짧은 재킷(접힌 깃·팔꿈치 덧댐) + 목도리(늘어진 끝) + 반바지 + 주머니 달린 허리띠 + 줄무늬 양말 ----
    def social():
        P = [shell("st", lambda c: c.z >= 0.165 and abs(c.x) <= 0.15 and c.z <= NECK, 0.010, "shirt", [("z", 0.165)])]
        P += sleeves("s", 0.185, 0.014, "cloth", cuff_role="cloth2", cuff_h=0.022)
        P.append(bodice("s", 0.024, "cloth", zlo=0.27, open_w=0.03))
        P.append(G.band("shm", S, (0, 0, 0.274), (0, 0, 1), 0.024, 0.02, 0.006, "cloth2", keep=TORSO))
        P += lapels("s", "cloth2", z=0.42, w=0.036, h=0.05, tilt=0.5, x=0.04)
        for s in (1, -1):   # 팔꿈치 덧댐
            p, n = S.into(Vector((0.15 * s, 0, 0.415)), (0, 1, 0)); P.append(G.slab(f"sel{s}", p + n * 0.016, n, 0.04, 0.034, 0.008, "cloth2", keep=ARMS(s)))
        P.append(G.band("ssc", SN, (0, 0, 0.455), (0, 0, 1), 0.04, 0.032, 0.012, "trim", keep={"chest"}))   # 목도리
        p, n = front(0.035, 0.4, 0.035); P.append(G.slab("ssct", p, n, 0.032, 0.09, 0.01, "trim", tilt=-0.15, keep=TORSO))
        P += waist("s", 0.235, "leather", off=0.02, h=0.018)
        for s in (1, -1): p, n = front(0.075 * s, 0.215, 0.03); P.append(G.slab(f"sp{s}", p, n, 0.034, 0.032, 0.014, "leather", keep=TORSO))
        P += pants("s", 0.235, 0.13, "cloth2")
        return P + socks_shoes("s")

    # ---- 주거의 평온: 도톰한 니트 스웨터(목 폴라·꽈배기 줄·집 모양 덧댐) + 목에 건 열쇠 + 털 슬리퍼풍 신발 ----
    def dwelling():
        P = sleeves("d", 0.185, 0.02, "cloth", cuff_role="cloth", cuff_h=0.03, cuff_b=0.01)
        P.append(bodice("d", 0.02, "cloth", zlo=0.18))
        P.append(G.band("dh", S, (0, 0, 0.19), (0, 0, 1), 0.02, 0.034, 0.01, "cloth", keep=TORSO))
        P.append(collar("d", "cloth", z=0.462, off=0.034, h=0.045))
        for x in (-0.072, 0.072):   # 꽈배기 줄
            P.append(hang(f"dk{x}", x, 0.42, 0.215, 0.024, 0.03, "cloth2"))
        p, n = front(0, 0.3, 0.024)   # 집 모양 덧댐: 벽 + 지붕 둘 + 문
        P.append(G.slab("dhw", p, n, 0.05, 0.04, 0.008, "trim", keep=TORSO))
        for s in (1, -1): P.append(G.slab(f"dhr{s}", p + Vector((0.014 * s, -0.002, 0.03)), n, 0.04, 0.012, 0.009, "cloth2", tilt=-0.6 * s, keep=TORSO))
        P.append(G.slab("dhd", p + Vector((0, -0.006, -0.008)), n, 0.014, 0.022, 0.006, "leather", keep=TORSO))
        P.append(hang("dkc", 0.0, 0.455, 0.38, 0.03, 0.004, "leather", t=0.004))   # 열쇠 끈 + 열쇠
        p, n = front(0, 0.37, 0.034); P.append(G.disc("dkr", p, n, 0.012, 0.005, "gold", keep=TORSO)); P.append(G.slab("dks", p + Vector((0, -0.002, -0.022)), n, 0.008, 0.03, 0.005, "gold", keep=TORSO))
        P += pants("d", 0.2, 0.09, "cloth2", off=0.012)
        P.append(shell("dsl", lambda c: c.z <= 0.078 and abs(c.x) <= 0.16, 0.02, "trim", [("z", 0.078)]))   # 털 신발
        for s in (1, -1):
            P.append(G.band(f"dsc{s}", S, (0.074 * s, -0.006, 0.076), (0, 0, 1), 0.02, 0.016, 0.009, "trim"))
            P.append(G.band(f"dss{s}", S, (0.074 * s, -0.006, 0.058), (0, 0, 1), 0.02, 0.016, 0.006, "leather"))
        return P

    # ---- 보호가치: 가벼운 판금 흉갑(금 테두리)·둥근 어깨갑·톱니 문장 + 앞 휘장 천 + 장갑 끝동 + 장화 ----
    def protection():
        P = sleeves("r", 0.19, 0.012, "cloth2", cuff_role="metal", cuff_h=0.04, cuff_b=0.01)
        P.append(bodice("r", 0.028, "metal", zlo=0.22))
        P.append(G.band("rbe", S, (0, 0, 0.228), (0, 0, 1), 0.03, 0.016, 0.006, "gold", keep=TORSO))
        P.append(collar("r", "gold", z=0.468, off=0.032, h=0.016))
        P.append(hang("rtb", 0.0, 0.41, 0.235, 0.032, 0.085, "cloth"))   # 휘장 천(가슴)
        P += skirt("r", 0.23, 0.13, (0.122, 0.106), (0.15, 0.13), "cloth", hem_role="gold")
        for s in (1, -1):
            P.append(E["ball"](f"rpd{s}", (0.1 * s, 0.0, 0.445), (0.062, 0.064, 0.042), "metal", (lambda c, s=s: {"upperarm.l" if s > 0 else "upperarm.r": 1.0})))
            P.append(E["ball"](f"rpg{s}", (0.1 * s, 0.0, 0.452), (0.05, 0.052, 0.036), "gold", (lambda c, s=s: {"upperarm.l" if s > 0 else "upperarm.r": 1.0})))
        p, n = front(0, 0.33, 0.05)   # 톱니 문장
        P.append(G.disc("rg0", p, n, 0.022, 0.007, "gold", keep=TORSO)); P.append(G.disc("rg1", p + n * 0.005, n, 0.009, 0.006, "metal", keep=TORSO))
        for i in range(8):
            a = 2 * math.pi * i / 8; P.append(G.slab(f"rgt{i}", p + Vector((0.026 * math.cos(a), 0, 0.026 * math.sin(a))), n, 0.01, 0.01, 0.007, "gold", tilt=-a, keep=TORSO, round_=0.3))
        P += pants("r", 0.235, 0.13, "cloth2", hem=False)
        return P + boots("r", role="metal", cuff="gold")

    # ---- 공정한 입찰: 조끼 + 연미복(꼬리 자락)·회중시계 줄·나비넥타이 + 실크해트(Hat_Top) ----
    def bid():
        P = [shell("bt", lambda c: c.z >= 0.165 and abs(c.x) <= 0.15 and c.z <= NECK, 0.010, "shirt", [("z", 0.165)])]
        P += sleeves("b", 0.19, 0.015, "cloth", cuff_role="shirt", cuff_h=0.022)
        P.append(bodice("b", 0.02, "cloth2", vz=0.33, vk=2.2))   # 조끼
        P.append(bodice("b2", 0.026, "cloth", zlo=0.25, open_w=0.055))   # 연미복 앞판(가운데 트임)
        P += lapels("b", "cloth2", z=0.385, w=0.032, h=0.105, off=0.034, tilt=0.26, x=0.066); P += flaps("b", off=0.03)
        P += skirt("b", 0.255, 0.1, (0.13, 0.115), (0.15, 0.13), "cloth", 210, 330)   # 꼬리
        P += buttons("b", (0.0,), (0.235, 0.275, 0.315), 0.024, r=0.0115)
        pts = []
        for i in range(9):   # 회중시계 줄(처짐)
            x = -0.05 + 0.1 * i / 8; z = 0.285 - 0.025 * math.sin(math.pi * i / 8); p, n = S.into(Vector((x, 0, z)), (0, -1, 0)); pts.append((p + n * 0.024, n))
        P.append(G.strip("bch", pts, 0.012, 0.008, "gold", keep=TORSO))
        p, n = front(0.055, 0.28, 0.026); P.append(G.disc("bw", p, n, 0.014, 0.008, "gold", keep=TORSO))
        p, n = front(0, 0.418, 0.036); P.append(G.slab("bbk", p, n, 0.02, 0.02, 0.017, "gold", keep={"chest"}))
        for s in (1, -1): P.append(G.slab(f"bbw{s}", p + Vector((0.028 * s, 0.002, 0)), n, 0.04, 0.034, 0.013, "ink", tilt=0.25 * s, keep={"chest"}))
        P += pants("b", 0.235, 0.075, "cloth2", off=0.012, hem=False)
        return P + socks_shoes("b", stripe=False, sock_top=0.08)

    # ---- 위계와 위력: 비스듬히 여미는 높은 깃 코트(사선 단추) + 한쪽 어깨 반망토 + 장갑 ----
    def deception():
        P = sleeves("e", 0.19, 0.014, "cloth", cuff_role="ink", cuff_h=0.04, cuff_b=0.008)
        P.append(bodice("e", 0.024, "cloth"))
        P += skirt("e", 0.2, 0.12, (0.128, 0.113), (0.16, 0.135), "cloth", 100, 440, hem_role="cloth2")
        P.append(collar("e", "cloth2", z=0.465, off=0.032, h=0.04))
        pts = []
        for i in range(12):   # 사선 여밈선
            t = i / 11; x = -0.04 + 0.1 * t; z = 0.44 - 0.22 * t; p, n = S.into(Vector((x, 0, z)), (0, -1, 0)); pts.append((p + n * 0.026, n))
        P.append(G.strip("efl", pts, 0.034, 0.012, "cloth2", keep=TORSO))
        for i in range(4):
            t = (i + 0.5) / 4; p, n = front(-0.04 + 0.1 * t, 0.44 - 0.22 * t, 0.042); P.append(G.button(f"eb{i}", p, n, 0.0125, "metal", keep=TORSO))
        p, n = S.into(Vector((-0.09, 0, 0.42)), (0, 0, 1))   # 오른쪽 어깨 반망토
        P.append(G.slab("ecp", p + n * 0.03 + Vector((0, 0.0, -0.01)), n, 0.11, 0.13, 0.012, "cloth2", up=(0, -1, 0), keep={"chest", "upperarm.r"}))
        P += pants("e", 0.235, 0.13, "ink", hem=False)
        return P + boots("e", role="ink", cuff="cloth2")

    # ---- 쟁의 현장: 소매 걷은 셔츠 + 멜빵 작업복(가슴 주머니·멜빵 단추)·공구 허리띠 + 작업 장화 + 노동자 모자(Hat_Cap) ----
    def dispute():
        P = sleeves("u", 0.15, 0.010, "shirt", cuff_h=0.03, cuff_b=0.01)
        P.append(shell("ut", lambda c: c.z >= 0.165 and abs(c.x) <= 0.15 and c.z <= NECK, 0.010, "shirt", [("z", 0.165)]))
        def bib(c): return c.y < -0.02 and abs(c.x) < 0.075 and 0.2 <= c.z <= 0.37
        P.append(shell("ub", bib, 0.022, "cloth", [("x", 0.075), ("x", -0.075), ("z", 0.37), ("z", 0.2)]))
        P.append(G.band("ubt", S, (0, 0, 0.215), (0, 0, 1), 0.022, 0.04, 0.004, "cloth", keep=TORSO))
        P += flaps("u") + straps("u", "cloth", x=0.056)
        for s in (1, -1):
            p, n = front(0.056 * s, 0.36, 0.036); P.append(G.button(f"usb{s}", p, n, 0.013, "metal", keep=TORSO))
        p, n = front(0, 0.3, 0.026); P.append(G.slab("up", p, n, 0.05, 0.04, 0.008, "cloth2", keep=TORSO))
        P += pants("u", 0.215, 0.13, "cloth", off=0.016)
        P += waist("u", 0.215, "leather", off=0.03, h=0.018, buckle="metal")
        for s in (1, -1): p, n = front(0.085 * s, 0.195, 0.035); P.append(G.slab(f"ut{s}", p, n, 0.036, 0.04, 0.016, "leather", keep=TORSO))
        return P + boots("u", top=0.125)

    # ---- 타인 점유: 높은 깃 긴 코트 + 가슴을 엇갈려 감은 쇠사슬 띠·자물쇠 + 장화 ----
    def possession():
        P = sleeves("o", 0.19, 0.015, "cloth", cuff_role="cloth2", cuff_h=0.03)
        P.append(bodice("o", 0.024, "cloth"))
        P.append(collar("o", "cloth2", z=0.462, off=0.034, h=0.04))
        P += skirt("o", 0.22, 0.085, (0.13, 0.115), (0.17, 0.145), "cloth", 115, 425, hem_role="cloth2")
        for s in (1, -1):
            pts = []
            for i in range(10):
                t = i / 9; x = (-0.09 + 0.18 * t) * s; z = 0.43 - 0.2 * t; p, n = S.into(Vector((x, 0, z)), (0, -1, 0)); pts.append((p + n * 0.028, n))
            P.append(G.strip(f"och{s}", pts, 0.024, 0.012, "metal", keep=TORSO))
            for i in range(1, 9, 2):   # 사슬 고리 느낌의 마디
                p, n = pts[i]; P.append(G.disc(f"ocl{s}{i}", p + n * 0.012, n, 0.015, 0.008, "metal", keep=TORSO))
        p, n = front(0, 0.33, 0.05); P.append(G.slab("olk", p, n, 0.046, 0.042, 0.018, "gold", keep=TORSO))
        P.append(G.disc("olh", p + n * 0.006 + Vector((0, 0, 0.026)), n, 0.017, 0.007, "gold", keep=TORSO)); P.append(G.disc("olo", p + n * 0.012 + Vector((0, 0, -0.002)), n, 0.006, 0.005, "ink", keep=TORSO))
        P += waist("o", 0.225, "leather", off=0.03, h=0.02, buckle="metal")
        P += pants("o", 0.235, 0.13, "cloth2", hem=False)
        return P + boots("o", top=0.14)

    # ---- 밤과 낮: 반은 밤(장서복 색)·반은 낮(밝은 천)인 코트, 해·달 브로치, 별 단추 + 장화 ----
    def nightfall():
        P = sleeves("g", 0.19, 0.014, "cloth", cuff_role="gold", cuff_h=0.02)
        P.append(bodice("gn", 0.024, "cloth", side=1))
        P.append(bodice("gd", 0.024, "trim", side=-1))
        P += skirt("gn", 0.2, 0.1, (0.128, 0.113), (0.165, 0.14), "cloth", 270, 450, hem_role="gold")
        P += skirt("gd", 0.2, 0.1, (0.128, 0.113), (0.165, 0.14), "trim", 90, 270, hem_role="gold")
        P.append(collar("g", "gold", z=0.466, off=0.03, h=0.018))
        p, n = front(-0.05, 0.37, 0.028); P.append(G.disc("gsun", p, n, 0.02, 0.011, "gold", keep=TORSO))
        for i in range(8):
            a = 2 * math.pi * i / 8; P.append(G.slab(f"gsr{i}", p + Vector((0.03 * math.cos(a), 0, 0.03 * math.sin(a))), n, 0.011, 0.018, 0.009, "gold", tilt=a - math.pi / 2, keep=TORSO, round_=0.3))
        p, n = front(0.05, 0.37, 0.028); P.append(G.crescent("gmoon", p, n, 0.029, 0.011, "metal", keep=TORSO))
        for z in (0.23, 0.28, 0.33):
            p, n = front(0, z, 0.026); P.append(G.star(f"gst{z}", p, n, 0.018, 0.01, "gold", keep=TORSO))
        P += pants("g", 0.235, 0.13, "cloth2", hem=False)
        return P + boots("g", top=0.13, cuff="gold")

    # ================= 내 노트의 장서복(2026-12-25 작업장): 개념 모양마다 한 벌 =================
    def capelet(tag, z0, z1, r0, r1, role, hem=None, a0=0.0, a1=360.0):   # 어깨를 덮는 짧은 망토
        w = lambda c: {"chest": 1.0} if abs(c.x) < 0.09 else {"chest": 0.55, ("upperarm.l" if c.x > 0 else "upperarm.r"): 0.45}
        prof = [(z0 + (z1 - z0) * t, r0[0] + (r1[0] - r0[0]) * t ** 0.65, r0[1] + (r1[1] - r0[1]) * t ** 0.65) for t in (0, .2, .45, .75, 1)]
        P = [G.drape(tag + "cl", prof, role, w, a0, a1)]
        if hem: P.append(G.drape(tag + "clh", [(z1 + 0.012, r1[0] + 0.004, r1[1] + 0.004), (z1 + 0.002, r1[0] + 0.009, r1[1] + 0.009), (z1 - 0.004, r1[0] + 0.002, r1[1] + 0.002)], hem, w, a0, a1, thick=0.008))
        return P
    # ---- 측량사(순서·단계): 멜빵 작업복 + 말아 올린 셔츠 + 가슴의 줄자·접힌 지도 + 장화 ----
    def surveyor():
        P = sleeves("v", 0.15, 0.010, "shirt", cuff_h=0.03, cuff_b=0.011)
        P.append(bodice("v0", 0.012, "shirt"))
        P.append(shell("vb", lambda c: 0.165 <= c.z <= 0.36 and abs(c.x) <= 0.15 and (c.z < 0.27 or abs(c.x) < 0.075), 0.022, "cloth", [("z", 0.165), ("z", 0.27), ("z", 0.36), ("x", 0.075), ("x", -0.075)]))
        for s in (1, -1):
            pts = [(p + n * 0.02, n) for p, n in G.surface_path(ST, 0.35, 0.455, 0.055 * s, 10)]; P.append(G.strip(f"vs{s}", pts, 0.02, 0.007, "cloth", keep=TORSO))
            p, n = front(0.055 * s, 0.35, 0.026); P.append(G.button(f"vk{s}", p, n, 0.012, "gold", keep=TORSO))
        p, n = front(0, 0.305, 0.026); P.append(G.slab("vpk", p, n, 0.07, 0.045, 0.01, "cloth2", keep=TORSO))
        P.append(G.slab("vmp", p + Vector((0.014, 0.0, 0.027)), n, 0.03, 0.04, 0.008, "trim", tilt=-0.18, keep=TORSO))
        P.append(G.slab("vmq", p + Vector((-0.018, 0.0, 0.027)), n, 0.009, 0.045, 0.009, "gold", tilt=0.1, keep=TORSO, round_=0.5))
        P += waist("v", 0.215, "leather", off=0.028, h=0.022)
        p, n = front(-0.09, 0.2, 0.036); P += [G.disc("vt0", p, n, 0.026, 0.014, "metal", keep=TORSO), G.disc("vt1", p + n * 0.008, n, 0.013, 0.008, "ink", keep=TORSO)]   # 줄자
        p, n = front(0, 0.44, 0.02)
        for s in (1, -1): p, n = front(0.03 * s, 0.437, 0.016); P.append(G.slab(f"vc{s}", p, n, 0.044, 0.032, 0.008, "shirt", tilt=-0.55 * s, keep=TORSO))
        P += pants("v", 0.235, 0.1, "cloth", hem=False)
        return P + boots("v", top=0.12)
    # ---- 탐정(예외·함정): 어깨 망토 달린 긴 외투 + 넥타이 + 돋보기 ----
    def detective():
        P = sleeves("d", 0.19, 0.014, "cloth", cuff_role="cloth2", cuff_h=0.022)
        P.append(shell("dt", lambda c: c.z >= 0.165 and abs(c.x) <= 0.15 and c.z <= NECK, 0.010, "shirt", [("z", 0.165)]))
        P.append(bodice("d", 0.022, "cloth", vz=0.34, vk=2.0))
        P += skirt("d", 0.23, 0.085, (0.126, 0.111), (0.172, 0.145), "cloth", 112, 428, hem_role="cloth2")
        P += capelet("d", 0.475, 0.335, (0.09, 0.095), (0.176, 0.15), "cloth", "cloth2", 104, 436)
        p, n = front(0, 0.43, 0.018); P.append(G.slab("dk", p, n, 0.024, 0.02, 0.012, "ink", keep=TORSO))
        P.append(hang("dtie", 0, 0.42, 0.31, 0.02, 0.022, "ink"))
        P += buttons("d", (0.035, -0.035), (0.21, 0.26), 0.026, role="leather", r=0.011)
        P += waist("d", 0.235, "cloth2", off=0.026, h=0.02, buckle="gold")
        p, n = front(0.085, 0.27, 0.05); o = G.disc("dlens", p, n, 0.024, 0.004, "shirt", keep=TORSO); P += [G.disc("dlr", p - n * 0.003, n, 0.03, 0.007, "gold", keep=TORSO), o]   # 허리에 찬 돋보기
        P.append(G.slab("dlh", p + Vector((0.012, 0, -0.042)), n, 0.01, 0.036, 0.009, "leather", tilt=0.3, keep=TORSO, round_=0.5))
        P += pants("d", 0.235, 0.1, "cloth2", hem=False)
        return P + socks_shoes("d", stripe=False, sock_top=0.1)
    # ---- 광대 학자(닮은 짝): 반씩 다른 마름모 조끼 + 부푼 소매 + 목 주름깃 + 짝짝이 양말 ----
    def harlequin():
        P = [bodice("q1", 0.022, "cloth", side=1), bodice("q2", 0.022, "cloth2", side=-1)]
        P.append(shell("q0", lambda c: c.z >= 0.165 and abs(c.x) <= 0.15 and c.z <= NECK, 0.010, "shirt", [("z", 0.165)]))
        for s in (1, -1):
            r = "cloth2" if s > 0 else "cloth"
            P.append(shell(f"qa{s}", lambda c, s=s: c.x * s > 0.085 and abs(c.x) <= 0.19 and 0.33 <= c.z <= 0.48, 0.012, r, [("x", 0.19 * s), ("x", 0.085 * s)]))
            P.append(G.tube(f"qf{s}", S, (0.085 * s, 0, 0.415), (0.15 * s, 0, 0.415), lambda t: 0.012 + 0.03 * math.sin(math.pi * min(1, t * 0.95 + 0.05)), r, keep=ARMS(s)))
            P.append(G.band(f"qc{s}", S, (0.19 * s, 0, 0.415), (1, 0, 0), 0.016, 0.022, 0.012, "shirt", keep=ARMS(s)))
            for i, z in enumerate((0.225, 0.29, 0.355)):
                p, n = front(0.05 * s, z, 0.026); P.append(G.slab(f"qd{s}{i}", p, n, 0.03, 0.03, 0.007, "gold" if i == 1 else ("cloth2" if s > 0 else "cloth"), tilt=math.pi / 4, keep=TORSO, round_=0.2))
        for i in range(14):   # 주름깃
            a = 2 * math.pi * i / 14; p, n = SN.out((0, 0, 0.462), (math.cos(a), math.sin(a), 0)); P.append(E["ball"](f"qr{i}", tuple(p + n * 0.022), (0.021, 0.021, 0.013), "shirt", lambda c: {"chest": 1.0}))
        P += buttons("q", (0.0,), (0.21, 0.26, 0.31, 0.36), 0.026, r=0.011)
        P += pants("q", 0.235, 0.14, "cloth")
        return P + socks_shoes("q")
    # ---- 도편수(쌓기): 두툼한 누비 조끼 + 넓은 가죽 허리띠·망치 + 걷은 소매 + 무릎 덧댐 ----
    def mason():
        P = sleeves("b", 0.15, 0.012, "trim", cuff_h=0.032, cuff_b=0.012)
        P.append(shell("b0", lambda c: c.z >= 0.165 and abs(c.x) <= 0.15 and c.z <= NECK, 0.010, "trim", [("z", 0.165)]))
        P.append(bodice("b", 0.030, "cloth", zlo=0.2, open_w=0.03))
        for i, z in enumerate((0.25, 0.30, 0.35)): P.append(G.band(f"bq{i}", S, (0, 0, z), (0, 0, 1), 0.030, 0.008, 0.004, "cloth2", keep=TORSO))
        P.append(G.band("bcl", SN, (0, 0, 0.455), (0, 0, 1), 0.036, 0.03, 0.013, "cloth2", keep={"chest"}))
        P += waist("b", 0.21, "leather", off=0.03, h=0.034, buckle="metal")
        p, n = front(0.095, 0.19, 0.04); P += [G.slab("bh0", p, n, 0.013, 0.085, 0.012, "trim", tilt=0.12, keep=TORSO, round_=0.4), G.slab("bh1", p + Vector((-0.006, 0, 0.045)), n, 0.055, 0.024, 0.022, "metal", tilt=0.12, keep=TORSO, round_=0.25)]
        p, n = front(-0.08, 0.185, 0.036); P.append(G.slab("bpk", p, n, 0.046, 0.042, 0.018, "leather", keep=TORSO))
        P += pants("b", 0.235, 0.1, "cloth2", hem=False)
        for s in (1, -1): p, n = front(0.07 * s, 0.135, 0.016); P.append(G.slab(f"bk{s}", p, n, 0.045, 0.034, 0.008, "leather", keep={"upperleg.l", "upperleg.r", "lowerleg.l", "lowerleg.r"}))
        return P + boots("b", top=0.112)
    # ---- 약제사(원인·결과): 흰 실험 가운 + 장서복 색 조끼 + 허리의 약병 셋 + 긴 장갑 ----
    def apothecary():
        P = sleeves("h", 0.165, 0.016, "shirt", cuff_role="shirt", cuff_h=0.022)
        for s in (1, -1): P.append(shell(f"hg{s}", lambda c, s=s: c.x * s > 0.155 and 0.33 <= c.z <= 0.5 and abs(c.x) < 0.33, 0.007, "cloth2", [("x", 0.155 * s)]))
        P.append(bodice("hv", 0.014, "cloth")); P.append(bodice("h", 0.026, "shirt", open_w=0.045))
        P += skirt("h", 0.23, 0.095, (0.132, 0.117), (0.168, 0.143), "shirt", 116, 424)
        P += lapels("h", "shirt", z=0.41, w=0.036, h=0.075, off=0.032, tilt=0.35, x=0.052)
        P += buttons("h", (0.0,), (0.29, 0.33, 0.37), 0.018, r=0.009)
        P += waist("h", 0.245, "leather", off=0.032, h=0.018)
        for i, x in enumerate((-0.085, -0.055, 0.08)):   # 약병
            p, n = front(x, 0.215, 0.046); r = ("cloth", "gold", "cloth")[i]
            P += [E["ball"](f"hb{i}", tuple(p), (0.015, 0.013, 0.02), r, lambda c: {"hips": 1.0}), E["ball"](f"hc{i}", tuple(p + Vector((0, 0, 0.022))), (0.008, 0.008, 0.008), "trim", lambda c: {"hips": 1.0})]
        p, n = front(0, 0.425, 0.02)
        for s in (1, -1): P.append(G.slab(f"ht{s}", p + Vector((0.018 * s, 0, 0)), n, 0.026, 0.022, 0.009, "cloth2", tilt=0.35 * s, keep=TORSO))
        P += pants("h", 0.235, 0.09, "cloth2", hem=False)
        return P + socks_shoes("h", stripe=False, sock_top=0.09)
    # ---- 집배원(목록·나열): 짧은 제복 + 비스듬한 가방끈·편지 가방 + 봉투 + 반바지 ----
    def courier():
        P = sleeves("c", 0.19, 0.014, "cloth", cuff_role="cloth2", cuff_h=0.022)
        P.append(bodice("c", 0.022, "cloth", zlo=0.19))
        P.append(G.band("chm", S, (0, 0, 0.196), (0, 0, 1), 0.024, 0.016, 0.006, "cloth2", keep=TORSO))
        P.append(collar("c", "cloth2", z=0.462, off=0.03, h=0.026)); P += buttons("c", (0.0,), (0.24, 0.29, 0.34, 0.39), 0.026, r=0.01)
        for sg in (-1, 1):   # 앞·뒤로 도는 가방끈
            pts = []
            for i in range(14): t = i / 13; p, n = S.into(Vector((-0.085 + 0.19 * t, 0, 0.45 - 0.235 * t)), (0, sg, 0)); pts.append((p + n * 0.026, n))
            P.append(G.strip(f"cst{sg}", pts, 0.022, 0.007, "leather", keep=TORSO))
        p, n = S.into(Vector((0.1, 0, 0.19)), (0.75, -0.66, 0)); p = p + n * 0.045
        P += [G.slab("cb", p, n, 0.1, 0.08, 0.044, "leather", keep={"hips"}, round_=0.3), G.slab("cbf", p + n * 0.024 + Vector((0, 0, 0.014)), n, 0.104, 0.05, 0.008, "leather", keep={"hips"}), G.disc("cbk", p + n * 0.03 + Vector((0, 0, -0.008)), n, 0.01, 0.006, "gold", keep={"hips"}),
              G.slab("cl0", p + Vector((0, 0, 0.045)), n, 0.062, 0.042, 0.006, "shirt", tilt=0.14, keep={"hips"}, round_=0.2), G.slab("cl1", p + Vector((0.012, 0.004, 0.04)) + n * 0.01, n, 0.055, 0.04, 0.006, "trim", tilt=-0.16, keep={"hips"}, round_=0.2)]
        for s in (1, -1): p, n = S.into(Vector((0.11 * s, 0, 0.41)), (0, 0, 1)); P.append(G.slab(f"cep{s}", p + n * 0.014, n, 0.05, 0.036, 0.012, "gold", up=(0, -1, 0), round_=0.5, keep=ARMS(s)))
        P += pants("c", 0.235, 0.13, "cloth2")
        return P + socks_shoes("c")

    return {"Surveyor": surveyor, "Detective": detective, "Harlequin": harlequin, "Mason": mason, "Apothecary": apothecary, "Courier": courier,
            "Reading": reading, "Judge": judge, "Novice": novice, "Midnight": midnight, "Archivist": archivist, "Panopticon": panopticon,
            "Truth": truth, "Social": social, "Dwelling": dwelling, "Protection": protection, "Bid": bid, "Deception": deception,
            "Dispute": dispute, "Possession": possession, "Nightfall": nightfall}

def HATS(E):
    import bpy, bmesh
    import garments as G
    from dims import HEAD_C
    lathe = E["lathe"]; HC = Vector(HEAD_C); HEAD1 = lambda c: {"head": 1.0}
    def judge_hat():   # 말랑한 납작 모자(머리띠 + 부푼 윗단) + 금 술
        prof = [(0.84, 0.272, 0.262), (0.86, 0.278, 0.268), (0.88, 0.298, 0.288), (0.91, 0.308, 0.297), (0.945, 0.292, 0.282), (0.975, 0.236, 0.228), (0.993, 0.14, 0.135), (0.998, 0.001, 0.001)]
        o = lathe("Hat_Judge_a", prof, "ink", seg=48, weights=HEAD1)
        band = lathe("Hat_Judge_b", [(0.835, 0.268, 0.258), (0.85, 0.276, 0.266), (0.865, 0.27, 0.26)], "gold", seg=48, weights=HEAD1)
        return [o, band]
    def bend(o, z0, k, axis="x"):   # z0 위쪽을 옆(x)·아래로 휘게
        for v in o.data.vertices:
            t = max(0, v.co.z - z0)
            if axis == "x": v.co.x += k * t * t * 6; v.co.z -= k * t * t * 3
        return o
    def night_hat():   # 수면 모자: 도톰한 털 띠 + 옆으로 부드럽게 접혀 늘어진 고깔 + 방울
        P = [lathe("Hat_Night_b", [(0.888, 0.262, 0.255), (0.88, 0.288, 0.28), (0.858, 0.300, 0.291), (0.834, 0.290, 0.281), (0.826, 0.262, 0.254)], "cloth2", seg=48, weights=HEAD1)]
        path = [(0.0, 0.868, 0.272), (0.0, 0.92, 0.262), (0.012, 0.965, 0.236), (0.045, 1.005, 0.2), (0.105, 1.035, 0.158), (0.18, 1.04, 0.118), (0.25, 1.012, 0.086), (0.3, 0.955, 0.06), (0.322, 0.885, 0.04), (0.326, 0.83, 0.026)]
        bm = bmesh.new(); R = []; seg = 32
        for i, (x, z, r) in enumerate(path):   # 휘는 길을 따라 고리를 이어 만든 고깔
            q0, q1 = path[max(0, i - 1)], path[min(len(path) - 1, i + 1)]; d = Vector((q1[0] - q0[0], 0, q1[1] - q0[1])).normalized(); u = Vector((d.z, 0, -d.x)); R.append([bm.verts.new(Vector((x, 0, z)) + u * r * math.cos(2 * math.pi * k / seg) + Vector((0, 0.965, 0)) * r * math.sin(2 * math.pi * k / seg)) for k in range(seg)])
        for p, q in zip(R, R[1:]):
            for k in range(seg): bm.faces.new((p[k], p[(k + 1) % seg], q[(k + 1) % seg], q[k]))
        bm.faces.new(R[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); P.append(E["rigged"](E["new_obj"]("Hat_Night_a", bm, "cloth"), HEAD1))
        P.append(E["ball"]("Hat_Night_p", (0.326, 0, 0.795), (0.046, 0.046, 0.046), "cloth2", HEAD1))
        for k, (x, y, z) in enumerate(((-0.09, -0.243, 0.935), (0.075, -0.225, 0.972))): n = Vector((x, y, z - 0.86)).normalized(); P.append(G.star(f"Hat_Night_s{k}", Vector((x, y, z)) + n * 0.004, n, 0.026, 0.012, "gold", keep={"head"}))
        return P
    def watch_hat():   # 감시관 모자: 띠 + 넓은 윗판 + 챙 + 눈 배지
        crown = lathe("Hat_Watch_a", [(0.83, 0.275, 0.265), (0.87, 0.285, 0.275), (0.92, 0.32, 0.31), (0.945, 0.32, 0.31), (0.955, 0.25, 0.24), (0.96, 0.001, 0.001)], "cloth", seg=48, weights=HEAD1)
        band = lathe("Hat_Watch_b", [(0.828, 0.28, 0.27), (0.845, 0.286, 0.276), (0.865, 0.285, 0.275)], "ink", seg=48, weights=HEAD1)
        P = [crown, band]
        import garments as G
        P.append(G.slab("Hat_Watch_v", Vector((0, -0.24, 0.835)), Vector((0, -0.6, 0.8)), 0.24, 0.12, 0.014, "ink", up=(0, -1, 0), keep={"head"}))
        P.append(G.disc("Hat_Watch_e", Vector((0, -0.29, 0.885)), Vector((0, -1, 0.1)), 0.035, 0.01, "gold", keep={"head"}))
        P.append(G.disc("Hat_Watch_i", Vector((0, -0.296, 0.885)), Vector((0, -1, 0.1)), 0.015, 0.01, "ink", keep={"head"}))
        return P
    def top_hat():   # 작은 실크해트(살짝 기울임)
        brim = lathe("Hat_Top_b", [(0.905, 0.22, 0.21), (0.92, 0.235, 0.225), (0.93, 0.2, 0.19)], "cloth2", seg=48, weights=HEAD1)
        crown = lathe("Hat_Top_a", [(0.92, 0.15, 0.145), (1.0, 0.145, 0.14), (1.07, 0.155, 0.15), (1.075, 0.001, 0.001)], "cloth2", seg=40, weights=HEAD1)
        band = lathe("Hat_Top_c", [(0.93, 0.153, 0.148), (0.95, 0.155, 0.15), (0.965, 0.152, 0.147)], "gold", seg=40, weights=HEAD1)
        import math as m
        for o in (brim, crown, band):
            for v in o.data.vertices:   # x 쪽으로 0.18 라디안 기울임(머리 위 0.9 기준)
                y, z = v.co.x, v.co.z - 0.9; a = -0.18; v.co.x = y * m.cos(a) - z * m.sin(a); v.co.z = 0.9 + y * m.sin(a) + z * m.cos(a)
        return [brim, crown, band]
    def cap_hat():   # 노동자 모자(뉴스보이): 여덟 쪽으로 부푼 윗단 + 짧은 챙 + 꼭지 단추
        crown = lathe("Hat_Cap_a", [(0.842, 0.262, 0.253), (0.862, 0.284, 0.275), (0.895, 0.302, 0.293), (0.93, 0.297, 0.288), (0.965, 0.262, 0.254), (0.99, 0.195, 0.189), (1.004, 0.1, 0.097), (1.007, 0.001, 0.001)], "cloth2", seg=64, weights=HEAD1)
        for v in crown.data.vertices:
            a = math.atan2(v.co.x, -v.co.y); t = min(1, max(0, (v.co.z - 0.85) / 0.05)); k = 1 - 0.035 * t * (1 - abs(math.sin(a * 4))) ** 3; v.co.x *= k; v.co.y *= k   # 쪽 사이 골
            if v.co.z > 0.87: v.co.y -= (v.co.z - 0.87) * 0.32; v.co.z -= max(0, -v.co.y) * 0.1
        band = lathe("Hat_Cap_b", [(0.836, 0.264, 0.255), (0.85, 0.276, 0.267), (0.866, 0.272, 0.263)], "cloth", seg=48, weights=HEAD1)
        visor = G.slab("Hat_Cap_v", Vector((0, -0.262, 0.842)), Vector((0, -0.42, 0.9)), 0.27, 0.115, 0.016, "cloth2", up=(0, -1, 0), keep={"head"})
        return [crown, band, visor, E["ball"]("Hat_Cap_k", (0, -0.045, 1.004), (0.024, 0.024, 0.016), "cloth", HEAD1)]
    import garments as G
    K = {"head"}
    def beret_hat():   # 베레모: 한쪽으로 기운 도톰한 원반 + 꼭지
        c = lathe("Hat_Beret_a", [(0.858, 0.262, 0.252), (0.88, 0.288, 0.278), (0.91, 0.302, 0.292), (0.945, 0.285, 0.275), (0.975, 0.215, 0.208), (0.992, 0.11, 0.105), (0.996, 0.001, 0.001)], "cloth", seg=48, weights=HEAD1)
        for v in c.data.vertices: t = max(0, v.co.z - 0.865); v.co.x += t * 0.4; v.co.z -= max(0, v.co.x) * t * 1.3
        b = lathe("Hat_Beret_b", [(0.852, 0.258, 0.248), (0.866, 0.268, 0.258), (0.878, 0.262, 0.252)], "cloth2", seg=48, weights=HEAD1)
        return [c, b, E["ball"]("Hat_Beret_k", (0.055, 0, 0.995), (0.011, 0.011, 0.024), "cloth2", HEAD1)]
    def deer_hat():   # 사냥모자: 둥근 골 + 앞뒤 챙 + 위로 묶은 귀덮개 리본
        c = lathe("Hat_Deer_a", [(0.835, 0.27, 0.26), (0.88, 0.278, 0.268), (0.93, 0.25, 0.24), (0.965, 0.17, 0.165), (0.98, 0.07, 0.07), (0.982, 0.001, 0.001)], "cloth", seg=48, weights=HEAD1); P = [c]
        for s in (1, -1): P.append(G.slab(f"Hat_Deer_v{s}", Vector((0, -0.255 * s, 0.832)), Vector((0, -0.45 * s, 0.9)), 0.24, 0.12, 0.013, "cloth2", up=(0, -s, 0), keep=K))
        for s in (1, -1): P.append(G.slab(f"Hat_Deer_f{s}", Vector((0.225 * s, 0, 0.915)), Vector((s, 0, 0.45)), 0.13, 0.1, 0.016, "cloth2", up=(0, 0, 1), keep=K))
        for s in (1, -1): P.append(G.slab(f"Hat_Deer_r{s}", Vector((0.03 * s, 0, 0.99)), Vector((0, -0.5, 1)), 0.05, 0.036, 0.012, "cloth2", up=(0, -1, 0.3), tilt=0.35 * s, keep=K))
        return P
    def goggle_hat():   # 이마에 걸친 보호 안경
        P = [lathe("Hat_Goggle_b", [(0.852, 0.252, 0.246), (0.862, 0.262, 0.256), (0.888, 0.254, 0.248), (0.895, 0.243, 0.238)], "leather", seg=48, weights=HEAD1)]
        for s in (1, -1):
            c, n = Vector((0.075 * s, -0.235, 0.876)), Vector((0.3 * s, -1, 0.35)).normalized()
            P += [G.disc(f"Hat_Goggle_r{s}", c, n, 0.058, 0.034, "gold", keep=K), G.disc(f"Hat_Goggle_l{s}", c + n * 0.022, n, 0.045, 0.01, "cloth", keep=K), G.disc(f"Hat_Goggle_h{s}", c + n * 0.03 + Vector((-0.014, 0, 0.014)), n, 0.011, 0.006, "shirt", keep=K)]
        return P
    def jester_hat():   # 두 갈래 광대 모자 + 방울
        P = [lathe("Hat_Jester_b", [(0.835, 0.268, 0.258), (0.852, 0.282, 0.272), (0.872, 0.27, 0.26)], "gold", seg=48, weights=HEAD1)]
        for s, r in ((1, "cloth"), (-1, "cloth2")):
            pts = [(0.075, 0.90, 0.195), (0.12, 0.965, 0.15), (0.2, 1.01, 0.105), (0.29, 0.99, 0.066), (0.335, 0.92, 0.035), (0.34, 0.875, 0.012)]
            for i, ((x0, z0, r0), (x1, z1, r1)) in enumerate(zip(pts, pts[1:])):
                for k in range(3): t = k / 3; P.append(E["ball"](f"Hat_Jester_{s}{i}{k}", ((x0 + (x1 - x0) * t) * s, 0, z0 + (z1 - z0) * t), ((r0 + (r1 - r0) * t),) * 3, r, HEAD1))
            P.append(E["ball"](f"Hat_Jester_p{s}", (0.342 * s, 0, 0.85), (0.03, 0.03, 0.03), "gold", HEAD1))
        return P
    def hard_hat():   # 안전모: 둥근 골·세 줄 마루·짧은 챙
        P = [lathe("Hat_Hard_a", [(0.838, 0.282, 0.272), (0.88, 0.282, 0.272), (0.93, 0.255, 0.245), (0.97, 0.18, 0.175), (0.99, 0.08, 0.078), (0.993, 0.001, 0.001)], "gold", seg=48, weights=HEAD1),
             lathe("Hat_Hard_b", [(0.83, 0.285, 0.275), (0.838, 0.308, 0.305), (0.846, 0.285, 0.275)], "gold", seg=48, weights=HEAD1)]
        for x in (-0.07, 0, 0.07):
            pts = []
            for i in range(15): a = math.radians(-78 + 156 * i / 14); k = math.sqrt(1 - (x / 0.285) ** 2); pts.append((Vector((x, -0.27 * math.sin(-a) * k * -1, 0.845 + 0.148 * math.cos(a) * k)), Vector((x, math.sin(a), math.cos(a) * 1.5)).normalized()))
            P.append(G.strip(f"Hat_Hard_s{x}", pts, 0.024, 0.012, "cloth", weights=HEAD1))
        P.append(G.slab("Hat_Hard_v", Vector((0, -0.285, 0.838)), Vector((0, -0.4, 0.9)), 0.23, 0.09, 0.012, "gold", up=(0, -1, 0), keep=K)); return P
    def post_hat():   # 집배원 모자: 낮은 원통 + 검은 챙 + 봉투 배지
        P = [lathe("Hat_Post_a", [(0.835, 0.27, 0.26), (0.9, 0.275, 0.265), (0.945, 0.285, 0.275), (0.955, 0.26, 0.25), (0.957, 0.001, 0.001)], "cloth", seg=48, weights=HEAD1),
             lathe("Hat_Post_b", [(0.832, 0.273, 0.263), (0.85, 0.281, 0.271), (0.868, 0.276, 0.266)], "cloth2", seg=48, weights=HEAD1),
             G.slab("Hat_Post_v", Vector((0, -0.25, 0.835)), Vector((0, -0.6, 0.8)), 0.24, 0.11, 0.013, "ink", up=(0, -1, 0), keep=K)]
        c, n = Vector((0, -0.283, 0.905)), Vector((0, -1, 0)); P += [G.slab("Hat_Post_e", c, n, 0.078, 0.052, 0.012, "shirt", keep=K, round_=0.2), G.disc("Hat_Post_s", c + n * 0.009, n, 0.012, 0.007, "gold", keep=K)]; return P
    return {"Beret": beret_hat, "Deer": deer_hat, "Goggle": goggle_hat, "Jester": jester_hat, "Hard": hard_hat, "Post": post_hat, "Judge": judge_hat, "Night": night_hat, "Watch": watch_hat, "Top": top_hat, "Cap": cap_hat}

def ACCS(E):
    """얼굴·머리 장신구(Acc_<이름>, look.acc): 넷째 사서부터 하나씩. 머리 뼈에 고정"""
    from dims import HEAD_C
    S = G.Surf([E["BODY"]], keep=lambda c: c.z > 0.5); K = {"head"}; HEAD1 = lambda c: {"head": 1.0}; EX, EZ = 0.092, 0.635   # 눈 자리(build.py decal)
    def face(x, z, off):
        p, n = S.into(Vector((x, 0, z)), (0, -1, 0), 0.5); return p + n * off, n
    def loop(name, c, n, r, t, role, seg=28, ry=None):   # 고리(안경테)
        import bpy
        bpy.ops.mesh.primitive_torus_add(major_segments=seg, minor_segments=8, major_radius=r, minor_radius=t); o = bpy.context.object; o.name = name
        o.data.transform(G.frame(c, n, (0, 0, 1)) @ G.Matrix.Diagonal((1, (ry or r) / r, 1, 1))); o.data.materials.append(E["mat"](role))
        for p in o.data.polygons: p.use_smooth = True
        return E["rigged"](o, HEAD1)
    def temple(tag, s, z, role):   # 안경다리: 눈 옆 → 귀
        pts = []
        for i in range(9): a = math.radians(28 + 62 * i / 8) * s; p, n = S.out((HEAD_C[0], HEAD_C[1], z), (math.sin(a), -math.cos(a), 0)); pts.append((p + n * (0.03 - 0.014 * i / 8), n))
        return G.strip(f"{tag}t{s}", pts, 0.008, 0.006, role, weights=HEAD1)
    def glasses(role="ink", ry=None, r=0.058):
        def f():
            P = []
            for s in (1, -1): c, n = face(EX * s, EZ, 0.022); P += [loop(f"gl{s}", c, (n + Vector((0, -1.4, 0))).normalized(), r, 0.0052, role, ry=ry), temple("gl", s, EZ + 0.01, role)]
            c, n = face(0, EZ + 0.012, 0.024); P.append(G.slab("glb", c, n, 0.034, 0.008, 0.007, role, keep=K, round_=0.5)); return P
        return f
    def monocle():
        c, n = face(EX, EZ, 0.022); P = [loop("mn", c, (n + Vector((0, -1.4, 0))).normalized(), 0.06, 0.006, "gold")]; pts = []
        for i in range(10): t = i / 9; p, m = face(0.13 + 0.035 * t, EZ - 0.045 - 0.075 * t - 0.02 * math.sin(math.pi * t), 0.014); pts.append((p, m))
        P.append(G.strip("mnc", pts, 0.005, 0.004, "gold", weights=HEAD1)); return P
    def patch():
        c, n = face(-EX, EZ, 0.012); P = [G.slab("pt", c, (n + Vector((0, -1.2, 0))).normalized(), 0.1, 0.105, 0.012, "ink", keep=K, round_=0.5)]
        for sg in (1, -1):   # 비스듬한 끈
            pts = []
            for i in range(12): a = math.radians((-20 - 80 * i / 11) if sg > 0 else (-14 + 100 * i / 11)); z = (EZ + 0.03 + 0.02 * i / 11) if sg > 0 else (EZ + 0.045 + 0.14 * i / 11); p, m = S.out((HEAD_C[0], HEAD_C[1], z), (math.sin(a), -math.cos(a), 0)); pts.append((p + m * 0.012, m))
            P.append(G.strip(f"pts{sg}", pts, 0.012, 0.006, "ink", weights=HEAD1))
        return P
    def on_hair(th, z, out=0.045):   # 머리카락 겉(머리 표면에서 out 만큼 밖)
        a = math.radians(th); p, n = S.out((HEAD_C[0], HEAD_C[1], z), (math.sin(a), -math.cos(a), 0)); d = (p - Vector(HEAD_C)).normalized(); return p + d * out, d
    def flower():
        c, d = on_hair(48, 0.80); P = [G.disc("fl0", c + d * 0.012, d, 0.014, 0.014, "gold", keep=K)]; M = G.frame(c, d, (0, 0, 1))
        for i in range(5): a = 2 * math.pi * i / 5 + 0.3; q = M @ Vector((0.028 * math.cos(a), 0.028 * math.sin(a), 0.004)); P.append(E["ball"](f"fl{i + 1}", tuple(q), (0.02, 0.02, 0.02), "cloth", HEAD1))
        q = M @ Vector((0.045, -0.03, -0.004)); P.append(G.slab("fll", q, d, 0.036, 0.02, 0.008, "cloth2", tilt=-0.6, keep=K, round_=0.5)); return P
    def ribbon():
        c, d = on_hair(-58, 0.80, 0.066); P = [E["ball"]("rb0", tuple(c + d * 0.012), (0.024, 0.024, 0.024), "cloth2", HEAD1)]
        for s in (1, -1): q = c + G.frame(c, d, (0, 0, 1)).to_3x3() @ Vector((0.054 * s, 0.01, 0)); P += [G.slab(f"rb{s}", q, d, 0.08, 0.066, 0.026, "cloth", tilt=0.22 * s, keep=K, round_=0.45), G.slab(f"rc{s}", q + Vector((-0.016 * s, 0, -0.056)), d, 0.03, 0.07, 0.012, "cloth", tilt=-0.35 * s, keep=K)]
        return P
    def phones():   # 헤드폰
        P = []; pts = []
        for i in range(21): a = math.radians(-92 + 184 * i / 20); d = Vector((math.sin(a), 0.03, math.cos(a))).normalized(); pts.append((Vector(HEAD_C) + Vector((d.x * 0.285, 0.012, d.z * 0.282)), d))
        P.append(G.strip("hp", pts, 0.032, 0.014, "cloth2", weights=HEAD1))
        for s in (1, -1): c = Vector((0.272 * s, 0.005, 0.69)); P += [G.disc(f"hp0{s}", c, (s, 0, 0), 0.066, 0.05, "cloth", keep=K), G.disc(f"hp1{s}", c + Vector((0.026 * s, 0, 0)), (s, 0, 0), 0.036, 0.012, "gold", keep=K)]
        return P
    def quill():   # 귀 뒤에 꽂은 깃펜
        c, d = on_hair(82, 0.735, 0.035); up = Vector((0.12, 0.62, 0.78)).normalized(); P = []
        P.append(G.slab("ql0", c, d, 0.008, 0.16, 0.008, "gold", up=up, keep=K, round_=0.5))
        for i in range(5): t = i / 4; P.append(G.slab(f"ql{i + 1}", c + up * (0.05 + 0.095 * t), d, 0.044 - 0.02 * abs(t - 0.35), 0.036, 0.009, "shirt", up=up, tilt=0.12 * (1 if i % 2 else -1), keep=K, round_=0.4))
        return P
    return {"Round": glasses("gold", r=0.062), "Half": glasses("metal", ry=0.036, r=0.056), "Monocle": monocle, "Patch": patch, "Flower": flower, "Ribbon": ribbon, "Phones": phones, "Quill": quill}

def FACES(E):
    """표정(Face_<이름>): 뜬 눈 위에 덮는 살색 판 + 감은 눈 획. js/stage/characters.js 가 잠깐씩 보이게 켠다(깜빡임·맞음·기쁨)"""
    import bpy, bmesh
    from mathutils.bvhtree import BVHTree
    B = E["BODY"]; sk = [i for i, m in enumerate(B.data.materials) if m and m.name.split(".")[0] == "skin"]; vs = [B.matrix_world @ v.co for v in B.data.vertices]; fs = [list(q.vertices) for q in B.data.polygons if q.material_index in sk]; T = BVHTree.FromPolygons(vs, fs)
    EX, EZ = 0.0918, 0.6353; HEAD1 = lambda c: {"head": 1.0}; M = {n: bpy.data.materials[n] for n in ("skin", "line", "blush")}
    def y(x, z): h = T.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0))); return h[0].y if h[0] is not None else -0.2
    def put(name, bm, m, off):
        for v in bm.verts: v.co.y = y(v.co.x, v.co.z) - off
        bm.normal_update()
        if sum(f.normal.y * f.calc_area() for f in bm.faces) > 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
        me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); me.materials.append(M[m])
        for q in me.polygons: q.use_smooth = True
        return E["rigged"](o, HEAD1)
    def lid(s):   # 눈을 덮는 살색 타원(속눈썹 끝까지)
        bm = bmesh.new(); cx, cz, w, h = EX * s + 0.002 * s, EZ + 0.003, 0.053, 0.0605; c = bm.verts.new((cx, 0, cz)); R = []
        for k in range(1, 6): R.append([bm.verts.new((cx + w * k / 5 * math.cos(2 * math.pi * i / 28), 0, cz + h * k / 5 * math.sin(2 * math.pi * i / 28))) for i in range(28)])
        for i in range(28): bm.faces.new((c, R[0][(i + 1) % 28], R[0][i]))
        for a, b in zip(R, R[1:]):
            for i in range(28): bm.faces.new((a[i], a[(i + 1) % 28], b[(i + 1) % 28], b[i]))
        return put(f"lid{s}", bm, "skin", 0.0066)
    def line(name, pts, wid, m="line", off=0.0078):
        bm = bmesh.new(); L, R = [], []; n = len(pts)
        for i, (x, z) in enumerate(pts):
            a, b = pts[max(0, i - 1)], pts[min(n - 1, i + 1)]; dx, dz = b[0] - a[0], b[1] - a[1]; k = math.hypot(dx, dz) or 1; w = wid(i / (n - 1)) / 2; L.append(bm.verts.new((x - dz / k * w, 0, z + dx / k * w))); R.append(bm.verts.new((x + dz / k * w, 0, z - dx / k * w)))
        for i in range(n - 1): bm.faces.new((L[i], L[i + 1], R[i + 1], R[i]))
        return put(name, bm, m, off)
    def arc(s, dz, bow, w=0.04): return [((EX + (-w + 2 * w * i / 14)) * s, EZ + dz + bow * (1 - (i / 7 - 1) ** 2)) for i in range(15)]
    fat = lambda k: (lambda t: k * (0.35 + 0.65 * math.sin(math.pi * t) ** 0.6))
    def oval(name, cx, cz, w, h, m, off):
        bm = bmesh.new(); c = bm.verts.new((cx, 0, cz)); R = [bm.verts.new((cx + w * math.cos(2 * math.pi * i / 18), 0, cz + h * math.sin(2 * math.pi * i / 18))) for i in range(18)]
        for i in range(18): bm.faces.new((c, R[(i + 1) % 18], R[i]))
        return put(name, bm, m, off)
    def blink(): return [f(s) for s in (1, -1) for f in (lid, lambda s: line(f"bl{s}", arc(s, -0.012, -0.012), fat(0.011)))]
    def happy(): return [f(s) for s in (1, -1) for f in (lid, lambda s: line(f"hp{s}", arc(s, -0.012, 0.028, 0.036), fat(0.0125)))] + [oval("hm0", 0, 0.553, 0.017, 0.0125, "line", 0.004), oval("hm1", 0, 0.5475, 0.0105, 0.006, "blush", 0.0052)]
    def hurt():
        P = []
        for s in (1, -1):
            P.append(lid(s)); a, b, c = ((EX + 0.034) * s, EZ + 0.024), ((EX - 0.03) * s, EZ - 0.004), ((EX + 0.034) * s, EZ - 0.03)
            pts = [(a[0] + (b[0] - a[0]) * t / 7, a[1] + (b[1] - a[1]) * t / 7) for t in range(8)] + [(b[0] + (c[0] - b[0]) * t / 7, b[1] + (c[1] - b[1]) * t / 7) for t in range(1, 8)]; P.append(line(f"hu{s}", pts, fat(0.0115)))
        return P + [oval("hum", 0, 0.553, 0.0115, 0.0135, "line", 0.004)]
    def lash():   # 속눈썹(여자 사서만, look.lash): 위 눈테를 따라 도톰하고 바깥 끝이 살짝 올라감
        P = []
        for s in (1, -1):
            pts = [(EX * s + 0.0428 * math.cos(a) * s, EZ + 0.0027 + 0.0536 * math.sin(a)) for a in (math.radians(158 - 136 * i / 18) for i in range(19))] + [((EX + 0.05) * s, EZ + 0.027)]
            P.append(line(f"la{s}", pts, lambda t: 0.0036 + 0.012 * math.sin(math.pi * min(1, t * 0.62 + 0.08)) * (1 if t < 0.96 else 0.35), off=0.0056))
        return P
    return {"Lash": lash, "Blink": blink, "Happy": happy, "Hurt": hurt}
