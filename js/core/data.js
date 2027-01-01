/* 개념의 서고 — 데이터: 층·손님·문제·책장·핵심 책장·E.G.O 기프트·수치, 사서/기프트 계산 (화면 없음) */
/* stage: 3D 무대 겉모습 {kind(FLOOR_KINDS 무대 세트, js/stage/sets/), accent, props(js/stage/props.js PROP_KIT)}. 없으면 floorStage() 기본값 */
/* 무대 세트 10종(js/stage/sets/index.js SET_KINDS 와 같게). 법정·등불 문서고·시계 기록실·천문 열람실·지하 서고·온실·기계 공방·필사실·막차 대합실·수조 서고 */
const FLOOR_KINDS=["court","archive","clock","observatory","crypt","greenhouse","workshop","scriptorium","station","aquarium"];
const FLOOR_KIND_NAME={court:"법정 서고",archive:"등불 문서고",clock:"시계 기록실",observatory:"천문 열람실",crypt:"지하 서고",greenhouse:"온실 서고",workshop:"기계 공방",scriptorium:"필사실",station:"막차 대합실",aquarium:"수조 서고"};
const FLOORS = OWN_FLOORS ? OWN_FLOORS : [   /* 내 서고(js/core/own/)면 그 층들 */
  { id:"crime", name:"범죄학의 층", subject:"범죄학의 기초", motto:"처벌은 복수가 아니라 예방이라는 오래된 문장들.", stage:{ kind:"archive", accent:"#d9a35a", props:["scales","candles"] } },
  { id:"memory", name:"기억의 층 · 예시", subject:"학습법 (예시)", motto:"잊힐 때까지 기다리는 책장.", stage:{ kind:"clock", accent:"#7fc8e8", props:["hourglass","bookpile"] } },
  { id:"cognition", name:"인지의 층 · 예시", subject:"학습법 (예시)", motto:"알고 있는지, 아직 모르는지를 보는 창.", stage:{ kind:"observatory", accent:"#a99be0", props:["globe","clock"] } },
  { id:"criminal-law", name:"형법의 층", subject:"형법", motto:"진실과 공익이 함께 설 때, 적시한 말은 벌하지 않는다.", stage:{ kind:"court", accent:"#c4705a", props:["scales","scroll"] } },
  { id:"ai", name:"인공지능의 층", subject:"AI 학개론", motto:"규칙을 적어 주는 대신, 예시를 보여 주면 스스로 배운다.", stage:{ kind:"workshop", accent:"#5fc4d0", props:["gear","orb"] } },
  { id:"pathology", name:"병리학의 층", subject:"병리학", motto:"흔적은 거짓말을 하지 않는다. 다만 혼자서는 다 말하지 않는다.", stage:{ kind:"crypt", accent:"#9fc0a8", props:["lantern","candles"] } }
];

/* 손님 데이터는 손님마다 한 파일(js/core/guests/<id>.js, 2026-12-23). 여기는 공용(층·수치·시작 책장·학습법 예시 책장)만 두고, 파일이 실린 순서대로 모은다 */
const WEAK_POINTS = GUEST_FILES.map(f=>f.guest);

/* 예시: 에고 기프트 수치와 드롭 규칙은 이 상수만 바꿔 조정한다. 개별 기프트는 매우 약하고, 회상으로 쌓이면 의미가 생긴다. */
/* 2026-11-28 연속 정답 콤보: 연속 정답이 at 번째부터 그 막 사서 주사위 최솟값·최댓값 +bonus. 오답이면 0, 손님마다 새로 */
const COMBO = { at: 3, bonus: 1 };
/* 2026-11-28 손님 숙달 별(0~3)·재방문: ★1 첫 정복. ★k→★k+1 은 ★k 를 받고 wait[k]일 지나 다시 이기고 그 판 정답률 acc[k] 이상.
   다시 찾아오는 날 = 별을 받은 뒤 due[별-1]일(★3 뒤엔 due[3]일마다). 찾아온 날 접대하면 기프트 확률 +revisitBonus(회상 상한 안) */
const MASTERY = { wait: [0, 1, 3], acc: [0, 0.7, 0.8], due: [1, 3, 7, 30], revisitBonus: 0.15 };
const EGO_GIFT_RULES = {
  dropRateFirstClear: 0.5,
  dropRateRecall: 0.3,
  pityEvery: 10,                // 몬테카를로 20만 회: 한 손님의 기프트 3종을 모두 모으는 데 평균 약 10.2회(중앙값 9, 90%≤17회)
  newWeight: 3,                 // 미보유 기프트가 보유 기프트보다 3배 잘 나온다
  moonBonusMax: 0.4,            // 달의 계시 점수비만큼 드롭률에 더함
  moonFirstCap: 0.9,            // 첫 접대 보정 상한
  moonRecallCap: 0.7,           // 회상 보정 상한
  /* 몸의 부위. 기프트는 정확히 한 부위에 속하고, 부위당 하나만 착용한다. */
  slots: ["머리","눈","얼굴","목","가슴","손","등","발"],
  /* 기프트 하나는 아주 작다. 장서복 하나(시작 빛 +1 등)보다 한참 약하게. */
  unit: { hp:1, staggerPct:0.01, dmgPct:0.01 },
  /* 한 손님의 기프트 3종을 모두 착용하면 세트 보너스 (보유가 아니라 착용 기준) */
  setBonus: { hp:2, staggerPct:0.01 },
  /* 2026-12-12 조건부 효과(eff): 막마다 한 번 발동. 선명하면 크기 +1 — 재방문 승리 뒤 vividDays 일 동안, 또는 그 손님 3종을 모두 착용(세트 보너스 대신) */
  vividDays: 7
};
const EGO_GIFTS = gatherGuests("gifts");
const EGO_BY = Object.fromEntries(EGO_GIFTS.map(g=>[g.id,g]));


