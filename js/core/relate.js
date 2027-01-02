/* 개념의 서고 — 관련 책장 지도(2027-01-02 큐 양). effects.js 다음에 싣는다. 화면 없음.
   책장 데이터(fx·power·dice·entrust·counter)에서 꼬리표를 뽑아 잇는다(docs/design-space.md 2-0 의 "내놓는 것·읽는 것"). 새 책장·상태는 저절로 들어간다.
     out 내놓는 것 · in 읽는 것          한쪽의 out 이 다른 쪽의 in      → 물림(REL_W.use)
     같은 out 이나 같은 in                                            → 같은 것(REL_W.same, REL_LOOSE 는 너무 넓어 세지 않음)
     mout 곱해 주는 것 · min 곱해지는 것  한쪽의 mout 이 다른 쪽의 min  → 곱함(REL_W.mult)
   새 효과 종류(PAGE_FX)·조건(PAGE_POWER)·주사위 성질(DIE_FX)을 만들면 아래 표에 한 칸(빠지면 tests/relate.test.mjs 가 잡는다). */
const REL_W={use:6,same:2,mult:1}, REL_LOOSE=new Set(["bad","hitFx"]);
const relJosa=(w,a,b)=>{ const c=w.charCodeAt(w.length-1)-0xAC00; return w+(c>=0&&c%28?a:b); };
const relBleed=P=>(P.fx||[]).some(f=>f.place==="garden");
/* 효과 종류 → 꼬리표. t(칸, 꼬리표) */
const REL_FX={
  give:(f,t)=>{ const self=f.to==="self", S=MB_STATUS[f.give]; t("out",f.give); if(!self&&S.bad) t("out","bad"); if(!self&&f.on==="hit") t("out","hitFx");
    if((self&&f.give==="str")||(!self&&f.give==="frag")) t("mout","many"); if(self&&f.give==="focus") t("mout","wide"); if(!self&&f.give==="mark") t("in","gang"); },
  light:(f,t)=>{ if(f.light>0){ t("out","light"); t("mout","heavy"); } },
  nextLight:(f,t)=>{ if(f.nextLight>0){ t("out","light"); t("mout","heavy"); } },
  draw:(f,t)=>{ if(f.draw>0){ t("out","draw"); t("mout","again"); } },
  place:(f,t)=>{ if(f.place==="garden"){ t("in","bleed"); t("out","bleed"); } if(f.place==="chance") t("in","boom"); },
  relay:(f,t)=>{ t("in","gang"); t("in","mate"); }, lend:(f,t)=>t("in","mate"), pet:(f,t)=>t("in","hitFx"),
  heal:(f,t)=>t("out","heal"), calm:(f,t)=>t("out","calm"), cleanse:(f,t)=>t("out","cleanse"),
  shift:(f,t)=>t("in","selfBad"), steal:(f,t)=>t("in","foeGood"), spread:(f,t)=>t("in",f.spread), detonate:(f,t)=>t("in",f.detonate)
};
const REL_POWER={ emotion:["emotion"], lastFoe:["lastFoe"], foeBleed:["bleed"], foeBad:["bad"], hurt:["hurt"], combo:["combo"], barrier:["barrier"], shots:["gang"], outnumbered:["outnumbered"] };
const REL_DIE={ rise:["in","chain"], carry:["in","chain"], pair:["in","chain"], grow:["min","again"], forge:["in","foeEye"], pick:["in","pick"] };
/* 꼬리표 → 카드에 적는 글 [내놓을 때, 읽을 때]. 상태는 이름으로 저절로 */
const REL_TX={ bad:["나쁜 상태를 검","나쁜 상태가 쌓이면 세짐"], hitFx:["적중 상태를 검","적중 상태를 되풀이"], light:["빛을 얻음"], draw:["책장을 뽑음"], boom:["폭주를 터뜨림","폭주가 터져야 열림"],
  gang:["","같은 적을 함께 노림"], mate:["","동료에게 건넴"], heal:["체력을 회복"], calm:["흐트러짐을 회복"], cleanse:["나쁜 상태를 지움"], selfBad:["","내 나쁜 상태를 떠넘김"], foeGood:["","상대의 좋은 상태를 빼앗음"],
  emotion:["","감정이 높으면 세짐"], lastFoe:["","적이 하나면 세짐"], hurt:["","체력이 낮으면 세짐"], combo:["","연속 정답이면 세짐"], outnumbered:["","수가 밀리면 세짐"],
  chain:["","앞 주사위를 이어받음"], foeEye:["","맞선 눈을 베낌"], pick:["","나은 눈을 고름"], counter:["","반격"], lose:["","합에서 지면 얻음"],
  many:["",""], wide:["집중으로 최댓값","눈 폭이 넓음"], heavy:["빛을 얻음","빛을 많이 씀"], again:["책장을 뽑음","쓸수록 세짐"] };
