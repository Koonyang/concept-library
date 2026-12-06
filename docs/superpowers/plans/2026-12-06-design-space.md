# 기믹 설계 공간 문서 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Claude가 기믹(엮임·새 종류)을 생각할 수 있는 범위를 넓히는 문서 `docs/design-space.md`를 만든다.

**Architecture:** 문서만. 웹 조사로 사례를 모으고, 설계서 6절 구성대로 쓰고, 기존 문서·스킬에서 길을 건다.

**Tech Stack:** Markdown, WebSearch/web-fetch.

**Spec:** `docs/superpowers/specs/2026-12-06-design-space-design.md`

## Global Constraints
- 코드·데이터 변경 없음. 큐 양 규칙(권한·묻는 기준) 그대로.
- 한국어, 쉬운 말. 사례마다 "우리 게임 말로 옮기면" 한 줄.
- 새 종류는 드물게(지금은 하나 둘) — 문서 절차에 명시.
- 문서만 바뀌므로 build 표시는 올리지 않는다.

## Review Focus
- 사례가 원작 규칙과 틀리지 않나(출처 링크로 확인 가능해야 함).
- 우리 화면 제약(844×390, 전투 UI 겹침 금지, 설명문 금지)을 연습 후보가 어기지 않나.
- `gimmicks.md`와 내용이 중복되지 않나(목록은 거기, 생각하는 법은 여기).
- 발상 무제한이 "구현도 묻지 않음"으로 읽히지 않나.
- 연습 후보가 퀴즈 축(이 게임만의 축)을 하나 이상 쓰나.

---

### Task 1: 사례 조사
- [ ] 새 종류 사례(카드 종류·판 위 물건·자원 체계)와 엮임 패턴 사례를 웹에서 모아 scratchpad 메모로. 사례마다 규칙 한 줄·무엇을 뒤집었나·출처 URL.
- [ ] 확인: 새 종류 사례 20개 이상, 엮임 패턴 8개 이상, 패턴마다 사례 2개 이상.

### Task 2: `docs/design-space.md` 작성
- [ ] 설계서 1~6절 구성대로 작성(생각의 범위 / 엮임 문법 / 새 종류 지도 / 사례집 / 지어내는 절차 / 연습 + 출처).
- [ ] 확인: Review Focus 다섯 줄을 문서에 대고 하나씩 점검.

### Task 3: 길 걸기 + 기록
- [ ] `docs/gimmicks.md` 머리·7절, `.claude/skills/add-lecture/SKILL.md` 기믹 단계, CLAUDE.md 문서 목록에 한 줄씩.
- [ ] `docs/decisions.md` 기믹 줄 근처에 한 줄(2026-12-06 발상 무제한·구현만 권한 규칙, 새 종류는 드물게).
- [ ] 커밋(한국어, 문서만) → 작업 브랜치 push.
