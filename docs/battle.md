# 개념의 서고 — 전투/시스템 인수인계

전투 엔진(1:1, 다대다)과 저장 데이터, 밸런스, 테스트·시뮬 실행법. 화면 쪽은 `docs/ui.md`, 학습내용(손님·문제·적 무리 데이터)은 `docs/content.md`, 전체 그림·결정 기록은 `CLAUDE.md`, `docs/HANDOFF.md`, `docs/decisions.md` 를 본다.
규칙 코드는 `js/core/`(`data.js`·`engine.js`·`save.js`·`effects.js`·`battle.js`·`moon.js`·`api.js` …, 화면 없음, 일반 `<script>` 로 전역 공유). 공개 API 는 `api.js` 의 `Game`(3절). 아래 위치는 **함수/상수 이름**으로 적는다(줄번호는 자주 바뀜).
다대다 엔진은 2026-12-25에 나눴다: `effects.js` 상태·책장 효과 표 / `battle.js` 수치(`MB`)·전투 만들기·막 시작 / `quiz.js` 막 문제·답·숙달 별 / `assign.js` 배치·카드 정보 / `resolve.js` 막 풀기 / `place.js` 아공간 / `gimmick.js` 적 기믹 / `reward.js` 끝난 뒤.
 무대 그리기는 3D 무대 `js/stage/`(옛 `BattleStage` 는 `legacy/`).

## 1. 확정 규칙 (바꾸려면 큐 양 확인)

| 규칙 | 내용 | 코드 |
|---|---|---|
| 주사위 변동은 퍼센트 | 정답: 사서 주사위 양 끝 × (1 + right 0.20, 핵심 문제 keyRight 0.30) + 감정 단계 × emotionPer 0.05, 손님 −guestRight 0.20. 오답: 사서 −wrong 0.20(핵심 −keyWrong 0.30), 핵심 문제 오답일 때만 손님 +guestKeyWrong 0.20. 반올림, 변동 최소 1, 하한 1 | `COMBAT.pct`, `pctEnd`, `pctRange`, `playerDieRange`, `guestDieRange` |
| 정답 흐트러짐 배율 | 정답이면 사서→적 흐트러짐 피해 ×1.25(핵심 ×1.75). 적→사서는 ×1. 1:1·다대다 같음 | `COMBAT.correctStagger`, `COMBAT.keyCorrectStagger`, `resolveScene`(stMul) |
| 적 최대 3명 | 기본 `MB.ENEMY_MAX`=3. `guest.enemyMax`(1~5) 또는 `guest.manyEnemies===true`(→`MB.maxEnemies` 5)만 예외. 넘치면 우두머리는 남기고 나머지를 앞에서부터. 빠진 적의 문제는 남은 적에게 | `mbEnemyCap`, `mbCreate` |
| 분신·소환 (2026-12-23) | 규칙 `do.spawn` 이 부모 `parentId` 로 연결된 적을 막 끝에 세운다. 살아 있는 적은 4명까지(`spec.max`), 접대마다 한 번, 문제는 안 내고, 부모가 쓰러지면 흩어짐(`stay` 면 남음). 상태판은 부모 줄 안 한 줄 | `js/core/gimmick.js` `mbSpawn`, `mbSpawnFall`, 무대 `addUnits` |
| 문제 순서 | 처음엔 모든 문제를 한 번씩(살아 있는 적의 문제 먼저·그 안에서는 무작위(2026-12-02), 죽은 적의 문제는 산 적이 대신 냄) → 그다음 틀린 문제부터(틀린 순서) → 나머지 순환. 바로 앞 막과 같은 문제 반복 없음. 일반 객관식 보기는 매번 섞고 `alt`(바꿔 쓴 판)가 있으면 하나를 고름(`docs/content.md` 5절) | `mbNextQid`, `mbQOwner`, `mbPickQuestion`, `mbPrepQ`, `mbQVariant`, `mb.qs` |
| 오답 막 벌점 | 다대다 전용. 오답 막에 사서가 받는 피해 체력 ×`MB.WRONG.hp`(2.3), 흐트러짐 ×`MB.WRONG.st`(2). `COMBAT.pct` 는 건드리지 않음 | `MB.WRONG`, `resolveScene`(pTaken) |
| 기프트 조건부 효과 | (2026-12-12) 초반 18개는 수치(`perk`), 나머지 45개는 `eff`: 막마다 한 번, 답(correct·key·wrong·combo)·교환(win·lose·hit·hurt·break·kill)·막 시작(low)에 체력/흐트러짐 회복·다음 막 빛/책장·감정·상태 1. 사서 한 명은 한 막에 하나만. 선명(재방문 승리 7일 또는 3종 착용)이면 자기 쪽 효과 +1(상대 쪽 그대로), 그 세트는 setBonus 대신. 시뮬(N=60, 사서 3·정답률 30%): 없음 20 · 수치 8개 22 · 조건부 8개 31 · 모두 선명 36. 화면엔 사서 빛만(`giftPings`) | `giftEffects`, `giftVivid`, `mbGiftFire`, `EGO_GIFT_RULES.vividDays` |
| 레벨 없음 | 사서 레벨·경험치 제거. 성장은 책장·핵심 책장(장서복)·기프트만. 1:1 사서 HP 100·흐트러짐 26 고정(+기프트·장서복) | `COMBAT.playerStartHp`, `COMBAT.playerStagger`, `playerStaggerMax`, `effectiveMaxHp` |
| PACE 꺼짐 | 판 길이 보정 hold(우두머리 버팀)·drain(양쪽 체력 감소)는 따로 켜는 스위치, 둘 다 기본 `false`. 밸런스는 HP만으로 | `MB.PACE`, `mbPaceHold`, `mbPaceDrain` |
| 피해 = 주사위 값 | (2026-11-19) 숨은 배율 없음. 체력 피해 = `max(1, floor(값 × TIER[상성] × 이름 있는 보정))`. 보정은 상성 TIER(흐트러진 동안 치명 ×2), 사서→적 기프트·장서복 `dmgPct`, 적→사서 오답 막 `MB.WRONG`, 방어에 막히면 차이만. 정답/오답은 주사위 범위(`COMBAT.pct`)로, 흐트러짐은 정답 배율·`staggerPct`. 체력·흐트러짐도 주사위 단위(예전 `MB.SCALE_ENEMY` 1명 20·2명 10·3명 7 없앰) | `resolveScene`, `hitUnit`, `mbResolveNext` |
| 적 크기 ≈ 사서 크기 (2026-12-09) | Ruina 정렬: 사서 수 보정 없음, 적은 손님마다 고정(사서 3명 기준). 사서 한 방 중앙 ≈ 그 적 최대 체력 7~16%(7~10방), 꽉 찬 적 한 방 사망 ≤5%. 옛 A안(3~4방)은 폐기 | `MB.HP`, `MB.KEY_BASE`, `KEY_PAGES[].stats`, `tools/sim/balance.mjs` |

## 2. 엔진 구조

### 1:1 (기존 접대)
- 한 막 = `runScene(o)` → 합 풀기는 `resolveScene(o)`. 화면은 `renderBattle`, 결과는 `showWin`/`showLose`.
- `resolveScene({P,G,pDice,gDice,correct,isKey,rng,mods,emotion, dmgScale?,pScale?,pTaken?,stMul?,pRangeFn?,gRangeFn?})` → `steps[]`.
  두 쪽 주사위를 포인터로 맞붙인다. 공격 대 공격은 큰 쪽이 그 값만큼 때림, 방어는 차이만큼 줄여 받거나(지면) 상대 흐트러짐(이기면), 회피는 공격 주사위를 상대로 이기면 흐트러짐 회복, 이기거나 **비기면 주사위가 남아** 다음 상대 주사위와 다시 합(`keeps`, 다음 단계 `reused`), 지면 깨진다. 그 밖의 비김(공격이 낀 합)은 **같은 두 주사위를 다시 굴린다**(`st.reroll`, 다음 단계 `st.retry`, 최대 `TIE_REROLLS`=3번, 그다음 비기면 둘 다 소모 · 2026-11-25).
  맞설 상대 주사위가 없어 안 쓰인 방어·회피와 안 깨진 회피는 `steps.keptP`/`keptG`(책장 안 주사위 번호 배열, 첫 번째는 `heldP`/`heldG`)로 돌려준다(굴리지 않음, 2027-01-01). `o.pHeld`/`o.gHeld`(번호나 배열)를 주면 그쪽은 그 수비 주사위들만으로 처음부터 `reused` 로 맞서고, 상대의 수비 주사위는 서로 쓰지 않고 지나친다.
  각 step: `{pd:{type,roll,reused,keeps}|null, gd:{…}|null, outcome:"P"|"G"|"tie"|"none", events:[{kind:"hit"|"stag"|"recover",target:"P"|"G",hp,st,newStag,…}], newStag:[], pRange, gRange, pIdx, gIdx, snap}`.
  `pTaken` 은 다대다 오답 막만 넘긴다. `dmgScale`/`pScale` 은 옵션으로만 남아 있고 지금은 아무도 안 넘긴다(=1).
