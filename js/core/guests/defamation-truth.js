/* 손님 「명예훼손과 제310조」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"defamation-truth", floorId:"criminal-law", concept:"명예훼손과 제310조", subject:"형법", weakness:2, archetype:"puppet", palette:"verdant", accessory:"lantern", book:6,
    sourceNote:"형법 · 명예에 관한 죄 (11/18)",
    explanation:"명예훼손죄(형법 제307조 제1항)의 '사실'은 진실한 사실만 뜻하지 않습니다. 허위라도 행위자가 진실이라고 알고 적시했다면 사실 적시 명예훼손으로 보고, 허위라는 인식은 엄격한 증명의 대상입니다. 판례는 '동성애자'라는 허위 적시와 기소유예·단순 징계 같은 아주 가벼운 처벌 전력 적시는 명예훼손으로 보았지만(O), '돌싱'(과거 혼인 전력) 적시는 명예훼손으로 보지 않았습니다(X). 제310조에 따라 진실성과 공익성이 있으면 위법성이 조각되는데, 입증 책임은 피고인에게 있고 자유로운 증명으로 족합니다(★). 이 조항은 군형법 제64조 제3항(상관 명예훼손)에도 유추적용됩니다(★). 진실이라는 증명이 없어도 진실이라고 믿은 데 상당한 이유가 있으면 위법성이 없고(책임 조각이 아님), 중요한 부분이 사실이면 세부에 약간의 오류가 있어도 허위로 보지 않습니다. 공공의 이익에는 사회 전반뿐 아니라 특정 사회집단의 이익도 들어갑니다.",
    questions:[
      { id:"defamation-truth-q0", type:"ox", prompt:"명예훼손죄(형법 제307조 제1항)에서 말하는 '사실'은 진실한 사실만을 뜻한다.", options:["O","X"], correctIndex:1,
        why:"제307조 제1항의 ‘사실’에는 허위도 들어갈 수 있다. 허위인 줄 모르고 진실로 알았다면 제1항으로 본다." },
      { id:"defamation-truth-q1", type:"mc", prompt:"허위 사실을 적시했지만 행위자는 그것이 진실이라고 알고 있었다. 어떻게 보는가?", options:["허위 사실 적시 명예훼손(제307조 제2항)","사실 적시 명예훼손(제307조 제1항)","고의가 없으므로 언제나 무죄","모욕죄"], correctIndex:1,
        why:"제2항은 허위라는 것을 알아야 한다. 진실로 알았으니 제1항의 사실 적시 명예훼손이 된다." },
      { id:"defamation-truth-q2", type:"mc", prompt:"적시한 사실이 허위이고 행위자가 그 허위를 알았다는 점은 어떻게 증명해야 하는가?", options:["자유로운 증명으로 족하다","엄격한 증명이 필요하다","피고인의 소명으로 족하다","증명할 필요가 없다"], correctIndex:1,
        why:"허위와 그 인식은 죄를 무겁게 하는 내용이라 엄격한 증명이 필요하다. 자유로운 증명은 제310조 쪽이다." },
      { id:"defamation-truth-q3", type:"ox", prompt:"판례: 사실이 아닌데 다른 사람을 '동성애자'라고 적시하면 명예훼손이 성립한다.", options:["O","X"], correctIndex:0,
        why:"사실이 아닌데 ‘동성애자’라고 적시하면 판례는 명예훼손을 인정했다. 성립하지 않은 ‘돌싱’과 구별한다." },
      { id:"defamation-truth-q4", type:"mc", prompt:"판례: 확정된 형이 아닌 기소유예·단순 징계 처분처럼 아주 가벼운 처벌 전력을 적시했다면?", options:["확정된 사실이 아니므로 명예훼손이 아니다","명예훼손이 성립한다","형이 확정된 경우에만 성립한다","가벼운 전력이므로 언제나 무죄다"], correctIndex:1,
        why:"기소유예나 단순 징계처럼 가벼운 전력도 적시하면 명예훼손이 된다. 형이 확정될 필요는 없다." },
      { id:"defamation-truth-q5", type:"ox", prompt:"판례: 어떤 사람을 '돌싱'(과거 혼인 전력이 있음)이라고 적시한 것만으로 명예훼손이 성립한다.", options:["O","X"], correctIndex:1,
        why:"판례는 ‘돌싱’, 곧 과거 혼인 전력을 적시한 것만으로는 명예훼손으로 보지 않았다." },
      { id:"defamation-truth-q6", type:"mc", prompt:"형법 제310조에 따라 위법성이 조각되려면 갖춰야 하는 것은?", options:["진실성과 공익성","진실성과 공연성","공익성과 피해자의 승낙","허위성과 공익성"], correctIndex:0,
        why:"제310조는 진실한 사실이고 공공의 이익을 위한 것이어야 한다. 공연성은 명예훼손의 성립 요건이다." },
      { id:"defamation-truth-q7", type:"mc", prompt:"제310조의 진실성·공익성은 누가 입증해야 하는가?", options:["검사","피해자","피고인","법원"], correctIndex:2,
        why:"제310조로 빠져나가려는 쪽이 피고인이라 피고인이 입증한다. 대신 자유로운 증명이면 된다." },
      { id:"defamation-truth-q8", type:"ox", prompt:"형법 제310조는 군형법 제64조 제3항(상관 명예훼손)에도 유추적용된다.", options:["O","X"], correctIndex:0,
        why:"제310조는 상관 명예훼손에도 유추적용된다. 피고인에게 유리한 유추라 허용된다." },
      { id:"defamation-truth-q9", type:"mc", prompt:"진실이라는 증명은 없지만 진실이라고 믿은 데 상당한 이유가 있었다. 판례의 결론은?", options:["책임이 조각된다","형을 감경할 뿐 처벌한다","위법성이 없다(위법성 조각)","구성요건에 해당하지 않는다"], correctIndex:2,
        why:"진실이라고 믿을 상당한 이유가 있으면 위법성이 없다고 본다. 책임이 조각되는 것이 아니다." },
      { id:"defamation-truth-q10", type:"ox", prompt:"적시한 사실의 중요한 부분이 사실과 맞으면, 세부에 약간의 거짓이나 오류가 있어도 허위로 보지 않는다.", options:["O","X"], correctIndex:0,
        why:"중요한 부분이 사실이면 전체를 진실로 본다. 세부가 조금 틀리거나 과장되어도 허위가 되지 않는다." },
      { id:"defamation-truth-q11", type:"ox", prompt:"제310조의 '공공의 이익'에는 사회 전반의 이익만 해당하고, 특정 사회집단의 이익은 해당하지 않는다.", options:["O","X"], correctIndex:1,
        why:"공공의 이익은 사회 전체뿐 아니라 특정 사회집단의 이익까지 포함한다." },
      { id:"defamation-truth-q12", type:"short", prompt:"형법 제310조가 상관 명예훼손(제64조 제3항)에 유추적용되는 법률의 이름은?", answer:"군형법", accept:["군 형법","군형법 제64조 제3항","군형법64조3항","군형법 제64조"],
        term:"법률명", why:"상관 명예훼손은 군형법 제64조 제3항이다. 여기에도 제310조가 유추적용된다." }
    ],
    enemies:[
      { key:"defamation-advocate", name:"제310조의 변론인", topic:"310조 입증·증명", leader:true, q:["defamation-truth-q6","defamation-truth-q7","defamation-truth-q8","defamation-truth-k0","defamation-truth-q12","defamation-truth-k1"] },
      { key:"defamation-rumormonger", name:"허위의 소문꾼", topic:"허위 인식·사실 적시 판례", q:["defamation-truth-q0","defamation-truth-q1","defamation-truth-q2","defamation-truth-q3","defamation-truth-q4","defamation-truth-q5","defamation-truth-q10"] },
      { key:"defamation-accuser", name:"공익을 내건 고발자", topic:"상당한 이유·공익 범주", q:["defamation-truth-q9","defamation-truth-q11"] }
    ]
  },
  keyQuestions: [
    {id:"defamation-truth-k0",type:"mc",hard:true,prompt:"甲은 임원의 비리를 사내 게시판에 알리고, 진실이며 직원 모두를 위한 글이라고 주장한다. 옳은 설명은?",
      options:["검사가 진실이 아님을 증명해야만 처벌된다","甲이 자유로운 증명으로 입증하면 위법성이 조각된다","甲이 엄격한 증명으로 입증해야 한다","한 회사의 이익은 공공의 이익이 될 수 없다"],correctIndex:1,
      why:"제310조의 진실성·공익성은 피고인이 자유로운 증명으로 입증한다. 특정 집단의 이익도 공공의 이익에 든다."},
    {id:"defamation-truth-k1",type:"mc",hard:true,prompt:"병사 甲이 공익을 위해 상관의 비리를 사실대로 알렸다가 상관 명예훼손으로 기소됐다. 옳은 설명은?",
      options:["제310조를 유추적용해 위법성이 조각될 수 있다","군형법에는 제310조를 적용할 여지가 없다","위법하지만 책임이 조각된다","진실한 사실이라 구성요건에 해당하지 않는다"],correctIndex:0,
      why:"제310조는 군형법 제64조 제3항에도 유추적용된다. 진실한 사실도 구성요건에는 들고, 위법성에서 빠진다."}
  ],
  concepts: [
    { id:"defame-false", name:"허위 인식과 사실 적시", q:["q0","q1","q2","q10"] },
    { id:"defame-fact", name:"명예를 떨어뜨리는 사실", q:["q3","q4","q5"], twin:["insult-vs-defame"] },
    { id:"art310", name:"제310조의 요건과 입증", q:["q6","q7","k0"], needs:["defame-false"], twin:["art310-belief"] },
    { id:"art310-military", name:"상관 명예훼손과 유추적용", q:["q8","q12","k1"], needs:["art310"] },
    { id:"art310-belief", name:"진실이라 믿은 상당한 이유", q:["q9"], needs:["art310"] },
    { id:"art310-public", name:"공공의 이익의 범위", q:["q11","k0"], needs:["art310"] }
  ],
  combat: {names:["허위의 소문","가벼운 전력 들추기","진실이라 우기기"],bigName:"입증 책임 떠넘기기",atk:"타격",alt:"참격",
    pages:[{name:"허위의 소문",dice:[{type:"타격",min:3,max:6}]},
      {name:"가벼운 전력 들추기",of:"public-interest",dice:[{type:"참격",min:2,max:4},{type:"타격",min:2,max:4}]},
      {name:"진실이라 우기기",of:"reasonable-belief",dice:[{type:"방어",min:4,max:7},{type:"타격",min:3,max:6}]}],
    big:{name:"입증 책임 떠넘기기",of:"defendant-burden",dice:[{type:"관통",min:7,max:11},{type:"방어",min:3,max:6}]}},
  bodies: { "defamation-advocate":"human", "defamation-rumormonger":"puppet", "defamation-accuser":"human" },
  gifts: [
    { id:"truth-public-scale", guestId:"defamation-truth", name:"진실과 공익의 저울", slot:"머리", art:"scale",
      text:"진실성과 공익성, 두 접시가 함께 차야 위법성이 조각된다.", eff:{ on:"key", do:"calm", k:2 } },
    { id:"defendant-proof-scroll", guestId:"defamation-truth", name:"피고인의 입증 두루마리", slot:"등", art:"scroll",
      text:"제310조의 입증은 피고인의 몫. 다만 자유로운 증명으로.", eff:{ on:"wrong", do:"draw", k:1 } },
    { id:"military-64-gavel", guestId:"defamation-truth", name:"군형법 제64조의 판결봉", slot:"목", art:"gavel",
      text:"제310조는 군형법 제64조 제3항에도 유추적용된다.", eff:{ on:"kill", do:"heal", k:2 } },
  ],
  pages: [
    {id:"reasonable-belief",name:"상당한 이유",cost:1,emotion:0,dice:[{type:"방어",min:4,max:8}],text:"진실이라 믿을 만했던 이유로 받아낸다.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"defamation-truth",
      flavor:"진실의 증명이 없어도, 진실이라 믿은 데 상당한 이유가 있었다면 위법성이 없다. 책임이 아니라 위법성이다."},
    {id:"public-interest",name:"공공의 이익",cost:2,emotion:1,dice:[{type:"참격",min:5,max:8}],text:"사회 전반과 그 안의 한 집단을 위해 벤다.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"defamation-truth",
      flavor:"공공의 이익은 사회 전반만이 아니다. 특정 사회집단의 이익도 공익이다."},
    {id:"defendant-burden",name:"피고인의 입증",cost:2,emotion:2,dice:[{type:"관통",min:4,max:6},{type:"방어",min:3,max:5}],text:"진실과 공익을 스스로 증명하며 꿰뚫는다.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"defamation-truth",
      flavor:"제310조, 진실성과 공익성의 입증은 피고인이 진다. 엄격한 증명이 아니라 자유로운 증명으로."},
  ],
  keyPages: [
    {id:"truth-robe",name:"진실과 공익의 법복",text:"진실을 비추는 등불을 든다. 접대 시작 빛 +1.",perk:"light",stats:{hp:75,st:30,speed:[3,6]},coat:6,look:{outfit:"Truth",hand:"wand",top:"Barbarian",cloth:"#9a52c8",body:"#6a3a8a",hide:["hat","cape"],show:["Rogue_Cape"],props:[{name:"lantern",bone:"hand.l",scale:0.5},{name:"scroll",bone:"back",scale:0.4,pos:[0.3,0.4,-0.2]}]}},
  ],
  imprint: {name:"진실과 공익",good:[{dice:"공격",when:"focus",k:1},{dice:"공격",when:"focus",k:[0,1],only:"max"}],stain:[{dice:"공격",when:"focus",k:2},{dice:"공격",when:"focus",k:[0,1],only:"max"}],bad:[{dice:"공격",when:"lone",k:[-2,-1]}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"reasonable-belief",w:10},{k:"page",id:"public-interest",w:10},{k:"page",id:"defendant-burden",w:6},{k:"key",id:"classical-robe",w:4},{k:"key",id:"truth-robe",w:4}],
});
