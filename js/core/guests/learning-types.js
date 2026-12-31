/* 손님 「지도·비지도·강화학습」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"learning-types", floorId:"ai", concept:"지도·비지도·강화학습", subject:"AI 학개론", weakness:1, archetype:"fixer", palette:"amber", accessory:"orb", book:33,
    sourceNote:"AI 학개론 · 4강 지도 / 비지도 / 강화학습 (12/22)",
    enemyHpMul:0.75,   /* 쉬움(1) 손님인데 문제가 16개라 적 체력을 낮춤 */
    explanation:"지도학습은 정답(레이블)이 붙은 데이터로 풀고 채점하고 고치며 배우는 방식으로, 종류를 맞히는 분류(스팸/정상)와 숫자를 맞히는 회귀(기온·집값)로 나뉩니다. 비지도학습은 정답 없이 스스로 패턴을 찾는 방식으로, 비슷한 것끼리 묶는 군집화가 대표 예입니다. 정답 붙이는 사람 손이 안 들지만 묶은 결과의 의미는 사람이 해석해야 합니다. 강화학습은 정답 대신 보상으로 배우는 방식으로, 행동하는 AI 본인이 에이전트, 움직이는 세상이 환경, 행동의 결과로 받는 점수가 보상입니다(바둑 AI·게임 AI·로봇 걷기). 정답이 일부만 있으면 준지도학습, 정답을 데이터 자체에서 만들어 내면 자기지도학습이고, 요즘 거대 언어 모델은 자기지도학습이 핵심입니다.",
    gimmick:{ treat:{ key:"learning-types-shiba", add:2, light:1 } },   /* 간식(2026-12-22): 이 적과의 그 막 첫 합을 이긴 쪽이 보상을 받는다 — 사서면 다음 막 빛 +1, 적이면 다음 막 주사위 +2 */
    questions:[
      { id:"learning-types-q0", type:"mc", prompt:"풀고, 채점하고, 틀린 곳을 고치는 '정답지 있는 문제집' 같은 학습은?", options:["비지도학습","지도학습","강화학습","군집화"], correctIndex:1,
        why:"정답지가 있어 채점하고 고칠 수 있으면 지도학습이다. 비지도는 정답이 없고, 강화는 보상으로 배운다." },
      { id:"learning-types-q1", type:"ox", prompt:"내일 기온이나 집값처럼 숫자를 맞히는 일은 분류다.", options:["O","X"], correctIndex:1,
        why:"숫자를 맞히면 회귀, 종류를 맞히면 분류다. 기온과 집값은 숫자다.",
        alt:[ { prompt:"내일 기온이나 집값처럼 숫자를 맞히는 일은 회귀다.", correctIndex:0 } ] },
      { id:"learning-types-q2", type:"mc", prompt:"메일이 스팸인지 정상인지 맞히는 일은 무엇인가?", options:["회귀","군집화","분류","보상"], correctIndex:2,
        why:"스팸/정상처럼 종류를 고르면 분류, 최고기온처럼 숫자를 맞히면 회귀다.",
        alt:[ { prompt:"내일 서울 최고기온이 몇 도인지 맞히는 일은 무엇인가?", correctIndex:0 } ] },
      { id:"learning-types-q3", type:"ox", prompt:"지도학습에 쓰는 데이터에는 레이블(정답)이 붙어 있다.", options:["O","X"], correctIndex:0,
        why:"레이블이 붙은 데이터로 배우면 지도학습, 레이블 없이 배우면 비지도학습이다.",
        alt:[ { prompt:"비지도학습에 쓰는 데이터에는 레이블(정답)이 붙어 있다.", correctIndex:1 } ] },
      { id:"learning-types-q4", type:"short", prompt:"지도학습은 크게 둘로 나뉜다. 종류를 맞히면 분류, 숫자를 맞히면 (    )다.", answer:"회귀", accept:["regression","회귀(regression)"],
        term:"용어", why:"지도학습에서 숫자를 맞히는 일이 회귀다. 종류를 맞히는 분류와 짝이다." },
      { id:"learning-types-q5", type:"mc", prompt:"뒤섞인 단추를 누가 시키지 않아도 색·크기별로 나누는 것에 빗댄 학습은?", options:["지도학습","강화학습","회귀","비지도학습"], correctIndex:3,
        why:"정답도 지시도 없이 비슷한 것끼리 스스로 나누었으니 비지도학습이다." },
      { id:"learning-types-q6", type:"short", prompt:"구매 기록만 보고 취향이 비슷한 손님끼리 묶는 것처럼, 비슷한 것끼리 묶는 비지도학습의 대표 예는 (    )다.", answer:"군집화", accept:["clustering","클러스터링","군집화(clustering)","군집"],
        term:"용어", why:"정답 없이 비슷한 것끼리 무리(군집)를 짓는 것이 군집화다. 정해진 종류를 맞히는 분류와 다르다." },
      { id:"learning-types-q7", type:"ox", prompt:"비지도학습은 묶은 결과가 무슨 의미인지까지 스스로 알려 준다.", options:["O","X"], correctIndex:1,
        why:"비지도학습은 비슷한 것끼리 묶기만 한다. 그 묶음이 무엇을 뜻하는지는 사람이 읽어야 한다.",
        alt:[ { prompt:"비지도학습으로 묶은 결과가 무슨 의미인지는 사람이 해석해야 한다.", correctIndex:0 } ] },
      { id:"learning-types-q8", type:"mc", prompt:"비지도학습의 장점은?", options:["정답 붙이는 사람 손이 안 든다","묶은 결과의 의미가 저절로 나온다","행동마다 보상을 받는다","숫자를 정확히 맞힌다"], correctIndex:0,
        why:"레이블이 필요 없으니 사람이 정답을 붙이지 않아도 된다. 대신 묶음의 의미는 사람이 해석한다." },
      { id:"learning-types-q9", type:"ox", prompt:"강화학습은 정답 대신 보상으로 배운다.", options:["O","X"], correctIndex:0,
        why:"강화학습에는 정답표가 없다. 해 보고 받은 보상으로 더 좋은 행동을 찾아 간다.",
        alt:[ { prompt:"강화학습은 행동마다 붙은 정답표를 보고 배운다.", correctIndex:1 } ] },
      { id:"learning-types-q10", type:"mc", prompt:"바둑 AI가 이기면 +1, 지면 −1 점수를 받으며 실력을 키운다. 어떤 학습인가?", options:["지도학습","비지도학습","강화학습","준지도학습"], correctIndex:2,
        why:"이기면 +1, 지면 −1이 보상이다. 어느 수가 정답인지 알려 주지 않고 점수로 배우니 강화학습이다." },
      { id:"learning-types-q11", type:"short", prompt:"강화학습에서 행동하는 AI 본인을 (    )라고 한다.", answer:"에이전트", accept:["agent","에이전트(agent)"],
        term:"용어", why:"행동하는 쪽이 에이전트, 움직이는 세상이 환경, 결과로 받는 점수가 보상이다." },
      { id:"learning-types-q12", type:"mc", prompt:"강화학습에서 게임판처럼 에이전트가 움직이는 세상을 뭐라고 하나?", options:["보상","환경","레이블","군집"], correctIndex:1,
        why:"환경은 에이전트가 움직이는 세상, 보상은 행동의 결과로 받는 점수다.",
        alt:[ { prompt:"강화학습에서 행동의 결과로 받는 점수를 뭐라고 하나?", correctIndex:0 } ] },
      { id:"learning-types-q13", type:"ox", prompt:"요즘 거대 언어 모델은 정답을 데이터 자체에서 만들어 내는 자기지도학습이 핵심이다.", options:["O","X"], correctIndex:0,
        why:"정답을 데이터 자체에서 만들면 자기지도, 정답이 일부에만 있으면 준지도학습이다.",
        alt:[ { prompt:"정답 붙은 데이터가 적을 때 일부만 정답을 주는 방식을 자기지도학습이라 한다.", correctIndex:1 } ] },
      { id:"learning-types-q14", type:"short", prompt:"요즘 거대 언어 모델의 핵심으로, 정답을 데이터 자체에서 만들어 내는 방식은 (    )학습이다.", answer:"자기지도", accept:["자기지도학습","자기 지도 학습","self-supervised","self-supervised learning"],
        term:"용어", why:"사람이 붙인 정답 없이 데이터에서 스스로 정답을 만들어 배우니 자기지도학습이다." }
    ],
    enemies:[
      { key:"learning-types-teacher", name:"정답지를 쥔 선생", topic:"지도학습: 분류와 회귀", leader:true, q:["learning-types-q0","learning-types-q1","learning-types-q2","learning-types-q3","learning-types-q4","learning-types-k0","learning-types-q14","learning-types-k1"] },
      { key:"learning-types-buttons", name:"단추를 삼킨 덩어리", topic:"비지도학습: 군집화와 섞어 쓰기", model:"slime_spiky", q:["learning-types-q5","learning-types-q6","learning-types-q7","learning-types-q8","learning-types-q13"] },
      { key:"learning-types-shiba", name:"간식을 기다리는 개", topic:"강화학습: 에이전트·환경·보상", model:"shiba", q:["learning-types-q9","learning-types-q10","learning-types-q11","learning-types-q12"] }
    ]
  },
  keyQuestions: [
    {id:"learning-types-k0",type:"mc",hard:true,prompt:"① 내일 매출액 맞히기 ② 후기가 칭찬인지 불만인지 맞히기 ③ 정답 없이 비슷한 손님끼리 묶기. 순서대로 알맞은 것은?",
      options:["분류 · 회귀 · 군집화","회귀 · 군집화 · 분류","회귀 · 분류 · 군집화","군집화 · 분류 · 회귀"],correctIndex:2,
      why:"매출액은 숫자라 회귀, 칭찬/불만은 종류라 분류다. 정답 없이 묶는 것은 군집화다."},
    {id:"learning-types-k1",type:"mc",hard:true,prompt:"글의 다음 단어를 가리고 맞히며 배운다. 사람이 정답을 붙이지 않아도 원래 글에 정답이 있다. 어떤 학습인가?",
      options:["준지도학습","자기지도학습","강화학습","군집화"],correctIndex:1,
      why:"가린 단어가 곧 정답이라, 정답을 데이터 자체에서 만들어 낸다. 준지도는 사람이 일부에만 정답을 붙인 경우다."}
  ],
  concepts: [
    { id:"supervised", name:"지도학습", q:["q0","q3"], needs:["data-label"], twin:["unsupervised"] },
    { id:"class-regress", name:"분류와 회귀", q:["q1","q2","q4","k0"], needs:["supervised"] },
    { id:"unsupervised", name:"비지도학습과 군집화", q:["q5","q6","q7","q8","k0"], needs:["data-label"], twin:["self-supervised"] },
    { id:"reinforcement", name:"강화학습", q:["q9","q10","q11","q12"], needs:["training-loop"], twin:["supervised"] },
    { id:"self-supervised", name:"자기지도학습", q:["q13","q14","k1"], needs:["supervised"] }
  ],
  combat: {names:["정답지를 쥔 선생","단추를 삼킨 덩어리","간식을 기다리는 개"],bigName:"빨간 펜의 총채점",atk:"참격",alt:"타격",
    pages:[{name:"틀린 곳에 긋는 줄",of:"answer-key",dice:[{type:"참격",min:3,max:6}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."},
      {name:"비슷한 것끼리",of:"button-drawer",dice:[{type:"타격",min:2,max:4},{type:"관통",min:2,max:4}],fx:[{on:"hit",give:"bind",n:1}],text:"[적중] 다음 막 속박 1."},
      {name:"한 번 더 해 보기",of:"one-more-treat",dice:[{type:"타격",min:2,max:5},{type:"회피",min:3,max:5}]}],
    big:{name:"빨간 펜의 총채점",of:"answer-key",dice:[{type:"참격",min:6,max:10},{type:"관통",min:3,max:6}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."}},
  bodies: { "learning-types-teacher":"human", "learning-types-buttons":"puppet", "learning-types-shiba":"puppet" },
  gifts: [
    { id:"red-pen-cap", guestId:"learning-types", name:"빨간 펜의 뚜껑", slot:"머리", art:"stamp",
      text:"정답이 있을 때에만 열리는 뚜껑.", eff:{ on:"key", do:"str", k:1 } },
    { id:"unnamed-button", guestId:"learning-types", name:"이름 없는 단추", slot:"가슴", art:"clasp",
      text:"비슷한 것끼리 모였다. 무엇인지는 사람이 붙일 이름이다.", eff:{ on:"combo", n:2, do:"draw", k:1 } },
    { id:"good-dog-bell", guestId:"learning-types", name:"잘했다는 방울", slot:"목", art:"charm",
      text:"한 번 울리면 다음에도 앉는다.", eff:{ on:"win", do:"emo", k:1 } },
  ],
  pages: [
    {id:"answer-key",name:"정답지 채점",cost:1,emotion:0,dice:[{type:"참격",min:3,max:5}],fx:[{on:"win",give:"feeble",n:1}],text:"[합 승리] 다음 막 허약 1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"learning-types",flavor:"정답이 붙어 있으면 어디가 틀렸는지 바로 보인다."},
    {id:"button-drawer",name:"단추 서랍",cost:2,emotion:1,dice:[{type:"타격",min:2,max:4},{type:"관통",min:2,max:4}],fx:[{on:"use",give:"bind",n:1}],text:"[사용 시] 다음 막 속박 1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"learning-types",flavor:"색끼리, 크기끼리. 시킨 사람은 없다."},
    {id:"one-more-treat",name:"잘했어, 한 번 더",cost:2,emotion:2,dice:[{type:"타격",min:3,max:5},{type:"회피",min:2,max:4}],fx:[{on:"win",nextLight:1}],text:"[합 승리] 다음 막 빛 +1.",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"learning-types",flavor:"점수가 오른 행동은 다시 하게 된다."},
  ],
  keyPages: [
    {id:"reward-coat",name:"보상을 아는 장서복",text:"잘한 일을 몸이 먼저 기억한다. 감정 단계 1로 시작.",perk:"emotion",stats:{hp:72,st:30,speed:[3,6]},coat:22,look:{hat:"Cap",hand:"staff",top:"Barbarian",cloth:"#c08a3a",body:"#5a3e20",hide:["cape"],props:[{name:"orb",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  ],
  imprint: {name:"보상과 벌",good:[{on:"win",do:"light",k:1},{on:"win",do:"calm",k:[0,2]}],stain:[{on:"win",do:"light",k:[2,3]}],bad:[{on:"lose",do:"hurt",k:[4,3]}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"answer-key",w:10},{k:"page",id:"button-drawer",w:10},{k:"page",id:"one-more-treat",w:6},{k:"key",id:"reward-coat",w:4}],
});
