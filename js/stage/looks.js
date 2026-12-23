import { isMonster } from "./monsters.js";
/* 유닛 → 겉모습(어떤 모델, 무슨 색, 무슨 장신구, 크기). 규칙과 무관한 그림 데이터. */
/* 손님 palette 8종 (옛 UI GUEST_PALETTES 값 그대로) */
export const PALETTES = {
  amber:  { cloth:"#2a2214", deep:"#0e0b08", accent:"#c4a35a", light:"#e6d3a3", metal:"#8f6b2a", glow:"#fff0c0" },
  steel:  { cloth:"#1a2230", deep:"#0a0c12", accent:"#8aa0b8", light:"#d5e2ee", metal:"#6a7a8a", glow:"#cfe3ff" },
  violet: { cloth:"#241830", deep:"#0c0812", accent:"#a888c4", light:"#e6d3f0", metal:"#6a4a8a", glow:"#e0c4ff" },
  rust:   { cloth:"#2a1810", deep:"#100806", accent:"#c47048", light:"#e8b898", metal:"#8a4a28", glow:"#ffc8a0" },
  verdant:{ cloth:"#14241c", deep:"#08100c", accent:"#6ebd96", light:"#c8ead8", metal:"#3a6a50", glow:"#d5ffe8" },
  bone:   { cloth:"#2a2824", deep:"#12110f", accent:"#d8c8a8", light:"#f3e6c0", metal:"#8a8070", glow:"#fff6e0" },
  crimson:{ cloth:"#2a1216", deep:"#12080a", accent:"#c45c4a", light:"#f0b0a4", metal:"#8a3028", glow:"#ffc0b0" },
  teal:   { cloth:"#102028", deep:"#070c10", accent:"#5aa0a8", light:"#b8e0e4", metal:"#2a6068", glow:"#c8f0f4" },
};
export const ARCH_MODEL = { knight:"Knight", fixer:"Rogue", scholar:"Mage", mage:"Mage", beast:"Barbarian", puppet:"Rogue_Hooded" };
/* 따르는 적은 몸(body: human/machine/puppet, 코어 enemyBody)으로 모델을 골라 우두머리와 다르게 보이게 */
export const BODY_MODEL = { human:"Rogue", machine:"Knight", automaton:"Knight", puppet:"Rogue_Hooded" };
export const LIB_PALETTE = { kyu:"teal", lib2:"steel", lib3:"bone" };
/* 4번째 사서부터(2026-12-10 큐 양: 장서복 15개마다 한 명): 새 머리 모델 없이 있는 머리 모양 3종 × 머리색 × 옷 색 조합으로 서로 다르게.
   libN → 머리 모양 HAIR_SHAPES[(N-4)%3], 머리색 HAIR_TINTS[(N-4)%len], 옷 색 EXTRA_PALETTES[(N-4)%len] */
const HAIR_SHAPES = ["kyu", "lib2", "lib3"];
const HAIR_TINTS = ["#6b3a2a", "#d9b46a", "#3a3248", "#a8473a", "#5a6a4a", "#c9c2d6", "#2a4a6a", "#8a5a8a"];
const EXTRA_PALETTES = ["violet", "rust", "verdant", "amber", "crimson", "violet", "rust", "verdant"];
export function libStyle(id) {
  if (LIB_PALETTE[id]) return { palette: LIB_PALETTE[id], hair: "Hair_" + id, hairColor: null };
  const n = Math.max(0, (parseInt(String(id).replace(/^lib/, ""), 10) || 4) - 4);
  return { palette: EXTRA_PALETTES[n % EXTRA_PALETTES.length], hair: "Hair_" + HAIR_SHAPES[n % 3], hairColor: HAIR_TINTS[n % HAIR_TINTS.length] };
}
/* 손님 모델마다 보일 손 무기(나머지 무기 메시는 숨김) */
export const WEAPONS = {
  Knight: ["1H_Sword"], Mage: ["1H_Wand"], Barbarian: ["2H_Axe"], Rogue: ["Knife"], Rogue_Hooded: ["Knife"],
};
export const MAGIC_MODELS = new Set(["Mage"]);          /* 손님: 공격 동작을 마법(Spellcast_Shoot)으로 */

/* ---- 사서 = 자작 꼬마(assets/models/characters/Chibi.glb, 2026-12-03) ----
   장서복이 옷·손 물건을 정한다(사서별 무기 없음). 옛 look.top(KayKit 상의 이름) → 꼬마 옷 */
