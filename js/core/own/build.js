/* 개념의 서고 — 내 공부로 하기 ② 손님 조립(2026-12-25, 화면 없음). 정리된 글(ownParse 의 손님) → 손님 파일 모양(js/core/guests/_define.js).
   무작위가 아니라 id 로 정해진다: 켤 때마다 새로 조립해도 같은 손님. 수치는 모두 여기 틀(OWN_KIT)에서 나오므로, 균형을 고치면 이미 만든 손님도 함께 바뀐다.
   책장 id 는 자리 번호(<id>-p0…)라 틀을 바꿔도 얻은 책장이 남는다. 맞추기: tests/own.test.mjs(책장 세기) · npm run sim:own(승률) */
const ownHash=s=>{ let h=2166136261; for(const c of String(s)) h=Math.imul(h^c.codePointAt(0),16777619)>>>0; h=Math.imul(h^h>>>15,2246822507)>>>0; h=(h^h>>>13)>>>0; return h.toString(36).padStart(7,"0"); };
const ownNum=s=>parseInt(ownHash(s),36), ownPick=(list,s)=>list[ownNum(s)%list.length];
const OD=(type,min,max)=>({type,min,max}), OF=(on,give,n,self)=>({on,give,n,...(self?{to:"self"}:{})});
/* 책장 글: 효과에서 저절로 */
const OWN_WHEN={use:"사용 시",hit:"적중",win:"합 승리",lose:"합 패배"}, OWN_ST={bleed:"출혈",para:"마비",str:"힘",feeble:"허약",prot:"보호",frag:"무방비",haste:"신속",bind:"속박",burn:"화상",barrier:"덮개",mark:"표식",focus:"집중"}, OWN_NOW=["bleed","burn","barrier","mark","focus"];   /* effects.js 보다 먼저 실려 이름을 따로 둔다(tests/own 이 같은지 확인) */
const ownStTx=(st,n)=>`${OWN_NOW.includes(st)?"":"다음 막 "}${OWN_ST[st]} ${n}`;
const ownFxOne=f=>f.draw?`다음 막 책장 +${f.draw}`:f.heal?`체력 ${f.heal} 회복`:f.calm?`흐트러짐 ${f.calm} 회복`:f.cleanse?`정화 ${f.cleanse}`:f.shift?"내 나쁜 상태 하나를 상대에게 떠넘김":f.spread?`상대의 ${OWN_ST[f.spread]} 절반을 다른 적에게도`:f.detonate?`상대의 ${OWN_ST[f.detonate]}을 터뜨려 하나마다 피해 ${f.k||2}`:f.steal?"상대의 좋은 상태 하나를 빼앗음":ownStTx(f.give,f.n);
const OWN_PW={emotion:w=>`감정 ${w.n} 이상이면`,foeBleed:()=>"출혈인 적에게",foeBad:()=>"나쁜 상태가 있는 적에게",barrier:()=>"덮개가 있으면",hurt:()=>"체력이 절반 이하면",combo:w=>`연속 정답 ${w.n} 이상이면`,outnumbered:()=>"수가 밀리면"};
const ownFxText=p=>[...(p.fx||[]).map(f=>`[${OWN_WHEN[f.on]}] ${ownFxOne(f)}.`),...(p.power?[`${OWN_PW[p.power.when](p.power)} 주사위 +${p.power.add}.`]:[]),...((p.dice||[]).some(d=>d.rise)?[`앞서 이긴 주사위마다 +${p.dice.find(d=>d.rise).rise}.`]:[]),...((p.dice||[]).some(d=>d.carry)?["마지막 주사위는 앞 눈보다 낮게 나오지 않는다."]:[])].join(" ")||"군더더기 없이 내려친다.";
/* 개념 모양 → 적 기믹 · 적 책장 셋과 큰 공격 · 사서 책장 셋(빛1감정0 · 빛2감정1 · 빛2감정2) · 기프트 효과 셋 · 각인 */
const OWN_KIT={
  stages:{ gm:{name:"다음 단계",when:{every:3},do:{dice:1}},
    foe:[{dice:[OD("관통",2,5),OD("방어",3,5)],fx:[OF("win","haste",1,1)]},{dice:[OD("관통",3,6)],fx:[OF("hit","bind",1)]},{dice:[OD("참격",2,4),OD("관통",2,5)]}], big:{dice:[OD("관통",6,10),OD("참격",3,6)],fx:[OF("hit","bind",1)]},
    pages:[{dice:[OD("관통",3,5)],fx:[OF("hit","bind",1)]},{dice:[OD("참격",5,8)],fx:[OF("win","haste",1,1)]},{dice:[OD("참격",3,5),OD("관통",3,4)],fx:[OF("win","haste",1,1)]}],
    gifts:[["win","haste"],["combo","draw"],["correct","calm"]],
    imprint:{good:[{dice:"공격",when:"first",k:1},{dice:"공격",when:"first",k:[0,1],only:"max"}],stain:[{dice:"공격",when:"first",k:[1,2]},{dice:"공격",when:"first",k:[1,0],only:"max"}],bad:[{dice:"공격",when:"later",k:[-3,-2]}]} },
  exception:{ gm:{name:"놓친 예외",when:{ignored:true},do:{give:{st:"prot",n:1}}},
    foe:[{dice:[OD("방어",3,5),OD("타격",2,5)],fx:[OF("win","prot",1,1)]},{dice:[OD("타격",3,6)],fx:[OF("hit","feeble",1)]},{dice:[OD("회피",3,5),OD("관통",2,5)]}], big:{dice:[OD("타격",6,10),OD("방어",3,6)],fx:[OF("hit","frag",1)]},
    pages:[{dice:[OD("방어",4,8)]},{dice:[OD("방어",2,4),OD("타격",3,4)],fx:[OF("win","prot",1,1)]},{dice:[OD("회피",3,6),OD("관통",3,5)],fx:[OF("win","prot",1,1)]}],
    gifts:[["wrong","prot"],["lose","calm"],["key","light"]],
    imprint:{good:[{on:"hurt",do:"prot",k:[3,4]}],stain:[{on:"hurt",do:"prot",k:[5,6]}],bad:[{on:"hurt",do:"jolt",k:[3,2]}]} },
  pair:{ gm:{name:"닮은 얼굴",when:{own:true,every:2},do:{dice:1}},
    foe:[{dice:[OD("참격",2,4),OD("타격",2,4)],fx:[OF("hit","feeble",1)]},{dice:[OD("회피",3,5),OD("관통",2,5)]},{dice:[OD("참격",3,6)],fx:[OF("win","frag",1)]}], big:{dice:[OD("참격",6,10),OD("타격",3,6)],fx:[OF("hit","feeble",1)]},
    pages:[{dice:[OD("회피",3,6)],fx:[{on:"win",draw:1}]},{dice:[OD("관통",5,8)],fx:[OF("hit","feeble",1)]},{dice:[OD("참격",3,5),OD("타격",3,4)],fx:[OF("hit","feeble",1)]}],
    gifts:[["key","draw"],["win","calm"],["wrong","heal"]],
    imprint:{good:[{dice:"공격",when:"focus",k:1},{dice:"공격",when:"focus",k:[0,1],only:"max"}],stain:[{dice:"공격",when:"focus",k:2},{dice:"공격",when:"focus",k:[0,1],only:"max"}],bad:[{dice:"공격",when:"lone",k:[-2,-1]}]} },
  build:{ gm:{name:"쌓인 무게",when:{emotion:1},do:{dice:1}},
    foe:[{dice:[OD("타격",2,5)],fx:[OF("win","str",1,1)]},{dice:[OD("타격",2,4),OD("방어",3,5)],fx:[OF("lose","str",1,1)]},{dice:[OD("참격",2,4),OD("타격",2,5)]}], big:{dice:[OD("타격",6,10),OD("타격",3,6)],fx:[OF("hit","frag",1)]},
    pages:[{dice:[OD("타격",3,5)],fx:[OF("win","str",1,1)]},{dice:[OD("타격",5,8)],power:{when:"emotion",n:2,add:1}},{dice:[OD("타격",3,5),OD("방어",3,5)],fx:[OF("win","str",1,1)]}],
    gifts:[["combo","str"],["hit","calm"],["key","heal"]],
    imprint:{good:[{on:"combo",n:2,do:"str",k:[3,4]}],stain:[{on:"combo",n:2,do:"str",k:[5,6]}],bad:[{on:"wrong",do:"feeble",k:[2,1]}]} },
  cause:{ gm:{name:"뒤늦은 여파",when:{hpBelow:.5},do:{give:{st:"str",n:1}}},
    foe:[{dice:[OD("참격",2,5)],fx:[OF("hit","bleed",2)]},{dice:[OD("참격",2,4),OD("관통",2,4)]},{dice:[OD("방어",3,6),OD("참격",2,5)],fx:[OF("lose","str",1,1)]}], big:{dice:[OD("참격",6,10),OD("관통",3,6)],fx:[OF("hit","bleed",2)]},
    pages:[{dice:[OD("참격",3,5)],fx:[OF("hit","bleed",2)]},{dice:[OD("참격",5,8)],fx:[OF("hit","bleed",2)]},{dice:[OD("참격",3,5),OD("관통",3,4)],power:{when:"foeBleed",add:1}}],
    gifts:[["hit","bleed","foe"],["hurt","prot"],["correct","heal"]],
    imprint:{good:[{on:"win",do:"heal",k:[4,6]}],stain:[{on:"win",do:"heal",k:[8,10]}],bad:[{on:"lose",do:"hurt",k:[3,2]}]} },
  list:{ gm:{name:"끝나지 않은 목록",when:{pals:1},do:{dice:1}},
    foe:[{dice:[OD("관통",2,4),OD("관통",2,4)]},{dice:[OD("타격",3,6)],fx:[OF("hit","frag",1)]},{dice:[OD("방어",3,5),OD("참격",2,5)],fx:[OF("win","haste",1,1)]}], big:{dice:[OD("관통",6,10),OD("타격",3,6)],fx:[OF("hit","frag",1)]},
    pages:[{dice:[OD("관통",3,6)],fx:[OF("win","haste",1,1)]},{dice:[OD("관통",2,4),OD("관통",2,4)],fx:[OF("hit","frag",1)]},{dice:[OD("타격",3,5),OD("참격",3,4)],fx:[{on:"win",draw:1}]}],
    gifts:[["kill","light"],["combo","calm"],["win","draw"]],
    imprint:{good:[{on:"hit",do:"frag",k:[2,3],to:"foe"}],stain:[{on:"hit",do:"frag",k:[3,4],to:"foe"}],bad:[{on:"hurt",do:"jolt",k:[3,2]}]} }
};
/* 틀 2(kit:2): 개념 모양마다 새 부품(effects.js 2026-12-25)을 하나씩 쓴다. 적은 배우기 쉽게 책장 하나·기믹만, 사서는 빛2 두 장이 서로 이어진다 */
const OWN_KIT2={
  stages:{ pages:[{dice:[OD("관통",3,5)],fx:[OF("hit","bind",1)]},{dice:[OD("참격",2,4),{...OD("관통",2,4),rise:1}]},{dice:[OD("참격",3,4),{...OD("관통",2,5),carry:true}],fx:[OF("win","haste",1,1)]}], gm:{name:"다음 단계",when:{late:3},do:{dice:1}} },
  exception:{ foe:[{dice:[OD("방어",3,5),OD("타격",2,5)],fx:[OF("win","barrier",2,1)]},{dice:[OD("타격",3,6)],fx:[OF("hit","feeble",1)]},{dice:[OD("회피",3,5),OD("관통",2,5)]}], gm:{name:"놓친 예외",when:{ignored:true},do:{give:{st:"barrier",n:3}}},
    pages:[{dice:[OD("방어",3,7)],fx:[OF("win","barrier",2,1)]},{dice:[OD("방어",2,4),OD("타격",3,4)],fx:[OF("win","barrier",2,1)]},{dice:[OD("회피",3,5),OD("관통",3,5)],power:{when:"barrier",add:1}}] },
  pair:{ foe:[{dice:[OD("참격",2,4),OD("타격",2,4)],fx:[OF("hit","mark",1)]},{dice:[OD("회피",3,5),OD("관통",2,5)]},{dice:[OD("참격",3,6)],fx:[OF("win","frag",1)]}],
    pages:[{dice:[OD("회피",3,6)],fx:[{on:"win",draw:1}]},{dice:[OD("관통",5,7)],fx:[OF("hit","mark",2)]},{dice:[OD("참격",3,5),OD("타격",3,4)],fx:[{on:"win",shift:true}]}] },
  build:{ pages:[{dice:[OD("타격",3,5)],fx:[OF("hit","focus",1,1)]},{dice:[OD("타격",4,8)],fx:[OF("win","focus",2,1)]},{dice:[OD("타격",2,5),OD("방어",2,5)],fx:[OF("use","focus",1,1)]}] },
  cause:{ foe:[{dice:[OD("참격",2,5)],fx:[OF("hit","burn",1)]},{dice:[OD("참격",2,4),OD("관통",2,4)]},{dice:[OD("방어",3,6),OD("참격",2,5)],fx:[OF("lose","str",1,1)]}], big:{dice:[OD("참격",6,10),OD("관통",3,6)],fx:[OF("hit","burn",2)]},
    pages:[{dice:[OD("참격",3,5)],fx:[OF("hit","burn",1)]},{dice:[OD("참격",5,7)],fx:[OF("hit","burn",2)]},{dice:[OD("참격",3,4),OD("관통",2,3)],fx:[{on:"hit",detonate:"burn",k:2}]}] },
  list:{ pages:[{dice:[OD("관통",3,5)],fx:[OF("hit","burn",1)]},{dice:[OD("관통",2,4),OD("관통",2,4)],fx:[OF("hit","burn",1)]},{dice:[OD("타격",3,4),OD("참격",3,4)],fx:[{on:"win",spread:"burn"}]}], gm:{name:"끝나지 않은 목록",when:{spreadOut:true},do:{dice:1}} }
};
const OWN_LEAD=["mushroom_king","yeti","orc_brute","alien_big","mech","robot_large","puppet_mage","skeleton_mage","dragon","blob_wizard"], OWN_MOB=["slime_green","slime_pink","frog","crab","bee","ghost","bat","cat","fox","imp","pebble_flyer","jelly_flyer","robot_flyer","puppet_rogue","mushroom_imp"];
/* 겉모습 틀 2(kit:2, 2026-12-25): 적 모델이 늘고, 장서복은 개념 모양마다 자기 옷(Chibi.glb Outfit_*·Hat_*) */
const OWN_LEAD2=[...OWN_LEAD,"grandclock","watcher","mirror","jackbox","gramophone","vending","scales","candelabra","safe","gavel","chessking","owl","neuron","glassknight","lantern","angler","loco"], OWN_MOB2=[...OWN_MOB,"inkpot","hourglass","dictionary","typewriter","umbrella","bookmoth","crane","signpost","dicebeast"];
const OWN_COAT={stages:{outfit:"Surveyor",hat:"Hard"},exception:{outfit:"Detective",hat:"Deer"},pair:{outfit:"Harlequin",hat:"Jester"},build:{outfit:"Mason",hat:"Hard"},cause:{outfit:"Apothecary",hat:"Goggle"},list:{outfit:"Courier",hat:"Post"}};
const OWN_ATK={stages:["관통","참격"],exception:["타격","관통"],pair:["참격","타격"],build:["타격","참격"],cause:["참격","관통"],list:["관통","타격"]};
const OWN_KEYS=[["light","접대 시작 빛 +1.",{hand:"wand",top:"Mage",cloth:"#3f7f96",body:"#25424c",hide:["hat","cape"],props:[{name:"orb",bone:"hand.l",scale:0.3}]},1],["emotion","감정 단계 1로 시작.",{hat:"Cap",hand:"book",top:"Rogue",cloth:"#8a5aa0",body:"#3f2c4c",hide:["cape"],props:[{name:"bookpile",bone:"back",scale:0.4,pos:[0.28,0.42,-0.22]}]},2],["recover","매 턴 빛 회복 +1.",{hat:"Watch",hand:"book",top:"Rogue",cloth:"#4a7a4e",body:"#24382a",hide:["cape"],props:[{name:"scroll",bone:"back",scale:0.42,pos:[0.28,0.42,-0.22]}]},21]];
function ownQ(q,id,hard){
  const o={id,type:q.type,...(hard?{hard:true}:{}),prompt:q.q,why:q.why};
  if(q.type==="mc"){ const L=[q.right,...q.wrong].map((t,i)=>[ownHash(id+i+t),t]).sort((a,b)=>a[0]<b[0]?-1:1).map(x=>x[1]); return {...o,options:L,correctIndex:L.indexOf(q.right)}; }
  if(q.type==="ox") return {...o,options:["O","X"],correctIndex:q.answer?0:1};
  return {...o,answer:q.answer,accept:q.accept.slice(),term:"용어"}; }
