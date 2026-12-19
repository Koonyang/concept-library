#!/usr/bin/env node
/* 한국어 응답 지키기(2026-12-20 큐 양: 영어로 보고한 일이 있었음).
   Stop 훅: 이번 턴(마지막 사람 메시지 뒤)에 Claude 가 화면에 쓴 글 중 영어가 주인 글이 있으면 멈추지 못하게 막고,
   한국어로 다시 쓰라고 돌려보낸다. 코드 블록·`인라인 코드`·주소·파일 경로는 세지 않는다.
   stop_hook_active 면(이미 한 번 돌려보냄) 그냥 통과 — 무한 반복 방지.
   직접 시험: node .claude/hooks/korean-only.mjs --test "문장" */
import fs from "node:fs";

const strip = t => t
  .replace(/```[\s\S]*?```/g, " ")
  .replace(/`[^`]*`/g, " ")
  .replace(/https?:\/\/\S+/g, " ")
  .replace(/[\w.\-/]+\.(?:m?js|json|md|html|css|png|sh|py)\b/g, " ")
  .replace(/\b(?:library-\d+[a-z]+|claude\/[\w-]+)\b/g, " ");

/* 영어가 주인인가: 한글 글자 수 vs 라틴 낱말 글자 수 */
function englishy(text) {
  const t = strip(text), ko = (t.match(/[가-힣]/g) || []).length, en = (t.match(/[A-Za-z]/g) || []).length;
  if (ko + en < 25) return false;          /* 너무 짧은 글은 넘어감 */
  return en > ko * 2;                       /* 라틴 글자가 한글의 두 배 넘으면 영어 글 */
}

if (process.argv[2] === "--test") { console.log(englishy(process.argv.slice(3).join(" ")) ? "영어" : "통과"); process.exit(0); }

let input = ""; for await (const c of process.stdin) input += c;
let h; try { h = JSON.parse(input); } catch { process.exit(0); }
if (h.stop_hook_active || !h.transcript_path || !fs.existsSync(h.transcript_path)) process.exit(0);

const lines = fs.readFileSync(h.transcript_path, "utf8").trim().split("\n");
const texts = [];
for (let i = lines.length - 1; i >= 0; i--) {
  let e; try { e = JSON.parse(lines[i]); } catch { continue; }
  const c = e.message && e.message.content;
  if (e.type === "user") {
    const human = typeof c === "string" || (Array.isArray(c) && c.some(b => b.type === "text"));
    if (human && !e.isMeta && !e.isSidechain) break;   /* 사람 메시지까지 거슬러 올라감 */
    continue;
  }
  if (e.type === "assistant" && Array.isArray(c) && !e.isSidechain)
    for (const b of c) if (b.type === "text" && b.text) texts.push(b.text);
}
const bad = texts.filter(englishy);
if (!bad.length) process.exit(0);
const sample = strip(bad[0]).replace(/\s+/g, " ").trim().slice(0, 80);
console.log(JSON.stringify({
  decision: "block",
  reason: `이번 턴에 영어로 쓴 글이 ${bad.length}개 있다(예: "${sample}…"). 큐 양에게 보내는 글은 늘 한국어다. 마지막 보고를 한국어로 다시 써서 끝내라(코드·명령·파일 이름만 그대로).`
}));
