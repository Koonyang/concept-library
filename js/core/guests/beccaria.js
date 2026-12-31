/* 손님 「베카리아」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"beccaria", floorId:"crime", concept:"베카리아", subject:"범죄학의 기초", weakness:1, archetype:"scholar", palette:"bone", accessory:"quill", book:7,
    sourceNote:"범죄학의 기초 2강 · 범죄학의 탄생 (11/12)",
    explanation:"18세기 유럽에서는 판사의 재량과 신분에 따른 처벌, 고문 같은 잔혹한 형벌이 흔했고, 고전주의 학파는 이에 대한 반발로 나왔습니다. 체사레 베카리아는 1764년 『범죄와 형벌』에서 인간이 비용과 이익을 합리적으로 따진다고 보았고, 형벌의 목적은 복수가 아니라 예방이라며 고문과 사형에 반대했습니다.",
    questions:[
      { id:"beccaria-q0", type:"mc", prompt:"베카리아가 1764년에 펴낸 책의 제목은?", options:["『범죄와 형벌』","『감시와 처벌』","『국부론』","『사회계약론』"], correctIndex:0,
        why:"베카리아의 책은 『범죄와 형벌』(1764)이다. 이 책으로 고문과 사형에 반대했다." },
      { id:"beccaria-q1", type:"mc", prompt:"18세기 유럽 형벌의 모습으로 알맞은 것은?", options:["판사의 재량과 신분에 따른 처벌, 고문 같은 잔혹한 형벌이 흔했다","모든 사람이 똑같은 법정형으로 처벌받았다","범죄와 형벌이 법률로 미리 엄격히 정해져 있었다","고문은 거의 쓰이지 않았다"], correctIndex:0,
        why:"당시에는 판사 마음대로, 신분에 따라 벌이 달랐고 고문도 흔했다. 고전주의는 여기에 반발해 나왔다." },
      { id:"beccaria-q2", type:"ox", prompt:"베카리아는 형벌의 목적이 복수가 아니라 예방이라고 보았다.", options:["O","X"], correctIndex:0,
        why:"베카리아에게 형벌은 지난 죄를 갚는 복수가 아니라, 앞으로의 범죄를 막는 예방 수단이다." },
      { id:"beccaria-q3", type:"mc", prompt:"베카리아의 주장으로 알맞은 것은?", options:["고문과 사형에 반대했다","고문은 범죄 예방에 꼭 필요하다고 보았다","형벌은 신분에 따라 달리해야 한다고 보았다","형벌의 목적은 복수(응보)라고 보았다"], correctIndex:0,
        why:"베카리아는 고문과 사형에 반대했다. 신분에 따른 처벌과 복수는 그가 비판한 쪽이다." },
      { id:"beccaria-q4", type:"mc", prompt:"고전주의 학파가 인간을 바라본 관점으로 알맞은 것은?", options:["인간은 비용과 이익을 합리적으로 따져 행동한다","인간은 타고난 범죄 기질이 정해져 있다","인간은 신분에 따라 행동이 정해진다","인간은 충동만으로 움직인다"], correctIndex:0,
        why:"고전주의의 인간은 비용과 이익을 따지는 합리적 존재다. 그래서 형벌로 범죄를 막을 수 있다고 본다." },
      { id:"beccaria-q5", type:"short", prompt:"1764년 『범죄와 형벌』을 쓴 고전주의 학파의 학자 이름은?", answer:"베카리아", accept:["체사레 베카리아","체사레베카리아","베까리아","beccaria","cesare beccaria"],
        term:"인명", why:"『범죄와 형벌』을 쓴 사람은 체사레 베카리아다. ‘최대 다수의 최대 행복’의 벤담과 구별한다." }
    ],
    enemies:[
      { key:"beccaria-author", name:"계몽의 집필자", topic:"『범죄와 형벌』과 저자", leader:true, q:["beccaria-q0","beccaria-q5","beccaria-k1"] },
      { key:"beccaria-no-revenge", name:"복수를 거두는 자", topic:"형벌의 목적·고문 반대", q:["beccaria-q2","beccaria-q3","beccaria-k0"] },
      { key:"beccaria-rack-ghost", name:"고문대의 망령", topic:"18세기 형벌·합리적 인간", q:["beccaria-q1","beccaria-q4"] }
    ]
  },
  keyQuestions: [
    {id:"beccaria-k0",type:"mc",hard:true,prompt:"어느 재판관이 “지은 죄만큼 고통을 돌려줘야 한다”며 고문을 명했다. 베카리아의 반론으로 가장 알맞은 것은?",
      options:["고문은 공개하지 않을 때만 허용된다","신분이 높은 사람은 고문을 면해야 한다","형벌은 복수가 아니라 앞으로의 범죄를 막기 위한 것이다","고문보다 사형이 더 효과적이다"],correctIndex:2,
      why:"“돌려준다”는 말이 곧 복수(응보)다. 베카리아는 형벌의 목적을 예방으로 보고 고문과 사형에 반대했다."},
    {id:"beccaria-k1",type:"mc",hard:true,prompt:"같은 빵을 훔쳤는데 귀족은 풀려나고 농민은 고문을 받았다. 고전주의 학파가 비판할 점은?",
      options:["신분에 따른 차별만","신분에 따른 차별과 잔혹한 형벌 둘 다","잔혹한 형벌만","귀족에게도 고문하지 않은 점"],correctIndex:1,
      why:"신분에 따라 달라지는 처벌과 고문 같은 잔혹한 형벌, 둘 다 고전주의가 반발한 18세기의 모습이다."}
  ],
  concepts: [
    { id:"beccaria-book", name:"『범죄와 형벌』과 저자", q:["q0","q5"] },
    { id:"punish-purpose", name:"형벌의 목적과 고문 반대", q:["q2","q3","k0"] },
    { id:"old-punish", name:"18세기 형벌의 문제", q:["q1","k1"] },
    { id:"rational-human", name:"합리적 인간관", q:["q4"] }
  ],
  combat: {names:["판사의 재량","신분별 처벌","잔혹한 고문"],bigName:"고문대의 그림자",atk:"관통",alt:"참격",
    pages:[{name:"판사의 재량",of:"crime-and-punishment",dice:[{type:"관통",min:2,max:5}]},
      {name:"신분별 처벌",dice:[{type:"참격",min:2,max:4},{type:"관통",min:2,max:4}]},
      {name:"잔혹한 고문",of:"anti-torture",dice:[{type:"방어",min:3,max:6},{type:"관통",min:2,max:5}]}],
    big:{name:"고문대의 그림자",of:"prevention-not-revenge",dice:[{type:"참격",min:5,max:8},{type:"참격",min:2,max:4}]}},
  bodies: { "beccaria-author":"human", "beccaria-no-revenge":"human", "beccaria-rack-ghost":"puppet" },
  gifts: [
    { id:"becc-bookmark", guestId:"beccaria", name:"『범죄와 형벌』의 책갈피", slot:"가슴", art:"bookmark",
      text:"1764년, 복수가 아닌 예방을 적은 쪽에 꽂혀 있다.", perk:{ dmgPct:1 } },
    { id:"becc-eye", guestId:"beccaria", name:"반(反)고문의 눈", slot:"눈", art:"eye",
      text:"고문과 사형에 반대하는 맑은 시선.", perk:{ hp:1 } },
    { id:"becc-knot", guestId:"beccaria", name:"합리의 매듭", slot:"목", art:"knot",
      text:"인간은 비용과 이익을 따진다는 생각이 매듭 지어져 있다.", perk:{ staggerPct:1 } },
  ],
  pages: [
    {id:"crime-and-punishment",name:"범죄와 형벌",cost:2,emotion:1,dice:[{type:"관통",min:5,max:8}],text:"1764년의 한 권을 꽂아 찌른다.",rarity:"R",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"beccaria",
      flavor:"1764년, 베카리아는 형벌의 목적이 복수가 아니라 예방이라고 적었다."},
    {id:"anti-torture",name:"고문 반대 변론",cost:1,emotion:0,dice:[{type:"방어",min:4,max:8}],text:"고문과 사형에 반대한 변론으로 받아낸다.",rarity:"R",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"beccaria",
      flavor:"고문과 사형에 반대한 목소리는, 방패가 되어 돌아온다."},
    {id:"prevention-not-revenge",name:"복수 아닌 예방",cost:2,emotion:2,dice:[{type:"참격",min:3,max:5},{type:"참격",min:3,max:5}],text:"복수가 아니라 예방을 위해, 두 번 벤다.",rarity:"SR",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"beccaria",
      flavor:"처벌은 복수가 아니라 예방을 위해 존재한다."},
  ],
  keyPages: [
    {id:"classical-robe",name:"고전주의 재판관의 법복",text:"합리의 저울을 입는다. 최대 체력 +10.",perk:"hp10",stats:{hp:70,st:28,speed:[2,6]},coat:4,look:{hand:"staff",top:"Mage",outfit:"Judge",hat:"Judge",cloth:"#f0e6cc",body:"#d8cdb2",hide:["hat","cape","book","1H_Wand","1H_Sword","Knife"],show:["Mage_Hat","2H_Staff"],props:[{name:"scales",bone:"back",scale:0.45,pos:[0.3,0.4,-0.2]}]}},
  ],
  imprint: {name:"넘치지 않는 벌",good:[{on:"win",do:"feeble",k:1,to:"foe"},{on:"win",do:"calm",k:[0,2]}],stain:[{on:"win",do:"feeble",k:2,to:"foe"},{on:"win",do:"calm",k:[0,3]}],bad:[{on:"lose",do:"frag",k:[2,1]}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"crime-and-punishment",w:10},{k:"page",id:"anti-torture",w:10},{k:"page",id:"prevention-not-revenge",w:6},{k:"key",id:"classical-robe",w:4}],
});
