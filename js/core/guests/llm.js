/* 손님 「LLM」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"llm", floorId:"ai", concept:"LLM (대규모 언어 모델)", subject:"AI 학개론", weakness:2, archetype:"fixer", palette:"amber", accessory:"orb", book:69,
    sourceNote:"AI 학개론 · 11강 LLM (12/29)",
    enemyHpMul:0.9,
    explanation:"LLM(대규모 언어 모델)은 글을 엄청나게 많이 읽고 다음에 올 말을 맞히도록 훈련한 거대한 트랜스포머입니다. 글은 토큰이라는 조각으로 나눠 읽고 쓰며, 요금과 길이 제한도 토큰으로 셉니다. 사전학습에서는 다음 토큰 맞히기를 수없이 되풀이하고, 그 부산물로 문법·상식·코딩 능력이 생깁니다. 이때까지는 글을 이어 쓰는 기계에 가깝습니다. 그 뒤 사람이 쓴 모범 답안으로 더 훈련하는 것이 파인튜닝, 사람이 더 나은 답을 골라 주어 길들이는 것이 RLHF입니다. LLM은 사실인지가 아니라 그럴듯한지를 따라 말을 고르므로 모르는 것도 자신 있게 지어낼 수 있는데, 이것이 환각입니다. 한 번에 볼 수 있는 길이(컨텍스트 윈도우)가 정해져 있고 학습 이후의 소식은 모르니, 중요한 사실은 출처로 확인해야 합니다.",
    /* 확인하지 않은 말(2026-12-31, 기믹 부품만): 아무도 들여다보지 않은 등불은 그럴듯한 말을 퍼뜨린다. 정답이어도 퍼지고(출처는 따로 확인), 틀리면 더 자신만만해진다 */
    gimmick:{ rules:[
      { id:"unchecked", name:"확인하지 않은 말", key:"llm-angler", when:{ignored:true}, do:{give:{st:"frag",n:1,to:"foes"}}, answer:"any" },
      { id:"confident", name:"자신 있는 거짓말", key:"llm-angler", when:{ignored:true}, do:{give:{st:"str",n:1}}, answer:"wrong" } ] },
    questions:[
      { id:"llm-q0", type:"mc", prompt:"LLM(대규모 언어 모델)을 가장 잘 설명한 것은?", options:["사람이 문법 규칙을 하나씩 적어 넣은 번역기","다음에 올 말을 맞히도록 훈련한 거대한 트랜스포머","사진 속 물건을 찾는 합성곱 신경망","질문과 답을 통째로 저장해 둔 사전"], correctIndex:1,
        why:"많은 글을 읽으며 다음 말 맞히기를 익힌 모델이다. 답을 저장해 두고 꺼내는 것이 아니다." },
      { id:"llm-q1", type:"short", prompt:"LLM이 글을 읽고 쓸 때 쓰는 가장 작은 조각을 (    )이라고 한다.", answer:"토큰", accept:["token","토큰(token)"],
        term:"용어", why:"레고 블록처럼 글을 이루는 조각이다. 글자나 단어와 꼭 들어맞지는 않는다." },
      { id:"llm-q2", type:"ox", prompt:"LLM은 글을 언제나 단어 하나씩 똑같이 끊어 읽는다.", options:["O","X"], correctIndex:1,
        why:"단어가 아니라 토큰이 단위다. 한 단어가 토큰 여러 개로 쪼개지기도 한다.",
        alt:[ { prompt:"LLM이 읽을 때는 한 단어가 토큰 여러 개로 쪼개질 수 있다.", correctIndex:0 } ] },
      { id:"llm-q3", type:"mc", prompt:"토큰이 무엇인지 알아 두면 쓸모 있는 까닭은?", options:["토큰이 적을수록 언제나 정답이라서","토큰을 외워야 AI가 켜져서","토큰마다 사람이 답을 적어 줘서","요금과 길이 제한을 토큰 수로 세서"], correctIndex:3,
        why:"글자 수가 아니라 토큰 수가 기준이다. 한국어는 영어보다 잘게 쪼개지는 편이다." },
      { id:"llm-q4", type:"mc", prompt:"LLM이 사전학습 때 되풀이해서 푸는 문제는?", options:["다음에 올 토큰 맞히기","더 예의 바른 답 고르기","논문의 출처 찾기","사진에 이름표 붙이기"], correctIndex:0,
        why:"목표는 단순하지만 수없이 되풀이하면 문법·상식·코딩 능력이 부산물로 따라온다.",
        alt:[ { prompt:"사전학습에서 LLM의 파라미터를 고치는 때는?", options:["사람이 버튼을 누를 때마다","다음 토큰을 틀리게 맞혔을 때","글을 다 지웠을 때","질문이 짧을 때"], correctIndex:1 } ] },
      { id:"llm-q5", type:"ox", prompt:"사전학습만 마친 모델은 질문에 답하기보다 글을 이어 쓰는 기계에 가깝다.", options:["O","X"], correctIndex:0,
        why:"많이 읽었을 뿐, 질문을 받으면 좋은 답으로 돌려주는 형식은 아직 배우지 않았다.",
        alt:[ { prompt:"사전학습만 마치면 모델은 질문에 예의 바르게 답하는 법까지 다 익힌다.", correctIndex:1 } ] },
      { id:"llm-q6", type:"mc", prompt:"LLM의 ‘Large’는 무엇이 크다는 뜻인가?", options:["화면에 나오는 글자","답변의 길이","파라미터 수와 학습한 글의 양","쓰는 사람의 수"], correctIndex:2,
        why:"조절 다이얼(파라미터)이 수십억 개를 넘고, 읽은 글도 수조 단어에 이른다." },
      { id:"llm-q7", type:"mc", prompt:"파인튜닝이란?", options:["처음부터 모든 글을 다시 읽히는 것","사전학습된 모델을 모범 답안으로 더 훈련하는 것","글을 토큰으로 쪼개는 것","한 번에 볼 수 있는 길이를 줄이는 것"], correctIndex:1,
        why:"이미 많이 읽은 모델에 ‘질문 → 좋은 답’의 형식을 덧가르친다." },
      { id:"llm-q8", type:"short", prompt:"모델이 낸 여러 답 중 사람이 더 나은 것을 골라 길들이는 ‘사람 피드백 강화학습’의 영어 약자는?", answer:"RLHF", accept:["알엘에이치에프","rlhf"],
        term:"용어", why:"모범 답안을 보여 주는 파인튜닝과 달리, 사람이 고른 쪽이 상이 된다. 강화학습의 응용이다." },
      { id:"llm-q9", type:"mc", prompt:"LLM을 ‘책을 많이 읽은 신입 사원’에 빗대면, 입사 뒤 사수에게 업무 매너를 배우는 단계는?", options:["사전학습","토큰 나누기","환각","파인튜닝·RLHF"], correctIndex:3,
        why:"책을 읽던 시절이 사전학습이고, 사람에게 맞춰 다듬는 때가 파인튜닝·RLHF다.",
        alt:[ { prompt:"LLM을 신입 사원에 빗대면, 입사 전에 책을 잔뜩 읽어 둔 단계는?", options:["사전학습","파인튜닝","RLHF","환각"], correctIndex:0 } ] },
      { id:"llm-q10", type:"short", prompt:"LLM이 사실이 아닌 것을 그럴듯하게 지어내는 현상을 (    )이라고 한다.", answer:"환각", accept:["hallucination","할루시네이션","환각(hallucination)","환각 현상"],
        term:"용어", why:"말투가 자신 있다고 사실인 것은 아니다. 매끄러워서 더 알아채기 어렵다." },
      { id:"llm-q11", type:"mc", prompt:"LLM이 환각을 일으키는 까닭은?", options:["사람을 속이도록 훈련해서","토큰이 너무 커서","사실인지보다 그럴듯한 다음 말을 고르도록 훈련해서","글을 읽은 적이 없어서"], correctIndex:2,
        why:"일부러 속이는 것이 아니다. 모르는 자리도 이어질 법한 말로 매끄럽게 채워 버린다." },
      { id:"llm-q12", type:"mc", prompt:"컨텍스트 윈도우란?", options:["모델이 한 번에 볼 수 있는 길이","모델이 배운 글의 전체 양","모델이 켜지는 화면 창","모델이 틀린 횟수"], correctIndex:0,
        why:"학습한 양과는 다르다. 지금 대화에서 한꺼번에 놓고 볼 수 있는 만큼을 가리킨다." },
      { id:"llm-q13", type:"ox", prompt:"LLM은 검색 도구가 없어도 학습이 끝난 뒤에 나온 소식을 저절로 안다.", options:["O","X"], correctIndex:1,
        why:"읽은 글이 끝난 데서 아는 것도 멈춘다. 검색 도구를 붙이면 보완할 수 있다.",
        alt:[ { prompt:"LLM에 검색 도구를 붙이면 학습 이후의 소식을 모르는 약점을 보완할 수 있다.", correctIndex:0 } ] }
    ],
    enemies:[
      { key:"llm-vending", name:"동전을 삼키는 자판기", topic:"LLM·토큰·사전학습", leader:true, dice:2, model:"vending", q:["llm-q0","llm-q1","llm-q2","llm-q3","llm-q4","llm-q5","llm-q6"] },
      { key:"llm-clock", name:"예절을 가르치는 괘종시계", topic:"파인튜닝과 RLHF", dice:1, model:"grandclock", q:["llm-q7","llm-q8","llm-q9","llm-k0"] },
      { key:"llm-angler", name:"그럴듯한 등불의 아귀", topic:"환각과 한계", dice:2, model:"angler", q:["llm-q10","llm-q11","llm-q12","llm-q13","llm-k1"] }
    ]
  },
  keyQuestions: [
    {id:"llm-k0",type:"mc",hard:true,prompt:"甲의 모델은 글은 매끄럽게 잇는데 “프랑스의 수도는?”이라 물으면 답 대신 “독일의 수도는?” 하고 질문을 이어 쓴다. 더 거쳐야 할 단계는?",
      options:["사전학습","토큰 나누기","파인튜닝","컨텍스트 윈도우 줄이기"],correctIndex:2,
      why:"글을 잇는 힘은 이미 있다. 질문을 받으면 답한다는 형식을 모범 답안으로 배워야 한다."},
    {id:"llm-k1",type:"mc",hard:true,prompt:"乙이 LLM에 논문을 추천받았다. 제목도 저자도 그럴듯한데 찾아보니 없는 논문이다. 현상과 알맞은 대처는?",
      options:["과적합 – 더 짧게 묻는다","환각 – 출처를 직접 확인한다","사전학습 – 같은 질문을 되풀이한다","토큰 부족 – 답을 그대로 믿는다"],correctIndex:1,
      why:"그럴듯함과 사실은 다르다. 되물어도 또 지어낼 수 있으니 바깥의 출처로 확인한다."}
  ],
  concepts: [
    { id:"llm-what", name:"LLM이란", q:["q0","q6"], needs:["encoder-decoder"] },
    { id:"token", name:"토큰", q:["q1","q2","q3"], needs:["llm-what"] },
    { id:"pretraining", name:"사전학습과 다음 토큰 예측", q:["q4","q5"], needs:["token","descent"], twin:["fine-tuning"] },
    { id:"fine-tuning", name:"파인튜닝과 RLHF", q:["q7","q8","q9","k0"], needs:["pretraining","reinforcement"], twin:["pretraining"] },
    { id:"hallucination", name:"환각", q:["q10","q11","k1"], needs:["pretraining"] },
    { id:"llm-limits", name:"컨텍스트 윈도우와 최신 소식", q:["q12","q13"], needs:["token"] }
  ],
  combat: {names:["동전을 삼키는 자판기","예절을 가르치는 괘종시계","그럴듯한 등불의 아귀"],bigName:"멈추지 않는 다음 말",atk:"타격",alt:"관통",
    pages:[{name:"한 조각에 한 닢",of:"one-token",dice:[{type:"타격",min:2,max:4},{type:"타격",min:2,max:4}]},
      {name:"그렇게 말씀하시면 곤란합니다",of:"check-source",dice:[{type:"방어",min:3,max:6},{type:"타격",min:2,max:5}],fx:[{on:"win",give:"feeble",n:1}],text:"[합 승리] 다음 막 허약 1."},
      {name:"이쪽이 출구",of:"better-answer",dice:[{type:"관통",min:2,max:4},{type:"참격",min:2,max:3}],fx:[{on:"hit",give:"bind",n:1}],text:"[적중] 다음 막 속박 1."}],
    big:{name:"멈추지 않는 다음 말",of:"one-token",dice:[{type:"타격",min:3,max:6},{type:"타격",min:3,max:6},{type:"관통",min:3,max:6}],fx:[{on:"win",give:"str",n:1,to:"self"}],text:"[합 승리] 다음 막 힘 1."}},
  bodies: { "llm-vending":"machine", "llm-clock":"machine", "llm-angler":"puppet" },
  gifts: [
    { id:"last-coin", guestId:"llm", name:"마지막에 남은 동전", slot:"손", art:"badge",
      text:"넣으면 말이 나오고, 쥐고 있으면 조용하다.", eff:{ on:"hit", do:"light", k:1 } },
    { id:"butler-tie", guestId:"llm", name:"괘종시계의 나비넥타이", slot:"목", art:"ribbon",
      text:"아는 것이 많아도 인사가 먼저다.", eff:{ on:"correct", do:"calm", k:1 } },
    { id:"unlit-lure", guestId:"llm", name:"꺼 둔 초롱", slot:"머리", art:"lantern",
      text:"밝은 쪽이 맞는 쪽은 아니었다.", eff:{ on:"wrong", do:"prot", k:1 } },
  ],
  pages: [
    {id:"one-token",name:"한 닢에 한 조각",cost:1,emotion:0,dice:[{type:"타격",min:3,max:5}],fx:[{on:"hit",draw:1}],text:"[적중] 다음 막 책장 1장.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"llm",flavor:"딸깍. 말이 한 조각 떨어진다. 이어지는 조각은 이어지는 동전으로."},
    {id:"check-source",name:"출처를 대 보세요",cost:1,emotion:0,dice:[{type:"방어",min:3,max:6}],fx:[{on:"use",cleanse:1}],text:"[사용 시] 정화 1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"llm",flavor:"목소리가 또렷한 것과 사실인 것은 다른 칸에 적는다."},
    /* 골라 굴리기(2026-12-31, effects.js DIE_FX.pick): 답 여럿 중 사람이 나은 쪽을 고르는 RLHF */
    {id:"better-answer",name:"이쪽이 더 나아요",cost:2,emotion:2,dice:[{type:"관통",min:1,max:6,pick:true},{type:"참격",min:1,max:4,pick:true}],text:"주사위마다 두 번 굴려 나은 쪽을 고른다. 정답 막엔 세 번 굴린다.",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"llm",flavor:"답은 여럿 나왔다. 고르는 일이 남았다."},
  ],
  keyPages: [
    {id:"manners-coat",name:"예절을 익힌 장서복",text:"많이 읽은 다음엔 듣는 법을 배운다. 체력 +10.",perk:"hp10",stats:{hp:72,st:30,speed:[3,6]},coat:29,look:{hat:"Top",hand:"staff",top:"Barbarian",cloth:"#b9822e",body:"#3d2c18",hide:["cape"],props:[{name:"orb",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  ],
  imprint: {name:"그다음 말",good:[{dice:"공격",when:"later",k:[2,3]}],stain:[{dice:"공격",when:"later",k:[3,4]},{on:"win",do:"calm",k:2}],bad:[{on:"wrong",do:"jolt",k:[3,2]}]},   /* 각인(js/core/imprint.js): 앞말이 있어야 뒷말이 세진다 */
  pool: [{k:"page",id:"one-token",w:10},{k:"page",id:"check-source",w:10},{k:"page",id:"better-answer",w:6},{k:"key",id:"manners-coat",w:4}],
});
