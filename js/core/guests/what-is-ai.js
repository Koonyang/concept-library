/* 손님 「AI란 무엇인가」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"what-is-ai", floorId:"ai", concept:"AI란 무엇인가", subject:"AI 학개론", weakness:1, archetype:"scholar", palette:"steel", accessory:"gear", book:59,
    sourceNote:"AI 학개론 · 1강 AI란 무엇인가 (12/19)",
    explanation:"AI(인공지능)는 알아보기·말 알아듣기·판단·글쓰기처럼 사람이 머리를 써야 했던 일을 기계가 하게 만든 기술 전체로, '교통수단'처럼 여러 기술을 품는 큰 우산입니다. 옛날에는 사람이 \"이러면 저렇게\"를 일일이 적는 규칙 기반(예: 자판기)이었지만, 요즘 AI는 예시를 잔뜩 보고 규칙을 스스로 찾는 학습 기반이 거의 전부입니다(고양이 사진 1만 장 → 뾰족한 귀·수염·동그란 눈). 지금 쓰는 AI는 바둑 AI·번역기처럼 한 가지만 잘하는 약한 AI(좁은 AI)이고, 사람처럼 뭐든 해내는 강한 AI(범용 AI, AGI)는 아직 목표 단계입니다. AI의 3요소는 데이터(교재)·알고리즘(공부 방법)·컴퓨팅(체력, GPU)이며 하나라도 부족하면 성능이 안 납니다. 지금 AI는 \"이런 입력엔 이런 출력이 많았다\"는 통계적 패턴을 정교하게 쓰는 것이고, 그것이 사람의 이해와 같은지는 학자들도 갈립니다. 그래서 그럴듯하지만 틀릴 수 있습니다.",
    enemyHpMul:0.8,   /* 쉬움(1) 손님인데 문제가 14개라 적 체력이 커서 낮춤 (2026-12-19 시뮬 70%·사서 3명) */
    gimmick:{ confuse:{ pair:["what-is-ai-learner","what-is-ai-rulebook"], heal:0.1 } },   /* 헷갈림 쌍(2026-12-19): 규칙 기반 ↔ 학습 기반 */
    questions:[
      { id:"what-is-ai-q0", type:"mc", prompt:"AI(인공지능)를 가장 잘 설명한 것은?", options:["사람이 머리 써서 하던 일을 기계가 하게 만든 기술 전체","사람처럼 생각하고 말하는 로봇 한 종류","외국어를 번역하는 프로그램","계산을 아주 빠르게 하는 기계"], correctIndex:0,
        why:"AI는 알아보기·말하기·판단처럼 머리 쓰는 일을 기계가 하게 한 기술 전체다. 로봇이나 번역기는 그중 일부다." },
      { id:"what-is-ai-q1", type:"mc", prompt:"“만약 A면 B”를 사람이 일일이 적어 주는 방식은?", options:["규칙 기반","학습 기반","강한 AI","컴퓨팅"], correctIndex:0,
        why:"사람이 규칙을 적어 주면 규칙 기반, 예시를 보고 스스로 찾으면 학습 기반이다." },
      { id:"what-is-ai-q2", type:"ox", prompt:"자판기는 학습 기반 방식의 예다.", options:["O","X"], correctIndex:1,
        why:"자판기는 사람이 정한 대로만 움직인다. 스스로 배우는 것이 없으니 규칙 기반이다.",
        alt:[ { prompt:"자판기는 규칙 기반 방식의 예다.", correctIndex:0 } ] },
      { id:"what-is-ai-q3", type:"mc", prompt:"고양이 사진 1만 장을 보여 주자 컴퓨터가 '뾰족한 귀+수염+동그란 눈' 패턴을 스스로 잡았다. 어떤 방식인가?", options:["규칙 기반","학습 기반","강한 AI","컴퓨팅"], correctIndex:1,
        why:"사람이 패턴을 알려 주지 않았는데 예시에서 스스로 찾았다. 그것이 학습 기반이다." },
      { id:"what-is-ai-q4", type:"ox", prompt:"요즘 AI는 거의 다 예시를 보고 스스로 규칙을 찾는 학습 기반 방식이다.", options:["O","X"], correctIndex:0,
        why:"옛날에는 사람이 규칙을 적었지만, 요즘 AI는 거의 다 예시에서 스스로 규칙을 찾는다.",
        alt:[ { prompt:"요즘 AI는 거의 다 사람이 규칙을 일일이 적어 주는 규칙 기반 방식이다.", correctIndex:1 } ] },
      { id:"what-is-ai-q5", type:"ox", prompt:"번역기와 바둑 AI는 강한 AI다.", options:["O","X"], correctIndex:1,
        why:"바둑이나 번역, 한 가지만 잘하면 약한 AI다. 사람보다 잘해도 강한 AI가 되지는 않는다.",
        alt:[ { prompt:"번역기와 바둑 AI는 약한 AI다.", correctIndex:0 } ] },
      { id:"what-is-ai-q6", type:"mc", prompt:"강한 AI(범용 AI, AGI)에 대한 설명으로 옳은 것은?", options:["바둑 AI가 나오면서 이미 완성되었다","한 가지 일만 아주 잘하는 AI다","사람처럼 뭐든 해내는 AI로, 아직 목표 단계다","규칙 기반 AI를 부르는 다른 이름이다"], correctIndex:2,
        why:"강한 AI는 사람처럼 무엇이든 해내는 AI다. 바둑 AI는 한 가지만 하는 약한 AI이고, 강한 AI는 아직 없다." },
      { id:"what-is-ai-q7", type:"ox", prompt:"지금 우리가 쓰는 AI는 전부 약한 AI(좁은 AI)다.", options:["O","X"], correctIndex:0,
        why:"지금 AI는 저마다 정해진 일을 잘하는 약한 AI다. 무엇이든 해내는 강한 AI는 아직 목표다." },
      { id:"what-is-ai-q8", type:"mc", prompt:"AI의 3요소를 '교재 / 공부 방법 / 체력'에 짝지을 때, '공부 방법'에 해당하는 것은?", options:["데이터","알고리즘","컴퓨팅(GPU)","약한 AI"], correctIndex:1,
        why:"교재는 데이터, 공부 방법은 알고리즘, 체력은 컴퓨팅(GPU)이다.",
        alt:[ { prompt:"AI의 3요소를 '교재 / 공부 방법 / 체력'에 짝지을 때, '교재'에 해당하는 것은?", correctIndex:0 } ] },
      { id:"what-is-ai-q9", type:"ox", prompt:"AI의 3요소 중 하나만 뛰어나면, 나머지가 부족해도 성능이 잘 나온다.", options:["O","X"], correctIndex:1,
        why:"교재·방법·체력 가운데 하나만 모자라도 공부가 안 되는 것과 같다. 셋이 다 있어야 한다." },
      { id:"what-is-ai-q10", type:"ox", prompt:"지금 AI는 '이런 입력엔 이런 출력이 많았다'는 통계적 패턴을 아주 정교하게 쓰는 것이다.", options:["O","X"], correctIndex:0,
        why:"AI는 데이터에 많이 나온 패턴을 바탕으로 답을 만든다. 그래서 그럴듯하지만 틀릴 수 있다." },
      { id:"what-is-ai-q11", type:"ox", prompt:"지금 AI가 하는 일이 사람의 '이해'와 같은지는 학자들 사이에서도 의견이 갈린다.", options:["O","X"], correctIndex:0,
        why:"패턴을 쓴다는 것은 분명하지만, 그것이 사람의 ‘이해’와 같은지는 아직 결론이 없다.",
        alt:[ { prompt:"지금 AI가 사람처럼 '이해'한다는 데에 학자들의 결론은 이미 났다.", correctIndex:1 } ] }
    ],
    enemies:[
      { key:"what-is-ai-learner", name:"만 장을 본 눈", topic:"학습 기반: 예시에서 패턴 찾기", leader:true, model:"robot_large", q:["what-is-ai-q0","what-is-ai-q3","what-is-ai-q4","what-is-ai-q10","what-is-ai-q11","what-is-ai-k0","what-is-ai-k1"] },
      { key:"what-is-ai-rulebook", name:"일일이 적힌 자판기", topic:"규칙 기반: 사람이 적어 준 규칙", model:"robot_walker", q:["what-is-ai-q1","what-is-ai-q2"] },
      { key:"what-is-ai-narrow", name:"한 판만 아는 기계", topic:"약한 AI·강한 AI와 AI의 3요소", model:"mech", q:["what-is-ai-q5","what-is-ai-q6","what-is-ai-q7","what-is-ai-q8","what-is-ai-q9"] }
    ]
  },
  keyQuestions: [
    {id:"what-is-ai-k0",type:"mc",hard:true,prompt:"번역 AI가 속담을 매끄럽지만 엉뚱한 뜻으로 옮겼다. 지금 AI의 특징에 비추어 가장 알맞은 설명은?",
      options:["강한 AI라서 스스로 새 뜻을 지어냈다","많이 본 패턴으로 답을 만들어 그럴듯하게 틀릴 수 있다","사람이 적어 준 규칙만 따라서 틀렸다","약한 AI는 번역을 할 수 없다"],correctIndex:1,
      why:"지금 AI는 통계적 패턴으로 답을 만든다. 그래서 문장이 매끄러워도 내용은 틀릴 수 있다."},
    {id:"what-is-ai-k1",type:"mc",hard:true,prompt:"사진도 많고 배우는 방법도 훌륭하지만, 낡은 노트북 한 대뿐이라 학습이 끝나지 않는다. 모자란 요소는?",
      options:["데이터","알고리즘","레이블","컴퓨팅"],correctIndex:3,
      why:"사진은 교재(데이터), 배우는 방법은 알고리즘이다. 계산할 체력인 컴퓨팅이 모자라다."}
  ],
  /* AI란 무엇인가(2026-12-19): 헷갈림 쌍 — 규칙 기반(자판기) ↔ 학습 기반(만 장을 본 눈), 한쪽 문제를 틀리면 다른 쪽 회복 */
  concepts: [
    { id:"ai-what", name:"지금 AI가 하는 일", q:["q0","q10","q11","k0"] },
    { id:"rule-vs-learn", name:"규칙 기반과 학습 기반", q:["q1","q2","q3","q4"], needs:["ai-what"] },
    { id:"strong-weak", name:"약한 AI와 강한 AI", q:["q5","q6","q7"], needs:["ai-what"] },
    { id:"ai-three", name:"AI의 3요소", q:["q8","q9","k1"], needs:["ai-what"] }
  ],
  combat: {names:["만 장을 본 눈","일일이 적힌 자판기","한 판만 아는 기계"],bigName:"그럴듯한 오답",atk:"관통",alt:"타격",
    pages:[{name:"패턴을 잡는 눈",of:"ten-thousand-cats",dice:[{type:"관통",min:3,max:6}],fx:[{on:"hit",give:"frag",n:1}],text:"[적중] 다음 막 무방비 1."},
      {name:"적힌 대로의 응답",of:"written-rule",dice:[{type:"방어",min:3,max:6},{type:"타격",min:2,max:5}],fx:[{on:"win",give:"prot",n:1,to:"self"}],text:"[합 승리] 다음 막 보호 1."},
      {name:"한 수만 두는 팔",of:"one-board-move",dice:[{type:"관통",min:2,max:5},{type:"방어",min:3,max:5}],fx:[{on:"use",give:"bind",n:1}],text:"[사용 시] 다음 막 속박 1."}],
    big:{name:"그럴듯한 오답",of:"confidence-interval",dice:[{type:"관통",min:6,max:10},{type:"방어",min:3,max:6}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."}},
  bodies: { "what-is-ai-learner":"machine", "what-is-ai-rulebook":"machine", "what-is-ai-narrow":"machine" },
  gifts: [
    { id:"vending-button", guestId:"what-is-ai", name:"자판기의 단추", slot:"손", art:"knob",
      text:"누르면 정해진 대로. 사람이 적어 준 만큼만 안다.", eff:{ on:"correct", do:"prot", k:1 } },
    { id:"whisker-lens", guestId:"what-is-ai", name:"수염을 세는 렌즈", slot:"눈", art:"lens",
      text:"귀와 수염과 눈, 만 장을 보고 스스로 찾은 무늬.", eff:{ on:"combo", n:2, do:"light", k:1 } },
    { id:"plausible-mask", guestId:"what-is-ai", name:"그럴듯함의 가면", slot:"얼굴", art:"mask",
      text:"그럴듯하지만 틀릴 수 있다는 것을 잊지 않는다.", eff:{ on:"wrong", do:"calm", k:1 } },
  ],
  pages: [
    /* AI란 무엇인가(12/19) 책에서 나오는 책장 */
    {id:"written-rule",name:"일일이 적은 규칙",cost:1,emotion:0,dice:[{type:"방어",min:4,max:7}],text:"[합 승리] 다음 막 보호 1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"what-is-ai",
      fx:[{on:"win",give:"prot",n:1,to:"self"}],flavor:"이러면 저렇게. 적혀 있는 만큼은 틀림없이 막는다."},
    {id:"ten-thousand-cats",name:"고양이 1만 장",cost:2,emotion:1,dice:[{type:"관통",min:5,max:8}],text:"[감정 2 이상] 위력 +2.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"what-is-ai",
      power:{when:"emotion",n:2,add:2},flavor:"규칙은 아무도 적어 주지 않았다. 많이 볼수록 날카로워질 뿐."},
    {id:"one-board-move",name:"한 판만 아는 수",cost:2,emotion:2,dice:[{type:"관통",min:4,max:6},{type:"방어",min:3,max:5}],text:"한 판 위에서만은, 누구보다 잘 둔다.",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"what-is-ai",
      flavor:"바둑은 이기지만 번역은 못 한다. 지금의 AI는 모두 이렇다."},
    /* 폭주 아키타입(2026-12-21, docs/design-space.md 연습 ⑱ [경계]): 주사위 {boom:n} = 최댓값이면 한 번 더 굴려 더함, n 번까지 이어짐(눈이 작은 책장일수록 n 을 크게). 완성 카드 = [경계] 확률의 방 */
    {id:"random-init",name:"무작위 초깃값",cost:0,emotion:0,dice:[{type:"타격",min:1,max:3,boom:2}],text:"[폭주 2] 최댓값이면 한 번 더 굴려 더한다(최대 2번).",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"what-is-ai",
      flavor:"처음엔 아무렇게나 시작한다. 가끔은 그 아무렇게가 정답 근처에 떨어진다."},
    {id:"stochastic-step",name:"확률적 경사 하강",cost:1,emotion:0,dice:[{type:"관통",min:3,max:5,boom:1}],text:"[폭주 1] 최댓값이면 한 번 더 굴려 더한다.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"what-is-ai",
      flavor:"전부 보지 않고 몇 개만 집어 한 걸음. 흔들리며 내려가도 결국 골짜기에 닿는다."},
    {id:"chance-room",name:"확률의 방",boundary:true,cost:1,emotion:0,dice:[{type:"참격",min:2,max:4,boom:1}],text:"[경계] 덱에서 뽑지 않고, 한 막에 폭주가 3번 터지면 다음 막 손패로 들어온다. [사용 시] 확률의 방을 연다(접대 끝까지). 열린 동안 주사위가 둘 이상인 책장은 첫 주사위가 [폭주 1]이 되고, 원래 폭주인 주사위는 폭주 +1.",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"what-is-ai",
      fx:[{on:"use",place:"chance"}],flavor:"같은 물음에도 매번 조금씩 다른 답. 배우는 기계는 정해진 길이 아니라 확률 위를 걷는다."},
    {id:"confidence-interval",name:"신뢰 구간",cost:1,emotion:0,dice:[{type:"방어",min:3,max:5,boom:1}],text:"[폭주 1] 최댓값이면 한 번 더 굴려 더한다. [합 승리] 다음 막 빛 +1.",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"what-is-ai",exclusiveKey:"sampling-coat",
      fx:[{on:"win",nextLight:1}],flavor:"한 번의 답은 믿지 않는다. 여러 번 뽑아 본 폭 안에서만 버틴다."},
  ],
  keyPages: [
    {id:"learner-coat",name:"스스로 배우는 장서복",text:"규칙 대신 예시에서 무늬를 찾아낸다. 체력 +10.",perk:"hp10",stats:{hp:75,st:30,speed:[3,6]},coat:18,look:{hat:"Top",hand:"wand",top:"Mage",cloth:"#3a6a7a",body:"#24343c",hide:["cape"],props:[{name:"gear",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
    {id:"sampling-coat",name:"표본 추출의 장서복",text:"같은 물음을 몇 번이고 다시 던진다. 폭주 주사위 최솟값 +1. 폭주가 터지면 다음 막 빛 +1(막마다 한 번).",perk:"none",stats:{hp:72,st:30,speed:[3,6]},passive:{boomMin:1,boomLight:1},coat:19,exclusivePage:"confidence-interval",look:{hat:"Top",hand:"wand",top:"Mage",cloth:"#3a4a9a",body:"#1c2250",hide:["cape"],props:[{name:"orb",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  ],
  imprint: {name:"큰 우산",good:[{on:"scene",n:1,do:"prot",k:[1,2]}],stain:[{on:"scene",n:1,do:"prot",k:[3,4]}],bad:[{dice:"공격",k:[-2,-1],only:"max"}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"written-rule",w:10},{k:"page",id:"ten-thousand-cats",w:10},{k:"page",id:"one-board-move",w:6},{k:"page",id:"random-init",w:6},{k:"page",id:"stochastic-step",w:6},{k:"page",id:"chance-room",w:3},{k:"key",id:"learner-coat",w:4},{k:"key",id:"sampling-coat",w:3},{k:"page",id:"confidence-interval",w:5}],
});
