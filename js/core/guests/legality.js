/* 손님 「죄형법정주의」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"legality", floorId:"crime", concept:"죄형법정주의", subject:"범죄학의 기초", weakness:1, archetype:"fixer", palette:"amber", accessory:"banner", book:8,
    sourceNote:"범죄학의 기초 2강 · 고전주의 학파 (11/12)",
    explanation:"죄형법정주의는 어떤 행위가 범죄인지, 그리고 어떤 형벌을 받는지가 미리 법률로 정해져 있어야 한다는 원칙으로, 베카리아와 연결됩니다.",
    questions:[
      { id:"legality-q0", type:"mc", prompt:"죄형법정주의의 내용으로 알맞은 것은?", options:["범죄와 형벌은 미리 법률로 정해져 있어야 한다","판사가 사건마다 형벌을 정한다","범죄가 일어난 뒤에 법을 만들어 처벌할 수 있다","신분에 따라 형벌이 달라진다"], correctIndex:0,
        why:"무엇이 범죄이고 어떤 벌을 받는지 미리 법률로 정해 두어야 한다는 원칙이다. 나중에 만든 법으로는 안 된다." },
      { id:"legality-q1", type:"ox", prompt:"죄형법정주의에서는 판사가 사건마다 재량으로 형벌을 정한다.", options:["O","X"], correctIndex:1,
        why:"죄형법정주의에서 형벌은 미리 법률로 정해져 있다. 사건마다 판사 마음대로 정하는 것은 이 원칙이 막는 일이다." },
      { id:"legality-q2", type:"mc", prompt:"죄형법정주의와 연결되는 학자는?", options:["베카리아","벤담","피니어스 게이지","판사"], correctIndex:0,
        why:"판사의 자의적 처벌에 반대한 베카리아와 이어진다. 벤담은 공리주의와 쾌락 계산이다." },
      { id:"legality-q3", type:"mc", prompt:"다음 중 죄형법정주의에 어긋나는 상황은?", options:["법에 정해지지 않은 행위를 판사가 나중에 범죄로 처벌한다","법에 정해진 범죄를 법에 정해진 형벌로 처벌한다","형벌을 법률로 미리 정해 둔다","법률에 정해진 대로 재판한다"], correctIndex:0,
        why:"법에 없던 행위를 판사가 나중에 범죄로 만들면 ‘미리 법률로’가 깨진다. 나머지는 모두 정해진 법을 따른 경우다." },
      { id:"legality-q4", type:"short", prompt:"범죄와 형벌은 미리 법률로 정해져 있어야 한다는 원칙의 이름은?", answer:"죄형법정주의", accept:["죄형법정","죄형 법정주의"],
        term:"용어", why:"죄와 형을 법으로 정한다는 뜻 그대로 죄형법정주의다." }
    ],
    enemies:[
      { key:"legality-gatekeeper", name:"조문의 문지기", topic:"죄형법정주의 원칙", leader:true, q:["legality-q0","legality-q2","legality-q4","legality-k1"] },
      { key:"legality-whim-judge", name:"재량에 취한 판관", topic:"원칙에 어긋나는 처벌", q:["legality-q1","legality-q3","legality-k0"] }
    ]
  },
  keyQuestions: [
    {id:"legality-k0",type:"mc",hard:true,prompt:"새로운 장난이 큰 피해를 냈지만, 그때 이를 처벌하는 법률은 없었다. 죄형법정주의에 맞는 결론은?",
      options:["처벌할 수 없고, 앞으로를 위한 법률은 만들 수 있다","피해가 크니 판사가 알맞은 벌을 정한다","법률을 새로 만들어 이번 일까지 처벌한다","법률이 없으니 형을 절반으로 줄여 처벌한다"],correctIndex:0,
      why:"행위 전에 법률로 정해져 있어야 처벌할 수 있다. 뒤에 만든 법률은 그다음 행위부터 적용된다."},
    {id:"legality-k1",type:"mc",hard:true,prompt:"법률은 어떤 행위의 벌을 벌금형으로만 정해 두었다. 판사가 죄질이 나쁘다며 징역 1년을 선고했다면?",
      options:["범죄로 정해진 행위라 문제가 없다","법률에 없는 형벌이라 죄형법정주의에 어긋난다","판사의 재량이라 문제가 없다","벌금보다 효과가 커서 허용된다"],correctIndex:1,
      why:"미리 정해야 하는 것은 범죄만이 아니다. 어떤 형벌을 받는지도 법률에 있어야 하므로 없는 형은 줄 수 없다."}
  ],
  concepts: [
    { id:"legality", name:"죄형법정주의", q:["q0","q2","q4"] },
    { id:"legality-break", name:"원칙에 어긋나는 처벌", q:["q1","q3","k0","k1"], needs:["legality"] }
  ],
  combat: {names:["법정의 망치","재량의 칼날","빈 조항 찌르기"],bigName:"선고의 철퇴",atk:"참격",alt:"타격",
    pages:[{name:"법정의 망치",of:"statutory-sentence",dice:[{type:"타격",min:2,max:5}]},
      {name:"재량의 칼날",of:"crime-and-punishment",dice:[{type:"관통",min:2,max:4},{type:"참격",min:2,max:4}]},
      {name:"빈 조항 찌르기",of:"statute-clause",dice:[{type:"방어",min:3,max:6},{type:"관통",min:2,max:5}]}],
    big:{name:"선고의 철퇴",of:"statutory-sentence",dice:[{type:"타격",min:7,max:11}]}},
  bodies: { "legality-gatekeeper":"human", "legality-whim-judge":"human" },
  gifts: [
    { id:"legal-scroll", guestId:"legality", name:"법전의 두루마리", slot:"등", art:"scroll",
      text:"죄와 벌이 미리 적혀 있다.", eff:{ on:"key", do:"draw", k:1 } },
    { id:"legal-wig", guestId:"legality", name:"재판관의 가발", slot:"머리", art:"wig",
      text:"재량이 아니라 법으로 판결한다는 표식.", eff:{ on:"win", do:"str", k:1 } },
    { id:"legal-tablet", guestId:"legality", name:"죄형의 석판", slot:"가슴", art:"tablet",
      text:"범죄와 형벌이 새겨진 석판.", eff:{ on:"hurt", do:"prot", k:1 } },
  ],
  pages: [
    {id:"statute-clause",name:"미리 쓰인 조문",cost:1,emotion:0,dice:[{type:"방어",min:3,max:7}],text:"미리 법에 적힌 조문으로 막아낸다.",rarity:"R",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"legality",
      flavor:"죄와 벌은 미리 법에 적혀 있어야 한다. 죄형법정주의."},
    {id:"statutory-sentence",name:"법정 선고",cost:2,emotion:1,dice:[{type:"타격",min:5,max:8}],text:"법이 정한 죄에, 법이 정한 벌을 내려친다.",rarity:"R",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"legality",
      flavor:"범죄와 형벌은 미리 법률로 정해 두어야 한다."},
  ],
  imprint: {name:"미리 적힌 조문",good:[{dice:"공격",when:"first",k:1},{dice:"공격",when:"first",k:[0,1],only:"max"}],stain:[{dice:"공격",when:"first",k:[1,2]},{dice:"공격",when:"first",k:[1,0],only:"max"}],bad:[{dice:"공격",when:"later",k:[-3,-2]}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"statute-clause",w:10},{k:"page",id:"statutory-sentence",w:10},{k:"page",id:"crime-and-punishment",w:4},{k:"key",id:"classical-robe",w:4}],
});
