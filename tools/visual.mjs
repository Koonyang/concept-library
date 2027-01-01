/* 화면 비교 자동 검사: 주요 화면을 기준 사진(tests/visual/)과 비교해 달라진 화면만 알려 준다.
     npm run visual                  비교. 달라진 화면이 있으면 shots/visual/diff.png(전 | 지금, 달라진 칸 표시)와 종료 코드 1
     npm run visual -- floors deck   그 화면만
     npm run visual -- --reuse        다시 찍지 않고 방금 사진으로 비교만
     npm run visual -- --update [화면…]   지금 모습을 새 기준으로(일부러 바꾼 화면을 눈으로 본 뒤)
   한 화면을 두 겹으로 잰다: ① UI 만(무대를 숨긴 화면, 글자·자리·색까지 엄격히) ② 무대째(숨쉬기·불꽃이 움직이므로 크게 뭉개서 밝기·색만).
   무작위·날짜를 고정해 찍으므로(shot.mjs 의 VISUAL=1) 코드를 안 바꾸면 늘 같다. 찍는 순간이 흔들리는 장면(합 연출 도중)은 넣지 않는다. */
import { spawn } from "child_process"; import { existsSync, mkdirSync, rmSync, copyFileSync } from "fs"; import { join } from "path"; import sharp from "sharp";
import { LIB_ROOT } from "../tests/lib/browser.mjs";
export const SCENES = ["home", "floors", "guests", "library", "books", "deck", "libs", "gifts", "imprint-lib", "concepts", "moon", "nav", "transfer", "battle", "assign", "einfo", "gimmick", "gm-note", "imprint", "imprint-on", "review", "review-battle", "review-result", "star-gain", "star-short", "star-full"];
const args = process.argv.slice(2), UPDATE = args.includes("--update"), only = args.filter(a => !a.startsWith("--")), list = only.length ? only : SCENES;
const BASE = join(LIB_ROOT, "tests/visual"), OUT = join(LIB_ROOT, "shots/visual"), W = 844, H = 390, JOBS = +(process.env.JOBS || 3);
mkdirSync(BASE, { recursive: true }); mkdirSync(OUT, { recursive: true });
const REUSE = args.includes("--reuse");   /* 방금 찍은 사진으로 다시 비교만 */
const shoot = scenes => new Promise(res => { let out = ""; const c = spawn(process.execPath, [join(LIB_ROOT, "tools/shot.mjs"), ...scenes, "--out", "shots/visual"], { env: { ...process.env, VISUAL: "1" } }); c.stdout.on("data", d => out += d); c.stderr.on("data", d => out += d); c.on("close", code => res(code ? out.split("오류:")[1] || out.slice(-600) : "")); });
const raw = (f, w, h, blur) => { let s = sharp(f).removeAlpha().resize(w, h, { kernel: "cubic", fit: "fill" }); if (blur) s = s.blur(blur); return s.raw().toBuffer(); };
/* 두 그림에서 다른 칸 목록. cell 칸 크기(원래 픽셀), lim 한 점이 다르다고 볼 색 차, share 칸에서 다른 점의 비율 */
export async function diffCells(a, b, { w, h, blur, cell, lim, share, slip = 0 }) {
  const [A, B] = await Promise.all([raw(a, w, h, blur), raw(b, w, h, blur)]), sc = W / w, cs = Math.max(1, Math.round(cell / sc)), out = [];
  /* slip: 그만큼(px) 밀린 것은 같다고 본다 — 주사위는 캐릭터 숨쉬기를 따라 1~2px 움직인다 */
  const far = (P, Q, i, j) => { const k = (j * w + i) * 3; for (let r = 0; r <= slip; r++) for (let y = Math.max(0, j - r); y <= Math.min(h - 1, j + r); y++) for (let x = Math.max(0, i - r); x <= Math.min(w - 1, i + r); x++) { if (Math.max(Math.abs(x - i), Math.abs(y - j)) !== r) continue; const q = (y * w + x) * 3; if (Math.max(Math.abs(P[k] - Q[q]), Math.abs(P[k + 1] - Q[q + 1]), Math.abs(P[k + 2] - Q[q + 2])) <= lim) return false; } return true; };
  for (let y = 0; y < h; y += cs) for (let x = 0; x < w; x += cs) { let n = 0, all = 0; for (let j = y; j < Math.min(h, y + cs); j++) for (let i = x; i < Math.min(w, x + cs); i++) { all++; if (far(A, B, i, j) || far(B, A, i, j)) n++; } if (n / all > share) out.push([x * sc, y * sc]); }
  return out; }
