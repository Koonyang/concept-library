/* 개념의 서고 — 내 공부로 하기 ③ 내 서고(2026-12-25, 화면 없음). data.js 바로 앞: 내 서고면 손님·층을 통째로 바꿔 끼운다.
   저장 셋: concept-library-mode("own" 이면 내 서고) · concept-library-own-v1 정리된 글 {v, guests:[{id,subject,floorId,g}]} · concept-library-own-save-v1 진행(SAVE_KEY, data.js).
   큐 양 저장(concept-library-game-v1)은 내 서고에서 읽지도 쓰지도 않는다. 손님을 더하고 지운 것은 새로고침해야 게임에 들어온다. */
const OWN_KEY="concept-library-own-v1", OWN_MODE="concept-library-mode", OWN_SAVE="concept-library-own-save-v1";
const OWN_ON=(()=>{ let url=false; try{ url=/[?&]own=1(&|$)/.test(location.search); }catch(e){} try{ if(url) localStorage.setItem(OWN_MODE,"own"); return url||localStorage.getItem(OWN_MODE)==="own"; }catch(e){ return url; } })();
/* 저장된 손님 가운데 조립되는 것만 */
function ownLoad(){ let o=null; try{ o=JSON.parse(localStorage.getItem(OWN_KEY)); }catch(e){}
  return ownArr(o&&o.guests).filter(e=>{ try{ return typeof e.id==="string"&&typeof e.floorId==="string"&&typeof e.subject==="string"&&!!ownBuild(e).guest.concept; }catch(x){ return false; } }).slice(0,OWN_LIMIT.total); }
function ownStore(list){ try{ localStorage.setItem(OWN_KEY,JSON.stringify({v:1,guests:list})); return {ok:true}; }catch(e){ return {ok:false,why:"이 브라우저에 저장할 수 없음(저장 공간이 막혔거나 가득 참)"}; } }
/* r = ownParse 결과. 같은 과목·개념이면 바꿔 넣고, 문제가 달라졌으면 그 손님의 문제 기억만 지운다 */
function ownAdd(r){
  if(!OWN_ON) return {ok:false,why:"내 서고가 아님"}; if(!r||!r.guests.length) return {ok:false,why:"만들 손님이 없음"};
  const list=ownLoad(); let added=0, updated=0; const changed=[];
  for(const x of r.guests){ const {subject:s,...g}=x, subject=s||r.subject, id="own-"+ownHash(subject+"|"+g.concept), e={id,subject,floorId:"own-f"+ownHash(subject),g}, i=list.findIndex(y=>y.id===id);
    if(i<0){ list.push(e); added++; } else { if(JSON.stringify([list[i].g.topics,list[i].g.cases])!==JSON.stringify([g.topics,g.cases])) changed.push(id); list[i]=e; updated++; } }
  if(list.length>OWN_LIMIT.total) return {ok:false,why:`손님은 모두 ${OWN_LIMIT.total}명까지. 먼저 몇 명을 지우기`};
  const w=ownStore(list); if(!w.ok) return w;
  if(changed.length){ for(const k of ["qmem","missed"]) for(const q of Object.keys(save[k]||{})) if(changed.some(id=>q===id||q.startsWith(id+"-"))) delete save[k][q]; persist(); }
  return {ok:true,added,updated}; }
const OwnCore={ on:OWN_ON, preview:ownParse, fixText:ownFixText, add:ownAdd,
  list:()=>OWN_ON?ownLoad().map(e=>({id:e.id,concept:e.g.concept,subject:e.subject,questions:e.g.topics.reduce((n,t)=>n+t.questions.length,0)+e.g.cases.length,won:save.conqueredIds.includes(e.id)})):[],
  remove:id=>ownStore(ownLoad().filter(e=>e.id!==id)),
  clear(){ if(!OWN_ON) return {ok:false,why:"내 서고가 아님"}; try{ localStorage.removeItem(OWN_KEY); localStorage.removeItem(OWN_SAVE); }catch(e){ return {ok:false,why:"이 브라우저가 저장을 막고 있음"}; } saveFrozen=true; return {ok:true}; },
  exportText(){ const m=new Map(); for(const e of ownLoad()){ if(!m.has(e.subject)) m.set(e.subject,[]); m.get(e.subject).push(e.g); } return JSON.stringify({v:1,packs:[...m].map(([subject,guests])=>({subject,guests}))},null,1); },
  enter(){ try{ localStorage.setItem(OWN_MODE,"own"); return true; }catch(e){ return false; } },
  leave(){ try{ localStorage.removeItem(OWN_MODE); }catch(e){} } };
/* 내 서고는 처음부터 사서 셋(2026-12-25): 사서 하나로는 정답률 100%여도 첫 손님을 거의 못 이겨서, 처음 온 사람이 막힌다. 장서복 둘은 공용 것을 빌려 입는다 */
const OWN_START_KEYS=OWN_ON?["reading-room","midnight"]:[];
var OWN_FLOORS=null;
if(OWN_ON){ const L=ownLoad(); GUEST_FILES.splice(0,GUEST_FILES.length,...L.map(ownBuild)); OWN_FLOORS=[...new Map(L.map(e=>[e.floorId,e.subject]))].map(([id,s])=>ownFloor(s,id)); }
