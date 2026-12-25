/* 개념의 서고 — 내 공부로 하기 ① 답 읽기(2026-12-25, 화면·저장소 모름). 설계 docs/superpowers/specs/2026-12-25-own-library-design.md
   바깥 AI 가 준 글(ownParse) → 정리된 손님 글 {concept, summary, level, shape, topics:[{name,enemy,questions}], cases, attacks, bigAttack, cards, coat, gifts, imprint}.
   틀린 문제만 빼고 이유를 issues 에 남긴다. 문제·답·해설은 지어내지 않고, 이름만 빠지면 채운다. 수치는 받지 않는다. */
const OWN_LIMIT={text:200000,file:3e6,paste:5,total:30,qMin:5,qMax:14,caseMin:1,caseMax:2,topics:3,concept:30,q:140,opt:60,why:85,summary:400,name:20,line:60};
const OWN_SHAPES=["stages","exception","pair","build","cause","list"];
/* 글 한 칸: 줄바꿈·제어문자 없애고, 태그가 될 수 있는 글자는 전각·둥근 글자로 */
const ownText=(x,max)=>{ if(typeof x!=="string"&&typeof x!=="number") return ""; const s=Array.from(String(x).normalize("NFC").replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]+/g," ").replace(/\s+/g," ").trim().replace(/</g,"＜").replace(/>/g,"＞").replace(/"/g,"”"));
  return max&&s.length>max?s.slice(0,max-1).join("").trim()+"…":s.join(""); };
/* 너그러운 JSON 읽기 → {list:맨 바깥 {…} 들, cut}. 덩어리마다 짝이 맞는 곳까지 잘라 그대로 읽어 보고, 안 되면 손으로 읽는다:
   둥근 따옴표·끝 쉼표·글 안의 따옴표를 견디고, 중간에 잘리면 온전한 칸까지만(cut) */
