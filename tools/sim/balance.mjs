/* 다대다 밸런스 시뮬레이션: node tools/sim/balance.mjs
   기본은 똑똑한 AI(tools/sim/ai.js, 2026-12-23: 책장 효과·상태·적 기믹·장서복을 셈함). AI=basic 이면 그 전까지 쓰던 간이 AI —
   docs/battle.md 의 2026-12-23 전 수치는 모두 basic 이다. AI=both 면 둘을 차례로 돌려 표를 나란히 낸다(차이가 큰 손님 = 요령이 통하는 손님).
   간이 AI(사서 주사위마다 쓸 수 있는 가장 센 카드, 그 주사위를 노린 적 주사위와 합 → 사서를 노린 아무 적 주사위 → 체력 낮은 적)로
   손님마다 N판씩, 정답률 30/70/100% 를 돌려 표로 낸다. 결과는 시드 고정(mulberry32)이라 같은 코드면 같은 숫자.
   환경변수:
     AI        smart(기본) | basic | both
     JOBS      동시에 돌릴 창 수 (기본 4)
     LIB_ROOT  저장소 위치 (기본: 이 파일 기준 맨 위)
     N         손님·조건마다 판 수 (기본 200)
     CFG       [[기프트 수, 사서 수], ...] (기본 [[0,1],[0,2],[0,3],[4,3]]). 기프트 0=없음, 4=사서마다 4부위(보통), 8=8부위+세트 1개, 12=조건부 효과 8부위, 13=그것이 모두 선명
     HPO       MB 덮어쓰기 JSON. MB.HP 키 + DICE / PACE / WRONG / EMO(감정 코인 need·quiz), 그리고 PCT(COMBAT.pct 덮어쓰기, 예: {"PCT":{"guestRight":0.1}}), HEAL(실험: 막 끝 사서 회복, 최대 체력 비율 {"correct":0.15,"wrong":0}). 예) HPO='{"enemyHpPerQ":{"1":4.2,"2":4.2,"3":4.6},"allyParty":[1,1.3,1.6]}'
     IM        각인: rand(아무 6권) | 손님id 6개 쉼표(앞에 적은 것부터 고름) | id:good·id:stain(그 카드 하나만 3막부터). IMSTAR 숙달 별(기본 2). 카드끼리 견주기는 tools/sim/imprint.mjs
     OUTFITS   사서 장서복 쉼표 목록(kyu,lib2,lib3 순서, 기본 truth-robe,protection-coat,bid-coat = 형법의 층 효과 없는 장서복). HPO 의 KEY_BASE 로 장서복 기본값 덮어쓰기
     GUESTS    손님 id 쉼표 목록 (기본 전부)
     ACC       정답률 쉼표 목록 (기본 0.3,0.7,1). 플레이 기록과 견줄 때 큐 양의 실제 정답률을 넣는다(npm run playlog 이 알려 줌)
     G12       기프트 12 프리셋 바꾸기 (JSON {부위:기프트id})
     OUT       원자료 JSON 저장 경로 (선택)
     CSV       원자료 CSV 저장 경로 (선택, 한 판 = 한 행). Axiom Engine 분석용: 보통 tools/sim/out/battles.csv 에 쓰고 커밋·push 뒤 raw 주소로 가져온다(docs/tools.md)
     PAGES     시험용 책장 JSON 배열(PAGE_BY 에 넣음, 게임엔 없음). GARDEN  MB.GARDEN 덮어쓰기 JSON(아공간 핏빛 정원)
     DECKS     사서마다 덱(kyu|lib2|lib3, 각자 쉼표 목록). 책장은 저장 전체에서 한 종류 2장까지라 DECK 하나는 사실상 첫 사서 몫
     DECK      사서 덱 덮어쓰기(책장 id 쉼표 목록, 같은 id 두 번 = 2장). 책장 세기 검수: 기본 6장 덱 vs 새 책장을 2장 넣은 덱의 승률 비교 (docs/battle.md 6절)
   표: 승률 / 평균 막 / 막÷문제 수 중앙값 / 막÷문제 수가 0.8~1.2 인 판 비율 / 60막 넘어 미결 비율 /
       한 방 중앙(사서가 적을 때린 체력 피해 하나 ÷ 그 적 최대 체력의 중앙값) / 꽉 찬 적 한 방 사망%(체력이 가득한 적을 때린 한 방 중 그 한 방에 쓰러진 비율),
       그리고 정답률 70% 손님별 막 수·승률 */