/* e = {id, subject, floorId, g} */
function ownBuild(e){
  const {id,subject,floorId,g}=e, k2=e.kit===2, LEAD=k2?OWN_LEAD2:OWN_LEAD, MOB=k2?OWN_MOB2:OWN_MOB, topics=g.topics.slice().sort((a,b)=>b.questions.length-a.questions.length), shape=g.shape==="list"&&topics.length<2?"stages":g.shape, K=k2?{...OWN_KIT[shape],...OWN_KIT2[shape]}:OWN_KIT[shape], at=k=>id+"/"+k;
  const questions=[], mine=topics.map(()=>[]), keys=g.cases.map((q,k)=>{ mine[k&&topics.length>1?1:0].push("k"+k); return ownQ(q,`${id}-k${k}`,true); });
  topics.forEach((t,i)=>t.questions.forEach((q,j)=>{ mine[i].splice(j,0,"q"+questions.length); questions.push(ownQ(q,`${id}-q${questions.length}`)); }));
  const mob=ownNum(at("mob")), models=topics.map((t,i)=>i?MOB[(mob+i*4)%MOB.length]:ownPick(LEAD,at("lead"))), key=ownPick(OWN_KEYS,at("key")), s0=ownNum(at("slot")), slots=["머리","눈","얼굴","목","가슴","손","등","발"];
  const page=(p,i)=>{ const q={id:`${id}-p${i}`,name:g.cards[i].name,cost:i?2:1,emotion:i,dice:p.dice.map(d=>({...d})),...(p.fx?{fx:p.fx.map(f=>({...f}))}:{}),...(p.power?{power:{...p.power}}:{}),rarity:i===2?"SR":"R",floorId,subject,sourceGuest:id,flavor:g.cards[i].flavor}; q.text=ownFxText(q); return q; };
  const many=topics.length>2;   /* 적이 셋이면 때리는 손도 셋이라 공격 주사위 최댓값 −1 (sim:own TOPICS=3) */
  const foe=(p,name)=>{ const q={name,...JSON.parse(JSON.stringify(p))}; if(many) for(const d of q.dice) if(!["방어","회피"].includes(d.type)) d.max--; if(q.fx) q.text=ownFxText(q); return q; };
  return { guest:{id,floorId,concept:g.concept,subject,weakness:g.level,archetype:ownPick(["knight","scholar","beast","puppet","fixer","mage"],at("arch")),palette:ownPick(["amber","steel","violet","rust","verdant","bone","crimson","teal"],at("pal")),accessory:ownPick(["lantern","chain","hourglass","quill","mirror","watch","banner","gear","cage","orb"],at("acc")),
      book:1+ownNum(at("book"))%35,sourceNote:"내 노트",explanation:g.summary,questions,gimmick:{rules:[{id:"own-"+shape,...JSON.parse(JSON.stringify(K.gm))}]},
      enemies:topics.map((t,i)=>({key:`${id}-e${i}`,name:t.enemy,topic:t.name,...(i?{}:{leader:true}),model:models[i],q:mine[i].map(x=>`${id}-${x}`)}))},
    keyQuestions:keys, concepts:topics.map((t,i)=>({id:`${id}-c${i}`,name:t.name,q:mine[i]})),
    combat:{names:g.attacks.slice(),bigName:g.bigAttack,atk:OWN_ATK[shape][0],alt:OWN_ATK[shape][1],pages:K.foe.map((p,i)=>foe(p,g.attacks[i])),big:foe(K.big,g.bigAttack)},
    bodies:Object.fromEntries(topics.map((t,i)=>[`${id}-e${i}`,"puppet"])),
    gifts:K.gifts.map(([on,doIt,to],i)=>({id:`${id}-g${i}`,guestId:id,name:g.gifts[i].name,slot:slots[(s0+i*3)%8],art:"page",text:g.gifts[i].text,eff:{on,...(on==="combo"?{n:3}:{}),do:doIt,k:1,...(to?{to}:{})}})),
    imprint:{name:g.imprint,...JSON.parse(JSON.stringify(K.imprint))},
    pages:K.pages.map(page),
    keyPages:[{id:`${id}-coat`,name:g.coat,text:`${subject}의 노트를 두른 옷. ${key[1]}`,perk:key[0],stats:{hp:65,st:26,speed:[2,5]},coat:key[3],look:{...JSON.parse(JSON.stringify(key[2])),...(k2?OWN_COAT[shape]:{})}}],
    pool:[{k:"page",id:`${id}-p0`,w:10},{k:"page",id:`${id}-p1`,w:10},{k:"page",id:`${id}-p2`,w:6},{k:"key",id:`${id}-coat`,w:4}] }; }
const ownFloor=(subject,floorId)=>({id:floorId,name:`${subject}의 층`,subject,motto:"내 노트에서 걸어 나온 손님들.",stage:{kind:ownPick(["archive","clock","observatory","workshop","scriptorium","greenhouse"],floorId+"/kind"),accent:ownPick(["#d9a35a","#7fc8e8","#a99be0","#c4705a","#5fc4d0","#8fc48a"],floorId+"/accent"),props:[["quill","bookpile"],["globe","candles"],["orb","scroll"],["hourglass","bookpile"]][ownNum(floorId+"/props")%4]}});
