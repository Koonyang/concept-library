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
        for s in (1, -1):   # 셔츠 깃(V 안쪽에서 바깥으로 벌어짐)
            p, n = front(0.03 * s, 0.437, 0.016); P.append(G.slab(f"rk{s}", p, n, 0.046, 0.034, 0.008, "shirt", tilt=-0.55 * s, keep=TORSO))
        p, n = front(0, 0.408, 0.02)   # 리본 타이: 매듭 + 날개 둘
        P.append(G.slab("rt", p, n, 0.018, 0.016, 0.012, "cloth2", keep=TORSO))
        for s in (1, -1): P.append(G.slab(f"rt{s}", p + Vector((0.02 * s, 0.002, 0)), n, 0.026, 0.022, 0.008, "cloth2", tilt=0.35 * s, keep=TORSO))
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
            p, n = front(0.011 * s, 0.43, 0.02); P.append(G.slab(f"jt{s}", p, n, 0.018, 0.05, 0.005, "shirt", tilt=0.06 * s, keep={"chest"}))
        p, n = front(0, 0.462, 0.017); P.append(G.slab("jtc", p, n, 0.05, 0.014, 0.008, "shirt", keep={"chest"}))   # 깃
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
    def hang(tag, x, z0, z1, off, w, role, t=0.006, surf=None, n=14):   # 몸 앞을 따라 늘어진 띠(영대·스카프 끝·앞섶선)
        pts = [(p + nr * off, nr) for p, nr in G.surface_path(surf or S, z0, z1, x, n)]
        return G.strip(tag, pts, w, t, role, keep=TORSO)

    # ---- 초보 사서: 소매 걷은 셔츠 + 장서복 색 앞치마(주머니·연필·허리끈 리본) + 반바지 + 양말 ----
    def novice():
        P = sleeves("n", 0.15, 0.010, "shirt", cuff_h=0.03, cuff_b=0.01)
        P.append(shell("nt", lambda c: c.z >= 0.165 and abs(c.x) <= 0.15 and c.z <= NECK, 0.010, "shirt", [("z", 0.165)]))
        for s in (1, -1): p, n = front(0.03 * s, 0.437, 0.016); P.append(G.slab(f"nk{s}", p, n, 0.044, 0.032, 0.008, "shirt", tilt=-0.55 * s, keep=TORSO))
        def apron(c): return c.y < -0.02 and abs(c.x) < 0.085 and 0.17 <= c.z <= 0.39
        P.append(shell("na", apron, 0.022, "cloth", [("x", 0.085), ("x", -0.085), ("z", 0.39), ("z", 0.17)]))
        P += skirt("nas", 0.2, 0.12, (0.125, 0.112), (0.15, 0.13), "cloth", 40, 140, hem_role="cloth2")   # 앞치마 아랫자락(앞만)
        for s in (1, -1): P.append(hang(f"ns{s}", 0.07 * s, 0.47, 0.39, 0.02, 0.016, "cloth"))   # 어깨끈
        P += waist("n", 0.215, "cloth2", off=0.026, h=0.016, buckle=None)
        p, n = front(0, 0.29, 0.024); P.append(G.slab("np", p, n, 0.08, 0.05, 0.009, "cloth2", keep=TORSO))   # 큰 주머니
        P.append(G.slab("npc", p + Vector((-0.022, 0, 0.03)), n, 0.008, 0.045, 0.008, "gold", keep=TORSO, round_=0.5))   # 연필
        for s in (1, -1):   # 등 뒤 리본
            p, n = S.into(Vector((0.02 * s, 0, 0.215)), (0, 1, 0)); P.append(G.slab(f"nr{s}", p + n * 0.03, n, 0.04, 0.03, 0.01, "cloth2", tilt=0.4 * s, keep=TORSO))
        P += pants("n", 0.235, 0.13, "cloth2")
        return P + socks_shoes("n", stripe=False)

    # ---- 심야 사서: 별 단추 잠옷 겉옷(긴 자락·초승달 브로치) + 수면 모자(Hat_Night) ----
    def midnight():
        P = sleeves("m", 0.19, 0.014, "cloth", cuff_role="cloth2", cuff_h=0.028, cuff_b=0.01)
        P += skirt("m", 0.26, 0.1, (0.118, 0.103), (0.17, 0.145), "cloth", hem_role="cloth2")
        P.append(collar("m", "cloth2", z=0.462, off=0.032, h=0.03))
        for z in (0.24, 0.3, 0.36):
            p, n = front(0, z, 0.02); P.append(G.star(f"mst{z}", p, n, 0.016, 0.007, "gold", keep=TORSO))
        p, n = front(0.055, 0.37, 0.02); P.append(G.crescent("mmo", p, n, 0.022, 0.007, "gold", keep=TORSO))
        p, n = front(0.05, 0.27, 0.02); P.append(G.slab("mpk", p, n, 0.045, 0.04, 0.008, "cloth2", keep=TORSO))
        P += pants("m", 0.2, 0.075, "cloth2", off=0.012)
        return P + socks_shoes("m", stripe=False, sock_top=0.08)

    # ---- 소장관: 두 줄 금단추 제복(옷깃 접힘·견장·허리띠 열쇠 꾸러미·뒷자락) + 긴 장화 ----
    def archivist():
        P = sleeves("a", 0.19, 0.014, "cloth", cuff_role="gold", cuff_h=0.018)
        P.append(bodice("a", 0.024, "cloth", vz=0.36, vk=2.0))
        P += lapels("a", "cloth2", z=0.415, w=0.038, h=0.07, tilt=0.45, x=0.035)
        P += buttons("a", (0.03, -0.03), (0.22, 0.27, 0.32), 0.026)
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
            P.append(hang(f"tst{s}", 0.045 * s, 0.46, 0.17, 0.024, 0.03, "cloth2", t=0.007))   # 영대
            p, n = front(0.045 * s, 0.175, 0.03); P.append(G.slab(f"tsf{s}", p, n, 0.032, 0.02, 0.01, "gold", keep=TORSO))   # 술
            p, n = front(0.045 * s, 0.38, 0.032); P.append(G.star(f"tss{s}", p, n, 0.012, 0.006, "gold", keep=TORSO))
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
        for x in (-0.06, 0.06):   # 꽈배기 줄
            P.append(hang(f"dk{x}", x, 0.42, 0.21, 0.022, 0.014, "cloth2", t=0.006))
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
        P.append(hang("rtb", 0.0, 0.4, 0.23, 0.034, 0.07, "cloth", t=0.006))   # 휘장 천(가슴)
        P += skirt("r", 0.23, 0.13, (0.122, 0.106), (0.15, 0.13), "cloth", hem_role="gold")
        for s in (1, -1):
            P.append(E["ball"](f"rpd{s}", (0.1 * s, 0.0, 0.445), (0.062, 0.064, 0.042), "metal", (lambda c, s=s: {"upperarm.l" if s > 0 else "upperarm.r": 1.0})))
            P.append(E["ball"](f"rpg{s}", (0.1 * s, 0.0, 0.452), (0.05, 0.052, 0.036), "gold", (lambda c, s=s: {"upperarm.l" if s > 0 else "upperarm.r": 1.0})))
        p, n = front(0, 0.33, 0.042)   # 톱니 문장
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
        P += lapels("b", "ink", z=0.40, w=0.03, h=0.08, tilt=0.35, x=0.058)
        P += skirt("b", 0.255, 0.1, (0.13, 0.115), (0.15, 0.13), "cloth", 210, 330)   # 꼬리
        P += buttons("b", (0.0,), (0.24, 0.28, 0.32), 0.022, r=0.008)
        pts = []
        for i in range(9):   # 회중시계 줄(처짐)
            x = -0.05 + 0.1 * i / 8; z = 0.285 - 0.025 * math.sin(math.pi * i / 8); p, n = S.into(Vector((x, 0, z)), (0, -1, 0)); pts.append((p + n * 0.024, n))
        P.append(G.strip("bch", pts, 0.004, 0.004, "gold", keep=TORSO))
        p, n = front(0.055, 0.28, 0.026); P.append(G.disc("bw", p, n, 0.014, 0.008, "gold", keep=TORSO))
        p, n = front(0, 0.43, 0.022); P.append(G.slab("bbk", p, n, 0.014, 0.014, 0.01, "ink", keep=TORSO))
        for s in (1, -1): P.append(G.slab(f"bbw{s}", p + Vector((0.017 * s, 0.002, 0)), n, 0.024, 0.02, 0.008, "ink", tilt=0.3 * s, keep=TORSO))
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
        P.append(G.strip("efl", pts, 0.014, 0.005, "cloth2", keep=TORSO))
        for i in range(4):
            t = (i + 0.5) / 4; p, n = front(-0.04 + 0.1 * t + 0.016, 0.44 - 0.22 * t, 0.03); P.append(G.button(f"eb{i}", p, n, 0.008, "metal", keep=TORSO))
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
        for s in (1, -1):
            pts = []
            for i in range(13):   # 멜빵: 앞 → 어깨 → 등. 몸 속에서 밖으로 쏘아 몸통 표면에(위에서 쏘면 머리·턱에 걸려 얼굴로 솟았다)
                t = i / 12; y = -1 + 2 * t
                p, n = ST.out(Vector((0.07 * s, 0, 0.37 + 0.03 * math.sin(math.pi * t))), (0, y * 0.9, math.sin(math.pi * t) + 0.05)); pts.append((p + n * 0.02, n))
            P.append(G.strip(f"us{s}", pts, 0.018, 0.005, "cloth", keep=TORSO))
            p, n = front(0.055 * s, 0.36, 0.03); P.append(G.button(f"usb{s}", p, n, 0.01, "metal", keep=TORSO))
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
            P.append(G.strip(f"och{s}", pts, 0.016, 0.006, "metal", keep=TORSO))
            for i in range(1, 9, 2):   # 사슬 고리 느낌의 마디
                p, n = pts[i]; P.append(G.disc(f"ocl{s}{i}", p + n * 0.004, n, 0.008, 0.005, "metal", keep=TORSO))
        p, n = front(0, 0.33, 0.034); P.append(G.slab("olk", p, n, 0.03, 0.028, 0.012, "gold", keep=TORSO))
        P.append(G.disc("olh", p + n * 0.006 + Vector((0, 0, 0.02)), n, 0.011, 0.004, "gold", keep=TORSO))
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
        p, n = front(-0.05, 0.37, 0.028); P.append(G.disc("gsun", p, n, 0.016, 0.007, "gold", keep=TORSO))
        for i in range(8):
            a = 2 * math.pi * i / 8; P.append(G.slab(f"gsr{i}", p + Vector((0.024 * math.cos(a), 0, 0.024 * math.sin(a))), n, 0.006, 0.012, 0.005, "gold", tilt=a - math.pi / 2, keep=TORSO, round_=0.3))
        p, n = front(0.05, 0.37, 0.028); P.append(G.crescent("gmoon", p, n, 0.02, 0.007, "metal", keep=TORSO))
        for z in (0.23, 0.28, 0.33):
            p, n = front(0, z, 0.026); P.append(G.star(f"gst{z}", p, n, 0.011, 0.006, "gold", keep=TORSO))
        P += pants("g", 0.235, 0.13, "cloth2", hem=False)
        return P + boots("g", top=0.13, cuff="gold")

    return {"Reading": reading, "Judge": judge, "Novice": novice, "Midnight": midnight, "Archivist": archivist, "Panopticon": panopticon,
            "Truth": truth, "Social": social, "Dwelling": dwelling, "Protection": protection, "Bid": bid, "Deception": deception,
            "Dispute": dispute, "Possession": possession, "Nightfall": nightfall}

