/* 손님 「능동적 회상」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"active-recall", floorId:"memory", concept:"능동적 회상", subject:"학습법 (예시)", weakness:2, archetype:"scholar", palette:"amber", accessory:"quill", book:1,
    explanation:"능동적 회상은 자료를 닫고 기억에서 꺼내 보는 연습입니다. 다시 읽기나 하이라이트만으로는 '알게 된 느낌'만 부풀리기 쉽습니다. 백지에 써 보거나 문제로 점검하는 쪽이 기억을 더 강하게 만듭니다.",
    questions:[
      { id:"active-recall-q0", type:"mc", prompt:"능동적 회상에 가장 가까운 설명은?", options:["책을 닫고 기억에서 꺼내 보기","중요한 문장에 밑줄만 긋기","교과서를 여러 번 다시 읽기","형광펜으로 색만 칠하기"], correctIndex:0,
        why:"능동적 회상은 책을 닫고 기억에서 꺼내는 연습이다. 밑줄과 다시 읽기는 넣기만 할 뿐 꺼내지 않는다." },
      { id:"active-recall-q1", type:"ox", prompt:"교과서를 여러 번 읽기만 하는 것이 능동적 회상이다.", options:["O","X"], correctIndex:1,
        why:"읽기만 하면 꺼내는 연습이 없다. ‘알게 된 느낌’만 커지기 쉬우니 책을 덮고 떠올려야 한다." },
      { id:"active-recall-q2", type:"mc", prompt:"다음 중 능동적 회상에 가장 가까운 활동은?", options:["백지에 기억나는 대로 써 보기","색연필로 필기를 꾸미기","강의를 다시 틀어만 보기","요약본을 그대로 베껴 쓰기"], correctIndex:0,
        why:"백지 쓰기는 보지 않고 꺼내는 활동이다. 베껴 쓰기나 다시 듣기는 자료를 보면서 하는 일이다." },
      { id:"active-recall-q3", type:"mc", prompt:"능동적 회상이 효과적인 이유는?", options:["기억에서 꺼내는 연습이 기억을 강화하기 때문","글씨를 예쁘게 쓰게 되기 때문","공부 시간이 길어지기 때문","같은 문장을 반복 필사하기 때문"], correctIndex:0,
        why:"기억은 꺼낼 때 더 강해진다. 시간이나 글씨가 아니라 ‘꺼내는 연습’이 효과의 이유다." },
      { id:"active-recall-q4", type:"short", prompt:"자료를 덮고 기억에서 꺼내 보는 연습으로 기억을 강화하는 학습법의 이름은?", answer:"능동적 회상", accept:["능동회상","능동적회상","인출연습","인출 연습","active recall","retrieval practice"],
        term:"용어", why:"스스로(능동적) 떠올린다(회상)는 뜻의 능동적 회상이다. 인출 연습이라고도 한다." }
    ],
    enemies:[
      { key:"recall-echo", name:"덮인 책의 메아리", topic:"능동적 회상의 원리", leader:true, q:["active-recall-q0","active-recall-q3","active-recall-q4","active-recall-k1"] },
      { key:"recall-reread", name:"되풀이 읽기의 환영", topic:"회상과 재독 구별", q:["active-recall-q1","active-recall-q2","active-recall-k0"] }
    ]
  },
  keyQuestions: [
    {id:"active-recall-k0",type:"mc",hard:true,prompt:"네 사람이 같은 단원을 공부했다. 능동적 회상을 한 사람은?",
      options:["요약본을 보며 똑같이 옮겨 쓴 민수","강의를 두 번 더 들은 지아","책을 덮고 친구에게 내용을 설명한 도윤","중요한 문장을 색깔별로 칠한 서연"],correctIndex:2,
      why:"도윤만 자료를 보지 않고 기억에서 꺼냈다. 나머지는 손과 귀는 바빠도 자료를 보거나 들으며 한 일이다."},
    {id:"active-recall-k1",type:"mc",hard:true,prompt:"교과서를 다섯 번 읽어 다 안다고 느꼈는데, 시험에서는 떠오르지 않았다. 가장 알맞은 처방은?",
      options:["한 번 더, 이번에는 천천히 읽는다","책을 덮고 기억나는 것을 백지에 쓴다","중요한 곳에 밑줄을 긋는다","요약본을 깨끗이 베껴 쓴다"],correctIndex:1,
      why:"읽기는 ‘아는 느낌’만 키웠다. 시험처럼 보지 않고 꺼내는 연습을 해야 기억이 강해지고 빈틈도 보인다."}
  ],
  concepts: [
    { id:"recall-what", name:"능동적 회상의 뜻", q:["q0","q1","q2","q4","k0"] },
    { id:"recall-why", name:"꺼내기가 기억을 강화하는 까닭", q:["q3","k1"], needs:["recall-what"] }
  ],
  combat: {names:["형광펜 난사","다시 읽기의 유혹","익숙함의 착각"],bigName:"유창성의 착각",atk:"관통",alt:"참격",
    pages:[{name:"형광펜 난사",of:"underline",dice:[{type:"참격",min:2,max:5}]},
      {name:"다시 읽기의 유혹",of:"repeat-line",dice:[{type:"참격",min:2,max:4},{type:"참격",min:2,max:4}]},
      {name:"익숙함의 착각",dice:[{type:"방어",min:3,max:6},{type:"관통",min:2,max:5}]}],
    big:{name:"유창성의 착각",of:"repeat-line",dice:[{type:"참격",min:7,max:11},{type:"참격",min:3,max:6}]}},
  bodies: { "recall-echo":"machine", "recall-reread":"puppet" },
  gifts: [
    { id:"blank-afterimage", guestId:"active-recall", name:"백지의 잔상", slot:"손", art:"page",
      text:"빈 페이지가 손끝을 스친다.", perk:{ dmgPct:1 } },
    { id:"recall-lens", guestId:"active-recall", name:"회상의 렌즈", slot:"눈", art:"lens",
      text:"꺼낸 기억이 조금 더 또렷하다.", perk:{ staggerPct:1 } },
    { id:"underlined-mark", guestId:"active-recall", name:"밑줄의 홍조", slot:"얼굴", art:"mark",
      text:"중요한 문장이 볼에 스며 있다.", perk:{ dmgPct:1 } },
  ],
  imprint: {name:"덮은 책",good:[{on:"combo",n:2,do:"draw",k:[1,2]}],stain:[{on:"correct",do:"draw",k:1},{on:"combo",n:3,do:"draw",k:[0,1]}],bad:[{on:"wrong",do:"jolt",k:[5,3]}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"repeat-line",w:10},{k:"page",id:"underline",w:5},{k:"key",id:"reading-room",w:5}],
});
