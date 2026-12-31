/* 책장·장서복 내용 한 덩이(2026-12-24): 정화 결과 카드·전투 책장 상세가 같은 등급 이름을 쓴다 */
import { statusIcon } from "./status-icons.js";
export const RAR = { N: "일반", R: "희귀", SR: "특급", SSR: "최상급", L: "전설" };
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const G = () => window.Game;
/* 책장 효과 글(2026-12-31 큐 양): 키워드를 누르면 뜻 쪽지(peek.js data-kw). 전투에선 꾹 눌러 연 상세에 kwList 로 한꺼번에 */
export const fxHtml = P => G().battle.pageTerms(P).map(x => x.k ? `<span class="kwd" data-kw="${x.k.id}" data-peek="${esc(x.k.name + "\n" + x.k.text)}">${esc(x.t)}</span>` : esc(x.t)).join("");
export const kwList = P => { const L = G().battle.pageTerms(P).map(x => x.k).filter((k, i, a) => k && a.findIndex(o => o && o.id === k.id) === i);
  return L.length ? `<div class="cd-kw">${L.map(k => `<p>${statusIcon(k.id)}<b>${esc(k.name)}</b> ${esc(k.text)}</p>`).join("")}</div>` : ""; };
/* 풀 한 칸({k,id}) → 데이터 */
export const entryOf = e => (e.k === "page" ? G().data.PAGE_BY[e.id] : G().data.KEY_BY[e.id]) || null;
export const rarOf = e => (entryOf(e) || {}).rarity || "N";
export const rarTag = r => `<span class="rar r-${r}">${RAR[r] || r}</span>`;
/* 얻은 것의 내용: 책장 = 빛·감정·주사위·효과·플레이버, 장서복 = 능력치·효과 */
export function entryDetail(e) {
  const P = entryOf(e); if (!P) return "";
  if (e.k === "page") return `<p class="ln">빛 <b class="num">${P.cost || 0}</b>${P.emotion ? ` · 감정 <b class="num">${P.emotion}</b>` : ""}${(P.dice || []).map(d => `<span class="t-${d.type}">${d.type} <b class="num">${d.min}~${d.max}</b></span>`).join("")}</p>
    ${P.text ? `<p class="fx">${fxHtml(P)}</p>` : ""}${P.flavor ? `<p class="fl">${esc(P.flavor)}</p>` : ""}`;
  const K = G().libs.keyStats && G().libs.keyStats(e.id);
  return `${K ? `<p class="ln num">체력 ${K.hp} · 흐트러짐 ${K.st} · 속도 ${K.speed[0]}~${K.speed[1]}${K.dice !== 2 ? ` ×${K.dice}` : ""}</p>` : ""}${P.text ? `<p class="fx">${esc(P.text)}</p>` : ""}`;
}
