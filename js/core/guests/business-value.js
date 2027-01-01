/* 손님 「업무방해죄와 업무의 보호가치」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"business-value", floorId:"criminal-law", concept:"업무방해죄와 업무의 보호가치", subject:"형법", weakness:2, archetype:"fixer", palette:"steel", accessory:"gear", book:61,
    sourceNote:"형법 · 업무방해죄(업무와 공무), 업무의 보호가치 (11/30)",
    explanation:"업무방해죄의 ‘업무’는 보호가치가 있어야 합니다. 업무의 기초가 된 계약이나 행정이 적법하지 않아도 성립할 수 있지만, 형사법을 어긴 업무는 보호가치가 없어 성립하지 않습니다(성매매 알선, 자격 없는 공인중개·의료행위, 직무 집행이 정지된 자의 직무). 반면 대여 계약이 만료된 자영업, 공유수면 허가는 못 받았지만 선착장 점유가 허가된 자영업, 의료자격 없는 자에게 고용된 의료인의 의료행위는 보호받습니다. 업무방해죄는 공무방해와 다르며, 위력으로 공무를 방해해도 판례는 업무방해죄를 인정하지 않습니다.",
    questions:[
      { id:"business-value-q0", type:"mc", prompt:"업무방해죄에서 ‘업무’로 보호받으려면 필요한 것은?", options:["영리를 목적으로 할 것","행정청의 허가를 받을 것","보호가치가 있을 것","계약서로 뒷받침될 것"], correctIndex:2,
        why:"허가나 계약이 완벽하지 않아도 된다. 형사법을 어기지 않아 보호할 가치가 있으면 업무로 본다." },
      { id:"business-value-q1", type:"ox", prompt:"판례: 대여 계약이 만료된 자영업을 방해한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0,
        why:"계약이 끝났어도 영업 자체가 형사법을 어긴 것은 아니다. 그래서 업무로 보호받는다." },
      { id:"business-value-q2", type:"ox", prompt:"판례: 성매매 알선 업무를 방해한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:1,
        why:"성매매 알선은 그 자체가 형사법을 어긴 업무라 보호가치가 없다." },
      { id:"business-value-q3", type:"ox", prompt:"판례: 위력으로 공무를 방해한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:1,
        why:"공무는 업무방해죄의 업무에 들어가지 않는다. 위력으로 방해해도 업무방해죄는 인정되지 않는다." },
      { id:"business-value-q4", type:"mc", prompt:"다음 중 업무방해죄가 성립하는 것은?", options:["성매매 알선 업무를 방해한 경우","공인중개 자격 없는 자의 공인중개 업무를 방해한 경우","직무 집행이 정지된 자의 직무를 방해한 경우","대여 계약이 만료된 자영업을 방해한 경우"], correctIndex:3,
        why:"계약 만료는 형사법 위반이 아니라 보호받는다. 성매매 알선, 무자격 중개, 정지된 직무는 보호가치가 없다." },
      { id:"business-value-q5", type:"mc", prompt:"다음 중 업무방해죄가 성립하지 않는 것은?", options:["대여 계약이 만료된 자영업을 방해한 경우","의료 자격 없는 자의 의료행위를 방해한 경우","의료자격 없는 자에게 고용된 의료인의 의료행위를 방해한 경우","기초가 된 계약은 적법하지 않지만 형사법은 어기지 않은 업무를 방해한 경우"], correctIndex:1,
        why:"자격 없는 의료행위는 형사법을 어긴 것이라 보호받지 못한다. 고용된 의료인의 의료행위는 보호받는다." },
      { id:"business-value-q6", type:"mc", prompt:"병원을 연 사람에게 의료자격이 없다. 그 병원의 의료행위를 방해했을 때 업무방해죄가 성립하는 경우는?", options:["고용된 의료인의 의료행위를 방해한 때","무자격자 본인의 의료행위를 방해한 때","누구의 의료행위든 언제나 성립한다","누구의 의료행위든 성립하지 않는다"], correctIndex:0,
        why:"고용한 사람에게 자격이 없어도, 자격 있는 의료인이 한 의료행위는 보호받는다. 무자격자 본인의 것은 아니다." },
      { id:"business-value-q7", type:"ox", prompt:"업무의 기초가 된 계약이나 행정이 적법하지 않으면 업무방해죄는 언제나 성립하지 않는다.", options:["O","X"], correctIndex:1,
        why:"계약이나 행정이 적법하지 않아도 업무로 보호될 수 있다. 보호가치를 잃는 것은 형사법을 어긴 때다." },
      { id:"business-value-q8", type:"ox", prompt:"업무의 기초가 된 계약이 적법하지 않더라도, 형사법을 어긴 업무가 아니라면 업무방해죄가 성립할 수 있다.", options:["O","X"], correctIndex:0,
        why:"기준은 계약의 적법성이 아니라 형사법 위반이다. 형사법을 어기지 않았다면 보호받을 수 있다." },
      { id:"business-value-q9", type:"ox", prompt:"판례: 의료 자격 없는 자의 의료행위를 방해한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:1,
        why:"자격 없는 의료행위는 형사법을 어긴 업무라 보호가치가 없다. 방해해도 업무방해죄가 아니다." },
      { id:"business-value-q10", type:"ox", prompt:"직무 집행이 정지된 자의 직무는 보호가치가 없어 이를 방해해도 업무방해죄가 성립하지 않는다.", options:["O","X"], correctIndex:0,
        why:"직무 집행이 정지된 사람은 그 일을 해서는 안 되므로, 그 직무에는 보호가치가 없다." },
      { id:"business-value-q11", type:"ox", prompt:"판례: 의료자격 없는 자에게 고용된 의료인의 의료행위를 방해한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0,
        why:"고용한 사람이 무자격이어도 실제로 진료한 의료인은 자격이 있다. 그 의료행위는 보호받는다." },
      { id:"business-value-q12", type:"ox", prompt:"판례: 공유수면 사용 허가는 받지 못했지만 선착장 점유가 허가된 자영업을 방해한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0,
        why:"공유수면 허가가 없어도 선착장 점유는 허가받았다. 이런 자영업은 보호가치가 있다고 본다." }
    ],
    enemies:[
      { key:"business-value-force", name:"공무를 가린 위력", topic:"업무방해죄와 공무방해죄", leader:true, model:"orc_brute", q:["business-value-q0","business-value-q3","business-value-q4","business-value-q5","business-value-k0","business-value-k1"] },
      { key:"business-value-shop", name:"만료된 계약의 가게", topic:"보호받는 업무", model:"goblin", q:["business-value-q1","business-value-q6","business-value-q7","business-value-q8","business-value-q11","business-value-q12"] },
      { key:"business-value-broker", name:"무허가 중개인", topic:"보호가치 없는 업무", model:"puppet_hooded", q:["business-value-q2","business-value-q9","business-value-q10"] }
    ]
  },
  keyQuestions: [
    {id:"business-value-k0",type:"mc",hard:true,prompt:"甲은 대여 계약이 끝난 가게를 계속 운영했고, 乙은 자격 없이 공인중개를 했다. 丙이 두 업무를 모두 방해했다면?",
      options:["甲에 대해서만 업무방해죄가 성립한다","乙에 대해서만 업무방해죄가 성립한다","甲·乙 모두에 대해 성립한다","甲·乙 모두에 대해 성립하지 않는다"],correctIndex:0,
      why:"甲은 계약이 끝났을 뿐이라 보호받는다. 乙은 형사법을 어긴 업무라 보호가치가 없다."},
    {id:"business-value-k1",type:"mc",hard:true,prompt:"甲이 구청 창구에서 고함을 치는 위력으로 공무원의 민원 업무를 막았다. 업무방해죄에 관한 판례의 결론은?",
      options:["위력이 있으므로 성립한다","공무원의 업무는 보호가치가 없어 불성립","공무는 업무방해죄로 다루지 않아 불성립","영리 업무가 아니라서 불성립"],correctIndex:2,
      why:"공무에 가치가 없어서가 아니라, 공무방해로 따로 다루기 때문이다. 위력으로 공무를 막아도 업무방해죄는 아니다."}
  ],
  concepts: [
    { id:"biz-protect", name:"보호가치 있는 업무", q:["q0","q1","q4","q7","q8","q12","k0"], twin:["biz-no-protect"] },
    { id:"biz-no-protect", name:"보호가치 없는 업무", q:["q2","q10","k0"] },
    { id:"biz-medical", name:"무자격 의료와 고용된 의료인", q:["q5","q6","q9","q11"], needs:["biz-protect"] },
    { id:"biz-public", name:"위력으로 막은 공무", q:["q3","k1"], needs:["biz-protect"], twin:["guile-public"] }
  ],
  combat: {names:["위력의 방해","만료된 가게의 항변","무허가 중개의 유혹"],bigName:"업무방해의 큰 소동",atk:"타격",alt:"참격",
    pages:[{name:"위력의 방해",dice:[{type:"타격",min:2,max:5}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."},
      {name:"만료된 가게의 항변",of:"protection-value",dice:[{type:"방어",min:3,max:6},{type:"참격",min:2,max:4}],fx:[{on:"win",give:"prot",n:1,to:"self"}],text:"[합 승리] 다음 막 보호 1."},
      {name:"무허가 중개의 유혹",of:"criminal-law-line",dice:[{type:"관통",min:2,max:5},{type:"회피",min:3,max:5}],fx:[{on:"hit",give:"frag",n:1}],text:"[적중] 다음 막 무방비 1."}],
    big:{name:"업무방해의 큰 소동",of:"public-duty-line",dice:[{type:"참격",min:7,max:11},{type:"관통",min:3,max:6}],fx:[{on:"hit",give:"bleed",n:2}],text:"[적중] 출혈 2."}},
  bodies: { "business-value-force":"human", "business-value-shop":"human", "business-value-broker":"puppet" },
  gifts: [
    { id:"protection-gear", guestId:"business-value", name:"보호가치의 톱니", slot:"손", art:"gear",
      text:"업무로 보호받으려면 보호가치가 있어야 한다.", eff:{ on:"hurt", do:"heal", k:1 } },
    { id:"expired-lease-clasp", guestId:"business-value", name:"만료된 대여 계약의 걸쇠", slot:"목", art:"clasp",
      text:"계약이 적법하지 않아도, 형사법만 어기지 않으면 업무는 보호된다.", eff:{ on:"break", do:"draw", k:1 } },
    { id:"public-duty-badge", guestId:"business-value", name:"공무와 업무의 구분 휘장", slot:"가슴", art:"badge",
      text:"위력으로 공무를 방해해도 업무방해죄는 성립하지 않는다.", eff:{ on:"correct", do:"haste", k:1 } },
  ],
  pages: [
    /* 업무방해죄·신용·입찰(11/30) 책에서 나오는 책장 */
    {id:"protection-value",name:"보호가치",cost:1,emotion:0,dice:[{type:"방어",min:3,max:6}],text:"[사용 시] 다음 막 보호 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"business-value",
      fx:[{on:"use",give:"prot",n:1,to:"self"}],flavor:"업무로 보호받으려면 보호가치가 있어야 한다. 방패는 그 가치만큼 단단하다."},
    {id:"criminal-law-line",name:"형사법의 선",cost:2,emotion:1,dice:[{type:"관통",min:3,max:7}],text:"[적중] 다음 막 무방비 2.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"business-value",
      fx:[{on:"hit",give:"frag",n:2}],flavor:"형사법을 어긴 업무는 보호가치를 잃는다. 선을 넘은 자리는 막아 줄 방패가 없다."},
    {id:"public-duty-line",name:"공무의 경계선",cost:2,emotion:1,dice:[{type:"참격",min:3,max:6}],text:"상대가 출혈 중이면 주사위 +3.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"business-value",
      power:{when:"foeBleed",add:3},flavor:"위력으로 공무를 방해해도 업무방해죄는 아니다. 업무와 공무 사이에는 선이 그어져 있다."},
  ],
  keyPages: [
    {id:"protection-coat",name:"보호가치의 장서복",text:"보호받을 업무만 입는다. 최대 체력 +10.",perk:"hp10",stats:{hp:75,st:30,speed:[3,6]},coat:8,look:{outfit:"Protection",hand:"sword",top:"Knight",cloth:"#7f93aa",body:"#4a5a6a",hide:["hat","cape"],props:[{name:"gear",bone:"back",scale:0.45,pos:[0.3,0.4,-0.2]}]}},
  ],
  imprint: {name:"지킬 만한 일",good:[{dice:"방어",k:[2,3]}],stain:[{dice:"방어",k:[4,5]}],bad:[{dice:"회피",k:[-2,-1]}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"protection-value",w:10},{k:"page",id:"criminal-law-line",w:10},{k:"page",id:"public-duty-line",w:6},{k:"key",id:"protection-coat",w:4}],
});
