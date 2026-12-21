/* 전용 책장 모션(2026-12-03): 책장 id → (F, ctx) => Promise
   ctx = { speed, tween(ms, fn(k)) → Promise(건너뛰면 fn(1)로 바로 끝), flash(worldPos) }
   규칙: 건너뛰기·빨리 감기 어느 쪽이든 끝나면 몸 방향·높이·크기가 시작 때로 돌아와야 한다 */
const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

/* 위계와 위력(등 뒤의 거울): 뒤로 돌아 웅크리고 등의 거울로 막는다 → 번쩍 → 정면 복귀 */
export async function mirrorBlock(F, ctx) {
  const o = F.obj, sp = ctx.speed || 1, ry0 = o.rotation.y, y0 = o.position.y, sy0 = o.scale.y, sx0 = o.scale.x;
  const pose = (turn, crouch) => { o.rotation.y = ry0 + Math.PI * turn; o.position.y = y0 - 0.06 * crouch; o.scale.y = sy0 * (1 - 0.1 * crouch); o.scale.x = o.scale.z = sx0 * (1 + 0.04 * crouch); };
  try {
    await ctx.tween(150 / sp, k => pose(ease(k), ease(k)));   /* 뒤돌며 웅크림 */
    F.act("Block", { once: true, speed: sp, fadeMs: 40 });
    const m = F.parts && F.parts.mirror; if (m && ctx.flash) { m.updateMatrixWorld(true); ctx.flash(m.getWorldPosition(m.position.clone().set(0, 0, 0))); }
    await ctx.tween(260 / sp, () => pose(1, 1));               /* 막고 버팀 */
    await ctx.tween(160 / sp, k => pose(1 - ease(k), 1 - ease(k)));   /* 정면으로 */
  } finally { pose(0, 0); }
}

/* 표본 추출(신뢰 구간): 주사위를 굴리듯 제자리에서 한 바퀴 돌며 몸을 낮춤 → 돌던 힘으로 막고 지팡이 끝이 번쩍 → 한 번 더 작게 튀어 오르며 정면 복귀(폭주처럼 한 번 더) */
export async function intervalBlock(F, ctx) {
  const o = F.obj, sp = ctx.speed || 1, ry0 = o.rotation.y, y0 = o.position.y, sy0 = o.scale.y, sx0 = o.scale.x;
  const pose = (turn, crouch, hop) => { o.rotation.y = ry0 + Math.PI * 2 * turn; o.position.y = y0 - 0.05 * crouch + 0.12 * hop; o.scale.y = sy0 * (1 - 0.08 * crouch + 0.04 * hop); o.scale.x = o.scale.z = sx0 * (1 + 0.03 * crouch); };
  try {
    F.act("Spellcast_Shoot", { once: true, speed: sp * 1.6, fadeMs: 40 });
    await ctx.tween(220 / sp, k => pose(ease(k), ease(k), 0));   /* 한 바퀴 굴러 웅크림 */
    F.act("Block", { once: true, speed: sp, fadeMs: 40 });
    const h = F.parts && (F.parts.wand || F.parts.hand); if (ctx.flash) { const p = o.position.clone(); p.y += 0.9; if (h && h.getWorldPosition) { h.updateMatrixWorld(true); h.getWorldPosition(p); } ctx.flash(p); }
    await ctx.tween(220 / sp, () => pose(1, 1, 0));               /* 막고 버팀 */
    await ctx.tween(200 / sp, k => pose(1, 1 - ease(k), Math.sin(Math.PI * k)));   /* 한 번 더 튀어 오르며 일어섬 */
  } finally { pose(0, 0, 0); }
}

export const SPECIAL_MOVES = { "mirror-turn": mirrorBlock, "confidence-interval": intervalBlock };

/* ---------- 사서 기본 전투 몸동작(2026-12-04): 참격·관통·타격·막기·회피가 각각 다르게 ----------
   꼬마는 팔다리가 짧아 KayKit 클립만으로는 종류가 잘 안 갈려서, 클립 + 몸 전체 움직임(F.body, 사서만)을 함께 쓴다.
   libMove(F, kind, ctx) ctx = { tween, lead(때리는 순간까지 ms), speed, clip(이름), result("block"|"evade"|...), side(옆걸음 부호) }
   몸 기준 +z = 바라보는 쪽. 끝나면(건너뛰기 포함) body 는 0 으로 돌아온다. 같은 몸에 새 동작이 오면 앞 동작은 손을 뗀다 */
