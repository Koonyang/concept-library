/* 손님 「고전주의의 한계」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"limits", floorId:"crime", concept:"고전주의의 한계", subject:"범죄학의 기초", weakness:3, archetype:"knight", palette:"violet", accessory:"mirror", book:3,
    sourceNote:"범죄학의 기초 2강 · 고전주의 학파 + 심화 (11/12)",
    explanation:"고전주의는 모든 사람이 똑같이 합리적이라고 가정해서 범죄성의 개인차를 설명하지 못하고, 이 한계가 다음 강의의 실증주의로 이어집니다. 심화로, 전전두엽이 손상되면(1848년 피니어스 게이지) 비용과 이익을 따지는 추론이 약해져 억제가 약해질 수 있습니다. 형법 제10조는 심신상실자는 벌하지 않고 심신미약자는 형을 감경할 수 있다고 정합니다.",
    questions:[
      { id:"limits-q0", type:"mc", prompt:"고전주의 학파의 한계로 알맞은 것은?", options:["모든 사람이 똑같이 합리적이라고 가정한다","형벌의 확실성을 무시한다","고문을 옹호한다","범죄를 신분으로만 설명한다"], correctIndex:0,
        why:"고전주의는 누구나 똑같이 합리적으로 따진다고 가정했다. 실제로는 사람마다 달라 이 점이 한계가 된다." },
      { id:"limits-q1", type:"mc", prompt:"고전주의가 잘 설명하지 못하는 것은?", options:["범죄성의 개인차","형벌의 목적","죄형법정주의의 뜻","검거 확률의 효과"], correctIndex:0,
        why:"모두 똑같이 합리적이라면 왜 누구는 범죄를 저지르고 누구는 아닌지, 곧 개인차를 설명할 수 없다." },
      { id:"limits-q2", type:"mc", prompt:"고전주의의 한계에서 이어지는 다음 강의의 주제는?", options:["실증주의","공리주의","파놉티콘","한계 억제"], correctIndex:0,
        why:"고전주의가 놓친 범죄성의 개인차를 다루려고 실증주의가 이어진다. 공리주의·파놉티콘은 벤담의 것이다." },
      { id:"limits-q3", type:"mc", prompt:"전전두엽이 손상되면 억제가 약해질 수 있는 이유는?", options:["비용과 이익을 따지는 추론이 약해지기 때문","검거 확률이 높아지기 때문","형벌이 가혹해지기 때문","신분이 바뀌기 때문"], correctIndex:0,
        why:"전전두엽이 손상되면 비용과 이익을 따지는 추론이 약해진다. 벌을 계산하지 못하니 억제도 약해진다." },
      { id:"limits-q4", type:"mc", prompt:"형법 제10조에서 심신상실 상태의 행위는?", options:["벌하지 않는다","반드시 사형에 처한다","형을 더 무겁게 한다","재판 없이 풀어 준다"], correctIndex:0,
        why:"제10조에서 심신상실자는 벌하지 않는다. 형을 감경할 수 있는 쪽은 심신미약이다." },
      { id:"limits-q5", type:"mc", prompt:"형법 제10조에서 심신미약 상태의 행위는?", options:["형을 감경할 수 있다","벌하지 않는다","반드시 형을 가중한다","심신상실과 똑같이 취급한다"], correctIndex:0,
        why:"심신미약은 능력이 약해진 상태라 형을 감경할 수 있다. 아예 벌하지 않는 것은 심신상실이다." },
      { id:"limits-q6", type:"short", prompt:"1848년 전전두엽 손상 사례로 언급된 인물의 이름은?", answer:"피니어스 게이지", accept:["피니어스게이지","게이지","phineas gage","gage","피니아스 게이지"],
        term:"인명", why:"1848년 전전두엽을 다친 사람은 피니어스 게이지다. 억제력이 뇌와 이어진다는 사례로 쓰인다." }
    ],
    enemies:[
      { key:"limits-shadow", name:"합리의 그림자", topic:"고전주의의 한계", leader:true, q:["limits-q0","limits-q1","limits-q2"] },
      { key:"limits-dim-lobe", name:"꺼진 이마의 등불", topic:"전전두엽과 억제", q:["limits-q3","limits-q6","limits-k1"] },
      { key:"limits-article-ten", name:"제10조의 감정인", topic:"심신상실·심신미약", q:["limits-q4","limits-q5","limits-k0"] }
    ]
  },
  keyQuestions: [
    {id:"limits-k0",type:"mc",hard:true,prompt:"범행 당시 甲은 심신상실, 乙은 심신미약 상태였다. 형법 제10조에 따른 결론은?",
      options:["甲·乙 모두 벌하지 않는다","甲은 형을 감경할 수 있고, 乙은 벌하지 않는다","甲은 벌하지 않고, 乙은 형을 감경할 수 있다","甲·乙 모두 형을 감경할 수 있다"],correctIndex:2,
      why:"‘상실’한 甲은 벌하지 않고, ‘미약’한 乙은 형을 감경할 수 있다."},
    {id:"limits-k1",type:"mc",hard:true,prompt:"같은 형벌을 똑같이 알고 있는 두 사람 중 한 명만 계속 범죄를 저지른다. 고전주의가 이를 설명하기 어려운 까닭은?",
      options:["모든 사람이 똑같이 합리적이라고 가정해서","형벌의 확실성을 무시해서","범죄자는 타고난다고 보아서","형벌의 목적을 복수로 보아서"],correctIndex:0,
      why:"똑같이 합리적이라면 같은 조건에서 같은 선택을 해야 한다. 그래서 두 사람의 차이, 곧 개인차가 설명되지 않는다."}
  ],
  concepts: [
    { id:"classical-limits", name:"고전주의의 한계", q:["q0","q1","q2","k1"], needs:["rational-human"] },
    { id:"prefrontal", name:"전전두엽과 억제", q:["q3","q6"], needs:["rational-human"] },
    { id:"insanity", name:"심신상실과 심신미약", q:["q4","q5","k0"] }
  ],
  combat: {names:["똑같다는 가정","흐려진 판단","전전두엽의 균열"],bigName:"1848년의 충격",atk:"참격",alt:"타격",
    pages:[{name:"똑같다는 가정",of:"equal-assumption",dice:[{type:"참격",min:2,max:4}]},
      {name:"전전두엽의 균열",of:"prefrontal-warning",dice:[{type:"타격",min:1,max:3},{type:"참격",min:2,max:4}]},
      {name:"흐려진 판단",of:"article-ten",dice:[{type:"방어",min:3,max:6},{type:"타격",min:2,max:4}]}],
    big:{name:"1848년의 충격",of:"prefrontal-warning",dice:[{type:"타격",min:5,max:8},{type:"참격",min:2,max:4}]}},
  bodies: { "limits-shadow":"puppet", "limits-dim-lobe":"machine", "limits-article-ten":"human" },
  gifts: [
    { id:"equal-mask", guestId:"limits", name:"똑같은 얼굴의 가면", slot:"얼굴", art:"mask",
      text:"모두가 똑같이 합리적이라는 가정.", eff:{ on:"low", do:"prot", k:1 } },
    { id:"prefrontal-compass", guestId:"limits", name:"전전두엽의 나침반", slot:"머리", art:"compass",
      text:"비용과 이익을 가늠하는 추론의 바늘.", eff:{ on:"correct", do:"emo", k:1 } },
    { id:"article10-gavel", guestId:"limits", name:"제10조의 판결봉", slot:"목", art:"gavel",
      text:"심신상실은 벌하지 않고, 심신미약은 형을 감경할 수 있다.", eff:{ on:"hurt", do:"calm", k:1 } },
  ],
  pages: [
    {id:"equal-assumption",name:"똑같은 합리성의 가정",cost:2,emotion:1,dice:[{type:"참격",min:4,max:7}],text:"모두가 똑같다는 가정으로 벤다.",rarity:"R",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"limits",
      flavor:"고전주의는 모두가 똑같이 합리적이라 가정했다. 개인차는 설명하지 못한다."},
    {id:"prefrontal-warning",name:"전전두엽의 경고",cost:3,emotion:3,dice:[{type:"타격",min:6,max:10}],text:"추론이 무너진 곳에 일격이 박힌다.",rarity:"SR",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"limits",
      flavor:"전전두엽이 손상되면 비용과 이익을 따지는 추론이 약해져 억제도 약해진다. 1848년, 게이지처럼."},
    {id:"article-ten",name:"형법 제10조",cost:3,emotion:3,dice:[{type:"방어",min:5,max:9},{type:"타격",min:4,max:7}],text:"조문 한 줄로 받아내고 되돌려 친다.",rarity:"SSR",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"limits",
      flavor:"심신상실은 벌하지 않고, 심신미약은 형을 감경할 수 있다."},
  ],
  imprint: {name:"계산 밖의 사람",good:[{dice:"공격",when:"low",k:[1,2]}],stain:[{dice:"전부",when:"low",k:[2,3]}],bad:[{dice:"전부",when:"high",k:[-2,-1]}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"equal-assumption",w:10},{k:"page",id:"prefrontal-warning",w:6},{k:"page",id:"article-ten",w:4},{k:"page",id:"marginal-brake",w:3},{k:"key",id:"panopticon-coat",w:3},{k:"key",id:"classical-robe",w:3}],
});
