/* 손님 「간격 반복」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"spaced-repetition", floorId:"memory", concept:"간격 반복", subject:"학습법 (예시)", weakness:2, archetype:"puppet", palette:"rust", accessory:"gear", book:49,
    explanation:"간격 반복은 한 번에 몰아서 외우는 대신, 시간을 두고 다시 복습하는 방법입니다. 기억이 약간 희미해질 때 다시 꺼내 보면 학습 효과가 커집니다. 예: 1일 후, 3일 후, 1주일 후.",
    questions:[
      { id:"spaced-repetition-q0", type:"mc", prompt:"간격 반복의 핵심은?", options:["시간을 두고 다시 복습하기","하루 만에 몰아서 외우기","처음만 열심히 보고 끝내기","매일 새 내용만 공부하기"], correctIndex:0,
        why:"몰아서 외우지 않고 시간을 두고 다시 보는 것이 핵심이다. 한 번 보고 끝내면 반복이 없다." },
      { id:"spaced-repetition-q1", type:"ox", prompt:"한 번에 몰아서 외운 뒤, 다시 보지 않아도 오래 기억된다.", options:["O","X"], correctIndex:1,
        why:"몰아서 외운 뒤 다시 보지 않으면 금방 희미해진다. 시간을 두고 다시 꺼내야 오래 남는다." },
      { id:"spaced-repetition-q2", type:"mc", prompt:"기억이 약간 희미해질 때쯤 다시 보는 이유는?", options:["조금 어려울 때 인출하는 쪽이 학습 효과가 커서","완전히 잊은 뒤에 보는 것이 항상 최고여서","같은 날 10번 반복하는 것이 가장 좋아서","복습은 적을수록 좋아서"], correctIndex:0,
        why:"살짝 희미할 때 애써 꺼내면 효과가 크다. 완전히 잊기 전, 너무 쉽지도 않을 때가 좋다." },
      { id:"spaced-repetition-q3", type:"mc", prompt:"간격 반복에 가장 가까운 계획은?", options:["1일 후, 3일 후, 1주일 후 다시 보기","오늘 밤 10번 반복하고 끝내기","시험 전날에만 모아서 보기","매주 새 단원만 공부하기"], correctIndex:0,
        why:"1일, 3일, 1주일처럼 날을 띄워 다시 보는 계획이다. 하룻밤 10번이나 전날 몰아 보기는 간격이 없다." },
      { id:"spaced-repetition-q4", type:"short", prompt:"1일 후, 3일 후, 1주일 후처럼 시간을 두고 다시 복습하는 학습법의 이름은?", answer:"간격 반복", accept:["간격반복","분산학습","분산 학습","분산복습","spaced repetition","spacedrepetition"],
        term:"용어", why:"시간 간격을 두고 반복한다는 뜻의 간격 반복이다. 분산 학습이라고도 한다." }
    ],
    enemies:[
      { key:"spaced-sentinel", name:"망각 곡선의 파수꾼", topic:"간격 반복의 원리", leader:true, q:["spaced-repetition-q0","spaced-repetition-q2","spaced-repetition-q4","spaced-repetition-k1"] },
      { key:"spaced-cram-night", name:"벼락치기의 밤", topic:"복습 간격 계획", q:["spaced-repetition-q1","spaced-repetition-q3","spaced-repetition-k0"] }
    ]
  },
  keyQuestions: [
    {id:"spaced-repetition-k0",type:"mc",hard:true,prompt:"월요일에 배운 내용을 세 번 복습하려 한다. 간격 반복에 가장 맞는 계획은?",
      options:["월요일 밤에 세 번","화요일, 수요일, 목요일","화요일, 목요일, 다음 주 월요일","시험 전날에 세 번"],correctIndex:2,
      why:"1일 후, 3일 후, 1주일 후로 간격이 점점 길어진다. 화·수·목은 날은 나눴지만 간격이 늘지 않는다."},
    {id:"spaced-repetition-k1",type:"mc",hard:true,prompt:"며칠 전 외운 단어가 조금 가물가물하다. 간격 반복의 관점에서 가장 알맞은 행동은?",
      options:["지금 먼저 떠올려 보고 답을 확인한다","완전히 잊을 때까지 기다린다","외우기에 실패했으니 오늘 스무 번 쓴다","한 번 외웠으니 다시 보지 않는다"],correctIndex:0,
      why:"약간 희미할 때가 다시 꺼내기 좋은 때다. 애써 떠올리는 과정이 기억을 더 단단하게 만든다."}
  ],
  concepts: [
    { id:"spacing-why", name:"간격을 두는 까닭", q:["q0","q1","q2","q4","k1"], twin:["recall-why"] },
    { id:"spacing-plan", name:"복습 간격 짜기", q:["q3","k0"], needs:["spacing-why"] }
  ],
  combat: {names:["벼락치기 타작","밤새 채운 빈칸","굳은 자세"],bigName:"몰아치기의 난타",atk:"타격",alt:"참격",
    pages:[{name:"벼락치기 타작",of:"heavy-tome",dice:[{type:"타격",min:2,max:5}]},
      {name:"밤새 채운 빈칸",of:"blank-fill",dice:[{type:"관통",min:2,max:4},{type:"타격",min:2,max:4}]},
      {name:"굳은 자세",dice:[{type:"방어",min:3,max:6},{type:"타격",min:2,max:5}]}],
    big:{name:"몰아치기의 난타",of:"heavy-tome",dice:[{type:"타격",min:7,max:11},{type:"참격",min:3,max:6}]}},
  bodies: { "spaced-sentinel":"machine", "spaced-cram-night":"puppet" },
  gifts: [
    { id:"interval-gear", guestId:"spaced-repetition", name:"간격의 톱니", slot:"등", art:"gear",
      text:"되돌아올 때가 희미하게 빛난다.", perk:{ staggerPct:1 } },
    { id:"fading-ribbon", guestId:"spaced-repetition", name:"희미한 리본", slot:"머리", art:"ribbon",
      text:"잊히기 직전을 한번 붙잡는다.", perk:{ hp:1 } },
    { id:"review-clasp", guestId:"spaced-repetition", name:"복습의 걸쇠", slot:"가슴", art:"clasp",
      text:"다시 펼 때의 손맛이 남는다.", perk:{ dmgPct:1 } },
  ],
  imprint: {name:"잊을 무렵",good:[{on:"scene",n:3,do:"heal",k:[5,7]}],stain:[{on:"scene",n:3,do:"heal",k:[8,11]}],bad:[{on:"wrong",do:"jolt",k:[5,3]}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"blank-fill",w:10},{k:"page",id:"heavy-tome",w:5},{k:"key",id:"midnight",w:5}],
});
