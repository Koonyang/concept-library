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

/* 하산(안개 속의 한 걸음): 몸을 낮춰 등불로 왼쪽·오른쪽 발밑을 비춤 → 낮은 쪽에 발을 디디며 막고 등불이 번쩍 → 좌우 출렁임이 점점 작아지다 멎음(골짜기에 닿듯) */
export async function slopeBlock(F, ctx) {
  const o = F.obj, sp = ctx.speed || 1, ry0 = o.rotation.y, y0 = o.position.y, sy0 = o.scale.y, sx0 = o.scale.x;
  const pose = (turn, crouch, hop) => { o.rotation.y = ry0 + turn; o.position.y = y0 - 0.07 * crouch + 0.1 * hop; o.scale.y = sy0 * (1 - 0.11 * crouch); o.scale.x = o.scale.z = sx0 * (1 + 0.04 * crouch); };
  try {
    await ctx.tween(260 / sp, k => pose(0.6 * Math.sin(Math.PI * 2 * k), ease(Math.min(1, k * 2)), 0));   /* 웅크려 좌우로 비춤 */
    F.act("Block", { once: true, speed: sp, fadeMs: 40 });
    await ctx.tween(110 / sp, k => pose(0, 1, Math.sin(Math.PI * k)));   /* 한 걸음 */
    const h = F.parts && (F.parts.lantern || F.parts.hand); if (ctx.flash) { const p = o.position.clone(); p.y += 0.5; if (h && h.getWorldPosition) { h.updateMatrixWorld(true); h.getWorldPosition(p); } ctx.flash(p); }
    await ctx.tween(380 / sp, k => pose(0.6 * Math.sin(Math.PI * 5 * k) * (1 - k) * (1 - k), 1 - ease(k), 0));   /* 출렁임이 잦아듦 */
  } finally { pose(0, 0, 0); }
}

/* 주문서(적어 가며 푸는 식): 두루마리에 한 줄·두 줄·세 줄 적듯 왼쪽에서 오른쪽으로 세 번 훑고, 줄마다 한 칸씩 몸을 낮춤 → 다 적은 자리에서 막고 두루마리가 번쩍 → 고개를 들며 일어섬 */
export async function stepsBlock(F, ctx) {
  const o = F.obj, sp = ctx.speed || 1, ry0 = o.rotation.y, y0 = o.position.y, sy0 = o.scale.y, sx0 = o.scale.x;
  const pose = (turn, crouch, hop) => { o.rotation.y = ry0 + turn; o.position.y = y0 - 0.08 * crouch + 0.08 * hop; o.scale.y = sy0 * (1 - 0.12 * crouch); o.scale.x = o.scale.z = sx0 * (1 + 0.04 * crouch); };
  try {
    for (let i = 0; i < 3; i++) await ctx.tween(110 / sp, k => pose(0.42 * (1 - 2 * ease(k)), (i + ease(k)) / 3, 0));   /* 한 줄씩 */
    F.act("Block", { once: true, speed: sp, fadeMs: 40 });
    const h = F.parts && (F.parts.scroll || F.parts.hand); if (ctx.flash) { const p = o.position.clone(); p.y += 0.8; if (h && h.getWorldPosition) { h.updateMatrixWorld(true); h.getWorldPosition(p); } ctx.flash(p); }
    await ctx.tween(200 / sp, k => pose(-0.42 * (1 - ease(k)), 1, 0));   /* 막고 버팀 */
    await ctx.tween(190 / sp, k => pose(0, 1 - ease(k), Math.sin(Math.PI * k)));   /* 일어섬 */
  } finally { pose(0, 0, 0); }
}

export const SPECIAL_MOVES = { "mirror-turn": mirrorBlock, "confidence-interval": intervalBlock, "step-in-fog": slopeBlock, "written-steps": stepsBlock };

/* ---------- 사서 전투 몸동작(2026-12-04, 다양화 2026-12-23) ----------
   꼬마는 팔다리가 짧아 KayKit 클립만으로는 종류가 잘 안 갈려서, 클립 + 몸 전체 움직임(F.body, 사서만)을 함께 쓴다.
   종류마다 동작 여러 개(LIB_MOVES). 첫 항목 = 기본. pickMove 가 주머니에서 하나씩 꺼내 같은 동작이 이어지지 않게 한다.
   동작 한 줄: { id, clip(clipL/clipR = 옆걸음 쪽에 따라), at(클립에서 닿는 순간, 초 — 뼈 움직임으로 잰 값), wind(준비 자세), hit(닿는 자세),
     strike(휘두르는 ms, 기본 110), turn(휘두르며 도는 바퀴 수), flip(공중제비: + 앞, − 뒤), snap(클립을 닿기 직전에 짧게), keep(막은 뒤 Block_Hit 로 바꾸지 않음),
     big(마무리용 큰 동작), hands(이 무기 갈래에서만: slash·pierce·blunt·magic) }
   자세: [앞뒤 z, 위 y, 옆 x, 앞숙임 rx, 비틀기 ry, 옆기울기 rz, 납작 sq]. 몸 기준 +z = 바라보는 쪽 */
