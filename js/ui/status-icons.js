/* 버프·디버프 키워드 아이콘(2026-12-24 큐 양: 이름 대신 키워드마다 그림 하나). 체력 띠 칩·손패 효과 줄·머리 위 글자가 같은 그림을 쓴다. 색은 currentColor.
   새 상태(battle.js MB_STATUS·mbMarks)를 만들면 여기에 그림도 하나 넣는다 — 없으면 이름이 그대로 나온다(tests/ui.test.mjs 가 확인) */
const ICON = {
  bleed: `<path d="M8 1C8 1 3 6.8 3 10.2a5 5 0 0 0 10 0C13 6.8 8 1 8 1Z"/>`,   /* 핏방울 */
  para: `<path d="M9.8.8 2.8 9.2h4L5.6 15.2 13.2 6.4H8.8Z"/>`,   /* 번개 */
  str: `<path d="M8 .4 10.2 3v6.8H5.8V3ZM3 10.2h10v2H3ZM6.9 12.2h2.2v3.4H6.9Z"/>`,   /* 세운 검 */
  feeble: `<path d="M5.8 9.8V5.6l1.6 1.5 1.1-2 1.7 1.7v3ZM3 10.2h10v2H3ZM6.9 12.2h2.2v3.4H6.9ZM10.2 4.6l.6-4 3 2.9-1.8 2.3Z"/>`,   /* 부러진 검 */
  prot: `<path d="M8 .8 14 3v4.6c0 3.8-2.6 6.2-6 7.6-3.4-1.4-6-3.8-6-7.6V3Z"/>`,   /* 방패 */
  frag: `<path d="M6.9 1.2 1.6 3v4.6c0 3.3 1.9 5.6 4.7 7L7.6 11 5.4 8.2 7.6 4.8ZM9.9 1.4 14.4 3v4.6c0 3.5-2.2 5.8-5.3 7.2L10.3 11 8.1 8.1 10.4 4.8Z"/>`,   /* 갈라진 방패 */
  haste: `<path d="M1.5 2h3.2L9 8l-4.3 6H1.5l4.2-6ZM7.5 2h3.2L15 8l-4.3 6H7.5l4.2-6Z"/>`,   /* 겹화살 */
  bind: `<circle cx="5.6" cy="10.4" r="4.6"/><path d="m8.6 7.4 1.8-1.8" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="4" r="2.4" fill="none" stroke="currentColor" stroke-width="1.7"/>`,   /* 족쇄 추 */
  entrust: `<path d="M5.4 1h5.2L9.4 3.4h-2.8ZM6.2 4.4h3.6c2.8 1.5 4.4 4 4.4 6.6 0 2.8-2 4-6.2 4s-6.2-1.2-6.2-4c0-2.6 1.6-5.1 4.4-6.6Z"/>`,   /* 맡긴 주머니 */
  lent: `<path fill-rule="evenodd" d="M4 .8h8A1.2 1.2 0 0 1 13.2 2v12a1.2 1.2 0 0 1-1.2 1.2H4A1.2 1.2 0 0 1 2.8 14V2A1.2 1.2 0 0 1 4 .8ZM8 4.4 5.6 8 8 11.6 10.4 8Z"/>`,   /* 덮인 책장 */
};
export const statusIcon = (id, label) => ICON[id] ? `<svg class="kw" viewBox="0 0 16 16" fill="currentColor" ${label ? `role="img" aria-label="${label}"` : `aria-hidden="true"`}>${ICON[id]}</svg>` : "";
