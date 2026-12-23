/* 손님 「업무방해죄의 위계와 위력」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"business-means", floorId:"criminal-law", concept:"업무방해죄의 위계와 위력", subject:"형법", weakness:2, archetype:"scholar", palette:"teal", accessory:"mirror", book:24,
    sourceNote:"형법 · 업무방해죄 요건 2(위계)·요건 3(위력) (12/01)",
    explanation:"위계는 상대를 속여 판단을 그르치게 하는 방법입니다. 우리나라 공무는 업무방해죄가 아니라 공무방해로 다루고, 외국 공무는 업무방해죄가 성립합니다. 삼성전자 톨게이트 성능평가 조작도 성립하고, 전자투표의 컴퓨터는 수단일 뿐이라 컴퓨터 등 장애업무방해죄로 바뀌지 않습니다. 대학 업무는 사립이면 업무방해, 국립이면 공무방해입니다. 그 조작이 없었더라도 자격이 충분했을 것이라는 이유로 성립이 부정되지는 않습니다. 다만 족집게 예상문제 적중처럼 속임이 아닌 경우, 자기 자신을 속이는 경우, 은행 직원이 추궁할 권한이 없는 사항을 속인 경우는 위계가 아닙니다. 위력은 상대의 자유의사를 제압할 만한 힘으로, 광고주에 대한 집단 항의나 업무가 불가능한 전화 테러는 성립하고, 해임·책임에 대한 압박이나 실질적 압박이 없는 상사의 심리적 부담은 성립하지 않으며, 압박의 강도와 피고인·피해자의 관계도 중요합니다.",
    questions:[
      { id:"business-means-q0", type:"mc", prompt:"위계로 업무를 방해한 경우, 다음 중 업무방해죄가 성립하는 것은?", options:["우리나라 공무원의 직무를 위계로 방해한 경우","외국 공무(미국 비자 발급 업무)를 위계로 방해한 경우","족집게 강사의 예상문제가 시험에 그대로 출제된 경우","은행 직원에게 분할 송금 사유를 속인 경우"], correctIndex:1 },
      { id:"business-means-q1", type:"ox", prompt:"판례: 미국 비자 발급(외국 공무)을 위해 허위 사실을 꾸며 보고한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"business-means-q2", type:"ox", prompt:"판례: 우리나라 공무를 위계로 방해한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"business-means-q3", type:"mc", prompt:"대학의 업무를 위계로 조작한 경우로 옳은 것은?", options:["사립대학은 업무방해, 국립대학은 공무방해","사립대학은 공무방해, 국립대학은 업무방해","사립·국립대학 모두 업무방해","사립·국립대학 모두 공무방해"], correctIndex:0 },
      { id:"business-means-q4", type:"ox", prompt:"판례: 논문에 공동저자를 끼워 넣는 조작으로 부교수 임용 심사를 속인 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"business-means-q5", type:"ox", prompt:"그러한 조작이 없었더라도 자격이 충분했다면, 위계에 의한 업무방해죄는 성립하지 않는다.", options:["O","X"], correctIndex:1 },
      { id:"business-means-q6", type:"ox", prompt:"판례: 산업기능요원으로 부정 편입한 경우 위계에 의한 공무집행방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"business-means-q7", type:"ox", prompt:"판례: 개인택시 면허 신청서를 조작한 경우 위계에 의한 공무집행방해죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"business-means-q8", type:"ox", prompt:"판례: 족집게 강사가 순수하게 예상문제를 적중시킨 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"business-means-q9", type:"ox", prompt:"자기 자신을 속이는 것은 불가능하므로 위계에 해당하지 않는다.", options:["O","X"], correctIndex:0 },
      { id:"business-means-q10", type:"ox", prompt:"판례: 은행 직원에게 자산 관리자나 분할 송금 사유 등을 속인 경우, 은행 직원은 이를 추궁할 권한이 없어도 위계로 인한 업무방해죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"business-means-q11", type:"ox", prompt:"판례: 특정 신문사의 광고주들에 대한 집단 항의로 광고를 중단하게 한 경우 위력에 의한 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"business-means-q12", type:"ox", prompt:"판례: 업무가 불가능할 정도의 전화 테러로 채무 이행을 종용한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"business-means-q13", type:"ox", prompt:"판례: 해임에 대한 압박과 욕설만 있었던 경우 위력에 의한 업무방해죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"business-means-q14", type:"ox", prompt:"광고주에 대한 집단 항의로 광고를 중단하게 한 사안에서, 신문사도 업무방해죄의 피해자가 된다.", options:["O","X"], correctIndex:1 },
      { id:"business-means-q15", type:"mc", prompt:"위력에 의한 업무방해를 판단할 때, 전체적으로 중요하게 보는 것은?", options:["압박의 강도와 피고인·피해자의 관계","피해자의 직업과 소득","피고인의 전과","업무의 영리성"], correctIndex:0 },
      { id:"business-means-q16", type:"ox", prompt:"판례: 삼성전자 톨게이트 성능평가를 조작한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"business-means-q17", type:"ox", prompt:"판례: 전자투표에 사용된 컴퓨터를 업무방해의 수단으로 쓴 경우, 위계에 의한 업무방해죄가 아니라 컴퓨터 등 장애업무방해죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"business-means-q18", type:"ox", prompt:"판례(2003도5004): 폐원 신고를 하게 한 경우 위력에 의한 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"business-means-q19", type:"ox", prompt:"판례(2010도9186): 휴원 기간을 연장한 경우 위력에 의한 업무방해죄가 성립한다.", options:["O","X"], correctIndex:1 }
    ],
    enemies:[
      { key:"business-means-impostor", name:"공무를 사칭한 위계", topic:"위계: 공무와 업무의 구분", leader:true, model:"ninja_brute", q:["business-means-q0","business-means-q1","business-means-q2","business-means-q3","business-means-q16","business-means-k0","business-means-k1"] },
      { key:"business-means-checkpoint", name:"구멍 난 심사대", topic:"위계: 속임과 심사", model:"checkpoint", q:["business-means-q4","business-means-q5","business-means-q6","business-means-q7","business-means-q8","business-means-q9","business-means-q10","business-means-q17"] },
      { key:"business-means-caller", name:"끊이지 않는 전화벨", topic:"위력에 의한 업무방해", model:"phone", q:["business-means-q11","business-means-q12","business-means-q13","business-means-q14","business-means-q15","business-means-q18","business-means-q19"] }
    ]
  },
  keyQuestions: [
    {id:"business-means-k0",type:"mc",hard:true,prompt:"다음 중 옳은 설명은?",
      options:["국립대학의 업무를 위계로 조작하면 업무방해죄가 성립한다","사립대학의 업무를 위계로 조작하면 공무방해가 성립한다","논문에 공동저자를 끼워 넣어 부교수 임용 심사를 속이면 업무방해죄가 성립한다","외국 공무를 위계로 방해해도 업무방해죄는 성립하지 않는다"],correctIndex:2},
    {id:"business-means-k1",type:"short",hard:true,prompt:"대학의 업무를 위계로 조작한 경우, 사립대학은 업무방해로, 국립대학은 (    )방해로 다룬다.",
      answer:"공무",accept:["공무방해","공무집행","공무집행방해","공무 방해"]}
  ],
  combat: {names:["공무를 사칭한 위계","구멍 난 심사","끊이지 않는 전화벨"],bigName:"압박과 속임의 합주",atk:"참격",alt:"타격",
    pages:[{name:"공무를 사칭한 위계",dice:[{type:"참격",min:2,max:5}],fx:[{on:"hit",give:"frag",n:1}],text:"[적중] 다음 막 무방비 1."},
      {name:"구멍 난 심사",dice:[{type:"방어",min:3,max:6},{type:"회피",min:2,max:4}],fx:[{on:"win",give:"prot",n:1,to:"self"}],text:"[합 승리] 다음 막 보호 1."},
      {name:"끊이지 않는 전화벨",dice:[{type:"타격",min:2,max:5},{type:"관통",min:2,max:4}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."}],
    big:{name:"압박과 속임의 합주",dice:[{type:"타격",min:7,max:11},{type:"참격",min:3,max:6}],fx:[{on:"hit",give:"bleed",n:2}],text:"[적중] 출혈 2."}},
  bodies: { "business-means-impostor":"human", "business-means-checkpoint":"puppet", "business-means-caller":"machine" },
  gifts: [
    { id:"deception-mask", guestId:"business-means", name:"위계의 가면", slot:"얼굴", art:"mask",
      text:"위계는 남을 속이는 일. 자기 자신을 속이는 것은 위계가 아니다.", eff:{ on:"lose", do:"para", k:1, to:"foe" } },
    { id:"review-gap-lens", guestId:"business-means", name:"심사대의 확대경", slot:"눈", art:"lens",
      text:"조작이 없었어도 자격이 충분했다는 이유로는 성립이 부정되지 않는다.", eff:{ on:"wrong", do:"calm", k:1 } },
    { id:"pressure-scale", guestId:"business-means", name:"압박의 저울", slot:"등", art:"scale",
      text:"위력은 압박의 강도, 피고인과 피해자의 관계까지 함께 잰다.", eff:{ on:"win", do:"feeble", k:1, to:"foe" } },
  ],
  pages: [
    /* 업무방해죄 위계·위력(12/01) 책에서 나오는 책장 */
    {id:"false-paperwork",name:"꾸며진 서류",cost:1,emotion:0,dice:[{type:"참격",min:3,max:6}],text:"[적중] 다음 막 허약 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"business-means",
      fx:[{on:"hit",give:"feeble",n:1}],flavor:"조작이 없었어도 자격이 충분했을 것이라는 말은 변명이 되지 못한다."},
    {id:"screening-gap",name:"구멍 난 심사",cost:1,emotion:0,dice:[{type:"방어",min:3,max:6}],text:"[합 승리] 다음 막 보호 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"business-means",
      fx:[{on:"win",give:"prot",n:1,to:"self"}],flavor:"추궁할 권한이 없는 자리에서는 속았다고 말할 수 없다."},
    {id:"pressure-intensity",name:"압박의 강도",cost:2,emotion:1,dice:[{type:"타격",min:3,max:6},{type:"타격",min:2,max:4}],text:"[적중] 출혈 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"business-means",
      fx:[{on:"hit",give:"bleed",n:1}],flavor:"위력은 얼마나 세게 눌렀는지, 누가 누구를 눌렀는지로 가려진다."},
    /* 위계와 위력의 장서복 전용(2026-12-03): 그 장서복을 입은 사서만 쓴다. 뒤돌아 웅크려 등의 거울로 막는 모션(js/stage/moves.js) */
    {id:"mirror-turn",name:"등 뒤의 거울",cost:1,emotion:0,dice:[{type:"방어",min:4,max:7}],text:"[합 승리] 다음 막 보호 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"business-means",exclusiveKey:"deception-coat",
      fx:[{on:"win",give:"prot",n:1,to:"self"}],flavor:"속임수는 비춰 보면 제 얼굴을 드러낸다. 등을 돌린 건 피한 게 아니라 비춘 것이다."},
  ],
  keyPages: [
    {id:"deception-coat",name:"위계와 위력의 장서복",text:"속임과 압박을 가려낸다. 「등 뒤의 거울」을 쓴 막엔 공격 주사위 +2. 합에서 지면 다음 막 힘 1.",perk:"none",stats:{hp:75,st:30,speed:[3,6]},passive:{exclusiveAdd:2,page:"mirror-turn",loseStr:1},coat:10,exclusivePage:"mirror-turn",look:{outfit:"Deception",hand:"knife",top:"Rogue",cloth:"#3a9a96",body:"#2a6a68",hide:["hat"],props:[{name:"mirror",bone:"back",scale:0.45,pos:[0.28,0.42,-0.22]}]}},
  ],
  pool: [{k:"page",id:"false-paperwork",w:10},{k:"page",id:"screening-gap",w:10},{k:"page",id:"pressure-intensity",w:6},{k:"page",id:"mirror-turn",w:6},{k:"key",id:"deception-coat",w:4}],
});
