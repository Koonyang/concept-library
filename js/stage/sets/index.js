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

const NAMES = { court: "법정 서고", archive: "등불 문서고", clock: "시계 기록실", observatory: "천문 열람실", crypt: "지하 서고", greenhouse: "온실 서고", workshop: "기계 공방", scriptorium: "필사실" };
const MODS = { archive, court, clock, observatory, crypt, greenhouse, workshop, scriptorium };
export const SET_KINDS = Object.keys(NAMES);
export const DEFAULT_KIND = "archive";
export const SETS = Object.fromEntries(SET_KINDS.map(k => { const m = MODS[k] || archive; return [k, { name: NAMES[k], T: m.T, build: m.build }]; }));
const MOOD_KIND = { lamp: "archive", moon: "clock" };
export function resolveKind(cfg) { cfg = cfg || {}; return SETS[cfg.kind] ? cfg.kind : (!cfg.kind && MOOD_KIND[cfg.mood]) || DEFAULT_KIND; }
