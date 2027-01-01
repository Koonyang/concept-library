/* 손님 「RNN과 시퀀스」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"rnn-sequence", floorId:"ai", concept:"RNN과 시퀀스", subject:"AI 학개론", weakness:2, archetype:"scholar", palette:"bone", accessory:"quill", book:50,
    sourceNote:"AI 학개론 · 9강 RNN과 시퀀스 (12/27)",
    enemyHpMul:0.92,
    explanation:"시퀀스는 문장·음성·주가·멜로디처럼 순서가 의미인 데이터입니다. 일반 신경망은 답을 내고 나면 앞의 입력을 잊지만, RNN(순환 신경망)은 단어를 하나씩 차례로 읽으며 지금까지 읽은 내용의 메모인 은닉 상태를 고쳐 씁니다. 단어마다 같은 가중치 세트를 되풀이해 쓰기 때문에 '순환'이라고 부릅니다. 글의 감정 맞히기, 번역, 다음 단어 맞히기 등에 쓰입니다. 약점은 긴 글에서 앞 내용이 덮어써져 흐려지는 장기 의존성 문제, 학습 때 오차 신호가 거꾸로 전달될수록 약해져 사라지는 기울기 소실, 한 단어씩 처리해서 느린 점입니다. LSTM과 GRU는 간직할 것과 지울 것을 고르는 문(게이트)을 달아 더 긴 글을 기억합니다. 순서대로 읽지 말고 한꺼번에 보며 중요한 곳에 집중하자는 생각은 트랜스포머로 이어졌습니다.",
    /* 덮어쓴 메모(2026-12-28, 기믹 부품만): 두 막마다 앞에 겪은 일(흐트러짐·나쁜 상태)을 잊는다 */
    gimmick:{ rules:[ { id:"overwrite", name:"덮어쓴 메모", key:"rnn-sequence-inkpot", when:{every:2}, do:{calm:0.2,shed:true} } ] },
    questions:[
      { id:"rnn-sequence-q0", type:"short", prompt:"문장·음성·멜로디처럼 순서대로 이어져 순서가 의미인 데이터를 (    )라고 한다.", answer:"시퀀스", accept:["sequence","시퀀스(sequence)","시퀀스 데이터","순차 데이터"],
        term:"용어", why:"순서를 섞으면 뜻이 달라지는 데이터가 시퀀스다. 한 장을 통째로 보는 사진과 다르다." },
      { id:"rnn-sequence-q1", type:"mc", prompt:"시퀀스 데이터로 보기 가장 어려운 것은?", options:["영화 리뷰 문장","날짜별 주가","녹음한 목소리","한 장의 증명사진"], correctIndex:3,
        why:"사진은 한 장을 통째로 본다. 문장·주가·목소리는 앞뒤 순서가 뜻을 만든다." },
      { id:"rnn-sequence-q2", type:"ox", prompt:"‘개가 사람을 물었다’와 ‘사람이 개를 물었다’의 예는 시퀀스에서 순서가 뜻을 바꾼다는 것을 보여 준다.", options:["O","X"], correctIndex:0,
        why:"쓰인 낱말은 거의 같은데 놓인 순서 때문에 문 쪽과 물린 쪽이 뒤바뀐다." },
      { id:"rnn-sequence-q3", type:"mc", prompt:"RNN의 은닉 상태가 하는 일은?", options:["사진의 크기를 줄인다","지금까지 읽은 내용을 메모로 들고 다닌다","정답표를 데이터에 붙인다","단어의 순서를 섞는다"], correctIndex:1,
        why:"새 단어가 올 때마다 이전 메모와 합쳐 고쳐 쓴다. 덕분에 앞 내용이 뒤에 반영된다." },
      { id:"rnn-sequence-q4", type:"ox", prompt:"일반 신경망은 앞에 넣은 입력을 기억해 두었다가 다음 답에 쓴다.", options:["O","X"], correctIndex:1,
        why:"일반 신경망은 답을 내면 잊는다. 앞 내용을 들고 다니는 쪽은 RNN이다.",
        alt:[ { prompt:"일반 신경망은 입력 하나에 답 하나를 내고 나면 앞의 입력을 잊는다.", correctIndex:0 } ] },
      { id:"rnn-sequence-q5", type:"short", prompt:"RNN이 지금까지 읽은 내용을 요약해 들고 다니는 메모를 (    )라고 한다.", answer:"은닉 상태", accept:["hidden state","은닉상태","은닉 상태(hidden state)","히든 스테이트"],
        term:"용어", why:"단어를 읽을 때마다 고쳐 쓰는 메모가 은닉 상태다. 입력층과 출력층 사이의 은닉층과 이름만 비슷하다." },
      { id:"rnn-sequence-q6", type:"mc", prompt:"RNN을 순환 신경망이라고 부르는 까닭은?", options:["단어마다 같은 가중치 세트를 되풀이해 써서","글을 끝에서 앞으로 읽어서","층이 둥글게 놓여 있어서","같은 글을 여러 사람이 돌려 읽어서"], correctIndex:0,
        why:"같은 장치를 단어마다 다시 쓴다는 뜻이다. 읽는 방향은 앞에서 뒤로 차례대로다." },
      { id:"rnn-sequence-q7", type:"ox", prompt:"RNN은 단어마다 서로 다른 가중치 세트를 새로 만들어 쓴다.", options:["O","X"], correctIndex:1,
        why:"한 세트를 단어마다 재사용한다. 그래서 글이 길어져도 가중치 수가 늘지 않는다.",
        alt:[ { prompt:"RNN은 단어마다 같은 가중치 세트를 재사용한다.", correctIndex:0 } ] },
      { id:"rnn-sequence-q8", type:"mc", prompt:"영화 리뷰가 긍정인지 부정인지 맞히는 일의 모양은?", options:["읽으면서 다른 글을 한 단어씩 만든다","한 단어만 읽고 멈춘다","사진을 줄여 가며 본다","끝까지 읽고 답 하나를 낸다"], correctIndex:3,
        why:"글에서 감정 하나를 뽑으니 끝까지 읽고 답 하나다. 번역은 다른 글을 한 단어씩 만들어 낸다.",
        alt:[ { prompt:"한국어 문장을 영어로 번역하는 일의 모양은?", options:["읽고 나서 다른 글을 한 단어씩 만든다","한 단어만 읽고 멈춘다","사진을 줄여 가며 본다","끝까지 읽고 긍정·부정 하나만 고른다"], correctIndex:0 } ] },
      { id:"rnn-sequence-q9", type:"ox", prompt:"지금까지의 문장으로 다음 단어를 맞히는 것은 LLM의 뿌리가 된 생각이다.", options:["O","X"], correctIndex:0,
        why:"키보드 자동완성과 같은 생각이다. 다음 단어 맞히기를 이어 가면 글이 된다." },
      { id:"rnn-sequence-q10", type:"mc", prompt:"긴 글을 읽을수록 RNN이 앞부분을 잊는 문제를 뭐라고 하나?", options:["과소적합","장기 의존성 문제","최대 풀링","데이터 증강"], correctIndex:1,
        why:"메모가 작아 앞 내용이 자꾸 덮어써진다. 한참 앞의 단어가 필요할 때 답을 놓친다." },
      { id:"rnn-sequence-q11", type:"mc", prompt:"기울기 소실이란?", options:["손실이 0이 되어 학습이 끝나는 것","학습률을 사람이 잊고 정하지 않는 것","오차 신호가 거꾸로 전달되며 약해져 사라지는 것","사진에서 모서리가 지워지는 것"], correctIndex:2,
        why:"단어가 많을수록 거꾸로 가는 신호가 점점 약해진다. 그래서 먼 앞쪽은 잘 배우지 못한다." },
      { id:"rnn-sequence-q12", type:"ox", prompt:"RNN은 문장의 모든 단어를 한꺼번에 처리해서 빠르다.", options:["O","X"], correctIndex:1,
        why:"앞 메모가 나와야 다음 단어를 읽을 수 있다. 여러 계산기를 동시에 돌리기 어려워 느리다.",
        alt:[ { prompt:"RNN은 한 단어씩 차례로 처리해야 해서 느리다.", correctIndex:0 } ] },
      { id:"rnn-sequence-q13", type:"mc", prompt:"LSTM과 GRU가 RNN에 더한 것은?", options:["사진을 훑는 작은 필터","뉴런을 무작위로 끄는 장치","틀리면 벌점을 주는 규칙","간직할 것과 지울 것을 고르는 문(게이트)"], correctIndex:3,
        why:"게이트가 중요한 내용을 오래 남긴다. 필터는 CNN, 무작위로 끄기는 드롭아웃이다." },
      { id:"rnn-sequence-q14", type:"short", prompt:"순서대로 읽지 않고 한꺼번에 보면서 중요한 곳에 집중하자는 생각에서 나온 신경망은 (    )다.", answer:"트랜스포머", accept:["transformer","트랜스포머(transformer)","트렌스포머"],
        term:"용어", why:"RNN의 느린 속도와 까먹는 약점을 넘으려고 나왔다. LSTM은 여전히 차례로 읽는다." }
    ],
    enemies:[
      { key:"rnn-sequence-inkpot", name:"메모를 덮어쓰는 잉크병", topic:"은닉 상태와 순환", leader:true, model:"inkpot", q:["rnn-sequence-q3","rnn-sequence-q4","rnn-sequence-q5","rnn-sequence-q6","rnn-sequence-q7","rnn-sequence-k1"] },
      { key:"rnn-sequence-loco", name:"차례를 지키는 기관차", topic:"시퀀스와 쓰임새", model:"loco", q:["rnn-sequence-q0","rnn-sequence-q1","rnn-sequence-q2","rnn-sequence-q8","rnn-sequence-q9"] },
      { key:"rnn-sequence-safe", name:"지울 것을 고르는 금고", topic:"RNN의 약점과 LSTM", model:"safe", q:["rnn-sequence-q10","rnn-sequence-q11","rnn-sequence-q12","rnn-sequence-q13","rnn-sequence-q14","rnn-sequence-k0"] }
    ]
  },
  keyQuestions: [
    {id:"rnn-sequence-k0",type:"mc",hard:true,prompt:"甲의 RNN은 짧은 문장의 빈칸은 잘 채우지만, 긴 글에서는 첫머리의 ‘프랑스’를 잊어 ‘프랑스어’를 놓친다. 알맞은 개선은?",
      options:["단어의 순서를 섞어서 넣는다","은닉 상태를 없앤다","게이트가 있는 LSTM으로 바꾼다","최대 풀링으로 글자를 줄인다"],correctIndex:2,
      why:"앞 내용이 덮어써지는 장기 의존성 문제다. 게이트가 오래 간직할 것을 골라 남긴다."},
    {id:"rnn-sequence-k1",type:"mc",hard:true,prompt:"새 메모 = (이전 메모 ÷ 2) + 새 입력인 장치가 있다. 메모 0에서 시작해 4, 2, 6을 차례로 읽은 뒤의 메모는?",
      options:["8","12","6","4"],correctIndex:0,
      why:"메모는 4 → 2+2=4 → 2+6=8로 바뀐다. 6은 이전 메모를 버린 값, 12는 줄이지 않고 다 더한 값이다."}
  ],
  concepts: [
    { id:"sequence", name:"순서가 의미인 데이터", q:["q0","q1","q2"], needs:["data-label"] },
    { id:"hidden-state", name:"은닉 상태와 순환", q:["q3","q4","q5","q6","q7","k1"], needs:["sequence","weight-bias"] },
    { id:"rnn-use", name:"RNN의 쓰임새", q:["q8","q9"], needs:["hidden-state"] },
    { id:"long-dependency", name:"긴 글을 잊는 약점", q:["q10","q11","q12","k0"], needs:["hidden-state","backprop"] },
    { id:"lstm-gate", name:"LSTM·GRU와 그다음", q:["q13","q14","k0"], needs:["long-dependency"] }
  ],
  combat: {names:["메모를 덮어쓰는 잉크병","차례를 지키는 기관차","지울 것을 고르는 금고"],bigName:"첫 줄부터 번지는 잉크",atk:"참격",alt:"타격",
    pages:[{name:"새로 쓴 줄거리",of:"story-so-far",dice:[{type:"참격",min:2,max:5},{type:"방어",min:3,max:5}],fx:[{on:"win",give:"focus",n:1,to:"self"}],text:"[합 승리] 집중 1."},
      {name:"앞 칸이 먼저",of:"next-word",dice:[{type:"참격",min:2,max:4},{type:"관통",min:2,max:5,carry:true}],fx:[{on:"hit",give:"bind",n:1}],text:"둘째 주사위: 최솟값이 앞 주사위의 눈이 된다. [적중] 다음 막 속박 1."},
      {name:"남길까, 지울까",of:"gate-of-keeping",dice:[{type:"방어",min:3,max:6},{type:"참격",min:2,max:4}],fx:[{on:"win",give:"barrier",n:2,to:"self"}],text:"[합 승리] 덮개 2."}],
    big:{name:"첫 줄부터 번지는 잉크",of:"next-word",dice:[{type:"참격",min:6,max:10},{type:"관통",min:3,max:6,carry:true}],fx:[{on:"hit",give:"feeble",n:1}],text:"둘째 주사위: 최솟값이 앞 주사위의 눈이 된다. [적중] 다음 막 허약 1."}},
  bodies: { "rnn-sequence-inkpot":"machine", "rnn-sequence-loco":"machine", "rnn-sequence-safe":"machine" },
  gifts: [
    { id:"rewritten-note", guestId:"rnn-sequence", name:"고쳐 쓴 쪽지", slot:"얼굴", art:"tablet",
      text:"지운 자국 위에 새 줄거리. 자국은 아직 읽힌다.", eff:{ on:"hurt", do:"draw", k:1 } },
    { id:"gate-latch", guestId:"rnn-sequence", name:"간직하는 문의 걸쇠", slot:"가슴", art:"clasp",
      text:"무엇을 남길지는 닫을 때 정한다.", eff:{ on:"key", do:"prot", k:1 } },
    { id:"carriage-shoes", guestId:"rnn-sequence", name:"줄지어 걷는 신", slot:"발", art:"knot",
      text:"앞 발자국이 있어야 다음 발자국이 있다.", eff:{ on:"combo", n:2, do:"haste", k:1 } },
  ],
  pages: [
    {id:"story-so-far",name:"지금까지의 줄거리",cost:1,emotion:0,dice:[{type:"방어",min:3,max:7}],fx:[{on:"win",give:"focus",n:1,to:"self"}],text:"[합 승리] 집중 1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"rnn-sequence",flavor:"한 문장 읽고, 쪽지를 고친다. 다음 문장은 쪽지를 들고 읽는다."},
    {id:"gate-of-keeping",name:"오래 간직하는 문",cost:2,emotion:1,dice:[{type:"방어",min:4,max:8}],fx:[{on:"use",give:"barrier",n:3,to:"self"}],text:"[사용 시] 덮개 3.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"rnn-sequence",flavor:"이건 남기고, 이건 지운다. 문은 작지만 고집이 있다."},
    {id:"next-word",name:"다음에 올 말",cost:2,emotion:2,dice:[{type:"참격",min:2,max:5},{type:"관통",min:2,max:6,carry:true}],text:"둘째 주사위: 최솟값이 앞 주사위의 눈이 된다.",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"rnn-sequence",flavor:"앞말을 알면 뒷말은 반쯤 정해져 있다."},
  ],
  keyPages: [
    {id:"memo-coat",name:"메모를 두른 장서복",text:"첫 줄을 잊기 전에 펼친다. 접대 시작 빛 +1.",perk:"light",stats:{hp:70,st:30,speed:[3,6]},coat:27,look:{hat:"Cap",hand:"book",top:"Mage",cloth:"#b8a98a",body:"#4a4234",hide:["cape"],props:[{name:"quill",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  ],
  imprint: {name:"지난 줄거리",good:[{on:"scene",n:2,do:"str",k:[1,2]}],stain:[{on:"scene",n:2,do:"str",k:[2,3]}],bad:[{on:"scene",n:3,do:"feeble",k:[2,1]}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"story-so-far",w:10},{k:"page",id:"gate-of-keeping",w:10},{k:"page",id:"next-word",w:6},{k:"key",id:"memo-coat",w:4}],
});
