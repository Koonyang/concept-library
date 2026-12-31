/* 손님 「과적합」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"overfitting", floorId:"ai", concept:"과적합", subject:"AI 학개론", weakness:2, archetype:"mage", palette:"crimson", accessory:"hourglass", book:16,
    sourceNote:"AI 학개론 · 7강 과적합 (12/25)",
    enemyHpMul:0.85,
    explanation:"과적합은 훈련 데이터의 규칙이 아니라 우연한 특징과 잡음까지 외워서, 처음 보는 데이터에 약해지는 것입니다. AI의 진짜 목표는 처음 보는 데이터도 잘 맞히는 일반화입니다. 훈련 점수는 계속 오르는데 검증 점수가 오르다가 내려가기 시작하면 과적합 신호입니다. 반대로 과소적합은 모델이 너무 단순하거나 덜 배워서 훈련 데이터조차 못 맞히는 상태입니다. 과적합은 데이터가 너무 적거나, 모델이 너무 복잡하거나, 너무 오래 학습할 때 생깁니다. 막는 방법에는 데이터 늘리기(데이터 증강), 모델 단순화, 검증 점수가 떨어지기 시작하면 멈추는 조기 종료, 다이얼 값이 너무 커지면 벌점을 주는 규제, 학습 중 뉴런을 무작위로 끄는 드롭아웃이 있습니다.",
    /* 멈출 때(2026-12-28, 기믹 부품만): 오래 끌면 우두머리가 과적합. 4막 전에 체력을 절반 아래로 깎아 두면(조기 종료) 켜지지 않는다 */
    gimmick:{ rules:[ { id:"overtrain", name:"지나친 반복", key:"overfitting-gramophone", when:{late:4,hpAbove:0.5}, do:{dice:1} } ] },
    questions:[
      { id:"overfitting-q0", type:"mc", prompt:"과적합을 가장 잘 설명한 것은?", options:["훈련 데이터조차 맞히지 못한다","학습률이 너무 작아 느리다","훈련 데이터를 외워서 새 데이터에 약하다","정답표 없이 스스로 묶는다"], correctIndex:2,
        why:"규칙 대신 잡음까지 외운 상태다. 훈련 데이터조차 못 맞히면 반대쪽인 과소적합이다." },
      { id:"overfitting-q1", type:"ox", prompt:"훈련 때 손실이 0에 가까우면 언제나 가장 좋은 AI다.", options:["O","X"], correctIndex:1,
        why:"훈련 데이터를 통째로 외워도 손실은 0에 가까워진다. 실력은 처음 보는 데이터로 재야 한다.",
        alt:[ { prompt:"훈련 때 손실이 0에 가까워도 처음 보는 데이터에서는 많이 틀릴 수 있다.", correctIndex:0 } ] },
      { id:"overfitting-q2", type:"short", prompt:"처음 보는 데이터도 잘 맞히는 능력을 (    )라고 한다.", answer:"일반화", accept:["generalization","일반화(generalization)","일반화 능력"],
        term:"용어", why:"AI의 진짜 목표가 일반화다. 훈련 데이터만 잘 맞히는 것은 외운 것일 수 있다." },
      { id:"overfitting-q3", type:"ox", prompt:"과적합한 AI는 데이터의 규칙뿐 아니라 우연한 잡음까지 외운 상태다.", options:["O","X"], correctIndex:0,
        why:"잡음은 새 데이터에 다시 나오지 않는다. 그래서 잡음을 외울수록 새 문제에서 틀린다.",
        alt:[ { prompt:"과적합한 AI는 잡음을 걸러 내고 규칙만 배운 상태다.", correctIndex:1 } ] },
      { id:"overfitting-q4", type:"mc", prompt:"과적합이 생기기 쉬운 경우가 아닌 것은?", options:["데이터가 너무 적다","모델이 너무 복잡하다","필요 이상으로 오래 학습한다","데이터를 더 많이 모았다"], correctIndex:3,
        why:"데이터가 늘면 우연을 규칙으로 착각할 일이 줄어든다. 적은 데이터, 복잡한 모델, 긴 학습이 원인이다.",
        alt:[ { prompt:"과적합이 생기기 쉬운 경우는?", options:["모델을 단순하게 줄였다","데이터가 너무 적다","학습을 일찍 멈췄다","데이터를 더 많이 모았다"], correctIndex:1 } ] },
      { id:"overfitting-q5", type:"ox", prompt:"다이얼(파라미터)이 많은 복잡한 모델일수록 우연까지 외우기 쉽다.", options:["O","X"], correctIndex:0,
        why:"다이얼이 많으면 별의별 우연까지 담을 자리가 생긴다. 그래서 모델을 단순하게 줄이기도 한다.",
        alt:[ { prompt:"다이얼(파라미터)을 늘려 모델을 복잡하게 만들수록 과적합이 줄어든다.", correctIndex:1 } ] },
      { id:"overfitting-q6", type:"mc", prompt:"학습을 계속할 때 과적합을 알리는 신호는?", options:["훈련 점수도 검증 점수도 함께 오른다","훈련 점수는 오르는데 검증 점수가 내려가기 시작한다","훈련 점수가 처음부터 오르지 않는다","검증 점수가 훈련 점수를 따라 오른다"], correctIndex:1,
        why:"새 문제 점수가 꺾이는데 외운 문제 점수만 오르면 잡음을 외우기 시작한 것이다." },
      { id:"overfitting-q7", type:"ox", prompt:"훈련 점수만 보아도 과적합인지 알 수 있다.", options:["O","X"], correctIndex:1,
        why:"과적합한 모델도 훈련 점수는 높다. 검증 점수와 견주어 벌어진 차이를 보아야 한다.",
        alt:[ { prompt:"과적합인지 알려면 훈련 점수와 검증 점수를 함께 보아야 한다.", correctIndex:0 } ] },
      { id:"overfitting-q8", type:"mc", prompt:"마지막에 딱 한 번만 보아야 하는 데이터는?", options:["테스트 데이터","훈련 데이터","검증 데이터","증강 데이터"], correctIndex:0,
        why:"테스트는 진짜 시험이라 미리 보면 실력을 잴 수 없다. 검증은 중간에 여러 번 보는 모의고사다." },
      { id:"overfitting-q9", type:"short", prompt:"모델이 너무 단순하거나 덜 배워서 훈련 데이터조차 못 맞히는 상태를 (    )이라고 한다.", answer:"과소적합", accept:["underfitting","과소적합(underfitting)","언더피팅","과소 적합"],
        term:"용어", why:"덜 배우면 과소적합, 너무 외우면 과적합이다. 둘 사이의 알맞은 지점을 찾는다." },
      { id:"overfitting-q10", type:"ox", prompt:"과소적합한 모델은 훈련 데이터는 잘 맞히지만 새 데이터는 못 맞힌다.", options:["O","X"], correctIndex:1,
        why:"훈련 데이터만 잘 맞히는 쪽은 과적합이다. 과소적합은 기출도 새 문제도 다 틀린다.",
        alt:[ { prompt:"과소적합한 모델은 훈련 데이터도 새 데이터도 잘 못 맞힌다.", correctIndex:0 } ] },
      { id:"overfitting-q11", type:"mc", prompt:"사진을 뒤집고 돌려서 변형 데이터를 만드는 방법은?", options:["드롭아웃","조기 종료","규제","데이터 증강"], correctIndex:3,
        why:"가진 사진으로 데이터를 늘리는 것이 증강이다. 나머지 셋은 데이터가 아니라 학습 쪽을 손본다." },
      { id:"overfitting-q12", type:"short", prompt:"학습 중에 뉴런을 무작위로 꺼서 고루 배우게 하는 방법을 (    )이라고 한다.", answer:"드롭아웃", accept:["dropout","드롭아웃(dropout)","드랍아웃","드롭 아웃"],
        term:"용어", why:"몇몇 뉴런에만 기대지 않게 꺼 보는 것이 드롭아웃이다. 학습을 멈추는 조기 종료와 다르다." },
      { id:"overfitting-q13", type:"mc", prompt:"다이얼 값이 너무 커지면 벌점을 주어 모델이 복잡해지지 않게 하는 방법은?", options:["데이터 증강","규제","조기 종료","군집화"], correctIndex:1,
        why:"큰 다이얼 값에 벌점을 매기는 것이 규제다. 조기 종료는 벌점 없이 학습을 멈추는 방법이다." },
      { id:"overfitting-q14", type:"ox", prompt:"조기 종료는 훈련 점수가 100점이 되는 순간 학습을 멈추는 방법이다.", options:["O","X"], correctIndex:1,
        why:"기준은 훈련이 아니라 검증 점수다. 검증 점수가 떨어지기 시작하면 멈춘다.",
        alt:[ { prompt:"조기 종료는 검증 점수가 떨어지기 시작하면 학습을 멈추는 방법이다.", correctIndex:0 } ] }
    ],
    enemies:[
      { key:"overfitting-gramophone", name:"외운 곡만 트는 축음기", topic:"과적합과 일반화", leader:true, model:"gramophone", q:["overfitting-q0","overfitting-q1","overfitting-q2","overfitting-q3","overfitting-q4","overfitting-q5","overfitting-k1"] },
      { key:"overfitting-moth", name:"반만 읽은 나방", topic:"과소적합과 점수 읽기", model:"bookmoth", q:["overfitting-q6","overfitting-q7","overfitting-q8","overfitting-q9","overfitting-q10","overfitting-k0"] },
      { key:"overfitting-hourglass", name:"멈출 때를 재는 모래시계", topic:"과적합을 막는 방법", model:"hourglass", q:["overfitting-q11","overfitting-q12","overfitting-q13","overfitting-q14"] }
    ]
  },
  keyQuestions: [
    {id:"overfitting-k0",type:"mc",hard:true,prompt:"甲의 모델은 훈련 58점·검증 56점, 乙의 모델은 훈련 99점·검증 60점이다. 두 모델의 상태는?",
      options:["둘 다 과적합","甲은 과적합, 乙은 과소적합","甲은 과소적합, 乙은 과적합","둘 다 과소적합"],correctIndex:2,
      why:"甲은 훈련부터 낮아 덜 배웠다. 乙은 훈련만 높고 검증과 39점이나 벌어져 외운 것이다."},
    {id:"overfitting-k1",type:"mc",hard:true,prompt:"학습 1~5바퀴의 훈련 점수는 70·80·88·94·99, 검증 점수는 68·76·83·79·72다. 새 데이터에 가장 강할 모델은?",
      options:["3바퀴째","5바퀴째","1바퀴째","4바퀴째"],correctIndex:0,
      why:"검증 점수가 가장 높은 때를 고른다. 4바퀴째부터는 훈련만 오르고 검증이 떨어지니 과적합이다."}
  ],
  concepts: [
    { id:"overfit", name:"과적합과 일반화", q:["q0","q1","q2","q3","q6","q7","k0"], needs:["data-split","loss"], twin:["underfit"] },
    { id:"overfit-cause", name:"과적합의 원인", q:["q4","q5"], needs:["overfit"] },
    { id:"underfit", name:"과소적합", q:["q9","q10","k0"], needs:["training-loop"] },
    { id:"data-split", q:["q8"] },
    { id:"overfit-cure", name:"과적합을 막는 방법", q:["q11","q12","q13","q14","k1"], needs:["overfit-cause"] }
  ],
  combat: {names:["외운 곡만 트는 축음기","반만 읽은 나방","멈출 때를 재는 모래시계"],bigName:"잡음까지 똑같은 합주",atk:"타격",alt:"참격",
    pages:[{name:"지난번과 같은 음",of:"memorized-tune",dice:[{type:"타격",min:3,max:6}],fx:[{on:"win",give:"prot",n:1,to:"self"}],text:"[합 승리] 다음 막 보호 1."},
      {name:"앞쪽만 갉은 책",dice:[{type:"참격",min:2,max:5},{type:"회피",min:3,max:5}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."},
      {name:"아직 떨어지는 모래",of:"early-stop",dice:[{type:"방어",min:3,max:6},{type:"타격",min:2,max:4}],fx:[{on:"win",give:"bind",n:1}],text:"[합 승리] 다음 막 속박 1."}],
    big:{name:"잡음까지 똑같은 합주",of:"random-off",dice:[{type:"관통",min:6,max:10},{type:"타격",min:3,max:6}],fx:[{on:"hit",give:"para",n:1}],text:"[적중] 다음 막 마비 1."}},
  bodies: { "overfitting-gramophone":"machine", "overfitting-moth":"puppet", "overfitting-hourglass":"machine" },
  gifts: [
    { id:"noise-earplug", guestId:"overfitting", name:"잡음을 막는 귀마개", slot:"머리", art:"badge",
      text:"우연히 섞인 소리까지 외울 필요는 없다.", eff:{ on:"kill", do:"calm", k:2 } },
    { id:"stop-in-time", guestId:"overfitting", name:"제때 멈춘 모래시계", slot:"목", art:"hourglass",
      text:"다 떨어지기 전에 눕혀 두었다.", eff:{ on:"combo", n:3, do:"prot", k:1 } },
    { id:"mock-exam-stub", guestId:"overfitting", name:"모의고사 수험표", slot:"가슴", art:"page",
      text:"점수가 꺾이는 날을 알려 준다.", eff:{ on:"wrong", do:"haste", k:1 } },
  ],
  pages: [
    {id:"memorized-tune",name:"외운 그대로",cost:1,emotion:0,dice:[{type:"타격",min:3,max:6}],fx:[{on:"win",give:"prot",n:1,to:"self"}],text:"[합 승리] 다음 막 보호 1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"overfitting",flavor:"아는 곡이 나오면 한 음도 틀리지 않는다. 아는 곡이 나온다면."},
    {id:"early-stop",name:"조기 종료",cost:1,emotion:0,dice:[{type:"방어",min:4,max:7}],fx:[{on:"win",calm:2}],text:"[합 승리] 흐트러짐 2 회복.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"overfitting",flavor:"더 하면 나빠진다. 연필을 놓는 것도 공부다."},
    {id:"random-off",name:"무작위로 꺼 보기",cost:2,emotion:2,dice:[{type:"관통",min:2,max:5},{type:"타격",min:3,max:5}],fx:[{on:"hit",give:"para",n:1}],text:"[적중] 다음 막 마비 1.",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"overfitting",flavor:"오늘은 누가 쉴지 모른다. 그래서 모두가 배워 둔다."},
  ],
  keyPages: [
    {id:"rest-coat",name:"멈출 줄 아는 장서복",text:"한 바퀴 더 돌기 전에 숨을 고른다. 체력 +10.",perk:"hp10",stats:{hp:74,st:30,speed:[3,6]},coat:25,look:{hat:"Night",hand:"book",top:"Mage",cloth:"#a03a4a",body:"#3c1c26",hide:["cape"],props:[{name:"hourglass",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  ],
  imprint: {name:"조기 종료",good:[{dice:"전부",when:"until",n:6,k:[1,2]}],stain:[{dice:"전부",when:"until",n:6,k:[2,3]}],bad:[{dice:"전부",when:"from",n:7,k:[-2,-1]}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"memorized-tune",w:10},{k:"page",id:"early-stop",w:10},{k:"page",id:"random-off",w:6},{k:"key",id:"rest-coat",w:4}],
});
