/* 손님 「데이터와 학습」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"data-learning", floorId:"ai", concept:"데이터와 학습", subject:"AI 학개론", weakness:1, archetype:"beast", palette:"verdant", accessory:"watch", book:19,
    sourceNote:"AI 학개론 · 3강 데이터와 학습 (12/21)",
    enemyHpMul:0.75,   /* 쉬움(1) 손님인데 문제가 16개라 적 체력을 낮춤 */
    explanation:"데이터는 AI의 교과서로, 사진·글·숫자·소리가 모두 데이터이며 엉망인 데이터를 넣으면 결과도 엉망입니다(Garbage In, Garbage Out). 문제에 해당하는 것이 입력(input), 데이터에 붙은 정답표가 레이블(label)입니다. 학습(training)은 풀고 → 정답과 비교하고 → 틀린 만큼 조정하기를 수만 번 되풀이하는 일이고, 이때 조정되는 다이얼이 파라미터, 학습이 끝난 결과물이 모델입니다. 데이터는 훈련(문제집)·검증(모의고사)·시험(최종 수능)으로 나누며, 답을 외운 것이 아닌 진짜 실력을 처음 보는 문제로 재야 하므로 시험 데이터는 학습 중에 절대 보여 주지 않습니다. 흰 고양이만 배운 AI가 검은 고양이를 못 알아보듯, 데이터는 양만큼 질과 다양성도 중요합니다.",
    gimmick:{ memo:{ key:"data-learning-swallower", add:2 } },   /* 통째로 외우기(2026-12-22): 지난 막에 맞선 책장으로 또 노리면 주사위 +2, 처음 보는 책장엔 없음 */
    questions:[
      { id:"data-learning-q0", type:"mc", prompt:"사진·글·숫자·소리처럼 AI가 공부할 때 쓰는 자료를 뭐라고 하나?", options:["데이터","파라미터","모델","레이블"], correctIndex:0,
        why:"AI가 공부하는 자료가 데이터다. 레이블은 거기 붙은 정답, 파라미터는 조정하는 값, 모델은 결과물이다." },
      { id:"data-learning-q1", type:"ox", prompt:"'Garbage In, Garbage Out'은 엉망인 데이터로 공부하면 결과도 엉망이라는 뜻이다.", options:["O","X"], correctIndex:0,
        why:"쓰레기를 넣으면 쓰레기가 나온다는 말이다. 데이터가 엉망이면 결과도 엉망이 된다.",
        alt:[ { prompt:"'Garbage In, Garbage Out'은 데이터가 엉망이어도 결과는 잘 나온다는 뜻이다.", correctIndex:1 } ] },
      { id:"data-learning-q2", type:"short", prompt:"고양이 사진에 붙은 '고양이'처럼, 데이터에 붙은 정답표를 (    )이라 한다.", answer:"레이블", accept:["label","라벨","레이블(label)","정답","target","타깃","타겟"],
        term:"용어", why:"데이터에 붙은 정답이 레이블(label)이다. 사진 쪽은 문제에 해당하는 입력이다." },
      { id:"data-learning-q3", type:"mc", prompt:"고양이 사진과 '고양이'라는 정답이 짝으로 있다. 이때 사진은 무엇에 해당하나?", options:["레이블","입력(input)","모델","파라미터"], correctIndex:1,
        why:"문제에 해당하는 사진이 입력, 거기 붙은 정답 ‘고양이’가 레이블이다.",
        alt:[ { prompt:"고양이 사진과 '고양이'라는 정답이 짝으로 있다. 이때 '고양이'라는 정답은 무엇에 해당하나?", correctIndex:0 } ] },
      { id:"data-learning-q4", type:"mc", prompt:"AI의 학습(training)이 되풀이하는 과정은?", options:["정답을 먼저 외운다 → 문제를 지운다 → 끝낸다","사람이 규칙을 적는다 → 그대로 따른다 → 끝낸다","문제를 푼다 → 정답과 비교한다 → 틀린 만큼 조정한다","시험을 본다 → 데이터를 버린다 → 새로 시작한다"], correctIndex:2,
        why:"풀고, 채점하고, 틀린 만큼 고치는 일을 수만 번 되풀이하는 것이 학습이다." },
      { id:"data-learning-q5", type:"mc", prompt:"학습하면서 조금씩 맞춰 가는, 라디오의 볼륨 다이얼 같은 값은?", options:["레이블","파라미터","입력","모델"], correctIndex:1,
        why:"학습하며 조금씩 돌려 맞추는 다이얼이 파라미터다. 레이블은 정답, 모델은 맞추기가 끝난 결과물이다." },
      { id:"data-learning-q6", type:"ox", prompt:"학습할 때 파라미터는 사람이 하나하나 손으로 맞춰 준다.", options:["O","X"], correctIndex:1,
        why:"다이얼이 너무 많아 사람이 맞출 수 없다. 정답과 비교해 틀린 만큼 스스로 조정한다.",
        alt:[ { prompt:"학습할 때 파라미터는 AI가 틀린 만큼 스스로 조정한다.", correctIndex:0 } ] },
      { id:"data-learning-q7", type:"mc", prompt:"학습이 끝난 결과물, 곧 '학습 끝난 AI 본체'를 뭐라고 하나?", options:["데이터","레이블","입력","모델"], correctIndex:3,
        why:"다이얼을 다 맞춘 뒤 남는 결과물이 모델이다. 데이터는 배울 때 쓴 교재다." },
      { id:"data-learning-q8", type:"mc", prompt:"공부 중간에 보는 모의고사처럼 공부법을 점검하는 데이터는?", options:["훈련 데이터","검증 데이터","시험 데이터","레이블"], correctIndex:1,
        why:"훈련은 문제집, 검증은 중간에 점검하는 모의고사, 시험은 마지막 수능이다.",
        alt:[ { prompt:"공부용 문제집에 해당하는 데이터는?", correctIndex:0 } ] },
      { id:"data-learning-q9", type:"ox", prompt:"시험 데이터를 학습 중에 보여 주면 진짜 실력을 더 정확하게 잴 수 있다.", options:["O","X"], correctIndex:1,
        why:"답을 미리 보면 외워서 맞힐 수 있다. 처음 보는 문제라야 진짜 실력이 드러난다.",
        alt:[ { prompt:"시험 데이터를 학습 중에 보여 주면 진짜 실력을 잴 수 없다.", correctIndex:0 } ] },
      { id:"data-learning-q10", type:"mc", prompt:"데이터를 훈련·검증·시험으로 나누는 까닭은?", options:["처음 보는 문제로 진짜 실력을 재려고","데이터의 양을 늘리려고","레이블을 붙이지 않으려고","학습을 한 번 만에 끝내려고"], correctIndex:0,
        why:"배운 문제만 맞히는 것은 외운 것일 수 있다. 따로 떼어 둔 처음 보는 문제로 실력을 잰다." },
      { id:"data-learning-q11", type:"ox", prompt:"흰 고양이 사진만 1만 장 배운 AI는 검은 고양이도 잘 알아본다.", options:["O","X"], correctIndex:1,
        why:"흰 고양이만 보면 ‘흰색’을 고양이의 특징으로 배울 수 있다. 그래서 검은 고양이를 놓치기 쉽다.",
        alt:[ { prompt:"흰 고양이 사진만 1만 장 배운 AI는 검은 고양이를 못 알아볼 수 있다.", correctIndex:0 } ] },
      { id:"data-learning-q12", type:"mc", prompt:"흰 고양이만 배운 AI가 검은 고양이를 못 알아보는 것은 데이터의 어떤 문제 때문인가?", options:["양이 너무 많아서","정답이 붙어 있어서","다양성이 부족해서","시험 데이터를 감춰서"], correctIndex:2,
        why:"1만 장이라 양은 많았지만 모두 흰색이었다. 여러 색의 고양이가 섞여야 한다." },
      { id:"data-learning-q13", type:"ox", prompt:"데이터는 양만큼 질과 다양성도 중요하다.", options:["O","X"], correctIndex:0,
        why:"많아도 엉망이거나 한쪽으로 쏠려 있으면 잘못 배운다. 양·질·다양성이 모두 필요하다." }
    ],
    enemies:[
      { key:"data-learning-swallower", name:"문제집을 삼킨 개구리", topic:"훈련·검증·시험 데이터 나누기", leader:true, model:"frog", q:["data-learning-q8","data-learning-q9","data-learning-q10","data-learning-k0","data-learning-k1"] },
      { key:"data-learning-labeler", name:"정답표를 붙이는 집게", topic:"데이터·레이블과 데이터의 질", model:"crab", q:["data-learning-q0","data-learning-q1","data-learning-q2","data-learning-q3","data-learning-q11","data-learning-q12","data-learning-q13"] },
      { key:"data-learning-thrower", name:"다이얼을 맞추는 연습생", topic:"학습·파라미터·모델", model:"robot_gunner", q:["data-learning-q4","data-learning-q5","data-learning-q6","data-learning-q7"] }
    ]
  },
  keyQuestions: [
    {id:"data-learning-k0",type:"mc",hard:true,prompt:"모델이 훈련에 쓴 사진에서는 100점, 처음 보는 사진에서는 40점을 받았다. 가장 알맞은 해석은?",
      options:["100점이 진짜 실력이다","두 점수의 평균인 70점이 진짜 실력이다","처음 보는 사진은 채점에서 빼야 한다","훈련 사진을 외웠을 뿐, 진짜 실력은 40점에 가깝다"],correctIndex:3,
      why:"문제집의 답을 외우면 문제집은 다 맞힌다. 실력은 처음 보는 문제의 점수로 재야 한다."},
    {id:"data-learning-k1",type:"mc",hard:true,prompt:"개발자가 시험 데이터를 훈련에 몰래 섞은 뒤 시험 점수 95점을 받았다. 이 점수에 대한 평가로 옳은 것은?",
      options:["데이터가 늘었으니 더 정확한 점수다","이미 본 문제라 진짜 실력을 알 수 없다","검증 데이터로도 95점이 나온다는 뜻이다","레이블이 없어서 의미가 없다"],correctIndex:1,
      why:"수능 문제를 미리 풀어 본 셈이다. 시험 데이터는 학습 중에 절대 보여 주지 않아야 실력을 잴 수 있다."}
  ],
  concepts: [
    { id:"data-label", name:"데이터와 레이블", q:["q0","q2","q3"], needs:["rule-vs-learn"] },
    { id:"data-quality", name:"데이터의 질과 다양성", q:["q1","q11","q12","q13"], needs:["data-label"] },
    { id:"training-loop", name:"학습·파라미터·모델", q:["q4","q5","q6","q7"], needs:["data-label"] },
    { id:"data-split", name:"훈련·검증·시험 데이터", q:["q8","q9","q10","k0","k1"], needs:["training-loop"] }
  ],
  combat: {names:["문제집을 삼킨 개구리","정답표를 붙이는 집게","다이얼을 맞추는 연습생"],bigName:"통째로 외운 답",atk:"타격",alt:"관통",
    pages:[{name:"본 적 있는 문제",of:"unseen-exam",dice:[{type:"타격",min:2,max:5},{type:"회피",min:3,max:5}],fx:[{on:"win",give:"haste",n:1,to:"self"}],text:"[합 승리] 다음 막 신속 1."},
      {name:"딱 붙은 정답표",of:"stick-label",dice:[{type:"관통",min:3,max:6}],fx:[{on:"hit",give:"frag",n:1}],text:"[적중] 다음 막 무방비 1."},
      {name:"빗나간 만큼 한 칸",of:"ten-thousand-throws",dice:[{type:"타격",min:2,max:4},{type:"타격",min:1,max:3}],fx:[{on:"lose",give:"str",n:1,to:"self"}],text:"[합 패배] 다음 막 힘 1."}],
    big:{name:"통째로 외운 답",of:"ten-thousand-throws",dice:[{type:"타격",min:5,max:9},{type:"타격",min:2,max:5}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."}},
  bodies: { "data-learning-swallower":"puppet", "data-learning-labeler":"puppet", "data-learning-thrower":"machine" },
  gifts: [
    { id:"answer-sticker", guestId:"data-learning", name:"정답표 스티커", slot:"가슴", art:"badge",
      text:"사진마다 하나씩. 떼면 문제가 되고, 붙이면 공부가 된다.", eff:{ on:"hit", do:"draw", k:1 } },
    { id:"free-throw-band", guestId:"data-learning", name:"자유투의 손목띠", slot:"손", art:"ribbon",
      text:"던지고, 견주고, 고친다. 빗나간 만큼만.", eff:{ on:"lose", do:"str", k:1 } },
    { id:"sealed-exam", guestId:"data-learning", name:"덮어 둔 시험지", slot:"등", art:"seal",
      text:"처음 보는 문제여야 한다. 그래서 아직 덮여 있다.", eff:{ on:"correct", do:"calm", k:1 } },
  ],
  pages: [
    {id:"stick-label",name:"레이블 붙이기",cost:1,emotion:0,dice:[{type:"관통",min:3,max:5}],fx:[{on:"hit",give:"frag",n:1}],text:"[적중] 다음 막 무방비 1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"data-learning",flavor:"문제 옆에 정답을 붙인다. 이제 채점할 수 있다."},
    {id:"unseen-exam",name:"처음 보는 문제",cost:1,emotion:0,dice:[{type:"회피",min:3,max:6}],fx:[{on:"win",draw:1}],text:"[합 승리] 다음 막 책장 +1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"data-learning",flavor:"외운 답은 여기서 쓸모가 없다."},
    {id:"ten-thousand-throws",name:"수만 번의 자유투",cost:2,emotion:2,dice:[{type:"타격",min:3,max:5},{type:"타격",min:3,max:5}],fx:[{on:"lose",give:"str",n:1,to:"self"}],text:"[합 패배] 다음 막 힘 1.",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"data-learning",flavor:"빗나간 만큼 다이얼을 돌린다. 그리고 다시 던진다."},
  ],
  keyPages: [
    {id:"unseen-coat",name:"시험지를 덮은 장서복",text:"답을 먼저 들추지 않는다. 매 턴 빛 회복 +1.",perk:"recover",stats:{hp:68,st:30,speed:[3,6]},coat:21,look:{hat:"Watch",hand:"book",top:"Rogue",cloth:"#4a7a4e",body:"#24382a",hide:["cape"],props:[{name:"scroll",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  ],
  imprint: {name:"넣은 만큼",good:[{dice:"공격",when:"correct",k:1},{dice:"공격",when:"correct",k:[0,1],only:"max"}],stain:[{dice:"공격",when:"correct",k:[2,3]}],bad:[{dice:"전부",when:"wrong",k:[-2,-1]}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"stick-label",w:10},{k:"page",id:"unseen-exam",w:10},{k:"page",id:"ten-thousand-throws",w:6},{k:"key",id:"unseen-coat",w:4}],
});
