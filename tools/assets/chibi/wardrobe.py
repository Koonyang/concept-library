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

    return {"Reading": reading, "Judge": judge}

def HATS(E):
    from dims import HEAD_C
    lathe = E["lathe"]; HC = Vector(HEAD_C); HEAD1 = lambda c: {"head": 1.0}
    def judge_hat():   # 말랑한 납작 모자(머리띠 + 부푼 윗단) + 금 술
        prof = [(0.84, 0.272, 0.262), (0.86, 0.278, 0.268), (0.875, 0.30, 0.29), (0.9, 0.312, 0.30), (0.925, 0.29, 0.28), (0.945, 0.22, 0.21), (0.955, 0.12, 0.115), (0.958, 0.001, 0.001)]
        o = lathe("Hat_Judge_a", prof, "ink", seg=48, weights=HEAD1)
        band = lathe("Hat_Judge_b", [(0.835, 0.268, 0.258), (0.85, 0.276, 0.266), (0.865, 0.27, 0.26)], "gold", seg=48, weights=HEAD1)
        return [o, band]
    return {"Judge": judge_hat}
