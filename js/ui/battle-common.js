/* 전투 화면 공용: 글자 다듬기·주사위 종류 아이콘·시간 */


const HEAVY_HIT = 0.25;   /* 한 방이 최대 체력의 이만큼이면 묵직한 소리를 겹친다(js/stage/stage-common.js HEAVY_HIT 와 같게) */
import { RAR } from "./pageinfo.js";
import { statusIcon } from "./status-icons.js";
import { playLore, loreOn, LORE_LABEL, coverWrap } from "./lore.js";
import { burnPick, pickUp, putDown, PICK_MS } from "./motion.js";

const HOLD_MS = 450;
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const TYPE_KO = { slash: "참격", pierce: "관통", blunt: "타격", guard: "방어", evade: "회피" };
/* 손패 주사위 종류 픽토그램(2026-12-12 큐 양: 글자 대신 숫자 옆 그림) — 색은 .t-종류 의 currentColor */
const TYPE_ICON = {
  참격: '<path d="M13.5 2.5 6 10M4.2 8.2l3.6 3.6M5.6 10.4 2.5 13.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
  관통: '<path d="M2.5 13.5 13 3M7.5 2.5H13.5V8.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
  타격: '<path d="M2.8 13.2 8.6 7.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M7.2 2.6l6.2 6.2-2.6 2.6-6.2-6.2z" fill="currentColor"/>',
  방어: '<path d="M8 1.8 13.4 3.8V8c0 3.2-2.6 5.3-5.4 6.3C5.2 13.3 2.6 11.2 2.6 8V3.8z" fill="currentColor"/>',
  회피: '<path d="M2 4.5h7.5M4 8h9.5M2 11.5h6.5M11 5.5 13.5 8 11 10.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
};
const typeIcon = ko => `<svg class="ti" viewBox="0 0 16 16" role="img" aria-label="${ko}"><title>${ko}</title>${TYPE_ICON[ko] || ""}</svg>`;
export { HEAVY_HIT, HOLD_MS, esc, TYPE_KO, typeIcon };
