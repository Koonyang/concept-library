/* 3D 무대(js/stage) ②: 타격 이펙트·전투 동작·전용 책장 모션·최후의 일격·층 세트·전설 장치·감정 빛·아공간. 나머지는 stage.test.mjs */
import { b, p, ok, goStage, SLOW, HOST, finish } from "./lib/stage-page.mjs";
/* ---------- 종류별 타격 이펙트(2026-11-25): 참격=베기, 관통=찌르기, 타격=치기, 방어=막기, 회피=흘리기 ---------- */
await goStage();
const tf=await p.evaluate(async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally").id, e=U.find(u=>u.side==="enemy").id;
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
  const hit=(t,w)=>({aDie:{type:t},winner:"a",dmg:{unit:e,hp:1,stagger:1}});
  await S.play({kind:"one",a:{unit:a},target:e,steps:[hit("참격"),hit("관통"),hit("타격")]},{fast:true});
  const one=S.debug.typeFx.slice(), from=S.debug.typeFxFrom;
  const FX=await import("/js/stage/fx.js"); await FX.loadHitFx();   /* Blender 모델(hit-fx.glb)로 다시: 공격은 사서에서 시작 */
  S.debug.typeFxFrom=null; await S.play({kind:"one",a:{unit:a},target:e,steps:[hit("관통")]},{fast:true}); const from2=S.debug.typeFxFrom, model=FX.hitFxReady(), n1=S.debug.typeFx.length;
  await S.play({kind:"clash",a:{unit:a},b:{unit:e},target:e,steps:[{aDie:{type:"참격"},bDie:{type:"방어"},winner:"b",bResult:"block"},{aDie:{type:"타격"},bDie:{type:"회피"},winner:"b",bResult:"evade"},{aDie:{type:"관통"},bDie:{type:"관통"},winner:"tie",aResult:"draw",bResult:"draw"}]},{fast:true});
  const two=S.debug.typeFx.slice(n1);
  const t0=performance.now(); while(S.debug.typeFxLive>0&&performance.now()-t0<6000) await new Promise(r=>setTimeout(r,50));   /* 느린 swiftshader 는 프레임이 띄엄띄엄 → 시간 상한만 */
  return {one,two,live:S.debug.typeFxLive,from,from2,a,model}; });
ok(JSON.stringify(tf.one)==='["참격","관통","타격"]',"맞을 때 공격 종류별 이펙트",tf);
ok(JSON.stringify(tf.two)==='["방어","회피"]',"막기·흘리기 이펙트, 비김엔 없음",tf);
ok(tf.live===0,"이펙트가 끝나면 남지 않음",tf.live);
ok(tf.from===tf.a&&tf.from2===tf.a&&tf.model,"공격 이펙트는 공격자(사서) 기준으로 시작(2026-12-18)",tf);
/* ---------- 타격감(2026-12-23): 이펙트가 먼저 출발해 닿는 순간 맞음, 피해만큼 밀려남, 사이가 벌어져도 화면 안, 건너뛰면 끝자리로 ---------- */
await goStage();
const im=await p.evaluate(async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally").id, e=U.find(u=>u.side==="enemy"), o={};
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria); await new Promise(r=>setTimeout(r,500));
  const E=S.figure(e.id), x=()=>E.obj.position.x, ev=(...L)=>({kind:"one",a:{unit:a},target:e.id,win:"ally",steps:L.map(k=>({aDie:{type:"참격"},winner:"a",dmg:{unit:e.id,hp:Math.ceil(e.maxHp*k),stagger:1}}))});
  const settle=()=>new Promise(r=>setTimeout(r,900)); let x0=x();
  await S.play(ev(0.02)); await settle(); o.light=x()-x0; 
  x0=x(); await S.play(ev(0.3)); await settle(); o.heavy=x()-x0; o.kick=S.debug.kick;
  for(let i=0;i<4;i++) await S.play(ev(0.3,0.3,0.3),{fast:true}); await settle(); o.far=x();
  await S.sceneEnd({fast:true}); o.back=x();
  const pr=S.play(ev(0.3)); let hit=false; for(let i=0;i<800&&!hit;i++){ await new Promise(r=>setTimeout(r,10)); hit=S.debug.hitClock.at(-1).hit&&S.debug.knock.n>=15; } S.finishNow(); await pr; const x1=x(); await settle(); o.skip=Math.abs(x()-x1); o.n=S.debug.knock.n; o.order=S.debug.hitClock.every(c=>c.fx<=c.hit); o.lead=(await import("/js/stage/fx.js")).HIT_LEAD; return o; });
ok(im.order&&im.lead.참격>=60&&im.lead.관통>=60&&im.lead.타격>0,"공격 이펙트가 맞는 순간보다 먼저 출발(정확한 간격은 shot.mjs hit: 의 가짜 시계로 봄)",im);
ok(im.light>0.05&&im.heavy>im.light*2,"피해가 클수록 멀리 밀려남",im);
ok(im.kick>0.1,"맞은 방향으로 화면 반동",im.kick);
ok(im.far<=im.back+0.65,"계속 맞아도 제자리에서 너무 멀어지지 않음",im);
ok(im.skip<0.001,"건너뛰면 밀려남도 바로 끝",im);
/* ---------- 사서 기본 전투 몸동작(2026-12-04): 참격·관통·타격·막기·회피가 각각 다름 ---------- */
await goStage();
const lm=await p.evaluate(async()=>{ const o={}; try{
  const M=await import("/js/stage/moves.js"), C=await import("/js/stage/characters.js"), L=await import("/js/stage/looks.js"); await C.loadCharacters();
  const look=L.lookOf({side:"ally",libId:"kyu"},null,null), F=C.makeFigure(look); o.body=!!F.body;
  /* 가짜 tween: 각 구간을 k=0..1 열 번에 나눠 바로 부름 → 구간마다 최대 몸 변화 */
  const sig=async(kind,result)=>{ const pk={z:0,y:0,x:0,ry:0}; const tw=async(ms,fn)=>{ for(let i=0;i<=10;i++){ fn(i/10); const b=F.body; pk.z=Math.abs(b.position.z)>Math.abs(pk.z)?b.position.z:pk.z; pk.y=Math.max(pk.y,b.position.y); pk.x=Math.max(pk.x,Math.abs(b.position.x)); pk.ry=Math.max(pk.ry,Math.abs(b.rotation.y)); } };
    await M.libMove(F,kind,{tween:tw,lead:300,speed:1,clip:M.LIB_CLIP[kind],result,side:1}); const b=F.body;
    pk.rest=b.position.length()+Math.abs(b.rotation.x)+Math.abs(b.rotation.y)+Math.abs(b.rotation.z)+Math.abs(b.scale.y-1); for(const k in pk) pk[k]=+pk[k].toFixed(2); return pk; };
  o.s={참격:await sig("참격"),관통:await sig("관통"),타격:await sig("타격"),방어:await sig("방어","block"),회피:await sig("회피","evade"),회피miss:await sig("회피","lose")};
  o.clips=Object.values(M.LIB_CLIP).filter(n=>!C.clipNames||C.clipNames().includes(n));
  }catch(e){ o.err=String(e&&e.stack||e); } return o; });
{ const s=lm.s||{};
  ok(!lm.err&&lm.body,"사서 꼬마에 몸동작용 body",lm);
  ok(s.참격&&s.참격.ry>=0.9&&s.관통.z>=0.4&&s.타격.y>=0.3&&s.방어.z<=-0.15&&s.회피.x>=0.4,"종류마다 다른 몸동작(참격 비틀기·관통 돌진·타격 뛰어 찍기·막기 밀림·회피 옆걸음)",s);
  ok(s.참격.ry>s.관통.ry&&s.관통.z>s.참격.z&&s.타격.y>s.관통.y&&s.회피.x>s.방어.x,"동작끼리 서로 안 겹침",s);
  ok(s.회피miss&&s.회피miss.x<0.1,"못 피하면 옆걸음 없음",s.회피miss);
  ok(Object.values(s).every(v=>v.rest===0),"끝나면 몸이 제자리",s); }
/* 실제 교환: 사서 주사위 종류마다 libMove, 끝나면 몸 제자리 */
const lm2=await p.evaluate(async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally").id, e=U.find(u=>u.side==="enemy").id;
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
  await S.play({kind:"clash",a:{unit:a},b:{unit:e},target:e,steps:[{aDie:{type:"참격"},bDie:{type:"참격"},winner:"a",dmg:{unit:e,hp:1,stagger:1}},{aDie:{type:"관통"},bDie:{type:"관통"},winner:"a",dmg:{unit:e,hp:1,stagger:1}},{aDie:{type:"타격"},bDie:{type:"방어"},winner:"b",bResult:"block"},{aDie:{type:"방어"},bDie:{type:"참격"},winner:"a",aResult:"block"},{aDie:{type:"회피"},bDie:{type:"참격"},winner:"a",aResult:"evade"}]},{fast:true});
  const b=S.figure(a).body; return {kinds:S.debug.libMoves||[],rest:+(b.position.length()+Math.abs(b.rotation.y)).toFixed(3),enemyBody:!!S.figure(e).body}; });
