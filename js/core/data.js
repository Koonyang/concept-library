/* 개념의 서고 — 데이터: 층·손님·문제·책장·핵심 책장·E.G.O 기프트·수치, 사서/기프트 계산 (화면 없음) */
/* stage: 3D 무대 겉모습 {kind(FLOOR_KINDS 무대 세트, js/stage/sets/), accent, props(js/stage/props.js PROP_KIT)}. 없으면 floorStage() 기본값 */
/* 무대 세트 8종(js/stage/sets/index.js SET_KINDS 와 같게). 법정·등불 문서고·시계 기록실·천문 열람실·지하 서고·온실·기계 공방·필사실 */
const FLOOR_KINDS=["court","archive","clock","observatory","crypt","greenhouse","workshop","scriptorium"];
const FLOOR_KIND_NAME={court:"법정 서고",archive:"등불 문서고",clock:"시계 기록실",observatory:"천문 열람실",crypt:"지하 서고",greenhouse:"온실 서고",workshop:"기계 공방",scriptorium:"필사실"};
const FLOORS = [
  { id:"crime", name:"범죄학의 층", subject:"범죄학의 기초", motto:"처벌은 복수가 아니라 예방이라는 오래된 문장들.", stage:{ kind:"archive", accent:"#d9a35a", props:["scales","candles"] } },
  { id:"memory", name:"기억의 층 · 예시", subject:"학습법 (예시)", motto:"잊힐 때까지 기다리는 책장.", stage:{ kind:"clock", accent:"#7fc8e8", props:["hourglass","bookpile"] } },
  { id:"cognition", name:"인지의 층 · 예시", subject:"학습법 (예시)", motto:"알고 있는지, 아직 모르는지를 보는 창.", stage:{ kind:"observatory", accent:"#a99be0", props:["globe","clock"] } },
  { id:"criminal-law", name:"형법의 층", subject:"형법", motto:"진실과 공익이 함께 설 때, 적시한 말은 벌하지 않는다.", stage:{ kind:"court", accent:"#c4705a", props:["scales","scroll"] } },
  { id:"ai", name:"인공지능의 층", subject:"AI 학개론", motto:"규칙을 적어 주는 대신, 예시를 보여 주면 스스로 배운다.", stage:{ kind:"workshop", accent:"#5fc4d0", props:["gear","orb"] } }
];

