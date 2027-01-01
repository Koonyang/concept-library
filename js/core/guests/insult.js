/* 손님 「모욕죄와 출판물 명예훼손」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"insult", floorId:"criminal-law", concept:"모욕죄와 출판물 명예훼손", subject:"형법", weakness:2, archetype:"knight", palette:"crimson", accessory:"banner", book:41,
    sourceNote:"형법 · 모욕죄, 출판물 명예훼손 (11/23)",
    explanation:"모욕죄는 친고죄입니다. 무례하고 저속한 표현만으로는 성립하지 않고, 구체적 사실 없는 욕설처럼 '순화하고 순화해도 세다' 싶은 말이 모욕적 언사입니다. 집단을 모욕해도 구성원 개개인에 대한 모욕은 원칙적으로 아니지만, 개인이 특정되면 성립할 수 있고, 국가·자치단체는 대상이 아닙니다. 모욕적이면 구성요건은 성립해도 사회상규 범위 안이면 위법성이 없어 무죄입니다. 신문·잡지·라디오 같은 출판물로 명예를 훼손하면 가중처벌되지만, 비방할 목적이 있어야 하고 없으면 일반 명예훼손입니다.",
    questions:[
      { id:"insult-q0", type:"ox", prompt:"무례하고 저속한 표현이면 그것만으로 모욕죄가 성립한다.", options:["O","X"], correctIndex:1,
        why:"무례하고 저속한 정도로는 부족하다. 순화해도 여전히 센, 모욕적 언사여야 성립한다." },
      { id:"insult-q1", type:"ox", prompt:"판례: \"나이 처먹은 게 자랑이냐\"라는 말은 모욕죄가 성립한다.", options:["O","X"], correctIndex:1,
        why:"“나이 처먹은 게 자랑이냐”는 무례하고 저속하지만 모욕적 언사까지는 아니라고 보았다." },
      { id:"insult-q2", type:"ox", prompt:"판례: \"첩년\", \"개새끼\" 같은 욕설은 모욕죄가 성립한다.", options:["O","X"], correctIndex:0,
        why:"“첩년”, “개새끼”는 순화해도 여전히 센 욕설이라 모욕적 언사로 인정된다." },
      { id:"insult-q3", type:"mc", prompt:"구체적인 사실을 드러내지 않고 욕설만 했다. 문제되는 죄는?", options:["사실 적시 명예훼손죄","출판물에 의한 명예훼손죄","모욕죄","허위 사실 적시 명예훼손죄"], correctIndex:2,
        why:"구체적 사실이 있으면 명예훼손, 없이 욕설만 하면 모욕이다." },
      { id:"insult-q4", type:"ox", prompt:"집단을 모욕하면 원칙적으로 그 집단 구성원 개개인에 대한 모욕죄가 성립한다.", options:["O","X"], correctIndex:1,
        why:"집단을 향한 말은 개개인에게 닿으면서 옅어져, 원칙적으로 구성원 각자에 대한 모욕이 아니다." },
      { id:"insult-q5", type:"ox", prompt:"집단을 향한 표현이라도 그 말로 구성원 개인이 특정되어 추론된다면 모욕죄가 성립할 수 있다.", options:["O","X"], correctIndex:0,
        why:"집단을 말했어도 듣는 사람이 누구인지 특정할 수 있으면 그 개인에 대한 모욕이 될 수 있다." },
      { id:"insult-q6", type:"ox", prompt:"국가나 지방자치단체도 모욕죄의 대상이 된다.", options:["O","X"], correctIndex:1,
        why:"국가와 지방자치단체는 모욕죄의 대상(피해자)이 되지 않는다." },
      { id:"insult-q7", type:"ox", prompt:"판례: 말이 아니라 사진 합성 같은 비언어적 방법으로 모욕해도 모욕죄가 성립할 수 있다.", options:["O","X"], correctIndex:0,
        why:"모욕은 말로만 하는 것이 아니다. 사진 합성 같은 비언어적 표현도 모욕이 될 수 있다." },
      { id:"insult-q8", type:"ox", prompt:"판례: 사진에 개 얼굴을 합성했지만 그 용도가 얼굴을 가리는 처리였다면 모욕죄가 성립한다.", options:["O","X"], correctIndex:1,
        why:"개 얼굴이 조롱이 아니라 얼굴을 가리는 용도였다면 모욕적 표현으로 보지 않는다." },
      { id:"insult-q9", type:"mc", prompt:"신문·잡지·라디오 같은 출판물을 이용해 명예를 훼손하면?", options:["형을 감경한다","가중처벌한다","일반 명예훼손과 똑같이 처벌한다","처벌하지 않는다"], correctIndex:1,
        why:"출판물은 널리 퍼져 피해가 커서 가중처벌한다. 다만 비방할 목적이 있어야 한다." },
      { id:"insult-q10", type:"ox", prompt:"출판물에 의한 명예훼손죄는 일반 명예훼손죄와 달리 비방할 목적이 있어야 성립한다.", options:["O","X"], correctIndex:0,
        why:"비방할 목적은 출판물 명예훼손에만 필요하다. 목적이 없으면 일반 명예훼손으로 내려간다." },
      { id:"insult-q11", type:"mc", prompt:"출판물로 남의 명예를 훼손했지만 비방할 목적이 없었다면?", options:["출판물에 의한 명예훼손죄가 그대로 성립한다","모욕죄가 성립한다","무죄다","일반 명예훼손죄로 본다"], correctIndex:3,
        why:"비방할 목적이 빠지면 가중만 사라진다. 명예훼손 자체는 남아 일반 명예훼손죄가 된다." },
      { id:"insult-q12", type:"short", prompt:"모욕죄처럼 피해자의 고소가 있어야 공소를 제기할 수 있는 범죄를 무엇이라 하는가?", answer:"친고죄", accept:["친고","친고 죄"],
        term:"용어", why:"피해자의 고소가 있어야 재판에 넘길 수 있는 죄가 친고죄다. 모욕죄가 여기에 속한다." }
    ],
    enemies:[
      { key:"insult-curser", name:"순화되지 않는 욕설", topic:"모욕적 언사·위법성", leader:true, q:["insult-q0","insult-q1","insult-q2","insult-q3","insult-k0","insult-q12","insult-k1"] },
      { key:"insult-crowd", name:"익명의 군중", topic:"집단 모욕·대상·합성", q:["insult-q4","insult-q5","insult-q6","insult-q7","insult-q8"] },
      { key:"insult-megaphone", name:"가중의 확성기", topic:"출판물 명예훼손", q:["insult-q9","insult-q10","insult-q11"] }
    ]
  },
  keyQuestions: [
    {id:"insult-k0",type:"mc",hard:true,prompt:"甲이 댓글에 기자를 ‘기레기’라고 썼지만, 사회상규를 벗어나지 않는다고 판단되었다. 무죄인 이유는?",
      options:["모욕적이지 않아 구성요건에 해당하지 않아서","고소가 있어도 처벌할 수 없는 죄라서","모욕적이지만 위법성이 없어서","모욕적이고 위법하지만 책임이 없어서"],correctIndex:2,
      why:"‘기레기’는 모욕적이라 구성요건에는 해당한다. 사회상규 범위 안이면 그다음 단계인 위법성이 없어 무죄다."},
    {id:"insult-k1",type:"mc",hard:true,prompt:"甲이 회원 수백 명인 동호회를 두고 “거기 놈들 다 개새끼”라고 했다. 누구를 말하는지는 알 수 없다. 회원 乙에 대한 죄책은?",
      options:["욕설이므로 회원 전원에 대한 모욕죄","乙이 고소하면 언제나 모욕죄","사실 적시 명예훼손죄","乙이 특정되지 않아 원칙적으로 모욕죄 불성립"],correctIndex:3,
      why:"집단을 향한 말은 원칙적으로 구성원 각자에 대한 모욕이 아니다. 乙을 가리킨다고 알 수 있어야 성립할 수 있다."}
  ],
  /* 기믹 적 책장(2026-11-23): 적도 상태를 건다. fx·power 는 battle.js 머리 주석 */
  concepts: [
    { id:"insult-level", name:"무례함과 모욕의 경계", q:["q0","q1","q2","k0"] },
    { id:"insult-vs-defame", name:"모욕과 명예훼손의 구별", q:["q3"], needs:["insult-level"] },
    { id:"insult-group", name:"집단 모욕과 대상의 특정", q:["q4","q5","q6","k1"], needs:["insult-level"] },
    { id:"insult-image", name:"말이 아닌 모욕", q:["q7","q8"], needs:["insult-level"] },
    { id:"print-defame", name:"출판물 명예훼손", q:["q9","q10","q11"], needs:["defame-false"] },
    { id:"complaint-crime", name:"친고죄", q:["q12"] }
  ],
  combat: {names:["순화 안 된 욕설","익명의 손가락질","확성기 보도"],bigName:"비방의 1면 기사",atk:"타격",alt:"참격",
    pages:[{name:"순화 안 된 욕설",of:"complaint-only",dice:[{type:"회피",min:3,max:5},{type:"참격",min:2,max:5}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."},
      {name:"익명의 손가락질",of:"singled-out",dice:[{type:"참격",min:2,max:4},{type:"타격",min:1,max:3}],fx:[{on:"use",give:"bind",n:1}],text:"[사용 시] 다음 막 속박 1."},
      {name:"확성기 보도",of:"press-megaphone",dice:[{type:"방어",min:3,max:6},{type:"타격",min:2,max:5}],fx:[{on:"hit",give:"bleed",n:1}],text:"[적중] 출혈 1."}],
    big:{name:"비방의 1면 기사",of:"intent-to-defame",dice:[{type:"관통",min:6,max:10},{type:"참격",min:2,max:5}],fx:[{on:"hit",give:"bleed",n:2}],text:"[적중] 출혈 2."}},
  bodies: { "insult-curser":"human", "insult-crowd":"puppet", "insult-megaphone":"human" },
  gifts: [
    { id:"refined-filter", guestId:"insult", name:"순화의 여과지", slot:"얼굴", art:"mask",
      text:"순화하고 순화해도 세다 싶으면, 그것이 모욕적 언사다.", eff:{ on:"lose", do:"feeble", k:1, to:"foe" } },
    { id:"complaint-seal", guestId:"insult", name:"고소장의 인장", slot:"손", art:"stamp",
      text:"모욕죄는 친고죄. 고소가 있어야 움직인다.", eff:{ on:"combo", n:3, do:"light", k:1 } },
    { id:"press-badge", guestId:"insult", name:"출판물의 완장", slot:"가슴", art:"badge",
      text:"출판물이면 가중, 단 비방할 목적이 있어야.", eff:{ on:"hit", do:"emo", k:1 } },
  ],
  pages: [
    /* ---- 기믹 책장(2026-11-23): fx·power·counter 는 battle.js 머리 주석 ---- */
    {id:"social-norm-shield",name:"사회상규의 방패",cost:1,emotion:0,dice:[{type:"방어",min:4,max:7}],text:"[합 승리] 다음 막 보호 2.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"insult",
      fx:[{on:"win",give:"prot",n:2,to:"self"}],flavor:"모욕적이어도 사회상규의 범위 안이라면 위법하지 않다. 방패는 그 범위만큼 넓다."},
    {id:"press-megaphone",name:"출판물의 확성기",cost:2,emotion:1,dice:[{type:"타격",min:3,max:7}],text:"[적중] 출혈 3.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"insult",
      fx:[{on:"hit",give:"bleed",n:3}],flavor:"신문·잡지·라디오를 탄 말은 한 번으로 끝나지 않는다. 그래서 가중처벌이다."},
    {id:"intent-to-defame",name:"비방의 목적",cost:2,emotion:1,dice:[{type:"관통",min:4,max:7}],text:"감정 2 이상이면 주사위 +3(가중). 아니면 그냥 찌른다.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"insult",
      power:{when:"emotion",n:2,add:3},flavor:"비방할 목적이 있어야 출판물 명예훼손. 목적이 없으면 일반 명예훼손일 뿐이다."},
    {id:"singled-out",name:"특정된 한 사람",cost:1,emotion:0,dice:[{type:"참격",min:3,max:6}],text:"살아 있는 상대가 하나뿐이면 주사위 +4.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"insult",
      power:{when:"lastFoe",add:4},flavor:"집단을 향한 말은 개개인에게 닿지 않는다. 한 사람으로 좁혀지는 순간, 말은 칼이 된다."},
    {id:"complaint-only",name:"친고죄",cost:1,emotion:1,dice:[{type:"회피",min:4,max:8}],text:"[반격] 대상을 정하지 않는다. 나를 일방 공격하는 상대에게만 맞선다. [합 승리] 상대 허약 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"insult",
      counter:true,fx:[{on:"win",give:"feeble",n:1}],flavor:"고소가 없으면 공소도 없다. 먼저 건드리지 않으면 움직이지 않는다."},
    /* 일반 기믹 책장: 새 강의(모욕죄) 책에서 같이 나온다(결정 2026-11-12: 기믹은 새 강의 내용에만, 기존 손님 책은 그대로) */
    {id:"red-underline",name:"붉은 밑줄",cost:1,emotion:0,dice:[{type:"참격",min:2,max:5}],text:"[적중] 출혈 2.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"insult",
      fx:[{on:"hit",give:"bleed",n:2}],flavor:"한 번 그은 붉은 줄은 페이지를 넘겨도 번져 있다."},
    {id:"frozen-gaze",name:"얼어붙은 시선",cost:2,emotion:1,dice:[{type:"타격",min:3,max:6}],text:"[적중] 다음 막 마비 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"insult",
      fx:[{on:"hit",give:"para",n:1}],flavor:"안다고 믿는 순간, 생각은 그 자리에 굳는다."},
    {id:"speed-reading",name:"속독",cost:0,emotion:0,dice:[{type:"회피",min:2,max:4}],text:"[사용 시] 다음 막 신속 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"insult",
      fx:[{on:"use",give:"haste",n:1,to:"self"}],flavor:"훑어 읽으면 빨라진다. 다만 남는 것은 적다."},
    {id:"footnote-snare",name:"발목 잡는 각주",cost:1,emotion:0,dice:[{type:"관통",min:2,max:5}],text:"[적중] 다음 막 속박 2.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"insult",
      fx:[{on:"hit",give:"bind",n:2}],flavor:"본문을 읽다 각주에 걸리면, 다음 줄로 넘어가는 발이 무거워진다."},
  ],
  keyPages: [
    {id:"social-norm-coat",name:"사회상규의 장서복",text:"선을 넘지 않는 말을 입는다. 감정 단계 1로 시작.",perk:"emotion",stats:{hp:75,st:30,speed:[3,6]},coat:7,look:{outfit:"Social",hand:"knife",top:"Rogue",cloth:"#b8434a",body:"#6a2a2e",hide:["hat"],props:[{name:"banner",bone:"back",scale:0.45,pos:[0.28,0.42,-0.22]}]}},
  ],
  imprint: {name:"낮춰 부른 이름",good:[{on:"hit",do:"frag",k:[2,3],to:"foe"}],stain:[{on:"hit",do:"frag",k:[3,4],to:"foe"}],bad:[{on:"hurt",do:"jolt",k:[3,2]}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"social-norm-shield",w:10},{k:"page",id:"press-megaphone",w:10},{k:"page",id:"singled-out",w:8},{k:"page",id:"intent-to-defame",w:6},{k:"page",id:"complaint-only",w:6},{k:"page",id:"red-underline",w:3},{k:"page",id:"frozen-gaze",w:3},{k:"page",id:"speed-reading",w:3},{k:"page",id:"footnote-snare",w:3},{k:"key",id:"social-norm-coat",w:4}],
});
