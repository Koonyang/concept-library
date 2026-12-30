/* 개념의 서고 — 달의 계시 / 달의 재현시 (하루 1회 영단어 4지선다) — 규칙만, 화면 없음
 * 계시: 오늘 분량(MOON_PER_DAY) × MOON_SEC_PER_WORD 초. 단어→뜻 / 뜻→단어 섞어서.
 * 재현시: 계시에서 틀리거나 못 푼 단어만, 같은 단어당 시간. 건너뛰기 가능.
 * 끝나면 save.moon = {date, reveal, replay, used:false} (보너스 계산·used 처리는 battle.js 의 rollEgoGift)
 * 서고의 편린(2026-11-19): 오늘 끝까지 정답이 못 된 단어(재현시에서 틀림·못 품, 재현시를 건너뛰면 계시에서 틀린 것)는
 *   save.moonShards(단어 id 목록)에 쌓인다. 편린 단어는 계시·재현시에 안 나오고(오늘 묶음은 다음 단어로 채워 30개), 시간 제한 없이 목록으로 본다.
 *   골라서 [정화] = 보상 없는 재현시(startPurify). 거기서 맞힌 단어만 편린에서 빠져 다시 계시에 나올 수 있다.
 *
 * 복습(2026-12-31): 맞힌 단어도 때가 되면 다시 나온다. 하루 묶음 = 복습 최대 MOON_REVIEW 개 + 나머지 새 단어.
 *   save.moonMem = {단어 열쇠:[단계 b, 다시 볼 날 d(서고 날짜 번호), 약함 w]}. 한 번이라도 틀렸던 단어(w=1)는 MOON_STEP.weak, 처음부터 맞힌 단어는 MOON_STEP.known 일 뒤.
 *   편린이 된 단어는 기억에서 빠지고, 정화하면 약한 단어로 다음 날 돌아온다. save.moonPos = 다음 새 단어 자리(예전 moonChunk×30 에서 이어짐).
 *
 * 시간은 화면이 잰다: round.limitMs 동안 진행하고, 시간이 다 되면 MoonCore.endRound() 를 부른다.
 * 흐름: start("reveal") → answer(i)… → endRound() → (phase "bridge" 면) start("replay") 또는 skipReplay() → phase "result"
 */
