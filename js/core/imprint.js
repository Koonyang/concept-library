/* 개념의 서고 — 각인 (2026-12-24, 화면 없음). 접대 중 감정이 차오르면 정화한 손님의 책을 골라 그 접대 동안 힘을 빌린다.
   설계 docs/superpowers/specs/2026-12-24-imprint-design.md. 카드 데이터는 손님 파일의 imprint(보스 빼고 손님마다 하나) → IMPRINTS(js/core/data.js).
     imprint:{ name, good:[규칙] 각인 면, stain:[규칙] 얼룩 면(더 셈), bad:[규칙] 얼룩의 대가 }
   규칙 둘 중 하나. 숫자는 값 하나 또는 [기본, 별 오른 값]: good·stain 은 ★3, bad 는 ★2 부터 둘째 값.
     k 가 0 인 쪽에서는 그 규칙이 없는 것(글에도 안 나옴): [0,1] = ★3 에서만 붙는 작은 규칙. ★3 이 ★1 의 두 배가 되지 않게 쓴다(2026-12-28).
     ① {on, n?, do, k, to?}           때가 되면 한 번: on = IM_ON, do = IM_DO, to = self(기본)|all 사서 전원|foe 그 적
        합·피해로 켜지는 것(IM_ON[].ex)은 사서마다 한 막에 한 번
     ② {dice, when?, n?, k, only?}    사서 주사위 범위 +k: dice = 전부|공격|방어|회피, when = IM_WHEN, only = "min"|"max" 면 한쪽만
        {foe:true, k, only}           적 주사위 범위
   카드 글은 규칙에서 저절로 만들어진다(imText). 없는 종류가 필요하면 표에 한 줄(tests/imprint.test.mjs 가 저절로 돌린다).
   편성 save.imprints=[손님 id 최대 6]. 꽂은 것 중 지금 싸우는 손님 책은 그 접대 동안 꺼진다.
   전투 mb.im={left 아직 안 나온 책, taken 고른 것, offer 지금 고를 것|null, step 몇 번 펼쳤나}. 고를 때는 battle.phase 가 "imprint" → 고르면 "question". */
const IM={ slots:IMPRINT_SLOTS, at:[1,2] };   /* at: 사서 감정 단계 평균이 이만큼이면 펼친다 */
const imVal=(v,up)=>Array.isArray(v)?v[up?1:0]:v;
const IM_ON={
  scene:{tx:n=>n>1?`${n}막마다`:"막마다"}, correct:{tx:()=>"정답이면"}, wrong:{tx:()=>"오답이면"}, combo:{tx:n=>`연속 정답 ${n}부터 정답마다`},
  win:{ex:1,tx:()=>"합에서 이기면"}, lose:{ex:1,tx:()=>"합에서 지면"}, guard:{ex:1,tx:()=>"방어로 합에서 이기면"}, hit:{ex:1,tx:()=>"체력 피해를 주면"}, strike:{ex:1,tx:()=>"일방 공격이 적중하면"},
  hurt:{ex:1,tx:()=>"체력 피해를 받으면"}, kill:{ex:1,tx:()=>"적을 쓰러뜨리면"} };
/* run(대상, 값, 지금?) → 화면에 띄울 것 {unit,kind,n,status?} 또는 null. 막 시작·답(now)에는 바로, 교환 중에는 다음 막 */
const IM_DO={
  heal:{tx:k=>`체력 ${k} 회복`,run:(u,k)=>{ const c=mb.x[u.id].cu, b=c.hp; c.hp=Math.min(c.hpMax,b+k); return c.hp>b?{kind:"heal",n:c.hp-b}:null; }},
  calm:{tx:k=>`흐트러짐 ${k} 회복`,run:(u,k)=>{ const c=mb.x[u.id].cu, b=c.st; if(c.stag) return null; c.st=Math.min(c.stMax,b+k); return c.st>b?{kind:"calm",n:c.st-b}:null; }},
  hurt:{tx:k=>`체력 ${k} 잃음`,run:(u,k)=>{ const c=mb.x[u.id].cu, b=c.hp; c.hp=Math.max(1,b-k); return b>c.hp?{kind:"hurt",n:b-c.hp}:null; }},
  jolt:{tx:k=>`흐트러짐 ${k} 잃음`,run:(u,k)=>{ const c=mb.x[u.id].cu, b=c.st; if(c.stag) return null; c.st=Math.max(1,b-k); return b>c.st?{kind:"jolt",n:b-c.st}:null; }},
  light:{tx:(k,now)=>`${now?"":"다음 막 "}빛 +${k}`,run:(u,k,now)=>{ if(!now){ mb.x[u.id].pendingLight+=k; return {kind:"nextLight",n:k}; } const b=u.light; u.light=Math.min(u.maxLight,b+k); return u.light>b?{kind:"light",n:u.light-b}:null; }},
  full:{tx:()=>"빛 가득",run:u=>{ const b=u.light; u.light=u.maxLight; return u.light>b?{kind:"light",n:u.light-b}:null; }},
  draw:{tx:(k,now)=>`${now?"":"다음 막 "}책장 ${k}장`,run:(u,k,now)=>{ const X=mb.x[u.id]; if(!now) X.pendingDraw+=k; else { const b=X.handIds.length; drawPages(X,k); k=X.handIds.length-b; } return k?{kind:"draw",n:k}:null; }} };
