/* 손님 「불법영득의사·절도의 객체·착수와 기수」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"theft-intent", floorId:"criminal-law", concept:"불법영득의사·절도의 객체·착수와 기수", subject:"형법", weakness:2, archetype:"beast", palette:"steel", accessory:"hourglass", book:17,
    sourceNote:"형법 · 절도죄: 불법영득의사, 타인 점유·타인 소유, 명의신탁, 착수와 기수 (12/09)",
    explanation:"불법영득의사가 있어야 절도입니다. 도주용 오토바이를 쓰고 돌려주지 않거나, 휴대전화를 쓰고 알리지 않은 채 정문 화분 밑에 두고 가거나, 점유자의 뜻에 반해 리스 차량을 강제로 가져가 반환했다면(소유자 승낙이 추정돼도) 인정됩니다. 살해 증거를 없애려고, 항의 표시로 비자금 서류를, 강간 목적으로 손가방을, 부족한 총기를 채우려고 가져간 경우와 사격장에서 총기를 지닌 채 달아난 경우는 인정되지 않습니다. 점유는 대체로 원주인의 시야(인지)가 기준입니다: 당구장에 떨어진 금반지는 당구장 주인의 점유, 착용해 보겠다며 받은 금목걸이를 걸고 달아나면 사기가 아니라 절도, 묘 관리만 맡은 관리인이 석등을 가져가도 절도, 남의 땅에 허락 없이 심은 나무는 토지 소유자의 것입니다. 정보(도면 출력)와 전화의 송수신 기능은 재물이 아니고, 지하철·고속버스에 두고 내린 물건은 점유이탈물(운전자가 실제로 발견하면 절도), 피해자가 내어 준 오토바이를 타고 달아나면 절도가 아니며(횡령 별론), 어업권자가 따로 있어도 자연 번식 중인 조개는 절도의 객체가 아닙니다. 명의신탁은 대내적으로 신탁자(돈 낸 사람), 대외적으로 수탁자(이름 낸 사람)의 소유라, 명의자가 실소유자의 물건을 가져가면 절도이고, 양도담보도 이와 비슷하게 봅니다(양도담보권자가 넘긴 담보물을 제3자가 가져가면 절도 아님, 권리행사방해 별론). 절도의 착수는 들어와서 물색할 때, 기수는 물건을 들어 올릴 때입니다. 야간주거침입절도는 주거침입에 착수한 때(문고리를 돌릴 때), 야간 손괴 후 침입하는 특수절도는 손괴한 때 착수하지만, 주간에는 손괴해도 착수가 아니니 시간을 꼭 확인합니다. 자동차 문 손잡이를 당기거나 소매치기가 손을 뻗어 더듬으면 착수, 차 안을 들여다보거나 스치고 지나간 정도는 아닙니다. 입목은 캐낸 순간 기수라 그 뒤 운반만 도우면 절도 공범이 아니고(장물 운반 별론), 시동 없이 내리막길에서 핸드브레이크만 풀어 10m 굴린 차는 운전이 아니라 실질적 지배가 없어 기수가 아닙니다(착수는 인정).",
    enemyHpMul:0.72,   /* 밤 막 기믹이 무거워 적 체력을 조금 낮춤 (2026-12-09 시뮬 70%) */
    gimmick:{ night:{ every:2, add:1 } },
    questions:[
      { id:"theft-intent-q0", type:"ox", prompt:"판례: 도주용으로 남의 오토바이를 타고 간 뒤 돌려주지 않은 경우 절도죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"theft-intent-q1", type:"ox", prompt:"판례: 남의 휴대전화를 쓴 뒤 알리지 않고 건물 정문 화분 밑에 두고 간 경우 불법영득의사가 인정된다.", options:["O","X"], correctIndex:0 },
      { id:"theft-intent-q2", type:"ox", prompt:"판례: 점유자의 뜻에 반해 리스 차량을 가져가 리스회사에 강제로 반환한 경우, 소유자의 승낙이 추정되더라도 절도죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"theft-intent-q3", type:"mc", prompt:"불법영득의사가 인정되지 않는 경우는?", options:["도주용 오토바이를 쓰고 돌려주지 않은 경우","살해 증거를 없애려고 피해자의 물건을 가져간 경우","휴대전화를 쓰고 알리지 않은 채 화분 밑에 두고 간 경우","점유자 몰래 리스 차량을 가져가 리스회사에 반환한 경우"], correctIndex:1,
        alt:[ { prompt:"불법영득의사가 인정되는 경우는?", options:["항의 표시로 비자금 서류를 가져간 경우","강간할 목적으로 손가방을 빼앗은 경우","부족한 총기를 채우려고 총기를 가져간 경우","도주용 오토바이를 쓰고 돌려주지 않은 경우"], correctIndex:3 } ] },
      { id:"theft-intent-q4", type:"ox", prompt:"판례: 강간할 목적으로 피해자의 손가방을 빼앗은 경우 손가방에 대한 절도죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"theft-intent-q5", type:"ox", prompt:"판례: 부족한 총기를 채워 넣으려고 다른 총기를 가져간 경우 절도죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"theft-intent-q6", type:"ox", prompt:"판례: 사격장에서 총기를 지닌 채 달아나 이탈한 경우 총기에 대한 불법영득의사가 인정된다.", options:["O","X"], correctIndex:1 },
      { id:"theft-intent-q7", type:"ox", prompt:"판례: 항의하는 뜻을 보이려고 비자금 관련 서류를 가져간 경우 절도죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"theft-intent-q8", type:"mc", prompt:"일반 절도죄의 실행의 착수 시기는?", options:["집 안에 들어가 물색할 때","집 문 앞에 다가갈 때","물건을 들어 올릴 때","물건을 집 밖으로 옮길 때"], correctIndex:0,
        alt:[ { prompt:"일반 절도죄의 기수 시기는?", options:["집 안에 들어가 물색할 때","집 문 앞에 다가갈 때","물건을 들어 올릴 때","물건을 안전한 곳까지 옮길 때"], correctIndex:2 } ] },
      { id:"theft-intent-q9", type:"ox", prompt:"야간주거침입절도죄의 실행의 착수 시기는 주거침입에 착수한 때(문고리를 돌릴 때)와 같다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"야간주거침입절도죄의 실행의 착수 시기는 집 안에 들어가 물색을 시작한 때다.", correctIndex:1 } ] },
      { id:"theft-intent-q10", type:"ox", prompt:"야간에 문을 부수고 들어가 훔치는 특수절도는 손괴를 한 때 실행의 착수가 있다.", options:["O","X"], correctIndex:0 },
      { id:"theft-intent-q11", type:"ox", prompt:"주간에 문을 부수고 들어가 훔치려 한 경우에도 손괴만으로 절도의 실행의 착수가 인정된다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"주간에는 문을 부수었더라도 그것만으로는 절도의 실행의 착수가 아니다.", correctIndex:0 } ] },
      { id:"theft-intent-q12", type:"ox", prompt:"판례: 남의 땅에 서 있는 나무(입목)를 절취하는 경우, 나무를 캐낸 순간 기수가 된다.", options:["O","X"], correctIndex:0 },
      { id:"theft-intent-q13", type:"ox", prompt:"판례: 남이 캐낸 입목을 그 뒤 운반하는 것만 도와준 사람은 절도죄의 공범이다.", options:["O","X"], correctIndex:1 },
      { id:"theft-intent-q14", type:"ox", prompt:"판례: 시동을 걸지 않은 채 내리막길에서 핸드브레이크만 풀어 남의 자동차를 10m 굴러가게 한 경우 절도죄의 기수다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"판례: 시동을 걸지 않은 채 내리막길에서 핸드브레이크만 풀어 남의 자동차를 10m 굴러가게 한 경우 절도의 실행의 착수는 인정된다.", correctIndex:0 } ] },
      { id:"theft-intent-q15", type:"mc", prompt:"절도의 실행의 착수가 인정되지 않는 것은?", options:["자동차 문 손잡이를 당긴 때","소매치기가 손을 뻗어 주머니를 더듬은 때","자동차 안을 들여다보기만 한 때","집 안에 들어가 물색한 때"], correctIndex:2,
        alt:[ { prompt:"절도의 실행의 착수가 인정되는 것은?", options:["자동차 안을 들여다보기만 한 때","소매치기가 피해자를 스치고 지나간 때","자동차 문 손잡이를 당긴 때","주간에 문을 부수기 시작한 때"], correctIndex:2 } ] },
      { id:"theft-intent-q16", type:"short", prompt:"시동 없이 굴러간 자동차가 절도 기수가 아닌 것은, (    )을 해야 자동차를 실질적 지배에 두었다고 보기 때문이다.", answer:"운전", accept:["운전행위"] },
      { id:"theft-intent-q17", type:"ox", prompt:"판례: 손님이 당구장에서 잃어버린 금반지를 다른 사람이 가져간 경우 절도죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"theft-intent-q18", type:"ox", prompt:"판례: 금은방에서 착용해 보겠다며 건네받은 금목걸이를 목에 건 채 달아난 경우 사기죄가 아니라 절도죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"theft-intent-q19", type:"ox", prompt:"판례: 주인에게서 묘의 관리만 부탁받은 관리인이 그 묘의 석등을 가져간 경우 절도죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"theft-intent-q20", type:"ox", prompt:"판례: 남의 땅에 허락 없이 심은 나무는 심은 사람이 아니라 토지 소유자의 것이다.", options:["O","X"], correctIndex:0 },
      { id:"theft-intent-q21", type:"ox", prompt:"판례: 회사 컴퓨터에 저장된 도면 정보를 복사·출력해 가져간 경우 그 정보에 대한 절도죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"theft-intent-q22", type:"ox", prompt:"판례: 남의 전화를 무단으로 사용한 경우 전화의 음향 송수신 기능에 대한 절도죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"theft-intent-q23", type:"mc", prompt:"승객이 지하철·고속버스에 두고 내린 물건은 원칙적으로 무엇으로 보나?", options:["운전자의 점유","운송회사의 점유","점유이탈물","무주물"], correctIndex:2,
        alt:[ { prompt:"승객이 지하철에 두고 내린 물건을 운전자가 실제로 발견해 지배한 뒤 다른 사람이 가져갔다면 성립하는 죄는?", options:["점유이탈물횡령죄","절도죄","횡령죄","범죄 아님"], correctIndex:1 } ] },
      { id:"theft-intent-q24", type:"ox", prompt:"판례: 피해자가 건네준 오토바이를 타고 그대로 달아난 경우 절도죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"theft-intent-q25", type:"ox", prompt:"판례: 양식 어업권을 가진 사람이 따로 있는 구역에서 자연 번식 중인 조개를 캔 경우 절도죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"theft-intent-q26", type:"mc", prompt:"명의신탁에서 대내적 관계의 소유자는?", options:["수탁자(이름을 낸 사람)","신탁자(돈을 낸 사람)","등기를 넘겨받은 제3자","신탁자와 수탁자의 공유"], correctIndex:1,
        alt:[ { prompt:"명의신탁에서 대외적 관계의 소유자는?", options:["신탁자(돈을 낸 사람)","수탁자(이름을 낸 사람)","등기를 넘겨받은 제3자","신탁자와 수탁자의 공유"], correctIndex:1 } ] },
      { id:"theft-intent-q27", type:"ox", prompt:"판례: 자기 명의의 자동차를 사실혼 배우자에게 증여한 뒤 그 차를 몰고 가 버린 경우 절도죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"theft-intent-q28", type:"ox", prompt:"판례: 사장이 주방장 명의로 식당을 개업했는데, 주방장이 그 식당 관련 서류를 꺼내 간 경우 절도죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"theft-intent-q29", type:"ox", prompt:"판례: 등록 명의만 빌려준 어머니(수탁자)와 아들이 함께 그 자동차를 실소유자 몰래 가져간 경우 절도죄의 공범이 된다.", options:["O","X"], correctIndex:0 },
      { id:"theft-intent-q30", type:"ox", prompt:"판례: 양도담보권자가 담보물을 제3자에게 넘기고 그 제3자가 담보물을 가져간 경우 절도죄가 성립한다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"양도담보는 명의신탁과 비슷하게 보아, 대외적 관계에서는 양도담보권자에게 소유권이 있다.", correctIndex:0 } ] }
    ],
    enemies:[
      { key:"theft-intent-night", name:"밤을 재는 늑대", topic:"절도의 착수와 기수", leader:true, model:"wolf", q:["theft-intent-q8","theft-intent-q9","theft-intent-q10","theft-intent-q11","theft-intent-q12","theft-intent-q13","theft-intent-q14","theft-intent-q15","theft-intent-q16","theft-intent-k0","theft-intent-k1"] },
      { key:"theft-intent-keeper", name:"돌려주지 않는 손", topic:"불법영득의사", model:"goblin", q:["theft-intent-q0","theft-intent-q1","theft-intent-q2","theft-intent-q3","theft-intent-q4","theft-intent-q5","theft-intent-q6","theft-intent-q7"] },
      { key:"theft-intent-nominee", name:"이름만 빌린 꼭두각시", topic:"타인 점유·타인 소유와 명의신탁", model:"puppet_mage", q:["theft-intent-q17","theft-intent-q18","theft-intent-q19","theft-intent-q20","theft-intent-q21","theft-intent-q22","theft-intent-q23","theft-intent-q24","theft-intent-q25","theft-intent-q26","theft-intent-q27","theft-intent-q28","theft-intent-q29","theft-intent-q30"] }
    ]
  },
  keyQuestions: [
    {id:"theft-intent-k0",type:"mc",hard:true,prompt:"낮에 남의 집 문을 부수고 들어가 훔칠 물건을 찾던 중 붙잡혔다. 절도의 실행의 착수 시기는?",
      options:["문을 부수기 시작한 때","문을 다 부수고 집에 들어간 때","집 안에서 물색을 시작한 때","물건을 들어 올린 때"],correctIndex:2},
    {id:"theft-intent-k1",type:"short",hard:true,prompt:"살해 증거를 없애려고 피해자의 물건을 가져간 경우 절도죄가 되지 않는 것은 (    )가 없기 때문이다.",answer:"불법영득의사",accept:["불법영득의 의사","불법 영득 의사","영득의사"]}
  ],
  combat: {names:["더듬는 손끝","돌려주지 않는 손","캐낸 입목"],bigName:"야간의 착수",atk:"관통",alt:"타격"},
  bodies: { "theft-intent-night":"human", "theft-intent-keeper":"puppet", "theft-intent-nominee":"puppet" },
  gifts: [
    { id:"night-hourglass", guestId:"theft-intent", name:"밤낮의 모래시계", slot:"머리", art:"hourglass",
      text:"절도의 착수가 보이면 먼저 밤인지 낮인지 확인한다.", eff:{ on:"lose", do:"light", k:1 } },
    { id:"lifted-ring", guestId:"theft-intent", name:"들어 올린 금반지", slot:"손", art:"ring",
      text:"물색하면 착수, 들어 올리면 기수.", eff:{ on:"hit", do:"heal", k:1 } },
    { id:"borrowed-name-seal", guestId:"theft-intent", name:"빌려준 이름의 인장", slot:"가슴", art:"seal",
      text:"안으로는 돈 낸 사람의 것, 밖으로는 이름 낸 사람의 것.", eff:{ on:"correct", do:"str", k:1 } },
  ],
  pages: [
    /* 불법영득의사·절도의 객체·착수와 기수(12/09) 책에서 나오는 책장 */
    {id:"reaching-hand",name:"뻗어 더듬는 손",cost:1,emotion:0,dice:[{type:"관통",min:3,max:5}],text:"[적중] 출혈 2.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"theft-intent",
      fx:[{on:"hit",give:"bleed",n:2}],flavor:"소매치기가 손을 뻗어 더듬는 순간, 이미 착수다."},
    {id:"lifted-moment",name:"들어 올린 순간",cost:2,emotion:1,dice:[{type:"타격",min:5,max:8}],text:"[상대 출혈] 위력 +2.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"theft-intent",
      power:{when:"foeBleed",add:2},flavor:"물색은 착수, 들어 올리면 기수. 입목은 캐낸 순간 끝난다."},
  ],
  keyPages: [
    {id:"nightfall-coat",name:"밤과 낮의 장서복",text:"착수의 시각을 가려낸다. 막마다 자신에게 출혈 2. 주는 출혈 +2.",perk:"none",stats:{hp:62,st:28,speed:[3,7]},passive:{selfBleed:2,bleedPlus:2},coat:14,look:{outfit:"Nightfall",hand:"lantern",top:"Rogue",cloth:"#3a4a6a",body:"#2a3448",hide:["cape"],show:["Rogue_Cape"],props:[{name:"hourglass",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  ],
  pool: [{k:"page",id:"reaching-hand",w:10},{k:"page",id:"lifted-moment",w:8},{k:"key",id:"nightfall-coat",w:4}],
});
