/* 손님 「벤담의 쾌락 계산」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"bentham", floorId:"crime", concept:"벤담의 쾌락 계산", subject:"범죄학의 기초", weakness:2, archetype:"mage", palette:"crimson", accessory:"cage", book:2,
    sourceNote:"범죄학의 기초 2강 · 고전주의 학파 (11/12)",
    explanation:"제러미 벤담은 공리주의자로, '최대 다수의 최대 행복'을 내세웠습니다. 형벌의 고통이 범죄의 쾌락을 조금만 넘으면 범죄를 막을 수 있다고 보았고, 이것이 쾌락 계산입니다. 파놉티콘은 벤담이 구상한 원형 감옥으로, 한 명의 감시자가 모든 수감자를 볼 수 있습니다.",
    questions:[
      { id:"bentham-q0", type:"mc", prompt:"제러미 벤담의 사상적 입장은?", options:["공리주의","실증주의","낭만주의","신비주의"], correctIndex:0,
        why:"벤담은 행복의 총량을 늘리는 것이 옳다고 보는 공리주의자다. 실증주의는 고전주의 다음에 나온다." },
      { id:"bentham-q1", type:"mc", prompt:"'최대 다수의 최대 행복'을 내세운 사람은?", options:["벤담","베카리아","피니어스 게이지","판사"], correctIndex:0,
        why:"‘최대 다수의 최대 행복’은 공리주의자 벤담의 말이다. 베카리아는 『범죄와 형벌』의 저자다." },
      { id:"bentham-q2", type:"mc", prompt:"벤담의 쾌락 계산에서 형벌의 고통은 범죄의 쾌락보다 어느 정도면 되는가?", options:["조금만 넘으면 된다","훨씬 커야 한다","정확히 같아야 한다","고려할 필요가 없다"], correctIndex:0,
        why:"고통이 쾌락을 조금만 넘어도 범죄는 손해 보는 선택이 된다. 그 이상으로 벌을 키울 필요는 없다." },
      { id:"bentham-q3", type:"mc", prompt:"파놉티콘의 특징은?", options:["원형 감옥에서 한 명의 감시자가 모든 수감자를 볼 수 있다","수감자들이 서로를 감시하는 지하 독방이다","사형을 집행하는 시설이다","죄수를 신분별로 나누어 가두는 건물이다"], correctIndex:0,
        why:"파놉티콘은 원형 감옥이라 감시자 한 명이 모든 수감자를 볼 수 있다. 수감자끼리의 감시가 아니다." },
      { id:"bentham-q4", type:"ox", prompt:"파놉티콘은 벤담이 구상한 원형 감옥이다.", options:["O","X"], correctIndex:0,
        why:"파놉티콘은 벤담이 구상한 원형 감옥이다. 한 명이 모두를 볼 수 있는 구조가 핵심이다." },
      { id:"bentham-q5", type:"short", prompt:"벤담이 구상한, 한 명의 감시자가 모든 수감자를 볼 수 있는 원형 감옥의 이름은?", answer:"파놉티콘", accept:["판옵티콘","팬옵티콘","panopticon"],
        term:"고유명사", why:"한 명이 모두를 보는 벤담의 원형 감옥이 파놉티콘(panopticon)이다." }
    ],
    enemies:[
      { key:"bentham-accountant", name:"쾌락 장부의 회계사", topic:"쾌락 계산", leader:true, q:["bentham-q2","bentham-k0"] },
      { key:"bentham-preacher", name:"최대 행복의 설교자", topic:"공리주의", q:["bentham-q0","bentham-q1"] },
      { key:"bentham-warden", name:"원형 감옥의 간수", topic:"파놉티콘", q:["bentham-q3","bentham-q4","bentham-q5","bentham-k1"] }
    ]
  },
  keyQuestions: [
    {id:"bentham-k0",type:"mc",hard:true,prompt:"어떤 범죄로 얻는 쾌락이 10, 지금 형벌의 고통이 8이다. 벤담의 쾌락 계산에 가장 맞는 형벌의 고통은?",
      options:["5","10","11","100"],correctIndex:2,
      why:"고통이 쾌락을 조금 넘어야 범죄가 손해가 된다. 10이면 같을 뿐이고, 100은 필요 이상으로 가혹하다."},
    {id:"bentham-k1",type:"mc",hard:true,prompt:"교도소장이 감시자 한 명으로 모든 수감자를 살피려 한다. 벤담의 구상에 맞는 설계는?",
      options:["신분마다 건물을 따로 짓는다","수감자끼리 서로 감시하게 한다","지하에 독방을 늘어놓는다","둥근 건물의 방이 한곳에서 다 보이게 한다"],correctIndex:3,
      why:"벤담의 파놉티콘은 원형 감옥이다. 방이 둥글게 놓여 감시자 한 명이 모두를 볼 수 있다."}
  ],
  concepts: [
    { id:"utilitarianism", name:"공리주의", q:["q0","q1"] },
    { id:"pleasure-calculus", name:"쾌락 계산", q:["q2","k0"], needs:["utilitarianism","rational-human"] },
    { id:"panopticon", name:"파놉티콘", q:["q3","q4","q5","k1"] }
  ],
  combat: {names:["원형의 시선","불균형한 계산","쾌락의 저울질"],bigName:"나 하나의 최대 행복",atk:"관통",alt:"참격",
    pages:[{name:"원형의 시선",of:"panopticon-gaze",dice:[{type:"관통",min:2,max:5}]},
      {name:"불균형한 계산",of:"hedonic-calculus",dice:[{type:"관통",min:2,max:4},{type:"참격",min:2,max:4}]},
      {name:"쾌락의 저울질",dice:[{type:"방어",min:3,max:6},{type:"관통",min:2,max:5}]}],
    big:{name:"나 하나의 최대 행복",of:"greatest-happiness",dice:[{type:"참격",min:7,max:11},{type:"방어",min:3,max:6}]}},
  bodies: { "bentham-accountant":"machine", "bentham-preacher":"human", "bentham-warden":"human" },
  gifts: [
    { id:"hedon-abacus", guestId:"bentham", name:"쾌락 계산판", slot:"손", art:"abacus",
      text:"형벌의 고통이 범죄의 쾌락을 조금만 넘으면 된다.", eff:{ on:"combo", n:2, do:"emo", k:1 } },
    { id:"greatest-badge", guestId:"bentham", name:"최대 행복의 배지", slot:"가슴", art:"badge",
      text:"최대 다수의 최대 행복이 가슴에 달려 있다.", eff:{ on:"correct", do:"calm", k:1 } },
    { id:"panopticon-eye", guestId:"bentham", name:"원형 감시의 눈", slot:"눈", art:"oculus",
      text:"원형 감옥의 한 명의 감시자가 모두를 본다.", eff:{ on:"hit", do:"frag", k:1, to:"foe" } },
  ],
  pages: [
    {id:"hedonic-calculus",name:"쾌락 계산",cost:2,emotion:2,dice:[{type:"관통",min:4,max:6},{type:"참격",min:3,max:5}],text:"쾌락과 고통을 저울질해 찌른다.",rarity:"R",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"bentham",
      flavor:"형벌의 고통이 범죄의 쾌락을 조금만 넘으면, 범죄는 계산에서 진다."},
    {id:"greatest-happiness",name:"최대 다수의 최대 행복",cost:3,emotion:3,dice:[{type:"참격",min:6,max:9},{type:"방어",min:3,max:5}],text:"공리주의의 한 줄로 베고, 곁을 지킨다.",rarity:"SR",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"bentham",
      flavor:"벤담의 공리주의: 최대 다수의 최대 행복."},
    {id:"panopticon-gaze",name:"파놉티콘의 시선",cost:2,emotion:1,dice:[{type:"관통",min:5,max:8}],text:"시선 하나가 모든 곳을 꿰뚫는다.",rarity:"R",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"bentham",
      flavor:"원형 감옥의 중앙, 한 명의 감시자가 모든 수감자를 본다."},
  ],
  keyPages: [
    {id:"panopticon-coat",name:"파놉티콘 감시관의 외투",text:"모든 곳을 보는 눈. 흐트러짐 피해 +10%.",perk:"stagger10",stats:{hp:70,st:28,speed:[2,6]},coat:5,look:{outfit:"Panopticon",hat:"Watch",hand:"sword",top:"Knight",cloth:"#a86e3c",body:"#7a5a3e",hide:["hat","cape"],show:["Knight_Helmet"],props:[{name:"lantern",bone:"hand.l",scale:0.5}]}},
  ],
  imprint: {name:"고통의 저울",good:[{on:"hurt",do:"str",k:1},{on:"hurt",do:"calm",k:[0,2]}],stain:[{on:"hurt",do:"str",k:2},{on:"hurt",do:"calm",k:[0,3]}],bad:[{on:"hit",do:"hurt",k:[2,1]}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"hedonic-calculus",w:10},{k:"page",id:"panopticon-gaze",w:10},{k:"page",id:"greatest-happiness",w:6},{k:"key",id:"panopticon-coat",w:4}],
});