/* look.outfit(그 장서복 전용 옷, Chibi.glb 의 Outfit_<이름>)·look.hat(Hat_<이름>, null 이면 안 씀)이 있으면 top·show 보다 먼저 */
export const TOP_OUTFIT = { Mage: "Robe", Knight: "Armor", Rogue: "Light", Barbarian: "Coat" };
/* 손 물건 → 공격 동작 종류(magic 이면 사서 관통 = Spellcast_Shoot, moves.js LIB_CLIP) · 빌려 올 KayKit 메시(없으면 코드 소품 props.js) */
export const HAND_ATTACK = { book: "magic", wand: "magic", orb: "magic", staff: "magic", sword: "slash", knife: "pierce", axe: "slash", lantern: "blunt" };
export const HAND_MODEL = { book: "Spellbook_open", wand: "1H_Wand", staff: "2H_Staff", sword: "1H_Sword", knife: "Knife", axe: "1H_Axe" };
/* 옛 look.show 의 KayKit 모자·망토 이름 → 꼬마 모자/망토 */
const HAT_OF = { Mage_Hat: "Wizard", Knight_Helmet: "Helmet", Barbarian_Hat: "Helmet" };

/* 복장 뼈 이름(장서복 look.props[].bone) → 모델 뼈. back 은 가슴 뼈에 붙이고 뒤로 민다 */
export const OUTFIT_BONES = { head: "head", back: "chest", "hand.l": "handslot.l", "hand.r": "handslot.r" };

/* 사서의 장착 장서복(코어 Game.libs.keyOf). 코어가 없거나 오류면 null */
function keyPageOf(libId) {
  try { const L = typeof window !== "undefined" && window.Game && window.Game.libs; return (L && L.keyOf && L.keyOf(libId)) || null; } catch (e) { return null; }
}

/* lookOf(unit, guest, keyPage?) → 겉모습
   사서: {chibi, libId, librarian, palette, hair, outfit, hat, cape, cloth, cloth2, hand, magic, props, aura?, scale}
   손님: {model, palette, accessory|null, scale, librarian:false, monster?} */
export function lookOf(unit, guest, keyPage) {
  if (unit.side === "ally") {
    const id = unit.libId || "kyu";
    const kp = keyPage === undefined ? keyPageOf(id) : keyPage, L = (kp && kp.look && typeof kp.look === "object") ? kp.look : {};
    const show = [].concat(L.show || []), hand = HAND_ATTACK[L.hand] ? L.hand : "book";
    if (L.top && !TOP_OUTFIT[L.top]) console.warn("[stage] 모르는 상의:", L.top);
    const st = libStyle(id);
    const look = { chibi: true, libId: id, librarian: true, palette: PALETTES[st.palette] || PALETTES.teal, accessory: null, scale: 1.0,
      hair: st.hair, hairColor: st.hairColor, outfit: L.outfit || TOP_OUTFIT[L.top] || "Novice", hat: L.hat !== undefined ? L.hat : (show.map(n => HAT_OF[n]).find(Boolean) || null), cape: show.some(n => /_Cape$/.test(n)),
      cloth: L.cloth || null, cloth2: L.body || null, hand, magic: HAND_ATTACK[hand] === "magic",
      props: [].concat(L.props || []).filter(q => q && q.name) };
    if (kp && kp.rarity === "L") look.aura = "gold";   /* 전설 장서복: 금빛 오라(stage.js attachAura) */
    return look;
  }
  const g = unit.skin || guest || {};   /* skin: 여러 손님의 적이 섞인 복습 접대에서 그 적의 원래 겉모습 */
  const lead = ARCH_MODEL[g.archetype] || "Rogue_Hooded";
  let model = unit.leader ? lead : (BODY_MODEL[unit.body] || "Rogue");
  if (!unit.leader && model === lead) model = lead === "Barbarian" ? "Rogue" : "Barbarian";
  const look = { model, palette: PALETTES[g.palette] || PALETTES.crimson,
    accessory: g.accessory || null, scale: unit.leader ? 1.1 : 0.9, librarian: false };
  /* 적 모델 다양화: 적 데이터에 model 이 있으면 그 몬스터(js/stage/monsters.js). model 은 받지 못했을 때 대신할 사람 모델 */
  if (unit.model != null) { if (isMonster(unit.model)) look.monster = unit.model; else warnOnce(unit.model); }
  return look;
}
const warned = new Set();
function warnOnce(id) { if (warned.has(id)) return; warned.add(id); console.warn("[stage] 모르는 적 모델:", id); }
