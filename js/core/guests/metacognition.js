/* 손님 「메타인지」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"metacognition", floorId:"cognition", concept:"메타인지", subject:"학습법 (예시)", weakness:3, archetype:"mage", palette:"violet", accessory:"orb", book:81,
    explanation:"메타인지는 '내가 이것을 얼마나 이해하는지'를 알아차리는 능력입니다. 대충 읽었는데도 이미 안다고 느끼면 약점을 놓칩니다. 설명해 보거나 문제로 점검하고, 아직 모르는 것을 적어 두면 다음 공부를 잡기 쉬워집니다.",
    questions:[
      { id:"metacognition-q0", type:"mc", prompt:"메타인지를 가장 잘 설명한 말은?", options:["자신의 이해 상태를 알아차리는 것","암기가 빨라지는 속도","글씨를 예쁘게 쓰는 실력","수업 출석률"], correctIndex:0,
        why:"메타인지는 내가 무엇을 얼마나 아는지 알아차리는 능력이다. 외우는 속도나 출석과는 다르다." },
      { id:"metacognition-q1", type:"ox", prompt:"대충 읽었는데도 '나는 이미 안다'고 느끼는 것은 메타인지가 정확한 상태다.", options:["O","X"], correctIndex:1,
        why:"대충 읽고 안다고 느끼는 것은 내 상태를 잘못 읽은 것이다. 메타인지가 부정확해 약점을 놓친다." },
      { id:"metacognition-q2", type:"mc", prompt:"메타인지를 높이는 방법으로 가장 적절한 것은?", options:["내 말로 설명해 보거나 문제로 점검하기","같은 문장만 반복 필사하기","형광펜 색을 더 늘리기","강의 배속만 높이기"], correctIndex:0,
        why:"설명하거나 문제를 풀면 막히는 곳에서 모르는 것이 드러난다. 반복 필사로는 드러나지 않는다." },
      { id:"metacognition-q3", type:"mc", prompt:"공부 후 '아직 무엇을 모르는지' 적는 습관의 효과는?", options:["약점이 드러나 다음 공부를 잡기 쉬워서","시간만 버리는 일이라서","이미 아는 것만 적게 되도록 하려고","성적과는 관계가 없어서"], correctIndex:0,
        why:"모르는 것을 적으면 약점이 눈에 보여, 다음에 무엇을 공부할지 바로 정할 수 있다." },
      { id:"metacognition-q4", type:"short", prompt:"자신이 무엇을 알고 모르는지 스스로 점검하고 조절하는 사고를 한 단어로 하면?", answer:"메타인지", accept:["메타 인지","상위인지","metacognition","메타인지능력"],
        term:"용어", why:"자기 생각을 한 단계 위에서 살피는 메타인지다. 상위인지라고도 한다." }
    ],
    enemies:[
      { key:"meta-mirror", name:"자기 점검의 거울", topic:"메타인지의 뜻", leader:true, q:["metacognition-q0","metacognition-q1","metacognition-q4","metacognition-k1"] },
      { key:"meta-scribe", name:"모름을 적는 서기", topic:"메타인지 높이기", q:["metacognition-q2","metacognition-q3","metacognition-k0"] }
    ]
  },
  keyQuestions: [
    {id:"metacognition-k0",type:"mc",hard:true,prompt:"수진은 다 이해했다고 생각했지만 친구에게 설명하다 중간에 막혔다. 메타인지가 높은 다음 행동은?",
      options:["잘 아는 앞부분만 다시 설명한다","막힌 곳을 적고 그 부분부터 다시 공부한다","설명은 원래 어려운 것이라며 넘어간다","처음부터 끝까지 한 번 훑고 마친다"],correctIndex:1,
      why:"막힌 곳이 바로 모르는 곳이다. 그것을 알아차리고 계획을 고치는 데까지 가야 메타인지다."},
    {id:"metacognition-k1",type:"mc",hard:true,prompt:"시험을 본 뒤 자기 점수를 예상했다. 자기 이해 상태를 가장 정확히 안 사람은?",
      options:["예상 95점, 실제 60점","예상 100점, 실제 85점","예상 40점, 실제 80점","예상 55점, 실제 57점"],correctIndex:3,
      why:"메타인지는 점수가 높은 것이 아니라 내 상태를 정확히 아는 것이다. 예상과 실제의 차이가 가장 작은 사람을 고른다."}
  ],
  concepts: [
    { id:"metacog-what", name:"메타인지의 뜻", q:["q0","q1","q4","k1"] },
    { id:"metacog-how", name:"메타인지 높이기", q:["q2","q3","k0"], needs:["metacog-what"] }
  ],
  combat: {names:["흐릿한 확신","빗나간 점검","덮어 둔 모름"],bigName:"아는 척의 소용돌이",atk:"관통",alt:"참격",
    pages:[{name:"흐릿한 확신",of:"night-study",dice:[{type:"관통",min:2,max:5}]},
      {name:"빗나간 점검",of:"repeat-line",dice:[{type:"참격",min:2,max:4},{type:"참격",min:2,max:4}]},
      {name:"덮어 둔 모름",dice:[{type:"방어",min:3,max:6},{type:"관통",min:2,max:5}]}],
    big:{name:"아는 척의 소용돌이",of:"apex",dice:[{type:"참격",min:7,max:11},{type:"관통",min:3,max:6}]}},
  bodies: { "meta-mirror":"machine", "meta-scribe":"human" },
  gifts: [
    { id:"seer-orb", guestId:"metacognition", name:"알아차림의 구슬", slot:"손", art:"orb",
      text:"자신이 조금 더 보인다.", perk:{ staggerPct:1 } },
    { id:"unknown-sigil", guestId:"metacognition", name:"아직 모름의 인", slot:"얼굴", art:"sigil",
      text:"모르는 것을 입가에 적어두었다.", perk:{ hp:1 } },
    { id:"blind-spot-pin", guestId:"metacognition", name:"사각의 핀", slot:"발", art:"pin",
      text:"놓친 부분을 발끝에 새긴다.", perk:{ dmgPct:1 } },
  ],
  imprint: {name:"모른다는 것",good:[{on:"wrong",do:"prot",k:[2,3]}],stain:[{on:"wrong",do:"prot",k:[3,4]}],bad:[{on:"correct",do:"frag",k:[2,1]}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"night-study",w:8},{k:"page",id:"repeat-line",w:5},{k:"page",id:"apex",w:3},{k:"key",id:"archivist",w:4}],
});