const COMBAT = {
  playerStartHp:100, baseLight:3, maxLightCap:6, lightPerTurn:1,
  emotionMax:5, chargesPerEmotion:2, weakAccuracyThreshold:0.7,
  guestHp:{1:28,2:44,3:64},
  guestStagger:{1:12,2:16,3:22},          // 흐트러짐 저항 게이지 (0이 되면 흐트러짐)
  playerStagger:26,                       // 사서 레벨 제거: 1:1 사서 체력·흐트러짐은 고정값 (기프트·장서복만 더함)
  quizShift:2, keyShift:3,                // 정답 시 내 주사위 +, 오답 시 −
  quizGuestShift:1, keyWrongGuestShift:1, // (예전 고정값 — 지금은 아래 pct 를 쓴다)
  /* 주사위 변동은 비율: 각 끝(min·max)에 곱해 반올림, 변동은 최소 1, 하한 1, hi≥lo.
     정답: 내 +right(핵심 keyRight) + emotionPer×감정단계, 손님 −guestRight. 오답: 내 −wrong(핵심 keyWrong), 핵심 문항 오답일 때만 손님 +guestKeyWrong */
  pct:{right:0.20, wrong:0.20, keyRight:0.30, keyWrong:0.30, emotionPer:0.05, guestRight:0.20, guestKeyWrong:0.20},
  correctStagger:1.25, keyCorrectStagger:1.75,
  bigEvery:{1:4,2:3,3:3}
};
function playerStaggerMax(){ return COMBAT.playerStagger; }


/* Combat pages: when adding a page from lecture notes, include `flavor` —
   a short 1–2 line in-world quote that embeds the actual study concept
   (accurate fact, phrased stylishly) so reading the card reinforces learning. */
