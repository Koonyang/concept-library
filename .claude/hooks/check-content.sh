#!/usr/bin/env bash
# data.js·assets/data 를 고친 직후 내용 검사(check:content, 0.2초). 오류(✗)가 있을 때만 Claude 에게 돌려준다(exit 2).
f=$(jq -r '.tool_input.file_path // .tool_response.filePath // empty')
case "$f" in */js/core/data.js|*/assets/data/*) ;; *) exit 0 ;; esac
cd "$(dirname "$0")/../.." || exit 0
out=$(node tools/content/check.mjs 2>&1) && exit 0
{ echo "check:content 실패 — 방금 고친 데이터에 오류가 있다:"; echo "$out" | grep -E "✗|Error|오류" | head -20; } >&2
exit 2
