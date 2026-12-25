// 개념 지도 찾기: node tools/content/concepts.mjs [낱말|손님id]   개념 id·이름·손님·문제 수·이음 (새 손님이 앞 손님 개념을 다시 쓸 때)
import { loadCore } from "../lib/core.mjs";
const { run } = loadCore(), L = JSON.parse(run("JSON.stringify(CONCEPTS)")), w = process.argv[2] || "";
const hit = L.filter(c => !w || c.id.includes(w) || c.name.includes(w) || c.gid === w);
hit.forEach(c => console.log(`${c.id}  ${c.name}  [${c.gid}]  문제 ${c.qs.length}${c.needs.length ? "  먼저 " + c.needs.join(",") : ""}${c.twin.length ? "  짝 " + c.twin.join(",") : ""}`));
console.log(`개념 ${hit.length}/${L.length}`);