const MOON_PER_DAY=30;          // 하루 단어 수 — 여기 하나만 바꾸면 된다
const MOON_REVIEW=10;           // 그중 복습 단어는 많아야 이만큼
const MOON_STEP={known:[14,60,120],weak:[1,4,14,40,120]};   // 다시 볼 간격(일), 맞힐 때마다 다음 칸
const MOON_RESET_HOUR=6;       // 매일 서울 시각 이 시(時)에 새 계시가 열린다
const MOON_SEC_PER_WORD=2.5;    // 단어당 제한 시간(초)
const MOON_OK_MS=170, MOON_BAD_MS=650;  // (화면용 참고값) 정답/오답 표시 시간
const MOON_POS={v:"동사",n:"명사",adj:"형용사",adv:"부사",prep:"전치사",conj:"접속사",phr:"숙어"};
const MoonCore=(()=>{
  let nowFn=()=>new Date();
  const fmt=(()=>{ try{ return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Seoul",year:"numeric",month:"2-digit",day:"2-digit"}); }catch(e){ return null; } })();
  /* 하루는 서울 시각 오전 6시에 바뀐다(MOON_RESET_HOUR) — 0~6시는 아직 '어제' */
  function today(){
    const d=new Date(nowFn().getTime()-MOON_RESET_HOUR*3600e3);
    if(fmt){ const p={}; fmt.formatToParts(d).forEach(x=>p[x.type]=x.value); return `${p.year}-${p.month}-${p.day}`; }
    const k=new Date(d.getTime()+9*3600e3); return k.toISOString().slice(0,10);
  }
  /* 실제 단어(assets/data/moon-words.js → window.MOON_WORDS)가 있으면 그것, 없으면(404) 예시(moon-words.sample.js) */
  const isSample=()=>!(Array.isArray(window.MOON_WORDS)&&window.MOON_WORDS.length);
  /* 단어 형식은 {id, en, ko, pos}. 예전 {w, m}도 읽는다. 같은 객체를 그대로 써야 정답 위치(indexOf)가 맞으므로 제자리에 w/m만 채운다 */
  const wordsRaw=()=>isSample()?(Array.isArray(window.MOON_WORDS_SAMPLE)?window.MOON_WORDS_SAMPLE:[]):window.MOON_WORDS;
  const words=()=>wordsRaw().filter(x=>{ if(!x) return false; if(!x.w&&x.en) x.w=x.en; if(!x.m&&x.ko) x.m=x.ko; return !!(x.w&&x.m); });
  const doneToday=()=>!!(save.moon&&save.moon.date===today());
  /* 단어 열쇠: id 가 있으면 id, 없으면(예시 단어) 영단어 */
  const keyOf=x=>x&&(x.id||x.w||x.en);
  const shardIds=()=>Array.isArray(save.moonShards)?save.moonShards:[];
  const isShard=x=>shardIds().includes(keyOf(x));
  function shards(){ const by=new Map(words().map(x=>[keyOf(x),x])); return shardIds().map(id=>by.get(id)).filter(Boolean); }
  function addShards(list){ const cur=new Set(shardIds()); for(const w of list||[]){ const k=keyOf(w); if(k) cur.add(k); } save.moonShards=[...cur]; }
  const dayNo=()=>Math.floor(Date.parse(today()+"T00:00:00Z")/864e5);
  /* 다음 새 단어 자리. 단어 기억이 없던 저장: 이미 지나온 단어(편린 빼고)를 맞힌 적 있는 단어로 넣어 바로 복습에 섞인다 */
  function wordPos(n){
    if(save.moonPos==null) save.moonPos=(save.moonChunk|0)*MOON_PER_DAY;
    if(!save.moonMem){ const M={}, d=dayNo(); words().slice(0,save.moonPos%n).forEach(x=>{ if(!isShard(x)) M[keyOf(x)]=[0,d,0]; }); save.moonMem=M; }
    return save.moonPos%n;
  }
  /* 오늘 묶음 {list, review 복습 수, next 다음 새 단어 자리}. 복습 = 때가 된 것 중 약한 것 → 덜 익힌 것 → 오래 밀린 것. 새 단어는 자리부터 차례로(편린·아직 때가 안 된 단어는 건너뜀, 모자라면 채움) */
  function todaysSet(){
    const all=words(), n=all.length; if(!n) return {list:[],review:0,next:0};
    const p=wordPos(n), M=save.moonMem, d=dayNo(), open=all.filter(x=>!isShard(x)), want=Math.min(MOON_PER_DAY,open.length);
    const due=open.filter(x=>{ const m=M[keyOf(x)]; return m&&m[1]<=d; }).sort((x,y)=>{ const a=M[keyOf(x)], b=M[keyOf(y)]; return (b[2]|0)-(a[2]|0)||(a[2]?a[0]-b[0]:0)||a[1]-b[1]; }).slice(0,Math.min(MOON_REVIEW,want));
    const set=new Set(due); let next=p;
    for(const any of [false,true]) for(let k=0;k<n&&set.size<want;k++){ const i=(p+k)%n, x=all[i], m=M[keyOf(x)]; if(isShard(x)||set.has(x)||(!any&&m&&m[1]>d)) continue; set.add(x); if(!any) next=(i+1)%n; }
    return {list:[...set],review:due.length,next};
  }
  const todaysWords=()=>todaysSet().list;
  /* 답을 기억에 적는다. first = 계시에서 바로 맞힘(아니면 재현시·정화에서 겨우 맞힘 → 약한 단어 처음 칸) */
  function memo(w,first){
    const M=save.moonMem||(save.moonMem={}), k=keyOf(w), m=M[k], weak=!first||(m&&m[2])?1:0, L=weak?MOON_STEP.weak:MOON_STEP.known, b=first&&m?Math.min(L.length-1,m[0]+1):0;
    M[k]=[b,dayNo()+L[b],weak];
  }
  function buildQ(word,dir){
    const all=words(), key=dir==="w2m"?"m":"w";
    const seen=new Set([word[key]]);
    const pickU=pool=>shuffle(pool).filter(x=>{ if(seen.has(x[key])) return false; seen.add(x[key]); return true; });
    let d=pickU(all.filter(x=>x!==word&&x.pos===word.pos)).slice(0,3);
    if(d.length<3) d=d.concat(pickU(all.filter(x=>x!==word&&x.pos!==word.pos)).slice(0,3-d.length));
    const opts=shuffle([word,...d]);
    return {word,dir,prompt:dir==="w2m"?word.w:word.m,options:opts.map(x=>x[key]),correctIndex:opts.indexOf(word)};
  }
  function buildRound(list){
    // 방향 반반 섞기 (각 문제마다 무작위 + 최소 한쪽씩 보장)
    const dirs=list.map((_,i)=>i%2?"w2m":"m2w"); const sd=shuffle(dirs);
    return shuffle(list).map((w,i)=>buildQ(w,sd[i]));
  }
  /* ---- 진행 상태 ---- phase: "intro" | "quiz" | "bridge" | "result" | "purified"(정화 끝) */
  let st=null;
  function open(){ st=doneToday()?{phase:"result",kind:"view"}:{phase:"intro"}; return st; }
  function start(kind){
    const prev=st||{};
    const T=kind==="replay"?null:todaysSet(), list=T?T.list:prev.wrongFromReveal||[];
    st={kind,next:T?T.next:prev.next,firstRight:prev.firstRight,qs:buildRound(list),i:0,correct:0,wrong:[],right:[],limitMs:list.length*MOON_SEC_PER_WORD*1000,
        reveal:prev.reveal, revealTotal:prev.revealTotal, wrongFromReveal:prev.wrongFromReveal, phase:"quiz"};
    return st;
  }
  const current=()=>st&&st.phase==="quiz"?st.qs[st.i]||null:null;
  /* 답 하나. 돌려주는 값: {ok, correctIndex, done} — done 이면 라운드가 끝나 endRound() 까지 처리됨 */
  function answer(idx){
    const q=current(); if(!q) return null;
    const ok=idx===q.correctIndex;
    if(ok){ st.correct++; st.right.push(q.word); } else st.wrong.push(q.word);
    st.i++;
    const done=st.i>=st.qs.length; if(done) endRound();
    return {ok,correctIndex:q.correctIndex,done};
  }
  function endRound(){
    if(!st||st.phase!=="quiz") return st;
    // 시간 초과로 못 푼 단어는 틀린 것으로 (재현시에 다시 나온다)
    for(let j=st.i;j<st.qs.length;j++) st.wrong.push(st.qs[j].word);
    if(st.kind==="purify"){ finishPurify(); return st; }
    if(st.kind==="reveal"){
      st.reveal=st.correct; st.revealTotal=st.qs.length; st.wrongFromReveal=st.wrong.slice(); st.firstRight=st.right.slice();
      if(st.wrong.length) st.phase="bridge"; else finish(0);
    } else finish(st.correct);
    return st;
  }
  function finish(replay){
    const total=st.revealTotal, wrongN=(st.wrongFromReveal||[]).length;
    /* 오늘 정답이 못 된 단어 → 서고의 편린. 재현시를 했으면 거기서 틀리거나 못 푼 것, 건너뛰었으면 계시에서 틀린 것 전부 */
    const lost=st.kind==="replay"?st.wrong.concat(st.qs.slice(st.i).map(q=>q.word)):(st.wrongFromReveal||[]);
    const before=shardIds().length; addShards(lost); st.newShards=shardIds().length-before;
    save.moon={date:today(),reveal:st.reveal|0,replay:replay|0,used:false};
    for(const w of st.firstRight||[]) memo(w,true);
    if(st.kind==="replay") for(const w of st.right) memo(w,false);
    for(const w of lost) delete save.moonMem[keyOf(w)];
    save.moonPos=st.next|0;
    save.moonLast={date:save.moon.date,total,replayTotal:wrongN,replayDone:st.kind==="replay"};
    persist();
    st.phase="result";
  }
  function skipReplay(){ if(!st||st.phase==="result") return st; if(st.kind==="purify"){ finishPurify(); return st; } finish(st.kind==="replay"?st.correct:0); return st; }
  /* [정화]: 고른 편린 단어로 보상 없는 재현시. save.moon(오늘 점수·보너스)은 건드리지 않는다 */
  function startPurify(ids){
    const want=new Set(ids||[]), list=shards().filter(x=>want.has(keyOf(x))); if(!list.length) return null;
    st={kind:"purify",qs:buildRound(list),i:0,correct:0,wrong:[],right:[],limitMs:list.length*MOON_SEC_PER_WORD*1000,phase:"quiz"};
    return st;
  }
  function finishPurify(){
    wordPos(words().length||1); const out=new Set(st.right.map(keyOf)); for(const w of st.right) memo(w,false); save.moonShards=shardIds().filter(id=>!out.has(id));
    st.purified=st.right.slice(); st.kept=st.qs.map(q=>q.word).filter(w=>!out.has(keyOf(w))); persist(); st.phase="purified";
  }
  function close(){ st=null; }
  return {today,isSample,words,doneToday,todaysWords,todaysReview:()=>todaysSet().review,buildQ,buildRound,open,start,current,answer,endRound,skipReplay,close,
    shards,keyOf,startPurify,
    get state(){ return st; }, setNow(fn){ nowFn=fn||(()=>new Date()); }};
})();