export const LIB_MOVES = {
  참격: [
    /* 가로베기: 뒤로 비틀어 감았다가 휘두름 */
    { id: "slash", clip: "1H_Melee_Attack_Slice_Horizontal", at: 0.24, wind: [-0.04, 0, 0, -0.05, -0.75, 0, 0], hit: [0.16, 0, 0, 0.12, 1.1, 0, 0] },
    /* 비껴베기: 어깨 위에서 대각선으로, 몸이 베는 쪽으로 기운다 */
    { id: "slash-diagonal", clip: "1H_Melee_Attack_Slice_Diagonal", at: 0.38, wind: [-0.08, 0.05, 0, -0.18, 0.6, 0.16, -0.04], hit: [0.2, -0.03, 0, 0.25, -0.8, -0.2, 0.06] },
    /* 올려베기: 낮게 앉았다가 일어서며 걷어 올림 */
    { id: "slash-rising", clip: "Dualwield_Melee_Attack_Slice", at: 0.7, wind: [-0.06, -0.08, 0, 0.32, -0.45, 0, 0.18], hit: [0.2, 0.24, 0, -0.28, 0.5, 0, -0.1] },
    /* 크게 베기: 두 손으로 잡고 허리째 돌림 */
    { id: "slash-wide", clip: "2H_Melee_Attack_Slice", at: 0.42, wind: [-0.12, -0.03, 0, 0.05, -1.05, 0, 0.06], hit: [0.24, 0, 0, 0.1, 0.9, 0, 0], hands: ["slash", "blunt"] },
    /* 스치며 베기: 낮게 파고들어 벤다 */
    { id: "slash-dash", clip: "1H_Melee_Attack_Slice_Horizontal", at: 0.24, wind: [-0.22, -0.05, 0, 0.3, -0.5, 0, 0.12], hit: [0.52, -0.03, 0, 0.28, 0.85, 0, -0.04] },
    /* 역수 베기: 반대 어깨에 감아 붙였다가 등을 보이며 긋는다 */
    { id: "slash-reverse", clip: "Dualwield_Melee_Attack_Slice", at: 0.7, wind: [-0.1, 0.02, 0, -0.08, 0.95, -0.12, 0.02], hit: [0.26, -0.04, 0, 0.18, -1.05, 0.14, 0.04] },
    /* 미끄러지며 발목 베기: 옆으로 누워 파고든다 */
    { id: "slash-slide", clip: "1H_Melee_Attack_Slice_Diagonal", at: 0.38, wind: [-0.24, -0.02, -0.1, 0.05, 0.4, 0.2, 0.08], hit: [0.46, -0.1, 0.06, 0.12, -0.5, -0.38, 0.2] },
    /* 회전베기: 뛰어오르며 한 바퀴 */
    { id: "slash-spin", clip: "2H_Melee_Attack_Slice", at: 0.42, wind: [-0.12, -0.06, 0, 0.12, -0.9, 0, 0.14], hit: [0.3, 0.16, 0, 0.1, 0.7, 0, -0.04], strike: 210, turn: 1, big: true },
    /* 뛰어들어 가르기: 높이 떠서 쌍으로 내리벰 */
    { id: "slash-leap", clip: "Dualwield_Melee_Attack_Chop", at: 0.48, wind: [-0.1, 0.46, 0, -0.4, -0.35, 0, -0.1], hit: [0.4, -0.02, 0, 0.42, 0.35, 0, 0.14], strike: 150, big: true },
    /* 두 바퀴 회오리: 낮게 감아 팽이처럼 파고든다 */
    { id: "slash-whirl", clip: "1H_Melee_Attack_Slice_Horizontal", at: 0.24, wind: [-0.2, -0.1, 0, 0.2, -1.1, 0, 0.22], hit: [0.44, 0.02, 0, 0.16, 0.6, 0, 0], strike: 270, turn: 2, big: true },
  ],
  관통: [
    /* 찌르기: 낮게 웅크렸다가 앞으로 쭉 */
    { id: "thrust", clip: "1H_Melee_Attack_Stab", at: 0.68, wind: [-0.14, -0.05, 0, -0.12, 0, 0, 0.08], hit: [0.5, 0, 0, 0.3, 0, 0, -0.06] },
    /* 옆으로 서서 찌르기: 어깨부터 들어감 */
    { id: "thrust-side", clip: "1H_Melee_Attack_Stab", at: 0.68, wind: [-0.18, 0, 0, 0, -0.95, 0, 0.04], hit: [0.44, 0, 0, 0.12, 0.7, 0, -0.04] },
    /* 두 손 찌르기: 몸무게를 실어 낮게 */
    { id: "thrust-low", clip: "2H_Melee_Attack_Stab", at: 0.73, wind: [-0.24, -0.08, 0, 0.18, -0.35, 0, 0.2], hit: [0.42, -0.06, 0, 0.42, 0.1, 0, 0.08] },
    /* 던지듯 찌르기: 뒤로 젖혔다가 온몸으로 */
    { id: "thrust-javelin", clip: "Throw", at: 0.75, wind: [-0.16, 0.06, 0, -0.42, -0.4, 0, -0.06], hit: [0.34, 0.02, 0, 0.45, 0.35, 0, 0] },
    /* 두 걸음 찌르기: 반걸음 멈칫했다가 깊게 */
    { id: "thrust-lunge", clip: "2H_Melee_Attack_Stab", at: 0.73, wind: [0.08, 0.05, 0, -0.2, 0.3, 0, -0.06], hit: [0.55, -0.1, 0, 0.3, -0.15, 0, 0.14], strike: 130 },
    /* 비스듬히 올려 찌르기: 무릎을 굽혔다 위로 */
    { id: "thrust-upper", clip: "1H_Melee_Attack_Stab", at: 0.68, wind: [-0.08, -0.1, 0, 0.36, -0.3, 0, 0.24], hit: [0.34, 0.2, 0, -0.32, 0.2, 0, -0.12] },
    /* 뛰어 꽂기: 위에서 아래로 */
    { id: "thrust-dive", clip: "Dualwield_Melee_Attack_Stab", at: 0.77, wind: [-0.12, 0.42, 0, -0.2, 0, 0, -0.1], hit: [0.46, 0.04, 0, 0.55, 0, 0, 0.02], strike: 140, big: true },
    /* 돌아 꿰뚫기: 나사처럼 돌며 돌진 */
    { id: "thrust-spin", clip: "1H_Melee_Attack_Stab", at: 0.68, wind: [-0.26, -0.06, 0, 0.1, -0.5, 0, 0.16], hit: [0.58, 0.04, 0, 0.22, 0, 0, -0.08], strike: 200, turn: 1, big: true },
    /* 공중제비로 넘어가며 꽂기 */
    { id: "thrust-flip", clip: "Dualwield_Melee_Attack_Stab", at: 0.77, wind: [-0.2, 0.06, 0, -0.1, 0, 0, 0.14], hit: [0.44, 0, 0, 0.4, 0, 0, 0.12], strike: 240, flip: 1, hop: 0.46, big: true },
  ],
  /* 책·지팡이·구슬의 관통: 붙어서 찌르지 않고 쏜다(쏜 반동으로 뒤로 밀림) */
  관통_magic: [
    { id: "cast", clip: "Spellcast_Shoot", at: 0.28, wind: [-0.1, -0.05, 0, -0.14, 0, 0, 0.06], hit: [0.4, 0, 0, 0.24, 0, 0, -0.04] },
    { id: "cast-recoil", clip: "Spellcast_Shoot", at: 0.28, wind: [0.08, -0.04, 0, 0.16, -0.5, 0, 0.08], hit: [-0.2, 0.05, 0, -0.26, 0.1, 0, -0.03] },
    { id: "cast-raise", clip: "Spellcast_Raise", at: 0.5, wind: [0, -0.08, 0, 0.28, 0, 0, 0.16], hit: [0.06, 0.2, 0, -0.2, 0, 0, -0.12] },
    { id: "cast-throw", clip: "Throw", at: 0.75, wind: [-0.14, 0.04, 0, -0.34, -0.45, 0, -0.04], hit: [0.26, 0, 0, 0.36, 0.4, 0, 0.04] },
    /* 옆으로 미끄러지며 쏘기 */
    { id: "cast-side", clip: "Spellcast_Shoot", at: 0.28, wind: [-0.02, -0.04, -0.3, 0.06, -0.35, 0.18, 0.08], hit: [0.08, 0, 0.26, 0.12, 0.3, -0.16, 0] },
    /* 한쪽 무릎 꿇고 조준해 쏘기 */
    { id: "cast-kneel", clip: "Spellcast_Shoot", at: 0.28, wind: [0.02, -0.1, 0, 0.22, 0.3, 0, 0.28], hit: [-0.1, -0.08, 0, -0.08, 0.2, 0, 0.16] },
    { id: "cast-turn", clip: "Spellcast_Shoot", at: 0.28, wind: [-0.06, -0.05, 0, 0.1, -0.6, 0, 0.12], hit: [0.18, 0.14, 0, 0.06, 0, 0, -0.06], strike: 210, turn: 1, big: true },
    { id: "cast-leap", clip: "Spellcast_Shoot", at: 0.28, wind: [-0.1, 0.4, 0, -0.18, 0, 0, -0.08], hit: [-0.14, 0.34, 0, -0.3, 0, 0, -0.04], strike: 130, big: true },
    /* 뒤로 공중제비를 돌며 쏘기 */
    { id: "cast-flip", clip: "Spellcast_Shoot", at: 0.28, wind: [0.1, -0.08, 0, 0.12, 0, 0, 0.2], hit: [-0.3, 0.02, 0, -0.1, 0, 0, 0], strike: 250, flip: -1, hop: 0.48, big: true },
  ],
  타격: [
    /* 내려찍기: 뛰어올라 젖혔다가 납작 */
    { id: "smash", clip: "1H_Melee_Attack_Chop", at: 0.63, wind: [0, 0.38, 0, -0.35, 0, 0, -0.08], hit: [0.12, -0.03, 0, 0.4, 0, 0, 0.16] },
    /* 두 손 내려치기: 발은 붙이고 허리로 */
    { id: "smash-heavy", clip: "2H_Melee_Attack_Chop", at: 0.82, wind: [-0.14, 0.02, 0, -0.45, -0.2, 0, -0.1], hit: [0.2, -0.04, 0, 0.5, 0.1, 0, 0.2] },
    /* 발차기 */
    { id: "kick", clip: "Unarmed_Melee_Attack_Kick", at: 0.36, wind: [-0.1, -0.03, 0, 0.12, -0.35, 0, 0.08], hit: [0.36, 0.06, 0, -0.28, 0.25, 0, -0.04] },
    /* 정권: 허리를 틀어 곧게 */
    { id: "punch", clip: "Unarmed_Melee_Attack_Punch_A", at: 0.48, wind: [-0.12, -0.04, 0, 0.05, -0.7, 0, 0.1], hit: [0.36, 0, 0, 0.2, 0.55, 0, -0.03] },
    /* 몸통 박치기: 어깨로 들이받음 */
    { id: "tackle", clip: "Block_Attack", at: 0.45, wind: [-0.28, -0.05, 0, 0.1, -0.2, 0, 0.12], hit: [0.55, 0.02, 0, 0.34, 0.75, 0, -0.05] },
    /* 팔꿈치: 반 바퀴 비튼 어깨로 짧게 */
    { id: "elbow", clip: "Unarmed_Melee_Attack_Punch_A", at: 0.48, wind: [-0.04, -0.06, 0, 0.14, 0.8, 0, 0.12], hit: [0.4, 0.03, 0, 0.1, -0.7, -0.14, -0.02] },
    /* 무릎 찍기: 짧게 뛰어올라 앞으로 */
    { id: "knee", clip: "Unarmed_Melee_Attack_Kick", at: 0.36, wind: [-0.14, -0.08, 0, 0.2, 0, 0, 0.18], hit: [0.44, 0.24, 0, -0.1, 0.15, 0, -0.08] },
    /* 공중제비 내려찍기 */
    { id: "smash-flip", clip: "2H_Melee_Attack_Chop", at: 0.82, wind: [-0.18, 0.12, 0, 0.1, 0, 0, 0.1], hit: [0.3, -0.03, 0, 0.35, 0, 0, 0.22], strike: 240, flip: 1, hop: 0.42, big: true },
    /* 돌려차기 */
    { id: "kick-spin", clip: "Unarmed_Melee_Attack_Kick", at: 0.36, wind: [-0.08, -0.05, 0, 0.12, -0.6, 0, 0.12], hit: [0.36, 0.14, 0, -0.18, 0.2, 0.12, -0.05], strike: 210, turn: 1, big: true },
    /* 하늘에서 떨어지기: 높이 떠 멈췄다가 온몸으로 */
    { id: "smash-meteor", clip: "2H_Melee_Attack_Chop", at: 0.82, wind: [-0.06, 0.62, 0, -0.5, 0, 0, -0.12], hit: [0.26, -0.05, 0, 0.5, 0, 0, 0.3], strike: 130, big: true },
  ],
  방어: [
    /* 웅크려 버티다 맞는 순간 뒤로 밀림 */
    { id: "guard", clip: "Blocking", at: 0.3, wind: [-0.04, -0.05, 0, 0.15, -0.35, 0, 0.1], hit: [-0.2, -0.04, 0, -0.1, -0.35, 0, 0.12] },
    /* 쳐내기: 맞는 순간 앞으로 밀어냄 */
    { id: "parry", clip: "Block_Attack", at: 0.45, wind: [-0.12, -0.05, 0, 0.1, -0.5, 0, 0.1], hit: [0.2, 0.03, 0, 0.16, 0.5, 0, -0.05], keep: true },
    /* 낮춰 막기: 바닥에 붙어 눌러 앉음 */
    { id: "guard-low", clip: "Blocking", at: 0.3, wind: [0, -0.06, 0, 0.2, 0.2, 0, 0.2], hit: [-0.08, -0.08, 0, 0.26, 0.2, 0, 0.3] },
    /* 비껴 막기: 어깨로 흘려 돌림 */
    { id: "guard-deflect", clip: "Block", at: 0.35, wind: [-0.02, -0.03, 0, 0.08, -0.7, 0, 0.06], hit: [-0.1, 0, 0.14, -0.06, 0.8, -0.16, 0.04] },
    /* 어깨로 받아 내기: 앞으로 기울여 무게로 버틴다 */
    { id: "guard-brace", clip: "Block", at: 0.35, wind: [0.06, -0.03, 0, 0.28, 0.45, 0, 0.08], hit: [-0.12, -0.05, 0, 0.36, 0.5, 0, 0.16] },
    /* 돌려 흘리기: 한 바퀴 돌며 받아 넘김 */
    { id: "guard-roll", clip: "Block", at: 0.35, wind: [-0.02, -0.04, 0, 0.1, -0.5, 0, 0.1], hit: [-0.12, 0, 0.1, 0, 0, -0.08, 0.02], strike: 210, turn: 1 },
  ],
  회피: [
    /* 옆걸음: 낮게 준비했다가 옆으로 몸을 날림 */
    { id: "sidestep", clipL: "Dodge_Left", clipR: "Dodge_Right", at: 0.15, snap: true, wind: [-0.04, -0.04, 0, 0.1, 0, 0, 0.06], hit: [-0.12, 0.06, 0.45, 0, 0.3, 0.35, 0] },
    /* 뒤로 물러남 */
    { id: "backstep", clip: "Dodge_Backward", at: 0.15, snap: true, wind: [0.06, -0.05, 0, 0.16, 0, 0, 0.1], hit: [-0.5, 0.12, 0.05, -0.2, 0, 0, -0.05] },
    /* 숙이기: 머리 위로 흘려보냄 */
    { id: "duck", clip: "Dodge_Forward", at: 0.2, snap: true, wind: [0, 0.03, 0, -0.08, 0, 0, -0.05], hit: [0.08, -0.05, 0.16, 0.5, -0.3, 0, 0.34] },
    /* 돌아 비키기: 팽이처럼 돌며 옆으로 */
    { id: "pivot", clipL: "Dodge_Left", clipR: "Dodge_Right", at: 0.15, snap: true, wind: [0, -0.05, 0, 0.06, -0.4, 0, 0.08], hit: [0.1, 0.05, 0.42, 0, 0, 0.12, 0], strike: 200, turn: 1 },
    /* 뒤공중제비 */
    { id: "backflip", clip: "Dodge_Backward", at: 0.15, snap: true, wind: [0.04, -0.08, 0, 0.15, 0, 0, 0.18], hit: [-0.44, 0, 0, 0, 0, 0, 0.04], strike: 250, flip: -1, hop: 0.45 },
    /* 뒤로 젖히기: 발은 붙이고 허리만 */
    { id: "limbo", clip: "Dodge_Backward", at: 0.15, snap: true, wind: [0.04, -0.03, 0, 0.14, 0, 0, 0.08], hit: [0.1, 0.03, 0, -0.32, 0.1, 0, 0.05] },
    /* 뛰어넘기: 제자리에서 높이 떠 다리를 접음 */
    { id: "hop-over", clip: "Dodge_Forward", at: 0.2, snap: true, wind: [0, -0.1, 0, 0.1, 0, 0, 0.24], hit: [-0.1, 0.5, 0, 0.22, 0.3, 0, -0.12], strike: 170 },
  ],
};
/* ---------- 연타(2026-12-24 큐 양): 공격 주사위가 이어진 책장은 두 동작이 한 벌 ----------
   "앞 종류>뒤 종류" → 한 벌 여러 개. first = 첫 동작(LIB_MOVES 의 id), 나머지 = 이어지는 동작(LIB_MOVES 한 줄과 같은 형식 + 아래 둘)
     thru: 첫 동작이 닿은 뒤 그대로 지나가는 자세(감긴 힘) → wind → hit. 그래서 제자리로 돌아오지 않고 이어진다
     link: 다음 닿는 순간까지의 시간 중 앞 클립을 더 보여 주는 몫(기본 0.3)
   첫 동작이 끝난 비틀림(ry)에서 이어지게 짠다. 같은 클립을 이어 쓰지 않는다(뚝 끊겨 보임). 셋 이상 이어지면 가운데는 first 없이 이어지는 동작만 쓴다 */