const COMBAT_PAGES = [
  {id:"turn-page",name:"첫 장 넘기기",cost:1,emotion:0,dice:[{type:"참격",min:2,max:5}],text:"서고의 기본 공격 책장.",starter:true,rarity:"N",floorId:null,subject:"기본",
    flavor:"공부는 첫 장을 넘기는 그 순간에 시작된다."},
  {id:"margin-guard",name:"여백의 방어",cost:1,emotion:0,dice:[{type:"방어",min:2,max:6}],text:"손님의 일격을 여백으로 받아낸다.",starter:true,rarity:"N",floorId:null,subject:"기본",
    flavor:"여백을 남겨 두어야, 다음에 적을 생각이 들어올 자리가 생긴다."},
  {id:"silence",name:"서고의 침묵",cost:1,emotion:0,dice:[{type:"회피",min:3,max:6}],text:"공격을 흐름에 흘린다.",starter:true,rarity:"N",floorId:null,subject:"기본",
    flavor:"정적 속에서만, 문장이 스스로 말을 건넨다."},
  {id:"breathe",name:"숨 고르기",cost:0,emotion:0,dice:[{type:"방어",min:1,max:3}],text:"이 순간은 빛 1을 더 회복한다.",starter:true,rarity:"N",floorId:null,subject:"기본",
    flavor:"잠깐의 숨이 다음 집중을 만든다. 쉬지 않으면 오래 가지 못한다."},
  {id:"focus-line",name:"한 줄 집중",cost:1,emotion:0,dice:[{type:"관통",min:2,max:5}],text:"한 문장만 노려 찌른다.",starter:true,rarity:"N",floorId:null,subject:"기본",
    flavor:"한 번에 한 문장만. 산만함은 줄을 건너뛰며 시작된다."},
  {id:"page-echo",name:"여운 남기기",cost:0,emotion:0,dice:[{type:"회피",min:1,max:4}],text:"방금 읽은 줄을 입 안에 남긴 채 장을 넘긴다.",starter:true,rarity:"N",floorId:null,subject:"기본",
    flavor:"장을 넘기기 전, 방금 읽은 한 줄을 입 안에 남겨 둔다."},
  {id:"cover-slam",name:"표지 내려치기",cost:1,emotion:0,dice:[{type:"타격",min:2,max:6}],text:"두꺼운 표지로 내려친다. 타격.",starter:true,rarity:"N",floorId:null,subject:"기본",
    flavor:"한 번 읽고 덮는 것은 두드림이 아니다. 복습은 두드릴수록 단단해진다."},
  {id:"stamp-seal",name:"이해의 도장",cost:2,emotion:0,dice:[{type:"타격",min:4,max:8}],text:"설명할 수 있어야 찍히는 도장. 묵직한 타격.",starter:true,rarity:"N",floorId:null,subject:"기본",
    flavor:"남에게 설명해 보면 모르는 곳이 드러난다. 도장은 그 뒤에 찍는다."},
  /* 빛 카드(2026-12-05 큐 양 승인, HANDOFF 6-0 ②): 빛을 돌리는 기본 책장 5장. 수치는 Ruina 정렬 재설계 뒤 다시 맞춤 */
  {id:"glance",name:"곁눈질",cost:0,emotion:0,dice:[{type:"관통",min:1,max:3}],text:"[합 승리] 빛 1.",starter:true,rarity:"N",floorId:null,subject:"기본",
    fx:[{on:"win",light:1}],flavor:"다 읽지 않아도 된다. 제목과 굵은 글씨만 훑어도 길이 보인다."},
  {id:"bookmark",name:"책갈피 꽂기",cost:0,emotion:0,dice:[{type:"회피",min:1,max:3}],text:"[사용 시] 다음 막 빛 +1.",starter:true,rarity:"N",floorId:null,subject:"기본",
    fx:[{on:"use",nextLight:1}],flavor:"멈춘 자리를 표시해 두면, 다시 펼칠 때 헤매지 않는다."},
  {id:"binge-read",name:"몰아 읽기",cost:0,emotion:0,dice:[{type:"참격",min:2,max:4}],text:"[사용 시] 다음 막 빛 −1.",starter:true,rarity:"N",floorId:null,subject:"기본",
    fx:[{on:"use",nextLight:-1}],flavor:"오늘 몰아 읽은 만큼, 내일의 집중을 미리 당겨 쓴다."},
  {id:"summary",name:"요점 정리",cost:1,emotion:0,dice:[{type:"방어",min:2,max:4}],text:"[합 승리] 빛 2.",starter:true,rarity:"N",floorId:null,subject:"기본",
    fx:[{on:"win",light:2}],flavor:"한 장을 세 줄로 줄일 수 있으면, 나머지는 저절로 따라온다."},
  {id:"second-wind",name:"다시 숨 고르기",cost:1,emotion:2,dice:[{type:"회피",min:2,max:5}],text:"[사용 시] 빛 1. 다음 막 책장 +1.",starter:true,rarity:"N",floorId:null,subject:"기본",
    fx:[{on:"use",light:1},{on:"use",draw:1}],flavor:"한참 달린 뒤의 숨은 처음의 숨과 다르다. 그만큼 더 멀리 간다."},
  {id:"underline",name:"밑줄 긋기",cost:2,emotion:1,dice:[{type:"참격",min:4,max:7}],text:"핵심 문장에 선을 긋는 책장.",rarity:"R",floorId:"memory",subject:"학습법 (예시)",sourceGuest:"pomodoro",
    flavor:"이십오 분의 선. 그 선을 넘기기 전에는 다른 일에 손을 대지 않는다."},
  {id:"repeat-line",name:"되뇌는 문장",cost:2,emotion:2,dice:[{type:"참격",min:3,max:5},{type:"참격",min:3,max:5}],text:"같은 개념을 두 번 꺼낸다.",rarity:"R",floorId:"memory",subject:"학습법 (예시)",sourceGuest:"active-recall",
    flavor:"책을 덮고 나서야 비로소, 기억은 제 발로 걸어 나온다."},
  {id:"blank-fill",name:"빈칸 채우기",cost:2,emotion:2,dice:[{type:"관통",min:5,max:8}],text:"빈자리를 정확히 꿰뚫는다.",rarity:"R",floorId:"memory",subject:"학습법 (예시)",sourceGuest:"spaced-repetition",
    flavor:"한 번에 외운 것은 쉽게 무너지고, 간격을 둔 복습만이 남는다."},
  {id:"heavy-tome",name:"육중한 전공서",cost:2,emotion:1,dice:[{type:"타격",min:5,max:9}],text:"몰아 읽은 두꺼운 책으로 내려친다.",rarity:"R",floorId:"memory",subject:"학습법 (예시)",sourceGuest:"pomodoro",
    flavor:"한 번에 몰아 읽은 두꺼운 책은 무겁기만 하다. 나눠 읽은 쪽이 오래 남는다."},
  {id:"night-study",name:"심야 열람",cost:3,emotion:3,dice:[{type:"관통",min:6,max:9}],text:"밤이 깊을수록 필촉이 밝아진다.",rarity:"SR",floorId:"cognition",subject:"학습법 (예시)",sourceGuest:"metacognition",
    flavor:"밤이 깊을수록 묻게 된다. 나는 이것을, 정말 이해하고 있는가."},
  {id:"apex",name:"개념의 정점",cost:3,emotion:4,dice:[{type:"참격",min:8,max:12}],text:"감정을 담아 한 줄에 마침표를 찍는다.",rarity:"SSR",floorId:"cognition",subject:"학습법 (예시)",sourceGuest:"metacognition",
    flavor:"아는 것과 아는 척을 가려낼 때, 비로소 개념은 정점에 선다."},
  ...gatherGuests("pages")
].filter(p=>!OWN_ON||p.starter||p.id.startsWith("own-"));   /* 내 서고엔 공용 가운데 기본 책장만 */

