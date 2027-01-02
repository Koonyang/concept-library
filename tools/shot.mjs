/* 화면 찍기(눈으로 확인용): node tools/shot.mjs [장면 ...] [--size land|port|both] [--guest id] [--out 폴더]
   장면(여러 개 가능, 없으면 deploy):
     home · floors · library · moon     기본 화면(index.html). home = 첫 화면(무대·제목만), floors = 메뉴 → 접대
     books                               책 탭: 손님 책 9종
     libs · gifts                        사서 탭(이름 칸·장서복) / 기프트 탭(12개 보유·6개 착용)
     acts[:종류+종류]   상태가 일을 하는 순간(status-act.js) 종류마다 8 순간
     support[:종류+종류] 동료를 돕는 책장(party-act.js: entrust·claim·lend·relay·open·gone) 종류마다 10 순간
     aura              상태 표시(status-aura.js)가 몸에 붙은 모습 4 순간
     unravel[:ally] · levelup[:단계[:neg]]  쓰러짐(책장으로 풀림) / 감정 단계 오름 12 순간 한 장
     compose[:id]      조립 연출(compose.js) 12 순간 한 장
     pet-open          곁눈이 있는 막: 배치 화면(pet-assign.png) + 쫀 교환의 합 패널
     pet               곁눈(pet.js): 나타남·따라다님·쪼기·토라짐·떠남 16 순간 한 장
     spawn             분신·소환: 갈라지는 중 / 다 선 뒤
     review · review-battle · review-result   복습 접대: 층 화면 카드 / 첫 문제 / 결과
     nav · peek                          책갈피 서랍(목차)을 연 모습 / 층 카드를 길게 눌러 쪽지가 뜬 모습
     deck-rel · deck-rel-open            덱 탭: 책장 둘을 꾹 눌러 작은 서랍에 쌓은 모습 / 서랍을 당겨 관련 책장을 연 모습
     deck · deck-drawer                  도서관 덱 탭: 책장 전부 2장씩 보유, 덱 20장(같은 책장 ×2 포함), NEW 2장 / 종류 서랍 열고 참격·관통 고름 / (hand-fit = 손패에서 적합 표시) deck-fit = 고전주의 법복을 입고 그 책장을 봄(적합 표시) / deck-kw = 키워드 서랍 출혈 + 검색 「관통」
     big                                 큰 일격 경고(첫 적 주사위 하나를 큰 일격으로 바꿈)
     battle · assign · resolve           전투 3:3(문제 / 책장 하나 놓은 뒤 / 개막 뒤 합 중), tests/battle.html
     verdict                             합 판정: 내 주사위 전부 적 주사위와 합 → 이긴 쪽 가장자리 빛이 뜬 뒤 120ms(VERDICT_MS 로 바꿈)
     held                                남은 방어: "방어 대기" 글자(held-wait.png) → 뒤에 온 일방 공격을 남은 방어로 막은 합 판
     draw                                합 판에 무승부·막음·회피·꼬리표 줄을 모두 띄움(칸 넘침은 콘솔에)
     emo · emo-in                        감정 빛: 한 막을 다 치른 뒤 바닥에 빛이 깔린 모습 / 흡수가 시작되고 EMO_MS(기본 250)ms 뒤
     gm-note · purified · gdetail               적 기믹 칩을 눌러 쪽지가 뜬 모습 / 정화 결과 카드(--guest)
     gm                                  적 기믹 칩: 준강도 손님(--guest 무시), 우두머리 체력 절반 아래 + 오답 → 도주 +1 칩·주사위 표시
     wrong                               오답 직후: 해설 상자(그 손님에서 정답+해설이 가장 긴 객관식으로 바꿔 틀림)
     key                                 핵심 문제(--guest) 중 가장 긴 것
     hand8                               손패 8장 + 연속 3 + 적 주사위 정보창(가장 붐비는 배치 화면)
     cost                                빛 창 6칸(남음 2·이번 막 씀 3·빈 칸 1) + 비용이 바뀐 책장(2→1, 3→1, 1→0, 2→3)·원래 0·빛 모자람
     gimmick                             기믹: 모욕죄 손님(--guest 무시), 손패를 기믹 책장으로, 상태 칩(출혈·신속 등), 반격 책장 하나 놓음
     einfo                               적 주사위 하나를 누른 모습(정보창 + 그 주사위의 대상 선만 실선)
     aim                                 내 주사위 전부를 첫 적의 주사위 하나에 놓은 뒤(합 하나 + 나머지 일방 공격 화살표)
     outfit:<장서복 id>                  사서(kyu, --lib lib3 이면 그 사서)가 그 장서복을 입은 모습, tests/stage.html  예) outfit:archivist  (--yaw 2.6 이면 돌려서 등 쪽, --close 면 가까이서)
     imprint · imprint-on · imprint-lib  각인: 접대 중 고르기 / 둘 고른 뒤 배치 화면 / 도서관 각인 탭
     party-open                          합동 연타를 이어받은 교환의 합 패널(맡겨 두기도 같은 막에)
     party                               동료에게 건네는 책장(합동 연타·맡겨 두기·빌려주기) 손패와 칩
     monsters · monsters-assign          괴물 적 확인: 손님(--guest) 적에 model 을 넣고(우두머리 dragon, 나머지 slime_pink·puppet_mage·robot_large) battle·assign 과 같은 화면
     moves:<참격|관통|관통_magic|타격|방어|회피>[:lose|draw|win[:동작 id]]  사서 동작 전부를 한 장에(준비 → 닿는 순간 → 뒤따름), id 를 주면 그 동작만 8순간
     alive:<층 kind>[:초,…]               무대에 사는 것들(sets/alive.js) 순간마다 한 장(마지막 칸은 놀란 뒤)
     enter:<손님>[:초,…]  dress:<사서 번호>[:초,…]   접대 시작 등장 / 장서복 갈아입기(entrance.js)
     flow[:손님]                        실제 게임 한 판(등장 → 승리 → 결과)을 순간마다
     foe:<모델>=<몸짓>+…(셋)[:초,…]         적 잔몸짓(human = 사람 모델)
     gest:<몸짓>+<몸짓>+<몸짓>[:초,…]       승리 몸짓·잔몸짓(gestures.js) 사서 셋을 순간마다 한 장에
     special:<책장 id>                   전용 책장 모션(moves.js SPECIAL_MOVES)을 가짜 시계로 돌려 12 순간 한 장
     combo:<앞 종류>+<뒤 종류>[+<셋째>]    연타(moves.js COMBOS) 한 벌마다 한 줄 11순간(가짜 시계, 교환과 같은 박자). 마법 손은 관통_magic
     pose:<클립>[@0.45]                  사서(kyu)가 그 동작(anims.glb 클립)의 그 순간(0~1)에 멈춘 모습, 옆에서(--yaw 로 돌림)
     libmove:<참격|관통|타격|방어|회피>    전투 3:3 에서 첫 사서가 첫 적 앞에서 그 종류 기본 몸동작의 때리는 순간에 멈춘 모습(가로만)
     fx:<참격|관통|타격|방어|회피>         그 종류 로우폴리 타격 이펙트를 첫 적 몸에 멈춰 세운 모습(가로만)
     cam:<책장 id>[:final|:foe]            카메라 연출(camwork.js) 실제 교환 16 순간 한 장(화면 전체)
     dice[:boom|boom2|miss|pick|pick3|pickboom] 다시 굴리는 주사위(die-roll.js)가 구르고 터지고 골라지는 16 순간(가짜 시계)
     hit:<참격|관통|타격>[:비율[:foe]]    실제 한 방을 가짜 시계로 돌려 맞는 순간 앞뒤 12 순간 한 장(비율 = 최대 체력 대비 피해, 기본 0.25)
     motion:<tab|back|floor|im|deck|book|pick>:<ms>  손맛·화면 전환(js/ui/motion.js)을 ms 시점에 멈춘 모습. book = 전투 입장, pick = 전투 각인
     finisher                            최후의 일격 충격파가 퍼지는 순간(가로만)
     legend:<ms>[:fail] · legend          전설 「세 갈래의 봉인」 장치를 첫 적에 걸고 ms 시점에 멈춘 모습(가로만). legend = 9 순간 전부
     glint:<ms> · glint                 기프트 발동 빛(사서 몸 둘레 희미한 알갱이)을 ms 시점에 멈춘 모습. glint = 4 순간
     legendn:<ms>[:fail|:fail1] · legendn  전설 「밤에 들어 올린 것」 장치(착수 0ms·기수 620ms). legendn = 9 순간 전부
     transfer                            설정 → 저장 옮기기 칸(내보낸 코드 + 가져오기 확인 단계)
     playlog                             설정 → 플레이 기록 칸(기록 2판을 넣고 [기록 복사하기]를 누른 뒤)
     hint[:top]                          보스의 낌새(실·가려진 책 ???, FLOOR=ai)
     guests                              손님 고르기(숙달 별·다시 찾아옴 칩, 표지 각인 눈금·정착·흐림)
     lore · lore-seal · lore-book        손님 이야기(--guest): 첫 접대 시작 화면 / 결과 앞 1차 각인 / 손님 정보의 기록(★3, 전부 열림)
     concepts · concepts-guest          개념 지도: 도서관 [개념] 탭 / 손님 정보의 개념 줄
     story · story-book                  본편: 첫 화면에서 서장 첫 문단 / 도서관 [기록] 탭(전부 본 상태)
     faces                               다섯 모델 얼굴 가까이(정면·비스듬히·옆), 실제 게임과 같은 입 메우기 적용
     garden                              아공간 핏빛 정원: 첫 사서가 정원 책장을 내고 한 막을 치른 뒤(무대 정원·적 발밑 장미·상태판)
     set:<kind> · sets                   무대 세트 하나(전투 3:3, UI 숨김) / 세트 10종 전부. kind: court archive clock observatory crypt greenhouse workshop scriptorium station aquarium
     orbit[:도[:높이[:줌]]]              첫 화면을 돌려 본 모습(기본 180도). HOUR=6|12|18|23 이면 그 시각의 홀(home·library 도)
     life[:초]                           첫 화면 중앙 홀 일상(장서복 전부 해금 → 사서 4명), 초(기본 2) 뒤
     hallact:<자리>=<동작>[+…][:초,초,…]   홀에서 그 자리·그 동작을 하는 모습을 순간마다 찍어 한 장(자리 id 는 sets/hall.js, 동작은 hall-acts.js). --crop x,y,w,h 로 그 부분만
     burnk:<k>[:권수[:등급,…]]           화로 소각 컷신을 진행도 k(0~1)에 세워 두고 찍음. k 를 쉼표로 여러 개 주면 한 장(burn-sheet.png)으로
     burn[:ms[:손님id]]                  도서관 책 탭에서 1권(손님id 를 적으면 8권 전부) 소각 → ms(기본 1500) 뒤 중앙 홀 화로 정화 컷신 한 순간
     deploy                              = home floors library moon battle assign resolve (배포 전 확인용)
   크기: land=844×390(기본, 2026-12-04 가로 전용), port=390×844, both. --scale 2 = 2배 해상도(폰과 같은 선명도). faces·outfit 은 land 만.
   결과: shots/shot/<장면>-<가로>x<세로>.png (git 에 안 올림). 페이지 오류가 있으면 끝에 출력하고 종료 코드 1.
   서버는 이 스크립트가 직접 띄운다(python 서버 필요 없음). 3D 는 swiftshader 라 한 장면에 몇 초 걸린다. */
import { chromium } from "playwright-core";
import { createServer } from "http";
import { readFileSync, existsSync, mkdirSync } from "fs";
import { extname, join, normalize } from "path";
import { LIB_ROOT, launchBrowser } from "../tests/lib/browser.mjs";

const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf("--" + k); return i >= 0 ? args.splice(i, 2)[1] : d; };
const CROP = opt("crop", "");
const LIBS_N = opt("libs", "0"), INJECT = opt("inject", "");   /* --inject <js>: 시안을 찍기 직전 실제 화면에 입힌다 */
const CLOSE = args.includes("--close") && !!args.splice(args.indexOf("--close"), 1);
const SCALE = +opt("scale", "1"), YAW = +opt("yaw", "0"), SIZE = opt("size", "land"), GUEST = opt("guest", "beccaria"), LIB = opt("lib", "kyu"), FLOOR = opt("floor", "crime"), OUT = join(LIB_ROOT, opt("out", "shots/shot"));
let scenes = args.filter(a => !a.startsWith("--")); if (!scenes.length) scenes = ["deploy"];
const SET_KINDS = ["court", "archive", "clock", "observatory", "crypt", "greenhouse", "workshop", "scriptorium", "station", "aquarium"];
scenes = scenes.flatMap(s => s === "legend" ? [150, 400, 520, 1000, 1500, 1700, 1950, 2400, 2800].map(t => "legend:" + t) : s === "legendn" ? [150, 380, 500, 800, 1080, 1300, 1500, 1900, 2400].map(t => "legendn:" + t) : s === "glint" ? [150, 350, 600, 900].map(t => "glint:" + t) : s === "deploy" ? ["home", "floors", "library", "moon", "battle", "assign", "resolve"] : s === "sets" ? SET_KINDS.map(k => "set:" + k) : [s]);
mkdirSync(OUT, { recursive: true });

const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".webp": "image/webp", ".mp3": "audio/mpeg", ".glb": "model/gltf-binary" };
const server = createServer((q, r) => { const u = decodeURIComponent((q.url || "/").split("?")[0]); const a = normalize(join(LIB_ROOT, u === "/" ? "/index.html" : u));
  if (!a.startsWith(LIB_ROOT) || !existsSync(a)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[extname(a)] || "application/octet-stream" }); r.end(readFileSync(a)); });
await new Promise(r => server.listen(0, "127.0.0.1", r)); const BASE = "http://127.0.0.1:" + server.address().port + "/";
const browser = await launchBrowser(chromium, { args: ["--no-sandbox", "--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"] });
const errs = [], saved = [];
const SIZES = { land: [844, 390], port: [390, 844] };
const kind0 = s => ({ shatter: "0.08,0.2,0.33,0.45,0.65,0.95", tear: "0.06,0.12,0.18,0.26,0.4,0.6", kickup: "0.08,0.18,0.3,0.42,0.55,0.68" })[s.split(":")[1]] || "0.05,0.12,0.2,0.3,0.4,0.52";   /* moment: 순간 시각 */
const sizesFor = s => (/^(acts|support|dice|faces|outfit:|pose:|special:|libmove:|moves:|combo:|fx:|hit:|cam:|legend|cut:|moment:|flow|finisher|glint|burnk)/.test(s) || SIZE === "land") ? [SIZES.land] : SIZE === "port" ? [SIZES.port] : [SIZES.land, SIZES.port];

/* monsters 장면: 적 차례대로 이 모델(우두머리가 첫 적) — 겹침 검사 --monsters 와 같음 */
const MONSTER_MODELS = ["dragon", "slime_pink", "puppet_mage", "robot_large"];
/* 겹침 검사와 같은 3:3 구성 */
const party3 = () => { const G = __studyGame, s = G.save; s.pageCounts=Object.assign(s.pageCounts||{},Object.fromEntries(__studyGame.data.COMBAT_PAGES.filter(x=>!x.starter&&!x.exclusiveKey&&x.rarity==="R").slice(0,4).map(x=>[x.id,2])));   /* 장서복 10벌 = 책장도 더 가짐(사서 셋 덱 6장 이상) */ s.unlockedKeyIds = ["novice", "reading-room", "midnight", "archivist", "classical-robe", "panopticon-coat", "truth-robe", "pad8", "pad9", "pad10"]; G.libs.sync(s);
  G.libs.equipKey(s, "lib2", "archivist"); G.libs.equipKey(s, "lib3", "classical-robe"); G.libs.setParty(s, ["kyu", "lib2", "lib3"]); Game.persist(); };
/* aim: 나를 노리는 적 주사위 하나와 합을 만들고(그 적 주사위가 바닥 더미로), 나머지 내 주사위도 같은 적 주사위에 → 일방 공격 화살표 */
const aimAll = () => { const B = Game.battle.state, G = Game.battle, allies = B.units.filter(u => u.side === "ally" && u.hp > 0);
  let ed = null; for (const e of B.units.filter(u => u.side === "enemy" && u.hp > 0)) e.dice.forEach((d, i) => { if (!ed && d.target && d.target.die != null && allies.some(a => a.id === d.target.unit)) ed = { unit: e.id, die: i, t: d.target }; });
  if (!ed) return false; const card = uid => G.hand(uid).find(c => G.usable(uid, c).usable);
  const c0 = card(ed.t.unit); if (c0) G.assign(ed.t.unit, ed.t.die, c0, { unit: ed.unit, die: ed.die });
  for (const a of allies) a.dice.forEach((d, i) => { if (d.card) return; const c = card(a.id); if (c) G.assign(a.id, i, c, { unit: ed.unit, die: ed.die }); });
  return allies.some(a => a.dice.some((d, i) => G.isClash(a.id, i))); };   /* 더 빠른 내 주사위가 그 적 주사위를 끌어가 합 짝이 바뀔 수 있음 */
/* 살아 있는 사서 주사위마다 쓸 수 있는 책장을 첫 적에게 놓는다(n 개까지) */
const fill = n => { const B = Game.battle.state; let k = 0;
  for (const u of B.units.filter(u => u.side === "ally" && u.hp > 0)) u.dice.forEach((d, i) => { if (k >= n || d.card) return; const e = B.units.find(x => x.side === "enemy" && x.hp > 0);
    const c = Game.battle.hand(u.id).find(c => Game.battle.usable(u.id, c).usable); if (c && e && Game.battle.assign(u.id, i, c, { unit: e.id, die: 0 }).ok) k++; }); };

async function shoot(p, name, w, h) { const f = join(OUT, `${name.replace(/[:/]/g, "-")}-${w}x${h}.png`); await p.screenshot({ path: f }); saved.push(f); }