ok(JSON.stringify(lm2.kinds)==='["참격","관통","타격","방어","회피"]'&&!lm2.enemyBody,"교환에서 사서만 단계마다 종류별 동작",lm2);
ok(lm2.rest===0,"교환이 끝나면 사서 몸 제자리",lm2);
/* ---------- 사서 전투 동작 다양화(2026-12-23): 종류마다 여러 동작, 이어서 같은 동작 없음, 닿는 순간 맞춤, 마무리는 큰 동작, 지면 튕김 ---------- */
await goStage();
const mvs=await p.evaluate(async()=>{ const o={bad:[]}; try{
  const M=await import("/js/stage/moves.js"), C=await import("/js/stage/characters.js"), L=await import("/js/stage/looks.js"); await C.loadCharacters();
  const F=C.makeFigure(L.lookOf({side:"ally",libId:"kyu"},null,null)), b=F.body, rest=()=>b.position.length()+Math.abs(b.rotation.x)+Math.abs(b.rotation.y)+Math.abs(b.rotation.z)+Math.abs(b.scale.y-1);
  o.n=Object.fromEntries(Object.entries(M.LIB_MOVES).map(([k,l])=>[k,l.length])); o.sync=[]; const act0=F.act;
  for(const [key,list] of Object.entries(M.LIB_MOVES)){ const kind=key.replace("_magic",""), result=kind==="방어"?"block":kind==="회피"?"evade":"win", sigs=new Set();
    for(const m of list){ const names=m.clip?[m.clip]:[m.clipL,m.clipR]; if(!names.every(n=>F.clipLen(n)>m.at)) o.bad.push(["clip",m.id]);
      for(const [lead,speed] of [[250,1],[480,1],[130,2.2]]) for(const res of [result,"lose","draw"]){ let T=0, begin=null, peak=[0,0,0]; F.act=(n,x)=>{ begin={t:T,...x}; };
        await M.libMove(F,kind,{move:m,lead,speed,result:res,side:1,tween:async(ms,fn)=>{ const t0=T; for(let i=1;i<=20;i++){ T=t0+ms*i/20; fn(i/20); const c=b.position.clone().set(0,0.62,0).applyEuler(b.rotation).add(b.position); [c.x,c.y-0.62,c.z].forEach((v,j)=>   /* 몸 가운데 기준(공중제비는 발이 위로 감) */
          { if(Math.abs(v)>Math.abs(peak[j])) peak[j]=v; }); } }});
        if(rest()>1e-6) o.bad.push(["rest",m.id,res]); if(peak.some(v=>Math.abs(v)>0.9)) o.bad.push(["far",m.id,peak]);
        if(res===result){ if(speed===1&&lead===480) sigs.add([m.clip||m.clipL,...m.wind,...m.hit].join()); const hitAt=begin?(begin.at||0)+(lead-begin.t)/1000*begin.speed:null; if(!begin||Math.abs(hitAt-m.at)>0.06) o.sync.push([m.id,lead,hitAt,m.at]); }
        else if(res==="lose"&&/참격|관통|타격/.test(kind)&&peak[2]>0.45) o.bad.push(["recoil",m.id,peak]); } }
    if(sigs.size!==list.length) o.bad.push(["same",key]); }
  F.act=act0;
  /* 고르기 */
  let seed=7; const rng=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const seq=(kind,q,n=60)=>{ const G={}; return Array.from({length:n},()=>M.pickMove(G,kind,{rng,...q}).id); };
  o.repeat=[]; o.cover={}; for(const [k,hand] of [["참격","slash"],["관통","pierce"],["관통","magic"],["타격","blunt"],["방어","slash"],["회피","slash"]]){ const q=seq(k,{hand,libId:"kyu"}); q.forEach((x,i)=>{ if(i&&x===q[i-1]) o.repeat.push([k,x]); }); o.cover[k+hand]=new Set(q).size; }
  o.big=seq("타격",{hand:"slash",big:true},8).every(id=>M.LIB_MOVES.타격.find(m=>m.id===id).big); o.noBig=seq("타격",{hand:"slash"}).every(id=>!M.LIB_MOVES.타격.find(m=>m.id===id).big);
  o.magic=seq("관통",{hand:"magic"}).every(id=>id.startsWith("cast")); o.hands=!seq("참격",{hand:"magic"}).includes("slash-wide");
  o.fav=new Set(["kyu","lib2","lib3","lib4","lib5"].map(id=>["참격","타격","관통","방어","회피"].map(k=>seq(k,{hand:"slash",libId:id},1)[0]).join())).size;
  }catch(e){ o.err=String(e&&e.stack||e); } return o; });
ok(!mvs.err&&mvs.n&&mvs.n.참격>=7&&mvs.n.관통>=6&&mvs.n.관통_magic>=6&&mvs.n.타격>=7&&mvs.n.방어>=4&&mvs.n.회피>=5,"종류마다 동작 여러 개",mvs.err||mvs.n);
ok(mvs.bad&&!mvs.bad.length,"모든 동작: 클립 있음·서로 다름·끝나면 제자리·너무 멀리 안 감·지면 덜 나아감",mvs.bad);
ok(mvs.sync&&!mvs.sync.length,"클립의 닿는 순간이 맞는 순간과 같음(±0.06초)",mvs.sync);
ok(mvs.repeat&&!mvs.repeat.length,"같은 동작이 이어지지 않음",mvs.repeat);
ok(mvs.cover&&mvs.cover.참격slash===7&&mvs.cover.관통pierce===6&&mvs.cover.관통magic===6&&mvs.cover.타격blunt===7&&mvs.cover.방어slash===6&&mvs.cover.회피slash===7,"보통 동작이 골고루 다 나옴",mvs.cover);
ok(mvs.big&&mvs.noBig&&mvs.magic&&mvs.hands,"마무리는 큰 동작만·보통은 큰 동작 없음·마법 손은 쏘기·무기 갈래 지킴",mvs);
ok(mvs.fav>=4,"사서마다 먼저 꺼내는 동작이 다름",mvs.fav);
/* 연타(2026-12-24): 공격이 이어진 책장은 두 동작이 한 벌 */
const cb=await p.evaluate(async()=>{ const o={bad:[],sync:[]}; try{
  const M=await import("/js/stage/moves.js"), C=await import("/js/stage/characters.js"), L=await import("/js/stage/looks.js"); await C.loadCharacters();
  const F=C.makeFigure(L.lookOf({side:"ally",libId:"kyu"},null,null)), b=F.body, act0=F.act, K=["참격","관통","타격"], ids=Object.values(M.COMBOS).flat().map(c=>c.id);
  o.missing=[]; for(const x of K) for(const y of K) for(const hand of ["slash","magic"]){ const m=k=>k==="관통"&&hand==="magic"?"관통_magic":k; if((M.COMBOS[m(x)+">"+m(y)]||[]).length<2) o.missing.push(m(x)+">"+m(y)); }
  if(new Set(ids).size!==ids.length||Object.values(M.LIB_MOVES).flat().some(m=>ids.includes(m.id))) o.bad.push(["id"]);
  for(const [key,list] of Object.entries(M.COMBOS)){ const [k1,k2]=key.split(">"), kind=k2.replace("_magic","");
    for(const c of list){ const first=M.LIB_MOVES[k1].find(m=>m.id===c.first); if(!first||first.big||first.hands||first.clip===c.clip||!(F.clipLen(c.clip)>c.at)){ o.bad.push(["first",c.id]); continue; }
      for(const [lead,speed] of [[480,1],[280,1],[125,2.2]]) for(const res of ["win","lose"]){ let T=0, begin=null, far=0, jump=0, prev=null; F.act=(n,x)=>{ begin={t:T,n,...x}; }; F._libPose=first.hit;
        await M.libMove(F,kind,{move:c,lead,speed,result:res,side:1,tween:async(ms,fn)=>{ const t0=T; for(let i=1;i<=40;i++){ T=t0+ms*i/40; fn(i/40); if(!prev) jump=b.position.distanceTo({x:first.hit[2],y:first.hit[1],z:first.hit[0]}); prev=1; const v=b.position.clone().set(0,0.62,0).applyEuler(b.rotation).add(b.position); far=Math.max(far,Math.abs(v.x),Math.abs(v.y-0.62),Math.abs(v.z)); } }});
        if(b.position.length()+Math.abs(b.rotation.x)+Math.abs(b.rotation.y)+Math.abs(b.rotation.z)+Math.abs(b.scale.y-1)>1e-6) o.bad.push(["rest",c.id,res]); if(far>0.9) o.bad.push(["far",c.id,far]); if(jump>0.12) o.bad.push(["jump",c.id,jump]);
        const at=begin&&(begin.at||0)+(lead-begin.t)/1000*begin.speed; if(!begin||begin.n!==c.clip||Math.abs(at-c.at)>0.06) o.sync.push([c.id,lead,at,c.at]); } } }
  F.act=act0; const G={}, q=Array.from({length:12},()=>M.pickCombo(G,"참격","타격",{hand:"slash"}).next.id); o.kinds=new Set(q).size; o.repeat=q.some((x,i)=>i&&x===q[i-1]); o.guard=M.pickCombo(G,"참격","방어",{hand:"slash"});
  Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally").id, e=U.find(u=>u.side==="enemy").id, S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U,Game.data.GUEST_BY.beccaria);
  const win=t=>({aDie:{type:t},bDie:{type:"참격"},winner:"a",aResult:"win",bResult:"lose",dmg:{unit:e,hp:1,stagger:1}}), lost=t=>({...win(t),winner:"b",aResult:"lose",bResult:"win",dmg:{unit:a,hp:1,stagger:1}});
  const run=async steps=>{ const n=(S.debug.libMoveIds||[]).length; await S.play({kind:"clash",a:{unit:a},b:{unit:e},target:e,steps},{fast:true}); return S.debug.libMoveIds.slice(n); }, all=Object.values(M.COMBOS).flat(), is=x=>x.startsWith("combo-");
  const two=await run([win("참격"),win("타격")]); o.pair=all.some(c=>c.first===two[0]&&c.id===two[1]); o.three=(await run([win("참격"),win("관통"),win("타격")])).map(is); o.broken=(await run([lost("참격"),win("타격")])).map(is); o.mixed=(await run([win("참격"),win("방어"),win("타격")])).map(is);
  }catch(e){ o.err=String(e&&e.stack||e); } return o; });
