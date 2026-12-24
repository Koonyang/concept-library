// 사서 책장 세기 검수(2026-12-02 큐 양: "적처럼 책장도 검증, 약간의 인플레는 환영, 가파르면 안 됨").
// 책장 하나의 값(PV)을 그 책장이 낼 수 있는 예산(B: 비용·감정·등급)과 견준다. 비율 r = PV / B.
//   npm run check:pages            전체 표(세기 순) + 손님별 평균의 시간 흐름
//   npm run check:content [손님]    이 파일의 auditPages 로 같은 기준을 ✗/△ 로 함께 검사
// 수치는 손으로 정한 어림값이다. 절대값보다 "같은 비용·감정·등급의 다른 책장보다 얼마나 센가"를 본다.

/* 주사위 값 = 기대값((min+max)/2) × 종류 가중 + 두 번째부터 주사위 하나당 덤(합 한 번·적중 한 번이 더 생김) */
export const DIE_W = { 참격: 1, 관통: 1, 타격: 1, 방어: 0.8, 회피: 0.8 };
export const EXTRA_DIE = 1.5;
/* 상태 1중첩의 값과 발동 조건 확률(어림): 사용 시는 반드시, 적중은 공격 주사위가 맞을 때, 합 승리·패배는 반반.
   2026-12-20 실측(사서 3명·정답률 70%, 손님마다 1000판, 막마다 상태를 걸어 순 체력 차이를 "사서 공격 주사위 하나 +1"과 견줌):
   힘 1 = 0.98·허약 1 = 0.92(2중첩은 중첩당 1.0·0.79) → 1 그대로. 출혈은 한 번에 주는 수가 클수록 중첩당 값이 커진다(아래 BLEED_V). */
export const STATUS_V = { bleed: 0.5, para: 1.5, feeble: 1, frag: 1, prot: 1, str: 1, haste: 0.6, bind: 0.6 };
/* 출혈 n을 한 번에 줄 때 중첩당 값. 1은 막 끝 ⌊×2/3⌋에 0이 돼 그 막 안에 상대가 공격하지 않으면 사라진다.
   실측 중첩당(막 시작에 건 경우 ~ 막 끝 감소를 먼저 겪은 경우): 1 → 0.33~0, 2 → 0.57~0.44, 3 → 0.68~0.56. 그 가운데 값. */
export const BLEED_V = n => n <= 1 ? 0.25 : n === 2 ? 0.5 : 0.6;
export const LIGHT_V = 2;   /* 빛 1 = 비용 1 = 예산 2 */
export const DRAW_V = 1.5;   /* 다음 막 책장 1장 */
export const ON_P = { use: 1, hit: 0.6, win: 0.5, lose: 0.5 };
/* 동료에게 건네는 책장(2026-12-24): 받을 조건이 맞는 비율까지 곱한 어림. RELAY = 절반 값 + 덤 주사위 1.5 를 같은 적·다음 순서일 때(약 0.5) · LEND = 책장 1장 × 정답률 0.7 · ENTRUST_P = 다음 막까지 동료가 같은 종류를 굴릴 확률 · NO_CLASH = 주사위 자리 하나를 치지도 막지도 않고 쓴 값(시뮬 2026-12-24: 책장 +1 이 없으면 기본 책장보다 승률 4%p 낮고, 있으면 R 책장 사이) */
export const RELAY_P = 0.5, LEND_V = DRAW_V * 0.7, ENTRUST_P = 0.8, NO_CLASH = 1.5;
export const POWER_P = { emotion: 0.5, lastFoe: 0.35, foeBleed: 0.35 };
/* 예산: 비용 0의 기본 2 + 비용 1당 2 + 감정 조건 1당 0.75 + 등급 덤 */
export const RARITY_B = { N: 0, R: 0.5, SR: 1, SSR: 1.5, L: 2 };
/* 기준: 책장 하나 r(통과 ≤ warn < △ ≤ bad < ✗). 전설은 "SSR보다 약간 강한 정도"(decisions 2026-12-02)라 따로 */
export const LIMIT = { warn: 1.2, bad: 1.35, Lwarn: 1.45, Lbad: 1.6,
  /* 손님 평균(전설·기본 책장 빼고)이 앞선 손님들 평균의 중앙값보다 이만큼 넘으면: 인플레 속도 */
  driftWarn: 0.2, driftBad: 0.3 };

const emo = p => p.emotionReq ?? p.emotion ?? 0;
export function pageValue(p) {
  if (p.entrust) { const d = p.dice[0]; let s = 0; for (let r = d.min; r <= d.max; r++) s += Math.min(p.entrust.cap, Math.ceil(r / 2)); return s / (d.max - d.min + 1) * ENTRUST_P - NO_CLASH + (p.fx || []).reduce((t, f) => t + (f.draw || 0) * DRAW_V, 0); }   /* 공격하지 않으므로 주사위 값은 안 센다 */
  let v = (p.dice || []).reduce((t, d, i) => t + (d.min + d.max) / 2 * (DIE_W[d.type] ?? 1) + (i ? EXTRA_DIE : 0), 0);
  for (const f of p.fx || []) {
    const pr = ON_P[f.on] ?? 0.5;
    if (f.relay) { const d = p.dice[p.dice.length - 1]; v += ((d.min + d.max) / 4 + EXTRA_DIE) * RELAY_P * pr; } else if (f.lend) v += LEND_V * pr; else if (f.light) v += f.light * LIGHT_V * pr; else if (f.nextLight) v += f.nextLight * LIGHT_V * pr; else if (f.draw) v += f.draw * DRAW_V * pr; else v += (f.give === "bleed" ? BLEED_V(f.n || 1) : STATUS_V[f.give] ?? 1) * (f.n || 1) * pr;
  }
  if (p.power) v += (p.power.add || 0) * (p.dice || []).length * (POWER_P[p.power.when] ?? 0.5);
  if (p.id === "breathe") v += LIGHT_V;   /* 숨 고르기: 다음 막 빛 +1(엔진에 직접 들어 있음) */
  return v;
}
export const pageBudget = p => 2 + 2 * (p.cost || 0) + 0.75 * emo(p) + (RARITY_B[p.rarity] ?? 0);
export const pageRatio = p => pageValue(p) / pageBudget(p);