const WEAK_POINTS = [
  {
    id:"beccaria", floorId:"crime", concept:"베카리아", subject:"범죄학의 기초", weakness:1, archetype:"scholar", palette:"bone", accessory:"quill", book:7,
    sourceNote:"범죄학의 기초 2강 · 범죄학의 탄생 (11/12)",
    explanation:"18세기 유럽에서는 판사의 재량과 신분에 따른 처벌, 고문 같은 잔혹한 형벌이 흔했고, 고전주의 학파는 이에 대한 반발로 나왔습니다. 체사레 베카리아는 1764년 『범죄와 형벌』에서 인간이 비용과 이익을 합리적으로 따진다고 보았고, 형벌의 목적은 복수가 아니라 예방이라며 고문과 사형에 반대했습니다.",
    questions:[
      { id:"beccaria-q0", type:"mc", prompt:"베카리아가 1764년에 펴낸 책의 제목은?", options:["『범죄와 형벌』","『감시와 처벌』","『국부론』","『사회계약론』"], correctIndex:0 },
      { id:"beccaria-q1", type:"mc", prompt:"18세기 유럽 형벌의 모습으로 알맞은 것은?", options:["판사의 재량과 신분에 따른 처벌, 고문 같은 잔혹한 형벌이 흔했다","모든 사람이 똑같은 법정형으로 처벌받았다","범죄와 형벌이 법률로 미리 엄격히 정해져 있었다","고문은 거의 쓰이지 않았다"], correctIndex:0 },
      { id:"beccaria-q2", type:"ox", prompt:"베카리아는 형벌의 목적이 복수가 아니라 예방이라고 보았다.", options:["O","X"], correctIndex:0 },
      { id:"beccaria-q3", type:"mc", prompt:"베카리아의 주장으로 알맞은 것은?", options:["고문과 사형에 반대했다","고문은 범죄 예방에 꼭 필요하다고 보았다","형벌은 신분에 따라 달리해야 한다고 보았다","형벌의 목적은 복수(응보)라고 보았다"], correctIndex:0 },
      { id:"beccaria-q4", type:"mc", prompt:"고전주의 학파가 인간을 바라본 관점으로 알맞은 것은?", options:["인간은 비용과 이익을 합리적으로 따져 행동한다","인간은 타고난 범죄 기질이 정해져 있다","인간은 신분에 따라 행동이 정해진다","인간은 충동만으로 움직인다"], correctIndex:0 }
    ],
    enemies:[
      { key:"beccaria-author", name:"계몽의 집필자", topic:"『범죄와 형벌』과 저자", leader:true, q:["beccaria-q0","beccaria-k1"] },
      { key:"beccaria-no-revenge", name:"복수를 거두는 자", topic:"형벌의 목적·고문 반대", q:["beccaria-q2","beccaria-q3","beccaria-k0"] },
      { key:"beccaria-rack-ghost", name:"고문대의 망령", topic:"18세기 형벌·합리적 인간", q:["beccaria-q1","beccaria-q4"] }
    ]
  },
  {
    id:"three-conditions", floorId:"crime", concept:"확실성·신속성·비례성", subject:"범죄학의 기초", weakness:2, archetype:"knight", palette:"steel", accessory:"watch", book:4,
    sourceNote:"범죄학의 기초 2강 · 고전주의 학파 (11/12)",
    explanation:"베카리아는 형벌의 엄격함(가혹함)보다 확실성(반드시 처벌받는다), 신속성(빠르게 처벌받는다), 비례성(범죄의 무게에 맞는 처벌)이 더 중요하다고 보았습니다. 단속 없이 과태료를 1억 원으로 정해도 위반은 계속되지만, 5만 원이라도 매번 단속하면 위반하지 않게 되는 것이 확실성과 신속성의 예입니다.",
    questions:[
      { id:"three-conditions-q0", type:"mc", prompt:"베카리아가 형벌에서 중요하다고 본 세 가지 조건은?", options:["확실성·신속성·비례성","엄격성·잔혹성·공개성","신분·재량·관습","확실성·엄격성·보복성"], correctIndex:0 },
      { id:"three-conditions-q1", type:"mc", prompt:"베카리아에 따르면 억제 효과에서 더 중요한 것은?", options:["확실성·신속성·비례성","형벌의 엄격함(가혹함)","판사의 재량","범죄자의 신분"], correctIndex:0 },
      { id:"three-conditions-q2", type:"ox", prompt:"형벌이 가혹하기만 하면 확실성·신속성·비례성이 없어도 억제 효과가 가장 크다.", options:["O","X"], correctIndex:1 },
      { id:"three-conditions-q3", type:"mc", prompt:"단속이 없는 상태에서 과태료를 1억 원으로 정해도 위반이 계속되는 사례가 보여 주는 것은?", options:["처벌받을 확실성이 없으면 무거운 처벌도 억제하지 못한다","과태료는 무거울수록 항상 효과적이다","신속성은 억제와 관계가 없다","비례성이 높아서 위반이 계속된다"], correctIndex:0 },
      { id:"three-conditions-q4", type:"mc", prompt:"5만 원이어도 매번 단속하면 위반하지 않게 되는 사례에 가장 가까운 조건은?", options:["확실성과 신속성","엄격성","신분에 따른 차등","판사의 재량"], correctIndex:0 }
    ],
    enemies:[
      { key:"tc-scale-knight", name:"세 겹 저울의 기사", topic:"확실성·신속성·비례성", leader:true, q:["three-conditions-q0","three-conditions-k1"] },
      { key:"tc-harshness", name:"가혹함의 허상", topic:"엄격함보다 확실성", q:["three-conditions-q1","three-conditions-q2","three-conditions-k0"] },
      { key:"tc-fine-collector", name:"단속 없는 징수원", topic:"과태료 사례", q:["three-conditions-q3","three-conditions-q4"] }
    ]
  },
  {
    id:"bentham", floorId:"crime", concept:"벤담의 쾌락 계산", subject:"범죄학의 기초", weakness:2, archetype:"mage", palette:"crimson", accessory:"cage", book:2,
    sourceNote:"범죄학의 기초 2강 · 고전주의 학파 (11/12)",
    explanation:"제러미 벤담은 공리주의자로, '최대 다수의 최대 행복'을 내세웠습니다. 형벌의 고통이 범죄의 쾌락을 조금만 넘으면 범죄를 막을 수 있다고 보았고, 이것이 쾌락 계산입니다. 파놉티콘은 벤담이 구상한 원형 감옥으로, 한 명의 감시자가 모든 수감자를 볼 수 있습니다.",
    questions:[
      { id:"bentham-q0", type:"mc", prompt:"제러미 벤담의 사상적 입장은?", options:["공리주의","실증주의","낭만주의","신비주의"], correctIndex:0 },
      { id:"bentham-q1", type:"mc", prompt:"'최대 다수의 최대 행복'을 내세운 사람은?", options:["벤담","베카리아","피니어스 게이지","판사"], correctIndex:0 },
      { id:"bentham-q2", type:"mc", prompt:"벤담의 쾌락 계산에서 형벌의 고통은 범죄의 쾌락보다 어느 정도면 되는가?", options:["조금만 넘으면 된다","훨씬 커야 한다","정확히 같아야 한다","고려할 필요가 없다"], correctIndex:0 },
      { id:"bentham-q3", type:"mc", prompt:"파놉티콘의 특징은?", options:["원형 감옥에서 한 명의 감시자가 모든 수감자를 볼 수 있다","수감자들이 서로를 감시하는 지하 독방이다","사형을 집행하는 시설이다","죄수를 신분별로 나누어 가두는 건물이다"], correctIndex:0 },
      { id:"bentham-q4", type:"ox", prompt:"파놉티콘은 벤담이 구상한 원형 감옥이다.", options:["O","X"], correctIndex:0 }
    ],
    enemies:[
      { key:"bentham-accountant", name:"쾌락 장부의 회계사", topic:"쾌락 계산", leader:true, q:["bentham-q2","bentham-k0"] },
      { key:"bentham-preacher", name:"최대 행복의 설교자", topic:"공리주의", q:["bentham-q0","bentham-q1"] },
      { key:"bentham-warden", name:"원형 감옥의 간수", topic:"파놉티콘", q:["bentham-q3","bentham-q4","bentham-k1"] }
    ]
  },
  {
    id:"legality", floorId:"crime", concept:"죄형법정주의", subject:"범죄학의 기초", weakness:1, archetype:"fixer", palette:"amber", accessory:"banner", book:8,
    sourceNote:"범죄학의 기초 2강 · 고전주의 학파 (11/12)",
    explanation:"죄형법정주의는 어떤 행위가 범죄인지, 그리고 어떤 형벌을 받는지가 미리 법률로 정해져 있어야 한다는 원칙으로, 베카리아와 연결됩니다.",
    questions:[
      { id:"legality-q0", type:"mc", prompt:"죄형법정주의의 내용으로 알맞은 것은?", options:["범죄와 형벌은 미리 법률로 정해져 있어야 한다","판사가 사건마다 형벌을 정한다","범죄가 일어난 뒤에 법을 만들어 처벌할 수 있다","신분에 따라 형벌이 달라진다"], correctIndex:0 },
      { id:"legality-q1", type:"ox", prompt:"죄형법정주의에서는 판사가 사건마다 재량으로 형벌을 정한다.", options:["O","X"], correctIndex:1 },
      { id:"legality-q2", type:"mc", prompt:"죄형법정주의와 연결되는 학자는?", options:["베카리아","벤담","피니어스 게이지","판사"], correctIndex:0 },
      { id:"legality-q3", type:"mc", prompt:"다음 중 죄형법정주의에 어긋나는 상황은?", options:["법에 정해지지 않은 행위를 판사가 나중에 범죄로 처벌한다","법에 정해진 범죄를 법에 정해진 형벌로 처벌한다","형벌을 법률로 미리 정해 둔다","법률에 정해진 대로 재판한다"], correctIndex:0 }
    ],
    enemies:[
      { key:"legality-gatekeeper", name:"조문의 문지기", topic:"죄형법정주의 원칙", leader:true, q:["legality-q0","legality-q2","legality-k1"] },
      { key:"legality-whim-judge", name:"재량에 취한 판관", topic:"원칙에 어긋나는 처벌", q:["legality-q1","legality-q3","legality-k0"] }
    ]
  },
  {
    id:"deterrence", floorId:"crime", concept:"한계 억제", subject:"범죄학의 기초", weakness:2, archetype:"scholar", palette:"rust", accessory:"chain", book:5,
    sourceNote:"범죄학의 기초 2강 · 고전주의 학파 (11/12)",
    explanation:"한계 억제는 범죄의 무게에 비례해 처벌해야 범죄자가 더 큰 범죄로 나아가지 않는다는 생각입니다(예: 폭행에서 살인으로). 억제 연구에서는 형벌을 엄하게 하는 것보다 잡힐 확률, 곧 확실성을 높이는 것이 일관되게 더 효과적이었습니다. 생활반응 같은 과학수사의 발달은 검거 가능성을 높여 억제에 기여할 수 있고, CSI 효과는 토론 주제입니다.",
    questions:[
      { id:"deterrence-q0", type:"mc", prompt:"한계 억제의 내용으로 알맞은 것은?", options:["범죄의 무게에 비례해 처벌해 더 큰 범죄로 나아가지 않게 한다","모든 범죄를 같은 형벌로 처벌한다","가벼운 범죄일수록 더 무겁게 처벌한다","형벌을 비밀로 한다"], correctIndex:0 },
      { id:"deterrence-q1", type:"mc", prompt:"한계 억제가 막으려는 상황의 예로 알맞은 것은?", options:["폭행을 저지른 사람이 살인으로 나아가는 것","신분에 따라 처벌이 달라지는 것","법이 없는데 처벌받는 것","감시자가 한 명뿐인 것"], correctIndex:0 },
      { id:"deterrence-q2", type:"mc", prompt:"억제 연구가 일관되게 보여 준 것은?", options:["잡힐 확률(확실성)을 높이는 것이 형벌을 엄하게 하는 것보다 효과적이다","형벌을 엄하게 하는 것이 가장 효과적이다","확실성과 엄격성의 효과는 같다","신속성만 효과가 있다"], correctIndex:0 },
      { id:"deterrence-q3", type:"mc", prompt:"생활반응 같은 과학수사의 발달이 억제에 기여하는 방식은?", options:["검거 가능성(확실성)을 높인다","형벌을 더 가혹하게 만든다","재판을 신분별로 나눈다","판사의 재량을 늘린다"], correctIndex:0 },
      { id:"deterrence-q4", type:"ox", prompt:"살인이든 폭행이든 같은 벌이라면 한계 억제가 잘 작동한다.", options:["O","X"], correctIndex:1 }
    ],
    enemies:[
      { key:"deterrence-brakeman", name:"한계의 제동수", topic:"한계 억제의 원리", leader:true, q:["deterrence-q0","deterrence-k1"] },
      { key:"deterrence-same-price", name:"같은 값의 유혹자", topic:"같은 벌의 함정", q:["deterrence-q1","deterrence-q4"] },
      { key:"deterrence-tracker", name:"확률의 추적자", topic:"적발 확률·과학수사", q:["deterrence-q2","deterrence-q3","deterrence-k0"] }
    ]
  },
  {
    id:"limits", floorId:"crime", concept:"고전주의의 한계", subject:"범죄학의 기초", weakness:3, archetype:"knight", palette:"violet", accessory:"mirror", book:3,
    sourceNote:"범죄학의 기초 2강 · 고전주의 학파 + 심화 (11/12)",
    explanation:"고전주의는 모든 사람이 똑같이 합리적이라고 가정해서 범죄성의 개인차를 설명하지 못하고, 이 한계가 다음 강의의 실증주의로 이어집니다. 심화로, 전전두엽이 손상되면(1848년 피니어스 게이지) 비용과 이익을 따지는 추론이 약해져 억제가 약해질 수 있습니다. 형법 제10조는 심신상실자는 벌하지 않고 심신미약자는 형을 감경할 수 있다고 정합니다.",
    questions:[
      { id:"limits-q0", type:"mc", prompt:"고전주의 학파의 한계로 알맞은 것은?", options:["모든 사람이 똑같이 합리적이라고 가정한다","형벌의 확실성을 무시한다","고문을 옹호한다","범죄를 신분으로만 설명한다"], correctIndex:0 },
      { id:"limits-q1", type:"mc", prompt:"고전주의가 잘 설명하지 못하는 것은?", options:["범죄성의 개인차","형벌의 목적","죄형법정주의의 뜻","검거 확률의 효과"], correctIndex:0 },
      { id:"limits-q2", type:"mc", prompt:"고전주의의 한계에서 이어지는 다음 강의의 주제는?", options:["실증주의","공리주의","파놉티콘","한계 억제"], correctIndex:0 },
      { id:"limits-q3", type:"mc", prompt:"전전두엽이 손상되면 억제가 약해질 수 있는 이유는?", options:["비용과 이익을 따지는 추론이 약해지기 때문","검거 확률이 높아지기 때문","형벌이 가혹해지기 때문","신분이 바뀌기 때문"], correctIndex:0 },
      { id:"limits-q4", type:"mc", prompt:"형법 제10조에서 심신상실 상태의 행위는?", options:["벌하지 않는다","반드시 사형에 처한다","형을 더 무겁게 한다","재판 없이 풀어 준다"], correctIndex:0 },
      { id:"limits-q5", type:"mc", prompt:"형법 제10조에서 심신미약 상태의 행위는?", options:["형을 감경할 수 있다","벌하지 않는다","반드시 형을 가중한다","심신상실과 똑같이 취급한다"], correctIndex:0 }
    ],
    enemies:[
      { key:"limits-shadow", name:"합리의 그림자", topic:"고전주의의 한계", leader:true, q:["limits-q0","limits-q1","limits-q2"] },
      { key:"limits-dim-lobe", name:"꺼진 이마의 등불", topic:"전전두엽과 억제", q:["limits-q3","limits-k1"] },
      { key:"limits-article-ten", name:"제10조의 감정인", topic:"심신상실·심신미약", q:["limits-q4","limits-q5","limits-k0"] }
    ]
  },
  {
    id:"pomodoro", floorId:"memory", concept:"포모도로 기법", subject:"학습법 (예시)", weakness:1, archetype:"fixer", palette:"teal", accessory:"hourglass", book:11,
    explanation:"포모도로는 25분 집중과 5분 휴식을 한 세트로 반복하며, 집중 중에는 다른 일을 끼워 넣지 않는 기법입니다. 목적은 무작정 긴 공부가 아니라, 집중과 휴식의 리듬을 만드는 것입니다.",
    questions:[
      { id:"pomodoro-q0", type:"mc", prompt:"포모도로 기법의 기본 집중 시간으로 가장 잘 쓰이는 것은?", options:["25분","10분","60분","5분"], correctIndex:0 },
      { id:"pomodoro-q1", type:"mc", prompt:"한 포모도로 세션이 끝나면 보통 좋은 짧은 휴식은?", options:["5분","30분","휴식 없이 바로 다음","2시간"], correctIndex:0 },
      { id:"pomodoro-q2", type:"ox", prompt:"포모도로 집중 시간 동안에는 다른 일을 끼워 넣는 것이 좋다.", options:["O","X"], correctIndex:1 },
      { id:"pomodoro-q3", type:"mc", prompt:"포모도로를 쓰는 가장 큰 목적은?", options:["집중과 휴식의 리듬을 만드는 것","하루 전체를 한 과목에만 쓰는 것","시험 범위를 줄이는 것","암기 횟수를 기록하는 것"], correctIndex:0 }
    ],
    enemies:[
      { key:"pomodoro-clockwork", name:"태엽 토마토", topic:"집중·휴식 시간", leader:true, q:["pomodoro-q0","pomodoro-q1","pomodoro-k1"] },
      { key:"pomodoro-intruder", name:"끼어드는 알림", topic:"몰입과 목적", q:["pomodoro-q2","pomodoro-q3","pomodoro-k0"] }
    ]
  },
  {
    id:"active-recall", floorId:"memory", concept:"능동적 회상", subject:"학습법 (예시)", weakness:2, archetype:"scholar", palette:"amber", accessory:"quill", book:1,
    explanation:"능동적 회상은 자료를 닫고 기억에서 꺼내 보는 연습입니다. 다시 읽기나 하이라이트만으로는 '알게 된 느낌'만 부풀리기 쉽습니다. 백지에 써 보거나 문제로 점검하는 쪽이 기억을 더 강하게 만듭니다.",
    questions:[
      { id:"active-recall-q0", type:"mc", prompt:"능동적 회상에 가장 가까운 설명은?", options:["책을 닫고 기억에서 꺼내 보기","중요한 문장에 밑줄만 긋기","교과서를 여러 번 다시 읽기","형광펜으로 색만 칠하기"], correctIndex:0 },
      { id:"active-recall-q1", type:"ox", prompt:"교과서를 여러 번 읽기만 하는 것이 능동적 회상이다.", options:["O","X"], correctIndex:1 },
      { id:"active-recall-q2", type:"mc", prompt:"다음 중 능동적 회상에 가장 가까운 활동은?", options:["백지에 기억나는 대로 써 보기","색연필로 필기를 꾸미기","강의를 다시 틀어만 보기","요약본을 그대로 베껴 쓰기"], correctIndex:0 },
      { id:"active-recall-q3", type:"mc", prompt:"능동적 회상이 효과적인 이유는?", options:["기억에서 꺼내는 연습이 기억을 강화하기 때문","글씨를 예쁘게 쓰게 되기 때문","공부 시간이 길어지기 때문","같은 문장을 반복 필사하기 때문"], correctIndex:0 }
    ],
    enemies:[
      { key:"recall-echo", name:"덮인 책의 메아리", topic:"능동적 회상의 원리", leader:true, q:["active-recall-q0","active-recall-q3","active-recall-k1"] },
      { key:"recall-reread", name:"되풀이 읽기의 환영", topic:"회상과 재독 구별", q:["active-recall-q1","active-recall-q2","active-recall-k0"] }
    ]
  },
  {
    id:"spaced-repetition", floorId:"memory", concept:"간격 반복", subject:"학습법 (예시)", weakness:2, archetype:"puppet", palette:"rust", accessory:"gear", book:34,
    explanation:"간격 반복은 한 번에 몰아서 외우는 대신, 시간을 두고 다시 복습하는 방법입니다. 기억이 약간 희미해질 때 다시 꺼내 보면 학습 효과가 커집니다. 예: 1일 후, 3일 후, 1주일 후.",
    questions:[
      { id:"spaced-repetition-q0", type:"mc", prompt:"간격 반복의 핵심은?", options:["시간을 두고 다시 복습하기","하루 만에 몰아서 외우기","처음만 열심히 보고 끝내기","매일 새 내용만 공부하기"], correctIndex:0 },
      { id:"spaced-repetition-q1", type:"ox", prompt:"한 번에 몰아서 외운 뒤, 다시 보지 않아도 오래 기억된다.", options:["O","X"], correctIndex:1 },
      { id:"spaced-repetition-q2", type:"mc", prompt:"기억이 약간 희미해질 때쯤 다시 보는 이유는?", options:["조금 어려울 때 인출하는 쪽이 학습 효과가 커서","완전히 잊은 뒤에 보는 것이 항상 최고여서","같은 날 10번 반복하는 것이 가장 좋아서","복습은 적을수록 좋아서"], correctIndex:0 },
      { id:"spaced-repetition-q3", type:"mc", prompt:"간격 반복에 가장 가까운 계획은?", options:["1일 후, 3일 후, 1주일 후 다시 보기","오늘 밤 10번 반복하고 끝내기","시험 전날에만 모아서 보기","매주 새 단원만 공부하기"], correctIndex:0 }
    ],
    enemies:[
      { key:"spaced-sentinel", name:"망각 곡선의 파수꾼", topic:"간격 반복의 원리", leader:true, q:["spaced-repetition-q0","spaced-repetition-q2","spaced-repetition-k1"] },
      { key:"spaced-cram-night", name:"벼락치기의 밤", topic:"복습 간격 계획", q:["spaced-repetition-q1","spaced-repetition-q3","spaced-repetition-k0"] }
    ]
  },
  {
    id:"metacognition", floorId:"cognition", concept:"메타인지", subject:"학습법 (예시)", weakness:3, archetype:"mage", palette:"violet", accessory:"orb", book:28,
    explanation:"메타인지는 '내가 이것을 얼마나 이해하는지'를 알아차리는 능력입니다. 대충 읽었는데도 이미 안다고 느끼면 약점을 놓칩니다. 설명해 보거나 문제로 점검하고, 아직 모르는 것을 적어 두면 다음 공부를 잡기 쉬워집니다.",
    questions:[
      { id:"metacognition-q0", type:"mc", prompt:"메타인지를 가장 잘 설명한 말은?", options:["자신의 이해 상태를 알아차리는 것","암기가 빨라지는 속도","글씨를 예쁘게 쓰는 실력","수업 출석률"], correctIndex:0 },
      { id:"metacognition-q1", type:"ox", prompt:"대충 읽었는데도 '나는 이미 안다'고 느끼는 것은 메타인지가 정확한 상태다.", options:["O","X"], correctIndex:1 },
      { id:"metacognition-q2", type:"mc", prompt:"메타인지를 높이는 방법으로 가장 적절한 것은?", options:["내 말로 설명해 보거나 문제로 점검하기","같은 문장만 반복 필사하기","형광펜 색을 더 늘리기","강의 배속만 높이기"], correctIndex:0 },
      { id:"metacognition-q3", type:"mc", prompt:"공부 후 '아직 무엇을 모르는지' 적는 습관의 효과는?", options:["약점이 드러나 다음 공부를 잡기 쉬워서","시간만 버리는 일이라서","이미 아는 것만 적게 되도록 하려고","성적과는 관계가 없어서"], correctIndex:0 }
    ],
    enemies:[
      { key:"meta-mirror", name:"자기 점검의 거울", topic:"메타인지의 뜻", leader:true, q:["metacognition-q0","metacognition-q1","metacognition-k1"] },
      { key:"meta-scribe", name:"모름을 적는 서기", topic:"메타인지 높이기", q:["metacognition-q2","metacognition-q3","metacognition-k0"] }
    ]
  },
  {
    id:"defamation-truth", floorId:"criminal-law", concept:"명예훼손과 제310조", subject:"형법", weakness:2, archetype:"puppet", palette:"verdant", accessory:"lantern", book:6,
    sourceNote:"형법 · 명예에 관한 죄 (11/18)",
    explanation:"명예훼손죄(형법 제307조 제1항)의 '사실'은 진실한 사실만 뜻하지 않습니다. 허위라도 행위자가 진실이라고 알고 적시했다면 사실 적시 명예훼손으로 보고, 허위라는 인식은 엄격한 증명의 대상입니다. 판례는 '동성애자'라는 허위 적시와 기소유예·단순 징계 같은 아주 가벼운 처벌 전력 적시는 명예훼손으로 보았지만(O), '돌싱'(과거 혼인 전력) 적시는 명예훼손으로 보지 않았습니다(X). 제310조에 따라 진실성과 공익성이 있으면 위법성이 조각되는데, 입증 책임은 피고인에게 있고 자유로운 증명으로 족합니다(★). 이 조항은 군형법 제64조 제3항(상관 명예훼손)에도 유추적용됩니다(★). 진실이라는 증명이 없어도 진실이라고 믿은 데 상당한 이유가 있으면 위법성이 없고(책임 조각이 아님), 중요한 부분이 사실이면 세부에 약간의 오류가 있어도 허위로 보지 않습니다. 공공의 이익에는 사회 전반뿐 아니라 특정 사회집단의 이익도 들어갑니다.",
    questions:[
      { id:"defamation-truth-q0", type:"ox", prompt:"명예훼손죄(형법 제307조 제1항)에서 말하는 '사실'은 진실한 사실만을 뜻한다.", options:["O","X"], correctIndex:1 },
      { id:"defamation-truth-q1", type:"mc", prompt:"허위 사실을 적시했지만 행위자는 그것이 진실이라고 알고 있었다. 어떻게 보는가?", options:["허위 사실 적시 명예훼손(제307조 제2항)","사실 적시 명예훼손(제307조 제1항)","고의가 없으므로 언제나 무죄","모욕죄"], correctIndex:1 },
      { id:"defamation-truth-q2", type:"mc", prompt:"적시한 사실이 허위이고 행위자가 그 허위를 알았다는 점은 어떻게 증명해야 하는가?", options:["자유로운 증명으로 족하다","엄격한 증명이 필요하다","피고인의 소명으로 족하다","증명할 필요가 없다"], correctIndex:1 },
      { id:"defamation-truth-q3", type:"ox", prompt:"판례: 사실이 아닌데 다른 사람을 '동성애자'라고 적시하면 명예훼손이 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"defamation-truth-q4", type:"mc", prompt:"판례: 확정된 형이 아닌 기소유예·단순 징계 처분처럼 아주 가벼운 처벌 전력을 적시했다면?", options:["확정된 사실이 아니므로 명예훼손이 아니다","명예훼손이 성립한다","형이 확정된 경우에만 성립한다","가벼운 전력이므로 언제나 무죄다"], correctIndex:1 },
      { id:"defamation-truth-q5", type:"ox", prompt:"판례: 어떤 사람을 '돌싱'(과거 혼인 전력이 있음)이라고 적시한 것만으로 명예훼손이 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"defamation-truth-q6", type:"mc", prompt:"형법 제310조에 따라 위법성이 조각되려면 갖춰야 하는 것은?", options:["진실성과 공익성","진실성과 공연성","공익성과 피해자의 승낙","허위성과 공익성"], correctIndex:0 },
      { id:"defamation-truth-q7", type:"mc", prompt:"제310조의 진실성·공익성은 누가 입증해야 하는가?", options:["검사","피해자","피고인","법원"], correctIndex:2 },
      { id:"defamation-truth-q8", type:"ox", prompt:"형법 제310조는 군형법 제64조 제3항(상관 명예훼손)에도 유추적용된다.", options:["O","X"], correctIndex:0 },
      { id:"defamation-truth-q9", type:"mc", prompt:"진실이라는 증명은 없지만 진실이라고 믿은 데 상당한 이유가 있었다. 판례의 결론은?", options:["책임이 조각된다","형을 감경할 뿐 처벌한다","위법성이 없다(위법성 조각)","구성요건에 해당하지 않는다"], correctIndex:2 },
      { id:"defamation-truth-q10", type:"ox", prompt:"적시한 사실의 중요한 부분이 사실과 맞으면, 세부에 약간의 거짓이나 오류가 있어도 허위로 보지 않는다.", options:["O","X"], correctIndex:0 },
      { id:"defamation-truth-q11", type:"ox", prompt:"제310조의 '공공의 이익'에는 사회 전반의 이익만 해당하고, 특정 사회집단의 이익은 해당하지 않는다.", options:["O","X"], correctIndex:1 }
    ],
    enemies:[
      { key:"defamation-advocate", name:"제310조의 변론인", topic:"310조 입증·증명", leader:true, q:["defamation-truth-q6","defamation-truth-q7","defamation-truth-q8","defamation-truth-k0","defamation-truth-k1"] },
      { key:"defamation-rumormonger", name:"허위의 소문꾼", topic:"허위 인식·사실 적시 판례", q:["defamation-truth-q0","defamation-truth-q1","defamation-truth-q2","defamation-truth-q3","defamation-truth-q4","defamation-truth-q5","defamation-truth-q10"] },
      { key:"defamation-accuser", name:"공익을 내건 고발자", topic:"상당한 이유·공익 범주", q:["defamation-truth-q9","defamation-truth-q11"] }
    ]
  },
  {
    id:"insult", floorId:"criminal-law", concept:"모욕죄와 출판물 명예훼손", subject:"형법", weakness:2, archetype:"knight", palette:"crimson", accessory:"banner", book:10,
    sourceNote:"형법 · 모욕죄, 출판물 명예훼손 (11/23)",
    explanation:"모욕죄는 친고죄입니다. 무례하고 저속한 표현만으로는 성립하지 않고, 구체적 사실 없는 욕설처럼 '순화하고 순화해도 세다' 싶은 말이 모욕적 언사입니다. 집단을 모욕해도 구성원 개개인에 대한 모욕은 원칙적으로 아니지만, 개인이 특정되면 성립할 수 있고, 국가·자치단체는 대상이 아닙니다. 모욕적이면 구성요건은 성립해도 사회상규 범위 안이면 위법성이 없어 무죄입니다. 신문·잡지·라디오 같은 출판물로 명예를 훼손하면 가중처벌되지만, 비방할 목적이 있어야 하고 없으면 일반 명예훼손입니다.",
    questions:[
      { id:"insult-q0", type:"ox", prompt:"무례하고 저속한 표현이면 그것만으로 모욕죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"insult-q1", type:"ox", prompt:"판례: \"나이 처먹은 게 자랑이냐\"라는 말은 모욕죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"insult-q2", type:"ox", prompt:"판례: \"첩년\", \"개새끼\" 같은 욕설은 모욕죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"insult-q3", type:"mc", prompt:"구체적인 사실을 드러내지 않고 욕설만 했다. 문제되는 죄는?", options:["사실 적시 명예훼손죄","출판물에 의한 명예훼손죄","모욕죄","허위 사실 적시 명예훼손죄"], correctIndex:2 },
      { id:"insult-q4", type:"ox", prompt:"집단을 모욕하면 원칙적으로 그 집단 구성원 개개인에 대한 모욕죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"insult-q5", type:"ox", prompt:"집단을 향한 표현이라도 그 말로 구성원 개인이 특정되어 추론된다면 모욕죄가 성립할 수 있다.", options:["O","X"], correctIndex:0 },
      { id:"insult-q6", type:"ox", prompt:"국가나 지방자치단체도 모욕죄의 대상이 된다.", options:["O","X"], correctIndex:1 },
      { id:"insult-q7", type:"ox", prompt:"판례: 말이 아니라 사진 합성 같은 비언어적 방법으로 모욕해도 모욕죄가 성립할 수 있다.", options:["O","X"], correctIndex:0 },
      { id:"insult-q8", type:"ox", prompt:"판례: 사진에 개 얼굴을 합성했지만 그 용도가 얼굴을 가리는 처리였다면 모욕죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"insult-q9", type:"mc", prompt:"신문·잡지·라디오 같은 출판물을 이용해 명예를 훼손하면?", options:["형을 감경한다","가중처벌한다","일반 명예훼손과 똑같이 처벌한다","처벌하지 않는다"], correctIndex:1 },
      { id:"insult-q10", type:"ox", prompt:"출판물에 의한 명예훼손죄는 일반 명예훼손죄와 달리 비방할 목적이 있어야 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"insult-q11", type:"mc", prompt:"출판물로 남의 명예를 훼손했지만 비방할 목적이 없었다면?", options:["출판물에 의한 명예훼손죄가 그대로 성립한다","모욕죄가 성립한다","무죄다","일반 명예훼손죄로 본다"], correctIndex:3 }
    ],
    enemies:[
      { key:"insult-curser", name:"순화되지 않는 욕설", topic:"모욕적 언사·위법성", leader:true, q:["insult-q0","insult-q1","insult-q2","insult-q3","insult-k0","insult-k1"] },
      { key:"insult-crowd", name:"익명의 군중", topic:"집단 모욕·대상·합성", q:["insult-q4","insult-q5","insult-q6","insult-q7","insult-q8"] },
      { key:"insult-megaphone", name:"가중의 확성기", topic:"출판물 명예훼손", q:["insult-q9","insult-q10","insult-q11"] }
    ]
  },
  {
    id:"business-value", floorId:"criminal-law", concept:"업무방해죄와 업무의 보호가치", subject:"형법", weakness:2, archetype:"fixer", palette:"steel", accessory:"gear", book:32,
    sourceNote:"형법 · 업무방해죄(업무와 공무), 업무의 보호가치 (11/30)",
    explanation:"업무방해죄의 ‘업무’는 보호가치가 있어야 합니다. 업무의 기초가 된 계약이나 행정이 적법하지 않아도 성립할 수 있지만, 형사법을 어긴 업무는 보호가치가 없어 성립하지 않습니다(성매매 알선, 자격 없는 공인중개·의료행위, 직무 집행이 정지된 자의 직무). 반면 대여 계약이 만료된 자영업, 공유수면 허가는 못 받았지만 선착장 점유가 허가된 자영업, 의료자격 없는 자에게 고용된 의료인의 의료행위는 보호받습니다. 업무방해죄는 공무방해와 다르며, 위력으로 공무를 방해해도 판례는 업무방해죄를 인정하지 않습니다.",
    questions:[
      { id:"business-value-q0", type:"mc", prompt:"업무방해죄에서 ‘업무’로 보호받으려면 필요한 것은?", options:["영리를 목적으로 할 것","행정청의 허가를 받을 것","보호가치가 있을 것","계약서로 뒷받침될 것"], correctIndex:2 },
      { id:"business-value-q1", type:"ox", prompt:"판례: 대여 계약이 만료된 자영업을 방해한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"business-value-q2", type:"ox", prompt:"판례: 성매매 알선 업무를 방해한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"business-value-q3", type:"ox", prompt:"판례: 위력으로 공무를 방해한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"business-value-q4", type:"mc", prompt:"다음 중 업무방해죄가 성립하는 것은?", options:["성매매 알선 업무를 방해한 경우","공인중개 자격 없는 자의 공인중개 업무를 방해한 경우","직무 집행이 정지된 자의 직무를 방해한 경우","대여 계약이 만료된 자영업을 방해한 경우"], correctIndex:3 },
      { id:"business-value-q5", type:"mc", prompt:"다음 중 업무방해죄가 성립하지 않는 것은?", options:["대여 계약이 만료된 자영업을 방해한 경우","의료 자격 없는 자의 의료행위를 방해한 경우","의료자격 없는 자에게 고용된 의료인의 의료행위를 방해한 경우","기초가 된 계약은 적법하지 않지만 형사법은 어기지 않은 업무를 방해한 경우"], correctIndex:1 },
      { id:"business-value-q6", type:"short", prompt:"의료자격 없는 자에게 (    )된 의료인의 의료행위를 방해하면 업무방해죄가 성립한다.", answer:"고용", accept:["고용된","고용 된"] },
      { id:"business-value-q7", type:"ox", prompt:"업무의 기초가 된 계약이나 행정이 적법하지 않으면 업무방해죄는 언제나 성립하지 않는다.", options:["O","X"], correctIndex:1 },
      { id:"business-value-q8", type:"ox", prompt:"업무의 기초가 된 계약이 적법하지 않더라도, 형사법을 어긴 업무가 아니라면 업무방해죄가 성립할 수 있다.", options:["O","X"], correctIndex:0 },
      { id:"business-value-q9", type:"ox", prompt:"판례: 의료 자격 없는 자의 의료행위를 방해한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"business-value-q10", type:"ox", prompt:"직무 집행이 정지된 자의 직무는 보호가치가 없어 이를 방해해도 업무방해죄가 성립하지 않는다.", options:["O","X"], correctIndex:0 },
      { id:"business-value-q11", type:"ox", prompt:"판례: 의료자격 없는 자에게 고용된 의료인의 의료행위를 방해한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"business-value-q12", type:"ox", prompt:"판례: 공유수면 사용 허가는 받지 못했지만 선착장 점유가 허가된 자영업을 방해한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0 }
    ],
    enemies:[
      { key:"business-value-force", name:"공무를 가린 위력", topic:"업무방해죄와 공무방해죄", leader:true, model:"orc_brute", q:["business-value-q0","business-value-q3","business-value-q4","business-value-q5","business-value-k0","business-value-k1"] },
      { key:"business-value-shop", name:"만료된 계약의 가게", topic:"보호받는 업무", model:"goblin", q:["business-value-q1","business-value-q6","business-value-q7","business-value-q8","business-value-q11","business-value-q12"] },
      { key:"business-value-broker", name:"무허가 중개인", topic:"보호가치 없는 업무", model:"puppet_hooded", q:["business-value-q2","business-value-q9","business-value-q10"] }
    ]
  },
  {
    id:"credit-bid", floorId:"criminal-law", concept:"신용훼손·장애업무방해·입찰방해", subject:"형법", weakness:2, archetype:"mage", palette:"violet", accessory:"chain", book:13,
    sourceNote:"형법 · 신용훼손, 컴퓨터 등 장애업무방해, 경매·입찰방해 (11/30)",
    explanation:"신용훼손죄의 ‘신용’은 지불 의사와 지불 능력에 한정되고 상품의 품질·가격과는 무관하며, 소문이 사실이라면 성립하지 않습니다. 컴퓨터 등 장애업무방해죄는 컴퓨터에 입력하는 방법으로 방해해야 하며, 컴퓨터 장애는 실제로 발생해야 하지만 그로 인한 업무방해는 위험으로 충분합니다. 경매·입찰방해죄는 입찰의 공정에 영향을 준 담합이어야 성립하고, 담합이 있어도 공정에 영향이 없으면 성립하지 않으며, 미수범은 처벌하지 않습니다.",
    questions:[
      { id:"credit-bid-q0", type:"mc", prompt:"신용훼손죄에서 말하는 ‘신용’에 해당하는 것은?", options:["퀵서비스의 신속성과 친절","지불 의사와 지불 능력","상품의 품질","상품의 가격"], correctIndex:1 },
      { id:"credit-bid-q1", type:"ox", prompt:"판례: ‘연체이자 대납’이라는 소문을 퍼뜨린 경우 신용훼손죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"credit-bid-q2", type:"ox", prompt:"판례: ‘집도 없는 과부’라는 소문이 사실이라면 신용훼손죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"credit-bid-q3", type:"ox", prompt:"판례: 공용 PC에 비밀번호를 걸거나 변경한 경우 컴퓨터 등 장애업무방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"credit-bid-q4", type:"ox", prompt:"판례: 비밀번호를 알려 주지 않은 경우(비밀번호 미고지) 컴퓨터 등 장애업무방해죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"credit-bid-q5", type:"ox", prompt:"판례: 이용자의 동의로 설치된 프로그램이 그 컴퓨터에서 광고를 삽입하거나 이미 삽입된 광고를 대체한 경우 컴퓨터 등 장애업무방해죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"credit-bid-q6", type:"ox", prompt:"판례: 일부 담합이 입찰의 공정에 영향을 주었다면 경매·입찰방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"credit-bid-q7", type:"ox", prompt:"판례: 일부 담합을 했지만 입찰의 공정에 영향이 없는 경우에도 경매·입찰방해죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"credit-bid-q8", type:"ox", prompt:"판례: 담합을 했고 경쟁에도 영향이 있었다면 실이득이 없어도 경매·입찰방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"credit-bid-q9", type:"ox", prompt:"판례: 경매·입찰이 아닌 추첨을 방해한 경우 경매·입찰방해죄가 성립한다(업무방해죄는 별론으로 한다).", options:["O","X"], correctIndex:1 },
      { id:"credit-bid-q10", type:"ox", prompt:"판례: 입찰이 존재하는 것처럼 증빙을 위조한 경우(입찰 미존재) 경매·입찰방해죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"credit-bid-q11", type:"ox", prompt:"경매·입찰방해죄는 미수범을 처벌하지 않는다.", options:["O","X"], correctIndex:0 },
      { id:"credit-bid-q12", type:"mc", prompt:"판례상 경매·입찰방해죄가 성립하지 않는다고 볼 수 있는 단서는?", options:["입찰에서 자유로운 경쟁이 이뤄졌다는 언급","부당한 영향이 있었다는 언급만 있는 경우","담합과 경쟁 영향이 있었으나 실이득이 없었다는 언급","일부 담합이 있었다는 언급"], correctIndex:0 }
    ],
    enemies:[
      { key:"credit-bid-server", name:"멈춰 선 서버", topic:"컴퓨터 등 장애업무방해죄", leader:true, model:"server", q:["credit-bid-q3","credit-bid-q4","credit-bid-q5","credit-bid-k0","credit-bid-k1"] },
      { key:"credit-bid-rumor", name:"지불 능력의 소문꾼", topic:"신용훼손죄", model:"blob_bird", q:["credit-bid-q0","credit-bid-q1","credit-bid-q2"] },
      { key:"credit-bid-colluder", name:"담합한 입찰자", topic:"경매·입찰방해죄", model:"demon", q:["credit-bid-q6","credit-bid-q7","credit-bid-q8","credit-bid-q9","credit-bid-q10","credit-bid-q11","credit-bid-q12"] }
    ]
  },
  {
    id:"business-means", floorId:"criminal-law", concept:"업무방해죄의 위계와 위력", subject:"형법", weakness:2, archetype:"scholar", palette:"teal", accessory:"mirror", book:24,
    sourceNote:"형법 · 업무방해죄 요건 2(위계)·요건 3(위력) (12/01)",
    explanation:"위계는 상대를 속여 판단을 그르치게 하는 방법입니다. 우리나라 공무는 업무방해죄가 아니라 공무방해로 다루고, 외국 공무는 업무방해죄가 성립합니다. 삼성전자 톨게이트 성능평가 조작도 성립하고, 전자투표의 컴퓨터는 수단일 뿐이라 컴퓨터 등 장애업무방해죄로 바뀌지 않습니다. 대학 업무는 사립이면 업무방해, 국립이면 공무방해입니다. 그 조작이 없었더라도 자격이 충분했을 것이라는 이유로 성립이 부정되지는 않습니다. 다만 족집게 예상문제 적중처럼 속임이 아닌 경우, 자기 자신을 속이는 경우, 은행 직원이 추궁할 권한이 없는 사항을 속인 경우는 위계가 아닙니다. 위력은 상대의 자유의사를 제압할 만한 힘으로, 광고주에 대한 집단 항의나 업무가 불가능한 전화 테러는 성립하고, 해임·책임에 대한 압박이나 실질적 압박이 없는 상사의 심리적 부담은 성립하지 않으며, 압박의 강도와 피고인·피해자의 관계도 중요합니다.",
    questions:[
      { id:"business-means-q0", type:"mc", prompt:"위계로 업무를 방해한 경우, 다음 중 업무방해죄가 성립하는 것은?", options:["우리나라 공무원의 직무를 위계로 방해한 경우","외국 공무(미국 비자 발급 업무)를 위계로 방해한 경우","족집게 강사의 예상문제가 시험에 그대로 출제된 경우","은행 직원에게 분할 송금 사유를 속인 경우"], correctIndex:1 },
      { id:"business-means-q1", type:"ox", prompt:"판례: 미국 비자 발급(외국 공무)을 위해 허위 사실을 꾸며 보고한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"business-means-q2", type:"ox", prompt:"판례: 우리나라 공무를 위계로 방해한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"business-means-q3", type:"mc", prompt:"대학의 업무를 위계로 조작한 경우로 옳은 것은?", options:["사립대학은 업무방해, 국립대학은 공무방해","사립대학은 공무방해, 국립대학은 업무방해","사립·국립대학 모두 업무방해","사립·국립대학 모두 공무방해"], correctIndex:0 },
      { id:"business-means-q4", type:"ox", prompt:"판례: 논문에 공동저자를 끼워 넣는 조작으로 부교수 임용 심사를 속인 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"business-means-q5", type:"ox", prompt:"그러한 조작이 없었더라도 자격이 충분했다면, 위계에 의한 업무방해죄는 성립하지 않는다.", options:["O","X"], correctIndex:1 },
      { id:"business-means-q6", type:"ox", prompt:"판례: 산업기능요원으로 부정 편입한 경우 위계에 의한 공무집행방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"business-means-q7", type:"ox", prompt:"판례: 개인택시 면허 신청서를 조작한 경우 위계에 의한 공무집행방해죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"business-means-q8", type:"ox", prompt:"판례: 족집게 강사가 순수하게 예상문제를 적중시킨 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"business-means-q9", type:"ox", prompt:"자기 자신을 속이는 것은 불가능하므로 위계에 해당하지 않는다.", options:["O","X"], correctIndex:0 },
      { id:"business-means-q10", type:"ox", prompt:"판례: 은행 직원에게 자산 관리자나 분할 송금 사유 등을 속인 경우, 은행 직원은 이를 추궁할 권한이 없어도 위계로 인한 업무방해죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"business-means-q11", type:"ox", prompt:"판례: 특정 신문사의 광고주들에 대한 집단 항의로 광고를 중단하게 한 경우 위력에 의한 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"business-means-q12", type:"ox", prompt:"판례: 업무가 불가능할 정도의 전화 테러로 채무 이행을 종용한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"business-means-q13", type:"ox", prompt:"판례: 해임에 대한 압박과 욕설만 있었던 경우 위력에 의한 업무방해죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"business-means-q14", type:"ox", prompt:"광고주에 대한 집단 항의로 광고를 중단하게 한 사안에서, 신문사도 업무방해죄의 피해자가 된다.", options:["O","X"], correctIndex:1 },
      { id:"business-means-q15", type:"mc", prompt:"위력에 의한 업무방해를 판단할 때, 전체적으로 중요하게 보는 것은?", options:["압박의 강도와 피고인·피해자의 관계","피해자의 직업과 소득","피고인의 전과","업무의 영리성"], correctIndex:0 },
      { id:"business-means-q16", type:"ox", prompt:"판례: 삼성전자 톨게이트 성능평가를 조작한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"business-means-q17", type:"ox", prompt:"판례: 전자투표에 사용된 컴퓨터를 업무방해의 수단으로 쓴 경우, 위계에 의한 업무방해죄가 아니라 컴퓨터 등 장애업무방해죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"business-means-q18", type:"ox", prompt:"판례(2003도5004): 폐원 신고를 하게 한 경우 위력에 의한 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"business-means-q19", type:"ox", prompt:"판례(2010도9186): 휴원 기간을 연장한 경우 위력에 의한 업무방해죄가 성립한다.", options:["O","X"], correctIndex:1 }
    ],
    enemies:[
      { key:"business-means-impostor", name:"공무를 사칭한 위계", topic:"위계: 공무와 업무의 구분", leader:true, model:"ninja_brute", q:["business-means-q0","business-means-q1","business-means-q2","business-means-q3","business-means-q16","business-means-k0","business-means-k1"] },
      { key:"business-means-checkpoint", name:"구멍 난 심사대", topic:"위계: 속임과 심사", model:"checkpoint", q:["business-means-q4","business-means-q5","business-means-q6","business-means-q7","business-means-q8","business-means-q9","business-means-q10","business-means-q17"] },
      { key:"business-means-caller", name:"끊이지 않는 전화벨", topic:"위력에 의한 업무방해", model:"phone", q:["business-means-q11","business-means-q12","business-means-q13","business-means-q14","business-means-q15","business-means-q18","business-means-q19"] }
    ]
  },
  {
    id:"business-dispute", floorId:"criminal-law", concept:"업무방해죄와 쟁의행위", subject:"형법", weakness:2, archetype:"knight", palette:"rust", accessory:"banner", book:35,
    sourceNote:"형법 · 업무방해죄 요건 4(쟁의행위) (12/02)",
    explanation:"쟁의행위는 목적과 절차가 정당해야 합니다. 구조조정에 반대하는 목적의 쟁의, 찬반투표를 거치지 않은 쟁의, 노동쟁의 조정신청을 하지 않은 쟁의는 업무방해죄가 성립합니다. 반면 찬반투표를 위한 작업 중단은 성립하지 않고, 서면 신고 의무를 지키지 않은 쟁의도 과태료로 따로 제재할 뿐 업무방해죄는 성립하지 않습니다. 과거 판례는 쟁의행위를 위력에 해당하지만 위법성이 조각되어 무죄라고 보았고, 현재는 업무방해죄의 구성요건에 해당하지 않아 무죄로 봅니다. 쟁의에 대항하는 적법한 직장폐쇄 뒤에 퇴거 요청에 불응하면 퇴거불응죄, 침입하면 주거침입죄가 성립합니다.",
    questions:[
      { id:"business-dispute-q0", type:"mc", prompt:"쟁의행위 중 업무방해죄가 성립하는 것은?", options:["찬반투표를 위한 작업 중단","서면 신고 의무를 지키지 않은 쟁의","노동쟁의 조정신청 없이 한 쟁의","적법한 직장폐쇄에서 퇴거 요청에 불응한 경우"], correctIndex:2 },
      { id:"business-dispute-q1", type:"ox", prompt:"판례: 구조조정에 반대하는 목적으로 쟁의를 한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"business-dispute-q2", type:"ox", prompt:"판례: 찬반투표를 거치지 않고 쟁의를 한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"business-dispute-q3", type:"ox", prompt:"판례: 노동쟁의 조정신청 없이 쟁의를 한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"business-dispute-q4", type:"mc", prompt:"쟁의행위 중 업무방해죄가 성립하지 않는 것은?", options:["구조조정에 반대하는 목적의 쟁의","찬반투표를 거치지 않은 쟁의","노동쟁의 조정신청 없이 한 쟁의","찬반투표를 위한 작업 중단"], correctIndex:3 },
      { id:"business-dispute-q5", type:"ox", prompt:"판례: 찬반투표를 하기 위해 작업을 중단한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"business-dispute-q6", type:"ox", prompt:"판례: 서면 신고 의무를 지키지 않고 쟁의를 한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"business-dispute-q7", type:"ox", prompt:"서면 신고 의무를 어긴 쟁의는 과태료로 따로 제재할 뿐, 그것만으로 업무방해죄가 성립하지는 않는다.", options:["O","X"], correctIndex:0 },
      { id:"business-dispute-q8", type:"mc", prompt:"무죄가 되는 쟁의행위에 대한 과거 판례의 설명은?", options:["위력에 해당하지만 위법성이 조각되어 무죄","업무방해죄의 구성요건에 해당하지 않아 무죄","구성요건에 해당하고 위법성도 있어 유죄","위력에 해당하지 않지만 책임이 조각되어 무죄"], correctIndex:0 },
      { id:"business-dispute-q9", type:"mc", prompt:"무죄가 되는 쟁의행위에 대한 현재 판례의 설명은?", options:["위력에 해당하지만 위법성이 조각되어 무죄","업무방해죄의 구성요건에 해당하지 않아 무죄","구성요건에 해당하고 위법성도 있어 유죄","위력에 해당하지 않지만 책임이 조각되어 무죄"], correctIndex:1 },
      { id:"business-dispute-q10", type:"short", prompt:"현재 판례는 무죄가 되는 쟁의행위를 업무방해죄의 (    )에 해당하지 않는 것으로 본다.", answer:"구성요건", accept:["구성요건에","구성 요건"] },
      { id:"business-dispute-q11", type:"mc", prompt:"쟁의에 대항한 적법한 직장폐쇄 뒤, 퇴거 요청에 불응한 경우 성립하는 죄는?", options:["퇴거불응죄","주거침입죄","업무방해죄","재물손괴죄"], correctIndex:0 },
      { id:"business-dispute-q12", type:"ox", prompt:"판례: 적법한 직장폐쇄 뒤 사업장에 들어간 경우 주거침입죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"business-dispute-q13", type:"ox", prompt:"적법한 직장폐쇄 뒤 퇴거 요청에 불응한 경우에는 주거침입죄가 성립한다.", options:["O","X"], correctIndex:1 }
    ],
    enemies:[
      { key:"business-dispute-banner", name:"구호를 외치는 깃발", topic:"쟁의의 목적과 절차", leader:true, model:"banner", q:["business-dispute-q0","business-dispute-q1","business-dispute-q2","business-dispute-q3","business-dispute-k0","business-dispute-k1"] },
      { key:"business-dispute-stoppage", name:"멈춰 선 작업장", topic:"성립하지 않는 쟁의와 판례의 변화", model:"workshop", q:["business-dispute-q4","business-dispute-q5","business-dispute-q6","business-dispute-q7","business-dispute-q8","business-dispute-q9","business-dispute-q10"] },
      { key:"business-dispute-gate", name:"굳게 닫힌 철문", topic:"직장폐쇄와 퇴거·침입", model:"gate", q:["business-dispute-q11","business-dispute-q12","business-dispute-q13"] }
    ]
  },
  {
    id:"residence-intrusion", floorId:"criminal-law", concept:"주거침입죄와 퇴거불응죄", subject:"형법", weakness:2, archetype:"scholar", palette:"bone", accessory:"cage", book:15,
    sourceNote:"형법 · 주거침입죄와 퇴거불응죄 (12/05)",
    explanation:"주거침입죄의 보호법익은 주거권이 아니라 주거의 사실상 평온이라, 집주인도 세입자의 집에 들어가면 주거침입죄가 됩니다. 정원·마당·건물 복도·엘리베이터 같은 위요지도 주거 구역입니다. 출입 목적을 속인 경우(도청장치 설치 위장 손님), 무인 편의점 절도 목적 출입, 계약이 해제된 건물에 매도인이 들어간 경우는 평온이 깨지지 않았거나 보호받을 평온이 사라져 성립하지 않습니다. 착각한 승낙은 누구에게 떨어졌는지가 갈래입니다: 남편인 줄 알고 연 화장실 문은 낯선 남자에게 한 승낙이 아니라 성립하고, 원래 드나들 수 있는 식당에 목적만 숨기고 들어간 사람은 출입을 막지 않았으니 본인에게 한 승낙이라 성립하지 않습니다. 실행의 착수는 문고리를 잡아당기거나 창문을 여는 때(몸이 들어갈 필요 없음, 초인종 확인은 아님)이고, 신체 일부만 들어가도 기수입니다. 퇴거불응죄는 적법하게 또는 과실로 들어간 사람에게만 성립해 주거침입죄와 동시에 성립할 수 없고, 모텔의 퇴거 불응은 성립하지만 일반적인 주거 점유 계약은 아닙니다. 두 죄 모두 미수범을 처벌합니다.",
    questions:[
      { id:"residence-intrusion-q0", type:"mc", prompt:"집주인이 세입자가 사는 집에 함부로 들어가도 주거침입죄가 성립하는 이유는?", options:["보호법익이 주거의 사실상 평온이기 때문","보호법익이 주거권이기 때문","퇴거불응죄와 동시에 성립하기 때문","위요지가 주거 구역이기 때문"], correctIndex:0,
        alt:[ { prompt:"주거침입죄의 보호법익으로 옳은 것은?", options:["주거의 사실상 평온","주거권","소유권","계약상 점유권"], correctIndex:0 } ] },
      { id:"residence-intrusion-q1", type:"ox", prompt:"정원·마당·건물 복도·엘리베이터 같은 위요지도 주거침입죄의 주거 구역으로 본다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"건물 복도나 엘리베이터는 집 안이 아니므로 주거침입죄의 주거 구역이 아니다.", correctIndex:1 } ] },
      { id:"residence-intrusion-q2", type:"ox", prompt:"판례: 도청장치를 설치하려고 손님인 척 출입 목적을 속이고 들어간 경우 주거침입죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"residence-intrusion-q3", type:"ox", prompt:"판례: 무인 편의점에 절도 목적으로 들어간 경우 주거침입죄가 성립한다(절도죄는 별론).", options:["O","X"], correctIndex:1 },
      { id:"residence-intrusion-q4", type:"ox", prompt:"판례: 매수인이 계약을 해제한 뒤 잠가 둔 건물에 매도인이 들어간 경우 주거침입죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"residence-intrusion-q5", type:"mc", prompt:"주거침입죄의 실행의 착수가 인정되는 때는?", options:["신체 일부가 집 안으로 들어간 때","문고리를 잡아당기거나 창문을 연 때","초인종을 눌러 사람이 있는지 확인한 때","퇴거 요구를 받은 때"], correctIndex:1,
        alt:[ { prompt:"주거침입죄가 기수에 이르는 때는?", correctIndex:0 } ] },
      { id:"residence-intrusion-q6", type:"ox", prompt:"주거침입죄의 실행의 착수에는 몸이 들어가는 구성요건 일부의 실현까지 필요하지 않다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"주거침입죄의 실행의 착수가 인정되려면 몸의 일부라도 집 안에 들어가야 한다.", correctIndex:1 } ] },
      { id:"residence-intrusion-q7", type:"ox", prompt:"판례: 문 손잡이를 당겨 본 경우 주거침입죄의 실행의 착수가 인정된다.", options:["O","X"], correctIndex:0 },
      { id:"residence-intrusion-q8", type:"ox", prompt:"판례: 초인종을 눌러 사람이 있는지 확인한 경우 주거침입죄의 실행의 착수가 인정된다.", options:["O","X"], correctIndex:1 },
      { id:"residence-intrusion-q9", type:"short", prompt:"주거침입죄는 신체의 (    )만 주거 안으로 들어가도 기수가 된다.", answer:"일부", accept:["일부분","신체일부"] },
      { id:"residence-intrusion-q10", type:"ox", prompt:"판례: 평소 출입이 허용되던 곳이라도 거주자·관리인이 명시적으로 반대하는데 들어간 경우 주거침입죄가 인정된다.", options:["O","X"], correctIndex:0 },
      { id:"residence-intrusion-q11", type:"ox", prompt:"주거침입죄와 퇴거불응죄는 동시에 성립할 수 있다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"주거침입죄와 퇴거불응죄는 동시에 성립할 수 없다.", correctIndex:0 } ] },
      { id:"residence-intrusion-q12", type:"mc", prompt:"퇴거불응죄가 성립할 수 있는 사람은?", options:["처음부터 거주자 의사에 반해 들어간 사람","적법하게 또는 과실로 들어간 사람","문고리만 당겨 본 사람","초인종만 누른 사람"], correctIndex:1 },
      { id:"residence-intrusion-q13", type:"ox", prompt:"판례: 모텔 투숙객이 퇴거 요구에 불응한 경우 퇴거불응죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"residence-intrusion-q14", type:"ox", prompt:"판례: 일반적인 주거 점유 계약에서 퇴거 요구에 불응한 경우 퇴거불응죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"residence-intrusion-q15", type:"ox", prompt:"주거침입죄와 퇴거불응죄는 미수범을 처벌한다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"퇴거불응죄는 미수범을 처벌하지 않는다.", correctIndex:1 } ] },
      { id:"residence-intrusion-q16", type:"ox", prompt:"판례: 공동거주자 중 한 사람이 출입을 막자 다른 공동거주자가 강제로 들어간 경우 주거침입죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"residence-intrusion-q17", type:"ox", prompt:"판례: 출입을 막힌 공동거주자와 함께 강제로 들어간 동행인에게는 주거침입죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"residence-intrusion-q18", type:"ox", prompt:"판례: 일반 타워크레인에 올라가 점거한 경우 주거침입죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"residence-intrusion-q19", type:"ox", prompt:"판례: 공중화장실에서 피해자가 남편인 줄 착각하고 문을 열어 주자 낯선 남자가 들어간 경우 주거침입죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"residence-intrusion-q20", type:"mc", prompt:"공중화장실 사건(남편인 줄 알고 문을 열어 줌)은 유죄, 도청장치를 설치하려고 식당에 들어간 사건은 무죄가 된 이유는?", options:["승낙이 누구에게 떨어졌는지(기망 대상)가 달라서","실행의 착수가 있었는지가 달라서","위요지인지가 달라서","퇴거 요구가 있었는지가 달라서"], correctIndex:0,
        alt:[ { type:"ox", prompt:"원래 일반인이 드나드는 식당에 도청 목적을 숨기고 들어간 경우, 주인이 목적을 몰랐어도 출입을 막지 않았으므로 승낙은 그 사람 본인에게 떨어진 것으로 본다.", options:["O","X"], correctIndex:0 } ] }
    ],
    enemies:[
      { key:"residence-intrusion-guest", name:"평온을 깨는 불청객", topic:"보호법익: 주거의 평온", leader:true, model:"yeti", q:["residence-intrusion-q0","residence-intrusion-q1","residence-intrusion-q2","residence-intrusion-q3","residence-intrusion-q4","residence-intrusion-q18","residence-intrusion-q19","residence-intrusion-k0","residence-intrusion-k1"] },
      { key:"residence-intrusion-knob", name:"문고리를 당기는 손", topic:"실행의 착수와 기수", model:"imp", q:["residence-intrusion-q5","residence-intrusion-q6","residence-intrusion-q7","residence-intrusion-q8","residence-intrusion-q9","residence-intrusion-q10","residence-intrusion-q20"] },
      { key:"residence-intrusion-lodger", name:"버티는 투숙객", topic:"퇴거불응죄와 공동거주자", model:"mushroom_king", q:["residence-intrusion-q11","residence-intrusion-q12","residence-intrusion-q13","residence-intrusion-q14","residence-intrusion-q15","residence-intrusion-q16","residence-intrusion-q17"] }
    ]
  },
  /* 보스(2026-12-02 큐 양): 업무방해죄 파트 손님들의 책(책장·장서복)을 모두 모으면 책이 합쳐져 열린다. 전 범위를 변형해서 묻는다. 보스 책에서는 전설(L) 1장 + 준수한 등급 책장만(장서복 없음)
     boss.parts = 하위 손님 id. 기프트는 하위 손님 기프트가 각자 원래 확률로 나온다(api.js battleSettle). 책에서는 전설(L) 책장·장서복만 나온다 */
  {
    id:"business-boss", floorId:"criminal-law", concept:"업무방해죄의 대서고", subject:"형법", weakness:2, archetype:"mage", palette:"amber", accessory:"orb", book:25,
    boss:{ parts:["business-value","business-means","business-dispute"], title:"업무방해죄" },
    sourceNote:"형법 · 업무방해죄 요건 1~4 총정리 (보스)",
    explanation:"업무는 보호가치가 있어야 하고(형사법을 어긴 업무는 보호받지 못함, 계약 만료·고용된 의료인은 보호), 위력으로 공무를 방해해도 업무방해죄는 아닙니다. 위계는 상대를 속여 판단을 그르치게 하는 것으로, 우리 공무·국립대학은 공무방해, 외국 공무·사립대학은 업무방해입니다. 위력은 압박의 강도와 관계로 판단합니다. 쟁의행위는 목적·절차를 어기면(구조조정 반대, 찬반투표·조정신청 없음) 업무방해죄가 성립하고, 찬반투표를 위한 작업 중단과 서면 신고 위반(과태료)은 성립하지 않습니다. 적법한 직장폐쇄 뒤 퇴거 불응은 퇴거불응죄, 침입은 주거침입죄입니다.",
    questions:[
      { id:"business-boss-q0", type:"mc", prompt:"다음 중 업무방해죄의 ‘업무’로 보호받지 못하는 것은?", options:["대여 계약이 만료된 자영업","공유수면 허가는 없지만 선착장 점유가 허가된 자영업","성매매 알선 업무","의료자격 없는 자에게 고용된 의료인의 의료행위"], correctIndex:2 },
      { id:"business-boss-q1", type:"ox", prompt:"자격 없는 자의 공인중개 업무는 보호가치가 없어, 이를 방해해도 업무방해죄가 성립하지 않는다.", options:["O","X"], correctIndex:0 },
      { id:"business-boss-q2", type:"mc", prompt:"의료자격 없는 甲 본인의 의료행위와, 甲에게 고용된 의사 乙의 의료행위를 각각 방해했다. 업무방해죄가 성립하는 쪽은?", options:["甲의 의료행위만","乙의 의료행위만","甲과 乙 모두","둘 다 성립하지 않음"], correctIndex:1 },
      { id:"business-boss-q3", type:"short", prompt:"직무 집행이 정지된 자의 직무는 (    )가 없어, 방해해도 업무방해죄가 성립하지 않는다.", answer:"보호가치", accept:["보호 가치"] },
      { id:"business-boss-q4", type:"ox", prompt:"공유수면 사용 허가를 받지 못했다면, 선착장 점유가 허가된 자영업을 방해해도 업무방해죄는 성립하지 않는다.", options:["O","X"], correctIndex:1 },
      { id:"business-boss-q5", type:"mc", prompt:"업무방해죄와 공무에 관한 설명으로 옳은 것은?", options:["위력으로 공무를 방해하면 판례상 업무방해죄가 성립한다","위력으로 공무를 방해해도 판례는 업무방해죄를 인정하지 않는다","우리나라 공무를 위계로 방해하면 업무방해죄가 성립한다","공무는 언제나 업무방해죄의 업무에 포함된다"], correctIndex:1 },
      { id:"business-boss-q6", type:"ox", prompt:"판례: 대여 계약이 끝난 뒤에도 영업을 계속하던 자영업을 방해한 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"business-boss-q7", type:"ox", prompt:"업무의 기초가 된 계약이 적법하지 않다면, 형사법을 어기지 않은 업무라도 업무방해죄의 업무가 될 수 없다.", options:["O","X"], correctIndex:1 },
      { id:"business-boss-q8", type:"mc", prompt:"다음 중 위계에 의한 업무방해죄가 성립하지 않는 것은?", options:["미국 비자 발급(외국 공무)을 위해 허위 사실을 꾸며 보고한 경우","삼성전자 톨게이트 성능평가를 조작한 경우","족집게 강사가 순수하게 예상문제를 적중시킨 경우","논문에 공동저자를 끼워 넣어 부교수 임용 심사를 속인 경우"], correctIndex:2 },
      { id:"business-boss-q9", type:"ox", prompt:"대학 업무를 위계로 조작한 경우, 국립대학이라면 업무방해죄가 아니라 공무방해로 다룬다.", options:["O","X"], correctIndex:0 },
      { id:"business-boss-q10", type:"short", prompt:"위계는 상대를 (    ) 판단을 그르치게 하는 방법이다.", answer:"속여", accept:["속여서"] },
      { id:"business-boss-q11", type:"ox", prompt:"해임에 대한 압박과 욕설만 있었던 경우에는 위력에 의한 업무방해죄가 성립하지 않는다.", options:["O","X"], correctIndex:0 },
      { id:"business-boss-q12", type:"mc", prompt:"다음 중 위력에 의한 업무방해죄가 성립하는 것은?", options:["해임 압박과 욕설만 있었던 경우","업무가 불가능할 정도의 전화 테러로 채무 이행을 종용한 경우","휴원 기간을 연장한 경우(2010도9186)","실질적 압박이 없는 상사의 심리적 부담"], correctIndex:1 },
      { id:"business-boss-q13", type:"short", prompt:"전자투표에 쓰인 컴퓨터는 업무방해의 (    )일 뿐이므로, 컴퓨터 등 장애업무방해죄로 바뀌지 않는다.", answer:"수단", accept:["수단일뿐"] },
      { id:"business-boss-q14", type:"ox", prompt:"그러한 조작이 없었더라도 자격이 충분했다는 사정만으로는 위계에 의한 업무방해죄의 성립이 부정되지 않는다.", options:["O","X"], correctIndex:0 },
      { id:"business-boss-q15", type:"ox", prompt:"위력에 의한 업무방해를 판단할 때 피고인과 피해자의 관계는 고려하지 않고 압박의 강도만 본다.", options:["O","X"], correctIndex:1 },
      { id:"business-boss-q16", type:"mc", prompt:"다음 중 업무방해죄가 성립하지 않는 쟁의행위는?", options:["구조조정에 반대하는 목적의 쟁의","찬반투표를 거치지 않은 쟁의","서면 신고 의무를 지키지 않은 쟁의","노동쟁의 조정신청 없이 한 쟁의"], correctIndex:2 },
      { id:"business-boss-q17", type:"ox", prompt:"구조조정에 반대하는 목적의 쟁의는 업무방해죄가 성립하지 않는다.", options:["O","X"], correctIndex:1 },
      { id:"business-boss-q18", type:"ox", prompt:"판례: 찬반투표를 하려고 작업을 잠시 멈춘 경우 업무방해죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"business-boss-q19", type:"short", prompt:"서면 신고 의무를 지키지 않은 쟁의는 업무방해죄가 아니라 (    )로 따로 제재한다.", answer:"과태료", accept:["과태료처분"] },
      { id:"business-boss-q20", type:"mc", prompt:"과거 판례가 쟁의행위를 무죄로 본 이유는?", options:["업무방해죄의 구성요건에 해당하지 않아서","위력에 해당하지만 위법성이 조각되어서","책임이 조각되어서","처벌 규정이 없어서"], correctIndex:1 },
      { id:"business-boss-q21", type:"ox", prompt:"현재 판례는 무죄가 되는 쟁의행위를 ‘구성요건에는 해당하지만 위법성이 조각되는 것’으로 본다.", options:["O","X"], correctIndex:1 },
      { id:"business-boss-q22", type:"mc", prompt:"쟁의에 대항한 적법한 직장폐쇄 뒤의 행위와 성립하는 죄를 바르게 이은 것은?", options:["퇴거 요청에 불응 — 퇴거불응죄","사업장에 침입 — 퇴거불응죄","퇴거 요청에 불응 — 주거침입죄","사업장에 침입 — 업무방해죄"], correctIndex:0 },
      { id:"business-boss-q23", type:"ox", prompt:"적법한 직장폐쇄 뒤 사업장에 침입한 경우에는 퇴거불응죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"business-boss-q24", type:"mc", prompt:"다음 중 옳은 설명은?", options:["위력으로 공무를 방해하면 판례상 업무방해죄가 성립한다","서면 신고를 하지 않은 쟁의는 업무방해죄가 성립한다","적법한 직장폐쇄 뒤 사업장에 침입하면 주거침입죄가 성립한다","은행 직원이 추궁할 권한이 없어도 송금 사유를 속이면 위계가 된다"], correctIndex:2 }
    ],
    enemies:[
      { key:"business-boss-crown", name:"보호가치의 군주", topic:"업무의 보호가치와 공무", leader:true, model:"dragon", q:["business-boss-q0","business-boss-q1","business-boss-q2","business-boss-q3","business-boss-q4","business-boss-q5","business-boss-q6","business-boss-q7","business-boss-k0","business-boss-k1"] },
      { key:"business-boss-twin", name:"위계와 위력의 쌍두", topic:"위계와 위력", model:"wyvern", q:["business-boss-q8","business-boss-q9","business-boss-q10","business-boss-q11","business-boss-q12","business-boss-q13","business-boss-q14","business-boss-q15","business-boss-q24"] },
      { key:"business-boss-gate", name:"쟁의의 철문", topic:"쟁의행위와 직장폐쇄", model:"gate_boss", q:["business-boss-q16","business-boss-q17","business-boss-q18","business-boss-q19","business-boss-q20","business-boss-q21","business-boss-q22","business-boss-q23"] }
    ]
  },
  {
    id:"property-theft", floorId:"criminal-law", concept:"재산죄 일반론·절도죄·친족상도례", subject:"형법", weakness:2, archetype:"fixer", palette:"crimson", accessory:"chain", book:22,
    sourceNote:"형법 · 재산죄 일반론, 절도죄, 친족상도례 (12/06)",
    explanation:"재산죄는 영득죄(절도·강도·장물: 내게 재산 이득)와 비영득죄(손괴)로 나뉘고, 객체는 재물(절도·횡령·손괴)과 재산상 이익(배임·컴퓨터등사용사기)으로 갈리며, 강도·사기·공갈은 둘 다입니다. 배임죄·컴퓨터등사용사기죄는 재산상 이익만 객체라 장물죄의 본범이 될 수 없습니다. 재산상 이익은 비트코인을 포함해 법률상 적법 여부와 관계없이 경제적 가치가 있는 것 모두입니다. 현금카드를 강취해 돈을 뽑으면 절도죄가 따로 성립하지만 갈취했다면 따로 성립하지 않습니다. 절도는 타인 소유·타인 점유의 물건을 가져가는 것이고 형법상 점유는 민법상 점유와 다릅니다: 상속을 받았어도 사실상 지배가 넘어오기 전이면 점유가 없어 절도가 아닙니다. 공동점유는 서로 타인 점유이고, 상하점유는 상위자 단독 점유가 원칙이지만 신뢰로 처분이 위임되면 하위자 단독 점유라 횡령이 됩니다(배달기사·수금 직원·화물 운전수). 영득의 불법성은 영득 행위 자체만 보아, 반환청구권이 있는 물건도 남의 점유에서 가져가면 절도입니다. 신용카드·현금카드·도장은 쓰고 제자리에 두면 사용절도라 절도가 아니지만(뽑은 현금은 절도), 예금통장은 절도입니다. 친족상도례는 근친·원친 구분 없이 친고죄이고 사실혼·강도·손괴에는 적용되지 않으며, 친족 인식은 필요 없고 행위 시를 기준으로 합니다. 사돈, 편취하려고 한 무효 혼인, 소유자·점유자 중 한쪽만 친족인 경우, 친족 통장으로 이체한 경우(피해자는 금융기관)는 적용되지 않고, 사위와 장인, 행위 뒤 인지된 혼외자(인지는 출생 시로 소급)는 적용됩니다.",
    enemyHpMul:0.85,   /* 헷갈림 쌍 기믹이 무거워 적 체력을 조금 낮춤 (2026-12-09 시뮬 70%) */
    gimmick:{ confuse:{ pair:["property-theft-hand","property-theft-courier"], heal:0.15 } },
    questions:[
      { id:"property-theft-q0", type:"mc", prompt:"재산상 이익만을 객체로 하는 범죄는?", options:["절도죄","배임죄","손괴죄","횡령죄"], correctIndex:1,
        alt:[ { prompt:"재물만을 객체로 하는 범죄는?", options:["배임죄","컴퓨터등사용사기죄","횡령죄","사기죄"], correctIndex:2 } ] },
      { id:"property-theft-q1", type:"mc", prompt:"재물과 재산상 이익을 모두 객체로 하는 범죄가 아닌 것은?", options:["강도죄","사기죄","공갈죄","절도죄"], correctIndex:3 },
      { id:"property-theft-q2", type:"ox", prompt:"배임죄·컴퓨터등사용사기죄는 재산상 이익만 객체로 하므로 장물죄의 본범이 될 수 없다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"컴퓨터등사용사기죄로 얻은 것도 장물죄의 본범이 될 수 있다.", correctIndex:1 } ] },
      { id:"property-theft-q3", type:"ox", prompt:"재산상 이익은 법률상 적법한 것에 한정된다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"비트코인처럼 경제적 가치가 있는 것은 재산상 이익에 포함된다.", correctIndex:0 } ] },
      { id:"property-theft-q4", type:"ox", prompt:"손괴죄는 영득죄다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"절도·강도·장물죄는 영득죄, 손괴죄는 비영득죄다.", correctIndex:0 } ] },
      { id:"property-theft-q5", type:"ox", prompt:"판례: 현금카드를 강취해 현금을 인출한 경우 강도죄와 별도로 절도죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"property-theft-q6", type:"ox", prompt:"판례: 현금카드를 갈취해 현금을 인출한 경우 공갈죄와 별도로 절도죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"property-theft-q7", type:"ox", prompt:"형법상 점유는 민법상 점유와 같다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"형법상 점유와 민법상 점유는 다르다.", correctIndex:0 } ] },
      { id:"property-theft-q8", type:"ox", prompt:"판례: 사망한 동거남의 집에서, 상속인에게 아직 사실상 지배가 넘어가지 않은 물건을 승낙 없이 가져간 경우 절도죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"property-theft-q9", type:"mc", prompt:"상하 관계에서 물건을 함께 다룰 때 원칙적인 점유는?", options:["상위자 단독 점유","하위자 단독 점유","상위자·하위자 공동 점유","누구의 점유도 아님"], correctIndex:0,
        alt:[ { prompt:"상하 관계에서 하위자의 단독 점유가 인정되는 때는?", options:["상위자가 잠시 자리를 비운 때","하위자가 물건을 손에 쥔 때","신뢰로 처분이 위임된 때","둘이 함께 관리할 때"], correctIndex:2 } ] },
      { id:"property-theft-q10", type:"ox", prompt:"공동점유자 사이에서는 서로 상대방의 점유를 타인의 점유로 본다.", options:["O","X"], correctIndex:0 },
      { id:"property-theft-q11", type:"short", prompt:"같은 '탈취'라도 행위자에게 (    )가 있었는지에 따라 횡령과 절도가 갈린다.", answer:"점유", accept:["점유여부","점유 여부"] },
      { id:"property-theft-q12", type:"ox", prompt:"판례: 수탁받은 화물의 포장을 풀고 그 일부를 빼낸 경우 절도죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"property-theft-q13", type:"ox", prompt:"판례: 배달 기사가 배달 중인 음식을 빼돌린 경우 절도죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"property-theft-q14", type:"mc", prompt:"절도죄가 아니라 횡령죄가 되는 경우는?", options:["보관 계약 중인 가마니에서 쌀을 조금 빼낸 경우","수탁받은 화물을 풀고 일부를 빼낸 경우","가스회사 직원이 수금한 대금을 빼돌린 경우","반환청구권이 있는 물건을 남의 점유에서 가져온 경우"], correctIndex:2,
        alt:[ { prompt:"횡령죄가 아니라 절도죄가 되는 경우는?", options:["화물 운전수가 운전 도중 화물을 빼돌린 경우","보관 계약 중인 가마니에서 쌀을 조금 빼낸 경우","가스회사 직원이 수금한 대금을 빼돌린 경우","배달 기사가 배달 중인 음식을 빼돌린 경우"], correctIndex:1 } ] },
      { id:"property-theft-q15", type:"ox", prompt:"반환청구권이 있는 물건이라도 남이 점유하고 있는 것을 몰래 가져오면 절도죄가 된다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"영득의 불법성은 영득 행위 자체가 아니라 그 물건에 대한 권리 관계까지 따져서 정한다.", correctIndex:1 } ] },
      { id:"property-theft-q16", type:"ox", prompt:"판례: 남의 신용카드를 몰래 쓰고 제자리에 돌려놓은 경우 카드에 대한 절도죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"property-theft-q17", type:"ox", prompt:"판례: 남의 예금통장을 몰래 쓰고 제자리에 돌려놓은 경우 통장에 대한 절도죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"property-theft-q18", type:"ox", prompt:"판례: 남의 현금카드로 현금을 뽑고 카드를 제자리에 돌려놓은 경우, 뽑은 현금에 대해서는 절도죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"property-theft-q19", type:"ox", prompt:"친족상도례가 적용되면 근친·원친 구분 없이 친고죄가 된다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"친족상도례는 근친이면 형 면제, 원친이면 친고죄로 나뉜다.", correctIndex:1 } ] },
      { id:"property-theft-q20", type:"ox", prompt:"친족상도례는 사실혼 배우자 사이에도 적용된다.", options:["O","X"], correctIndex:1 },
      { id:"property-theft-q21", type:"mc", prompt:"친족상도례가 적용되지 않는 범죄는?", options:["절도죄","강도죄","횡령죄","장물죄"], correctIndex:1,
        alt:[ { prompt:"친족상도례가 적용되지 않는 범죄는?", options:["재물손괴죄","절도죄","횡령죄","장물죄"], correctIndex:0 } ] },
      { id:"property-theft-q22", type:"ox", prompt:"친족상도례가 적용되려면 행위자가 친족 관계를 알고 있어야 한다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"친족 관계는 객관적으로 있으면 되고, 행위자의 인식은 필요 없다.", correctIndex:0 } ] },
      { id:"property-theft-q23", type:"ox", prompt:"친족 관계는 행위 시를 기준으로 하므로, 그 뒤에 이혼해도 친족상도례가 적용된다.", options:["O","X"], correctIndex:0 },
      { id:"property-theft-q24", type:"mc", prompt:"친족상도례가 적용되는 경우는?", options:["피해자와 피고인이 사돈인 경우","사위가 장인의 재물을 훔친 경우","편취하려고 혼인했다가 혼인이 무효가 된 경우","소유자와 점유자 중 한쪽만 친족인 물건을 훔친 경우"], correctIndex:1,
        alt:[ { prompt:"친족상도례가 적용되지 않는 경우는?", options:["사위가 장인의 재물을 훔친 경우","행위 뒤 인지된 혼외자인 경우","피해자와 피고인이 사돈인 경우","행위 뒤 이혼한 배우자인 경우"], correctIndex:2 } ] },
      { id:"property-theft-q25", type:"ox", prompt:"행위 뒤에 인지된 혼외자에게도 친족상도례가 적용된다.", options:["O","X"], correctIndex:0 },
      { id:"property-theft-q26", type:"ox", prompt:"친족의 예금통장을 훔쳐 현금을 이체하고 신용카드를 쓴 경우 친족상도례가 적용된다.", options:["O","X"], correctIndex:1 },
      { id:"property-theft-q27", type:"short", prompt:"친족의 예금통장을 훔쳐 현금을 이체한 경우 친족상도례가 적용되지 않는 것은, 피해자를 친족이 아니라 (    )으로 보기 때문이다.", answer:"금융기관", accept:["은행"] }
    ],
    enemies:[
      { key:"property-theft-hand", name:"점유를 넘보는 손", topic:"절도죄: 타인의 점유와 불법영득의사", leader:true, model:"skeleton_rogue", q:["property-theft-q5","property-theft-q6","property-theft-q7","property-theft-q8","property-theft-q12","property-theft-q15","property-theft-q16","property-theft-q17","property-theft-q18","property-theft-k0","property-theft-k1"] },
      { key:"property-theft-courier", name:"맡은 짐을 삼키는 여우", topic:"점유의 타인성과 재산죄의 객체", model:"fox", q:["property-theft-q0","property-theft-q1","property-theft-q2","property-theft-q3","property-theft-q4","property-theft-q9","property-theft-q10","property-theft-q11","property-theft-q13","property-theft-q14"] },
      { key:"property-theft-kin", name:"핏줄의 자물쇠", topic:"친족상도례", model:"kinlock", q:["property-theft-q19","property-theft-q20","property-theft-q21","property-theft-q22","property-theft-q23","property-theft-q24","property-theft-q25","property-theft-q26","property-theft-q27"] }
    ]
  },
  {
    id:"theft-intent", floorId:"criminal-law", concept:"불법영득의사·절도의 객체·착수와 기수", subject:"형법", weakness:2, archetype:"beast", palette:"steel", accessory:"hourglass", book:17,
    sourceNote:"형법 · 절도죄: 불법영득의사, 타인 점유·타인 소유, 명의신탁, 착수와 기수 (12/09)",
    explanation:"불법영득의사가 있어야 절도입니다. 도주용 오토바이를 쓰고 돌려주지 않거나, 휴대전화를 쓰고 알리지 않은 채 정문 화분 밑에 두고 가거나, 점유자의 뜻에 반해 리스 차량을 강제로 가져가 반환했다면(소유자 승낙이 추정돼도) 인정됩니다. 살해 증거를 없애려고, 항의 표시로 비자금 서류를, 강간 목적으로 손가방을, 부족한 총기를 채우려고 가져간 경우와 사격장에서 총기를 지닌 채 달아난 경우는 인정되지 않습니다. 점유는 대체로 원주인의 시야(인지)가 기준입니다: 당구장에 떨어진 금반지는 당구장 주인의 점유, 착용해 보겠다며 받은 금목걸이를 걸고 달아나면 사기가 아니라 절도, 묘 관리만 맡은 관리인이 석등을 가져가도 절도, 남의 땅에 허락 없이 심은 나무는 토지 소유자의 것입니다. 정보(도면 출력)와 전화의 송수신 기능은 재물이 아니고, 지하철·고속버스에 두고 내린 물건은 점유이탈물(운전자가 실제로 발견하면 절도), 피해자가 내어 준 오토바이를 타고 달아나면 절도가 아니며(횡령 별론), 어업권자가 따로 있어도 자연 번식 중인 조개는 절도의 객체가 아닙니다. 명의신탁은 대내적으로 신탁자(돈 낸 사람), 대외적으로 수탁자(이름 낸 사람)의 소유라, 명의자가 실소유자의 물건을 가져가면 절도이고, 양도담보도 이와 비슷하게 봅니다(양도담보권자가 넘긴 담보물을 제3자가 가져가면 절도 아님, 권리행사방해 별론). 절도의 착수는 들어와서 물색할 때, 기수는 물건을 들어 올릴 때입니다. 야간주거침입절도는 주거침입에 착수한 때(문고리를 돌릴 때), 야간 손괴 후 침입하는 특수절도는 손괴한 때 착수하지만, 주간에는 손괴해도 착수가 아니니 시간을 꼭 확인합니다. 자동차 문 손잡이를 당기거나 소매치기가 손을 뻗어 더듬으면 착수, 차 안을 들여다보거나 스치고 지나간 정도는 아닙니다. 입목은 캐낸 순간 기수라 그 뒤 운반만 도우면 절도 공범이 아니고(장물 운반 별론), 시동 없이 내리막길에서 핸드브레이크만 풀어 10m 굴린 차는 운전이 아니라 실질적 지배가 없어 기수가 아닙니다(착수는 인정).",
    enemyHpMul:0.72,   /* 밤 막 기믹이 무거워 적 체력을 조금 낮춤 (2026-12-09 시뮬 70%) */
    gimmick:{ night:{ every:2, add:1 } },
    questions:[
      { id:"theft-intent-q0", type:"ox", prompt:"판례: 도주용으로 남의 오토바이를 타고 간 뒤 돌려주지 않은 경우 절도죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"theft-intent-q1", type:"ox", prompt:"판례: 남의 휴대전화를 쓴 뒤 알리지 않고 건물 정문 화분 밑에 두고 간 경우 불법영득의사가 인정된다.", options:["O","X"], correctIndex:0 },
      { id:"theft-intent-q2", type:"ox", prompt:"판례: 점유자의 뜻에 반해 리스 차량을 가져가 리스회사에 강제로 반환한 경우, 소유자의 승낙이 추정되더라도 절도죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"theft-intent-q3", type:"mc", prompt:"불법영득의사가 인정되지 않는 경우는?", options:["도주용 오토바이를 쓰고 돌려주지 않은 경우","살해 증거를 없애려고 피해자의 물건을 가져간 경우","휴대전화를 쓰고 알리지 않은 채 화분 밑에 두고 간 경우","점유자 몰래 리스 차량을 가져가 리스회사에 반환한 경우"], correctIndex:1,
        alt:[ { prompt:"불법영득의사가 인정되는 경우는?", options:["항의 표시로 비자금 서류를 가져간 경우","강간할 목적으로 손가방을 빼앗은 경우","부족한 총기를 채우려고 총기를 가져간 경우","도주용 오토바이를 쓰고 돌려주지 않은 경우"], correctIndex:3 } ] },
      { id:"theft-intent-q4", type:"ox", prompt:"판례: 강간할 목적으로 피해자의 손가방을 빼앗은 경우 손가방에 대한 절도죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"theft-intent-q5", type:"ox", prompt:"판례: 부족한 총기를 채워 넣으려고 다른 총기를 가져간 경우 절도죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"theft-intent-q6", type:"ox", prompt:"판례: 사격장에서 총기를 지닌 채 달아나 이탈한 경우 총기에 대한 불법영득의사가 인정된다.", options:["O","X"], correctIndex:1 },
      { id:"theft-intent-q7", type:"ox", prompt:"판례: 항의하는 뜻을 보이려고 비자금 관련 서류를 가져간 경우 절도죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"theft-intent-q8", type:"mc", prompt:"일반 절도죄의 실행의 착수 시기는?", options:["집 안에 들어가 물색할 때","집 문 앞에 다가갈 때","물건을 들어 올릴 때","물건을 집 밖으로 옮길 때"], correctIndex:0,
        alt:[ { prompt:"일반 절도죄의 기수 시기는?", options:["집 안에 들어가 물색할 때","집 문 앞에 다가갈 때","물건을 들어 올릴 때","물건을 안전한 곳까지 옮길 때"], correctIndex:2 } ] },
      { id:"theft-intent-q9", type:"ox", prompt:"야간주거침입절도죄의 실행의 착수 시기는 주거침입에 착수한 때(문고리를 돌릴 때)와 같다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"야간주거침입절도죄의 실행의 착수 시기는 집 안에 들어가 물색을 시작한 때다.", correctIndex:1 } ] },
      { id:"theft-intent-q10", type:"ox", prompt:"야간에 문을 부수고 들어가 훔치는 특수절도는 손괴를 한 때 실행의 착수가 있다.", options:["O","X"], correctIndex:0 },
      { id:"theft-intent-q11", type:"ox", prompt:"주간에 문을 부수고 들어가 훔치려 한 경우에도 손괴만으로 절도의 실행의 착수가 인정된다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"주간에는 문을 부수었더라도 그것만으로는 절도의 실행의 착수가 아니다.", correctIndex:0 } ] },
      { id:"theft-intent-q12", type:"ox", prompt:"판례: 남의 땅에 서 있는 나무(입목)를 절취하는 경우, 나무를 캐낸 순간 기수가 된다.", options:["O","X"], correctIndex:0 },
      { id:"theft-intent-q13", type:"ox", prompt:"판례: 남이 캐낸 입목을 그 뒤 운반하는 것만 도와준 사람은 절도죄의 공범이다.", options:["O","X"], correctIndex:1 },
      { id:"theft-intent-q14", type:"ox", prompt:"판례: 시동을 걸지 않은 채 내리막길에서 핸드브레이크만 풀어 남의 자동차를 10m 굴러가게 한 경우 절도죄의 기수다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"판례: 시동을 걸지 않은 채 내리막길에서 핸드브레이크만 풀어 남의 자동차를 10m 굴러가게 한 경우 절도의 실행의 착수는 인정된다.", correctIndex:0 } ] },
      { id:"theft-intent-q15", type:"mc", prompt:"절도의 실행의 착수가 인정되지 않는 것은?", options:["자동차 문 손잡이를 당긴 때","소매치기가 손을 뻗어 주머니를 더듬은 때","자동차 안을 들여다보기만 한 때","집 안에 들어가 물색한 때"], correctIndex:2,
        alt:[ { prompt:"절도의 실행의 착수가 인정되는 것은?", options:["자동차 안을 들여다보기만 한 때","소매치기가 피해자를 스치고 지나간 때","자동차 문 손잡이를 당긴 때","주간에 문을 부수기 시작한 때"], correctIndex:2 } ] },
      { id:"theft-intent-q16", type:"short", prompt:"시동 없이 굴러간 자동차가 절도 기수가 아닌 것은, (    )을 해야 자동차를 실질적 지배에 두었다고 보기 때문이다.", answer:"운전", accept:["운전행위"] },
      { id:"theft-intent-q17", type:"ox", prompt:"판례: 손님이 당구장에서 잃어버린 금반지를 다른 사람이 가져간 경우 절도죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"theft-intent-q18", type:"ox", prompt:"판례: 금은방에서 착용해 보겠다며 건네받은 금목걸이를 목에 건 채 달아난 경우 사기죄가 아니라 절도죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"theft-intent-q19", type:"ox", prompt:"판례: 주인에게서 묘의 관리만 부탁받은 관리인이 그 묘의 석등을 가져간 경우 절도죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"theft-intent-q20", type:"ox", prompt:"판례: 남의 땅에 허락 없이 심은 나무는 심은 사람이 아니라 토지 소유자의 것이다.", options:["O","X"], correctIndex:0 },
      { id:"theft-intent-q21", type:"ox", prompt:"판례: 회사 컴퓨터에 저장된 도면 정보를 복사·출력해 가져간 경우 그 정보에 대한 절도죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"theft-intent-q22", type:"ox", prompt:"판례: 남의 전화를 무단으로 사용한 경우 전화의 음향 송수신 기능에 대한 절도죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"theft-intent-q23", type:"mc", prompt:"승객이 지하철·고속버스에 두고 내린 물건은 원칙적으로 무엇으로 보나?", options:["운전자의 점유","운송회사의 점유","점유이탈물","무주물"], correctIndex:2,
        alt:[ { prompt:"승객이 지하철에 두고 내린 물건을 운전자가 실제로 발견해 지배한 뒤 다른 사람이 가져갔다면 성립하는 죄는?", options:["점유이탈물횡령죄","절도죄","횡령죄","범죄 아님"], correctIndex:1 } ] },
      { id:"theft-intent-q24", type:"ox", prompt:"판례: 피해자가 건네준 오토바이를 타고 그대로 달아난 경우 절도죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"theft-intent-q25", type:"ox", prompt:"판례: 양식 어업권을 가진 사람이 따로 있는 구역에서 자연 번식 중인 조개를 캔 경우 절도죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"theft-intent-q26", type:"mc", prompt:"명의신탁에서 대내적 관계의 소유자는?", options:["수탁자(이름을 낸 사람)","신탁자(돈을 낸 사람)","등기를 넘겨받은 제3자","신탁자와 수탁자의 공유"], correctIndex:1,
        alt:[ { prompt:"명의신탁에서 대외적 관계의 소유자는?", options:["신탁자(돈을 낸 사람)","수탁자(이름을 낸 사람)","등기를 넘겨받은 제3자","신탁자와 수탁자의 공유"], correctIndex:1 } ] },
      { id:"theft-intent-q27", type:"ox", prompt:"판례: 자기 명의의 자동차를 사실혼 배우자에게 증여한 뒤 그 차를 몰고 가 버린 경우 절도죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"theft-intent-q28", type:"ox", prompt:"판례: 사장이 주방장 명의로 식당을 개업했는데, 주방장이 그 식당 관련 서류를 꺼내 간 경우 절도죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"theft-intent-q29", type:"ox", prompt:"판례: 등록 명의만 빌려준 어머니(수탁자)와 아들이 함께 그 자동차를 실소유자 몰래 가져간 경우 절도죄의 공범이 된다.", options:["O","X"], correctIndex:0 },
      { id:"theft-intent-q30", type:"ox", prompt:"판례: 양도담보권자가 담보물을 제3자에게 넘기고 그 제3자가 담보물을 가져간 경우 절도죄가 성립한다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"양도담보는 명의신탁과 비슷하게 보아, 대외적 관계에서는 양도담보권자에게 소유권이 있다.", correctIndex:0 } ] }
    ],
    enemies:[
      { key:"theft-intent-night", name:"밤을 재는 늑대", topic:"절도의 착수와 기수", leader:true, model:"wolf", q:["theft-intent-q8","theft-intent-q9","theft-intent-q10","theft-intent-q11","theft-intent-q12","theft-intent-q13","theft-intent-q14","theft-intent-q15","theft-intent-q16","theft-intent-k0","theft-intent-k1"] },
      { key:"theft-intent-keeper", name:"돌려주지 않는 손", topic:"불법영득의사", model:"goblin", q:["theft-intent-q0","theft-intent-q1","theft-intent-q2","theft-intent-q3","theft-intent-q4","theft-intent-q5","theft-intent-q6","theft-intent-q7"] },
      { key:"theft-intent-nominee", name:"이름만 빌린 꼭두각시", topic:"타인 점유·타인 소유와 명의신탁", model:"puppet_mage", q:["theft-intent-q17","theft-intent-q18","theft-intent-q19","theft-intent-q20","theft-intent-q21","theft-intent-q22","theft-intent-q23","theft-intent-q24","theft-intent-q25","theft-intent-q26","theft-intent-q27","theft-intent-q28","theft-intent-q29","theft-intent-q30"] }
    ]
  },
  {
    id:"aggravated-theft", floorId:"criminal-law", concept:"야간주거침입절도·특수절도·상습절도", subject:"형법", weakness:2, archetype:"fixer", palette:"violet", accessory:"lantern", book:21,
    sourceNote:"형법 · 야간주거침입절도죄·특수절도죄·상습절도 (12/11)",
    explanation:"야간은 일몰 후 일출 전이고, 야간주거침입절도죄는 야간에 절취의 의사로 주거에 침입해야 합니다. 주간에 침입해 훔치면 주거침입죄와 절도죄의 경합범, 주간에 손괴하고 침입해 훔치면 손괴·주거침입·절도의 경합범입니다. 주간에 침입해 야간에 훔쳐 달아난 경우와 가스 배관을 타고 올라가다 적발된 경우는 야간주거침입절도가 아니고, 알루미늄 새시로 된 담배 점포(건조물)에 침입한 경우는 해당합니다. 특수절도는 손괴 후 야간주거침입절도, 흉기 휴대 절도, 합동 절도 세 가지입니다. 공범이 가까운 곳에서 대기했다면 합동이 인정되지만, 창문과 방충망을 창틀에서 분리한 것은 손괴가 아니고, 드라이버 사용은 흉기 휴대가 아닙니다(위험한 물건과 흉기는 별개). 상습절도는 형을 1.5배까지 가중하고, 상습절도를 위한 주거침입은 상습절도죄와 실체적 경합입니다.",
    enemyHpMul:0.85,   /* 합동 기믹이 무거워 적 체력을 조금 낮춤 (2026-12-11 시뮬) */
    gimmick:{ joint:{ add:1 } },   /* 합동(2026-12-11): 적 둘 이상이 같은 사서를 노리면 그 적들 주사위 +1, 그 막 문제를 맞히면 풀림 */
    questions:[
      { id:"aggravated-theft-q0", type:"mc", prompt:"야간주거침입절도죄에서 ‘야간’의 뜻은?", options:["오후 9시부터 오전 6시까지","일몰 후 일출 전","자정부터 일출 전까지","사람들이 잠든 시간"], correctIndex:1 },
      { id:"aggravated-theft-q1", type:"ox", prompt:"야간주거침입절도죄가 되려면 야간에 절취의 의사로 주거에 침입해야 한다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"야간주거침입절도죄는 침입할 때 절취의 의사가 없었더라도, 야간에 들어가 훔치기만 하면 성립한다.", correctIndex:1 } ] },
      { id:"aggravated-theft-q2", type:"ox", prompt:"판례: 주간에 남의 집에 침입한 뒤 야간이 되어 재물을 훔쳐 달아난 경우 야간주거침입절도죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"aggravated-theft-q3", type:"mc", prompt:"주간에 남의 집에 침입해 물건을 훔친 경우 성립하는 죄는?", options:["야간주거침입절도죄","특수절도죄","주거침입죄와 절도죄의 경합범","절도죄만"], correctIndex:2,
        alt:[ { prompt:"주간에 남의 집 문을 부수고 침입해 물건을 훔친 경우 성립하는 죄는?", options:["손괴 후 야간주거침입절도(특수절도)","손괴죄·주거침입죄·절도죄의 경합범","야간주거침입절도죄","주거침입죄와 절도죄의 경합범"], correctIndex:1 } ] },
      { id:"aggravated-theft-q4", type:"ox", prompt:"주간에 문을 부수고 들어가 훔친 경우에도 손괴 후 침입이므로 특수절도죄가 된다.", options:["O","X"], correctIndex:1 },
      { id:"aggravated-theft-q5", type:"ox", prompt:"판례: 야간에 알루미늄 새시로 된 담배 점포에 침입해 물건을 훔친 경우 야간주거침입절도죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"aggravated-theft-q6", type:"ox", prompt:"판례: 야간에 훔치러 가스 배관을 타고 올라가던 중 적발된 경우 야간주거침입절도죄의 실행의 착수가 인정된다.", options:["O","X"], correctIndex:1 },
      { id:"aggravated-theft-q7", type:"mc", prompt:"특수절도죄의 유형이 아닌 것은?", options:["손괴 후 야간주거침입절도","흉기 휴대 절도","합동 절도","상습 절도"], correctIndex:3 },
      { id:"aggravated-theft-q8", type:"ox", prompt:"판례: 공범이 범행 장소 가까운 곳에서 대기한 경우 합동절도(특수절도)가 인정된다.", options:["O","X"], correctIndex:0 },
      { id:"aggravated-theft-q9", type:"ox", prompt:"판례: 야간에 창문과 방충망을 창틀에서 분리하고 들어가 훔친 경우 손괴 후 야간주거침입절도(특수절도)가 성립한다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"판례: 창문과 방충망을 창틀에서 분리한 것만으로는 손괴에 해당하지 않는다.", correctIndex:0 } ] },
      { id:"aggravated-theft-q10", type:"ox", prompt:"판례: 드라이버를 사용해 물건을 훔친 경우 흉기 휴대 절도(특수절도)가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"aggravated-theft-q11", type:"short", prompt:"특수절도는 ‘흉기’를 휴대한 경우만 해당하고 (    )은 흉기와 따로 보므로, 드라이버를 쓴 것만으로는 특수절도가 아니다.", answer:"위험한 물건", accept:["위험한물건","위험물"] },
      { id:"aggravated-theft-q12", type:"ox", prompt:"상습절도는 형을 1.5배까지 가중한다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"상습절도는 형을 2배까지 가중한다.", correctIndex:1 } ] },
      { id:"aggravated-theft-q13", type:"ox", prompt:"상습절도를 저지르려고 주거에 침입했다면 주거침입은 상습절도죄에 흡수되어 따로 처벌하지 않는다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"상습절도를 위한 주거침입은 상습절도죄와 실체적 경합이다.", correctIndex:0 } ] },
      { id:"aggravated-theft-q14", type:"mc", prompt:"상습절도에 관한 설명으로 옳은 것은?", options:["특수절도의 한 유형이다","형을 2배까지 가중한다","상습절도를 위한 주거침입도 따로 처벌한다","주거침입은 상습절도에 흡수된다"], correctIndex:2 }
    ],
    enemies:[
      { key:"aggravated-theft-intruder", name:"해 진 뒤의 침입자", topic:"야간주거침입절도", leader:true, model:"cat", q:["aggravated-theft-q0","aggravated-theft-q1","aggravated-theft-q2","aggravated-theft-q3","aggravated-theft-q4","aggravated-theft-q5","aggravated-theft-q6","aggravated-theft-k0","aggravated-theft-k1"] },
      { key:"aggravated-theft-lookout", name:"망을 보는 공범", topic:"특수절도: 손괴·흉기·합동", model:"puppet_rogue", q:["aggravated-theft-q7","aggravated-theft-q8","aggravated-theft-q9","aggravated-theft-q10","aggravated-theft-q11"] },
      { key:"aggravated-theft-habit", name:"버릇이 된 손", topic:"상습절도", model:"zombie_grunt", q:["aggravated-theft-q12","aggravated-theft-q13","aggravated-theft-q14"] }
    ]
  },
  {
    id:"robbery", floorId:"criminal-law", concept:"강도죄·특수강도·인질강도", subject:"형법", weakness:2, archetype:"knight", palette:"rust", accessory:"chain", book:26,
    sourceNote:"형법 · 강도죄·특수강도죄·인질강도죄 (12/11)",
    explanation:"강도죄는 폭행·협박으로 상대의 반항을 억압한 뒤 재물을 탈취해야 합니다. 폭행당한 피해자가 재물을 빼앗긴 줄 몰랐어도 성립하고, 폭행의 목적이 강간이었어도 그 뒤 탈취한 재물에는 강도죄가 성립합니다. 반면 강도의 의사 없이 폭행한 피해자의 물건을 모르는 새 우발적으로 가져가면 강도가 아닙니다(폭행 시점에 취거의 목적이 있었는지가 중요). 일반적인 날치기는 절도지만 강제력 행사가 지나치면 강도라, 저지하는 피해자를 끌고 다녔다면 강도, 저지하다 넘어진 정도면 절도입니다. 제333조의 재산상 이익은 재물 이외의 것을 뜻하고, 사법상 유효한 이득뿐 아니라 외견상 이득을 인정하는 사실관계만 있어도 됩니다. 특수강도는 야간주거침입강도, 흉기 휴대 강도, 2인 이상 합동 강도이고, 흉기·2인 이상 특수강도는 폭행 시 착수합니다. 인질강도죄에는 해방감경이 없습니다.",
    questions:[
      { id:"robbery-q0", type:"ox", prompt:"강도죄는 폭행·협박으로 상대의 반항을 억압한 뒤 재물을 탈취해야 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"robbery-q1", type:"ox", prompt:"판례: 폭행당한 피해자가 재물을 빼앗긴 사실을 알아차리지 못했다면 강도죄는 성립하지 않는다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"판례: 폭행당한 피해자가 재물을 빼앗긴 사실을 알아차리지 못했더라도 강도죄가 성립한다.", correctIndex:0 } ] },
      { id:"robbery-q2", type:"ox", prompt:"판례: 강간할 목적으로 폭행한 뒤 피해자의 재물을 탈취한 경우, 그 재물에 대해 강도죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"robbery-q3", type:"ox", prompt:"판례: 강도의 의사 없이 폭행한 뒤, 피해자가 모르는 사이 우발적으로 그 물건을 가져간 경우 강도죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"robbery-q4", type:"ox", prompt:"판례: 날치기를 하다가 저지하는 피해자를 끌고 다닌 경우 강도죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"robbery-q5", type:"ox", prompt:"판례: 날치기를 하는 과정에서 저지하던 피해자가 넘어진 경우 강도죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"robbery-q6", type:"mc", prompt:"날치기에 관한 설명으로 옳은 것은?", options:["일반적인 날치기도 강도죄다","피해자가 넘어지기만 해도 강도죄가 된다","일반적인 날치기는 절도죄이고, 강제력 행사가 지나치면 강도죄다","날치기는 어떤 경우에도 절도죄다"], correctIndex:2 },
      { id:"robbery-q7", type:"ox", prompt:"강도죄의 재산상 이익은 사법상 유효한 이득에 한정된다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"사법상 유효하지 않아도 외견상 이득을 얻었다고 인정되는 사실관계가 있으면 강도죄의 재산상 이익이 된다.", correctIndex:0 } ] },
      { id:"robbery-q8", type:"short", prompt:"제333조 강도죄의 ‘재산상 이익’은 (    )의 것을 뜻한다.", answer:"재물 이외", accept:["재물이외","재물 외","재물외","재물 아닌"] },
      { id:"robbery-q9", type:"mc", prompt:"특수강도죄의 유형이 아닌 것은?", options:["야간주거침입강도","흉기 휴대 강도","2인 이상 합동 강도","인질강도"], correctIndex:3 },
      { id:"robbery-q10", type:"ox", prompt:"흉기를 휴대하거나 2인 이상이 합동한 특수강도죄는 폭행을 시작한 때 실행의 착수가 있다.", options:["O","X"], correctIndex:0 },
      { id:"robbery-q11", type:"ox", prompt:"인질강도죄에는 인질을 풀어 주면 형을 줄여 주는 해방감경이 있다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"인질강도죄에는 해방감경 규정이 없다.", correctIndex:0 } ] }
    ],
    enemies:[
      { key:"robbery-fist", name:"반항을 누르는 주먹", topic:"강도죄: 반항 억압과 탈취의 목적", leader:true, model:"demon_blue", q:["robbery-q0","robbery-q1","robbery-q2","robbery-q3","robbery-k0","robbery-k1"] },
      { key:"robbery-snatcher", name:"끌고 가는 날치기", topic:"날치기와 재산상 이익", model:"raptor", q:["robbery-q4","robbery-q5","robbery-q6","robbery-q7","robbery-q8"] },
      { key:"robbery-hostage", name:"인질을 쥔 두 그림자", topic:"특수강도·인질강도", model:"skeleton_warrior", q:["robbery-q9","robbery-q10","robbery-q11"] }
    ]
  },
  {
    id:"theft-boss", floorId:"criminal-law", concept:"절도죄의 대서고", subject:"형법", weakness:2, archetype:"beast", palette:"bone", accessory:"hourglass", book:30,
    boss:{ parts:["property-theft","theft-intent","aggravated-theft"], title:"절도죄" },
    sourceNote:"형법 · 절도죄 1~3 총정리 (보스)",
    explanation:"재물과 재산상 이익을 모두 객체로 하는 것은 강도·사기·공갈이고, 배임으로 얻은 이익은 장물죄의 본범이 될 수 없습니다. 강취한 현금카드로 뽑은 현금은 따로 절도입니다. 신뢰로 처분을 맡은 하위자가 빼돌리면 횡령, 예금통장은 쓰고 돌려놓아도 절도입니다. 친족상도례는 사위와 장인에게 적용되고 행위 시가 기준입니다. 불법영득의사가 있어야 절도라, 증거를 없애려고 가져간 것은 아니고 휴대전화를 쓰고 화분 밑에 둔 것은 해당합니다. 착용해 보겠다며 받은 금목걸이를 걸고 달아나면 절도, 두고 내린 물건은 점유이탈물입니다. 물색하면 착수, 들어 올리면 기수이며 야간주거침입절도는 문고리를 돌릴 때 착수합니다. 명의신탁 수탁자가 신탁자의 물건을 가져가면 절도입니다. 야간주거침입절도는 야간에 절취의 의사로 침입해야 하고, 주간에 침입해 밤에 훔치면 해당하지 않습니다. 방충망 분리는 손괴가 아니고 드라이버는 흉기가 아니며, 공범이 가까이서 대기하면 합동절도입니다. 상습절도는 1.5배까지 가중하고, 상습절도를 위한 주거침입은 따로 처벌합니다.",
    enemyHpMul:0.8,   /* 합동 기믹 + 세 파트 문제 수로 길어져 적 체력을 낮춤 (2026-12-11 시뮬) */
    gimmick:{ joint:{ add:1 } },   /* 세 파트 중 합동만(밤 막까지 겹치면 너무 무거움, 2026-12-11 시뮬) */
    questions:[
      { id:"theft-boss-q0", type:"mc", prompt:"재물과 재산상 이익을 모두 객체로 하는 범죄는?", options:["절도죄","횡령죄","공갈죄","배임죄"], correctIndex:2 },
      { id:"theft-boss-q1", type:"ox", prompt:"배임죄로 얻은 이익은 장물죄의 본범이 될 수 없다.", options:["O","X"], correctIndex:0 },
      { id:"theft-boss-q2", type:"ox", prompt:"판례: 강도로 빼앗은 현금카드로 현금을 인출하면, 인출한 현금에 대해 절도죄가 따로 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"theft-boss-q3", type:"short", prompt:"상하 관계에서 신뢰로 처분을 위임받은 하위자가 물건을 빼돌리면 절도가 아니라 (    )죄다.", answer:"횡령", accept:["횡령죄"] },
      { id:"theft-boss-q4", type:"ox", prompt:"판례: 남의 예금통장을 몰래 쓰고 제자리에 돌려놓았다면 사용절도라 절도죄가 성립하지 않는다.", options:["O","X"], correctIndex:1 },
      { id:"theft-boss-q5", type:"mc", prompt:"친족상도례가 적용되는 경우는?", options:["사실혼 배우자의 물건을 훔친 경우","사돈의 물건을 훔친 경우","사위가 장인의 물건을 훔친 경우","친족의 통장에서 현금을 이체한 경우"], correctIndex:2 },
      { id:"theft-boss-q6", type:"ox", prompt:"훔친 뒤에 이혼했다면 친족상도례는 적용되지 않는다.", options:["O","X"], correctIndex:1 },
      { id:"theft-boss-q7", type:"ox", prompt:"상속이 이루어졌어도 상속인에게 사실상 지배가 넘어가기 전이라면, 그 물건을 가져가도 상속인의 점유를 침해한 절도가 아니다.", options:["O","X"], correctIndex:0 },
      { id:"theft-boss-q8", type:"ox", prompt:"판례: 살해 증거를 없애려고 피해자의 물건을 가져간 경우 불법영득의사가 인정된다.", options:["O","X"], correctIndex:1 },
      { id:"theft-boss-q9", type:"mc", prompt:"불법영득의사가 인정되는 경우는?", options:["항의 표시로 비자금 서류를 가져감","부족한 총기를 채우려 다른 총기를 가져감","남의 휴대전화를 쓰고 알리지 않은 채 정문 화분 밑에 둠","사격장에서 총기를 지닌 채 이탈함"], correctIndex:2 },
      { id:"theft-boss-q10", type:"ox", prompt:"판례: 금은방에서 착용해 보겠다며 건네받은 금목걸이를 건 채 달아나면 사기죄가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"theft-boss-q11", type:"ox", prompt:"승객이 지하철에 두고 내린 물건은, 운전자가 실제로 발견해 지배하기 전이라면 점유이탈물로 본다.", options:["O","X"], correctIndex:0 },
      { id:"theft-boss-q12", type:"short", prompt:"절도죄는 물색하면 착수, 물건을 (    ) 때 기수다.", answer:"들어 올릴", accept:["들어올릴","들어 올린","들어올린"] },
      { id:"theft-boss-q13", type:"mc", prompt:"실행의 착수 시기를 바르게 이은 것은?", options:["일반 절도 — 물건을 들어 올릴 때","야간주거침입절도 — 문고리를 돌릴 때","주간에 문을 부수고 침입한 절도 — 문을 부술 때","소매치기 — 피해자 곁을 스칠 때"], correctIndex:1 },
      { id:"theft-boss-q14", type:"ox", prompt:"판례: 남이 캐낸 입목의 운반만 도운 사람은 절도죄의 공범이 아니다.", options:["O","X"], correctIndex:0 },
      { id:"theft-boss-q15", type:"ox", prompt:"판례: 이름만 빌려준 수탁자가 신탁자의 차를 몰래 가져가도, 대외적으로는 자기 소유이므로 절도죄가 아니다.", options:["O","X"], correctIndex:1 },
      { id:"theft-boss-q16", type:"ox", prompt:"판례: 낮에 들어가 숨어 있다가 밤이 된 뒤 훔쳐 나온 경우 야간주거침입절도죄가 아니다.", options:["O","X"], correctIndex:0 },
      { id:"theft-boss-q17", type:"mc", prompt:"야간에 침입해 훔친 것이 야간주거침입절도가 되려면 필요한 것은?", options:["침입할 때 절취의 의사","훔칠 때 흉기 휴대","2인 이상의 합동","상습성"], correctIndex:0 },
      { id:"theft-boss-q18", type:"ox", prompt:"판례: 창문과 방충망을 창틀에서 떼어 낸 것은 손괴가 아니다.", options:["O","X"], correctIndex:0 },
      { id:"theft-boss-q19", type:"ox", prompt:"드라이버 같은 위험한 물건을 들고 훔쳤다면 흉기 휴대 특수절도다.", options:["O","X"], correctIndex:1 },
      { id:"theft-boss-q20", type:"short", prompt:"공범이 가까운 곳에서 대기한 절도는 (    )절도로서 특수절도가 된다.", answer:"합동", accept:["합동 절도","합동절도"] },
      { id:"theft-boss-q21", type:"ox", prompt:"상습절도는 형을 1.5배까지 가중하고, 상습절도를 위한 주거침입은 따로 처벌한다.", options:["O","X"], correctIndex:0 },
      { id:"theft-boss-q22", type:"mc", prompt:"다음 중 옳은 것은?", options:["형법상 점유는 민법상 점유와 같다","배달 기사가 배달 중인 음식을 빼돌리면 절도다","주간에 문을 부수고 들어가 훔치면 손괴·주거침입·절도의 경합범이다","회사 도면 정보를 출력해 가져가면 정보에 대한 절도다"], correctIndex:2 }
    ],
    enemies:[
      { key:"theft-boss-tyrant", name:"점유를 삼키는 폭군", topic:"재산죄 일반론·점유·친족상도례", leader:true, model:"trex", q:["theft-boss-q0","theft-boss-q1","theft-boss-q2","theft-boss-q3","theft-boss-q4","theft-boss-q5","theft-boss-q6","theft-boss-q7","theft-boss-k0","theft-boss-k1"] },
      { key:"theft-boss-stag", name:"모래시계를 인 사슴", topic:"불법영득의사·절도의 객체·착수와 기수", model:"stag", q:["theft-boss-q8","theft-boss-q9","theft-boss-q10","theft-boss-q11","theft-boss-q12","theft-boss-q13","theft-boss-q14","theft-boss-q15"] },
      { key:"theft-boss-gang", name:"밤을 나눠 든 무리", topic:"야간주거침입·특수·상습절도", model:"skeleton_minion", q:["theft-boss-q16","theft-boss-q17","theft-boss-q18","theft-boss-q19","theft-boss-q20","theft-boss-q21","theft-boss-q22"] }
    ]
  },
  {
    id:"quasi-robbery", floorId:"criminal-law", concept:"준강도·강도살인치사·강도강간", subject:"형법", weakness:2, archetype:"beast", palette:"crimson", accessory:"cage", book:23,
    sourceNote:"형법 · 강도살인·치사·강도강간·상습강도·준강도 (12/16)",
    explanation:"준강도는 절도범이 재물을 탈취한 뒤 탈환 항거·체포 면탈 등의 목적으로 폭행·협박한 경우로, 주체는 적어도 절도에 착수한 사람이어야 합니다. 기수·미수는 절도를 기준으로, 흉기 소지는 폭행 시를 기준으로 판정합니다. 붙잡혔어도 신병 확보가 불확실한 상태에서 체포자를 폭행하면 준강도이고, 술값을 면하려 도주하며 상해한 경우는 재산상 이익이라 절도가 되지 않으니 준강도도 아닙니다. 공범 중 1인이 살인하면 예견 가능성만 있으면 강도치사, 살의의 공모까지 있으면 강도살인입니다. 강간을 마친 뒤 강도하면 강도강간이 아니라 강간과 강도의 경합이고, 상습강도는 1.5배 가중이 아니라 무기 또는 10년 이상의 별도형입니다.",
    gimmick:{ flee:{ key:"quasi-robbery-cornered", at:0.5, add:1 } },   /* 체포 면탈(2026-12-16): 우두머리 체력 절반 아래면 주사위 +1, 그 막 문제를 맞히면 신병 확보로 풀림 */
    questions:[
      { id:"quasi-robbery-q0", type:"ox", prompt:"준강도죄는 폭행·협박이 재물을 탈취한 이후에 이루어진 경우다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"준강도죄는 재물을 탈취하기 전에 폭행·협박으로 반항을 억압한 경우다.", correctIndex:1 } ] },
      { id:"quasi-robbery-q1", type:"ox", prompt:"판례: 체포하려는 사람을 반격으로 뿌리치며 방어하던 중 충돌로 상해가 생긴 경우 준강도상해가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"quasi-robbery-q2", type:"ox", prompt:"판례: 2인 이상이 절도하던 중 1인이 체포를 면하려 폭행했고 다른 1인이 이를 예견할 수 있었다면, 다른 1인도 강도상해의 죄책을 면할 수 없다.", options:["O","X"], correctIndex:0 },
      { id:"quasi-robbery-q3", type:"ox", prompt:"판례: 일단 붙잡힌 뒤라도 신병 확보가 불확실한 상태에서 체포자를 폭행했다면 준강도가 성립한다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"판례: 일단 붙잡힌 뒤에 체포자를 폭행했다면, 신병 확보가 불확실했더라도 준강도는 성립하지 않는다.", correctIndex:1 } ] },
      { id:"quasi-robbery-q4", type:"ox", prompt:"판례: 술값 지급을 면하려고 도주하면서 주인에게 상해를 입힌 경우 준강도가 성립한다.", options:["O","X"], correctIndex:1 },
      { id:"quasi-robbery-q5", type:"short", prompt:"술값 지급을 면하는 것은 (    )이고, 절도의 객체는 재물이므로 절도가 성립하지 않아 준강도도 성립하지 않는다.", answer:"재산상 이익", accept:["재산상이익","재산상의 이익","재산상의이익"] },
      { id:"quasi-robbery-q6", type:"short", prompt:"준강도죄는 탈환 항거·체포 면탈 등의 목적이 있어야 하는 (    )이다.", answer:"목적범", accept:["목적 범"] },
      { id:"quasi-robbery-q7", type:"mc", prompt:"강도 공범 중 1인이 살인한 경우, 다른 공범에게 살인의 예견 가능성만 있었다면 다른 공범의 죄책은?", options:["강도살인","강도치사","살인죄와 절도죄","죄책 없음"], correctIndex:1,
        alt:[ { prompt:"강도 공범 중 1인이 살인한 경우, 다른 공범과 살의의 공모까지 있었다면 다른 공범의 죄책은?", options:["강도살인","강도치사","살인죄와 절도죄","죄책 없음"], correctIndex:0 } ] },
      { id:"quasi-robbery-q8", type:"ox", prompt:"판례: 강도 직후 자신을 연행하려던 경찰관을 살해한 경우 강도살인죄가 성립한다.", options:["O","X"], correctIndex:0 },
      { id:"quasi-robbery-q9", type:"ox", prompt:"판례: 재물을 빼앗을 의사 없이 살해한 뒤, 상당한 시간이 지나 새로 생긴 별도의 범의로 재물을 가져간 경우 강도살인죄가 성립한다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"판례: 재물을 빼앗을 의사 없이 살해한 뒤, 상당한 시간이 지나 새로 생긴 별도의 범의로 재물을 가져간 경우 살인죄와 절도죄가 성립한다.", correctIndex:0 } ] },
      { id:"quasi-robbery-q10", type:"mc", prompt:"채무자가 채무를 면할 목적으로 채권자를 살해했으나 채무가 실제로 소멸하지 않은 경우 성립하는 죄는?", options:["강도살인죄","강도치사죄","일반 살인죄","준강도죄"], correctIndex:2,
        alt:[ { prompt:"채무자가 채무를 면할 목적으로 채권자를 살해해 채무가 실제로 소멸한 경우 성립하는 죄는?", options:["강도살인죄","강도치사죄","일반 살인죄","준강도죄"], correctIndex:0 } ] },
      { id:"quasi-robbery-q11", type:"mc", prompt:"강도강간죄가 성립하지 않는 경우는?", options:["강도의 실행에 착수한 자가 도중에 강간한 경우","강간하던 도중에 강도한 경우","강간을 마친 이후에 강도한 경우","한 사람에게 강도하고 다른 사람을 강간한 경우"], correctIndex:2 },
      { id:"quasi-robbery-q12", type:"ox", prompt:"판례: A에게 강도하고 B를 강간한 경우처럼 피해자가 서로 달라도 강도강간죄가 성립한다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"판례: 강도의 피해자와 강간의 피해자가 서로 다르면 강도강간죄는 성립하지 않는다.", correctIndex:1 } ] },
      { id:"quasi-robbery-q13", type:"ox", prompt:"상습강도는 상습절도처럼 형을 1.5배까지 가중한다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"상습강도는 1.5배 가중이 아니라 무기 또는 10년 이상의 징역이라는 별도의 법정형으로 처벌한다.", correctIndex:0 } ] },
      { id:"quasi-robbery-q14", type:"mc", prompt:"상습범의 법정형이 1.5배 가중이 아니라 따로 정해진 범죄끼리 묶은 것은?", options:["강도·도박·장물","강도·절도·사기","절도·도박·횡령","강도·사기·장물"], correctIndex:0 }
    ],
    enemies:[
      { key:"quasi-robbery-cornered", name:"붙잡히자 휘두르는 손", topic:"준강도: 주체·체포 면탈·재산상 이익", leader:true, model:"triceratops", q:["quasi-robbery-q0","quasi-robbery-q1","quasi-robbery-q2","quasi-robbery-q3","quasi-robbery-q4","quasi-robbery-q5","quasi-robbery-q6","quasi-robbery-k0","quasi-robbery-k1"] },
      { key:"quasi-robbery-killer", name:"면탈을 꾀한 살의", topic:"강도살인·치사", model:"skeleton_grunt", q:["quasi-robbery-q7","quasi-robbery-q8","quasi-robbery-q9","quasi-robbery-q10"] },
      { key:"quasi-robbery-chance", name:"강도의 기회를 엿보는 그림자", topic:"강도강간·상습강도", model:"bat", q:["quasi-robbery-q11","quasi-robbery-q12","quasi-robbery-q13","quasi-robbery-q14"] }
    ]
  },
  {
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
  {
    id:"what-is-ai", floorId:"ai", concept:"AI란 무엇인가", subject:"AI 학개론", weakness:1, archetype:"scholar", palette:"steel", accessory:"gear", book:12,
    sourceNote:"AI 학개론 · 1강 AI란 무엇인가 (12/19)",
    explanation:"AI(인공지능)는 알아보기·말 알아듣기·판단·글쓰기처럼 사람이 머리를 써야 했던 일을 기계가 하게 만든 기술 전체로, '교통수단'처럼 여러 기술을 품는 큰 우산입니다. 옛날에는 사람이 \"이러면 저렇게\"를 일일이 적는 규칙 기반(예: 자판기)이었지만, 요즘 AI는 예시를 잔뜩 보고 규칙을 스스로 찾는 학습 기반이 거의 전부입니다(고양이 사진 1만 장 → 뾰족한 귀·수염·동그란 눈). 지금 쓰는 AI는 바둑 AI·번역기처럼 한 가지만 잘하는 약한 AI(좁은 AI)이고, 사람처럼 뭐든 해내는 강한 AI(범용 AI, AGI)는 아직 목표 단계입니다. AI의 3요소는 데이터(교재)·알고리즘(공부 방법)·컴퓨팅(체력, GPU)이며 하나라도 부족하면 성능이 안 납니다. 지금 AI는 \"이런 입력엔 이런 출력이 많았다\"는 통계적 패턴을 정교하게 쓰는 것이고, 그것이 사람의 이해와 같은지는 학자들도 갈립니다. 그래서 그럴듯하지만 틀릴 수 있습니다.",
    enemyHpMul:0.8,   /* 쉬움(1) 손님인데 문제가 14개라 적 체력이 커서 낮춤 (2026-12-19 시뮬 70%·사서 3명) */
    gimmick:{ confuse:{ pair:["what-is-ai-learner","what-is-ai-rulebook"], heal:0.1 } },   /* 헷갈림 쌍(2026-12-19): 규칙 기반 ↔ 학습 기반 */
    questions:[
      { id:"what-is-ai-q0", type:"mc", prompt:"AI(인공지능)를 가장 잘 설명한 것은?", options:["사람이 머리 써서 하던 일을 기계가 하게 만든 기술 전체","사람처럼 생각하고 말하는 로봇 한 종류","외국어를 번역하는 프로그램","계산을 아주 빠르게 하는 기계"], correctIndex:0 },
      { id:"what-is-ai-q1", type:"short", prompt:"\"만약 A면 B\"를 사람이 일일이 적어 주는 방식은 (    ) 기반이다.", answer:"규칙", accept:["규칙 기반","규칙기반"] },
      { id:"what-is-ai-q2", type:"ox", prompt:"자판기는 학습 기반 방식의 예다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"자판기는 규칙 기반 방식의 예다.", correctIndex:0 } ] },
      { id:"what-is-ai-q3", type:"mc", prompt:"고양이 사진 1만 장을 보여 주자 컴퓨터가 '뾰족한 귀+수염+동그란 눈' 패턴을 스스로 잡았다. 어떤 방식인가?", options:["규칙 기반","학습 기반","강한 AI","컴퓨팅"], correctIndex:1 },
      { id:"what-is-ai-q4", type:"ox", prompt:"요즘 AI는 거의 다 예시를 보고 스스로 규칙을 찾는 학습 기반 방식이다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"요즘 AI는 거의 다 사람이 규칙을 일일이 적어 주는 규칙 기반 방식이다.", correctIndex:1 } ] },
      { id:"what-is-ai-q5", type:"ox", prompt:"번역기와 바둑 AI는 강한 AI다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"번역기와 바둑 AI는 약한 AI다.", correctIndex:0 } ] },
      { id:"what-is-ai-q6", type:"mc", prompt:"강한 AI(범용 AI, AGI)에 대한 설명으로 옳은 것은?", options:["바둑 AI가 나오면서 이미 완성되었다","한 가지 일만 아주 잘하는 AI다","사람처럼 뭐든 해내는 AI로, 아직 목표 단계다","규칙 기반 AI를 부르는 다른 이름이다"], correctIndex:2 },
      { id:"what-is-ai-q7", type:"ox", prompt:"지금 우리가 쓰는 AI는 전부 약한 AI(좁은 AI)다.", options:["O","X"], correctIndex:0 },
      { id:"what-is-ai-q8", type:"mc", prompt:"AI의 3요소를 '교재 / 공부 방법 / 체력'에 짝지을 때, '공부 방법'에 해당하는 것은?", options:["데이터","알고리즘","컴퓨팅(GPU)","약한 AI"], correctIndex:1,
        alt:[ { prompt:"AI의 3요소를 '교재 / 공부 방법 / 체력'에 짝지을 때, '교재'에 해당하는 것은?", correctIndex:0 } ] },
      { id:"what-is-ai-q9", type:"ox", prompt:"AI의 3요소 중 하나만 뛰어나면, 나머지가 부족해도 성능이 잘 나온다.", options:["O","X"], correctIndex:1 },
      { id:"what-is-ai-q10", type:"ox", prompt:"지금 AI는 '이런 입력엔 이런 출력이 많았다'는 통계적 패턴을 아주 정교하게 쓰는 것이다.", options:["O","X"], correctIndex:0 },
      { id:"what-is-ai-q11", type:"ox", prompt:"지금 AI가 하는 일이 사람의 '이해'와 같은지는 학자들 사이에서도 의견이 갈린다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"지금 AI가 사람처럼 '이해'한다는 데에 학자들의 결론은 이미 났다.", correctIndex:1 } ] }
    ],
    enemies:[
      { key:"what-is-ai-learner", name:"만 장을 본 눈", topic:"학습 기반: 예시에서 패턴 찾기", leader:true, model:"robot_large", q:["what-is-ai-q0","what-is-ai-q3","what-is-ai-q4","what-is-ai-q10","what-is-ai-q11","what-is-ai-k0","what-is-ai-k1"] },
      { key:"what-is-ai-rulebook", name:"일일이 적힌 자판기", topic:"규칙 기반: 사람이 적어 준 규칙", model:"robot_walker", q:["what-is-ai-q1","what-is-ai-q2"] },
      { key:"what-is-ai-narrow", name:"한 판만 아는 기계", topic:"약한 AI·강한 AI와 AI의 3요소", model:"mech", q:["what-is-ai-q5","what-is-ai-q6","what-is-ai-q7","what-is-ai-q8","what-is-ai-q9"] }
    ]
  },
  {
    id:"ml-vs-dl", floorId:"ai", concept:"머신러닝과 딥러닝", subject:"AI 학개론", weakness:1, archetype:"mage", palette:"violet", accessory:"cage", book:14,
    sourceNote:"AI 학개론 · 2강 머신러닝 vs 딥러닝 (12/20)",
    enemyHpMul:0.8,   /* 쉬움(1) 손님인데 문제가 15개라 적 체력을 낮춤 (2026-12-21 시뮬 70%·사서 3명) */
    explanation:"AI, 머신러닝, 딥러닝은 러시아 인형처럼 AI ⊃ 머신러닝 ⊃ 딥러닝으로 들어 있습니다. 머신러닝은 사람이 규칙을 짜지 않고 데이터를 보여 줘서 컴퓨터가 규칙을 스스로 찾게 하는 기술이고(예: 스팸 메일 걸러내기), 전통 머신러닝은 판단에 쓸 단서인 특징(feature, 예: 평수·층수·역 거리)을 사람이 골라 줘야 했습니다. 딥러닝은 인공신경망을 여러 겹 쌓아 단서 찾기까지 스스로 하는 머신러닝으로, '딥'은 층이 많다는 뜻입니다. 대신 데이터가 아주 많이 필요하고 계산이 무거우며(GPU), 이유를 설명하기 어려운 블랙박스라, 표 형태 데이터에는 가벼운 전통 머신러닝이 더 나을 때도 있습니다.",
    gimmick:{ hunger:{ key:"ml-vs-dl-deep", per:1, max:2 } },   /* 데이터 굶주림(2026-12-21): 오답마다 딥러닝 적 주사위 +1 쌓임(최대 +2), 그 적의 문제를 맞히면 −1 */
    questions:[
      { id:"ml-vs-dl-q0", type:"mc", prompt:"AI·머신러닝·딥러닝의 관계로 옳은 것은?", options:["AI ⊃ 머신러닝 ⊃ 딥러닝","딥러닝 ⊃ 머신러닝 ⊃ AI","머신러닝 ⊃ AI ⊃ 딥러닝","셋은 서로 겹치지 않는 별개의 기술"], correctIndex:0 },
      { id:"ml-vs-dl-q1", type:"ox", prompt:"딥러닝은 머신러닝의 한 종류다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"머신러닝은 딥러닝의 한 종류다.", correctIndex:1 } ] },
      { id:"ml-vs-dl-q2", type:"ox", prompt:"머신러닝은 사람이 규칙을 일일이 짜 주는 기술이다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"머신러닝은 데이터를 보여 줘서 컴퓨터가 규칙을 스스로 찾게 하는 기술이다.", correctIndex:0 } ] },
      { id:"ml-vs-dl-q3", type:"mc", prompt:"스팸·정상 메일 수천 통을 보여 주자 컴퓨터가 '무료·당첨이 많으면 스팸' 같은 패턴을 찾았다. 어떤 방식인가?", options:["사람이 규칙을 적어 준 방식","데이터로 배우는 머신러닝","생각이 깊은 강한 AI","단서 없이 찍는 방식"], correctIndex:1 },
      { id:"ml-vs-dl-q4", type:"short", prompt:"집값을 예측하려고 사람이 골라 준 평수·층수·역 거리 같은 판단 단서를 (    )이라 한다.", answer:"특징", accept:["feature","피처","특징(feature)","특성"] },
      { id:"ml-vs-dl-q5", type:"ox", prompt:"전통 머신러닝은 어떤 단서를 볼지 사람이 골라 알려 줘야 했다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"전통 머신러닝은 어떤 단서를 볼지까지 스스로 찾아낸다.", correctIndex:1 } ] },
      { id:"ml-vs-dl-q6", type:"mc", prompt:"딥러닝의 '딥(deep)'이 뜻하는 것은?", options:["생각이 깊다","신경망의 층이 많다","데이터가 깊숙이 숨어 있다","계산이 오래 걸린다"], correctIndex:1 },
      { id:"ml-vs-dl-q7", type:"short", prompt:"딥러닝은 사람 뇌의 신경세포를 흉내 낸 (    )을 여러 겹 쌓아서 배운다.", answer:"인공신경망", accept:["인공 신경망","신경망"] },
      { id:"ml-vs-dl-q8", type:"ox", prompt:"딥러닝은 '귀 모양을 봐'라고 알려 주지 않아도, 쌓인 층이 선 → 모양 → 귀 순으로 단서를 스스로 만들어 낸다.", options:["O","X"], correctIndex:0 },
      { id:"ml-vs-dl-q9", type:"mc", prompt:"딥러닝이 전통 머신러닝보다 나은 점은?", options:["데이터가 적어도 된다","계산이 가볍다","판단의 단서를 스스로 찾는다","판단한 이유를 설명하기 쉽다"], correctIndex:2,
        alt:[ { prompt:"전통 머신러닝이 딥러닝보다 나은 점은?", options:["사진·소리·글을 특히 잘 다룬다","판단의 단서를 스스로 찾는다","계산이 가볍다","층이 많다"], correctIndex:2 } ] },
      { id:"ml-vs-dl-q10", type:"ox", prompt:"딥러닝은 어떤 일에서든 전통 머신러닝보다 좋은 선택이다.", options:["O","X"], correctIndex:1 },
      { id:"ml-vs-dl-q11", type:"ox", prompt:"엑셀 표 같은 숫자 데이터에는 가벼운 전통 머신러닝이 더 나을 때도 있다.", options:["O","X"], correctIndex:0 },
      { id:"ml-vs-dl-q12", type:"ox", prompt:"딥러닝은 왜 그렇게 판단했는지 설명하기 어려워 블랙박스라고 불린다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"딥러닝은 판단한 이유를 설명하기 쉬운 편이다.", correctIndex:1 } ] }
    ],
    enemies:[
      { key:"ml-vs-dl-deep", name:"겹겹이 쌓인 신경망", topic:"딥러닝: 층을 쌓아 단서까지 스스로", leader:true, model:"mech_heavy", q:["ml-vs-dl-q6","ml-vs-dl-q7","ml-vs-dl-q8","ml-vs-dl-q12","ml-vs-dl-k0","ml-vs-dl-k1"] },
      { key:"ml-vs-dl-assistant", name:"단서를 받아 적는 조수", topic:"머신러닝: 데이터로 배우기와 특징", model:"robot_flyer", q:["ml-vs-dl-q2","ml-vs-dl-q3","ml-vs-dl-q4","ml-vs-dl-q5"] },
      { key:"ml-vs-dl-doll", name:"세 겹 인형", topic:"AI ⊃ 머신러닝 ⊃ 딥러닝과 도구 고르기", model:"puppet_knight", q:["ml-vs-dl-q0","ml-vs-dl-q1","ml-vs-dl-q9","ml-vs-dl-q10","ml-vs-dl-q11"] }
    ]
  },
  {
    id:"data-learning", floorId:"ai", concept:"데이터와 학습", subject:"AI 학개론", weakness:1, archetype:"beast", palette:"verdant", accessory:"watch", book:19,
    sourceNote:"AI 학개론 · 3강 데이터와 학습 (12/21)",
    enemyHpMul:0.75,   /* 쉬움(1) 손님인데 문제가 16개라 적 체력을 낮춤 */
    explanation:"데이터는 AI의 교과서로, 사진·글·숫자·소리가 모두 데이터이며 엉망인 데이터를 넣으면 결과도 엉망입니다(Garbage In, Garbage Out). 문제에 해당하는 것이 입력(input), 데이터에 붙은 정답표가 레이블(label)입니다. 학습(training)은 풀고 → 정답과 비교하고 → 틀린 만큼 조정하기를 수만 번 되풀이하는 일이고, 이때 조정되는 다이얼이 파라미터, 학습이 끝난 결과물이 모델입니다. 데이터는 훈련(문제집)·검증(모의고사)·시험(최종 수능)으로 나누며, 답을 외운 것이 아닌 진짜 실력을 처음 보는 문제로 재야 하므로 시험 데이터는 학습 중에 절대 보여 주지 않습니다. 흰 고양이만 배운 AI가 검은 고양이를 못 알아보듯, 데이터는 양만큼 질과 다양성도 중요합니다.",
    gimmick:{ memo:{ key:"data-learning-swallower", add:2 } },   /* 통째로 외우기(2026-12-22): 지난 막에 맞선 책장으로 또 노리면 주사위 +2, 처음 보는 책장엔 없음 */
    questions:[
      { id:"data-learning-q0", type:"mc", prompt:"사진·글·숫자·소리처럼 AI가 공부할 때 쓰는 자료를 뭐라고 하나?", options:["데이터","파라미터","모델","레이블"], correctIndex:0 },
      { id:"data-learning-q1", type:"ox", prompt:"'Garbage In, Garbage Out'은 엉망인 데이터로 공부하면 결과도 엉망이라는 뜻이다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"'Garbage In, Garbage Out'은 데이터가 엉망이어도 결과는 잘 나온다는 뜻이다.", correctIndex:1 } ] },
      { id:"data-learning-q2", type:"short", prompt:"고양이 사진에 붙은 '고양이'처럼, 데이터에 붙은 정답표를 (    )이라 한다.", answer:"레이블", accept:["label","라벨","레이블(label)","정답","target","타깃","타겟"] },
      { id:"data-learning-q3", type:"mc", prompt:"고양이 사진과 '고양이'라는 정답이 짝으로 있다. 이때 사진은 무엇에 해당하나?", options:["레이블","입력(input)","모델","파라미터"], correctIndex:1,
        alt:[ { prompt:"고양이 사진과 '고양이'라는 정답이 짝으로 있다. 이때 '고양이'라는 정답은 무엇에 해당하나?", correctIndex:0 } ] },
      { id:"data-learning-q4", type:"mc", prompt:"AI의 학습(training)이 되풀이하는 과정은?", options:["정답을 먼저 외운다 → 문제를 지운다 → 끝낸다","사람이 규칙을 적는다 → 그대로 따른다 → 끝낸다","문제를 푼다 → 정답과 비교한다 → 틀린 만큼 조정한다","시험을 본다 → 데이터를 버린다 → 새로 시작한다"], correctIndex:2 },
      { id:"data-learning-q5", type:"short", prompt:"학습하면서 조금씩 맞춰 가는, 라디오의 볼륨 다이얼 같은 값을 (    )라고 한다.", answer:"파라미터", accept:["parameter","파라미터(parameter)","파라메터","매개변수"] },
      { id:"data-learning-q6", type:"ox", prompt:"학습할 때 파라미터는 사람이 하나하나 손으로 맞춰 준다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"학습할 때 파라미터는 AI가 틀린 만큼 스스로 조정한다.", correctIndex:0 } ] },
      { id:"data-learning-q7", type:"mc", prompt:"학습이 끝난 결과물, 곧 '학습 끝난 AI 본체'를 뭐라고 하나?", options:["데이터","레이블","입력","모델"], correctIndex:3 },
      { id:"data-learning-q8", type:"mc", prompt:"공부 중간에 보는 모의고사처럼 공부법을 점검하는 데이터는?", options:["훈련 데이터","검증 데이터","시험 데이터","레이블"], correctIndex:1,
        alt:[ { prompt:"공부용 문제집에 해당하는 데이터는?", correctIndex:0 } ] },
      { id:"data-learning-q9", type:"ox", prompt:"시험 데이터를 학습 중에 보여 주면 진짜 실력을 더 정확하게 잴 수 있다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"시험 데이터를 학습 중에 보여 주면 진짜 실력을 잴 수 없다.", correctIndex:0 } ] },
      { id:"data-learning-q10", type:"mc", prompt:"데이터를 훈련·검증·시험으로 나누는 까닭은?", options:["처음 보는 문제로 진짜 실력을 재려고","데이터의 양을 늘리려고","레이블을 붙이지 않으려고","학습을 한 번 만에 끝내려고"], correctIndex:0 },
      { id:"data-learning-q11", type:"ox", prompt:"흰 고양이 사진만 1만 장 배운 AI는 검은 고양이도 잘 알아본다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"흰 고양이 사진만 1만 장 배운 AI는 검은 고양이를 못 알아볼 수 있다.", correctIndex:0 } ] },
      { id:"data-learning-q12", type:"mc", prompt:"흰 고양이만 배운 AI가 검은 고양이를 못 알아보는 것은 데이터의 어떤 문제 때문인가?", options:["양이 너무 많아서","정답이 붙어 있어서","다양성이 부족해서","시험 데이터를 감춰서"], correctIndex:2 },
      { id:"data-learning-q13", type:"ox", prompt:"데이터는 양만큼 질과 다양성도 중요하다.", options:["O","X"], correctIndex:0 }
    ],
    enemies:[
      { key:"data-learning-swallower", name:"문제집을 삼킨 개구리", topic:"훈련·검증·시험 데이터 나누기", leader:true, model:"frog", q:["data-learning-q8","data-learning-q9","data-learning-q10","data-learning-k0","data-learning-k1"] },
      { key:"data-learning-labeler", name:"정답표를 붙이는 집게", topic:"데이터·레이블과 데이터의 질", model:"crab", q:["data-learning-q0","data-learning-q1","data-learning-q2","data-learning-q3","data-learning-q11","data-learning-q12","data-learning-q13"] },
      { key:"data-learning-thrower", name:"다이얼을 맞추는 연습생", topic:"학습·파라미터·모델", model:"robot_gunner", q:["data-learning-q4","data-learning-q5","data-learning-q6","data-learning-q7"] }
    ]
  },
  {
    id:"learning-types", floorId:"ai", concept:"지도·비지도·강화학습", subject:"AI 학개론", weakness:1, archetype:"fixer", palette:"amber", accessory:"orb", book:33,
    sourceNote:"AI 학개론 · 4강 지도 / 비지도 / 강화학습 (12/22)",
    enemyHpMul:0.75,   /* 쉬움(1) 손님인데 문제가 16개라 적 체력을 낮춤 */
    explanation:"지도학습은 정답(레이블)이 붙은 데이터로 풀고 채점하고 고치며 배우는 방식으로, 종류를 맞히는 분류(스팸/정상)와 숫자를 맞히는 회귀(기온·집값)로 나뉩니다. 비지도학습은 정답 없이 스스로 패턴을 찾는 방식으로, 비슷한 것끼리 묶는 군집화가 대표 예입니다. 정답 붙이는 사람 손이 안 들지만 묶은 결과의 의미는 사람이 해석해야 합니다. 강화학습은 정답 대신 보상으로 배우는 방식으로, 행동하는 AI 본인이 에이전트, 움직이는 세상이 환경, 행동의 결과로 받는 점수가 보상입니다(바둑 AI·게임 AI·로봇 걷기). 정답이 일부만 있으면 준지도학습, 정답을 데이터 자체에서 만들어 내면 자기지도학습이고, 요즘 거대 언어 모델은 자기지도학습이 핵심입니다.",
    gimmick:{ treat:{ key:"learning-types-shiba", add:2, light:1 } },   /* 간식(2026-12-22): 이 적과의 그 막 첫 합을 이긴 쪽이 보상을 받는다 — 사서면 다음 막 빛 +1, 적이면 다음 막 주사위 +2 */
    questions:[
      { id:"learning-types-q0", type:"mc", prompt:"풀고, 채점하고, 틀린 곳을 고치는 '정답지 있는 문제집' 같은 학습은?", options:["비지도학습","지도학습","강화학습","군집화"], correctIndex:1 },
      { id:"learning-types-q1", type:"ox", prompt:"내일 기온이나 집값처럼 숫자를 맞히는 일은 분류다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"내일 기온이나 집값처럼 숫자를 맞히는 일은 회귀다.", correctIndex:0 } ] },
      { id:"learning-types-q2", type:"mc", prompt:"메일이 스팸인지 정상인지 맞히는 일은 무엇인가?", options:["회귀","군집화","분류","보상"], correctIndex:2,
        alt:[ { prompt:"내일 서울 최고기온이 몇 도인지 맞히는 일은 무엇인가?", correctIndex:0 } ] },
      { id:"learning-types-q3", type:"ox", prompt:"지도학습에 쓰는 데이터에는 레이블(정답)이 붙어 있다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"비지도학습에 쓰는 데이터에는 레이블(정답)이 붙어 있다.", correctIndex:1 } ] },
      { id:"learning-types-q4", type:"short", prompt:"지도학습은 크게 둘로 나뉜다. 종류를 맞히면 분류, 숫자를 맞히면 (    )다.", answer:"회귀", accept:["regression","회귀(regression)"] },
      { id:"learning-types-q5", type:"mc", prompt:"뒤섞인 단추를 누가 시키지 않아도 색·크기별로 나누는 것에 빗댄 학습은?", options:["지도학습","강화학습","회귀","비지도학습"], correctIndex:3 },
      { id:"learning-types-q6", type:"short", prompt:"구매 기록만 보고 취향이 비슷한 손님끼리 묶는 것처럼, 비슷한 것끼리 묶는 비지도학습의 대표 예는 (    )다.", answer:"군집화", accept:["clustering","클러스터링","군집화(clustering)","군집"] },
      { id:"learning-types-q7", type:"ox", prompt:"비지도학습은 묶은 결과가 무슨 의미인지까지 스스로 알려 준다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"비지도학습으로 묶은 결과가 무슨 의미인지는 사람이 해석해야 한다.", correctIndex:0 } ] },
      { id:"learning-types-q8", type:"mc", prompt:"비지도학습의 장점은?", options:["정답 붙이는 사람 손이 안 든다","묶은 결과의 의미가 저절로 나온다","행동마다 보상을 받는다","숫자를 정확히 맞힌다"], correctIndex:0 },
      { id:"learning-types-q9", type:"ox", prompt:"강화학습은 정답 대신 보상으로 배운다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"강화학습은 행동마다 붙은 정답표를 보고 배운다.", correctIndex:1 } ] },
      { id:"learning-types-q10", type:"mc", prompt:"바둑 AI가 이기면 +1, 지면 −1 점수를 받으며 실력을 키운다. 어떤 학습인가?", options:["지도학습","비지도학습","강화학습","준지도학습"], correctIndex:2 },
      { id:"learning-types-q11", type:"short", prompt:"강화학습에서 행동하는 AI 본인을 (    )라고 한다.", answer:"에이전트", accept:["agent","에이전트(agent)"] },
      { id:"learning-types-q12", type:"mc", prompt:"강화학습에서 게임판처럼 에이전트가 움직이는 세상을 뭐라고 하나?", options:["보상","환경","레이블","군집"], correctIndex:1,
        alt:[ { prompt:"강화학습에서 행동의 결과로 받는 점수를 뭐라고 하나?", correctIndex:0 } ] },
      { id:"learning-types-q13", type:"ox", prompt:"요즘 거대 언어 모델은 정답을 데이터 자체에서 만들어 내는 자기지도학습이 핵심이다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"정답 붙은 데이터가 적을 때 일부만 정답을 주는 방식을 자기지도학습이라 한다.", correctIndex:1 } ] }
    ],
    enemies:[
      { key:"learning-types-teacher", name:"정답지를 쥔 선생", topic:"지도학습: 분류와 회귀", leader:true, q:["learning-types-q0","learning-types-q1","learning-types-q2","learning-types-q3","learning-types-q4","learning-types-k0","learning-types-k1"] },
      { key:"learning-types-buttons", name:"단추를 삼킨 덩어리", topic:"비지도학습: 군집화와 섞어 쓰기", model:"slime_spiky", q:["learning-types-q5","learning-types-q6","learning-types-q7","learning-types-q8","learning-types-q13"] },
      { key:"learning-types-shiba", name:"간식을 기다리는 개", topic:"강화학습: 에이전트·환경·보상", model:"shiba", q:["learning-types-q9","learning-types-q10","learning-types-q11","learning-types-q12"] }
    ]
  },
  {
    id:"neural-network", floorId:"ai", concept:"신경망 기초", subject:"AI 학개론", weakness:1, archetype:"scholar", palette:"rust", accessory:"chain", book:32,
    sourceNote:"AI 학개론 · 5강 신경망 기초 (12/23)",
    enemyHpMul:0.95,   /* 쉬움(1) 손님인데 문제가 17개라 적 체력을 낮춤 */
    explanation:"뉴런(퍼셉트론)은 숫자 여러 개를 받아 계산하고 숫자 하나를 내보내는 작은 계산기로, 뇌에서 아이디어만 빌렸을 뿐 실제 뇌와는 많이 다릅니다. 계산은 (입력 × 가중치)를 다 더하고 + 편향이며, 가중치는 입력이 얼마나 중요한지, 편향은 입력과 상관없는 기본 성향입니다. AI가 학습한다는 것은 층 수를 바꾸는 게 아니라 이 가중치와 편향을 알맞게 맞추는 일입니다. 활성화 함수는 결과를 변환하는 스위치로, 없으면 몇 겹을 쌓아도 직선 하나짜리 계산밖에 못 합니다(ReLU: 0보다 작으면 0, 아니면 그대로 / 시그모이드: 0~1 사이로 누름). 층은 입력층 → 은닉층(특징을 뽑음) → 출력층(최종 답)이고 은닉층이 많이 쌓이면 딥러닝입니다. 입력이 앞으로 흘러 답이 나오는 과정이 순전파이며, 처음엔 다이얼이 아무렇게나 맞춰져 있어 엉터리 답이 나옵니다.",
    gimmick:{ cut:{ key:"neural-network-gate", at:4 } },   /* 약한 신호 자르기(2026-12-23, ReLU): 값 4 이하로 들어온 공격은 체력 피해 0. 정답·흐트러짐이면 통함 */
    questions:[
      { id:"neural-network-q0", type:"mc", prompt:"신경망의 뉴런(퍼셉트론)이 하는 일은?", options:["숫자 하나를 받아 사진으로 바꾼다","숫자 여러 개를 받아 계산하고 숫자 하나를 내보낸다","정답표를 데이터에 붙인다","사람의 생각을 그대로 복제한다"], correctIndex:1 },
      { id:"neural-network-q1", type:"ox", prompt:"신경망은 사람의 뇌를 그대로 복제한 것이다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"신경망은 뇌의 신경세포에서 아이디어만 빌려 왔고, 실제 뇌와는 많이 다르다.", correctIndex:0 } ] },
      { id:"neural-network-q2", type:"short", prompt:"뉴런에서 각 입력이 얼마나 중요한지 정하는 숫자를 (    )라고 한다.", answer:"가중치", accept:["weight","가중치(weight)","웨이트"] },
      { id:"neural-network-q3", type:"mc", prompt:"입력과 상관없이 '기본적으로 얼마나 가고 싶은가' 같은 성향을 나타내는 숫자는?", options:["가중치","픽셀","편향","출력"], correctIndex:2,
        alt:[ { prompt:"날씨는 중요하고 간식 종류는 덜 중요하다는 것처럼, 입력의 중요도를 나타내는 숫자는?", correctIndex:0 } ] },
      { id:"neural-network-q4", type:"mc", prompt:"뉴런 하나가 하는 계산으로 옳은 것은?", options:["(입력 × 가중치)를 다 더하고 + 편향","(입력 × 편향)을 다 더하고 + 가중치","입력을 다 더하고 ÷ 층 수","가중치를 다 더하고 × 편향"], correctIndex:0 },
      { id:"neural-network-q5", type:"ox", prompt:"신경망이 학습한다는 것은 층 수를 늘리는 일이다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"신경망이 학습한다는 것은 가중치와 편향을 알맞게 맞추는 일이다.", correctIndex:0 } ] },
      { id:"neural-network-q6", type:"mc", prompt:"'소풍 갈까?'를 정하는 뉴런에서 날씨를 간식 종류보다 훨씬 중요하게 보려면?", options:["날씨의 가중치를 크게 한다","간식의 가중치를 크게 한다","출력층을 없앤다","날씨 정보를 빼고 계산한다"], correctIndex:0 },
      { id:"neural-network-q7", type:"short", prompt:"뉴런의 계산 결과를 변환해서, 켜질지 말지 정하는 스위치 같은 함수를 (    ) 함수라고 한다.", answer:"활성화", accept:["활성화 함수","activation","activation function","활성화함수"] },
      { id:"neural-network-q8", type:"mc", prompt:"활성화 함수가 없으면 뉴런을 여러 겹 쌓아도 어떻게 되나?", options:["곡선 같은 복잡한 패턴을 더 잘 배운다","직선 하나짜리 단순한 계산밖에 못 한다","정답이 저절로 붙는다","입력층이 사라진다"], correctIndex:1 },
      { id:"neural-network-q9", type:"mc", prompt:"ReLU에 −3을 넣으면 나오는 값은?", options:["0","3","−3","1"], correctIndex:0,
        alt:[ { prompt:"ReLU에 3을 넣으면 나오는 값은?", correctIndex:1 } ] },
      { id:"neural-network-q10", type:"ox", prompt:"시그모이드는 결과를 0과 1 사이로 눌러 주는 활성화 함수다.", options:["O","X"], correctIndex:0,
        alt:[ { prompt:"시그모이드는 0보다 작으면 0, 아니면 그대로 내보내는 활성화 함수다.", correctIndex:1 } ] },
      { id:"neural-network-q11", type:"mc", prompt:"중간에서 특징을 뽑아내고, 겹이 여러 개일 수 있는 층은?", options:["입력층","은닉층","출력층","정답층"], correctIndex:1,
        alt:[ { prompt:"'고양이 90%, 강아지 10%'처럼 최종 답이 나오는 층은?", correctIndex:2 } ] },
      { id:"neural-network-q12", type:"ox", prompt:"은닉층이 많이 쌓인 신경망으로 배우는 것이 딥러닝이다.", options:["O","X"], correctIndex:0 },
      { id:"neural-network-q13", type:"short", prompt:"데이터가 입력층 → 은닉층 → 출력층으로 한 방향으로 흘러가 답이 나오는 과정을 (    )라고 한다.", answer:"순전파", accept:["forward","순전파(forward)","순방향 전파","forward propagation","포워드"] },
      { id:"neural-network-q14", type:"ox", prompt:"신경망은 학습하기 전 처음부터 알맞은 답을 내놓는다.", options:["O","X"], correctIndex:1,
        alt:[ { prompt:"처음엔 다이얼이 아무렇게나 맞춰져 있어 신경망이 엉터리 답을 내놓는다.", correctIndex:0 } ] }
    ],
    enemies:[
      { key:"neural-network-neuron", name:"소풍을 셈하는 계산기", topic:"뉴런: 가중치와 편향", leader:true, model:"workshop", q:["neural-network-q0","neural-network-q1","neural-network-q2","neural-network-q3","neural-network-q4","neural-network-q6","neural-network-k1"] },
      { key:"neural-network-gate", name:"작은 소리를 자르는 문", topic:"활성화 함수: ReLU와 시그모이드", model:"gate", q:["neural-network-q7","neural-network-q8","neural-network-q9","neural-network-q10"] },
      { key:"neural-network-layers", name:"층층이 넘기는 서랍장", topic:"층과 순전파, 학습의 뜻", model:"server", q:["neural-network-q5","neural-network-q11","neural-network-q12","neural-network-q13","neural-network-q14","neural-network-k0"] }
    ]
  }
];

/* 예시: 에고 기프트 수치와 드롭 규칙은 이 상수만 바꿔 조정한다. 개별 기프트는 매우 약하고, 회상으로 쌓이면 의미가 생긴다. */
/* 2026-11-28 연속 정답 콤보: 연속 정답이 at 번째부터 그 막 사서 주사위 최솟값·최댓값 +bonus. 오답이면 0, 손님마다 새로 */
const COMBO = { at: 3, bonus: 1 };
/* 2026-11-28 손님 숙달 별(0~3)·재방문: ★1 첫 정복. ★k→★k+1 은 ★k 를 받고 wait[k]일 지나 다시 이기고 그 판 정답률 acc[k] 이상.
   다시 찾아오는 날 = 별을 받은 뒤 due[별-1]일(★3 뒤엔 due[3]일마다). 찾아온 날 접대하면 기프트 확률 +revisitBonus(회상 상한 안) */
const MASTERY = { wait: [0, 1, 3], acc: [0, 0.7, 0.8], due: [1, 3, 7, 30], revisitBonus: 0.15 };
const EGO_GIFT_RULES = {
  dropRateFirstClear: 0.5,
  dropRateRecall: 0.3,
  pityEvery: 10,                // 몬테카를로 20만 회: 한 손님의 기프트 3종을 모두 모으는 데 평균 약 10.2회(중앙값 9, 90%≤17회)
  newWeight: 3,                 // 미보유 기프트가 보유 기프트보다 3배 잘 나온다
  moonBonusMax: 0.4,            // 달의 계시 점수비만큼 드롭률에 더함
  moonFirstCap: 0.9,            // 첫 접대 보정 상한
  moonRecallCap: 0.7,           // 회상 보정 상한
  /* 몸의 부위. 기프트는 정확히 한 부위에 속하고, 부위당 하나만 착용한다. */
  slots: ["머리","눈","얼굴","목","가슴","손","등","발"],
  /* 기프트 하나는 아주 작다. 장서복 하나(시작 빛 +1 등)보다 한참 약하게. */
  unit: { hp:1, staggerPct:0.01, dmgPct:0.01 },
  /* 한 손님의 기프트 3종을 모두 착용하면 세트 보너스 (보유가 아니라 착용 기준) */
  setBonus: { hp:2, staggerPct:0.01 },
  /* 2026-12-12 조건부 효과(eff): 막마다 한 번 발동. 선명하면 크기 +1 — 재방문 승리 뒤 vividDays 일 동안, 또는 그 손님 3종을 모두 착용(세트 보너스 대신) */
  vividDays: 7
};
const EGO_GIFTS = [
  { id:"sand-heart", guestId:"pomodoro", name:"모래시계의 심장", slot:"손", art:"hourglass",
    text:"시간의 결을 쥐지만, 겨우 숨 한 줌이다.", perk:{ hp:2 } },
  { id:"cycle-crest", guestId:"pomodoro", name:"적색 주기의 문장", slot:"가슴", art:"crest",
    text:"리듬이 가슴에 붙는다. 아주 얕게.", perk:{ staggerPct:1 } },
  { id:"short-rest-charm", guestId:"pomodoro", name:"짧은 휴식의 부적", slot:"목", art:"charm",
    text:"5분의 온기가 목덜미에 남는다.", perk:{ hp:1 } },
  { id:"blank-afterimage", guestId:"active-recall", name:"백지의 잔상", slot:"손", art:"page",
    text:"빈 페이지가 손끝을 스친다.", perk:{ dmgPct:1 } },
  { id:"recall-lens", guestId:"active-recall", name:"회상의 렌즈", slot:"눈", art:"lens",
    text:"꺼낸 기억이 조금 더 또렷하다.", perk:{ staggerPct:1 } },
  { id:"underlined-mark", guestId:"active-recall", name:"밑줄의 홍조", slot:"얼굴", art:"mark",
    text:"중요한 문장이 볼에 스며 있다.", perk:{ dmgPct:1 } },
  { id:"interval-gear", guestId:"spaced-repetition", name:"간격의 톱니", slot:"등", art:"gear",
    text:"되돌아올 때가 희미하게 빛난다.", perk:{ staggerPct:1 } },
  { id:"fading-ribbon", guestId:"spaced-repetition", name:"희미한 리본", slot:"머리", art:"ribbon",
    text:"잊히기 직전을 한번 붙잡는다.", perk:{ hp:1 } },
  { id:"review-clasp", guestId:"spaced-repetition", name:"복습의 걸쇠", slot:"가슴", art:"clasp",
    text:"다시 펼 때의 손맛이 남는다.", perk:{ dmgPct:1 } },
  { id:"seer-orb", guestId:"metacognition", name:"알아차림의 구슬", slot:"손", art:"orb",
    text:"자신이 조금 더 보인다.", perk:{ staggerPct:1 } },
  { id:"unknown-sigil", guestId:"metacognition", name:"아직 모름의 인", slot:"얼굴", art:"sigil",
    text:"모르는 것을 입가에 적어두었다.", perk:{ hp:1 } },
  { id:"blind-spot-pin", guestId:"metacognition", name:"사각의 핀", slot:"발", art:"pin",
    text:"놓친 부분을 발끝에 새긴다.", perk:{ dmgPct:1 } },
  { id:"becc-bookmark", guestId:"beccaria", name:"『범죄와 형벌』의 책갈피", slot:"가슴", art:"bookmark",
    text:"1764년, 복수가 아닌 예방을 적은 쪽에 꽂혀 있다.", perk:{ dmgPct:1 } },
  { id:"becc-eye", guestId:"beccaria", name:"반(反)고문의 눈", slot:"눈", art:"eye",
    text:"고문과 사형에 반대하는 맑은 시선.", perk:{ hp:1 } },
  { id:"becc-knot", guestId:"beccaria", name:"합리의 매듭", slot:"목", art:"knot",
    text:"인간은 비용과 이익을 따진다는 생각이 매듭 지어져 있다.", perk:{ staggerPct:1 } },
  { id:"cert-stamp", guestId:"three-conditions", name:"확실의 인장", slot:"손", art:"stamp",
    text:"반드시 처벌받는다는 확신이 찍힌다.", perk:{ dmgPct:1 } },
  { id:"swift-wing", guestId:"three-conditions", name:"신속의 날개", slot:"발", art:"wing",
    text:"빠르게 닿는 처벌의 가벼운 걸음.", perk:{ staggerPct:1 } },
  { id:"prop-crown", guestId:"three-conditions", name:"비례의 저울관", slot:"머리", art:"scale",
    text:"범죄의 무게에 맞는 처벌만을 올려 둔다.", perk:{ hp:1 } },
  { id:"hedon-abacus", guestId:"bentham", name:"쾌락 계산판", slot:"손", art:"abacus",
    text:"형벌의 고통이 범죄의 쾌락을 조금만 넘으면 된다.", eff:{ on:"combo", n:2, do:"emo", k:1 } },
  { id:"greatest-badge", guestId:"bentham", name:"최대 행복의 배지", slot:"가슴", art:"badge",
    text:"최대 다수의 최대 행복이 가슴에 달려 있다.", eff:{ on:"correct", do:"calm", k:1 } },
  { id:"panopticon-eye", guestId:"bentham", name:"원형 감시의 눈", slot:"눈", art:"oculus",
    text:"원형 감옥의 한 명의 감시자가 모두를 본다.", eff:{ on:"hit", do:"frag", k:1, to:"foe" } },
  { id:"legal-scroll", guestId:"legality", name:"법전의 두루마리", slot:"등", art:"scroll",
    text:"죄와 벌이 미리 적혀 있다.", eff:{ on:"key", do:"draw", k:1 } },
  { id:"legal-wig", guestId:"legality", name:"재판관의 가발", slot:"머리", art:"wig",
    text:"재량이 아니라 법으로 판결한다는 표식.", eff:{ on:"win", do:"str", k:1 } },
  { id:"legal-tablet", guestId:"legality", name:"죄형의 석판", slot:"가슴", art:"tablet",
    text:"범죄와 형벌이 새겨진 석판.", eff:{ on:"hurt", do:"prot", k:1 } },
  { id:"marginal-stairs", guestId:"deterrence", name:"한계의 계단", slot:"발", art:"stairs",
    text:"폭행에서 살인으로 오르지 못하게 한 칸씩 막아 둔 계단.", eff:{ on:"lose", do:"calm", k:1 } },
  { id:"catch-chart", guestId:"deterrence", name:"검거 확률의 그래프", slot:"등", art:"chart",
    text:"잡힐 확률이 높을수록 억제가 커진다.", eff:{ on:"break", do:"light", k:1 } },
  { id:"vital-vial", guestId:"deterrence", name:"생활반응의 시약병", slot:"손", art:"vial",
    text:"과학수사가 검거 가능성을 끌어올린다.", eff:{ on:"wrong", do:"heal", k:1 } },
  { id:"equal-mask", guestId:"limits", name:"똑같은 얼굴의 가면", slot:"얼굴", art:"mask",
    text:"모두가 똑같이 합리적이라는 가정.", eff:{ on:"low", do:"prot", k:1 } },
  { id:"prefrontal-compass", guestId:"limits", name:"전전두엽의 나침반", slot:"머리", art:"compass",
    text:"비용과 이익을 가늠하는 추론의 바늘.", eff:{ on:"correct", do:"emo", k:1 } },
  { id:"article10-gavel", guestId:"limits", name:"제10조의 판결봉", slot:"목", art:"gavel",
    text:"심신상실은 벌하지 않고, 심신미약은 형을 감경할 수 있다.", eff:{ on:"hurt", do:"calm", k:1 } },
  { id:"truth-public-scale", guestId:"defamation-truth", name:"진실과 공익의 저울", slot:"머리", art:"scale",
    text:"진실성과 공익성, 두 접시가 함께 차야 위법성이 조각된다.", eff:{ on:"key", do:"calm", k:2 } },
  { id:"defendant-proof-scroll", guestId:"defamation-truth", name:"피고인의 입증 두루마리", slot:"등", art:"scroll",
    text:"제310조의 입증은 피고인의 몫. 다만 자유로운 증명으로.", eff:{ on:"wrong", do:"draw", k:1 } },
  { id:"military-64-gavel", guestId:"defamation-truth", name:"군형법 제64조의 판결봉", slot:"목", art:"gavel",
    text:"제310조는 군형법 제64조 제3항에도 유추적용된다.", eff:{ on:"kill", do:"heal", k:2 } },
  { id:"refined-filter", guestId:"insult", name:"순화의 여과지", slot:"얼굴", art:"mask",
    text:"순화하고 순화해도 세다 싶으면, 그것이 모욕적 언사다.", eff:{ on:"lose", do:"feeble", k:1, to:"foe" } },
  { id:"complaint-seal", guestId:"insult", name:"고소장의 인장", slot:"손", art:"stamp",
    text:"모욕죄는 친고죄. 고소가 있어야 움직인다.", eff:{ on:"combo", n:3, do:"light", k:1 } },
  { id:"press-badge", guestId:"insult", name:"출판물의 완장", slot:"가슴", art:"badge",
    text:"출판물이면 가중, 단 비방할 목적이 있어야.", eff:{ on:"hit", do:"emo", k:1 } },
  { id:"protection-gear", guestId:"business-value", name:"보호가치의 톱니", slot:"손", art:"gear",
    text:"업무로 보호받으려면 보호가치가 있어야 한다.", eff:{ on:"hurt", do:"heal", k:1 } },
  { id:"expired-lease-clasp", guestId:"business-value", name:"만료된 대여 계약의 걸쇠", slot:"목", art:"clasp",
    text:"계약이 적법하지 않아도, 형사법만 어기지 않으면 업무는 보호된다.", eff:{ on:"break", do:"draw", k:1 } },
  { id:"public-duty-badge", guestId:"business-value", name:"공무와 업무의 구분 휘장", slot:"가슴", art:"badge",
    text:"위력으로 공무를 방해해도 업무방해죄는 성립하지 않는다.", eff:{ on:"correct", do:"haste", k:1 } },
  { id:"payment-abacus", guestId:"credit-bid", name:"지불 능력의 주판", slot:"손", art:"abacus",
    text:"신용은 지불 의사와 지불 능력에 한정된다.", eff:{ on:"win", do:"light", k:1 } },
  { id:"adware-lens", guestId:"credit-bid", name:"애드웨어의 렌즈", slot:"눈", art:"lens",
    text:"동의로 설치된 프로그램이 광고를 바꿔도 장애업무방해죄는 아니다.", eff:{ on:"hit", do:"bind", k:1, to:"foe" } },
  { id:"bid-fairness-scale", guestId:"credit-bid", name:"입찰 공정의 저울", slot:"등", art:"scale",
    text:"담합이 있어도 입찰의 공정에 영향이 없으면 성립하지 않는다.", eff:{ on:"low", do:"calm", k:2 } },
  { id:"deception-mask", guestId:"business-means", name:"위계의 가면", slot:"얼굴", art:"mask",
    text:"위계는 남을 속이는 일. 자기 자신을 속이는 것은 위계가 아니다.", eff:{ on:"lose", do:"para", k:1, to:"foe" } },
  { id:"review-gap-lens", guestId:"business-means", name:"심사대의 확대경", slot:"눈", art:"lens",
    text:"조작이 없었어도 자격이 충분했다는 이유로는 성립이 부정되지 않는다.", eff:{ on:"wrong", do:"calm", k:1 } },
  { id:"pressure-scale", guestId:"business-means", name:"압박의 저울", slot:"등", art:"scale",
    text:"위력은 압박의 강도, 피고인과 피해자의 관계까지 함께 잰다.", eff:{ on:"win", do:"feeble", k:1, to:"foe" } },
  { id:"ballot-tablet", guestId:"business-dispute", name:"찬반투표의 투표용지", slot:"손", art:"tablet",
    text:"찬반투표를 위한 작업 중단은 업무방해죄가 되지 않는다.", eff:{ on:"combo", n:2, do:"calm", k:1 } },
  { id:"mediation-stamp", guestId:"business-dispute", name:"조정신청의 도장", slot:"가슴", art:"stamp",
    text:"조정신청과 찬반투표를 건너뛴 쟁의는 정당성을 잃는다.", eff:{ on:"hurt", do:"emo", k:1 } },
  { id:"lockout-clasp", guestId:"business-dispute", name:"직장폐쇄의 빗장", slot:"목", art:"clasp",
    text:"적법한 직장폐쇄 뒤의 불응은 퇴거불응, 침입은 주거침입.", eff:{ on:"break", do:"prot", k:1 } },
  { id:"door-knob-charm", guestId:"residence-intrusion", name:"착수의 문고리", slot:"손", art:"knob",
    text:"문고리를 당기는 순간 착수, 몸의 일부만 들어가도 기수.", eff:{ on:"hit", do:"haste", k:1 } },
  { id:"courtyard-lantern", guestId:"residence-intrusion", name:"위요지의 등불", slot:"등", art:"lantern",
    text:"정원·마당·복도·엘리베이터도 주거의 평온이 미치는 곳.", eff:{ on:"low", do:"light", k:1 } },
  { id:"checkout-key", guestId:"residence-intrusion", name:"퇴실 시각의 열쇠", slot:"목", art:"key",
    text:"적법하게 들어온 자가 나가지 않을 때 비로소 퇴거불응.", eff:{ on:"kill", do:"draw", k:1 } },
  { id:"possession-glove", guestId:"property-theft", name:"타인 점유의 장갑", slot:"손", art:"pin",
    text:"남이 사실상 지배하는 것을 가져갈 때 절도가 된다.", eff:{ on:"win", do:"calm", k:1 } },
  { id:"returned-card", guestId:"property-theft", name:"제자리에 둔 카드", slot:"가슴", art:"page",
    text:"카드는 쓰고 돌려놓으면 사용절도, 통장은 돌려놓아도 절도.", eff:{ on:"wrong", do:"prot", k:1 } },
  { id:"kinship-knot", guestId:"property-theft", name:"핏줄의 매듭", slot:"목", art:"knot",
    text:"근친이든 원친이든 친고죄, 기준은 행위 시.", eff:{ on:"key", do:"heal", k:2 } },
  { id:"night-hourglass", guestId:"theft-intent", name:"밤낮의 모래시계", slot:"머리", art:"hourglass",
    text:"절도의 착수가 보이면 먼저 밤인지 낮인지 확인한다.", eff:{ on:"lose", do:"light", k:1 } },
  { id:"lifted-ring", guestId:"theft-intent", name:"들어 올린 금반지", slot:"손", art:"ring",
    text:"물색하면 착수, 들어 올리면 기수.", eff:{ on:"hit", do:"heal", k:1 } },
  { id:"borrowed-name-seal", guestId:"theft-intent", name:"빌려준 이름의 인장", slot:"가슴", art:"seal",
    text:"안으로는 돈 낸 사람의 것, 밖으로는 이름 낸 사람의 것.", eff:{ on:"correct", do:"str", k:1 } },
  { id:"sunset-lantern", guestId:"aggravated-theft", name:"일몰과 일출의 등불", slot:"손", art:"lantern",
    text:"해가 진 뒤부터 뜨기 전까지, 들어설 때 이미 훔칠 마음이어야 한다.", eff:{ on:"combo", n:3, do:"draw", k:1 } },
  { id:"screen-clasp", guestId:"aggravated-theft", name:"떼어 낸 방충망의 걸쇠", slot:"가슴", art:"clasp",
    text:"떼어 낸 것은 부순 것이 아니다.", eff:{ on:"break", do:"str", k:1 } },
  { id:"habit-stamp", guestId:"aggravated-theft", name:"상습의 낙인", slot:"목", art:"stamp",
    text:"1.5배까지 무거워지고, 주거침입은 따로 센다.", eff:{ on:"hit", do:"bleed", k:1, to:"foe" } },
  { id:"dragged-sleeve", guestId:"robbery", name:"끌려간 소매의 매듭", slot:"손", art:"knot",
    text:"넘어지면 날치기, 끌려가면 강도.", eff:{ on:"hurt", do:"str", k:1 } },
  { id:"suppressed-mask", guestId:"robbery", name:"억눌린 숨의 가면", slot:"얼굴", art:"mask",
    text:"빼앗긴 줄 몰라도, 반항이 눌렸다면 강도다.", eff:{ on:"kill", do:"light", k:1 } },
  { id:"hostage-seal", guestId:"robbery", name:"풀려나지 않는 인장", slot:"등", art:"seal",
    text:"인질을 풀어 주어도 인질강도는 가벼워지지 않는다.", eff:{ on:"low", do:"str", k:1 } },
  { id:"custody-cuff", guestId:"quasi-robbery", name:"확보되지 않은 수갑", slot:"손", art:"ring",
    text:"붙잡혔어도 신병이 불확실하면, 그 폭행은 준강도다.", eff:{ on:"break", do:"calm", k:1 } },
  { id:"two-moments-lens", guestId:"quasi-robbery", name:"두 시각의 렌즈", slot:"눈", art:"lens",
    text:"기수는 절도시에, 흉기는 폭행시에 본다.", eff:{ on:"key", do:"str", k:1 } },
  { id:"separate-sentence-tag", guestId:"quasi-robbery", name:"강도장의 꼬리표", slot:"목", art:"stamp",
    text:"강도·도박·장물의 상습은 따로 형을 정한다.", eff:{ on:"lose", do:"prot", k:1 } },
  { id:"vending-button", guestId:"what-is-ai", name:"자판기의 단추", slot:"손", art:"knob",
    text:"누르면 정해진 대로. 사람이 적어 준 만큼만 안다.", eff:{ on:"correct", do:"prot", k:1 } },
  { id:"whisker-lens", guestId:"what-is-ai", name:"수염을 세는 렌즈", slot:"눈", art:"lens",
    text:"귀와 수염과 눈, 만 장을 보고 스스로 찾은 무늬.", eff:{ on:"combo", n:2, do:"light", k:1 } },
  { id:"plausible-mask", guestId:"what-is-ai", name:"그럴듯함의 가면", slot:"얼굴", art:"mask",
    text:"그럴듯하지만 틀릴 수 있다는 것을 잊지 않는다.", eff:{ on:"wrong", do:"calm", k:1 } },
  { id:"outer-doll", guestId:"ml-vs-dl", name:"맨 바깥 인형", slot:"머리", art:"crest",
    text:"한 겹을 열면 또 한 겹. 큰 것부터 차례로.", eff:{ on:"kill", do:"light", k:1 } },
  { id:"square-meter-note", guestId:"ml-vs-dl", name:"평수와 층수의 쪽지", slot:"손", art:"page",
    text:"어떤 단서를 볼지, 사람이 골라 적어 준 쪽지.", eff:{ on:"key", do:"draw", k:1 } },
  { id:"deep-layer-pin", guestId:"ml-vs-dl", name:"깊은 층의 핀", slot:"목", art:"pin",
    text:"깊다는 건 생각이 아니라 층이 많다는 뜻이다.", eff:{ on:"break", do:"emo", k:1 } },
  { id:"answer-sticker", guestId:"data-learning", name:"정답표 스티커", slot:"가슴", art:"badge",
    text:"사진마다 하나씩. 떼면 문제가 되고, 붙이면 공부가 된다.", eff:{ on:"hit", do:"draw", k:1 } },
  { id:"free-throw-band", guestId:"data-learning", name:"자유투의 손목띠", slot:"손", art:"ribbon",
    text:"던지고, 견주고, 고친다. 빗나간 만큼만.", eff:{ on:"lose", do:"str", k:1 } },
  { id:"sealed-exam", guestId:"data-learning", name:"덮어 둔 시험지", slot:"등", art:"seal",
    text:"처음 보는 문제여야 한다. 그래서 아직 덮여 있다.", eff:{ on:"correct", do:"calm", k:1 } },
  { id:"red-pen-cap", guestId:"learning-types", name:"빨간 펜의 뚜껑", slot:"머리", art:"stamp",
    text:"정답이 있을 때에만 열리는 뚜껑.", eff:{ on:"key", do:"str", k:1 } },
  { id:"unnamed-button", guestId:"learning-types", name:"이름 없는 단추", slot:"가슴", art:"clasp",
    text:"비슷한 것끼리 모였다. 무엇인지는 사람이 붙일 이름이다.", eff:{ on:"combo", n:2, do:"draw", k:1 } },
  { id:"good-dog-bell", guestId:"learning-types", name:"잘했다는 방울", slot:"목", art:"charm",
    text:"한 번 울리면 다음에도 앉는다.", eff:{ on:"win", do:"emo", k:1 } },
  { id:"weather-dial", guestId:"neural-network", name:"날씨의 다이얼", slot:"손", art:"knob",
    text:"끝까지 돌리지 않는다. 중요한 만큼만.", eff:{ on:"hurt", do:"str", k:1 } },
  { id:"threshold-key", guestId:"neural-network", name:"문턱의 열쇠", slot:"목", art:"key",
    text:"약한 소리에는 돌아가지 않는 열쇠.", eff:{ on:"break", do:"draw", k:1 } },
  { id:"layered-steps", guestId:"neural-network", name:"층층이 내려가는 계단", slot:"발", art:"stairs",
    text:"들어온 것은 앞으로만 간다.", eff:{ on:"correct", do:"haste", k:1 } }
];
const EGO_BY = Object.fromEntries(EGO_GIFTS.map(g=>[g.id,g]));


const COMBAT = {
  playerStartHp:100, baseLight:3, maxLightCap:6, lightPerTurn:1,
  emotionMax:5, chargesPerEmotion:2, weakAccuracyThreshold:0.7,
  guestHp:{1:28,2:44,3:64},
  guestStagger:{1:12,2:16,3:22},          // 흐트러짐 저항 게이지 (0이 되면 흐트러짐)
  playerStagger:26,                       // 사서 레벨 제거: 1:1 사서 체력·흐트러짐은 고정값 (기프트·장서복만 더함)
  quizShift:2, keyShift:3,                // 정답 시 내 주사위 +, 오답 시 −
  quizGuestShift:1, keyWrongGuestShift:1, // (예전 고정값 — 지금은 아래 pct 를 쓴다)
  /* 주사위 변동은 비율: 각 끝(min·max)에 곱해 반올림, 변동은 최소 1, 하한 1, hi≥lo.
     정답: 내 +right(핵심 keyRight) + emotionPer×감정단계, 손님 −guestRight. 오답: 내 −wrong(핵심 keyWrong), 핵심 문항 오답일 때만 손님 +guestKeyWrong */
  pct:{right:0.20, wrong:0.20, keyRight:0.30, keyWrong:0.30, emotionPer:0.05, guestRight:0.20, guestKeyWrong:0.20},
  correctStagger:1.25, keyCorrectStagger:1.75,
  bigEvery:{1:4,2:3,3:3}
};
function playerStaggerMax(){ return COMBAT.playerStagger; }


/* Combat pages: when adding a page from lecture notes, include `flavor` —
   a short 1–2 line in-world quote that embeds the actual study concept
   (accurate fact, phrased stylishly) so reading the card reinforces learning. */
const COMBAT_PAGES = [
  {id:"turn-page",name:"첫 장 넘기기",cost:1,emotion:0,dice:[{type:"참격",min:2,max:5}],text:"서고의 기본 공격 책장.",starter:true,rarity:"N",floorId:null,subject:"기본",
    flavor:"공부는 첫 장을 넘기는 그 순간에 시작된다."},
  {id:"margin-guard",name:"여백의 방어",cost:1,emotion:0,dice:[{type:"방어",min:2,max:6}],text:"손님의 일격을 여백으로 받아낸다.",starter:true,rarity:"N",floorId:null,subject:"기본",
    flavor:"여백을 남겨 두어야, 다음에 적을 생각이 들어올 자리가 생긴다."},
  {id:"silence",name:"서고의 침묵",cost:1,emotion:0,dice:[{type:"회피",min:3,max:6}],text:"공격을 흐름에 흘린다.",starter:true,rarity:"N",floorId:null,subject:"기본",
    flavor:"정적 속에서만, 문장이 스스로 말을 건넨다."},
  {id:"breathe",name:"숨 고르기",cost:0,emotion:0,dice:[{type:"방어",min:1,max:3}],text:"이 순간은 빛 1을 더 회복한다.",starter:true,rarity:"N",floorId:null,subject:"기본",
    flavor:"잠깐의 숨이 다음 집중을 만든다. 쉬지 않으면 오래 가지 못한다."},
  {id:"focus-line",name:"한 줄 집중",cost:1,emotion:0,dice:[{type:"관통",min:2,max:5}],text:"한 문장만 노려 찌른다.",starter:true,rarity:"N",floorId:null,subject:"기본",
    flavor:"한 번에 한 문장만. 산만함은 줄을 건너뛰며 시작된다."},
  {id:"page-echo",name:"여운 남기기",cost:0,emotion:0,dice:[{type:"회피",min:1,max:4}],text:"방금 읽은 줄을 입 안에 남긴 채 장을 넘긴다.",starter:true,rarity:"N",floorId:null,subject:"기본",
    flavor:"장을 넘기기 전, 방금 읽은 한 줄을 입 안에 남겨 둔다."},
  {id:"cover-slam",name:"표지 내려치기",cost:1,emotion:0,dice:[{type:"타격",min:2,max:6}],text:"두꺼운 표지로 내려친다. 타격.",starter:true,rarity:"N",floorId:null,subject:"기본",
    flavor:"한 번 읽고 덮는 것은 두드림이 아니다. 복습은 두드릴수록 단단해진다."},
  {id:"stamp-seal",name:"이해의 도장",cost:2,emotion:0,dice:[{type:"타격",min:4,max:8}],text:"설명할 수 있어야 찍히는 도장. 묵직한 타격.",starter:true,rarity:"N",floorId:null,subject:"기본",
    flavor:"남에게 설명해 보면 모르는 곳이 드러난다. 도장은 그 뒤에 찍는다."},
  /* 빛 카드(2026-12-05 큐 양 승인, HANDOFF 6-0 ②): 빛을 돌리는 기본 책장 5장. 수치는 Ruina 정렬 재설계 뒤 다시 맞춤 */
  {id:"glance",name:"곁눈질",cost:0,emotion:0,dice:[{type:"관통",min:1,max:3}],text:"[합 승리] 빛 1.",starter:true,rarity:"N",floorId:null,subject:"기본",
    fx:[{on:"win",light:1}],flavor:"다 읽지 않아도 된다. 제목과 굵은 글씨만 훑어도 길이 보인다."},
  {id:"bookmark",name:"책갈피 꽂기",cost:0,emotion:0,dice:[{type:"회피",min:1,max:3}],text:"[사용 시] 다음 막 빛 +1.",starter:true,rarity:"N",floorId:null,subject:"기본",
    fx:[{on:"use",nextLight:1}],flavor:"멈춘 자리를 표시해 두면, 다시 펼칠 때 헤매지 않는다."},
  {id:"binge-read",name:"몰아 읽기",cost:0,emotion:0,dice:[{type:"참격",min:2,max:4}],text:"[사용 시] 다음 막 빛 −1.",starter:true,rarity:"N",floorId:null,subject:"기본",
    fx:[{on:"use",nextLight:-1}],flavor:"오늘 몰아 읽은 만큼, 내일의 집중을 미리 당겨 쓴다."},
  {id:"summary",name:"요점 정리",cost:1,emotion:0,dice:[{type:"방어",min:2,max:4}],text:"[합 승리] 빛 2.",starter:true,rarity:"N",floorId:null,subject:"기본",
    fx:[{on:"win",light:2}],flavor:"한 장을 세 줄로 줄일 수 있으면, 나머지는 저절로 따라온다."},
  {id:"second-wind",name:"다시 숨 고르기",cost:1,emotion:2,dice:[{type:"회피",min:2,max:5}],text:"[사용 시] 빛 1. 다음 막 책장 +1.",starter:true,rarity:"N",floorId:null,subject:"기본",
    fx:[{on:"use",light:1},{on:"use",draw:1}],flavor:"한참 달린 뒤의 숨은 처음의 숨과 다르다. 그만큼 더 멀리 간다."},
  {id:"underline",name:"밑줄 긋기",cost:2,emotion:1,dice:[{type:"참격",min:4,max:7}],text:"핵심 문장에 선을 긋는 책장.",rarity:"R",floorId:"memory",subject:"학습법 (예시)",sourceGuest:"pomodoro",
    flavor:"이십오 분의 선. 그 선을 넘기기 전에는 다른 일에 손을 대지 않는다."},
  {id:"repeat-line",name:"되뇌는 문장",cost:2,emotion:2,dice:[{type:"참격",min:3,max:5},{type:"참격",min:3,max:5}],text:"같은 개념을 두 번 꺼낸다.",rarity:"R",floorId:"memory",subject:"학습법 (예시)",sourceGuest:"active-recall",
    flavor:"책을 덮고 나서야 비로소, 기억은 제 발로 걸어 나온다."},
  {id:"blank-fill",name:"빈칸 채우기",cost:2,emotion:2,dice:[{type:"관통",min:5,max:8}],text:"빈자리를 정확히 꿰뚫는다.",rarity:"R",floorId:"memory",subject:"학습법 (예시)",sourceGuest:"spaced-repetition",
    flavor:"한 번에 외운 것은 쉽게 무너지고, 간격을 둔 복습만이 남는다."},
  {id:"heavy-tome",name:"육중한 전공서",cost:2,emotion:1,dice:[{type:"타격",min:5,max:9}],text:"몰아 읽은 두꺼운 책으로 내려친다.",rarity:"R",floorId:"memory",subject:"학습법 (예시)",sourceGuest:"pomodoro",
    flavor:"한 번에 몰아 읽은 두꺼운 책은 무겁기만 하다. 나눠 읽은 쪽이 오래 남는다."},
  {id:"night-study",name:"심야 열람",cost:3,emotion:3,dice:[{type:"관통",min:6,max:9}],text:"밤이 깊을수록 필촉이 밝아진다.",rarity:"SR",floorId:"cognition",subject:"학습법 (예시)",sourceGuest:"metacognition",
    flavor:"밤이 깊을수록 묻게 된다. 나는 이것을, 정말 이해하고 있는가."},
  {id:"apex",name:"개념의 정점",cost:3,emotion:4,dice:[{type:"참격",min:8,max:12}],text:"감정을 담아 한 줄에 마침표를 찍는다.",rarity:"SSR",floorId:"cognition",subject:"학습법 (예시)",sourceGuest:"metacognition",
    flavor:"아는 것과 아는 척을 가려낼 때, 비로소 개념은 정점에 선다."},
  {id:"crime-and-punishment",name:"범죄와 형벌",cost:2,emotion:1,dice:[{type:"관통",min:5,max:8}],text:"1764년의 한 권을 꽂아 찌른다.",rarity:"R",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"beccaria",
    flavor:"1764년, 베카리아는 형벌의 목적이 복수가 아니라 예방이라고 적었다."},
  {id:"anti-torture",name:"고문 반대 변론",cost:1,emotion:0,dice:[{type:"방어",min:4,max:8}],text:"고문과 사형에 반대한 변론으로 받아낸다.",rarity:"R",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"beccaria",
    flavor:"고문과 사형에 반대한 목소리는, 방패가 되어 돌아온다."},
  {id:"prevention-not-revenge",name:"복수 아닌 예방",cost:2,emotion:2,dice:[{type:"참격",min:3,max:5},{type:"참격",min:3,max:5}],text:"복수가 아니라 예방을 위해, 두 번 벤다.",rarity:"SR",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"beccaria",
    flavor:"처벌은 복수가 아니라 예방을 위해 존재한다."},
  {id:"certainty-brand",name:"확실성의 낙인",cost:2,emotion:1,dice:[{type:"타격",min:5,max:9}],text:"반드시 처벌받는다는 확신으로 내려찍는다.",rarity:"R",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"three-conditions",
    flavor:"엄한 벌보다, 반드시 받게 된다는 확신이 사람을 멈춘다."},
  {id:"swift-verdict",name:"신속한 판결",cost:1,emotion:0,dice:[{type:"참격",min:3,max:6}],text:"처벌이 늦지 않게, 빠르게 닿는다.",rarity:"R",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"three-conditions",
    flavor:"형벌은 확실하고 신속해야 한다. 5만 원이라도 매번 단속하면 사람은 위반하지 않는다."},
  {id:"proportion-scale",name:"비례의 저울",cost:2,emotion:2,dice:[{type:"방어",min:3,max:6},{type:"관통",min:3,max:6}],text:"범죄의 무게만큼, 딱 그만큼만 되돌려 준다.",rarity:"SR",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"three-conditions",
    flavor:"범죄의 무게에 맞는 처벌. 그것이 비례성이다."},
  {id:"hedonic-calculus",name:"쾌락 계산",cost:2,emotion:2,dice:[{type:"관통",min:4,max:6},{type:"참격",min:3,max:5}],text:"쾌락과 고통을 저울질해 찌른다.",rarity:"R",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"bentham",
    flavor:"형벌의 고통이 범죄의 쾌락을 조금만 넘으면, 범죄는 계산에서 진다."},
  {id:"greatest-happiness",name:"최대 다수의 최대 행복",cost:3,emotion:3,dice:[{type:"참격",min:6,max:9},{type:"방어",min:3,max:5}],text:"공리주의의 한 줄로 베고, 곁을 지킨다.",rarity:"SR",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"bentham",
    flavor:"벤담의 공리주의: 최대 다수의 최대 행복."},
  {id:"panopticon-gaze",name:"파놉티콘의 시선",cost:2,emotion:1,dice:[{type:"관통",min:5,max:8}],text:"시선 하나가 모든 곳을 꿰뚫는다.",rarity:"R",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"bentham",
    flavor:"원형 감옥의 중앙, 한 명의 감시자가 모든 수감자를 본다."},
  {id:"statute-clause",name:"미리 쓰인 조문",cost:1,emotion:0,dice:[{type:"방어",min:3,max:7}],text:"미리 법에 적힌 조문으로 막아낸다.",rarity:"R",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"legality",
    flavor:"죄와 벌은 미리 법에 적혀 있어야 한다. 죄형법정주의."},
  {id:"statutory-sentence",name:"법정 선고",cost:2,emotion:1,dice:[{type:"타격",min:5,max:8}],text:"법이 정한 죄에, 법이 정한 벌을 내려친다.",rarity:"R",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"legality",
    flavor:"범죄와 형벌은 미리 법률로 정해 두어야 한다."},
  {id:"marginal-brake",name:"한계 억제",cost:2,emotion:2,dice:[{type:"타격",min:4,max:6},{type:"회피",min:3,max:5}],text:"한 칸씩 막아 더 큰 범죄로 번지지 않게 한다.",rarity:"SR",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"deterrence",
    flavor:"범죄의 무게에 비례해 처벌하면, 폭행이 살인이 되는 일을 막는다."},
  {id:"catch-chance",name:"잡힐 확률",cost:3,emotion:3,dice:[{type:"관통",min:6,max:9}],text:"놓치지 않는다는 확신이 가장 깊게 박힌다.",rarity:"SR",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"deterrence",
    flavor:"억제 연구: 형을 높이는 것보다, 잡힐 확률을 높이는 것이 일관되게 더 효과적이다."},
  {id:"equal-assumption",name:"똑같은 합리성의 가정",cost:2,emotion:1,dice:[{type:"참격",min:4,max:7}],text:"모두가 똑같다는 가정으로 벤다.",rarity:"R",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"limits",
    flavor:"고전주의는 모두가 똑같이 합리적이라 가정했다. 개인차는 설명하지 못한다."},
  {id:"prefrontal-warning",name:"전전두엽의 경고",cost:3,emotion:3,dice:[{type:"타격",min:6,max:10}],text:"추론이 무너진 곳에 일격이 박힌다.",rarity:"SR",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"limits",
    flavor:"전전두엽이 손상되면 비용과 이익을 따지는 추론이 약해져 억제도 약해진다. 1848년, 게이지처럼."},
  {id:"article-ten",name:"형법 제10조",cost:3,emotion:3,dice:[{type:"방어",min:5,max:9},{type:"타격",min:4,max:7}],text:"조문 한 줄로 받아내고 되돌려 친다.",rarity:"SSR",floorId:"crime",subject:"범죄학의 기초",sourceGuest:"limits",
    flavor:"심신상실은 벌하지 않고, 심신미약은 형을 감경할 수 있다."},
  {id:"reasonable-belief",name:"상당한 이유",cost:1,emotion:0,dice:[{type:"방어",min:4,max:8}],text:"진실이라 믿을 만했던 이유로 받아낸다.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"defamation-truth",
    flavor:"진실의 증명이 없어도, 진실이라 믿은 데 상당한 이유가 있었다면 위법성이 없다. 책임이 아니라 위법성이다."},
  {id:"public-interest",name:"공공의 이익",cost:2,emotion:1,dice:[{type:"참격",min:5,max:8}],text:"사회 전반과 그 안의 한 집단을 위해 벤다.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"defamation-truth",
    flavor:"공공의 이익은 사회 전반만이 아니다. 특정 사회집단의 이익도 공익이다."},
  {id:"defendant-burden",name:"피고인의 입증",cost:2,emotion:2,dice:[{type:"관통",min:4,max:6},{type:"방어",min:3,max:5}],text:"진실과 공익을 스스로 증명하며 꿰뚫는다.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"defamation-truth",
    flavor:"제310조, 진실성과 공익성의 입증은 피고인이 진다. 엄격한 증명이 아니라 자유로운 증명으로."},
  /* ---- 기믹 책장(2026-11-23): fx·power·counter 는 battle.js 머리 주석 ---- */
  {id:"social-norm-shield",name:"사회상규의 방패",cost:1,emotion:0,dice:[{type:"방어",min:4,max:7}],text:"[합 승리] 다음 막 보호 2.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"insult",
    fx:[{on:"win",give:"prot",n:2,to:"self"}],flavor:"모욕적이어도 사회상규의 범위 안이라면 위법하지 않다. 방패는 그 범위만큼 넓다."},
  {id:"press-megaphone",name:"출판물의 확성기",cost:2,emotion:1,dice:[{type:"타격",min:3,max:7}],text:"[적중] 출혈 3.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"insult",
    fx:[{on:"hit",give:"bleed",n:3}],flavor:"신문·잡지·라디오를 탄 말은 한 번으로 끝나지 않는다. 그래서 가중처벌이다."},
  {id:"intent-to-defame",name:"비방의 목적",cost:2,emotion:1,dice:[{type:"관통",min:4,max:7}],text:"감정 2 이상이면 주사위 +3(가중). 아니면 그냥 찌른다.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"insult",
    power:{when:"emotion",n:2,add:3},flavor:"비방할 목적이 있어야 출판물 명예훼손. 목적이 없으면 일반 명예훼손일 뿐이다."},
  {id:"singled-out",name:"특정된 한 사람",cost:1,emotion:0,dice:[{type:"참격",min:3,max:6}],text:"살아 있는 상대가 하나뿐이면 주사위 +4.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"insult",
    power:{when:"lastFoe",add:4},flavor:"집단을 향한 말은 개개인에게 닿지 않는다. 한 사람으로 좁혀지는 순간, 말은 칼이 된다."},
  {id:"complaint-only",name:"친고죄",cost:1,emotion:1,dice:[{type:"회피",min:4,max:8}],text:"[반격] 대상을 정하지 않는다. 나를 일방 공격하는 상대에게만 맞선다. [합 승리] 상대 허약 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"insult",
    counter:true,fx:[{on:"win",give:"feeble",n:1}],flavor:"고소가 없으면 공소도 없다. 먼저 건드리지 않으면 움직이지 않는다."},
  /* 일반 기믹 책장: 새 강의(모욕죄) 책에서 같이 나온다(결정 2026-11-12: 기믹은 새 강의 내용에만, 기존 손님 책은 그대로) */
  {id:"red-underline",name:"붉은 밑줄",cost:1,emotion:0,dice:[{type:"참격",min:2,max:5}],text:"[적중] 출혈 2.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"insult",
    fx:[{on:"hit",give:"bleed",n:2}],flavor:"한 번 그은 붉은 줄은 페이지를 넘겨도 번져 있다."},
  {id:"frozen-gaze",name:"얼어붙은 시선",cost:2,emotion:1,dice:[{type:"타격",min:3,max:6}],text:"[적중] 다음 막 마비 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"insult",
    fx:[{on:"hit",give:"para",n:1}],flavor:"안다고 믿는 순간, 생각은 그 자리에 굳는다."},
  {id:"speed-reading",name:"속독",cost:0,emotion:0,dice:[{type:"회피",min:2,max:4}],text:"[사용 시] 다음 막 신속 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"insult",
    fx:[{on:"use",give:"haste",n:1,to:"self"}],flavor:"훑어 읽으면 빨라진다. 다만 남는 것은 적다."},
  {id:"footnote-snare",name:"발목 잡는 각주",cost:1,emotion:0,dice:[{type:"관통",min:2,max:5}],text:"[적중] 다음 막 속박 2.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"insult",
    fx:[{on:"hit",give:"bind",n:2}],flavor:"본문을 읽다 각주에 걸리면, 다음 줄로 넘어가는 발이 무거워진다."},
  /* 업무방해죄·신용·입찰(11/30) 책에서 나오는 책장 */
  {id:"protection-value",name:"보호가치",cost:1,emotion:0,dice:[{type:"방어",min:3,max:6}],text:"[사용 시] 다음 막 보호 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"business-value",
    fx:[{on:"use",give:"prot",n:1,to:"self"}],flavor:"업무로 보호받으려면 보호가치가 있어야 한다. 방패는 그 가치만큼 단단하다."},
  {id:"criminal-law-line",name:"형사법의 선",cost:2,emotion:1,dice:[{type:"관통",min:3,max:7}],text:"[적중] 다음 막 무방비 2.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"business-value",
    fx:[{on:"hit",give:"frag",n:2}],flavor:"형사법을 어긴 업무는 보호가치를 잃는다. 선을 넘은 자리는 막아 줄 방패가 없다."},
  {id:"public-duty-line",name:"공무의 경계선",cost:2,emotion:1,dice:[{type:"참격",min:3,max:6}],text:"상대가 출혈 중이면 주사위 +3.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"business-value",
    power:{when:"foeBleed",add:3},flavor:"위력으로 공무를 방해해도 업무방해죄는 아니다. 업무와 공무 사이에는 선이 그어져 있다."},
  {id:"payment-ability",name:"지불 능력",cost:1,emotion:0,dice:[{type:"관통",min:3,max:6}],text:"[적중] 다음 막 무방비 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"credit-bid",
    fx:[{on:"hit",give:"frag",n:1}],flavor:"신용이란 지불 의사와 지불 능력뿐. 품질도 가격도 그 자리에 끼지 못한다."},
  {id:"password-lock",name:"비밀번호의 잠금",cost:2,emotion:1,dice:[{type:"방어",min:3,max:6},{type:"관통",min:2,max:4}],text:"[합 승리] 다음 막 속박 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"credit-bid",
    fx:[{on:"win",give:"bind",n:1}],flavor:"비밀번호를 걸고 바꾸는 순간 공용 PC는 잠긴다. 알려 주지 않는 것과는 다른 일이다."},
  {id:"bid-collusion",name:"담합의 그물",cost:2,emotion:2,dice:[{type:"타격",min:3,max:6},{type:"타격",min:2,max:4}],text:"[사용 시] 다음 막 신속 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"credit-bid",
    fx:[{on:"use",give:"haste",n:1,to:"self"}],flavor:"전원이든 일부든, 입찰의 공정에 닿아야 담합은 죄가 된다."},
  /* 업무방해죄 위계·위력(12/01) 책에서 나오는 책장 */
  {id:"false-paperwork",name:"꾸며진 서류",cost:1,emotion:0,dice:[{type:"참격",min:3,max:6}],text:"[적중] 다음 막 허약 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"business-means",
    fx:[{on:"hit",give:"feeble",n:1}],flavor:"조작이 없었어도 자격이 충분했을 것이라는 말은 변명이 되지 못한다."},
  {id:"screening-gap",name:"구멍 난 심사",cost:1,emotion:0,dice:[{type:"방어",min:3,max:6}],text:"[합 승리] 다음 막 보호 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"business-means",
    fx:[{on:"win",give:"prot",n:1,to:"self"}],flavor:"추궁할 권한이 없는 자리에서는 속았다고 말할 수 없다."},
  {id:"pressure-intensity",name:"압박의 강도",cost:2,emotion:1,dice:[{type:"타격",min:3,max:6},{type:"타격",min:2,max:4}],text:"[적중] 출혈 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"business-means",
    fx:[{on:"hit",give:"bleed",n:1}],flavor:"위력은 얼마나 세게 눌렀는지, 누가 누구를 눌렀는지로 가려진다."},
  /* 위계와 위력의 장서복 전용(2026-12-03): 그 장서복을 입은 사서만 쓴다. 뒤돌아 웅크려 등의 거울로 막는 모션(js/stage/moves.js) */
  {id:"mirror-turn",name:"등 뒤의 거울",cost:1,emotion:0,dice:[{type:"방어",min:4,max:7}],text:"[합 승리] 다음 막 보호 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"business-means",exclusiveKey:"deception-coat",
    fx:[{on:"win",give:"prot",n:1,to:"self"}],flavor:"속임수는 비춰 보면 제 얼굴을 드러낸다. 등을 돌린 건 피한 게 아니라 비춘 것이다."},
  /* 업무방해죄 쟁의행위(12/02) 책에서 나오는 책장 */
  {id:"ballot-pause",name:"찬반투표의 한 표",cost:1,emotion:0,dice:[{type:"방어",min:3,max:6}],text:"[합 승리] 다음 막 보호 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"business-dispute",
    fx:[{on:"win",give:"prot",n:1,to:"self"}],flavor:"투표를 하려고 잠시 멈춘 손은 죄가 되지 않는다."},
  {id:"mediation-filing",name:"조정신청서",cost:1,emotion:0,dice:[{type:"참격",min:3,max:6}],text:"[적중] 다음 막 무방비 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"business-dispute",
    fx:[{on:"hit",give:"frag",n:1}],flavor:"조정신청도 없이 시작한 쟁의는 보호받지 못한다."},
  {id:"closed-gate",name:"닫힌 철문 앞에서",cost:2,emotion:1,dice:[{type:"타격",min:3,max:6},{type:"관통",min:2,max:4}],text:"[적중] 출혈 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"business-dispute",
    fx:[{on:"hit",give:"bleed",n:1}],flavor:"문이 적법하게 닫혔다면, 안으로 들어가는 순간 침입이 된다."},
  /* 주거침입죄와 퇴거불응죄(12/05) 책에서 나오는 책장 */
  {id:"door-knob-attempt",name:"문고리의 착수",cost:1,emotion:0,dice:[{type:"관통",min:3,max:5}],text:"[적중] 다음 막 마비 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"residence-intrusion",
    fx:[{on:"hit",give:"para",n:1}],flavor:"몸이 들어가지 않아도, 문고리를 당긴 손에서 이미 시작된다."},
  {id:"refusing-to-leave",name:"나가지 않는 발",cost:1,emotion:0,dice:[{type:"방어",min:4,max:7}],text:"[반격] 대상을 정하지 않는다. 나를 일방 공격하는 상대에게만 맞선다.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"residence-intrusion",
    counter:true,flavor:"들어올 땐 허락받았다. 죄가 되는 건 나가라는 말 뒤에도 버티는 발이다."},
  {id:"peace-of-dwelling",name:"주거의 평온",cost:2,emotion:2,dice:[{type:"방어",min:3,max:6},{type:"타격",min:3,max:5}],text:"[합 승리] 다음 막 힘 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"residence-intrusion",
    fx:[{on:"win",give:"str",n:1,to:"self"}],flavor:"지키는 것은 권리가 아니라 평온이다. 집주인의 발걸음도 막아선다."},
  /* 업무방해죄 보스 책에서 나오는 책장 (2026-12-02 큐 양): 전설(L)은 단 1장, 나머지는 준수한 등급. 전설은 필살기가 아니라 "낮은 비용으로 2빛급 효과"로 설계 */
  {id:"three-seals",name:"세 갈래의 봉인",cost:1,emotion:3,dice:[{type:"참격",min:2,max:4},{type:"방어",min:2,max:5},{type:"회피",min:2,max:4}],text:"[합 승리] 다음 막 보호 1.",rarity:"L",floorId:"criminal-law",subject:"형법",sourceGuest:"business-boss",
    fx:[{on:"win",give:"prot",n:1,to:"self"}],flavor:"보호받지 못할 업무, 속임과 압박, 선을 넘은 쟁의. 세 봉인이 한 장에 닫힌다."},
  {id:"protected-work",name:"보호받는 업무",cost:2,emotion:2,dice:[{type:"방어",min:3,max:6},{type:"타격",min:3,max:5}],text:"[합 승리] 다음 막 보호 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"business-boss",
    fx:[{on:"win",give:"prot",n:1,to:"self"}],flavor:"계약이 만료되어도, 형사법을 어기지 않은 업무라면 지켜 준다."},
  {id:"deceit-and-pressure",name:"속임과 압박의 이중주",cost:2,emotion:2,dice:[{type:"참격",min:3,max:6},{type:"관통",min:2,max:5}],text:"[적중] 다음 막 허약 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"business-boss",
    fx:[{on:"hit",give:"feeble",n:1}],flavor:"속여서 판단을 그르치는 것과 눌러서 자유를 제압하는 것, 두 줄은 다르다."},
  {id:"justified-threshold",name:"정당성의 문턱",cost:1,emotion:0,dice:[{type:"타격",min:3,max:6}],text:"[적중] 다음 막 무방비 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"business-boss",
    fx:[{on:"hit",give:"frag",n:1}],flavor:"목적과 절차, 문턱 하나만 넘어도 쟁의는 죄가 된다."},
  /* 재산죄 일반론·절도죄·친족상도례(12/06) 책에서 나오는 책장 */
  {id:"seized-possession",name:"점유의 침탈",cost:1,emotion:0,dice:[{type:"관통",min:3,max:5}],text:"[적중] 다음 막 속박 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"property-theft",
    fx:[{on:"hit",give:"bind",n:1}],flavor:"남이 사실상 지배하던 것을 내 지배 아래로 옮기는 순간, 절도가 된다."},
  {id:"put-it-back",name:"제자리에 돌려놓기",cost:1,emotion:0,dice:[{type:"회피",min:2,max:4}],text:"[사용 시] 다음 막 빛 +1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"property-theft",
    fx:[{on:"use",nextLight:1}],flavor:"카드는 쓰고 돌려놓으면 죄가 아니다. 다만 뽑은 현금과 통장은 돌아오지 않는다."},
  {id:"extort-or-rob",name:"갈취와 강취",cost:2,emotion:2,dice:[{type:"타격",min:3,max:6},{type:"관통",min:2,max:5}],text:"[합 승리] 다음 막 신속 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"property-theft",
    fx:[{on:"win",give:"haste",n:1,to:"self"}],flavor:"빼앗은 카드로 뽑은 돈은 따로 절도, 겁주어 받은 카드로 뽑은 돈은 아니다."},
  /* 불법영득의사·절도의 객체·착수와 기수(12/09) 책에서 나오는 책장 */
  {id:"reaching-hand",name:"뻗어 더듬는 손",cost:1,emotion:0,dice:[{type:"관통",min:3,max:5}],text:"[적중] 출혈 2.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"theft-intent",
    fx:[{on:"hit",give:"bleed",n:2}],flavor:"소매치기가 손을 뻗어 더듬는 순간, 이미 착수다."},
  {id:"lifted-moment",name:"들어 올린 순간",cost:2,emotion:1,dice:[{type:"타격",min:5,max:8}],text:"[상대 출혈] 위력 +2.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"theft-intent",
    power:{when:"foeBleed",add:2},flavor:"물색은 착수, 들어 올리면 기수. 입목은 캐낸 순간 끝난다."},
  /* 야간주거침입절도·특수절도·상습절도(12/11) 책에서 나오는 책장 */
  {id:"after-sunset",name:"일몰 후, 일출 전",cost:1,emotion:0,dice:[{type:"관통",min:3,max:5}],text:"[사용 시] 다음 막 신속 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"aggravated-theft",
    fx:[{on:"use",give:"haste",n:1,to:"self"}],flavor:"해가 지고 나서 들어섰는가. 그때 이미 훔칠 마음이었는가. 둘 다여야 밤의 죄가 된다."},
  {id:"detached-screen",name:"떼어 낸 방충망",cost:1,emotion:0,dice:[{type:"회피",min:3,max:6}],text:"[합 승리] 다음 막 보호 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"aggravated-theft",
    fx:[{on:"win",give:"prot",n:1,to:"self"}],flavor:"창틀에서 떼어 냈을 뿐, 부순 것은 아니다."},
  {id:"waiting-accomplice",name:"가까이서 기다린 공범",cost:2,emotion:2,dice:[{type:"참격",min:3,max:5},{type:"관통",min:2,max:5}],text:"[적중] 다음 막 무방비 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"aggravated-theft",
    fx:[{on:"hit",give:"frag",n:1}],flavor:"손을 대지 않았어도 곁에서 기다렸다면, 함께 훔친 것이다."},
  /* 강도죄·특수강도·인질강도(12/11) 책에서 나오는 책장 */
  {id:"suppressed-resistance",name:"눌린 반항",cost:1,emotion:0,dice:[{type:"타격",min:3,max:5}],text:"[적중] 다음 막 허약 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"robbery",
    fx:[{on:"hit",give:"feeble",n:1}],flavor:"빼앗긴 줄 몰랐어도, 반항이 눌린 뒤에 사라진 것이라면 강도다."},
  {id:"apparent-gain",name:"외견상의 이득",cost:2,emotion:1,dice:[{type:"관통",min:5,max:8}],text:"[합 승리] 다음 막 빛 +1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"robbery",
    fx:[{on:"win",nextLight:1}],flavor:"법이 인정하지 않는 이득이라도, 얻은 것처럼 보이는 사실이 있으면 충분하다."},
  {id:"hostage-ransom",name:"풀려나지 않는 몸값",cost:2,emotion:2,dice:[{type:"방어",min:3,max:6},{type:"관통",min:3,max:5}],text:"[합 승리] 상대에게 다음 막 무방비 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"robbery",
    fx:[{on:"win",give:"frag",n:1}],flavor:"인질을 풀어 준다고 죄가 가벼워지지는 않는다."},
  /* 준강도·강도살인치사·강도강간(12/16) 책에서 나오는 책장 */
  {id:"after-theft-began",name:"절도의 착수 이후",cost:1,emotion:0,dice:[{type:"관통",min:3,max:6}],text:"[적중] 다음 막 속박 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"quasi-robbery",
    fx:[{on:"hit",give:"bind",n:1}],flavor:"훔치기 시작하지도 않은 손에는 준강도라는 이름이 붙지 않는다."},
  {id:"secured-custody",name:"신병 확보",cost:1,emotion:0,dice:[{type:"방어",min:4,max:7}],text:"[합 승리] 다음 막 힘 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"quasi-robbery",
    fx:[{on:"win",give:"str",n:1,to:"self"}],flavor:"붙잡은 것만으로는 부족하다. 놓치지 않을 때까지 쥐어야 한다."},
  {id:"theft-time-assault-time",name:"절도시와 폭행시",cost:2,emotion:2,dice:[{type:"참격",min:3,max:5},{type:"타격",min:2,max:4}],text:"[적중] 다음 막 마비 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"quasi-robbery",
    fx:[{on:"hit",give:"para",n:1}],flavor:"기수는 훔친 순간에, 흉기는 휘두른 순간에 묻는다."},
  /* 아공간(2026-12-20 큐 양, MB.GARDEN): 강도치상 — 폭행으로 생긴 상처는 의도하지 않은 결과까지 번져 묻는다 */
  {id:"night-entry-robbery",name:"야간주거침입강도",cost:2,emotion:2,dice:[{type:"관통",min:3,max:5},{type:"타격",min:2,max:5}],fx:[{on:"win",give:"bleed",n:2}],text:"[합 승리] 출혈 2.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"robbery-boss",flavor:"문을 넘는 그 밤부터 이미 강도였다."},
  {id:"armed-night",name:"흉기를 든 밤",cost:2,emotion:2,dice:[{type:"참격",min:3,max:5},{type:"참격",min:2,max:5}],fx:[{on:"hit",give:"bleed",n:1}],power:{when:"foeBleed",add:1},text:"[적중] 출혈 1. [상대 출혈] 위력 +1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"robbery-boss",flavor:"칼을 쥔 것은 휘두른 그 순간부터였다."},
  {id:"foreseeable-death",name:"예견할 수 있었던 죽음",cost:1,emotion:0,dice:[{type:"관통",min:3,max:5}],fx:[{on:"hit",give:"bleed",n:1}],text:"[적중] 출혈 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"robbery-boss",flavor:"공모하지 않았어도, 알 수는 있었다."},
  {id:"blood-garden",name:"핏빛 정원",boundary:true,cost:1,emotion:1,dice:[{type:"참격",min:2,max:5}],text:"[경계] 덱에서 뽑지 않고 1막에 손패로 들어온다. [사용 시] 핏빛 정원을 연다(접대당 한 번). 열린 동안 맞으면 출혈 1, 출혈을 거는 책장이면 2 더. 막 끝 적마다 출혈 1을 바치고, 하나라도 못 바치면 닫히며 바친 출혈이 적 전원에게 터진다.",rarity:"L",floorId:"criminal-law",subject:"형법",sourceGuest:"robbery-boss",
    fx:[{on:"use",place:"garden"}],flavor:"강도의 폭행이 남긴 상처는, 바라지 않은 결과까지 강도치상으로 묻는다. 한번 핀 상처는 저절로 지지 않는다."},
  /* 절도죄 보스 책에서 나오는 책장 (2026-12-11): 전설(L)은 단 1장, 나머지는 준수한 등급 */
  {id:"lifted-at-night",name:"밤에 들어 올린 것",cost:1,emotion:3,dice:[{type:"관통",min:3,max:5},{type:"타격",min:3,max:5}],text:"[적중] 출혈 2. [상대 출혈] 위력 +1.",rarity:"L",floorId:"criminal-law",subject:"형법",sourceGuest:"theft-boss",
    fx:[{on:"hit",give:"bleed",n:2}],power:{when:"foeBleed",add:1},flavor:"남의 지배에서, 내 것으로 삼으려는 마음으로, 들어 올린 순간. 밤이라면 문고리에서 이미 시작되었다."},
  {id:"others-possession",name:"남의 점유",cost:2,emotion:2,dice:[{type:"방어",min:3,max:6},{type:"관통",min:3,max:5}],text:"[합 승리] 상대에게 다음 막 속박 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"theft-boss",
    fx:[{on:"win",give:"bind",n:1}],flavor:"누가 가졌는지보다 누가 쥐고 있었는지. 형법은 손을 본다."},
  {id:"attempt-and-completion",name:"착수와 기수",cost:2,emotion:2,dice:[{type:"관통",min:3,max:5},{type:"타격",min:2,max:5}],text:"[적중] 출혈 1.",rarity:"SR",floorId:"criminal-law",subject:"형법",sourceGuest:"theft-boss",
    fx:[{on:"hit",give:"bleed",n:1}],flavor:"뻗으면 시작, 들어 올리면 끝. 그 사이가 짧을수록 실수가 많다."},
  {id:"habitual-weight",name:"상습의 무게",cost:1,emotion:0,dice:[{type:"타격",min:3,max:6}],text:"[적중] 다음 막 허약 1.",rarity:"R",floorId:"criminal-law",subject:"형법",sourceGuest:"theft-boss",
    fx:[{on:"hit",give:"feeble",n:1}],flavor:"버릇은 형을 1.5배까지 무겁게 한다. 버릇을 위해 넘은 문턱은 따로 센다."},
  /* AI란 무엇인가(12/19) 책에서 나오는 책장 */
  {id:"written-rule",name:"일일이 적은 규칙",cost:1,emotion:0,dice:[{type:"방어",min:4,max:7}],text:"[합 승리] 다음 막 보호 1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"what-is-ai",
    fx:[{on:"win",give:"prot",n:1,to:"self"}],flavor:"이러면 저렇게. 적혀 있는 만큼은 틀림없이 막는다."},
  {id:"ten-thousand-cats",name:"고양이 1만 장",cost:2,emotion:1,dice:[{type:"관통",min:5,max:8}],text:"[감정 2 이상] 위력 +2.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"what-is-ai",
    power:{when:"emotion",n:2,add:2},flavor:"규칙은 아무도 적어 주지 않았다. 많이 볼수록 날카로워질 뿐."},
  {id:"one-board-move",name:"한 판만 아는 수",cost:2,emotion:2,dice:[{type:"관통",min:4,max:6},{type:"방어",min:3,max:5}],text:"한 판 위에서만은, 누구보다 잘 둔다.",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"what-is-ai",
    flavor:"바둑은 이기지만 번역은 못 한다. 지금의 AI는 모두 이렇다."},
  /* 폭주 아키타입(2026-12-21, docs/design-space.md 연습 ⑱ [경계]): 주사위 {boom:true} = 최댓값이면 한 번 더 굴려 더함. 완성 카드 = [경계] 확률의 방 */
  {id:"random-init",name:"무작위 초깃값",cost:0,emotion:0,dice:[{type:"타격",min:1,max:3,boom:true}],text:"[폭주] 최댓값이 나오면 한 번 더 굴려 더한다.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"what-is-ai",
    flavor:"처음엔 아무렇게나 시작한다. 가끔은 그 아무렇게가 정답 근처에 떨어진다."},
  {id:"stochastic-step",name:"확률적 경사 하강",cost:1,emotion:0,dice:[{type:"관통",min:3,max:5,boom:true}],text:"[폭주] 최댓값이면 한 번 더 굴려 더한다.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"what-is-ai",
    flavor:"전부 보지 않고 몇 개만 집어 한 걸음. 흔들리며 내려가도 결국 골짜기에 닿는다."},
  {id:"chance-room",name:"확률의 방",boundary:true,cost:1,emotion:0,dice:[{type:"참격",min:2,max:4,boom:true}],text:"[경계] 덱에서 뽑지 않고, 한 막에 폭주가 3번 터지면 다음 막 손패로 들어온다. [사용 시] 확률의 방을 연다(접대 끝까지). 열린 동안 사서 주사위가 모두 폭주한다.",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"what-is-ai",
    fx:[{on:"use",place:"chance"}],flavor:"같은 물음에도 매번 조금씩 다른 답. 배우는 기계는 정해진 길이 아니라 확률 위를 걷는다."},
  {id:"confidence-interval",name:"신뢰 구간",cost:1,emotion:0,dice:[{type:"방어",min:3,max:5,boom:true}],text:"[폭주] 최댓값이면 한 번 더 굴려 더한다. [합 승리] 다음 막 빛 +1.",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"what-is-ai",exclusiveKey:"sampling-coat",
    fx:[{on:"win",nextLight:1}],flavor:"한 번의 답은 믿지 않는다. 여러 번 뽑아 본 폭 안에서만 버틴다."},
  {id:"feature-pick",name:"특징 고르기",cost:1,emotion:0,dice:[{type:"방어",min:4,max:7}],fx:[{on:"win",give:"frag",n:1}],text:"[합 승리] 상대에게 다음 막 무방비 1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"ml-vs-dl",flavor:"평수, 층수, 역까지 거리. 볼 것을 골라 주면 그것만 본다."},
  {id:"many-layers",name:"겹겹의 층",cost:3,emotion:2,dice:[{type:"타격",min:2,max:4},{type:"관통",min:2,max:5},{type:"참격",min:2,max:4}],text:"",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"ml-vs-dl",flavor:"선, 모양, 귀, 그리고 고양이. 깊다는 건 층이 많다는 뜻."},
  {id:"right-tool",name:"일에 맞는 도구",cost:1,emotion:0,dice:[{type:"참격",min:3,max:5}],fx:[{on:"win",nextLight:1}],text:"[합 승리] 다음 막 빛 +1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"ml-vs-dl",flavor:"엑셀 표에는 가벼운 쪽이 낫기도 하다."},
  {id:"stick-label",name:"레이블 붙이기",cost:1,emotion:0,dice:[{type:"관통",min:3,max:5}],fx:[{on:"hit",give:"frag",n:1}],text:"[적중] 다음 막 무방비 1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"data-learning",flavor:"문제 옆에 정답을 붙인다. 이제 채점할 수 있다."},
  {id:"unseen-exam",name:"처음 보는 문제",cost:1,emotion:0,dice:[{type:"회피",min:3,max:6}],fx:[{on:"win",draw:1}],text:"[합 승리] 다음 막 책장 +1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"data-learning",flavor:"외운 답은 여기서 쓸모가 없다."},
  {id:"ten-thousand-throws",name:"수만 번의 자유투",cost:2,emotion:2,dice:[{type:"타격",min:3,max:5},{type:"타격",min:3,max:5}],fx:[{on:"lose",give:"str",n:1,to:"self"}],text:"[합 패배] 다음 막 힘 1.",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"data-learning",flavor:"빗나간 만큼 다이얼을 돌린다. 그리고 다시 던진다."},
  {id:"answer-key",name:"정답지 채점",cost:1,emotion:0,dice:[{type:"참격",min:3,max:5}],fx:[{on:"win",give:"feeble",n:1}],text:"[합 승리] 다음 막 허약 1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"learning-types",flavor:"정답이 붙어 있으면 어디가 틀렸는지 바로 보인다."},
  {id:"button-drawer",name:"단추 서랍",cost:2,emotion:1,dice:[{type:"타격",min:2,max:4},{type:"관통",min:2,max:4}],fx:[{on:"use",give:"bind",n:1}],text:"[사용 시] 다음 막 속박 1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"learning-types",flavor:"색끼리, 크기끼리. 시킨 사람은 없다."},
  {id:"one-more-treat",name:"잘했어, 한 번 더",cost:2,emotion:2,dice:[{type:"타격",min:3,max:5},{type:"회피",min:2,max:4}],fx:[{on:"win",nextLight:1}],text:"[합 승리] 다음 막 빛 +1.",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"learning-types",flavor:"점수가 오른 행동은 다시 하게 된다."},
  {id:"importance-dial",name:"중요도 다이얼",cost:1,emotion:0,dice:[{type:"타격",min:3,max:6}],fx:[{on:"win",give:"str",n:1,to:"self"}],text:"[합 승리] 다음 막 힘 1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"neural-network",flavor:"날씨는 크게, 간식은 작게. 돌린 만큼 답이 바뀐다."},
  {id:"over-threshold",name:"문턱을 넘는 신호",cost:2,emotion:1,dice:[{type:"관통",min:5,max:8}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1.",rarity:"R",floorId:"ai",subject:"AI 학개론",sourceGuest:"neural-network",flavor:"약한 것은 0이 된다. 그러니 세게."},
  {id:"forward-pass",name:"앞으로 흐르는 답",cost:2,emotion:2,dice:[{type:"참격",min:2,max:4},{type:"관통",min:3,max:5}],fx:[{on:"use",give:"haste",n:1,to:"self"}],text:"[사용 시] 다음 막 신속 1.",rarity:"SR",floorId:"ai",subject:"AI 학개론",sourceGuest:"neural-network",flavor:"입력에서 은닉으로, 은닉에서 출력으로. 되돌아보지 않는다."}
];

/* look: 3D 복장(선택, docs/ui.md 9절). 사서는 자작 꼬마(2026-12-03) — 얼굴·머리카락은 사서마다 그대로, 장서복이 옷·모자·손 물건을 정한다.
   top(옷: Mage 로브 · Knight 갑옷 · Rogue 가벼운 옷 · Barbarian 외투), hand(book 기본·wand·staff·orb·sword·knife·axe·lantern),
   show(Mage_Hat·Knight_Helmet·*_Cape = 모자·투구·망토), cloth·body(옷 색), props(소품). exclusivePage = 이 장서복 전용 책장 id. novice 는 사서 기본 모습 */
const KEY_PAGES = [
  {id:"novice",name:"초보 사서의 장서복",text:"기본 착장. 특별한 효과는 없다.",perk:"none",coat:0},
  {id:"reading-room",name:"열람실의 장서복",text:"열람의 기율을 입는다. 접대 시작 빛 +1.",perk:"light",stats:{hp:65,st:26,speed:[2,5]},coat:1,look:{hand:"book",top:"Rogue",outfit:"Reading",cloth:"#3fb0a6",body:"#5a8c88",hide:["hat","cape"],props:[{name:"lantern",bone:"back",scale:0.45,pos:[0.28,0.42,-0.22]}]}},
  {id:"midnight",name:"심야 사서",text:"밤을 허비하지 않는 자세. 감정 단계 1로 시작.",perk:"emotion",stats:{hp:65,st:26,speed:[2,5]},coat:2,look:{outfit:"Midnight",hat:"Night",hand:"wand",top:"Mage",cloth:"#6b5ce0",body:"#4a4a8a",hide:["hat","cape"],show:["Mage_Cape"],props:[{name:"orb",bone:"hand.l",scale:0.3}]}},
  {id:"archivist",name:"소장관의 망토",text:"서고를 지키는 자의 옷. 매 턴 빛 회복 +1.",perk:"recover",stats:{hp:65,st:26,speed:[2,5]},coat:3,look:{outfit:"Archivist",hand:"sword",top:"Knight",cloth:"#d0463a",body:"#8a3a3a",hide:["hat","cape"],show:["Knight_Cape"]}},
  {id:"classical-robe",name:"고전주의 재판관의 법복",text:"합리의 저울을 입는다. 최대 체력 +10.",perk:"hp10",stats:{hp:70,st:28,speed:[2,6]},coat:4,look:{hand:"staff",top:"Mage",outfit:"Judge",hat:"Judge",cloth:"#f0e6cc",body:"#d8cdb2",hide:["hat","cape","book","1H_Wand","1H_Sword","Knife"],show:["Mage_Hat","2H_Staff"],props:[{name:"scales",bone:"back",scale:0.45,pos:[0.3,0.4,-0.2]}]}},
  {id:"panopticon-coat",name:"파놉티콘 감시관의 외투",text:"모든 곳을 보는 눈. 흐트러짐 피해 +10%.",perk:"stagger10",stats:{hp:70,st:28,speed:[2,6]},coat:5,look:{outfit:"Panopticon",hat:"Watch",hand:"sword",top:"Knight",cloth:"#a86e3c",body:"#7a5a3e",hide:["hat","cape"],show:["Knight_Helmet"],props:[{name:"lantern",bone:"hand.l",scale:0.5}]}},
  {id:"truth-robe",name:"진실과 공익의 법복",text:"진실을 비추는 등불을 든다. 접대 시작 빛 +1.",perk:"light",stats:{hp:75,st:30,speed:[3,6]},coat:6,look:{outfit:"Truth",hand:"wand",top:"Barbarian",cloth:"#9a52c8",body:"#6a3a8a",hide:["hat","cape"],show:["Rogue_Cape"],props:[{name:"lantern",bone:"hand.l",scale:0.5},{name:"scroll",bone:"back",scale:0.4,pos:[0.3,0.4,-0.2]}]}},
  {id:"social-norm-coat",name:"사회상규의 장서복",text:"선을 넘지 않는 말을 입는다. 감정 단계 1로 시작.",perk:"emotion",stats:{hp:75,st:30,speed:[3,6]},coat:7,look:{outfit:"Social",hand:"knife",top:"Rogue",cloth:"#b8434a",body:"#6a2a2e",hide:["hat"],props:[{name:"banner",bone:"back",scale:0.45,pos:[0.28,0.42,-0.22]}]}},
  {id:"dwelling-coat",name:"주거의 평온의 장서복",text:"들어오는 발과 버티는 발을 가려낸다. 방어·반격 주사위 +2. 방어로 합에서 이기면 다음 막 힘 1.",perk:"none",stats:{hp:92,st:34,speed:[2,4]},passive:{guardAdd:2,guardWinStr:1},coat:12,look:{outfit:"Dwelling",hand:"lantern",top:"Knight",cloth:"#c9b48a",body:"#6a5a3e",hide:["cape"],props:[{name:"cage",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  {id:"protection-coat",name:"보호가치의 장서복",text:"보호받을 업무만 입는다. 최대 체력 +10.",perk:"hp10",stats:{hp:75,st:30,speed:[3,6]},coat:8,look:{outfit:"Protection",hand:"sword",top:"Knight",cloth:"#7f93aa",body:"#4a5a6a",hide:["hat","cape"],props:[{name:"gear",bone:"back",scale:0.45,pos:[0.3,0.4,-0.2]}]}},
  {id:"bid-coat",name:"공정한 입찰의 장서복",text:"공정을 해치지 않으면 죄가 되지 않는다. 접대 시작 빛 +1.",perk:"light",stats:{hp:75,st:30,speed:[3,6]},coat:9,look:{outfit:"Bid",hat:"Top",hand:"wand",top:"Mage",cloth:"#8a6ab8",body:"#5a4a7a",hide:["cape"],props:[{name:"chain",bone:"back",scale:0.45,pos:[0.3,0.4,-0.2]}]}},
  {id:"deception-coat",name:"위계와 위력의 장서복",text:"속임과 압박을 가려낸다. 「등 뒤의 거울」을 쓴 막엔 공격 주사위 +2. 합에서 지면 다음 막 힘 1.",perk:"none",stats:{hp:75,st:30,speed:[3,6]},passive:{exclusiveAdd:2,page:"mirror-turn",loseStr:1},coat:10,exclusivePage:"mirror-turn",look:{outfit:"Deception",hand:"knife",top:"Rogue",cloth:"#3a9a96",body:"#2a6a68",hide:["hat"],props:[{name:"mirror",bone:"back",scale:0.45,pos:[0.28,0.42,-0.22]}]}},
  {id:"dispute-coat",name:"쟁의 현장의 장서복",text:"정당성의 선을 가려낸다. 다른 사서와 같은 적을 노리면 공격 주사위 +2.",perk:"none",stats:{hp:75,st:38,speed:[3,6]},passive:{focusAdd:2},coat:11,look:{outfit:"Dispute",hat:"Cap",hand:"axe",top:"Barbarian",cloth:"#b0583a",body:"#6a3a28",hide:["hat","cape"],props:[{name:"banner",bone:"back",scale:0.45,pos:[0.28,0.42,-0.22]}]}},
  {id:"possession-coat",name:"타인 점유의 장서복",text:"누구의 지배 아래 있는지를 가려낸다. 한 막에 빛 2 이상 책장을 2장 쓰면 다음 막 책장 +1.",perk:"none",stats:{hp:75,st:30,speed:[3,6]},passive:{heavyDraw:{cost:2,uses:2,draw:1}},coat:13,look:{outfit:"Possession",hand:"knife",top:"Rogue",cloth:"#8a2f3c",body:"#4a2a30",hide:["cape"],show:["Rogue_Cape"],props:[{name:"chain",bone:"back",scale:0.45,pos:[0.28,0.42,-0.22]}]}},
  {id:"nightfall-coat",name:"밤과 낮의 장서복",text:"착수의 시각을 가려낸다. 막마다 자신에게 출혈 2. 주는 출혈 +2.",perk:"none",stats:{hp:62,st:28,speed:[3,7]},passive:{selfBleed:2,bleedPlus:2},coat:14,look:{outfit:"Nightfall",hand:"lantern",top:"Rogue",cloth:"#3a4a6a",body:"#2a3448",hide:["cape"],show:["Rogue_Cape"],props:[{name:"hourglass",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  {id:"sunset-coat",name:"일몰의 장서복",text:"해가 진 뒤의 문턱을 가려낸다. 감정 단계 1로 시작.",perk:"emotion",stats:{hp:75,st:30,speed:[3,6]},coat:15,look:{hat:"Night",hand:"lantern",top:"Rogue",cloth:"#5a4a8a",body:"#2e2a4a",hide:["cape"],show:["Rogue_Cape"],props:[{name:"lantern",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  {id:"robbery-coat",name:"억눌린 반항의 장서복",text:"폭행의 순간에 무엇을 노렸는지 가려낸다. 흐트러짐 피해 +10%.",perk:"stagger10",stats:{hp:75,st:30,speed:[3,6]},coat:16,look:{hat:"Cap",hand:"axe",top:"Barbarian",cloth:"#a0503a",body:"#5a2e24",hide:["cape"],props:[{name:"chain",bone:"back",scale:0.45,pos:[0.28,0.42,-0.22]}]}},
  {id:"custody-coat",name:"신병 확보의 장서복",text:"붙잡은 뒤의 폭행이 무엇이 되는지 가려낸다. 매 턴 빛 회복 +1.",perk:"recover",stats:{hp:75,st:30,speed:[3,6]},coat:17,look:{hat:"Watch",hand:"sword",top:"Knight",cloth:"#7a2a3a",body:"#3a2228",hide:["cape"],props:[{name:"cage",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  {id:"learner-coat",name:"스스로 배우는 장서복",text:"규칙 대신 예시에서 무늬를 찾아낸다. 체력 +10.",perk:"hp10",stats:{hp:75,st:30,speed:[3,6]},coat:18,look:{hat:"Top",hand:"wand",top:"Mage",cloth:"#3a6a7a",body:"#24343c",hide:["cape"],props:[{name:"gear",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  {id:"sampling-coat",name:"표본 추출의 장서복",text:"같은 물음을 몇 번이고 다시 던진다. 폭주 주사위 최솟값 +1. 폭주가 터지면 다음 막 빛 +1(막마다 한 번).",perk:"none",stats:{hp:72,st:30,speed:[3,6]},passive:{boomMin:1,boomLight:1},coat:19,exclusivePage:"confidence-interval",look:{hat:"Top",hand:"wand",top:"Mage",cloth:"#3a4a9a",body:"#1c2250",hide:["cape"],props:[{name:"orb",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  {id:"feature-coat",name:"단서를 고르는 장서복",text:"볼 단서를 골라 주면 그것만 본다. 접대 시작 빛 +1.",perk:"light",stats:{hp:70,st:30,speed:[3,6]},coat:20,look:{hat:"Cap",hand:"wand",top:"Mage",cloth:"#6a4a8a",body:"#2a1e38",hide:["cape"],props:[{name:"quill",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  {id:"unseen-coat",name:"시험지를 덮은 장서복",text:"답을 먼저 들추지 않는다. 매 턴 빛 회복 +1.",perk:"recover",stats:{hp:68,st:30,speed:[3,6]},coat:21,look:{hat:"Watch",hand:"book",top:"Rogue",cloth:"#4a7a4e",body:"#24382a",hide:["cape"],props:[{name:"scroll",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  {id:"reward-coat",name:"보상을 아는 장서복",text:"잘한 일을 몸이 먼저 기억한다. 감정 단계 1로 시작.",perk:"emotion",stats:{hp:72,st:30,speed:[3,6]},coat:22,look:{hat:"Cap",hand:"staff",top:"Barbarian",cloth:"#c08a3a",body:"#5a3e20",hide:["cape"],props:[{name:"orb",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}},
  {id:"dial-coat",name:"다이얼을 맞추는 장서복",text:"조금 돌리고, 덜 틀리는 쪽에 멈춘다. 흐트러짐 피해 +10%.",perk:"stagger10",stats:{hp:74,st:30,speed:[3,6]},coat:23,look:{hat:"Watch",hand:"sword",top:"Knight",cloth:"#a8573a",body:"#4a2a20",hide:["cape"],props:[{name:"clock",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]}}
];

/* 책 소각 풀 — 모든 비기본 책장/핵심 책장은 최소 한 손님의 책에서 나온다 (acqAudit가 검사) */
const BOOK_POOLS = {
  beccaria:[{k:"page",id:"crime-and-punishment",w:10},{k:"page",id:"anti-torture",w:10},{k:"page",id:"prevention-not-revenge",w:6},{k:"key",id:"classical-robe",w:4}],
  "three-conditions":[{k:"page",id:"certainty-brand",w:10},{k:"page",id:"swift-verdict",w:10},{k:"page",id:"proportion-scale",w:6},{k:"key",id:"classical-robe",w:4}],
  bentham:[{k:"page",id:"hedonic-calculus",w:10},{k:"page",id:"panopticon-gaze",w:10},{k:"page",id:"greatest-happiness",w:6},{k:"key",id:"panopticon-coat",w:4}],
  legality:[{k:"page",id:"statute-clause",w:10},{k:"page",id:"statutory-sentence",w:10},{k:"page",id:"crime-and-punishment",w:4},{k:"key",id:"classical-robe",w:4}],
  deterrence:[{k:"page",id:"marginal-brake",w:8},{k:"page",id:"catch-chance",w:8},{k:"page",id:"certainty-brand",w:4},{k:"key",id:"panopticon-coat",w:4}],
  limits:[{k:"page",id:"equal-assumption",w:10},{k:"page",id:"prefrontal-warning",w:6},{k:"page",id:"article-ten",w:4},{k:"page",id:"marginal-brake",w:3},{k:"key",id:"panopticon-coat",w:3},{k:"key",id:"classical-robe",w:3}],
  pomodoro:[{k:"page",id:"underline",w:10},{k:"page",id:"heavy-tome",w:10},{k:"key",id:"reading-room",w:5}],
  "active-recall":[{k:"page",id:"repeat-line",w:10},{k:"page",id:"underline",w:5},{k:"key",id:"reading-room",w:5}],
  "spaced-repetition":[{k:"page",id:"blank-fill",w:10},{k:"page",id:"heavy-tome",w:5},{k:"key",id:"midnight",w:5}],
  metacognition:[{k:"page",id:"night-study",w:8},{k:"page",id:"repeat-line",w:5},{k:"page",id:"apex",w:3},{k:"key",id:"archivist",w:4}],
  "defamation-truth":[{k:"page",id:"reasonable-belief",w:10},{k:"page",id:"public-interest",w:10},{k:"page",id:"defendant-burden",w:6},{k:"key",id:"classical-robe",w:4},{k:"key",id:"truth-robe",w:4}],
  insult:[{k:"page",id:"social-norm-shield",w:10},{k:"page",id:"press-megaphone",w:10},{k:"page",id:"singled-out",w:8},{k:"page",id:"intent-to-defame",w:6},{k:"page",id:"complaint-only",w:6},{k:"page",id:"red-underline",w:3},{k:"page",id:"frozen-gaze",w:3},{k:"page",id:"speed-reading",w:3},{k:"page",id:"footnote-snare",w:3},{k:"key",id:"social-norm-coat",w:4}],
  "business-value":[{k:"page",id:"protection-value",w:10},{k:"page",id:"criminal-law-line",w:10},{k:"page",id:"public-duty-line",w:6},{k:"key",id:"protection-coat",w:4}],
  "credit-bid":[{k:"page",id:"payment-ability",w:10},{k:"page",id:"password-lock",w:10},{k:"page",id:"bid-collusion",w:6},{k:"key",id:"bid-coat",w:4}],
  "business-means":[{k:"page",id:"false-paperwork",w:10},{k:"page",id:"screening-gap",w:10},{k:"page",id:"pressure-intensity",w:6},{k:"page",id:"mirror-turn",w:6},{k:"key",id:"deception-coat",w:4}],
  "business-dispute":[{k:"page",id:"ballot-pause",w:10},{k:"page",id:"mediation-filing",w:10},{k:"page",id:"closed-gate",w:6},{k:"key",id:"dispute-coat",w:4}],
  "residence-intrusion":[{k:"page",id:"door-knob-attempt",w:10},{k:"page",id:"refusing-to-leave",w:10},{k:"page",id:"peace-of-dwelling",w:6},{k:"key",id:"dwelling-coat",w:4}],
  "business-boss":[{k:"page",id:"three-seals",w:4},{k:"page",id:"protected-work",w:10},{k:"page",id:"deceit-and-pressure",w:10},{k:"page",id:"justified-threshold",w:8}],
  "property-theft":[{k:"page",id:"seized-possession",w:10},{k:"page",id:"put-it-back",w:10},{k:"page",id:"extort-or-rob",w:6},{k:"key",id:"possession-coat",w:4}],
  "theft-intent":[{k:"page",id:"reaching-hand",w:10},{k:"page",id:"lifted-moment",w:8},{k:"key",id:"nightfall-coat",w:4}],
  "aggravated-theft":[{k:"page",id:"after-sunset",w:10},{k:"page",id:"detached-screen",w:10},{k:"page",id:"waiting-accomplice",w:6},{k:"key",id:"sunset-coat",w:4}],
  robbery:[{k:"page",id:"suppressed-resistance",w:10},{k:"page",id:"apparent-gain",w:10},{k:"page",id:"hostage-ransom",w:6},{k:"key",id:"robbery-coat",w:4}],
  "quasi-robbery":[{k:"page",id:"after-theft-began",w:10},{k:"page",id:"secured-custody",w:10},{k:"page",id:"theft-time-assault-time",w:6},{k:"key",id:"custody-coat",w:4}],
  "robbery-boss":[{k:"page",id:"blood-garden",w:4},{k:"page",id:"night-entry-robbery",w:10},{k:"page",id:"armed-night",w:10},{k:"page",id:"foreseeable-death",w:8}],
  "theft-boss":[{k:"page",id:"lifted-at-night",w:4},{k:"page",id:"others-possession",w:10},{k:"page",id:"attempt-and-completion",w:10},{k:"page",id:"habitual-weight",w:8}],
  "what-is-ai":[{k:"page",id:"written-rule",w:10},{k:"page",id:"ten-thousand-cats",w:10},{k:"page",id:"one-board-move",w:6},{k:"page",id:"random-init",w:6},{k:"page",id:"stochastic-step",w:6},{k:"page",id:"chance-room",w:3},{k:"key",id:"learner-coat",w:4},{k:"key",id:"sampling-coat",w:3},{k:"page",id:"confidence-interval",w:5}],
  "ml-vs-dl":[{k:"page",id:"feature-pick",w:10},{k:"page",id:"right-tool",w:10},{k:"page",id:"many-layers",w:6},{k:"key",id:"feature-coat",w:4}],
  "data-learning":[{k:"page",id:"stick-label",w:10},{k:"page",id:"unseen-exam",w:10},{k:"page",id:"ten-thousand-throws",w:6},{k:"key",id:"unseen-coat",w:4}],
  "learning-types":[{k:"page",id:"answer-key",w:10},{k:"page",id:"button-drawer",w:10},{k:"page",id:"one-more-treat",w:6},{k:"key",id:"reward-coat",w:4}],
  "neural-network":[{k:"page",id:"importance-dial",w:10},{k:"page",id:"over-threshold",w:10},{k:"page",id:"forward-pass",w:6},{k:"key",id:"dial-coat",w:4}]
};
const BOOK_RULES = { recallOne:0.65, firstClear:1, pityGuarantee:2, newMul:3, dupMul:0.5, burnDraws:1 };
const DECK_MAX_COPIES = 2;

const SLOTS = ["책갈피","장식","깃펜","동반자","서고","호칭"];
const RARITY_ORDER = ["N","R","SR","SSR","L"];   /* L = 전설(노랑), 보스 책에서만 */
const THEMES = [
  ...["잉크","양피지","양초","먼지","창가","인덱스","제본","쪽수"].map(theme=>({theme,rarity:"N"})),
  ...["금박","심야","먹물","단풍","바다","서리"].map(theme=>({theme,rarity:"R"})),
  ...["달빛","벚꽃","석양","별빛"].map(theme=>({theme,rarity:"SR"})),
  ...["은하","황금"].map(theme=>({theme,rarity:"SSR"}))
];
const SLOT_NOUN = {
  N:{책갈피:"책갈피",장식:"단추",깃펜:"연필",동반자:"참새",서고:"열람실",호칭:"수강생"},
  R:{책갈피:"장식띠",장식:"견장",깃펜:"만년필",동반자:"고양이",서고:"창가 서고",호칭:"탐구가"},
  SR:{책갈피:"봉랍",장식:"장서복",깃펜:"장서 깃펜",동반자:"부엉이",서고:"옥상 서고",호칭:"정복자"},
  SSR:{책갈피:"금빛 책갈피",장식:"망토",깃펜:"성검필",동반자:"서고의 용",서고:"성역",호칭:"전설"}
};
const COSMETIC_ITEMS = [];
for (const slot of SLOTS) {
  THEMES.forEach((entry, index) => {
    const noun = SLOT_NOUN[entry.rarity][slot];
    const name = slot==="호칭" ? `「${entry.theme} ${noun}」` : `${entry.theme} ${noun}`;
    COSMETIC_ITEMS.push({ id:`${slot}-${entry.theme}`, name, slot, rarity:entry.rarity, seed:index + SLOTS.indexOf(slot)*20 });
  });
}
const COLLECTION_TOTAL = COSMETIC_ITEMS.length;
const STARTER_PAGES = COMBAT_PAGES.filter(p=>p.starter).map(p=>p.id);
const PAGE_BY = Object.fromEntries(COMBAT_PAGES.map(p=>[p.id,p]));
/* 감정 요구 단계는 card.emotionReq 로 통일 (예전 page.emotion 은 별칭으로 읽어 emotionReq 에 맞춘다) */
const pageEmotionReq=p=>p?(p.emotionReq!=null?p.emotionReq:(p.emotion||0)):0;
COMBAT_PAGES.forEach(p=>{ if(p.emotionReq==null) p.emotionReq=p.emotion||0; });
const KEY_BY = Object.fromEntries(KEY_PAGES.map(p=>[p.id,p]));
const ITEM_BY = Object.fromEntries(COSMETIC_ITEMS.map(p=>[p.id,p]));
const GUEST_BY = Object.fromEntries(WEAK_POINTS.map(p=>[p.id,p]));

const SAVE_KEY = "concept-library-game-v1";
/* ---------- helpers ---------- */

const clamp = (n,a,b)=>Math.max(a,Math.min(b,n));
const pick = a => a[Math.floor(Math.random()*a.length)];
function keyPerk(s){
  /* 활성(없으면 첫) 사서의 장서복 = 핵심 책장. 옛 필드 equippedKeyId는 활성 사서의 별칭으로 동기화된다. */
  if(s&&s.librarians) syncLibs(s);
  const L=s&&s.librarians&&(s.librarians[s.activeLibrarianId]||s.librarians[(s.party||[])[0]]||s.librarians[LIB_DEFAULT_ID]);
  return KEY_BY[L&&L.keyPage]||KEY_BY[s&&s.equippedKeyId]||KEY_PAGES[0];
}
function emptyEgoEquip(){ return Object.fromEntries(EGO_GIFT_RULES.slots.map(sl=>[sl,null])); }
/* ---- 사서별 기프트: save.librarians[id].gifts = {owned:[], equipped:{부위:id}} ---- */
const LIB_DEFAULT_ID="kyu";
function mkLibrarian(id,name){ return {id,name,keyPage:null,deckId:null,gifts:{owned:[],equipped:emptyEgoEquip()},pity:{}}; }
/* ---- 사서 여러 명 (다대다 전투 준비) ----
   save.librarians[id].keyPage = 입은 장서복(핵심 책장) id, .deckId = 쓰는 덱 id.
   옛 필드 save.equippedKeyId / save.activeDeckId 는 활성 사서(activeLibrarianId, 기본 kyu)의 별칭으로 계속 동기화된다.
   해금: 장서복 5개 → 2번째(lib2), 10개 → 3번째(lib3), 그 뒤로 15개마다 한 명(25·40·55…, 2026-12-10 큐 양). 저장하지 않고 unlockedKeyIds.length 로 계산.
   접대에 나가는 건 그대로 최대 PARTY_MAX(3)명 — 바꿀 땐 큐 양 지시로만.
   save.party = 접대에 나가는 사서 id 순서 (slot 0..2). */
const LIB_MAX=12;   /* 사서 id 를 미리 만들어 두는 수(lib2…lib12). 장서복이 더 늘면 이 수만 올린다 */
const LIB_ORDER=[LIB_DEFAULT_ID,...Array.from({length:LIB_MAX-1},(_,i)=>"lib"+(i+2))];
const LIB_UNLOCK_AT=LIB_ORDER.map((_,i)=>i<3?i*5:10+15*(i-2));
/* 기본 이름. 이름은 사서마다 마음대로 바꾼다(2026-12-03 큐 양) — save.librarians[id].name. 옛 기본 이름 "큐 양"은 새 기본 이름으로 */
const LIB_ORDINALS=["첫","두","세","네","다섯","여섯","일곱","여덟","아홉","열","열한","열두","열세","열네","열다섯"];
const LIB_NAMES=Object.fromEntries(LIB_ORDER.map((id,i)=>[id,(LIB_ORDINALS[i]||String(i+1))+" 번째 사서"]));
const LIB_NAME_MAX=12, LIB_OLD_NAMES={kyu:["큐 양"]};
function libRename(s,id,name){ syncLibs(s); const L=s.librarians&&s.librarians[id]; if(!L) return {ok:false};
  L.name=[...String(name==null?"":name).replace(/\s+/g," ").trim()].slice(0,LIB_NAME_MAX).join("")||LIB_NAMES[id]||id; return {ok:true,name:L.name}; }
const PARTY_MAX=3;
function libUnlockedCount(s){ const n=((s&&s.unlockedKeyIds)||[]).length; return LIB_UNLOCK_AT.filter(t=>n>=t).length; }
function libNextAt(s){ const c=libUnlockedCount(s); return c<LIB_UNLOCK_AT.length?LIB_UNLOCK_AT[c]:null; }
function libUnlockedIds(s){ return LIB_ORDER.slice(0,libUnlockedCount(s)); }
function libActive(s){ return s.librarians[s.activeLibrarianId]||s.librarians[LIB_DEFAULT_ID]; }
/* 옛 필드(활성 사서의 별칭) ↔ 사서별 필드 맞추기 + 해금된 사서 만들기 + 중복 장서복·없는 덱·파티 정리. 여러 번 불러도 안전. */
function syncLibs(s){
  if(!s||typeof s!=="object") return s;
  s.librarians=s.librarians&&typeof s.librarians==="object"?s.librarians:{};
  const unlocked=libUnlockedIds(s);
  for(const id of unlocked) if(!s.librarians[id]) s.librarians[id]=mkLibrarian(id,LIB_NAMES[id]||id);
  for(const [id,L] of Object.entries(s.librarians)) if(!L.name||(!s.libNameV&&(LIB_OLD_NAMES[id]||[]).includes(L.name))) L.name=LIB_NAMES[id]||id;
  s.libNameV=1;   /* 옛 기본 이름 옮기기는 한 번만 — 그 뒤 큐 양이 직접 지은 이름은 그대로 */
  if(!s.librarians[s.activeLibrarianId]) s.activeLibrarianId=LIB_DEFAULT_ID;
  const keys=new Set(s.unlockedKeyIds||[]), decks=new Set((s.decks||[]).map(d=>d.id));
  const A=libActive(s);
  /* 옛 필드가 바뀌었으면(기존 UI가 equippedKeyId/activeDeckId를 직접 씀) 활성 사서에게 반영, 겹치면 상대와 맞바꿈 */
  if(s.equippedKeyId&&KEY_BY[s.equippedKeyId]&&A.keyPage!==s.equippedKeyId){
    const other=Object.values(s.librarians).find(L=>L!==A&&L.keyPage===s.equippedKeyId);
    if(other) other.keyPage=A.keyPage&&KEY_BY[A.keyPage]?A.keyPage:null;
    A.keyPage=s.equippedKeyId;
  }
  if(s.activeDeckId&&A.deckId!==s.activeDeckId) A.deckId=s.activeDeckId;
  /* 정리: 열린 장서복만, 한 장서복은 한 사서만 (활성 사서 우선) */
  const worn=new Set();
  for(const L of [A,...Object.values(s.librarians).filter(L=>L!==A)]){
    if(L.keyPage===undefined) L.keyPage=null;
    if(L.deckId===undefined) L.deckId=null;
    if(L.keyPage&&(!KEY_BY[L.keyPage]||!keys.has(L.keyPage)||worn.has(L.keyPage))) L.keyPage=null;
    if(L.keyPage) worn.add(L.keyPage);
    if(L.deckId&&decks.size&&!decks.has(L.deckId)) L.deckId=null;
  }
  if(!A.keyPage){ const free=["novice",...(s.unlockedKeyIds||[])].find(k=>KEY_BY[k]&&keys.has(k)&&!worn.has(k)); if(free) A.keyPage=free; }
  if(A.keyPage) s.equippedKeyId=A.keyPage;
  if(A.deckId) s.activeDeckId=A.deckId;
  const pool=new Set(unlocked);
  let party=Array.isArray(s.party)?[...new Set(s.party)].filter(id=>pool.has(id)&&s.librarians[id].keyPage):[];
  party=party.slice(0,Math.min(PARTY_MAX,unlocked.length));
  if(!party.length) party=[LIB_DEFAULT_ID];
  s.party=party;
  if(typeof fixDecks==="function"){ fixDecks(s); if(A.deckId) s.activeDeckId=A.deckId; }   /* 덱 나눠 쓰기(save.js) */
  return s;
}
function libsList(s){
  syncLibs(s);
  return libUnlockedIds(s).map(id=>{ const L=s.librarians[id]; return {id,name:L.name,keyPage:L.keyPage,deckId:L.deckId,slot:s.party.indexOf(id),active:id===s.activeLibrarianId}; });
}
function libsKeyOf(s,libId){ syncLibs(s); const L=s.librarians[libId||s.activeLibrarianId]; return L&&L.keyPage?(KEY_BY[L.keyPage]||null):null; }
/* 장서복 입히기: 다른 사서가 입고 있으면 서로 맞바꿈. 맞바꿀 때 상대가 빈 손이 되면 막는다. keyId=null 은 활성이 아닌 사서의 벗기. */
function libsEquipKey(s,libId,keyId){
  syncLibs(s);
  if(!libUnlockedIds(s).includes(libId)) return {ok:false,reason:"locked-librarian"};
  const L=s.librarians[libId], A=libActive(s);
  if(keyId==null){
    if(L===A) return {ok:false,reason:"active-needs-key"};
    if(s.party.includes(libId)) return {ok:false,reason:"party-needs-key"};
    L.keyPage=null; if(s===save) persist(); return {ok:true,swappedWith:null};
  }
  if(!KEY_BY[keyId]||!(s.unlockedKeyIds||[]).includes(keyId)) return {ok:false,reason:"locked-key"};
  if(L.keyPage===keyId) return {ok:true,swappedWith:null};
  const other=Object.values(s.librarians).find(o=>o!==L&&o.keyPage===keyId);
  if(other&&!L.keyPage) return {ok:false,reason:"swap-empty"};
  if(other) other.keyPage=L.keyPage;
  L.keyPage=keyId;
  if(A.keyPage) s.equippedKeyId=A.keyPage;
  if(s===save) persist();
  return {ok:true,swappedWith:other?other.id:null};
}
/* 파티 정하기: 열린 사서만, 중복 없이, 1~min(3, 열린 수)명, 모두 장서복을 입고 있어야 함. */
function libsSetParty(s,ids){
  syncLibs(s);
  if(!Array.isArray(ids)||!ids.length) return {ok:false,reason:"empty"};
  if(new Set(ids).size!==ids.length) return {ok:false,reason:"duplicate"};
  const unlocked=libUnlockedIds(s);
  if(ids.length>Math.min(PARTY_MAX,unlocked.length)) return {ok:false,reason:"too-many"};
  if(ids.some(id=>!unlocked.includes(id))) return {ok:false,reason:"locked-librarian"};
  if(ids.some(id=>!s.librarians[id].keyPage)) return {ok:false,reason:"no-key"};
  s.party=[...ids];
  if(s===save) persist();
  return {ok:true,party:[...s.party]};
}
function libOf(s,id){
  s.librarians=s.librarians||{};
  const k=id||s.activeLibrarianId||LIB_DEFAULT_ID;
  if(!s.librarians[k]) s.librarians[k]=mkLibrarian(k,k===LIB_DEFAULT_ID?"큐 양":k);
  return s.librarians[k];
}
const egoOwned=(s,id)=>libOf(s,id).gifts.owned;
const egoEquip=(s,id)=>libOf(s,id).gifts.equipped;
function equippedGifts(s,id){
  const e=egoEquip(s,id);
  return EGO_GIFT_RULES.slots.map(slot=>EGO_BY[e[slot]||""]).filter(Boolean);
}
/* 세트: 한 손님의 기프트 3종을 모두 '착용'해야 활성 */
function activeSets(s,id){
  const eq=new Set(equippedGifts(s,id).map(g=>g.id));
  return [...new Set(EGO_GIFTS.map(g=>g.guestId))].filter(gid=>EGO_GIFTS.filter(g=>g.guestId===gid).every(g=>eq.has(g.id)));
}
/* ---------- 기프트 조건부 효과(2026-12-12 큐 양) ----------
   eff = {on, n?, do, k, to?}. on: correct·key·wrong·combo(n연속)·win·lose·hit·hurt·break·kill·low.
   do: heal·calm(흐트러짐)·light(다음 막)·draw(다음 막)·emo(감정) 또는 상태(str·prot·haste·feeble·frag·bind·bleed·para, to:"foe" 면 교환 상대).
   막마다 한 번, 사서 한 명은 한 막에 기프트 하나만. 선명(vivid)이면 자기 쪽 효과 k+1(상대에게 거는 것은 그대로, 시뮬 2026-12-12): save.vivid[손님]=끝 시각 안이거나, 그 사서가 그 손님 기프트를 모두 착용. */
const GIFT_ON_LABEL={correct:"정답",key:"핵심 정답",wrong:"오답",win:"합 승리",lose:"합 패배",hit:"적중",hurt:"피격",break:"흐트러뜨림",kill:"처치",low:"체력 절반 이하"};
const GIFT_ST_NAME={str:"힘",prot:"보호",haste:"신속",feeble:"허약",frag:"무방비",bind:"속박",bleed:"출혈",para:"마비"};
function giftVivid(s,guestId,libId,now){
  const until=(s.vivid||{})[guestId]||0; if(until>(now==null?Date.now():now)) return true;
  if(!libId) return false;
  const eq=new Set(equippedGifts(s,libId).map(g=>g.id));
  return EGO_GIFTS.filter(g=>g.guestId===guestId).every(g=>eq.has(g.id));
}
function giftEffects(s,libId,now){
  return equippedGifts(s,libId).filter(g=>g.eff).map(g=>({id:g.id,guestId:g.guestId,on:g.eff.on,n:g.eff.n||0,do:g.eff.do,to:g.eff.to||"self",k:g.eff.k+(g.eff.to!=="foe"&&giftVivid(s,g.guestId,libId,now)?1:0)}));
}
function giftEffText(g,vivid){
  const e=g&&g.eff; if(!e) return "";
  const k=e.k+(vivid&&e.to!=="foe"?1:0), on=e.on==="combo"?e.n+"연속 정답":GIFT_ON_LABEL[e.on];
  const what=e.do==="heal"?"체력 +"+k:e.do==="calm"?"흐트러짐 회복 "+k:e.do==="light"?"다음 막 빛 +"+k:e.do==="draw"?"다음 막 책장 +"+k:e.do==="emo"?"감정 +"+k:(e.to==="foe"?"상대 ":"")+GIFT_ST_NAME[e.do]+" "+k;
  return on+" · "+what;
}
function giftTotals(s,id){
  const u=EGO_GIFT_RULES.unit, t={hp:0,dieMin:0,staggerPct:0,dmgPct:0,startLight:0,startEmotion:0,lightRegen:0,sets:0};
  for(const g of equippedGifts(s,id)){
    if(!g.perk) continue;
    for(const [k,n] of Object.entries(g.perk)) t[k]=(t[k]||0)+(u[k]||1)*n;
  }
  for(const gid of activeSets(s,id)){
    t.sets++;
    if(EGO_GIFTS.some(g=>g.guestId===gid&&g.eff)) continue;   /* 조건부 효과 손님 세트는 보너스 대신 선명 */
    for(const [k,v] of Object.entries(EGO_GIFT_RULES.setBonus)) t[k]=(t[k]||0)+v;
  }
  t.staggerPct=Math.round(t.staggerPct*1000)/1000; t.dmgPct=Math.round(t.dmgPct*1000)/1000;
  return t;
}
/* 슬롯 선택 전부를 따져 본 이론상 최대치 (표/테스트용) */
let _gmtCache=null;
function giftMaxTotals(){
  if(_gmtCache) return _gmtCache;
  const u=EGO_GIFT_RULES.unit, sb=EGO_GIFT_RULES.setBonus;
  const gids=[...new Set(EGO_GIFTS.map(g=>g.guestId))], need={};
  gids.forEach(id=>need[id]=EGO_GIFTS.filter(g=>g.guestId===id).length);
  const bySlot=EGO_GIFT_RULES.slots.map(sl=>[null,...EGO_GIFTS.filter(g=>g.slot===sl)]);
  let best=null, bestScore=-1; const cnt={}; gids.forEach(id=>cnt[id]=0);
  const cur={hp:0,staggerPct:0,dmgPct:0,dieMin:0,startLight:0,startEmotion:0,lightRegen:0};
  const picks=[];
  (function rec(i){
    if(i===bySlot.length){
      let sets=0; gids.forEach(id=>{ if(cnt[id]===need[id]) sets++; });
      const t={...cur,sets};
      for(const [k,v] of Object.entries(sb)) t[k]=(t[k]||0)+v*sets;
      const sc=t.hp+t.staggerPct*100+t.dmgPct*100;
      if(sc>bestScore){ bestScore=sc; best={...t,picks:picks.slice()}; }
      return;
    }
    for(const g of bySlot[i]){
      if(g){
        for(const [k,n] of Object.entries(g.perk||{})) cur[k]+=(u[k]||1)*n;
        cnt[g.guestId]++; picks.push(g.id);
      }
      rec(i+1);
      if(g){
        for(const [k,n] of Object.entries(g.perk||{})) cur[k]-=(u[k]||1)*n;
        cnt[g.guestId]--; picks.pop();
      }
    }
  })(0);
  best.staggerPct=Math.round(best.staggerPct*1000)/1000; best.dmgPct=Math.round(best.dmgPct*1000)/1000;
  return (_gmtCache=best);
}
function bonusLabel(t){
  const parts=[];
  if(t.hp) parts.push("체력 +"+t.hp);
  if(t.dieMin) parts.push("주사위 최솟값 +"+t.dieMin);
  if(t.staggerPct) parts.push("흐트러짐 피해 +"+Math.round(t.staggerPct*100)+"%");
  if(t.dmgPct) parts.push("피해 +"+Math.round(t.dmgPct*100)+"%");
  if(t.startLight) parts.push("시작 빛 +"+t.startLight);
  if(t.startEmotion) parts.push("시작 감정 +"+t.startEmotion);
  if(t.lightRegen) parts.push("빛 회복 +"+t.lightRegen);
  if(t.sets) parts.push("세트 "+t.sets+"개 활성");
  return parts.length?parts.join(" · "):"아직 누적된 효과가 없습니다.";
}
/* 장서복 perk 한 개가 효과를 여럿 가질 수 있다: "legend"(전설) = light + emotion + hp10 */
const PERK_PARTS={legend:["light","emotion","hp10"]};
const perkHas=(p,k)=>p===k||(PERK_PARTS[p]||[]).includes(k);
function withKeyMods(t,s){
  const p=keyPerk(s).perk, o=Object.assign({},t);
  if(perkHas(p,"hp10")) o.hp=(o.hp||0)+10;
  if(p==="stagger10") o.staggerPct=Math.round(((o.staggerPct||0)+0.10)*1000)/1000;
  return o;
}
function effectiveMaxHp(s){ return COMBAT.playerStartHp+withKeyMods(giftTotals(s),s).hp; }
function startLight(s){ return Math.min(COMBAT.maxLightCap, COMBAT.baseLight+(perkHas(keyPerk(s).perk,"light")?1:0)+giftTotals(s).startLight); }
function startEmotion(s){ return (perkHas(keyPerk(s).perk,"emotion")?1:0)+giftTotals(s).startEmotion; }
function lightRegen(s){ return COMBAT.lightPerTurn+(keyPerk(s).perk==="recover"?1:0)+giftTotals(s).lightRegen; }
function weaknessLabel(w){ return w===1?"낮음":w===2?"보통":"높음"; }
/*ENGINE-START*/
