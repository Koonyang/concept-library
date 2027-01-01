/* 손님 「병리학이란」 — 이 파일 하나에 손님·문제·적 책장·기프트·사서 책장·장서복·소각 풀이 모두 있다(형식은 js/core/guests/_define.js). 이야기만 assets/data/lore.js */
defineGuest({
  guest: {
    id:"pathology-intro", floorId:"pathology", concept:"병리학이란", subject:"병리학", weakness:2, archetype:"scholar", palette:"bone", accessory:"lantern", book:14,
    sourceNote:"병리학 · 01강 병리학·법의학·프로파일링의 차이 (01/01)",
    explanation:"병리학은 질병을 연구하는 학문으로, 부검만이 아니라 살아 있는 환자의 진단에도 쓰입니다. 병은 원인 → 발병기전 → 형태 변화 → 임상 양상의 네 칸으로 읽습니다. 병은 앞에서 뒤로 진행되지만 병리학자는 형태 변화라는 흔적에서 원인으로 거슬러 올라갑니다. 다른 원인이 비슷한 흔적을 남길 수 있어 흔적 하나로 단정하지 않습니다. 법의학은 의학 지식으로 법적인 물음에 답하며 살아 있는 사람의 상처도 평가합니다. 사망의 원인은 죽음을 시작하게 한 병이나 손상, 기전은 죽음을 직접 부른 몸의 기능 이상, 종류는 자연사·사고사·자살·타살·불명처럼 상황에 따른 분류입니다. 종류는 부검만으로 늘 정할 수 없습니다. 프로파일링은 부검 결과와 현장을 읽고 범인의 특징을 추정해 수사를 돕는 보조 도구이지 범인을 지목하는 증거가 아닙니다.",
    /* 근거가 얕은 결론(2027-01-01, 기믹 부품만): 가벼운 책장 하나로 덤비면 의사봉이 더 세게 내려친다 */
    enemyHpMul:0.8,
    gimmick:{ rules:[ { id:"thin-ground", name:"근거 얕은 결론", key:"pathology-intro-gavel", when:{cheap:1}, do:{dice:1} } ] },
    questions:[
      { id:"pathology-intro-q0", type:"mc", prompt:"병리학은 무엇을 연구하는 학문인가?", options:["범인의 행동","질병","법과 재판","약의 값"], correctIndex:1,
        why:"고통을 뜻하는 pathos에서 온 말이다. 자동차 정비사처럼 어디가 왜 고장 났는지를 잇는다." },
      { id:"pathology-intro-q1", type:"ox", prompt:"병리학은 죽은 사람의 부검에만 쓰인다.", options:["O","X"], correctIndex:1,
        why:"떼어 낸 혹이 암인지 현미경으로 보는 일, 피검사도 병리학의 영역이다.",
        alt:[ { prompt:"수술로 떼어 낸 혹이 암인지 현미경으로 보는 일도 병리학이다.", correctIndex:0 } ] },
      { id:"pathology-intro-q2", type:"mc", prompt:"병을 읽는 네 칸을 병이 진행되는 차례대로 늘어놓은 것은?", options:["형태 변화 → 원인 → 임상 양상 → 발병기전","원인 → 형태 변화 → 발병기전 → 임상 양상","원인 → 발병기전 → 형태 변화 → 임상 양상","임상 양상 → 형태 변화 → 발병기전 → 원인"], correctIndex:2,
        why:"시작한 것, 망가진 과정, 보이는 흔적, 나타난 증상의 차례다." },
      { id:"pathology-intro-q3", type:"mc", prompt:"심장 혈관이 좁아지고 피떡이 생겨 막히는 과정은 네 칸 중 어디인가?", options:["발병기전","원인","임상 양상","형태 변화"], correctIndex:0,
        why:"어떤 과정으로 망가졌는지를 말한다. 막힌 혈관이 눈에 보이는 모습은 형태 변화다.",
        alt:[ { prompt:"죽은 심장 근육과 막힌 혈관이 눈에 보인다. 네 칸 중 어디인가?", options:["임상 양상","형태 변화","발병기전","원인"], correctIndex:1, why:"눈이나 현미경으로 보이는 흔적이다. 막혀 가는 과정 자체는 발병기전이다." } ] },
      { id:"pathology-intro-q4", type:"mc", prompt:"심근경색 환자의 가슴 통증과 숨참은 네 칸 중 어디인가?", options:["원인","형태 변화","발병기전","임상 양상"], correctIndex:3,
        why:"겉으로 나타난 증상이다. 오래 쌓인 흡연과 고혈압은 원인 칸에 들어간다." },
      { id:"pathology-intro-q5", type:"ox", prompt:"병리학자는 보이는 흔적에서 시작해 원인 쪽으로 거꾸로 거슬러 올라간다.", options:["O","X"], correctIndex:0,
        why:"병은 원인에서 증상으로 흐르지만 읽는 사람은 형태 변화를 들고 과거를 되짚는다.",
        alt:[ { prompt:"병리학자는 원인을 먼저 알고 있어 흔적을 거꾸로 되짚을 일이 없다.", correctIndex:1 } ] },
      { id:"pathology-intro-q6", type:"ox", prompt:"같은 흔적이 보이면 원인도 반드시 같다.", options:["O","X"], correctIndex:1,
        why:"바닥이 젖었다고 꼭 비가 온 것은 아니다. 다른 원인도 비슷한 흔적을 남긴다.",
        alt:[ { prompt:"서로 다른 원인이 비슷한 흔적을 남길 수 있다.", correctIndex:0 } ] },
      { id:"pathology-intro-q7", type:"mc", prompt:"법의학을 가장 잘 설명한 것은?", options:["범인의 성격을 추정하는 일","병든 세포만 연구하는 일","의학 지식으로 법적인 물음에 답하는 일","법률을 의사에게 가르치는 일"], correctIndex:2,
        why:"무슨 병인가에서 그치지 않고 법적으로 어떻게 설명할 수 있는지까지 묻는다." },
      { id:"pathology-intro-q8", type:"ox", prompt:"법의학은 죽은 사람만 다루고 살아 있는 사람의 상처는 다루지 않는다.", options:["O","X"], correctIndex:1,
        why:"살아 있는 사람의 상처를 평가하는 일도 들어간다. 부검을 주로 맡는 것은 그 안의 법의병리학이다.",
        alt:[ { prompt:"살아 있는 사람의 상처를 평가하는 일도 법의학에 들어간다.", correctIndex:0 } ] },
      { id:"pathology-intro-q9", type:"mc", prompt:"교통사고로 간이 찢어져 피를 많이 흘리고 사망했다. 사망의 ‘기전’은?", options:["복부 손상","사고사","교통사고","대량 출혈"], correctIndex:3,
        why:"죽음을 직접 부른 몸의 기능 이상이 기전이다. 복부 손상은 원인, 사고사는 종류다." },
      { id:"pathology-intro-q10", type:"mc", prompt:"자연사·사고사·자살·타살·불명은 무엇을 나눈 것인가?", options:["사망의 종류","사망의 원인","사망의 기전","사망의 시각"], correctIndex:0,
        why:"죽음이 어떤 상황에서 일어났는지에 따른 분류다. 그래서 현장과 진술이 함께 필요하다." },
      { id:"pathology-intro-q11", type:"ox", prompt:"정보가 모자라 사망의 종류를 정할 수 없을 때 ‘불명’으로 적는 것은 정직한 답이다.", options:["O","X"], correctIndex:0,
        why:"모르는 칸을 짐작으로 채우면 그 위의 추론까지 무너진다.",
        alt:[ { prompt:"정보가 모자라도 사망의 종류에는 ‘불명’을 쓸 수 없다.", correctIndex:1 } ] },
      { id:"pathology-intro-q12", type:"mc", prompt:"프로파일러와 부검의 관계로 알맞은 것은?", options:["직접 부검을 한다","부검 결과를 읽고 쓴다","부검 결과는 보지 않는다","부검 보고서를 고친다"], correctIndex:1,
        why:"현장 사진과 진술에 부검 결과까지 모아 행동을 추정한다. 부검은 법의병리 쪽의 일이다." },
      { id:"pathology-intro-q13", type:"ox", prompt:"프로파일은 범인을 지목하는 증거가 아니라 수사 방향을 좁히는 보조 도구다.", options:["O","X"], correctIndex:0,
        why:"과학적 타당성이 논쟁 중이고, 조직적·비조직적이라는 나눔도 잘 들어맞지 않았다.",
        alt:[ { prompt:"프로파일에 들어맞는 사람은 범인으로 보아도 된다.", correctIndex:1, why:"수사 방향을 좁히는 보조 도구일 뿐이다. 들어맞는 사람은 범인 말고도 있다." } ] }
    ],
    enemies:[
      { key:"pathology-intro-candle", name:"거꾸로 타들어 가는 촛대", topic:"병리학과 병의 네 칸", leader:true, dice:2, model:"candelabra", q:["pathology-intro-q0","pathology-intro-q1","pathology-intro-q2","pathology-intro-q3","pathology-intro-q4","pathology-intro-q5","pathology-intro-k0"] },
      { key:"pathology-intro-gavel", name:"서둘러 내려치는 의사봉", topic:"법의학과 사망의 원인·기전·종류", dice:2, model:"gavel", q:["pathology-intro-q7","pathology-intro-q8","pathology-intro-q9","pathology-intro-q10","pathology-intro-q11","pathology-intro-k1"] },
      { key:"pathology-intro-mirror", name:"없는 얼굴을 비추는 거울", topic:"프로파일링과 본 것·해석한 것", dice:1, model:"mirror", q:["pathology-intro-q6","pathology-intro-q12","pathology-intro-q13"] }
    ]
  },
  keyQuestions: [
    {id:"pathology-intro-k0",type:"mc",hard:true,prompt:"甲이 적은 메모 넷 중 ‘본 것’만 적은 것은?",
      options:["피해자는 저항했다","거실에서 싸움이 있었다","왼팔에 길이 3cm의 멍이 있다","범인은 화가 나 있었다"],correctIndex:2,
      why:"재고 사진으로 남길 수 있는 것이 본 것이다. 나머지는 흔적에서 끌어낸 해석이다."},
    {id:"pathology-intro-k1",type:"mc",hard:true,prompt:"높은 곳에서 떨어진 사람의 부검에서 머리 손상이 사인으로 확인되었다. 현장 정보는 아직 없다. 지금 말할 수 있는 것은?",
      options:["원인은 알지만 종류는 아직 정할 수 없다","머리를 다쳤으니 사고사다","상처가 심하니 타살이다","부검을 했으니 원인·종류가 모두 정해졌다"],correctIndex:0,
      why:"머리 손상은 원인이다. 미끄러졌는지, 뛰어내렸는지, 밀렸는지는 상황을 함께 보아야 안다."}
  ],
  concepts: [
    { id:"pathology-what", name:"병리학이란", q:["q0","q1"] },
    { id:"disease-four", name:"원인·발병기전·형태 변화·임상 양상", q:["q2","q3","q4"], needs:["pathology-what"] },
    { id:"trace-back", name:"흔적에서 거슬러 오르기", q:["q5","q6","k0"], needs:["disease-four"] },
    { id:"forensic-what", name:"법의학과 법의병리학", q:["q7","q8"], needs:["pathology-what"], twin:["profiling"] },
    { id:"death-three", name:"사망의 원인·기전·종류", q:["q9","q10","q11","k1"], needs:["forensic-what"] },
    { id:"profiling", name:"프로파일링의 자리와 한계", q:["q12","q13"], needs:["trace-back"], twin:["forensic-what"] }
  ],
  combat: {names:["거꾸로 타들어 가는 촛대","서둘러 내려치는 의사봉","없는 얼굴을 비추는 거울"],bigName:"더 볼 것도 없다",atk:"타격",alt:"관통",
    pages:[{name:"촛농이 말해 주겠지",of:"number-the-trace",dice:[{type:"관통",min:2,max:5}],fx:[{on:"hit",give:"mark",n:1}],text:"[적중] 표식 1."},
      {name:"있을 법한 얼굴",of:"measure-first",dice:[{type:"방어",min:2,max:6},{type:"관통",min:2,max:4}],fx:[{on:"win",give:"bind",n:1}],text:"[합 승리] 다음 막 속박 1."},
      {name:"흔적은 하나면 된다",of:"second-trace",dice:[{type:"관통",min:1,max:4},{type:"타격",min:2,max:5}],power:{when:"foeBad",n:1,add:1},text:"상대에게 나쁜 상태가 있으면 모든 주사위 +1."}],
    big:{name:"더 볼 것도 없다",of:"second-trace",dice:[{type:"관통",min:2,max:5},{type:"타격",min:6,max:11}],fx:[{on:"hit",give:"frag",n:1}],text:"[적중] 다음 막 무방비 1."}},
  bodies: { "pathology-intro-candle":"puppet", "pathology-intro-gavel":"machine", "pathology-intro-mirror":"puppet" },
  gifts: [
    { id:"wax-drip", guestId:"pathology-intro", name:"굳은 촛농", slot:"가슴", art:"seal",
      text:"불이 있었다는 것까지만 말해 준다.", eff:{ on:"break", do:"heal", k:1 } },
    { id:"blank-box", guestId:"pathology-intro", name:"비워 둔 칸", slot:"손", art:"tablet",
      text:"모르는 칸을 비워 두는 데도 힘이 든다.", eff:{ on:"correct", do:"draw", k:1 } },
    { id:"turned-mirror", guestId:"pathology-intro", name:"돌려세운 손거울", slot:"등", art:"oculus",
      text:"비친 얼굴보다 비춘 자리를 본다.", eff:{ on:"low", do:"draw", k:1 } },
  ],
  pages: [
    {id:"number-the-trace",name:"흔적에 번호 붙이기",cost:1,emotion:0,dice:[{type:"관통",min:3,max:5}],fx:[{on:"hit",give:"mark",n:2}],text:"[적중] 표식 2.",rarity:"R",floorId:"pathology",subject:"병리학",sourceGuest:"pathology-intro",flavor:"하나, 둘. 무엇인지는 아직 적지 않는다."},
    {id:"measure-first",name:"길이부터 재기",cost:1,emotion:0,dice:[{type:"방어",min:3,max:7}],fx:[{on:"win",give:"bind",n:1}],text:"[합 승리] 다음 막 속박 1.",rarity:"R",floorId:"pathology",subject:"병리학",sourceGuest:"pathology-intro",flavor:"맞았다, 가 아니라 삼 센티미터."},
    /* 흔적 둘(effects.js PAGE_POWER.foeBad n:2, 사서 책장에 처음 씀): 하나로는 단정하지 않는다 */
    {id:"second-trace",name:"두 번째 흔적",cost:2,emotion:2,dice:[{type:"관통",min:2,max:4},{type:"타격",min:2,max:5}],power:{when:"foeBad",n:2,add:2},text:"상대에게 나쁜 상태가 2종류 이상이면 모든 주사위 +2.",rarity:"SR",floorId:"pathology",subject:"병리학",sourceGuest:"pathology-intro",flavor:"하나는 우연일 수 있다. 둘이 같은 곳을 가리킬 때까지 기다린다."},
  ],
  keyPages: [
    {id:"trace-coat",name:"등불을 든 검시관의 장서복",text:"본 것과 해석한 것을 다른 쪽에 적는다. 접대 시작 빛 +1.",perk:"light",stats:{hp:71,st:30,speed:[3,6]},coat:33,look:{hat:"Watch",hand:"lantern",top:"Mage",cloth:"#cbbf9f",body:"#4b3d33",hide:["cape"],props:[{name:"candles",bone:"back",scale:0.4,pos:[0.28,0.42,-0.22]}]}},
  ],
  imprint: {name:"같은 곳을 가리키는 둘",good:[{on:"strike",do:"feeble",to:"foe",k:1},{dice:"공격",when:"weak",only:"max",k:[1,2]}],stain:[{on:"hit",do:"feeble",to:"foe",k:1},{dice:"공격",when:"weak",only:"max",k:[1,2]}],bad:[{dice:"공격",when:"sound",k:[-2,-1]}]},   /* 각인(js/core/imprint.js): 흔적이 있는 상대에게 또렷하고, 흔적이 없으면 말을 아낀다 */
  pool: [{k:"page",id:"number-the-trace",w:10},{k:"page",id:"measure-first",w:10},{k:"page",id:"second-trace",w:6},{k:"key",id:"trace-coat",w:4}],
});