for(const id of ["str","prot","feeble","frag"]) IM_DO[id]={tx:(k,now)=>`${now?"이번 막":"다음 막"} ${MB_STATUS[id].name} ${k}`,run:(u,k,now)=>{
  if(!now) return mbGive(u,id,k)?{kind:"give",status:id,n:k}:null;
  const L=u.status=u.status||[], e=L.find(s=>s.id===id&&!s.pending); if(e) e.stacks=Math.min(MB_STATUS_CAP,e.stacks+k); else L.push({id,stacks:k,pending:false}); return {kind:"give",status:id,n:k}; }};
const imAims=foe=>foe?mbLive("ally").filter(a=>a.dice.some(d=>d.card&&d.target&&d.target.unit===foe.id)).length:0;
const imBad=u=>!!u&&(u.status||[]).some(s=>!s.pending&&s.stacks>0&&MB_STATUS[s.id].bad);
/* 주사위 조건: on(사서, 적, 책장, n, 합인가). f = 상대를 알아야 하는 것(손패 숫자에는 안 넣음) */
const IM_WHEN={
  correct:{on:()=>!!mbQState().correct,tx:()=>"정답 막에 "}, wrong:{on:()=>{ const q=mbQState(); return !!q.answered&&!q.correct; },tx:()=>"오답 막에 "},
  first:{on:u=>mb.x[u.id].imAct!==mb.battle.scene,tx:()=>"그 막 첫 교환의 "}, later:{on:u=>mb.x[u.id].imAct===mb.battle.scene,tx:()=>"첫 교환 뒤의 "},
  heavy:{on:(u,f,p,n)=>!!p&&(p.cost||0)>=n,tx:n=>`빛 ${n} 이상 책장의 `}, light:{on:(u,f,p,n)=>!!p&&(p.cost||0)<=n,tx:n=>`빛 ${n} 이하 책장의 `},
  low:{on:u=>u.hp<=u.maxHp/2,tx:()=>"체력이 절반 이하면 "}, high:{on:u=>u.hp>u.maxHp/2,tx:()=>"체력이 절반보다 많으면 "},
  focus:{f:1,on:(u,f)=>imAims(f)>=2,tx:()=>"둘 이상이 같은 적을 노리면 "}, lone:{f:1,on:(u,f)=>imAims(f)<2,tx:()=>"혼자 노리는 적에게 "},
  weak:{f:1,on:(u,f)=>imBad(f),tx:()=>"나쁜 상태인 적에게 "}, sound:{f:1,on:(u,f)=>!!f&&!imBad(f),tx:()=>"나쁜 상태가 없는 적에게 "},
  free:{f:1,on:(u,f,p,n,c)=>!c,tx:()=>"일방 공격의 "}, clash:{f:1,on:(u,f,p,n,c)=>!!c,tx:()=>"합에서 "},
  even:{on:()=>mb.battle.scene%2===0,tx:()=>"짝수 막에 "}, odd:{on:()=>mb.battle.scene%2===1,tx:()=>"홀수 막에 "},
  from:{on:(u,f,p,n)=>mb.battle.scene>=n,tx:n=>`${n}막부터 `}, until:{on:(u,f,p,n)=>mb.battle.scene<n,tx:n=>`${n}막 전에는 `} };

/* ---------- 카드·편성 ---------- */
const imStar=gid=>Math.max(1,masteryOf(gid).stars|0);
const imSlots=()=>save.imprints=cleanImprints(save.imprints,save);
function imToggle(gid){
  const L=imSlots(); if(!IMPRINTS[gid]||!save.conqueredIds.includes(gid)) return {ok:false,why:"아직 정화하지 못한 책"};
  if(L.includes(gid)) save.imprints=L.filter(x=>x!==gid); else if(L.length>=IM.slots) return {ok:false,why:`${IM.slots}권이 다 찼어`}; else save.imprints=[...L,gid];
  persist(); return {ok:true,on:save.imprints.includes(gid)}; }
