/* 관련 책장 지도(js/core/relate.js): 표의 빈칸, 출혈·폭주 묶음, 정렬, 시험용 덱. 브라우저 없이 */
import { loadCore } from "../tools/lib/core.mjs"; import { buildDecks, matchDecks } from "../tools/sim/deck-build.mjs";
let fails = 0; const ok = (c, n, o) => { if (!c) fails++; console.log(c ? "PASS" : "FAIL", n, o === undefined ? "" : JSON.stringify(o).slice(0, 500)); };
const { run } = loadCore(), J = code => JSON.parse(run(`JSON.stringify((()=>{${code}})())`));
ok(!J(`return [...FX_KINDS.filter(k=>!REL_FX[k]),...Object.keys(PAGE_POWER).filter(k=>!REL_POWER[k]),...DIE_KINDS.filter(k=>!REL_DIE[k])]`).length, "모든 효과·조건·주사위 성질에 꼬리표 칸이 있음");
const bad = J(`const o=[]; for(const a of COMBAT_PAGES) for(const b of COMBAT_PAGES){ const x=pageLink(a,b), y=pageLink(b,a); if(!!x!==!!y||(x&&x.w!==y.w)) o.push("한쪽만 "+a.id+"/"+b.id); if(x&&(!x.why.length||x.why.some(t=>!t||/undefined/.test(t)))) o.push("글 "+a.id+"/"+b.id); } return o`);
ok(!bad.length, "관계는 양쪽이 같고 까닭 글이 빠짐없음", bad);
const R = (...s) => J(`return pageRelated(${JSON.stringify(s)})`), ids = l => l.map(x => x.id);
const bl = R("lifted-moment"); ok(ids(bl).includes("press-megaphone") && ids(bl).includes("public-duty-line") && !ids(bl).includes("turn-page"), "출혈이면 세지는 책장 ↔ 출혈을 거는 책장");
ok(bl.find(x => x.id === "press-megaphone").w > bl.find(x => x.id === "public-duty-line").w, "물리는 짝이 같은 것보다 위");
ok(bl.find(x => x.id === "press-megaphone").why[0] === "출혈을 검" && R("red-underline").find(x => x.id === "public-duty-line").why[0] === "출혈이면 세짐", "까닭 글");
const two = R("random-init", "red-underline", "lifted-moment"); ok(two[0].n === 2 && ids(two).includes("chance-room"), "하나라도 이어지면 나오고, 여러 장과 이어진 것이 위", two.slice(0, 2));
ok(two.every((x, i) => !i || two[i - 1].n >= x.n) && !ids(two).includes("red-underline"), "이어진 장수 순서, 고른 책장은 빠짐");
const bm = R("stochastic-step"), fo = ["full-order", "story-so-far", "all-at-once"]; ok(fo.every(id => bm.some(x => x.id === id && x.why.includes("집중을 얻음"))) && R("full-order").find(x => x.id === "random-init").why.includes("집중이면 반드시 폭주"), "집중을 얻는 책장 ↔ 폭주 책장", bm.slice(0, 6));
const D = buildDecks(run, ["red-underline", "lifted-moment"]), C = matchDecks(run, D, ["red-underline", "lifted-moment"]), P = J("return PAGE_BY");
for (const [n, X] of [["묶음 덱", D], ["견줄 덱", C]]) { const all = X.flat(), cnt = id => all.filter(x => x === id).length; ok(X.length === 3 && X.every(d => d.length === 8) && all.every(id => P[id] && cnt(id) <= (P[id].boundary ? 1 : 2) && !P[id].exclusiveKey), n + ": 셋이 8장씩, 한 종류 합쳐 2장까지", X); }
ok(D.flat().filter(x => x === "red-underline").length === 2 && D.flat().every((id, i) => P[id].cost === P[C.flat()[i]].cost) && !C.flat().some(id => ids(bl).includes(id)), "씨앗은 꼭 들어가고, 견줄 덱은 비용이 같고 씨앗과 안 이어짐");
process.exit(fails ? 1 : 0);