export const COMBOS = {
  "참격>참격": [
    /* 엇갈려 베기: 옆으로 베고, 돌아간 어깨에서 반대로 내리벰 */
    { id: "combo-cross", first: "slash", clip: "1H_Melee_Attack_Slice_Diagonal", at: 0.38, thru: [0.18, 0, 0, 0.06, 1.3, 0, 0], wind: [-0.04, 0.08, 0, -0.22, 0.75, 0.18, -0.05], hit: [0.36, -0.03, 0, 0.28, -0.85, -0.22, 0.08] },
    /* 걷어 올려 띄우고, 따라 뛰어 내리벰 */
    { id: "combo-rise-fall", first: "slash-rising", clip: "Dualwield_Melee_Attack_Chop", at: 0.48, thru: [0.2, 0.38, 0, -0.34, 0.6, 0, -0.12], wind: [0.06, 0.52, 0, -0.44, 0.1, 0, -0.1], hit: [0.42, -0.02, 0, 0.44, 0.2, 0, 0.16], strike: 140 },
    /* 역수로 긋고, 등진 자리에서 크게 돌아 벰 */
    { id: "combo-reverse-wheel", first: "slash-reverse", clip: "2H_Melee_Attack_Slice", at: 0.42, thru: [0.2, 0, 0, 0.1, -1.4, 0.06, 0.02], wind: [-0.02, 0.06, 0, 0, -1.5, 0, 0.06], hit: [0.36, 0.04, 0, 0.14, 0.8, 0, 0.02], strike: 160 },
  ],
  "참격>관통": [
    /* 베고 나서 어깨를 되감아 곧게 찌름 */
    { id: "combo-slash-thrust", first: "slash", clip: "1H_Melee_Attack_Stab", at: 0.68, thru: [0.12, 0, 0, 0.04, 1.35, 0, 0], wind: [-0.2, -0.06, 0, 0.02, 0.95, 0, 0.14], hit: [0.58, 0, 0, 0.32, -0.1, 0, -0.07] },
    /* 내려 벤 낮은 자세 그대로 파고들어 찌름 */
    { id: "combo-low-thrust", first: "slash-diagonal", clip: "2H_Melee_Attack_Stab", at: 0.73, thru: [0.16, -0.05, 0, 0.32, -1.1, -0.18, 0.12], wind: [-0.2, -0.1, 0, 0.26, -0.95, 0, 0.24], hit: [0.54, -0.04, 0, 0.4, 0.25, 0, 0.04] },
  ],
  "참격>타격": [
    /* 한 번 베고 발로 차 버림 */
    { id: "combo-slash-kick", first: "slash", clip: "Unarmed_Melee_Attack_Kick", at: 0.36, thru: [0.14, 0, 0, 0.04, 1.3, 0, 0], wind: [-0.08, -0.05, 0, 0.16, 0.5, 0, 0.12], hit: [0.74, 0.1, 0, -0.38, -0.05, 0, -0.06] },
    /* 베던 힘으로 그대로 한 바퀴 돌아 차기 */
    { id: "combo-wheel-kick", first: "slash-dash", clip: "Unarmed_Melee_Attack_Kick", at: 0.36, thru: [0.36, -0.04, 0, 0.16, 1.3, 0, 0.06], wind: [0.06, -0.06, 0, 0.12, 1.5, 0, 0.14], hit: [0.62, 0.18, 0, -0.2, 0.2, 0.14, -0.05], strike: 210, turn: 1 },
    /* 걷어 올린 손을 머리 위에서 돌려 자루로 찍음 */
    { id: "combo-pommel", first: "slash-rising", clip: "1H_Melee_Attack_Chop", at: 0.63, thru: [0.16, 0.34, 0, -0.32, 0.6, 0, -0.1], wind: [0.04, 0.4, 0, -0.42, 0, 0, -0.1], hit: [0.34, -0.04, 0, 0.44, 0, 0, 0.2] },
  ],
  "관통>참격": [
    /* 찌른 것을 빼며 옆으로 가름 */
    { id: "combo-draw-cut", first: "thrust", clip: "1H_Melee_Attack_Slice_Horizontal", at: 0.24, thru: [0.42, 0, 0, 0.26, -0.25, 0, -0.02], wind: [0, -0.04, 0, 0.06, -1.1, 0, 0.1], hit: [0.4, 0, 0, 0.12, 1.15, 0, 0] },
    /* 낮게 찌르고 그대로 걷어 올림 */
    { id: "combo-thrust-rise", first: "thrust-low", clip: "Dualwield_Melee_Attack_Slice", at: 0.7, thru: [0.36, -0.08, 0, 0.44, -0.2, 0, 0.18], wind: [0.12, -0.1, 0, 0.38, -0.55, 0, 0.24], hit: [0.34, 0.32, 0, -0.32, 0.55, 0, -0.12] },
  ],
  "관통>관통": [
    /* 두 번 찌르기: 짧게, 다시 깊게 */
    { id: "combo-double-thrust", first: "thrust", clip: "2H_Melee_Attack_Stab", at: 0.73, thru: [0.3, 0, 0, 0.16, -0.1, 0, 0], wind: [-0.26, -0.06, 0, -0.06, -0.4, 0, 0.14], hit: [0.53, -0.02, 0, 0.36, 0.1, 0, -0.06] },
    /* 옆으로 찌르고 나사처럼 돌아 한 번 더 */
    { id: "combo-screw", first: "thrust-side", clip: "Dualwield_Melee_Attack_Stab", at: 0.77, thru: [0.34, 0, 0, 0.1, 1.0, 0, 0], wind: [-0.1, -0.06, 0, 0.1, 1.2, 0, 0.14], hit: [0.56, 0.05, 0, 0.26, 0, 0, -0.07], strike: 200, turn: 1 },
    /* 올려 찔러 띄우고, 위에서 꽂음 */
    { id: "combo-up-down", first: "thrust-upper", clip: "Dualwield_Melee_Attack_Stab", at: 0.77, thru: [0.24, 0.34, 0, -0.36, 0.1, 0, -0.1], wind: [0.02, 0.5, 0, -0.26, 0, 0, -0.1], hit: [0.48, 0, 0, 0.55, 0, 0, 0.08], strike: 140 },
  ],
  "관통>타격": [
    /* 꽂은 채로 발로 밀어 빼냄 */
    { id: "combo-kick-off", first: "thrust", clip: "Unarmed_Melee_Attack_Kick", at: 0.36, thru: [0.46, 0, 0, 0.3, 0, 0, 0], wind: [0.14, -0.02, 0, 0.02, -0.15, 0, 0.1], hit: [0.72, 0.1, 0, -0.42, 0.1, 0, -0.05] },
    /* 낮게 찌르고 튀어 올라 내려찍음 */
    { id: "combo-thrust-smash", first: "thrust-low", clip: "1H_Melee_Attack_Chop", at: 0.63, thru: [0.36, -0.08, 0, 0.36, 0.1, 0, 0.2], wind: [0.08, 0.46, 0, -0.4, 0, 0, -0.1], hit: [0.36, -0.04, 0, 0.44, 0, 0, 0.2] },
  ],
  "타격>참격": [
    /* 차서 밀어내고 따라붙어 벰 */
    { id: "combo-kick-slash", first: "kick", clip: "1H_Melee_Attack_Slice_Horizontal", at: 0.24, thru: [0.3, 0, 0, 0, 0, 0, 0.04], wind: [0, -0.04, 0, 0.06, -1.05, 0, 0.1], hit: [0.5, 0, 0, 0.16, 1.1, 0, 0] },
    /* 내려찍은 자세에서 일어서며 걷어 올림 */
    { id: "combo-smash-rise", first: "smash", clip: "Dualwield_Melee_Attack_Slice", at: 0.7, thru: [0.14, -0.06, 0, 0.46, -0.1, 0, 0.26], wind: [0.06, -0.1, 0, 0.36, -0.55, 0, 0.24], hit: [0.32, 0.32, 0, -0.32, 0.55, 0, -0.12] },
  ],
  "타격>관통": [
    /* 주먹으로 틈을 열고 찌름 */
    { id: "combo-punch-thrust", first: "punch", clip: "1H_Melee_Attack_Stab", at: 0.68, thru: [0.28, 0, 0, 0.14, 0.75, 0, 0], wind: [-0.18, -0.05, 0, 0.02, 0.6, 0, 0.12], hit: [0.58, 0, 0, 0.32, -0.1, 0, -0.06] },
    /* 차서 띄우고 뛰어올라 꽂음 */
    { id: "combo-kick-dive", first: "kick", clip: "Dualwield_Melee_Attack_Stab", at: 0.77, thru: [0.26, 0.04, 0, -0.1, 0.2, 0, 0.06], wind: [0.04, 0.46, 0, -0.24, 0, 0, -0.1], hit: [0.5, 0.04, 0, 0.52, 0, 0, 0.02], strike: 140 },
    /* 들이받은 어깨를 풀며 낮게 꿰뚫음 */
    { id: "combo-tackle-thrust", first: "tackle", clip: "2H_Melee_Attack_Stab", at: 0.73, thru: [0.44, 0, 0, 0.24, 1.0, 0, 0], wind: [0, -0.08, 0, 0.2, 0.9, 0, 0.2], hit: [0.56, -0.05, 0, 0.4, 0, 0, 0.04] },
  ],
  "타격>타격": [
    /* 원투: 오른 주먹 다음 왼팔로 밀어침 */
    { id: "combo-one-two", first: "punch", clip: "Block_Attack", at: 0.45, thru: [0.3, 0, 0, 0.16, 0.8, 0, 0], wind: [0.06, -0.04, 0, 0.06, 0.95, 0, 0.1], hit: [0.54, 0.02, 0, 0.28, -0.6, 0, -0.04], link: 0.2 },
    /* 주먹 뒤에 그대로 돌아 차기 */
    { id: "combo-punch-wheel", first: "punch", clip: "Unarmed_Melee_Attack_Kick", at: 0.36, thru: [0.24, 0, 0, 0.12, 0.9, 0, 0], wind: [0, -0.06, 0, 0.12, 1.3, 0, 0.14], hit: [0.62, 0.18, 0, -0.2, 0.2, 0.14, -0.05], strike: 210, turn: 1 },
    /* 내려찍고, 공중제비로 한 번 더 */
    { id: "combo-smash-flip", first: "smash", clip: "2H_Melee_Attack_Chop", at: 0.82, thru: [0.1, -0.06, 0, 0.42, 0, 0, 0.24], wind: [-0.04, -0.04, 0, 0.16, 0, 0, 0.2], hit: [0.36, -0.03, 0, 0.36, 0, 0, 0.22], strike: 240, flip: 1, hop: 0.42 },
    /* 팔꿈치로 밀고, 되감아 정면을 찍음 */
    { id: "combo-elbow-smash", first: "elbow", clip: "1H_Melee_Attack_Chop", at: 0.63, thru: [0.24, 0, 0, 0.06, -0.95, -0.08, 0.02], wind: [0, 0.36, 0, -0.38, -0.3, 0, -0.08], hit: [0.36, -0.03, 0, 0.42, 0, 0, 0.18], strike: 130 },
  ],
  /* 책·지팡이·구슬 손: 관통은 쏘기 */
  "참격>관통_magic": [
    /* 베고 뒤로 뛰며 쏨 */
    { id: "combo-slash-shot", first: "slash", clip: "Spellcast_Shoot", at: 0.28, thru: [0.12, 0, 0, 0.04, 1.3, 0, 0], wind: [0.02, -0.08, 0, 0.18, 0.7, 0, 0.18], hit: [-0.34, 0.16, 0, -0.24, 0, 0, -0.05] },
    /* 걷어 올린 손을 그대로 들어 터뜨림 */
    { id: "combo-rise-burst", first: "slash-rising", clip: "Spellcast_Raise", at: 0.5, thru: [0.12, 0.2, 0, -0.26, 0.6, 0, -0.06], wind: [0, -0.08, 0, 0.3, 0.1, 0, 0.18], hit: [0.08, 0.24, 0, -0.22, 0, 0, -0.12] },
  ],
  "관통_magic>참격": [
    /* 쏘고 그 뒤를 쫓아 벰 */
    { id: "combo-shot-dash", first: "cast", clip: "1H_Melee_Attack_Slice_Horizontal", at: 0.24, thru: [0.2, 0, 0, 0.1, -0.3, 0, 0.04], wind: [-0.12, -0.06, 0, 0.28, -0.9, 0, 0.14], hit: [0.56, -0.02, 0, 0.24, 1.0, 0, -0.03] },
    /* 쏜 반동으로 물러났다가 돌아 벰 */
    { id: "combo-recoil-spin", first: "cast-recoil", clip: "2H_Melee_Attack_Slice", at: 0.42, thru: [-0.26, 0, 0, -0.18, 0.1, 0, 0.04], wind: [-0.18, -0.07, 0, 0.14, -0.8, 0, 0.16], hit: [0.42, 0.12, 0, 0.12, 0.7, 0, -0.04], strike: 210, turn: 1 },
  ],
  "관통_magic>관통_magic": [
    /* 쏘고, 두 손을 들어 한 번 더 */
    { id: "combo-double-cast", first: "cast", clip: "Spellcast_Raise", at: 0.5, thru: [0.26, 0, 0, 0.12, 0, 0, 0], wind: [0.06, -0.1, 0, 0.32, 0, 0, 0.2], hit: [0.12, 0.24, 0, -0.24, 0, 0, -0.13] },
    /* 던지고 한 바퀴 돌아 쏨 */
    { id: "combo-throw-turn", first: "cast-throw", clip: "Spellcast_Shoot", at: 0.28, thru: [0.2, 0, 0, 0.24, 0.8, 0, 0.04], wind: [-0.04, -0.05, 0, 0.12, 1.1, 0, 0.14], hit: [0.22, 0.14, 0, 0.08, 0, 0, -0.06], strike: 210, turn: 1 },
  ],
  "관통_magic>타격": [
    /* 쏘고 날아가 참 */
    { id: "combo-shot-kick", first: "cast", clip: "Unarmed_Melee_Attack_Kick", at: 0.36, thru: [0.16, -0.02, 0, 0.14, 0, 0, 0.06], wind: [-0.14, -0.06, 0, 0.22, -0.3, 0, 0.18], hit: [0.8, 0.2, 0, -0.36, 0.1, 0, -0.06] },
    /* 던지고 뛰어올라 내려찍음 */
    { id: "combo-throw-smash", first: "cast-throw", clip: "2H_Melee_Attack_Chop", at: 0.82, thru: [0.2, -0.04, 0, 0.3, 0.3, 0, 0.12], wind: [0.04, 0.42, 0, -0.42, 0, 0, -0.1], hit: [0.4, -0.04, 0, 0.44, 0, 0, 0.2] },
  ],
  "타격>관통_magic": [
    /* 차서 밀어내고 뒤로 뛰며 쏨 */
    { id: "combo-kick-shot", first: "kick", clip: "Spellcast_Shoot", at: 0.28, thru: [0.26, 0.02, 0, -0.1, 0.2, 0, 0.04], wind: [0.06, -0.08, 0, 0.18, -0.4, 0, 0.18], hit: [-0.32, 0.16, 0, -0.24, 0, 0, -0.05] },
    /* 주먹을 뗀 자리에 바로 던짐 */
    { id: "combo-punch-throw", first: "punch", clip: "Throw", at: 0.75, thru: [0.24, 0, 0, 0.1, 0.7, 0, 0], wind: [-0.1, 0.04, 0, -0.34, 0.6, 0, -0.04], hit: [0.36, 0, 0, 0.38, -0.2, 0, 0.04] },
  ],
};
for (const l of Object.values(COMBOS)) for (const c of l) c.big = true;   /* 연타의 끝은 마무리 동작으로 친다 */
/* 예전 이름(테스트·화면 확인용): 종류마다 기본 동작의 클립 */
export const LIB_CLIP = { 참격: LIB_MOVES.참격[0].clip, 관통: LIB_MOVES.관통[0].clip, 관통_magic: LIB_MOVES.관통_magic[0].clip, 타격: LIB_MOVES.타격[0].clip,
  방어: LIB_MOVES.방어[0].clip, 회피L: "Dodge_Left", 회피R: "Dodge_Right" };