- 피해 계산: `hitUnit`(저항 `TIER`·`resTier`), `stagOnly`, `recoverSt`. 손님 키트: `guestCombat`(`ARCH_COMBAT` + `GUEST_COMBAT` + `GUEST_SCALE`).

### 다대다 (기본 모드, `?multi=0` 이면 1:1)
막 순서: `question` → `assign` → `resolve` → 다음 막 또는 `end`. 상태는 `mb`(전역), 공개 모양은 `window.__studyGame.battle`(= `mb.battle`).

| 단계 | 함수 |
|---|---|
| 설정값 | `MB` (`HP`, `DICE`, `PACE`, `WRONG`, `ENEMY_MAX`, 속도 등), 기믹 훅 `MB_HOOKS` |
| 체력 | `mbQuestionCount`, `mbEnemyHpTotal`, `mbEnemyQ`, `mbEnemyCtx`, `mbAllyStats`, `enemyStats` |
| 연속 정답 콤보 | `mb.combo`(mbAnswer 에서 정답 +1·오답 0), `COMBO={at:3,bonus:1}` → 사서 주사위 범위 +1(`wrap`·`mbCardInfo`). `Game.battle.combo()` |
| 숙달·재방문 | `save.mastery[gid]={stars,at,due}`, `masteryOf`·`masteryAfterWin`(battleSettle 에서), `MASTERY`(data.js). 예전 저장의 정복 손님은 ★1·바로 다시 찾아옴. `Game.mastery(gid)`, 결과 `result.mastery={before,after,acc 이번 정답률,need 다음 별 기준,from 아직 이르면 받을 수 있는 때}`(졌으면 앞 둘만), 별로 달라진 각인 `Game.imprint.change(gid,전,후)`, `result.revisit` |
| 흐트러진 적 | 방어·회피 책장도 댈 수 있음. 막 진행 중 흐트러진 적 상대로 방어·회피만 남은 교환은 `ev.idle=true` → 화면은 합 패널·무대 연출 없이 넘김(책장 효과는 적용) |
| 만들기 | `mbCreate`(사서·적 유닛, 적 수 상한 `mbEnemyCap`, 몸 `enemyBody`/`ENEMY_BODY`), `mbQuestionPool`, 적 유닛 `model`(= `enemies[i].model`, 겉모습 전용, 없으면 null) |
| 막 시작 | `mbStartScene`(주사위 굴림 `mbRollDice`, 적 목표 `mbRelink`, 문제 `mbPickQuestion`/`mbNextQid`/`mbPrepQ`) |
| 문제 | `mbAnswer`(정답이면 사서마다 감정 코인 `MB.EMO.quiz`), 화면 쪽 `mbAnswerUI`, `mbShowQuestion` |
| 감정(2026-12-12 라오루식) | `MB.EMO={need:[6,8,10,12,14],quiz:1,enemyDieAt:4}`. 교환마다 `mbCoin`(합 한 줄 승패·체력 피해 주고받기·처치/같은 편 쓰러짐, 사서·적 모두), 막 끝 `mbEmoLevel`(넘친 코인 이어짐). 유닛 필드 `emotionCharge`(모은 코인)·`chargesPerEmotion`(이번 단계 필요 코인)·`emoPos`·`emoNeg`. 사서 단계마다 최대 빛·다음 막 빛·책장 +1, 감정 `emoDieAt`(4)부터 속도 주사위 +1, 적은 `enemyDieAt`(4)부터 +1. 시뮬 `HPO='{"EMO":{"need":[…]}}'` |
| 배치 | `mbAssign`, `mbUnassign`, `mbIsClash`, `mbUsable`, `mbCardInfo`, `mbQState` |
| 풀기 | `mbResolveBegin` → `mbResolveNext`(교환 하나: `resolveScene` 호출 → 단계 필드 붙이기) → `mbResolveEnd`. 한 번에: `mbResolve`. 연출 포함: `mbRunResolve`(교환마다 `BattleStage.clash(ev,{fast})` Promise 를 기다림) |
| 끝 | `mbFinish`(승: 책 획득·첫 정복 기록, 패: phase lose) |
| 화면 연결 | `beginMultiReception`, `mbRefresh`, `mbStageOpts`, `mbPaintStats`, `mbStatRow`, `mbShowStepEvents` |

### 다대다 체력 공식 (`MB.HP`, 지금 값 — 2026-12-09 Ruina 정렬)
모든 숫자는 주사위 단위(숨은 배율 없음). 사서 수는 어떤 수치에도 들어가지 않는다. 설계서 `docs/superpowers/specs/2026-12-09-ruina-alignment-design.md`.
- 사서 = 장서복 능력치 `KEY_PAGES[].stats {hp, st, speed, dice}`(없으면 `MB.KEY_BASE` 60 / 25 / 2~5 / 2) + 기프트·장서복 효과 hp. 층이 뒤일수록 체력 65→70→75, 속도 2~5→2~6→3~6. 감정 `MB.emoDieAt`(4) 이상이면 속도 주사위 +1(최대 `allyDiceMax` 4). `keyStats`, `libKeyStats`, `mbAllyStats`.
- 적 하나: `hp = max(minHp, round((unitHp 28 + perQ 1 × 그 적이 맡은 문제 수) × (우두머리 leaderHp 1.2) × weakHp[w] {1:1,2:1,3:0.95} × (1 + floorStep 0.05 × 층 순서) × guest.enemyHpMul))`. 흐트러짐 = `max(minSt, round(hp × leaderSt 1.1 | followerSt 0.7))`. `mbEnemyHp`.
  `enemyHpMul` 은 기믹이 무거운 손님만: property-theft 0.85(헷갈림 쌍), theft-intent 0.72(밤 막). (옛 0.5~0.65 는 사서 체력 상한 qMax 때문이었음 — 없앰)
- 적 주사위: 손님 키트 값 × `MB.DICE.scale[w] {1:1, 2:1, 3:1.15} / GUEST_SCALE[w]`, 큰 공격 ×bigScale 0.9. 주사위 수: 우두머리 `leaderDice[w]` {1:2, 2:2, 3:3}, 졸개 `followerDice` 1. `enemies[].dice`(1~5)가 있으면 그 값(`mbEnemyDice`, 12-28). 홀로 선 적(`e.solo=n`, 12-21)은 체력 `(unitHp×n + perQ×문제)×(leaderHp+n−1)/n`, 흐트러짐 비율은 우두머리·졸개 가중평균, 주사위 우두머리 + (n−1)×졸개(최대 `soloMax` 5).
- **적합**(2026-12-31, `data.js` `keyFits`·`pageFit`): 입은 장서복이 나오는 손님 책의 책장은 주사위 +1(`FIT_ADD`, 방어·회피 포함, 펫·넘겨받은 주사위 빼고). 보스 책장은 없음. 전투는 `mb.x[id].keyId`, 화면은 `cardInfo().fit`·`Game.deck.fit(id)`.
- 장서복 효과(passive, 최신 5벌): `KEY_PAGES[].passive` — selfBleed·bleedPlus(밤과 낮), heavyDraw(타인 점유), guardAdd·guardWinStr(주거의 평온), focusAdd(쟁의 현장), exclusiveAdd·page·loseStr(위계와 위력). 주사위 범위는 `mbPassiveAdd`, 나머지는 `mbStartScene`(자기 출혈)·`mbResolveBegin`(책장 뽑기)·`mbResolveNext`(출혈 +·힘).

