/* 손님 「신경망의 대서고」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"network-boss", floorId:"ai", concept:"신경망의 대서고", subject:"AI 학개론", weakness:2, archetype:"beast", palette:"teal", accessory:"orb", book:83,
    boss:{ parts:["cnn","rnn-sequence","transformer"], title:"신경망" },
    sourceNote:"AI 학개론 · 8~10강 CNN·RNN·트랜스포머 총정리 (보스)",
    enemyHpMul:0.76,   /* 딸린 깃눈 둘이 나오는 만큼 (2026-12-29 시뮬) */
    explanation:"같은 신경망도 무엇을 읽느냐에 따라 모양이 달라집니다. CNN은 사진 담당으로, 작은 필터 하나를 사진 전체에 밀며 무늬를 찾고(합성곱 → 특징 맵) 풀링으로 핵심만 남겨 줄입니다. 앞쪽 층은 선, 뒤쪽 층은 전체를 봅니다. RNN은 순서가 의미인 시퀀스 담당으로, 단어를 하나씩 읽으며 은닉 상태라는 메모를 고쳐 씁니다. 같은 가중치를 되풀이해 쓰지만 앞 내용을 잊는 장기 의존성 문제와 기울기 소실이 있고 느립니다. LSTM·GRU는 게이트로 오래 간직할 것을 고릅니다. 트랜스포머는 모든 단어를 한꺼번에 보며 어텐션으로 중요한 단어끼리 직접 잇습니다. 병렬 처리라 빠르고, 잃어버린 순서는 위치 인코딩으로 채웁니다. 인코더는 이해, 디코더는 생성을 맡아 BERT는 인코더, GPT는 디코더만 씁니다.",
    /* 떨어지는 깃눈(2026-12-29, 기믹 부품만): 몸이 절반이 되면 꼬리에서 눈 달린 깃 둘이 떨어져 나와 함께 본다. 보스 책장이 이 중 하나를 데려온다 */
    gimmick:{ rules:[ { id:"fallen-eyes", name:"떨어지는 깃눈", key:"network-boss-peacock", when:{hpBelow:0.5}, do:{spawn:{n:2,hp:0.12,name:"떨어진 깃눈",model:"sidelong"}}, answer:"any" } ] },
    questions:[
      { id:"network-boss-q0", type:"mc", prompt:"하려는 일과 어울리는 신경망을 바르게 짝지은 것은?", options:["X-ray 사진 판독 – RNN","한 글자씩 메모하며 글 읽기 – CNN","X-ray 사진 판독 – CNN","사진 무늬 찾기 – LSTM"], correctIndex:2,
        why:"사진의 무늬는 CNN, 순서대로 읽으며 메모하는 일은 RNN이 맡는다." },
      { id:"network-boss-q1", type:"ox", prompt:"흑백 사진에서 한 점의 밝기 숫자가 250이면 거의 검은 점이다.", options:["O","X"], correctIndex:1,
        why:"숫자가 클수록 밝다. 255가 흰색이니 250은 거의 흰 점이다.",
        alt:[ { prompt:"흑백 사진에서 한 점의 밝기 숫자가 250이면 거의 흰 점이다.", correctIndex:0 } ] },
      { id:"network-boss-q2", type:"mc", prompt:"CNN의 필터와 RNN의 가중치에 공통된 점은?", options:["하나를 여러 자리에서 되풀이해 쓴다","사람이 값을 정해 준다","자리마다 새로 만든다","한 번 쓰고 버린다"], correctIndex:0,
        why:"필터는 사진의 모든 자리에, RNN의 가중치는 모든 단어에 다시 쓴다. 그래서 다이얼 수가 줄어든다." },
      { id:"network-boss-q3", type:"mc", prompt:"특징 맵에 적혀 있는 것은?", options:["사진을 찍은 날짜","필터가 찾는 무늬가 어디에 있는지","단어마다 붙인 번호표","지금까지 읽은 줄거리"], correctIndex:1,
        why:"필터로 훑은 결과 지도가 특징 맵이다. 번호표는 위치 인코딩, 줄거리는 은닉 상태다." },
      { id:"network-boss-q4", type:"ox", prompt:"사진 속 고양이가 옆으로 옮겨 가면 CNN은 그 자리의 필터를 새로 배워야 한다.", options:["O","X"], correctIndex:1,
        why:"같은 필터가 사진 전체를 훑으니 무늬가 어디 있든 찾는다. 일반 신경망이라면 헷갈릴 일이다." },
      { id:"network-boss-q5", type:"short", prompt:"2×2 칸에서 가장 큰 값만 남기듯, 핵심만 남기고 크기를 줄이는 일을 (    )이라고 한다.", answer:"풀링", accept:["pooling","최대 풀링","최대풀링","맥스 풀링","max pooling","풀링(pooling)"],
        term:"용어", why:"무늬를 찾는 합성곱 다음에 풀링으로 줄인다. 위치가 살짝 달라져도 덜 흔들린다." },
      { id:"network-boss-q6", type:"mc", prompt:"고양이를 볼 때 CNN 층의 순서로 알맞은 것은?", options:["전체 → 부품 → 선","부품 → 선 → 전체","선 → 전체 → 부품","선 → 부품 → 전체"], correctIndex:3, fixed:true,
        why:"앞쪽 층이 선·모서리를, 중간 층이 눈·귀를, 뒤쪽 층이 고양이 전체를 알아본다." },
      { id:"network-boss-q7", type:"ox", prompt:"문장의 낱말 순서를 섞어도 시퀀스 데이터의 뜻은 그대로다.", options:["O","X"], correctIndex:1,
        why:"시퀀스는 순서가 의미인 데이터다. 누가 누구를 물었는지가 순서로 갈린다." },
      { id:"network-boss-q8", type:"mc", prompt:"은닉 상태와 어텐션을 바르게 견준 것은?", options:["둘 다 사진을 줄이는 방법이다","은닉 상태는 고쳐 쓰는 메모, 어텐션은 단어끼리 직접 매기는 점수다","은닉 상태는 점수, 어텐션은 메모다","둘 다 순서 번호표다"], correctIndex:1,
        why:"RNN은 메모 한 장에 앞 내용을 담아 나르고, 트랜스포머는 필요한 단어를 바로 찾아본다." },
      { id:"network-boss-q9", type:"mc", prompt:"긴 글의 첫머리를 잊는 RNN에 문(게이트)을 달아 고친 것은?", options:["BERT","최대 풀링","LSTM","합성곱"], correctIndex:2,
        why:"LSTM과 GRU는 간직할 것과 지울 것을 고르는 문이 있다. 그래도 단어는 여전히 차례로 읽는다." },
      { id:"network-boss-q10", type:"ox", prompt:"기울기 소실은 오차 신호가 거꾸로 전달될수록 약해져 앞쪽이 잘 배우지 못하는 문제다.", options:["O","X"], correctIndex:0,
        why:"단어가 많으면 거꾸로 갈 길이 길다. 신호가 도착하기 전에 거의 사라진다." },
      { id:"network-boss-q11", type:"mc", prompt:"챕터마다 사람을 한 명씩 붙여 책을 동시에 읽는 모습에 견줄 수 있는 것은?", options:["RNN의 순환","최대 풀링","게이트","트랜스포머의 병렬 처리"], correctIndex:3,
        why:"한 사람이 첫 장부터 읽으면 RNN, 모두가 동시에 읽으면 병렬 처리다." },
      { id:"network-boss-q12", type:"ox", prompt:"LSTM은 모든 단어를 동시에 처리하므로 GPU를 트랜스포머만큼 잘 쓴다.", options:["O","X"], correctIndex:1,
        why:"LSTM도 앞 메모가 나와야 다음 단어를 읽는다. 모든 단어를 동시에 처리하는 쪽은 트랜스포머다." },
      { id:"network-boss-q13", type:"mc", prompt:"RNN에는 없어도 되지만 트랜스포머에는 꼭 필요한 순서 장치는?", options:["위치 인코딩","은닉 상태","특징 맵","필터"], correctIndex:0,
        why:"RNN은 차례로 읽어 순서를 저절로 안다. 한꺼번에 보는 트랜스포머는 번호표를 붙여야 한다." },
      { id:"network-boss-q14", type:"ox", prompt:"한 단어의 어텐션 가중치가 이미 두 단어에 60%와 30%로 갔다면 나머지 단어들의 몫은 모두 합쳐 10%다.", options:["O","X"], correctIndex:0,
        why:"가중치의 합은 100%다. 100-60-30=10%를 나머지가 나눠 갖는다." },
      { id:"network-boss-q15", type:"mc", prompt:"글을 지어내는 GPT와 글을 이해하는 BERT가 쓰는 부분은?", options:["GPT 인코더, BERT 디코더","둘 다 인코더","GPT 디코더, BERT 인코더","둘 다 인코더와 디코더"], correctIndex:2,
        why:"디코더는 생성, 인코더는 이해 담당이다. 둘 다 쓰는 것은 번역기다." },
      { id:"network-boss-q16", type:"short", prompt:"2017년 논문 「Attention Is All You Need」에서 나온, ChatGPT의 뼈대가 된 신경망은 (    )다.", answer:"트랜스포머", accept:["transformer","트랜스포머(transformer)","트렌스포머"],
        term:"용어", why:"제목 그대로 어텐션을 중심에 놓은 신경망이다. ChatGPT의 T가 이것이다." }
    ],
    enemies:[
      { key:"network-boss-peacock", name:"모든 말과 눈을 맞추는 공작", topic:"CNN·RNN·트랜스포머", leader:true, solo:3, model:"peacock",
        q:["network-boss-q0","network-boss-q1","network-boss-q2","network-boss-q3","network-boss-q4","network-boss-q5","network-boss-q6","network-boss-q7","network-boss-q8","network-boss-q9","network-boss-q10","network-boss-q11","network-boss-q12","network-boss-q13","network-boss-q14","network-boss-q15","network-boss-q16","network-boss-k0","network-boss-k1"] }
    ]
  },
  keyQuestions: [
    {id:"network-boss-k0",type:"mc",hard:true,prompt:"甲은 아주 긴 소설의 첫 장과 끝 장을 잇는 질문에 답하면서, 여러 GPU로 빨리 학습하는 모델이 필요하다. 알맞은 선택은?",
      options:["필터를 늘린 CNN","은닉 상태를 줄인 RNN","게이트를 단 LSTM","위치 인코딩을 붙인 트랜스포머"],correctIndex:3,
      why:"먼 단어를 바로 잇고 동시에 처리하는 것은 트랜스포머다. LSTM은 덜 잊지만 여전히 차례로 읽는다."},
    {id:"network-boss-k1",type:"mc",hard:true,prompt:"가로 16칸, 세로 16칸인 특징 맵에 2×2 최대 풀링을 두 번 했다(칸은 겹치지 않는다). 남는 숫자는 몇 개인가?",
      options:["16개","64개","128개","4개"],correctIndex:0,
      why:"한 번에 1/4씩 줄어 256 → 64 → 16개다. 64는 한 번만 했을 때의 값이다."}
  ],
  concepts: [
    { id:"pixel", q:["q1"] },
    { id:"convolution", q:["q2","q3","q4"] },
    { id:"pooling", q:["q5","k1"] },
    { id:"cnn-layers", q:["q0","q6"] },
    { id:"sequence", q:["q7"] },
    { id:"hidden-state", q:["q2","q8"] },
    { id:"long-dependency", q:["q10","k0"] },
    { id:"lstm-gate", q:["q9","q12"] },
    { id:"attention", q:["q8","q14"] },
    { id:"parallel", q:["q11","q12","k0"] },
    { id:"position-code", q:["q13"] },
    { id:"encoder-decoder", q:["q15","q16"] }
  ],
  combat: {names:["모든 말과 눈을 맞추는 공작","떨어진 깃눈","잉크를 두른 깃"],bigName:"일제히 뜨는 눈",atk:"관통",alt:"참격",
    pages:[{name:"훑고 지나가는 눈",of:"fallen-eye",dice:[{type:"관통",min:2,max:5}],fx:[{on:"hit",give:"mark",n:2}],text:"[적중] 표식 2."},
      {name:"번진 앞줄",of:"ink-necklace",dice:[{type:"참격",min:2,max:3},{type:"관통",min:2,max:4}],fx:[{on:"hit",give:"bleed",n:1}],text:"[적중] 출혈 1."},
      {name:"접어 세운 꼬리",dice:[{type:"방어",min:3,max:6},{type:"관통",min:2,max:4}],fx:[{on:"win",give:"prot",n:1,to:"self"}],text:"[합 승리] 다음 막 보호 1."}],
    big:{name:"일제히 뜨는 눈",of:"hundred-gazes",dice:[{type:"관통",min:5,max:9},{type:"타격",min:2,max:5}],fx:[{on:"hit",give:"frag",n:1}],text:"[적중] 다음 막 무방비 1."}},
  bodies: { "network-boss-peacock":"puppet" },
  pages: [
    /* 전설: 곁눈(따라다니는 것, js/core/effects.js pet). 보스 꼬리에서 떨어진 깃눈을 데려온다 */
    {id:"fallen-eye",name:"꼬리에서 떨어진 눈",cost:2,emotion:1,dice:[{type:"관통",min:3,max:6}],fx:[{on:"use",pet:3}],text:"[사용 시] 다음 막부터 3막 동안 「곁눈」이 따라다닌다. 정답 막에 내 책장 끝에서 한 번 쪼고(관통 1~2), 체력 피해를 주면 그 책장의 [적중] 상태를 한 번 더 건다.",rarity:"L",floorId:"ai",subject:"AI 학개론",sourceGuest:"network-boss",flavor:"내가 본 데를 따라 본다. 그리고 꼭 한 번 쪼아 본다."},
    {id:"ink-necklace",name:"목에 감긴 줄거리",cost:2,emotion:2,dice:[{type:"참격",min:3,max:5},{type:"관통",min:2,max:4}],fx:[{on:"hit",give:"bleed",n:2}],text:"[적중] 출혈 2.",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"network-boss",flavor:"읽은 만큼 길어진다. 앞쪽은 번져서 목에 붙었다."},
    {id:"hundred-gazes",name:"백 갈래로 나눈 눈길",cost:2,emotion:2,dice:[{type:"관통",min:3,max:5},{type:"타격",min:2,max:5}],fx:[{on:"hit",give:"frag",n:1}],text:"[적중] 다음 막 무방비 1.",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"network-boss",flavor:"다 합치면 하나다. 그래서 누구에게 얼마를 줄지가 문제다."},
    {id:"lens-peck",name:"렌즈로 쪼기",cost:1,emotion:0,dice:[{type:"관통",min:3,max:5}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"network-boss",flavor:"작은 칸 하나씩, 빠짐없이."},
  ],
  pool: [{k:"page",id:"fallen-eye",w:4},{k:"page",id:"ink-necklace",w:10},{k:"page",id:"hundred-gazes",w:10},{k:"page",id:"lens-peck",w:8}],
});
