/* 손님 「메타인지」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"metacognition", floorId:"cognition", concept:"메타인지", subject:"학습법 (예시)", weakness:3, archetype:"mage", palette:"violet", accessory:"orb", book:28,
    explanation:"메타인지는 '내가 이것을 얼마나 이해하는지'를 알아차리는 능력입니다. 대충 읽었는데도 이미 안다고 느끼면 약점을 놓칩니다. 설명해 보거나 문제로 점검하고, 아직 모르는 것을 적어 두면 다음 공부를 잡기 쉬워집니다.",
    questions:[
      { id:"metacognition-q0", type:"mc", prompt:"메타인지를 가장 잘 설명한 말은?", options:["자신의 이해 상태를 알아차리는 것","암기가 빨라지는 속도","글씨를 예쁘게 쓰는 실력","수업 출석률"], correctIndex:0,
        why:"메타인지는 내가 무엇을 얼마나 아는지 알아차리는 능력이다. 외우는 속도나 출석과는 다르다." },
      { id:"metacognition-q1", type:"ox", prompt:"대충 읽었는데도 '나는 이미 안다'고 느끼는 것은 메타인지가 정확한 상태다.", options:["O","X"], correctIndex:1,
        why:"대충 읽고 안다고 느끼는 것은 내 상태를 잘못 읽은 것이다. 메타인지가 부정확해 약점을 놓친다." },
      { id:"metacognition-q2", type:"mc", prompt:"메타인지를 높이는 방법으로 가장 적절한 것은?", options:["내 말로 설명해 보거나 문제로 점검하기","같은 문장만 반복 필사하기","형광펜 색을 더 늘리기","강의 배속만 높이기"], correctIndex:0,
        why:"설명하거나 문제를 풀면 막히는 곳에서 모르는 것이 드러난다. 반복 필사로는 드러나지 않는다." },
      { id:"metacognition-q3", type:"mc", prompt:"공부 후 '아직 무엇을 모르는지' 적는 습관의 효과는?", options:["약점이 드러나 다음 공부를 잡기 쉬워서","시간만 버리는 일이라서","이미 아는 것만 적게 되도록 하려고","성적과는 관계가 없어서"], correctIndex:0,
        why:"모르는 것을 적으면 약점이 눈에 보여, 다음에 무엇을 공부할지 바로 정할 수 있다." }
    ],
    enemies:[
      { key:"meta-mirror", name:"자기 점검의 거울", topic:"메타인지의 뜻", leader:true, q:["metacognition-q0","metacognition-q1","metacognition-k1"] },
      { key:"meta-scribe", name:"모름을 적는 서기", topic:"메타인지 높이기", q:["metacognition-q2","metacognition-q3","metacognition-k0"] }
    ]
  },
  keyQuestions: [
    {id:"metacognition-k0",type:"mc",hard:true,prompt:"메타인지가 높은 학습자의 행동으로 가장 알맞은 것은?",
      options:["다 읽었으니 안다고 느끼고 넘어간다","모르는 부분을 스스로 점검해 계획을 고친다","맞힌 문제만 다시 풀어 본다","어려운 부분은 건너뛰고 쉬운 곳만 반복한다"],correctIndex:1,
        why:"모르는 부분을 스스로 찾아 계획을 고치는 것이 핵심이다. 아는 것만 되풀이하면 약점이 그대로 남는다."},
    {id:"metacognition-k1",type:"short",hard:true,prompt:"자신이 무엇을 알고 모르는지 스스로 점검하고 조절하는 사고를 한 단어로 하면?",
      answer:"메타인지",accept:["메타 인지","상위인지","metacognition","메타인지능력"],
        term:"용어", why:"자기 생각을 한 단계 위에서 살피는 메타인지다. 상위인지라고도 한다."}
  ],
  combat: {names:["흐릿한 확신","빗나간 점검","마나 장막"],bigName:"아는 척의 소용돌이",atk:"관통",alt:"참격"},
  bodies: { "meta-mirror":"machine", "meta-scribe":"human" },
  gifts: [
    { id:"seer-orb", guestId:"metacognition", name:"알아차림의 구슬", slot:"손", art:"orb",
      text:"자신이 조금 더 보인다.", perk:{ staggerPct:1 } },
    { id:"unknown-sigil", guestId:"metacognition", name:"아직 모름의 인", slot:"얼굴", art:"sigil",
      text:"모르는 것을 입가에 적어두었다.", perk:{ hp:1 } },
    { id:"blind-spot-pin", guestId:"metacognition", name:"사각의 핀", slot:"발", art:"pin",
      text:"놓친 부분을 발끝에 새긴다.", perk:{ dmgPct:1 } },
  ],
  pool: [{k:"page",id:"night-study",w:8},{k:"page",id:"repeat-line",w:5},{k:"page",id:"apex",w:3},{k:"key",id:"archivist",w:4}],
});
