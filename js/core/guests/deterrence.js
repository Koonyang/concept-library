/* 손님 「한계 억제」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"deterrence", floorId:"crime", concept:"한계 억제", subject:"범죄학의 기초", weakness:2, archetype:"scholar", palette:"rust", accessory:"chain", book:5,
    sourceNote:"범죄학의 기초 2강 · 고전주의 학파 (11/12)",
    explanation:"한계 억제는 범죄의 무게에 비례해 처벌해야 범죄자가 더 큰 범죄로 나아가지 않는다는 생각입니다(예: 폭행에서 살인으로). 억제 연구에서는 형벌을 엄하게 하는 것보다 잡힐 확률, 곧 확실성을 높이는 것이 일관되게 더 효과적이었습니다. 생활반응 같은 과학수사의 발달은 검거 가능성을 높여 억제에 기여할 수 있고, CSI 효과는 토론 주제입니다.",
    questions:[
      { id:"deterrence-q0", type:"mc", prompt:"한계 억제의 내용으로 알맞은 것은?", options:["범죄의 무게에 비례해 처벌해 더 큰 범죄로 나아가지 않게 한다","모든 범죄를 같은 형벌로 처벌한다","가벼운 범죄일수록 더 무겁게 처벌한다","형벌을 비밀로 한다"], correctIndex:0,
        why:"벌이 죄의 무게에 비례하면, 이미 죄를 지은 사람도 더 큰 죄로 넘어가면 손해라서 멈출 이유가 생긴다." },
      { id:"deterrence-q1", type:"mc", prompt:"한계 억제가 막으려는 상황의 예로 알맞은 것은?", options:["폭행을 저지른 사람이 살인으로 나아가는 것","신분에 따라 처벌이 달라지는 것","법이 없는데 처벌받는 것","감시자가 한 명뿐인 것"], correctIndex:0,
        why:"한계 억제는 이미 폭행한 사람이 살인까지 나아가지 않게 막는 것이다. 더 큰 죄에 더 큰 벌이 있어야 한다." },
      { id:"deterrence-q2", type:"mc", prompt:"억제 연구가 일관되게 보여 준 것은?", options:["잡힐 확률(확실성)을 높이는 것이 형벌을 엄하게 하는 것보다 효과적이다","형벌을 엄하게 하는 것이 가장 효과적이다","확실성과 엄격성의 효과는 같다","신속성만 효과가 있다"], correctIndex:0,
        why:"연구에서는 벌의 무게보다 잡힐 확률이 일관되게 더 효과가 컸다. 엄격성보다 확실성이다." },
      { id:"deterrence-q3", type:"mc", prompt:"생활반응 같은 과학수사의 발달이 억제에 기여하는 방식은?", options:["검거 가능성(확실성)을 높인다","형벌을 더 가혹하게 만든다","재판을 신분별로 나눈다","판사의 재량을 늘린다"], correctIndex:0,
        why:"과학수사는 벌을 무겁게 하는 것이 아니라 잡힐 가능성을 높인다. 확실성을 통해 억제에 기여한다." },
      { id:"deterrence-q4", type:"ox", prompt:"살인이든 폭행이든 같은 벌이라면 한계 억제가 잘 작동한다.", options:["O","X"], correctIndex:1,
        why:"폭행과 살인의 벌이 같으면 폭행범이 살인까지 가도 잃을 것이 없다. 벌에 차이가 있어야 한계 억제가 작동한다." },
      { id:"deterrence-q5", type:"short", prompt:"폭행에서 살인으로 나아가지 않도록 범죄의 무게에 비례해 처벌한다는 원리는?", answer:"한계 억제", accept:["한계억제","marginal deterrence"],
        term:"용어", why:"더 큰 범죄로 한 걸음 더 나아가는 것을 막는 원리라 한계 억제라고 한다." }
    ],
    enemies:[
      { key:"deterrence-brakeman", name:"한계의 제동수", topic:"한계 억제의 원리", leader:true, q:["deterrence-q0","deterrence-q5","deterrence-k1"] },
      { key:"deterrence-same-price", name:"같은 값의 유혹자", topic:"같은 벌의 함정", q:["deterrence-q1","deterrence-q4"] },
      { key:"deterrence-tracker", name:"확률의 추적자", topic:"적발 확률·과학수사", q:["deterrence-q2","deterrence-q3","deterrence-k0"] }
    ]
  },
  keyQuestions: [
    {id:"deterrence-k0",type:"mc",hard:true,prompt:"음주운전을 줄일 방법을 하나만 고를 수 있다. 억제 연구의 결과에 가장 맞는 선택은?",
      options:["형량의 상한을 두 배로 올린다","적발된 사람의 신분을 따져 처벌한다","재판을 더 신중히 하려고 늦춘다","단속을 늘려 걸릴 확률을 높인다"],correctIndex:3,
      why:"연구에서 일관되게 효과적이었던 것은 벌의 무게가 아니라 잡힐 확률, 곧 확실성이었다."},
    {id:"deterrence-k1",type:"mc",hard:true,prompt:"어느 나라가 강도와 강도살인을 모두 사형으로 정했다. 한계 억제의 관점에서 가장 걱정되는 일은?",
      options:["강도가 잡힐 확률이 낮아진다","강도가 피해자까지 살해해도 더 잃을 것이 없다","판사의 재량이 지나치게 커진다","강도를 처벌할 법률이 사라진다"],correctIndex:1,
      why:"벌이 같으면 더 큰 죄로 나아가는 것을 막지 못한다. 죄의 무게만큼 벌에도 차이를 두어야 멈출 이유가 생긴다."}
  ],
  concepts: [
    { id:"marginal-deterrence", name:"한계 억제", q:["q0","q1","q4","q5","k1"], needs:["three-conds"] },
    { id:"certainty", q:["q2","q3","k0"] }
  ],
  combat: {names:["벌 없는 질주","더 큰 범죄로의 도약","폭행의 일격"],bigName:"확산의 포효",atk:"관통",alt:"참격",
    pages:[{name:"벌 없는 질주",of:"catch-chance",dice:[{type:"관통",min:2,max:5}]},
      {name:"더 큰 범죄로의 도약",of:"marginal-brake",dice:[{type:"타격",min:2,max:4},{type:"회피",min:3,max:5}]},
      {name:"폭행의 일격",dice:[{type:"참격",min:2,max:4},{type:"관통",min:2,max:4}]}],
    big:{name:"확산의 포효",of:"marginal-brake",dice:[{type:"타격",min:7,max:11},{type:"회피",min:3,max:6}]}},
  bodies: { "deterrence-brakeman":"human", "deterrence-same-price":"puppet", "deterrence-tracker":"machine" },
  gifts: [
    { id:"marginal-stairs", guestId:"deterrence", name:"한계의 계단", slot:"발", art:"stairs",
      text:"폭행에서 살인으로 오르지 못하게 한 칸씩 막아 둔 계단.", eff:{ on:"lose", do:"calm", k:1 } },
    { id:"catch-chart", guestId:"deterrence", name:"검거 확률의 그래프", slot:"등", art:"chart",
      text:"잡힐 확률이 높을수록 억제가 커진다.", eff:{ on:"break", do:"light", k:1 } },
    { id:"vital-vial", guestId:"deterrence", name:"생활반응의 시약병", slot:"손", art:"vial",
      text:"과학수사가 검거 가능성을 끌어올린다.", eff:{ on:"wrong", do:"heal", k:1 } },
  ],
  pages: [
    {id:"marginal-brake",name:"한계 억제",cost:2,emotion:2,dice:[{type:"타격",min:4,max:6},{type:"회피",min:3,max:5}],text:"한 칸씩 막아 더 큰 범죄로 번지지 않게 한다.",rarity:"SR",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"deterrence",
      flavor:"범죄의 무게에 비례해 처벌하면, 폭행이 살인이 되는 일을 막는다."},
    {id:"catch-chance",name:"잡힐 확률",cost:3,emotion:3,dice:[{type:"관통",min:6,max:9}],text:"놓치지 않는다는 확신이 가장 깊게 박힌다.",rarity:"SR",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"deterrence",
      flavor:"억제 연구: 형을 높이는 것보다, 잡힐 확률을 높이는 것이 일관되게 더 효과적이다."},
  ],
  imprint: {name:"무게에 맞춘 추",good:[{dice:"전부",when:"heavy",n:2,k:[1,2]}],stain:[{dice:"전부",when:"heavy",n:2,k:[3,4]}],bad:[{dice:"전부",when:"light",n:1,k:[-2,-1]}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"marginal-brake",w:8},{k:"page",id:"catch-chance",w:8},{k:"page",id:"certainty-brand",w:4},{k:"key",id:"panopticon-coat",w:4}],
});