import { chromium } from "playwright-core";
import { createServer } from "http"; import { readFileSync, existsSync, writeFileSync, mkdirSync } from "fs"; import { extname, join, normalize, dirname } from "path";
import { LIB_ROOT, launchBrowser } from "../../tests/lib/browser.mjs";
const ROOT=LIB_ROOT, N=+(process.env.N||200);
const server=createServer((q,r)=>{const u=decodeURIComponent((q.url||"/").split("?")[0]);const a=normalize(join(ROOT,u==="/"?"/index.html":u));if(!a.startsWith(ROOT)||!existsSync(a)){r.writeHead(404);return r.end()}r.writeHead(200,{"content-type":extname(a)===".html"?"text/html; charset=utf-8":extname(a)===".js"?"text/javascript":"application/octet-stream"});r.end(readFileSync(a))});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const b=await launchBrowser(chromium,{args:["--no-sandbox"],headless:true});
/* 창 여러 개에 손님을 나눠 동시에 돌린다(JOBS, 기본 4). 손님·조건마다 시드가 따로라 나눠도 숫자는 같다 */
const JOBS=Math.max(1,+(process.env.JOBS||4));
const pages=await Promise.all(Array.from({length:JOBS},async()=>{ const p=await b.newPage(); p.on("pageerror",e=>console.log("ERR",String(e)));
  await p.goto("http://127.0.0.1:"+server.address().port+"/tests/core.html"); await p.waitForFunction(()=>window.__studyGame&&__studyGame.battleApi); await p.addScriptTag({path:join(ROOT,"tools/sim/ai.js")}); return p; }));
