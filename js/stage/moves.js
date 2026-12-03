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

export const SPECIAL_MOVES = { "mirror-turn": mirrorBlock };