export const LIB_CLIP = { 참격: "1H_Melee_Attack_Slice_Horizontal", 관통: "1H_Melee_Attack_Stab", 관통_magic: "Spellcast_Shoot", 타격: "1H_Melee_Attack_Chop",
  방어: "Blocking", 회피L: "Dodge_Left", 회피R: "Dodge_Right" };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const back = t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };   /* 살짝 넘쳤다 돌아옴 */
/* 몸 자세 표: [앞뒤 z, 위 y, 옆 x, 앞숙임 rx, 비틀기 ry, 옆기울기 rz, 납작 sq] */
const LIB_POSE = {
  /* 참격: 뒤로 비틀어 감았다가 한 바퀴 가까이 휘두름 */
  참격: { wind: [-0.04, 0, 0, -0.05, -0.75, 0, 0], hit: [0.16, 0, 0, 0.12, 1.1, 0, 0] },
  /* 관통: 낮게 웅크렸다가 앞으로 쭉 찌르며 돌진 */
  관통: { wind: [-0.14, -0.05, 0, -0.12, 0, 0, 0.08], hit: [0.5, 0, 0, 0.3, 0, 0, -0.06] },
  /* 타격: 뛰어올라 젖혔다가 내려찍으며 납작 */
  타격: { wind: [0, 0.38, 0, -0.35, 0, 0, -0.08], hit: [0.12, -0.03, 0, 0.4, 0, 0, 0.16] },
  /* 막기: 웅크려 버티다 맞는 순간 뒤로 밀림 */
  방어: { wind: [-0.04, -0.05, 0, 0.15, -0.35, 0, 0.1], hit: [-0.2, -0.04, 0, -0.1, -0.35, 0, 0.12] },
  /* 회피: 낮게 준비했다가 맞는 순간 옆으로 몸을 날림 */
  회피: { wind: [-0.04, -0.04, 0, 0.1, 0, 0, 0.06], hit: [-0.12, 0.06, 0.45, 0, 0.3, 0.35, 0] },
};
export async function libMove(F, kind, ctx) {
  const b = F && F.body, P = LIB_POSE[kind]; if (!b || !P) return;
  const my = (F._libMove || 0) + 1; F._libMove = my;
  const sp = ctx.speed || 1, side = ctx.side || 1, mine = () => F._libMove === my;
  const set = v => { if (!mine()) return; b.position.set(v[2] * side, v[1], v[0]); b.rotation.set(v[3], v[4] * (kind === "회피" ? side : 1), v[5] * side); b.scale.set(1 + v[6] * 0.4, 1 - v[6], 1 + v[6] * 0.4); };
  const mix = (a, c, k) => a.map((x, i) => x + (c[i] - x) * k), Z = [0, 0, 0, 0, 0, 0, 0];
  /* 막기·회피 주사위인데 이번엔 막지/피하지 못했으면 준비 자세만 */
  const miss = (kind === "방어" && ctx.result !== "block") || (kind === "회피" && ctx.result !== "evade");
  const hit = miss ? mix(P.wind, Z, 0.3) : P.hit;
  const lead = clamp(ctx.lead ?? 300, 60, 600), strike = 110 / sp, hold = 80 / sp, rest = 160 / sp;   /* 맞은 뒤 ≤ 0.3초: 교환 끝(맞는 순간 + 0.32×길이) 안에 돌아옴 */
  if (ctx.clip) F.act(ctx.clip, { once: true, speed: ctx.clipSpeed || 1.3, fadeMs: 50 });
  try {
    await ctx.tween(lead - strike * 0.6, k => set(mix(Z, P.wind, ease(k))));        /* 준비 */
    await ctx.tween(strike, k => set(mix(P.wind, hit, back(k))));                   /* 때림(맞는 순간쯤 끝) */
    await ctx.tween(hold, () => set(hit));
    await ctx.tween(rest, k => set(mix(hit, Z, ease(k))));                          /* 돌아옴 */
  } finally { if (mine()) { b.position.set(0, 0, 0); b.rotation.set(0, 0, 0); b.scale.set(1, 1, 1); } }
}
