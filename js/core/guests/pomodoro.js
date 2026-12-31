/* 손님 「포모도로 기법」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"pomodoro", floorId:"memory", concept:"포모도로 기법", subject:"학습법 (예시)", weakness:1, archetype:"fixer", palette:"teal", accessory:"hourglass", book:11,
    explanation:"포모도로는 25분 집중과 5분 휴식을 한 세트로 반복하며, 집중 중에는 다른 일을 끼워 넣지 않는 기법입니다. 목적은 무작정 긴 공부가 아니라, 집중과 휴식의 리듬을 만드는 것입니다.",
    questions:[
      { id:"pomodoro-q0", type:"mc", prompt:"포모도로 기법의 기본 집중 시간으로 가장 잘 쓰이는 것은?", options:["25분","10분","60분","5분"], correctIndex:0,
        why:"기본 집중 시간은 25분이다. 5분은 그 뒤에 갖는 짧은 휴식이다." },
      { id:"pomodoro-q1", type:"mc", prompt:"한 포모도로 세션이 끝나면 보통 좋은 짧은 휴식은?", options:["5분","30분","휴식 없이 바로 다음","2시간"], correctIndex:0,
        why:"25분 집중 뒤 5분 휴식이 한 세트다. 쉬지 않고 이어 가면 리듬이 깨진다." },
      { id:"pomodoro-q2", type:"ox", prompt:"포모도로 집중 시간 동안에는 다른 일을 끼워 넣는 것이 좋다.", options:["O","X"], correctIndex:1,
        why:"집중 시간에는 한 가지만 한다. 다른 일은 끼워 넣지 않고 쉬는 시간으로 미룬다." },
      { id:"pomodoro-q3", type:"mc", prompt:"포모도로를 쓰는 가장 큰 목적은?", options:["집중과 휴식의 리듬을 만드는 것","하루 전체를 한 과목에만 쓰는 것","시험 범위를 줄이는 것","암기 횟수를 기록하는 것"], correctIndex:0,
        why:"오래 버티는 것이 아니라 집중과 휴식을 번갈아 리듬을 만드는 것이 목적이다." },
      { id:"pomodoro-q4", type:"short", prompt:"포모도로에서 집중 세트 하나가 끝날 때마다 갖는 짧은 휴식은 보통 몇 분? (숫자+분)", answer:"5분", accept:["5","오분","5min","5분간","5분정도"],
        term:"숫자", why:"25분 집중 뒤 짧은 휴식은 5분이다. 25분은 집중 시간이다." }
    ],
    enemies:[
      { key:"pomodoro-clockwork", name:"태엽 토마토", topic:"집중·휴식 시간", leader:true, q:["pomodoro-q0","pomodoro-q1","pomodoro-q4","pomodoro-k1"] },
      { key:"pomodoro-intruder", name:"끼어드는 알림", topic:"몰입과 목적", q:["pomodoro-q2","pomodoro-q3","pomodoro-k0"] }
    ]
  },
  keyQuestions: [
    {id:"pomodoro-k0",type:"mc",hard:true,prompt:"포모도로 집중 세트 도중 급한 메시지가 왔다. 기법에 가장 충실한 행동은?",
      options:["세트를 끝낸 뒤 쉬는 시간에 확인한다","타이머를 멈추고 1분만 답한 뒤 이어서 센다","급하면 세트를 유지한 채 틈틈이 답한다","세트를 버리고 처음부터 다시 센다"],correctIndex:0,
      why:"집중 중에는 다른 일을 끼워 넣지 않는다. 메시지는 세트를 끝내고 5분 쉴 때 확인한다."},
    {id:"pomodoro-k1",type:"mc",hard:true,prompt:"지수는 세 시간을 쉬지 않고 공부하고 지쳐서 책을 덮었다. 포모도로에 맞게 고친 계획은?",
      options:["세 시간 공부하고 한 시간 몰아서 쉰다","5분 집중하고 25분 쉬기를 되풀이한다","쉬지 않되 25분마다 과목을 바꾼다","25분 집중하고 5분 쉬기를 되풀이한다"],correctIndex:3,
      why:"포모도로는 25분 집중과 5분 휴식이 한 세트다. 과목을 바꾸는 것은 휴식이 아니다."}
  ],
  concepts: [
    { id:"pomodoro-time", name:"집중과 휴식 시간", q:["q0","q1","q4","k1"] },
    { id:"pomodoro-focus", name:"몰입과 리듬", q:["q2","q3","k0"] }
  ],
  combat: {names:["알람 울리기","쪼개기 연타","휴식 거부"],bigName:"과집중의 늪",atk:"참격",alt:"관통",
    pages:[{name:"알람 울리기",of:"underline",dice:[{type:"참격",min:2,max:5}]},
      {name:"쪼개기 연타",dice:[{type:"관통",min:2,max:4},{type:"참격",min:2,max:4}]},
      {name:"휴식 거부",of:"heavy-tome",dice:[{type:"방어",min:3,max:6},{type:"타격",min:2,max:5}]}],
    big:{name:"과집중의 늪",of:"heavy-tome",dice:[{type:"타격",min:7,max:11}]}},
  bodies: { "pomodoro-clockwork":"machine", "pomodoro-intruder":"machine" },
  gifts: [
    { id:"sand-heart", guestId:"pomodoro", name:"모래시계의 심장", slot:"손", art:"hourglass",
      text:"시간의 결을 쥐지만, 겨우 숨 한 줌이다.", perk:{ hp:2 } },
    { id:"cycle-crest", guestId:"pomodoro", name:"적색 주기의 문장", slot:"가슴", art:"crest",
      text:"리듬이 가슴에 붙는다. 아주 얕게.", perk:{ staggerPct:1 } },
    { id:"short-rest-charm", guestId:"pomodoro", name:"짧은 휴식의 부적", slot:"목", art:"charm",
      text:"5분의 온기가 목덜미에 남는다.", perk:{ hp:1 } },
  ],
  imprint: {name:"스물다섯과 다섯",good:[{on:"scene",n:[6,5],do:"full",k:1}],stain:[{on:"scene",n:[4,3],do:"full",k:1}],bad:[{on:"scene",n:3,do:"jolt",k:[5,3]}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"underline",w:10},{k:"page",id:"heavy-tome",w:10},{k:"key",id:"reading-room",w:5}],
});
