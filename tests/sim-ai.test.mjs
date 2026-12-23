/* 시뮬 AI(tools/sim/ai.js)가 모든 손님을 상대로 멈추지 않고 두고, 간이 AI보다 약하지 않은지. 브라우저 없이.
   새 책장·상태를 넣었는데 여기서 "모르는 상태"로 멈추면 tools/sim/ai.js 의 W 에 값을 넣는다. */
import { readFileSync } from "fs"; import { join } from "path"; import { ROOT, loadCore } from "../tools/lib/core.mjs";
let fails = 0; const ok = (c, n, o) => { if (!c) fails++; console.log(c ? "PASS" : "FAIL", n, o === undefined ? "" : JSON.stringify(o).slice(0, 700)); };
const { run } = loadCore(); run(readFileSync(join(ROOT, "tools/sim/ai.js"), "utf8"));
const r = JSON.parse(run(`JSON.stringify((()=>{
  const rare=COMBAT_PAGES.filter(p=>!p.starter).map(p=>p.id), out={win:0,n:0,err:[],used:new Set()}; let z=11; Math.random=()=>{z=z+0x6D2B79F5|0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  save.unlockedKeyIds=KEY_PAGES.map(k=>k.id); COMBAT_PAGES.forEach(p=>save.pageCounts[p.id]=2); syncLibs(save); ["truth-robe","protection-coat","bid-coat"].forEach((k,i)=>libsEquipKey(save,["kyu","lib2","lib3"][i],k)); libsSetParty(save,["kyu","lib2","lib3"]);
  let at=0; const next=n=>Array.from({length:n},()=>rare[at++%rare.length]);
  for(const g of WEAK_POINTS) for(let k=0;k<2;k++){ try{
    save.decks=["kyu","lib2","lib3"].map(id=>({id:"d-"+id,name:id,pageIds:next(8)})); save.activeDeckId="d-kyu"; for(const id of ["kyu","lib2","lib3"]) save.librarians[id].deckId="d-"+id;
    mb=mbCreate(g.id,{}); for(const u of mb.battle.units) if(u.side==="ally"){ u.emotion=3; } mbStartScene(); let s=0; if(mbSide("ally").length!==3) throw new Error("사서 "+mbSide("ally").length);
    while(!mb.outcome&&s++<60){ mbAnswer(Math.random()<.7); SimAI.act(); for(const u of mb.battle.units) for(const d of u.dice) if(u.side==="ally"&&d.card) out.used.add(d.card); mbResolve(); if(!mb.outcome) mbStartScene(); }
    out.n++; if(mb.outcome==="win") out.win++; }catch(e){ out.err.push(g.id+": "+e.message); } }
  out.miss=rare.filter(id=>!out.used.has(id)); out.used=out.used.size; return out; })())`));
ok(!r.err.length, "모든 손님을 상대로 오류 없이 끝까지", r);
ok(r.n === 60 || r.n > 50, "판 수", r.n); ok(r.win / r.n > 0.7, "정답률 70%에서 대부분 이김", r.win + "/" + r.n);
ok(r.used > 60, "책장을 두루 씀", { used: r.used, miss: r.miss });
console.log("fails", fails); process.exit(fails ? 1 : 0);
