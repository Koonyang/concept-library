// 앱 아이콘 만들기: 둥근 서고를 위에서 내려다본 모습(빙 둘러 꽂힌 책등 + 가운데 빛 ✦).
// node tools/assets/icon.mjs  → assets/icons/icon.svg, mark.svg, icon-192.png, icon-512.png, icon-maskable-512.png
// 같은 표식(mark)을 첫 화면 제목 옆에도 쓴다(js/ui/screens.js 의 LOGO_MARK 와 모양을 맞춤).
import { writeFileSync } from "node:fs";
import { chromium } from "playwright-core";
import { launchBrowser } from "../../tests/lib/browser.mjs";

const OUT = new URL("../../assets/icons/", import.meta.url);
const C = 256;
const SPINE = ["#6e2430", "#2a3358", "#4a3d72", "#2b4f5c", "#8a3140", "#3a2a44", "#5c4128", "#243a50", "#4d2a36"];

// 의사난수(같은 그림이 늘 나오게)
let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function spark(s, waist = 0.13) {
  const c = s * waist;
  return `M0,${-s} Q${c},${-c} ${s},0 Q${c},${c} 0,${s} Q${-c},${c} ${-s},0 Q${-c},${-c} 0,${-s}Z`;
}

function art(scale = 1) {
  const N = 44, r1 = 120;
  let spines = "";
  for (let i = 0; i < N; i++) {
    if (i === 11 || i === 29) continue;                 // 빈 자리 두 칸(책이 될 자리)
    const a = (i / N) * 360 + (rnd() - 0.5) * 1.6;
    const len = 78 + rnd() * 30, w = 13 + rnd() * 3.5;
    const col = i === 4 ? "#c9a25e" : SPINE[Math.floor(rnd() * SPINE.length)];
    const band = r1 + len * (0.72 + rnd() * 0.12);
    spines += `<g transform="rotate(${a.toFixed(2)})">
      <rect x="${(-w / 2).toFixed(1)}" y="${(-(r1 + len)).toFixed(1)}" width="${w.toFixed(1)}" height="${len.toFixed(1)}" rx="1.5" fill="${col}"/>
      <rect x="${(-w / 2).toFixed(1)}" y="${(-(r1 + len)).toFixed(1)}" width="${w.toFixed(1)}" height="${len.toFixed(1)}" rx="1.5" fill="url(#spineShade)"/>
      <rect x="${(-w / 2 + 2).toFixed(1)}" y="${(-band).toFixed(1)}" width="${(w - 4).toFixed(1)}" height="2.2" fill="#d4b06a" opacity=".55"/>
    </g>`;
  }
  return `<g transform="translate(${C},${C}) scale(${scale})">
    <circle r="236" fill="none" stroke="#d4b06a" stroke-opacity=".28" stroke-width="2"/>
    ${spines}
    <circle r="112" fill="url(#floor)"/>
    <circle r="104" fill="none" stroke="#d4b06a" stroke-opacity=".5" stroke-width="2.5"/>
    <circle r="98" fill="url(#halo)"/>
    <circle r="60" fill="url(#glow)"/>
    <path d="${spark(74)}" fill="url(#light)"/>
  </g>`;
}

const defs = `<defs>
  <radialGradient id="bg" cx="50%" cy="50%" r="62%">
    <stop offset="0" stop-color="#3a1a26"/><stop offset=".55" stop-color="#1c0e16"/><stop offset="1" stop-color="#0c070b"/>
  </radialGradient>
  <radialGradient id="floor" r="50%"><stop offset="0" stop-color="#4a1f2e"/><stop offset="1" stop-color="#26111a"/></radialGradient>
  <radialGradient id="halo" r="50%">
    <stop offset="0" stop-color="#e9c8ff" stop-opacity=".75"/><stop offset=".45" stop-color="#a97ad8" stop-opacity=".28"/><stop offset="1" stop-color="#a97ad8" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="light" x1="0" y1="-1" x2="0" y2="1" gradientUnits="objectBoundingBox">
    <stop offset="0" stop-color="#fffaf0"/><stop offset=".5" stop-color="#f0d79c"/><stop offset="1" stop-color="#d4b06a"/>
  </linearGradient>
  <linearGradient id="spineShade" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#000" stop-opacity=".72"/><stop offset=".6" stop-color="#000" stop-opacity=".2"/><stop offset="1" stop-color="#ffe6c0" stop-opacity=".18"/>
  </linearGradient>
  <radialGradient id="glow" r="50%"><stop offset="0" stop-color="#fff1d0" stop-opacity=".55"/><stop offset="1" stop-color="#fff1d0" stop-opacity="0"/></radialGradient>
</defs>`;

const icon = (scale) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${defs}
  <rect width="512" height="512" fill="url(#bg)"/>${(seed = 11, art(scale))}</svg>`;

// 작은 표식(제목 옆): 같은 구성을 단순하게 — 책등 고리 + 빛
function mark() {
  const N = 20; let s = "";
  for (let i = 0; i < N; i++) {
    if (i === 5 || i === 14) continue;
    const a = (i / N) * 360, len = i % 3 === 0 ? 8 : i % 3 === 1 ? 6.5 : 7.3;
    s += `<rect x="-1.2" y="${-(13 + len)}" width="2.4" height="${len}" rx=".4" transform="rotate(${a})"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-24 -24 48 48"><g fill="#d4b06a" opacity=".75">${s}</g>
  <circle r="11" fill="none" stroke="#d4b06a" stroke-opacity=".6" stroke-width="1"/><path d="${spark(9)}" fill="#f0d79c"/></svg>`;
}

const svg512 = icon(1), svgMask = icon(0.8);
writeFileSync(new URL("icon.svg", OUT), svg512);
writeFileSync(new URL("mark.svg", OUT), mark());

const browser = await launchBrowser(chromium, { args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 512, height: 512 } });
for (const [svg, size, name] of [[svg512, 512, "icon-512.png"], [svg512, 192, "icon-192.png"], [svgMask, 512, "icon-maskable-512.png"]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0">${svg.replace('width="512" height="512"', `width="${size}" height="${size}"`)}</body></html>`);
  await page.screenshot({ path: new URL(name, OUT).pathname, omitBackground: false });
}
await browser.close();
console.log("icons written");
