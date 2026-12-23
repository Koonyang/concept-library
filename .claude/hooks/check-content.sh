#!/usr/bin/env bash
# data.js·assets/data 를 고친 직후 내용 검사(check:content, 0.2초). 오류(✗)가 있을 때만 Claude 에게 돌려준다(exit 2).
# docs/design-space.md·gimmicks.md 를 고치면 tools/gimmick/ask.mjs selftest.
f=$(jq -r '.tool_input.file_path // .tool_response.filePath // empty')
cd "$(dirname "$0")/../.." || exit 0
# 기믹 문서를 고치면 질의 도구가 여전히 잘 자르는지(selftest, 0.1초). 실패할 때만 알림.
case "$f" in */docs/design-space.md|*/docs/gimmicks.md)
  out=$(node tools/gimmick/ask.mjs selftest 2>&1) && exit 0
  { echo "gimmick selftest 실패 — 기믹 문서 형식이 질의 도구와 어긋났다:"; echo "$out" | grep -E "✗|Error" | head -10; } >&2
  exit 2 ;;
esac
case "$f" in */js/core/data.js|*/js/core/guests/*|*/index.html|*/assets/data/*) ;; *) exit 0 ;; esac
out=$(node tools/content/check.mjs 2>&1) && exit 0
{ echo "check:content 실패 — 방금 고친 데이터에 오류가 있다:"; echo "$out" | grep -E "✗|Error|오류" | head -20; } >&2
exit 2
