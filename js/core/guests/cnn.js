/* 손님 「CNN(합성곱 신경망)」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"cnn", floorId:"ai", concept:"CNN(합성곱 신경망)", subject:"AI 학개론", weakness:2, archetype:"fixer", palette:"teal", accessory:"mirror", book:18,
    sourceNote:"AI 학개론 · 8강 CNN (12/26)",
    enemyHpMul:0.85,
    explanation:"컴퓨터에게 사진은 픽셀마다 밝기 숫자(0=검정, 255=흰색)가 적힌 표입니다. CNN은 사진을 보는 데 맞춘 신경망입니다. 합성곱은 3×3 같은 작은 숫자 표인 필터를 사진 위에서 한 칸씩 밀며 조각과 곱해 더하는 일로, 값이 크면 그 무늬가 있다는 뜻입니다. 같은 필터를 사진 전체에 재사용하므로 다이얼 수가 확 줄고, 무늬가 어디 있든 찾아냅니다. 그 결과 지도가 특징 맵입니다. 풀링은 핵심만 남기고 크기를 줄이는 일로, 2×2 칸에서 가장 큰 값만 남기는 최대 풀링을 하면 크기가 1/4이 되고 위치가 살짝 달라져도 결과가 비슷합니다. 층을 쌓으면 앞쪽은 선, 중간은 눈·귀 같은 부품, 뒤쪽은 전체를 알아보며, 필터 값은 AI가 스스로 학습합니다. 흐름은 [합성곱 → 풀링] 여러 번 → 일반 신경망 → 답입니다.",
    /* 저마다의 필터(2026-12-28, 기믹 부품만): 필터마다 찾는 무늬(공격 종류)가 다르다. 찾는 무늬가 든 책장으로 노리면 세진다. 대상을 바꾸면 비켜 감 */
    gimmick:{ rules:[
      { id:"filter-line", name:"선을 찾는 필터", key:"cnn-owl", when:{type:"참격"}, do:{dice:1} },
      { id:"filter-dot", name:"점을 찾는 필터", key:"cnn-puppet", when:{type:"관통"}, do:{dice:1} }
    ] },
    questions:[
      { id:"cnn-q0", type:"mc", prompt:"컴퓨터에게 흑백 사진은 무엇으로 보이나?", options:["선과 색으로 그린 그림","픽셀마다 밝기 숫자가 적힌 표","물체 이름이 적힌 목록","소리의 높낮이"], correctIndex:1,
        why:"컴퓨터는 그림이 아니라 숫자를 본다. 픽셀마다 0~255 사이의 밝기가 적혀 있다." },
      { id:"cnn-q1", type:"ox", prompt:"흑백 사진의 밝기 숫자에서 0은 흰색, 255는 검정이다.", options:["O","X"], correctIndex:1,
        why:"숫자가 클수록 밝다. 0이 검정이고 255가 흰색이다.",
        alt:[ { prompt:"흑백 사진의 밝기 숫자에서 0은 검정, 255는 흰색이다.", correctIndex:0 } ] },
      { id:"cnn-q2", type:"mc", prompt:"사진을 일반 신경망에 통째로 넣을 때 생기는 문제는?", options:["가중치가 너무 많아지고 물체 위치가 바뀌면 헷갈린다","가중치가 모두 0이 된다","사진의 순서를 잊어버린다","정답표를 붙일 수 없다"], correctIndex:0,
        why:"작은 사진도 숫자가 수만 개라 다이얼이 넘친다. 같은 고양이도 자리가 바뀌면 다른 입력이 된다." },
      { id:"cnn-q3", type:"short", prompt:"작은 필터를 사진 위에서 한 칸씩 밀며 곱하고 더해 무늬를 찾는 계산을 (    )이라고 한다.", answer:"합성곱", accept:["convolution","합성곱(convolution)","컨볼루션","콘볼루션"],
        term:"용어", why:"필터를 밀며 무늬를 찾는 것이 합성곱이다. 크기를 줄이는 풀링과 구분한다." },
      { id:"cnn-q4", type:"ox", prompt:"사진 조각과 필터를 곱해 더한 값이 크면, 필터가 찾는 무늬가 거기 있다는 뜻이다.", options:["O","X"], correctIndex:0,
        why:"조각이 필터의 모양과 닮을수록 값이 커진다. 값이 작으면 찾는 무늬가 없는 자리다.",
        alt:[ { prompt:"사진 조각과 필터를 곱해 더한 값이 크면, 필터가 찾는 무늬가 거기 없다는 뜻이다.", correctIndex:1 } ] },
      { id:"cnn-q5", type:"mc", prompt:"같은 필터를 사진 전체에 재사용하면 좋은 점은?", options:["사진의 색이 선명해진다","필터 값을 사람이 정할 수 있다","층을 쌓지 않아도 된다","가중치가 줄고 무늬가 어디 있든 찾는다"], correctIndex:3,
        why:"자리마다 다이얼을 따로 두지 않으니 수가 확 준다. 어느 자리든 같은 필터가 훑고 간다." },
      { id:"cnn-q6", type:"ox", prompt:"합성곱은 사진의 자리마다 서로 다른 필터를 새로 만들어 쓴다.", options:["O","X"], correctIndex:1,
        why:"필터 하나를 사진 전체에 돌려 쓴다. 찾는 무늬가 다를 때 다른 필터를 둔다.",
        alt:[ { prompt:"합성곱은 같은 필터 하나를 사진 전체에 밀며 재사용한다.", correctIndex:0 } ] },
      { id:"cnn-q7", type:"short", prompt:"필터로 사진을 훑어 찾은 무늬를 적은 결과 지도를 (    )이라고 한다.", answer:"특징 맵", accept:["feature map","특징맵","특징 맵(feature map)","피처 맵","피처맵","특징 지도"],
        term:"용어", why:"어느 자리에 무늬가 있는지 적힌 결과가 특징 맵이다. 필터는 찾는 도구, 특징 맵은 찾은 결과다." },
      { id:"cnn-q8", type:"mc", prompt:"최대 풀링이 하는 일은?", options:["칸마다 가장 큰 값 하나만 남긴다","칸의 값을 모두 더한다","필터를 하나 더 만든다","사진을 더 크게 늘린다"], correctIndex:0,
        why:"2×2 칸에서 제일 큰 값, 곧 가장 뚜렷한 신호만 남겨 크기를 줄인다." },
      { id:"cnn-q9", type:"ox", prompt:"풀링을 하면 물체의 위치가 살짝 달라져도 비슷한 결과가 나온다.", options:["O","X"], correctIndex:0,
        why:"칸 안에서 조금 움직여도 남는 최댓값은 그대로일 때가 많다. 계산도 가벼워진다.",
        alt:[ { prompt:"풀링을 하면 물체의 위치가 조금만 달라져도 결과가 크게 달라진다.", correctIndex:1 } ] },
      { id:"cnn-q10", type:"mc", prompt:"풀링의 효과가 아닌 것은?", options:["크기가 줄어든다","계산이 가벼워진다","새로운 무늬를 찾는 필터가 생긴다","위치 변화에 덜 흔들린다"], correctIndex:2,
        why:"무늬를 찾는 일은 합성곱의 필터가 한다. 풀링은 찾은 결과를 줄여 요약할 뿐이다." },
      { id:"cnn-q11", type:"mc", prompt:"고양이 사진을 볼 때 CNN의 앞쪽 층이 주로 알아보는 것은?", options:["고양이 얼굴 전체","눈·귀·코 같은 부품","고양이라는 이름","선·모서리 같은 단순한 무늬"], correctIndex:3,
        why:"앞쪽은 선, 중간은 부품, 뒤쪽은 전체다. 단순한 것을 모아 복잡한 것을 알아본다.",
        alt:[ { prompt:"고양이 사진을 볼 때 CNN의 중간 층이 주로 알아보는 것은?", correctIndex:1 } ] },
      { id:"cnn-q12", type:"ox", prompt:"CNN의 필터 값은 사람이 하나하나 정해서 넣어 준다.", options:["O","X"], correctIndex:1,
        why:"어떤 무늬를 찾을지 AI가 학습으로 맞춘다. 귀가 뾰족하다고 가르쳐 주지 않아도 된다.",
        alt:[ { prompt:"CNN의 필터 값은 AI가 학습하면서 스스로 맞춘다.", correctIndex:0 } ] },
      { id:"cnn-q13", type:"mc", prompt:"CNN이 사진을 보고 답을 내는 흐름은?", options:["일반 신경망 → [풀링 → 합성곱] 여러 번","[합성곱 → 풀링] 여러 번 → 일반 신경망","풀링 한 번 → 답 → 합성곱","일반 신경망 → 답 → 합성곱"], correctIndex:1,
        why:"먼저 무늬를 찾고 줄이기를 되풀이한 뒤, 마지막에 일반 신경망이 모아서 답을 낸다." },
      { id:"cnn-q14", type:"mc", prompt:"다음 중 CNN이 가장 잘 어울리는 일은?", options:["문장의 다음 단어 맞히기","날짜별 주가 예측","X-ray 사진 판독 돕기","음성을 글로 옮기기"], correctIndex:2,
        why:"CNN은 이미지 전문이다. 글·소리·주가처럼 순서가 있는 데이터와는 결이 다르다." }
    ],
    enemies:[
      { key:"cnn-owl", name:"돋보기를 미는 부엉이", topic:"합성곱과 필터", leader:true, model:"owl", q:["cnn-q2","cnn-q3","cnn-q4","cnn-q5","cnn-q6","cnn-q7","cnn-k1"] },
      { key:"cnn-jackbox", name:"하나만 남기는 상자", topic:"풀링", model:"jackbox", q:["cnn-q8","cnn-q9","cnn-q10","cnn-k0"] },
      { key:"cnn-puppet", name:"조각을 맞추는 인형", topic:"픽셀에서 전체까지", model:"puppet_mage", q:["cnn-q0","cnn-q1","cnn-q11","cnn-q12","cnn-q13","cnn-q14"] }
    ]
  },
  keyQuestions: [
    {id:"cnn-k0",type:"mc",hard:true,prompt:"가로 8칸, 세로 8칸인 특징 맵에 2×2 최대 풀링을 한 번 했다(칸은 겹치지 않는다). 남는 숫자는 몇 개인가?",
      options:["32개","16개","8개","4개"],correctIndex:1,
      why:"네 칸에서 하나만 남으니 64 ÷ 4 = 16개다. 32는 한쪽 길이만 반으로 줄인 값이다."},
    {id:"cnn-k1",type:"mc",hard:true,prompt:"2×2 필터의 윗줄이 1·−1, 아랫줄이 1·−1이다. 사진 조각의 윗줄이 3·1, 아랫줄이 2·0일 때 합성곱 값은?",
      options:["6","0","2","4"],correctIndex:3,
      why:"(3×1)+(1×−1)+(2×1)+(0×−1) = 4다. 6은 필터의 빼기를 빠뜨리고 그냥 더한 값이다."}
  ],
  concepts: [
    { id:"pixel", name:"숫자 표로 보는 사진", q:["q0","q1","q2"], needs:["data-label"] },
    { id:"convolution", name:"합성곱과 필터", q:["q3","q4","q5","q6","q7","k1"], needs:["pixel","weight-bias"], twin:["pooling"] },
    { id:"pooling", name:"풀링", q:["q8","q9","q10","k0"], needs:["convolution"] },
    { id:"cnn-layers", name:"CNN의 층과 쓰임새", q:["q11","q12","q13","q14"], needs:["convolution","deep-layers"] }
  ],
  combat: {names:["돋보기를 미는 부엉이","하나만 남기는 상자","조각을 맞추는 인형"],bigName:"빈틈없이 훑는 눈",atk:"관통",alt:"타격",
    pages:[{name:"한 칸씩 옮긴 돋보기",of:"slide-lens",dice:[{type:"관통",min:2,max:5},{type:"관통",min:2,max:4}],fx:[{on:"hit",give:"mark",n:2}],text:"[적중] 표식 2."},
      {name:"넷 중 제일 큰 것",of:"keep-the-max",dice:[{type:"방어",min:3,max:6},{type:"타격",min:2,max:4}],fx:[{on:"win",give:"feeble",n:1}],text:"[합 승리] 다음 막 허약 1."},
      {name:"선, 귀, 얼굴",of:"line-to-face",dice:[{type:"참격",min:2,max:4},{type:"관통",min:2,max:4,rise:1}],fx:[{on:"use",give:"haste",n:1,to:"self"}],text:"둘째 주사위: 앞서 이긴 주사위마다 +1. [사용 시] 다음 막 신속 1."}],
    big:{name:"빈틈없이 훑는 눈",of:"slide-lens",dice:[{type:"관통",min:6,max:10},{type:"타격",min:3,max:6}],fx:[{on:"hit",give:"mark",n:3}],text:"[적중] 표식 3."}},
  bodies: { "cnn-owl":"puppet", "cnn-jackbox":"machine", "cnn-puppet":"puppet" },
  gifts: [
    { id:"sliding-lens", guestId:"cnn", name:"한 칸씩 미는 돋보기", slot:"눈", art:"lens",
      text:"같은 렌즈로 처음부터 끝까지.", eff:{ on:"hit", do:"calm", k:1 } },
    { id:"quarter-map", guestId:"cnn", name:"네 번 접은 지도", slot:"등", art:"scroll",
      text:"작아졌지만 가야 할 곳은 남아 있다.", eff:{ on:"low", do:"haste", k:1 } },
    { id:"pixel-ring", guestId:"cnn", name:"픽셀 하나의 반지", slot:"손", art:"ring",
      text:"가까이 보면 숫자 하나. 멀리 보면 눈동자.", eff:{ on:"break", do:"haste", k:1 } },
  ],
  pages: [
    {id:"slide-lens",name:"돋보기 밀기",cost:1,emotion:0,dice:[{type:"관통",min:3,max:5}],fx:[{on:"hit",give:"mark",n:2}],text:"[적중] 표식 2.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"cnn",flavor:"왼쪽 위부터 한 칸씩. 무늬가 있으면 거기 점을 찍는다."},
    {id:"keep-the-max",name:"핵심만 남기기",cost:2,emotion:1,dice:[{type:"방어",min:5,max:9}],fx:[{on:"win",nextLight:1}],text:"[합 승리] 다음 막 빛 +1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"cnn",flavor:"넷 중 하나만 들고 간다. 가방이 가벼워진다."},
    {id:"line-to-face",name:"선에서 얼굴까지",cost:2,emotion:2,dice:[{type:"참격",min:2,max:4},{type:"관통",min:2,max:6,rise:2}],text:"둘째 주사위: 앞서 이긴 주사위마다 +2.",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"cnn",flavor:"선이 모여 귀가 되고, 귀가 모여 고양이가 된다."},
  ],
  keyPages: [
    {id:"lens-coat",name:"돋보기를 미는 장서복",text:"어디에 숨어 있어도 훑다 보면 나온다. 감정 단계 1로 시작.",perk:"emotion",stats:{hp:72,st:30,speed:[3,6]},coat:26,look:{hat:"Watch",hand:"wand",top:"Rogue",cloth:"#2e7f86",body:"#17393e",hide:["cape"],props:[{name:"mirror",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  ],
  imprint: {name:"같은 돋보기",good:[{on:"strike",do:"str",k:[2,3]}],stain:[{on:"strike",do:"str",k:[3,4]}],bad:[{on:"lose",do:"feeble",k:[2,1]}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"slide-lens",w:10},{k:"page",id:"keep-the-max",w:10},{k:"page",id:"line-to-face",w:6},{k:"key",id:"lens-coat",w:4}],
});
