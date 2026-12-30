/* 개념의 서고 — 저장·책 소각·덱 (화면 없음) */
/* 장수 상한: 보통 DECK_MAX_COPIES, [경계] 책장(boundary)은 1장(2026-12-20 큐 양: 한 장 말고는 필요 없다) */
function pageCap(id){ const p=PAGE_BY[id]; return p&&p.boundary?1:DECK_MAX_COPIES; }
function ownedCount(s,id){
  const p=PAGE_BY[id]; if(!p) return 0;
  if(p.starter) return pageCap(id);
  return Math.min(pageCap(id),Math.max((s.pageCounts||{})[id]||0,(s.unlockedPageIds||[]).includes(id)?1:0));
}
function deckLimit(s,id){ return Math.min(pageCap(id),ownedCount(s,id)); }
function bookCount(s,gid){ return Math.max(0,(s.bookCounts||{})[gid]||0); }
/* 책장을 전부 모은 손님의 책은 소각해도 새로 얻을 것이 없으므로 보유 수·목록에서 제외한다 */
function bookMaxed(s,gid){ const l=BOOK_POOLS[gid]; return !!l&&l.every(e=>{ const o=entryOwned(s,e); return o.count>=o.cap; }); }
/* 보스(2026-12-02): 하위 손님(boss.parts) 책의 책장·장서복을 모두 모으면 그 책들이 합쳐져 보스 손님이 열린다 */
function bossParts(g){ return (g&&g.boss&&g.boss.parts)||[]; }
function bossOpen(s,gid){ const g=GUEST_BY[gid]; return !g||!g.boss||g.boss.parts.every(p=>bookMaxed(s,p)); }
/* 보스가 목록에 나타났나: 조건 충족 + 합쳐짐 연출을 본 뒤. 조건은 맞는데 연출 전이면 pending (접대 화면에서 연출 후 나타남) */
function bossShown(s,gid){ return bossOpen(s,gid)&&!!(s.bossMerged&&s.bossMerged[gid]); }
function bossPending(s,gid){ const g=GUEST_BY[gid]; return !!(g&&g.boss)&&bossOpen(s,gid)&&!(s.bossMerged&&s.bossMerged[gid]); }
function bossOf(gid){ return WEAK_POINTS.find(b=>bossParts(b).includes(gid))||null; }
function shownBookCount(s,gid){ return bookMaxed(s,gid)?0:bookCount(s,gid); }
function totalBooks(s){ return Object.keys(s.bookCounts||{}).reduce((a,g)=>a+shownBookCount(s,g),0); }
function addBooks(s,gid,n){ if(n>0) s.bookCounts={...(s.bookCounts||{}),[gid]:bookCount(s,gid)+n}; return n; }
function rollRecallBooks(rng){ return (rng||Math.random)()<BOOK_RULES.recallOne?1:2; }
function entryName(e){ return e.k==="page"?(PAGE_BY[e.id]||{}).name:(KEY_BY[e.id]||{}).name; }
function entryOwned(s,e){
  return e.k==="page"?{count:ownedCount(s,e.id),cap:pageCap(e.id)}:{count:(s.unlockedKeyIds||[]).includes(e.id)?1:0,cap:1};
}
/* 가중치: 미보유 ×3 (연속으로 새 책장을 못 얻을수록 추가 가산), 보유 1장이면 ×0.5, 상한이면 제외.
   pityGuarantee번 연속 중복이면 미보유 책장만 나온다. */
