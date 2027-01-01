/* 손님 「생성형 AI」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"generative-ai", floorId:"ai", concept:"생성형 AI", subject:"AI 학개론", weakness:2, archetype:"puppet", palette:"rust", accessory:"mirror", book:90,
    sourceNote:"AI 학개론 · 13강 생성형 AI (12/31)",
    enemyHpMul:0.9,
    explanation:"판별 AI가 주어진 것을 보고 맞히는 감정사라면, 생성형 AI는 새 결과물을 만들어 내는 화가입니다. 비결은 베끼기가 아니라 수많은 예시에서 패턴을 익히는 것이고, 그 패턴의 정체가 확률 분포(무엇이 나올 가능성이 얼마인지 적은 표)입니다. 확산 모델은 사진에 잡음을 섞는 과정을 배운 뒤 거꾸로 되돌리는 법을 익혀, 잡음 덩어리에서 조금씩 형태를 드러냅니다. 이때 프롬프트가 깎는 방향을 안내합니다. GAN은 위조범인 생성자와 경찰인 판별자가 겨루며 함께 자라는 방식입니다. 생성형 AI는 맞는 것이 아니라 그럴듯한 것을 뽑으므로 환각이 생기고, 손가락이 여섯 개인 그림도 같은 까닭입니다. 학습 데이터와 결과물의 권리는 아직 논쟁 중이니 결과물은 사람이 검증해야 합니다.",
    /* 겨루며 크는 둘(2027-01-01, 기믹 부품만): 생성자와 판별자는 맞수가 있는 동안 서로를 키운다 */
    gimmick:{ rules:[
      { id:"rival-hand", name:"맞수가 키운 솜씨", key:"generative-ai-fox", when:{every:2,pals:1}, do:{give:{st:"str",n:1}} },
      { id:"rival-nose", name:"맞수가 키운 코", key:"generative-ai-husky", when:{every:2,pals:1}, do:{give:{st:"prot",n:1}} } ] },
    questions:[
      { id:"generative-ai-q0", type:"mc", prompt:"판별 AI와 생성형 AI를 바르게 견준 것은?", options:["판별은 화가, 생성은 감정사","판별은 보고 맞히고, 생성은 새로 만든다","판별은 글만, 생성은 그림만 다룬다","둘 다 정답을 외워 꺼낸다"], correctIndex:1,
        why:"감정사는 그림을 보고 진짜인지 맞히고, 화가는 빈 캔버스에 그려 낸다." },
      { id:"generative-ai-q1", type:"ox", prompt:"사진을 보고 “고양이다 / 아니다”를 맞히는 AI는 생성형 AI다.", options:["O","X"], correctIndex:1,
        why:"주어진 것을 보고 가르기만 하면 판별이다. 고양이 사진을 새로 만들어야 생성이다.",
        alt:[ { prompt:"사진을 보고 “고양이다 / 아니다”를 맞히는 AI는 판별 AI다.", correctIndex:0 } ] },
      { id:"generative-ai-q2", type:"ox", prompt:"생성형 AI는 배운 예시 가운데 하나를 그대로 꺼내 내놓는다.", options:["O","X"], correctIndex:1,
        why:"예시에서 패턴을 익혀 그 패턴에 맞는 새것을 뽑는다. 베끼기가 아니라 규칙 익히기다.",
        alt:[ { prompt:"생성형 AI는 예시에서 패턴을 익혀 그 패턴에 맞는 새것을 만든다.", correctIndex:0 } ] },
      { id:"generative-ai-q3", type:"short", prompt:"어떤 것이 나올 가능성이 얼마나 되는지를 적은 표를 (    )라고 한다.", answer:"확률 분포", accept:["확률분포","probability distribution","확률 분포(probability distribution)"],
        term:"용어", why:"생성형 AI가 익힌 패턴의 정체다. 김치·돼지고기·두부가 함께 나올 가능성을 아는 감각과 같다." },
      { id:"generative-ai-q4", type:"mc", prompt:"LLM이 다음 단어를 고르는 일과 생성형 AI가 그림을 만드는 일의 공통점은?", options:["사람이 단어와 색을 정해 준다","사실인지 먼저 검사한다","익힌 확률에 따라 뽑는다","인터넷에서 찾아 붙인다"], correctIndex:2,
        why:"둘 다 배운 확률 분포에서 그럴듯한 것을 뽑는다. 사실인지 재는 단계는 없다." },
      { id:"generative-ai-q5", type:"mc", prompt:"확산 모델이 그림을 만드는 순서는?", options:["잡음 → 흐릿한 형태 → 선명한 그림","선명한 그림 → 흐릿한 형태 → 잡음","밑그림 → 색칠 → 잡음","흐릿한 형태 → 잡음 → 선명한 그림"], correctIndex:0,
        why:"잡음을 섞는 과정을 배운 뒤, 만들 때는 거꾸로 걷어 낸다. 거친 돌에서 형태를 깎는 셈이다.",
        alt:[ { prompt:"확산 모델이 배우는 동안 사진에 일어나는 일의 순서는?", options:["완전한 잡음 → 선명한 사진","선명한 사진 → 완전한 잡음","밑그림 → 색칠한 그림","사진 → 글 → 사진"], correctIndex:1, why:"배울 때는 사진에 잡음을 점점 섞는다. 만들 때는 이 길을 거꾸로 간다." } ] },
      { id:"generative-ai-q6", type:"short", prompt:"사진에 잡음을 섞는 과정을 배운 뒤 거꾸로 되돌려 그림을 만드는 모델을 (    )이라고 한다.", answer:"확산 모델", accept:["확산모델","diffusion","diffusion model","디퓨전","디퓨전 모델","확산 모델(diffusion)"],
        term:"용어", why:"요즘 이미지 생성의 주류다. 두 AI가 겨루는 GAN과는 만드는 방식이 다르다." },
      { id:"generative-ai-q7", type:"mc", prompt:"확산 모델에서 “고양이 그려 줘”라는 글이 하는 일은?", options:["잡음을 더 섞는다","저작권을 확인한다","고양이 사진을 찾아온다","잡음을 걷어 낼 방향을 안내한다"], correctIndex:3,
        why:"조각가에게 무엇을 깎을지 말해 주는 셈이다. 같은 잡음도 글에 따라 다른 그림이 된다." },
      { id:"generative-ai-q8", type:"mc", prompt:"GAN에서 위조지폐범과 경찰에 해당하는 것은?", options:["위조범 생성자, 경찰 판별자","위조범 판별자, 경찰 생성자","위조범 사용자, 경찰 프롬프트","위조범 잡음, 경찰 사진"], correctIndex:0,
        why:"만드는 쪽이 생성자, 진짜인지 가려내는 쪽이 판별자다." },
      { id:"generative-ai-q9", type:"ox", prompt:"GAN은 생성자와 판별자가 서로 겨루면서 둘 다 실력이 는다.", options:["O","X"], correctIndex:0,
        why:"더 정교하게 속이려 하고, 더 잘 잡아내려 한다. 그 끝에 진짜 같은 결과물이 나온다.",
        alt:[ { prompt:"GAN은 생성자만 배우고 판별자는 처음 실력 그대로 머문다.", correctIndex:1 } ] },
      { id:"generative-ai-q10", type:"ox", prompt:"요즘 이미지 생성은 GAN이 주류이고 확산 모델은 거의 쓰지 않는다.", options:["O","X"], correctIndex:1,
        why:"지금 주류는 확산 모델이다. GAN은 겨루며 배우는 개념을 이해하기에 좋다.",
        alt:[ { prompt:"요즘 이미지 생성의 주류는 GAN이 아니라 확산 모델이다.", correctIndex:0 } ] },
      { id:"generative-ai-q11", type:"mc", prompt:"AI가 그린 사람의 손가락이 여섯 개인 까닭은?", options:["사람이 그렇게 시켜서","화면이 작아서","맞는 것이 아니라 그럴듯한 것을 뽑아서","판별 AI가 그려서"], correctIndex:2,
        why:"손가락을 세어 보고 그리지 않는다. 글로 나타나면 환각이고, 그림으로 나타나면 여섯째 손가락이다." },
      { id:"generative-ai-q12", type:"ox", prompt:"AI가 만든 결과물의 권리가 누구에게 있는지는 이미 결론이 난 문제다.", options:["O","X"], correctIndex:1,
        why:"학습 데이터의 주인과 결과물의 권리 모두 아직 논쟁 중이다.",
        alt:[ { prompt:"학습 데이터와 AI 결과물의 권리를 둘러싼 논쟁은 아직 진행 중이다.", correctIndex:0 } ] }
    ],
    enemies:[
      { key:"generative-ai-sculptor", name:"잡음을 깎는 조각가", topic:"확률 분포·확산 모델", leader:true, dice:1, model:"puppet_barbarian", q:["generative-ai-q3","generative-ai-q4","generative-ai-q5","generative-ai-q6","generative-ai-q7","generative-ai-k0"] },
      { key:"generative-ai-fox", name:"진품을 훔쳐보는 여우", topic:"판별과 생성·GAN", dice:2, model:"fox", q:["generative-ai-q0","generative-ai-q1","generative-ai-q2","generative-ai-q8","generative-ai-q9"] },
      { key:"generative-ai-husky", name:"가짜를 맡는 경찰견", topic:"GAN·환각·저작권", dice:2, model:"husky", q:["generative-ai-q10","generative-ai-q11","generative-ai-q12","generative-ai-k1"] }
    ]
  },
  keyQuestions: [
    {id:"generative-ai-k0",type:"mc",hard:true,prompt:"甲의 AI는 지직거리는 화면에서 시작해 단계마다 조금씩 선명해지며 바다 그림을 내놓았다. 배울 때 한 일은?",
      options:["다른 AI를 속이는 연습","바다 사진에 이름표 붙이기","사진이 잡음이 되는 과정을 익히기","다음 단어 맞히기"],correctIndex:2,
      why:"잡음에서 시작해 선명해지면 확산 모델이다. 속이는 연습은 GAN의 생성자가 한다."},
    {id:"generative-ai-k1",type:"mc",hard:true,prompt:"乙이 AI에게 과제 참고 문헌을 부탁하자 제목도 지은이도 그럴듯한 책 세 권이 나왔다. 乙이 할 일로 알맞은 것은?",
      options:["도서관 목록에서 실제로 있는지 찾아본다","말투가 자신 있으니 그대로 쓴다","제목이 자연스러우니 지은이만 확인한다","AI에게 정말이냐고 묻고 맞다 하면 쓴다"],correctIndex:0,
      why:"그럴듯함은 정확함이 아니다. 답을 만든 AI의 대답도 뽑힌 말이라 검증이 되지 않는다."}
  ],
  concepts: [
    { id:"generate-vs-judge", name:"판별과 생성", q:["q0","q1","q2"], needs:["rule-vs-learn"] },
    { id:"probability-table", name:"확률 분포", q:["q3","q4"], needs:["generate-vs-judge"] },
    { id:"diffusion", name:"확산 모델", q:["q5","q6","q7","q10","k0"], needs:["probability-table"], twin:["gan"] },
    { id:"gan", name:"GAN: 생성자와 판별자", q:["q8","q9","q10"], needs:["generate-vs-judge"], twin:["diffusion"] },
    { id:"hallucination", q:["q11","k1"] },
    { id:"ai-copyright", name:"저작권과 검증", q:["q12","k1"], needs:["generate-vs-judge"] }
  ],
  combat: {names:["진품을 훔쳐보는 여우","가짜를 맡는 경찰견","잡음을 깎는 조각가"],bigName:"돌 속에 있다고 들은 것",atk:"타격",alt:"참격",
    pages:[{name:"덜 마른 지폐",of:"wet-note",dice:[{type:"관통",min:2,max:5}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."},
      {name:"킁, 일단 전부 가짜",of:"hold-to-light",dice:[{type:"방어",min:2,max:6},{type:"타격",min:2,max:4}]},
      {name:"엉뚱한 데를 깎기",of:"chip-away",dice:[{type:"타격",min:1,max:6,grow:true}],text:"이번 접대에서 이 책장을 쓸 때마다 주사위 최솟값 +1."}],
    big:{name:"돌 속에 있다고 들은 것",of:"chip-away",dice:[{type:"타격",min:5,max:10},{type:"참격",min:2,max:5}],fx:[{on:"hit",give:"bind",n:1}],text:"[적중] 다음 막 속박 1."}},
  bodies: { "generative-ai-sculptor":"puppet", "generative-ai-fox":"puppet", "generative-ai-husky":"human" },
  gifts: [
    { id:"wet-ink-thumb", guestId:"generative-ai", name:"잉크가 덜 마른 골무", slot:"손", art:"stamp",
      text:"찍을 때마다 조금 더 진짜 같아진다.", eff:{ on:"combo", n:2, do:"heal", k:1 } },
    { id:"cold-nose", guestId:"generative-ai", name:"축축한 코", slot:"얼굴", art:"mask",
      text:"눈은 속아도 냄새는 한 번 더 묻는다.", eff:{ on:"hurt", do:"haste", k:1 } },
    { id:"marble-dust", guestId:"generative-ai", name:"돌가루 묻은 장화", slot:"발", art:"mark",
      text:"걷어 낸 것이 바닥에 더 많다.", eff:{ on:"win", do:"bleed", k:1 } },
  ],
  pages: [
    {id:"wet-note",name:"진짜처럼 찍어 내기",cost:1,emotion:0,dice:[{type:"관통",min:3,max:5}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"generative-ai",flavor:"어제보다 그럴듯하다. 그거면 되는 줄 알았다."},
    {id:"hold-to-light",name:"빛에 비춰 보기",cost:1,emotion:0,dice:[{type:"방어",min:3,max:6}],fx:[{on:"win",draw:1}],text:"[합 승리] 다음 막 책장 1장.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"generative-ai",flavor:"진짜는 비춰 봐도 진짜다. 그래서 늘 비춰 본다."},
    /* 깎아 내기(2027-01-01, effects.js DIE_FX.grow): 쓸 때마다 잡음이 한 겹 걷혀 눈이 또렷해진다 */
    {id:"chip-away",name:"한 겹씩 걷어 내기",cost:1,emotion:1,dice:[{type:"타격",min:1,max:8,grow:true}],text:"이번 접대에서 이 책장을 쓸 때마다 주사위 최솟값 +1(최댓값까지).",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"generative-ai",flavor:"고양이는 처음부터 돌 속에 있었다고 한다. 깎은 사람 말로는."},
  ],
  keyPages: [
    {id:"chisel-coat",name:"돌가루를 쓴 장서복",text:"덜어 낼수록 또렷해진다. 매 턴 빛 회복 +1.",perk:"recover",stats:{hp:70,st:30,speed:[3,6]},coat:31,look:{hat:"Night",hand:"knife",top:"Barbarian",cloth:"#a8583c",body:"#47291f",hide:["cape"],props:[{name:"mirror",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  ],
  imprint: {name:"좋은 맞수",good:[{on:"lose",do:"str",k:[2,3]}],stain:[{on:"lose",do:"str",k:[3,4]}],bad:[{on:"win",do:"frag",k:[2,1]}]},   /* 각인(js/core/imprint.js): 질수록 솜씨가 는다. 이기면 방심한다 */
  pool: [{k:"page",id:"wet-note",w:10},{k:"page",id:"hold-to-light",w:10},{k:"page",id:"chip-away",w:6},{k:"key",id:"chisel-coat",w:4}],
});