def HATS(E):
    from dims import HEAD_C
    lathe = E["lathe"]; HC = Vector(HEAD_C); HEAD1 = lambda c: {"head": 1.0}
    def judge_hat():   # 말랑한 납작 모자(머리띠 + 부푼 윗단) + 금 술
        prof = [(0.84, 0.272, 0.262), (0.86, 0.278, 0.268), (0.875, 0.30, 0.29), (0.9, 0.312, 0.30), (0.925, 0.29, 0.28), (0.945, 0.22, 0.21), (0.955, 0.12, 0.115), (0.958, 0.001, 0.001)]
        o = lathe("Hat_Judge_a", prof, "ink", seg=48, weights=HEAD1)
        band = lathe("Hat_Judge_b", [(0.835, 0.268, 0.258), (0.85, 0.276, 0.266), (0.865, 0.27, 0.26)], "gold", seg=48, weights=HEAD1)
        return [o, band]
    def bend(o, z0, k, axis="x"):   # z0 위쪽을 옆(x)·아래로 휘게
        for v in o.data.vertices:
            t = max(0, v.co.z - z0)
            if axis == "x": v.co.x += k * t * t * 6; v.co.z -= k * t * t * 3
        return o
    def night_hat():   # 수면 모자: 털 띠 + 옆으로 늘어진 뿔 + 방울
        band = lathe("Hat_Night_b", [(0.875, 0.27, 0.262), (0.855, 0.3, 0.29), (0.83, 0.29, 0.28), (0.82, 0.26, 0.25)], "cloth2", seg=48, weights=HEAD1)
        cone = lathe("Hat_Night_a", [(0.86, 0.275, 0.265), (0.92, 0.25, 0.24), (0.98, 0.18, 0.17), (1.04, 0.11, 0.105), (1.1, 0.05, 0.05), (1.14, 0.012, 0.012)], "cloth", seg=40, weights=HEAD1)
        bend(cone, 0.93, 1.6)
        tip = max((cone.matrix_world @ v.co for v in cone.data.vertices), key=lambda c: c.x)
        pom = E["ball"]("Hat_Night_p", (tip.x + 0.01, tip.y, tip.z - 0.02), (0.045, 0.045, 0.045), "cloth2", HEAD1)
        return [band, cone, pom]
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
    def cap_hat():   # 노동자 모자(뉴스보이): 부푼 윗단 + 챙 + 꼭지 단추
        crown = lathe("Hat_Cap_a", [(0.83, 0.272, 0.262), (0.87, 0.3, 0.29), (0.91, 0.305, 0.3), (0.94, 0.25, 0.24), (0.955, 0.12, 0.115), (0.958, 0.001, 0.001)], "cloth2", seg=48, weights=HEAD1)
        for v in crown.data.vertices:   # 앞으로 살짝 쏠림
            if v.co.z > 0.86: v.co.y -= (v.co.z - 0.86) * 0.35
        import garments as G
        visor = G.slab("Hat_Cap_v", Vector((0, -0.245, 0.83)), Vector((0, -0.5, 0.85)), 0.22, 0.1, 0.012, "cloth2", up=(0, -1, 0), keep={"head"})
        btn = E["ball"]("Hat_Cap_k", (0, -0.035, 0.96), (0.022, 0.022, 0.014), "cloth", HEAD1)
        return [crown, visor, btn]
    return {"Judge": judge_hat, "Night": night_hat, "Watch": watch_hat, "Top": top_hat, "Cap": cap_hat}
