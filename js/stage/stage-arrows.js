/* 무대 — 대상 화살표(stage.js 가 부름) */
import * as THREE from "three";

export function installArrows(hub) {
  Object.assign(hub, { setArrows, buildArrows });
  /* ---------- 대상 화살표(2026-11-23 큐 양: 캐릭터를 가리지 않게 캐릭터 뒤로) ----------
     UI 가 화면 좌표의 2차 곡선(a·c·b)과 모양을 주면, 같은 화면 자리에 얇은 띠로 그린다. 깊이 검사 없이 배경·바닥 다음,
     캐릭터(renderOrder 2) 앞에 그려서 캐릭터가 선을 덮는다. 선은 불투명(투명 패스는 캐릭터 뒤에 그려져 앞에 나옴) — 흐린 선은 바닥색 쪽으로 섞어 낸다.
     setArrows([{a:{x,y}, c:{x,y}, b:{x,y}, color:"#rrggbb", width:px, dash:[칠함,빔]|null, alpha:0~1}]) — 매 프레임 불러도 된다 */
  let arrowSpec = [];
  const arrowRoot = new THREE.Object3D(); arrowRoot.name = "arrows"; hub.scene.add(arrowRoot);
  const arrowMeshes = [], arrowBg = new THREE.Color(0x1c130e), av = new THREE.Vector3(), aDir = new THREE.Vector3();
  function setArrows(list) { arrowSpec = Array.isArray(list) ? list : []; }
  function screenToWorld(x, y, r, out) {   /* 화면 점 → 카메라 앞 1.0 거리의 점(깊이 검사를 안 하니 거리는 상관없음) */
    av.set((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height) * 2 + 1, 0.5).unproject(hub.cam);
    aDir.copy(av).sub(hub.cam.position).normalize(); return out.copy(hub.cam.position).addScaledVector(aDir, 1.0);
  }
  let arrowKey = "";
  function buildArrows() {
    if (!arrowSpec.length && !arrowKey) return;
    /* 화살표도 카메라도 그대로면 다시 만들지 않는다(전투 배치 중엔 거의 늘 그대로) */
    const r = hub.canvas.getBoundingClientRect(), key = arrowSpec.length ? JSON.stringify([arrowSpec, r.left, r.top, r.width, r.height, hub.cam.matrixWorld.elements, hub.cam.projectionMatrix.elements]) : "";
    if (key === arrowKey) return; arrowKey = key; let used = 0;
    if (r.width && r.height) for (const A of arrowSpec) {
      const pts = [], q = t => { const u = 1 - t; return { x: u * u * A.a.x + 2 * u * t * A.c.x + t * t * A.b.x, y: u * u * A.a.y + 2 * u * t * A.c.y + t * t * A.b.y }; };
      const approx = Math.hypot(A.c.x - A.a.x, A.c.y - A.a.y) + Math.hypot(A.b.x - A.c.x, A.b.y - A.c.y), n = Math.max(12, Math.min(160, Math.ceil(approx / 3)));
      for (let i = 0; i <= n; i++) pts.push(q(i / n));
      const w = (A.width || 2) / 2, dash = A.dash, period = dash ? dash[0] + dash[1] : 0, pos = [], tmp = new THREE.Vector3();
      let len = 0;
      for (let i = 0; i < n; i++) {
        const p0 = pts[i], p1 = pts[i + 1], sl = Math.hypot(p1.x - p0.x, p1.y - p0.y) || 1e-6, mid = len + sl / 2; len += sl;
        if (dash && (mid % period) > dash[0]) continue;
        const nx = -(p1.y - p0.y) / sl * w, ny = (p1.x - p0.x) / sl * w;
        const v = [[p0.x + nx, p0.y + ny], [p0.x - nx, p0.y - ny], [p1.x + nx, p1.y + ny], [p1.x - nx, p1.y - ny]].map(([x, y]) => screenToWorld(x, y, r, tmp).toArray());
        pos.push(...v[0], ...v[1], ...v[2], ...v[1], ...v[3], ...v[2]);
      }
      if (!pos.length) continue;
      let m = arrowMeshes[used];
      if (!m) { m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ depthTest: false, depthWrite: false, side: THREE.DoubleSide, fog: false }));
        m.renderOrder = 1; m.frustumCulled = false; arrowMeshes.push(m); arrowRoot.add(m); }
      m.geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      m.material.color.set(A.color || "#ffffff").lerp(arrowBg, 1 - (A.alpha == null ? 1 : A.alpha)); m.visible = true; used++;
    }
    for (let i = used; i < arrowMeshes.length; i++) arrowMeshes[i].visible = false;
    hub.debug.arrows = used;
  }
  /* 캐릭터는 화살표 다음에 그린다(불투명 메시만, 투명한 그림자·고리는 원래대로) */
  /* 캐릭터는 뒤 무대보다 나중에 그리고, 열쇠 빛 그림자를 드리운다(발밑 그림자 원반·투명한 것은 제외) */
  const inFront = obj => obj.traverse(n => { if (n.isMesh && !(n.material && n.material.transparent) && !n.renderOrder) n.renderOrder = 2; if (n.isMesh && !(n.material && (n.material.transparent || n.material.isMeshBasicMaterial))) n.castShadow = true; }); hub.inFront = inFront;
}