### 기믹 책장·상태 (2026-11-23)
책장(사서 `COMBAT_PAGES`·적 `GUEST_COMBAT[손님].pages/big`)에 선택 필드를 붙이면 숫자 말고 효과가 생긴다. 정의는 모두 `js/core/effects.js` 의 표.
- **새 효과는 표 한 칸**(2026-12-25): 상태 `MB_STATUS`(세기 `worth`·시뮬 값 `sim` 포함), 효과 `PAGE_FX`(`run` 발동 · `tag` 손패 글 · `worth` 책장 세기 · `sim` AI 값 · `foe` 적도 쓸 수 있나), 조건부 위력 `PAGE_POWER`, 발동 때 `FX_ON`. 엔진·손패 글·세기 검수·시뮬 AI·`check:content` 가 같은 표를 읽는다. 시험 `tests/effects.test.mjs` 가 모든 칸을 실제 교환에서 돌린다.
- `fx:[{on, give, n, to}|{on, light}]` — 교환 하나가 끝난 뒤 발동. `on`: `use`(굴림) · `hit`(상대 체력 피해) · `win`/`lose`(합 승패). `to:"self"` 면 자기, 아니면 상대.
  `{on, nextLight:±n}`(다음 막 빛 ±n, 막 시작 빛은 0 아래로 안 내려감) · `{on, draw:n}`(다음 막 책장 n장 더) — 빛 카드(2026-12-05). 사서만.
- 헷갈림 쌍 `guest.gimmick.confuse={pair:[적 key 둘], heal}`(2026-12-06): 쌍 한쪽이 낸 문제를 틀리면 살아 있는 다른 쪽이 최대 체력 × heal 회복. `battle.question.heal={unit,hp}` 를 화면이 머리 위에 띄움.
- 밤 막 `guest.gimmick.night={every, add}`(2026-12-09): every 번째 막마다 `battle.night=true`(상태판 "N막 · 밤"). 밤에 그 막 문제를 틀리면 적 주사위 최솟값·최댓값 +add(`cardInfo` 범위에도 반영).
- `costMod:(u,X,B)=>±n` — 조건부 비용(2026-12-30, 아직 쓰는 책장 없음). 적힌 비용 `cost` 에 더한다(최소 0). 지금 드는 빛은 `mbPageCost(u,P)`, `cardInfo` 는 `cost`(지금)·`baseCost`(적힌 값). 낸 빛은 주사위 `d.paid`, 되돌리면 그만큼만. 「빛 n 이상·이하 책장」 조건(각인·기믹·장서복)은 적힌 비용으로 본다.
- `power:{when, n, add}` — 조건이 맞으면 그 책장 주사위 모두 +add. `when`: `emotion`(감정 n 이상) · `lastFoe`(살아 있는 상대 하나) · `foeBleed`(상대 출혈).
- `counter:true` — 반격(사서만). 대상을 두지 않고(`ready()` 통과, 끌기 안 됨) 막 시작에 "남은 수비 주사위" 자리에 놓여, 그 사서를 일방 공격하는 교환에만 맞선다(`ev.counter`).
- **동료에게 건네는 책장**(2026-12-24, 사서만. 동료가 없으면 아무 일도 없다). 받는 사람은 규칙이 정한다.
  - `{on:"use", pet:n}` 곁눈(2026-12-29): 다음 막부터 n막 동안, 정답 막에 내 책장 끝에 관통 1~2 하나(`die.pet`, 연타 다음). 체력 피해를 주면 그 책장의 [적중] 상태 부여만 한 번 더(`mbPetBite`). 칩 `marks` 의 `pet`.
  - `{on:"hit", relay:true}` 합동 연타(`same-time-same-place`): 나 다음에 움직일 동료가 같은 적을 치면 내 마지막 공격 주사위의 굴린 값 절반(올림)이 그 책장 끝에 정해진 값으로 붙는다(`X.relay[die]`, `aDie/bDie.relay`). 다시 넘어가지 않고 힘·콤보·폭주를 받지 않는다.
  - `{on:"use", lend:true}` 빌려주기(`brief-borrowing`): 손패가 가장 적은 동료 `X.lentIn` 에 덮인 사본 → 다음 막 답에서 정답이면 손패, 오답이면 사라짐(`partyFx`). 사본 id 는 `id~copy`(`PAGE_BY` 에만, 열거 안 됨, `copyOf`). 비용은 같고 그 막이 끝나면 버린 더미 없이 사라진다.
  - `entrust:{cap}` 맡겨 두기(`left-in-keeping`): 대상 없이(`noTarget`) 제 속도 차례에 굴려 절반(올림, 최대 cap)을 `mb.entrust` 에 맡긴다. 이벤트 `kind:"entrust"`(a·b 없음, steps 빈 배열). 같은 종류 공격 주사위를 먼저 굴리는 동료가 더해 쓴다. 다음 막 끝까지, 한 번에 하나.
  - 시뮬(정답률 40%·사서 3·손님 6·1500판, 7장 덱에 2장씩): 기본 책장 65.9% · R 견줄 책장 76.8% · SR 견줄 책장 69.7% → 합동 연타 69.3 · 빌려주기 73.8 · 맡겨 두기 61.9(책장 +1 없음) → **67.6(책장 +1)**.
  - `ev.fx` 에 `relay·lend·entrust·claim`, 답 뒤 `Game.battle.partyFx()` 에 `open·gone`. 칩은 `Game.battle.marks(uid)`, 손패의 +N 은 `cardInfo.dice[].plus`.
- 상태 `u.status=[{id,stacks,pending}]`(최대 10): 출혈 `bleed`(바로, 공격 주사위를 굴릴 때마다 그만큼 체력 −, 1/3 감소, 막 끝 1/3 감소) · 다음 막에 켜지는 것: 마비 `para`(주사위 n개 최솟값) · 힘 `str`/허약 `feeble`(공격 주사위 ±) · 보호 `prot`/무방비 `frag`(맞을 때 체력 피해 ±, `hitUnit` 의 `m.flat`) · 신속 `haste`/속박 `bind`(속도 주사위 ±, 최소 1).
- **막이 바뀌어도 남는 상태 넷**(2026-12-25 작업장): 화상 `burn`(막 끝에 그 수만큼 체력 −, 절반으로, 쓰러뜨리지 않음 — `mbBurnTick`) · 덮개 `barrier`(맞을 때 체력 대신 깎임 — `mbBarrierOpen/Close`) · 표식 `mark`(이 상대를 노린 다음 공격 주사위 하나 +n, 쓰면 사라짐) · 집중 `focus`(2가 되면 다음 책장 주사위가 모두 최댓값). 키워드 **정화 n** `cleanse` 는 나쁜 상태(`bad:true`)만 지운다.
- **새 책장 효과**(2026-12-25): `heal:n` · `calm:n`(흐트러짐 회복) · `cleanse:n종` · `shift:true`(내 나쁜 상태를 상대에게) · `spread:"burn"`(다른 적에게 절반) · `detonate:"burn",k`(없애고 수×k 피해) · `steal:true`. 조건부 위력 `foeBad·hurt·combo·barrier·outnumbered`. 주사위 성질 `dice[].rise:n`(이 교환에서 이길수록 +n) · `dice[].carry:true`(앞 눈이 최솟값) · `dice[].pick:true`(2026-12-31, 사서만: 두 번, 정답 막엔 세 번 굴려 나은 눈). 조건부 위력 `shots`(이번 막 그 상대에게 먼저 쓰인 책장 n장 이상, 2026-12-31). 기존 책장은 쓰지 않는다. 내 공부로 하기 새 손님(`kit:2`)만 쓴다. 주사위 성질 `grow`(쓴 횟수만큼 최솟값)·`pair:{at,add,sub}`(앞 눈에 따라 ±)·`forge`(맞선 주사위 범위 베끼기 +1)는 `DIE_FX`(2027-01-01).
- 교환 이벤트에 `ev.fx=[{unit,kind:"bleed",hp}|{unit,kind:"give",status,n}|{unit,kind:"light",n}|{unit,kind:"nextLight",n}|{unit,kind:"draw",n}]`. API: `Game.battle.status(uid)`, `statusInfo`, `give(uid,id,n)`, `isCounter(uid,i)`, `cardInfo` 의 `counter`·`gimmick`.