ok(!cb.err&&!cb.missing.length&&!cb.bad.length,"연타: 모든 조합에 2벌 이상, 첫 동작에서 튀지 않고 이어짐·끝나면 제자리",cb);
ok(!cb.err&&!cb.sync.length,"연타: 이어지는 클립도 맞는 순간에 닿음",cb.sync);
ok(cb.kinds===3&&!cb.repeat&&cb.guard===null,"연타: 번갈아 나옴, 수비 주사위와는 안 묶임",cb);
ok(cb.pair&&JSON.stringify([cb.three,cb.broken,cb.mixed])==="[[false,true,true],[false,false],[false,false,false]]","교환: 공격이 이어지면 한 벌, 셋이면 끝까지, 앞에서 지거나 수비가 끼면 끊김",cb);
const mvr=await p.evaluate(async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally").id, e=U.find(u=>u.side==="enemy").id, o={};
  const M=await import("/js/stage/moves.js"), S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
  const hit=t=>({aDie:{type:t},bDie:{type:"참격"},winner:"a",aResult:"win",bResult:"lose",dmg:{unit:e,hp:1,stagger:1}}), lost={aDie:{type:"참격"},bDie:{type:"참격"},winner:"b",aResult:"lose",bResult:"win",dmg:{unit:a,hp:1,stagger:1}}, big=id=>[...Object.values(M.LIB_MOVES),...Object.values(M.COMBOS)].flat().find(m=>m.id===id).big===true;
  const run=async(steps,x={},opt={fast:true})=>{ const n=(S.debug.libMoveIds||[]).length; await S.play({kind:"clash",a:{unit:a},b:{unit:e},target:e,steps,...x},opt); return S.debug.libMoveIds.slice(n).map(big); };
  o.two=await run([hit("참격"),hit("참격")]); o.one=await run([hit("타격")]); o.lost=await run([hit("참격"),lost]); o.kill=await run([hit("타격")],{result:{dead:[e]}});
  const b=S.figure(a).body, z=()=>+(b.position.length()+Math.abs(b.rotation.x)+Math.abs(b.rotation.y)+Math.abs(b.scale.y-1)).toFixed(3); o.rest=z();
  const e2=U.filter(u=>u.side==="enemy")[1].id, pr=S.play({kind:"clash",a:{unit:a},b:{unit:e2},target:e2,steps:[{...hit("타격"),dmg:{unit:e2,hp:1,stagger:1}},{...hit("참격"),dmg:{unit:e2,hp:1,stagger:1}}]},{}); const t0=performance.now(); let moved=0; while(performance.now()-t0<3000){ await new Promise(r=>setTimeout(r,15)); moved=Math.max(moved,z()); if(moved>0.2) break; }
  o.moved=moved>0.2; S.finishNow(); await pr; await new Promise(r=>setTimeout(r,60)); o.skip=z(); return o; });
ok(JSON.stringify([mvr.two,mvr.one,mvr.lost,mvr.kill])==="[[false,true],[false],[false,true],[true]]","큰 동작: 연타의 끝(져도 이어서 휘두르다 튕김)·쓰러뜨릴 때만",mvr);
ok(mvr.rest===0&&mvr.moved&&mvr.skip===0,"교환 뒤·건너뛰기 뒤 사서 몸 제자리",mvr);
/* ---------- 전용 책장 모션(2026-12-03): 등 뒤의 거울 = 뒤돌아 웅크려 등의 거울로 막기, 끝나면 원래 방향 ---------- */
await goStage();
const mv=await p.evaluate(async()=>{ const s=__studyGame.save; s.pageCounts=Object.assign(s.pageCounts||{},Object.fromEntries(__studyGame.data.COMBAT_PAGES.filter(x=>!x.starter&&!x.exclusiveKey&&x.rarity==="R").slice(0,4).map(x=>[x.id,2])));   /* 장서복 10벌 = 책장도 더 가짐(사서 셋 덱 6장 이상) */ s.unlockedKeyIds=Game.data.KEY_PAGES.map(k=>k.id); __studyGame.libs.sync(s); __studyGame.libs.equipKey(s,"kyu","deception-coat");
  Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally"&&u.libId==="kyu").id, e=U.find(u=>u.side==="enemy").id;
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U,Game.data.GUEST_BY.beccaria);
  const F=S.figure(a), wait=ms=>new Promise(r=>setTimeout(r,ms)), wrap=x=>Math.abs(Math.atan2(Math.sin(x),Math.cos(x)));
  const ev=card=>({kind:"clash",a:{unit:e,card:"x"},b:{unit:a,card},target:a,steps:[{aDie:{type:"참격"},bDie:{type:"방어"},winner:"b",bResult:"block"}]});
  const o={mirror:!!(F.parts&&F.parts.mirror)};
  /* 보통 속도: 도중에 거의 반 바퀴, 끝나면 시작 방향 */
  let ry0=null, maxTurn=0; const off=S.onFrame?null:null;
  const pr=S.play(ev("mirror-turn"),{}); const t0=performance.now();
  while(performance.now()-t0<4000){ await wait(20); if(S.debug.special&&S.debug.special.live&&ry0===null) ry0=S.debug.special.ry0; if(ry0!==null) maxTurn=Math.max(maxTurn,wrap(F.obj.rotation.y-ry0)); if(S.debug.special&&!S.debug.special.live&&ry0!==null) break; }
  await pr; o.normal={maxTurn:+maxTurn.toFixed(2), end:+wrap(F.obj.rotation.y-ry0).toFixed(3), sy:+(F.obj.scale.y/F.obj.scale.x).toFixed(3), n:S.debug.special&&S.debug.special.n, flash:S.debug.special&&S.debug.special.flash};
  /* 빨리 감기 */
  await S.play(ev("mirror-turn"),{fast:true}); o.fast={end:+wrap(F.obj.rotation.y-S.debug.special.ry0).toFixed(3), live:S.debug.special.live};
  /* 건너뛰기: 돌던 중에 finishNow */
  const p2=S.play(ev("mirror-turn"),{}); const t1=performance.now(); while(!(S.debug.special.live)&&performance.now()-t1<4000) await wait(10); await wait(60); S.finishNow(); await p2; await wait(50);
  o.skip={end:+wrap(F.obj.rotation.y-S.debug.special.ry0).toFixed(3), live:S.debug.special.live, sy:+(F.obj.scale.y/F.obj.scale.x).toFixed(3)};
  /* 일반 방어 책장은 그대로 Block_Hit */
  const n0=S.debug.special.n; const p3=S.play(ev("screening-gap"),{}); let cur=null; const t2=performance.now(); while(performance.now()-t2<4000){ await wait(20); if(F.current==="Block_Hit"){ cur="Block_Hit"; break; } } await p3; o.plain={cur, special:S.debug.special.n-n0};
  Game.battle.leave(); return o; });
ok(mv.mirror,"위계와 위력 장서복: 등에 거울(F.parts.mirror)",mv);
ok(mv.normal.maxTurn>2.6&&mv.normal.end<0.05&&Math.abs(mv.normal.sy-1)<0.01&&mv.normal.n>=1&&mv.normal.flash>=1,"등 뒤의 거울 막기: 거의 반 바퀴 돌았다가 원래 방향·크기로, 거울 번쩍",mv.normal);
ok(mv.fast.end<0.05&&mv.fast.live===false,"빨리 감기도 끝나면 원래 방향",mv.fast);
ok(mv.skip.end<0.05&&mv.skip.live===false&&Math.abs(mv.skip.sy-1)<0.01,"도중에 건너뛰어도 원래 방향·크기",mv.skip);
ok(mv.plain.cur==="Block_Hit"&&mv.plain.special===0,"일반 방어 책장은 Block_Hit 그대로",mv.plain);
/* ---------- 전용 책장 모션(2026-12-21): 신뢰 구간 = 한 바퀴 굴러 막고 한 번 더 튀어 오름, 끝나면 원래 방향·높이·크기 ---------- */
await goStage();
const iv=await p.evaluate(async()=>{ const s=__studyGame.save; s.unlockedKeyIds=Game.data.KEY_PAGES.map(k=>k.id); __studyGame.libs.sync(s); __studyGame.libs.equipKey(s,"kyu","sampling-coat");
  Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally"&&u.libId==="kyu").id, e=U.find(u=>u.side==="enemy").id;
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U,Game.data.GUEST_BY.beccaria);
  const F=S.figure(a), wait=ms=>new Promise(r=>setTimeout(r,ms)), wrap=x=>Math.abs(Math.atan2(Math.sin(x),Math.cos(x)));
  const ev=card=>({kind:"clash",a:{unit:e,card:"x"},b:{unit:a,card},target:a,steps:[{aDie:{type:"참격"},bDie:{type:"방어"},winner:"b",bResult:"block"}]});
  const y0=F.obj.position.y, o={}; let seen=0;
  const pr=S.play(ev("confidence-interval"),{}); const t0=performance.now();
  while(performance.now()-t0<4000){ await wait(20); if(S.debug.special.live&&S.debug.special.card==="confidence-interval") seen++; else if(seen) break; }
  await pr; o.normal={seen, end:+wrap(F.obj.rotation.y-S.debug.special.ry0).toFixed(3), dy:+(F.obj.position.y-y0).toFixed(3), sy:+(F.obj.scale.y/F.obj.scale.x).toFixed(3), flash:S.debug.special.flash};
  const p2=S.play(ev("confidence-interval"),{}); const t1=performance.now(); while(!S.debug.special.live&&performance.now()-t1<4000) await wait(10); await wait(80); S.finishNow(); await p2; await wait(50);
  o.skip={end:+wrap(F.obj.rotation.y-S.debug.special.ry0).toFixed(3), dy:+(F.obj.position.y-y0).toFixed(3), live:S.debug.special.live};
  Game.battle.leave(); return o; });
