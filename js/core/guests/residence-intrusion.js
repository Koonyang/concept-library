/* 손님 「주거침입죄와 퇴거불응죄」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"residence-intrusion", floorId:"criminal-law", concept:"주거침입죄와 퇴거불응죄", subject:"형법", weakness:2, archetype:"scholar", palette:"bone", accessory:"cage", book:15,
    sourceNote:"형법 · 주거침입죄와 퇴거불응죄 (12/05)",
    explanation:"주거침입죄의 보호법익은 주거권이 아니라 주거의 사실상 평온이라, 집주인도 세입자의 집에 들어가면 주거침입죄가 됩니다. 정원·마당·건물 복도·엘리베이터 같은 위요지도 주거 구역입니다. 출입 목적을 속인 경우(도청장치 설치 위장 손님), 무인 편의점 절도 목적 출입, 계약이 해제된 건물에 매도인이 들어간 경우는 평온이 깨지지 않았거나 보호받을 평온이 사라져 성립하지 않습니다. 착각한 승낙은 누구에게 떨어졌는지가 갈래입니다: 남편인 줄 알고 연 화장실 문은 낯선 남자에게 한 승낙이 아니라 성립하고, 원래 드나들 수 있는 식당에 목적만 숨기고 들어간 사람은 출입을 막지 않았으니 본인에게 한 승낙이라 성립하지 않습니다. 실행의 착수는 문고리를 잡아당기거나 창문을 여는 때(몸이 들어갈 필요 없음, 초인종 확인은 아님)이고, 신체 일부만 들어가도 기수입니다. 퇴거불응죄는 적법하게 또는 과실로 들어간 사람에게만 성립해 주거침입죄와 동시에 성립할 수 없고, 모텔의 퇴거 불응은 성립하지만 일반적인 주거 점유 계약은 아닙니다. 두 죄 모두 미수범을 처벌합니다.",
    questions:[
      { id:"residence-intrusion-q0", type:"mc", prompt:"집주인이 세입자가 사는 집에 함부로 들어가도 주거침입죄가 성립하는 이유는?", options:["보호법익이 주거의 사실상 평온이기 때문","보호법익이 주거권이기 때문","퇴거불응죄와 동시에 성립하기 때문","위요지가 주거 구역이기 때문"], correctIndex:0,
        alt:[ { prompt:"주거침입죄의 보호법익으로 옳은 것은?", options:["주거의 사실상 평온","주거권","소유권","계약상 점유권"], correctIndex:0 } ] },
      { id:"residence-intrusion-q1", type:"ox", prompt:"정원·마당·건물 복도·엘리베이터 같은 위요지도 주거침입죄의 주거 구역으로 본다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"건물 복도나 엘리베이터는 집 안이 아니므로 주거침입죄의 주거 구역이 아니다.", correctIndex:1 } ] },
      { id:"residence-intrusion-q2", type:"ox", prompt:"판례: 도청장치를 설치하려고 손님인 척 출입 목적을 속이고 들어간 경우 주거침입죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"residence-intrusion-q3", type:"ox", prompt:"판례: 무인 편의점에 절도 목적으로 들어간 경우 주거침입죄가 성립한다(절도죄는 별론).", options:["O","X"], correctIndex:1 },
      { id:"residence-intrusion-q4", type:"ox", prompt:"판례: 매수인이 계약을 해제한 뒤 잠가 둔 건물에 매도인이 들어간 경우 주거침입죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"residence-intrusion-q5", type:"mc", prompt:"주거침입죄의 실행의 착수가 인정되는 때는?", options:["신체 일부가 집 안으로 들어간 때","문고리를 잡아당기거나 창문을 연 때","초인종을 눌러 사람이 있는지 확인한 때","퇴거 요구를 받은 때"], correctIndex:1,
        alt:[ { prompt:"주거침입죄가 기수에 이르는 때는?", correctIndex:0 } ] },
      { id:"residence-intrusion-q6", type:"ox", prompt:"주거침입죄의 실행의 착수에는 몸이 들어가는 구성요건 일부의 실현까지 필요하지 않다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"주거침입죄의 실행의 착수가 인정되려면 몸의 일부라도 집 안에 들어가야 한다.", correctIndex:1 } ] },
      { id:"residence-intrusion-q7", type:"ox", prompt:"판례: 문 손잡이를 당겨 본 경우 주거침입죄의 실행의 착수가 인정된다.", options:["O","X"], correctIndex:0 },
      { id:"residence-intrusion-q8", type:"ox", prompt:"판례: 초인종을 눌러 사람이 있는지 확인한 경우 주거침입죄의 실행의 착수가 인정된다.", options:["O","X"], correctIndex:1 },
      { id:"residence-intrusion-q9", type:"short", prompt:"주거침입죄는 신체의 (    )만 주거 안으로 들어가도 기수가 된다.", answer:"일부", accept:["일부분","신체일부"] },
      { id:"residence-intrusion-q10", type:"ox", prompt:"판례: 평소 출입이 허용되던 곳이라도 거주자·관리인이 명시적으로 반대하는데 들어간 경우 주거침입죄가 인정된다.", options:["O","X"], correctIndex:0 },
      { id:"residence-intrusion-q11", type:"ox", prompt:"주거침입죄와 퇴거불응죄는 동시에 성립할 수 있다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"주거침입죄와 퇴거불응죄는 동시에 성립할 수 없다.", correctIndex:0 } ] },
      { id:"residence-intrusion-q12", type:"mc", prompt:"퇴거불응죄가 성립할 수 있는 사람은?", options:["처음부터 거주자 의사에 반해 들어간 사람","적법하게 또는 과실로 들어간 사람","문고리만 당겨 본 사람","초인종만 누른 사람"], correctIndex:1 },
      { id:"residence-intrusion-q13", type:"ox", prompt:"판례: 모텔 투숙객이 퇴거 요구에 불응한 경우 퇴거불응죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"residence-intrusion-q14", type:"ox", prompt:"판례: 일반적인 주거 점유 계약에서 퇴거 요구에 불응한 경우 퇴거불응죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"residence-intrusion-q15", type:"ox", prompt:"주거침입죄와 퇴거불응죄는 미수범을 처벌한다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"퇴거불응죄는 미수범을 처벌하지 않는다.", correctIndex:1 } ] },
      { id:"residence-intrusion-q16", type:"ox", prompt:"판례: 공동거주자 중 한 사람이 출입을 막자 다른 공동거주자가 강제로 들어간 경우 주거침입죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"residence-intrusion-q17", type:"ox", prompt:"판례: 출입을 막힌 공동거주자와 함께 강제로 들어간 동행인에게는 주거침입죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"residence-intrusion-q18", type:"ox", prompt:"판례: 일반 타워크레인에 올라가 점거한 경우 주거침입죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"residence-intrusion-q19", type:"ox", prompt:"판례: 공중화장실에서 피해자가 남편인 줄 착각하고 문을 열어 주자 낯선 남자가 들어간 경우 주거침입죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"residence-intrusion-q20", type:"mc", prompt:"공중화장실 사건(남편인 줄 알고 문을 열어 줌)은 유죄, 도청장치를 설치하려고 식당에 들어간 사건은 무죄가 된 이유는?", options:["승낙이 누구에게 떨어졌는지(기망 대상)가 달라서","실행의 착수가 있었는지가 달라서","위요지인지가 달라서","퇴거 요구가 있었는지가 달라서"], correctIndex:0,
        alt:[ { type:"ox", prompt:"원래 일반인이 드나드는 식당에 도청 목적을 숨기고 들어간 경우, 주인이 목적을 몰랐어도 출입을 막지 않았으므로 승낙은 그 사람 본인에게 떨어진 것으로 본다.", options:["O","X"], correctIndex:0 } ] }
    ],
    enemies:[
      { key:"residence-intrusion-guest", name:"평온을 깨는 불청객", topic:"보호법익: 주거의 평온", leader:true, model:"yeti", q:["residence-intrusion-q0","residence-intrusion-q1","residence-intrusion-q2","residence-intrusion-q3","residence-intrusion-q4","residence-intrusion-q18","residence-intrusion-q19","residence-intrusion-k0","residence-intrusion-k1"] },
      { key:"residence-intrusion-knob", name:"문고리를 당기는 손", topic:"실행의 착수와 기수", model:"imp", q:["residence-intrusion-q5","residence-intrusion-q6","residence-intrusion-q7","residence-intrusion-q8","residence-intrusion-q9","residence-intrusion-q10","residence-intrusion-q20"] },
      { key:"residence-intrusion-lodger", name:"버티는 투숙객", topic:"퇴거불응죄와 공동거주자", model:"mushroom_king", q:["residence-intrusion-q11","residence-intrusion-q12","residence-intrusion-q13","residence-intrusion-q14","residence-intrusion-q15","residence-intrusion-q16","residence-intrusion-q17"] }
    ]
  },
  keyQuestions: [
    {id:"residence-intrusion-k0",type:"mc",hard:true,prompt:"다음 중 판례상 주거(건조물)침입죄가 성립하는 것은?",
      options:["도청장치를 설치하려고 손님인 척 들어간 경우","무인 편의점에 절도 목적으로 들어간 경우","매우 거대한 골리앗 크레인에 올라가 점거·농성한 경우","계약이 해제된 뒤 매수인이 잠가 둔 건물에 매도인이 들어간 경우"],correctIndex:2},
    {id:"residence-intrusion-k1",type:"short",hard:true,prompt:"주거침입죄의 보호법익은 주거권이 아니라 주거의 사실상 (    )이다.",answer:"평온",accept:["평온함"]}
  ],
  combat: {names:["평온을 깨는 불청객","문고리를 당기는 손","버티는 투숙객"],bigName:"평온을 무너뜨린 침입",atk:"관통",alt:"타격",
    pages:[{name:"평온을 깨는 불청객",dice:[{type:"관통",min:2,max:5}],fx:[{on:"hit",give:"frag",n:1}],text:"[적중] 다음 막 무방비 1."},
      {name:"문고리를 당기는 손",dice:[{type:"관통",min:2,max:4},{type:"회피",min:3,max:5}],fx:[{on:"use",give:"haste",n:1,to:"self"}],text:"[사용 시] 다음 막 신속 1."},
      {name:"버티는 투숙객",dice:[{type:"방어",min:3,max:6},{type:"타격",min:2,max:4}],fx:[{on:"win",give:"prot",n:1,to:"self"}],text:"[합 승리] 다음 막 보호 1."}],
    big:{name:"평온을 무너뜨린 침입",dice:[{type:"관통",min:7,max:11},{type:"타격",min:3,max:6}],fx:[{on:"hit",give:"bleed",n:2}],text:"[적중] 출혈 2."}},
  bodies: { "residence-intrusion-guest":"human", "residence-intrusion-knob":"machine", "residence-intrusion-lodger":"puppet" },
  gifts: [
    { id:"door-knob-charm", guestId:"residence-intrusion", name:"착수의 문고리", slot:"손", art:"knob",
      text:"문고리를 당기는 순간 착수, 몸의 일부만 들어가도 기수.", eff:{ on:"hit", do:"haste", k:1 } },
    { id:"courtyard-lantern", guestId:"residence-intrusion", name:"위요지의 등불", slot:"등", art:"lantern",
      text:"정원·마당·복도·엘리베이터도 주거의 평온이 미치는 곳.", eff:{ on:"low", do:"light", k:1 } },
    { id:"checkout-key", guestId:"residence-intrusion", name:"퇴실 시각의 열쇠", slot:"목", art:"key",
      text:"적법하게 들어온 자가 나가지 않을 때 비로소 퇴거불응.", eff:{ on:"kill", do:"draw", k:1 } },
  ],
  pages: [
    /* 주거침입죄와 퇴거불응죄(12/05) 책에서 나오는 책장 */
    {id:"door-knob-attempt",name:"문고리의 착수",cost:1,emotion:0,dice:[{type:"관통",min:3,max:5}],text:"[적중] 다음 막 마비 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"residence-intrusion",
      fx:[{on:"hit",give:"para",n:1}],flavor:"몸이 들어가지 않아도, 문고리를 당긴 손에서 이미 시작된다."},
    {id:"refusing-to-leave",name:"나가지 않는 발",cost:1,emotion:0,dice:[{type:"방어",min:4,max:7}],text:"[반격] 대상을 정하지 않는다. 나를 일방 공격하는 상대에게만 맞선다.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"residence-intrusion",
      counter:true,flavor:"들어올 땐 허락받았다. 죄가 되는 건 나가라는 말 뒤에도 버티는 발이다."},
    {id:"peace-of-dwelling",name:"주거의 평온",cost:2,emotion:2,dice:[{type:"방어",min:3,max:6},{type:"타격",min:3,max:5}],text:"[합 승리] 다음 막 힘 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"residence-intrusion",
      fx:[{on:"win",give:"str",n:1,to:"self"}],flavor:"지키는 것은 권리가 아니라 평온이다. 집주인의 발걸음도 막아선다."},
  ],
  keyPages: [
    {id:"dwelling-coat",name:"주거의 평온의 장서복",text:"들어오는 발과 버티는 발을 가려낸다. 방어·반격 주사위 +2. 방어로 합에서 이기면 다음 막 힘 1.",perk:"none",stats:{hp:92,st:34,speed:[2,4]},passive:{guardAdd:2,guardWinStr:1},coat:12,look:{outfit:"Dwelling",hand:"lantern",top:"Knight",cloth:"#c9b48a",body:"#6a5a3e",hide:["cape"],props:[{name:"cage",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  ],
  pool: [{k:"page",id:"door-knob-attempt",w:10},{k:"page",id:"refusing-to-leave",w:10},{k:"page",id:"peace-of-dwelling",w:6},{k:"key",id:"dwelling-coat",w:4}],
});