/* look: 3D 복장(선택, docs/ui.md 9절). 사서는 자작 꼬마(2026-12-03) — 얼굴·머리카락은 사서마다 그대로, 장서복이 옷·모자·손 물건을 정한다.
   top(옷: Mage 로브 · Knight 갑옷 · Rogue 가벼운 옷 · Barbarian 외투), hand(book 기본·wand·staff·orb·sword·knife·axe·lantern),
   show(Mage_Hat·Knight_Helmet·*_Cape = 모자·투구·망토), cloth·body(옷 색), props(소품). exclusivePage = 이 장서복 전용 책장 id. novice 는 사서 기본 모습 */
const KEY_PAGES = [
  {id:"novice",name:"초보 사서의 장서복",text:"기본 착장. 특별한 효과는 없다.",perk:"none",coat:0},
  {id:"reading-room",name:"열람실의 장서복",text:"열람의 기율을 입는다. 접대 시작 빛 +1.",perk:"light",stats:{hp:65,st:26,speed:[2,5]},coat:1,look:{hand:"book",top:"Rogue",outfit:"Reading",cloth:"#3fb0a6",body:"#5a8c88",hide:["hat","cape"],props:[{name:"lantern",bone:"back",scale:0.45,pos:[0.28,0.42,-0.22]}]}},
  {id:"midnight",name:"심야 사서",text:"밤을 허비하지 않는 자세. 감정 단계 1로 시작.",perk:"emotion",stats:{hp:65,st:26,speed:[2,5]},coat:2,look:{outfit:"Midnight",hat:"Night",hand:"wand",top:"Mage",cloth:"#6b5ce0",body:"#4a4a8a",hide:["hat","cape"],show:["Mage_Cape"],props:[{name:"orb",bone:"hand.l",scale:0.3}]}},
  {id:"archivist",name:"소장관의 망토",text:"서고를 지키는 자의 옷. 매 턴 빛 회복 +1.",perk:"recover",stats:{hp:65,st:26,speed:[2,5]},coat:3,look:{outfit:"Archivist",hand:"sword",top:"Knight",cloth:"#d0463a",body:"#8a3a3a",hide:["hat","cape"],show:["Knight_Cape"]}},
  ...gatherGuests("keyPages")
].filter(k=>!OWN_ON||k.id==="novice"||OWN_START_KEYS.includes(k.id)||k.id.startsWith("own-"));

/* 책 소각 풀 — 모든 비기본 책장/핵심 책장은 최소 한 손님의 책에서 나온다 (acqAudit가 검사) */
const BOOK_POOLS = gatherGuestMap("pool");
/* 적합(2026-12-31 큐 양): 장서복은 그 손님에게서 뽑아낸 적합도다. 입은 장서복과 같은 손님 책에서 나오는 책장은 주사위 +1.
   보스 책엔 장서복이 없어(너무 까다롭게 얽힌 오류) 보스 책장은 어느 옷에도 맞지 않는다. 제 화력은 전용 장서복·전용 책장의 몫 */
const FIT_ADD = 1, FIT_SETS = {};
function keyFits(kid){ return FIT_SETS[kid]||(FIT_SETS[kid]=new Set(Object.values(BOOK_POOLS).filter(l=>l.some(e=>e.k==="key"&&e.id===kid)).flatMap(l=>l.filter(e=>e.k==="page").map(e=>e.id)))); }
const pageFit=(P,kid)=>P&&kid&&keyFits(kid).has(P.copyOf||P.id)?FIT_ADD:0;
const IMPRINTS = gatherGuestMap("imprint"), IMPRINT_SLOTS = 6;   /* 각인 카드(js/core/imprint.js) */
const BOOK_RULES = { recallOne:0.65, firstClear:1, pityGuarantee:2, newMul:3, dupMul:0.5, burnDraws:1 };
const DECK_MAX_COPIES = 2;

