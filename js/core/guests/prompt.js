/* 손님 「프롬프트」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"prompt", floorId:"ai", concept:"프롬프트", subject:"AI 학개론", weakness:2, archetype:"scholar", palette:"verdant", accessory:"quill", book:67,
    sourceNote:"AI 학개론 · 12강 프롬프트 (12/30)",
    enemyHpMul:1.12,
    explanation:"프롬프트는 AI에게 주는 입력 글 전체입니다. 질문뿐 아니라 부탁·예시·배경 설명까지 모두 들어갑니다. LLM은 다음 토큰을 예측하므로 프롬프트는 예측이 시작되는 출발점입니다. 좋은 프롬프트의 재료는 역할·맥락·작업·형식 네 가지이고, 맥락은 AI가 모르는 내 사정입니다. 예시 없이 바로 시키면 제로샷, 예시를 몇 개 보여 주고 시키면 퓨샷입니다. ‘단계별로 생각해 봐’라고 시켜 풀이 과정을 쓰게 하는 방법이 사고의 사슬이며, 적어 둔 중간 풀이가 다음 글을 예측할 때 힌트가 되어 계산·추론 실수가 줄어듭니다. 한 번에 완벽할 필요 없이 결과를 보고 고쳐 가며 다듬으면 됩니다. 잘 써도 환각은 사라지지 않으니 중요한 사실은 확인하고, 비밀번호나 민감한 개인정보는 넣지 않습니다.",
    /* 말하지 않은 사정(2026-12-31, 기믹 부품만): 손에 쥐고 꺼내지 않은 것이 많으면 이정표가 빈칸을 제멋대로 채운다 */
    gimmick:{ rules:[ { id:"unsaid", name:"말하지 않은 사정", key:"prompt-signpost", when:{hand:4}, do:{dice:1} } ] },
    questions:[
      { id:"prompt-q0", type:"mc", prompt:"프롬프트란?", options:["AI가 내놓은 답","AI를 만든 회사의 설명서","AI에게 주는 입력 글 전체","AI가 배운 글의 양"], correctIndex:2,
        why:"답이 아니라 답이 시작되는 출발점이다. 여기서부터 다음 말이 이어진다." },
      { id:"prompt-q1", type:"ox", prompt:"질문만 프롬프트이고, 함께 적은 예시나 배경 설명은 프롬프트가 아니다.", options:["O","X"], correctIndex:1,
        why:"질문·부탁·예시·배경 설명까지, AI에게 건넨 글은 모두 들어간다.",
        alt:[ { prompt:"질문과 함께 적은 예시나 배경 설명도 프롬프트에 들어간다.", correctIndex:0 } ] },
      { id:"prompt-q2", type:"mc", prompt:"좋은 프롬프트의 재료 네 가지는?", options:["역할·맥락·작업·형식","제목·저자·날짜·출처","질문·정답·해설·점수","인코더·디코더·토큰·환각"], correctIndex:0,
        why:"누구로서, 어떤 사정에서, 무엇을, 어떤 모양으로. 이 넷을 적으면 결과가 크게 좋아진다." },
      { id:"prompt-q3", type:"mc", prompt:"“나는 대학 신입생이고 코딩은 처음이야.” 프롬프트의 재료 중 무엇인가?", options:["역할","형식","작업","맥락"], correctIndex:3,
        why:"AI가 모르는 내 사정이라 맥락이다. 역할은 AI에게 맡기는 자리를 말한다.",
        alt:[ { prompt:"“너는 10년 차 영어 선생님이야.” 프롬프트의 재료 중 무엇인가?", options:["맥락","역할","작업","형식"], correctIndex:1, why:"AI에게 맡기는 자리라 역할이다. 맥락은 AI가 모르는 내 사정을 말한다." } ] },
      { id:"prompt-q4", type:"mc", prompt:"“비유 하나, 예시 코드 하나, 5줄 이내로.” 프롬프트의 재료 중 무엇인가?", options:["맥락","형식","역할","작업"], correctIndex:1,
        why:"답의 모양을 정해 준다. 무엇을 해 달라는 부탁 자체는 작업이다.",
        alt:[ { prompt:"“파이썬 반복문을 설명해 줘.” 프롬프트의 재료 중 무엇인가?", options:["형식","역할","작업","맥락"], correctIndex:2, why:"무엇을 해 달라는 부탁이라 작업이다. 답의 모양을 정하는 말은 형식이다." } ] },
      { id:"prompt-q5", type:"ox", prompt:"내 사정을 적지 않아도 AI가 알아서 읽어 내므로 맥락은 필요 없다.", options:["O","X"], correctIndex:1,
        why:"AI는 머릿속을 읽지 못한다. 초보인지 전문가인지 적어 주어야 눈높이가 맞는다.",
        alt:[ { prompt:"AI는 내 머릿속을 읽지 못하므로 내 사정을 적어 주는 편이 좋다.", correctIndex:0 } ] },
      { id:"prompt-q6", type:"short", prompt:"예시 없이 바로 시키는 방식을 (    )이라고 한다.", answer:"제로샷", accept:["zero-shot","zero shot","제로 샷","제로샷(zero-shot)"],
        term:"용어", why:"보여 준 예시가 0개라서 제로다. 예시를 몇 개 보여 주는 방식과 짝을 이룬다." },
      { id:"prompt-q7", type:"short", prompt:"예시를 몇 개 먼저 보여 주고 시키는 방식을 (    )이라고 한다.", answer:"퓨샷", accept:["few-shot","few shot","퓨 샷","퓨샷(few-shot)"],
        term:"용어", why:"신입에게 견본 두 장을 보여 주는 것과 같다. 말로만 설명하는 것보다 정확하다." },
      { id:"prompt-q8", type:"mc", prompt:"“기쁨 → 웃는 얼굴, 슬픔 → 우는 얼굴, 화남 → ?”이라고 쓰면 AI가 화난 얼굴을 내놓는 까닭은?", options:["앞의 예시에서 본 패턴을 따라가서","화난 얼굴만 배워서","질문이 짧아서","사람이 답을 미리 적어 줘서"], correctIndex:0,
        why:"견본 두 개가 ‘감정 → 얼굴’이라는 틀을 보여 주었다. 퓨샷이 통하는 원리다." },
      { id:"prompt-q9", type:"mc", prompt:"‘사고의 사슬(Chain of Thought)’이란?", options:["AI 여러 대를 줄로 잇는 것","예시 없이 바로 시키는 것","단계별로 풀이 과정을 쓰게 하는 것","답을 한 낱말로 줄이는 것"], correctIndex:2,
        why:"“단계별로 생각해 봐” 한마디면 된다. 견본을 보여 주는 퓨샷과는 다른 방법이다." },
      { id:"prompt-q10", type:"mc", prompt:"“단계별로 생각해 봐”라고 하면 계산 실수가 줄어드는 까닭은?", options:["AI가 시간을 끌며 쉬어서","적어 둔 중간 풀이가 다음 글의 힌트가 되어서","글을 더 적게 써서","새로 사전학습을 해서"], correctIndex:1,
        why:"앞에 쓴 글을 보고 다음을 예측하기 때문이다. 암산 대신 종이에 식을 적는 것과 같다." },
      { id:"prompt-q11", type:"ox", prompt:"프롬프트를 아주 잘 쓰면 환각은 완전히 사라진다.", options:["O","X"], correctIndex:1,
        why:"줄일 수는 있어도 없앨 수는 없다. 중요한 사실은 여전히 확인해야 한다.",
        alt:[ { prompt:"프롬프트를 잘 써도 환각은 남으니 중요한 사실은 확인해야 한다.", correctIndex:0 } ] },
      { id:"prompt-q12", type:"ox", prompt:"결과를 보고 “더 짧게”, “표로” 하며 고쳐 가는 것이 프롬프트를 쓰는 정석이다.", options:["O","X"], correctIndex:0,
        why:"첫 부탁이 완벽할 필요는 없다. 나온 결과가 다음 부탁의 재료가 된다.",
        alt:[ { prompt:"프롬프트는 한 번에 완벽하게 써야 하고, 결과를 보고 고쳐 말하면 안 된다.", correctIndex:1 } ] },
      { id:"prompt-q13", type:"mc", prompt:"프롬프트에 넣지 말아야 할 것은?", options:["원하는 답의 길이","내가 초보라는 사정","보여 줄 예시","내 계좌의 비밀번호"], correctIndex:3,
        why:"맥락을 적으라는 말이 민감한 정보까지 적으라는 뜻은 아니다." }
    ],
    enemies:[
      { key:"prompt-signpost", name:"아무 데나 가리키는 이정표", topic:"프롬프트와 재료 네 가지", leader:true, dice:2, model:"signpost", q:["prompt-q0","prompt-q1","prompt-q2","prompt-q3","prompt-q4","prompt-q5","prompt-q13","prompt-k0"] },
      { key:"prompt-crane", name:"견본대로 접는 종이학", topic:"퓨샷·사고의 사슬·다듬기", dice:2, model:"crane", q:["prompt-q6","prompt-q7","prompt-q8","prompt-q9","prompt-q10","prompt-q11","prompt-q12","prompt-k1"] }
    ]
  },
  keyQuestions: [
    {id:"prompt-k0",type:"mc",hard:true,prompt:"甲이 썼다. “너는 영어 선생님이야. 관계대명사를 설명해 줘. 표 하나, 5줄 이내로.” 답이 너무 어려웠다. 네 재료 중 빠진 것은?",
      options:["역할","작업","형식","맥락"],correctIndex:3,
      why:"선생님(역할)·설명(작업)·표와 5줄(형식)은 있다. 甲이 어느 수준인지가 없다."},
    {id:"prompt-k1",type:"mc",hard:true,prompt:"乙은 상품평을 ‘칭찬’이나 ‘불만’ 한 낱말로만 가르고 싶은데 답이 자꾸 길다. 퓨샷으로 고친 것은?",
      options:["“너는 상품평 전문가야.”","“빨라요→칭찬, 깨졌어요→불만, 예뻐요→?”","“단계별로 생각해 봐.”","“상품평을 갈라 줘.”"],correctIndex:1,
      why:"견본 두 개가 답의 모양까지 보여 준다. 나머지는 차례로 역할, 사고의 사슬, 제로샷이다."}
  ],
  concepts: [
    { id:"prompt-what", name:"프롬프트란", q:["q0","q1","q13"], needs:["pretraining"] },
    { id:"prompt-parts", name:"역할·맥락·작업·형식", q:["q2","q3","q4","q5","k0"], needs:["prompt-what"] },
    { id:"few-shot", name:"제로샷과 퓨샷", q:["q6","q7","q8","k1"], needs:["prompt-what"], twin:["chain-of-thought"] },
    { id:"chain-of-thought", name:"사고의 사슬", q:["q9","q10"], needs:["pretraining"], twin:["few-shot"] },
    { id:"prompt-refine", name:"고쳐 가며 다듬기", q:["q12"], needs:["prompt-parts"] },
    { id:"hallucination", q:["q11"] }
  ],
  combat: {names:["아무 데나 가리키는 이정표","견본대로 접는 종이학","빈칸투성이 주문서"],bigName:"아무거나, 알아서",atk:"참격",alt:"관통",
    pages:[{name:"저쪽 아니면 이쪽",dice:[{type:"타격",min:2,max:7}]},
      {name:"견본대로 한 번 더",of:"two-samples",dice:[{type:"참격",min:2,max:4},{type:"관통",min:2,max:4}],power:{when:"shots",n:1,add:1},text:"이번 막 상대에게 먼저 쓰인 책장이 있으면 모든 주사위 +1."},
      {name:"접힌 자리 펴기",of:"written-steps",dice:[{type:"방어",min:3,max:6},{type:"관통",min:2,max:4,carry:true}],fx:[{on:"win",give:"haste",n:1,to:"self"}],text:"둘째 주사위: 최솟값이 앞 주사위의 눈이 된다. [합 승리] 다음 막 신속 1."}],
    big:{name:"아무거나, 알아서",of:"full-order",dice:[{type:"방어",min:2,max:6},{type:"타격",min:3,max:9}],fx:[{on:"win",give:"focus",n:1,to:"self"}],text:"[합 승리] 집중 1."}},
  bodies: { "prompt-signpost":"puppet", "prompt-crane":"puppet" },
  gifts: [
    { id:"order-pencil", guestId:"prompt", name:"주문받는 연필", slot:"손", art:"pin",
      text:"되묻는 것이 받아 적는 것보다 먼저다.", eff:{ on:"key", do:"light", k:1 } },
    { id:"sample-fold", guestId:"prompt", name:"견본으로 접은 귀", slot:"머리", art:"page",
      text:"말로는 세 번, 보여 주면 한 번.", eff:{ on:"combo", n:2, do:"str", k:1 } },
    { id:"crossed-out-map", guestId:"prompt", name:"고쳐 그린 약도", slot:"가슴", art:"compass",
      text:"지운 길이 많을수록 남은 길이 또렷하다.", eff:{ on:"lose", do:"haste", k:1 } },
  ],
  pages: [
    {id:"full-order",name:"빈칸 없는 주문서",cost:1,emotion:0,dice:[{type:"방어",min:3,max:7}],fx:[{on:"win",give:"focus",n:1,to:"self"}],text:"[합 승리] 집중 1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"prompt",flavor:"누가, 어떤 사정으로, 무엇을, 어떤 접시에."},
    /* 견본(2026-12-31, effects.js PAGE_POWER.shots): 먼저 보여 준 책장 수를 읽는 퓨샷 */
    {id:"two-samples",name:"견본 두 장",cost:2,emotion:1,dice:[{type:"참격",min:2,max:4},{type:"관통",min:2,max:4}],power:{when:"shots",n:2,add:2},text:"이번 막 이 적에게 먼저 쓰인 책장이 2장 이상이면 모든 주사위 +2.",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"prompt",flavor:"이렇게 접고, 이렇게. 자, 이제 네 차례."},
    /* 주문서를 두른 장서복 전용: 두루마리에 한 줄씩 적으며 몸을 낮추는 모션(js/stage/moves.js stepsBlock) */
    {id:"written-steps",name:"적어 가며 푸는 식",cost:1,emotion:2,dice:[{type:"방어",min:2,max:4},{type:"관통",min:1,max:4,carry:true}],text:"둘째 주사위: 최솟값이 앞 주사위의 눈이 된다.",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"prompt",exclusiveKey:"order-coat",flavor:"암산은 틀려도 자국이 없다. 한 줄 적고, 그 줄을 보고, 또 한 줄."},
  ],
  keyPages: [
    {id:"order-coat",name:"주문서를 두른 장서복",text:"묻기 전에 먼저 적는다. 「적어 가며 푸는 식」을 쓴 막엔 공격 주사위 +2.",perk:"none",stats:{hp:73,st:30,speed:[3,6]},passive:{exclusiveAdd:2,page:"written-steps"},coat:30,exclusivePage:"written-steps",look:{hat:"Cap",hand:"book",top:"Rogue",cloth:"#4f8a5c",body:"#24402c",hide:["cape"],props:[{name:"scroll",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  ],
  imprint: {name:"또렷한 부탁",good:[{dice:"전부",when:"focus",only:"min",k:1},{on:"correct",do:"calm",k:[1,2]}],stain:[{dice:"전부",when:"focus",k:1},{on:"correct",do:"calm",k:[2,3]}],bad:[{dice:"전부",when:"lone",k:-1}]},   /* 각인(js/core/imprint.js): 같은 곳을 가리키면 또렷해지고, 따로 말하면 흐려진다 */
  pool: [{k:"page",id:"full-order",w:10},{k:"page",id:"two-samples",w:6},{k:"page",id:"written-steps",w:6},{k:"key",id:"order-coat",w:4}],
});