### 각인 (2026-12-24, `js/core/imprint.js`)
정화한 손님의 책 6권(`save.imprints`)을 꽂고, 사서 감정 단계 평균이 1·2에 닿은 다음 막 시작에 하나씩 고른다(`battle.phase="imprint"` → `Game.battle.pickImprint(i)` → `"question"`). 첫 번째는 절반(올림), 두 번째는 나머지. 지금 싸우는 손님 책은 뺀다.
- 손님 파일 `imprint:{name, good:[규칙], stain:[규칙], bad:[대가]}`. 규칙 = `{on,n?,do,k,to?}` 또는 `{dice,when?,n?,k,only?}`, 숫자는 `[기본, 별로 좋아진 값]`. 부품 표는 `imprint.js` 머리말. 글은 규칙에서 저절로 나온다. 합·피해에 걸린 효과는 사서마다 막에 한 번.
- 적 강화 `MB.IM_FOE={hp:.2,dice:.1}` × (이 손님을 뺀 열린 각인 수, 최대 6) ÷ 6 — `mbFoeUp`.
- 똑똑한 AI·사서 3·기프트 4(2026-12-24, N=40): 각인 6권 무작위 70% → 90%(평균 10.2막), 30% → 25%. 각인 없는 새 저장은 예전과 같음(94%·35%).
- 2026-12-28 너프(큐 양: 각인이 전체적으로 사기): ★3 이 ★1 의 두 배였던 것을 반 단계로. 카드 하나의 승률 상승 중앙(★3) +13 → +7%p, 가장 센 6권 ★3 의 30% 승률 64% → 31~37%(각인 없음 34%). 무작위 6권은 ★1 19·55·89%, ★3 29·61·93%(정답률 30·50·70). 적 강화는 그대로.
- 새 카드 목표: `IMSTAR=3` 에서 +4~10%p. `k:[0,1]` 은 ★3 에서만 붙는 작은 규칙.
- 재기: `IM=rand node tools/sim/balance.mjs`(각인 다 열린 저장), 카드끼리는 `node tools/sim/imprint.mjs [손님id …]`(전체 약 2분). 시험 `tests/imprint.test.mjs`.

### 적 기믹 부품 (2026-12-23, `js/core/gimmick.js`)
손님 파일의 `gimmick:{ rules:[{id, name, key?, when, do, answer?, once?}] }` 만 적으면 엔진·상태판 칩·쪽지 글·시뮬 AI·데이터 검사가 모두 따라온다(코드 없이). 형식·예시는 파일 머리말.
- 조건 `GM_WHEN` 20가지(막 주기, 체력, 다른 적 수, 쓰러진 적, 노려진 주사위 수, 노려지지 않음, 주사위 종류, 가벼운 책장, 남긴 빛, 연속 정답·오답, 제 문제, 감정, 상태) × 효과 `GM_DO` 10가지(주사위 +n, 회복, 상태 주기, 다음 막 빛 빼앗기, 분신·소환 + 2026-12-25 흐트러짐 회복·나쁜 상태 털기·다른 적 고치기·손패 줄이기·상태 옮기기).
- 기본은 지금 기믹들과 같다: 맞히면 풀림, 난이도 2↑ 는 좁은 조건이면 안 풀림, 3 은 오답이면 +1. `answer:"any"|"wrong"` 으로 바꾼다. 주사위 말고는 막 끝에 발동(`Game.battle.gmEvents()`).
- 새 종류는 표에 한 줄 → `tests/gimmick.test.mjs` 가 모든 조합을 돌린다. 
- 이름 있는 기믹 8종(밤·합동·도주·데이터 굶주림·신호 자르기·외우기·간식·헷갈림)은 같은 파일의 `GM_KINDS` 한 칸씩(2026-12-25 에 옮김, 수치·동작 그대로). 접대 내내 남는 값이나 교환 순간이 필요한 새 기믹만 여기 더한다.

### 복습 접대 (2026-12-23, `js/core/review.js`)
가상 손님 `review`: 정화한 손님들의 문제 중 때가 된 것을 섞어 최대 12문제(손님마다 4문제까지), 적 셋은 문제 주인 손님의 적·약점·책장. 기록은 원래 손님 이름으로 쌓인다.
- 문제별 기억 `save.qmem[문제 id]`: 맞히면 다음 간격(1·3·7·14·30·60일, OX 는 절반), 틀리면 처음으로. 없으면 플레이 기록에서 채운다. 하루 경계는 서울 6시.
- 때가 된 문제가 6개 이상이면 층 화면에 카드. 그날 첫 승리만 책 1권(`save.reviewDay`).

### 아공간 (2026-12-20, `MB.GARDEN`)
- 책장 fx `{on:"use", place:"garden"}`: 그 교환에서 「핏빛 정원」이 열림(`mb.place`). 하나만, 접대당 한 번(`mbUsable` reason `place`). 여는 조건 없음(`openNeed:0`), 연 막은 통행세 없음(`last.grace`).
- [경계] 책장 글은 `[경계] 조건. [사용 시] ○○을 연다(기간). 열린 동안 …` 형식(`Game.battle.pageBound` 가 전투용으로 나눔, `check:content` 가 검사).
- [경계] 책장(`boundary:true`): `mbCreate` 가 덱에서 빼 `X.boundIds` 에 두고, 막 시작에 `mbBoundReady` 가 참이면 손패로(손패 상한 무시, `Game.battle.boundIn(uid)`). 쓴 뒤 버린 더미로 안 감. 냈지만 아공간을 못 연 것(제 차례 전에 흐트러짐)은 막 끝에 손패로(`mbBoundUnused`). 보유·덱 상한 `pageCap`=1.
- 폭주(2026-12-21): 책장 주사위 `{boom:n}` 또는 확률의 방이 열린 동안 폭주가 붙은 사서 주사위는 최댓값이 나오면 한 번 더 굴려 더하고, 그 눈도 최댓값이면 또 터진다(폭주 n = 최대 n 번, 방이 열리면 주사위가 둘 이상인 책장의 첫 주사위가 1(`MB.CHANCE.boom`), 원래 폭주 주사위는 +1(`MB.CHANCE.up`), 계산은 `mbBoomOf(주사위, 책장)`, 집중도 같음, 터질 때마다 1번으로 셈. `resolveScene` 의 `o.pBoom`, 굴린 눈은 단계의 `rolls`·`booms` 에 남아 연출이 씀). 교환마다 `fx {kind:"boom",n}`, 막 수는 `mb.boomAct`→ 다음 막 `mb.boomLast`. 「확률의 방」(`place:"chance"`)은 `mb.boomLast>=MB.CHANCE.need` 인 막에 손패로, 열리면 닫히지 않는다(상주형).
- 열린 동안 교환마다 체력 피해를 받은 쪽(사서·적 모두) 출혈 +`hit`(1), 공격한 책장이 출혈을 거는 책장이면 `mode` 대로(stack = +1 과 +2 둘 다). 막 끝(출혈 줄기 전) 산 적마다 `toll`(1) 거둠, 정답 막엔 가장 모자란 적 하나 면제(면제받은 몫도 `flowers` 에 쌓임, 산 적이 하나뿐이면 면제 없음). 못 낸 적이 있으면 닫힘: 거둔 출혈(`flowers`)을 산 적 수로 나눠 체력 피해. `Game.battle.place()` → `{kind, open, by, flowers, last:{scene, pay, fail, exempt, burst, closed, grace}}`.
- 시뮬 덮어쓰기 `GARDEN='{"mode":"swap","toll":2}'`, 시험 책장 `PAGES='[…]'`, 사서마다 덱 `DECKS='a,b|c,d|e,f'`(책장은 저장 전체에서 종류마다 2장이라 `DECK` 하나는 사실상 첫 사서 몫). 결과는 docs/design-space.md 연습 ⑱.

## 3. 공개 API `Game` (`js/core/api.js`)

새 UI는 `window.Game` 만 부른다. 부른 다음 `Game.save`, `Game.battle.state`(= `mb.battle`) 를 읽어 그린다.
옛 `window.__studyGame.battleApi`(아래 3-3)는 **테스트·시뮬용으로 남김**(`tools/sim`, `tests/mbdata`·`sim` 등이 쓴다). 새 화면은 쓰지 않는다.

