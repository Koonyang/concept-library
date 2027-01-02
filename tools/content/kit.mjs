/* 새 손님 만들 때 읽는 표(2026-12-31 큐 양: 문서 요약본). 요령은 docs/guest-kit.md, 자주 바뀌는 목록은 여기서 코드를 읽어 그때그때 뽑는다(낡지 않게).
   node tools/content/kit.mjs            효과·기믹·각인 부품 + 빈 번호·모델·겹침 피하기 표
   node tools/content/kit.mjs lore <1|2|3>  그 사서 말투의 가장 최근 손님 이야기 한 편
   node tools/content/kit.mjs counts     손님을 다 넣은 뒤: 시험에 적힌 개수 기대값과 지금 데이터의 값(맞출 줄 번호)
   node tools/content/kit.mjs --stamp    원본을 고쳐 docs/guest-kit.md 를 맞춘 뒤, 맞췄다는 표시 갱신 */
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { ROOT, loadCore } from "../lib/core.mjs";
const rd = f => readFileSync(join(ROOT, f), "utf8"), KIT = "docs/guest-kit.md", [cmd = "", arg] = process.argv.slice(2);

/* 요약본의 원본들. 바뀌면 요약본도 봐야 한다 */
const SOURCES = ["docs/lore.md", "docs/writing-craft.md", "js/stage/compose.js"];
const hash = f => createHash("sha1").update(rd(f)).digest("hex").slice(0, 8), STAMP = /<!-- 원본: (.*?) -->/;
const stampNow = () => SOURCES.map(f => `${f}=${hash(f)}`).join(" ");
if (cmd === "--stamp") { const s = rd(KIT); if (!STAMP.test(s)) { console.error("표시 줄이 없음"); process.exit(1); } writeFileSync(join(ROOT, KIT), s.replace(STAMP, `<!-- 원본: ${stampNow()} -->`)); console.log("표시 갱신"); process.exit(0); }
{ const m = rd(KIT).match(STAMP), old = Object.fromEntries((m ? m[1] : "").split(" ").map(x => x.split("="))), ch = SOURCES.filter(f => old[f] !== hash(f));
  if (ch.length) console.log(`⚠ 요약본 뒤에 원본이 바뀜: ${ch.join(", ")} → git log 로 바뀐 곳만 보고 ${KIT} 를 맞춘 뒤 --stamp\n`); }

const { run } = loadCore(), J = code => JSON.parse(run(`JSON.stringify(${code})`));
const LORE = new Function(rd("assets/data/lore.js") + ";return GUEST_LORE")();
const guests = J("WEAK_POINTS"), last = guests.slice(-6), tally = L => Object.entries(L.filter(Boolean).reduce((o, x) => (o[x] = (o[x] || 0) + 1, o), {})).sort((a, b) => b[1] - a[1]).map(([k, n]) => k + (n > 1 ? "×" + n : "")).join(" ");
const P = (...a) => console.log(...a);