function poolEntries(s,gid){
  const pity=((s.bookPity||{})[gid])||0;
  const list=(BOOK_POOLS[gid]||[]).map(e=>{
    const o=entryOwned(s,e); let w=0;
    if(o.count<o.cap) w=e.w*(o.count===0?BOOK_RULES.newMul*(1+pity*.8):BOOK_RULES.dupMul);
    const xk=e.k==="page"&&PAGE_BY[e.id]&&PAGE_BY[e.id].exclusiveKey;   /* 전용 책장: 짝 장서복을 얻기 전엔 안 나온다 */
    if(xk&&!(s.unlockedKeyIds||[]).includes(xk)) w=0;
    return {...e,count:o.count,cap:o.cap,w};
  });
  if(pity>=BOOK_RULES.pityGuarantee && list.some(e=>e.count===0)) list.forEach(e=>{ if(e.count>0) e.w=0; });
  const sum=list.reduce((a,e)=>a+e.w,0);
  list.forEach(e=>{ e.rate=sum?e.w/sum:0; });
  return list;
}
function grantEntry(s,e){
  if(e.k==="page"){
    /* 획득 시각(정렬용): 장수가 늘 때마다 새로 — 2장이면 나중에 얻은 장 기준(2026-12-16 큐 양) */
    if(ownedCount(s,e.id)<pageCap(e.id)) s.pageGot={...(s.pageGot||{}),[e.id]:Date.now()};
    /* NEW 표시(덱 탭에서 보면 지움): 처음 얻을 때뿐 아니라 2번째 장도(2026-12-16 큐 양, 덱에 두 장 넣을 수 있게 됨) */
    if(ownedCount(s,e.id)<pageCap(e.id)&&!(s.pageNew||[]).includes(e.id)) s.pageNew=[...(s.pageNew||[]),e.id];
    s.pageCounts={...(s.pageCounts||{}),[e.id]:Math.min(pageCap(e.id),ownedCount(s,e.id)+1)};
    if(!s.unlockedPageIds.includes(e.id)) s.unlockedPageIds=[...s.unlockedPageIds,e.id];
  } else if(!s.unlockedKeyIds.includes(e.id)) s.unlockedKeyIds=[...s.unlockedKeyIds,e.id];
}
function burnBookOnce(s,gid,rng){
  if(bookCount(s,gid)<1) return {ok:false,why:"책이 없다"};
  const list=poolEntries(s,gid);
  if(!list.some(e=>e.w>0)) return {ok:false,why:"이 책의 책장을 모두 모았다"};
  let r=(rng||Math.random)()*list.reduce((a,e)=>a+e.w,0), pick=list.find(e=>e.w>0);
  for(const e of list){ if(e.w<=0) continue; if(r<e.w){ pick=e; break; } r-=e.w; }
  const first=pick.count===0, isNew=pick.count<pick.cap;   /* NEW = 장수가 늘었음(2번째 장도, 2026-12-16 큐 양). 연속 중복 보정은 처음 얻을 때만 풀린다 */
  grantEntry(s,pick);
  s.bookCounts={...s.bookCounts,[gid]:bookCount(s,gid)-1};
  s.bookPity={...(s.bookPity||{}),[gid]:first?0:(((s.bookPity||{})[gid])||0)+1};
  return {ok:true,entry:pick,isNew,name:entryName(pick)};
}
/* 어느 손님의 책에서 나오는가 */
function sourcesOf(kind,id){
  return Object.keys(BOOK_POOLS).filter(gid=>GUEST_BY[gid]&&BOOK_POOLS[gid].some(e=>e.k===kind&&e.id===id));
}
function acqAudit(){
  const orphans=[];
  COMBAT_PAGES.forEach(p=>{ if(!p.starter&&!sourcesOf("page",p.id).length) orphans.push("page:"+p.id); });
  KEY_PAGES.forEach(k=>{ if(k.id!=="novice"&&!OWN_START_KEYS.includes(k.id)&&!sourcesOf("key",k.id).length) orphans.push("key:"+k.id); });
  const bad=[];
  Object.entries(BOOK_POOLS).forEach(([gid,l])=>{ if(!GUEST_BY[gid]) bad.push("guest:"+gid); l.forEach(e=>{ if(!(e.k==="page"?PAGE_BY[e.id]:KEY_BY[e.id])) bad.push(gid+":"+e.id); }); });
  return {orphans,bad,ok:!orphans.length&&!bad.length};
}
/* 구버전 저장 이전: 책 상태(shelved/read/burned)는 모두 책 1권으로 환산 → 아무것도 잃지 않는다 */
function migrateAcq(s,r){
  s.bookCounts={};
  WEAK_POINTS.forEach(g=>{
    const st=(r.books||{})[g.id];
    if(st||(r.conqueredIds||[]).includes(g.id)) s.bookCounts[g.id]=1;
  });
  s.pageCounts={};
  (s.unlockedPageIds||[]).forEach(id=>{ if(PAGE_BY[id]&&!PAGE_BY[id].starter) s.pageCounts[id]=1; });
  s.bookPity={};
  s.books={};
  s.acqV=2;
  return s;
}
/* ---------- state ---------- */
var saveRev=null, saveSeq=0; const SAVE_WIN=typeof crypto!=="undefined"&&crypto.getRandomValues?crypto.getRandomValues(new Uint32Array(1))[0].toString(36):Math.random().toString(36).slice(2,8);   /* 표: 이 창이 마지막으로 읽거나 쓴 저장 */
function defaultSave(){
  const start=["lib2","lib3"].slice(0,OWN_START_KEYS.length);   /* 내 서고: 사서 셋으로 시작 */
  return {
    hp:COMBAT.playerStartHp, saveV:2,
    questionsAnswered:0, ownedIds:[],
    equipped:{책갈피:null,장식:null,깃펜:null,동반자:null,서고:null,호칭:null},
    conqueredIds:[], conceptStats:{}, receptionsWon:0,
    books:{}, bookCounts:{}, pageCounts:{}, bookPity:{}, acqV:2, pageGot:{}, pageNew:[],
    unlockedPageIds:[...STARTER_PAGES], unlockedKeyIds:["novice",...OWN_START_KEYS], equippedKeyId:"novice",
    muted:false, sfxMuted:false, bgmMuted:true,
    decks:[], activeDeckId:"deck-1",
    librarians:{[LIB_DEFAULT_ID]:mkLibrarian(LIB_DEFAULT_ID,"큐 양"),...Object.fromEntries(start.map((id,i)=>[id,{...mkLibrarian(id,LIB_NAMES[id]),keyPage:OWN_START_KEYS[i]}]))}, activeLibrarianId:LIB_DEFAULT_ID, libV:2, party:[LIB_DEFAULT_ID,...start],
    recallStats:{}, mastery:{}, bossMerged:{}, loreSeen:{}, missed:{},
    moon:null, moonChunk:0, moonShards:[], moonMem:null, moonPos:null,
    playLog:[], story:cleanStory(), imprints:[]
  };
}
/* 본편 진행(2026-12-22): 없거나 깨진 값은 처음부터 */
function cleanStory(x){ const o=x&&typeof x==="object"?x:{}; return {seen:Array.isArray(o.seen)?o.seen.filter(Number.isInteger):[],starsAt:Math.max(0,o.starsAt|0),finaleWon:!!o.finaleWon}; }
/* 각인 편성(2026-12-24): 정화한 손님의 카드만, 중복 없이 6권까지 */
const cleanImprints=(x,s)=>[...new Set((Array.isArray(x)?x:[]).filter(id=>IMPRINTS[id]&&(s.conqueredIds||[]).includes(id)))].slice(0,IMPRINT_SLOTS);
/* 저장 지키기(2026-12-30): 전엔 읽다가 한 칸만 어긋나도 새 저장으로 시작했고, 그다음 저장이 옛 진행을 덮어써 통째로 사라졌다.
   이제 모양이 틀린 칸만 기본값으로 바꾸고, 무엇이든 버리게 되면 원본 글자를 SAVE_KEY+"-broken" 에 남긴다(처음 것만). */