const SLOTS = ["책갈피","장식","깃펜","동반자","서고","호칭"];
const THEMES = [
  ...["잉크","양피지","양초","먼지","창가","인덱스","제본","쪽수"].map(theme=>({theme,rarity:"N"})),
  ...["금박","심야","먹물","단풍","바다","서리"].map(theme=>({theme,rarity:"R"})),
  ...["달빛","벚꽃","석양","별빛"].map(theme=>({theme,rarity:"SR"})),
  ...["은하","황금"].map(theme=>({theme,rarity:"SSR"}))
];
const SLOT_NOUN = {
  N:{책갈피:"책갈피",장식:"단추",깃펜:"연필",동반자:"참새",서고:"열람실",호칭:"수강생"},
  R:{책갈피:"장식띠",장식:"견장",깃펜:"만년필",동반자:"고양이",서고:"창가 서고",호칭:"탐구가"},
  SR:{책갈피:"봉랍",장식:"장서복",깃펜:"장서 깃펜",동반자:"부엉이",서고:"옥상 서고",호칭:"정복자"},
  SSR:{책갈피:"금빛 책갈피",장식:"망토",깃펜:"성검필",동반자:"서고의 용",서고:"성역",호칭:"전설"}
};
const COSMETIC_ITEMS = [];
for (const slot of SLOTS) {
  THEMES.forEach((entry, index) => {
    const noun = SLOT_NOUN[entry.rarity][slot];
    const name = slot==="호칭" ? `「${entry.theme} ${noun}」` : `${entry.theme} ${noun}`;
    COSMETIC_ITEMS.push({ id:`${slot}-${entry.theme}`, name, slot, rarity:entry.rarity, seed:index + SLOTS.indexOf(slot)*20 });
  });
}
const STARTER_PAGES = COMBAT_PAGES.filter(p=>p.starter).map(p=>p.id);
const PAGE_BY = Object.fromEntries(COMBAT_PAGES.map(p=>[p.id,p]));
/* 빌려주기(fx.lend)의 사본 「id~copy」: 전투 손패에만 나온다(COMBAT_PAGES 에는 없음). 다시 빌려주지 못하게 lend 는 뺀다 */
COMBAT_PAGES.filter(p=>(p.fx||[]).some(f=>f.lend)).forEach(p=>{ const fx=p.fx.filter(f=>!f.lend); Object.defineProperty(PAGE_BY,p.id+"~copy",{value:{...p,id:p.id+"~copy",copyOf:p.id,fx:fx.length?fx:undefined,text:"[사본] 이번 막이 끝나면 사라진다."}}); });   /* 열거 안 됨: 책장 목록을 도는 코드에 안 섞이게 */
/* 감정 요구 단계는 card.emotionReq 로 통일 (예전 page.emotion 은 별칭으로 읽어 emotionReq 에 맞춘다) */
const pageEmotionReq=p=>p?(p.emotionReq!=null?p.emotionReq:(p.emotion||0)):0;
COMBAT_PAGES.forEach(p=>{ if(p.emotionReq==null) p.emotionReq=p.emotion||0; });
const KEY_BY = Object.fromEntries(KEY_PAGES.map(p=>[p.id,p]));
const ITEM_BY = Object.fromEntries(COSMETIC_ITEMS.map(p=>[p.id,p]));
const GUEST_BY = Object.fromEntries(WEAK_POINTS.map(p=>[p.id,p]));

const SAVE_KEY = OWN_ON ? OWN_SAVE : "concept-library-game-v1";
/* ---------- helpers ---------- */

const clamp = (n,a,b)=>Math.max(a,Math.min(b,n));
const pick = a => a[Math.floor(Math.random()*a.length)];
function keyPerk(s){
  /* 활성(없으면 첫) 사서의 장서복 = 핵심 책장. 옛 필드 equippedKeyId는 활성 사서의 별칭으로 동기화된다. */
  if(s&&s.librarians) syncLibs(s);
  const L=s&&s.librarians&&(s.librarians[s.activeLibrarianId]||s.librarians[(s.party||[])[0]]||s.librarians[LIB_DEFAULT_ID]);
  return KEY_BY[L&&L.keyPage]||KEY_BY[s&&s.equippedKeyId]||KEY_PAGES[0];
}
function emptyEgoEquip(){ return Object.fromEntries(EGO_GIFT_RULES.slots.map(sl=>[sl,null])); }
/* ---- 사서별 기프트: save.librarians[id].gifts = {owned:[], equipped:{부위:id}} ---- */
const LIB_DEFAULT_ID="kyu";
function mkLibrarian(id,name){ return {id,name,keyPage:null,deckId:null,gifts:{owned:[],equipped:emptyEgoEquip()},pity:{}}; }
/* ---- 사서 여러 명 (다대다 전투 준비) ----
   save.librarians[id].keyPage = 입은 장서복(핵심 책장) id, .deckId = 쓰는 덱 id.
   옛 필드 save.equippedKeyId / save.activeDeckId 는 활성 사서(activeLibrarianId, 기본 kyu)의 별칭으로 계속 동기화된다.
   해금: 장서복 5개 → 2번째(lib2), 10개 → 3번째(lib3), 그 뒤로 15개마다 한 명(25·40·55…, 2026-12-10 큐 양). 저장하지 않고 unlockedKeyIds.length 로 계산.
   접대에 나가는 건 그대로 최대 PARTY_MAX(3)명 — 바꿀 땐 큐 양 지시로만.
   save.party = 접대에 나가는 사서 id 순서 (slot 0..2). */
const LIB_MAX=12;   /* 사서 id 를 미리 만들어 두는 수(lib2…lib12). 장서복이 더 늘면 이 수만 올린다 */
const LIB_ORDER=[LIB_DEFAULT_ID,...Array.from({length:LIB_MAX-1},(_,i)=>"lib"+(i+2))];
const LIB_UNLOCK_AT=LIB_ORDER.map((_,i)=>i<3?(OWN_ON?0:i*5):10+15*(i-2));
/* 기본 이름. 이름은 사서마다 마음대로 바꾼다(2026-12-03 큐 양) — save.librarians[id].name. 옛 기본 이름 "큐 양"은 새 기본 이름으로 */
const LIB_ORDINALS=["첫","두","세","네","다섯","여섯","일곱","여덟","아홉","열","열한","열두","열세","열네","열다섯"];
const LIB_NAMES=Object.fromEntries(LIB_ORDER.map((id,i)=>[id,(LIB_ORDINALS[i]||String(i+1))+" 번째 사서"]));
const LIB_NAME_MAX=12, LIB_OLD_NAMES={kyu:["큐 양"]};
function libRename(s,id,name){ syncLibs(s); const L=s.librarians&&s.librarians[id]; if(!L) return {ok:false};
  L.name=[...String(name==null?"":name).replace(/\s+/g," ").trim()].slice(0,LIB_NAME_MAX).join("")||LIB_NAMES[id]||id; return {ok:true,name:L.name}; }