/* 공격이 합에서 짐·비김: 휘두르다 부딪혀 튕김 */
const RECOIL = { lose: [-0.26, 0.05, 0, -0.34, 0.4, 0.08, 0], draw: [-0.16, 0.03, 0, -0.2, -0.15, 0, 0.03] };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), OFF = /^(참격|관통|타격)$/, TAU = Math.PI * 2, PIVOT = 0.62;   /* PIVOT: 공중제비 도는 중심(몸 가운데 높이) */
const back = t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };   /* 살짝 넘쳤다 돌아옴 */
const outC = t => 1 - Math.pow(1 - t, 3);

/* 다음 동작 고르기: 사서·종류마다 주머니를 섞어 하나씩. 새 주머니의 첫 동작은 그 사서의 버릇(사서 id 로 정해짐), 방금 쓴 동작은 바로 다시 안 나옴
   o = { hand(무기 갈래), libId, big(마무리), rng } */
export function pickMove(F, kind, o = {}) {
  const key = kind === "관통" && o.hand === "magic" ? "관통_magic" : kind, all = LIB_MOVES[key]; if (!all) return null;
  const fit = all.filter(m => !m.hands || m.hands.includes(o.hand)), pool = o.big && fit.some(m => m.big) ? fit.filter(m => m.big) : fit.filter(m => !m.big);
  const st = F._libBag || (F._libBag = {}), bk = key + (o.big ? "!" : ""), rng = o.rng || Math.random, last = st.last;
  let bag = (st[bk] || []).filter(m => pool.includes(m));   /* 장서복을 바꿔 무기가 달라졌으면 안 맞는 것은 뺀다 */
  if (!bag.length) {
    bag = pool.slice(); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    let h = 0; for (const c of String(o.libId || "") + key) h = (h * 31 + c.charCodeAt(0)) >>> 0; const fav = pool[h % pool.length]; bag = [fav, ...bag.filter(m => m !== fav)];
  }
  if (bag.length > 1 && bag[0] === last) bag.push(bag.shift());
  const m = bag.shift(); if (m === last && pool.length > 1) { st[bk] = []; const r = pool.filter(x => x !== m); st.last = r[Math.floor(rng() * r.length)]; return st.last; }
  st[bk] = bag; st.last = m; return m;
}