const UI = { w: W, h: H, blur: 0.8, cell: 13, lim: 26, share: 0.05, slip: 3 }, STAGE = { w: 106, h: 49, blur: 1.6, cell: 48, lim: 30, share: 0.3 }, STAGE_MIN = 8;   /* 무대는 여러 칸(전체 162칸)이 함께 달라져야 — 걸어 다니는 사서·불꽃은 봐준다 */
const chunks = Array.from({ length: Math.min(JOBS, list.length) }, (_, k) => list.filter((_, i) => i % Math.min(JOBS, list.length) === k));
if (!REUSE) for (const s of list) for (const k of ["", "-ui"]) rmSync(join(OUT, `${s}${k}-${W}x${H}.png`), { force: true });
const errs = (REUSE ? [] : await Promise.all(chunks.map(shoot))).filter(Boolean); if (errs.length) console.log("찍기 오류:\n" + errs.join("\n"));
const changed = [], missing = []; let fresh = 0;
for (const s of list) { const now = join(OUT, `${s}-${W}x${H}.png`), nowUi = join(OUT, `${s}-ui-${W}x${H}.png`), b = join(BASE, s + ".webp"), bUi = join(BASE, s + "-ui.png");
  if (!existsSync(now) || !existsSync(nowUi)) { missing.push(s); continue; }
  if (UPDATE || !existsSync(b) || !existsSync(bUi)) { await sharp(now).resize(422, 195).webp({ quality: 82 }).toFile(b); await sharp(nowUi).png({ palette: true, quality: 95, effort: 8 }).toFile(bUi); fresh++; continue; }
  const u = await diffCells(bUi, nowUi, UI), tt = await diffCells(b, now, STAGE), t = tt.length >= STAGE_MIN ? tt : []; if (u.length || t.length) changed.push({ s, u, t, now, nowUi, b, bUi }); }
if (changed.length) { const rows = []; let y = 0;
  for (const c of changed) { const ui = c.u.length > 0, cells = ui ? c.u : c.t, z = ui ? UI.cell : STAGE.cell; const svg = Buffer.from(`<svg width="${W}" height="${H}">${cells.map(([x, y]) => `<rect x="${x}" y="${y}" width="${z}" height="${z}" fill="#ff2d55" fill-opacity=".28"/>`).join("")}<text x="8" y="${H - 8}" font-size="16" fill="#fff">${c.s} ${ui ? "UI" : "stage"}</text></svg>`);
    rows.push({ input: await sharp(ui ? c.bUi : c.b).resize(W, H).png().toBuffer(), left: 0, top: y }, { input: await sharp(ui ? c.nowUi : c.now).composite([{ input: svg }]).png().toBuffer(), left: W + 4, top: y }); y += H + 4; }
  await sharp({ create: { width: W * 2 + 4, height: y, channels: 3, background: "#000" } }).composite(rows).png().toFile(join(OUT, "diff.png")); }
console.log(`화면 ${list.length}개 · 달라짐 ${changed.length}${fresh ? ` · 새 기준 ${fresh}` : ""}${missing.length ? ` · 못 찍음 ${missing.join(" ")}` : ""}`);
for (const c of changed) console.log(`  ${c.s}: UI ${c.u.length}칸 · 무대 ${c.t.length}칸`); if (changed.length) console.log("  shots/visual/diff.png (왼쪽 기준 · 오른쪽 지금)");
process.exit(changed.length || missing.length || errs.length ? 1 : 0);