const PARTY_MAX=3;
function libUnlockedCount(s){ const n=((s&&s.unlockedKeyIds)||[]).length; return LIB_UNLOCK_AT.filter(t=>n>=t).length; }
function libNextAt(s){ const c=libUnlockedCount(s); return c<LIB_UNLOCK_AT.length?LIB_UNLOCK_AT[c]:null; }
function libUnlockedIds(s){ return LIB_ORDER.slice(0,libUnlockedCount(s)); }
function libActive(s){ return s.librarians[s.activeLibrarianId]||s.librarians[LIB_DEFAULT_ID]; }
/* 옛 필드(활성 사서의 별칭) ↔ 사서별 필드 맞추기 + 해금된 사서 만들기 + 중복 장서복·없는 덱·파티 정리. 여러 번 불러도 안전. */
function syncLibs(s){
  if(!s||typeof s!=="object") return s;
  s.librarians=s.librarians&&typeof s.librarians==="object"?s.librarians:{};
  const unlocked=libUnlockedIds(s);
  for(const id of unlocked) if(!s.librarians[id]) s.librarians[id]=mkLibrarian(id,LIB_NAMES[id]||id);
  for(const [id,L] of Object.entries(s.librarians)) if(!L.name||(!s.libNameV&&(LIB_OLD_NAMES[id]||[]).includes(L.name))) L.name=LIB_NAMES[id]||id;
  s.libNameV=1;   /* 옛 기본 이름 옮기기는 한 번만 — 그 뒤 큐 양이 직접 지은 이름은 그대로 */
  if(!s.librarians[s.activeLibrarianId]) s.activeLibrarianId=LIB_DEFAULT_ID;
  const keys=new Set(s.unlockedKeyIds||[]), decks=new Set((s.decks||[]).map(d=>d.id));
  const A=libActive(s);
  /* 옛 필드가 바뀌었으면(기존 UI가 equippedKeyId/activeDeckId를 직접 씀) 활성 사서에게 반영, 겹치면 상대와 맞바꿈 */
  if(s.equippedKeyId&&KEY_BY[s.equippedKeyId]&&A.keyPage!==s.equippedKeyId){
    const other=Object.values(s.librarians).find(L=>L!==A&&L.keyPage===s.equippedKeyId);
    if(other) other.keyPage=A.keyPage&&KEY_BY[A.keyPage]?A.keyPage:null;
    A.keyPage=s.equippedKeyId;
  }
  if(s.activeDeckId&&A.deckId!==s.activeDeckId) A.deckId=s.activeDeckId;
  /* 정리: 열린 장서복만, 한 장서복은 한 사서만 (활성 사서 우선) */
  const worn=new Set();
  for(const L of [A,...Object.values(s.librarians).filter(L=>L!==A)]){
    if(L.keyPage===undefined) L.keyPage=null;
    if(L.deckId===undefined) L.deckId=null;
    if(L.keyPage&&(!KEY_BY[L.keyPage]||!keys.has(L.keyPage)||worn.has(L.keyPage))) L.keyPage=null;
    if(L.keyPage) worn.add(L.keyPage);
    if(L.deckId&&decks.size&&!decks.has(L.deckId)) L.deckId=null;
  }
  if(!A.keyPage){ const free=["novice",...(s.unlockedKeyIds||[])].find(k=>KEY_BY[k]&&keys.has(k)&&!worn.has(k)); if(free) A.keyPage=free; }
  if(A.keyPage) s.equippedKeyId=A.keyPage;
  if(A.deckId) s.activeDeckId=A.deckId;
  const pool=new Set(unlocked);
  let party=Array.isArray(s.party)?[...new Set(s.party)].filter(id=>pool.has(id)&&s.librarians[id].keyPage):[];
  party=party.slice(0,Math.min(PARTY_MAX,unlocked.length));
  if(!party.length) party=[LIB_DEFAULT_ID];
  s.party=party;
  if(typeof fixDecks==="function"){ fixDecks(s); if(A.deckId) s.activeDeckId=A.deckId; }   /* 덱 나눠 쓰기(save.js) */
  return s;
}
function libsList(s){
  syncLibs(s);
  return libUnlockedIds(s).map(id=>{ const L=s.librarians[id]; return {id,name:L.name,keyPage:L.keyPage,deckId:L.deckId,slot:s.party.indexOf(id),active:id===s.activeLibrarianId}; });
}
function libsKeyOf(s,libId){ syncLibs(s); const L=s.librarians[libId||s.activeLibrarianId]; return L&&L.keyPage?(KEY_BY[L.keyPage]||null):null; }
/* 장서복 입히기: 다른 사서가 입고 있으면 서로 맞바꿈. 맞바꿀 때 상대가 빈 손이 되면 막는다. keyId=null 은 활성이 아닌 사서의 벗기. */
function libsEquipKey(s,libId,keyId){
  syncLibs(s);
  if(!libUnlockedIds(s).includes(libId)) return {ok:false,reason:"locked-librarian"};
  const L=s.librarians[libId], A=libActive(s);
  if(keyId==null){
    if(L===A) return {ok:false,reason:"active-needs-key"};
    if(s.party.includes(libId)) return {ok:false,reason:"party-needs-key"};
    L.keyPage=null; if(s===save) persist(); return {ok:true,swappedWith:null};
  }
  if(!KEY_BY[keyId]||!(s.unlockedKeyIds||[]).includes(keyId)) return {ok:false,reason:"locked-key"};
  if(L.keyPage===keyId) return {ok:true,swappedWith:null};
  const other=Object.values(s.librarians).find(o=>o!==L&&o.keyPage===keyId);
  if(other&&!L.keyPage) return {ok:false,reason:"swap-empty"};
  if(other) other.keyPage=L.keyPage;
  L.keyPage=keyId;
  if(A.keyPage) s.equippedKeyId=A.keyPage;
  if(s===save) persist();
  return {ok:true,swappedWith:other?other.id:null};
}
/* 파티 정하기: 열린 사서만, 중복 없이, 1~min(3, 열린 수)명, 모두 장서복을 입고 있어야 함. */
function libsSetParty(s,ids){
  syncLibs(s);
  if(!Array.isArray(ids)||!ids.length) return {ok:false,reason:"empty"};
  if(new Set(ids).size!==ids.length) return {ok:false,reason:"duplicate"};
  const unlocked=libUnlockedIds(s);
  if(ids.length>Math.min(PARTY_MAX,unlocked.length)) return {ok:false,reason:"too-many"};
  if(ids.some(id=>!unlocked.includes(id))) return {ok:false,reason:"locked-librarian"};
  if(ids.some(id=>!s.librarians[id].keyPage)) return {ok:false,reason:"no-key"};
  s.party=[...ids];
  if(s===save) persist();
  return {ok:true,party:[...s.party]};
}
function libOf(s,id){
  s.librarians=s.librarians||{};
  const k=id||s.activeLibrarianId||LIB_DEFAULT_ID;
  if(!s.librarians[k]) s.librarians[k]=mkLibrarian(k,k===LIB_DEFAULT_ID?"큐 양":k);
  return s.librarians[k];
}
const egoOwned=(s,id)=>libOf(s,id).gifts.owned;
const egoEquip=(s,id)=>libOf(s,id).gifts.equipped;
function equippedGifts(s,id){
  const e=egoEquip(s,id);
  return EGO_GIFT_RULES.slots.map(slot=>EGO_BY[e[slot]||""]).filter(Boolean);
}
/* 세트: 한 손님의 기프트 3종을 모두 '착용'해야 활성 */
function activeSets(s,id){
  const eq=new Set(equippedGifts(s,id).map(g=>g.id));
  return [...new Set(EGO_GIFTS.map(g=>g.guestId))].filter(gid=>EGO_GIFTS.filter(g=>g.guestId===gid).every(g=>eq.has(g.id)));
}
/* ---------- 기프트 조건부 효과(2026-12-12 큐 양) ----------
   eff = {on, n?, do, k, to?}. on: correct·key·wrong·combo(n연속)·win·lose·hit·hurt·break·kill·low.
   do: heal·calm(흐트러짐)·light(다음 막)·draw(다음 막)·emo(감정) 또는 상태(str·prot·haste·feeble·frag·bind·bleed·para, to:"foe" 면 교환 상대).
   막마다 한 번, 사서 한 명은 한 막에 기프트 하나만. 선명(vivid)이면 자기 쪽 효과 k+1(상대에게 거는 것은 그대로, 시뮬 2026-12-12): save.vivid[손님]=끝 시각 안이거나, 그 사서가 그 손님 기프트를 모두 착용. */