function keepBroken(raw){ try{ const k=SAVE_KEY+"-broken"; if(!localStorage.getItem(k)) localStorage.setItem(k,raw); }catch(e){} }
function mendSave(r){
  const d=defaultSave(), kind=x=>Array.isArray(x)?"array":x===null?"null":typeof x, isObj=x=>kind(x)==="object"; let bad=false;
  for(const k in d) if(d[k]!=null&&r[k]!==undefined&&kind(r[k])!==kind(d[k])&&!(typeof d[k]!=="object"&&r[k]===null)){ delete r[k]; bad=true; }
  if(r.decks){ const L=r.decks.filter(isObj); if(L.length<r.decks.length){ r.decks=L; bad=true; } for(const x of L) if(x.pageIds!==undefined&&!Array.isArray(x.pageIds)){ x.pageIds=[]; bad=true; } }
  if(r.librarians) for(const k in r.librarians){ const L=r.librarians[k]; if(!isObj(L)){ delete r.librarians[k]; bad=true; } else if(L.gifts&&!Array.isArray(L.gifts.owned||[])){ L.gifts.owned=[]; bad=true; } }
  return bad; }
function loadSave(){
  let raw=null; try{ raw=localStorage.getItem(SAVE_KEY); saveRev=localStorage.getItem(SAVE_KEY+"-rev"); }catch(e){}
  try{
    const r=JSON.parse(raw);
    if(r&&typeof r==="object"&&!Array.isArray(r)){
      if(mendSave(r)) keepBroken(raw);
      const d=defaultSave();
      const s={...d,...r};
      s.equipped={...d.equipped,...(r.equipped||{})};
      /* 뽑기 제거 — 뽑기권/천장 필드만 조용히 버린다. 핵심 책장·장서복·장신구 데이터는 그대로 유지. */
      ["ticketsSpent","pullsSinceSr","pullsSinceSsr"].forEach(k=>{ delete s[k]; });
      /* 저장 v2: 사서 레벨 제거 — 예전 level/xp(와 레벨로 늘던 maxHp)는 보상 변환 없이 그냥 버린다 */
      ["level","xp","exp","maxHp"].forEach(k=>{ delete s[k]; }); s.saveV=2;
      if(!r.libV||!r.librarians) migrateLibrarians(s,r);
      sanitizeLibrarians(s);
      s.story=cleanStory(r.story);
      s.imprints=cleanImprints(Array.isArray(r.imprints)?r.imprints:s.conqueredIds,s);   /* 각인이 없던 저장은 정화한 순서대로 채운다 */
      s.recallStats=r.recallStats&&typeof r.recallStats==="object"?r.recallStats:{};
      s.bossMerged=r.bossMerged&&typeof r.bossMerged==="object"&&!Array.isArray(r.bossMerged)?r.bossMerged:{};   /* 보스 합쳐짐 연출을 이미 본 보스 id */
      s.sfxMuted = r.sfxMuted!=null ? !!r.sfxMuted : !!r.muted;
      s.bgmMuted = r.bgmMuted!=null ? !!r.bgmMuted : true;
      s.bookCounts=r.bookCounts&&typeof r.bookCounts==="object"?r.bookCounts:{};
      s.pageCounts=r.pageCounts&&typeof r.pageCounts==="object"?r.pageCounts:{};
      s.pageGot=r.pageGot&&typeof r.pageGot==="object"&&!Array.isArray(r.pageGot)?r.pageGot:{};   /* 책장 id → 마지막으로 장수가 는 시각(ms). 예전 저장엔 없음 → 획득순에서 맨 뒤(오래된 것) */
      s.pageNew=Array.isArray(r.pageNew)?r.pageNew.filter(id=>PAGE_BY[id]):[];                      /* 아직 덱 탭에서 못 본 새 책장 */
      s.bookPity=r.bookPity&&typeof r.bookPity==="object"?r.bookPity:{};
      s.unlockedPageIds=Array.isArray(r.unlockedPageIds)?r.unlockedPageIds:[...STARTER_PAGES];
      s.unlockedKeyIds=Array.isArray(r.unlockedKeyIds)?r.unlockedKeyIds.filter(id=>KEY_BY[id]):["novice"];
      if(!s.unlockedKeyIds.includes("novice")) s.unlockedKeyIds.unshift("novice");
      if(!KEY_BY[s.equippedKeyId]||!s.unlockedKeyIds.includes(s.equippedKeyId)) s.equippedKeyId="novice";
      s.ownedIds=Array.isArray(r.ownedIds)?r.ownedIds.filter(id=>ITEM_BY[id]):[];
      Object.keys(s.equipped).forEach(sl=>{ if(s.equipped[sl]&&!s.ownedIds.includes(s.equipped[sl])) s.equipped[sl]=null; });
      if(!r.acqV) migrateAcq(s,r);
      s.decks=Array.isArray(r.decks)?r.decks:[];
      s.activeDeckId=r.activeDeckId||"deck-1";
      /* 달의 계시: 없거나 깨진 값은 조용히 초기화 */
      const mo=r.moon;
      s.moon=(mo&&typeof mo==="object"&&/^\d{4}-\d{2}-\d{2}$/.test(mo.date||""))?{date:mo.date,reveal:Math.max(0,mo.reveal|0),replay:Math.max(0,mo.replay|0),used:!!mo.used}:null;
      s.moonChunk=Number.isFinite(r.moonChunk)&&r.moonChunk>=0?Math.floor(r.moonChunk):0;
      /* 단어 기억(moon.js): {단어 열쇠:[단계, 다시 볼 날, 약함]}. 없으면 MoonCore 가 지나온 단어로 채운다 */
      s.moonMem=r.moonMem&&typeof r.moonMem==="object"&&!Array.isArray(r.moonMem)?Object.fromEntries(Object.entries(r.moonMem).filter(([,m])=>Array.isArray(m)&&Number.isFinite(m[0])&&Number.isFinite(m[1]))):null;
      s.moonPos=Number.isFinite(r.moonPos)&&r.moonPos>=0?Math.floor(r.moonPos):null;
      if(!(s.moonLast&&typeof s.moonLast==="object")) delete s.moonLast;
      /* 서고의 편린: 단어 열쇠(문자열) 목록, 중복 없이 */
      s.moonShards=Array.isArray(r.moonShards)?[...new Set(r.moonShards.filter(x=>typeof x==="string"&&x))]:[];
      s.playLog=Array.isArray(r.playLog)?r.playLog.filter(x=>x&&typeof x==="object"&&x.g).slice(-PLAYLOG_MAX):[];   /* 플레이 기록(2026-12-02) */
      if(OWN_ON) ownMend(ensureDecks(s));
      return syncLibs(ensureDecks(s));
    }
  }catch(e){ console.warn("[save] 저장을 읽지 못함",e); }
  if(raw) keepBroken(raw);
  return syncLibs(ensureDecks(defaultSave()));
}
/* 구버전(전역 egoOwned/egoEquipped) → 사서별 기프트. 보유는 모두 유지, 같은 부위에 겹치면 먼저 장착된 것만 착용. */
function migrateLibrarians(s,r){
  const lib=mkLibrarian(LIB_DEFAULT_ID,"큐 양");
  lib.gifts.owned=[...new Set((Array.isArray(r.egoOwned)?r.egoOwned:[]).filter(id=>EGO_BY[id]))];
  Object.values(r.egoEquipped||{}).forEach(id=>{ const g=EGO_BY[id]; if(g&&lib.gifts.owned.includes(id)&&!lib.gifts.equipped[g.slot]) lib.gifts.equipped[g.slot]=id; });
  lib.pity=r.egoPity&&typeof r.egoPity==="object"?{...r.egoPity}:{};
  s.librarians={[LIB_DEFAULT_ID]:lib}; s.activeLibrarianId=LIB_DEFAULT_ID; s.libV=2;
  delete s.egoOwned; delete s.egoEquipped; delete s.egoPity;
  return s;
}
function sanitizeLibrarians(s){
  s.librarians=s.librarians&&typeof s.librarians==="object"?s.librarians:{};
  if(!s.librarians[LIB_DEFAULT_ID]) s.librarians[LIB_DEFAULT_ID]=mkLibrarian(LIB_DEFAULT_ID,"큐 양");
  for(const [k,L] of Object.entries(s.librarians)){
    L.id=L.id||k; L.name=L.name||k; if(L.keyPage===undefined) L.keyPage=null; if(L.deckId===undefined) L.deckId=null; L.pity=L.pity&&typeof L.pity==="object"?L.pity:{};
    L.gifts=L.gifts||{owned:[],equipped:{}};
    L.gifts.owned=[...new Set((L.gifts.owned||[]).filter(id=>EGO_BY[id]))];
    const e=emptyEgoEquip(); for(const sl of EGO_GIFT_RULES.slots){ const id=(L.gifts.equipped||{})[sl]; if(id&&EGO_BY[id]&&EGO_BY[id].slot===sl&&L.gifts.owned.includes(id)) e[sl]=id; }
    L.gifts.equipped=e;
  }
  if(!s.librarians[s.activeLibrarianId]) s.activeLibrarianId=LIB_DEFAULT_ID;
  return s;
}
/* ---------- 플레이 기록 (2026-12-02): 접대 한 판 = 한 줄. 밸런스를 큐 양의 실제 플레이로 보려고 쌓는다.
   {v:1, at, g:손님id, r:"win"|"lose"|"quit", re:재방문 0|1, sc:막 수, n:사서 수, hp:사서 남은 체력 %, ehp:적 남은 체력 %,
    a:[[문제id, 정답1|0, 핵심1|0, 바꾼판 번호], …](낸 순서), p:{책장id:쓴 횟수}, ms:[숙달 전,후], gift:얻은 기프트 수, deck:[책장id…]} */
