/* 손님 「절도죄의 대서고」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"theft-boss", floorId:"criminal-law", concept:"절도죄의 대서고", subject:"형법", weakness:2, archetype:"beast", palette:"bone", accessory:"hourglass", book:30,
    boss:{ parts:["property-theft","theft-intent","aggravated-theft"], title:"절도죄" },
    sourceNote:"형법 · 절도죄 1~3 총정리 (보스)",
    explanation:"재물과 재산상 이익을 모두 객체로 하는 것은 강도·사기·공갈이고, 배임으로 얻은 이익은 장물죄의 본범이 될 수 없습니다. 강취한 현금카드로 뽑은 현금은 따로 절도입니다. 신뢰로 처분을 맡은 하위자가 빼돌리면 횡령, 예금통장은 쓰고 돌려놓아도 절도입니다. 친족상도례는 사위와 장인에게 적용되고 행위 시가 기준입니다. 불법영득의사가 있어야 절도라, 증거를 없애려고 가져간 것은 아니고 휴대전화를 쓰고 화분 밑에 둔 것은 해당합니다. 착용해 보겠다며 받은 금목걸이를 걸고 달아나면 절도, 두고 내린 물건은 점유이탈물입니다. 물색하면 착수, 들어 올리면 기수이며 야간주거침입절도는 문고리를 돌릴 때 착수합니다. 명의신탁 수탁자가 신탁자의 물건을 가져가면 절도입니다. 야간주거침입절도는 야간에 절취의 의사로 침입해야 하고, 주간에 침입해 밤에 훔치면 해당하지 않습니다. 방충망 분리는 손괴가 아니고 드라이버는 흉기가 아니며, 공범이 가까이서 대기하면 합동절도입니다. 상습절도는 1.5배까지 가중하고, 상습절도를 위한 주거침입은 따로 처벌합니다.",
    enemyHpMul:0.8,   /* 합동 기믹 + 세 파트 문제 수로 길어져 적 체력을 낮춤 (2026-12-11 시뮬) */
    gimmick:{ joint:{ add:1 } },   /* 세 파트 중 합동만(밤 막까지 겹치면 너무 무거움, 2026-12-11 시뮬) */
    questions:[
      { id:"theft-boss-q0", type:"mc", prompt:"재물과 재산상 이익을 모두 객체로 하는 범죄는?", options:["절도죄","횡령죄","공갈죄","배임죄"], correctIndex:2 },
      { id:"theft-boss-q1", type:"ox", prompt:"배임죄로 얻은 이익은 장물죄의 본범이 될 수 없다.", options:["O","X"], correctIndex:0 },
      { id:"theft-boss-q2", type:"ox", prompt:"판례: 강도로 빼앗은 현금카드로 현금을 인출하면, 인출한 현금에 대해 절도죄가 따로 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"theft-boss-q3", type:"short", prompt:"상하 관계에서 신뢰로 처분을 위임받은 하위자가 물건을 빼돌리면 절도가 아니라 (    )죄다.", answer:"횡령", accept:["횡령죄"] },
      { id:"theft-boss-q4", type:"ox", prompt:"판례: 남의 예금통장을 몰래 쓰고 제자리에 돌려놓았다면 사용절도라 절도죄가 성립하지 않는다.", options:["O","X"], correctIndex:1 },
      { id:"theft-boss-q5", type:"mc", prompt:"친족상도례가 적용되는 경우는?", options:["사실혼 배우자의 물건을 훔친 경우","사돈의 물건을 훔친 경우","사위가 장인의 물건을 훔친 경우","친족의 통장에서 현금을 이체한 경우"], correctIndex:2 },
      { id:"theft-boss-q6", type:"ox", prompt:"훔친 뒤에 이혼했다면 친족상도례는 적용되지 않는다.", options:["O","X"], correctIndex:1 },
      { id:"theft-boss-q7", type:"ox", prompt:"상속이 이루어졌어도 상속인에게 사실상 지배가 넘어가기 전이라면, 그 물건을 가져가도 상속인의 점유를 침해한 절도가 아니다.", options:["O","X"], correctIndex:0 },
      { id:"theft-boss-q8", type:"ox", prompt:"판례: 살해 증거를 없애려고 피해자의 물건을 가져간 경우 불법영득의사가 인정된다.", options:["O","X"], correctIndex:1 },
      { id:"theft-boss-q9", type:"mc", prompt:"불법영득의사가 인정되는 경우는?", options:["항의 표시로 비자금 서류를 가져감","부족한 총기를 채우려 다른 총기를 가져감","남의 휴대전화를 쓰고 알리지 않은 채 정문 화분 밑에 둠","사격장에서 총기를 지닌 채 이탈함"], correctIndex:2 },
      { id:"theft-boss-q10", type:"ox", prompt:"판례: 금은방에서 착용해 보겠다며 건네받은 금목걸이를 건 채 달아나면 사기죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"theft-boss-q11", type:"ox", prompt:"승객이 지하철에 두고 내린 물건은, 운전자가 실제로 발견해 지배하기 전이라면 점유이탈물로 본다.", options:["O","X"], correctIndex:0 },
      { id:"theft-boss-q12", type:"short", prompt:"절도죄는 물색하면 착수, 물건을 (    ) 때 기수다.", answer:"들어 올릴", accept:["들어올릴","들어 올린","들어올린"] },
      { id:"theft-boss-q13", type:"mc", prompt:"실행의 착수 시기를 바르게 이은 것은?", options:["일반 절도 — 물건을 들어 올릴 때","야간주거침입절도 — 문고리를 돌릴 때","주간에 문을 부수고 침입한 절도 — 문을 부술 때","소매치기 — 피해자 곁을 스칠 때"], correctIndex:1 },
      { id:"theft-boss-q14", type:"ox", prompt:"판례: 남이 캐낸 입목의 운반만 도운 사람은 절도죄의 공범이 아니다.", options:["O","X"], correctIndex:0 },
      { id:"theft-boss-q15", type:"ox", prompt:"판례: 이름만 빌려준 수탁자가 신탁자의 차를 몰래 가져가도, 대외적으로는 자기 소유이므로 절도죄가 아니다.", options:["O","X"], correctIndex:1 },
      { id:"theft-boss-q16", type:"ox", prompt:"판례: 낮에 들어가 숨어 있다가 밤이 된 뒤 훔쳐 나온 경우 야간주거침입절도죄가 아니다.", options:["O","X"], correctIndex:0 },
      { id:"theft-boss-q17", type:"mc", prompt:"야간에 침입해 훔친 것이 야간주거침입절도가 되려면 필요한 것은?", options:["침입할 때 절취의 의사","훔칠 때 흉기 휴대","2인 이상의 합동","상습성"], correctIndex:0 },
      { id:"theft-boss-q18", type:"ox", prompt:"판례: 창문과 방충망을 창틀에서 떼어 낸 것은 손괴가 아니다.", options:["O","X"], correctIndex:0 },
      { id:"theft-boss-q19", type:"ox", prompt:"드라이버 같은 위험한 물건을 들고 훔쳤다면 흉기 휴대 특수절도다.", options:["O","X"], correctIndex:1 },
      { id:"theft-boss-q20", type:"short", prompt:"공범이 가까운 곳에서 대기한 절도는 (    )절도로서 특수절도가 된다.", answer:"합동", accept:["합동 절도","합동절도"] },
      { id:"theft-boss-q21", type:"ox", prompt:"상습절도는 형을 1.5배까지 가중하고, 상습절도를 위한 주거침입은 따로 처벌한다.", options:["O","X"], correctIndex:0 },
      { id:"theft-boss-q22", type:"mc", prompt:"다음 중 옳은 것은?", options:["형법상 점유는 민법상 점유와 같다","배달 기사가 배달 중인 음식을 빼돌리면 절도다","주간에 문을 부수고 들어가 훔치면 손괴·주거침입·절도의 경합범이다","회사 도면 정보를 출력해 가져가면 정보에 대한 절도다"], correctIndex:2 }
    ],
    enemies:[
      { key:"theft-boss-tyrant", name:"점유를 삼키는 폭군", topic:"재산죄 일반론·점유·친족상도례", leader:true, model:"trex", q:["theft-boss-q0","theft-boss-q1","theft-boss-q2","theft-boss-q3","theft-boss-q4","theft-boss-q5","theft-boss-q6","theft-boss-q7","theft-boss-k0","theft-boss-k1"] },
      { key:"theft-boss-stag", name:"모래시계를 인 사슴", topic:"불법영득의사·절도의 객체·착수와 기수", model:"stag", q:["theft-boss-q8","theft-boss-q9","theft-boss-q10","theft-boss-q11","theft-boss-q12","theft-boss-q13","theft-boss-q14","theft-boss-q15"] },
      { key:"theft-boss-gang", name:"밤을 나눠 든 무리", topic:"야간주거침입·특수·상습절도", model:"skeleton_minion", q:["theft-boss-q16","theft-boss-q17","theft-boss-q18","theft-boss-q19","theft-boss-q20","theft-boss-q21","theft-boss-q22"] }
    ]
  },
  keyQuestions: [
    {id:"theft-boss-k0",type:"mc",hard:true,prompt:"절도죄가 성립하는 것끼리 묶은 것은? ① 당구장에 떨어진 남의 금반지를 가져감 ② 배달 기사가 배달 중인 음식을 빼돌림 ③ 남의 신용카드를 쓰고 제자리에 둠 ④ 수탁받은 화물의 포장을 풀고 일부를 빼냄",
      options:["①②","①④","②③","③④"],correctIndex:1,fixed:true},
    {id:"theft-boss-k1",type:"short",hard:true,prompt:"절도죄가 되려면 타인 소유·타인 점유의 물건이라는 것 말고도, 주관적으로 (    )가 있어야 한다.",answer:"불법영득의사",accept:["불법영득의 의사","불법 영득 의사","영득의사"]}
  ],
  combat: {names:["점유를 삼키는 폭군","모래시계를 인 사슴","밤을 나눠 든 무리"],bigName:"절도죄의 대장부",atk:"관통",alt:"참격",
    pages:[{name:"남의 지배를 쥔 이빨",dice:[{type:"관통",min:2,max:5}],fx:[{on:"hit",give:"bind",n:1}],text:"[적중] 다음 막 속박 1."},
      {name:"거꾸로 흐르는 모래",dice:[{type:"방어",min:3,max:6},{type:"관통",min:2,max:5}],fx:[{on:"win",give:"prot",n:1,to:"self"}],text:"[합 승리] 다음 막 보호 1."},
      {name:"나눠 든 등불",dice:[{type:"참격",min:2,max:5},{type:"회피",min:3,max:5}],fx:[{on:"hit",give:"bleed",n:1}],text:"[적중] 출혈 1."}],
    big:{name:"절도죄의 대장부",dice:[{type:"관통",min:7,max:11},{type:"참격",min:3,max:6}],fx:[{on:"hit",give:"bleed",n:2}],text:"[적중] 출혈 2."}},
  bodies: { "theft-boss-tyrant":"human", "theft-boss-stag":"puppet", "theft-boss-gang":"puppet" },
  pages: [
    /* 절도죄 보스 책에서 나오는 책장 (2026-12-11): 전설(L)은 단 1장, 나머지는 준수한 등급 */
    {id:"lifted-at-night",name:"밤에 들어 올린 것",cost:1,emotion:3,dice:[{type:"관통",min:3,max:5},{type:"타격",min:3,max:5}],text:"[적중] 출혈 2. [상대 출혈] 위력 +1.",rarity:"L",floorId:"criminal-law",subject:"형법",sourceGuest:"theft-boss",
      fx:[{on:"hit",give:"bleed",n:2}],power:{when:"foeBleed",add:1},flavor:"남의 지배에서, 내 것으로 삼으려는 마음으로, 들어 올린 순간. 밤이라면 문고리에서 이미 시작되었다."},
    {id:"others-possession",name:"남의 점유",cost:2,emotion:2,dice:[{type:"방어",min:3,max:6},{type:"관통",min:3,max:5}],text:"[합 승리] 상대에게 다음 막 속박 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"theft-boss",
      fx:[{on:"win",give:"bind",n:1}],flavor:"누가 가졌는지보다 누가 쥐고 있었는지. 형법은 손을 본다."},
    {id:"attempt-and-completion",name:"착수와 기수",cost:2,emotion:2,dice:[{type:"관통",min:3,max:5},{type:"타격",min:2,max:5}],text:"[적중] 출혈 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"theft-boss",
      fx:[{on:"hit",give:"bleed",n:1}],flavor:"뻗으면 시작, 들어 올리면 끝. 그 사이가 짧을수록 실수가 많다."},
    {id:"habitual-weight",name:"상습의 무게",cost:1,emotion:0,dice:[{type:"타격",min:3,max:6}],text:"[적중] 다음 막 허약 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"theft-boss",
      fx:[{on:"hit",give:"feeble",n:1}],flavor:"버릇은 형을 1.5배까지 무겁게 한다. 버릇을 위해 넘은 문턱은 따로 센다."},
  ],
  pool: [{k:"page",id:"lifted-at-night",w:4},{k:"page",id:"others-possession",w:10},{k:"page",id:"attempt-and-completion",w:10},{k:"page",id:"habitual-weight",w:8}],
});
