/* 손님 「야간주거침입절도·특수절도·상습절도」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"aggravated-theft", floorId:"criminal-law", concept:"야간주거침입절도·특수절도·상습절도", subject:"형법", weakness:2, archetype:"fixer", palette:"violet", accessory:"lantern", book:21,
    sourceNote:"형법 · 야간주거침입절도죄·특수절도죄·상습절도 (12/11)",
    explanation:"야간은 일몰 후 일출 전이고, 야간주거침입절도죄는 야간에 절취의 의사로 주거에 침입해야 합니다. 주간에 침입해 훔치면 주거침입죄와 절도죄의 경합범, 주간에 손괴하고 침입해 훔치면 손괴·주거침입·절도의 경합범입니다. 주간에 침입해 야간에 훔쳐 달아난 경우와 가스 배관을 타고 올라가다 적발된 경우는 야간주거침입절도가 아니고, 알루미늄 새시로 된 담배 점포(건조물)에 침입한 경우는 해당합니다. 특수절도는 손괴 후 야간주거침입절도, 흉기 휴대 절도, 합동 절도 세 가지입니다. 공범이 가까운 곳에서 대기했다면 합동이 인정되지만, 창문과 방충망을 창틀에서 분리한 것은 손괴가 아니고, 드라이버 사용은 흉기 휴대가 아닙니다(위험한 물건과 흉기는 별개). 상습절도는 형을 1.5배까지 가중하고, 상습절도를 위한 주거침입은 상습절도죄와 실체적 경합입니다.",
    enemyHpMul:0.85,   /* 합동 기믹이 무거워 적 체력을 조금 낮춤 (2026-12-11 시뮬) */
    gimmick:{ joint:{ add:1 } },   /* 합동(2026-12-11): 적 둘 이상이 같은 사서를 노리면 그 적들 주사위 +1, 그 막 문제를 맞히면 풀림 */
    questions:[
      { id:"aggravated-theft-q0", type:"mc", prompt:"야간주거침입절도죄에서 ‘야간’의 뜻은?", options:["오후 9시부터 오전 6시까지","일몰 후 일출 전","자정부터 일출 전까지","사람들이 잠든 시간"], correctIndex:1,
        why:"야간은 시계가 아니라 해가 기준이다. 해가 진 뒤부터 뜨기 전까지다." },
      { id:"aggravated-theft-q1", type:"ox", prompt:"야간주거침입절도죄가 되려면 야간에 절취의 의사로 주거에 침입해야 한다.", options:["O","X"], correctIndex:0,
        why:"훔칠 뜻이 침입할 때 이미 있어야 한다. 들어간 뒤에 마음먹었다면 이 죄가 아니다.",
        alt:[ { prompt:"야간주거침입절도죄는 침입할 때 절취의 의사가 없었더라도, 야간에 들어가 훔치기만 하면 성립한다.", correctIndex:1 } ] },
      { id:"aggravated-theft-q2", type:"ox", prompt:"판례: 주간에 남의 집에 침입한 뒤 야간이 되어 재물을 훔쳐 달아난 경우 야간주거침입절도죄가 성립한다.", options:["O","X"], correctIndex:1,
        why:"침입이 야간이어야 한다. 낮에 들어갔다면 훔친 때가 밤이어도 이 죄가 아니다." },
      { id:"aggravated-theft-q3", type:"mc", prompt:"주간에 남의 집에 침입해 물건을 훔친 경우 성립하는 죄는?", options:["야간주거침입절도죄","특수절도죄","주거침입죄와 절도죄의 경합범","절도죄만"], correctIndex:2,
        why:"주간에는 묶어서 처벌하는 죄가 없어 저지른 죄를 각각 센다. 문을 부수었다면 손괴죄도 더한다.",
        alt:[ { prompt:"주간에 남의 집 문을 부수고 침입해 물건을 훔친 경우 성립하는 죄는?", options:["손괴 후 야간주거침입절도(특수절도)","손괴죄·주거침입죄·절도죄의 경합범","야간주거침입절도죄","주거침입죄와 절도죄의 경합범"], correctIndex:1 } ] },
      { id:"aggravated-theft-q4", type:"ox", prompt:"주간에 문을 부수고 들어가 훔친 경우에도 손괴 후 침입이므로 특수절도죄가 된다.", options:["O","X"], correctIndex:1,
        why:"손괴 후 침입으로 특수절도가 되는 것은 야간뿐이다. 주간이면 손괴·주거침입·절도의 경합범이다." },
      { id:"aggravated-theft-q5", type:"ox", prompt:"판례: 야간에 알루미늄 새시로 된 담배 점포에 침입해 물건을 훔친 경우 야간주거침입절도죄가 성립한다.", options:["O","X"], correctIndex:0,
        why:"담배 점포도 건조물로 인정되었다. 야간에 건조물에 침입해 훔쳤으니 이 죄가 된다." },
      { id:"aggravated-theft-q6", type:"ox", prompt:"판례: 야간에 훔치러 가스 배관을 타고 올라가던 중 적발된 경우 야간주거침입절도죄의 실행의 착수가 인정된다.", options:["O","X"], correctIndex:1,
        why:"배관을 타고 오르는 것은 아직 침입의 시작으로 보지 않는다. 문고리를 돌리거나 창문을 열면 착수다." },
      { id:"aggravated-theft-q7", type:"mc", prompt:"특수절도죄의 유형이 아닌 것은?", options:["손괴 후 야간주거침입절도","흉기 휴대 절도","합동 절도","상습 절도"], correctIndex:3,
        why:"특수절도는 손괴 후 야간침입, 흉기 휴대, 합동 세 가지다. 상습절도는 따로 가중하는 죄다." },
      { id:"aggravated-theft-q8", type:"ox", prompt:"판례: 공범이 범행 장소 가까운 곳에서 대기한 경우 합동절도(특수절도)가 인정된다.", options:["O","X"], correctIndex:0,
        why:"함께 들어가지 않아도 가까이서 대기했다면 현장에서 협력한 것이라 합동이 인정된다." },
      { id:"aggravated-theft-q9", type:"ox", prompt:"판례: 야간에 창문과 방충망을 창틀에서 분리하고 들어가 훔친 경우 손괴 후 야간주거침입절도(특수절도)가 성립한다.", options:["O","X"], correctIndex:1,
        why:"떼어 내기만 하고 망가뜨리지 않았으니 손괴가 아니다. 그래서 손괴 후 침입의 특수절도가 되지 않는다.",
        alt:[ { prompt:"판례: 창문과 방충망을 창틀에서 분리한 것만으로는 손괴에 해당하지 않는다.", correctIndex:0 } ] },
      { id:"aggravated-theft-q10", type:"ox", prompt:"판례: 드라이버를 사용해 물건을 훔친 경우 흉기 휴대 절도(특수절도)가 성립한다.", options:["O","X"], correctIndex:1,
        why:"드라이버는 흉기로 보지 않는다. 특수절도는 ‘위험한 물건’이 아니라 ‘흉기’를 휴대해야 한다." },
      { id:"aggravated-theft-q11", type:"mc", prompt:"드라이버를 들고 훔친 것이 ‘흉기 휴대’ 특수절도가 되지 않는 이유는?", options:["야간에 침입하지 않아서","공범이 대기하지 않아서","위험한 물건과 흉기는 별개라서","드라이버로 문을 부수지 않아서"], correctIndex:2,
        why:"흉기와 위험한 물건은 다른 말이다. 특수절도 조문에는 흉기만 있어 드라이버로는 부족하다." },
      { id:"aggravated-theft-q12", type:"ox", prompt:"상습절도는 형을 1.5배까지 가중한다.", options:["O","X"], correctIndex:0,
        why:"상습절도의 가중은 1.5배까지다. 따로 무거운 법정형을 둔 상습강도와 구별한다.",
        alt:[ { prompt:"상습절도는 형을 2배까지 가중한다.", correctIndex:1 } ] },
      { id:"aggravated-theft-q13", type:"ox", prompt:"상습절도를 저지르려고 주거에 침입했다면 주거침입은 상습절도죄에 흡수되어 따로 처벌하지 않는다.", options:["O","X"], correctIndex:1,
        why:"상습절도죄에는 주거침입이 들어 있지 않다. 그래서 흡수되지 않고 실체적 경합으로 따로 처벌한다.",
        alt:[ { prompt:"상습절도를 위한 주거침입은 상습절도죄와 실체적 경합이다.", correctIndex:0 } ] },
      { id:"aggravated-theft-q14", type:"mc", prompt:"상습절도에 관한 설명으로 옳은 것은?", options:["특수절도의 한 유형이다","형을 2배까지 가중한다","상습절도를 위한 주거침입도 따로 처벌한다","주거침입은 상습절도에 흡수된다"], correctIndex:2,
        why:"주거침입은 상습절도에 흡수되지 않아 따로 처벌한다. 가중은 1.5배까지고 특수절도의 유형도 아니다." },
      { id:"aggravated-theft-q15", type:"short", prompt:"상습절도를 저지르려고 주거에 침입했다면, 주거침입죄와 상습절도죄는 (    ) 관계다.", answer:"실체적 경합", accept:["실체적경합","실체적 경합범","경합범"],
        term:"용어", why:"침입과 절도는 서로 다른 행위라 죄가 여러 개다. 흡수되지 않고 실체적 경합이 된다." }
    ],
    enemies:[
      { key:"aggravated-theft-intruder", name:"해 진 뒤의 침입자", topic:"야간주거침입절도", leader:true, model:"cat", q:["aggravated-theft-q0","aggravated-theft-q1","aggravated-theft-q2","aggravated-theft-q3","aggravated-theft-q4","aggravated-theft-q5","aggravated-theft-q6","aggravated-theft-k0","aggravated-theft-q15","aggravated-theft-k1"] },
      { key:"aggravated-theft-lookout", name:"망을 보는 공범", topic:"특수절도: 손괴·흉기·합동", model:"puppet_rogue", q:["aggravated-theft-q7","aggravated-theft-q8","aggravated-theft-q9","aggravated-theft-q10","aggravated-theft-q11"] },
      { key:"aggravated-theft-habit", name:"버릇이 된 손", topic:"상습절도", model:"zombie_grunt", q:["aggravated-theft-q12","aggravated-theft-q13","aggravated-theft-q14"] }
    ]
  },
  keyQuestions: [
    {id:"aggravated-theft-k0",type:"mc",hard:true,prompt:"甲은 훔치려고 낮에 남의 집에 들어가 숨어 있다가 밤이 되자 노트북을 들고 나왔다. 甲의 죄책은?",
      options:["야간주거침입절도죄","특수절도죄","절도죄만","주거침입죄와 절도죄의 경합범"],correctIndex:3,
      why:"훔친 때가 아니라 침입한 때가 야간이어야 한다. 낮에 들어갔으니 주거침입과 절도를 각각 센다."},
    {id:"aggravated-theft-k1",type:"mc",hard:true,prompt:"밤에 乙이 집 앞에서 대기하는 사이, 甲이 방충망을 창틀에서 떼어 내고 들어가 훔쳤다. 특수절도가 되는 이유는?",
      options:["방충망을 떼어 낸 것이 손괴라서","가까이 대기한 乙과 합동한 절도라서","밤에 침입한 절도는 모두 특수절도라서","甲이 흉기를 휴대한 것이라서"],correctIndex:1,
      why:"방충망은 떼어 냈을 뿐이라 손괴가 아니다. 가까이서 대기한 乙이 있어 합동절도로 특수절도가 된다."}
  ],
  concepts: [
    { id:"night-theft", name:"야간주거침입절도의 요건", q:["q0","q1","q5"], needs:["intrusion-place"], twin:["day-break-in"] },
    { id:"day-break-in", name:"낮에 침입한 절도", q:["q2","q3","q4","k0"], needs:["intrusion-peace"] },
    { id:"theft-start-night", q:["q6"] },
    { id:"special-theft", name:"특수절도의 유형", q:["q7"], needs:["intent"] },
    { id:"theft-joint", name:"합동절도", q:["q8","k1"], needs:["special-theft"] },
    { id:"theft-break", name:"손괴 후 침입", q:["q9","q4","k1"], needs:["special-theft"] },
    { id:"theft-weapon", name:"흉기와 위험한 물건", q:["q10","q11"], needs:["special-theft"] },
    { id:"habitual-theft", name:"상습절도", q:["q12","q13","q14","q15"], twin:["habitual-robbery"] }
  ],
  combat: {names:["해 진 뒤의 문고리","망보는 눈길","버릇이 된 손놀림"],bigName:"합동의 밤",atk:"참격",alt:"관통",
    pages:[{name:"해 진 뒤의 문고리",of:"after-sunset",dice:[{type:"관통",min:2,max:5}],fx:[{on:"use",give:"haste",n:1,to:"self"}],text:"[사용 시] 다음 막 신속 1."},
      {name:"망보는 눈길",of:"waiting-accomplice",dice:[{type:"참격",min:2,max:4},{type:"관통",min:2,max:4}],fx:[{on:"hit",give:"frag",n:1}],text:"[적중] 다음 막 무방비 1."},
      {name:"버릇이 된 손놀림",dice:[{type:"방어",min:3,max:6},{type:"참격",min:2,max:5}]}],
    big:{name:"합동의 밤",of:"same-time-same-place",dice:[{type:"참격",min:7,max:11},{type:"타격",min:3,max:6}]}},
  bodies: { "aggravated-theft-intruder":"human", "aggravated-theft-lookout":"puppet", "aggravated-theft-habit":"puppet" },
  gifts: [
    { id:"sunset-lantern", guestId:"aggravated-theft", name:"일몰과 일출의 등불", slot:"손", art:"lantern",
      text:"해가 진 뒤부터 뜨기 전까지, 들어설 때 이미 훔칠 마음이어야 한다.", eff:{ on:"combo", n:3, do:"draw", k:1 } },
    { id:"screen-clasp", guestId:"aggravated-theft", name:"떼어 낸 방충망의 걸쇠", slot:"가슴", art:"clasp",
      text:"떼어 낸 것은 부순 것이 아니다.", eff:{ on:"break", do:"str", k:1 } },
    { id:"habit-stamp", guestId:"aggravated-theft", name:"상습의 낙인", slot:"목", art:"stamp",
      text:"1.5배까지 무거워지고, 주거침입은 따로 센다.", eff:{ on:"hit", do:"bleed", k:1, to:"foe" } },
  ],
  pages: [
    /* 야간주거침입절도·특수절도·상습절도(12/11) 책에서 나오는 책장 */
    {id:"after-sunset",name:"일몰 후, 일출 전",cost:1,emotion:0,dice:[{type:"관통",min:3,max:5}],text:"[사용 시] 다음 막 신속 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"aggravated-theft",
      fx:[{on:"use",give:"haste",n:1,to:"self"}],flavor:"해가 지고 나서 들어섰는가. 그때 이미 훔칠 마음이었는가. 둘 다여야 밤의 죄가 된다."},
    {id:"detached-screen",name:"떼어 낸 방충망",cost:1,emotion:0,dice:[{type:"회피",min:3,max:6}],text:"[합 승리] 다음 막 보호 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"aggravated-theft",
      fx:[{on:"win",give:"prot",n:1,to:"self"}],flavor:"창틀에서 떼어 냈을 뿐, 부순 것은 아니다."},
    {id:"waiting-accomplice",name:"가까이서 기다린 공범",cost:2,emotion:2,dice:[{type:"참격",min:3,max:5},{type:"관통",min:2,max:5}],text:"[적중] 다음 막 무방비 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"aggravated-theft",
      fx:[{on:"hit",give:"frag",n:1}],flavor:"손을 대지 않았어도 곁에서 기다렸다면, 함께 훔친 것이다."},
    {id:"same-time-same-place",name:"같은 때, 같은 곳",cost:2,emotion:2,dice:[{type:"참격",min:2,max:4},{type:"타격",min:3,max:5}],text:"[적중] 다음 순서 동료가 같은 적을 치면, 마지막 주사위의 절반이 그 책장 끝에 붙는다.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"aggravated-theft",
      fx:[{on:"hit",relay:true}],flavor:"둘이 짠 것만으로는 모자라다. 같은 때 같은 곳에서 손을 맞춰야 합동이다."},
  ],
  keyPages: [
    {id:"sunset-coat",name:"일몰의 장서복",text:"해가 진 뒤의 문턱을 가려낸다. 감정 단계 1로 시작.",perk:"emotion",stats:{hp:75,st:30,speed:[3,6]},coat:15,look:{hat:"Night",hand:"lantern",top:"Rogue",cloth:"#5a4a8a",body:"#2e2a4a",hide:["cape"],show:["Rogue_Cape"],props:[{name:"lantern",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  ],
  imprint: {name:"일몰 뒤",good:[{dice:"공격",when:"even",k:[1,2]}],stain:[{dice:"공격",when:"even",k:[2,3]}],bad:[{dice:"공격",when:"odd",k:[-3,-2]}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"after-sunset",w:10},{k:"page",id:"detached-screen",w:10},{k:"page",id:"waiting-accomplice",w:6},{k:"page",id:"same-time-same-place",w:6},{k:"key",id:"sunset-coat",w:4}],
});
