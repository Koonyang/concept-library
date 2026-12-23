/* 손님 「강도죄의 대서고」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"robbery-boss", floorId:"criminal-law", concept:"강도죄의 대서고", subject:"형법", weakness:2, archetype:"fixer", palette:"steel", accessory:"gear", book:9,
    boss:{ parts:["robbery","quasi-robbery"], title:"강도죄" },
    sourceNote:"형법 · 강도죄 1~2 총정리 (보스)",
    enemyHpMul:0.8,   /* 홀로 선 적은 무리처럼 쓰러지며 주사위가 줄지 않아 체력을 낮춤 (2026-12-21 시뮬) */
    explanation:"강도죄는 폭행·협박으로 반항을 억압한 뒤 재물을 탈취해야 하고, 피해자가 빼앗긴 줄 몰랐어도, 처음 목적이 강간이었어도 성립합니다. 날치기는 절도지만 저지하는 피해자를 끌고 다닐 만큼 강제력이 지나치면 강도이고, 재산상 이익은 외견상 이득을 인정하는 사실관계만 있으면 됩니다. 특수강도는 야간주거침입·흉기 휴대·2인 이상 합동이고 흉기·합동은 폭행 시 착수하며, 인질강도에는 해방감경이 없습니다. 준강도는 절도에 착수한 사람이 체포 면탈 등을 위해 폭행·협박한 경우로, 기수·미수는 절도를, 흉기는 폭행 시를 기준으로 봅니다. 술값을 면하려 폭행하면 절도가 아니라 준강도도 아닙니다. 공범 1인의 살인은 예견 가능성만 있으면 강도치사, 살의의 공모까지 있으면 강도살인이고, 채무가 소멸하지 않았다면 일반 살인입니다. 강간을 마친 뒤 강도하면 두 죄의 경합이고, 강도강간은 피해자가 달라도 성립합니다. 상습강도는 1.5배 가중이 아니라 별도의 법정형입니다.",
    questions:[
      { id:"robbery-boss-q0", type:"mc", prompt:"강도죄가 성립하는 경우는?", options:["강간할 목적으로 폭행한 뒤 피해자의 재물을 탈취함","강도의 의사 없이 폭행한 뒤, 피해자가 모르는 새 우발적으로 물건을 가져감","폭행·협박 없이 몰래 지갑을 빼냄","날치기를 하다가 저지하던 피해자가 넘어짐"], correctIndex:0 },
      { id:"robbery-boss-q1", type:"ox", prompt:"판례: 폭행당한 피해자가 재물을 빼앗긴 사실을 몰랐다면 강도죄는 성립하지 않는다.", options:["O","X"], correctIndex:1 },
      { id:"robbery-boss-q2", type:"mc", prompt:"강도죄가 되는 날치기는?", options:["피해자가 눈치채지 못한 날치기","저지하던 피해자가 넘어진 날치기","저지하는 피해자를 끌고 다닌 날치기","가방끈만 끊고 달아난 일반적인 날치기"], correctIndex:2 },
      { id:"robbery-boss-q3", type:"short", prompt:"강도죄의 재산상 이익은 사법상 유효하지 않아도 (    ) 이득을 얻었다고 인정되는 사실관계만 있으면 된다.", answer:"외견상", accept:["외견상의","겉보기"] },
      { id:"robbery-boss-q4", type:"ox", prompt:"흉기를 휴대하거나 2인 이상이 합동한 특수강도죄는 폭행을 시작한 때 실행의 착수가 있다.", options:["O","X"], correctIndex:0 },
      { id:"robbery-boss-q5", type:"mc", prompt:"특수강도죄의 유형이 아닌 것은?", options:["야간주거침입강도","준강도","흉기 휴대 강도","2인 이상 합동 강도"], correctIndex:1 },
      { id:"robbery-boss-q6", type:"ox", prompt:"인질강도죄는 인질을 풀어 주어도 해방감경으로 형이 줄지 않는다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"인질강도죄는 인질을 풀어 주면 해방감경으로 형이 준다.", correctIndex:1 } ] },
      { id:"robbery-boss-q7", type:"short", prompt:"준강도죄의 기수와 미수는 (    )의 기수·미수를 기준으로 판단한다.", answer:"절도", accept:["절도죄"] },
      { id:"robbery-boss-q8", type:"ox", prompt:"준강도에서 흉기를 지녔는지는 폭행·협박할 때를 기준으로 판단한다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"준강도에서 흉기를 지녔는지는 절도에 착수할 때를 기준으로 판단한다.", correctIndex:1 } ] },
      { id:"robbery-boss-q9", type:"ox", prompt:"판례: 붙잡힌 뒤라도 신병 확보가 불확실한 틈에 체포자를 폭행했다면 준강도가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"robbery-boss-q10", type:"ox", prompt:"판례: 술값을 면하려 도주하다 주인을 다치게 한 경우 준강도상해가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"robbery-boss-q11", type:"mc", prompt:"강도 공범 중 1인이 살인했고, 다른 공범에게는 살인의 예견 가능성만 있었다. 다른 공범의 죄책은?", options:["강도살인","살인죄와 절도죄","강도치사","죄책 없음"], correctIndex:2 },
      { id:"robbery-boss-q12", type:"ox", prompt:"판례: 강도 직후 자신을 연행하려던 경찰관을 살해한 경우 강도살인죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"robbery-boss-q13", type:"mc", prompt:"빚을 면하려고 채권자를 살해했지만 채무가 실제로 소멸하지 않았다. 성립하는 죄는?", options:["강도살인죄","일반 살인죄","강도치사죄","준강도죄"], correctIndex:1 },
      { id:"robbery-boss-q14", type:"ox", prompt:"강간을 마친 뒤에 강도하면 강도강간죄가 아니라 강간죄와 강도죄의 경합범이다.", options:["O","X"], correctIndex:0 },
      { id:"robbery-boss-q15", type:"ox", prompt:"판례: 강도의 피해자와 강간의 피해자가 서로 다르면 강도강간죄는 성립하지 않는다.", options:["O","X"], correctIndex:1 },
      { id:"robbery-boss-q16", type:"ox", prompt:"상습강도는 상습절도처럼 형을 1.5배까지 가중한다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"상습강도는 1.5배 가중이 아니라 따로 정해진 법정형으로 처벌한다.", correctIndex:0 } ] },
      { id:"robbery-boss-q17", type:"mc", prompt:"다음 중 옳은 것은?", options:["준강도의 주체는 절도에 착수하지 않은 사람도 된다","준강도의 기수·미수는 폭행·협박을 기준으로 한다","체포를 뿌리치며 방어하다 충돌로 상해가 생기면 준강도상해다","살해한 뒤 한참 지나 새로 생긴 범의로 재물을 가져가면 살인죄와 절도죄다"], correctIndex:3 }
    ],
    enemies:[
      { key:"robbery-boss-hand", name:"반항을 꺾는 붉은 손", topic:"강도·특수강도·준강도·강도살인치사·강도강간", leader:true, solo:3, model:"alien_big",
        q:["robbery-boss-q0","robbery-boss-q1","robbery-boss-q2","robbery-boss-q3","robbery-boss-q4","robbery-boss-q5","robbery-boss-q6","robbery-boss-q7","robbery-boss-q8","robbery-boss-q9","robbery-boss-q10","robbery-boss-q11","robbery-boss-q12","robbery-boss-q13","robbery-boss-q14","robbery-boss-q15","robbery-boss-q16","robbery-boss-q17","robbery-boss-k0","robbery-boss-k1"] }
    ]
  },
  keyQuestions: [
    {id:"robbery-boss-k0",type:"mc",hard:true,prompt:"죄책을 바르게 이은 것은?",options:["강간을 마친 뒤 재물을 빼앗음 — 강도강간죄","절도에 착수한 뒤 체포를 면하려 폭행함 — 준강도죄","술값을 면하려 도주하며 주인을 다치게 함 — 준강도상해죄","공범 1인의 살인을 다른 공범은 예견할 수만 있었음 — 강도살인죄"],correctIndex:1},
    {id:"robbery-boss-k1",type:"short",hard:true,prompt:"강도 공범 중 1인이 살인했고 다른 공범과 살의의 공모까지 있었다면, 다른 공범도 (    )죄다.",answer:"강도살인",accept:["강도 살인","강도살인죄"]}
  ],
  combat: {names:["반항을 꺾는 붉은 손","흉기를 든 밤손님","면탈 끝의 해골"],bigName:"피로 치른 강취",atk:"타격",alt:"참격",
    pages:[{name:"억누르는 손아귀",dice:[{type:"타격",min:2,max:5}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."},
      {name:"밤의 칼날",dice:[{type:"참격",min:2,max:5},{type:"회피",min:3,max:5}],fx:[{on:"hit",give:"bleed",n:1}],text:"[적중] 출혈 1."},
      {name:"면탈의 일격",dice:[{type:"방어",min:3,max:6},{type:"타격",min:2,max:5}],fx:[{on:"win",give:"str",n:1,to:"self"}],text:"[합 승리] 다음 막 힘 1."}],
    big:{name:"피로 치른 강취",dice:[{type:"타격",min:7,max:11},{type:"참격",min:3,max:6}],fx:[{on:"hit",give:"bleed",n:2}],text:"[적중] 출혈 2."}},
  bodies: { "robbery-boss-hand":"human" },
  pages: [
    /* 아공간(2026-12-20 큐 양, MB.GARDEN): 강도치상 — 폭행으로 생긴 상처는 의도하지 않은 결과까지 번져 묻는다 */
    {id:"night-entry-robbery",name:"야간주거침입강도",cost:2,emotion:2,dice:[{type:"관통",min:3,max:5},{type:"타격",min:2,max:5}],fx:[{on:"win",give:"bleed",n:2}],text:"[합 승리] 출혈 2.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"robbery-boss",flavor:"문을 넘는 그 밤부터 이미 강도였다."},
    {id:"armed-night",name:"흉기를 든 밤",cost:2,emotion:2,dice:[{type:"참격",min:3,max:5},{type:"참격",min:2,max:5}],fx:[{on:"hit",give:"bleed",n:1}],power:{when:"foeBleed",add:1},text:"[적중] 출혈 1. [상대 출혈] 위력 +1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"robbery-boss",flavor:"칼을 쥔 것은 휘두른 그 순간부터였다."},
    {id:"foreseeable-death",name:"예견할 수 있었던 죽음",cost:1,emotion:0,dice:[{type:"관통",min:3,max:5}],fx:[{on:"hit",give:"bleed",n:1}],text:"[적중] 출혈 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"robbery-boss",flavor:"공모하지 않았어도, 알 수는 있었다."},
    {id:"blood-garden",name:"핏빛 정원",boundary:true,cost:1,emotion:1,dice:[{type:"참격",min:2,max:5}],text:"[경계] 덱에서 뽑지 않고 1막에 손패로 들어온다. [사용 시] 핏빛 정원을 연다(접대당 한 번). 열린 동안 맞으면 출혈 1, 출혈을 거는 책장이면 2 더. 막 끝 적마다 출혈 1을 바치고, 하나라도 못 바치면 닫히며 바친 출혈이 적 전원에게 터진다.",rarity:"L",floorId:"criminal-law",subject:"형법",sourceGuest:"robbery-boss",
      fx:[{on:"use",place:"garden"}],flavor:"강도의 폭행이 남긴 상처는, 바라지 않은 결과까지 강도치상으로 묻는다. 한번 핀 상처는 저절로 지지 않는다."},
  ],
  pool: [{k:"page",id:"blood-garden",w:4},{k:"page",id:"night-entry-robbery",w:10},{k:"page",id:"armed-night",w:10},{k:"page",id:"foreseeable-death",w:8}],
});