/* 연타 고르기: 이번 공격(kind)과 이어지는 공격(next)에 맞는 한 벌 → { first(LIB_MOVES 한 줄), next(이어지는 동작) }. 없으면 null.
   o 는 pickMove 와 같고, mid = 이미 연타 중(first 는 안 쓰고 이어지는 동작만) */
export function pickCombo(F, kind, next, o = {}) {
  const K = k => k === "관통" && o.hand === "magic" ? "관통_magic" : k, key = K(kind) + ">" + K(next), all = COMBOS[key]; if (!all) return null;
  const st = F._libBag || (F._libBag = {}), bk = "+" + key, rng = o.rng || Math.random, was = st["last" + bk];
  let bag = st[bk] || [];
  if (!bag.length) { bag = all.slice(); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } if (bag[0] === was) bag.push(bag.shift()); }
  /* 방금 한 동작으로 시작하는 한 벌, 연타 중이면 지금 클립과 같은 동작은 뒤로 미룬다 */
  const clash = c => o.mid ? st.last && st.last.clip === c.clip : st.last && st.last.id === c.first; if (clash(bag[0])) { const i = bag.findIndex(c => !clash(c)); if (i > 0) bag.unshift(...bag.splice(i, 1)); }
  const c = bag.shift(); st[bk] = bag; st["last" + bk] = c; const first = LIB_MOVES[K(kind)].find(m => m.id === c.first);
  if (!o.mid) st.last = first; return { first, next: c };
}

