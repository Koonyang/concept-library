/* 손님 「트랜스포머」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"transformer", floorId:"ai", concept:"트랜스포머", subject:"AI 학개론", weakness:2, archetype:"mage", palette:"violet", accessory:"lantern", book:27,
    sourceNote:"AI 학개론 · 10강 트랜스포머 (12/28)",
    enemyHpMul:0.92,
    explanation:"트랜스포머는 글 전체를 한꺼번에 보고 중요한 단어끼리 직접 잇는 신경망입니다. 어텐션은 단어마다 다른 단어를 얼마나 주목할지 점수를 매기는 일로, 이 점수(어텐션 가중치)의 합은 100%입니다. 같은 문장 안의 단어들끼리 서로 점수를 매기면 셀프 어텐션입니다. RNN은 한 단어씩 줄을 서서 읽었지만 트랜스포머는 모든 단어를 동시에 처리(병렬 처리)해 GPU와 잘 맞고, 큰 모델을 빨리 학습시킬 수 있습니다. 동시에 보면 순서를 잃으므로 단어마다 몇 번째인지 번호표를 붙이는데, 이것이 위치 인코딩입니다. 인코더는 문장을 읽고 뜻을 숫자로 요약하는 이해 담당, 디코더는 그 요약으로 문장을 만드는 생성 담당입니다. 번역기는 둘 다, BERT는 인코더만, GPT는 디코더만 씁니다. 2017년 논문 「Attention Is All You Need」에서 나왔고, ChatGPT의 T가 트랜스포머입니다.",
    /* 흩어진 주목(2026-12-29, 기믹 부품만): 주목은 다 합쳐 100% — 두 적에게 나눠 주면 둘 다 세진다 */
    gimmick:{ rules:[ { id:"split-attention", name:"흩어진 주목", when:{spreadOut:true}, do:{dice:1} } ] },
    questions:[
      { id:"transformer-q0", type:"short", prompt:"문장 속 다른 단어 중 누구를 얼마나 주목할지 점수를 매기는 방법을 (    )이라고 한다.", answer:"어텐션", accept:["attention","어텐션(attention)","어탠션"],
        term:"용어", why:"중요한 단어에 형광펜을 긋듯 집중할 곳을 정하는 것이 어텐션이다." },
      { id:"transformer-q1", type:"mc", prompt:"“철수는 영희에게 사과를 줬다. 그녀는 기뻐했다.” 어텐션이 잘 되었다면 ‘그녀’가 가장 크게 주목할 단어는?", options:["사과","영희","줬다","기뻐했다"], correctIndex:1,
        why:"‘그녀’가 누구인지 알려 주는 단어가 영희라서 점수가 가장 높다." },
      { id:"transformer-q2", type:"ox", prompt:"한 단어가 다른 단어들에 나눠 주는 어텐션 가중치는 다 더하면 100%가 된다.", options:["O","X"], correctIndex:0,
        why:"정해진 주목을 나눠 갖는다. 한 단어에 많이 주면 나머지에 줄 몫이 줄어든다.",
        alt:[ { prompt:"어텐션 가중치는 단어마다 100%씩 줄 수 있어 합에 제한이 없다.", correctIndex:1 } ] },
      { id:"transformer-q3", type:"mc", prompt:"셀프 어텐션이란?", options:["사람이 중요한 단어를 직접 골라 주는 것","모델이 제 가중치를 지우는 것","서로 다른 두 사진을 견주는 것","같은 문장 안의 단어들끼리 서로 점수를 매기는 것"], correctIndex:3,
        why:"문장이 자기 자신을 훑어본다는 뜻이다. 회의실에서 모두가 서로의 얼굴을 한 번씩 보는 것과 같다." },
      { id:"transformer-q4", type:"ox", prompt:"“은행에 갔다”의 ‘은행’이 무슨 뜻인지는 그 단어 하나만 보면 정해진다.", options:["O","X"], correctIndex:1,
        why:"돈 은행인지 강가인지는 옆에 있는 ‘돈’이나 ‘강’을 함께 봐야 가려진다.",
        alt:[ { prompt:"“은행에 갔다”의 ‘은행’이 무슨 뜻인지는 옆 단어들을 봐야 가려진다.", correctIndex:0 } ] },
      { id:"transformer-q5", type:"mc", prompt:"어텐션과 가장 닮은 행동은?", options:["문제와 관련 있는 쪽에만 형광펜을 긋고 집중한다","교과서를 첫 장부터 끝까지 똑같은 힘으로 읽는다","읽은 쪽을 찢어 버린다","책을 덮고 외운 것만 쓴다"], correctIndex:0,
        why:"모든 곳을 똑같이 보지 않고 지금 필요한 곳에 더 크게 주목한다." },
      { id:"transformer-q6", type:"mc", prompt:"트랜스포머가 RNN보다 학습이 훨씬 빠른 까닭은?", options:["단어를 덜 읽어서","가중치가 하나뿐이어서","모든 단어를 동시에 처리해서","틀려도 고치지 않아서"], correctIndex:2,
        why:"앞 단어가 끝나기를 기다리지 않는다. 한꺼번에 계산하는 병렬 처리라 빠르다.",
        alt:[ { prompt:"RNN이 트랜스포머보다 학습이 느린 까닭은?", options:["단어를 두 번씩 읽어서","가중치가 하나뿐이어서","단어를 하나씩 차례로 처리해서","번호표를 붙여서"], correctIndex:2 } ] },
      { id:"transformer-q7", type:"ox", prompt:"GPU는 계산을 한꺼번에 많이 하는 칩이라 트랜스포머와 잘 맞는다.", options:["O","X"], correctIndex:0,
        why:"모든 단어를 동시에 처리하려면 계산을 한꺼번에 많이 해야 한다. GPU가 바로 그 일을 잘한다." },
      { id:"transformer-q8", type:"short", prompt:"단어마다 ‘나는 몇 번째’라는 번호표를 붙여 순서 정보를 지키는 장치를 (    )이라고 한다.", answer:"위치 인코딩", accept:["positional encoding","위치인코딩","위치 인코딩(positional encoding)","포지셔널 인코딩"],
        term:"용어", why:"문장을 요약하는 인코더와 이름만 비슷하다. 위치 인코딩은 순서 번호를 붙이는 일이다." },
      { id:"transformer-q9", type:"mc", prompt:"트랜스포머에 위치 인코딩이 필요한 까닭은?", options:["단어 수를 줄이려고","한꺼번에 보면 단어의 순서를 잃어버려서","사진의 밝기를 적으려고","GPU가 숫자를 못 읽어서"], correctIndex:1,
        why:"“개가 사람을 물었다”와 “사람이 개를 물었다”는 단어가 같아도 순서 때문에 뜻이 다르다." },
      { id:"transformer-q10", type:"mc", prompt:"인코더와 디코더의 역할을 바르게 짝지은 것은?", options:["인코더 – 이해, 디코더 – 생성","인코더 – 생성, 디코더 – 이해","인코더 – 사진, 디코더 – 소리","인코더 – 순서, 디코더 – 삭제"], correctIndex:0,
        why:"인코더는 문장을 읽어 뜻을 숫자로 요약하고, 디코더는 그 요약으로 문장을 만들어 낸다." },
      { id:"transformer-q11", type:"ox", prompt:"BERT는 디코더만, GPT는 인코더만 쓴다.", options:["O","X"], correctIndex:1,
        why:"BERT는 이해를 맡는 인코더만, GPT는 글을 만드는 디코더만 쓴다. 번역기는 둘 다 쓴다.",
        alt:[ { prompt:"BERT는 인코더만, GPT는 디코더만 쓴다.", correctIndex:0 } ] },
      { id:"transformer-q12", type:"mc", prompt:"ChatGPT의 ‘T’가 가리키는 것은?", options:["Text(글)","Test(시험)","Token(토큰)","Transformer(트랜스포머)"], correctIndex:3,
        why:"GPT는 트랜스포머의 디코더로 만든 모델이라 이름 끝에 T가 붙었다." }
    ],
    enemies:[
      { key:"transformer-dictionary", name:"형광펜을 문 사전", topic:"어텐션과 셀프 어텐션", leader:true, dice:3, model:"dictionary", q:["transformer-q0","transformer-q1","transformer-q2","transformer-q3","transformer-q4","transformer-q5","transformer-k0"] },
      { key:"transformer-typewriter", name:"한꺼번에 치는 타자기", topic:"병렬 처리·위치 인코딩·인코더와 디코더", dice:2, model:"typewriter", q:["transformer-q6","transformer-q7","transformer-q8","transformer-q9","transformer-q10","transformer-q11","transformer-q12","transformer-k1"] }
    ]
  },
  keyQuestions: [
    {id:"transformer-k0",type:"mc",hard:true,prompt:"‘그녀’가 나눠 준 어텐션 가중치가 철수 15%, 사과 10%, 줬다 5%이고 나머지는 모두 영희에게 갔다. 영희의 몫과 뜻은?",
      options:["30% – ‘그녀’는 철수다","70% – ‘그녀’는 영희와 가장 깊이 이어진다","100% – 다른 단어는 보지 않았다","70% – ‘영희’는 문장의 70번째 단어다"],correctIndex:1,
      why:"합이 100%이니 100-15-10-5=70%다. 가중치는 순서 번호가 아니라 주목한 정도다."},
    {id:"transformer-k1",type:"mc",hard:true,prompt:"甲의 트랜스포머는 단어 뜻은 잘 잇는데 ‘개가 사람을 물었다’와 ‘사람이 개를 물었다’를 똑같이 알아듣는다. 빠뜨린 것은?",
      options:["GPU","셀프 어텐션","위치 인코딩","디코더"],correctIndex:2,
      why:"동시에 보면 순서가 사라진다. 번호표가 없으니 누가 물었는지 가리지 못한다."}
  ],
  concepts: [
    { id:"attention", name:"어텐션과 가중치", q:["q0","q1","q2","q5","k0"], needs:["long-dependency"] },
    { id:"self-attention", name:"셀프 어텐션", q:["q3","q4"], needs:["attention"] },
    { id:"parallel", name:"한꺼번에 처리하기", q:["q6","q7"], needs:["hidden-state","attention"] },
    { id:"position-code", name:"위치 인코딩", q:["q8","q9","k1"], needs:["sequence","parallel"] },
    { id:"encoder-decoder", name:"인코더와 디코더", q:["q10","q11","q12"], needs:["attention"] }
  ],
  combat: {names:["형광펜을 문 사전","한꺼번에 치는 타자기","번호표를 단 낱말"],bigName:"모든 낱말이 동시에",atk:"관통",alt:"타격",
    pages:[{name:"노란 줄 하나",of:"yellow-line",dice:[{type:"참격",min:3,max:6}],fx:[{on:"hit",give:"mark",n:2}],text:"[적중] 표식 2."},
      {name:"한꺼번에 내려친 자판",dice:[{type:"타격",min:2,max:4},{type:"타격",min:2,max:4}],fx:[{on:"win",give:"str",n:1,to:"self"}],text:"[합 승리] 다음 막 힘 1."},
      {name:"몇 번째 낱말",of:"number-tags",dice:[{type:"방어",min:3,max:6},{type:"관통",min:2,max:4}],fx:[{on:"win",give:"haste",n:1,to:"self"}],text:"[합 승리] 다음 막 신속 1."}],
    big:{name:"모든 낱말이 동시에",of:"all-at-once",dice:[{type:"관통",min:3,max:5},{type:"참격",min:3,max:5},{type:"타격",min:3,max:5}],fx:[{on:"use",give:"focus",n:1,to:"self"}],text:"[사용 시] 집중 1."}},
  bodies: { "transformer-dictionary":"machine", "transformer-typewriter":"machine" },
  gifts: [
    { id:"yellow-lens", guestId:"transformer", name:"노란 줄이 비치는 안경", slot:"눈", art:"lens",
      text:"다 보이는데, 한 줄만 밝다.", eff:{ on:"win", do:"heal", k:1 } },
    { id:"number-tag", guestId:"transformer", name:"몇 번째인지 적힌 표", slot:"목", art:"pin",
      text:"한꺼번에 불려도 제 차례를 안다.", eff:{ on:"hit", do:"haste", k:1 } },
    { id:"many-hands-glove", guestId:"transformer", name:"한꺼번에 넘기는 장갑", slot:"손", art:"knot",
      text:"첫 장과 끝 장이 같은 때에 넘어간다.", eff:{ on:"combo", n:2, do:"light", k:1 } },
  ],
  pages: [
    {id:"yellow-line",name:"형광펜 긋기",cost:1,emotion:0,dice:[{type:"참격",min:2,max:5}],fx:[{on:"win",give:"mark",n:3}],text:"[합 승리] 표식 3.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"transformer",flavor:"책은 두껍고 형광펜은 하나다. 그을 데를 고른다."},
    {id:"number-tags",name:"낱말마다 번호표",cost:1,emotion:0,dice:[{type:"방어",min:3,max:6}],fx:[{on:"use",give:"haste",n:1,to:"self"}],text:"[사용 시] 다음 막 신속 1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"transformer",flavor:"한꺼번에 뛰어들어도 누가 먼저였는지는 등에 적혀 있다."},
    {id:"all-at-once",name:"챕터마다 한 사람씩",cost:2,emotion:3,dice:[{type:"관통",min:1,max:3},{type:"참격",min:2,max:3},{type:"타격",min:2,max:3}],fx:[{on:"use",give:"focus",n:1,to:"self"}],text:"[사용 시] 집중 1.",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"transformer",flavor:"셋이 나눠 읽으면 첫 장과 끝 장이 같은 시각에 끝난다."},
  ],
  keyPages: [
    {id:"gaze-coat",name:"모두를 훑는 장서복",text:"전부 본 다음에 하나를 고른다. 흐트러짐 피해 +10%.",perk:"stagger10",stats:{hp:73,st:30,speed:[3,6]},coat:28,look:{hat:"Top",hand:"wand",top:"Mage",cloth:"#6a4f9e",body:"#2c2148",hide:["cape"],props:[{name:"lantern",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  ],
  imprint: {name:"눈을 맞춘 말",good:[{dice:"공격",when:"clash",k:1},{on:"win",do:"calm",k:[0,2]}],stain:[{dice:"공격",when:"clash",k:1},{dice:"공격",when:"clash",k:1,only:"max"},{on:"win",do:"calm",k:[0,3]}],bad:[{dice:"공격",when:"free",k:[-3,-2]}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"yellow-line",w:10},{k:"page",id:"number-tags",w:10},{k:"page",id:"all-at-once",w:6},{k:"key",id:"gaze-coat",w:4}],
});