const PLAYLOG_MAX=300;
function logPlay(rec){ if(!rec||!rec.g) return; save.playLog=[...(save.playLog||[]),rec].slice(-PLAYLOG_MAX); }
function exportPlayLog(){ return JSON.stringify({kind:"concept-library-playlog",v:1,exported:new Date().toISOString(),n:(save.playLog||[]).length,log:save.playLog||[]}); }
let saveFrozen=false;   /* 저장을 가져온 뒤 새로고침 전까지, 메모리의 옛 저장이 가져온 저장을 덮어쓰지 않게 */
/* 두 창(홈 화면 앱 + 크롬 탭)이 같은 저장을 쓸 때(2026-12-30): 저장할 때마다 표(-rev)를 새로 찍고, 남이 찍은 표가 보이면 옛 진행으로 덮어쓰지 않는다. 화면(app.js)은 saveStale() 이면 다시 연다 */
function saveStale(){ try{ const v=localStorage.getItem(SAVE_KEY+"-rev"); return v!==null&&v!==saveRev; }catch(e){ return false; } }
function stampSave(){ saveRev=SAVE_WIN+"-"+Date.now().toString(36)+"-"+(++saveSeq); localStorage.setItem(SAVE_KEY+"-rev",saveRev); }
function persist(){ if(saveFrozen||saveStale()) return; try{ syncLibs(save); }catch(e){} try{ localStorage.setItem(SAVE_KEY, JSON.stringify(save)); stampSave(); }catch(e){} }

