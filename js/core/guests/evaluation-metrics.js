/* 손님 「평가 지표」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"evaluation-metrics", floorId:"ai", concept:"평가 지표", subject:"AI 학개론", weakness:2, archetype:"knight", palette:"steel", accessory:"gear", book:80,
    sourceNote:"AI 학개론 · 14강 평가 지표 (01/01)",
    explanation:"정확도는 전체 중 맞힌 비율이지만 쉽게 속습니다. 환자가 1%뿐이면 모두 건강하다고만 해도 99%입니다. 그래서 맞고 틀린 것을 네 칸(TP·TN·FP·FN)으로 나누는 혼동행렬을 봅니다. FP는 건강한데 환자라고 한 오경보, FN은 환자인데 건강하다고 한 놓침입니다. 정밀도는 환자라고 찍은 것 중 진짜의 비율 TP÷(TP+FP), 재현율은 진짜 환자 중 찾아낸 비율 TP÷(TP+FN)이며 둘은 보통 줄다리기를 합니다. 놓치면 큰일인 암 검진은 재현율을, 중요한 메일을 지우면 큰일인 스팸 필터는 정밀도를 중시합니다. F1은 둘의 조화평균이라 한쪽이 형편없으면 함께 깎입니다. 모든 지표는 처음 보는 데이터에서 재야 하고, 시험 문제를 미리 보면(데이터 누수) 점수가 부풀려집니다.",
    /* 한쪽만 보기(2027-01-01, 기믹 부품만): 정밀도든 재현율이든 한쪽에만 매달리면 다른 쪽이 솟는다 */
    gimmick:{ rules:[ { id:"one-side", name:"한쪽만 누른 저울", key:"evaluation-metrics-scales", when:{focus:3}, do:{dice:1} } ] },
    questions:[
      { id:"evaluation-metrics-q0", type:"mc", prompt:"정확도(Accuracy)란?", options:["환자라고 찍은 것 중 진짜의 비율","진짜 환자 중 찾아낸 비율","전체 중 맞힌 비율","맞힌 개수에서 틀린 개수를 뺀 값"], correctIndex:2,
        why:"100문제 중 90개를 맞히면 90%다. 첫째는 정밀도, 둘째는 재현율이다." },
      { id:"evaluation-metrics-q1", type:"ox", prompt:"정확도가 99%인 암 검사 AI라면 환자를 거의 다 찾아낸다고 믿어도 된다.", options:["O","X"], correctIndex:1,
        why:"환자가 1%뿐이면 모두 건강하다고만 해도 99%다. 환자는 한 명도 찾지 못했을 수 있다.",
        alt:[ { prompt:"정확도가 99%여도 환자를 한 명도 찾지 못한 AI일 수 있다.", correctIndex:0 } ] },
      { id:"evaluation-metrics-q2", type:"mc", prompt:"사막에서 1년 내내 “오늘 비 안 와”만 말하는 일기예보가 보여 주는 것은?", options:["재현율은 늘 높다","정확도는 쉽게 속는다","정밀도는 쓸모없다","예보는 불가능하다"], correctIndex:1,
        why:"한쪽이 드문 데이터에서는 흔한 쪽만 불러도 거의 다 맞는다. 예보 실력은 0이다." },
      { id:"evaluation-metrics-q3", type:"short", prompt:"맞고 틀린 결과를 TP·TN·FP·FN 네 칸으로 나눈 표를 (    )이라고 한다.", answer:"혼동행렬", accept:["혼동 행렬","confusion matrix","혼동행렬(confusion matrix)","오차행렬","오차 행렬"],
        term:"용어", why:"정확도·정밀도·재현율이 모두 이 네 칸에서 만들어진다." },
      { id:"evaluation-metrics-q4", type:"mc", prompt:"건강한 사람을 환자라고 했다. 네 칸 중 어디인가?", options:["TP(진양성)","TN(진음성)","FN(위음성)","FP(위양성)"], correctIndex:3,
        why:"양성이라고 했는데 거짓이다. 늑대가 없는데 외친 양치기 소년, 곧 오경보다.",
        alt:[ { prompt:"환자를 건강하다고 했다. 네 칸 중 어디인가?", options:["FN(위음성)","FP(위양성)","TN(진음성)","TP(진양성)"], correctIndex:0, why:"음성이라고 했는데 거짓이다. 놓친 것이라 가장 무서운 실수일 때가 많다." } ] },
      { id:"evaluation-metrics-q5", type:"ox", prompt:"TN(진음성)은 건강한 사람을 건강하다고 바르게 맞힌 것이다.", options:["O","X"], correctIndex:0,
        why:"앞 글자 T는 맞혔다는 뜻, 뒤 글자 N은 아니라고 판정했다는 뜻이다.",
        alt:[ { prompt:"TN(진음성)은 환자인데 건강하다고 잘못 말한 것이다.", correctIndex:1 } ] },
      { id:"evaluation-metrics-q6", type:"mc", prompt:"정밀도를 구하는 식은?", options:["TP ÷ (TP+FP)","TP ÷ (TP+FN)","(TP+TN) ÷ 전체","FP ÷ (FP+FN)"], correctIndex:0,
        why:"나눗수가 ‘환자라고 찍은 것 전부’다. 건져 올린 것 중 진짜 물고기의 비율과 같다.",
        alt:[ { prompt:"재현율을 구하는 식은?", options:["TP ÷ (TP+FP)","(TP+TN) ÷ 전체","TP ÷ (TP+FN)","TN ÷ (TN+FP)"], correctIndex:2, why:"나눗수가 ‘진짜 환자 전부’다. 호수의 물고기 중 내가 잡은 비율과 같다." } ] },
      { id:"evaluation-metrics-q7", type:"short", prompt:"진짜 환자 가운데 AI가 찾아낸 비율을 (    )이라고 한다.", answer:"재현율", accept:["recall","재현률","재현율(recall)","민감도"],
        term:"용어", why:"놓침(FN)이 늘수록 떨어진다. 찍은 것 중 진짜의 비율을 재는 정밀도와 짝이다." },
      { id:"evaluation-metrics-q8", type:"mc", prompt:"조금만 의심스러워도 모두 환자라고 하면 보통 어떻게 되는가?", options:["정밀도 ↑ 재현율 ↓","정밀도 ↓ 재현율 ↑","둘 다 ↑","둘 다 ↓"], correctIndex:1,
        why:"그물을 넓게 치면 놓치는 환자는 줄지만 오경보가 는다.",
        alt:[ { prompt:"아주 확실한 사람만 환자라고 하면 보통 어떻게 되는가?", options:["둘 다 ↑","정밀도 ↓ 재현율 ↑","둘 다 ↓","정밀도 ↑ 재현율 ↓"], correctIndex:3, why:"찍은 것은 거의 맞지만 애매한 환자를 놓친다." } ] },
      { id:"evaluation-metrics-q9", type:"ox", prompt:"암 검진처럼 놓치면 큰일인 일에서는 재현율을 더 중시한다.", options:["O","X"], correctIndex:0,
        why:"오경보는 다시 검사하면 되지만, 놓친 환자는 치료할 때를 잃는다.",
        alt:[ { prompt:"암 검진처럼 놓치면 큰일인 일에서는 재현율보다 정밀도를 더 중시한다.", correctIndex:1 } ] },
      { id:"evaluation-metrics-q10", type:"mc", prompt:"스팸 필터가 정밀도를 더 중시하는 까닭은?", options:["스팸은 한 통도 놓치면 안 되어서","메일이 너무 많아서","중요한 메일을 스팸으로 지우면 더 아파서","정밀도가 계산하기 쉬워서"], correctIndex:2,
        why:"스팸 몇 통을 놓치는 것(FN)보다 중요한 메일을 지우는 것(FP)이 더 아프다." },
      { id:"evaluation-metrics-q11", type:"mc", prompt:"정밀도 100%, 재현율 2%인 AI의 F1 점수에 가장 가까운 것은?", options:["51%","98%","100%","4%"], correctIndex:3,
        why:"2×1×0.02÷1.02로 약 4%다. 51%는 더해서 반으로 나눈 산술평균이다." },
      { id:"evaluation-metrics-q12", type:"ox", prompt:"F1은 정밀도와 재현율을 더해 반으로 나눈 평균이다.", options:["O","X"], correctIndex:1,
        why:"조화평균이라 한쪽이 형편없으면 함께 확 깎인다. 산술평균이라면 한쪽만 잘해도 넘어간다.",
        alt:[ { prompt:"F1은 한쪽이 형편없으면 함께 확 깎이는 조화평균이다.", correctIndex:0 } ] },
      { id:"evaluation-metrics-q13", type:"ox", prompt:"지표는 AI가 이미 공부한 데이터에서 재야 실력이 바르게 나온다.", options:["O","X"], correctIndex:1,
        why:"연습문제를 외운 AI는 연습문제에서 늘 100점이다. 처음 보는 데이터에서 재야 한다.",
        alt:[ { prompt:"지표는 AI가 처음 보는 데이터에서 재야 실력이 바르게 나온다.", correctIndex:0 } ] }
    ],
    enemies:[
      { key:"evaluation-metrics-scales", name:"한쪽만 무거운 저울", topic:"정밀도·재현율·F1", leader:true, dice:3, model:"scales", q:["evaluation-metrics-q6","evaluation-metrics-q7","evaluation-metrics-q8","evaluation-metrics-q9","evaluation-metrics-q10","evaluation-metrics-q11","evaluation-metrics-q12","evaluation-metrics-k0"] },
      { key:"evaluation-metrics-umbrella", name:"내일도 맑다는 우산", topic:"정확도·혼동행렬·처음 보는 데이터", dice:1, model:"umbrella", q:["evaluation-metrics-q0","evaluation-metrics-q1","evaluation-metrics-q2","evaluation-metrics-q3","evaluation-metrics-q4","evaluation-metrics-q5","evaluation-metrics-q13","evaluation-metrics-k1"] }
    ]
  },
  keyQuestions: [
    {id:"evaluation-metrics-k0",type:"mc",hard:true,prompt:"진짜 환자는 10명. 甲의 AI는 20명을 환자라고 찍었고 그중 8명이 진짜였다. 정밀도와 재현율은?",
      options:["정밀도 80%, 재현율 40%","정밀도 40%, 재현율 80%","정밀도 40%, 재현율 20%","정밀도 50%, 재현율 80%"],correctIndex:1,
      why:"찍은 20명 중 8명이면 정밀도 40%, 환자 10명 중 8명이면 재현율 80%다."},
    {id:"evaluation-metrics-k1",type:"mc",hard:true,prompt:"乙은 테스트 데이터까지 섞어 학습시킨 뒤 그 테스트 데이터로 98점을 얻었다. 실제로 쓰자 60점이 나왔다. 까닭은?",
      options:["재현율만 재서","조화평균을 써서","시험 문제를 미리 보아 점수가 부풀려져서","데이터가 너무 많아서"],correctIndex:2,
      why:"시험지가 새어 나간 셈인 데이터 누수다. 98점은 외운 점수라 처음 보는 데이터에서 무너진다."}
  ],
  concepts: [
    { id:"accuracy-trap", name:"정확도와 그 함정", q:["q0","q1","q2"], needs:["data-label"] },
    { id:"confusion-matrix", name:"혼동행렬 네 칸", q:["q3","q4","q5"], needs:["accuracy-trap"] },
    { id:"precision", name:"정밀도", q:["q6","q8","q10","k0"], needs:["confusion-matrix"], twin:["recall"] },
    { id:"recall", name:"재현율", q:["q7","q8","q9","k0"], needs:["confusion-matrix"], twin:["precision"] },
    { id:"f1-score", name:"F1 점수", q:["q11","q12"], needs:["precision","recall"] },
    { id:"data-leak", name:"처음 보는 데이터와 데이터 누수", q:["q13","k1"], needs:["data-split","overfit"] }
  ],
  combat: {names:["내일도 맑다는 우산","한쪽만 무거운 저울","네 칸짜리 성적표"],bigName:"아흔아홉 점입니다",atk:"타격",alt:"관통",
    pages:[{name:"비는 안 옵니다",of:"always-sunny",dice:[{type:"타격",min:3,max:4}]},
      {name:"다 환자입니다",of:"wide-net",dice:[{type:"참격",min:1,max:6}],fx:[{on:"hit",give:"bind",n:2}],text:"[적중] 다음 막 속박 2."},
      {name:"좋은 쪽만 읽은 점수",of:"harmonic-two",dice:[{type:"관통",min:2,max:5},{type:"타격",min:1,max:4}]}],
    big:{name:"아흔아홉 점입니다",of:"always-sunny",dice:[{type:"타격",min:8,max:9},{type:"관통",min:2,max:5}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."}},
  bodies: { "evaluation-metrics-scales":"machine", "evaluation-metrics-umbrella":"puppet" },
  gifts: [
    { id:"rain-tag", guestId:"evaluation-metrics", name:"젖은 가격표", slot:"목", art:"pin",
      text:"맑다고 적혀 있다. 글씨가 번졌다.", eff:{ on:"wrong", do:"light", k:1 } },
    { id:"four-pane-glass", guestId:"evaluation-metrics", name:"네 칸짜리 안경", slot:"눈", art:"lens",
      text:"맞힌 칸보다 틀린 칸을 먼저 본다.", eff:{ on:"key", do:"emo", k:1 } },
    { id:"counter-weight", guestId:"evaluation-metrics", name:"반대쪽 추", slot:"등", art:"scale",
      text:"올리고 싶은 쪽의 건너편에 단다.", eff:{ on:"kill", do:"haste", k:1 } },
  ],
  pages: [
    {id:"always-sunny",name:"오늘도 비 안 와",cost:1,emotion:0,dice:[{type:"타격",min:4,max:5}],text:"사막에서는 거의 다 맞는 말이다.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"evaluation-metrics",flavor:"삼백예순네 번 맞고 한 번 젖었다."},
    {id:"wide-net",name:"촘촘하고 넓은 그물",cost:1,emotion:0,dice:[{type:"참격",min:2,max:5}],fx:[{on:"hit",give:"bind",n:2}],text:"[적중] 다음 막 속박 2.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"evaluation-metrics",flavor:"물고기도 걸리고 장화도 걸린다. 놓치는 것보다는 낫다고 한다."},
    /* 둘을 한 숫자로(2027-01-01, effects.js DIE_FX.pair): 앞이 형편없으면 뒤도 같이 깎이는 조화평균 */
    {id:"harmonic-two",name:"둘을 한 숫자로",cost:2,emotion:2,dice:[{type:"관통",min:2,max:5},{type:"타격",min:2,max:5,pair:{at:4,add:3,sub:1}}],text:"둘째 주사위: 앞 주사위의 눈이 4 이상이면 +3, 아니면 −1.",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"evaluation-metrics",flavor:"한쪽 접시만 높여서는 한 푼도 오르지 않는다."},
  ],
  keyPages: [
    {id:"gauge-coat",name:"눈금을 새긴 장서복",text:"무엇을 놓쳤는지부터 센다. 흐트러짐 피해 +10%.",perk:"stagger10",stats:{hp:74,st:30,speed:[3,6]},coat:32,look:{hat:"Judge",hand:"staff",top:"Knight",cloth:"#5f7896",body:"#26323f",hide:["cape"],props:[{name:"scales",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  ],
  imprint: {name:"낮은 쪽부터",good:[{dice:"공격",only:"min",k:1},{on:"win",do:"calm",k:[0,1]}],stain:[{dice:"공격",only:"min",k:1},{on:"win",do:"calm",k:[3,4]}],bad:[{dice:"방어",only:"max",k:-1}]},   /* 각인(js/core/imprint.js): 조화평균은 낮은 쪽을 올려야 오른다 */
  pool: [{k:"page",id:"always-sunny",w:10},{k:"page",id:"wide-net",w:10},{k:"page",id:"harmonic-two",w:6},{k:"key",id:"gauge-coat",w:4}],
});