### 3-1. `Game.battle` (다대다 접대)
| 이름 | 인자 → 반환 |
|---|---|
| `begin(guestId, {rng, party}?)` | 접대 시작(덱 검사·접대 기록 `reception`·1막 시작·저장) → `{ok:true, battle}` 또는 `{ok:false, why}` |
| `answer(correct)` | 이번 막 답(bool). 문제 단계가 아니면 false. 주관식 판정은 `Game.checkShort` 로 먼저 |
| `question()` | 이번 막 문제 객체(단계와 상관없이) \| null |
| `questionInfo()` | **문제 단계일 때만** `{q, fromUnit, isKey}`: 문제, 그 문제를 낸 적 유닛 id(`battle.question.fromUnit`), 핵심 문제 여부(`mb.cur.isKey`). 아니면 null |
| `lightOf(unitId)` | `{light, maxLight, emotion}`(손패 위 빛·감정 표시용, 배치·해제에 따라 바뀜). 전투가 없거나 없는 유닛이면 null. 적은 모두 0 |
| `assign(unitId, dieIdx, cardId, {unit, die\|null})` | → `{ok, clash}` 또는 `{ok:false, reason:"phase"\|"unit"\|"die"\|"card"\|"not-in-hand"\|"emotion"\|"light"\|"target"\|"target-die"}` |
| `unassign(unitId, dieIdx)` | → bool (카드 손패로, 빛 환불) |
| `resolve({holdNextScene}?)` | 막을 한 번에 끝까지 → 교환 이벤트 배열(4절). 끝나지 않았으면 다음 막을 연다(`holdNextScene` 이면 안 엶). 배치 단계가 아니면 null |
| `stepBegin()` | 개막을 한 교환씩: 배치 단계면 진행 객체 `R`, 아니면(문제 단계 등) null |
| `stepNext(R)` | 교환 하나를 처리하고 그 이벤트 `ev` 를 돌려준다(상태는 이미 반영). `kind:"skip"`(흐트러짐·사망으로 못 움직인 주사위)도 나오니 화면은 건너뛴다. 더 없으면 null. 화면은 `ev` 를 `stage.play(ev,{fast})` 에 넘기고 기다린다 |
| `stepEnd(R)` | 막 마무리(승패 판정·막 끝 훅). 끝나지 않았으면 다음 막을 연다. 결과는 `resolve()` 와 같다(테스트로 확인) |
| `settle()` | 승패가 난 뒤 한 번: 회상 기록·사서별 E.G.O 기프트 판정·재방문 승리면 선명(`save.vivid[손님]`=7일 뒤, 보스는 하위 손님들)·체력 회복·저장 → `{won, guestId, isRecall, bookGain, books, gifts:[{libId, libName, item}], correct, total, explanation}`. 두 번 불러도 같은 객체 |
| `leave()` | 전투 비움 |
| `cardInfo(cid, uid)` / `usable(uid, cid)` / `hand(uid)` / `isClash(u, i)` / `unit(id)` | 카드 표시 정보 / 사용 가능 `{usable, reason}` / 손패 id / 합 여부 / 유닛 |
| `enemyBody(gid, e)` / `nextGuest(gid)` / `hooks` | 적 몸 / 다음 손님 / `MB_HOOKS` |
| `state` / `outcome` / `log` / `reception` | `mb.battle` / "win"\|"lose"\|null / 기록 / 접대 기록 |

### 3-2. 그 밖의 `Game.*`
| 이름 | 내용 |
|---|---|
| `Game.checkShort(input, q)` | 주관식 채점(`engine.js` `checkShort` 그대로). `q.answer`·`q.accept[]` 와 비교, 대소문자·공백·기호 무시, 답 앞의 "정답은"·"약", 뒤의 조사·흔한 꼬리("죄"·"함수" 등, `SHORT_TAIL`)만 허용(반대말 "비친고죄" 는 오답). 빈 답 false |
| `Game.data.floorStage(floorId)` | 층 무대 겉모습 `{mood, accent, props[]}`. `FLOORS[].stage` 한 줄에서 읽고 빈 칸은 기본값(`lamp`, `#d9a35a`, `["candles","bookpile"]`). 없는 층도 기본값. 무대 `S.setFloor()` 에 그대로 넘긴다 |
| `Game.data.*` | `FLOORS`, `WEAK_POINTS`, `GUEST_BY`, `COMBAT_PAGES`, `PAGE_BY`, `KEY_PAGES`, `EGO_GIFTS`, `KEY_QUESTIONS`, `BOOK_POOLS`, 수치(`DECK_MIN` 등), `bookCoverSrc` … |
| `Game.books` / `Game.deck` / `Game.libs` | 책 소각·보유 / 덱 편성 / 사서·장서복·기프트 착용 |
| `Game.moon`, `Game.moonBonus()` | 달의 계시(`MoonCore`) |
| `Game.save`, `Game.persist()`, `Game.setAudio(o)`, `Game.reset()` | 저장 |

### 3-3. `__studyGame.battleApi` (테스트·시뮬용으로 남김)

| 이름 | 인자 → 반환 |
|---|---|
| `enable(on)` / `enabled()` | 다대다 켜기(저장) → bool |
| `begin(guestId, {rng}?)` | `Game.battle.begin` 과 같고 `battle` 을 돌려줌(실패면 null) |
| `create(guestId, {rng, party}?)` | 덱 검사 없이 만들고 1막 시작 → `battle` |
| `startScene()` / `nextScene()` | 다음 막(시뮬용 `nextScene` 은 끝났으면 null) → `battle` |
| `answer(correct)` | 이번 막 답 |
| `assign(…)` / `unassign(…)` | `Game.battle` 과 같음 |
| `resolve()` / `resolveOnly()` | 막 풀기 / 다음 막을 열지 않고 풀기 → 교환 이벤트 배열 |
| `resolveBegin()` / `resolveNext(R)` / `resolveEnd(R)` | 한 교환씩(코어 그대로. `resolveEnd` 는 다음 막을 열지 않음) |
| `usable(uid, cid)` / `cardInfo(cid, uid)` | 카드 사용 가능 여부·범위 등 |
| `isClash(u, i)` / `relink()` / `setEnemyTarget(eid, k, target)` | 합 여부 / 적 목표 다시 / 적 목표 지정(테스트) |
| `setRng(fn)` | 난수 교체 |
| `hand(uid)` / `cardOf(cid)` / `internals()` / `mb` / `outcome` / `current` | 손패 id / 카드 / `mb.x`(유닛별 내부: `cu`, `mods`, `handIds`, `diePages`, `e`, `S`) / 전체 상태 / "win"\|"lose"\|null / `mb.cur`(`{q, isKey}`) |
| `questionCount(gid)` / `enemyCap(gid)` / `enemyHpTotal(gid, n)` | 문제 수 / 적 수 상한 / 무리 체력 |
| `allyStats(mods, gid, n?)` / `enemyStats(guest, e, idx, ctx)` | 사서 `{hp, st}`(n 사서 수, 없으면 지금 판의 사서 수) / 적 스탯. (`enemyScale` 은 2026-11-19 삭제) |
| `ENEMY_BODY`, `enemyBody(gid, e)`, `ENEMY_STATS` | 적 몸 표 / 몸 결정 / 적 key 별 덮어쓰기 |
| `MB`, `hooks` | 설정값, `MB_HOOKS` |
| `libMods`, `libStartLight`, `libStartEmotion`, `libLightRegen`, `libDeckIds` | 사서별 기프트·장서복 효과 |
| `settle()` | `Game.battle.settle` 과 같음 |

### 3-4. 훅 (`Game.battle.hooks.이름.push((mb, payload) => {})`, `battleApi.hooks` 와 같은 것)
| 훅 | payload |
|---|---|
| `onSceneStart` | `{scene}` |
| `onAnswer` | `{correct, id, isKey, fromUnit}` |
| `onAssign` | `{unit, die, card, target:{unit,die}, prev, clash}` |
| `onUnassign` | `{unit, die, card, refund}` |
| `onClash` | 합 교환 이벤트 `ev` (아래) |
| `onSceneEnd` | `{scene, events, pace}` |

## 4. 교환 이벤트 `ev` — 무대 `stage.play(ev, {fast})` 가 받는다

새 화면은 `Game.battle.stepBegin()` → `stepNext(R)` 로 교환 하나를 얻을 때마다 그 `ev` 를 3D 무대 `stage.play(ev,{fast})`(`js/stage/stage.js`, Promise)에 넘겨 기다리고, 맞는 순간에 막대·숫자를 갱신한다. 다 끝나면 `stepEnd(R)`. 엔진(코어)은 화면을 모르고 교환마다 상태를 먼저 반영해 둔다.
(legacy: 옛 UI 는 `mbRunResolve` 가 교환마다 `BattleStage.clash(ev,{fast})`(`legacy/` 의 `assets/ui/battle-stage.js`)를 부르고 Promise 를 기다렸다. 지금 코어에는 없음.)

교환 이벤트 `ev`:
- **대상 잇기**(`mbRelink`, 배치·해제마다): 적 주사위를 원래 대상으로 되돌린 뒤, 배치한 순서대로 ① 적 주사위를 노린 내 주사위가 그 주사위보다 빠르면 끌어와 합.
  ② 몸을 노린 내 주사위(`target.die=null`)는 그 적에게 **합이 안 잡힌 주사위 중 나보다 느린 것**이 있으면 그 주사위로 대상을 바꿔 끌어와 합(나를 노리던 것 → 빠른 것 순).
  없으면(모두 합 중이거나 나보다 빠르거나 흐트러짐) 몸에 일방 공격(2026-11-23, 라오루 규칙).
