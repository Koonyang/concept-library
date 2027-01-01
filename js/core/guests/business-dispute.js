/* 손님 「업무방해죄와 쟁의행위」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"business-dispute", floorId:"criminal-law", concept:"업무방해죄와 쟁의행위", subject:"형법", weakness:2, archetype:"knight", palette:"rust", accessory:"banner", book:65,
    sourceNote:"형법 · 업무방해죄 요건 4(쟁의행위) (12/02)",
    explanation:"쟁의행위는 목적과 절차가 정당해야 합니다. 구조조정에 반대하는 목적의 쟁의, 찬반투표를 거치지 않은 쟁의, 노동쟁의 조정신청을 하지 않은 쟁의는 업무방해죄가 성립합니다. 반면 찬반투표를 위한 작업 중단은 성립하지 않고, 서면 신고 의무를 지키지 않은 쟁의도 과태료로 따로 제재할 뿐 업무방해죄는 성립하지 않습니다. 과거 판례는 쟁의행위를 위력에 해당하지만 위법성이 조각되어 무죄라고 보았고, 현재는 업무방해죄의 구성요건에 해당하지 않아 무죄로 봅니다. 쟁의에 대항하는 적법한 직장폐쇄 뒤에 퇴거 요청에 불응하면 퇴거불응죄, 침입하면 주거침입죄가 성립합니다.",
    questions:[
      { id:"business-dispute-q0", type:"mc", prompt:"쟁의행위 중 업무방해죄가 성립하는 것은?", options:["찬반투표를 위한 작업 중단","서면 신고 의무를 지키지 않은 쟁의","노동쟁의 조정신청 없이 한 쟁의","적법한 직장폐쇄에서 퇴거 요청에 불응한 경우"], correctIndex:2,
        why:"조정신청은 쟁의 전에 거쳐야 할 절차라 빠뜨리면 성립한다. 서면 신고 위반은 과태료, 퇴거 불응은 퇴거불응죄다." },
      { id:"business-dispute-q1", type:"ox", prompt:"판례: 구조조정에 반대하는 목적으로 쟁의를 한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0,
        why:"구조조정 반대는 쟁의행위의 정당한 목적으로 인정되지 않는다. 목적이 정당하지 않아 성립한다." },
      { id:"business-dispute-q2", type:"ox", prompt:"판례: 찬반투표를 거치지 않고 쟁의를 한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0,
        why:"찬반투표는 꼭 거쳐야 할 절차다. 빠뜨리면 정당성을 잃어 업무방해죄가 된다." },
      { id:"business-dispute-q3", type:"ox", prompt:"판례: 노동쟁의 조정신청 없이 쟁의를 한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0,
        why:"조정신청도 꼭 거쳐야 할 절차다. 빠뜨리면 정당성을 잃어 업무방해죄가 된다." },
      { id:"business-dispute-q4", type:"mc", prompt:"쟁의행위 중 업무방해죄가 성립하지 않는 것은?", options:["구조조정에 반대하는 목적의 쟁의","찬반투표를 거치지 않은 쟁의","노동쟁의 조정신청 없이 한 쟁의","찬반투표를 위한 작업 중단"], correctIndex:3,
        why:"찬반투표를 위해 멈춘 것은 절차를 지키려는 일이라 성립하지 않는다. 나머지는 목적이나 절차가 어긋났다." },
      { id:"business-dispute-q5", type:"ox", prompt:"판례: 찬반투표를 하기 위해 작업을 중단한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:1,
        why:"투표하려고 작업을 멈춘 것은 절차를 지키는 과정이다. 투표 없이 쟁의를 한 경우와 반대다." },
      { id:"business-dispute-q6", type:"ox", prompt:"판례: 서면 신고 의무를 지키지 않고 쟁의를 한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:1,
        why:"서면 신고 위반은 과태료로 제재할 뿐이다. 찬반투표나 조정신청을 빠뜨린 것과 무게가 다르다." },
      { id:"business-dispute-q7", type:"ox", prompt:"서면 신고 의무를 어긴 쟁의는 과태료로 따로 제재할 뿐, 그것만으로 업무방해죄가 성립하지는 않는다.", options:["O","X"], correctIndex:0,
        why:"서면 신고 의무 위반에는 과태료가 따로 있다. 그것만으로 쟁의가 업무방해가 되지는 않는다." },
      { id:"business-dispute-q8", type:"mc", prompt:"무죄가 되는 쟁의행위에 대한 과거 판례의 설명은?", options:["위력에 해당하지만 위법성이 조각되어 무죄","업무방해죄의 구성요건에 해당하지 않아 무죄","구성요건에 해당하고 위법성도 있어 유죄","위력에 해당하지 않지만 책임이 조각되어 무죄"], correctIndex:0,
        why:"과거에는 일단 위력에 해당한다고 본 뒤 위법성을 조각했다. 현재는 처음부터 구성요건에 해당하지 않는다고 본다." },
      { id:"business-dispute-q9", type:"mc", prompt:"무죄가 되는 쟁의행위에 대한 현재 판례의 설명은?", options:["위력에 해당하지만 위법성이 조각되어 무죄","업무방해죄의 구성요건에 해당하지 않아 무죄","구성요건에 해당하고 위법성도 있어 유죄","위력에 해당하지 않지만 책임이 조각되어 무죄"], correctIndex:1,
        why:"현재는 구성요건 단계에서 이미 빠진다. 위법성 조각은 과거 판례의 설명이다." },
      { id:"business-dispute-q10", type:"mc", prompt:"무죄가 되는 쟁의행위에 대한 판례의 설명은 어떻게 바뀌었나?", options:["구성요건 해당 없음 → 위법성 조각","위법성 조각 → 책임 조각","책임 조각 → 구성요건 해당 없음","위법성 조각 → 구성요건 해당 없음"], correctIndex:3,
        why:"과거에는 위력이지만 위법성이 조각된다고, 현재는 아예 구성요건에 해당하지 않는다고 본다." },
      { id:"business-dispute-q11", type:"mc", prompt:"쟁의에 대항한 적법한 직장폐쇄 뒤, 퇴거 요청에 불응한 경우 성립하는 죄는?", options:["퇴거불응죄","주거침입죄","업무방해죄","재물손괴죄"], correctIndex:0,
        why:"이미 안에 있던 사람이 나가라는 요구를 거부하면 퇴거불응이다. 새로 들어가면 주거침입이다." },
      { id:"business-dispute-q12", type:"ox", prompt:"판례: 적법한 직장폐쇄 뒤 사업장에 들어간 경우 주거침입죄가 성립한다.", options:["O","X"], correctIndex:0,
        why:"직장폐쇄가 적법하면 들어가는 것이 허용되지 않는다. 그런데도 들어가면 주거침입죄다." },
      { id:"business-dispute-q13", type:"ox", prompt:"적법한 직장폐쇄 뒤 퇴거 요청에 불응한 경우에는 주거침입죄가 성립한다.", options:["O","X"], correctIndex:1,
        why:"나가지 않은 것은 퇴거불응죄다. 주거침입죄는 폐쇄된 사업장에 새로 들어간 경우다." },
      { id:"business-dispute-q14", type:"short", prompt:"쟁의에 대항한 적법한 직장폐쇄 뒤, 퇴거 요청에 불응하면 (    )죄, 침입하면 주거침입죄가 성립한다.", answer:"퇴거불응", accept:["퇴거불응죄","퇴거 불응","퇴거 불응죄"],
        term:"죄명", why:"나가라는 요구에 응하지 않으면 퇴거불응죄, 새로 들어가면 주거침입죄다." }
    ],
    enemies:[
      { key:"business-dispute-banner", name:"구호를 외치는 깃발", topic:"쟁의의 목적과 절차", leader:true, model:"banner", q:["business-dispute-q0","business-dispute-q1","business-dispute-q2","business-dispute-q3","business-dispute-k0","business-dispute-q14","business-dispute-k1"] },
      { key:"business-dispute-stoppage", name:"멈춰 선 작업장", topic:"성립하지 않는 쟁의와 판례의 변화", model:"workshop", q:["business-dispute-q4","business-dispute-q5","business-dispute-q6","business-dispute-q7","business-dispute-q8","business-dispute-q9","business-dispute-q10"] },
      { key:"business-dispute-gate", name:"굳게 닫힌 철문", topic:"직장폐쇄와 퇴거·침입", model:"gate", q:["business-dispute-q11","business-dispute-q12","business-dispute-q13"] }
    ]
  },
  keyQuestions: [
    {id:"business-dispute-k0",type:"mc",hard:true,prompt:"노조가 정당한 목적으로 조정신청과 찬반투표를 거쳐 쟁의했지만 서면 신고는 하지 않았다. 결론은?",
      options:["업무방해죄는 아니고 과태료 대상이다","절차를 어겼으므로 업무방해죄다","업무방해죄와 과태료를 함께 받는다","아무 제재도 받지 않는다"],correctIndex:0,
      why:"꼭 거쳐야 할 조정신청과 투표는 지켰다. 서면 신고 위반은 과태료로 따로 제재할 뿐 업무방해죄가 아니다."},
    {id:"business-dispute-k1",type:"mc",hard:true,prompt:"적법한 직장폐쇄 뒤, 안에 있던 甲은 나가라는 요구를 거부했고 밖에 있던 乙은 새로 들어왔다. 죄책은?",
      options:["甲·乙 모두 주거침입죄","甲 주거침입죄, 乙 퇴거불응죄","甲 퇴거불응죄, 乙 주거침입죄","甲·乙 모두 업무방해죄"],correctIndex:2,
      why:"안에서 나가지 않으면 퇴거불응, 밖에서 새로 들어오면 주거침입이다. 처음 어디에 있었는지로 가른다."}
  ],
  concepts: [
    { id:"strike-illegal", name:"업무방해가 되는 쟁의", q:["q0","q1","q2","q3","k0"], needs:["force-biz"], twin:["strike-legal"] },
    { id:"strike-legal", name:"업무방해가 아닌 쟁의", q:["q4","q5","q6","q7","k0"] },
    { id:"strike-precedent", name:"쟁의 무죄 근거의 변화", q:["q8","q9","q10"], needs:["strike-legal"] },
    { id:"lockout", name:"직장폐쇄 뒤 퇴거불응과 침입", q:["q11","q12","q13","q14","k1"], needs:["leave-refusal"] }
  ],
  combat: {names:["구호를 외치는 깃발","멈춰 선 작업장","굳게 닫힌 철문"],bigName:"쟁의와 폐쇄의 대치",atk:"타격",alt:"참격",
    pages:[{name:"구호를 외치는 깃발",of:"mediation-filing",dice:[{type:"참격",min:2,max:5}],fx:[{on:"hit",give:"frag",n:1}],text:"[적중] 다음 막 무방비 1."},
      {name:"멈춰 선 작업장",of:"ballot-pause",dice:[{type:"방어",min:3,max:6},{type:"참격",min:2,max:4}],fx:[{on:"win",give:"prot",n:1,to:"self"}],text:"[합 승리] 다음 막 보호 1."},
      {name:"굳게 닫힌 철문",dice:[{type:"관통",min:2,max:5},{type:"회피",min:3,max:5}],fx:[{on:"use",give:"bind",n:1}],text:"[사용 시] 다음 막 속박 1."}],
    big:{name:"쟁의와 폐쇄의 대치",of:"closed-gate",dice:[{type:"타격",min:7,max:11},{type:"관통",min:3,max:6}],fx:[{on:"hit",give:"bleed",n:2}],text:"[적중] 출혈 2."}},
  bodies: { "business-dispute-banner":"human", "business-dispute-stoppage":"human", "business-dispute-gate":"machine" },
  gifts: [
    { id:"ballot-tablet", guestId:"business-dispute", name:"찬반투표의 투표용지", slot:"손", art:"tablet",
      text:"찬반투표를 위한 작업 중단은 업무방해죄가 되지 않는다.", eff:{ on:"combo", n:2, do:"calm", k:1 } },
    { id:"mediation-stamp", guestId:"business-dispute", name:"조정신청의 도장", slot:"가슴", art:"stamp",
      text:"조정신청과 찬반투표를 건너뛴 쟁의는 정당성을 잃는다.", eff:{ on:"hurt", do:"emo", k:1 } },
    { id:"lockout-clasp", guestId:"business-dispute", name:"직장폐쇄의 빗장", slot:"목", art:"clasp",
      text:"적법한 직장폐쇄 뒤의 불응은 퇴거불응, 침입은 주거침입.", eff:{ on:"break", do:"prot", k:1 } },
  ],
  pages: [
    /* 업무방해죄 쟁의행위(12/02) 책에서 나오는 책장 */
    {id:"ballot-pause",name:"찬반투표의 한 표",cost:1,emotion:0,dice:[{type:"방어",min:3,max:6}],text:"[합 승리] 다음 막 보호 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"business-dispute",
      fx:[{on:"win",give:"prot",n:1,to:"self"}],flavor:"투표를 하려고 잠시 멈춘 손은 죄가 되지 않는다."},
    {id:"mediation-filing",name:"조정신청서",cost:1,emotion:0,dice:[{type:"참격",min:3,max:6}],text:"[적중] 다음 막 무방비 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"business-dispute",
      fx:[{on:"hit",give:"frag",n:1}],flavor:"조정신청도 없이 시작한 쟁의는 보호받지 못한다."},
    {id:"closed-gate",name:"닫힌 철문 앞에서",cost:2,emotion:1,dice:[{type:"타격",min:3,max:6},{type:"관통",min:2,max:4}],text:"[적중] 출혈 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"business-dispute",
      fx:[{on:"hit",give:"bleed",n:1}],flavor:"문이 적법하게 닫혔다면, 안으로 들어가는 순간 침입이 된다."},
  ],
  keyPages: [
    {id:"dispute-coat",name:"쟁의 현장의 장서복",text:"정당성의 선을 가려낸다. 다른 사서와 같은 적을 노리면 공격 주사위 +2.",perk:"none",stats:{hp:75,st:38,speed:[3,6]},passive:{focusAdd:2},coat:11,look:{outfit:"Dispute",hat:"Cap",hand:"axe",top:"Barbarian",cloth:"#b0583a",body:"#6a3a28",hide:["hat","cape"],props:[{name:"banner",bone:"back",scale:0.45,pos:[0.28,0.42,-0.22]}]}},
  ],
  imprint: {name:"찬반투표",good:[{on:"combo",n:2,do:"str",k:[3,4]}],stain:[{on:"combo",n:2,do:"str",k:[5,6]}],bad:[{on:"wrong",do:"feeble",k:[2,1]}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"ballot-pause",w:10},{k:"page",id:"mediation-filing",w:10},{k:"page",id:"closed-gate",w:6},{k:"key",id:"dispute-coat",w:4}],
});