/* ---------- 저장 옮기기(2026-12-01 큐 양): 홈 화면 앱·다른 브라우저는 저장 공간이 따로라 저장을 글자 코드로 내보내고 붙여넣어 가져온다.
   코드 = "CL1z." 또는 "CL1p." + base64(gzip(JSON) 또는 JSON). 가져올 때 지금 저장은 SAVE_KEY+"-backup" 에 남긴다. ---------- */
const b64enc=bytes=>{ let s=""; for(let i=0;i<bytes.length;i+=0x8000) s+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000)); return btoa(s); };
const b64dec=str=>{ const s=atob(str), b=new Uint8Array(s.length); for(let i=0;i<s.length;i++) b[i]=s.charCodeAt(i); return b; };
async function gzipBytes(bytes,compress){ const st=new Blob([bytes]).stream().pipeThrough(new (compress?CompressionStream:DecompressionStream)("gzip")); return new Uint8Array(await new Response(st).arrayBuffer()); }
async function exportSave(){
  persist(); const bytes=new TextEncoder().encode(JSON.stringify(save)); let out=bytes, z=false;
  if(typeof CompressionStream==="function"){ try{ out=await gzipBytes(bytes,true); z=true; }catch(e){ out=bytes; } }
  return "CL1"+(z?"z":"p")+"."+b64enc(out);
}
/* apply=false 면 코드만 검사해 {ok, info:{conquered,books}} 를, true 면 저장을 바꾼다(이 뒤엔 새로고침해야 함) */
async function importSave(text,apply){
  const t=String(text||"").replace(/\s+/g,""), m=/^CL1([zp])\.([A-Za-z0-9+/=]+)$/.exec(t);
  if(!m) return {ok:false,why:"저장 코드가 아니야(CL1 로 시작해야 해)"};
  let o; try{ let bytes=b64dec(m[2]); if(m[1]==="z") bytes=await gzipBytes(bytes,false); o=JSON.parse(new TextDecoder().decode(bytes)); }
  catch(e){ return {ok:false,why:"코드가 잘렸거나 깨졌어. 끝까지 복사했는지 봐 줘"}; }
  if(!o||typeof o!=="object"||Array.isArray(o)||!(Array.isArray(o.conqueredIds)||o.librarians)) return {ok:false,why:"저장 내용이 이상해"};
  const info={conquered:(o.conqueredIds||[]).length, books:Object.values(o.bookCounts||{}).reduce((a,b)=>a+(+b||0),0)};
  if(!apply) return {ok:true,info};
  try{ const cur=localStorage.getItem(SAVE_KEY); if(cur) localStorage.setItem(SAVE_KEY+"-backup",cur); localStorage.setItem(SAVE_KEY,JSON.stringify(o)); localStorage.removeItem(SAVE_KEY+"-battle"); stampSave(); }
  catch(e){ return {ok:false,why:"이 브라우저가 저장을 막고 있어"}; }
  saveFrozen=true; return {ok:true,info,applied:true};
}

