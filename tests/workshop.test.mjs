/* 작업장(2026-12-25)에서 만든 모습들: 사서 머리·장신구·옷이 모델에 있는지, 꼬리머리 흔들림, 새 적 */
import { p, ok, goStage, finish } from "./lib/stage-page.mjs";
await goStage();
const r = await p.evaluate(async () => { const o = {}, C = await import("/js/stage/characters.js"), L = await import("/js/stage/looks.js"); await C.loadCharacters();
  const vis = F => { const rig = F.obj.getObjectByName("Rig"); return rig.children.filter(c => !c.isBone && c.visible && !/:outline$/.test(c.name)).map(c => c.name); };
  const mk = (id, more) => C.makeFigure(Object.assign(L.lookOf({ side: "ally", libId: id }, null, null), more || {}));
  /* 사서 27명: 부품이 다 있고 서로 다름 */
  o.miss = []; const seen = new Set(); for (let i = 4; i < 31; i++) { const id = "lib" + i, st = L.libStyle(id); seen.add(JSON.stringify(st)); if (i > 15) continue; const F = mk(id), v = vis(F); for (const n of [st.hair, ...(st.acc ? ["Acc_" + st.acc] : [])]) if (!v.includes(n)) o.miss.push(id + ":" + n); F.dispose(); } o.kinds = seen.size;
  /* 게임이 부르는 옷·모자가 전부 모델에 있음 */
  const F0 = mk("kyu"), names = new Set(F0.obj.getObjectByName("Rig").children.map(c => c.name)), looks = [...Game.data.KEY_PAGES.map(k => k.look || {}), ...["Surveyor Hard", "Detective Deer", "Harlequin Jester", "Mason Hard", "Apothecary Goggle", "Courier Post"].map(s => { const [outfit, hat] = s.split(" "); return { outfit, hat }; })];
  o.noPart = looks.flatMap(k => [k.outfit && "Outfit_" + k.outfit, k.hat && "Hat_" + k.hat]).filter(n => n && !names.has(n)); o.hatHair = [...names].filter(n => /^Hair_/.test(n) && !/_hat$/.test(n) && !names.has(n + "_hat"));
  /* 헤드폰은 모자를 쓰면 뺀다 */
  o.phones = [L.lookOf({ side: "ally", libId: "lib9" }, null, null).acc, L.lookOf({ side: "ally", libId: "lib9" }, null, { look: { hat: "Cap" } }).acc];
  /* 흔들림: 옆으로 확 움직이면 꼬리가 따라오고, 서면 잦아든다. 긴 멈춤·순간 이동에도 한도 안 */
  const F = mk("lib6"); F.act("Idle"); for (let i = 0; i < 30; i++) F.update(1 / 60); o.rest = F.sway.swing();
  let peak = 0; for (let i = 0; i < 15; i++) { F.obj.position.x += 0.09; F.update(1 / 60); peak = Math.max(peak, F.sway.swing()); } o.peak = peak; for (let i = 0; i < 180; i++) F.update(1 / 60); o.after = F.sway.swing();
  F.obj.position.x += 40; F.update(3); F.update(0); for (let i = 0; i < 5; i++) F.update(0.5); o.jump = F.sway.swing(); o.none = !F0.sway;
  o.lash = ['kyu', 'lib2', 'lib3', 'lib5', 'lib6'].map(id => vis(mk(id)).includes('Face_Lash'));
  /* 표정: 맞으면 찡그림, 환호하면 웃음, 가만히 있으면 가끔 깜빡이고 다시 뜸. 한 번에 하나만 */
  const face = () => F0.obj.getObjectByName("Rig").children.filter(c => /^Face_/.test(c.name) && c.visible).filter(n => n.name !== 'Face_Lash').map(c => c.name).join(), run = (n, t) => { F0.act(n); const s = new Set(); for (let i = 0; i < t * 60; i++) { F0.update(1 / 60); s.add(face()); } return [...s].sort(); };
  for (let i = 0; i < 4; i++) F0.update(1 / 60);
  o.idle = run("Idle", 14); o.hurt = run("Hit_A", 0.3); o.happy = run("Cheer", 0.3);
  F0.obj.updateMatrixWorld(true); F.dispose(); F0.dispose(); return o; });
ok(!r.miss.length && r.kinds === 27, "넷째 사서부터: 머리·장신구가 모델에 있고 27명까지 서로 다름", r);
ok(!r.noPart.length && !r.hatHair.length, "장서복이 부르는 옷·모자, 모자용 눌린 머리가 다 있음", r);
ok(r.phones[0] === "Phones" && r.phones[1] === null, "헤드폰은 모자와 같이 쓰지 않음", r.phones);
ok(r.none && r.peak > r.rest + 0.12 && r.after < 0.25 && r.jump <= 1.1 && Number.isFinite(r.jump), "꼬리머리: 움직이면 끌리고 서면 잦아듦, 튀지 않음", r);
ok(r.idle.join("|") === "|Face_Blink" && r.hurt.join() === "Face_Hurt" && r.happy.join() === "Face_Happy", "표정: 깜빡임·찡그림·웃음", { idle: r.idle, hurt: r.hurt, happy: r.happy });
ok(r.lash.join() === 'false,true,false,false,true', '속눈썹은 여자 사서만(첫 번째·세 번째는 남자)', r.lash);
await finish();