const relTx=(t,read,P)=>{ if(t==="many") return read?"공격 주사위가 여럿":(P.fx||[]).some(f=>f.give==="str")?"힘을 얻음":"무방비를 검";
  if(t.startsWith("keep:")) return read?`${t.slice(5)}으로 먼저 굴림`:`${relJosa(t.slice(5),"을","를")} 맡겨 둠`;
  if(t==="focus"&&read) return "집중이면 반드시 폭주";
  const S=MB_STATUS[t]; if(!S) return REL_TX[t][read?1:0]||REL_TX[t][0];
  if(!read) return relJosa(S.name,"을","를")+(S.bad?" 검":" 얻음");
  return relBleed(P)?"출혈을 모아 터뜨림":(P.power?relJosa(S.name,"이면","면")+" 세짐":relJosa(S.name,"을","를")+" 이용함"); };
const relMemo=new WeakMap();
function pageRel(P){ if(!P) return null; let R=relMemo.get(P); if(R) return R;
  R={out:new Set(),in:new Set(),mout:new Set(),min:new Set()}; const t=(k,v)=>R[k].add(v), D=P.dice||[], atk=D.filter(d=>isAttack(d.type));
  for(const f of P.fx||[]){ for(const k of FX_KINDS) if(f[k]) REL_FX[k](f,t); if(f.on==="lose"&&f.give!=="bleed") t("in","lose"); }
  if(P.power) for(const k of REL_POWER[P.power.when]) t("in",k);
  for(const d of D){ if(d.boom){ t("out","boom"); t("in","focus"); }   /* 집중 = 늘 최댓값 = 반드시 폭주(2027-01-02 큐 양) */
    for(const k of DIE_KINDS) if(d[k]) t(...REL_DIE[k]); }
  if(P.counter) t("in","counter");
  if(P.entrust){ t("in","mate"); t("mout","keep:"+D[0].type); } else if(atk.length&&D[0]===atk[0]&&!P.boundary) t("min","keep:"+atk[0].type);
  if(atk.length>=2) t("min","many"); if(D.reduce((s,d)=>s+d.max-d.min,0)>=6) t("min","wide"); if((P.cost||0)>=3) t("min","heavy");
  relMemo.set(P,R); return R; }
/* a 를 골랐을 때 b 가 이어지는 까닭. 안 이어지면 null. why 는 b 쪽 글 */
function pageLink(a,b){ if(!a||!b||a.id===b.id) return null; const A=pageRel(a), B=pageRel(b), why=[]; let w=0, kind=null;
  const hit=(k,t,read)=>{ w+=REL_W[k]; kind=kind||k; const x=relTx(t,read,b); if(!why.includes(x)) why.push(x); };
  for(const t of A.in) if(B.out.has(t)) hit("use",t,false);
  for(const t of A.out) if(B.in.has(t)) hit("use",t,true);
  for(const k of ["out","in"]) for(const t of A[k]) if(B[k].has(t)&&!REL_LOOSE.has(t)) hit("same",t,k==="in");
  for(const t of A.mout) if(B.min.has(t)) hit("mult",t,true);
  for(const t of A.min) if(B.mout.has(t)) hit("mult",t,false);
  return w?{w,kind,why}:null; }
/* 고른 책장들(seeds) 가운데 하나라도 이어진 책장을, 여러 장과 이어질수록 위로(2027-01-02 큐 양 "가"). [{id,n 이어진 장수,w,why}] */
function pageRelated(seeds,pool){ const S=[...new Set(seeds)].map(id=>PAGE_BY[id]).filter(Boolean), on=new Set(S.map(p=>p.id)), R={use:3,same:2,mult:1};
  return (pool||COMBAT_PAGES).filter(p=>!on.has(p.id)).map(p=>{ const L=S.map(s=>pageLink(s,p)).filter(Boolean);
    return L.length?{id:p.id,n:L.length,top:Math.max(...L.map(l=>R[l.kind])),w:L.reduce((t,l)=>t+l.w,0),why:[...new Set(L.sort((x,y)=>R[y.kind]-R[x.kind]).flatMap(l=>l.why))]}:null; })
    .filter(Boolean).sort((a,b)=>b.n-a.n||b.top-a.top||b.w-a.w); }
