/* 손님 「간격 반복」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"spaced-repetition", floorId:"memory", concept:"간격 반복", subject:"학습법 (예시)", weakness:2, archetype:"puppet", palette:"rust", accessory:"gear", book:34,
    explanation:"간격 반복은 한 번에 몰아서 외우는 대신, 시간을 두고 다시 복습하는 방법입니다. 기억이 약간 희미해질 때 다시 꺼내 보면 학습 효과가 커집니다. 예: 1일 후, 3일 후, 1주일 후.",
    questions:[
      { id:"spaced-repetition-q0", type:"mc", prompt:"간격 반복의 핵심은?", options:["시간을 두고 다시 복습하기","하루 만에 몰아서 외우기","처음만 열심히 보고 끝내기","매일 새 내용만 공부하기"], correctIndex:0,
        why:"몰아서 외우지 않고 시간을 두고 다시 보는 것이 핵심이다. 한 번 보고 끝내면 반복이 없다." },
      { id:"spaced-repetition-q1", type:"ox", prompt:"한 번에 몰아서 외운 뒤, 다시 보지 않아도 오래 기억된다.", options:["O","X"], correctIndex:1,
        why:"몰아서 외운 뒤 다시 보지 않으면 금방 희미해진다. 시간을 두고 다시 꺼내야 오래 남는다." },
      { id:"spaced-repetition-q2", type:"mc", prompt:"기억이 약간 희미해질 때쯤 다시 보는 이유는?", options:["조금 어려울 때 인출하는 쪽이 학습 효과가 커서","완전히 잊은 뒤에 보는 것이 항상 최고여서","같은 날 10번 반복하는 것이 가장 좋아서","복습은 적을수록 좋아서"], correctIndex:0,
        why:"살짝 희미할 때 애써 꺼내면 효과가 크다. 완전히 잊기 전, 너무 쉽지도 않을 때가 좋다." },
      { id:"spaced-repetition-q3", type:"mc", prompt:"간격 반복에 가장 가까운 계획은?", options:["1일 후, 3일 후, 1주일 후 다시 보기","오늘 밤 10번 반복하고 끝내기","시험 전날에만 모아서 보기","매주 새 단원만 공부하기"], correctIndex:0,
        why:"1일, 3일, 1주일처럼 날을 띄워 다시 보는 계획이다. 하룻밤 10번이나 전날 몰아 보기는 간격이 없다." }
    ],
    enemies:[
      { key:"spaced-sentinel", name:"망각 곡선의 파수꾼", topic:"간격 반복의 원리", leader:true, q:["spaced-repetition-q0","spaced-repetition-q2","spaced-repetition-k1"] },
      { key:"spaced-cram-night", name:"벼락치기의 밤", topic:"복습 간격 계획", q:["spaced-repetition-q1","spaced-repetition-q3","spaced-repetition-k0"] }
    ]
  },
  keyQuestions: [
    {id:"spaced-repetition-k0",type:"mc",hard:true,prompt:"간격 반복에서 효과적인 복습 간격으로 가장 알맞은 것은?",
      options:["처음에는 짧게, 점점 길게 늘린다","매일 똑같은 간격으로 유지한다","점점 짧게 줄여 나간다","시험 전날에 몰아서 한다"],correctIndex:0,
        why:"1일 → 3일 → 1주일처럼 간격을 점점 늘린다. 기억이 단단해질수록 늦게 봐도 되기 때문이다."},
    {id:"spaced-repetition-k1",type:"short",hard:true,prompt:"1일 후, 3일 후, 1주일 후처럼 시간을 두고 다시 복습하는 학습법의 이름은?",
      answer:"간격 반복",accept:["간격반복","분산학습","분산 학습","분산복습","spaced repetition","spacedrepetition"],
        term:"용어", why:"시간 간격을 두고 반복한다는 뜻의 간격 반복이다. 분산 학습이라고도 한다."}
  ],
  combat: {names:["벼락치기 타작","줄 당기기","굳은 자세"],bigName:"몰아치기의 난타",atk:"타격",alt:"참격"},
  bodies: { "spaced-sentinel":"machine", "spaced-cram-night":"puppet" },
  gifts: [
    { id:"interval-gear", guestId:"spaced-repetition", name:"간격의 톱니", slot:"등", art:"gear",
      text:"되돌아올 때가 희미하게 빛난다.", perk:{ staggerPct:1 } },
    { id:"fading-ribbon", guestId:"spaced-repetition", name:"희미한 리본", slot:"머리", art:"ribbon",
      text:"잊히기 직전을 한번 붙잡는다.", perk:{ hp:1 } },
    { id:"review-clasp", guestId:"spaced-repetition", name:"복습의 걸쇠", slot:"가슴", art:"clasp",
      text:"다시 펼 때의 손맛이 남는다.", perk:{ dmgPct:1 } },
  ],
  pool: [{k:"page",id:"blank-fill",w:10},{k:"page",id:"heavy-tome",w:5},{k:"key",id:"midnight",w:5}],
});
