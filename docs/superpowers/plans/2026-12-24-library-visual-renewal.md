# 도서관 비주얼 리뉴얼 계획

> 큐 양이 설계를 승인하고 바로 만들라고 함(2026-12-24). 이 대화에서 직접 만든다(executing-plans 방식).

**목표:** 중앙 홀과 도서관 탭 패널을 디테일 있는 공간·물건으로. **설계:** `docs/superpowers/specs/2026-12-24-library-visual-renewal-design.md`

**지킬 것:** 카메라·빛 수(세트 3)·`spots` 11곳·`furnace:{mouth,surge,heat}`·버튼 id·`data-*`·글 그대로 / 호출 ≤45, 홀 삼각형 ≤5만, glb ≤400KB / 실시간 그림자 끔 / 전투 무대·전투 화면은 바뀌지 않음(공용 `kit.js` 는 새 선택지만 더함)

**살필 위험:** glb 를 못 받아도 홀·소각이 돈다 · 사서가 새 소품에 박히지 않는다 · 돌려 본 뒤쪽에서도 불이 불로 보인다 · 층↔홀을 오가도 메모리가 안 샌다 · 긴 이름·많은 책에서 패널 글이 안 넘친다

- [ ] 1. 바닥: `sets/hall-floor.js` `hallFloor(g, shadows)` — 문장·쪽매·빛 웅덩이·접지 그림자를 캔버스 질감으로. `stage.test` 홀 삼각형 상한 5만.
- [ ] 2. 화로 불: `sets/hall-fire.js` `makeFire(at)` → `{update(t, heat)}` 셰이더 불꽃. `furnaceFire` 이름 유지.
- [ ] 3. 모델: `blender/hall-set.py` → `assets/models/sets/hall.glb`(`npm run assets:hall`), `sets/hall-models.js` `attachHall(g, K, list)`. 화로·난간·사다리·지구본·소품. 테스트: 받으면 붙고, 소품이 `spots`(반지름 0.45) 안에 없다.
- [ ] 4. 책 탭·각인 탭·공통 판(`library.js`·`style.css`).
- [ ] 5. 사서 탭·기프트 탭(`library-icons.js` 부위 그림 8개).
- [ ] 6. 전체 테스트·겹침 0·visual 기준·문서·배포.