/* libMove(F, kind, ctx) ctx = { tween, lead(때리는 순간까지 ms), speed, move(LIB_MOVES 한 줄, 없으면 기본), result("block"|"evade"|"lose"|"draw"|...), side(옆걸음 부호), slow(앞 단계 슬로우로 클립이 덜 나아간 초) }
   클립의 닿는 순간(at)이 lead 에 오도록 중간부터 틀거나 느리게 튼다. 끝나면(건너뛰기 포함) body 는 0. 새 동작이 오면 앞 동작은 손을 떼고, 새 동작은 그 자세에서 이어진다 */
export async function libMove(F, kind, ctx) {
  const b = F && F.body, P = ctx.move || (LIB_MOVES[kind] || [])[0]; if (!b || !P) return;
  const my = (F._libMove || 0) + 1; F._libMove = my;
  const sp = ctx.speed || 1, side = ctx.side || 1, mine = () => F._libMove === my, Z = [0, 0, 0, 0, 0, 0, 0], from = F._libPose || Z;
  /* v = 자세, spin = 도는 각(ry), roll = 공중제비 각(rx, 몸 가운데를 중심으로) */
  const set = (v, spin = 0, roll = 0, hop = 0) => { if (!mine()) return; F._libPose = v; const sd = kind === "회피" || P.id === "guard-deflect" ? side : 1;
    b.position.set(v[2] * side, v[1] + hop + (roll ? PIVOT * (1 - Math.cos(roll)) : 0), v[0] - (roll ? PIVOT * Math.sin(roll) : 0));
    b.rotation.set(v[3] + roll, v[4] * sd + spin * sd, v[5] * side); b.scale.set(1 + v[6] * 0.4, 1 - v[6], 1 + v[6] * 0.4); };
  const mix = (a, c, k) => a.map((x, i) => x + (c[i] - x) * k);
  /* 막기·회피 주사위인데 이번엔 막지/피하지 못했으면 준비 자세만. 공격이 지거나 비기면 휘두르다 튕김 */
  const miss = (kind === "방어" && ctx.result !== "block") || (kind === "회피" && ctx.result !== "evade"), rec = OFF.test(kind) && RECOIL[ctx.result];
  const hit = miss ? mix(P.wind, Z, 0.3) : rec ? mix(P.wind, P.hit, 0.55) : P.hit, spin = !miss && !rec && P.turn ? TAU * P.turn : 0, roll = !miss && !rec && P.flip ? TAU * P.flip : 0, hopH = roll ? P.hop || 0 : 0;
  const lead = clamp(ctx.lead ?? 300, 60, 600), strike = Math.min((miss || rec ? 110 : P.strike || 110) / sp, lead * 1.1), hold = 80 / sp, rest = 160 / sp;   /* 맞은 뒤 ≤ 0.33초: 교환 끝(맞는 순간 + 0.32×길이) 즈음 돌아옴 */
  /* 클립: 닿는 순간 맞추기 */
  const name = P.clip || (side > 0 ? P.clipL : P.clipR), link = P.thru ? lead * (P.link ?? 0.3) : 0;   /* 연타: 앞 클립이 지나가는 동안 기다렸다가 */
  const leadS = Math.max(0.05, (lead - link) / 1000 - (ctx.slow || 0) * Math.max(0, 1 - link / 150)); let cs = sp > 1 ? 2.4 : 1.5, wait = link, at = 0;
  if (P.at > leadS * cs) at = P.at - leadS * cs; else if (P.snap) wait = lead - P.at / cs * 1000; else cs = Math.max(0.6, P.at / leadS);
  let begun = !name || (P.snap && miss); const begin = () => { if (begun || !mine()) return; begun = true; F.act(name, { once: true, speed: cs, fadeMs: P.thru ? 90 / sp : 60, at }); };
  if (wait <= 0) begin();
  const windMs = Math.max(20, lead - strike * (P.flip > 0 && roll ? 0.92 : 0.6))   /* 앞 공중제비는 내려앉는 순간이 맞는 순간 */, curve = roll ? ease : spin ? outC : back;
  try {
    const t1 = 0.4, pre = P.thru ? k => k < t1 ? mix(from, P.thru, outC(k / t1)) : mix(P.thru, P.wind, ease((k - t1) / (1 - t1))) : k => mix(from, P.wind, ease(k));
    await ctx.tween(windMs, k => { set(pre(k)); if (k * windMs >= wait) begin(); });   /* 준비 */
    await ctx.tween(strike, k => { begin(); const e = curve(k); set(mix(P.wind, hit, e), spin * e, roll * e, hopH * Math.sin(Math.PI * k)); });   /* 때림(맞는 순간쯤 끝) */
    if (rec) await ctx.tween(hold, k => set(mix(hit, rec, outC(k)))); else await ctx.tween(hold, () => set(hit));   /* 진 공격은 튕겨 나감. 한 바퀴 돈 각도는 0 과 같다 */
    const end = rec || hit; await ctx.tween(rest, k => set(mix(end, Z, ease(k))));   /* 돌아옴 */
  } finally { if (mine()) { F._libPose = null; b.position.set(0, 0, 0); b.rotation.set(0, 0, 0); b.scale.set(1, 1, 1); } }
}
