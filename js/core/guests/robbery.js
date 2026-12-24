/* 손님 「강도죄·특수강도·인질강도」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"robbery", floorId:"criminal-law", concept:"강도죄·특수강도·인질강도", subject:"형법", weakness:2, archetype:"knight", palette:"rust", accessory:"chain", book:26,
    sourceNote:"형법 · 강도죄·특수강도죄·인질강도죄 (12/11)",
    explanation:"강도죄는 폭행·협박으로 상대의 반항을 억압한 뒤 재물을 탈취해야 합니다. 폭행당한 피해자가 재물을 빼앗긴 줄 몰랐어도 성립하고, 폭행의 목적이 강간이었어도 그 뒤 탈취한 재물에는 강도죄가 성립합니다. 반면 강도의 의사 없이 폭행한 피해자의 물건을 모르는 새 우발적으로 가져가면 강도가 아닙니다(폭행 시점에 취거의 목적이 있었는지가 중요). 일반적인 날치기는 절도지만 강제력 행사가 지나치면 강도라, 저지하는 피해자를 끌고 다녔다면 강도, 저지하다 넘어진 정도면 절도입니다. 제333조의 재산상 이익은 재물 이외의 것을 뜻하고, 사법상 유효한 이득뿐 아니라 외견상 이득을 인정하는 사실관계만 있어도 됩니다. 특수강도는 야간주거침입강도, 흉기 휴대 강도, 2인 이상 합동 강도이고, 흉기·2인 이상 특수강도는 폭행 시 착수합니다. 인질강도죄에는 해방감경이 없습니다.",
    questions:[
      { id:"robbery-q0", type:"ox", prompt:"강도죄는 폭행·협박으로 상대의 반항을 억압한 뒤 재물을 탈취해야 성립한다.", options:["O","X"], correctIndex:0,
        why:"폭행·협박으로 반항을 억압하고, 그 때문에 빼앗아야 한다. 이 순서와 이어짐이 강도의 핵심이다." },
      { id:"robbery-q1", type:"ox", prompt:"판례: 폭행당한 피해자가 재물을 빼앗긴 사실을 알아차리지 못했다면 강도죄는 성립하지 않는다.", options:["O","X"], correctIndex:1,
        why:"반항을 억압하고 빼앗았으면 충분하다. 피해자가 빼앗긴 줄 알았는지는 따지지 않는다.",
        alt:[ { prompt:"판례: 폭행당한 피해자가 재물을 빼앗긴 사실을 알아차리지 못했더라도 강도죄가 성립한다.", correctIndex:0 } ] },
      { id:"robbery-q2", type:"ox", prompt:"판례: 강간할 목적으로 폭행한 뒤 피해자의 재물을 탈취한 경우, 그 재물에 대해 강도죄가 성립한다.", options:["O","X"], correctIndex:0,
        why:"처음 목적이 강간이었어도, 폭행으로 억압된 상태를 이용해 빼앗았다면 강도다." },
      { id:"robbery-q3", type:"ox", prompt:"판례: 강도의 의사 없이 폭행한 뒤, 피해자가 모르는 사이 우발적으로 그 물건을 가져간 경우 강도죄가 성립한다.", options:["O","X"], correctIndex:1,
        why:"폭행할 때 빼앗을 뜻이 없었고 몰래 가져갔다. 폭행이 탈취의 수단이 아니라 강도가 아니다." },
      { id:"robbery-q4", type:"ox", prompt:"판례: 날치기를 하다가 저지하는 피해자를 끌고 다닌 경우 강도죄가 성립한다.", options:["O","X"], correctIndex:0,
        why:"놓지 않는 피해자를 끌고 다닌 것은 반항을 억압하는 폭행이다. 단순한 날치기를 넘어 강도가 된다." },
      { id:"robbery-q5", type:"ox", prompt:"판례: 날치기를 하는 과정에서 저지하던 피해자가 넘어진 경우 강도죄가 성립한다.", options:["O","X"], correctIndex:1,
        why:"낚아채다가 넘어진 정도는 반항을 억압하려는 폭행으로 보지 않는다. 그래서 절도다." },
      { id:"robbery-q6", type:"mc", prompt:"날치기에 관한 설명으로 옳은 것은?", options:["일반적인 날치기도 강도죄다","피해자가 넘어지기만 해도 강도죄가 된다","일반적인 날치기는 절도죄이고, 강제력 행사가 지나치면 강도죄다","날치기는 어떤 경우에도 절도죄다"], correctIndex:2,
        why:"순간적으로 낚아채면 절도, 끌고 다닐 만큼 강제력이 지나치면 강도다." },
      { id:"robbery-q7", type:"ox", prompt:"강도죄의 재산상 이익은 사법상 유효한 이득에 한정된다.", options:["O","X"], correctIndex:1,
        why:"법적으로 유효한지는 따지지 않는다. 겉으로 보아 이득을 얻었다고 볼 사실관계가 있으면 된다.",
        alt:[ { prompt:"사법상 유효하지 않아도 외견상 이득을 얻었다고 인정되는 사실관계가 있으면 강도죄의 재산상 이익이 된다.", correctIndex:0 } ] },
      { id:"robbery-q8", type:"mc", prompt:"제333조 강도죄에서 말하는 ‘재산상 이익’은?", options:["재물을 포함한 모든 재산","재물 이외의 이익","사법상 유효한 이익만","현금으로 바꿀 수 있는 물건"], correctIndex:1,
        why:"제333조는 재물과 재산상 이익을 나란히 적는다. 재산상 이익은 재물을 뺀 나머지 이익이다." },
      { id:"robbery-q9", type:"mc", prompt:"특수강도죄의 유형이 아닌 것은?", options:["야간주거침입강도","흉기 휴대 강도","2인 이상 합동 강도","인질강도"], correctIndex:3,
        why:"특수강도는 야간주거침입, 흉기 휴대, 2인 이상 합동이다. 인질강도는 따로 정해진 죄다." },
      { id:"robbery-q10", type:"ox", prompt:"흉기를 휴대하거나 2인 이상이 합동한 특수강도죄는 폭행을 시작한 때 실행의 착수가 있다.", options:["O","X"], correctIndex:0,
        why:"흉기나 합동은 빼앗는 방법을 무겁게 보는 것이라, 폭행·협박을 시작할 때 착수한다." },
      { id:"robbery-q11", type:"ox", prompt:"인질강도죄에는 인질을 풀어 주면 형을 줄여 주는 해방감경이 있다.", options:["O","X"], correctIndex:1,
        why:"인질강도죄에는 해방감경 규정이 없다. 인질을 풀어 주어도 그 규정으로 형이 줄지 않는다.",
        alt:[ { prompt:"인질강도죄에는 해방감경 규정이 없다.", correctIndex:0 } ] }
    ],
    enemies:[
      { key:"robbery-fist", name:"반항을 누르는 주먹", topic:"강도죄: 반항 억압과 탈취의 목적", leader:true, model:"demon_blue", q:["robbery-q0","robbery-q1","robbery-q2","robbery-q3","robbery-k0","robbery-k1"] },
      { key:"robbery-snatcher", name:"끌고 가는 날치기", topic:"날치기와 재산상 이익", model:"raptor", q:["robbery-q4","robbery-q5","robbery-q6","robbery-q7","robbery-q8"] },
      { key:"robbery-hostage", name:"인질을 쥔 두 그림자", topic:"특수강도·인질강도", model:"skeleton_warrior", q:["robbery-q9","robbery-q10","robbery-q11"] }
    ]
  },
  keyQuestions: [
    {id:"robbery-k0",type:"mc",hard:true,prompt:"다음 중 강도죄가 성립하는 것은?",
      options:["날치기 중 저지하던 피해자가 넘어진 경우","날치기 중 저지하는 피해자를 끌고 다닌 경우","강도의 의사 없이 폭행한 뒤 피해자 모르게 우발적으로 물건을 가져간 경우","현금카드를 갈취해 현금을 인출한 경우"],correctIndex:1,
        why:"끌고 다닌 것은 반항을 억압한 폭행이라 강도다. 넘어진 정도는 절도, 갈취한 카드는 공갈이다."},
    {id:"robbery-k1",type:"mc",hard:true,prompt:"강도죄의 폭행·협박은 어느 정도여야 하나?",
      options:["상대의 반항을 억압할 정도","몸에 닿기만 하면 충분","상해가 생길 정도","겁을 먹고 스스로 내어 줄 정도면 충분"],correctIndex:0,
      why:"반항을 억압할 정도여야 강도다. 겁을 먹고 내어 주게 하는 정도면 공갈이다."}
  ],
  /* 강도죄(2026-12-11): 깔기 → 거두기 — 날치기·주먹이 출혈·허약을 깔고, 큰 일격 「강취」는 출혈 걸린 사서에게 위력 +3 */
  combat: {names:["반항을 누르는 주먹","끌고 가는 날치기","인질을 쥔 손"],bigName:"강취",atk:"타격",alt:"관통",
    pages:[{name:"반항을 누르는 주먹",dice:[{type:"타격",min:3,max:6}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."},
      {name:"끌고 가는 날치기",dice:[{type:"관통",min:2,max:5},{type:"회피",min:3,max:5}],fx:[{on:"hit",give:"bleed",n:2}],text:"[적중] 출혈 2."},
      {name:"인질을 쥔 손",dice:[{type:"방어",min:3,max:6},{type:"타격",min:3,max:6}],fx:[{on:"win",give:"prot",n:1,to:"self"}],text:"[합 승리] 다음 막 보호 1."}],
    big:{name:"강취",dice:[{type:"타격",min:7,max:11},{type:"관통",min:3,max:6}],power:{when:"foeBleed",add:3},text:"[상대 출혈] 위력 +3."}},
  bodies: { "robbery-fist":"human", "robbery-snatcher":"puppet", "robbery-hostage":"puppet" },
  gifts: [
    { id:"dragged-sleeve", guestId:"robbery", name:"끌려간 소매의 매듭", slot:"손", art:"knot",
      text:"넘어지면 날치기, 끌려가면 강도.", eff:{ on:"hurt", do:"str", k:1 } },
    { id:"suppressed-mask", guestId:"robbery", name:"억눌린 숨의 가면", slot:"얼굴", art:"mask",
      text:"빼앗긴 줄 몰라도, 반항이 눌렸다면 강도다.", eff:{ on:"kill", do:"light", k:1 } },
    { id:"hostage-seal", guestId:"robbery", name:"풀려나지 않는 인장", slot:"등", art:"seal",
      text:"인질을 풀어 주어도 인질강도는 가벼워지지 않는다.", eff:{ on:"low", do:"str", k:1 } },
  ],
  pages: [
    /* 강도죄·특수강도·인질강도(12/11) 책에서 나오는 책장 */
    {id:"suppressed-resistance",name:"눌린 반항",cost:1,emotion:0,dice:[{type:"타격",min:3,max:5}],text:"[적중] 다음 막 허약 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"robbery",
      fx:[{on:"hit",give:"feeble",n:1}],flavor:"빼앗긴 줄 몰랐어도, 반항이 눌린 뒤에 사라진 것이라면 강도다."},
    {id:"apparent-gain",name:"외견상의 이득",cost:2,emotion:1,dice:[{type:"관통",min:5,max:8}],text:"[합 승리] 다음 막 빛 +1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"robbery",
      fx:[{on:"win",nextLight:1}],flavor:"법이 인정하지 않는 이득이라도, 얻은 것처럼 보이는 사실이 있으면 충분하다."},
    {id:"hostage-ransom",name:"풀려나지 않는 몸값",cost:2,emotion:2,dice:[{type:"방어",min:3,max:6},{type:"관통",min:3,max:5}],text:"[합 승리] 상대에게 다음 막 무방비 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"robbery",
      fx:[{on:"win",give:"frag",n:1}],flavor:"인질을 풀어 준다고 죄가 가벼워지지는 않는다."},
  ],
  keyPages: [
    {id:"robbery-coat",name:"억눌린 반항의 장서복",text:"폭행의 순간에 무엇을 노렸는지 가려낸다. 흐트러짐 피해 +10%.",perk:"stagger10",stats:{hp:75,st:30,speed:[3,6]},coat:16,look:{hat:"Cap",hand:"axe",top:"Barbarian",cloth:"#a0503a",body:"#5a2e24",hide:["cape"],props:[{name:"chain",bone:"back",scale:0.45,pos:[0.28,0.42,-0.22]}]}},
  ],
  pool: [{k:"page",id:"suppressed-resistance",w:10},{k:"page",id:"apparent-gain",w:10},{k:"page",id:"hostage-ransom",w:6},{k:"key",id:"robbery-coat",w:4}],
});
