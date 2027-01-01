/* 적 모델 표(2026-11-25 적 모델 다양화). 순수 데이터라 three 를 import 하지 않는다 — node(tools/content/check.mjs)에서도 읽는다.
   새 적 데이터에 guest.enemies[i].model = "<id>" 를 적으면 그 모델로 나온다. 없으면 지금처럼 사람 모델(looks.js lookOf).
   id → { file: assets/models/monsters/ 안 파일, kind: 분류, h: 기본 키(사람 TARGET_H 1.9 이하), rotY?: 앞 방향 보정(라디안), maxW?: 폭 상한(기본 1.9, 길쭉한 짐승·공룡만 크게),
          tint: "body"(몸 전체를 손님 팔레트 색으로) | 숫자(원래 색을 손님 색 쪽으로 이만큼 물들임),
          kaykit?: true(지금 캐릭터와 같은 뼈대 → characters/anims.glb 동작을 그대로),
          puppet?: { base }(파일 없이 바탕 모델에 꼭두각시 칠·막대·실, js/stage/puppet.js) }
   동작: 빌드(tools/assets/build-monsters.mjs)가 이름을 Idle·Run·Attack·Attack2·Hit·Death·Block·Dodge 로 바꿔 둔다(적 환호는 안 씀, 옛 파일엔 Cheer 가 남아 있음). 없는 건 무대가 코드 동작으로 대신.
   그림으로 고르기: docs/monsters/<kind>.png */
export const MONSTER_KINDS = ["slime", "monster", "undead", "robot", "ghost", "animal", "puppet", "object", "boss"];

const T = 0.15;   /* 원래 색을 손님 색으로 물들이는 정도 */
const q = (kind, h, extra) => Object.assign({ kind, h, tint: T }, extra || {});
const slime = h => q("slime", h, { tint: "body" });
const SMALL = 1.3, BEAST = 1.45, DINO = 1.75, BIG = 1.85, MID = 1.6;
const LONG = { maxW: 2.2 }, DINO_W = { maxW: 2.6 };

