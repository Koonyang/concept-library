/* 무대 세트 표(2026-12-04): kind → {name, T(색·빛), build(g, K)}. 새 세트 = 파일 하나 + 여기 한 줄.
   층 데이터 FLOORS[].stage.kind 가 고른다(js/core/data.js FLOOR_KINDS 와 같은 목록). 모르는 값은 archive. */
import * as archive from "./archive.js";
import * as court from "./court.js";
import * as clock from "./clock.js";
import * as observatory from "./observatory.js";
import * as crypt from "./crypt.js";
import * as greenhouse from "./greenhouse.js";
import * as workshop from "./workshop.js";
import * as scriptorium from "./scriptorium.js";
import * as station from "./station.js";
import * as aquarium from "./aquarium.js";
import * as hall from "./hall.js";
import { skyT } from "./hall-sky.js";
import * as garden from "./garden.js";
import * as chance from "./chance.js";

const NAMES = { court: "법정 서고", archive: "등불 문서고", clock: "시계 기록실", observatory: "천문 열람실", crypt: "지하 서고", greenhouse: "온실 서고", workshop: "기계 공방", scriptorium: "필사실", station: "막차 대합실", aquarium: "수조 서고" };
const MODS = { archive, court, clock, observatory, crypt, greenhouse, workshop, scriptorium, station, aquarium };
export const SET_KINDS = Object.keys(NAMES);
export const DEFAULT_KIND = "archive";
export const SETS = Object.fromEntries(SET_KINDS.map(k => { const m = MODS[k] || archive; return [k, { name: NAMES[k], T: m.T, build: m.build }]; }));
/* 도서관 중앙 홀(2026-12-09): 첫 화면·도서관 화면 무대. 층 세트가 아니라 SET_KINDS 엔 없다 */
export const HUB_KIND = "hall";
SETS[HUB_KIND] = { name: "중앙 홀", T: hall.T, at: d => skyT(hall.T, d), build: hall.build };
/* 아공간(2026-12-20): 접대 도중 사서 책장이 여는 임시 무대. 층 세트가 아니다(stage.setPlace) */
export const PLACE_KINDS = ["garden", "chance"];
SETS.garden = { name: "핏빛 정원", T: garden.T, build: garden.build };
SETS.chance = { name: "확률의 방", T: chance.T, build: chance.build };
const MOOD_KIND = { lamp: "archive", moon: "clock" };
export function resolveKind(cfg) { cfg = cfg || {}; return SETS[cfg.kind] ? cfg.kind : (!cfg.kind && MOOD_KIND[cfg.mood]) || DEFAULT_KIND; }
