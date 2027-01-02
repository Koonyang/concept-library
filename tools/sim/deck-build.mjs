/* 시험용 덱 짜기(tools/sim/deck.mjs, tests/relate.test.mjs). 관련 책장 지도(js/core/relate.js)로 씨앗 책장의 묶음 덱을, 그리고 견줄 덱을 만든다. */
import { pageRatio, pageValue } from "../content/page-power.mjs";
export const SIZE = 8, PARTY = 3, CHEAP = 3, BIG = 2;   /* 사서마다 8장, 빛 1 이하 3장 넘게, 빛 3 이상 2장까지(career.mjs 와 같은 꼴) */
const load = run => { const P = JSON.parse(run("JSON.stringify(COMBAT_PAGES)")); return { P, by: Object.fromEntries(P.map(p => [p.id, p])) }; };
const cap = p => p.boundary ? 1 : 2, pool = P => P.filter(p => !p.exclusiveKey);
/* 씨앗 2장씩 → 씨앗·이미 고른 책장과 많이 이어진 것부터(같은 정도면 센 것). 이어진 책장이 모자라면 센 책장으로 채운다 */
export function buildDecks(run, seeds) {
  const { P, by } = load(run), decks = Array.from({ length: PARTY }, () => []), used = {};
  const link = (a, b) => JSON.parse(run(`JSON.stringify(pageLink(PAGE_BY[${JSON.stringify(a)}],PAGE_BY[${JSON.stringify(b)}]))`)), memo = {};
  const w = (a, b) => memo[a + "|" + b] ??= ((link(a, b) || {}).w || 0);
  const fits = (D, p) => D.length < SIZE && !D.includes(p.id) && ((p.cost || 0) < 3 || D.filter(x => by[x].cost >= 3).length < BIG) && ((p.cost || 0) <= 1 || D.filter(x => (by[x].cost || 0) > 1).length < SIZE - CHEAP);
  const put = (D, id) => { D.push(id); used[id] = (used[id] || 0) + 1; };
  for (const id of seeds) { const p = by[id]; if (!p) throw new Error("없는 책장: " + id); if (p.exclusiveKey) throw new Error("장서복 전용 책장은 아직 못 씀: " + id);
    for (let k = 0; k < cap(p); k++) { const D = decks.filter(D => fits(D, p)).sort((a, b) => a.length - b.length)[0]; if (D) put(D, id); } }
  for (let k = 0; k < SIZE * PARTY; k++) { const D = decks.slice().sort((a, b) => a.length - b.length)[0]; if (D.length >= SIZE) break;
    const score = p => seeds.reduce((t, s) => t + w(s, p.id), 0) / seeds.length * 2 + D.reduce((t, x) => t + w(x, p.id), 0) / (D.length || 1) + pageRatio(p) * 2;
    const c = pool(P).filter(p => (used[p.id] || 0) < cap(p) && fits(D, p)).map(p => [score(p), p.id]).sort((a, b) => b[0] - a[0] || (a[1] < b[1] ? -1 : 1))[0]; put(D, c[1]); }
  return decks;
}
/* 공격 주사위 비율이 다르면 세기 차이보다 크게 친다: 방어가 많은 덱은 느려서 묶음의 값을 잴 수 없다 */
const atk = p => p.dice.filter(d => !["방어", "회피"].includes(d.type)).length / p.dice.length, gap = (a, b) => Math.abs(pageValue(a) - pageValue(b)) + 4 * Math.abs(atk(a) - atk(b));
/* 견줄 덱: 자리마다 비용이 같고 공격 비율·세기가 가장 비슷한, 씨앗과 안 이어진 책장. skip 을 바꾸면 다른 덱 */
export function matchDecks(run, decks, seeds, skip = 0) {
  const { P, by } = load(run), used = {}, rel = new Set(JSON.parse(run(`JSON.stringify(pageRelated(${JSON.stringify(seeds)}).map(x=>x.id))`)).concat(seeds));
  return decks.map(D => { const o = []; for (const id of D) { const q = by[id], L = pool(P).filter(p => !rel.has(p.id) && !p.boundary && p.cost === q.cost && !o.includes(p.id) && (used[p.id] || 0) < 2)
    .sort((a, b) => gap(a, q) - gap(b, q)), c = L[Math.min(skip, L.length - 1)]; if (!c) throw new Error(`견줄 책장이 모자람(비용 ${q.cost})`); o.push(c.id); used[c.id] = (used[c.id] || 0) + 1; } return o; });
}
export const meanValue = (run, decks) => { const { by } = load(run), A = decks.flat().map(id => pageValue(by[id])); return A.reduce((t, x) => t + x, 0) / A.length; };
