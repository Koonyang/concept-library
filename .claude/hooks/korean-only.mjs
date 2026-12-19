#!/usr/bin/env node
/* 한국어 응답 지키기(2026-12-20 큐 양: 영어로 보고한 일이 있었음).
   Stop 훅: 이번 턴의 마지막 보고(마지막 사람 메시지 뒤 Claude 의 마지막 글)가 영어가 주인이면 멈추지 못하게 막고,
   한국어로 다시 쓰라고 돌려보낸다. 작업 중 글은 영어여도 된다(2026-12-20 큐 양: 효율이 좋으면 괜찮음, 보고만 한국어). 코드 블록·`인라인 코드`·주소·파일 경로는 세지 않는다.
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
let last = null;
for (let i = lines.length - 1; i >= 0 && last === null; i--) {
  let e; try { e = JSON.parse(lines[i]); } catch { continue; }
  const c = e.message && e.message.content;
  if (e.type === "user") {
    const human = typeof c === "string" || (Array.isArray(c) && c.some(b => b.type === "text"));
    if (human && !e.isMeta && !e.isSidechain) break;   /* 이번 턴에 글이 없으면 검사할 것 없음 */
    continue;
  }
  if (e.type === "assistant" && Array.isArray(c) && !e.isSidechain) {
    const t = c.filter(b => b.type === "text" && b.text).map(b => b.text).join("\n");
    if (t.trim()) last = t;
  }
}
if (!last || !englishy(last)) process.exit(0);
const sample = strip(last).replace(/\s+/g, " ").trim().slice(0, 80);
console.log(JSON.stringify({
  decision: "block",
  reason: `마지막 보고가 영어다(예: "${sample}…"). 큐 양에게 하는 보고는 늘 한국어다(작업 중 글은 영어여도 됨). 보고를 한국어로 다시 써서 끝내라(코드·명령·파일 이름만 그대로).`
}));