ok(iv.normal.seen>3/SLOW&&iv.normal.end<0.05&&Math.abs(iv.normal.dy)<0.01&&Math.abs(iv.normal.sy-1)<0.01&&iv.normal.flash>=1,"신뢰 구간 막기: 한 바퀴 돌고 번쩍, 끝나면 원래 방향·높이·크기",iv.normal);
ok(iv.skip.end<0.05&&Math.abs(iv.skip.dy)<0.01&&iv.skip.live===false,"신뢰 구간: 도중에 건너뛰어도 원래대로",iv.skip);
/* ---------- 전용 책장 모션(2026-12-24): 안개 속의 한 걸음 = 발밑을 비추고 디딘 뒤 출렁임이 잦아듦, 끝나면 원래 방향·높이·크기 ---------- */
await goStage();
const sf=await p.evaluate(async()=>{ const s=__studyGame.save; s.unlockedKeyIds=Game.data.KEY_PAGES.map(k=>k.id); __studyGame.libs.sync(s); __studyGame.libs.equipKey(s,"kyu","descent-coat");
  Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally"&&u.libId==="kyu").id, e=U.find(u=>u.side==="enemy").id;
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U,Game.data.GUEST_BY.beccaria);
  const F=S.figure(a), wait=ms=>new Promise(r=>setTimeout(r,ms)), wrap=x=>Math.abs(Math.atan2(Math.sin(x),Math.cos(x)));
  const ev=card=>({kind:"clash",a:{unit:e,card:"x"},b:{unit:a,card},target:a,steps:[{aDie:{type:"참격"},bDie:{type:"방어"},winner:"b",bResult:"block"}]});
  const y0=F.obj.position.y, o={}; let seen=0;
  const pr=S.play(ev("step-in-fog"),{}); const t0=performance.now();
  while(performance.now()-t0<4000){ await wait(20); if(S.debug.special.live&&S.debug.special.card==="step-in-fog") seen++; else if(seen) break; }
  await pr; o.normal={seen, end:+wrap(F.obj.rotation.y-S.debug.special.ry0).toFixed(3), dy:+(F.obj.position.y-y0).toFixed(3), sy:+(F.obj.scale.y/F.obj.scale.x).toFixed(3), flash:S.debug.special.flash};
  const p2=S.play(ev("step-in-fog"),{}); const t1=performance.now(); while(!S.debug.special.live&&performance.now()-t1<4000) await wait(10); await wait(80); S.finishNow(); await p2; await wait(50);
  o.skip={end:+wrap(F.obj.rotation.y-S.debug.special.ry0).toFixed(3), dy:+(F.obj.position.y-y0).toFixed(3), live:S.debug.special.live};
  Game.battle.leave(); return o; });
ok(sf.normal.seen>3/SLOW&&sf.normal.end<0.05&&Math.abs(sf.normal.dy)<0.01&&Math.abs(sf.normal.sy-1)<0.01&&sf.normal.flash>=1,"안개 속의 한 걸음 막기: 등불 번쩍, 끝나면 원래 방향·높이·크기",sf.normal);
ok(sf.skip.end<0.05&&Math.abs(sf.skip.dy)<0.01&&sf.skip.live===false,"안개 속의 한 걸음: 도중에 건너뛰어도 원래대로",sf.skip);
/* ---------- 전용 책장 모션(2026-12-31): 적어 가며 푸는 식 = 한 줄씩 낮아지며 막음, 끝나면 원래 방향·높이·크기 ---------- */
await goStage();
const ws=await p.evaluate(async()=>{ const s=__studyGame.save; s.unlockedKeyIds=Game.data.KEY_PAGES.map(k=>k.id); __studyGame.libs.sync(s); __studyGame.libs.equipKey(s,"kyu","order-coat");
  Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally"&&u.libId==="kyu").id, e=U.find(u=>u.side==="enemy").id;
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U,Game.data.GUEST_BY.beccaria);
  const F=S.figure(a), wait=ms=>new Promise(r=>setTimeout(r,ms)), wrap=x=>Math.abs(Math.atan2(Math.sin(x),Math.cos(x)));
  const ev=card=>({kind:"clash",a:{unit:e,card:"x"},b:{unit:a,card},target:a,steps:[{aDie:{type:"참격"},bDie:{type:"방어"},winner:"b",bResult:"block"}]});
  const y0=F.obj.position.y, o={}; let seen=0;
  const pr=S.play(ev("written-steps"),{}); const t0=performance.now();
  while(performance.now()-t0<4000){ await wait(20); if(S.debug.special.live&&S.debug.special.card==="written-steps") seen++; else if(seen) break; }
  await pr; o.normal={seen, end:+wrap(F.obj.rotation.y-S.debug.special.ry0).toFixed(3), dy:+(F.obj.position.y-y0).toFixed(3), sy:+(F.obj.scale.y/F.obj.scale.x).toFixed(3), flash:S.debug.special.flash};
  const p2=S.play(ev("written-steps"),{}); const t1=performance.now(); while(!S.debug.special.live&&performance.now()-t1<4000) await wait(10); await wait(80); S.finishNow(); await p2; await wait(50);
  o.skip={end:+wrap(F.obj.rotation.y-S.debug.special.ry0).toFixed(3), dy:+(F.obj.position.y-y0).toFixed(3), live:S.debug.special.live};
  Game.battle.leave(); return o; });
ok(ws.normal.seen>3/SLOW&&ws.normal.end<0.05&&Math.abs(ws.normal.dy)<0.01&&Math.abs(ws.normal.sy-1)<0.01&&ws.normal.flash>=1,"적어 가며 푸는 식 막기: 두루마리 번쩍, 끝나면 원래 방향·높이·크기",ws.normal);
ok(ws.skip.end<0.05&&Math.abs(ws.skip.dy)<0.01&&ws.skip.live===false,"적어 가며 푸는 식: 도중에 건너뛰어도 원래대로",ws.skip);
/* ---------- 사서 크기(2026-12-03): 꼬마 셋 같은 키, 머리 크기가 손님 KayKit 머리와 비슷 ---------- */
await goStage();
const ls=await p.evaluate(async()=>{ const C=await import("/js/stage/characters.js"), L=await import("/js/stage/looks.js"), THREE=await import("three"); await C.loadCharacters();
  const box=F=>{ F.obj.updateMatrixWorld(true); const b=new THREE.Box3(); F.obj.traverse(n=>{ if(n.isSkinnedMesh&&n.visible&&!/:outline$/.test(n.name)) { let v=true; for(let x=n;x;x=x.parent) if(!x.visible) v=false; if(v) b.expandByObject(n); } }); return +(b.max.y-b.min.y).toFixed(3); };
  const lib=id=>box(C.makeFigure(L.lookOf({side:"ally",libId:id},null,null)));
  const raw=m=>{ const F=C.makeFigure({model:m,palette:L.PALETTES.teal,scale:1,librarian:false}); F.obj.updateMatrixWorld(true); const b=new THREE.Box3().setFromObject(F.obj); return +(b.max.y-b.min.y).toFixed(3); };
  return {kyu:lib("kyu"),lib2:lib("lib2"),lib3:lib("lib3"),knightRaw:raw("Knight")}; });
