/* 책장·장서복 내용 한 덩이(2026-12-24): 정화 결과 카드·전투 책장 상세가 같은 등급 이름을 쓴다 */
export const RAR = { N: "일반", R: "희귀", SR: "특급", SSR: "최상급", L: "전설" };
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const G = () => window.Game;
/* 풀 한 칸({k,id}) → 데이터 */
export const entryOf = e => (e.k === "page" ? G().data.PAGE_BY[e.id] : G().data.KEY_BY[e.id]) || null;
export const rarOf = e => (entryOf(e) || {}).rarity || "N";
export const rarTag = r => `<span class="rar r-${r}">${RAR[r] || r}</span>`;
/* 얻은 것의 내용: 책장 = 빛·감정·주사위·효과·플레이버, 장서복 = 능력치·효과 */
export function entryDetail(e) {
  const P = entryOf(e); if (!P) return "";
  if (e.k === "page") return `<p class="ln">빛 <b class="num">${P.cost || 0}</b>${P.emotion ? ` · 감정 <b class="num">${P.emotion}</b>` : ""}${(P.dice || []).map(d => `<span class="t-${d.type}">${d.type} <b class="num">${d.min}~${d.max}</b></span>`).join("")}</p>
    ${P.text ? `<p class="fx">${esc(P.text)}</p>` : ""}${P.flavor ? `<p class="fl">${esc(P.flavor)}</p>` : ""}`;
  const K = G().libs.keyStats && G().libs.keyStats(e.id);
  return `${K ? `<p class="ln num">체력 ${K.hp} · 흐트러짐 ${K.st} · 속도 ${K.speed[0]}~${K.speed[1]}${K.dice !== 2 ? ` ×${K.dice}` : ""}</p>` : ""}${P.text ? `<p class="fx">${esc(P.text)}</p>` : ""}`;
}