const TABLE = {
  /* 슬라임·블롭: 몸색을 손님 팔레트로 바꾼다 */
  slime_drop: slime(1.3), slime_green: slime(1.3), slime_horned: slime(1.45), slime_pink: slime(1.3), slime_spiky: slime(1.4),
  blob_alien: slime(1.5), blob_bird: slime(1.45), blob_ninja: slime(1.4), blob_orc: slime(1.45), blob_wizard: slime(1.55), blob_yeti: slime(1.5),
  /* 괴물 */
  alien_big: q("monster", BIG), demon: q("monster", MID), demon_blue: q("monster", MID), imp: q("monster", SMALL), goblin: q("monster", MID),
  orc_brute: q("monster", BIG), ninja_brute: q("monster", MID), yeti: q("monster", BIG), mushroom_imp: q("monster", 1.35), mushroom_king: q("monster", BIG),
  monarch: q("monster", MID), fluffy_flyer: q("monster", SMALL), pebble_flyer: q("monster", SMALL), jelly_flyer: q("monster", SMALL),
  bee: q("monster", SMALL), armored_bee: q("monster", SMALL), crab: q("monster", SMALL), frog: q("monster", SMALL),
  dragon: q("monster", BIG), dragon_whelp: q("monster", MID), wyvern: q("monster", BIG), skull_hopper: q("monster", 1.4),
  /* 해골·언데드 (KayKit 해골 4종은 사람과 같은 뼈대) */
  skeleton_minion: q("undead", 1.75, { file: "Skeleton_Minion.glb", kaykit: true }), skeleton_warrior: q("undead", 1.8, { file: "Skeleton_Warrior.glb", kaykit: true }),
  skeleton_mage: q("undead", 1.8, { file: "Skeleton_Mage.glb", kaykit: true }), skeleton_rogue: q("undead", 1.75, { file: "Skeleton_Rogue.glb", kaykit: true }),
  skeleton: q("undead", MID), skeleton_crew: q("undead", MID), skeleton_grunt: q("undead", MID), zombie: q("undead", MID), zombie_grunt: q("undead", MID),
  /* 유령 */
  ghost: q("ghost", 1.5), ghost_skull: q("ghost", 1.5),
  /* 로봇·기계 */
  mech: q("robot", BIG), mech_heavy: q("robot", BIG), robot_flyer: q("robot", 1.4), robot_large: q("robot", BIG), robot_walker: q("robot", MID), robot_gunner: q("robot", MID),
  /* 동물 (raptor·trex·triceratops 는 한 단계 크게, 큐 양 검수) */
  /* 몸·꼬리가 긴 것은 폭 상한(maxW)을 따로 크게: 안 그러면 키가 너무 작아진다. 이웃 적과 조금 겹쳐도 캐릭터는 배경층 */
  bat: q("animal", SMALL), cat: q("animal", BEAST, LONG), deer: q("animal", BEAST, LONG), fox: q("animal", BEAST, LONG), husky: q("animal", BEAST, LONG), pug: q("animal", BEAST, LONG),
  shiba: q("animal", BEAST, LONG), stag: q("animal", BEAST, LONG), wolf: q("animal", BEAST, LONG),
  raptor: q("animal", DINO, DINO_W), trex: q("animal", DINO, DINO_W), triceratops: q("animal", DINO, DINO_W), dino: q("animal", MID),
  /* 물건(자작, Blender 스크립트 tools/assets/blender/monster-<이름>.py): 이름이 물건인 손님. 동작 클립을 직접 넣어 둠 */
  phone: q("object", 1.35), server: q("object", 1.75), gate: q("object", 1.6), gate_boss: q("object", 1.85),
  banner: q("object", 1.8), kinlock: q("object", 1.3), checkpoint: q("object", 1.45), workshop: q("object", 1.6),
  /* 2026-12-25 작업장에서 만든 것 */
  scales: q("object", 1.6), dictionary: q("object", 1.35), watcher: q("object", 1.7), hourglass: q("object", 1.55),
  candelabra: q("object", 1.6), gramophone: q("object", 1.55), inkpot: q("object", 1.5), jackbox: q("object", 1.6),
  vending: q("object", 1.65), mirror: q("object", 1.7), grandclock: q("object", 1.9), typewriter: q("object", 1.45),
  safe: q("object", 1.6), gavel: q("object", 1.65), chessking: q("object", 1.8), umbrella: q("object", 1.75),
  owl: q("animal", 1.75), bookmoth: q("animal", 1.4), crane: q("animal", 1.45), neuron: q("monster", 1.6),
  glassknight: q("object", 1.9), lantern: q("object", 1.5), signpost: q("object", 1.7), angler: q("monster", 1.5), dicebeast: q("object", 1.45), loco: q("object", 1.5),
  /* 보스 전용(2026-12-28 큐 양: 보스는 전용 모델링). 그 보스만 쓴다. 손님 색으로 물들이지 않음(tint 0) */
  redhand: q("boss", 1.9, { tint: 0, maxW: 2.5, rotY: 0.5 }),
  peacock: q("boss", 1.9, { tint: 0, maxW: 2.6, rotY: 0.5 }),   /* 신경망의 대서고(2026-12-29) */
  painter: q("boss", 1.9, { tint: 0, maxW: 2.5, rotY: 0.5 }),   /* 생성형 AI의 대서고(2027-01-01) */
  sidelong: q("boss", 0.8, { tint: 0, maxW: 0.8, rotY: 0.4 }),   /* 공작 꼬리에서 떨어진 깃눈. 전설 책장의 곁눈(js/stage/pet.js)도 이 몸 */
  /* 꼭두각시: 파일 없이 코드로 만든다(js/stage/puppet.js). base = 바탕 사람 모델(KayKit) 또는 해골 */
  puppet_knight: q("puppet", 1.75, { puppet: { base: "Knight" } }), puppet_barbarian: q("puppet", 1.75, { puppet: { base: "Barbarian" } }),
  puppet_mage: q("puppet", 1.75, { puppet: { base: "Mage" } }), puppet_rogue: q("puppet", 1.75, { puppet: { base: "Rogue" } }),
  puppet_hooded: q("puppet", 1.75, { puppet: { base: "Rogue_Hooded" } }), puppet_skeleton: q("puppet", 1.7, { puppet: { base: "skeleton_minion" } }),
};
for (const [id, m] of Object.entries(TABLE)) if (!m.file && !m.puppet) m.file = id + ".glb";
export const MONSTERS = TABLE;
export const isMonster = id => typeof id === "string" && Object.prototype.hasOwnProperty.call(MONSTERS, id);