const DECK_MIN=6, DECK_MAX=20;   /* 덱은 6~20장 (기존 6장 덱도 그대로 유효) */
const DECK_SIZE=DECK_MIN;
const STARTING_HAND=4;
const HAND_MAX=8;
const MAX_DECK_PRESETS=8;

function ownedPageIds(s){
  return [...new Set([...(s.unlockedPageIds||[]),...Object.keys(s.pageCounts||{}).filter(id=>(s.pageCounts[id]||0)>0),...STARTER_PAGES])].filter(id=>PAGE_BY[id]);
}
function defaultDeckIds(s){
  const owned=ownedPageIds(s);
  const pref=["turn-page","focus-line","cover-slam","margin-guard","silence","breathe"].filter(id=>owned.includes(id));
  if(pref.length===DECK_MIN) return pref;
  const score=id=>{
    const p=PAGE_BY[id];
    return fillScore(p);
  };
  return owned.slice().sort((a,b)=>score(a)-score(b)||PAGE_BY[a].name.localeCompare(PAGE_BY[b].name,"ko")).slice(0,DECK_MIN);
}
function ensureDecks(s){
  const owned=new Set(ownedPageIds(s));
  if(!Array.isArray(s.decks)||!s.decks.length){
    s.decks=[{id:"deck-1",name:"제1 덱",pageIds:defaultDeckIds(s)}];
  }
  s.decks.forEach((d,i)=>{
    d.id=d.id||("deck-"+(i+1));
    d.name=d.name||("제"+(i+1)+" 덱");
    const used={};
    d.pageIds=(d.pageIds||[]).filter(id=>{
      if(!owned.has(id)) return false;
      used[id]=(used[id]||0)+1;
      return used[id]<=deckLimit(s,id);
    }).slice(0,DECK_MAX);
  });
  if(!s.decks.some(d=>d.id===s.activeDeckId)) s.activeDeckId=s.decks[0].id;
  return s;
}
/* ---- 덱 나눠 쓰기(2026-12-03 큐 양): 사서마다 자기 덱 하나, 같은 책장은 해금된 사서 전체 덱 합계가 가진 장수(ownedCount, 최대 2) 이하.
   앞 사서(파티 순서 → LIB_ORDER)가 먼저 갖는다. DECK_MIN 미만 덱은 남는 책장으로 자동으로 채운다(아무거나 괜찮음). ---- */