const GIFT_ON_LABEL={correct:"정답",key:"핵심 정답",wrong:"오답",win:"합 승리",lose:"합 패배",hit:"적중",hurt:"피격",break:"흐트러뜨림",kill:"처치",low:"체력 절반 이하"};
const GIFT_ST_NAME={str:"힘",prot:"보호",haste:"신속",feeble:"허약",frag:"무방비",bind:"속박",bleed:"출혈",para:"마비"};
function giftVivid(s,guestId,libId,now){
  const until=(s.vivid||{})[guestId]||0; if(until>(now==null?Date.now():now)) return true;
  if(!libId) return false;
  const eq=new Set(equippedGifts(s,libId).map(g=>g.id));
  return EGO_GIFTS.filter(g=>g.guestId===guestId).every(g=>eq.has(g.id));
}
function giftEffects(s,libId,now){
  return equippedGifts(s,libId).filter(g=>g.eff).map(g=>({id:g.id,guestId:g.guestId,on:g.eff.on,n:g.eff.n||0,do:g.eff.do,to:g.eff.to||"self",k:g.eff.k+(g.eff.to!=="foe"&&giftVivid(s,g.guestId,libId,now)?1:0)}));
}
function giftEffText(g,vivid){
  const e=g&&g.eff; if(!e) return "";
  const k=e.k+(vivid&&e.to!=="foe"?1:0), on=e.on==="combo"?e.n+"연속 정답":GIFT_ON_LABEL[e.on];
  const what=e.do==="heal"?"체력 +"+k:e.do==="calm"?"흐트러짐 회복 "+k:e.do==="light"?"다음 막 빛 +"+k:e.do==="draw"?"다음 막 책장 +"+k:e.do==="emo"?"감정 +"+k:(e.to==="foe"?"상대 ":"")+GIFT_ST_NAME[e.do]+" "+k;
  return on+" · "+what;
}
function giftTotals(s,id){
  const u=EGO_GIFT_RULES.unit, t={hp:0,dieMin:0,staggerPct:0,dmgPct:0,startLight:0,startEmotion:0,lightRegen:0,sets:0};
  for(const g of equippedGifts(s,id)){
    if(!g.perk) continue;
    for(const [k,n] of Object.entries(g.perk)) t[k]=(t[k]||0)+(u[k]||1)*n;
  }
  for(const gid of activeSets(s,id)){
    t.sets++;
    if(EGO_GIFTS.some(g=>g.guestId===gid&&g.eff)) continue;   /* 조건부 효과 손님 세트는 보너스 대신 선명 */
    for(const [k,v] of Object.entries(EGO_GIFT_RULES.setBonus)) t[k]=(t[k]||0)+v;
  }
  t.staggerPct=Math.round(t.staggerPct*1000)/1000; t.dmgPct=Math.round(t.dmgPct*1000)/1000;
  return t;
}
/* 슬롯 선택 전부를 따져 본 이론상 최대치 (표/테스트용) */
let _gmtCache=null;
function giftMaxTotals(){
  if(_gmtCache) return _gmtCache;
  const u=EGO_GIFT_RULES.unit, sb=EGO_GIFT_RULES.setBonus;
  const gids=[...new Set(EGO_GIFTS.map(g=>g.guestId))], need={};
  gids.forEach(id=>need[id]=EGO_GIFTS.filter(g=>g.guestId===id).length);
  const bySlot=EGO_GIFT_RULES.slots.map(sl=>[null,...EGO_GIFTS.filter(g=>g.slot===sl)]);
  let best=null, bestScore=-1; const cnt={}; gids.forEach(id=>cnt[id]=0);
  const cur={hp:0,staggerPct:0,dmgPct:0,dieMin:0,startLight:0,startEmotion:0,lightRegen:0};
  const picks=[];
  (function rec(i){
    if(i===bySlot.length){
      let sets=0; gids.forEach(id=>{ if(cnt[id]===need[id]) sets++; });
      const t={...cur,sets};
      for(const [k,v] of Object.entries(sb)) t[k]=(t[k]||0)+v*sets;
      const sc=t.hp+t.staggerPct*100+t.dmgPct*100;
      if(sc>bestScore){ bestScore=sc; best={...t,picks:picks.slice()}; }
      return;
    }
    for(const g of bySlot[i]){
      if(g){
        for(const [k,n] of Object.entries(g.perk||{})) cur[k]+=(u[k]||1)*n;
        cnt[g.guestId]++; picks.push(g.id);
      }
      rec(i+1);
      if(g){
        for(const [k,n] of Object.entries(g.perk||{})) cur[k]-=(u[k]||1)*n;
        cnt[g.guestId]--; picks.pop();
      }
    }
  })(0);
  best.staggerPct=Math.round(best.staggerPct*1000)/1000; best.dmgPct=Math.round(best.dmgPct*1000)/1000;
  return (_gmtCache=best);
}
function bonusLabel(t){
  const parts=[];
  if(t.hp) parts.push("체력 +"+t.hp);
  if(t.dieMin) parts.push("주사위 최솟값 +"+t.dieMin);
  if(t.staggerPct) parts.push("흐트러짐 피해 +"+Math.round(t.staggerPct*100)+"%");
  if(t.dmgPct) parts.push("피해 +"+Math.round(t.dmgPct*100)+"%");
  if(t.startLight) parts.push("시작 빛 +"+t.startLight);
  if(t.startEmotion) parts.push("시작 감정 +"+t.startEmotion);
  if(t.lightRegen) parts.push("빛 회복 +"+t.lightRegen);
  if(t.sets) parts.push("세트 "+t.sets+"개 활성");
  return parts.length?parts.join(" · "):"아직 누적된 효과가 없습니다.";
}
/* 장서복 perk 한 개가 효과를 여럿 가질 수 있다: "legend"(전설) = light + emotion + hp10 */
const PERK_PARTS={legend:["light","emotion","hp10"]};
const perkHas=(p,k)=>p===k||(PERK_PARTS[p]||[]).includes(k);
function withKeyMods(t,s){
  const p=keyPerk(s).perk, o=Object.assign({},t);
  if(perkHas(p,"hp10")) o.hp=(o.hp||0)+10;
  if(p==="stagger10") o.staggerPct=Math.round(((o.staggerPct||0)+0.10)*1000)/1000;
  return o;
}
function effectiveMaxHp(s){ return COMBAT.playerStartHp+withKeyMods(giftTotals(s),s).hp; }
function startLight(s){ return Math.min(COMBAT.maxLightCap, COMBAT.baseLight+(perkHas(keyPerk(s).perk,"light")?1:0)+giftTotals(s).startLight); }
function startEmotion(s){ return (perkHas(keyPerk(s).perk,"emotion")?1:0)+giftTotals(s).startEmotion; }
function lightRegen(s){ return COMBAT.lightPerTurn+(keyPerk(s).perk==="recover"?1:0)+giftTotals(s).lightRegen; }
/*ENGINE-START*/
