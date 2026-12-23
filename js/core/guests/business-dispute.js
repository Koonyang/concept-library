/* 손님 「업무방해죄와 쟁의행위」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"business-dispute", floorId:"criminal-law", concept:"업무방해죄와 쟁의행위", subject:"형법", weakness:2, archetype:"knight", palette:"rust", accessory:"banner", book:35,
    sourceNote:"형법 · 업무방해죄 요건 4(쟁의행위) (12/02)",
    explanation:"쟁의행위는 목적과 절차가 정당해야 합니다. 구조조정에 반대하는 목적의 쟁의, 찬반투표를 거치지 않은 쟁의, 노동쟁의 조정신청을 하지 않은 쟁의는 업무방해죄가 성립합니다. 반면 찬반투표를 위한 작업 중단은 성립하지 않고, 서면 신고 의무를 지키지 않은 쟁의도 과태료로 따로 제재할 뿐 업무방해죄는 성립하지 않습니다. 과거 판례는 쟁의행위를 위력에 해당하지만 위법성이 조각되어 무죄라고 보았고, 현재는 업무방해죄의 구성요건에 해당하지 않아 무죄로 봅니다. 쟁의에 대항하는 적법한 직장폐쇄 뒤에 퇴거 요청에 불응하면 퇴거불응죄, 침입하면 주거침입죄가 성립합니다.",
    questions:[
      { id:"business-dispute-q0", type:"mc", prompt:"쟁의행위 중 업무방해죄가 성립하는 것은?", options:["찬반투표를 위한 작업 중단","서면 신고 의무를 지키지 않은 쟁의","노동쟁의 조정신청 없이 한 쟁의","적법한 직장폐쇄에서 퇴거 요청에 불응한 경우"], correctIndex:2 },
      { id:"business-dispute-q1", type:"ox", prompt:"판례: 구조조정에 반대하는 목적으로 쟁의를 한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"business-dispute-q2", type:"ox", prompt:"판례: 찬반투표를 거치지 않고 쟁의를 한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"business-dispute-q3", type:"ox", prompt:"판례: 노동쟁의 조정신청 없이 쟁의를 한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"business-dispute-q4", type:"mc", prompt:"쟁의행위 중 업무방해죄가 성립하지 않는 것은?", options:["구조조정에 반대하는 목적의 쟁의","찬반투표를 거치지 않은 쟁의","노동쟁의 조정신청 없이 한 쟁의","찬반투표를 위한 작업 중단"], correctIndex:3 },
      { id:"business-dispute-q5", type:"ox", prompt:"판례: 찬반투표를 하기 위해 작업을 중단한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"business-dispute-q6", type:"ox", prompt:"판례: 서면 신고 의무를 지키지 않고 쟁의를 한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"business-dispute-q7", type:"ox", prompt:"서면 신고 의무를 어긴 쟁의는 과태료로 따로 제재할 뿐, 그것만으로 업무방해죄가 성립하지는 않는다.", options:["O","X"], correctIndex:0 },
      { id:"business-dispute-q8", type:"mc", prompt:"무죄가 되는 쟁의행위에 대한 과거 판례의 설명은?", options:["위력에 해당하지만 위법성이 조각되어 무죄","업무방해죄의 구성요건에 해당하지 않아 무죄","구성요건에 해당하고 위법성도 있어 유죄","위력에 해당하지 않지만 책임이 조각되어 무죄"], correctIndex:0 },
      { id:"business-dispute-q9", type:"mc", prompt:"무죄가 되는 쟁의행위에 대한 현재 판례의 설명은?", options:["위력에 해당하지만 위법성이 조각되어 무죄","업무방해죄의 구성요건에 해당하지 않아 무죄","구성요건에 해당하고 위법성도 있어 유죄","위력에 해당하지 않지만 책임이 조각되어 무죄"], correctIndex:1 },
      { id:"business-dispute-q10", type:"short", prompt:"현재 판례는 무죄가 되는 쟁의행위를 업무방해죄의 (    )에 해당하지 않는 것으로 본다.", answer:"구성요건", accept:["구성요건에","구성 요건"] },
      { id:"business-dispute-q11", type:"mc", prompt:"쟁의에 대항한 적법한 직장폐쇄 뒤, 퇴거 요청에 불응한 경우 성립하는 죄는?", options:["퇴거불응죄","주거침입죄","업무방해죄","재물손괴죄"], correctIndex:0 },
      { id:"business-dispute-q12", type:"ox", prompt:"판례: 적법한 직장폐쇄 뒤 사업장에 들어간 경우 주거침입죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"business-dispute-q13", type:"ox", prompt:"적법한 직장폐쇄 뒤 퇴거 요청에 불응한 경우에는 주거침입죄가 성립한다.", options:["O","X"], correctIndex:1 }
    ],
    enemies:[
      { key:"business-dispute-banner", name:"구호를 외치는 깃발", topic:"쟁의의 목적과 절차", leader:true, model:"banner", q:["business-dispute-q0","business-dispute-q1","business-dispute-q2","business-dispute-q3","business-dispute-k0","business-dispute-k1"] },
      { key:"business-dispute-stoppage", name:"멈춰 선 작업장", topic:"성립하지 않는 쟁의와 판례의 변화", model:"workshop", q:["business-dispute-q4","business-dispute-q5","business-dispute-q6","business-dispute-q7","business-dispute-q8","business-dispute-q9","business-dispute-q10"] },
      { key:"business-dispute-gate", name:"굳게 닫힌 철문", topic:"직장폐쇄와 퇴거·침입", model:"gate", q:["business-dispute-q11","business-dispute-q12","business-dispute-q13"] }
    ]
  },
  keyQuestions: [
    {id:"business-dispute-k0",type:"mc",hard:true,prompt:"다음 중 옳은 설명은?",
      options:["서면 신고 의무를 지키지 않은 쟁의는 과태료와 별개로 업무방해죄도 당연히 성립한다","찬반투표를 위한 작업 중단은 업무방해죄가 성립한다","구조조정에 반대하는 목적의 쟁의는 업무방해죄가 성립한다","현재 판례는 쟁의행위를 구성요건에는 해당하지만 위법성이 조각된다고 본다"],correctIndex:2},
    {id:"business-dispute-k1",type:"short",hard:true,prompt:"쟁의에 대항한 적법한 직장폐쇄 뒤, 퇴거 요청에 불응하면 (    )죄, 침입하면 주거침입죄가 성립한다.",
      answer:"퇴거불응",accept:["퇴거불응죄","퇴거 불응","퇴거 불응죄"]}
  ],
  combat: {names:["구호를 외치는 깃발","멈춰 선 작업장","굳게 닫힌 철문"],bigName:"쟁의와 폐쇄의 대치",atk:"타격",alt:"참격",
    pages:[{name:"구호를 외치는 깃발",dice:[{type:"타격",min:2,max:5}],fx:[{on:"hit",give:"frag",n:1}],text:"[적중] 다음 막 무방비 1."},
      {name:"멈춰 선 작업장",dice:[{type:"방어",min:3,max:6},{type:"참격",min:2,max:4}],fx:[{on:"win",give:"prot",n:1,to:"self"}],text:"[합 승리] 다음 막 보호 1."},
      {name:"굳게 닫힌 철문",dice:[{type:"관통",min:2,max:5},{type:"회피",min:3,max:5}],fx:[{on:"use",give:"bind",n:1}],text:"[사용 시] 다음 막 속박 1."}],
    big:{name:"쟁의와 폐쇄의 대치",dice:[{type:"타격",min:7,max:11},{type:"관통",min:3,max:6}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."}},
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
  pool: [{k:"page",id:"ballot-pause",w:10},{k:"page",id:"mediation-filing",w:10},{k:"page",id:"closed-gate",w:6},{k:"key",id:"dispute-coat",w:4}],
});