ok(ls.kyu&&Math.abs(ls.lib2-ls.kyu)<0.08&&Math.abs(ls.lib3-ls.kyu)<0.08,"사서 셋의 키가 같음(머리카락 차이만)",ls);
ok(ls.kyu>=1.2&&ls.kyu<=1.6&&ls.knightRaw>ls.kyu,"꼬마 키 1.2~1.6, 손님(기사)보다 작음",ls);
/* ---------- 최후의 일격(2026-11-26): 전투를 끝내는 한 방에 슬로우 + 화면 충격파 셰이더 ---------- */
await goStage();
const fin=await p.evaluate(async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally").id, es=U.filter(u=>u.side==="enemy").map(u=>u.id);
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
  const ev=e=>({kind:"one-sided",a:{unit:a},target:e,steps:[{aDie:{type:"타격"},winner:"a",dmg:{unit:e,hp:99,stagger:0}}],result:{dead:[e],staggered:[]}});
  const o={};
  await S.play(ev(es[0]),{}); o.normal={n:S.debug.finisher.n,waveFrames:S.debug.finisher.waveFrames};
  let minScale=1, waveSeen=false; const watch=setInterval(()=>{ minScale=Math.min(minScale,S.timeScale()); if(S.debug.finisher.wave) waveSeen=true; },16);
  const t0=performance.now(); await S.play(ev(es[1]),{final:true}); o.ms=performance.now()-t0; clearInterval(watch);
  await new Promise(r=>setTimeout(r,400));
  o.final={n:S.debug.finisher.n,waveFrames:S.debug.finisher.waveFrames,minScale,waveSeen,waveAfter:!!S.debug.finisher.wave,scaleAfter:S.timeScale()};
  /* 빨리 감기: 슬로우 없이 짧게 */
  await S.setUnits(U, Game.data.GUEST_BY.beccaria); minScale=1; const w2=setInterval(()=>{ minScale=Math.min(minScale,S.timeScale()); },16);
  const t1=performance.now(); await S.play(ev(es[2]),{final:true,fast:true}); o.fastMs=performance.now()-t1; clearInterval(w2); o.fastMin=minScale; o.fastN=S.debug.finisher.n;
  return o; });
ok(fin.normal.n===0&&fin.normal.waveFrames===0,"보통 쓰러짐엔 최후의 일격 연출 없음",fin);
ok(fin.final.n===1&&fin.final.waveFrames>0&&fin.final.minScale<=0.25,"최후의 일격: 슬로우(≤0.25배) + 충격파 셰이더",fin.final);
ok(!fin.final.waveAfter&&fin.final.scaleAfter===1,"끝나면 충격파·슬로우 정리",fin.final);
ok(fin.fastN===2&&fin.fastMin>=0.99&&fin.fastMs<2500,"빨리 감기: 충격파만 짧게, 슬로우 없음",fin);
/* ---------- 층별 무대 세트(2026-12-04): 세트마다 생김새가 다르고, 커튼 없음, 풋라이트·핀 조명, 빛 수 같음, 그리기 예산 ---------- */
await goStage();
const th=await p.evaluate(async()=>{ const S=await __stageMod.createStage(document.getElementById("stage")); const o={sets:{}};
  const {SET_KINDS}=await import("/js/stage/sets/index.js"); o.kinds=SET_KINDS.slice();
  for(const k of SET_KINDS){ S.setFloor({kind:k,accent:"#d9a35a",props:["scales","candles"]}); await S.debug.kkReady; const w=S.scene.getObjectByName("world"), n=x=>w.getObjectByName(x);
    S.renderer.info.autoReset=true; S.renderer.render(S.scene,S.camera);
    let pl=0; S.scene.traverse(x=>{ if(x.isPointLight) pl++; });
    let tris=0; const set=n("set:"+k); set&&set.traverse(x=>{ if(x.isMesh&&x.geometry){ const c=(x.geometry.index?x.geometry.index.count:x.geometry.attributes.position.count)/3; tris+=c*(x.isInstancedMesh?x.count:1); } });
    o.sets[k]={kind:S.debug.kind, set:!!set, curtains:!!(n("curtainL")||n("curtainR")||n("valance")), foot:(n("footlights")||{}).count||0, pool:!!n("spotPool"), books:(n("books")||{}).count||0,
      lights:pl, calls:S.renderer.info.render.calls, tris:S.renderer.info.render.triangles, setTris:Math.round(tris), upd:S.debug.setUpdates, kk:set?set.children.filter(c=>c.name.startsWith("kk:")).length:0, art:!!n("floorArt"), shadow:!!n("groundShadows"), dress:set?set.children.filter(c=>/^dress[WSMCPG]$/.test(c.name)).length:0}; }
  /* 층을 여러 번 바꿔도 지오메트리·셰이더가 쌓이지 않음 */
  S.setFloor({kind:"archive",props:["scales","candles"]}); S.renderer.render(S.scene,S.camera); const g0=S.renderer.info.memory.geometries, p0=S.renderer.info.programs.length;
  for(let i=0;i<8;i++){ S.setFloor({kind:SET_KINDS[i%SET_KINDS.length],props:["scales","candles"]}); S.renderer.render(S.scene,S.camera); }
  S.setFloor({kind:"archive",props:["scales","candles"]}); S.renderer.render(S.scene,S.camera);
  o.geoGrow=S.renderer.info.memory.geometries-g0; o.progGrow=S.renderer.info.programs.length-p0; o.upd=S.debug.setUpdates;
  /* 가 본 무대로 돌아가면 셰이더를 새로 만들지 않는다(2026-12-24 최적화) + 요철은 싼 방식만 */
  const had=new Set(S.renderer.info.programs); o.reNew=0; for(const k of ["court","archive"]){ S.setFloor({kind:k,props:["scales","candles"]}); await S.debug.kkReady; S.renderer.render(S.scene,S.camera); for(const q of S.renderer.info.programs) if(!had.has(q)) o.reNew++; }
  o.dearBump=[]; S.scene.getObjectByName("world").traverse(x=>{ for(const m of [].concat(x.material||[])) if(m.bumpMap&&(!m.bumpScale||!/cheapBump/.test(m.customProgramCacheKey()))) o.dearBump.push(x.name); });
  return o; });
ok(th.reNew===0,"가 본 무대로 돌아갈 때 셰이더를 다시 만들지 않음",th.reNew); ok(!th.dearBump.length,"무대 요철은 cheapBump 만",th.dearBump);
ok(th.kinds.length===10,"세트 10종",th.kinds);
for(const k of th.kinds){ const t=th.sets[k];
  ok(t.kind===k&&t.set&&!t.curtains&&t.foot>=12&&t.pool&&t.books>=60,`${k}: 세트·풋라이트·핀 조명·책, 커튼 없음`,t);
  ok(t.calls<=45&&t.tris<=30000,`${k}: 그리기 호출 ≤45, 삼각형 ≤3만(KayKit 소품 포함)`,t);
  ok(t.art&&t.shadow&&t.dress>=3,`${k}: 바닥 문장·접지 그림자·조각 모델이 붙음`,t);
  ok(t.kk>=1,`${k}: KayKit 소품이 팩별로 합쳐져 붙음`,t);
  ok(t.lights===th.sets[th.kinds[0]].lights,`${k}: 빛 수가 다른 세트와 같음(셰이더 다시 안 만듦)`,t); }
ok(th.geoGrow<=2&&th.upd===1,"층을 바꿔도 지오메트리·움직임 함수가 쌓이지 않음",th);
/* ---------- 최후의 일격 멈칫 방지(2026-11-26 큐 양: 터지는 순간 렉): 그 순간 새 셰이더를 만들지 않고, 충격파는 첫 프레임부터 시작 ---------- */
await goStage();
const warm=await p.evaluate(async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally").id, e=U.find(u=>u.side==="enemy").id;
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
  await new Promise(r=>setTimeout(r,400));
  const progs=()=>S.renderer.info.programs.map(p=>p.name+"|"+p.cacheKey.length), p0=progs();
  await S.play({kind:"one-sided",a:{unit:a},target:e,steps:[{aDie:{type:"관통"},winner:"a",dmg:{unit:e,hp:99,stagger:0}}],result:{dead:[e],staggered:[]}},{final:true});
  const p1=progs(); return {n0:p0.length,n1:p1.length,newProgs:p1.filter(x=>!p0.includes(x)),firstK:S.debug.finisher.firstK,frames:S.debug.finisher.waveFrames}; });
ok(warm.newProgs.length===0,"최후의 일격(첫 쓰러짐) 동안 새 셰이더 컴파일 없음",warm);
ok(warm.frames>0&&warm.firstK!=null&&warm.firstK<0.2,"충격파는 첫 프레임에서 처음부터 그려짐(멈칫이 있어도 건너뛰지 않음)",warm);
/* ---------- 기프트 발동 빛(2026-12-12 큐 양: 자세히 안 보면 모를 만큼) ---------- */
await goStage();
const gl=await p.evaluate(async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally").id;
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
  await new Promise(r=>setTimeout(r,400));
  const progs=()=>S.renderer.info.programs.map(p=>p.name+"|"+p.cacheKey.length), p0=progs();
  const r1=S.giftGlint(a), r2=S.giftGlint(a), mid=S.debug.glinting(); await new Promise(r=>setTimeout(r,250)); const p1=progs();
  await new Promise(r=>setTimeout(r,1300)); const after=S.debug.glinting();
  return {r1,r2,mid,after,n:S.debug.giftGlints,bad:S.giftGlint("nope"),newProgs:p1.filter(x=>!p0.includes(x))}; });