- `kind`: `"clash"`(서로 노린 두 주사위) | `"one-sided"` | `"skip"`(흐트러짐·사망으로 못 움직임. `stepNext`·`resolve` 결과에도 나옴)
- `a`: `{unit, die, card, values:[굴린 값…], expr, side?, body?, form?, leader?}` — 먼저 움직인(빠른) 주사위
- `b`: 같은 모양 | `null`(일방 공격), `target`: 맞는 유닛 id
- `reused:true`: **남은 수비 주사위 교환**(회피 2026-11-19, 방어 2027-01-01). 책장의 교환이 끝난 뒤 남은 방어·회피는 그 막이 끝날 때까지 그 유닛의 `x.heldDice=[{die,idx,focus?,counter?}]`에 남는다(그 교환보다 먼저 온 공격에는 못 쓴다). 새로 남은 것은 `ev.wait=[{unit,types}]`(화면 "방어 대기").
  합 상대가 없는 공격(일방 공격)이 그 유닛을 노리면 첫 번째 책장에서 남은 것들이(공격 주사위에만) `b`(`b.reused:true`, 그 회피를 놓았던 주사위 칸·카드)로 맞서 `kind:"clash"` 가 된다.
  방어는 한 번 맞서면 사라진다. 회피는 이기거나 비기면 계속 남고(다음 교환에도), 지면 깨져 빠진다. 흐트러지면 쓰지 못한다. 그 유닛 자신의 주사위와 서로 노린 합은 원래 합 그대로. 막 시작·끝에 비운다.
- `result`: `{staggered:[새로 흐트러진 id], dead:[쓰러진 id]}`, `expr`: `{유닛id: "idle"|"win"|"hurt"|"shock"}`
- 예전 필드: `by, speed, ally, allyDie, enemy, enemyDie, allyCard, enemyCard, win:"ally"|"enemy"|"tie"|null, snap`(승수가 같으면 `"tie"`)
- `steps[]`: `resolveScene` step 필드(위) +
  - `aVal`, `bVal`, `winner:"a"|"b"|"tie"`, `dmg:{unit, hp, stagger}|null`(실제 적용 값 = 주사위 값 × 이름 있는 보정), `expr`
  - `aDie` / `bDie`: `{type(참격/관통/타격/방어/회피), min, max(이번에 실제 적용된 범위), value, idx(책장 안 몇 번째 주사위, 0부터), reused(회피 재사용)}` | `null`
  - `aResult` / `bResult`: `"win"|"lose"|"draw"|"block"|"evade"|"none"`. 방어가 공격을 이기면 `"block"`, 회피가 이기면 `"evade"`, 비기면 둘 다 `"draw"`, 일방 공격은 공격자 `"win"`·받는 쪽 `null`
  - `blocked`: 방어 주사위가 공격을 상대했을 때 줄어든 체력 피해(방어가 이기거나 비기면 공격 전부, 지면 방어 값 몫). 공격한 쪽 보정 그대로(사서 공격 ×(1+dmgPct), 오답 막 적 공격 ×WRONG.hp). 해당 없으면 0
  - `recovered`: 회피 성공 시 회복한 흐트러짐(주사위 값 그대로). 아니면 0

## 5. 저장 데이터
- 키 `SAVE_KEY` = `"concept-library-game-v1"`(바꾸지 않음), 기본값 `defaultSave`, 불러오기 `loadSave`, 쓰기 `persist`.
- `saveV: 2` — 사서 레벨 제거. `loadSave` 가 예전 `level`, `xp`, `exp`, `maxHp` 를 **변환 없이 삭제**하고 `saveV=2`. 다른 진행(정복, 책, 기프트, 장서복 등)은 그대로.
- **보호**(2026-12-30): 읽을 때 모양이 틀린 칸만 `mendSave` 가 기본값으로 고친다. 원본은 `SAVE_KEY+"-broken"` 에 처음 것만 남는다. 저장할 때마다 `SAVE_KEY+"-rev"` 에 도장을 찍고, 다른 창이 더 새로 저장했으면(`Game.saveStale()`) `persist` 는 쓰지 않는다. 화면(`js/ui/app.js` `freshen`)이 다시 보일 때 새로 읽는다. 시험 `tests/save.test.mjs`.
- **이어하기**(2026-12-31, `js/core/resume.js`): `SAVE_KEY+"-battle"` 에 `mb`·`reception` 을 통째로(약 10~수십 KB). 담는 때 = 막 시작·답·각인 고름, 화면이 `begin(id,{keep:true})` 로 연 접대만. `Game.battle.resumable()`·`resume()`. `mb` 에 넣는 값은 데이터·배열·객체·Set·Map 만(함수는 버려짐). 시험 `tests/resume.test.mjs` 가 모든 손님을 막마다 껐다 켜 견준다. 담는 모양이 바뀌면 `KEEP_V` 를 올린다.
- **단어 기억**: `moonMem` `{단어 열쇠:[단계, 다시 볼 날, 약함]}`, `moonPos` 다음 새 단어 자리(예전 `moonChunk`×30 에서 이어짐).
- 그 밖의 버전 필드: `acqV`(책 획득, `migrateAcq`), `libV`(사서별 기프트, `migrateLibrarians`/`sanitizeLibrarians`). 다대다 끄기 `multiBattle:false`.
- **플레이 기록 `playLog`**(2026-12-02): 접대 한 판 = 한 줄, 최근 `PLAYLOG_MAX`(300)판. `battleSettle` 이 승·패를, `battleLeave` 가 도중에 나간 판(문제를 하나라도 푼 판)을 `mbPlayRecord` 로 적는다.
  한 줄 = `{v:1, at, end, g:손님, r:"win"|"lose"|"quit", re:재방문, sc:막 수, n:사서 수, hp:사서 남은 체력 %, ehp:적 남은 체력 %, a:[[문제id, 정답, 핵심, 바꾼판], …](낸 순서), p:{책장id:쓴 횟수}, deck:[[사서별 덱]], ms:[숙달 전,후], gift}`.
  쓴 책장은 막 풀기 시작(`mbResolveBegin`)에 배치된 책장으로 센다. 화면: 설정 → [플레이 기록] → 복사(`Game.exportPlayLog()`, `Game.playLog()`).
  분석: 복사한 글을 파일로 저장 → `npm run playlog -- <파일>`(`tools/playlog/report.mjs`: 손님별 승률·막 수·정답률, 많이 틀린 문제, 책장 사용, 실제 정답률로 시뮬과 견주는 명령 `ACC=… GUESTS=… npm run sim`).

## 6. 밸런스 기준과 최신 시뮬 결과
**지금 기준(2026-12-09 Ruina 정렬):** 사서 3명 기준. 정답률 70% 승률 75~90%(문제 20개 이상 고난이도 손님 60~75%), 정답률 30% ≤36%, 한 방 중앙 7~16%, 꽉 찬 적 한 방 사망 ≤5%. 사서 1명 승률은 기준 아님(그냥 어렵다).

2026-12-09 `N=100 CFG='[[0,1],[0,3],[4,3]]' npm run sim` (장서복 truth-robe·protection-coat·bid-coat, 20손님 × 100판):

| 기프트 | 사서 | 정답률 | 승률% | 평균 막 | 막/문제 중앙 | 한 방 중앙% | 적 주사위/막 | 사서 주사위/막 |
|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 30% | 0 | 3.2 | 0.29 | 9 | 3.8 | 1.5 |
| 0 | 1 | 70% | 0 | 5.2 | 0.43 | 9 | 3.8 | 1.6 |
| 0 | 1 | 100% | 13 | 11.7 | 0.95 | 11 | 3.5 | 1.6 |
| 0 | 3 | 30% | 15 | 10.0 | 0.83 | 9 | 3.5 | 3.6 |
| 0 | 3 | 70% | 82 | 10.3 | 0.83 | 11 | 2.8 | 4.5 |
| 0 | 3 | 100% | 100 | 6.3 | 0.60 | 15 | 2.6 | 5.6 |
| 4 | 3 | 30% | 16 | 10.1 | 0.86 | 9 | 3.5 | 3.6 |
| 4 | 3 | 70% | 85 | 10.2 | 0.83 | 11 | 2.8 | 4.6 |

