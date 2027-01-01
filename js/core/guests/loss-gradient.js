/* 손님 「손실함수와 경사하강법」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"loss-gradient", floorId:"ai", concept:"손실함수와 경사하강법", subject:"AI 학개론", weakness:2, archetype:"beast", palette:"verdant", accessory:"lantern", book:39,
    sourceNote:"AI 학개론 · 6강 손실함수와 경사하강법 (12/24)",
    enemyHpMul:0.82,   /* 문제가 19개라 적 체력을 낮춤 */
    explanation:"손실함수는 AI의 답이 정답과 얼마나 다른지를 숫자 하나로 재는 자입니다. 차이를 보통 제곱해서 쓰는데, 크게 틀린 것을 더 크게 혼내기 위해서입니다. 학습의 목표는 이 손실이 가장 작아지는 다이얼(가중치·편향) 값을 찾는 것입니다. 경사하강법은 안개 낀 산에서 발밑의 기울기를 느끼며 내리막으로 한 걸음씩 가는 방법으로, 새 다이얼 값 = 지금 값 − (보폭 × 경사)입니다. 보폭이 학습률이며, 너무 크면 골짜기를 넘어 튀어 버리고 너무 작으면 학습이 끝나질 않습니다. 학습률처럼 사람이 정해 주는 설정값을 하이퍼파라미터라고 합니다. 역전파는 출력 쪽의 오차를 뒤로 거슬러 올라가며 다이얼마다 책임(경사)을 계산하는 과정입니다. 순전파 → 손실 계산 → 역전파 → 다이얼 수정, 이 한 바퀴를 수없이 반복하는 것이 학습입니다.",
    /* 알맞은 보폭(2026-12-24, 기믹 부품만): 한꺼번에 몰리면(학습률 큼) 튀어 오르고, 아무도 안 가면(학습률 작음) 숨을 고른다. 사서 주사위 1~2개가 알맞은 보폭. 혼자 남으면 튀지 않음(pals) */
    gimmick:{ rules:[
      { id:"overshoot", name:"큰 보폭", key:"loss-gradient-stag", when:{focus:3,pals:1}, do:{dice:1} },
      { id:"tiny-step", name:"멈춘 걸음", key:"loss-gradient-stag", when:{ignored:true}, do:{heal:0.08} }
    ] },
    questions:[
      { id:"loss-gradient-q0", type:"mc", prompt:"손실함수가 하는 일은?", options:["얼마나 틀렸는지를 숫자 하나로 잰다","다이얼의 개수를 늘린다","한 걸음의 크기를 정한다","정답을 데이터에 붙인다"], correctIndex:0,
        why:"답과 정답의 차이를 점수로 만든 것이 손실이다. 한 걸음의 크기는 학습률이 정한다." },
      { id:"loss-gradient-q1", type:"ox", prompt:"손실함수의 값이 클수록 AI가 정답에 가까운 답을 냈다는 뜻이다.", options:["O","X"], correctIndex:1,
        why:"손실은 틀린 정도라서 클수록 많이 틀린 것이다. 학습은 이 값을 0에 가깝게 줄인다.",
        alt:[ { prompt:"손실함수의 값이 클수록 AI의 답이 정답과 많이 다르다는 뜻이다.", correctIndex:0 } ] },
      { id:"loss-gradient-q2", type:"mc", prompt:"손실을 잴 때 정답과의 차이를 보통 제곱해서 쓰는 까닭은?", options:["다이얼 수를 줄이려고","순전파를 건너뛰려고","크게 틀린 것을 더 크게 혼내려고","학습률을 저절로 정하려고"], correctIndex:2,
        why:"차이가 1이면 1, 3이면 9가 된다. 크게 빗나간 답일수록 벌점이 훨씬 커진다." },
      { id:"loss-gradient-q3", type:"short", prompt:"AI의 답이 정답과 얼마나 다른지를 숫자 하나로 재는 함수를 (    )라고 한다.", answer:"손실함수", accept:["손실","loss","loss function","손실 함수(loss function)"],
        term:"용어", why:"틀린 정도를 재는 자가 손실함수다. 계산 결과를 켤지 말지 바꾸는 활성화 함수와 다르다." },
      { id:"loss-gradient-q4", type:"ox", prompt:"신경망 학습은 손실이 가장 작아지는 가중치·편향 값을 찾는 일이다.", options:["O","X"], correctIndex:0,
        why:"다이얼(가중치·편향) 값에 따라 손실이 달라진다. 학습은 손실의 최저점을 찾는 문제다.",
        alt:[ { prompt:"신경망 학습은 손실이 가장 커지는 가중치·편향 값을 찾는 일이다.", correctIndex:1 } ] },
      { id:"loss-gradient-q5", type:"mc", prompt:"경사하강법을 안개 낀 산에 빗댈 때, 골짜기로 가는 방법은?", options:["전체 지도를 보고 지름길로 간다","가장 높은 봉우리부터 오른다","안개가 걷힐 때까지 기다린다","발밑의 경사를 느끼고 내리막으로 한 걸음씩 간다"], correctIndex:3,
        why:"전체 지도는 없다. 지금 자리의 기울기만 알 수 있으니 내리막으로 한 걸음씩 되풀이한다." },
      { id:"loss-gradient-q6", type:"ox", prompt:"경사하강법은 경사의 반대쪽, 곧 손실이 줄어드는 쪽으로 다이얼을 돌린다.", options:["O","X"], correctIndex:0,
        why:"경사는 손실이 커지는 쪽과 정도를 알려 준다. 줄이려면 반대로 가야 해서 식에 빼기가 들어간다.",
        alt:[ { prompt:"경사하강법은 손실이 커지는 쪽으로 다이얼을 돌린다.", correctIndex:1 } ] },
      { id:"loss-gradient-q7", type:"mc", prompt:"경사하강법에서 새 다이얼 값을 구하는 식은?", options:["지금 값 + (보폭 × 경사)","지금 값 − (보폭 × 경사)","보폭 − (지금 값 × 경사)","지금 값 × 보폭 × 경사"], correctIndex:1,
        why:"내리막은 경사의 반대쪽이라 뺀다. 더하면 오르막으로 가서 손실이 커진다." },
      { id:"loss-gradient-q8", type:"short", prompt:"경사하강법에서 한 걸음의 크기(보폭)를 정하는 값을 (    )이라고 한다.", answer:"학습률", accept:["learning rate","학습률(learning rate)","러닝 레이트","러닝레이트"],
        term:"용어", why:"보폭이 학습률이다. 어느 쪽으로 갈지는 경사가, 얼마나 크게 갈지는 학습률이 정한다." },
      { id:"loss-gradient-q9", type:"mc", prompt:"학습률이 너무 크면 생기는 일은?", options:["달팽이처럼 느려 끝나질 않는다","경사가 늘 0이 된다","골짜기를 넘어 반대편으로 튄다","정답표가 사라진다"], correctIndex:2,
        why:"보폭이 크면 최저점을 지나쳐 튀고, 작으면 안전하지만 너무 느리다.",
        alt:[ { prompt:"학습률이 너무 작으면 생기는 일은?", correctIndex:0 } ] },
      { id:"loss-gradient-q10", type:"mc", prompt:"학습을 반복하는데 손실이 줄지 않고 크게 출렁이며 커진다. 학습률을 어떻게 해 볼까?", options:["더 크게 한다","그대로 두고 제곱을 뺀다","경사의 부호를 바꾼다","더 작게 한다"], correctIndex:3,
        why:"골짜기를 넘나들며 튀는 모습이라 보폭이 큰 것이다. 학습률을 줄여 본다." },
      { id:"loss-gradient-q11", type:"ox", prompt:"학습률은 AI가 학습하면서 스스로 배우는 값이다.", options:["O","X"], correctIndex:1,
        why:"학습률은 사람이 정해 주는 설정값이다. 학습으로 배우는 것은 가중치와 편향이다.",
        alt:[ { prompt:"학습률은 사람이 정해 주는 설정값이다.", correctIndex:0 } ] },
      { id:"loss-gradient-q12", type:"short", prompt:"학습률처럼 AI가 배우는 게 아니라 사람이 정해 주는 설정값을 (    )라고 한다.", answer:"하이퍼파라미터", accept:["hyperparameter","하이퍼 파라미터","하이퍼파라미터(hyperparameter)","하이퍼 매개변수","초매개변수"],
        term:"용어", why:"사람이 정하면 하이퍼파라미터, 학습으로 맞춰지는 가중치·편향은 파라미터다." },
      { id:"loss-gradient-q13", type:"mc", prompt:"역전파가 알아내려는 것은?", options:["다이얼마다 오차에 얼마나 책임이 있는지","데이터가 모두 몇 장인지","학습률을 얼마로 정할지","은닉층을 몇 겹 쌓을지"], correctIndex:0,
        why:"다이얼마다 오차에 기여한 몫(경사)을 계산한다. 학습률과 층 수는 사람이 정한다." },
      { id:"loss-gradient-q14", type:"ox", prompt:"역전파는 입력에서 출력 쪽으로 나아가며 답을 계산하는 과정이다.", options:["O","X"], correctIndex:1,
        why:"앞으로 답을 계산하는 것은 순전파다. 역전파는 출력의 오차에서 입력 쪽으로 거슬러 간다.",
        alt:[ { prompt:"역전파는 출력 쪽의 오차에서 입력 쪽으로 거슬러 올라가는 과정이다.", correctIndex:0 } ] },
      { id:"loss-gradient-q15", type:"mc", prompt:"학습 한 바퀴의 순서로 옳은 것은?", options:["역전파 → 순전파 → 다이얼 수정 → 손실 계산","순전파 → 손실 계산 → 역전파 → 다이얼 수정","손실 계산 → 다이얼 수정 → 순전파 → 역전파","순전파 → 역전파 → 손실 계산 → 다이얼 수정"], correctIndex:1,
        why:"답을 내야 틀린 정도를 재고, 재야 책임을 거꾸로 따지고, 따져야 고칠 수 있다." },
      { id:"loss-gradient-q16", type:"short", prompt:"출력 쪽의 오차를 뒤로 거슬러 올라가며 다이얼마다 책임을 계산하는 과정을 (    )라고 한다.", answer:"역전파", accept:["backpropagation","역전파(backpropagation)","backprop","오차역전파","오차 역전파","백프로파게이션"],
        term:"용어", why:"오차를 뒤로 보내니 역전파다. 입력이 앞으로 흘러 답이 나오는 순전파와 방향이 반대다." }
    ],
    enemies:[
      { key:"loss-gradient-stag", name:"골짜기를 뛰어넘는 사슴", topic:"경사하강법과 학습률", leader:true, model:"stag", q:["loss-gradient-q5","loss-gradient-q6","loss-gradient-q7","loss-gradient-q8","loss-gradient-q9","loss-gradient-q10","loss-gradient-q11","loss-gradient-k0"] },
      { key:"loss-gradient-ruler", name:"빗나간 만큼 재는 꼬마", topic:"손실함수", model:"imp", q:["loss-gradient-q0","loss-gradient-q1","loss-gradient-q2","loss-gradient-q3","loss-gradient-k1"] },
      { key:"loss-gradient-cook", name:"접시를 되돌리는 요리사", topic:"역전파와 학습의 한 바퀴", q:["loss-gradient-q4","loss-gradient-q12","loss-gradient-q13","loss-gradient-q14","loss-gradient-q15","loss-gradient-q16"] }
    ]
  },
  keyQuestions: [
    {id:"loss-gradient-k0",type:"mc",hard:true,prompt:"어떤 가중치의 지금 값이 5, 경사가 4, 학습률이 0.5다. 경사하강법으로 한 번 고친 값은?",
      options:["7","1","3","4.5"],correctIndex:2,
      why:"5 − (0.5 × 4) = 3이다. 7은 더해서 오르막으로 간 값, 1은 학습률을 빠뜨린 값이다."},
    {id:"loss-gradient-k1",type:"mc",hard:true,prompt:"진짜 집값은 5억과 4억인데 AI는 3억과 5억이라 했다. 차이(억)를 저마다 제곱해 더한 손실은?",
      options:["5","3","1","9"],correctIndex:0,
      why:"차이는 2와 1이라 4 + 1 = 5다. 3은 제곱을 빠뜨린 값, 9는 먼저 더하고 제곱한 값이다."}
  ],
  concepts: [
    { id:"loss", name:"손실함수", q:["q0","q1","q2","q3","q4","k1"], needs:["training-loop"] },
    { id:"descent", name:"경사하강법", q:["q5","q6","q7","k0"], needs:["loss"] },
    { id:"learning-rate", name:"학습률과 하이퍼파라미터", q:["q8","q9","q10","q11","q12"], needs:["descent"] },
    { id:"backprop", name:"역전파", q:["q13","q14","q15","q16"], needs:["forward-pass","descent"], twin:["forward-pass"] }
  ],
  combat: {names:["골짜기를 뛰어넘는 사슴","빗나간 만큼 재는 꼬마","접시를 되돌리는 요리사"],bigName:"골짜기를 넘어 버린 도약",atk:"타격",alt:"관통",
    pages:[{name:"더듬는 발굽",of:"right-stride",dice:[{type:"관통",min:3,max:6}],fx:[{on:"win",give:"haste",n:1,to:"self"}],text:"[합 승리] 다음 막 신속 1."},
      {name:"두 뼘 빗나감",of:"measured-miss",dice:[{type:"참격",min:2,max:5},{type:"방어",min:2,max:5}],fx:[{on:"hit",give:"frag",n:1}],text:"[적중] 다음 막 무방비 1."},
      {name:"누가 간을 봤지",of:"blame-backward",dice:[{type:"방어",min:3,max:6},{type:"타격",min:2,max:4}],fx:[{on:"win",give:"feeble",n:1}],text:"[합 승리] 다음 막 허약 1."}],
    big:{name:"골짜기를 넘어 버린 도약",of:"right-stride",dice:[{type:"관통",min:6,max:10},{type:"타격",min:3,max:6}],fx:[{on:"hit",give:"bind",n:1}],text:"[적중] 다음 막 속박 1."}},
  bodies: { "loss-gradient-stag":"puppet", "loss-gradient-ruler":"puppet", "loss-gradient-cook":"human" },
  gifts: [
    { id:"downhill-shoes", guestId:"loss-gradient", name:"내리막을 아는 신", slot:"발", art:"stairs",
      text:"멀리 보이지 않아도 어느 쪽이 낮은지는 발바닥이 안다.", eff:{ on:"win", do:"haste", k:1 } },
    { id:"miss-monocle", guestId:"loss-gradient", name:"빗나감을 재는 외알 안경", slot:"눈", art:"lens",
      text:"맞았는지가 아니라 얼마나 빗나갔는지를 본다.", eff:{ on:"wrong", do:"str", k:1 } },
    { id:"backward-ledger", guestId:"loss-gradient", name:"뒤에서부터 쓰는 장부", slot:"등", art:"page",
      text:"마지막 줄에서 첫 줄로. 몫은 저마다 다르다.", eff:{ on:"lose", do:"prot", k:1 } },
  ],
  pages: [
    {id:"measured-miss",name:"빗나간 만큼",cost:1,emotion:0,dice:[{type:"참격",min:3,max:6}],fx:[{on:"lose",draw:1}],text:"[합 패배] 다음 막 책장 1장.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"loss-gradient",flavor:"틀렸다는 말로는 모자라다. 얼마나 틀렸는지 알아야 다음이 있다."},
    {id:"right-stride",name:"알맞은 보폭",cost:1,emotion:0,dice:[{type:"관통",min:4,max:5}],fx:[{on:"win",give:"haste",n:1,to:"self"}],text:"[합 승리] 다음 막 신속 1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"loss-gradient",flavor:"크면 넘어가고 작으면 해가 진다. 한 뼘 반."},
    {id:"blame-backward",name:"거꾸로 묻는 책임",cost:2,emotion:2,dice:[{type:"방어",min:3,max:5},{type:"타격",min:3,max:5}],fx:[{on:"win",give:"feeble",n:1}],text:"[합 승리] 다음 막 허약 1.",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"loss-gradient",flavor:"접시에서 요리사로, 요리사에서 재료로."},
    /* 하산의 장서복 전용: 등불로 발밑을 좌우로 비추고 딛는 모션(js/stage/moves.js slopeBlock) */
    {id:"step-in-fog",name:"안개 속의 한 걸음",cost:1,emotion:0,dice:[{type:"방어",min:4,max:7}],fx:[{on:"win",give:"haste",n:2,to:"self"}],text:"[합 승리] 다음 막 신속 2.",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"loss-gradient",exclusiveKey:"descent-coat",flavor:"지도는 없다. 등불이 닿는 데까지만 보고, 낮은 쪽에 발을 놓는다."},
  ],
  keyPages: [
    {id:"descent-coat",name:"하산의 장서복",text:"발밑을 비춘 뒤에 내딛는다. 「안개 속의 한 걸음」을 쓴 막엔 공격 주사위 +2.",perk:"none",stats:{hp:73,st:31,speed:[3,6]},passive:{exclusiveAdd:2,page:"step-in-fog"},coat:24,exclusivePage:"step-in-fog",look:{hat:"Cap",hand:"lantern",top:"Rogue",cloth:"#5c8a5a",body:"#2c4434",hide:["cape"],props:[{name:"scroll",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  ],
  imprint: {name:"틀린 만큼 고치기",good:[{on:"lose",do:"str",k:[2,3]}],stain:[{on:"lose",do:"str",k:[3,4]}],bad:[{on:"win",do:"jolt",k:[3,2]}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"measured-miss",w:10},{k:"page",id:"right-stride",w:10},{k:"page",id:"blame-backward",w:6},{k:"page",id:"step-in-fog",w:6},{k:"key",id:"descent-coat",w:4}],
});
