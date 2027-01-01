/* 손님 「준강도·강도살인치사·강도강간」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"quasi-robbery", floorId:"criminal-law", concept:"준강도·강도살인치사·강도강간", subject:"형법", weakness:2, archetype:"beast", palette:"crimson", accessory:"cage", book:54,
    sourceNote:"형법 · 강도살인·치사·강도강간·상습강도·준강도 (12/16)",
    explanation:"준강도는 절도범이 재물을 탈취한 뒤 탈환 항거·체포 면탈 등의 목적으로 폭행·협박한 경우로, 주체는 적어도 절도에 착수한 사람이어야 합니다. 기수·미수는 절도를 기준으로, 흉기 소지는 폭행 시를 기준으로 판정합니다. 붙잡혔어도 신병 확보가 불확실한 상태에서 체포자를 폭행하면 준강도이고, 술값을 면하려 도주하며 상해한 경우는 재산상 이익이라 절도가 되지 않으니 준강도도 아닙니다. 공범 중 1인이 살인하면 예견 가능성만 있으면 강도치사, 살의의 공모까지 있으면 강도살인입니다. 강간을 마친 뒤 강도하면 강도강간이 아니라 강간과 강도의 경합이고, 상습강도는 1.5배 가중이 아니라 무기 또는 10년 이상의 별도형입니다.",
    gimmick:{ flee:{ key:"quasi-robbery-cornered", at:0.5, add:1 } },   /* 체포 면탈(2026-12-16): 우두머리 체력 절반 아래면 주사위 +1, 그 막 문제를 맞히면 신병 확보로 풀림 */
    questions:[
      { id:"quasi-robbery-q0", type:"ox", prompt:"준강도죄는 폭행·협박이 재물을 탈취한 이후에 이루어진 경우다.", options:["O","X"], correctIndex:0,
        why:"강도는 폭행하고 빼앗고, 준강도는 빼앗고 폭행한다. 순서가 반대다.",
        alt:[ { prompt:"준강도죄는 재물을 탈취하기 전에 폭행·협박으로 반항을 억압한 경우다.", correctIndex:1 } ] },
      { id:"quasi-robbery-q1", type:"ox", prompt:"판례: 체포하려는 사람을 반격으로 뿌리치며 방어하던 중 충돌로 상해가 생긴 경우 준강도상해가 성립한다.", options:["O","X"], correctIndex:1,
        why:"붙잡으려는 사람을 뿌리치다 부딪친 정도는 공격하는 폭행으로 보지 않아 준강도상해가 아니다." },
      { id:"quasi-robbery-q2", type:"ox", prompt:"판례: 2인 이상이 절도하던 중 1인이 체포를 면하려 폭행했고 다른 1인이 이를 예견할 수 있었다면, 다른 1인도 강도상해의 죄책을 면할 수 없다.", options:["O","X"], correctIndex:0,
        why:"함께 훔친 사람의 폭행을 예견할 수 있었다면, 직접 때리지 않았어도 그 결과에 책임진다." },
      { id:"quasi-robbery-q3", type:"ox", prompt:"판례: 일단 붙잡힌 뒤라도 신병 확보가 불확실한 상태에서 체포자를 폭행했다면 준강도가 성립한다.", options:["O","X"], correctIndex:0,
        why:"신병 확보가 불확실하면 아직 체포가 끝나지 않은 것이다. 이때 폭행하면 체포를 면하려는 준강도다.",
        alt:[ { prompt:"판례: 일단 붙잡힌 뒤에 체포자를 폭행했다면, 신병 확보가 불확실했더라도 준강도는 성립하지 않는다.", correctIndex:1 } ] },
      { id:"quasi-robbery-q4", type:"ox", prompt:"판례: 술값 지급을 면하려고 도주하면서 주인에게 상해를 입힌 경우 준강도가 성립한다.", options:["O","X"], correctIndex:1,
        why:"술값을 면한 것은 재산상 이익이라 절도가 아니다. 절도범이 아니면 준강도도 될 수 없다." },
      { id:"quasi-robbery-q5", type:"mc", prompt:"술값을 면하려고 도주하며 주인을 폭행해도 준강도가 되지 않는 이유는?", options:["폭행이 탈취보다 먼저라서","면한 술값은 재산상 이익이라 절도가 아니어서","흉기를 들지 않아서","체포를 면할 목적이 있어서"], correctIndex:1,
        why:"준강도는 먼저 절도범이어야 한다. 술값을 면한 것은 재물이 아니라 재산상 이익이라 절도가 아니다." },
      { id:"quasi-robbery-q6", type:"short", prompt:"준강도죄는 탈환 항거·체포 면탈 등의 목적이 있어야 하는 (    )이다.", answer:"목적범", accept:["목적 범"],
        term:"용어", why:"‘~할 목적으로’가 있어야 성립하는 죄가 목적범이다. 준강도는 탈환 항거나 체포 면탈 등의 목적이 필요하다." },
      { id:"quasi-robbery-q7", type:"mc", prompt:"강도 공범 중 1인이 살인한 경우, 다른 공범에게 살인의 예견 가능성만 있었다면 다른 공범의 죄책은?", options:["강도살인","강도치사","살인죄와 절도죄","죄책 없음"], correctIndex:1,
        why:"죽일 줄 예견할 수만 있었다면 강도치사, 함께 죽이기로 살의까지 공모했다면 강도살인이다.",
        alt:[ { prompt:"강도 공범 중 1인이 살인한 경우, 다른 공범과 살의의 공모까지 있었다면 다른 공범의 죄책은?", options:["강도살인","강도치사","살인죄와 절도죄","죄책 없음"], correctIndex:0 } ] },
      { id:"quasi-robbery-q8", type:"ox", prompt:"판례: 강도 직후 자신을 연행하려던 경찰관을 살해한 경우 강도살인죄가 성립한다.", options:["O","X"], correctIndex:0,
        why:"강도 직후 연행을 피하려는 살해는 강도와 이어진 기회에 일어난 것이라 강도살인이다." },
      { id:"quasi-robbery-q9", type:"ox", prompt:"판례: 재물을 빼앗을 의사 없이 살해한 뒤, 상당한 시간이 지나 새로 생긴 별도의 범의로 재물을 가져간 경우 강도살인죄가 성립한다.", options:["O","X"], correctIndex:1,
        why:"죽인 뒤 한참 지나 새로 마음먹었다면 살해와 탈취가 이어지지 않는다. 살인죄와 절도죄로 나뉜다.",
        alt:[ { prompt:"판례: 재물을 빼앗을 의사 없이 살해한 뒤, 상당한 시간이 지나 새로 생긴 별도의 범의로 재물을 가져간 경우 살인죄와 절도죄가 성립한다.", correctIndex:0 } ] },
      { id:"quasi-robbery-q10", type:"mc", prompt:"채무자가 채무를 면할 목적으로 채권자를 살해했으나 채무가 실제로 소멸하지 않은 경우 성립하는 죄는?", options:["강도살인죄","강도치사죄","일반 살인죄","준강도죄"], correctIndex:2,
        why:"채무가 실제로 없어져야 재산상 이익을 얻은 강도살인이다. 그대로 남았다면 일반 살인이다.",
        alt:[ { prompt:"채무자가 채무를 면할 목적으로 채권자를 살해해 채무가 실제로 소멸한 경우 성립하는 죄는?", options:["강도살인죄","강도치사죄","일반 살인죄","준강도죄"], correctIndex:0 } ] },
      { id:"quasi-robbery-q11", type:"mc", prompt:"강도강간죄가 성립하지 않는 경우는?", options:["강도의 실행에 착수한 자가 도중에 강간한 경우","강간하던 도중에 강도한 경우","강간을 마친 이후에 강도한 경우","한 사람에게 강도하고 다른 사람을 강간한 경우"], correctIndex:2,
        why:"강간이 끝난 뒤의 강도는 강간죄와 강도죄의 경합이다. 강간하는 도중이었다면 강도강간이 된다." },
      { id:"quasi-robbery-q12", type:"ox", prompt:"판례: A에게 강도하고 B를 강간한 경우처럼 피해자가 서로 달라도 강도강간죄가 성립한다.", options:["O","X"], correctIndex:0,
        why:"강도의 기회에 강간하면 된다. 강도의 피해자와 강간의 피해자가 같을 필요는 없다.",
        alt:[ { prompt:"판례: 강도의 피해자와 강간의 피해자가 서로 다르면 강도강간죄는 성립하지 않는다.", correctIndex:1 } ] },
      { id:"quasi-robbery-q13", type:"ox", prompt:"상습강도는 상습절도처럼 형을 1.5배까지 가중한다.", options:["O","X"], correctIndex:1,
        why:"상습강도에는 무기 또는 10년 이상이라는 형이 따로 있다. 1.5배 가중은 상습절도 쪽이다.",
        alt:[ { prompt:"상습강도는 1.5배 가중이 아니라 무기 또는 10년 이상의 징역이라는 별도의 법정형으로 처벌한다.", correctIndex:0 } ] },
      { id:"quasi-robbery-q14", type:"mc", prompt:"상습범의 법정형이 1.5배 가중이 아니라 따로 정해진 범죄끼리 묶은 것은?", options:["강도·도박·장물","강도·절도·사기","절도·도박·횡령","강도·사기·장물"], correctIndex:0,
        why:"상습범의 형이 따로 정해진 것은 강도·도박·장물이다. 절도와 사기 등은 1.5배까지 가중한다." }
    ],
    enemies:[
      { key:"quasi-robbery-cornered", name:"붙잡히자 휘두르는 손", topic:"준강도: 주체·체포 면탈·재산상 이익", leader:true, model:"triceratops", q:["quasi-robbery-q0","quasi-robbery-q1","quasi-robbery-q2","quasi-robbery-q3","quasi-robbery-q4","quasi-robbery-q5","quasi-robbery-q6","quasi-robbery-k0","quasi-robbery-k1"] },
      { key:"quasi-robbery-killer", name:"면탈을 꾀한 살의", topic:"강도살인·치사", model:"skeleton_grunt", q:["quasi-robbery-q7","quasi-robbery-q8","quasi-robbery-q9","quasi-robbery-q10"] },
      { key:"quasi-robbery-chance", name:"강도의 기회를 엿보는 그림자", topic:"강도강간·상습강도", model:"bat", q:["quasi-robbery-q11","quasi-robbery-q12","quasi-robbery-q13","quasi-robbery-q14"] }
    ]
  },
  keyQuestions: [
    {id:"quasi-robbery-k0",type:"mc",hard:true,prompt:"甲은 빈손으로 들어가 노트북을 훔쳤다. 붙잡힐 것 같자 그 집의 흉기를 집어 주인을 위협하고 달아났다. 甲의 죄책은?",
      options:["흉기를 휴대한 준강도의 기수","흉기를 휴대한 준강도의 미수","흉기 없는 준강도의 기수","절도죄와 협박죄"],correctIndex:0,
      why:"노트북을 훔쳤으니 기수다. 흉기는 훔칠 때가 아니라 폭행·협박할 때 지녔는지로 판단한다."},
    {id:"quasi-robbery-k1",type:"mc",hard:true,prompt:"甲은 훔칠 물건을 찾다가 들켰다. 아무것도 챙기지 못한 채 체포를 면하려고 주인을 때리고 달아났다. 甲의 죄책은?",
      options:["준강도의 기수","절도미수죄만","준강도의 미수","강도죄의 기수"],correctIndex:2,
      why:"물색했으니 절도에 착수해 준강도의 주체가 된다. 기수는 절도가 기준인데 훔치지 못했으니 미수다."}
  ],
  /* 준강도·강도살인치사·강도강간(2026-12-16): 체포 면탈 — 우두머리가 체력 절반 아래면 주사위 +1(정답이면 신병 확보로 풀림), 적 책장은 마비·힘·속박 */
  concepts: [
    { id:"quasi-robbery", name:"준강도의 성립", q:["q0","q1","q3","q6"], needs:["robbery-force"], twin:["robbery-force"] },
    { id:"quasi-stage", name:"준강도의 기수·미수와 흉기", q:["k0","k1"], needs:["quasi-robbery","theft-done"] },
    { id:"quasi-debt", name:"술값 면탈과 준강도", q:["q4","q5"], needs:["quasi-robbery","robbery-profit"] },
    { id:"robbery-complicity", name:"강도 공범의 책임", q:["q2","q7"], needs:["robbery-murder"] },
    { id:"robbery-murder", name:"강도살인의 성립", q:["q8","q9"], needs:["robbery-force"] },
    { id:"debt-murder", name:"빚을 면하려는 살인", q:["q10"], needs:["robbery-murder","robbery-profit"] },
    { id:"robbery-rape", name:"강도강간", q:["q11","q12"], needs:["robbery-force"], twin:["robbery-intent"] },
    { id:"habitual-robbery", name:"상습강도의 가중", q:["q13","q14"], needs:["habitual-theft"] }
  ],
  combat: {names:["붙잡히자 휘두르는 손","면탈을 꾀한 살의","강도의 기회"],bigName:"체포 면탈",atk:"타격",alt:"참격",
    pages:[{name:"붙잡히자 휘두르는 손",of:"theft-time-assault-time",dice:[{type:"참격",min:2,max:4},{type:"타격",min:2,max:5}],fx:[{on:"hit",give:"para",n:1}],text:"[적중] 다음 막 마비 1."},
      {name:"면탈을 꾀한 살의",of:"secured-custody",dice:[{type:"참격",min:2,max:5},{type:"방어",min:3,max:5}],fx:[{on:"win",give:"str",n:1,to:"self"}],text:"[합 승리] 다음 막 힘 1."},
      {name:"강도의 기회",of:"after-theft-began",dice:[{type:"관통",min:2,max:5},{type:"회피",min:3,max:5}],fx:[{on:"use",give:"bind",n:1}],text:"[사용 시] 다음 막 속박 1."}],
    big:{name:"체포 면탈",of:"secured-custody",dice:[{type:"타격",min:7,max:11},{type:"방어",min:3,max:6}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."}},
  bodies: { "quasi-robbery-cornered":"human", "quasi-robbery-killer":"puppet", "quasi-robbery-chance":"puppet" },
  gifts: [
    { id:"custody-cuff", guestId:"quasi-robbery", name:"확보되지 않은 수갑", slot:"손", art:"ring",
      text:"붙잡혔어도 신병이 불확실하면, 그 폭행은 준강도다.", eff:{ on:"break", do:"calm", k:1 } },
    { id:"two-moments-lens", guestId:"quasi-robbery", name:"두 시각의 렌즈", slot:"눈", art:"lens",
      text:"기수는 절도시에, 흉기는 폭행시에 본다.", eff:{ on:"key", do:"str", k:1 } },
    { id:"separate-sentence-tag", guestId:"quasi-robbery", name:"강도장의 꼬리표", slot:"목", art:"stamp",
      text:"강도·도박·장물의 상습은 따로 형을 정한다.", eff:{ on:"lose", do:"prot", k:1 } },
  ],
  pages: [
    /* 준강도·강도살인치사·강도강간(12/16) 책에서 나오는 책장 */
    {id:"after-theft-began",name:"절도의 착수 이후",cost:1,emotion:0,dice:[{type:"관통",min:3,max:6}],text:"[적중] 다음 막 속박 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"quasi-robbery",
      fx:[{on:"hit",give:"bind",n:1}],flavor:"훔치기 시작하지도 않은 손에는 준강도라는 이름이 붙지 않는다."},
    {id:"secured-custody",name:"신병 확보",cost:1,emotion:0,dice:[{type:"방어",min:4,max:7}],text:"[합 승리] 다음 막 힘 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"quasi-robbery",
      fx:[{on:"win",give:"str",n:1,to:"self"}],flavor:"붙잡은 것만으로는 부족하다. 놓치지 않을 때까지 쥐어야 한다."},
    {id:"theft-time-assault-time",name:"절도시와 폭행시",cost:2,emotion:2,dice:[{type:"참격",min:3,max:5},{type:"타격",min:2,max:4}],text:"[적중] 다음 막 마비 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"quasi-robbery",
      fx:[{on:"hit",give:"para",n:1}],flavor:"기수는 훔친 순간에, 흉기는 휘두른 순간에 묻는다."},
  ],
  keyPages: [
    {id:"custody-coat",name:"신병 확보의 장서복",text:"붙잡은 뒤의 폭행이 무엇이 되는지 가려낸다. 매 턴 빛 회복 +1.",perk:"recover",stats:{hp:75,st:30,speed:[3,6]},coat:17,look:{hat:"Watch",hand:"sword",top:"Knight",cloth:"#7a2a3a",body:"#3a2228",hide:["cape"],props:[{name:"cage",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  ],
  imprint: {name:"붙잡히지 않으려",good:[{on:"hurt",do:"prot",k:[3,4]}],stain:[{on:"hurt",do:"prot",k:[5,6]}],bad:[{on:"hurt",do:"jolt",k:[3,2]}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"after-theft-began",w:10},{k:"page",id:"secured-custody",w:10},{k:"page",id:"theft-time-assault-time",w:6},{k:"key",id:"custody-coat",w:4}],
});
