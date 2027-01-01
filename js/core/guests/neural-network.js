/* 손님 「신경망 기초」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"neural-network", floorId:"ai", concept:"신경망 기초", subject:"AI 학개론", weakness:1, archetype:"scholar", palette:"rust", accessory:"chain", book:38,
    sourceNote:"AI 학개론 · 5강 신경망 기초 (12/23)",
    enemyHpMul:0.95,   /* 쉬움(1) 손님인데 문제가 17개라 적 체력을 낮춤 */
    explanation:"뉴런(퍼셉트론)은 숫자 여러 개를 받아 계산하고 숫자 하나를 내보내는 작은 계산기로, 뇌에서 아이디어만 빌렸을 뿐 실제 뇌와는 많이 다릅니다. 계산은 (입력 × 가중치)를 다 더하고 + 편향이며, 가중치는 입력이 얼마나 중요한지, 편향은 입력과 상관없는 기본 성향입니다. AI가 학습한다는 것은 층 수를 바꾸는 게 아니라 이 가중치와 편향을 알맞게 맞추는 일입니다. 활성화 함수는 결과를 변환하는 스위치로, 없으면 몇 겹을 쌓아도 직선 하나짜리 계산밖에 못 합니다(ReLU: 0보다 작으면 0, 아니면 그대로 / 시그모이드: 0~1 사이로 누름). 층은 입력층 → 은닉층(특징을 뽑음) → 출력층(최종 답)이고 은닉층이 많이 쌓이면 딥러닝입니다. 입력이 앞으로 흘러 답이 나오는 과정이 순전파이며, 처음엔 다이얼이 아무렇게나 맞춰져 있어 엉터리 답이 나옵니다.",
    gimmick:{ cut:{ key:"neural-network-gate", at:4 } },   /* 약한 신호 자르기(2026-12-23, ReLU): 값 4 이하로 들어온 공격은 체력 피해 0. 정답·흐트러짐이면 통함 */
    questions:[
      { id:"neural-network-q0", type:"mc", prompt:"신경망의 뉴런(퍼셉트론)이 하는 일은?", options:["숫자 하나를 받아 사진으로 바꾼다","숫자 여러 개를 받아 계산하고 숫자 하나를 내보낸다","정답표를 데이터에 붙인다","사람의 생각을 그대로 복제한다"], correctIndex:1,
        why:"뉴런은 숫자 여러 개를 받아 계산하고 숫자 하나를 내보내는 작은 계산기다." },
      { id:"neural-network-q1", type:"ox", prompt:"신경망은 사람의 뇌를 그대로 복제한 것이다.", options:["O","X"], correctIndex:1,
        why:"뇌의 신경세포에서 아이디어만 빌렸다. 하는 일은 곱하고 더하는 계산이라 실제 뇌와 많이 다르다.",
        alt:[ { prompt:"신경망은 뇌의 신경세포에서 아이디어만 빌려 왔고, 실제 뇌와는 많이 다르다.", correctIndex:0 } ] },
      { id:"neural-network-q2", type:"short", prompt:"뉴런에서 각 입력이 얼마나 중요한지 정하는 숫자를 (    )라고 한다.", answer:"가중치", accept:["weight","가중치(weight)","웨이트"],
        term:"용어", why:"입력마다 곱해서 중요도를 정하는 숫자가 가중치다. 편향은 입력과 상관없이 더하는 숫자다." },
      { id:"neural-network-q3", type:"mc", prompt:"입력과 상관없이 '기본적으로 얼마나 가고 싶은가' 같은 성향을 나타내는 숫자는?", options:["가중치","픽셀","편향","출력"], correctIndex:2,
        why:"가중치는 입력마다 얼마나 중요한지, 편향은 입력과 상관없는 기본 성향이다.",
        alt:[ { prompt:"날씨는 중요하고 간식 종류는 덜 중요하다는 것처럼, 입력의 중요도를 나타내는 숫자는?", correctIndex:0 } ] },
      { id:"neural-network-q4", type:"mc", prompt:"뉴런 하나가 하는 계산으로 옳은 것은?", options:["(입력 × 가중치)를 다 더하고 + 편향","(입력 × 편향)을 다 더하고 + 가중치","입력을 다 더하고 ÷ 층 수","가중치를 다 더하고 × 편향"], correctIndex:0,
        why:"입력마다 가중치를 곱해 모두 더하고, 마지막에 편향을 한 번 더한다." },
      { id:"neural-network-q5", type:"ox", prompt:"신경망이 학습한다는 것은 층 수를 늘리는 일이다.", options:["O","X"], correctIndex:1,
        why:"층 수는 사람이 미리 정한다. 학습으로 바뀌는 것은 가중치와 편향의 값이다.",
        alt:[ { prompt:"신경망이 학습한다는 것은 가중치와 편향을 알맞게 맞추는 일이다.", correctIndex:0 } ] },
      { id:"neural-network-q6", type:"mc", prompt:"'소풍 갈까?'를 정하는 뉴런에서 날씨를 간식 종류보다 훨씬 중요하게 보려면?", options:["날씨의 가중치를 크게 한다","간식의 가중치를 크게 한다","출력층을 없앤다","날씨 정보를 빼고 계산한다"], correctIndex:0,
        why:"가중치가 클수록 그 입력이 결과를 더 크게 움직인다. 날씨를 중요하게 보려면 날씨의 가중치를 키운다." },
      { id:"neural-network-q7", type:"short", prompt:"뉴런의 계산 결과를 변환해서, 켜질지 말지 정하는 스위치 같은 함수를 (    ) 함수라고 한다.", answer:"활성화", accept:["활성화 함수","activation","activation function","활성화함수"],
        term:"용어", why:"계산 결과를 켤지 말지 바꿔 주는 스위치가 활성화 함수다. ReLU와 시그모이드가 예다." },
      { id:"neural-network-q8", type:"mc", prompt:"활성화 함수가 없으면 뉴런을 여러 겹 쌓아도 어떻게 되나?", options:["곡선 같은 복잡한 패턴을 더 잘 배운다","직선 하나짜리 단순한 계산밖에 못 한다","정답이 저절로 붙는다","입력층이 사라진다"], correctIndex:1,
        why:"곱하고 더하기만 하면 몇 겹을 쌓아도 직선 하나와 같다. 활성화 함수가 있어야 곡선을 배운다." },
      { id:"neural-network-q9", type:"mc", prompt:"ReLU에 −3을 넣으면 나오는 값은?", options:["0","3","−3","1"], correctIndex:0,
        why:"ReLU는 0보다 작으면 0, 아니면 그대로 내보낸다. −3은 0, 3은 3이 된다.",
        alt:[ { prompt:"ReLU에 3을 넣으면 나오는 값은?", correctIndex:1 } ] },
      { id:"neural-network-q10", type:"ox", prompt:"시그모이드는 결과를 0과 1 사이로 눌러 주는 활성화 함수다.", options:["O","X"], correctIndex:0,
        why:"시그모이드는 0~1 사이로 누른다. 0보다 작으면 0, 아니면 그대로인 것은 ReLU다.",
        alt:[ { prompt:"시그모이드는 0보다 작으면 0, 아니면 그대로 내보내는 활성화 함수다.", correctIndex:1 } ] },
      { id:"neural-network-q11", type:"mc", prompt:"중간에서 특징을 뽑아내고, 겹이 여러 개일 수 있는 층은?", options:["입력층","은닉층","출력층","정답층"], correctIndex:1,
        why:"입력층이 받고, 은닉층이 중간에서 특징을 뽑고, 출력층이 최종 답을 낸다.",
        alt:[ { prompt:"'고양이 90%, 강아지 10%'처럼 최종 답이 나오는 층은?", correctIndex:2 } ] },
      { id:"neural-network-q12", type:"ox", prompt:"은닉층이 많이 쌓인 신경망으로 배우는 것이 딥러닝이다.", options:["O","X"], correctIndex:0,
        why:"은닉층을 많이 쌓아 깊어진 신경망이 딥러닝의 ‘딥’이다." },
      { id:"neural-network-q13", type:"short", prompt:"데이터가 입력층 → 은닉층 → 출력층으로 한 방향으로 흘러가 답이 나오는 과정을 (    )라고 한다.", answer:"순전파", accept:["forward","순전파(forward)","순방향 전파","forward propagation","포워드"],
        term:"용어", why:"입력에서 출력 쪽 순방향으로 흘러 답이 나오는 것이 순전파(forward)다." },
      { id:"neural-network-q14", type:"ox", prompt:"신경망은 학습하기 전 처음부터 알맞은 답을 내놓는다.", options:["O","X"], correctIndex:1,
        why:"처음에는 가중치와 편향이 아무 값이라 답도 엉터리다. 학습하면서 알맞게 맞춰 간다.",
        alt:[ { prompt:"처음엔 다이얼이 아무렇게나 맞춰져 있어 신경망이 엉터리 답을 내놓는다.", correctIndex:0 } ] },
      { id:"neural-network-q15", type:"short", prompt:"뉴런의 계산: (입력 × 가중치)를 다 더하고 + (    )", answer:"편향", accept:["bias","편향(bias)","바이어스"],
        term:"용어", why:"가중치를 곱해 다 더한 뒤 마지막에 더하는 숫자가 편향(bias)이다. 입력과 상관없는 기본 성향이다." }
    ],
    enemies:[
      { key:"neural-network-neuron", name:"소풍을 셈하는 계산기", topic:"뉴런: 가중치와 편향", leader:true, model:"workshop", q:["neural-network-q0","neural-network-q1","neural-network-q2","neural-network-q3","neural-network-q4","neural-network-q6","neural-network-q15","neural-network-k1"] },
      { key:"neural-network-gate", name:"작은 소리를 자르는 문", topic:"활성화 함수: ReLU와 시그모이드", model:"gate", q:["neural-network-q7","neural-network-q8","neural-network-q9","neural-network-q10"] },
      { key:"neural-network-layers", name:"층층이 넘기는 서랍장", topic:"층과 순전파, 학습의 뜻", model:"server", q:["neural-network-q5","neural-network-q11","neural-network-q12","neural-network-q13","neural-network-q14","neural-network-k0"] }
    ]
  },
  keyQuestions: [
    {id:"neural-network-k0",type:"mc",hard:true,prompt:"입력이 2와 3, 가중치가 각각 4와 −1, 편향이 1이다. 활성화 함수를 거치기 전의 값은?",
      options:["5","6","12","16"],correctIndex:1,
      why:"(2×4) + (3×−1) = 8 − 3 = 5, 여기에 편향 1을 더해 6이다. 5는 편향을 빠뜨린 값이다."},
    {id:"neural-network-k1",type:"mc",hard:true,prompt:"입력이 1과 2, 가중치가 각각 1과 −3, 편향이 2이고 활성화 함수는 ReLU다. 뉴런이 내보내는 값은?",
      options:["−3","3","2","0"],correctIndex:3,
      why:"(1×1) + (2×−3) + 2 = −3이다. ReLU는 0보다 작으면 0으로 바꾸므로 0이 나온다."}
  ],
  concepts: [
    { id:"neuron", name:"뉴런의 계산", q:["q0","q1","q4","q15","k0","k1"], needs:["deep-layers"] },
    { id:"weight-bias", name:"가중치와 편향", q:["q2","q3","q6","q15"], needs:["neuron"] },
    { id:"activation", name:"활성화 함수", q:["q7","q8","q9","q10","k1"], needs:["neuron"] },
    { id:"forward-pass", name:"층과 순전파", q:["q11","q12","q13"], needs:["neuron"] },
    { id:"nn-learning", name:"신경망이 배운다는 것", q:["q5","q14"], needs:["weight-bias","training-loop"] }
  ],
  combat: {names:["소풍을 셈하는 계산기","작은 소리를 자르는 문","층층이 넘기는 서랍장"],bigName:"엉터리로 맞춘 다이얼",atk:"타격",alt:"관통",
    pages:[{name:"갈까, 말까",of:"importance-dial",dice:[{type:"타격",min:2,max:5},{type:"방어",min:3,max:5}],fx:[{on:"win",give:"str",n:1,to:"self"}],text:"[합 승리] 다음 막 힘 1."},
      {name:"잘려 나간 신호",of:"over-threshold",dice:[{type:"방어",min:3,max:6},{type:"관통",min:2,max:4}],fx:[{on:"win",give:"feeble",n:1}],text:"[합 승리] 다음 막 허약 1."},
      {name:"다음 칸으로",of:"forward-pass",dice:[{type:"참격",min:2,max:4},{type:"관통",min:2,max:5}],fx:[{on:"use",give:"haste",n:1,to:"self"}],text:"[사용 시] 다음 막 신속 1."}],
    big:{name:"엉터리로 맞춘 다이얼",of:"importance-dial",dice:[{type:"타격",min:6,max:10},{type:"관통",min:3,max:6}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."}},
  bodies: { "neural-network-neuron":"machine", "neural-network-gate":"machine", "neural-network-layers":"machine" },
  gifts: [
    { id:"weather-dial", guestId:"neural-network", name:"날씨의 다이얼", slot:"손", art:"knob",
      text:"끝까지 돌리지 않는다. 중요한 만큼만.", eff:{ on:"hurt", do:"str", k:1 } },
    { id:"threshold-key", guestId:"neural-network", name:"문턱의 열쇠", slot:"목", art:"key",
      text:"약한 소리에는 돌아가지 않는 열쇠.", eff:{ on:"break", do:"draw", k:1 } },
    { id:"layered-steps", guestId:"neural-network", name:"층층이 내려가는 계단", slot:"발", art:"stairs",
      text:"들어온 것은 앞으로만 간다.", eff:{ on:"correct", do:"haste", k:1 } },
  ],
  pages: [
    {id:"importance-dial",name:"중요도 다이얼",cost:1,emotion:0,dice:[{type:"타격",min:3,max:6}],fx:[{on:"win",give:"str",n:1,to:"self"}],text:"[합 승리] 다음 막 힘 1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"neural-network",flavor:"날씨는 크게, 간식은 작게. 돌린 만큼 답이 바뀐다."},
    {id:"over-threshold",name:"문턱을 넘는 신호",cost:2,emotion:1,dice:[{type:"관통",min:5,max:8}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"neural-network",flavor:"약한 것은 0이 된다. 그러니 세게."},
    {id:"forward-pass",name:"앞으로 흐르는 답",cost:2,emotion:2,dice:[{type:"참격",min:2,max:4},{type:"관통",min:3,max:5}],fx:[{on:"use",give:"haste",n:1,to:"self"}],text:"[사용 시] 다음 막 신속 1.",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"neural-network",flavor:"입력에서 은닉으로, 은닉에서 출력으로. 되돌아보지 않는다."},
  ],
  keyPages: [
    {id:"dial-coat",name:"다이얼을 맞추는 장서복",text:"조금 돌리고, 덜 틀리는 쪽에 멈춘다. 흐트러짐 피해 +10%.",perk:"stagger10",stats:{hp:74,st:30,speed:[3,6]},coat:23,look:{hat:"Watch",hand:"sword",top:"Knight",cloth:"#a8573a",body:"#4a2a20",hide:["cape"],props:[{name:"clock",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  ],
  imprint: {name:"약한 신호",good:[{foe:true,k:-1,only:"max"},{on:"scene",n:3,do:"calm",k:[0,3]}],stain:[{foe:true,k:-2,only:"max"},{on:"scene",n:3,do:"calm",k:[0,3]}],bad:[{dice:"공격",k:[-3,-2],only:"max"}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"importance-dial",w:10},{k:"page",id:"over-threshold",w:10},{k:"page",id:"forward-pass",w:6},{k:"key",id:"dial-coat",w:4}],
});