ok(gl.r1&&!gl.r2&&gl.mid===1&&gl.n===1,"기프트 빛: 한 번, 겹쳐 불러도 하나",gl);
ok(gl.after===0&&gl.bad===false,"기프트 빛: 약 1초 뒤 사라짐, 모르는 유닛은 무시",gl);
ok(gl.newProgs.length===0,"기프트 빛 재질은 미리 데워짐",gl);
/* ---------- 카메라 연출(camwork.js, 2026-12-26): 희귀·전설 책장·큰 한 방·최후의 일격만 움직이고, 끝나면 정면 ---------- */
await goStage();
const cw=await p.evaluate(async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally").id, E=U.find(u=>u.side==="enemy"), e=E.id;
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria); await new Promise(r=>setTimeout(r,300));
  S.renderer.render=()=>{};   /* 카메라 값만 잰다: 느린 기계에서 한 장 그리는 동안 0.46초짜리 다가감의 꼭대기를 놓치지 않게 그리지 않는다 */
  const C=S.debug.camwork, zero=()=>Object.values(C.value()).every(v=>Math.abs(v)<1e-3), wait=ms=>new Promise(r=>setTimeout(r,ms)), o={};
  const ev=(card,hp,n=1,dead=[])=>({kind:"one",a:{unit:a,card},target:e,win:"ally",steps:Array.from({length:n},()=>({aDie:{type:"참격"},winner:"a",dmg:{unit:e,hp,stagger:1}})),result:{dead,staggered:[]}});
  const run=async(x,opt)=>{ C.reset(); let lo=0,hi=0,push=0; const off=S.onFrame(()=>{ const v=C.value(); lo=Math.min(lo,v.yaw); hi=Math.max(hi,v.yaw); push=Math.max(push,v.push); }); await S.play(x,opt); off(); return {lo:+lo.toFixed(3),hi:+hi.toFixed(3),push:+push.toFixed(3),y:C.stat.y}; };
  o.plain=await run(ev(null,1)); await wait(450); o.heavy=await run(ev(null,E.maxHp*0.4)); await wait(500); o.heavyRest=zero();
  o.legend=await run(ev("three-seals",1,3)); await wait(700); o.legendRest=zero();
  o.fast=await run(ev("three-seals",1,3),{fast:true}); await wait(300);
  const pr=S.play(ev("three-seals",1,3)); await wait(700); S.finishNow(); await pr; o.skip=zero(); await wait(900); o.skipLater=zero();
  o.fin=await run(ev(null,1,1,[e]),{final:true}); await S.sceneEnd(); await wait(600); o.end=zero(); o.focus=S.debug.focusK; return o; });
ok(cw.plain.lo===0&&cw.plain.hi===0&&cw.plain.push===0,"카메라: 보통 공격은 정면 그대로",cw);
ok(cw.heavy.push>0.03&&cw.heavy.lo===0&&cw.heavyRest,"카메라: 큰 한 방은 확 다가갔다 풀림",cw);
ok(cw.legend.lo<-0.1&&cw.legend.hi>0.1&&cw.legend.push>0.2&&cw.legendRest,"카메라: 전설은 좌우로 휘돌며 다가가고 끝나면 정면",cw);
ok(cw.legend.y>=1.1&&cw.fin.y>=1.1,"카메라: 바닥 가까이 내려가지 않음",cw);
ok(Math.max(-cw.fast.lo,cw.fast.hi)<0.01,"카메라: 빨리 감기는 안 돎",cw);
ok(cw.skip&&cw.skipLater,"카메라: 건너뛰면 바로 정면, 남은 동작 없음",cw);
ok(Math.max(-cw.fin.lo,cw.fin.hi)>0.1&&cw.end,"카메라: 최후의 일격은 휘돌고 막이 끝나면 정면",cw);
/* ---------- 연출 조립 세트(compose.js, 2026-12-23): 표로 짠 본보기를 아무 책장에 걸어 실제 교환으로 ---------- */
await goStage();
const cp=await p.evaluate(async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally").id, e=U.find(u=>u.side==="enemy").id;
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria); await new Promise(r=>setTimeout(r,300));
  const CO=await import("/js/stage/compose.js"), {SAMPLE}=await import("/tests/fixtures/compose-sample.js"), id="turn-page"; CO.PAGE_RIGS[id]=CO.composeRig(SAMPLE);
  const progs=()=>S.renderer.info.programs.map(p=>p.name+"|"+p.cacheKey.length), p0=progs(), cues=[], E=S.figures.get(e), kids=()=>S.scene.getObjectByName("compose-rig");
  const ev={kind:"clash",a:{unit:a,card:id},b:{unit:e},target:e,win:"ally",steps:[{aDie:{type:"참격"},bDie:{type:"참격"},winner:"a",dmg:{unit:e,hp:2,stagger:1}},{aDie:{type:"방어"},bDie:{type:"관통"},winner:"b",dmg:{unit:a,hp:1,stagger:1}},{aDie:{type:"회피"},bDie:{type:"참격"},winner:"a",aResult:"evade"}],result:{dead:[],staggered:[]}};
  const t0=performance.now(); await S.play(ev,{onCue:n=>cues.push(n)}); const ms=performance.now()-t0, info={...S.debug.legendRig}; await new Promise(r=>setTimeout(r,1500)); const later={done:S.debug.legendRig.done,left:!!kids()};
  const t1=performance.now(); await S.play(ev,{fast:true}); const fastMs=performance.now()-t1;
  for(let i=0;i<200&&kids();i++) await new Promise(r=>setTimeout(r,50));   /* 빨리 감기는 맺음을 안 기다리고 끝난다: 그 꼬리가 사라진 뒤 건너뛰기를 잰다 */
  const pr=S.play(ev); await new Promise(r=>setTimeout(r,500)); S.finishNow(); await pr; const skip={done:S.debug.legendRig.done,left:!!kids(),frozen:(E.frozenUntil||0)>performance.now()};
  delete CO.PAGE_RIGS[id]; return {info,ms,fastMs,later,skip,cues,ghosts:S.debug.ghosts,newProgs:progs().filter(x=>!p0.includes(x)),errs:CO.composeErrors(SAMPLE),bad:CO.composeErrors({parts:{a:{shape:"none"}},beats:[[[0,"nope"],[0,"show",{part:"zz"}]]]}),
    all:Object.entries(CO.PAGE_RIGS).flatMap(([k,m])=>CO.composeErrors(m.spec||{}).map(x=>k+": "+x)),pages:Object.keys(CO.PAGE_RIGS).filter(k=>!Game.data.COMBAT_PAGES.some(p=>p.id===k))}; });
ok(cp.info.seals===3&&cp.info.ok===2&&cp.info.failed===1&&cp.info.locked&&cp.info.frozenMs>0,"조립 연출: 주사위마다 큐, 진 주사위 따로, 끝에 맺음",cp);
ok(cp.cues.includes("slab")&&cp.ghosts>0,"조립 연출: 소리·잔상 큐",cp);
ok(cp.ms<6000*SLOW&&cp.fastMs<2000*SLOW,"조립 연출: 길이, 빨리 감기는 안 기다림",cp);
ok(cp.later.done&&!cp.later.left&&cp.skip.done&&!cp.skip.left&&!cp.skip.frozen,"조립 연출: 끝나거나 건너뛰면 남는 것 없음",cp);
ok(cp.newProgs.length===0,"조립 연출: 새 셰이더 없음",cp.newProgs);
/* 희귀 책장 전용 연출 표(page-rigs.js, 2026-12-25): 모든 SR·SSR 에 하나씩, 주사위 수만큼 큐, 전부 실제로 조립되고 길이가 짧음 */
const pr2=await p.evaluate(async()=>{ const CO=await import("/js/stage/compose.js"); await import("/js/stage/page-rigs.js"); const rows=[]; let builds=0; const bad=[];
  for(const pg of Game.data.COMBAT_PAGES.filter(p=>["SR","SSR"].includes(p.rarity))){ const m=CO.PAGE_RIGS[pg.id]; if(!m){ rows.push(pg.id); continue; } if(m.spec.beats.length<pg.dice.length) bad.push(pg.id+": 주사위 "+pg.dice.length+" 큐 "+m.spec.beats.length); if(!(m.spec.finishMs<=600)) bad.push(pg.id+": 맺음 "+m.spec.finishMs);
    for(const b of m.spec.beats) if(Math.max(...b.map(q=>q[0]))>530) bad.push(pg.id+": 주사위 큐가 박자(620)를 넘음"); }
  for(const f of Object.values(CO.SHAPES)){ const g=f(); g.computeBoundingBox(); const s=g.boundingBox; const n=g.attributes.position.count, h=s.max.y-s.min.y; if(!(h<=1.3&&n<2600)) bad.push("모양 크기·점 수 "+h.toFixed(2)+" "+n); builds++; g.dispose(); }
  return {rows,bad,builds}; });
ok(!pr2.rows.length&&!pr2.bad.length,"희귀 책장 전용 연출: SR·SSR 전부, 주사위마다 큐, 짧은 맺음",pr2);
ok(!cp.errs.length&&cp.bad.length===3&&!cp.all.length&&!cp.pages.length,"조립 표 검사: 틀린 큐·부품·모양을 잡고, 등록된 표는 멀쩡",{bad:cp.bad,all:cp.all,pages:cp.pages});
/* ---------- 전설 「세 갈래의 봉인」 장치(2026-12-10 큐 양: 주사위마다 같은 이펙트가 번쩍이고 끝나지 않게) ----------
   주사위 하나 = 봉인 띠 하나(이긴 주사위는 몸에 물려 상대 정지, 진 주사위는 부서짐) → 마지막에 자물쇠로 잠금 → 사라짐 */