/* 손님 순서 = COMBAT_PAGES 에 처음 나온 순서(책장은 뒤에 붙이므로 만든 순서와 같다) */
export function guestOrder(pages) { const o = []; for (const p of pages) if (p.sourceGuest && !o.includes(p.sourceGuest)) o.push(p.sourceGuest); return o; }
const avg = a => a.reduce((t, x) => t + x, 0) / (a.length || 1);
const median = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? (s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : 0; };
export function guestAverages(pages) {
  return guestOrder(pages).map(g => {
    const ps = pages.filter(p => p.sourceGuest === g && !p.starter && p.rarity !== "L");
    return { guest: g, n: ps.length, avg: avg(ps.map(pageRatio)) };
  }).filter(x => x.n);
}

/* only: 손님 id 목록(없으면 전부). 반환 {errs:[[where,msg]], warns:[[where,msg]]} */
export function auditPages(pages, only) {
  const errs = [], warns = [], want = g => !only || !only.length || only.includes(g);
  for (const p of pages) {
    if (p.starter || !want(p.sourceGuest)) continue;
    const r = Math.round(pageRatio(p) * 100) / 100, L = p.rarity === "L", w = L ? LIMIT.Lwarn : LIMIT.warn, b = L ? LIMIT.Lbad : LIMIT.bad;
    const msg = `세기 ${r.toFixed(2)} (값 ${pageValue(p).toFixed(1)} / 예산 ${pageBudget(p)}, 비용 ${p.cost}·감정 ${emo(p)}·${p.rarity})`;
    const W = `손님 ${p.sourceGuest} 책장 ${p.id}`;
    if (r > b) errs.push([W, `${msg} > ${b} — 너무 셈: 비용·감정을 올리거나 주사위·효과를 줄이기`]);
    else if (r > w) warns.push([W, `${msg} > ${w} — 센 편(SR 이상 두 주사위면 괜찮음, 이유를 보고에 적기)`]);
  }
  const ga = guestAverages(pages);
  ga.forEach((x, i) => {
    if (i < 3 || !want(x.guest)) return;   /* 앞선 손님 셋은 있어야 기준선이 선다 */
    const base = median(ga.slice(0, i).map(y => y.avg)), d = x.avg - base;
    const msg = `책장 평균 세기 ${x.avg.toFixed(2)} = 앞선 손님 중앙값 ${base.toFixed(2)} ${d >= 0 ? "+" : ""}${d.toFixed(2)}`;
    if (d > LIMIT.driftBad) errs.push([`손님 ${x.guest} 인플레`, `${msg} > +${LIMIT.driftBad} — 인플레가 가파름`]);
    else if (d > LIMIT.driftWarn) warns.push([`손님 ${x.guest} 인플레`, `${msg} > +${LIMIT.driftWarn}`]);
  });
  return { errs, warns };
}

/* 표 출력 (npm run check:pages) */
export function report(pages) {
  const rows = pages.map(p => ({ p, r: pageRatio(p) })).sort((a, b) => b.r - a.r);
  const lines = ["세기 | 값/예산 | 등급 | 비용·감정 | 책장 | 손님", "---|---|---|---|---|---"];
  for (const { p, r: r0 } of rows) {
    const r = Math.round(r0 * 100) / 100, L = p.rarity === "L", mark = p.starter ? " " : r > (L ? LIMIT.Lbad : LIMIT.bad) ? "✗" : r > (L ? LIMIT.Lwarn : LIMIT.warn) ? "△" : " ";
    lines.push(`${mark}${r.toFixed(2)} | ${pageValue(p).toFixed(1)}/${pageBudget(p)} | ${p.rarity} | ${p.cost}·${emo(p)} | ${p.name}(${p.id}) | ${p.starter ? "기본" : p.sourceGuest}`);
  }
  lines.push("", "손님별 평균 세기(만든 순서, 전설·기본 책장 제외) — 앞선 손님 중앙값과 차이");
  const ga = guestAverages(pages);
  ga.forEach((x, i) => { const base = i ? median(ga.slice(0, i).map(y => y.avg)) : x.avg;
    lines.push(`${String(i + 1).padStart(2)}. ${x.guest.padEnd(20)} ${x.avg.toFixed(2)}  (${x.n}장)  ${i < 3 ? "" : (x.avg - base >= 0 ? "+" : "") + (x.avg - base).toFixed(2)}`); });
  return lines.join("\n");
}
