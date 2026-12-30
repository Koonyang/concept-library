/* 개념의 서고 — 접대 이어하기 (2026-12-31, 화면 없음). 접대 중 앱이 꺼져도 그 접대를 이어서 한다.
   막이 시작된 때·답한 때·각인을 고른 때의 전투 상태(mb·reception)를 통째로 SAVE_KEY+"-battle" 에 담는다. 배치하던 책장은 담지 않는다(답한 직후로 돌아옴).
   답한 뒤에도 담으므로 껐다 켜서 같은 문제에 다시 답할 수 없다. 끝나거나 나가면 지운다. 화면이 begin(id,{keep:true}) 로 연 접대만 담는다(시뮬·시험은 안 담음).
   담는 법: 물건마다 번호를 매겨 서로 가리키는 것을 그대로 살린다(같은 기록·같은 카드를 여러 곳이 함께 쓴다). 손님·문제 풀은 데이터에서 다시 꺼낸다. */
const KEEP_KEY=SAVE_KEY+"-battle", KEEP_V=1;
function keepPack(root){
  const at=new Map(), L=[];
  const val=v=>{ if(v===undefined||typeof v==="function") return 0; if(typeof v==="number"&&!Number.isFinite(v)) return [String(v)]; if(v===null||typeof v!=="object") return [v];
    if(!at.has(v)){ const i=L.length; at.set(v,i); L.push(null);
      L[i]=Array.isArray(v)?["a",v.map(val)]:v instanceof Set?["s",[...v].map(val)]:v instanceof Map?["m",[...v].map(([k,x])=>[val(k),val(x)])]:["o",Object.entries(v).map(([k,x])=>[k,val(x)]).filter(e=>e[1]!==0)]; }
    return at.get(v)+1; };   /* 1 이상 = 물건 번호+1, 0 = 없음, [값] = 글자·숫자 */
  val(root); return L; }
function keepUnpack(L){
  const O=L.map(([t])=>t==="a"?[]:t==="s"?new Set():t==="m"?new Map():{}), num={NaN:NaN,Infinity:Infinity,"-Infinity":-Infinity};
  const val=e=>e===0?undefined:typeof e==="number"?O[e-1]:e[0];
  L.forEach(([t,V],i)=>{ const o=O[i]; if(t==="a") V.forEach(e=>o.push(val(e))); else if(t==="s") V.forEach(e=>o.add(val(e))); else if(t==="m") V.forEach(([k,e])=>o.set(val(k),val(e))); else V.forEach(([k,e])=>{ o[k]=val(e); }); });
  return O[0]; }
function battleForget(){ if(saveFrozen||saveStale()) return; try{ localStorage.removeItem(KEEP_KEY); }catch(e){} }
function battleKeep(){
  if(!mb||!mb.keep||saveFrozen||saveStale()) return false;
  if(mb.outcome){ battleForget(); return false; }
  try{ localStorage.setItem(KEEP_KEY,JSON.stringify({v:KEEP_V,at:Date.now(),L:keepPack({mb:{...mb,rng:undefined,qpool:undefined,guest:mb.guest.review?mb.guest:undefined},rec:reception})})); return true; }
  catch(e){ battleForget(); return false; } }
/* 담아 둔 접대를 꺼낸다. 그새 게임이 바뀌어 없는 손님·문제·책장이 있거나 깨졌으면 null */
function battleKept(){
  try{
    const raw=localStorage.getItem(KEEP_KEY); if(!raw) return null; const o=JSON.parse(raw); if(o.v!==KEEP_V) return null;
    const {mb:m,rec}=keepUnpack(o.L), guest=m.guest||GUEST_BY[m.guestId], B=m.battle; if(!guest||!rec||!["question","assign","imprint"].includes(B.phase)) return null;
    m.guest=guest; m.qpool=mbQuestionPool(guest); m.rng=Math.random;
    if(!m.cur||!m.cur.q||[...(m.qs?m.qs.asked:[]),...(m.qs?m.qs.round:[]),...(m.missed||[])].some(id=>!m.qpool[id])) return null;
    for(const u of B.units){ if(u.side!=="ally") continue; const X=m.x[u.id]; if(!save.librarians[u.libId]||[...X.handIds,...X.deckIds,...X.discardIds,...(X.boundIds||[]),...(X.lentIn||[])].some(id=>!PAGE_BY[id])) return null; }
    return {mb:m,rec,at:o.at};
  }catch(e){ console.warn("[resume] 이어하기를 읽지 못함",e); return null; } }
/* 첫 화면용: {guestId, concept, scene, guest} 또는 null */
function battleResumable(){ const K=battleKept(); return K?{guestId:K.mb.guestId,guest:K.mb.guest,concept:K.mb.guest.concept,scene:K.mb.battle.scene}:null; }
function battleResume(){
  const K=battleKept(); if(!K) return {ok:false,why:"이어 할 접대가 없다"};
  mb=K.mb; reception=K.rec; if(mb.guest.review) GUEST_BY[REVIEW.id]=mb.guest;
  mb.gmEvents=[]; mb.giftPings=[]; mb.imEvents=[]; mb.partyFx=[];   /* 화면이 못 읽고 남은 연출은 버린다 */
  return {ok:true,battle:mb.battle}; }
/* 이어 하지 않고 다른 접대를 시작: 도중에 나간 판으로 적고 지운다 */
function battleDrop(){ const K=battleKept(); if(K&&K.mb.trace.ans.length){ mb=K.mb; mbPlayRecord("quit",{end:K.at}); mb=null; } battleForget(); }