const ACC_LIST=process.env.ACC?process.env.ACC.split(",").map(Number):[.3,.7,1], ACC_SHOW=ACC_LIST.includes(0.7)?0.7:ACC_LIST[0];
const AI=process.env.AI||"smart"; if(!["smart","basic","both"].includes(AI)) throw new Error("AI=smart|basic|both");
for(const MODE of AI==="both"?["basic","smart"]:[AI]){
console.log(`\n[AI ${MODE}]`);
const simOne=({IM,IMSTAR,SMART,N,HPO,CFG,GUESTS,DECK,DECKS,ACC,OUTFITS,G12,PAGES,GARDEN})=>{
  if(HPO) HPO=JSON.parse(JSON.stringify(HPO)); const HEAL=HPO&&HPO.HEAL; if(HEAL) delete HPO.HEAL;
  const G=__studyGame, A=G.battleApi, s=G.save;
  if(PAGES) for(const P of PAGES){ G.engine.PAGE_BY[P.id]=P; if(!G.engine.COMBAT_PAGES.some(x=>x.id===P.id)) G.engine.COMBAT_PAGES.push(P); }   /* 시험용 책장(게임에 없는 것) */
  if(GARDEN) Object.assign(A.MB.GARDEN,GARDEN); if(HPO&&A.MB.HP) for(const k in HPO){ if(k==="DICE") Object.assign(A.MB.DICE,HPO[k]); else if(k==="KEY_BASE") Object.assign(A.MB.KEY_BASE,HPO[k]); else if(k==="emoDieAt") A.MB.emoDieAt=HPO[k]; else if(k==="EMO") Object.assign(A.MB.EMO,HPO[k]); else if(k==="PACE") Object.assign(A.MB.PACE,HPO[k]); else if(k==="WRONG") Object.assign(A.MB.WRONG,HPO[k]); else if(k==="PCT") Object.assign(G.engine.COMBAT.pct,HPO[k]); else A.MB.HP[k]=HPO[k]; }
  function mul(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  const KEYS=["novice","reading-room","midnight","archivist","classical-robe","panopticon-coat","truth-robe","pad8","pad9","pad10"];
  const persistOrig=null;
  const score=cid=>{ const P=A.cardOf(cid); if(!P||!P.dice) return 0; return P.dice.reduce((t,d)=>t+((d.min+d.max)/2)*(d.type==="방어"||d.type==="회피"?0.6:1),0)+lightV(cid); };
  /* 빛 카드(2026-12-05): 돌려받는 빛·책장을 점수에 더한다(빛 1 ≈ 점수 1.2: 크게 잡으면 빛이 가득 찬 막에도 빛 카드만 내서 오히려 약해짐) */
  const lightV=cid=>{ const p=G.data.PAGE_BY&&G.data.PAGE_BY[cid]; if(!p||!p.fx) return 0; return p.fx.reduce((t,f)=>t+((f.light||0)+(f.nextLight||0))*1.2*(f.on==="use"?1:0.5)+(f.draw||0)*0.8,0); };
  function battle(gid,acc,lv,party,rng){
    let GS={0:{},4:{머리:"fading-ribbon",눈:"recall-lens",손:"sand-heart",발:"blind-spot-pin"},8:{손:"sand-heart",가슴:"cycle-crest",목:"short-rest-charm",눈:"recall-lens",얼굴:"underlined-mark",등:"interval-gear",머리:"fading-ribbon",발:"blind-spot-pin"},12:{머리:"legal-wig",눈:"panopticon-eye",얼굴:"deception-mask",목:"article10-gavel",가슴:"legal-tablet",손:"lifted-ring",등:"catch-chart",발:"marginal-stairs"}}; if(G12) GS[12]=G12;  GS=GS[lv===13?12:lv]||{};
    if(DECK||DECKS){ const ids=["kyu","lib2","lib3"], DS=DECKS||ids.map(()=>DECK); s.decks=ids.map((id,i)=>({id:"deck-sim-"+id,name:"sim "+id,pageIds:(DS[i]||DS[0]).slice()})); s.activeDeckId="deck-sim-kyu";
      /* 책장은 저장 전체에서 한 종류 최대 2장(ownedCount) — DECK 하나를 셋에게 주면 첫 사서만 다 받는다. 사서마다 다르게는 DECKS */
      s.pageCounts=s.pageCounts||{}; const all=DS.flat(); for(const pid of new Set(all)) s.pageCounts[pid]=Math.max(s.pageCounts[pid]||0,all.filter(x=>x===pid).length);
      for(const id of ids){ const L=s.librarians&&s.librarians[id]; if(L&&typeof L==="object") L.deckId="deck-sim-"+id; } }
    if(party>=3) s.pageCounts=Object.assign(s.pageCounts||{},Object.fromEntries(G.data.COMBAT_PAGES.filter(x=>!x.starter&&!x.exclusiveKey&&x.rarity==="R").slice(0,4).map(x=>[x.id,2])));   /* 장서복 10벌이면 책장도 더 가짐 — 사서 셋 덱이 다 6장 이상 */
    s.unlockedKeyIds=G.data.KEY_PAGES.map(k=>k.id); G.libs.sync(s);   /* 2026-12-09: 사서 셋 다 열고, 장서복은 OUTFITS 로 */
    ["kyu","lib2","lib3"].forEach((id,i)=>G.libs.equipKey(s,id,OUTFITS[i]||"novice"));
    for(const id of ["kyu","lib2","lib3"]){ const L=G.gifts.libOf(s,id); L.gifts.owned=Object.values(GS); L.gifts.equipped={...GS}; } s.vivid=lv===13?Object.fromEntries(G.data.WEAK_POINTS.map(g=>[g.id,Date.now()+864e5])):{};   /* 12=조건부 기프트 8개, 13=그 8개가 모두 선명(2026-12-12) */
    const spr=G.libs.setParty(s,["kyu","lib2","lib3"].slice(0,party)); 
    if(IM&&!IM.includes(":")) s.conqueredIds=G.data.WEAK_POINTS.filter(g=>!g.boss&&g.id!==gid).map(g=>g.id);   /* 각인이 다 열린 저장 = 적도 그만큼 셈(MB.IM_FOE) */
    A.create(gid,{rng}); const m=A.mb;
    /* 각인: rand = 아무 6권, 고르기도 아무거나 · 손님id 목록 = 그 6권, 앞에 적은 것부터 고름 · id:good|stain = 그 카드 하나만 3막부터 켬 */
    if(IM){ const ids=G.data.WEAK_POINTS.filter(g=>!g.boss&&g.id!==gid).map(g=>g.id);
      if(IM==="rand"){ for(let i=ids.length-1;i>0;i--){ const j=Math.floor(rng()*(i+1)); [ids[i],ids[j]]=[ids[j],ids[i]]; } m.im.left=ids.slice(0,6); }
      else if(!IM.includes(":")) { const L=IM.split(",").filter(x=>x!==gid); for(let i=L.length-1;i>0;i--){ const j=Math.floor(rng()*(i+1)); [L[i],L[j]]=[L[j],L[i]]; } m.im.left=L; } }
    const imGo=()=>{ if(!IM) return; if(IM.includes(":")){ const [id,side]=IM.split(":"); if(m.battle.scene===3&&!m.im.taken.length) m.im.taken.push({id,side,star:IMSTAR}); return; }
      if(m.battle.phase!=="imprint") return; const o=m.im.offer; o.forEach(c=>c.star=IMSTAR); const r=IM.split(","); A.pickImprint(IM==="rand"?Math.floor(rng()*o.length):o.map((c,i)=>[r.indexOf(c.id),i]).sort((a,b)=>a[0]-b[0])[0][1]); }; if(m.battle.units.filter(u=>u.side==="ally").length!==party) throw new Error("party "+party+" got "+m.battle.units.filter(u=>u.side==="ally").length); const qn=Object.keys(m.qpool).length;
    let gOpen=0, bleedN=0, bleedSum=0, stag=0, lstag=0, scenes=0; const hits=[]; let fullN=0, fullK=0, oneS=0, eAct=0, aAct=0, dOne=0, dClash=0, dReuse=0, dLeft=0;
    while(!m.outcome && scenes<60){
      scenes++; imGo();
      const ok=rng()<acc; A.answer(ok);
      const B=m.battle, en=B.units.filter(u=>u.side==="enemy"&&u.hp>0), aimed={};
      if(m.place) gOpen++;
      for(const e of en){ bleedN++; bleedSum+=(e.status||[]).filter(x=>x.id==="bleed").reduce((a,x)=>a+x.stacks,0); }   /* 막 시작 적 출혈 */
      if(SMART) SimAI.act();
      else for(const u of B.units.filter(u=>u.side==="ally"&&u.hp>0)){
        u.dice.forEach((d,i)=>{
          const hand=A.hand(u.id).filter(c=>A.usable(u.id,c).usable).sort((x,y)=>score(y)-score(x));
          { const pi=hand.findIndex(c=>{ const P=A.cardOf(c); return P&&P.fx&&P.fx.some(f=>f.place); }); if(pi>0) hand.unshift(hand.splice(pi,1)[0]); }   /* 아공간 책장은 쓸 수 있으면 먼저 */
          if(!hand.length) return;
          let t=null;
          for(const e of en) e.dice.forEach((ed,k)=>{ if(!t&&ed.target&&ed.target.unit===u.id&&ed.target.die===i) t={unit:e.id,die:k}; });
          if(!t) for(const e of en) e.dice.forEach((ed,k)=>{ if(!t&&ed.target&&ed.target.unit===u.id) t={unit:e.id,die:k}; });
          if(!t&&m.place&&m.place.kind==="garden"&&!(GARDEN&&GARDEN.noSpread)){ const bl=e=>(e.status||[]).filter(x=>x.id==="bleed").reduce((a,x)=>a+x.stacks,0)+(aimed[e.id]||0)*2; const e=en.slice().sort((x,y)=>bl(x)-bl(y))[0]; if(e) t={unit:e.id,die:e.dice.length?0:null}; }   /* 정원: 출혈이 가장 모자란 적부터(통행세) */
          if(!t){ const e=en.slice().sort((x,y)=>x.hp-y.hp)[0]; if(!e) return; t={unit:e.id,die:e.dice.length?0:null}; }
          aimed[t.unit]=(aimed[t.unit]||0)+1;
          A.assign(u.id,i,hand[0],t);
        });
      }
      const cur=Object.fromEntries(m.battle.units.map(u=>[u.id,u.hp])), mx=Object.fromEntries(m.battle.units.map(u=>[u.id,u.maxHp]));
      eAct+=m.battle.units.filter(u=>u.side==="enemy"&&u.hp>0).reduce((t,u)=>t+u.dice.length,0); aAct+=m.battle.units.filter(u=>u.side==="ally"&&u.hp>0).reduce((t,u)=>t+u.dice.filter(d=>d.card).length,0);
      const ev=A.resolveOnly()||[];
      oneS+=ev.filter(e=>e.kind==="one-sided"&&e.by&&e.by.unit[0]==="e").length;
      for(const e of ev) for(const st of (e.steps||[])){ const d=st.dmg; if(!d||!(d.hp>0)||d.unit[0]==="e") continue; if(e.kind==="one-sided") dOne+=d.hp; else if(e.b&&e.b.reused) dReuse+=d.hp; else if(st.aVal==null||st.bVal==null) dLeft+=d.hp; else dClash+=d.hp; }   /* 사서가 합 없이 맞은 적 공격 */
      /* 사서가 적을 때린 한 방(체력 피해 > 0): 한 방/그 적 최대 체력, 꽉 찬 적이 한 방에 쓰러졌는지 */
      for(const e of ev) for(const st of (e.steps||[])){ const d=st.dmg; if(!d||!(d.hp>0)) continue; const before=cur[d.unit]; cur[d.unit]=Math.max(0,before-d.hp);
        if(d.unit[0]!=="e") continue; hits.push(d.hp/mx[d.unit]); if(before>=mx[d.unit]){ fullN++; if(d.hp>=mx[d.unit]) fullK++; } }
      for(const e of ev) for(const id of (e.result&&e.result.staggered)||[]) if(id[0]==="e"){ stag++; if(m.battle.units.find(u=>u.id===id).leader) lstag++; }
      if(HEAL&&!m.outcome) for(const u of m.battle.units.filter(u=>u.side==="ally"&&u.hp>0)) u.hp=Math.min(u.maxHp,u.hp+Math.round(u.maxHp*(ok?HEAL.correct||0:HEAL.wrong||0)));   /* 실험: 막 끝 회복(최대 체력 비율) */
      if(!m.outcome) A.nextScene();
    }
    const al=m.battle.units.filter(u=>u.side==="ally"), leader=m.battle.units.find(u=>u.side==="enemy"&&u.leader);
    const en2=m.battle.units.filter(u=>u.side==="enemy");
    const dA=al.reduce((t,u)=>t+u.maxHp-Math.max(0,u.hp),0)/scenes, dE=en2.reduce((t,u)=>t+u.maxHp-Math.max(0,u.hp),0)/scenes;
    return {dA,dE,win:m.outcome==="win"?1:(m.outcome==="lose"?0:-1),scenes,qn,hp:al.reduce((t,u)=>t+Math.max(0,u.hp),0)/al.reduce((t,u)=>t+u.maxHp,0),stag,lstag,hits,fullN,fullK,oneS:oneS/scenes,eAct:eAct/scenes,aAct:aAct/scenes,dOne:dOne/scenes,dClash:dClash/scenes,dReuse:dReuse/scenes,dLeft:dLeft/scenes,gOpen,gOpened:m.placeUsed?1:0,bleed:bleedN?bleedSum/bleedN:0};
  }
  const m0w=gid=>G.data.WEAK_POINTS.find(g=>g.id===gid).weakness;
  const out=[]; const save0=JSON.stringify(s);
  const guests=GUESTS||G.data.WEAK_POINTS.map(g=>g.id);
  for(const [lv,party] of (CFG||[[0,1],[0,2],[0,3],[4,3]])) for(const acc of (ACC||[.3,.7,1])) {
    for(const gid of guests){ for(const k in s) delete s[k]; Object.assign(s,JSON.parse(save0));   /* 앞 손님 판의 저장(틀린 문제 등)이 새지 않게 */
      const rng=Math.random=mul(gid.length*7919+lv*31+Math.round(acc*100)); const R=[];
      for(let i=0;i<N;i++) R.push(battle(gid,acc,lv,party,rng));
      const H=R.flatMap(r=>r.hits).sort((a,b)=>a-b);
      out.push({gid,lv,acc,party,R:R.map(r=>[r.win,r.scenes,r.qn,Math.round(r.hp*100),r.stag,r.lstag,+r.dA.toFixed(1),+r.dE.toFixed(1),m0w(gid),+r.oneS.toFixed(2),+r.eAct.toFixed(2),+r.aAct.toFixed(2),+r.dOne.toFixed(2),+r.dClash.toFixed(2),+r.dReuse.toFixed(2),+r.dLeft.toFixed(2),r.gOpen,r.gOpened,+r.bleed.toFixed(2)]),
        hit:{n:H.length,sum:H.reduce((t,x)=>t+x,0),q:[.25,.5,.75].map(f=>H.length?+H[Math.floor(H.length*f)].toFixed(3):0),fullN:R.reduce((t,r)=>t+r.fullN,0),fullK:R.reduce((t,r)=>t+r.fullK,0)},
        hitsRaw:H.map(x=>+x.toFixed(3))}); }
  }
  Object.assign(s,JSON.parse(save0));
  return out;
};
const ARG={IM:process.env.IM||"",IMSTAR:+(process.env.IMSTAR||2),SMART:MODE==="smart",N,HPO:process.env.HPO?JSON.parse(process.env.HPO):null,CFG:process.env.CFG?JSON.parse(process.env.CFG):null,GUESTS:process.env.GUESTS?process.env.GUESTS.split(","):null,DECK:process.env.DECK?process.env.DECK.split(","):null,ACC:process.env.ACC?process.env.ACC.split(",").map(Number):null,OUTFITS:(process.env.OUTFITS||"truth-robe,protection-coat,bid-coat").split(","),G12:process.env.G12?JSON.parse(process.env.G12):null,PAGES:process.env.PAGES?JSON.parse(process.env.PAGES):null,GARDEN:process.env.GARDEN?JSON.parse(process.env.GARDEN):null,DECKS:process.env.DECKS?process.env.DECKS.split("|").map(x=>x.split(",")):null};
const allG=ARG.GUESTS||await pages[0].evaluate(()=>__studyGame.data.WEAK_POINTS.map(g=>g.id));
const parts=await Promise.all(pages.map((p,i)=>{ const G=allG.filter((_,k)=>k%JOBS===i); return G.length?p.evaluate(simOne,{...ARG,GUESTS:G}):[]; }));
const res=parts.flat(), cfgAt=x=>(ARG.CFG||[[0,1],[0,2],[0,3],[4,3]]).findIndex(c=>c[0]===x.lv&&c[1]===x.party)*1e4+(ARG.ACC||[.3,.7,1]).indexOf(x.acc)*1e3+allG.indexOf(x.gid);
res.sort((x,y)=>cfgAt(x)-cfgAt(y));
if(process.env.OUT) writeFileSync(AI==="both"?process.env.OUT.replace(/(\.\w+)?$/,`-${MODE}$1`):process.env.OUT,JSON.stringify(res));
if(process.env.CSV){ /* 열 = R 배열 순서(아래 주석) + 앞에 조건 열. result 1승 0패 -1미결, win 은 승=1 */
  const H="gid,lv,party,acc,result,win,turns,qs,hp_pct,enemy_stag,boss_stag,lib_dmg_turn,enemy_dmg_turn,weak,onesided_hits_turn,enemy_dice_turn,lib_dice_turn,lib_dmg_onesided,lib_dmg_clash_lost,lib_dmg_reused_die,lib_dmg_left_dice,garden_open_acts,garden_opened,enemy_bleed_act_start";
  const rows=[H]; for(const x of res) for(const r of x.R) rows.push([x.gid,x.lv,x.party,x.acc,r[0],r[0]===1?1:0,...r.slice(1)].join(","));
  const to=AI==="both"?process.env.CSV.replace(/(\.\w+)?$/,`-${MODE}$1`):process.env.CSV;
  mkdirSync(dirname(to),{recursive:true}); writeFileSync(to,rows.join("\n")+"\n"); console.log(`CSV ${rows.length-1}행 → ${to}`); }
const hitsRaw=res.map(x=>{ const h=x.hitsRaw; delete x.hitsRaw; return h; });
/* 행: R=[승(1)/패(0)/미결(-1), 막 수, 문제 수, 남은 HP%, 적 흐트러짐, 우두머리 흐트러짐, 사서 피해/막, 적 피해/막, 약점, 일방 피격/막, 적 주사위/막, 사서 쓴 주사위/막, 사서 피해/막: 일방·합 패배·남은 회피 패배, 합에서 상대 주사위가 먼저 떨어져 남은 주사위에 맞음] */
const med=a=>{ const s=a.slice().sort((x,y)=>x-y); return s.length?s[s.length>>1]:0; }, pct=x=>Math.round(x*100);
const keys=[...new Set(res.map(x=>JSON.stringify([x.lv,x.party,x.acc])))].map(k=>JSON.parse(k));
console.log("| 기프트(사서당) | 사서 | 정답률 | 승률% | 평균 막 | 막/문제 중앙 | 0.8~1.2% | 미결% | 한 방 중앙% | 꽉 찬 적 한 방 사망% | 방/막 | 적 주사위/막 | 사서 주사위/막 | 일방 피격/막 |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|");
let allHits=[], allFN=0, allFK=0;
for(const [g,n,acc] of keys){ const sel=res.map((x,i)=>[x,i]).filter(([x])=>x.lv===g&&x.party===n&&x.acc===acc), R=sel.flatMap(([x])=>x.R), r=R.map(x=>x[1]/x[2]);
  const H=sel.flatMap(([,i])=>hitsRaw[i]), fN=sel.reduce((t,[x])=>t+x.hit.fullN,0), fK=sel.reduce((t,[x])=>t+x.hit.fullK,0); allHits=allHits.concat(H); allFN+=fN; allFK+=fK;
  console.log(`| ${g} | ${n} | ${pct(acc)}% | ${pct(R.filter(x=>x[0]===1).length/R.length)} | ${(R.reduce((t,x)=>t+x[1],0)/R.length).toFixed(1)} | ${med(r).toFixed(2)} | ${pct(r.filter(x=>x>=.8&&x<=1.2).length/R.length)} | ${pct(R.filter(x=>x[0]===-1).length/R.length)} | ${pct(med(H))} | ${(fN?fK/fN*100:0).toFixed(1)} | ${(H.length/R.reduce((t,x)=>t+x[1],0)).toFixed(2)} | ${(R.reduce((t,x)=>t+x[10],0)/R.length).toFixed(1)} | ${(R.reduce((t,x)=>t+x[11],0)/R.length).toFixed(1)} | ${(R.reduce((t,x)=>t+x[9],0)/R.length).toFixed(1)} |`); }
console.log(`\n전체 한 방 중앙 ${pct(med(allHits))}% (사분위 ${pct(allHits.slice().sort((a,b)=>a-b)[allHits.length>>2]||0)}~${pct(allHits.slice().sort((a,b)=>a-b)[(allHits.length*3)>>2]||0)}%, ${allHits.length}방) · 꽉 찬 적 한 방 사망 ${(allFN?allFK/allFN*100:0).toFixed(1)}% (${allFK}/${allFN})`);
console.log(`\n정답률 ${Math.round(ACC_SHOW*100)}% 손님별 (중앙 막 / 문제 수 / 승률%)`);
for(const [g,n] of [...new Set(keys.map(k=>k[0]+","+k[1]))].map(s=>s.split(",").map(Number))){
  console.log(`기프트 ${g} · 사서 ${n}: `+res.filter(x=>x.lv===g&&x.party===n&&x.acc===ACC_SHOW).map(x=>`${x.gid} ${med(x.R.map(r=>r[1]))}/${x.R[0][2]} ${pct(x.R.filter(r=>r[0]===1).length/x.R.length)}%`).join(" · ")); }
}
await b.close(); server.close();
