/* 개념의 서고 — 내 공부로 하기 ③ 내 서고(2026-12-25, 화면 없음). data.js 바로 앞: 내 서고면 손님·층을 통째로 바꿔 끼운다.
   저장 셋: concept-library-mode("own" 이면 내 서고) · concept-library-own-v1 정리된 글 {v, guests:[{id,subject,floorId,kit,g}]} (kit: 겉모습 틀 — 없으면 처음 틀, 이미 만든 손님은 모습이 안 바뀐다) · concept-library-own-save-v1 진행(SAVE_KEY, data.js).
   큐 양 저장(concept-library-game-v1)은 내 서고에서 읽지도 쓰지도 않는다. 손님을 더하고 지운 것은 새로고침해야 게임에 들어온다. */
const OWN_KEY="concept-library-own-v1", OWN_MODE="concept-library-mode", OWN_SAVE="concept-library-own-save-v1";
const OWN_ON=(()=>{ let url=false; try{ url=/[?&]own=1(&|$)/.test(location.search); }catch(e){} try{ if(url) localStorage.setItem(OWN_MODE,"own"); return url||localStorage.getItem(OWN_MODE)==="own"; }catch(e){ return url; } })();
/* 저장된 손님 가운데 조립되는 것만 */
function ownLoad(){ let o=null; try{ o=JSON.parse(localStorage.getItem(OWN_KEY)); }catch(e){}
  return ownArr(o&&o.guests).filter(e=>{ try{ return typeof e.id==="string"&&typeof e.floorId==="string"&&typeof e.subject==="string"&&!!ownBuild(e).guest.concept; }catch(x){ return false; } }).slice(0,OWN_LIMIT.total); }
function ownStore(list){ try{ localStorage.setItem(OWN_KEY,JSON.stringify({v:1,guests:list})); return {ok:true}; }catch(e){ return {ok:false,why:"이 브라우저에 저장할 수 없음(저장 공간이 막혔거나 가득 참)"}; } }
/* 그 손님들의 문제 기억을 지운다. all 이면 정화·숙달·책까지(손님을 지웠을 때 — 같은 개념을 다시 넣으면 새 손님) */
function ownForget(ids,all){
  const mine=k=>ids.some(id=>k===id||k.startsWith(id+"-"));
  for(const f of ["qmem","missed",...(all?["mastery","recallStats","conceptStats","bookCounts","bookPity","loreSeen"]:[])]) for(const k of Object.keys(save[f]||{})) if(mine(k)) delete save[f][k];
  if(all) for(const f of ["conqueredIds","imprints"]) save[f]=(save[f]||[]).filter(id=>!mine(id));
  persist(); }
/* r = ownParse 결과. 같은 과목·개념이면 바꿔 넣고, 문제가 달라졌으면 그 손님의 문제 기억만 지운다 */
function ownAdd(r){
  if(!OWN_ON) return {ok:false,why:"내 서고가 아님"}; if(!r||!r.guests.length) return {ok:false,why:"만들 손님이 없음"};
  const list=ownLoad(); let added=0, updated=0; const changed=[];
  for(const x of r.guests){ const {subject:s,...g}=x, subject=s||r.subject, id="own-"+ownHash(subject+"|"+g.concept), e={id,subject,floorId:"own-f"+ownHash(subject),kit:2,g}, i=list.findIndex(y=>y.id===id); if(i>=0) e.kit=list[i].kit;
    if(i<0){ list.push(e); added++; } else { if(JSON.stringify([list[i].g.topics,list[i].g.cases])!==JSON.stringify([g.topics,g.cases])) changed.push(id); list[i]=e; updated++; } }
  if(list.length>OWN_LIMIT.total) return {ok:false,why:`손님은 모두 ${OWN_LIMIT.total}명까지. 먼저 몇 명을 지우기`};
  const w=ownStore(list); if(!w.ok) return w;
  if(changed.length) ownForget(changed,false);
  return {ok:true,added,updated}; }
const OwnCore={ on:OWN_ON, preview:ownParse, fixText:ownFixText, add:ownAdd,
  list:()=>OWN_ON?ownLoad().map(e=>({id:e.id,concept:e.g.concept,subject:e.subject,questions:e.g.topics.reduce((n,t)=>n+t.questions.length,0)+e.g.cases.length,won:save.conqueredIds.includes(e.id)})):[],
  remove(id){ if(!OWN_ON) return {ok:false,why:"내 서고가 아님"}; const w=ownStore(ownLoad().filter(e=>e.id!==id)); if(w.ok) ownForget([id],true); return w; },
  clear(){ if(!OWN_ON) return {ok:false,why:"내 서고가 아님"}; try{ localStorage.removeItem(OWN_KEY); localStorage.removeItem(OWN_SAVE); }catch(e){ return {ok:false,why:"이 브라우저가 저장을 막고 있음"}; } saveFrozen=true; return {ok:true}; },
  exportText(){ const m=new Map(); for(const e of ownLoad()){ if(!m.has(e.subject)) m.set(e.subject,[]); m.get(e.subject).push(e.g); } return JSON.stringify({v:1,packs:[...m].map(([subject,guests])=>({subject,guests}))}); },
  enter(){ try{ localStorage.setItem(OWN_MODE,"own"); return true; }catch(e){ return false; } },
  leave(){ try{ localStorage.removeItem(OWN_MODE); }catch(e){} } };
/* 내 서고는 처음부터 사서 셋(2026-12-25): 사서 하나로는 정답률 100%여도 첫 손님을 거의 못 이겨서, 처음 온 사람이 막힌다. 장서복 둘은 공용 것을 빌려 입는다 */
const OWN_START_KEYS=OWN_ON?["reading-room","midnight"]:[];
/* 저장을 읽을 때(loadSave): 지운 손님의 장서복을 입던 사서는 처음 장서복으로, 카드가 빠져 모자란 덱은 가진 책장으로 채운다 */
function ownMend(s){
  const L=Object.values(s.librarians), worn=()=>new Set(L.map(l=>l.keyPage)); for(const k of OWN_START_KEYS) if(!s.unlockedKeyIds.includes(k)) s.unlockedKeyIds.push(k);
  for(const l of L) if(!KEY_BY[l.keyPage]) l.keyPage=["novice",...OWN_START_KEYS].find(k=>!worn().has(k))||null;
  const A=s.librarians[s.activeLibrarianId]; if(A&&A.keyPage) s.equippedKeyId=A.keyPage;
  fixDecks(s); for(const id of libUnlockedIds(s)){ const d=deckOfLib(s,id); if(!d||d.pageIds.length>=DECK_MIN) continue;
    for(const pid of fillOrder(s)) while(d.pageIds.length<DECK_MIN&&deckPageOk(s,id,pid)&&deckRoom(s,id,pid)>0&&d.pageIds.filter(x=>x===pid).length<pageCap(pid)) d.pageIds.push(pid); }
  return s; }
var OWN_FLOORS=null;
if(OWN_ON){ const L=ownLoad(); GUEST_FILES.splice(0,GUEST_FILES.length,...L.map(ownBuild)); OWN_FLOORS=[...new Map(L.map(e=>[e.floorId,e.subject]))].map(([id,s])=>ownFloor(s,id)); }
