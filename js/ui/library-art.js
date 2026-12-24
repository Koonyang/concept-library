/* 도서관 탭의 작은 선 그림(인라인 SVG, 2026-12-24). 색은 currentColor — 칸이 정한다 */
import { libStyle } from "../stage/looks.js";

const svg = (body, cls, box = "0 0 24 24") => `<svg class="${cls}" viewBox="${box}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
/* 기프트 여덟 부위 */
const SLOT = {
  "머리": `<path d="M4 17.5h16M4.5 17 3.5 8l5 4L12 5l3.5 7 5-4-1 9"/><circle cx="12" cy="4" r="1"/>`,
  "눈": `<path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.8"/>`,
  "얼굴": `<path d="M4 6c5 1.5 11 1.5 16 0 .5 7-2.5 13-8 13S3.5 13 4 6Z"/><path d="M7.5 10.5c1-.8 2.2-.8 3 0M13.5 10.5c.8-.8 2-.8 3 0M9.5 15c1.5.9 3.5.9 5 0"/>`,
  "목": `<path d="M4.5 4c0 6 3 9.5 7.5 9.5S19.5 10 19.5 4"/><path d="m12 13.5 2.3 3L12 20l-2.3-3.5Z"/>`,
  "가슴": `<path d="M8 3.5 12 8l4-4.5M12 8v2"/><circle cx="12" cy="15" r="5"/><path d="m12 12.5.8 1.7 1.8.2-1.3 1.2.3 1.9-1.6-.9-1.6.9.3-1.9-1.3-1.2 1.8-.2Z"/>`,
  "손": `<path d="M8 20.5h8v-4c2-1.5 2.5-3.5 2.5-6.5a1.2 1.2 0 0 0-2.4 0V6.5a1.2 1.2 0 0 0-2.4 0v-1.3a1.2 1.2 0 0 0-2.4 0v1.3a1.2 1.2 0 0 0-2.4 0V12L7.3 10.8a1.3 1.3 0 0 0-2 1.6L8 16.5Z"/>`,
  "등": `<path d="M12 7c-2-3-6-4-9-3 .3 7 3 11.5 9 12.5C18 15.5 20.7 11 21 4c-3-1-7 0-9 3Zm0 0v13M6 7.5c1.5 2.5 3 4 6 5M18 7.5c-1.5 2.5-3 4-6 5"/>`,
  "발": `<path d="M8 3.5h6v8.5c2.5 1.5 6 1.8 6.5 4.5v2.5H8Z"/><path d="M8 16h12M8 7h6"/>`,
};
export const slotIcon = slot => svg(SLOT[slot] || `<circle cx="12" cy="12" r="6"/>`, "sl-ic");

/* 사서증 얼굴: 머리 모양은 하나, 머리색만 그 사서의 색 */
const HAIR = { kyu: "#2f2338", lib2: "#d9d5de", lib3: "#e0b13c" };
export function libFace(id) {
  const h = libStyle(id).hairColor || HAIR[id] || "#4a3a52";
  return `<svg class="lib-face" viewBox="0 0 28 32" aria-hidden="true"><rect width="28" height="32" rx="1.5" fill="#d8c6a0"/><path d="M4 32c0-6 4-8 10-8s10 2 10 8Z" fill="#7a5a68"/><rect x="11.5" y="20" width="5" height="6" fill="#edc3a6"/><circle cx="14" cy="14.5" r="8" fill="#f7d5bb"/><path d="M4.8 16.5C3.5 8 8 4 14 4s10.5 4 9.2 12.5L21 13.5H7Z" fill="${h}"/><circle cx="10.8" cy="16.3" r="1.15" fill="#2b2030"/><circle cx="17.2" cy="16.3" r="1.15" fill="#2b2030"/><path d="M12.8 19.6c.8.5 1.6.5 2.4 0" stroke="#a8655a" stroke-width=".9" fill="none" stroke-linecap="round"/></svg>`;
}