await goStage();
const lg=await p.evaluate(async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally").id, e=U.find(u=>u.side==="enemy").id;
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
  const LG=await import("/js/stage/legend.js"); await LG.loadLegendModels(); await new Promise(r=>setTimeout(r,300));
  const progs=()=>S.renderer.info.programs.map(p=>p.name+"|"+p.cacheKey.length), p0=progs();
  const E=S.figures.get(e); let frozeSeen=0, fz=E.frozenUntil||0; Object.defineProperty(E,"frozenUntil",{configurable:true,get:()=>fz,set(v){ if(v>performance.now()) frozeSeen++; fz=v; }}); const watch=0;   /* 정지가 걸리는 순간을 직접 잡는다(타이머는 느린 기계에서 밀림) */
 
  const ev={kind:"clash",a:{unit:a,card:"three-seals"},b:{unit:e},target:e,win:"ally",steps:[
    {aDie:{type:"참격"},bDie:{type:"참격"},winner:"a",dmg:{unit:e,hp:2,stagger:1}},
    {aDie:{type:"방어"},bDie:{type:"관통"},winner:"b",dmg:{unit:a,hp:1,stagger:1}},
    {aDie:{type:"회피"},bDie:{type:"참격"},winner:"a",aResult:"evade"}],result:{dead:[],staggered:[]}};
  const t0=performance.now(); await S.play(ev); const ms=performance.now()-t0; clearInterval(watch);
  const info={...S.debug.legendRig}; const p1=progs();
  await new Promise(r=>setTimeout(r,1500)); const doneLater=S.debug.legendRig.done;
  const t1=performance.now(); await S.play(ev,{fast:true}); const fastMs=performance.now()-t1;
  const pr=S.play(ev); await new Promise(r=>setTimeout(r,500)); S.finishNow(); await pr; const skip={done:S.debug.legendRig.done, frozen:(E.frozenUntil||0)>performance.now()};
  return {info,ms,fastMs,frozeSeen,doneLater,skip,newProgs:p1.filter(x=>!p0.includes(x)),geo:!!LG.LEGEND_RIGS["three-seals"]}; });
ok(lg.info.seals===3&&lg.info.ok===2&&lg.info.failed===1,"봉인: 주사위 셋 = 띠 셋(이긴 둘 물림, 진 하나 부서짐)",lg);
ok(lg.info.locked&&lg.frozeSeen>0&&lg.info.frozenMs>=700,"마지막에 자물쇠로 잠김 + 상대 동작 정지",lg);
ok(lg.ms>2400&&lg.ms<6000*SLOW,"전설 교환: 봉인 박자 + 잠금이 보일 만큼 길고, 너무 길지 않음",lg);
ok(lg.fastMs<2000*SLOW,"빨리 감기는 잠금을 기다리지 않음",lg);
ok(lg.doneLater&&lg.skip.done&&!lg.skip.frozen,"끝나면 장치가 치워지고, 건너뛰면 바로 치우고 정지도 풂",lg);
ok(lg.newProgs.length===0,"봉인 디졸브 재질은 미리 데워져 처음 쓸 때 셰이더를 새로 안 만듦",lg);
/* ---------- 전설 「밤에 들어 올린 것」 장치(2026-12-12): 착수(손이 내려와 보석을 쥠) → 기수(달까지 들어 올림) → 보름달 ---------- */
await goStage();
const ln=await p.evaluate(async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally").id, e=U.find(u=>u.side==="enemy").id;
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("criminal-law")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
  const LG=await import("/js/stage/legend.js"); await LG.loadLegendModels(); await new Promise(r=>setTimeout(r,300));
  const progs=()=>S.renderer.info.programs.map(p=>p.name+"|"+p.cacheKey.length), p0=progs();
  const E=S.figures.get(e); let frozeSeen=0, fz=E.frozenUntil||0; Object.defineProperty(E,"frozenUntil",{configurable:true,get:()=>fz,set(v){ if(v>performance.now()) frozeSeen++; fz=v; }}); const watch=0;   /* 정지가 걸리는 순간을 직접 잡는다(타이머는 느린 기계에서 밀림) */
 
  const mk=w2=>({kind:"clash",a:{unit:a,card:"lifted-at-night"},b:{unit:e},target:e,win:"ally",steps:[
    {aDie:{type:"관통"},bDie:{type:"참격"},winner:"a",dmg:{unit:e,hp:2,stagger:1}},
    w2?{aDie:{type:"타격"},bDie:{type:"참격"},winner:"a",dmg:{unit:e,hp:2,stagger:1}}:{aDie:{type:"타격"},bDie:{type:"관통"},winner:"b",dmg:{unit:a,hp:1,stagger:1}}],result:{dead:[],staggered:[]}});
  const t0=performance.now(); await S.play(mk(true)); const ms=performance.now()-t0; clearInterval(watch);
  const info={...S.debug.legendRig}; const p1=progs();
  await new Promise(r=>setTimeout(r,1500)); const doneLater=S.debug.legendRig.done;
  await S.play(mk(false)); const lose={...S.debug.legendRig};
  const t1=performance.now(); await S.play(mk(true),{fast:true}); const fastMs=performance.now()-t1;
  const pr=S.play(mk(true)); await new Promise(r=>setTimeout(r,500)); S.finishNow(); await pr; const skip={done:S.debug.legendRig.done, frozen:(E.frozenUntil||0)>performance.now()};
  return {info,lose,ms,fastMs,frozeSeen,doneLater,skip,newProgs:p1.filter(x=>!p0.includes(x)),geo:!!LG.LEGEND_RIGS["lifted-at-night"]}; });
ok(ln.geo&&ln.info.seals===2&&ln.info.ok===2&&ln.info.gripped&&ln.info.lifted&&ln.info.full,"밤: 착수(쥠) → 기수(들어 올림) → 보름달",ln);
ok(ln.lose.lifted===false&&ln.lose.dropped&&ln.lose.full===false,"밤: 기수 주사위를 지면 보석이 떨어지고 보름달이 안 됨",ln.lose);
ok(ln.frozeSeen>0&&ln.info.frozenMs>=900,"밤: 쥘 때·보름달 때 상대 동작 정지",ln);
ok(ln.ms>2000&&ln.ms<6000*SLOW,"밤: 교환이 연출을 읽을 만큼 길고, 너무 길지 않음",ln);
ok(ln.fastMs<2000*SLOW,"밤: 빨리 감기는 맺음을 기다리지 않음",ln);
ok(ln.doneLater&&ln.skip.done&&!ln.skip.frozen,"밤: 끝나면 치워지고, 건너뛰면 바로 치우고 정지도 풂",ln);
ok(ln.newProgs.length===0,"밤: 달·손·보석·웅덩이 재질은 미리 데워져 셰이더를 새로 안 만듦",ln);
/* ---------- 감정 빛(2026-12-16 큐 양): 코인마다 발치에 빛이 떨어져 머물고, 막 끝에 발밑 고리로 빨려 듦 ---------- */
await goStage();
const em=await p.evaluate(async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally"), e=U.find(u=>u.side==="enemy");
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
  await new Promise(r=>setTimeout(r,400));
  const progs=()=>S.renderer.info.programs.map(p=>p.name+"|"+p.cacheKey.length), p0=progs(), key=()=>S.figures.get(a.id).ring.userData.emo;
  const k0=key(); a.emotionCharge=(a.emotionCharge||0)+3; a.emoPos=(a.emoPos||0)+2; a.emoNeg=(a.emoNeg||0)+1;
  const n=S.emoDrop(a.id,2,1), n0=S.emoDrop("nope",1,0), ne=S.emoDrop(e.id,0,0); S.syncEmotion(U); const kHeld=key();
  await new Promise(r=>setTimeout(r,700)); const rest=S.debug.emo(), p1=progs();
  const t0=performance.now(); await S.emoAbsorb({}); const ms=performance.now()-t0, k1=key(), after=S.debug.emo(), arrived=S.debug.emoArrived;
  /* 건너뛰기: 흡수 중 finishNow → 바로 끝 */
  a.emotionCharge+=2; S.emoDrop(a.id,2,0); await new Promise(r=>setTimeout(r,500)); const t1=performance.now(); const pr=S.emoAbsorb({}); await new Promise(r=>setTimeout(r,30)); S.finishNow(); await pr; const skipMs=performance.now()-t1;
  /* 막 중간의 finishNow(다음 교환 시작)는 바닥 빛을 치우지 않음 */
  S.emoDrop(a.id,1,0); S.finishNow(); const kept=S.debug.emo().orbs; await S.emoAbsorb({skip:true}); const skipNow=S.debug.emo().orbs;
  return {n,n0,ne,k0,kHeld,k1,rest,after,arrived,ms,skipMs,kept,skipNow,newProgs:p1.filter(x=>!p0.includes(x))}; });
