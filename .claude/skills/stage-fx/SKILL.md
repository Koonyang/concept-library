---
name: stage-fx
description: 무대(3D) 이펙트·연출을 새로 만들거나 고칠 때 따르는 원칙과 절차 — 책장 전용 연출, 전설·등급 연출, 타격·피격 이펙트, 컷신, 이펙트용 Blender 모델. "이펙트 만들어", "연출 고쳐", "전설 책장 연출", "타격감", "이펙트가 별로야" 같은 요청이나, js/stage/fx.js·legend.js·moves.js 의 연출을 손볼 때 쓴다.
---

# 무대 이펙트·연출 만들기 (2026-12-10 큐 양)

이펙트는 그림이 아니라 **연출**이다. 만들기 전에 아래를 먼저 정하고(짧게 적어 두고) 시작한다.

## 1. 먼저 정할 것
1. **나타나고 사라지는 방식** — 디졸브·페이드·조여듦·떠오름 등 시간을 두고 바뀐다. 한 프레임 번쩍하고 끝나는 것 금지.
2. **무엇을 어떤 방법으로 표현하나** — 이펙트가 나타나서 "무엇을 하는지"가 보여야 한다.
   예: 상대 몸 크기로 나타나 → 조여들며 → 상대 동작이 멈춤 = 자물쇠로 잠그는 연출.
3. **단계가 여럿이면 단계마다 다른 역할** — 주사위 3개면 같은 이펙트 3번이 아니라 하나씩 쌓이고 마지막에 맺는다.
   지는 단계(실패)도 다르게 보인다(예: 띠가 금 가며 부서짐).
4. **크기는 상대 몸 기준** — 화면을 덮지 않게. 큰 번쩍임·화면 고리보다 몸에 붙은 연출.
5. **쓰는 쪽 모션도 같이** — 이펙트만 특수하고 동작은 밋밋하면 안 된다(예: 잠글 때 사서 `Spellcast_Long`).
6. **박자** — 단계 사이·마무리 시간이 연출을 읽을 만큼 길게. 빨리 감기(탭)는 기다리지 않고, 건너뛰기(길게 누르기)는 바로 치우고 정지 등도 푼다.

## 2. 만들기
- **먼저 조립 세트로**: `js/stage/compose.js` 의 `PAGE_RIGS["책장 id"] = composeRig({parts, beats, lose, finish…})`. 나타남·움직임·부서짐·잔상·멈칫·흔들림·카메라·소리·바닥 고리를 시각표로 적으면 박자·빨리 감기·건너뛰기·정리·셰이더 데우기가 저절로 맞는다. 본보기 `tests/fixtures/compose-sample.js`, 확인 `node tools/shot.mjs compose:<책장 id>`. 부품으로 안 되는 표현만 `CUES` 에 한 줄 더하거나 `legend.js` 처럼 손으로 짠다.
- 모델은 **Blender(`bpy` 모듈, python3)** 로 디테일 있게: 스크립트를 `tools/assets/blender/` 에, 결과 GLB 는 `assets/models/fx/`, meshopt 압축 `node tools/assets/pack.mjs <glb>`. package.json 에 `assets:…` 스크립트.
  Blender 미리보기는 Cycles CPU 로 렌더(이 환경엔 GPU 없음).
- 예시 구현: `js/stage/legend.js`(교환 내내 이어지는 장치 `LEGEND_RIGS`, 디졸브 재질, 상대만 정지 `f.frozenUntil`, 실제 시계 `o.clock`), 모델 `tools/assets/blender/legend-seal.py`.
- 새 재질 셰이더는 `stage-play.js warmFx` 에 넣어 미리 데운다(처음 쓸 때 멈칫 방지).
- 새 에셋은 `CREDITS.md`·`LICENSES.md` 에 적는다.

## 3. 확인
- 한 장면이 아니라 **순간별 스크린샷 여러 장**으로 흐름 전체를 본다: `tools/shot.mjs` 에 장면을 추가(예: `node tools/shot.mjs legend` = 9 순간), 여러 장을 한 장으로 붙여 Read.
  볼 것: 나타남 → 표현 → 단계별 차이 → 맺음 → 사라짐, 크기가 화면을 가리지 않는지, 너무 밝게 타지 않는지.
- `tests/stage-fx.test.mjs` 에 단계 수·정지·길이·빨리 감기·건너뛰기·새 셰이더 없음 검사를 넣는다.
- `docs/ui.md` 7절에 한 줄, 새 결정은 `docs/decisions.md` 무대·배치 절에 한 줄.
