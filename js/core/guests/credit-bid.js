/* 손님 「신용훼손·장애업무방해·입찰방해」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"credit-bid", floorId:"criminal-law", concept:"신용훼손·장애업무방해·입찰방해", subject:"형법", weakness:2, archetype:"mage", palette:"violet", accessory:"chain", book:52,
    sourceNote:"형법 · 신용훼손, 컴퓨터 등 장애업무방해, 경매·입찰방해 (11/30)",
    explanation:"신용훼손죄의 ‘신용’은 지불 의사와 지불 능력에 한정되고 상품의 품질·가격과는 무관하며, 소문이 사실이라면 성립하지 않습니다. 컴퓨터 등 장애업무방해죄는 컴퓨터에 입력하는 방법으로 방해해야 하며, 컴퓨터 장애는 실제로 발생해야 하지만 그로 인한 업무방해는 위험으로 충분합니다. 경매·입찰방해죄는 입찰의 공정에 영향을 준 담합이어야 성립하고, 담합이 있어도 공정에 영향이 없으면 성립하지 않으며, 미수범은 처벌하지 않습니다.",
    questions:[
      { id:"credit-bid-q0", type:"mc", prompt:"신용훼손죄에서 말하는 ‘신용’에 해당하는 것은?", options:["퀵서비스의 신속성과 친절","지불 의사와 지불 능력","상품의 품질","상품의 가격"], correctIndex:1,
        why:"신용은 돈을 갚을 의사와 능력만 뜻한다. 상품의 품질, 가격, 친절은 신용이 아니다." },
      { id:"credit-bid-q1", type:"ox", prompt:"판례: ‘연체이자 대납’이라는 소문을 퍼뜨린 경우 신용훼손죄가 성립한다.", options:["O","X"], correctIndex:0,
        why:"‘연체이자 대납’은 돈을 갚을 능력이 없다는 소문이라 지불 능력, 곧 신용을 해친다." },
      { id:"credit-bid-q2", type:"ox", prompt:"판례: ‘집도 없는 과부’라는 소문이 사실이라면 신용훼손죄가 성립한다.", options:["O","X"], correctIndex:1,
        why:"신용훼손죄는 허위 소문이어야 한다. 소문이 사실이라면 성립하지 않는다." },
      { id:"credit-bid-q3", type:"ox", prompt:"판례: 공용 PC에 비밀번호를 걸거나 변경한 경우 컴퓨터 등 장애업무방해죄가 성립한다.", options:["O","X"], correctIndex:0,
        why:"비밀번호를 걸거나 바꾸는 것은 컴퓨터에 입력해 실제로 못 쓰게 만드는 행위라 성립한다." },
      { id:"credit-bid-q4", type:"ox", prompt:"판례: 비밀번호를 알려 주지 않은 경우(비밀번호 미고지) 컴퓨터 등 장애업무방해죄가 성립한다.", options:["O","X"], correctIndex:1,
        why:"비밀번호를 말해 주지 않은 것은 컴퓨터에 무언가를 입력한 행위가 아니어서 성립하지 않는다." },
      { id:"credit-bid-q5", type:"ox", prompt:"판례: 이용자의 동의로 설치된 프로그램이 그 컴퓨터에서 광고를 삽입하거나 이미 삽입된 광고를 대체한 경우 컴퓨터 등 장애업무방해죄가 성립한다.", options:["O","X"], correctIndex:1,
        why:"이용자의 동의로 설치되어 그 컴퓨터에서만 광고가 바뀌었다. 판례는 이 죄로 보지 않았다." },
      { id:"credit-bid-q6", type:"ox", prompt:"판례: 일부 담합이 입찰의 공정에 영향을 주었다면 경매·입찰방해죄가 성립한다.", options:["O","X"], correctIndex:0,
        why:"일부만 담합했어도 입찰의 공정에 영향을 주었다면 성립한다. 기준은 공정에 준 영향이다." },
      { id:"credit-bid-q7", type:"ox", prompt:"판례: 일부 담합을 했지만 입찰의 공정에 영향이 없는 경우에도 경매·입찰방해죄가 성립한다.", options:["O","X"], correctIndex:1,
        why:"담합이 있었다는 것만으로는 부족하다. 입찰의 공정에 영향이 없으면 성립하지 않는다." },
      { id:"credit-bid-q8", type:"ox", prompt:"판례: 담합을 했고 경쟁에도 영향이 있었다면 실이득이 없어도 경매·입찰방해죄가 성립한다.", options:["O","X"], correctIndex:0,
        why:"이득을 보았는지는 상관없다. 담합이 경쟁에 영향을 주었다면 성립한다." },
      { id:"credit-bid-q9", type:"ox", prompt:"판례: 경매·입찰이 아닌 추첨을 방해한 경우 경매·입찰방해죄가 성립한다(업무방해죄는 별론으로 한다).", options:["O","X"], correctIndex:1,
        why:"추첨은 경쟁해서 정하는 경매·입찰이 아니다. 따라서 이 죄가 아니라 업무방해죄를 따질 문제다." },
      { id:"credit-bid-q10", type:"ox", prompt:"판례: 입찰이 존재하는 것처럼 증빙을 위조한 경우(입찰 미존재) 경매·입찰방해죄가 성립한다.", options:["O","X"], correctIndex:1,
        why:"입찰 자체가 없었다면 방해할 입찰도 없다. 증빙만 꾸민 것으로는 성립하지 않는다." },
      { id:"credit-bid-q11", type:"ox", prompt:"경매·입찰방해죄는 미수범을 처벌하지 않는다.", options:["O","X"], correctIndex:0,
        why:"경매·입찰방해죄에는 미수범 처벌 규정이 없다." },
      { id:"credit-bid-q12", type:"mc", prompt:"판례상 경매·입찰방해죄가 성립하지 않는다고 볼 수 있는 단서는?", options:["입찰에서 자유로운 경쟁이 이뤄졌다는 언급","부당한 영향이 있었다는 언급만 있는 경우","담합과 경쟁 영향이 있었으나 실이득이 없었다는 언급","일부 담합이 있었다는 언급"], correctIndex:0,
        why:"자유로운 경쟁이 있었다면 공정이 깨지지 않은 것이다. 실이득이 없어도, 일부만 담합해도 성립할 수 있다." }
    ],
    enemies:[
      { key:"credit-bid-server", name:"멈춰 선 서버", topic:"컴퓨터 등 장애업무방해죄", leader:true, model:"server", q:["credit-bid-q3","credit-bid-q4","credit-bid-q5","credit-bid-k0","credit-bid-k1"] },
      { key:"credit-bid-rumor", name:"지불 능력의 소문꾼", topic:"신용훼손죄", model:"blob_bird", q:["credit-bid-q0","credit-bid-q1","credit-bid-q2"] },
      { key:"credit-bid-colluder", name:"담합한 입찰자", topic:"경매·입찰방해죄", model:"demon", q:["credit-bid-q6","credit-bid-q7","credit-bid-q8","credit-bid-q9","credit-bid-q10","credit-bid-q11","credit-bid-q12"] }
    ]
  },
  keyQuestions: [
    {id:"credit-bid-k0",type:"mc",hard:true,prompt:"甲이 허위 트래픽을 보내 검색 순위 시스템에 장애를 일으켰지만 순위는 바뀌지 않았다. 甲의 죄책은?",
      options:["순위가 그대로라 불성립","컴퓨터 등 장애업무방해죄 성립","신용훼손죄 성립","경매·입찰방해죄 성립"],correctIndex:1,
      why:"컴퓨터 장애는 실제로 일어났다. 업무방해는 위험이 생긴 것으로 충분해, 순위가 바뀌지 않아도 성립한다."},
    {id:"credit-bid-k1",type:"mc",hard:true,prompt:"업체 셋이 낙찰자를 미리 정하고 입찰해 경쟁이 사라졌다. 그런데 셋 다 실제로 얻은 이득은 없었다. 결론은?",
      options:["실이득이 없어 불성립","미수범으로 처벌","컴퓨터 등 장애업무방해죄 성립","경매·입찰방해죄 성립"],correctIndex:3,
      why:"지키는 것은 입찰의 공정이다. 담합이 경쟁에 영향을 주었다면 이득이 없어도 성립한다. 미수 처벌 규정은 없다."}
  ],
  concepts: [
    { id:"credit-harm", name:"신용훼손의 신용과 허위", q:["q0","q1","q2"], twin:["defame-false"] },
    { id:"computer-biz", name:"컴퓨터 등 장애업무방해", q:["q3","q4","q5","k0"] },
    { id:"bid-collusion", name:"담합과 입찰의 공정", q:["q6","q7","q8","q12","k1"] },
    { id:"bid-limits", name:"입찰방해가 아닌 경우와 미수", q:["q9","q10","q11"], needs:["bid-collusion"] }
  ],
  combat: {names:["지불 능력의 소문","비밀번호의 잠금","담합한 입찰표"],bigName:"공정을 해친 낙찰",atk:"관통",alt:"타격",
    pages:[{name:"지불 능력의 소문",of:"payment-ability",dice:[{type:"관통",min:2,max:5}],fx:[{on:"hit",give:"frag",n:1}],text:"[적중] 다음 막 무방비 1."},
      {name:"빼돌린 비밀번호",of:"password-lock",dice:[{type:"방어",min:3,max:6},{type:"관통",min:2,max:4}],fx:[{on:"use",give:"bind",n:1}],text:"[사용 시] 다음 막 속박 1."},
      {name:"담합한 입찰표",of:"bid-collusion",dice:[{type:"타격",min:2,max:4},{type:"타격",min:2,max:4}],fx:[{on:"use",give:"haste",n:1,to:"self"}],text:"[사용 시] 다음 막 신속 1."}],
    big:{name:"공정을 해친 낙찰",of:"bid-collusion",dice:[{type:"타격",min:6,max:10},{type:"타격",min:3,max:6}],fx:[{on:"hit",give:"bind",n:1}],text:"[적중] 다음 막 속박 1."}},
  bodies: { "credit-bid-server":"machine", "credit-bid-rumor":"puppet", "credit-bid-colluder":"human" },
  gifts: [
    { id:"payment-abacus", guestId:"credit-bid", name:"지불 능력의 주판", slot:"손", art:"abacus",
      text:"신용은 지불 의사와 지불 능력에 한정된다.", eff:{ on:"win", do:"light", k:1 } },
    { id:"adware-lens", guestId:"credit-bid", name:"애드웨어의 렌즈", slot:"눈", art:"lens",
      text:"동의로 설치된 프로그램이 광고를 바꿔도 장애업무방해죄는 아니다.", eff:{ on:"hit", do:"bind", k:1, to:"foe" } },
    { id:"bid-fairness-scale", guestId:"credit-bid", name:"입찰 공정의 저울", slot:"등", art:"scale",
      text:"담합이 있어도 입찰의 공정에 영향이 없으면 성립하지 않는다.", eff:{ on:"low", do:"calm", k:2 } },
  ],
  pages: [
    {id:"payment-ability",name:"지불 능력",cost:1,emotion:0,dice:[{type:"관통",min:3,max:6}],text:"[적중] 다음 막 무방비 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"credit-bid",
      fx:[{on:"hit",give:"frag",n:1}],flavor:"신용이란 지불 의사와 지불 능력뿐. 품질도 가격도 그 자리에 끼지 못한다."},
    {id:"password-lock",name:"비밀번호의 잠금",cost:2,emotion:1,dice:[{type:"방어",min:3,max:6},{type:"관통",min:2,max:4}],text:"[합 승리] 다음 막 속박 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"credit-bid",
      fx:[{on:"win",give:"bind",n:1}],flavor:"비밀번호를 걸고 바꾸는 순간 공용 PC는 잠긴다. 알려 주지 않는 것과는 다른 일이다."},
    {id:"bid-collusion",name:"담합의 그물",cost:2,emotion:2,dice:[{type:"타격",min:3,max:6},{type:"타격",min:2,max:4}],text:"[사용 시] 다음 막 신속 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"credit-bid",
      fx:[{on:"use",give:"haste",n:1,to:"self"}],flavor:"전원이든 일부든, 입찰의 공정에 닿아야 담합은 죄가 된다."},
  ],
  keyPages: [
    {id:"bid-coat",name:"공정한 입찰의 장서복",text:"공정을 해치지 않으면 죄가 되지 않는다. 접대 시작 빛 +1.",perk:"light",stats:{hp:75,st:30,speed:[3,6]},coat:9,look:{outfit:"Bid",hat:"Top",hand:"wand",top:"Mage",cloth:"#8a6ab8",body:"#5a4a7a",hide:["cape"],props:[{name:"chain",bone:"back",scale:0.45,pos:[0.3,0.4,-0.2]}]}},
  ],
  imprint: {name:"갚을 뜻과 힘",good:[{on:"scene",n:[3,2],do:"light",k:1}],stain:[{on:"scene",n:1,do:"light",k:1},{on:"scene",n:3,do:"light",k:[0,1]}],bad:[{on:"scene",n:1,do:"hurt",k:[2,1]}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"payment-ability",w:10},{k:"page",id:"password-lock",w:10},{k:"page",id:"bid-collusion",w:6},{k:"key",id:"bid-coat",w:4}],
});