function libDeckOrder(s){ const un=libUnlockedIds(s), pt=(s.party||[]).filter(id=>un.includes(id)); return [...pt,...un.filter(id=>!pt.includes(id))]; }
function deckOfLib(s,libId){ const L=s.librarians&&s.librarians[libId]; return (L&&(s.decks||[]).find(d=>d.id===L.deckId))||null; }
function usedElsewhere(s,libId,pageId){ let n=0; for(const id of libUnlockedIds(s)){ if(id===libId) continue; const d=deckOfLib(s,id); if(d) n+=d.pageIds.filter(x=>x===pageId).length; } return n; }
function deckRoom(s,libId,pageId){ const d=deckOfLib(s,libId), mine=d?d.pageIds.filter(x=>x===pageId).length:0; return Math.max(0,ownedCount(s,pageId)-usedElsewhere(s,libId,pageId)-mine); }
/* 전용 책장(2026-12-03): COMBAT_PAGES[].exclusiveKey 가 있으면 그 장서복을 입은 사서만 쓴다 */
function exclusiveOk(s,libId,pageId){ const p=PAGE_BY[pageId]; if(!p||!p.exclusiveKey) return true; const L=s.librarians&&s.librarians[libId]; return !!L&&L.keyPage===p.exclusiveKey; }
function deckPageOk(s,libId,pageId){ return exclusiveOk(s,libId,pageId); }
/* 자동 채우기 순서: 기본 책장(효과 없는 것) → 나머지 → 빛 카드 같은 효과 있는 기본 책장(2026-12-06, 직접 고르는 카드라 맨 뒤), 그 안에서 비용 낮은 순 */
function fillScore(p){ return (p.starter?(p.fx?20:0):10)+(p.cost||0); }
function fillOrder(s){ const sc=id=>fillScore(PAGE_BY[id]);
  return ownedPageIds(s).slice().sort((a,b)=>sc(a)-sc(b)||PAGE_BY[a].name.localeCompare(PAGE_BY[b].name,"ko")); }