꽉 찬 적 한 방 사망 0%. 정답률 70% 사서 3명 손님별: 작은 손님 83~99%, defamation-truth 79, insult 71, business-value 73, business-boss 80, property-theft 63, theft-intent 52(기프트 4: 63).
장서복 효과 1벌 착용(나머지 둘 효과 없음, 5손님 × 60판, 70%): 없음 70% → 밤과 낮 72 · 타인 점유 78 · 위계와 위력 80 · 주거의 평온 83 (시뮬 AI는 효과를 의식하지 않음).

### 똑똑한 AI 기준표 (2026-12-23)
`AI=both N=30 CFG='[[0,1],[0,3],[4,3]]' npm run sim` (30손님 × 30판, 기본 장서복). 게임 수치는 그대로, 두는 방식만 다르다.

| 기프트 | 사서 | 정답률 | 간이 AI 승률% · 막 | 똑똑한 AI 승률% · 막 |
|---|---|---|---|---|
| 0 | 1 | 30 / 70 / 100% | 0 · 3.1 / 1 · 5.5 / 16 · 13.3 | 0 · 3.5 / 2 · 6.1 / 35 · 15.3 |
| 0 | 3 | 30 / 70 / 100% | 17 · 9.7 / 82 · 10.6 / 100 · 7.4 | 38 · 11.1 / 96 · 9.2 / 100 · 6.8 |
| 4 | 3 | 30 / 70 / 100% | 19 · 10.0 / 82 · 10.7 / 100 · 7.5 | 37 · 11.2 / 96 · 9.2 / 100 · 6.7 |

간이 AI 는 위 기준(70% → 75~90%, 30% → ≤36%)에 들어오지만, 책장 효과를 잘 쓰면 70%에서 96%, 30%에서 37~38%로 기준보다 쉽다. 수치를 조일지는 큐 양이 정한다(미정).

### 옛 기록 (2026-11-19 A안 — 폐기된 기준, 참고용)
기준(큐 양, 옛): 정답률 70% 사서 혼자 75~90%, 사서 하나 한 방 25~30%.

2026-11-19 `node tools/sim/balance.mjs`, 손님마다 200판(한 줄 = 11손님 × 200판). 한 방 중앙 = 사서가 적을 때린 체력 피해 하나 ÷ 그 적 최대 체력의 중앙값, 방/막 = 막마다 사서가 적에게 맞힌 방 수:

| 기프트(사서당) | 사서 | 정답률 | 승률% | 평균 막 | 막/문제 중앙 | 0.8~1.2% | 한 방 중앙% | 꽉 찬 적 한 방 사망% | 방/막 |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 30% | 15 | 9.2 | 1.14 | 40 | 25 | 1.6 | 0.44 |
| 0 | 1 | 70% | 77 | 11.8 | 1.57 | 22 | 28 | 3.0 | 0.64 |
| 0 | 1 | 100% | 100 | 9.2 | 1.17 | 47 | 31 | 4.3 | 0.88 |
| 0 | 2 | 30% | 26 | 7.0 | 0.86 | 42 | 20 | 0.4 | 0.79 |
| 0 | 2 | 70% | 84 | 7.1 | 0.93 | 43 | 27 | 0.7 | 1.26 |
| 0 | 2 | 100% | 100 | 5.0 | 0.67 | 22 | 30 | 0.8 | 1.83 |
| 0 | 3 | 30% | 29 | 5.9 | 0.83 | 42 | 20 | 0.3 | 0.99 |
| 0 | 3 | 70% | 85 | 5.4 | 0.71 | 32 | 25 | 0.7 | 1.65 |
| 0 | 3 | 100% | 100 | 3.7 | 0.50 | 6 | 31 | 0.9 | 2.40 |
| 4 | 3 | 30% | 31 | 6.0 | 0.83 | 41 | 20 | 0.3 | 1.00 |
| 4 | 3 | 70% | 86 | 5.5 | 0.71 | 32 | 25 | 0.9 | 1.63 |
| 4 | 3 | 100% | 100 | 3.8 | 0.50 | 5 | 31 | 0.7 | 2.39 |

전체 한 방 중앙 27%(사분위 13~47%), 꽉 찬 적 한 방 사망 1.2%.
정답률 70% 손님별(중앙 막/문제 수, 승률): 혼자 — defamation-truth 24/14 65%, beccaria 11/7 86%, pomodoro 10/6 93%, metacognition(weakness 3) 8/6 39%. 셋 — 12/14 81%, 5/7 81%, 4/6 90%.
실제 숫자(`node tools/sim/hp.mjs`): beccaria 혼자 사서 100/24, 적 8/9·12/8·8/6. 셋이면 사서 155/37, 적 10~15. defamation-truth 혼자 사서 200/24, 적 9~32.

**A안과 막 수가 같이 안 맞는 이유(구조).** 막 수 ≈ 3.5방 × 적 수 ÷ 막당 맞히는 방 수. 사서 혼자는 시작 덱 절반이 방어·회피이고 빛이 막당 1 회복이라 막당 0.6방 정도 → A안을 지키면 막 수/문제 수 ≈ 1.5. 사서 셋은 막당 1.6방이라 ≈ 0.7. 적 체력을 반대로 움직이면 한 방 비율이 25~30% 를 벗어난다. 둘 다 맞추려면 규칙 쪽(혼자일 때 적 수·주사위 수, 시작 덱 구성 등)을 바꿔야 해서 손대지 않았다.
사서 체력이 적보다 여전히 큰 것(혼자 100 대 적 8~13)도 같은 구조: 적은 막당 사서를 1.7번 맞히고 사서는 0.6번 맞혀서, 승률을 지키려면 사서 체력 ≈ 적 하나의 8~10배가 필요하다.

- 2026-12-03 덱 나눠 쓰기 전후(N=20, 기본 책장만 가진 새 저장): 정답률 70% 사서 1명 84→85%, **사서 2명 85→59%**, 사서 3명 84→87%(기프트 4: 85→86%). 30%: 2명 20→9%, 3명 23→24%.
  사서 2·3은 이제 큐 양 덱을 빌리지 않고 남는 기본 책장으로 채운 덱을 쓰기 때문(실제 플레이는 가진 책장이 많아 덜하다). 큐 양: 약해지는 건 나중에 세트 효과 같은 것으로 채운다. N=200 시뮬은 이 환경에서 메모리 부족으로 멈춰 N=20 으로 비교.

### 6-1. 사서 책장 세기 검수 (2026-12-02)
적은 시뮬 승률로, 사서 책장은 **세기 점수**로 검수한다(`tools/content/page-power.mjs`, `npm run check:content` 가 함께 돌고 표는 `npm run check:pages`).
- **값(PV)** = 주사위마다 기대값 (min+max)/2 × 종류(공격 1, 방어·회피 0.8) + 두 번째 주사위부터 하나당 1.5 + 효과(상태 1중첩: 마비 1.5·허약/무방비/보호/힘 1·신속/속박 0.6, 출혈은 한 번에 주는 수에 따라 중첩당 1 → 0.25·2 → 0.5·3 이상 → 0.6, 빛 1 = 2) × 발동 확률(사용 시 1·적중 0.6·합 승리/패배 0.5) + 조건부 위력(더하는 값 × 주사위 수 × 감정 0.5 / 마지막 적·출혈 0.35).
- 상태 값 실측(2026-12-20, 스크래치 실험: 사서 3명·정답률 70%·손님마다 1000판, 막마다 상태를 하나 걸고 막당 순 체력 차이(적이 잃은 체력 − 사서가 잃은 체력)를 "사서 첫 공격 주사위 +1"(+1.90, +2는 +3.77로 선형)과 견줌): 힘 1 = 0.98·2 = 1.00/중첩, 허약 1 = 0.92·2 = 0.79/중첩, 출혈(막 시작에 건 경우 ~ 막 끝 감소를 먼저 겪은 경우) 1 = 0.33~0·2 = 0.57~0.44/중첩·3 = 0.68~0.56/중첩. 사서 1명이면 힘·허약이 그 사서 주사위 전부에 붙어 약 1.8배로 커지지만, 지금 사서 1명 시뮬은 승률 0% 근처라 기준으로 삼지 않았다.
- **예산(B)** = 2 + 비용 × 2 + 감정 조건 × 0.75 + 등급(N 0·R 0.5·SR 1·SSR 1.5·L 2). **세기 = PV ÷ B.** 기본 책장(N)이 0.8~1.0, 정상 책장 0.85~1.15.
- **책장 하나**: 1.20 넘으면 △(SR 이상 두 주사위처럼 이유가 있으면 괜찮음, 보고에 적는다), 1.35 넘으면 ✗. 전설(L)은 "SSR보다 약간 강한 정도"라 △ 1.45 · ✗ 1.60.
- **인플레 속도**: 손님 하나의 책장 평균(전설·기본 제외)이 앞서 만든 손님들 평균의 중앙값보다 +0.20 넘으면 △, +0.30 넘으면 ✗. 중앙값이 천천히 오르니 약간의 인플레는 자연히 허용된다(큐 양: "약간은 환영, 가파르면 안 됨").
- ✗ 가 있으면 넣지 않는다. 고치는 순서: 감정 조건 올리기 → 비용 올리기 → 주사위 범위 줄이기 → 효과 줄이기(개념 느낌은 지킨다).
- 보조 확인(선택): 시뮬 덱 덮어쓰기 `DECK=<id,…>` 로 기본 6장 + 새 책장 2장 덱과, 같은 비용의 비교 책장 2장 덱의 승률을 견준다.
  `S=turn-page,focus-line,cover-slam,margin-guard,silence,breathe; CFG='[[0,1]]' N=150 GUESTS=<손님> DECK=$S,<새 책장>,<새 책장> npm run sim`.
  단, 간이 AI는 빛 효율·방어 책장을 잘 못 써서(비용 1의 두 주사위 책장도 비용 2 공격 책장보다 약하게 나온다) 시뮬만으로 판정하지 않는다.
