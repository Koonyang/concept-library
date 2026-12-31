/* 손님 「머신러닝과 딥러닝」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"ml-vs-dl", floorId:"ai", concept:"머신러닝과 딥러닝", subject:"AI 학개론", weakness:1, archetype:"mage", palette:"violet", accessory:"cage", book:14,
    sourceNote:"AI 학개론 · 2강 머신러닝 vs 딥러닝 (12/20)",
    enemyHpMul:0.8,   /* 쉬움(1) 손님인데 문제가 15개라 적 체력을 낮춤 (2026-12-21 시뮬 70%·사서 3명) */
    explanation:"AI, 머신러닝, 딥러닝은 러시아 인형처럼 AI ⊃ 머신러닝 ⊃ 딥러닝으로 들어 있습니다. 머신러닝은 사람이 규칙을 짜지 않고 데이터를 보여 줘서 컴퓨터가 규칙을 스스로 찾게 하는 기술이고(예: 스팸 메일 걸러내기), 전통 머신러닝은 판단에 쓸 단서인 특징(feature, 예: 평수·층수·역 거리)을 사람이 골라 줘야 했습니다. 딥러닝은 인공신경망을 여러 겹 쌓아 단서 찾기까지 스스로 하는 머신러닝으로, '딥'은 층이 많다는 뜻입니다. 대신 데이터가 아주 많이 필요하고 계산이 무거우며(GPU), 이유를 설명하기 어려운 블랙박스라, 표 형태 데이터에는 가벼운 전통 머신러닝이 더 나을 때도 있습니다.",
    gimmick:{ hunger:{ key:"ml-vs-dl-deep", per:1, max:2 } },   /* 데이터 굶주림(2026-12-21): 오답마다 딥러닝 적 주사위 +1 쌓임(최대 +2), 그 적의 문제를 맞히면 −1 */
    questions:[
      { id:"ml-vs-dl-q0", type:"mc", prompt:"AI·머신러닝·딥러닝의 관계로 옳은 것은?", options:["AI ⊃ 머신러닝 ⊃ 딥러닝","딥러닝 ⊃ 머신러닝 ⊃ AI","머신러닝 ⊃ AI ⊃ 딥러닝","셋은 서로 겹치지 않는 별개의 기술"], correctIndex:0,
        why:"AI가 가장 크고, 그 안에 머신러닝, 또 그 안에 딥러닝이 들어 있다. 러시아 인형과 같다." },
      { id:"ml-vs-dl-q1", type:"ox", prompt:"딥러닝은 머신러닝의 한 종류다.", options:["O","X"], correctIndex:0,
        why:"딥러닝은 머신러닝 안에 들어 있다. 층을 깊이 쌓은 머신러닝이 딥러닝이다.",
        alt:[ { prompt:"머신러닝은 딥러닝의 한 종류다.", correctIndex:1 } ] },
      { id:"ml-vs-dl-q2", type:"ox", prompt:"머신러닝은 사람이 규칙을 일일이 짜 주는 기술이다.", options:["O","X"], correctIndex:1,
        why:"사람은 규칙이 아니라 데이터를 준다. 규칙은 컴퓨터가 데이터에서 스스로 찾는다.",
        alt:[ { prompt:"머신러닝은 데이터를 보여 줘서 컴퓨터가 규칙을 스스로 찾게 하는 기술이다.", correctIndex:0 } ] },
      { id:"ml-vs-dl-q3", type:"mc", prompt:"스팸·정상 메일 수천 통을 보여 주자 컴퓨터가 '무료·당첨이 많으면 스팸' 같은 패턴을 찾았다. 어떤 방식인가?", options:["사람이 규칙을 적어 준 방식","데이터로 배우는 머신러닝","생각이 깊은 강한 AI","단서 없이 찍는 방식"], correctIndex:1,
        why:"사람이 규칙을 적지 않고 메일 수천 통을 보고 스스로 패턴을 찾았으니 머신러닝이다." },
      { id:"ml-vs-dl-q4", type:"mc", prompt:"집값을 예측할 때 보는 평수·층수·역 거리 같은 판단 단서를 뭐라고 하나?", options:["특징(feature)","레이블(label)","인공신경망","블랙박스"], correctIndex:0,
        why:"판단할 때 보는 단서가 특징(feature)이다. 레이블은 정답이고, 여기서는 집값에 해당한다." },
      { id:"ml-vs-dl-q5", type:"ox", prompt:"전통 머신러닝은 어떤 단서를 볼지 사람이 골라 알려 줘야 했다.", options:["O","X"], correctIndex:0,
        why:"전통 머신러닝은 볼 단서를 사람이 골라 준다. 단서까지 스스로 찾는 것은 딥러닝이다.",
        alt:[ { prompt:"전통 머신러닝은 어떤 단서를 볼지까지 스스로 찾아낸다.", correctIndex:1 } ] },
      { id:"ml-vs-dl-q6", type:"mc", prompt:"딥러닝의 '딥(deep)'이 뜻하는 것은?", options:["생각이 깊다","신경망의 층이 많다","데이터가 깊숙이 숨어 있다","계산이 오래 걸린다"], correctIndex:1,
        why:"‘딥’은 층을 깊게, 곧 많이 쌓았다는 뜻이다. 생각의 깊이와는 상관없다." },
      { id:"ml-vs-dl-q7", type:"short", prompt:"딥러닝은 사람 뇌의 신경세포를 흉내 낸 (    )을 여러 겹 쌓아서 배운다.", answer:"인공신경망", accept:["인공 신경망","신경망"],
        term:"용어", why:"신경세포를 흉내 낸 것이 인공신경망이고, 이것을 여러 겹 쌓으면 딥러닝이다." },
      { id:"ml-vs-dl-q8", type:"ox", prompt:"딥러닝은 '귀 모양을 봐'라고 알려 주지 않아도, 쌓인 층이 선 → 모양 → 귀 순으로 단서를 스스로 만들어 낸다.", options:["O","X"], correctIndex:0,
        why:"앞쪽 층은 선, 다음 층은 모양, 그다음 층은 귀처럼 단서를 스스로 쌓아 간다." },
      { id:"ml-vs-dl-q9", type:"mc", prompt:"딥러닝이 전통 머신러닝보다 나은 점은?", options:["데이터가 적어도 된다","계산이 가볍다","판단의 단서를 스스로 찾는다","판단한 이유를 설명하기 쉽다"], correctIndex:2,
        why:"딥러닝은 단서를 스스로 찾지만 데이터가 많이 들고 무겁다. 전통 머신러닝은 가볍고 이유를 설명하기 쉽다.",
        alt:[ { prompt:"전통 머신러닝이 딥러닝보다 나은 점은?", options:["사진·소리·글을 특히 잘 다룬다","판단의 단서를 스스로 찾는다","계산이 가볍다","층이 많다"], correctIndex:2 } ] },
      { id:"ml-vs-dl-q10", type:"ox", prompt:"딥러닝은 어떤 일에서든 전통 머신러닝보다 좋은 선택이다.", options:["O","X"], correctIndex:1,
        why:"데이터가 적거나 표 형태라면 가벼운 전통 머신러닝이 더 나을 때도 있다." },
      { id:"ml-vs-dl-q11", type:"ox", prompt:"엑셀 표 같은 숫자 데이터에는 가벼운 전통 머신러닝이 더 나을 때도 있다.", options:["O","X"], correctIndex:0,
        why:"표에는 볼 단서가 이미 정리되어 있다. 무거운 딥러닝 없이도 잘 될 때가 있다." },
      { id:"ml-vs-dl-q12", type:"ox", prompt:"딥러닝은 왜 그렇게 판단했는지 설명하기 어려워 블랙박스라고 불린다.", options:["O","X"], correctIndex:0,
        why:"층이 많아 안에서 무엇을 보고 판단했는지 설명하기 어렵다. 그래서 속이 안 보이는 상자에 빗댄다.",
        alt:[ { prompt:"딥러닝은 판단한 이유를 설명하기 쉬운 편이다.", correctIndex:1 } ] }
    ],
    enemies:[
      { key:"ml-vs-dl-deep", name:"겹겹이 쌓인 신경망", topic:"딥러닝: 층을 쌓아 단서까지 스스로", leader:true, model:"mech_heavy", q:["ml-vs-dl-q6","ml-vs-dl-q7","ml-vs-dl-q8","ml-vs-dl-q12","ml-vs-dl-k0","ml-vs-dl-k1"] },
      { key:"ml-vs-dl-assistant", name:"단서를 받아 적는 조수", topic:"머신러닝: 데이터로 배우기와 특징", model:"robot_flyer", q:["ml-vs-dl-q2","ml-vs-dl-q3","ml-vs-dl-q4","ml-vs-dl-q5"] },
      { key:"ml-vs-dl-doll", name:"세 겹 인형", topic:"AI ⊃ 머신러닝 ⊃ 딥러닝과 도구 고르기", model:"puppet_knight", q:["ml-vs-dl-q0","ml-vs-dl-q1","ml-vs-dl-q9","ml-vs-dl-q10","ml-vs-dl-q11"] }
    ]
  },
  keyQuestions: [
    {id:"ml-vs-dl-k0",type:"mc",hard:true,prompt:"엑셀 표 300줄로 집값을 예측하려 한다. 컴퓨터는 사무용이고, 왜 그 값인지 손님에게 설명해야 한다. 가장 알맞은 선택은?",
      options:["가벼운 전통 머신러닝","층을 많이 쌓은 딥러닝","사람처럼 뭐든 해내는 강한 AI","데이터 없이 층만 쌓은 신경망"],correctIndex:0,
      why:"딥러닝은 데이터가 많이 필요하고, 무겁고, 설명하기 어렵다. 적은 표 데이터에는 전통 머신러닝이 어울린다."},
    {id:"ml-vs-dl-k1",type:"mc",hard:true,prompt:"甲은 귀 길이·수염 수를 단서로 골라 주고 배우게 했다. 乙은 사진만 주고 여러 층의 신경망이 단서도 찾게 했다. 두 방식은?",
      options:["甲 딥러닝, 乙 전통 머신러닝","甲 규칙 기반, 乙 전통 머신러닝","甲 전통 머신러닝, 乙 딥러닝","甲·乙 모두 딥러닝"],correctIndex:2,
      why:"단서를 사람이 골라 주고 배우게 하면 전통 머신러닝, 층을 쌓아 단서까지 스스로 찾으면 딥러닝이다."}
  ],
  concepts: [
    { id:"ai-ml-dl", name:"AI·머신러닝·딥러닝의 포함 관계", q:["q0","q1"], needs:["ai-what"] },
    { id:"ml-basic", name:"데이터로 배우는 머신러닝", q:["q2","q3"], needs:["rule-vs-learn"] },
    { id:"feature", name:"특징을 고르는 쪽", q:["q4","q5","q9","k1"], needs:["ml-basic"] },
    { id:"deep-layers", name:"딥러닝의 층", q:["q6","q7","q8","k1"], needs:["feature"] },
    { id:"ml-choose", name:"머신러닝과 딥러닝 고르기", q:["q10","q11","q12","k0"], needs:["feature","deep-layers"] }
  ],
  combat: {names:["겹겹이 쌓인 신경망","단서를 받아 적는 조수","세 겹 인형"],bigName:"블랙박스",atk:"타격",alt:"관통",
    pages:[{name:"선에서 귀까지",dice:[{type:"관통",min:2,max:5},{type:"타격",min:2,max:4}],fx:[{on:"hit",give:"frag",n:1}],text:"[적중] 다음 막 무방비 1."},
      {name:"받아 적은 단서",of:"feature-pick",dice:[{type:"방어",min:3,max:6}],fx:[{on:"win",give:"prot",n:1,to:"self"}],text:"[합 승리] 다음 막 보호 1."},
      {name:"한 겹 더 연 인형",of:"right-tool",dice:[{type:"참격",min:2,max:5},{type:"회피",min:3,max:5}],fx:[{on:"use",give:"bind",n:1}],text:"[사용 시] 다음 막 속박 1."}],
    big:{name:"블랙박스",of:"many-layers",dice:[{type:"타격",min:5,max:8},{type:"관통",min:3,max:5},{type:"참격",min:2,max:4}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."}},
  bodies: { "ml-vs-dl-deep":"machine", "ml-vs-dl-assistant":"machine", "ml-vs-dl-doll":"puppet" },
  gifts: [
    { id:"outer-doll", guestId:"ml-vs-dl", name:"맨 바깥 인형", slot:"머리", art:"crest",
      text:"한 겹을 열면 또 한 겹. 큰 것부터 차례로.", eff:{ on:"kill", do:"light", k:1 } },
    { id:"square-meter-note", guestId:"ml-vs-dl", name:"평수와 층수의 쪽지", slot:"손", art:"page",
      text:"어떤 단서를 볼지, 사람이 골라 적어 준 쪽지.", eff:{ on:"key", do:"draw", k:1 } },
    { id:"deep-layer-pin", guestId:"ml-vs-dl", name:"깊은 층의 핀", slot:"목", art:"pin",
      text:"깊다는 건 생각이 아니라 층이 많다는 뜻이다.", eff:{ on:"break", do:"emo", k:1 } },
  ],
  pages: [
    {id:"feature-pick",name:"특징 고르기",cost:1,emotion:0,dice:[{type:"방어",min:4,max:7}],fx:[{on:"win",give:"frag",n:1}],text:"[합 승리] 상대에게 다음 막 무방비 1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"ml-vs-dl",flavor:"평수, 층수, 역까지 거리. 볼 것을 골라 주면 그것만 본다."},
    {id:"many-layers",name:"겹겹의 층",cost:3,emotion:2,dice:[{type:"타격",min:2,max:4},{type:"관통",min:2,max:5},{type:"참격",min:2,max:4}],text:"",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"ml-vs-dl",flavor:"선, 모양, 귀, 그리고 고양이. 깊다는 건 층이 많다는 뜻."},
    {id:"right-tool",name:"일에 맞는 도구",cost:1,emotion:0,dice:[{type:"참격",min:3,max:5}],fx:[{on:"win",nextLight:1}],text:"[합 승리] 다음 막 빛 +1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"ml-vs-dl",flavor:"엑셀 표에는 가벼운 쪽이 낫기도 하다."},
  ],
  keyPages: [
    {id:"feature-coat",name:"단서를 고르는 장서복",text:"볼 단서를 골라 주면 그것만 본다. 접대 시작 빛 +1.",perk:"light",stats:{hp:70,st:30,speed:[3,6]},coat:20,look:{hat:"Cap",hand:"wand",top:"Mage",cloth:"#6a4a8a",body:"#2a1e38",hide:["cape"],props:[{name:"quill",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  ],
  imprint: {name:"쌓인 예시",good:[{dice:"공격",when:"from",n:[7,6],k:1}],stain:[{dice:"공격",when:"from",n:[7,6],k:2}],bad:[{dice:"전부",when:"until",n:7,k:[-2,-1]}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"feature-pick",w:10},{k:"page",id:"right-tool",w:10},{k:"page",id:"many-layers",w:6},{k:"key",id:"feature-coat",w:4}],
});