function fixDecks(s){
  if(!s||!s.librarians) return s;
  ensureDecks(s);
  const order=libDeckOrder(s).filter(id=>s.librarians[id]), taken=new Set(), used={}, trimmed=new Set();   /* 채우기는 규칙이 뺐거나 새로 만든 덱만(큐 양이 직접 뺀 덱은 경고만) */
  for(const id of order){
    const L=s.librarians[id]; let d=s.decks.find(x=>x.id===L.deckId);
    if(!d||taken.has(d.id)){
      d=s.decks.find(x=>!taken.has(x.id)&&!order.some(o=>o!==id&&s.librarians[o].deckId===x.id));
      if(!d){ let n=s.decks.length+1; while(s.decks.some(x=>x.id==="deck-"+n)) n++; d={id:"deck-"+n,name:(L.name||id)+" 덱",pageIds:[]}; s.decks.push(d); }
      L.deckId=d.id; trimmed.add(d.id);
    }
    taken.add(d.id);
    const n0=d.pageIds.length;
    d.pageIds=d.pageIds.filter(pid=>{ if(!deckPageOk(s,id,pid)) return false; const c=used[pid]||0; if(c>=ownedCount(s,pid)) return false; used[pid]=c+1; return true; });
    if(d.pageIds.length<n0) trimmed.add(d.id);
  }
  const fill=fillOrder(s);
  for(const id of order){
    const d=deckOfLib(s,id); if(!d||d.pageIds.length>=DECK_MIN||!trimmed.has(d.id)) continue;
    for(const pid of fill){
      if(!deckPageOk(s,id,pid)) continue;
      while(d.pageIds.length<DECK_MIN&&(used[pid]||0)<ownedCount(s,pid)&&d.pageIds.filter(x=>x===pid).length<pageCap(pid)){ d.pageIds.push(pid); used[pid]=(used[pid]||0)+1; }
      if(d.pageIds.length>=DECK_MIN) break;
    }
  }
  return s;
}
function activeDeck(s){
  ensureDecks(s);
  return s.decks.find(d=>d.id===s.activeDeckId)||s.decks[0];
}
function isDeckReady(s){
  const d=activeDeck(s);
  return !!(d&&d.pageIds.length>=DECK_MIN&&d.pageIds.length<=DECK_MAX&&d.pageIds.every(id=>PAGE_BY[id]));
}
function pageFloorName(p){
  if(!p||!p.floorId) return "기본";
  return (FLOORS.find(f=>f.id===p.floorId)||{}).name||p.floorId;
}
function pagePrimaryType(p){ return (p.dice&&p.dice[0]&&p.dice[0].type)||""; }
function removeOne(arr,id){
  const i=arr.indexOf(id);
  if(i>=0) arr.splice(i,1);
  return arr;
}
function drawPages(rec,n){
  const got=[];
  for(let i=0;i<n;i++){
    if(rec.handIds.length>=HAND_MAX) break;
    if(!rec.deckIds.length){
      if(!rec.discardIds.length) break;
      rec.deckIds=shuffle(rec.discardIds);
      rec.discardIds=[];
      rec.log.push("사용한 책장을 다시 섞었다.");
    }
    if(!rec.deckIds.length) break;
    const id=rec.deckIds.shift();
    rec.handIds.push(id);
    got.push(id);
  }
  return got;
}

let save=loadSave();
let reception=null;   /* 진행 중인 접대(다대다 엔진이 정답 수 등을 적는다) */

function shuffle(arr){
  const a=arr.slice();
  for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
  return a;
}
function buildQuiz(guest, recall){
  let qs=guest.questions.map(q=>{
    if(!recall || q.type==="ox") return {...q, options:q.options.slice()};
    const pairs=q.options.map((o,i)=>({o,i}));
    const sh=shuffle(pairs);
    return {...q, options:sh.map(p=>p.o), correctIndex:sh.findIndex(p=>p.i===q.correctIndex)};
  });
  return recall?shuffle(qs):qs;
}
function ensureRecall(id){
  if(!save.recallStats[id]) save.recallStats[id]={recalls:0,wins:0,correct:0,total:0,history:[]};
  return save.recallStats[id];
}