if (cmd === "lore") {
  const id = guests.map(g => g.id).filter(k => LORE[k] && String(LORE[k].narrator) === arg).pop(); if (!id) { P("lore <1|2|3>"); process.exit(1); }
  P(`${id} (${arg}번 사서)`); P(JSON.stringify(LORE[id], null, 1)); process.exit(0);
}
if (cmd === "counts") {
  const ids = [...new Set(guests.filter(g => g.gimmick && !g.boss).flatMap(g => Object.keys(g.gimmick).flatMap(k => k === "rules" ? g.gimmick.rules.map(r => "rule-" + r.id) : [k])))].sort().join();
  const eff = J("EGO_GIFTS.filter(g=>g.eff).length");
  const see = (f, re, now) => rd(f).split("\n").forEach((l, i) => { for (const m of l.matchAll(re)) P(`${m[1] === String(now) ? "  맞음" : "✎ 고침"} ${f}:${i + 1}  적힌 값 ${m[1]}${m[1] === String(now) ? "" : "  →  " + now}`); });
  see("tests/core.test.mjs", /gmr\.ids==="([^"]+)"/g, ids); see("tests/gifts.test.mjs", /d\.nEff===(\d+)/g, eff); see("tests/gifts.test.mjs", /data: (\d+) eff/g, eff);
  see("tests/own.test.mjs", /WEAK_POINTS\.length"\) === (\d+)/g, guests.length);
  { const m = rd("tests/library.test.mjs").match(/c0\.join\(\)==="(\d+),(\d+),(\d+)"/), n = J("Object.keys(IMPRINTS).length"); if (m) see("tests/library.test.mjs", /c0\.join\(\)==="\d+,(\d+),/g, n - m[1]); }
  P("그 밖: 손님 목록 화면이 바뀌므로 npm run visual 뒤 diff 를 보고 -- --update floors review"); process.exit(0);
}

P("# 부품 (코드에서 뽑음. 없는 종류가 꼭 필요할 때만 js/core/effects.js·gimmick.js·imprint.js 머리말을 읽는다)");
P("\n## 상태: id 이름 · 1중첩 세기 · 뜻 (★ = 바로 켜지고 남음, 없으면 다음 막 한 막)");
P(run(`Object.entries(MB_STATUS).map(([k,s])=>k+" "+s.name+(s.now?"★":"")+" · "+(k==="bleed"?"1이면 .25, 2면 .5, 3↑ .6":s.worth)+" · "+s.text).join("\\n")`));
P("\n## 책장 fx:[{on, …}] 한 줄에 효과 하나. on 확률 use 1 · hit .6 · win .5 · lose .5. (적) = 적 책장도 됨. = 뒤는 손패 글 · 세기(확률 곱하기 전)");
P(run(`(()=>{ const S={give:{give:"frag",n:1},light:{light:1},nextLight:{nextLight:1},draw:{draw:1},place:{place:"…"},relay:{relay:true},lend:{lend:true},pet:{pet:2},heal:{heal:2},calm:{calm:2},cleanse:{cleanse:1},shift:{shift:true},spread:{spread:"bleed"},detonate:{detonate:"bleed",k:2},steal:{steal:true}}, kw=id=>MB_STATUS[id].name, pg={dice:[{type:"참격",min:2,max:6}]};
  return FX_KINDS.map(k=>{ const f=S[k]||{[k]:1}; let t="?",w="?"; try{ t=PAGE_FX[k].tag(f,"",kw)||"-"; w=+PAGE_FX[k].worth(f,pg).toFixed(2); }catch(e){} return JSON.stringify(f).replace(/"(\\w+)":/g,"$1:")+(PAGE_FX[k].foe?" (적)":"")+" = "+t+" · "+w; }).join("\\n"); })()`));
P(`give 는 to:"self" 면 나에게. 그 밖의 책장 칸: counter:true 반격 · entrust:{cap} 맡겨 두기 · dice[].boom:n 폭주 n(최댓값이면 더 굴려 더함, n 번까지) · boundary 경계`);
P("\n## 책장 power:{when,n,add} 모든 주사위 +add · 확률 어림 / 주사위 성질");
P(run(`Object.entries(PAGE_POWER).map(([k,W])=>k+" = "+W.tag({n:2,add:1})+" · "+W.p).join("\\n")+"\\n"+DIE_KINDS.map(k=>"주사위 "+k+" = "+DIE_FX[k].tag({[k]:1})).join(" / ")`));
P(`\n## 적 기믹 gimmick:{rules:[{id,name,key?,when:{…},do:{…},answer?:"any"|"wrong",once?}]} — 여러 when 은 모두 서야 함`);
P("when: " + run(`Object.entries(GM_WHEN).map(([k,W])=>{ const v={hpBelow:.5,hpAbove:.5,weary:.5,type:"참격",status:"bleed"}[k]??2; return k+(W.deep?"*":"")+" "+W.tx(v); }).join(" / ")`));
P("  (* = 난이도 2↑에선 정답이어도 더 좁은 조건에서 켜짐. 없는 것은 정답이면 풀림)");
P("do: " + run(`Object.entries(GM_DO).map(([k,D])=>{ const v={heal:.1,calm:.1,mend:.1,give:{st:"prot",n:1},spawn:{n:1,hp:.3,name:"이름",model:"…"}}[k]??1; return k+" "+D.tx(v); }).join(" / ")`));
P("이름 있는 종류(이미 한 손님씩 씀): " + run(`Object.keys(GM_KINDS).join(" ")`));
P(`\n## 각인 imprint:{name, good, stain, bad} 규칙 ① {on,n?,do,k,to?:"all"|"foe"} ② {dice:"전부|공격|방어|회피",when?,n?,k,only?:"min"|"max"} 또는 {foe:true,k,only}. k=[기본, 별 오른 값]`);
P("on: " + run(`Object.entries(IM_ON).map(([k,O])=>k+" "+O.tx(2)).join(" / ")`)); P("do: " + run(`Object.entries(IM_DO).map(([k,O])=>k+" "+O.tx(1)).join(" / ")`)); P("when: " + run(`Object.entries(IM_WHEN).map(([k,O])=>k+" "+O.tx(2).trim()).join(" / ")`));

P("\n# 자리와 겹침");
const nBook = readdirSync(join(ROOT, "assets/books")).map(f => +(f.match(/^book-(\d+)\.webp$/) || [])[1]).filter(Boolean), cnt = n => guests.filter(g => g.book === n).length, low = Math.min(...nBook.map(cnt));
P(`표지: 덜 쓴 번호 ${nBook.filter(n => cnt(n) === low).sort((a, b) => (b > 35) - (a > 35) || a - b).join(" ")} (${low}명씩 씀, 그림 목록은 요약본 6절)`);
const keys = J("KEY_PAGES"), pages = J("COMBAT_PAGES"), gifts = J("EGO_GIFTS");
P(`장서복 다음 coat: ${Math.max(...keys.map(k => k.coat || 0)) + 1}`);
const src = rd("js/stage/monsters.js"), { MONSTERS } = await import("data:text/javascript;charset=utf-8," + encodeURIComponent(src)), used = guests.flatMap(g => g.enemies.map(e => e.model)), K = {};
for (const [id, m] of Object.entries(MONSTERS)) (K[m.kind] = K[m.kind] || []).push(id + (used.includes(id) ? "·" : ""));
P("적 모델(· = 이미 쓴 적 있음, 그림 docs/monsters/<분류>.png 는 이름으로 못 고를 때 그 분류만):"); for (const k in K) P(`  ${k}: ${K[k].join(" ")}`);
P("\n최근 손님: id 난이도 | 색 외형 표지 서술사서 | 적 주사위(solo n)·모델 | 체력배율 | 기믹");
for (const g of last) P(`  ${g.id} ${g.weakness}${g.boss ? " 보스" : ""} | ${g.palette} ${g.archetype} ${g.accessory} ${g.book} ${LORE[g.id] ? LORE[g.id].narrator : "-"}번 | ${g.enemies.map(e => (e.solo ? "solo" + e.solo + " " : "") + (e.dice || (e.leader ? (g.weakness >= 3 ? 3 : 2) : 1)) + ":" + (e.model || "사람")).join(" ")} | ${g.enemyHpMul || 1} | ${g.gimmick ? Object.keys(g.gimmick).flatMap(k => k === "rules" ? g.gimmick.rules.map(r => `${r.name}{${Object.keys(r.when)}→${Object.keys(r.do)}}`) : [k]).join(", ") : "-"}`);
P("같은 층 색: " + J("FLOORS").map(f => `${f.id}(${tally(guests.filter(g => g.floorId === f.id).map(g => g.palette))})`).join(" "));
{ const n = [1, 2, 3].map(k => Object.values(LORE).filter(x => x.narrator === k).length); P(`서술 사서 편수: 1번 ${n[0]} · 2번 ${n[1]} · 3번 ${n[2]} (적은 쪽 + 성격)`); }
P("장서복 겉모습(모자/손/윗옷) 최근 8: " + keys.slice(-8).map(k => k.look ? `${k.id} ${k.look.hat || "-"}/${k.look.hand || "-"}/${k.look.top || k.look.model || "-"}+${(k.look.props || []).map(p => p.name)}` : k.id).join(" · "));
{ const vals = k => [...new Set(keys.map(x => x.look && x.look[k]).filter(Boolean))].join(" "); P(`  고를 수 있는 값(쓴 적 있는 것): hat ${vals("hat")} / hand ${vals("hand")} / top ${vals("top")}`); }
P("  소품 PROP_KIT: " + (rd("js/stage/props.js").match(/PROP_KIT = \[([^\]]+)/) || ["", ""])[1].replace(/["\s]/g, "").replace(/,/g, " "));
P("장서복 능력: " + tally(keys.map(k => k.perk === "none" ? null : k.perk)) + " / 전용(perk none) 최근: " + keys.filter(k => k.exclusivePage).slice(-4).map(k => `${k.id}→${k.exclusivePage} ${JSON.stringify(k.passive)}`).join(" · "));
P("기프트 그림 art: " + tally(gifts.map(g => g.art)));
P("기프트 조건→효과(적게 쓴 조합 고르기): " + tally(gifts.filter(g => g.eff).map(g => g.eff.on + "→" + g.eff.do)));
P("최근 각인: " + last.filter(g => J("IMPRINTS")[g.id]).map(g => { const c = J("IMPRINTS")[g.id]; return `${g.id} 「${c.name}」 good ${JSON.stringify(c.good)} stain ${JSON.stringify(c.stain)} bad ${JSON.stringify(c.bad)}`.replace(/"/g, ""); }).join("\n  "));
const rk = pages.filter(p => ["SR", "SSR"].includes(p.rarity)).slice(-10); P("최근 희귀 책장(연출·효과 겹치지 않게): " + rk.map(p => `${p.id}「${p.name}」 ${p.text}`).join(" / "));

P("\n# 연출 부품 (쓰는 법은 요약본 4절)");
const comp = rd("js/stage/compose.js"), block = (a, b) => comp.slice(comp.indexOf(a), comp.indexOf(b)), names = s => [...s.matchAll(/(?:^|[\s,{])([a-zA-Z]+): \((?:c, v)?\) =>/g)].map(m => m[1]).join(" ");
P("모양 shape: " + names(block("export const SHAPES", "/* 납작한 모양")));
P("큐: " + names(block("export const CUES", "/* 짜인 표 검사")));
P("소리 sound(이름): " + readdirSync(join(ROOT, "assets/audio/sfx")).filter(f => /^rig-/.test(f)).map(f => f.replace(/\.\w+$/, "")).join(" ") + " slab");