ok(em.n===3&&em.n0===0&&em.ne===0&&em.rest.orbs===3,"감정 빛: 코인 수만큼 떨어지고 바닥에 머묾(모르는 유닛·0개는 무시)",em);
ok(em.kHeld===em.k0&&em.k1!==em.k0,"감정 빛: 고리는 흡수 전엔 그대로, 흡수 뒤 새 상태",em);
ok(em.after.orbs===0&&em.after.held.length===0&&em.arrived===3&&em.ms<3000*HOST,"감정 빛: 막 끝 흡수가 멈추지 않고 전부 고리로(연출 약 0.7초, 느린 소프트웨어 렌더 감안 3초)",em);
ok(em.skipMs<800*HOST&&em.kept===1&&em.skipNow===0,"감정 빛: 흡수 중 건너뛰기는 바로 끝, 막 중간 finishNow 는 바닥 빛을 그대로",em);
ok(em.newProgs.length===0,"감정 빛 재질은 미리 데워짐",em);
/* ---------- 아공간 핏빛 정원(2026-12-20): setPlace 로 세트가 바뀌었다 원래 층으로, 예산, 빨리 감기·건너뛰기 ---------- */
await goStage();
const pg=await p.evaluate(async()=>{ const o={}, S=await __stageMod.createStage(document.getElementById("stage")); const {SETS,SET_KINDS,PLACE_KINDS}=await import("/js/stage/sets/index.js");
  o.outside=!!SETS.garden&&!SET_KINDS.includes("garden")&&PLACE_KINDS.includes("garden");
  S.setFloor(Game.data.floorStage("crime")); o.base=S.debug.kind;
  let t=performance.now(); await S.setPlace("garden"); o.openMs=performance.now()-t; o.kind=S.debug.kind; o.place=S.place();
  const {loadGarden}=await import("/js/stage/sets/garden.js"); o.loaded=!!(await loadGarden()); await new Promise(r=>setTimeout(r,300));
  S.renderer.info.autoReset=true; S.renderer.render(S.scene,S.camera); o.calls=S.renderer.info.render.calls; o.tris=S.renderer.info.render.triangles;
  o.garden=!!S.scene.getObjectByName("garden")&&!!S.scene.getObjectByName("petals");
  await S.placeToll({pay:["없음"],fail:["없음"],burst:[{unit:"없음",hp:3}]},{fast:true});
  t=performance.now(); await S.setPlace(null,{fast:true}); o.closeMs=performance.now()-t; o.back=S.debug.kind; o.place2=S.place();
  t=performance.now(); await S.setPlace("garden",{skip:true}); await S.setPlace(null,{skip:true}); o.skipMs=performance.now()-t;
  /* 닫힘 연출(garden-close.js) */
  { const run=async op=>{ await S.setPlace("garden",{skip:true}); const c=[], t0=performance.now(), pr=S.placeClose({fail:["없음"],burst:[]},{...op,onBurst:()=>c.push("burst@"+S.place()),onCue:n=>c.push(n)}); let seen=false; const off=S.onFrame(()=>{ if(S.scene.getObjectByName("garden-close")) seen=true; });
      await pr; off(); return {c:c.join(),ms:performance.now()-t0,seen,left:!!S.scene.getObjectByName("garden-close"),place:S.place(),kind:S.debug.kind,dim:S.debug.closeT}; };
    o.cl=await run({}); o.clQ=await run({quick:()=>true}); o.clS=await run({skip:()=>true}); let n=0; o.clMid=await run({skip:()=>++n>5}); }
  await S.setPlace("garden",{skip:true}); S.setFloor(Game.data.floorStage("crime")); o.reset=S.place();
  return o; });
ok(pg.outside&&pg.base!=="garden","정원은 층 세트 목록 밖(PLACE_KINDS)",pg);
ok(pg.kind==="garden"&&pg.place==="garden"&&pg.loaded&&pg.garden,"setPlace: 무대가 정원으로(Blender 부품·꽃잎)",pg);
ok(pg.calls<=45&&pg.tris<=30000,"정원: 그리기 호출 ≤45, 삼각형 ≤3만",{calls:pg.calls,tris:pg.tris});
ok(pg.back===pg.base&&pg.place2===null,"setPlace(null): 원래 층 무대로",pg);
ok(pg.openMs>1400&&pg.closeMs<pg.openMs-500&&pg.skipMs<pg.closeMs,"박자: 보통 0.72초×2(+세트 짓기), 빨리 감기 짧게, 건너뛰기는 세트 짓기만",pg);
ok(pg.cl.c==="garden-gather,garden-burst,burst@garden"&&pg.cl.seen&&pg.cl.ms>3000,"정원 닫힘: 꽃잎이 모였다 터지고(무대가 바뀌기 전) 원래 층으로",pg.cl);
ok([pg.cl,pg.clQ,pg.clS,pg.clMid].every(x=>!x.left&&x.place===null&&x.kind===pg.base&&x.c.split("burst@").length===2),"정원 닫힘: 보통·빨리·건너뛰기·도중 건너뛰기 모두 치우고 터짐은 한 번",pg);
ok(pg.clQ.ms<pg.cl.ms-1000&&pg.clS.ms<pg.clQ.ms&&!pg.clS.seen,"정원 닫힘: 빨리 감기는 짧게, 건너뛰기는 바로",{n:pg.cl.ms,q:pg.clQ.ms,s:pg.clS.ms,mid:pg.clMid.ms});
ok(pg.reset===null,"층을 새로 정하면 아공간 상태가 풀림",pg);
/* ---------- 아공간 확률의 방(2026-12-21): 키트 세트, 떠 있는 주사위, 예산 ---------- */
await goStage();
const pc=await p.evaluate(async()=>{ const o={}, S=await __stageMod.createStage(document.getElementById("stage")); const {SETS,SET_KINDS,PLACE_KINDS}=await import("/js/stage/sets/index.js");
  o.outside=!!SETS.chance&&!SET_KINDS.includes("chance")&&PLACE_KINDS.includes("chance");
  S.setFloor(Game.data.floorStage("ai")); o.base=S.debug.kind;
  await S.setPlace("chance",{fast:true}); o.kind=S.debug.kind; o.place=S.place();
  S.renderer.info.autoReset=true; S.renderer.render(S.scene,S.camera); o.calls=S.renderer.info.render.calls; o.tris=S.renderer.info.render.triangles;
  o.dice=0; S.scene.traverse(n=>{ if(n.name==="die") o.dice++; });
  await S.setPlace(null,{skip:true}); o.back=S.debug.kind;
  return o; });
ok(pc.outside&&pc.kind==="chance"&&pc.place==="chance"&&pc.dice>=5,"확률의 방: 층 세트 밖, setPlace 로 바뀜, 떠 있는 주사위",pc);
ok(pc.calls<=45&&pc.tris<=30000,"확률의 방: 그리기 호출 ≤45, 삼각형 ≤3만",{calls:pc.calls,tris:pc.tris});
ok(pc.back===pc.base,"확률의 방 → 원래 층 무대로",pc);
/* ---------- 곁눈(2026-12-29, js/stage/pet.js): 나타나 곁에 서고, 책장 끝 주사위를 대신 쪼고, 건너뛰어도 제자리로, 떠나면 남지 않음 ---------- */
await goStage();
const pt=await p.evaluate(async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally").id, e=U.find(u=>u.side==="enemy").id, o={}, wait=ms=>new Promise(r=>setTimeout(r,ms));
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria); await S.preloadPet();
  const until=async(f,ms=8000)=>{ const t=performance.now(); while(!f()&&performance.now()-t<ms) await wait(20); return !!f(); }, st=()=>((S.debug.pets||[])[0]||[])[1], F=S.figure(a);
  S.syncPets([{unit:a,left:3}]); o.drop=st(); o.stay=await until(()=>st()==="stay"); o.near=S.petPos(a).distanceTo(F.obj.position);
  const d=pet=>({aDie:{type:pet?"관통":"참격",...(pet?{pet:true}:{})},winner:"a",dmg:{unit:e,hp:1,stagger:1}}), ev=()=>({kind:"one",a:{unit:a},target:e,win:"ally",steps:[d(false),d(true)]});
  const fx0=(S.debug.typeFx||[]).length; await S.play(ev()); o.hits=S.debug.petHits; o.own=S.debug.typeFx.slice(fx0); await S.play(ev(),{fast:true}); o.fastHits=S.debug.petHits;
  const pr=S.play(ev()); await until(()=>st()==="strike"); S.finishNow(); await pr; o.skip=await until(()=>st()==="stay"&&S.petPos(a).y===0,3000);
  S.syncPets([{unit:a,left:1,sulk:true}]); o.sulk=S.debug.pets[0][2]; S.syncPets([]); o.gone=await until(()=>!S.debug.pets.length); let n=0; S.scene.traverse(x=>{ if(x.name==="pet") n++; }); o.left=n;
  S.syncPets([{unit:a,left:3}],{quick:true}); o.quick=st(); S.syncPets([],{quick:true}); o.quickGone=S.debug.pets.length; return o; });
ok(pt.drop==="drop"&&pt.stay&&pt.near>0.3&&pt.near<1.4,"곁눈: 떨어져 나타나 주인 곁에 섬",pt);
ok(pt.hits===1&&pt.fastHits===2&&JSON.stringify(pt.own)==='["참격"]',"곁눈: 끝 주사위는 곁눈이 쪼고 주인 이펙트는 없음",pt);
ok(pt.skip&&pt.sulk===true,"곁눈: 건너뛰면 제자리, 오답 막엔 토라짐",pt);
ok(pt.gone&&pt.left===0&&pt.quick==="stay"&&pt.quickGone===0,"곁눈: 떠나면 남지 않음, 빨리 맞추기",pt);
/* @@NEXT@@ */
await finish();