- 첫 검수(2026-12-02)에서 고친 것: 비밀번호의 잠금 1.96 → 1.16(비용 1·감정 0 → 비용 2·감정 1, 방어 3~7 → 3~6), 속독 1.60 → 1.20(회피 2~5 → 2~4, 신속 2 → 1),
  세 갈래의 봉인(L) 1.79 → 1.42(주사위 3~6·3~6·3~5 → 2~4·2~5·2~4), 속임과 압박의 이중주 1.37 → 1.19(감정 1 → 2, 관통 3~5 → 2~5), 보호받는 업무 1.34 → 1.13(감정 1 → 2, 방어 4~7 → 3~6), 담합의 그물 1.24 → 1.13(감정 1 → 2).
  남은 △: 쾌락 계산·특정된 한 사람(옛 책장, 그대로), 신용훼손·입찰방해 손님 평균 +0.24(R 책장 둘이 요즘 표준 1.13).

- 2027-01-01 남은 방어 + 집중 4 → 2: 사서 3명 승률(정답률 30·70·100%, N=60) 32·93·100 → 30·93·100, 기프트 4는 33·95·100 → 34·94·100. 적도 같은 규칙이라 전체 난도는 그대로. 시뮬 AI는 남는 방어의 값을 따로 셈하지 않는다.

## 7. 시뮬 실행
```
npm install                              # playwright-core
node tools/sim/balance.mjs               # 표 출력 (30초 남짓). 한 방 중앙%·꽉 찬 적 한 방 사망%·방/막 열 포함
N=100 CFG='[[0,1]]' node tools/sim/balance.mjs
HPO='{"unitHp":30,"perQ":1.2,"KEY_BASE":{"hp":65}}' node tools/sim/balance.mjs   # 값 바꿔 보기 (코드 수정 없이)
OUTFITS=nightfall-coat,protection-coat,bid-coat node tools/sim/balance.mjs        # 사서 장서복 바꿔 보기
node tools/sim/hp.mjs                    # 손님별 실제 체력·흐트러짐·주사위 수
```
- **엔진을 고쳤는데 동작은 그대로여야 할 때**: 고치기 전 `npm run golden save`, 고친 뒤 `npm run golden check`(7초). 모든 손님 × 시드 9개를 무작위 덱·장서복으로 싸워 막마다 전투 상태를 통째로 견주고 처음 어긋난 막을 알려 준다.
- **성장 전체 시뮬(2026-12-25, `npm run sim:career`)**: 새 저장에서 끝까지 가는 가상 플레이 12번(시뮬 AI·기본 덱 고르기라 절대 수치보다 모양을 본다). 같은 기준 손님 4명 승률(처음 정답률 50/70/85%):
  | 이긴 손님 | 0 | 5 | 10 | 15 | 20 | 25 | 30 | 40(시험용) | 50(시험용) |
  |---|---|---|---|---|---|---|---|---|---|
  | 승률% | 0/0/2 | 0/4/12 | 10/27/46 | 19/35/83 | 50/69/92 | 83/98/71 | 75/96/96 | 79/100/100 | 79/100/100 |
  - **초반 벽**: 새 저장(사서 1명·기본 책장)은 첫 손님을 정답률 70%에 0~1%, 100%에도 약 33%만 이긴다(balance.mjs 로도 확인). 적 수치가 사서 3명 기준이라서(2026-12-09).
  - **20명쯤부터 쉬움**: 정답률 70%면 첫 도전에 거의 다 이긴다. 그 뒤 50명까지 가도 더 자라지는 않는다(덱 8장 × 3명이 이미 좋은 책장으로 참).
  - **책장 약 3분의 1은 안 쓰임**: 얻은 102장 중 34장이 덱에 5% 미만(감정 조건이 높거나 빛 2 이상인 단일 효과). 덱 고르기가 `page-power` 세기를 따르므로 "약하다"가 아니라 "더 나은 게 늘 있다"로 읽는다.
- AI(2026-12-23): 기본은 `tools/sim/ai.js` 의 **똑똑한 AI**(합 결과를 진짜 규칙으로 미리 굴려 보고 상태·빛·적 기믹까지 셈함). `AI=basic` 이 전에 쓰던 간이 AI(가장 센 카드 → 노린 적과 합 → 체력 낮은 적), `AI=both` 면 표 둘. **2026-12-23 전 수치는 모두 간이 AI**. `JOBS`(기본 4)로 나눠 돌고, 시드 고정이라 같은 코드면 같은 숫자.
- `CFG` 의 첫 값은 기프트 수(0 없음 / 4 보통 / 8 많음+세트), 둘째는 사서 수.

## 8. 테스트
```
npm install
npx playwright-core install chromium     # 시스템 Chrome 이 없을 때만
node tests/run.mjs                       # 전부(겹침 검사 포함). npm test 도 같음
node tests/run.mjs mbdata effects        # 이름 일부로 골라서
NO_OVERLAP=1 node tests/run.mjs          # 겹침 검사 빼고(빠름)
JOBS=2 node tests/run.mjs                # 동시 실행 수 (기본 3)
```
- `LIB_ROOT`(기본 저장소 맨 위)의 `index.html` 을 테스트마다 로컬 서버로 띄운다. 브라우저는 `tests/lib/browser.mjs`: `CHROME_PATH` → `/usr/bin/google-chrome` → `/usr/bin/chromium` → macOS Chrome → `channel:"chrome"` → playwright 기본 chromium.
- 스크린샷·로그는 `shots/`(git 에 안 올림), 로그 `shots/test-logs/<이름>.log`.
- 새 테스트는 `tests/` 에 `이름.test.mjs` 로 넣으면 `run.mjs` 가 자동으로 집는다. 맨 위에서 `import { LIB_ROOT, launchBrowser } from "./lib/browser.mjs"` 를 쓰고 `executablePath` 는 적지 않는다.
- 전투 쪽 주요 테스트: `mbdata`(체력 공식·문제 순서·벌점·피해), `effects`(책장 효과·상태 표), `gimmick`(적 기믹·분신), `imprint`, `review`(문제 기억·개념), `sim`·`sim-ai`, `core`. 겹침 `overlap-check.mjs`(844×390): 전투 UI끼리 겹침은 0건이어야 하고 하나라도 있으면 실패한다. 캐릭터와 앞쪽 UI 겹침은 참고용으로 출력만 한다(무대·캐릭터는 배경이라는 결정, `docs/decisions.md`).

## 9. 배포
스킬 `/deploy`(`.claude/skills/deploy/SKILL.md`)를 따른다.

## 10. 남은 일
`docs/HANDOFF.md` 6절에 모아 둔다. 1:1 엔진(`resolveScene`)은 합 풀이로 계속 쓰지만 1:1 접대 화면·밸런스는 손대지 않는다.

## 11. 알려진 문제
- `moon.test.mjs` 의 "책갈피 서랍 … 바깥 탭으로 닫힘 1440x900" 은 컴퓨터가 바쁠 때 350ms 안에 안 닫혀 가끔 실패(타이밍). 혼자 다시 돌리면 통과.
- 정답률 70% 에서 막÷문제 수가 0.8~1.2 인 판은 30~43% 정도가 한계(±1막이 ±15% 라 분산이 큼). 중앙값은 0.93~1.14. PACE 를 켜면 올라가지만 큐 양 결정으로 꺼 둠.