/* 그 면의 규칙 [규칙, 별 올랐나, 대가인가] */
const imRules=(gid,side,star)=>{ const C=IMPRINTS[gid]; if(!C) return []; return (side==="stain"?[...C.stain.map(r=>[r,star>=3,false]),...C.bad.map(r=>[r,star>=2,true])]:C.good.map(r=>[r,star>=3,false])).filter(([r,up])=>imVal(r.k,up)!==0); };
const imSign=k=>k<0?`−${-k}`:`+${k}`;
function imText(r,up){
  const k=imVal(r.k,up), n=imVal(r.n,up), only=r.only==="min"?"최솟값 ":r.only==="max"?"최댓값 ":"";
  if(r.foe) return `적 주사위 ${only}${imSign(k)}`;
  if(r.dice) return `${r.when?IM_WHEN[r.when].tx(n):""}${r.dice==="전부"?"모든":r.dice} 주사위 ${only}${imSign(k)}`;
  const O=IM_ON[r.on], who=r.to==="foe"?"그 적 ":r.to==="all"||!O.ex?"사서 전원 ":""; return `${O.tx(n)} ${who}${IM_DO[r.do].tx(k,!O.ex)}${O.ex?" ·\u00a0막마다\u00a01번":""}`; }
function imCard(gid,side,star){ const g=GUEST_BY[gid]; star=star||imStar(gid); const R=imRules(gid,side,star);
  return {id:gid,concept:g.concept,name:IMPRINTS[gid].name,side,star,text:R.filter(x=>!x[2]).map(x=>imText(x[0],x[1])),bad:R.filter(x=>x[2]).map(x=>imText(x[0],x[1]))}; }
/* 별이 from→to 로 바뀌면 달라지는 규칙만: [{side 면, bad 대가인가, was 전 글|null(새로 붙음), now 뒤 글|null(없어짐)}]. from 0 = 처음 얻음(전부 새것) */
function imChange(gid,from,to){ const C=IMPRINTS[gid]; if(!C) return null; const tx=(r,star,at)=>{ const up=star>=at; return star<1||imVal(r.k,up)===0?null:imText(r,up); };
  return {name:C.name,rows:[["good","good",3],["stain","stain",3],["stain","bad",2]].flatMap(([side,key,at])=>C[key].map(r=>({side,bad:key==="bad",was:tx(r,from,at),now:tx(r,to,at)}))).filter(x=>x.was!==x.now)}; }
const imList=()=>WEAK_POINTS.filter(g=>IMPRINTS[g.id]).map(g=>{ const open=save.conqueredIds.includes(g.id); return {id:g.id,open,on:open&&imSlots().includes(g.id),floorId:g.floorId,...(open?{good:imCard(g.id,"good"),stain:imCard(g.id,"stain")}:{})}; });

/* ---------- 접대 중 ---------- */
function imInit(m){ const L=cleanImprints(save.imprints,save).filter(x=>x!==m.guestId); for(let i=L.length-1;i>0;i--){ const j=Math.floor(m.rng()*(i+1)); [L[i],L[j]]=[L[j],L[i]]; }
  m.im={left:L,taken:[],offer:null,step:0,shown:[],pos:0,neg:0}; m.imEvents=[]; }
/* 막 시작: 펼칠 때면 이번 책들을 정하고 true. 얼룩 면 수 = 지난번 고른 뒤 모은 사서 감정 코인 중 부정 비율 */
function imOpen(){
  const S=mb.im; if(!S||S.offer||S.step>=IM.at.length||!S.left.length) return false;
  const al=mbSide("ally"), sum=k=>al.reduce((t,u)=>t+(u[k]||0),0); if(sum("emotion")/al.length<IM.at[S.step]) return false;
  const n=S.step===IM.at.length-1?S.left.length:Math.ceil(S.left.length/(IM.at.length-S.step)), ids=S.left.splice(0,n), pos=sum("emoPos"), neg=sum("emoNeg"), dp=pos-S.pos, dn=neg-S.neg;
  const stains=dp+dn>0?Math.round(n*dn/(dp+dn)):0, order=ids.map((_,i)=>[mb.rng(),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]), st=new Set(order.slice(0,stains));
  S.pos=pos; S.neg=neg; S.step++; S.offer=ids.map((id,i)=>({id,side:st.has(i)?"stain":"good",star:imStar(id)})); S.shown.push(...S.offer); return true; }