function ownRead(text){
  const list=[], start=/\{\s*["“”]/g; let cut=false, m;
  while(!cut&&(m=start.exec(text))){ const at=m.index; let r=null, k=at, depth=0, q=false;
    for(;k<text.length;k++){ const c=text[k]; if(q){ if(c==="\\") k++; else if(c==='"') q=false; } else if(c==='"') q=true; else if(c==="{"||c==="[") depth++; else if((c==="}"||c==="]")&&--depth===0) break; }
    if(k<text.length) try{ r={v:JSON.parse(text.slice(at,k+1)),end:k+1}; }catch(e){}
    r=r||ownLoose(text,at); list.push(r.v); cut=!!r.cut; start.lastIndex=Math.max(r.end,at+1); }
  return {list,cut}; }
function ownLoose(text,at){
  let i=at, cut=false; const n=text.length, Q=/["“”]/, ws=()=>{ while(i<n&&/[\s,]/.test(text[i])) i++; if(i>=n) cut=true; };
  const skip=k=>{ while(k<n&&/\s/.test(text[k])) k++; return k; };
  /* 이 따옴표가 글의 끝인가: 이름이면 뒤에 쌍점, 값이면 닫는 괄호나 "쉼표 + 다음 칸" 이 온다(「“용어”, 즉 …」은 끝이 아님) */
  const after=(k,key)=>{ k=skip(k); if(k>=n||text[k]==="}"||text[k]==="]") return true; if(key) return text[k]===":"; if(text[k]!==",") return false; k=skip(k+1); return k>=n||/["“”{}\[\],\-\d]/.test(text[k])||/^(true|false|null)/.test(text.slice(k,k+5)); };
  const str=key=>{ const E=text[i]==='"'?/"/:Q; let s=""; i++; while(i<n){ const c=text[i];
      if(c==="\\"){ const e=text[i+1]; if(e==="u"&&/^[0-9a-fA-F]{4}$/.test(text.slice(i+2,i+6))){ s+=String.fromCharCode(parseInt(text.slice(i+2,i+6),16)); i+=6; } else { s+=e==="n"||e==="t"||e==="r"?" ":(e||""); i+=2; } continue; }
      if(E.test(c)&&after(i+1,key)){ i++; return s; } s+=c; i++; } cut=true; return s; };
  const val=d=>{ ws(); if(cut||d>12){ cut=true; return null; } const c=text[i];
    if(c==="{"){ i++; const o=Object.create(null); for(;;){ ws(); if(cut) return o; if(text[i]==="}"){ i++; return o; } if(!Q.test(text[i])){ i++; continue; }
        const k=str(true); ws(); if(cut) return o; if(text[i]===":") i++; const v=val(d+1); if(!cut||(v&&typeof v==="object")) o[k]=v; if(cut) return o; } }
    if(c==="["){ i++; const a=[]; for(;;){ ws(); if(cut) return a; if(text[i]==="]"){ i++; return a; } if(text[i]==="}"||text[i]===":"){ i++; continue; } const v=val(d+1); if(cut) return a; a.push(v); } }
    if(Q.test(c)) return str();
    const m=/^[^\s,\]}]+/.exec(text.slice(i,i+40)); if(!m){ i++; return null; } i+=m[0].length; return m[0]==="true"?true:m[0]==="false"?false:Number.isFinite(+m[0])?+m[0]:null; };
  const v=val(0); return {v,cut,end:i}; }
const ownObj=x=>x&&typeof x==="object"&&!Array.isArray(x)?x:{}, ownArr=x=>Array.isArray(x)?x:[];
/* 문제 하나 → {q} 또는 {why:빠진 이유} */
function ownQuestion(x,mcOnly){
  x=ownObj(x); const type=x.type, q=ownText(x.q), why=ownText(x.why,OWN_LIMIT.why), len=s=>Array.from(s).length;
  if(!q) return {bad:"문제 글이 없음"}; if(len(q)>OWN_LIMIT.q) return {bad:`문제가 ${OWN_LIMIT.q}자를 넘음`}; if(!why) return {bad:"해설(why)이 없음"};
  if(mcOnly&&type!=="mc") return {bad:"사례 문제는 객관식(mc)이어야 함"};
  if(type==="mc"){ const right=ownText(x.right), wrong=ownArr(x.wrong).map(w=>ownText(w)).filter(Boolean).slice(0,3), all=[right,...wrong];
    if(!right||wrong.length<3) return {bad:"정답(right) 하나와 오답(wrong) 셋이 있어야 함"}; if(all.some(o=>len(o)>OWN_LIMIT.opt)) return {bad:`보기가 ${OWN_LIMIT.opt}자를 넘음`};
    if(new Set(all.map(o=>o.replace(/\s/g,""))).size<4) return {bad:"보기가 서로 같음"}; return {q:{type,q,right,wrong,why}}; }
  if(type==="ox"){ const a=x.answer, v=a===true||a==="O"||a==="o"||a==="true"?true:a===false||a==="X"||a==="x"||a==="false"?false:null; return v===null?{bad:"O/X 답은 true 나 false 여야 함"}:{q:{type,q,answer:v,why}}; }
  if(type==="short"){ const answer=ownText(x.answer); if(!normAns(answer)) return {bad:"단답의 답이 없음"}; if(len(answer)>OWN_LIMIT.name) return {bad:`단답의 답이 ${OWN_LIMIT.name}자를 넘음`};
    return {q:{type,q,answer,accept:[...new Set(ownArr(x.accept).map(a=>ownText(a)).filter(a=>normAns(a)&&len(a)<=40&&a!==answer))].slice(0,8),why}}; }
  return {bad:"type 은 mc·ox·short 중 하나여야 함"}; }
function ownGuest(x,issues){
  x=ownObj(x); const concept=ownText(x.concept,OWN_LIMIT.concept), note=msg=>issues.push({guest:concept||null,msg}); if(!concept){ note("개념 이름(concept)이 없는 손님은 뺌"); return null; }
  const seen=new Set(), take=(list,mcOnly)=>ownArr(list).flatMap(y=>{ const r=ownQuestion(y,mcOnly), t=r.q?r.q.q:ownText(ownObj(y).q,40); if(r.bad){ note(`「${t||"글 없는 문제"}」 ${r.bad}`); return []; } if(seen.has(t)){ note(`「${t}」 같은 문제가 두 번 있음`); return []; } seen.add(t); return [r.q]; });
  const topics=ownArr(x.topics).slice(0,OWN_LIMIT.topics).map((t,i)=>{ t=ownObj(t); const name=ownText(t.name,OWN_LIMIT.name)||`${concept} ${i+1}`; return {name,enemy:ownText(t.enemy,OWN_LIMIT.name)||ownText(`${name}의 그림자`,OWN_LIMIT.name),questions:take(t.questions)}; }).filter(t=>t.questions.length);
  for(let n=topics.reduce((s,t)=>s+t.questions.length,0);n>OWN_LIMIT.qMax;n--) topics.reduce((a,b)=>b.questions.length>a.questions.length?b:a).questions.pop();
  const cases=take(x.cases,true).slice(0,OWN_LIMIT.caseMax), n=topics.reduce((s,t)=>s+t.questions.length,0);
  if(n<OWN_LIMIT.qMin||cases.length<OWN_LIMIT.caseMin){ issues.unshift({guest:concept,msg:n<OWN_LIMIT.qMin?`쓸 수 있는 일반 문제가 ${n}개뿐이라 손님을 못 만듦(${OWN_LIMIT.qMin}개 이상)`:"사례 문제(cases)가 없어 손님을 못 만듦"}); return null; }
  const name=(v,d)=>ownText(v,OWN_LIMIT.name)||ownText(d,OWN_LIMIT.name), L=(list,k)=>ownObj(ownArr(list)[k]), lv=Number(x.level);
  return {concept,summary:ownText(x.summary,OWN_LIMIT.summary)||`${concept}에 대해 정리한 노트.`,level:[1,2,3].includes(lv)?lv:2,shape:OWN_SHAPES.includes(x.shape)?x.shape:"stages",topics,cases,
    attacks:["되묻는 말","뒤섞인 기억","빈칸의 함정"].map((d,k)=>name(ownArr(x.attacks)[k],d)),bigAttack:name(x.bigAttack,"통째로 잊은 밤"),
    cards:["첫 줄","갈피","마침표"].map((d,k)=>({name:name(L(x.cards,k).name,`${concept}의 ${d}`),flavor:ownText(L(x.cards,k).flavor,OWN_LIMIT.line)||`${concept}, 한 번 더 읽는다.`})),
    coat:name(x.coat,`${concept}의 장서복`),gifts:["조각","매듭","표식"].map((d,k)=>({name:name(L(x.gifts,k).name,`${concept}의 ${d}`),text:ownText(L(x.gifts,k).text,OWN_LIMIT.line)||`${concept}에서 떨어져 나온 것.`})),
    imprint:name(x.imprint,`${concept}의 책`)}; }
/* 붙여넣은 글 → {subject, guests, issues:[{guest, msg}], cut}. 던지지 않는다. 내보낸 파일({packs:[{subject,guests}]})도 읽고, 이때 손님마다 subject 가 붙는다 */
function ownParse(text){
  const out={subject:"내 공부",guests:[],issues:[],cut:false}, no=msg=>{ out.issues.push({guest:null,msg}); return out; };
  text=typeof text==="string"?text:""; if(!text.trim()) return no("붙여넣은 글이 없음"); if(text.length>(/^\s*\{[^[]{0,80}"packs"/.test(text)?OWN_LIMIT.file:OWN_LIMIT.text)) return no("글이 너무 김. 손님을 나눠서 받기");
  let r; try{ r=ownRead(text); }catch(e){ return no("답을 읽지 못함. AI의 답 전체를 그대로 붙여넣기"); }
  /* 덩어리마다 과목 하나. 손님만 따로 준 덩어리는 앞 과목을 잇고, 지시문의 보기(「개념 이름」)는 버린다 */
  const src=[]; let packs=false; for(const v of r.list.map(ownObj)){ if(Array.isArray(v.packs)){ packs=true; src.push(...v.packs.map(ownObj)); continue; }
    const guests=(Array.isArray(v.guests)?v.guests:v.concept&&v.topics?[v]:[]).filter(g=>ownObj(g).concept!=="개념 이름"); if(guests.length) src.push({subject:v.guests?v.subject:null,guests}); }
  out.cut=r.cut; const S=[]; for(const p of src) S.push(ownText(p.subject,OWN_LIMIT.name)||S.at(-1)||out.subject); if(S.length) out.subject=S[0]; const many=new Set(S).size>1||packs;
  if(!src.some(p=>ownArr(p.guests).length)) return no(r.cut?"답이 중간에 잘려 온전한 손님이 없음":"답에 손님(guests)이 없음. AI의 답 전체를 그대로 붙여넣기");
  const names=new Set();
  const total=src.reduce((n,p)=>n+ownArr(p.guests).length,0); let room=packs?Infinity:OWN_LIMIT.paste; if(total>room) no(`손님은 한 번에 ${room}명까지라 뒤의 ${total-room}명은 뺌`);
  for(const [k,p] of src.entries()){ const subject=S[k], list=ownArr(p.guests).slice(0,room); room-=list.length;
    for(const x of list){ const g=ownGuest(x,out.issues); if(!g) continue; const key=(many?subject:"")+"|"+g.concept; if(names.has(key)){ out.issues.push({guest:g.concept,msg:"같은 개념의 손님이 두 번 있어 하나만 씀"}); continue; } names.add(key); out.guests.push(many?{...g,subject}:g); } }
  if(r.cut) no("답이 중간에 잘렸음. 빠진 손님만 다시 받기");
  return out; }
/* AI 에 다시 줄 수정 요청문. 고칠 것이 없으면 빈 글 */
function ownFixText(r){ if(!r||!r.issues.length) return "";
  return "방금 준 JSON 에 고칠 곳이 있어. 아래를 고쳐서, 처음에 알려 준 모양 그대로 JSON 전체를 다시 줘. JSON 말고 다른 말은 쓰지 마. 노트에 없는 사실은 더하지 마.\n"+r.issues.map(i=>`- ${i.guest?`[${i.guest}] `:""}${i.msg}`).join("\n"); }
