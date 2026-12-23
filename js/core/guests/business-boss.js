/* 손님 「업무방해죄의 대서고」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  /* 보스(2026-12-02 큐 양): 업무방해죄 파트 손님들의 책(책장·장서복)을 모두 모으면 책이 합쳐져 열린다. 전 범위를 변형해서 묻는다. 보스 책에서는 전설(L) 1장 + 준수한 등급 책장만(장서복 없음)
     boss.parts = 하위 손님 id. 기프트는 하위 손님 기프트가 각자 원래 확률로 나온다(api.js battleSettle). 책에서는 전설(L) 책장·장서복만 나온다 */
  guest: {
    id:"business-boss", floorId:"criminal-law", concept:"업무방해죄의 대서고", subject:"형법", weakness:2, archetype:"mage", palette:"amber", accessory:"orb", book:25,
    boss:{ parts:["business-value","business-means","business-dispute"], title:"업무방해죄" },
    sourceNote:"형법 · 업무방해죄 요건 1~4 총정리 (보스)",
    explanation:"업무는 보호가치가 있어야 하고(형사법을 어긴 업무는 보호받지 못함, 계약 만료·고용된 의료인은 보호), 위력으로 공무를 방해해도 업무방해죄는 아닙니다. 위계는 상대를 속여 판단을 그르치게 하는 것으로, 우리 공무·국립대학은 공무방해, 외국 공무·사립대학은 업무방해입니다. 위력은 압박의 강도와 관계로 판단합니다. 쟁의행위는 목적·절차를 어기면(구조조정 반대, 찬반투표·조정신청 없음) 업무방해죄가 성립하고, 찬반투표를 위한 작업 중단과 서면 신고 위반(과태료)은 성립하지 않습니다. 적법한 직장폐쇄 뒤 퇴거 불응은 퇴거불응죄, 침입은 주거침입죄입니다.",
    questions:[
      { id:"business-boss-q0", type:"mc", prompt:"다음 중 업무방해죄의 ‘업무’로 보호받지 못하는 것은?", options:["대여 계약이 만료된 자영업","공유수면 허가는 없지만 선착장 점유가 허가된 자영업","성매매 알선 업무","의료자격 없는 자에게 고용된 의료인의 의료행위"], correctIndex:2 },
      { id:"business-boss-q1", type:"ox", prompt:"자격 없는 자의 공인중개 업무는 보호가치가 없어, 이를 방해해도 업무방해죄가 성립하지 않는다.", options:["O","X"], correctIndex:0 },
      { id:"business-boss-q2", type:"mc", prompt:"의료자격 없는 甲 본인의 의료행위와, 甲에게 고용된 의사 乙의 의료행위를 각각 방해했다. 업무방해죄가 성립하는 쪽은?", options:["甲의 의료행위만","乙의 의료행위만","甲과 乙 모두","둘 다 성립하지 않음"], correctIndex:1 },
      { id:"business-boss-q3", type:"short", prompt:"직무 집행이 정지된 자의 직무는 (    )가 없어, 방해해도 업무방해죄가 성립하지 않는다.", answer:"보호가치", accept:["보호 가치"] },
      { id:"business-boss-q4", type:"ox", prompt:"공유수면 사용 허가를 받지 못했다면, 선착장 점유가 허가된 자영업을 방해해도 업무방해죄는 성립하지 않는다.", options:["O","X"], correctIndex:1 },
      { id:"business-boss-q5", type:"mc", prompt:"업무방해죄와 공무에 관한 설명으로 옳은 것은?", options:["위력으로 공무를 방해하면 판례상 업무방해죄가 성립한다","위력으로 공무를 방해해도 판례는 업무방해죄를 인정하지 않는다","우리나라 공무를 위계로 방해하면 업무방해죄가 성립한다","공무는 언제나 업무방해죄의 업무에 포함된다"], correctIndex:1 },
      { id:"business-boss-q6", type:"ox", prompt:"판례: 대여 계약이 끝난 뒤에도 영업을 계속하던 자영업을 방해한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"business-boss-q7", type:"ox", prompt:"업무의 기초가 된 계약이 적법하지 않다면, 형사법을 어기지 않은 업무라도 업무방해죄의 업무가 될 수 없다.", options:["O","X"], correctIndex:1 },
      { id:"business-boss-q8", type:"mc", prompt:"다음 중 위계에 의한 업무방해죄가 성립하지 않는 것은?", options:["미국 비자 발급(외국 공무)을 위해 허위 사실을 꾸며 보고한 경우","삼성전자 톨게이트 성능평가를 조작한 경우","족집게 강사가 순수하게 예상문제를 적중시킨 경우","논문에 공동저자를 끼워 넣어 부교수 임용 심사를 속인 경우"], correctIndex:2 },
      { id:"business-boss-q9", type:"ox", prompt:"대학 업무를 위계로 조작한 경우, 국립대학이라면 업무방해죄가 아니라 공무방해로 다룬다.", options:["O","X"], correctIndex:0 },
      { id:"business-boss-q10", type:"short", prompt:"위계는 상대를 (    ) 판단을 그르치게 하는 방법이다.", answer:"속여", accept:["속여서"] },
      { id:"business-boss-q11", type:"ox", prompt:"해임에 대한 압박과 욕설만 있었던 경우에는 위력에 의한 업무방해죄가 성립하지 않는다.", options:["O","X"], correctIndex:0 },
      { id:"business-boss-q12", type:"mc", prompt:"다음 중 위력에 의한 업무방해죄가 성립하는 것은?", options:["해임 압박과 욕설만 있었던 경우","업무가 불가능할 정도의 전화 테러로 채무 이행을 종용한 경우","휴원 기간을 연장한 경우(2010도9186)","실질적 압박이 없는 상사의 심리적 부담"], correctIndex:1 },
      { id:"business-boss-q13", type:"short", prompt:"전자투표에 쓰인 컴퓨터는 업무방해의 (    )일 뿐이므로, 컴퓨터 등 장애업무방해죄로 바뀌지 않는다.", answer:"수단", accept:["수단일뿐"] },
      { id:"business-boss-q14", type:"ox", prompt:"그러한 조작이 없었더라도 자격이 충분했다는 사정만으로는 위계에 의한 업무방해죄의 성립이 부정되지 않는다.", options:["O","X"], correctIndex:0 },
      { id:"business-boss-q15", type:"ox", prompt:"위력에 의한 업무방해를 판단할 때 피고인과 피해자의 관계는 고려하지 않고 압박의 강도만 본다.", options:["O","X"], correctIndex:1 },
      { id:"business-boss-q16", type:"mc", prompt:"다음 중 업무방해죄가 성립하지 않는 쟁의행위는?", options:["구조조정에 반대하는 목적의 쟁의","찬반투표를 거치지 않은 쟁의","서면 신고 의무를 지키지 않은 쟁의","노동쟁의 조정신청 없이 한 쟁의"], correctIndex:2 },
      { id:"business-boss-q17", type:"ox", prompt:"구조조정에 반대하는 목적의 쟁의는 업무방해죄가 성립하지 않는다.", options:["O","X"], correctIndex:1 },
      { id:"business-boss-q18", type:"ox", prompt:"판례: 찬반투표를 하려고 작업을 잠시 멈춘 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"business-boss-q19", type:"short", prompt:"서면 신고 의무를 지키지 않은 쟁의는 업무방해죄가 아니라 (    )로 따로 제재한다.", answer:"과태료", accept:["과태료처분"] },
      { id:"business-boss-q20", type:"mc", prompt:"과거 판례가 쟁의행위를 무죄로 본 이유는?", options:["업무방해죄의 구성요건에 해당하지 않아서","위력에 해당하지만 위법성이 조각되어서","책임이 조각되어서","처벌 규정이 없어서"], correctIndex:1 },
      { id:"business-boss-q21", type:"ox", prompt:"현재 판례는 무죄가 되는 쟁의행위를 ‘구성요건에는 해당하지만 위법성이 조각되는 것’으로 본다.", options:["O","X"], correctIndex:1 },
      { id:"business-boss-q22", type:"mc", prompt:"쟁의에 대항한 적법한 직장폐쇄 뒤의 행위와 성립하는 죄를 바르게 이은 것은?", options:["퇴거 요청에 불응 — 퇴거불응죄","사업장에 침입 — 퇴거불응죄","퇴거 요청에 불응 — 주거침입죄","사업장에 침입 — 업무방해죄"], correctIndex:0 },
      { id:"business-boss-q23", type:"ox", prompt:"적법한 직장폐쇄 뒤 사업장에 침입한 경우에는 퇴거불응죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"business-boss-q24", type:"mc", prompt:"다음 중 옳은 설명은?", options:["위력으로 공무를 방해하면 판례상 업무방해죄가 성립한다","서면 신고를 하지 않은 쟁의는 업무방해죄가 성립한다","적법한 직장폐쇄 뒤 사업장에 침입하면 주거침입죄가 성립한다","은행 직원이 추궁할 권한이 없어도 송금 사유를 속이면 위계가 된다"], correctIndex:2 }
    ],
    enemies:[
      { key:"business-boss-crown", name:"보호가치의 군주", topic:"업무의 보호가치와 공무", leader:true, model:"dragon", q:["business-boss-q0","business-boss-q1","business-boss-q2","business-boss-q3","business-boss-q4","business-boss-q5","business-boss-q6","business-boss-q7","business-boss-k0","business-boss-k1"] },
      { key:"business-boss-twin", name:"위계와 위력의 쌍두", topic:"위계와 위력", model:"wyvern", q:["business-boss-q8","business-boss-q9","business-boss-q10","business-boss-q11","business-boss-q12","business-boss-q13","business-boss-q14","business-boss-q15","business-boss-q24"] },
      { key:"business-boss-gate", name:"쟁의의 철문", topic:"쟁의행위와 직장폐쇄", model:"gate_boss", q:["business-boss-q16","business-boss-q17","business-boss-q18","business-boss-q19","business-boss-q20","business-boss-q21","business-boss-q22","business-boss-q23"] }
    ]
  },
  keyQuestions: [
    {id:"business-boss-k0",type:"mc",hard:true,prompt:"업무방해죄가 성립하는 것끼리 묶은 것은? ① 대여 계약이 만료된 자영업을 방해 ② 우리나라 공무를 위계로 방해 ③ 구조조정에 반대하는 목적의 쟁의 ④ 찬반투표를 위한 작업 중단",
      options:["①③","①②","②④","③④"],correctIndex:0},
    {id:"business-boss-k1",type:"short",hard:true,prompt:"업무방해죄의 ‘업무’로 보호받으려면 (    )가 있어야 하며, 성매매 알선처럼 형사법을 어긴 업무에는 이것이 없다.",
      answer:"보호가치",accept:["보호 가치"]}
  ],
  combat: {names:["보호가치의 군주","위계와 위력의 쌍두","쟁의의 철문"],bigName:"업무방해죄의 대심판",atk:"관통",alt:"타격",
    pages:[{name:"보호가치를 묻는 왕관",dice:[{type:"참격",min:2,max:5}],fx:[{on:"hit",give:"frag",n:1}],text:"[적중] 다음 막 무방비 1."},
      {name:"속임과 압박의 두 얼굴",dice:[{type:"방어",min:3,max:6},{type:"타격",min:2,max:5}],fx:[{on:"win",give:"prot",n:1,to:"self"}],text:"[합 승리] 다음 막 보호 1."},
      {name:"닫힌 철문의 파수",dice:[{type:"관통",min:2,max:5},{type:"회피",min:3,max:5}],fx:[{on:"use",give:"bind",n:1}],text:"[사용 시] 다음 막 속박 1."}],
    big:{name:"업무방해죄의 대심판",dice:[{type:"타격",min:7,max:11},{type:"참격",min:3,max:6}],fx:[{on:"hit",give:"bleed",n:2}],text:"[적중] 출혈 2."}},
  bodies: { "business-boss-crown":"human", "business-boss-twin":"human", "business-boss-gate":"machine" },
  pages: [
    /* 업무방해죄 보스 책에서 나오는 책장 (2026-12-02 큐 양): 전설(L)은 단 1장, 나머지는 준수한 등급. 전설은 필살기가 아니라 "낮은 비용으로 2빛급 효과"로 설계 */
    {id:"three-seals",name:"세 갈래의 봉인",cost:1,emotion:3,dice:[{type:"참격",min:2,max:4},{type:"방어",min:2,max:5},{type:"회피",min:2,max:4}],text:"[합 승리] 다음 막 보호 1.",rarity:"L",floorId:"criminal-law",subject:"형법",sourceGuest:"business-boss",
      fx:[{on:"win",give:"prot",n:1,to:"self"}],flavor:"보호받지 못할 업무, 속임과 압박, 선을 넘은 쟁의. 세 봉인이 한 장에 닫힌다."},
    {id:"protected-work",name:"보호받는 업무",cost:2,emotion:2,dice:[{type:"방어",min:3,max:6},{type:"타격",min:3,max:5}],text:"[합 승리] 다음 막 보호 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"business-boss",
      fx:[{on:"win",give:"prot",n:1,to:"self"}],flavor:"계약이 만료되어도, 형사법을 어기지 않은 업무라면 지켜 준다."},
    {id:"deceit-and-pressure",name:"속임과 압박의 이중주",cost:2,emotion:2,dice:[{type:"참격",min:3,max:6},{type:"관통",min:2,max:5}],text:"[적중] 다음 막 허약 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"business-boss",
      fx:[{on:"hit",give:"feeble",n:1}],flavor:"속여서 판단을 그르치는 것과 눌러서 자유를 제압하는 것, 두 줄은 다르다."},
    {id:"justified-threshold",name:"정당성의 문턱",cost:1,emotion:0,dice:[{type:"타격",min:3,max:6}],text:"[적중] 다음 막 무방비 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"business-boss",
      fx:[{on:"hit",give:"frag",n:1}],flavor:"목적과 절차, 문턱 하나만 넘어도 쟁의는 죄가 된다."},
  ],
  pool: [{k:"page",id:"three-seals",w:4},{k:"page",id:"protected-work",w:10},{k:"page",id:"deceit-and-pressure",w:10},{k:"page",id:"justified-threshold",w:8}],
});