function imPick(i){
  const B=mb&&mb.battle, S=mb&&mb.im; if(!B||B.phase!=="imprint"||!S||!S.offer||!S.offer[i]) return false;
  const c=S.offer[i]; S.offer=null; S.taken.push(c); mb.log.push(`「${GUEST_BY[c.id].concept}」의 책을 펼쳤다.`); B.phase="question"; imFire("scene",null,null,null,c); return true; }
/* 때가 된 규칙을 켠다. u 없으면 산 사서 모두. out 없으면 mb.imEvents(화면이 읽고 비움) */
function imFire(on,u,foe,out,just){
  const S=mb&&mb.im; if(!S||!S.taken.length) return; const O=IM_ON[on], now=!O.ex; out=out||mb.imEvents;
  for(const c of just?[just]:S.taken) imRules(c.id,c.side,c.star).forEach(([r,up],ri)=>{
    if(r.on!==on) return; const n=imVal(r.n,up), k=imVal(r.k,up);
    if(on==="scene"&&mb.battle.scene%(n||1)) return; if(on==="combo"&&(mb.combo||0)<n) return;
    if(u){ const X=mb.x[u.id], used=X.imUsed&&X.imUsed.scene===mb.battle.scene?X.imUsed:(X.imUsed={scene:mb.battle.scene}), key=c.id+ri; if(X.cu.hp<=0||used[key]) return; used[key]=1; }
    for(const t of r.to==="foe"?[foe]:r.to==="all"||!u?mbLive("ally"):[u]){ if(!t||mb.x[t.id].cu.hp<=0) continue; const e=IM_DO[r.do].run(t,k,now); if(e){ mbSync(t); out.push({unit:t.id,...e,im:c.id}); } } }); }
/* 교환 하나가 끝난 뒤(사서 쪽 결과만) */
function imExchange(ally,enemy,o,out){
  if(!mb.im||!mb.im.taken.length) return; const f=on=>imFire(on,ally,enemy,out);
  if(o.win) f("win"); if(o.lose) f("lose"); if(o.guard) f("guard"); if(o.hit){ f("hit"); if(!o.clash) f("strike"); } if(o.hurt) f("hurt"); if(o.kill) f("kill");
  if(o.acted) mb.x[ally.id].imAct=mb.battle.scene; }
/* 주사위 범위에 더할 값 [최솟값, 최댓값]. 엔진·시뮬 AI 가 함께 쓴다 */
function imDice(u,foe,page,d,clash){
  let lo=0, hi=0; if(!mb||!mb.im||!u||!u.side) return [0,0];
  for(const c of mb.im.taken) for(const [r,up] of imRules(c.id,c.side,c.star)){
    if(u.side==="ally"?!r.dice:!r.foe) continue; if(r.dice&&r.dice!=="전부"&&(r.dice==="공격"?!isAttack(d.type):r.dice!==d.type)) continue;
    if(r.when&&((IM_WHEN[r.when].f&&!foe)||!IM_WHEN[r.when].on(u,foe,page,imVal(r.n,up),clash))) continue; const k=imVal(r.k,up); if(r.only!=="max") lo+=k; if(r.only!=="min") hi+=k; }
  return [lo,hi]; }
const imAdd=(u,foe,page,d,clash,lo,hi)=>{ const [a,b]=imDice(u,foe,page,d,clash); if(!a&&!b) return [lo,hi]; lo=Math.max(1,lo+a); return b<0?[Math.min(lo,Math.max(1,hi+b)),Math.max(1,hi+b)]:[Math.min(lo,hi+b),hi+b]; };
const imBattle=()=>mb&&mb.im?{offer:mb.im.offer&&mb.im.offer.map(c=>imCard(c.id,c.side,c.star)),taken:mb.im.taken.map(c=>imCard(c.id,c.side,c.star))}:{offer:null,taken:[]};
/* 데이터 검사(tools/content/check.mjs·시험) */
function imErrors(g){
  const C=IMPRINTS[g.id], out=[]; if(g.boss) return C?["보스는 각인 카드가 없다"]:[]; if(!C) return ["imprint(각인 카드) 없음"]; if(!C.name) out.push("imprint.name 없음");
  for(const s of ["good","stain","bad"]){ if(!(C[s]||[]).length){ out.push(`imprint.${s} 비었음`); continue; }
    C[s].forEach((r,i)=>{ const at=`imprint.${s}[${i}]`; if(r.dice?!["전부","공격","방어","회피"].includes(r.dice)||(r.when&&!IM_WHEN[r.when]):r.foe?false:!IM_ON[r.on]||!IM_DO[r.do]) out.push(at+": 모르는 규칙"); else if(/undefined|NaN/.test(imText(r)+imText(r,true))) out.push(at+": 값 빠짐"); }); }
  return out; }
