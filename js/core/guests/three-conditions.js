/* 손님 「확실성·신속성·비례성」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"three-conditions", floorId:"crime", concept:"확실성·신속성·비례성", subject:"범죄학의 기초", weakness:2, archetype:"knight", palette:"steel", accessory:"watch", book:4,
    sourceNote:"범죄학의 기초 2강 · 고전주의 학파 (11/12)",
    explanation:"베카리아는 형벌의 엄격함(가혹함)보다 확실성(반드시 처벌받는다), 신속성(빠르게 처벌받는다), 비례성(범죄의 무게에 맞는 처벌)이 더 중요하다고 보았습니다. 단속 없이 과태료를 1억 원으로 정해도 위반은 계속되지만, 5만 원이라도 매번 단속하면 위반하지 않게 되는 것이 확실성과 신속성의 예입니다.",
    questions:[
      { id:"three-conditions-q0", type:"mc", prompt:"베카리아가 형벌에서 중요하다고 본 세 가지 조건은?", options:["확실성·신속성·비례성","엄격성·잔혹성·공개성","신분·재량·관습","확실성·엄격성·보복성"], correctIndex:0,
        why:"반드시(확실성), 빠르게(신속성), 죄의 무게에 맞게(비례성) 처벌하는 것이 세 조건이다. 엄격성은 들어가지 않는다." },
      { id:"three-conditions-q1", type:"mc", prompt:"베카리아에 따르면 억제 효과에서 더 중요한 것은?", options:["확실성·신속성·비례성","형벌의 엄격함(가혹함)","판사의 재량","범죄자의 신분"], correctIndex:0,
        why:"베카리아는 얼마나 가혹한지보다 확실하고 빠르고 비례에 맞는지가 범죄를 더 잘 막는다고 보았다." },
      { id:"three-conditions-q2", type:"ox", prompt:"형벌이 가혹하기만 하면 확실성·신속성·비례성이 없어도 억제 효과가 가장 크다.", options:["O","X"], correctIndex:1,
        why:"가혹해도 잡히지 않으면 겁나지 않는다. 억제는 엄격함보다 확실성·신속성·비례성에서 나온다." },
      { id:"three-conditions-q3", type:"mc", prompt:"단속이 없는 상태에서 과태료를 1억 원으로 정해도 위반이 계속되는 사례가 보여 주는 것은?", options:["처벌받을 확실성이 없으면 무거운 처벌도 억제하지 못한다","과태료는 무거울수록 항상 효과적이다","신속성은 억제와 관계가 없다","비례성이 높아서 위반이 계속된다"], correctIndex:0,
        why:"단속이 없으면 1억 원도 낼 일이 없는 돈이다. 처벌받을 확실성이 없으면 무거운 벌도 힘이 없다." },
      { id:"three-conditions-q4", type:"mc", prompt:"5만 원이어도 매번 단속하면 위반하지 않게 되는 사례에 가장 가까운 조건은?", options:["확실성과 신속성","엄격성","신분에 따른 차등","판사의 재량"], correctIndex:0,
        why:"매번 단속하면 어길 때마다 곧바로 걸린다. 액수가 작아도 확실하고 신속해서 위반이 줄어든다." },
      { id:"three-conditions-q5", type:"short", prompt:"형벌이 범죄의 무게에 맞아야 한다는 조건을 무엇이라 하는가? (○○성)", answer:"비례성", accept:["비례","비례의 원칙","비례원칙","proportionality"],
        term:"용어", why:"죄의 무게와 벌의 무게를 맞추는 것이 비례성이다. 확실성은 ‘반드시’, 신속성은 ‘빠르게’다." }
    ],
    enemies:[
      { key:"tc-scale-knight", name:"세 겹 저울의 기사", topic:"확실성·신속성·비례성", leader:true, q:["three-conditions-q0","three-conditions-q5","three-conditions-k1"] },
      { key:"tc-harshness", name:"가혹함의 허상", topic:"엄격함보다 확실성", q:["three-conditions-q1","three-conditions-q2","three-conditions-k0"] },
      { key:"tc-fine-collector", name:"단속 없는 징수원", topic:"과태료 사례", q:["three-conditions-q3","three-conditions-q4"] }
    ]
  },
  keyQuestions: [
    {id:"three-conditions-k0",type:"mc",hard:true,prompt:"쓰레기 무단투기 과태료를 열 배로 올렸지만 단속이 없어 투기가 줄지 않았다. 베카리아라면 먼저 무엇을 할까?",
      options:["과태료를 다시 열 배 올린다","버릴 때마다 바로 걸리도록 단속한다","담당자 마음대로 액수를 정하게 한다","걸린 사람에게 공개 망신을 준다"],correctIndex:1,
      why:"이미 무거운데도 줄지 않은 것은 걸리지 않기 때문이다. 액수(엄격성)가 아니라 확실성과 신속성을 높여야 한다."},
    {id:"three-conditions-k1",type:"mc",hard:true,prompt:"빵을 훔친 사람도 사람을 죽인 사람도 반드시, 곧바로 사형에 처하는 나라가 있다. 베카리아의 세 조건 중 빠진 것은?",
      options:["확실성","신속성","엄격성","비례성"],correctIndex:3,
      why:"반드시(확실성), 곧바로(신속성)는 갖췄다. 죄의 무게가 다른데 벌이 같으니 비례성이 없다."}
  ],
  concepts: [
    { id:"three-conds", name:"확실성·신속성·비례성", q:["q0","q5","k1"], needs:["punish-purpose"] },
    { id:"certainty", name:"엄격함보다 확실성", q:["q1","q2","q3","q4","k0"], needs:["three-conds"] }
  ],
  combat: {names:["느려터진 재판","엄벌의 허상","단속 없는 과태료"],bigName:"일억 원의 허풍",atk:"참격",alt:"타격",
    pages:[{name:"느려터진 재판",of:"swift-verdict",dice:[{type:"참격",min:2,max:5}]},
      {name:"엄벌의 허상",dice:[{type:"타격",min:2,max:4},{type:"참격",min:2,max:4}]},
      {name:"단속 없는 과태료",of:"certainty-brand",dice:[{type:"방어",min:3,max:6},{type:"타격",min:2,max:5}]}],
    big:{name:"일억 원의 허풍",of:"proportion-scale",dice:[{type:"방어",min:3,max:6},{type:"관통",min:7,max:11}]}},
  bodies: { "tc-scale-knight":"human", "tc-harshness":"puppet", "tc-fine-collector":"machine" },
  gifts: [
    { id:"cert-stamp", guestId:"three-conditions", name:"확실의 인장", slot:"손", art:"stamp",
      text:"반드시 처벌받는다는 확신이 찍힌다.", perk:{ dmgPct:1 } },
    { id:"swift-wing", guestId:"three-conditions", name:"신속의 날개", slot:"발", art:"wing",
      text:"빠르게 닿는 처벌의 가벼운 걸음.", perk:{ staggerPct:1 } },
    { id:"prop-crown", guestId:"three-conditions", name:"비례의 저울관", slot:"머리", art:"scale",
      text:"범죄의 무게에 맞는 처벌만을 올려 둔다.", perk:{ hp:1 } },
  ],
  pages: [
    {id:"certainty-brand",name:"확실성의 낙인",cost:2,emotion:1,dice:[{type:"타격",min:5,max:9}],text:"반드시 처벌받는다는 확신으로 내려찍는다.",rarity:"R",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"three-conditions",
      flavor:"엄한 벌보다, 반드시 받게 된다는 확신이 사람을 멈춘다."},
    {id:"swift-verdict",name:"신속한 판결",cost:1,emotion:0,dice:[{type:"참격",min:3,max:6}],text:"처벌이 늦지 않게, 빠르게 닿는다.",rarity:"R",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"three-conditions",
      flavor:"형벌은 확실하고 신속해야 한다. 5만 원이라도 매번 단속하면 사람은 위반하지 않는다."},
    {id:"proportion-scale",name:"비례의 저울",cost:2,emotion:2,dice:[{type:"방어",min:3,max:6},{type:"관통",min:3,max:6}],text:"범죄의 무게만큼, 딱 그만큼만 되돌려 준다.",rarity:"SR",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"three-conditions",
      flavor:"범죄의 무게에 맞는 처벌. 그것이 비례성이다."},
  ],
  imprint: {name:"반드시, 곧",good:[{dice:"공격",k:1,only:"min"},{dice:"공격",when:"correct",k:[0,1],only:"max"}],stain:[{dice:"공격",k:[2,3],only:"min"}],bad:[{dice:"공격",k:[-2,-1],only:"max"}]},   /* 각인(js/core/imprint.js) */
  pool: [{k:"page",id:"certainty-brand",w:10},{k:"page",id:"swift-verdict",w:10},{k:"page",id:"proportion-scale",w:6},{k:"key",id:"classical-robe",w:4}],
});