async function run(scene, w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: SCALE }), p = await ctx.newPage();
  await ctx.addInitScript(() => { window.__stageFullRes = true; });   /* 소프트웨어 렌더러여도 원래 해상도로 찍음(stage.js) */
  if (process.env.HOUR) await ctx.addInitScript(h => { Date.prototype.getHours = () => h; }, +process.env.HOUR);   /* 중앙 홀의 시간대(hall-sky.js) */
  if (process.env.VISUAL) await ctx.addInitScript(() => {   /* 화면 비교(tools/visual.mjs): 무작위·날짜 고정. 무대 쪽 무작위는 프레임 수에 따라 달라지므로 따로 센다 */
    const gen = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, core = gen(7), stage = gen(99); let raf = false;
    const RAF = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = fn => RAF(t => { raf = true; try { fn(t); } finally { raf = false; } }); Math.random = () => raf || /\/js\/stage\/|\/vendor\//.test(new Error().stack) ? stage() : core();
    const D = Date, off = D.UTC(2026, 11, 23, 3) - D.now(); window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + off); } static now() { return D.now() + off; } }; });
  p.on("pageerror", e => errs.push(`${scene} ${w}x${h}: ${e.message}`)); p.on("console", m => { if (m.type() === "error" && !/favicon|404/.test(m.text())) errs.push(`${scene} ${w}x${h}: ${m.text()}`); });
  try {
    if (scene.startsWith("own")) {   /* 내 공부로 하기: own-empty 처음 · own 답을 붙여넣은 뒤(문제 하나 틀림) · own-list 손님 셋이 생긴 뒤 · own-home·own-floors·own-battle */
      const ans = readFileSync(join(LIB_ROOT, "tests/fixtures/own-good.json"), "utf8"); await p.goto(BASE + "index.html?own=1"); await p.waitForSelector("#own-in", { timeout: 30000 });
      if (scene === "own") { const o = JSON.parse(ans); delete o.guests[1].topics[0].questions[1].why; await p.fill("#own-in", JSON.stringify(o)); }
      else if (scene !== "own-empty") { await p.fill("#own-in", ans); await p.click('[data-k="add"]');
        if (scene !== "own-list") { await p.evaluate(() => { document.querySelector('[data-k="play"]').click(); }); await p.waitForSelector(".floor-card", { timeout: 30000 });
          if (scene === "own-home") await p.evaluate(() => window.__app.nav.home()); if (scene === "own-guest") { await p.click(".floor-card"); await p.waitForSelector(".guest-card"); await p.waitForTimeout(500); await p.click(".guest-card:last-child"); }
          if (scene === "own-battle") { await p.evaluate(() => window.__app.nav.battle(Game.data.WEAK_POINTS[2].id)); await p.waitForSelector("#question.on", { timeout: 60000 }); await p.waitForTimeout(2500); } } }
      await p.waitForTimeout(1200);
    } else if (scene === "transfer") {   /* 설정 → 저장 옮기기(코드를 내보낸 뒤 가져오기 확인 단계까지) */
      await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 });
      await p.evaluate(async () => { document.getElementById("btn-set").click(); await new Promise(r => setTimeout(r, 100));
        [...document.querySelectorAll(".set-panel button")].find(b => b.dataset.k === "tx").click(); await new Promise(r => setTimeout(r, 100));
        document.querySelector('[data-k="tx-copy"]').click(); for (let i = 0; i < 60 && !document.getElementById("tx-out"); i++) await new Promise(r => setTimeout(r, 100)); await new Promise(r => setTimeout(r, 200));
        const out = document.getElementById("tx-out").value, ta = document.getElementById("tx-in"); ta.value = out; ta.dispatchEvent(new Event("input", { bubbles: true }));
        document.querySelector('[data-k="tx-import"]').click(); await new Promise(r => setTimeout(r, 500)); });
    } else if (scene === "playlog") {   /* 설정 → 플레이 기록(가짜 기록 2판 → 복사 누른 뒤) */
      await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 });
      await p.evaluate(async () => { const s = __studyGame.save; s.playLog = [{ v: 1, at: Date.now(), g: "defamation-truth", r: "win", sc: 12, n: 1, hp: 60, ehp: 0, a: [["defamation-truth-q0", 1, 0, 0]], p: {} }, { v: 1, at: Date.now(), g: "insult", r: "quit", sc: 3, n: 1, hp: 80, ehp: 70, a: [], p: {} }];
        document.getElementById("btn-set").click(); await new Promise(r => setTimeout(r, 100));
        [...document.querySelectorAll(".set-panel button")].find(b => b.dataset.k === "log").click(); await new Promise(r => setTimeout(r, 100));
        document.querySelector('[data-k="log-copy"]').click(); await new Promise(r => setTimeout(r, 500)); });
    } else if (scene === "guests") {   /* 손님 고르기(범죄학의 층): 한 손님은 다시 찾아옴(★1), 한 손님은 ★2, 하나는 ★3 */
      await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 });
      await p.evaluate(FLOOR => { const s = Game.save, now = Date.now(); s.conqueredIds = ["beccaria", "bentham", "deterrence", "business-value"];
        s.mastery = { beccaria: { stars: 2, at: now, due: now + 864e5 * 3 }, bentham: { stars: 3, at: now, due: now + 864e5 * 7 } }; window.__app.nav.floor(FLOOR); }, FLOOR);
      await p.waitForTimeout(1500);
    } else if (/^hint(:|$)/.test(scene)) {   /* hint[:top] 보스의 낌새(형법·AI 층): 실로 매인 책과 맨 아래 가려진 책. FLOOR=ai 로 층 바꿈 */
      await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 });
      await p.evaluate(F => { const s = Game.save; for (const b of Game.data.WEAK_POINTS.filter(g => g.boss)) { const ps = b.boss.parts, n = b.id === "theft-boss" || b.id === "network-boss" ? 1 : ps.length - 1; for (const pt of ps.slice(0, n)) for (const e of Game.data.BOOK_POOLS[pt]) { if (e.k === "page") { s.pageCounts = { ...(s.pageCounts || {}), [e.id]: 2 }; s.unlockedPageIds.push(e.id); } else s.unlockedKeyIds.push(e.id); } } window.__app.nav.floor(F); }, process.env.FLOOR || "criminal-law");
      await p.waitForTimeout(1500); if (!scene.endsWith(":top")) await p.evaluate(() => { const g = document.querySelector(".guest-grid"); g.scrollTop = g.scrollHeight; }); await p.waitForTimeout(300);
    } else if (/^star(-|:)/.test(scene)) {   /* 결과 화면의 별: star-gain · star-short · star-first · star-wait · star-full, 뒤에 :밀리초 면 연출 도중 */
      const [k, ms] = scene.slice(5).split(":"), M = { gain: { before: 1, after: 2, acc: .82, need: .7, from: 0 }, third: { before: 2, after: 3, acc: .9, need: .8, from: 0 }, first: { before: 0, after: 1, acc: .8, need: 0, from: 0 }, short: { before: 1, after: 1, acc: .55, need: .7, from: 0 }, wait: { before: 1, after: 1, acc: .9, need: .7, from: new Date(2027, 0, 3, 21).getTime() }, max: { before: 3, after: 3, acc: .9, need: 0, from: 0 } }[k === "full" ? "first" : k], GIFTS = k === "full" ? 3 : 0;   /* full = 기프트 셋까지 가장 꽉 찬 화면 */
      await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 });
      await p.evaluate(async ([g, mastery, at, n]) => { const { renderResult } = await import("./js/ui/screens.js"); const root = document.getElementById("ui"); renderResult(root, { guestId: g, won: true, isRecall: mastery.before > 0, bookGain: 1, books: 2, mastery, gifts: Game.data.EGO_GIFTS.slice().sort((a, b) => b.name.length - a.name.length).slice(0, n).map((item, i) => ({ libName: "사서 " + (i + 1), item })), correct: 9, total: 11 }, window.__app.nav);
        const box = document.getElementById("result"); await Promise.all([...box.querySelectorAll("img")].map(i => i.decode().catch(() => {}))); if (at == null) { box._stars && box._stars.end(); return; } box._stars.draw(at / 1000); box.getAnimations({ subtree: true }).forEach(a => { a.pause(); a.currentTime = at; }); }, [GUEST, M, ms == null ? null : +ms, GIFTS]);
      await p.waitForTimeout(150);
    } else if (scene === "lore" || scene === "lore-seal" || scene === "lore-book") {   /* 손님 이야기(?lore=1: 자동 테스트에서도 튼다) */
      await p.goto(BASE + "index.html?lore=1"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 });
      if (scene === "lore") { await p.evaluate(g => { window.__app.nav.battle(g); }, GUEST); await p.waitForSelector("#lore", { timeout: 30000 }); await p.waitForTimeout(900); }
      else if (scene === "lore-seal") { await p.evaluate(async g => { const { renderResult } = await import("./js/ui/screens.js"); const root = document.getElementById("ui") || document.body;
          renderResult(root, { guestId: g, won: true, isRecall: false, bookGain: 1, books: 1, mastery: { before: 0, after: 1 }, gifts: [], correct: 7, total: 8 }, window.__app.nav); }, GUEST);
        await p.waitForSelector("#lore"); await p.waitForTimeout(900); }
      else { await p.evaluate(g => { const s = Game.save, now = Date.now(); s.conqueredIds = [g]; s.mastery = { [g]: { stars: 3, at: now, due: now + 864e5 * 30 } }; s.loreSeen = { [g]: 3 };
          window.__app.nav.floor(Game.data.GUEST_BY[g].floorId); }, GUEST); await p.waitForTimeout(600); await p.click(`.guest-card[data-guest="${GUEST}"]`);
        await p.evaluate(() => { const sc = document.querySelector(".gd-scroll"); const lb = document.querySelector(".lore-book"); if (sc && lb) sc.scrollTop = lb.offsetTop - sc.offsetTop - 4; }); await p.waitForTimeout(600); }
    } else if (scene === "story" || scene === "story-book") {
      await p.goto(BASE + "index.html" + (scene === "story" ? "?story=0" : "")); await p.waitForFunction(() => window.__app, null, { timeout: 30000 });
      if (scene === "story-book") await p.evaluate(() => { Game.save.story = { seen: STORY.map(c => c.n), starsAt: 0 }; window.__app.nav.library("story"); });
      await p.waitForTimeout(1200);
    } else if (scene === "deck" || scene === "deck-drawer" || scene === "deck-kw" || scene.startsWith("deck-rel") || scene === "deck-fit") {
      await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 });
      await p.evaluate(fit => { const s = Game.save, D = Game.data, all = Object.values(D.PAGE_BY); for (const p of all) s.pageCounts[p.id] = 2;
        const d = Game.deck.active(); d.pageIds.length = 0; const two = [...all.filter(p => p.starter).slice(0, 4), ...all.filter(p => !p.starter && (p.dice || []).some(x => x.type === "참격")).slice(0, 2)];
        for (const p of two) { Game.deck.toggle(p.id); Game.deck.toggle(p.id); } for (const p of all.filter(p => !p.starter && !two.includes(p))) if (d.pageIds.length < 20) Game.deck.toggle(p.id);
        all.forEach((p, i) => { s.pageGot = { ...(s.pageGot || {}), [p.id]: 1e12 + i }; }); s.pageNew = all.filter(p => !p.starter && (p.dice || []).some(x => x.type === "관통")).slice(0, 2).map(p => p.id); if (fit) { s.unlockedKeyIds = [...new Set([...s.unlockedKeyIds, "classical-robe"])]; __studyGame.libs.equipKey(s, "kyu", "classical-robe"); } Game.persist(); window.__app.nav.library("deck"); }, scene === "deck-fit");
      if (scene === "deck-fit") await p.waitForSelector(".pool-card.fit", { state: "attached" }), await p.evaluate(() => document.querySelector(".pool-card.fit").scrollIntoView({ block: "start" }));
      if (scene === "deck-kw") { await p.click('.drawer[data-drawer="kw"]'); await p.click('.chip[data-v="출혈"]'); await p.fill(".find input", "관통"); }
      if (scene.startsWith("deck-rel")) for (const id of ["red-underline", "lifted-moment"]) { const c = p.locator(`.pool-card[data-page="${id}"]`); await c.scrollIntoViewIfNeeded(); await p.waitForTimeout(300); await c.hover(); await p.mouse.down(); await p.waitForSelector(`.rel-chips .chip[data-rel="${id}"]`, { timeout: 8000 }); await p.mouse.up(); await p.waitForTimeout(700); }
      if (scene === "deck-rel-open") { await p.click(".rel-pull"); await p.waitForSelector(".rel-box.open", { timeout: 8000 }); }
      if (scene === "deck-drawer") { await p.click('.drawer[data-drawer="type"]'); await p.click('.chip[data-v="참격"]'); await p.click('.chip[data-v="관통"]'); }
      await p.waitForTimeout(1500);
    } else if (scene === "books") {   /* 책 탭: 손님 책 9종, 첫 책을 펼친 모습 */
      await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 });
      await p.evaluate(() => { const G = __studyGame, s = Game.save; Game.data.WEAK_POINTS.slice(0, 9).forEach((g, i) => { G.acq.addBooks(s, g.id, i % 4 + 1); }); Game.persist(); window.__app.nav.library("books"); });
      await p.waitForTimeout(1500);
    } else if (scene === "libs") {   /* 사서 탭: 사서 셋 열림, 이름 칸 */
      await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 });
      await p.evaluate(() => { const s = Game.save; s.unlockedKeyIds = Game.data.KEY_PAGES.map(k => k.id); Game.persist(); window.__app.nav.library("libs"); });
      await p.waitForTimeout(1500);
    } else if (scene.startsWith("set:")) {   /* 무대 세트: 전투 3:3 을 세우고 UI 를 숨긴다 */
      await p.goto(BASE + "tests/battle.html?guest=" + GUEST); await p.waitForFunction(() => window.__ready, null, { timeout: 30000 });
      await p.evaluate(party3); await p.evaluate(async () => { window.__battle.unmount(); Game.battle.leave(); window.__battle = await window.__mount(); });
      await p.evaluate(k => { window.__stage.setFloor({ kind: k, accent: "#d9a35a", props: ["scales", "candles"] }); document.getElementById("ui").style.visibility = "hidden"; }, scene.slice(4));
      await p.evaluate(() => window.__stage.debug.kkReady); await p.waitForTimeout(1500);
      if (process.env.RAY) console.log(scene, JSON.stringify(await p.evaluate(q => { const S = window.__stage, T = S.three, R = new T.Raycaster(), w = S.scene.getObjectByName("world"); w.updateMatrixWorld(true); return q.split(";").map(x => { const [a, b, y0 = 7] = x.split(",").map(Number); R.set(new T.Vector3(a, y0, b), new T.Vector3(0, -1, 0)); const h = R.intersectObject(w, true).filter(i => !i.object.isPoints)[0]; return [a, b, h ? +h.point.y.toFixed(2) : null]; }); }, process.env.RAY)));   /* RAY="x,z[,위에서 y];…" 그 자리 물건 윗면 높이 */
    } else if (scene.startsWith("hallact:")) {
      const [, list, ts = "1,2,3,4,5,6,7,8"] = scene.split(":"), want = list.split("+").map(x => x.split("="));
      await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 });
      await p.evaluate(() => { const G = __studyGame, s = G.save; s.unlockedKeyIds = G.data.KEY_PAGES.map(k => k.id); G.libs.sync(s); Game.persist(); window.__app.nav.home(); }); await p.waitForTimeout(1500);
      await p.evaluate(async w => { const S = window.__app.stage; await S.showLife(__studyGame.libs.ORDER.slice(0, w.length), { want: w.map(x => x[0]), wantAct: w.map(x => x[1]), first: [60, 60] }); const L = S.lifeNow().life, up = L.update; window.__lt = 0; window.__lgo = 0; L.update = () => {}; window.__lstep = to => { while (window.__lt < to) { for (const l of L.people) l.F.update(1 / 30); up(1 / 30); window.__lt += 1 / 30; } }; }, want);
      const parts = [], crop = CROP.split(",").map(Number);
      for (const t of ts.split(",").map(Number)) { await p.evaluate(async t => { for (let k = window.__lt; k < t; k += 0.1) { window.__lstep(Math.min(t, k + 0.1)); await new Promise(r => setTimeout(r, 0)); } window.__lstep(t); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }, t); parts.push(await p.screenshot(crop.length === 4 ? { clip: { x: crop[0], y: crop[1], width: crop[2], height: crop[3] } } : {})); }
      { const { default: sharp } = await import("sharp"), m = await sharp(parts[0]).metadata(), C = m.width > 600 ? 2 : 4, W = m.width, H = m.height, f = `${OUT}/hallact.png`;
        await sharp({ create: { width: C * (W + 4), height: Math.ceil(parts.length / C) * (H + 4), channels: 3, background: "#000" } }).composite(parts.map((input, i) => ({ input, left: i % C * (W + 4), top: Math.floor(i / C) * (H + 4) }))).png().toFile(f); console.log(f); }
      await ctx.close(); return;
    } else if (scene.startsWith("life")) {   /* life[:초] 첫 화면 중앙 홀 일상: 장서복 전부 해금(사서 4명) 뒤 초(기본 2) 지나서 */
      await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 });
      await p.evaluate(() => { const G = __studyGame, s = G.save; s.unlockedKeyIds = G.data.KEY_PAGES.map(k => k.id); G.libs.sync(s); Game.persist(); window.__app.nav.home(); });
      if (+LIBS_N > 0) { await p.waitForTimeout(1500); await p.evaluate(n => window.__app.stage.showLife(window.__studyGame.libs.ORDER.slice(0, n)), +LIBS_N); }
      await p.waitForTimeout(1000 * +(scene.split(":")[1] || 2));
    } else if (scene.startsWith("burnk:")) {   /* burnk:<0~1>[:권수[:등급,등급]] 화로 소각 컷신을 그 진행도(k)에 세워 두고 찍음 */
      await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 });
      await p.evaluate(() => { const G = __studyGame; G.acq.addBooks(G.save, "pomodoro", 2); Game.persist(); window.__app.nav.library("books", "pomodoro"); });
      await p.waitForTimeout(2500);
      await p.evaluate(([K, N, P]) => { document.getElementById("ui").classList.add("burning"); const D = Game.data; window.__app.stage.burnBook({ cover: new URL(D.bookCoverSrc(D.GUEST_BY.pomodoro), document.baseURI).href, n: +N || 1, pages: P ? P.split(",") : ["R"], seek: () => window.__burnK ?? +K.split(",")[0] }); }, scene.split(":").slice(1));
      const ks = scene.split(":")[1].split(","), parts = [];
      const settle = () => p.evaluate(() => new Promise(r => { let i = 0; const f = () => ++i > 3 ? r() : requestAnimationFrame(f); f(); }));
      await p.waitForTimeout(400);
      if (ks.length > 1) {   /* 여러 순간: 페이지를 한 번만 열고 이어 찍어 한 장(burn-sheet.png, 두 줄씩)으로 붙인다 */
        for (const k of ks) { await p.evaluate(k => { window.__burnK = +k; }, k); await settle(); parts.push(await p.screenshot({ scale: "css" })); }
        const sharp = (await import("sharp")).default, C = 3, gap = 4;
        await sharp({ create: { width: C * (w + gap), height: Math.ceil(parts.length / C) * (h + gap), channels: 3, background: "#000" } }).composite(parts.map((input, i) => ({ input, left: i % C * (w + gap), top: Math.floor(i / C) * (h + gap) }))).png().toFile("shots/shot/burn-sheet.png"); }
      else await settle();
    } else if (scene.startsWith("burn")) {   /* burn[:ms] 도서관 책 탭에서 1권 소각 → ms 뒤(기본 1500) 화로 정화 컷신 한 순간 */
      await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 });
      await p.evaluate(([id, n]) => { const G = __studyGame; G.acq.addBooks(G.save, id, n); Game.persist(); window.__app.nav.library("books", id); }, [scene.split(":")[2] || "pomodoro", scene.split(":")[2] ? 8 : 2]);
      await p.waitForTimeout(2500); await p.click(scene.split(":")[2] ? "#btn-burnall" : "#btn-burn1"); await p.waitForTimeout(+(scene.split(":")[1] || 1500));
    } else if (scene === "imprint-lib") {   /* 도서관 각인 탭: 20명 정화, 5권 꽂음 */
      await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 });
      await p.evaluate(() => { const s = Game.save, L = Game.data.WEAK_POINTS.filter(g => !g.boss).map(g => g.id); s.conqueredIds = L.slice(0, 20); s.mastery = Object.fromEntries(L.slice(0, 20).map((id, i) => [id, { stars: 1 + i % 3, at: Date.now(), due: Date.now() + 9e8 }])); s.imprints = L.slice(2, 7); window.__app.nav.library("imprint"); }); await p.waitForTimeout(1200);
    } else if (scene === "gifts") {   /* 기프트 탭: 기프트 12개 보유, 6개 착용 */
      await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 });
      await p.evaluate(() => { const E = Game.data.EGO_GIFTS.slice(0, 12), eq = {}; for (const g of E) if (!eq[g.slot]) eq[g.slot] = g.id; __studyGame.setGifts(E.map(g => g.id), eq); window.__app.nav.library("gifts"); });
      await p.waitForTimeout(1500);
    } else if (scene === "nav") {   /* 책갈피 서랍(목차)을 연 모습 */
      await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 }); await p.waitForTimeout(800);
      await p.click("#nav-bm"); await p.waitForTimeout(500);
    } else if (scene === "spawn") {   /* 분신·소환(gimmick.js): 갈라지는 중 → 다 선 뒤 */
      await p.goto(BASE + "tests/battle.html?guest=beccaria"); await p.waitForFunction(() => window.__ready, null, { timeout: 30000 });
      await p.evaluate(async () => { Game.data.GUEST_BY.beccaria.gimmick = { rules: [{ id: "split", name: "갈라짐", when: { every: 1 }, do: { spawn: { n: 2, hp: 0.3, name: "갈라진 조각" } }, answer: "any" }] };
        window.__battle.unmount(); Game.battle.leave(); window.__battle = await window.__mount(); });
      await p.waitForSelector("#question.on"); await p.waitForTimeout(1500);
      await p.evaluate(() => { const u = mbLive("enemy")[2]; mb.x[u.id].cu.hp = 0; mbSync(u); window.__stage.syncUnits(Game.battle.state.units); });
      await p.evaluate(() => { const i = Game.battle.question().correctIndex, o = document.querySelectorAll(".q-opt"); (document.querySelector(`.q-opt[data-i="${i}"]`) || o[0]).click(); }); await p.waitForTimeout(400);
      await p.evaluate(() => { const S = window.__stage, add = S.addUnits; S.addUnits = (...a) => { window.__sp = 1; return add(...a); }; document.getElementById("btn-open").click(); });
      await p.waitForFunction(() => window.__sp, null, { timeout: 40000 }); await p.waitForTimeout(300); await shoot(p, "spawn-a", w, h);
      await p.waitForTimeout(1500);
    } else if (scene.startsWith("review")) {   /* 복습 접대: review 층 화면의 카드 · review-battle 첫 문제 · review-result 결과 */
      await p.addInitScript(() => { window.__noCut = true; });   /* 우두머리 등장 컷신 도중에 찍히지 않게 */ await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 });
      await p.evaluate(() => { Game.save.conqueredIds = ["beccaria", "robbery", "neural-network", "what-is-ai", "insult"]; Game.persist(); }); await p.evaluate(party3); await p.evaluate(() => window.__app.nav.floors()); await p.waitForTimeout(1800);
      if (scene !== "review") { await p.click(".review-card"); await p.waitForFunction(() => Game.battle.questionInfo() && document.querySelector("#question *"), null, { timeout: 20000 }); await p.waitForTimeout(3500); }
      if (scene === "review-result") { await p.evaluate(() => { [1, 0, 1, 1].forEach(k => { Game.battle.answer(!!k); Game.battle.resolve(); }); mb.outcome = "win"; mbFinish(); const r = Game.battle.settle(); window.__review = r; }); await p.evaluate(async () => { const m = await import("./js/ui/screens.js"); m.renderResult(document.getElementById("ui"), window.__review, window.__app.nav); }); await p.waitForTimeout(800); }
    } else if (scene === "concepts" || scene === "concepts-guest") {   /* 도서관 [개념] 탭(틀린 문제 섞임, 첫 문제 답 펼침) · 손님 정보의 개념 줄 */
      await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 });
      await p.evaluate(sc => { const M = {}, day = libDay(Date.now()), gs = ["beccaria", "three-conditions", "deterrence", "theft-intent", "aggravated-theft", "property-theft", "robbery", "quasi-robbery", "loss-gradient", "neural-network"]; Game.save.conqueredIds = gs;
        let i = 0; for (const c of CONCEPTS) for (const q of c.qs) if (gs.includes(REVIEW_SRC[q])) { i++; const b = i % 9 === 0 ? 0 : 1 + i % 5; M[q] = { b, d: day + b, t: day - 2, k: b, n: b + 1, l: 0 }; } Game.save.qmem = M;
        if (sc === "concepts") window.__app.nav.library("concepts", "theft-start"); else window.__app.nav.floor("criminal-law"); }, scene); await p.waitForTimeout(1200);
      if (scene === "concepts") await p.click(".cc-qs button"); else { await p.click('.guest-card[data-guest="theft-intent"]'); await p.waitForTimeout(500); await p.evaluate(() => document.querySelector(".cc-row").scrollIntoView({ block: "center" })); } await p.waitForTimeout(300);
    } else if (scene === "gdetail") {   /* 손님 정보(--guest), 보상까지 내림. 풀 첫 책장만 얻은 상태 */
      await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 });
      await p.evaluate(g => { const e = Game.books.pool(g)[0], s = Game.save; s.pageCounts[e.id] = 1; s.unlockedPageIds.push(e.id); window.__app.nav.floor(Game.data.GUEST_BY[g].floorId); }, GUEST); await p.waitForTimeout(700);
      await p.click(`.guest-card[data-guest="${GUEST}"]`); await p.evaluate(() => { document.querySelector(".pool-tx").scrollIntoView({ block: "center" }); }); await p.waitForTimeout(300);
    } else if (scene === "purified") {   /* 정화 결과(--guest): 책장 하나 얻고 보스가 열린 줄까지 */
      await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 });
      await p.evaluate(g => { __studyGame.acq.addBooks(Game.save, g, 3); Game.persist(); const f = Game.books.burn;
        Game.books.burn = (...a) => ({ ...f(...a), merged: [{ id: "theft-boss", concept: "절도죄의 대서고" }] }); window.__app.nav.library("books", g); }, GUEST); await p.waitForTimeout(700);
      await p.click("#btn-burn1"); await p.waitForTimeout(600); await p.evaluate(() => window.__app.stage.finishNow()); await p.waitForSelector("#burn-result", { timeout: 60000 }); await p.waitForFunction(() => !document.querySelector("#ui.burning") && +getComputedStyle(document.getElementById("burn-result")).opacity === 1); await p.waitForTimeout(1500);
      console.log("burn-result", await p.evaluate(() => { const b = document.getElementById("burn-result"), r = b.getBoundingClientRect(); return JSON.stringify({ r: [r.x, r.y, r.width, r.height], op: getComputedStyle(b).opacity, tx: b.textContent.length, ui: document.getElementById("ui").className }); }));
    } else if (scene === "peek") {   /* 층 카드를 길게 눌러 쪽지가 뜬 모습 */
      await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 }); await p.evaluate(() => window.__app.nav.floors()); await p.waitForTimeout(1200);
      const bb = await (await p.$(".floor-card")).boundingBox(); await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.mouse.down(); await p.waitForTimeout(700);
    } else if (scene.startsWith("orbit")) {   /* orbit[:도[:높이[:줌]]] 첫 화면을 돌려 본 모습(기본 180도 = 화로 뒤에서 정문 쪽) */
      const [, deg = 180, el = 0, zoom = 1] = scene.split(":").map((v, i) => i ? Number(v) : v);
      await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 }); await p.evaluate(() => window.__app.stage.debug.kkReady);
      await p.evaluate(([d, el, zoom]) => { const o = window.__app.stage.orbitNow; Object.assign(o.target, { az: d * Math.PI / 180, el, zoom }); Object.assign(o.state, o.target); }, [deg, el, zoom]); await p.waitForTimeout(1500);
    } else if (["home", "floors", "library", "moon"].includes(scene)) {
      await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 });
      if (scene !== "home") await p.evaluate(s => window.__app.nav[s](), scene);
      await p.waitForTimeout(1500);
    } else if (["battle", "assign", "aim", "einfo", "hold", "gimmick", "resolve", "verdict", "draw", "monsters", "monsters-assign", "big", "emo", "emo-in", "gm", "gm-note", "garden", "hand8", "hand-fit", "cost", "party", "party-open", "pet-open", "held", "reroll", "reroll:pick", "wrong", "key", "imprint", "imprint-on"].includes(scene)) {
      await p.goto(BASE + "tests/battle.html?guest=" + (scene === "gimmick" ? "insult" : scene === "gm" || (scene === "gm-note" && GUEST === "beccaria") ? "quasi-robbery" : GUEST)); await p.waitForFunction(() => window.__ready, null, { timeout: 30000 });
      await p.evaluate(party3);
      if (scene.startsWith("monsters")) await p.evaluate(([gid, ms]) => { ms.forEach((m, i) => { const e = Game.data.GUEST_BY[gid].enemies[i]; if (e) e.model = m; }); }, [GUEST, MONSTER_MODELS]);
      await p.evaluate(async () => { window.__battle.unmount(); Game.battle.leave(); window.__battle = await window.__mount(); });
      await p.waitForSelector("#question.on");
      if (scene === "imprint" || scene === "imprint-on") {   /* 각인 고르기(얼룩 한 장, 글이 긴 것) / 둘을 고른 뒤 배치 */
        await p.evaluate(on => { const c = (id, side) => ({ id, side, star: 2 }); if (on) { mb.im.taken = [c("legality", "good"), c("business-means", "stain")]; mb.combo = 3; } else { mb.battle.phase = "imprint"; mb.im.offer = [c("theft-intent", "good"), c("business-means", "stain"), c("three-conditions", "good")]; } window.__battle.render(); }, scene === "imprint-on"); if (scene === "imprint") await p.waitForSelector("#imprint.fan.show", { timeout: 40000 }); await p.waitForTimeout(700);
        if (scene === "imprint-on") { const ci = await p.evaluate(() => Game.battle.question().correctIndex); await p.click(`.q-opt[data-i="${ci}"]`); await p.waitForTimeout(700); }
      } else if (scene === "gm-note") {   /* 적 기믹 칩을 눌러 표 쪽지가 뜬 모습(--guest) */
        await p.evaluate(async () => (await import("/js/ui/peek.js")).bindPeek(document.getElementById("ui"))); await p.waitForTimeout(400); const bb = await (await p.$(".gm")).boundingBox(); await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.waitForTimeout(500);
      } else if (scene === "key") {   /* 핵심 문제(사례형) 중 가장 긴 것 */
        await p.evaluate(() => { const m = __studyGame.battleApi.mb, len = q => q.prompt.length + q.options.join("").length, q = Game.data.KEY_QUESTIONS[m.guest.id].slice().sort((a, b) => len(b) - len(a))[0]; m.cur = { q: { ...q, options: q.options.slice() }, isKey: true }; window.__battle.render(); }); await p.waitForTimeout(800);
      } else if (scene === "wrong") {
        await p.evaluate(() => { const m = __studyGame.battleApi.mb, len = q => 2 * Math.max(...q.options.map(o => o.length)) + (q.why || "").length;
          const q = Game.data.GUEST_BY[m.guest.id].questions.concat(Game.data.KEY_QUESTIONS[m.guest.id] || []).filter(q => q.type === "mc").sort((a, b) => len(b) - len(a))[0];
          m.cur.q = { ...q, options: q.options.slice() }; window.__battle.render(); const bad = [...q.options.keys()].filter(i => i !== q.correctIndex).sort((a, b) => q.options[b].length - q.options[a].length)[0]; document.querySelector(`.q-opt[data-i="${bad}"]`).click(); });
        await p.waitForTimeout(3000);
      } else if (scene === "gm") {   /* 우두머리 체력을 절반 아래로 → 오답 */
        await p.evaluate(() => { const e = Game.battle.state.units.find(u => u.side === "enemy" && u.leader); const X = __studyGame.battleApi.internals()[e.id]; X.cu.hp = e.hp = Math.floor(e.maxHp * 0.4); window.__battle.render(); });
        const ci = await p.evaluate(() => Game.battle.question().correctIndex);
        await p.evaluate(ci => { const b = [...document.querySelectorAll(".q-opt")].find(b => +b.dataset.i !== ci), f = document.getElementById("q-short");
          if (b) b.click(); else if (f) { f.value = "모름"; f.form.requestSubmit(); } else Game.battle.answer(false); }, ci);
        await p.waitForTimeout(500);
      } else if (scene !== "battle" && scene !== "monsters") {
        const ci = await p.evaluate(() => Game.battle.question().correctIndex);
        await p.evaluate(ci => { const b = document.querySelector(`.q-opt[data-i="${ci}"]`); if (b) b.click(); else Game.battle.answer(true); }, ci);
        await p.waitForTimeout(600); if (scene === "cost") { await p.evaluate(() => { const A = __studyGame.battleApi, X = A.internals().a1, P = __studyGame.engine.PAGE_BY, u = Game.battle.state.units.find(x => x.id === "a1"); u.emotion = 3; u.maxLight = 6; u.light = 5;
          const set = (id, cost, mod) => { P[id].cost = cost; P[id].costMod = () => mod; return id; };   /* 화면 확인용으로만 이 창에서 비용을 바꾼다 */
          X.handIds.splice(0, X.handIds.length, set("stamp-seal", 2, 0)); A.assign("a1", u.dice.findIndex(d => !d.card), "stamp-seal", null);
          X.handIds.push("turn-page", set("singled-out", 2, -1), set("intent-to-defame", 3, -2), set("cover-slam", 1, -1), set("focus-line", 2, 1), set("silence", 0, 0), set("press-megaphone", 5, 0)); window.__battle.render(); }); await p.waitForTimeout(300); }
        if (scene === "hand8" || scene === "hand-fit") { await p.evaluate(fit => { const X = __studyGame.battleApi.internals(); if (fit) X.a1.keyId = "social-norm-coat"; X.a1.handIds.splice(0, X.a1.handIds.length, "turn-page", "press-megaphone", "silence", "intent-to-defame", "focus-line", "singled-out", "cover-slam", "stamp-seal"); __studyGame.battleApi.mb.combo = 3; window.__battle.render(); }, scene === "hand-fit"); await p.click('.speed-die[data-side="enemy"]'); await p.waitForTimeout(400); }
        if (scene === "party") { await p.evaluate(() => { const A = __studyGame.battleApi, X = A.internals(), B = Game.battle.state;   /* 동료에게 건네는 책장: 사본·+N 이 있는 손패, 맡긴 값·덮인 사본 칩 */
          X.a1.handIds.splice(0, X.a1.handIds.length, "same-time-same-place", "left-in-keeping", "brief-borrowing", "brief-borrowing~copy", "turn-page"); const a = B.units.find(u => u.id === "a1"); a.light = 6; a.maxLight = 6; a.emotion = 2;
          X.a3.lentIn.push("brief-borrowing~copy"); A.mb.entrust = { from: "a2", type: "관통", n: 3, scene: B.scene, die: null }; Game.battle.assign("a1", 0, "left-in-keeping", null); X.a1.handIds.push("left-in-keeping"); window.__battle.render(); }); await p.waitForTimeout(400); }
        if (scene === "party-open") {
          await p.evaluate(() => { const A = __studyGame.battleApi, X = A.internals(), B = Game.battle.state, al = B.units.filter(u => u.side === "ally"), e = B.units.find(u => u.side === "enemy" && u.hp > 0);
            al.forEach((u, i) => { u.dice.forEach((d, j) => { Game.battle.unassign(u.id, j); d.speed = 12 - i * 3 - j; }); X[u.id].handIds.splice(0, 9, ...(i ? ["cover-slam", "turn-page"] : ["same-time-same-place", "left-in-keeping"])); u.light = u.maxLight = 6; u.emotion = 2; });
            X[e.id].cu.hp = X[e.id].cu.hpMax = 200; X[e.id].cu.st = X[e.id].cu.stMax = 200; X[e.id].cu.resist = X.a1.cu.resist;
            const t = { unit: e.id, die: null }; Game.battle.assign("a1", 0, "same-time-same-place", t); if (al[0].dice[1]) Game.battle.assign("a1", 1, "left-in-keeping", null); Game.battle.assign("a2", 0, "cover-slam", t); if (al[2]) Game.battle.assign("a3", 0, "turn-page", t); window.__battle.render(); });
          await p.evaluate(() => { window.__verdictHold = "relay"; }); await p.click("#btn-open"); await p.waitForFunction(() => [...document.querySelectorAll("#clash-panel .cp-die.shown")].some(n => /이어받음/.test(n.textContent)), null, { timeout: 40000 }); await p.waitForTimeout(1500); }
        if (scene === "pet-open") {   /* 곁눈이 따라다니는 막: 배치 화면 → 곁눈이 쫀 교환의 합 패널 */
          await p.evaluate(() => { const A = __studyGame.battleApi, X = A.internals(), B = Game.battle.state, a = B.units.find(u => u.id === "a1"), e = B.units.find(u => u.side === "enemy" && u.hp > 0);
            a.dice.forEach((d, j) => Game.battle.unassign("a1", j)); X.a1.pet = { born: B.scene - 1, until: B.scene + 2 }; X.a1.handIds.splice(0, 9, "ink-necklace", "fallen-eye", "lens-peck", "turn-page"); a.light = a.maxLight = 6; a.emotion = 2; X[e.id].cu.hp = X[e.id].cu.hpMax = 200; X[e.id].cu.st = X[e.id].cu.stMax = 200;
            Game.battle.assign("a1", 0, "ink-necklace", { unit: e.id, die: null }); window.__battle.render(); });
          await p.waitForTimeout(2500); await p.screenshot({ path: join(OUT, "pet-assign.png") });
          await p.evaluate(() => { window.__verdictHold = "pet"; }); await p.click("#btn-open"); await p.waitForFunction(() => [...document.querySelectorAll("#clash-panel .cp-die.shown")].some(n => /곁눈/.test(n.textContent)), null, { timeout: 40000 }); await p.waitForTimeout(1200); }
        if (scene.startsWith("reroll")) {   /* reroll[:pick] 폭주·골라 굴리기가 실제 전투 화면에서: 합 패널과 무대 주사위가 같이 도는 순간마다 한 장 + 끝난 뒤 */
          const pick = scene.endsWith(":pick"); await p.evaluate(pick => { const S = __studyGame, X = S.battleApi.internals(), B = Game.battle.state, a = B.units.find(u => u.id === "a1"), e = B.units.find(u => u.side === "enemy" && u.hp > 0);
            S.engine.PAGE_BY["t-roll"] = { id: "t-roll", name: "시험 책장", cost: 0, dice: pick ? [{ type: "관통", min: 2, max: 9, pick: true }] : [{ type: "타격", min: 5, max: 5, boom: 2 }] };
            for (const u of B.units) if (u !== a) u.dice = []; a.dice = [{ speed: 9, card: null, target: null }]; X.a1.handIds.splice(0, 9, "t-roll"); X[e.id].cu.hp = X[e.id].cu.hpMax = e.hp = e.maxHp = 400; X[e.id].cu.st = X[e.id].cu.stMax = 400;
            Game.battle.assign("a1", 0, "t-roll", { unit: e.id, die: null }); window.__battle.render(); window.__ph = []; const q = document.querySelector("#clash-panel"); new MutationObserver(() => { const b = q.querySelector(".cp-side.l .cp-big"), t = b && b.textContent; if (t && t !== window.__ph.at(-1)) window.__ph.push(t); }).observe(q, { subtree: true, childList: true, characterData: true }); }, pick);
          await p.evaluate(() => { window.__verdictHold = "reroll"; }); await p.clock.install(); await p.clock.pauseAt(Date.now() + 3600e3); await p.evaluate(() => document.getElementById("btn-open").click());
          for (let i = 0, n = 1; i < 90 && n < (pick ? 5 : 7); i++) { await p.clock.runFor(33); const c = await p.evaluate(() => window.__ph.length); if (!pick && !globalThis.boomShot && await p.$(".float-num.boom")) { globalThis.boomShot = 1; await p.clock.runFor(99); await p.screenshot({ path: join(OUT, "reroll-boom-word.png") }); } if (c > n) { n = c; await p.clock.runFor(48); await p.screenshot({ path: join(OUT, `reroll-${pick ? "pick" : "boom"}-${n - 1}.png`) }); } }
          await p.clock.resume(); console.log("큰 숫자:", (await p.evaluate(() => window.__ph)).join(" → ")); }
        if (scene === "held") {   /* 남은 수비 주사위: 치고 막기 책장이 주사위 하나짜리와 합 → 남은 방어가 다음 일방 공격을 막는다 */
          await p.evaluate(() => { const S = __studyGame, X = S.battleApi.internals(), B = Game.battle.state, a = B.units.find(u => u.id === "a1"), e = B.units.find(u => u.side === "enemy" && u.hp > 0);
            S.engine.PAGE_BY["t-held"] = { id: "t-held", name: "시험 책장", cost: 0, dice: [{ type: "참격", min: 6, max: 9 }, { type: "방어", min: 6, max: 9 }] };
            for (const u of B.units) if (u !== a && u !== e) u.dice = []; a.dice = [{ speed: 9, card: null, target: null }]; X.a1.handIds.splice(0, 9, "t-held"); X[e.id].cu.hp = X[e.id].cu.hpMax = 200; X[e.id].cu.st = X[e.id].cu.stMax = 200;
            const cid = e.dice[0].card, D = X[e.id].diePages; D.length = 0; D.push({ name: "시험", dice: [{ type: "참격", min: 2, max: 4 }] }, { name: "시험", dice: [{ type: "참격", min: 2, max: 4 }] }); e.dice = [5, 3].map(speed => ({ speed, card: cid, target: { unit: "a1", die: 0 } })); X[e.id].orig = e.dice.map(d => ({ ...d.target }));
            Game.battle.assign("a1", 0, "t-held", { unit: e.id, die: 0 }); window.__verdictHold = "held"; window.__battle.render(); });
          await p.click("#btn-open"); await p.waitForFunction(() => /방어 대기/.test(document.body.innerText), null, { timeout: 40000 }); await p.waitForTimeout(150); await p.screenshot({ path: join(OUT, "held-wait.png") });
          await p.waitForFunction(() => /남은 방어/.test((document.querySelector("#clash-panel .cp-die.shown") || {}).textContent || [...document.querySelectorAll("#clash-panel .cp-die.shown")].map(n => n.textContent).join()), null, { timeout: 40000 }); await p.waitForTimeout(900); }
        if (scene === "gimmick") { await p.evaluate(() => { const A = __studyGame.battleApi, X = A.internals(), B = Game.battle.state;
          X.a1.handIds.splice(0, X.a1.handIds.length, "complaint-only", "press-megaphone", "intent-to-defame", "singled-out", "social-norm-shield"); const a = B.units.find(u => u.id === "a1"); a.light = 6; a.maxLight = 6; a.emotion = 2;
          Game.battle.give("a1", "haste", 2); Game.battle.give("a1", "bleed", 3); const e = B.units.find(u => u.side === "enemy"); Game.battle.give(e.id, "bleed", 4); Game.battle.give(e.id, "para", 1);
          Game.battle.assign("a1", 0, "complaint-only", null); window.__battle.render(); }); await p.waitForTimeout(400); } else if (scene === "einfo") { await p.click('.speed-die[data-side="enemy"]'); await p.waitForTimeout(300); } else if (scene === "hold") { const bb = await (await p.$("#hand .card")).boundingBox(); await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.mouse.down(); await p.waitForTimeout(800); } else if (scene === "big") { await p.evaluate(() => { const mb = __studyGame.battleApi.mb, e = Game.battle.state.units.find(u => u.side === "enemy" && u.hp > 0 && u.dice.length); mb.cards[e.dice[0].card].big = true; window.__battle.render(); }); await p.waitForTimeout(1200); } else if (scene === "aim") { if (!await p.evaluate(aimAll)) errs.push(`aim ${w}x${h}: 합을 못 만듦`); } else await p.evaluate(fill, scene === "assign" ? 1 : 99); await p.evaluate(() => window.__battle.render && window.__battle.render());
        if (scene === "verdict") { await p.evaluate(() => { const B = Game.battle.state; for (const u of B.units.filter(u => u.side === "ally" && u.hp > 0)) u.dice.forEach((d, i) => { const e = B.units.find(x => x.side === "enemy" && x.hp > 0 && x.dice.length); const c = Game.battle.hand(u.id).find(c => Game.battle.usable(u.id, c).usable); if (c && e) Game.battle.assign(u.id, i, c, { unit: e.id, die: i % e.dice.length }); }); window.__battle.render(); });
                    /* 합 하나가 끝나면 전투가 멈추고(__verdictHold), 가장자리 빛 애니메이션은 켜질 때마다 VERDICT_MS 에 세운다 */
          await p.evaluate(ms => { window.__verdictHold = true; const v = document.getElementById("clash-edge"); new MutationObserver(() => { if (!v.querySelector("i.on")) return;
            for (const a of document.getAnimations()) if (a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest("#clash-edge")) { a.currentTime = Math.min(ms, a.effect.getTiming().duration - 1); a.pause(); } }).observe(v, { subtree: true, attributes: true, attributeFilter: ["class"] }); }, Number(process.env.VERDICT_MS || 120));
          await p.click("#btn-open"); await p.waitForSelector("#clash-edge i.on", { timeout: 30000 }); await p.waitForTimeout(2500); }
        else if (scene === "emo" || scene === "emo-in") {   /* 한 막을 끝까지(빨리 감기 없이) → 흡수 직전 멈춤 / 흡수 EMO_MS 뒤 페이지 시간을 멈춤 */
          await p.evaluate(() => { window.__emoHold = true; }); await p.click("#btn-open");
          await p.waitForFunction(() => __stage.debug.emo && __stage.debug.emo().orbs > 0 && !document.querySelector("#clash-panel.on"), null, { timeout: 90000 }); await p.waitForTimeout(1200);
          console.log(scene, w + "x" + h, "감정 빛", JSON.stringify(await p.evaluate(() => ({ ...__stage.debug.emo(), dropped: __stage.debug.emoDropped }))));
          if (scene === "emo-in") await p.evaluate(ms => new Promise(res => { const S = __stage; const t0 = performance.now(); S.emoAbsorb({}); const off = S.onFrame(() => { if (performance.now() - t0 >= ms) { off(); S.tickers.clear(); res(); } }); }), Number(process.env.EMO_MS || 250));
        }
        else if (scene === "garden") {   /* 아공간 핏빛 정원: 첫 사서가 정원 책장을 내고 막을 치른 뒤(무대가 정원, 적 발밑 장미) */
          await p.evaluate(() => { const A = __studyGame.battleApi, X = A.internals(), B = Game.battle.state; X.a1.handIds.unshift("blood-garden"); const a = B.units.find(u => u.id === "a1"); a.light = 6; a.maxLight = 6; a.emotion = 2;
            for (const u of B.units.filter(u => u.side === "ally" && u.hp > 0)) u.dice.forEach((d, i) => { const e = B.units.filter(x => x.side === "enemy" && x.hp > 0 && x.dice.length)[i % 2] || B.units.find(x => x.side === "enemy" && x.hp > 0);
              const c = u.id === "a1" && i === 0 ? "blood-garden" : Game.battle.hand(u.id).find(c => c !== "blood-garden" && Game.battle.usable(u.id, c).usable); if (c && e) Game.battle.assign(u.id, i, c, { unit: e.id, die: e.dice.length ? i % e.dice.length : null }); }); window.__battle.render(); });
          await p.click("#btn-open"); await p.waitForFunction(() => __stage.place() === "garden" && Game.battle.state.phase !== "resolve" && !document.querySelector("#clash-panel.on"), null, { timeout: 120000 });
          await p.waitForSelector("#question.on"); const ci2 = await p.evaluate(() => Game.battle.question().correctIndex);
          await p.evaluate(ci => { const b = document.querySelector(`.q-opt[data-i="${ci}"]`); if (b) b.click(); else Game.battle.answer(true); }, ci2);
          await p.evaluate(() => { const m = __studyGame.battleApi.mb; m.place.flowers = 8; m.combo = 5; m.im.taken = [{ id: "beccaria", side: "good", star: 1 }, { id: "insult", side: "stain", star: 1 }]; for (const u of m.battle.units) for (const s of ["bleed", "haste"]) Game.battle.give(u.id, s, 2); window.__battle.render(); });   /* 막 아래 줄(각인·꽃 수·연속)이 가장 찰 때 */
          await p.click('.speed-die[data-side="ally"]'); await p.click('.speed-die[data-side="enemy"]');
          await p.waitForTimeout(2500);
          console.log(scene, w + "x" + h, JSON.stringify(await p.evaluate(() => ({ place: Game.battle.place(), roses: __stage.debug.roses }))));
        }
        else if (scene === "draw") {   /* 합 판에 무승부·막음·회피 + 꼬리표(재사용 등) 줄이 다 있는 모습. 칸 밖으로 넘치거나 두 줄이 된 것은 콘솔에 */
          console.log("draw", w + "x" + h, "넘침:", JSON.stringify(await p.evaluate(async () => {
            const { installClash } = await import("/js/ui/battle-clash.js"), B = Game.battle.state, a = B.units.find(u => u.side === "ally"), e = B.units.find(u => u.side === "enemy"), $ = id => document.getElementById(id), card = Game.battle.hand("a1")[0];
            const hub = { G: Game, B: () => B, fast: true, el: { clash: $("clash-panel"), dice: document.createElement("i"), edge: $("clash-edge"), skip: document.createElement("i"), stack: document.createElement("i") }, barsFloor: () => 60, pointOf: id => ({ x: innerWidth * (id === a.id ? 0.4 : 0.6), y: innerHeight * 0.45 }) };
            installClash(hub); const d = (type, x) => ({ type, min: 10, max: 14, value: 12, ...x }), st = (x, y, r, q) => ({ aDie: d("참격", x), bDie: d("관통", y), aResult: r, bResult: q || r });
            hub.showClash({ a: { unit: a.id, card }, b: { unit: e.id, card }, target: e.id, steps: [st({}, {}, "draw"), st({ reused: 1 }, { retry: 1 }, "draw"), st({ relay: 1 }, { reused: 1 }, "draw"), st({ pet: 1 }, {}, "draw"), st({}, {}, "block", "evade"), st({}, {}, "win", "lose")] }, true); hub.revealClash(); hub.placeClash();
            const bad = []; for (const r of document.querySelectorAll("#clash-panel .cp-die")) { const R = r.getBoundingClientRect(), P = r.closest(".cp-side").getBoundingClientRect(); if (R.left < P.left + 10 || R.right > P.right - 10) bad.push([r.textContent, "판 여백", Math.round(R.left - P.left), Math.round(P.right - R.right)]); for (const c of r.children) { const q = c.getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(c); const lines = new Set([...g.getClientRects()].map(z => Math.round(z.bottom / 9))).size;
              if (q.left < R.left - 1 || q.right > R.right + 1 || (c.classList.contains("res") || c.classList.contains("rng")) && lines > 1) bad.push([r.textContent, c.className, Math.round(q.left - R.left), Math.round(R.right - q.right), lines]); } }
            return bad; }))); await p.waitForTimeout(300); }
        else if (scene === "resolve") { await p.click("#btn-open"); await p.waitForSelector("#clash-panel.on .cp-die.shown", { timeout: 30000 }); await p.waitForTimeout(150); }
        else await p.waitForTimeout(400);
      } else await p.waitForTimeout(800);
    } else if (scene.startsWith("outfit:")) {
      const id = scene.slice(7);
      await p.goto(BASE + "tests/stage.html"); await p.waitForFunction(() => window.__stageMod);
      const ok = await p.evaluate(async ([id, yaw, close, lib]) => { const K = Game.data.KEY_PAGES, A = K.find(k => k.id === id); if (!A) return false;
        if (A !== K[0]) K[0].look = A.look ? JSON.parse(JSON.stringify(A.look)) : undefined;
        if (lib !== "kyu") { const L = Game.libs, k0 = L.keyOf.bind(L); L.keyOf = x => x === lib ? A : k0(x); }
        const S = await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.showLibrarian(lib);
        const F = S.figure([...S.figures.keys()][0]);
        if (yaw) F.obj.rotation.y += yaw;   /* --yaw 라디안: 등 소품 보기 */
        if (close) { const T = S.three, c = F.obj.getWorldPosition(new T.Vector3()); c.y += 0.68;   /* --close: 옷 확인용 가까운 정면(카메라 고정) */
          S.scene.onBeforeRender = (r, sc, cam) => { cam.position.set(c.x, c.y + 0.1, c.z + 3.3); cam.lookAt(c.x, c.y, c.z); cam.updateMatrixWorld(); }; }
        return true; }, [id, YAW, CLOSE, LIB]);
      if (!ok) { errs.push(`${scene}: 그런 장서복 id 없음`); return; }
      await p.waitForTimeout(1500);
    } else if (scene.startsWith("pose:")) {   /* pose:<클립>[@0.45] 사서(kyu, 기본 장서복)가 그 동작의 그 순간에 멈춘 모습(옆에서). 사서 전투 동작 고를 때 */
      const [clip, at] = scene.slice(5).split("@");
      await p.goto(BASE + "tests/stage.html"); await p.waitForFunction(() => window.__stageMod);
      const ok = await p.evaluate(async ([clip, k, yaw]) => { const S = await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.showLibrarian("kyu");
        const F = S.figure([...S.figures.keys()][0]); F.obj.rotation.y += yaw; return F.debugPose(clip, k); }, [clip, at ? +at : 0.45, YAW || 1.2]);
      if (!ok) { errs.push(`${scene}: 그런 클립 없음`); return; }
      await p.waitForTimeout(800);
    } else if (scene.startsWith("libmove:")) {   /* libmove:<참격|관통|타격|방어|회피> 전투 3:3 에서 첫 사서가 첫 적 앞에서 그 종류 몸동작의 때리는 순간에 멈춘 모습 */
      const kind = scene.slice(8);
      await p.goto(BASE + "tests/stage.html"); await p.waitForFunction(() => window.__stageMod);
      const ok = await p.evaluate(async kind => { Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units, e = U.find(u => u.side === "enemy").id, a = U.find(u => u.side === "ally").id;
        const S = await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
        const M = await import("/js/stage/moves.js"), F = S.figure(a), E = S.figure(e); if (!F.body) return false;
        const ep = E.obj.position; U.filter(u => u.id !== a && u.id !== e).forEach(u => { const G = S.figure(u.id); if (G) G.obj.visible = false; }); F.obj.position.set(ep.x + Math.sign(F.obj.position.x - ep.x) * 1.25, 0, ep.z); F.obj.rotation.y = Math.atan2(ep.x - F.obj.position.x, ep.z - F.obj.position.z);
        const side = Math.sign(Math.sin(F.obj.rotation.y)) || 1, clip = kind === "회피" ? (side > 0 ? M.LIB_CLIP.회피L : M.LIB_CLIP.회피R) : M.LIB_CLIP[kind];
        let n = 0; M.libMove(F, kind, { tween: (ms, fn) => { n++; fn(n === 2 ? 0.5 : 1); return n >= 2 ? new Promise(() => {}) : Promise.resolve(); }, lead: 300, result: kind === "방어" ? "block" : "evade", side });
        F.debugPose(clip, kind === "회피" ? 0.5 : 0.4); return true; }, kind);
      if (!ok) { errs.push(`${scene}: 사서 몸(body) 없음`); return; }
      await p.waitForTimeout(800);
    } else if (scene.startsWith("moves:")) {   /* moves:<참격|관통|관통_magic|타격|방어|회피>[:결과[:동작 id]] 그 종류 동작 전부를 한 장에: 동작마다 준비 → 닿는 순간 → 뒤따름. 결과 lose·draw 면 튕김. --lib·--hand 는 없음(손 물건은 종류에 맞게) */
      const [, key, res0, only] = scene.split(":"), kind = key.replace("_magic", ""), result = res0 || (kind === "방어" ? "block" : kind === "회피" ? "evade" : "win");
      await p.goto(BASE + "tests/stage.html"); await p.waitForFunction(() => window.__stageMod);
      const ids = await p.evaluate(async ([key, hand]) => { const K = Game.data.KEY_PAGES[0]; K.look = { ...(K.look || {}), hand }; Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units, e = U.find(u => u.side === "enemy").id, a = U.find(u => u.side === "ally").id;
        const S = await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
        const M = await import("/js/stage/moves.js"), F = S.figure(a), E = S.figure(e), ep = E.obj.position; if (!F.body) return null;
        U.filter(u => u.id !== a && u.id !== e).forEach(u => { const G = S.figure(u.id); if (G) G.obj.visible = false; });
        F.obj.position.set(ep.x + Math.sign(F.obj.position.x - ep.x) * 1.25, 0, ep.z); F.obj.rotation.y = Math.atan2(ep.x - F.obj.position.x, ep.z - F.obj.position.z);
        const T = S.three, mid = F.obj.getWorldPosition(new T.Vector3()).lerp(E.obj.getWorldPosition(new T.Vector3()), 0.4);
        S.scene.onBeforeRender = (r, sc, cam) => { cam.position.set(mid.x, 1.5, mid.z + 6.2); cam.lookAt(mid.x, 0.95, mid.z); cam.updateMatrixWorld(); };
        const side = Math.sign(Math.sin(F.obj.rotation.y)) || 1;
        window.__pose = (id, ph, kind, result, k = 0.6) => { const mv = M.LIB_MOVES[key].find(m => m.id === id); let n = 0;
          M.libMove(F, kind, { move: mv, lead: 300, result, side, tween: (ms, fn) => { n++; const hang = n > ph; fn(hang ? 1 : [0, 1, k, 1][n]); return n >= ph ? new Promise(() => {}) : Promise.resolve(); } });
          return new Promise(r => setTimeout(() => { const nm = mv.clip || (side > 0 ? mv.clipL : mv.clipR), len = F.clipLen(nm); F.debugPose(nm, Math.max(0, Math.min(0.99, (mv.at + [0, -0.16, 0, 0.12][ph]) / len))); setTimeout(r, 90); }, 20)); };
        return M.LIB_MOVES[key].map(m => m.id); }, [key, key === "관통_magic" ? "wand" : "sword"]);
      if (!ids) { errs.push(`${scene}: 사서 몸(body) 없음`); return; }
      const cells = []; if (only) for (const k of [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1]) { await p.evaluate(a => window.__pose(...a), [only, 2, kind, result, k]); cells.push([only, 1, (await p.screenshot({ clip: { x: 232, y: 40, width: 380, height: 310 }, type: "jpeg", quality: 85 })).toString("base64")]); }   /* 동작 하나를 휘두르는 동안 8순간 */
      else for (const id of ids) for (const ph of [1, 2, 3]) { await p.evaluate(a => window.__pose(...a), [id, ph, kind, result]); cells.push([id, ph, (await p.screenshot({ clip: { x: 232, y: 40, width: 380, height: 310 }, type: "jpeg", quality: 85 })).toString("base64")]); }
      await p.setViewportSize({ width: 1230, height: Math.ceil(cells.length / 6) * 180 });
      await p.setContent(`<body style="margin:0;background:#111;color:#fff;font:13px sans-serif;display:grid;grid-template-columns:repeat(6,205px);grid-auto-rows:180px">` + cells.map(([id, ph, d]) => `<div><img width=203 height=164 src="data:image/jpeg;base64,${d}"><br>${ph === 1 ? id : ["", "", "닿는 순간", "뒤따름"][ph]}</div>`).join(""));
      await p.waitForTimeout(150);
    } else if (scene.startsWith("alive:")) {   /* alive:<kind>[:초,초,…] 무대에 사는 것들(sets/alive.js) 뒤쪽을 확대해 순간마다 한 장. 마지막 앞 칸에서 놀래킨다 */
      const [, kind, ts = "0.5,3,6,10,14,14.5"] = scene.split(":"); await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 }); await p.waitForTimeout(1200);
      await p.evaluate(async ([kind, day]) => { const S = window.__app.stage; document.getElementById("ui").style.visibility = "hidden"; await S.setUnits([], null); S.setFloor({ kind, accent: Game.data.floorStage("crime").accent, ...(day ? { date: new Date(day) } : {}) }); await S.debug.kkReady; await new Promise(r => setTimeout(r, 900)); S.camera.zoom = kind === "hall" ? 1 : 1.5; S.camera.updateProjectionMatrix(); window.__t = 0; window.__alive = to => { while (window.__t < to) { S.alive().update(1 / 30); window.__t += 1 / 30; } }; }, [kind, process.env.DAY || ""]);
      const parts = [], T = ts.split(",").map(Number); for (const [i, t] of T.entries()) { await p.evaluate(([t, last]) => { if (last) window.__app.stage.alive().startle(1); window.__alive(t); return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }, [t, i === T.length - 1]); parts.push(await p.screenshot({ clip: { x: 120, y: 0, width: 604, height: 300 } })); }
      const { default: sharp } = await import("sharp"), f = `${OUT}/alive-${kind}${(process.env.DAY || "").replace(/:/g, "")}.png`; await sharp({ create: { width: 3 * 608, height: Math.ceil(parts.length / 3) * 304, channels: 3, background: "#000" } }).composite(parts.map((input, i) => ({ input, left: i % 3 * 608, top: Math.floor(i / 3) * 304 }))).png().toFile(f); console.log(f); await ctx.close(); return;
    } else if (scene.startsWith("enter:") || scene.startsWith("dress:")) {   /* enter:<손님>[:초,…] 접대 시작 등장 / dress:<사서 번호>[:초,…] 장서복 갈아입기 (entrance.js). 무대 시계를 손으로 넘긴다 */
      const [mode, who, ts] = scene.split(":"), T = (ts || (mode === "enter" ? "0.1,0.3,0.45,0.6,0.8,1.3" : "0.12,0.28,0.38,0.5,0.7,1.6")).split(",").map(Number);
      await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 }); await p.waitForTimeout(1200);
      await p.evaluate(async ([mode, who]) => { const S = window.__app.stage; document.getElementById("ui").style.visibility = "hidden"; S.debug.still = true; const wait = ms => new Promise(r => setTimeout(r, ms)), O = __studyGame.libs.ORDER; let id;
        if (mode === "enter") { const g = Game.data.GUEST_BY[who]; S.setFloor(Game.data.floorStage(g.floorId || g.floor || "crime")); Game.battle.leave(); Game.battle.begin(who); await S.setUnits(Game.battle.state.units, g); await S.debug.kkReady; await wait(700); S.enterUnits(); }
        else { id = O[+who] || O[0]; S.setFloor(Game.data.floorStage("crime")); await S.showLibrarian(id); await S.debug.kkReady; await wait(700); }
        let t = 0, held = [...S.tickers]; S.tickers.clear();
        window.__to = async to => { while (t < to - 1e-6) { for (const f of held) S.tickers.add(f); for (const f of [...S.tickers]) if (S.tickers.has(f)) f(1 / 60, performance.now()); held = [...S.tickers]; S.tickers.clear(); t += 1 / 60; await wait(t % 0.1 < 0.017 ? 8 : 0); } await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); };
        if (mode === "enter") S.glide("in"); else S.changeOutfit(id); }, [mode, who]);
      const parts = []; for (const t of T) { await p.evaluate(t => window.__to(t), t); parts.push(await p.screenshot(mode === "enter" ? { clip: { x: 0, y: 60, width: 844, height: 300 } } : { clip: { x: 20, y: 40, width: 440, height: 340 } })); }
      const { default: sharp } = await import("sharp"), W = mode === "enter" ? 844 : 440, H = mode === "enter" ? 300 : 340, C = mode === "enter" ? 2 : 3, f = `${OUT}/${mode}-${who}.png`; await sharp({ create: { width: C * (W + 4), height: Math.ceil(parts.length / C) * (H + 4), channels: 3, background: "#000" } }).composite(parts.map((input, i) => ({ input, left: i % C * (W + 4), top: Math.floor(i / C) * (H + 4) }))).png().toFile(f); console.log(f); await ctx.close(); return;
    } else if (scene.startsWith("moment:")) {   /* moment:shatter|tear|kickup|mark-<적 종류>[:초,…] 타격 순간의 종이 연출(moments.js)을 전투 거리에서 순간마다 */
      const [, kind, ts = kind0(scene)] = scene.split(":"), T = ts.split(",").map(Number); await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 }); await p.waitForTimeout(1200);
      await p.evaluate(async kind => { const S = window.__app.stage, M = await import("/js/stage/moments.js"), MK = await import("/js/stage/marks.js"), wait = ms => new Promise(r => setTimeout(r, ms)); document.getElementById("ui").style.visibility = "hidden"; S.debug.still = true; Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units, a = U.find(u => u.side === "ally"), e = U.find(u => u.side === "enemy" && u.leader); S.setFloor(Game.data.floorStage("crime")); await S.setUnits([a, e], Game.data.GUEST_BY.beccaria); await S.debug.kkReady; const A = S.figures.get(a.id), E = S.figures.get(e.id); A.F.obj.position.set(-0.6, 0, 0); E.F.obj.position.set(0.7, 0, 0); S.camera.zoom = 1.7; S.camera.updateProjectionMatrix(); await wait(700);
        let t = 0, held = [...S.tickers]; const add = S.tickers.add.bind(S.tickers); S.tickers.clear(); const c = [E.look.palette.accent, E.look.palette.cloth || E.look.palette.accent], V = E.F.obj.position;
        window.__to = async to => { while (t < to - 1e-6) { for (const f of held) add(f); for (const f of [...S.tickers]) if (S.tickers.has(f)) f(1 / 60, performance.now()); held = [...S.tickers]; S.tickers.clear(); t += 1 / 60; } for (let i = 0; i < 3; i++) await new Promise(r => requestAnimationFrame(r)); };
        if (kind.startsWith("mark-")) { const T = MK.HANDS[kind.slice(5)] ? E : A, h = Math.min(1.9, T.F.height * T.F.obj.scale.y); MK.mark(S.debug.fxApi, kind.slice(5), { pos: T.F.obj.position.clone().setY(h * 0.5), dir: T === E ? 1 : -1, h, pow: 0.6, palette: { accent: 0x4fae7a, light: 0xbfe6ff } }); } else if (kind === "shatter") M.shatter(S.debug.fxApi, { pos: V, h: E.F.height * E.F.obj.scale.y, w: (E.F.halfW || 0.35) * 2, colors: c }); else if (kind === "tear") M.tear(S.debug.fxApi, { pos: V.clone().lerp(A.F.obj.position, 0.5).setY(1), colors: [A.look.palette.accent, c[0]] }); else M.kickup(S.debug.fxApi, { pos: V, pow: 1, colors: c }); }, kind);
      const parts = []; for (const t of T) { await p.evaluate(t => window.__to(t), t); parts.push(await p.screenshot({ clip: kind.startsWith("mark-") ? { x: /book|wand|orb|staff|sword|knife|axe|lantern/.test(kind) ? 380 : 172, y: 120, width: 260, height: 240 } : { x: 162, y: 60, width: 520, height: 300 } })); }
      if (kind.startsWith("mark-")) { const { default: sharp } = await import("sharp"), f = `${OUT}/moment-${kind}.png`; await sharp({ create: { width: 6 * 264, height: 240, channels: 3, background: "#000" } }).composite(parts.map((input, i) => ({ input, left: i * 264, top: 0 }))).png().toFile(f); console.log(f); await ctx.close(); return; }
      const { default: sharp } = await import("sharp"), f = `${OUT}/moment-${kind}.png`; await sharp({ create: { width: 3 * 524, height: Math.ceil(parts.length / 3) * 304, channels: 3, background: "#000" } }).composite(parts.map((input, i) => ({ input, left: i % 3 * 524, top: Math.floor(i / 3) * 304 }))).png().toFile(f); console.log(f); await ctx.close(); return;
    } else if (scene.startsWith("cut:")) {   /* cut:boss|big|legend|fall|finale|imprint[:손님|책장][:초,…] 전투 컷신(cutscene.js)을 실제 전투 화면 위에서 순간마다. 무대 시계를 손으로 넘긴다 */
      const [, kind, who, ts] = scene.split(":"), gid = kind !== "legend" && kind !== "big" && who !== "long" && who || "beccaria", T = (ts || { boss: "0.2,0.8,1.2,1.35,1.55,1.9,2.4,3.1,3.5,3.9", big: "0.12,0.22,0.35,0.9,1.3,1.4,1.55,1.65,1.75,1.85", legend: "0.1,0.22,0.5,0.75,1.2,1.62,1.7,1.85,1.95,2.05", fall: "0.3,0.8,1.2,1.6,1.9,2.05", imprint: "0.25,0.5,0.75,1,1.25,1.5,1.7,3.8,5.2,5.4,5.7,5.88,5.95,6.05,6.2,6.5", finale: "0.8,1.3,1.65,2.0,2.35,2.5,2.65,2.8,3.0,3.6" }[kind]).split(",").map(Number);
      if (kind === "imprint") { await p.goto(BASE + "tests/battle.html?party=3&guest=" + gid); await p.waitForFunction(() => window.__ready, null, { timeout: 30000 }); await p.evaluate(() => { window.__app = { stage: window.__stage }; }); }
      else { await p.addInitScript(() => { window.__noCut = true; }); await p.goto(BASE + "index.html?story=0&party=3"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 }); await p.evaluate(g => { try { localStorage.setItem("concept-library-lore", "0"); } catch (e) {} window.__app.nav.battle(g); }, gid); }
      await p.waitForSelector("#cut", { state: "attached", timeout: 40000 }); await p.waitForTimeout(3500); if (await p.$("#lore")) { await p.evaluate(() => document.getElementById("lore").remove()); await p.evaluate(() => window.__app.stage.enterGo(true)); await p.waitForTimeout(1500); }
      if (kind !== "imprint") await p.waitForFunction(() => !window.__app.stage.debug.enter.live, null, { timeout: 40000 });   /* 접대의 입장이 아직 돌면 그 시계가 새 컷신을 끝내 버린다 */
      await p.evaluate(async ([kind, who]) => { const S = window.__app.stage, U = Game.battle.state.units, a = U.find(u => u.side === "ally"), e = U.find(u => u.side === "enemy" && u.leader) || U.find(u => u.side === "enemy"); S.debug.still = true; S.debug.cut.byHand = true; if (kind === "finale") await S.setUnits(U.filter(u => u.side === "ally" || u === e), Game.data.GUEST_BY[Game.battle.state.guestId] || Game.data.GUEST_BY.beccaria);
        let t = 0, held = [...S.tickers]; const add = S.tickers.add.bind(S.tickers); S.tickers.clear();
        window.__to = async to => { while (t < to - 1e-6) { for (const f of held) add(f); for (const f of [...S.tickers]) if (S.tickers.has(f)) f(1 / 60, performance.now()); held = [...S.tickers]; S.tickers.clear(); t += 1 / 60; await new Promise(r => setTimeout(r, 0)); } for (let i = 0; i < 3; i++) await new Promise(r => requestAnimationFrame(r)); };
        if (kind === "boss") { S.enterUnits({ hold: true, boss: { title: e.name, sub: "" } }); S.enterGo(true); }
        else if (kind === "big" || kind === "legend") { const { typeIcon } = await import("/js/ui/battle-common.js"), big = kind === "big", P = big ? { name: who && /\s/.test(who) ? who : "고문대의 그림자", dice: [{ type: ({ 참격: 1, 관통: 1, 타격: 1, 방어: 1, 회피: 1 })[who] ? who : "관통", min: 5, max: 9 }] } : Game.data.PAGE_BY[who || "three-seals"], u = big ? e : a;   /* cut:big:<주사위 종류> · cut:legend:<책장 id> */
          if (big) S.setCharging(e.id, true); const face = { key: big ? "" : P.id, name: P.name, foe: big, dice: P.dice.map(d => ({ ko: d.type, min: d.min, max: d.max, icon: typeIcon(d.type) })) }; S.castPrep(face); for (const f of held) add(f); await new Promise(r => setTimeout(r, 900)); held = [...S.tickers]; S.tickers.clear(); S.cutIn(u.id, kind, {}, { face }); for (let i = 0; i < 40 && S.debug.cut.live !== kind; i++) await new Promise(r => setTimeout(r, 20)); }
        else if (kind === "imprint") { for (const f of held) add(f); held = []; const c = (id, side) => ({ id, side, star: 2 }); (0, eval)("(L => { mb.battle.phase = 'imprint'; mb.im.offer = L; })")([c("theft-intent", "good"), c("business-means", "stain"), c("three-conditions", "good")]); if (who === "long") { const S0 = Game.save, k = S0.conqueredIds; S0.conqueredIds = Game.data.WEAK_POINTS.map(g => g.id); const L = Game.imprint.list(); S0.conqueredIds = k; const len = c => c.stain.text.concat(c.stain.bad).join("").length; (0, eval)("(L => { mb.im.offer = L; })")(L.sort((a, b) => len(b) - len(a)).slice(0, 3).map(c => ({ id: c.id, side: "stain", star: 3 }))); } window.__battle.render(); }   /* cut:imprint:long = 글이 가장 긴 카드 셋 */   /* 5초에 가운데 책을 고른다 */
        else if (kind === "fall") { for (const f of held) add(f); held = []; window.__go = S.play({ kind: "one-sided", a: { unit: e.id }, target: a.id, steps: [{ aDie: { type: "참격" }, winner: "a", dmg: { unit: a.id, hp: 99, stagger: 0 } }], result: { dead: [a.id], staggered: [] } }, { lost: true, cine: {} }); }
        else { for (const f of held) add(f); held = []; window.__go = S.play({ kind: "one-sided", a: { unit: a.id }, target: e.id, steps: [{ aDie: { type: "참격" }, winner: "a", dmg: { unit: e.id, hp: 99, stagger: 0 } }], result: { dead: [e.id], staggered: [] } }, { final: true, cine: {} }); }
      }, [kind, who]);
      if (kind === "finale" || kind === "fall") { await p.waitForFunction(k => window.__app.stage.debug.cut.live === k, kind, { polling: "raf", timeout: 20000 }); await p.evaluate(() => { const S = window.__app.stage, t0 = S.debug.cut.t || 0; let held = [...S.tickers], t = t0 / 1000; const add = S.tickers.add.bind(S.tickers); S.tickers.clear(); window.__to = async to => { while (t < to - 1e-6) { for (const f of held) add(f); for (const f of [...S.tickers]) if (S.tickers.has(f)) f(1 / 60, performance.now()); held = [...S.tickers]; S.tickers.clear(); t += 1 / 60; await new Promise(r => setTimeout(r, 0)); } for (let i = 0; i < 3; i++) await new Promise(r => requestAnimationFrame(r)); }; }); }
      const parts = []; if (kind === "imprint") await p.evaluate(() => { const R = window.__app.stage.renderer, draw = R.render.bind(R); let off = false; R.render = (...x) => off ? 0 : draw(...x); const run = window.__to; window.__to = async t => { off = true; await run(t - 0.02); off = false; await run(t); }; });   /* 넘기는 동안은 그리지 않아 빠르다 */
      let took = kind !== "imprint"; for (const t of T) { if (!took && t > 5) { took = true; await p.evaluate(async () => { await window.__to(5); document.querySelectorAll("#imprint .im-card")[2].click(); }); } await p.evaluate(t => window.__to(t), t); await p.waitForTimeout(260); parts.push(await p.screenshot()); }
      const { default: sharp } = await import("sharp"), f = `${OUT}/cut-${kind}${who ? "-" + who : ""}.png`; await sharp({ create: { width: 2 * 848, height: Math.ceil(parts.length / 2) * 394, channels: 3, background: "#000" } }).composite(await Promise.all(parts.map(async (q, i) => ({ input: await sharp(q).resize(844).toBuffer(), left: i % 2 * 848, top: Math.floor(i / 2) * 394 })))).png().toFile(f); console.log(f); await ctx.close(); return;
    } else if (scene.startsWith("flow")) {   /* flow[:손님] 실제 게임: 책 펼침 → 등장 → (적 체력 1로 두고) 개막 → 승리 → 결과. 순간마다 한 장 */
      const gid = scene.split(":")[1] || "beccaria", parts = [], snap = async () => parts.push(await p.screenshot());
      await p.goto(BASE + "index.html?story=0&party=3"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 }); await p.evaluate(g => { window.__app.nav.battle(g); }, gid);
      await p.waitForFunction(() => window.__app.stage.debug.enter.live, null, { timeout: 40000 }); await p.evaluate(() => { const S = window.__app.stage, on = S.onCut; window.__cuts = []; S.onCut = c => { window.__cuts.push(c && c.kind); on(c); }; }); for (const ms of [0, 250, 350, 900]) { await p.waitForTimeout(ms); await snap(); }
      for (let n = 0; n < 4 && !(await p.evaluate(() => window.__app.stage.debug.gest.wins)); n++) {   /* 한 번 되살아나는 손님도 있어 몇 막 되풀이 */
        await p.waitForSelector("#question.on", { timeout: 20000 }); await p.evaluate(() => { const ci = Game.battle.state.question?.correct, b = document.querySelector(`.q-opt[data-i="${ci}"]`) || document.querySelector(".q-opt"), f = document.querySelector("#question input"); if (b) b.click(); else if (f) { f.value = "모름"; f.form.requestSubmit(); } });
        await p.waitForFunction(() => Game.battle.state.phase !== "question", null, { timeout: 8000 }); await p.waitForTimeout(700);
        await p.evaluate(() => { const B = Game.battle.state, e = B.units.find(u => u.side === "enemy" && u.hp > 0); for (const u of B.units.filter(u => u.side === "ally" && u.hp > 0)) u.dice.forEach((d, i) => { const c = Game.battle.hand(u.id).find(c => Game.battle.usable(u.id, c).usable); if (c) Game.battle.assign(u.id, i, c, { unit: e.id, die: 0 }); }); (0, eval)("(id => { mb.pace.minScene = 0; for (const u of mb.battle.units) if (u.side === 'enemy') { mb.x[u.id].cu.hp = u.id === id ? 1 : 0; mbSync(u); u.dice = []; } })")(e.id); document.getElementById("btn-open").click(); });
        await p.waitForFunction(() => window.__app.stage.debug.gest.wins > 0 || document.querySelector("#question.on"), null, { timeout: 25000 }).catch(async () => { console.log(await p.evaluate(() => JSON.stringify([Game.battle.state?.phase, Game.battle.outcome, window.__app.stage.debug.gest, [...document.querySelectorAll("#ui > *")].map(x => x.id + "." + x.className).join(" ")]))); await p.screenshot({ path: OUT + "/flow-stuck.png" }); });
      }
      await p.waitForFunction(() => window.__app.stage.debug.gest.wins > 0, null, { timeout: 40000 }).catch(() => errs.push("flow: 승리 몸짓 없음")); for (const ms of [0, 350, 350, 1500]) { await p.waitForTimeout(ms); await snap(); } console.log("컷신", await p.evaluate(() => JSON.stringify([window.__cuts, window.__app.stage.debug.cut.log])));
      const { default: sharp } = await import("sharp"), f = `${OUT}/flow-${gid}.png`; await sharp({ create: { width: 2 * 848, height: Math.ceil(parts.length / 2) * 394, channels: 3, background: "#000" } }).composite(await Promise.all(parts.map(async (q, i) => ({ input: await sharp(q).resize(844).toBuffer(), left: i % 2 * 848, top: Math.floor(i / 2) * 394 })))).png().toFile(f); console.log(f); await ctx.close(); return;
    } else if (scene.startsWith("foe:")) {   /* foe:<모델>=<몸짓>+… (셋)[:초,…] 적 잔몸짓(gestures.js FOE). 모델 human 은 사람 모델 */
      const [, list, ts = "0.15,0.4,0.7,1,1.4,1.9"] = scene.split(":"), items = list.split("+").map(x => x.split("="));
      await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 }); await p.waitForTimeout(1200);
      const bad = await p.evaluate(async items => { const S = window.__app.stage; document.getElementById("ui").style.visibility = "hidden"; S.debug.still = true; S.setFloor(Game.data.floorStage("crime")); Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units.filter(u => u.side === "enemy").slice(0, 3); U.forEach((u, i) => { u.model = items[i][0] === "human" ? null : items[i][0]; }); await S.setUnits(U, Game.data.GUEST_BY.beccaria); await S.debug.kkReady; await new Promise(r => setTimeout(r, 1500));
        const T = [...S.tickers]; S.tickers.clear(); let t = 0; const miss = items.filter(([, n], i) => !S.gestPlay(U[i].id, n)); window.__to = async to => { while (t < to - 1e-6) { for (const f of T) f(1 / 60, performance.now()); t += 1 / 60; await new Promise(r => setTimeout(r, 0)); } await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }; return miss; }, items);
      if (bad.length) errs.push(`foe: 없는 몸짓 ${bad}`);
      const parts = []; for (const t of ts.split(",").map(Number)) { await p.evaluate(t => window.__to(t), t); parts.push(await p.screenshot({ clip: { x: 430, y: 90, width: 400, height: 270 } })); }
      const { default: sharp } = await import("sharp"), f = `${OUT}/foe-${items.map(x => x[1]).join("-")}.png`; await sharp({ create: { width: 3 * 404, height: Math.ceil(parts.length / 3) * 274, channels: 3, background: "#000" } }).composite(parts.map((input, i) => ({ input, left: i % 3 * 404, top: Math.floor(i / 3) * 274 }))).png().toFile(f); console.log(f); await ctx.close(); return;
    } else if (scene.startsWith("gest:")) {   /* gest:<몸짓>+<몸짓>+<몸짓>[:초,초,…] 사서 셋이 한 몸짓씩(gestures.js). 승리 몸짓 이름 = 사람(그 사람이 나온다). 무대 시계를 손으로 넘긴다 */
      const [, list, ts = "0.2,0.45,0.7,0.95,1.2,1.7"] = scene.split(":"), names = list.split("+");
      await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 }); await p.waitForTimeout(1200);
      const bad = await p.evaluate(async names => { const who = ["kyu", "lib2", "lib3", "pony", "wolf", "twin", "slick", "hime", "curly", "bun", "braid", "wave"], O = __studyGame.libs.ORDER, S = window.__app.stage; document.getElementById("ui").style.visibility = "hidden";
        S.setFloor(Game.data.floorStage("crime")); const ids = names.map((n, i) => O[who.indexOf(n) >= 0 ? who.indexOf(n) : i]); await S.showParty(ids); await S.debug.kkReady; await new Promise(r => setTimeout(r, 800));
        const T = [...S.tickers]; S.tickers.clear(); let t = 0; const miss = names.filter((n, i) => !S.gestPlay("lib:" + ids[i], n)); window.__to = async to => { while (t < to - 1e-6) { for (const f of T) f(1 / 60); t += 1 / 60; await Promise.resolve(); await Promise.resolve(); await new Promise(r => setTimeout(r, 0)); } await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }; return miss; }, names);
      if (bad.length) errs.push(`gest: 없는 몸짓 ${bad}`);
      const parts = []; for (const t of ts.split(",").map(Number)) { await p.evaluate(t => window.__to(t), t); parts.push(await p.screenshot({ clip: { x: 390, y: 110, width: 440, height: 240 } })); }
      const { default: sharp } = await import("sharp"), f = `${OUT}/gest-${names.join("-")}.png`; await sharp({ create: { width: 3 * 444, height: Math.ceil(parts.length / 3) * 244, channels: 3, background: "#000" } }).composite(parts.map((input, i) => ({ input, left: i % 3 * 444, top: Math.floor(i / 3) * 244 }))).png().toFile(f); console.log(f); await ctx.close(); return;
    } else if (scene.startsWith("special:")) {   /* special:<책장 id> 전용 책장 모션 12 순간. 짝 장서복을 입고 적을 마주 봄. tween 을 가짜 시계로 */
      const card = scene.slice(8);
      await p.goto(BASE + "tests/stage.html"); await p.waitForFunction(() => window.__stageMod);
      const ok = await p.evaluate(async card => { const P = Game.data.PAGE_BY[card], A = P && Game.data.KEY_PAGES.find(k => k.id === P.exclusiveKey), M = await import("/js/stage/moves.js"); if (!A || !M.SPECIAL_MOVES[card]) return false;
        Game.data.KEY_PAGES[0].look = JSON.parse(JSON.stringify(A.look)); Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units, a = U.find(u => u.side === "ally").id;
        const S = await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
        const F = S.figure(a), c = F.obj.getWorldPosition(new S.three.Vector3()); U.filter(u => u.id !== a).forEach(u => { const G = S.figure(u.id); if (G) G.obj.visible = false; });
        S.scene.onBeforeRender = (r, sc, cam) => { cam.position.set(c.x + 1.2, 1.3, c.z + 3.8); cam.lookAt(c.x, 0.75, c.z); cam.updateMatrixWorld(); };
        const up = F.update.bind(F); F.update = () => {}; let T = 0, live = []; window.__done = false; window.__flash = 0;
        const step = dt => { up(dt / 1000); T += dt; for (const w of live.slice()) { const k = Math.min(1, (T - w.t0) / w.ms); w.fn(k); if (k >= 1) { live = live.filter(x => x !== w); w.res(); } } return new Promise(r => setTimeout(r, 0)); };
        window.__to = async ms => { while (T < ms) await step(10); await new Promise(r => setTimeout(r, 120)); return { done: window.__done, flash: window.__flash }; };
        M.SPECIAL_MOVES[card](F, { speed: 1, tween: (ms, fn) => new Promise(res => live.push({ t0: T, ms, fn, res })), flash: () => { window.__flash++; } }).then(() => { window.__done = true; }); return true; }, card);
      if (!ok) { errs.push(`${scene}: 전용 모션·짝 장서복 없음`); return; }
      const cells = []; for (let i = 0; i < 12; i++) { const t = i * 70, st = await p.evaluate(t => window.__to(t), t); cells.push([`${t}ms${st.flash ? " · 번쩍 뒤" : ""}${st.done ? " · 끝" : ""}`, (await p.screenshot({ clip: { x: 232, y: 40, width: 380, height: 310 }, type: "jpeg", quality: 85 })).toString("base64")]); }
      await p.setViewportSize({ width: 1230, height: 360 });
      await p.setContent(`<body style="margin:0;background:#111;color:#fff;font:13px sans-serif;display:grid;grid-template-columns:repeat(6,205px);grid-auto-rows:180px">` + cells.map(([n, d]) => `<div><img width=203 height=164 src="data:image/jpeg;base64,${d}"><br>${n}</div>`).join(""));
      await p.waitForTimeout(150);
    } else if (scene.startsWith("combo:")) {   /* combo:<앞>+<뒤>[+<셋째>] 연타 한 벌마다 한 줄. 시계를 손으로 돌려 몸·클립을 같은 순간에 멈춘다 */
      const kinds = scene.slice(6).split("+"), magic = kinds.includes("관통_magic"), last = 900 + 280 * (kinds.length - 2);
      await p.goto(BASE + "tests/stage.html"); await p.waitForFunction(() => window.__stageMod);
      const rows = await p.evaluate(async ([kinds, hand]) => { const K = Game.data.KEY_PAGES[0]; K.look = { ...(K.look || {}), hand }; Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units, e = U.find(u => u.side === "enemy").id, a = U.find(u => u.side === "ally").id;
        const S = await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
        const M = await import("/js/stage/moves.js"), F = S.figure(a), E = S.figure(e), ep = E.obj.position; if (!F.body) return null;
        U.filter(u => u.id !== a && u.id !== e).forEach(u => { const G = S.figure(u.id); if (G) G.obj.visible = false; });
        F.obj.position.set(ep.x + Math.sign(F.obj.position.x - ep.x) * 1.25, 0, ep.z); F.obj.rotation.y = Math.atan2(ep.x - F.obj.position.x, ep.z - F.obj.position.z);
        const T3 = S.three, mid = F.obj.getWorldPosition(new T3.Vector3()).lerp(E.obj.getWorldPosition(new T3.Vector3()), 0.4), side = Math.sign(Math.sin(F.obj.rotation.y)) || 1;
        S.scene.onBeforeRender = (r, sc, cam) => { cam.position.set(mid.x, 1.5, mid.z + 6.2); cam.lookAt(mid.x, 0.95, mid.z); cam.updateMatrixWorld(); };
        const up = F.update.bind(F); F.update = () => {}; let T = 0, live = [];
        const tween = (ms, fn) => new Promise(res => live.push({ t0: T, ms, fn, res })), flush = () => new Promise(r => setTimeout(r, 0));
        const gap = kinds.length > 2 ? 280 : 480, hits = kinds.map((_, i) => 300 + gap * i), plain = k => k.replace("_magic", ""), sets = M.COMBOS[kinds[0] + ">" + kinds[1]] || [];
        let plan = null, at = 0;
        window.__combo = (n) => { for (const l of live.splice(0)) l.res(); T = 0; at = 0; F._libPose = null; F._libMove = (F._libMove || 0) + 1; F.act("Idle"); up(0.5); const c = sets[n];
          plan = [M.LIB_MOVES[kinds[0]].find(m => m.id === c.first), c, ...kinds.slice(2).map((k, i) => (M.COMBOS[kinds[i + 1] + ">" + k] || [])[n % 2])]; };
        window.__comboTo = async t => { while (T < t) { const go = i => M.libMove(F, plain(kinds[i]), { tween, lead: hits[i] - T, move: plan[i], result: "win", side, slow: i ? 0.11 : 0 });
            if (at === 0 && T >= 50) go(at++); else if (at && at < kinds.length && T >= hits[at - 1]) go(at++);
            T += 10; const slow = hits.some(h => T > h && T <= h + 150) ? 0.25 : 1; up(0.01 * slow);
            for (const l of live.slice()) { const k = Math.min(1, (T - l.t0) / l.ms); l.fn(k); if (k >= 1) { live.splice(live.indexOf(l), 1); l.res(); } } await flush(); } };
        window.__comboIds = sets.map(c => c.id); window.requestAnimationFrame = () => 0;   /* 무대 루프는 멈추고 필요한 순간만 그린다(소프트웨어 렌더러가 느려서) */
        const cv = S.renderer.domElement, q = cv.width / innerWidth, cut = document.createElement("canvas"); cut.width = cut.height = 270;
        window.__comboSnap = () => { S.renderer.render(S.scene, S.camera); cut.getContext("2d").drawImage(cv, 282 * q, 60 * q, 270 * q, 270 * q, 0, 0, 270, 270); return cut.toDataURL("image/jpeg", 0.85).split(",")[1]; };
        return window.__comboIds; }, [kinds, magic ? "wand" : "sword"]);
      if (!rows || !rows.length) { errs.push(`${scene}: 그런 연타 없음`); return; }
      const times = Array.from({ length: 11 }, (_, i) => i < 1 ? 200 : 300 + Math.round((last - 300) * (i - 1) / 9 / 10) * 10);
      const cells = await p.evaluate(async times => { const out = []; for (let n = 0; n < __comboIds.length; n++) { __combo(n); for (const t of times) { await __comboTo(t); out.push([t === 200 ? __comboIds[n] : t + "ms", __comboSnap()]); } } return out; }, times);
      await p.setViewportSize({ width: 11 * 165, height: rows.length * 185 });
      await p.setContent(`<body style="margin:0;background:#111;color:#fff;font:13px sans-serif;display:grid;grid-template-columns:repeat(11,165px);grid-auto-rows:185px">` + cells.map(([t, d]) => `<div><img width=163 height=163 src="data:image/jpeg;base64,${d}"><br>${t}</div>`).join(""));
      await p.waitForTimeout(150);
    } else if (scene.startsWith("fx:")) {   /* fx:<참격|관통|타격|방어|회피>[:k] 그 종류 타격 이펙트(hit-fx.glb)를 첫 적 몸에 걸고 진행 k(0~1, 기본 0.25)에 멈춘 모습. swiftshader 는 느려서 실제 재생 순간을 못 잡으므로 고정 */
      const [kind, kk] = scene.slice(3).split(":"), k = kk ? +kk : 0.25;
      await p.goto(BASE + "tests/stage.html"); await p.waitForFunction(() => window.__stageMod);
      await p.evaluate(async ([kind, k]) => { Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units, e = U.find(u => u.side === "enemy").id, a = U.find(u => u.side === "ally").id;
        const S = await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
        const FX = await import("/js/stage/fx.js"), THREE = await import("three"), F = S.figure(e), o = F.obj, A = S.figure(a);
        const body = G => G.obj.position.clone().add(new THREE.Vector3(0, G.height * G.obj.scale.y * 0.55, 0.3));
        U.filter(u => u.id !== a && u.id !== e).forEach(u => { const G = S.figure(u.id); if (G) G.obj.visible = false; });
        A.obj.position.set(o.position.x + Math.sign(A.obj.position.x - o.position.x) * 1.25, 0, o.position.z); A.obj.rotation.y = Math.atan2(o.position.x - A.obj.position.x, 0);   /* 사서를 합 거리로 */
        const atk = FX.ATTACK_FX.test(kind), dir = Math.sign(o.position.x - A.obj.position.x) || 1;
        await FX.loadHitFx(); FX.typeFx({ light: S.debug.fxApi && S.debug.fxApi.light, add: (obj, ms, step) => { S.scene.add(obj); for (let t = 0; t <= k + 1e-6; t += 0.02) step(Math.min(t, k), 0.016, 0); step(k, 0, 0); } },
          kind, atk ? body(A) : body(F), dir, null, atk ? body(F) : undefined); }, [kind, k]);   /* 공격: 사서 → 적, 방어·회피: 적이 막음 */
      await p.waitForTimeout(600);
    } else if (scene.startsWith("glint:")) {   /* 기프트 발동 빛(2026-12-12): 첫 사서에 giftMotes 를 걸고 ms 까지 돌려 멈춘 모습 */
      const t = +scene.split(":")[1];
      await p.goto(BASE + "tests/stage.html"); await p.waitForFunction(() => window.__stageMod);
      await p.evaluate(async (T) => { Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units, a = U.find(u => u.side === "ally").id;
        const S = await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
        const FX = await import("/js/stage/fx.js"), F = S.figure(a); const live = [];
        const fake = { add: (obj, ms, step) => { S.scene.add(obj); const en = { obj, ms, step, el: 0 }; live.push(en); step(0, 0, 0); return en; } };
        FX.giftMotes(fake, () => F.obj.position, F.height * F.obj.scale.y);
        for (let el = 0; el <= T; el += 16) for (const en of live) { en.el += 16; en.step(Math.min(1, en.el / en.ms), 0.016, en.el); } }, t);
      await p.waitForTimeout(500);
    } else if (scene === "compose" || scene.startsWith("compose:")) {   /* compose[:책장 id|:fail] 조립 연출(compose.js) 12 순간을 한 장으로. id 없으면 본보기(tests/fixtures/compose-sample.js) */
      const id = scene.split(":")[1] || "", cells = [];
      await p.goto(BASE + "tests/stage.html"); await p.waitForFunction(() => window.__stageMod);
      const total = await p.evaluate(async id => { Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units, e = U.find(u => u.side === "enemy").id, a = U.find(u => u.side === "ally").id;
        const S = await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
        const FX = await import("/js/stage/fx.js"), CO = (await import("/js/stage/page-rigs.js"), await import("/js/stage/compose.js")), { SAMPLE } = await import("/tests/fixtures/compose-sample.js"), F = S.figure(a), E = S.figure(e), ep = E.obj.position;
        U.filter(u => u.id !== a && u.id !== e).forEach(u => { const G = S.figure(u.id); if (G) G.obj.visible = false; });
        F.obj.position.set(ep.x + Math.sign(F.obj.position.x - ep.x) * 1.25, 0, ep.z); F.obj.rotation.y = Math.atan2(ep.x - F.obj.position.x, 0); E.obj.rotation.y = Math.atan2(F.obj.position.x - ep.x, 0);
        const maker = CO.PAGE_RIGS[id] || CO.composeRig(SAMPLE), live = [], fake = { add: (obj, ms, step, done) => { S.scene.add(obj); const en = { obj, ms, step, done, el: 0 }; live.push(en); step(0, 0, 0); return en; }, kill: en => { const i = live.indexOf(en); if (i >= 0) { live.splice(i, 1); S.scene.remove(en.obj); } }, light: S.debug.fxApi.light };
        let rig = null, el = 0; const n = maker.spec.beats.length, dirF = Math.sign(F.obj.position.x - ep.x), plan = [];
        const o = { light: fake.light, flash: (q, c, z) => FX.flash(fake, q, c, z), burst: (q, c, m, sp) => FX.burst(fake, q, c, m, sp), ghost: (who, g) => CO.afterimage(fake, (who === "foe" ? E : F).obj, { ...g, back: ep.clone().set(who === "foe" ? -dirF : dirF, 0, 0) }) };
        rig = maker(fake, { obj: E.obj, height: E.height * E.obj.scale.y }, o); for (let i = 0; i < n; i++) plan.push([i * 620, () => { rig.seal(i, !(id === "fail" && i === 0)); if (i === n - 1) rig.lock(); }]);
        window.__to = T => { for (; el <= T; el += 16) { for (const q of plan) if (!q.done && q[0] <= el) { q.done = true; q[1](); } for (const en of [...live]) { en.el += 16; const k = Math.min(1, en.el / en.ms); en.step(k, 0.016, en.el); if (k >= 1) fake.kill(en); } } }; return (n - 1) * 620 + Math.max(...maker.spec.beats[n - 1].map(q => q[0])) + (maker.spec.finishMs || 0) + 330; }, id), times = Array.from({ length: 12 }, (_, i) => Math.round(90 + (total - 90) * i / 11));   /* 연출 길이에 맞춰 고르게 12 순간 */
      for (const t of times) { await p.evaluate(t => window.__to(t), t); await p.waitForTimeout(220); cells.push([t, (await p.screenshot({ clip: { x: 430, y: 60, width: 330, height: 260 } })).toString("base64")]); }
      await p.setContent(`<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(4,1fr);gap:2px;font:11px sans-serif;color:#fff">${cells.map(([t, b]) => `<div style="position:relative"><img style="width:100%;display:block" src="data:image/png;base64,${b}"><span style="position:absolute;left:4px;top:3px">${t}ms</span></div>`).join("")}`); await p.setViewportSize({ width: 1240, height: 740 }); await p.waitForTimeout(150);
    } else if (/^(unravel|levelup)/.test(scene)) {   /* unravel[:ally] 쓰러짐(몸이 책장으로 풀림, 실제 교환) · levelup[:단계[:neg]] 감정 단계 오름: 가짜 시계 12 순간 한 장 */
      const [nm, arg = "", neg] = scene.split(":"), dead = nm === "unravel", foe = arg === "ally", cells = [], times = dead ? [760, 900, 980, 1060, 1140, 1220, 1300, 1400, 1520, 1680, 1900, 2200] : [40, 120, 200, 290, 380, 460, 540, 620, 700, 800, 900, 1050];
      await p.goto(BASE + "tests/stage.html"); await p.waitForFunction(() => window.__stageMod);
      await p.evaluate(async () => { Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units, S = window.__S = await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria); await (await import("/js/stage/fx.js")).loadHitFx(); });
      await p.waitForTimeout(800); await p.clock.install(); await p.clock.pauseAt(Date.now() + 3600e3);
      await p.evaluate(async ([dead, foe, lv, neg]) => { const U = Game.battle.state.units, e = U.find(u => u.side === "enemy"), a = U.find(u => u.side === "ally"), [A, T] = foe ? [e, a] : [a, e], W = dead ? T : a; U.forEach(u => { if (u !== e && u !== a) __S.figure(u.id).obj.visible = false; });
        if (dead) __S.play({ kind: "one", a: { unit: A.id }, target: T.id, win: A.side, steps: [{ aDie: { type: "참격" }, winner: "a", dmg: { unit: T.id, hp: T.maxHp, stagger: 1 } }], result: { dead: [T.id] } });
        else { const M = await import("/js/stage/unravel.js"), F = __S.figure(a.id); M.levelUp(__S.debug.fxApi, { at: () => F.obj.position, h: F.height * F.obj.scale.y, lv, max: lv >= 5, kind: neg ? "neg" : "pos" }); }
        window.__x = dead ? (foe ? 40 : 364) : null; const v = __S.figure(W.id).obj.position.clone(); v.y = 0.9; v.project(__S.camera || __S.cam); window.__cx = (v.x + 1) / 2 * innerWidth; }, [dead, foe, +arg || 3, neg]);
      const cx = await p.evaluate(() => window.__cx); let el = 0;
      for (const t of times) { while (el < t) { const d = Math.min(16, t - el); await p.clock.runFor(d); el += d; } cells.push([t + "ms", (await p.screenshot({ clip: { x: Math.max(0, Math.min(444, (dead ? (foe ? 60 : 400) : cx - 200))), y: 40, width: 400, height: 290 } })).toString("base64")]); }
      await p.clock.resume(); await p.setContent(`<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(4,1fr);gap:2px;font:11px sans-serif;color:#fff">${cells.map(([t, b]) => `<div style="position:relative"><img style="width:100%;display:block" src="data:image/png;base64,${b}"><span style="position:absolute;left:4px;top:3px">${t}</span></div>`).join("")}`); await p.setViewportSize({ width: 1400, height: 770 }); await p.waitForTimeout(150);
    } else if (scene === "pet") {   /* 곁눈(js/stage/pet.js): 떨어져 나타남 → 따라다님 → 책장 끝 주사위로 쪼기(실제 교환) → 토라짐 → 떠남, 가짜 시계 16 순간 */
      const cells = []; await p.goto(BASE + "tests/stage.html"); await p.waitForFunction(() => window.__stageMod);
      await p.evaluate(async () => { Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units, S = window.__S = await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria); await (await import("/js/stage/fx.js")).loadHitFx(); await S.preloadPet(); });
      await p.waitForTimeout(800); await p.clock.install(); await p.clock.pauseAt(Date.now() + 3600e3);
      const step = async (nm, times, fn) => { await p.evaluate(fn); let el = 0; for (const t of times) { while (el < t) { const d = Math.min(16, t - el); await p.clock.runFor(d); el += d; } cells.push([`${nm} ${t}`, (await p.screenshot({ clip: { x: 60, y: 60, width: 724, height: 290 } })).toString("base64")]); } };
      await step("나타남", [150, 400, 520, 1100], () => { const a = Game.battle.state.units.find(u => u.side === "ally").id; __S.syncPets([{ unit: a, left: 3 }]); });
      await step("교환", [300, 700, 900, 1000, 1100, 1250, 1500, 2300], () => { const U = Game.battle.state.units, e = U.find(u => u.side === "enemy"), a = U.find(u => u.side === "ally"), d = pet => ({ aDie: { type: pet ? "관통" : "참격", pet }, winner: "a", dmg: { unit: e.id, hp: 2, stagger: 1 } }); __S.play({ kind: "one", a: { unit: a.id }, target: e.id, win: "ally", steps: [d(false), d(true)], result: {} }); });
      await step("토라짐", [300, 700], () => { const a = Game.battle.state.units.find(u => u.side === "ally").id; __S.syncPets([{ unit: a, left: 1, sulk: true }]); });
      await step("떠남", [250, 480], () => __S.syncPets([])); console.log("pet", JSON.stringify(await p.evaluate(() => ({ pets: __S.debug.pets, hits: __S.debug.petHits }))));
      await p.clock.resume(); await p.setContent(`<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(4,1fr);gap:2px;font:11px sans-serif;color:#fff">${cells.map(([t, b]) => `<div style="position:relative"><img style="width:100%;display:block" src="data:image/png;base64,${b}"><span style="position:absolute;left:4px;top:3px">${t}</span></div>`).join("")}`); await p.setViewportSize({ width: 1800, height: 730 }); await p.waitForTimeout(150);
    } else if (scene.startsWith("acts")) {   /* acts[:종류+종류…] 상태가 일을 하는 순간(status-act.js): 종류마다 한 줄 8 순간(가짜 시계) */
      const cells = [], times = [40, 130, 230, 330, 430, 540, 650, 760]; await p.goto(BASE + "tests/stage.html"); await p.waitForFunction(() => window.__stageMod);
      await p.evaluate(async () => { Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units, S = window.__S = await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria); });
      await p.waitForTimeout(500); await p.clock.install(); await p.clock.pauseAt(Date.now() + 3600e3);
      const kinds = scene.includes(":") ? scene.split(":")[1].split("+") : ["give", "detonate", "cleanse", "cover", "marked", "focused", "heal", "calm", "burn"], st = { give: "bleed", detonate: "burn", cleanse: "bind", cover: "barrier" };
      for (const kd of kinds) { let el = 0; const x = await p.evaluate(([kind, status]) => { const U = Game.battle.state.units, e = U.find(u => u.side === "enemy"), a = U.find(u => u.side === "ally"), on = kind === "give" || kind === "detonate" || kind === "burn" || kind === "marked" ? e : a; U.forEach(u => { __S.figure(u.id).obj.visible = u === e || u === a; });
          __S.statusAct({ unit: on.id, kind, status, n: 4, from: kind === "give" ? a.id : undefined }); const q = __S.figure(on.id).obj.position.clone(); q.y = 0.8; q.project(__S.camera); return [(q.x + 1) / 2 * innerWidth, (1 - q.y) / 2 * innerHeight]; }, [kd, st[kd]]);
        const wide = kd === "give", w = wide ? 420 : 170, h = wide ? 380 : 154, clip = { x: Math.max(0, Math.min(844 - w, wide ? 200 : x[0] - w / 2)), y: Math.max(0, Math.min(390 - h, wide ? 0 : x[1] - h / 2)), width: w, height: h };
        for (const t of times) { while (el < t) { const d = Math.min(55, t - el); await p.clock.runFor(d); el += d; } cells.push([`${kd} ${t}`, (await p.screenshot({ clip, type: "jpeg", quality: 88 })).toString("base64")]); } await p.clock.fastForward(900); await p.clock.runFor(30); }
      await p.clock.resume(); await p.setContent(`<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(8,1fr);gap:2px;font:11px sans-serif;color:#fff">${cells.map(([t, b]) => `<div style="position:relative"><img style="width:100%;display:block" src="data:image/jpeg;base64,${b}"><span style="position:absolute;left:4px;top:3px">${t}</span></div>`).join("")}`); await p.setViewportSize({ width: 1500, height: Math.ceil(cells.length / 8) * 171 }); await p.waitForTimeout(150);
    } else if (scene.startsWith("support")) {   /* support[:종류+종류…] 동료를 돕는 책장(party-act.js): 종류마다 한 줄 10 순간(가짜 시계) */
      const cells = []; await p.goto(BASE + "tests/stage.html"); await p.waitForFunction(() => window.__stageMod);
      await p.evaluate(party3); await p.evaluate(async () => { Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units, S = window.__S = await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria); });
      await p.waitForTimeout(500); await p.clock.install(); await p.clock.pauseAt(Date.now() + 3600e3);
      const kinds = scene.includes(":") ? scene.split(":")[1].split("+") : ["entrust", "claim", "lend", "relay", "open", "gone"], types = { entrust: "관통", claim: "관통", relay: "참격" };
      for (const kd of kinds) { let el = 0; const ms = await p.evaluate(async ([kind, type]) => { const { PARTY } = await import("/js/stage/party-act.js"), A = Game.battle.state.units.filter(u => u.side === "ally"); __S.partyAct({ kind, type, n: 3, unit: kind === "entrust" ? A[0].id : A[A.length - 1].id, from: kind === "entrust" ? undefined : A[0].id }); return PARTY[kind].ms; }, [kd, types[kd]]);
        for (let i = 1; i <= 10; i++) { const t = ms * (i - 0.4) / 10; while (el < t) { const d = Math.min(33, t - el); await p.clock.runFor(d); el += d; } cells.push([`${kd} ${Math.round(t)}`, (await p.screenshot({ clip: { x: 0, y: 90, width: 460, height: 300 }, type: "jpeg", quality: 88 })).toString("base64")]); } await p.clock.runFor(900); }
      await p.clock.resume(); await p.setContent(`<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(5,1fr);gap:2px;font:11px sans-serif;color:#fff">${cells.map(([t, b]) => `<div style="position:relative"><img style="width:100%;display:block" src="data:image/jpeg;base64,${b}"><span style="position:absolute;left:4px;top:3px">${t}</span></div>`).join("")}`); await p.setViewportSize({ width: 1500, height: Math.ceil(cells.length / 5) * 196 }); await p.waitForTimeout(150);
    } else if (scene === "aura") {   /* 상태가 몸에 붙은 모습: 첫 적·사서 셋에 나눠 걸고 여섯 순간 */
      const cells = []; await p.goto(BASE + "tests/stage.html"); await p.waitForFunction(() => window.__stageMod);
      await p.evaluate(async () => { Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units, S = window.__S = await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
        const sets = [[["burn", 5], ["mark", 2]], [["barrier", 7], ["focus", 4]], [["bleed", 4], ["bind", 1]], [["para", 2], ["haste", 2]]]; U.forEach((u, i) => { u.status = sets[i % 4].map(([id, stacks]) => ({ id, stacks })); }); S.syncStatus(U); });
      for (let i = 0; i < 4; i++) { await p.waitForTimeout(350); cells.push((await p.screenshot()).toString("base64")); }
      await p.setContent(`<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(2,1fr);gap:2px">${cells.map(b => `<img style="width:100%;display:block" src="data:image/png;base64,${b}">`).join("")}`); await p.setViewportSize({ width: 1500, height: 700 }); await p.waitForTimeout(150);
    } else if (scene.startsWith("hit:")) {   /* hit:<참격|관통|타격>[:피해 비율[:foe]] 실제 교환(play)을 가짜 시계로 돌려 맞는 순간(400ms) 앞뒤 12 순간을 한 장으로. 비율 기본 0.25(큰 한 방), foe = 적이 사서를 때림 */
      const [, kind, pow = "0.25", foe] = scene.split(":"), times = [280, 320, 360, 390, 410, 440, 480, 520, 550, 590, 650, 720], cells = [];
      await p.goto(BASE + "tests/stage.html"); await p.waitForFunction(() => window.__stageMod);
      await p.evaluate(async () => { Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units, S = window.__S = await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria); await (await import("/js/stage/fx.js")).loadHitFx(); });
      await p.waitForTimeout(800); await p.clock.install(); await p.clock.pauseAt(Date.now() + 3600e3);
      await p.evaluate(([kind, pow, foe]) => { const U = Game.battle.state.units, e = U.find(u => u.side === "enemy"), a = U.find(u => u.side === "ally"), [A, T] = foe ? [e, a] : [a, e]; window.__t0 = performance.now(); U.forEach(u => { if (u !== e && u !== a) __S.figure(u.id).obj.visible = false; });
        __S.play({ kind: "one", a: { unit: A.id }, target: T.id, win: A.side, steps: [{ aDie: { type: kind }, winner: "a", dmg: { unit: T.id, hp: Math.ceil(T.maxHp * pow), stagger: 1 } }] }); window.__T = T.id; }, [kind, +pow, foe]);
      let el = 0; for (const t of times) { while (el < t) { const d = Math.min(16, t - el); await p.clock.runFor(d); el += d; } const x = await p.evaluate(() => +__S.figure(window.__T).obj.position.x.toFixed(3));
        cells.push([`${t}ms  x ${x}`, (await p.screenshot({ clip: { x: foe ? 60 : 364, y: 60, width: 420, height: 270 } })).toString("base64")]); }
      console.log(scene, JSON.stringify(await p.evaluate(() => ({ clock: __S.debug.hitClock.map(h => ({ kind: h.kind, fx: Math.round(h.fx - __t0), hit: Math.round(h.hit - __t0) })), hitlag: __S.debug.hitlag, knock: __S.debug.knock, kick: __S.debug.kick }))));
      await p.clock.resume(); await p.setContent(`<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(4,1fr);gap:2px;font:11px sans-serif;color:#fff">${cells.map(([t, b]) => `<div style="position:relative"><img style="width:100%;display:block" src="data:image/png;base64,${b}"><span style="position:absolute;left:4px;top:3px">${t}</span></div>`).join("")}`); await p.setViewportSize({ width: 1240, height: 604 }); await p.waitForTimeout(150);
    } else if (scene.startsWith("dice")) {   /* dice[:boom|boom2|pick|pick3|pickboom|miss] 다시 굴리는 주사위(die-roll.js): 실제 교환을 가짜 시계로 돌려 16 순간 */
      const kind = scene.split(":")[1] || "boom", cells = [];
      await p.goto(BASE + "tests/stage.html"); await p.waitForFunction(() => window.__stageMod);
      await p.evaluate(async () => { Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units, S = window.__S = await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria); await (await import("/js/stage/fx.js")).loadHitFx(); await document.fonts.ready; });
      await p.waitForTimeout(800); await p.clock.install(); await p.clock.pauseAt(Date.now() + 3600e3);
      const ms = await p.evaluate(async kind => { const { rollPlan } = await import("/js/stage/die-roll.js"), U = Game.battle.state.units, e = U.find(u => u.side === "enemy"), a = U.find(u => u.side === "ally"), D = { boom: { type: "타격", min: 2, max: 4, rolls: [4], booms: [3], value: 7 }, boom2: { type: "타격", min: 2, max: 4, rolls: [4], booms: [4, 2], value: 10 }, miss: { type: "타격", min: 2, max: 4, rolls: [2], value: 2 }, pick: { type: "관통", min: 1, max: 6, rolls: [2, 5], value: 5 }, pick3: { type: "참격", min: 1, max: 6, rolls: [3, 6, 1], value: 6 }, pickboom: { type: "참격", min: 1, max: 6, rolls: [3, 6], booms: [4], value: 10 } }[kind];
        __S.play({ kind: "clash", a: { unit: a.id }, b: { unit: e.id }, target: e.id, win: "ally", steps: [{ aDie: D, bDie: { type: "참격" }, winner: "a", aResult: "win", dmg: { unit: e.id, hp: D.value, stagger: 1 } }] }); return rollPlan(D).ms; }, kind);
      let el = 0; for (let i = 0; i < 16; i++) { const t = Math.round(300 + (ms + 300) * i / 15); while (el < t) { const d = Math.min(16, t - el); await p.clock.runFor(d); el += d; } cells.push([`${t - 300}ms`, (await p.screenshot()).toString("base64")]); }
      await p.clock.resume(); await p.setContent(`<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(4,1fr);gap:2px;font:11px sans-serif;color:#fff">${cells.map(([t, b]) => `<div style="position:relative"><img style="width:100%;display:block" src="data:image/png;base64,${b}"><span style="position:absolute;left:4px;top:3px">${t}</span></div>`).join("")}`); await p.setViewportSize({ width: 1700, height: 790 }); await p.waitForTimeout(150);
    } else if (scene.startsWith("cam:")) {   /* cam:<책장 id>[:final|:foe] 카메라 연출(camwork.js): 그 책장으로 실제 교환(주사위 수만큼, 전부 이김)을 가짜 시계로 돌려 화면 전체 16 순간. final = 최후의 일격, foe = 적이 큰 한 방, cam:place = 핏빛 정원 열기, cam:close = 핏빛 정원 닫기 */
      const [, id, how = ""] = scene.split(":"), cells = [];
      await p.goto(BASE + "tests/stage.html"); await p.waitForFunction(() => window.__stageMod);
      const n = await p.evaluate(async id => { Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units, S = window.__S = await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria); await (await import("/js/stage/fx.js")).loadHitFx(); await (await import("/js/stage/legend.js")).loadLegendModels(); const P = Game.data.COMBAT_PAGES.find(x => x.id === id); window.__D = P && P.dice ? P.dice.map(d => d.type) : ["참격"]; return window.__D.length; }, id);
      await p.waitForTimeout(800); await p.clock.install(); await p.clock.pauseAt(Date.now() + 3600e3);
      if (id === "place") await p.evaluate(() => { __S.setPlace("garden", { from: Game.battle.state.units.find(u => u.side === "ally").id }); });
      else if (id === "close") { await p.clock.resume(); await p.evaluate(async () => { await __S.setPlace("garden", { skip: true }); await (await import("/js/stage/sets/garden.js")).loadGarden(); }); await p.waitForTimeout(900); await p.clock.pauseAt(Date.now() + 7200e3);
        await p.evaluate(() => { const E = Game.battle.state.units.filter(u => u.side === "enemy" && u.hp > 0); __S.placeClose({ fail: [E[0].id], burst: E.map(u => ({ unit: u.id, hp: 4 })) }, {}); }); await p.waitForTimeout(100); }
      else await p.evaluate(([id, how]) => { const U = Game.battle.state.units, e = U.filter(u => u.side === "enemy").pop(), a = U.filter(u => u.side === "ally").pop(), [A, T] = how === "foe" ? [e, a] : [a, e], L = __D.length; window.__done = 0;
        __S.play({ kind: "clash", a: { unit: A.id, card: how === "foe" ? null : id }, b: { unit: T.id }, target: T.id, win: A.side, steps: __D.map((t, i) => ({ aDie: { type: t }, bDie: { type: "참격" }, winner: "a", dmg: { unit: T.id, hp: how === "foe" ? T.maxHp * 0.4 : 3, stagger: 1 } })), result: { dead: how === "final" ? [T.id] : [], staggered: [] } }, { final: how === "final" }).then(() => { window.__done = 1; }); }, [id, how]);
      const total = id === "place" ? 1900 : id === "close" ? 3700 : how === "foe" || n < 2 ? 1600 : 900 + 620 * n + 1700, step = total / 15; let el = 0;
      for (let i = 0; i < 16; i++) { const t = Math.round(60 + step * i); while (el < t) { const d = Math.min(16, t - el); await p.clock.runFor(d); el += d; }
        const v = await p.evaluate(() => { const v = __S.debug.camwork.value(); return `y ${v.yaw.toFixed(2)} p ${v.push.toFixed(2)}`; }); cells.push([`${t}ms ${v}`, (await p.screenshot()).toString("base64")]); }
      await p.clock.resume(); await p.setContent(`<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(4,1fr);gap:2px;font:11px sans-serif;color:#fff">${cells.map(([t, b]) => `<div style="position:relative"><img style="width:100%;display:block" src="data:image/png;base64,${b}"><span style="position:absolute;left:4px;top:3px">${t}</span></div>`).join("")}`); await p.setViewportSize({ width: 1500, height: 700 }); await p.waitForTimeout(150);
    } else if (scene.startsWith("legend:")) {   /* legend:<ms>[:fail] 전설 「세 갈래의 봉인」 장치를 첫 적에 걸고 시계를 ms 까지 돌려 멈춘 모습(봉인 0·620·1240ms, 바로 잠금). fail = 두 번째 봉인 짐 */
      const [, t, fail] = scene.split(":");
      await p.goto(BASE + "tests/stage.html"); await p.waitForFunction(() => window.__stageMod);
      await p.evaluate(async ([T, fail]) => { Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units, e = U.find(u => u.side === "enemy").id, a = U.find(u => u.side === "ally").id;
        const S = await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
        const FX = await import("/js/stage/fx.js"), LG = await import("/js/stage/legend.js"); await LG.loadLegendModels();
        const F = S.figure(a), E = S.figure(e), ep = E.obj.position; U.filter(u => u.id !== a && u.id !== e).forEach(u => { const G = S.figure(u.id); if (G) G.obj.visible = false; });
        F.obj.position.set(ep.x + Math.sign(F.obj.position.x - ep.x) * 1.25, 0, ep.z); F.obj.rotation.y = Math.atan2(ep.x - F.obj.position.x, ep.z - F.obj.position.z); E.obj.rotation.y = Math.atan2(F.obj.position.x - ep.x, 0);
        const live = [], fake = { add: (obj, ms, step, done) => { S.scene.add(obj); const en = { obj, ms, step, done, el: 0 }; live.push(en); step(0, 0, 0); return en; }, kill: en => { const i = live.indexOf(en); if (i >= 0) { live.splice(i, 1); S.scene.remove(en.obj); } }, light: S.debug.fxApi.light };
        const rig = LG.sealRig(fake, { obj: E.obj, height: E.height * E.obj.scale.y }, { light: fake.light, flash: (p, c, z) => FX.flash(fake, p, c, z), burst: (p, c, n, sp) => FX.burst(fake, p, c, n, sp) });
        const plan = [[0, () => rig.seal(0, true)], [620, () => rig.seal(1, !fail)], [1240, () => { rig.seal(2, true); rig.lock(); }]];
        for (let el = 0; el <= T; el += 16) { for (const q of plan) if (!q.done && q[0] <= el) { q.done = true; q[1](); }
          for (const en of [...live]) { en.el = Math.min(en.el + 16, 1e9); const k = Math.min(1, en.el / en.ms); en.step(k, 0.016, en.el); if (k >= 1) fake.kill(en); } } }, [+t, fail === "fail"]);
      await p.waitForTimeout(700);
    } else if (scene.startsWith("legendn:")) {   /* legendn:<ms>[:fail|:fail1] 전설 「밤에 들어 올린 것」 장치(착수 0ms, 기수 620ms 뒤 바로 맺음). fail = 기수 짐, fail1 = 착수 짐 */
      const [, t, fail] = scene.split(":");
      await p.goto(BASE + "tests/stage.html"); await p.waitForFunction(() => window.__stageMod);
      await p.evaluate(async ([T, fail]) => { Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units, e = U.find(u => u.side === "enemy").id, a = U.find(u => u.side === "ally").id;
        const S = await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
        const FX = await import("/js/stage/fx.js"), LG = await import("/js/stage/legend.js"); await LG.loadLegendModels();
        const F = S.figure(a), E = S.figure(e), ep = E.obj.position; U.filter(u => u.id !== a && u.id !== e).forEach(u => { const G = S.figure(u.id); if (G) G.obj.visible = false; });
        F.obj.position.set(ep.x + Math.sign(F.obj.position.x - ep.x) * 1.25, 0, ep.z); F.obj.rotation.y = Math.atan2(ep.x - F.obj.position.x, ep.z - F.obj.position.z); E.obj.rotation.y = Math.atan2(F.obj.position.x - ep.x, 0);
        const live = [], fake = { add: (obj, ms, step, done) => { S.scene.add(obj); const en = { obj, ms, step, done, el: 0 }; live.push(en); step(0, 0, 0); return en; }, kill: en => { const i = live.indexOf(en); if (i >= 0) { live.splice(i, 1); S.scene.remove(en.obj); } }, light: S.debug.fxApi.light };
        const rig = LG.nightRig(fake, { obj: E.obj, height: E.height * E.obj.scale.y }, { light: fake.light, flash: (p, c, z) => FX.flash(fake, p, c, z), burst: (p, c, n, sp) => FX.burst(fake, p, c, n, sp) });
        const plan = [[0, () => rig.seal(0, fail !== "fail1")], [620, () => { rig.seal(1, fail !== "fail"); rig.lock(); }]];
        for (let el = 0; el <= T; el += 16) { for (const q of plan) if (!q.done && q[0] <= el) { q.done = true; q[1](); }
          for (const en of [...live]) { en.el = Math.min(en.el + 16, 1e9); const k = Math.min(1, en.el / en.ms); en.step(k, 0.016, en.el); if (k >= 1) fake.kill(en); } } }, [+t, fail || ""]);
      await p.waitForTimeout(700);
    } else if (scene.startsWith("motion:")) {   /* motion:<무엇>:<ms> 손맛·화면 전환(js/ui/motion.js)을 ms 시점에 멈춤 */
      const [, what, ms] = scene.split(":");
      await p.goto(BASE + "index.html"); await p.waitForFunction(() => window.__app, null, { timeout: 30000 });
      await p.evaluate(() => { const s = Game.save, D = Game.data; s.conqueredIds = D.WEAK_POINTS.slice(0, 9).map(g => g.id); D.WEAK_POINTS.slice(0, 6).forEach((g, i) => __studyGame.acq.addBooks(s, g.id, i + 1));
        s.egoGifts = s.egoGifts || {}; for (const p of Object.values(D.PAGE_BY).slice(0, 30)) s.pageCounts[p.id] = 2; Game.persist(); });
      const pre = { tab: "books", back: "gifts", im: "imprint", deck: "deck" }[what];
      if (pre) await p.evaluate(t => __app.nav.library(t), pre); else if (what === "floor") await p.evaluate(() => __app.nav.floors()); else if (what === "book") { await p.evaluate(() => __app.nav.floor("crime")); await p.waitForTimeout(500); await p.click('.guest-card[data-guest="beccaria"]'); }
      if (what === "pick") { await p.evaluate(() => { document.getElementById("ui").innerHTML = '<div id="imprint" class="on"></div>'; const L = Game.imprint.list().filter(c => c.open).slice(0, 3); document.getElementById("imprint").innerHTML = L.map((c, i) => `<button class="im-card"><span class="cover-w"><img src="${Game.data.bookCoverSrc(Game.data.GUEST_BY[c.id])}"></span><span class="hd"><b>${c.good.name}</b><small>${c.good.concept}</small></span><span class="tx">${c.good.text.map(t => `<p>${t}</p>`).join("")}</span></button>`).join(""); }); }
      await p.waitForTimeout(1200);
      await p.evaluate(async ([what, ms]) => { const M = await import("/js/ui/motion.js"), $ = q => document.querySelector(q), T = window.setTimeout; window.setTimeout = () => 0;
        ({ tab: () => $('.lib-tab[data-tab="libs"]').click(), back: () => $('.lib-tab[data-tab="libs"]').click(), im: () => $(".im-item:not(.on):not(.unk)").click(), deck: () => $(".pool-card:not(.full)").click(), floor: () => $('.floor-card[data-floor="crime"]').click(), book: () => $("#btn-go").click(),
          pick: () => { const L = [...document.querySelectorAll(".im-card")]; M.burnPick(L, L[2]); } })[what](); window.setTimeout = T;
        for (const a of [...document.getAnimations(), ...$(".mo-host").shadowRoot.getAnimations()]) { a.pause(); a.currentTime = ms; } }, [what, +ms]);
      await p.waitForTimeout(what === "book" ? 1500 : 300);
    } else if (scene === "finisher") {   /* 최후의 일격: 마지막 적을 쓰러뜨리는 한 방의 충격파가 퍼지는 순간 */
      await p.goto(BASE + "tests/stage.html"); await p.waitForFunction(() => window.__stageMod);
      await p.evaluate(async () => { Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units, a = U.find(u => u.side === "ally").id, e = U.find(u => u.side === "enemy").id;
        const S = await __stageMod.createStage(document.getElementById("stage")); window.__S = S; S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
        S.play({ kind: "one-sided", a: { unit: a }, target: e, steps: [{ aDie: { type: "타격" }, winner: "a", dmg: { unit: e, hp: 99, stagger: 0 } }], result: { dead: [e], staggered: [] } }, { final: true }); });
      await p.waitForFunction(() => window.__S.debug.finisher.waveFrames > 0, null, { polling: 16, timeout: 15000 });
      await p.evaluate(() => { const W = window.__S.debug.waveState.on; if (W) { W.dur = 1000; W.t0 = performance.now() - 350000; } });   /* 퍼지는 중간(k≈0.35)에 멈춰 세움 */
      await p.waitForTimeout(500);
    } else if (scene === "faces") {
      await p.goto(BASE + "tests/stage.html"); await p.waitForFunction(() => window.__stageMod);
      await p.evaluate(async ([W, H]) => {
        const THREE = await import("three"), C = await import("/js/stage/characters.js"); await C.loadCharacters();
        const M = ["Mage", "Knight", "Barbarian", "Rogue", "Rogue_Hooded"], heads = M.map(m => { let h = null; C.makeFigure({ model: m, palette: { accent: "#888888" }, scale: 1 }).obj.traverse(n => { if (n.isMesh && /_Head/.test(n.name)) h = n; }); return h; });
        document.body.innerHTML = ""; const r = new THREE.WebGLRenderer({ antialias: true }); r.setSize(W, H); document.body.appendChild(r.domElement); r.setScissorTest(true);
        const angles = [0, 0.5, 1.1], cw = W / M.length, ch = H / angles.length;
        angles.forEach((ang, ri) => heads.forEach((h, ci) => { if (!h) return; const s = new THREE.Scene(); s.background = new THREE.Color(0x404448);
          const g = h.geometry; s.add(new THREE.Mesh(g, new THREE.MeshPhongMaterial({ map: h.material.map, shininess: 24, specular: 0x161616 })));
          s.add(new THREE.HemisphereLight(0xffffff, 0x444444, 1.2)); const d = new THREE.DirectionalLight(0xffffff, 1.6); d.position.set(0.6, 0.8, 1.5); s.add(d);
          g.computeBoundingBox(); const b = g.boundingBox, c = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3()), dist = sz.y * 2.2;
          const cam = new THREE.PerspectiveCamera(30, cw / ch, 0.01, 100); cam.position.set(c.x + Math.sin(ang) * dist, c.y - sz.y * 0.1, c.z + Math.cos(ang) * dist); cam.lookAt(c.x, c.y - sz.y * 0.1, c.z);
          r.setViewport(ci * cw, H - (ri + 1) * ch, cw, ch); r.setScissor(ci * cw, H - (ri + 1) * ch, cw, ch); r.render(s, cam); }));
      }, [w, h]);
    } else { errs.push(`모르는 장면: ${scene}`); return; }
    if (INJECT) { await p.addScriptTag({ path: INJECT }); await p.waitForTimeout(250); }
    await shoot(p, scene, w, h);
    if (process.env.VISUAL) { await p.addStyleTag({ content: "canvas#stage{visibility:hidden!important}*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}html,body{background:#000!important}" }); await p.waitForTimeout(120); await shoot(p, scene + "-ui", w, h); }
  } catch (e) { errs.push(`${scene} ${w}x${h}: ${e.message.split("\n")[0]}`); }
  finally { await ctx.close(); }
}

for (const s of scenes) for (const [w, h] of sizesFor(s)) await run(s, w, h);
await browser.close(); server.close();
for (const f of saved) console.log(f);
if (errs.length) { console.log("\n오류:"); errs.forEach(e => console.log("  " + e)); process.exitCode = 1; }
