// Feel No Pain: the cast at every age, extra people for each set, and the props this story needs
// (blood spot card, oven, smoke alarms and ladder, smell jars, X-ray lightbox, card machine, Christmas lights).
import { W3, THREE, CAST, place, worldOf, toScreen } from '../common.js';
import * as PR from '../props.js';
import { BR, KI, LV, CL, SN, FI, SH, DR, LB } from './world.js';
const { mat, box, cyl, sph, tex, at, shadowy } = W3;
const basic = (col, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), toneMapped: k <= 1 });

// ---------------------------------------------------------------- ages (root scale of YOU; 1.0 is about ten years old)
export const AGE = { baby: 0.42, toddler: 0.62, three: 0.68, seven: 0.86, ten: 0.98, teen: 1.18 };
const SUIT = '#E98A7A';                       // YOU's sleepsuit: the same red family as the hoodie
export const mk = {
  baby: (o = {}) => W3.makePerson({ col: SUIT, kind: 'jumper', legCol: SUIT, shoeCol: shade(SUIT, -0.06), iris: '#6b4a2b', seed: 3, s: AGE.baby, ...o }),
  otherBaby: (o = {}) => W3.makePerson({ col: '#8FB3D9', kind: 'jumper', legCol: '#8FB3D9', shoeCol: '#7fa3c9', iris: '#4f8a4a', seed: 31, s: AGE.baby, ...o }),
  dad: (o = {}) => W3.makePerson({ col: '#4E7A6A', kind: 'jumper', acc: ['beard', 'glasses'], legCol: '#2f3440', shoeCol: '#4a3a30', iris: '#4f6a8a', seed: 13, s: 1.24, ...o }),
  midwife: (o = {}) => W3.makePerson({ col: '#2E4A7A', kind: 'coat', acc: ['ponytail'], tieCol: '#5E9CCB', legCol: '#1f2a44', shoeCol: '#2a2a30', iris: '#5a7a9a', seed: 17, s: 1.16, ...o }),
  nurse: (o = {}) => W3.makePerson({ col: '#5E9CCB', kind: 'jumper', acc: ['ponytail'], tieCol: '#f2f2ef', legCol: '#2E4A7A', shoeCol: '#f2f2ef', iris: '#6b4a2b', seed: 19, s: 1.14, ...o }),
  otherMum: (o = {}) => W3.makePerson({ col: '#7a5aa8', kind: 'coat', acc: [], legCol: '#2f3440', iris: '#4f8a4a', seed: 29, s: 1.14, ...o }),
  consultant: (o = {}) => CAST.adult(2, { kind: 'labcoat', col: '#f2f2ef', seed: 71, s: 1.2, acc: ['glasses'], iris: '#3a5a7a', ...o }),
};

// ---------------------------------------------------------------- add people and props to a set; reset hides them and puts scales back
export function augment(set, people = {}, props = []) {
  for (const [k, P] of Object.entries(people)) { set[k] = P; set.scene.add(P.root); }
  set.people = { ...(set.people || {}), ...people };
  for (const P of Object.values(set.people)) P.baseScale = P.root.scale.x;
  const base = set.reset;
  set.extras = props;
  set.reset = () => {
    base();
    for (const P of Object.values(set.people)) {
      P.root.visible = false; P.root.scale.setScalar(P.baseScale); P.root.rotation.set(0, 0, 0);
      shoeReset(P); P.body.rotation.set(0, 0, 0);
    }
    for (const o of set.extras) o.visible = false;
  };
  return set;
}
// put a person on screen at an age (scale) with a state
export function pose(P, s, st) { P.root.visible = true; P.root.scale.setScalar(s); P.set(st); return P; }
// a rolled ankle: the foot tips onto its outer edge (k 0..1). side 0 = left, 1 = right
export function ankle(P, k, side = 1) {
  const L = P.legs[side], sg = side ? 1 : -1;
  L.knee.rotation.z += sg * 0.32 * k;
  L.shoe.rotation.set(0, 0, -sg * 1.57 * k);
  L.shoe.position.set(-sg * 0.05 * k, -0.17 + 0.035 * k, 0.035);
}
export const shoeReset = (P) => { for (const L of P.legs) { L.shoe.rotation.set(0, 0, 0); L.shoe.position.set(0, -0.17, 0.035); } };

export const LAP_HOLD = { l: [0.5, -0.6, -0.65], r: [0.5, -0.6, -0.65] };       // hands low, either side of a baby on the lap
// a camera straight in front of someone's face (their facing ry), d metres away, a little above
export function faceCam(P, ry, d = 0.6, up = 0.06, side = 0) {
  P.root.updateMatrixWorld(true); const h = worldOf(P.headG);
  const fx = Math.sin(ry), fz = Math.cos(ry), sx = Math.cos(ry), sz = -Math.sin(ry);
  return { p: [h.x + fx * d + sx * side, h.y + up, h.z + fz * d + sz * side], l: [h.x, h.y - 0.01, h.z] };
}
// a baby on a seated grown-up's lap, facing the same way, leaning back against them, legs out in front
export function lapBaby(mum, baby, seat, ry, S, o = {}) {
  pose(mum, mum.baseScale, { pos: seat, ry, seated: true, T: S.T, pose: o.mumPose || LAP_HOLD, face: o.mumFace || 'tender', headPitch: o.mumPitch ?? 0.3, look: { x: 0, y: 0.5 }, ...(o.mum || {}) });
  mum.root.updateMatrixWorld(true);
  const s = o.s || AGE.baby * 1.08, p = worldOf(mum.hips, [0, 0.1 / mum.baseScale, 0.42 / mum.baseScale]);
  pose(baby, s, { pos: [p.x, p.y - 0.33 * s, p.z], ry, inBed: true, recline: o.recline ?? 0.32, T: S.T, pose: o.babyPose || 'relax', face: o.babyFace || 'neutral',
    look: o.babyLook || { x: 0, y: 0 }, headPitch: o.babyPitch ?? 0.35, headYaw: o.babyYaw ?? 0, ...(o.baby || {}) });
  for (const L of baby.legs) L.shoe.visible = true;
  baby.root.updateMatrixWorld(true);
  return baby;
}

// ---------------------------------------------------------------- the blood spot card: four printed circles that fill red one by one
export function spotCard() {
  const L = PR.liveTex(512, 300);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.088), mat('#ffffff', 0.75, { map: L.tex, side: THREE.DoubleSide }));
  const g = new THREE.Group(); g.add(m);
  g.setFill = (k) => L.draw('spot' + (Math.round(k * 40) / 40), (x, w, h) => {
    x.fillStyle = '#fbf8f1'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#e9e1cf'; x.fillRect(0, 0, w, 70);
    x.fillStyle = '#2A1D14'; x.font = '800 34px Montserrat'; x.fillText('NEWBORN BLOOD SPOT', 22, 48);
    for (let i = 0; i < 4; i++) {
      const cx = 72 + i * 122, cy = 180, r = 44, f = clamp(k * 4 - i);
      x.strokeStyle = '#2A1D14'; x.lineWidth = 4; x.setLineDash([8, 6]); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.stroke(); x.setLineDash([]);
      if (f > 0) { x.fillStyle = '#9a1f24'; x.globalAlpha = 0.85; x.beginPath(); x.arc(cx, cy, r * Math.sqrt(f), 0, TAU); x.fill(); x.globalAlpha = 1; }
    }
    x.fillStyle = '#6a5a4a'; x.font = '600 22px Inter'; x.fillText('DAY 5', 22, 282);
  });
  g.setFill(0);
  return g;
}

// ======================================================================= LIVING ROOM: the family at home (day 5 visit, the night of the smoke alarms)
export const LVX = {
  baby: mk.baby(), dad: mk.dad(), midwife: mk.midwife(),
  card: spotCard(),
  bag: (() => { const g = new THREE.Group(); g.add(at(shadowy(box(0.36, 0.22, 0.18, mat('#2E4A7A', 0.6), 0.04)), 0, 0.11, 0)); g.add(at(box(0.2, 0.02, 0.02, mat('#1f2a44', 0.5), 0.008), 0, 0.235, 0)); return g; })(),
  ceiling: new THREE.Mesh(new THREE.PlaneGeometry(6.0, 5.2), mat('#f3ede2', 0.95)),
  pouffe: (() => { const g = new THREE.Group(); g.add(at(shadowy(cyl(0.24, 0.26, 0.4, mat('#B0502E', 0.9), 28)), 0, 0.2, 0)); g.add(at(cyl(0.2, 0.2, 0.01, mat('#c9643c', 0.9), 28), 0, 0.405, 0)); return g; })(),
  alarms: [], ladder: new THREE.Group(), drill: new THREE.Group(),
};
LVX.ceiling.rotation.x = Math.PI / 2; LVX.ceiling.position.set(0, 2.6, -0.1);
for (const [x, z] of [[-0.9, -0.6], [0.6, -1.4], [1.6, 0.2]]) {          // three new alarms (plus the old one at -1.9, 0.6)
  const a = new THREE.Group(); a.position.set(x, 2.6, z);
  a.add(at(shadowy(cyl(0.085, 0.09, 0.04, mat('#f7f5f0', 0.5), 28)), 0, -0.02, 0));
  a.add(at(cyl(0.05, 0.05, 0.012, mat('#e2ddd2', 0.5), 24), 0, -0.045, 0));
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 8), basic('#ff2a1a', 5)); led.position.set(0.04, -0.045, 0.02); a.add(led); a.led = led;
  LVX.alarms.push(a);
}
{ const rail = mat('#b8bec6', 0.35, { metalness: 0.7 });
  for (const dx of [-0.2, 0.2]) { const r = cyl(0.018, 0.018, 1.9, rail, 8); r.position.set(dx, 0.92, 0); r.rotation.x = -0.18; LVX.ladder.add(r); }
  for (let k = 0; k < 6; k++) { const y = 0.2 + k * 0.3; const s = box(0.42, 0.03, 0.09, rail, 0.01); s.position.set(0, y, Math.sin(-0.18) * -(y - 0.92) + 0.0); LVX.ladder.add(s); }
  LVX.drill.add(at(box(0.05, 0.14, 0.18, mat('#4E9A62', 0.4), 0.02), 0, 0, 0)); const bit = cyl(0.006, 0.006, 0.08, mat('#c9ccd1', 0.2, { metalness: 0.9 }), 8); bit.rotation.x = Math.PI / 2; bit.position.set(0, 0.04, 0.12); LVX.drill.add(bit); }
for (const o of [LVX.card, LVX.bag, LVX.ceiling, LVX.ladder, LVX.drill, LVX.pouffe, ...LVX.alarms]) LV.scene.add(o);
augment(LV, { baby: LVX.baby, dad: LVX.dad, midwife: LVX.midwife }, [LVX.card, LVX.bag, LVX.ceiling, LVX.ladder, LVX.drill, LVX.pouffe, ...LVX.alarms]);

// ======================================================================= KITCHEN: the oven (front of the third cabinet), the hob above it
export const OVEN = new THREE.Group(); OVEN.position.set(-1.18, 0, -1.69); KI.scene.add(OVEN);
{ const steel = mat('#3a3e45', 0.35, { metalness: 0.6 });
  OVEN.add(at(box(0.62, 0.66, 0.03, steel, 0.02), 0, 0.42, 0));
  OVEN.add(at(box(0.62, 0.1, 0.035, mat('#2a2d33', 0.4), 0.01), 0, 0.81, 0.002));
  for (let i = 0; i < 4; i++) OVEN.add(at(cyl(0.018, 0.018, 0.02, mat('#d8d4cc', 0.4), 14).rotateX(Math.PI / 2), -0.2 + i * 0.13, 0.81, 0.028));
  const h = cyl(0.012, 0.012, 0.5, mat('#c9ccd1', 0.2, { metalness: 0.9 }), 10); h.rotation.z = Math.PI / 2; h.position.set(0, 0.68, 0.05); OVEN.add(h);
  for (const dx of [-0.22, 0.22]) OVEN.add(at(box(0.02, 0.02, 0.04, mat('#c9ccd1', 0.2, { metalness: 0.9 }), 0.005), dx, 0.68, 0.03));
  OVEN.glassM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#1a1512'), toneMapped: false });
  OVEN.glass = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.3), OVEN.glassM); OVEN.glass.position.set(0, 0.4, 0.016); OVEN.add(OVEN.glass);
  OVEN.light = new THREE.PointLight('#ff7a2a', 0, 1.6, 2); OVEN.light.position.set(0, 0.42, 0.25); OVEN.add(OVEN.light);
  for (let i = 0; i < 4; i++) KI.scene.add(at(cyl(0.075, 0.075, 0.008, mat('#24262b', 0.4), 24), -1.32 + (i % 2) * 0.28, 0.913, -2.1 + Math.floor(i / 2) * 0.24));
}
// k 0 (cold) .. 1 (hot): the oven window glows orange and lights the floor
export const ovenHeat = (k) => { const c = new THREE.Color('#1a1512').lerp(new THREE.Color('#ff7a2a'), clamp(k)).multiplyScalar(1 + 1.6 * clamp(k)); OVEN.glassM.color.copy(c); OVEN.light.intensity = 0.7 * clamp(k); };
export const KX = { toddler: KI.you };
{ const kr = KI.reset; KI.reset = () => { kr(); ovenHeat(0); for (const P of Object.values(KI.people)) { P.root.scale.setScalar(P.baseScale ?? (P.baseScale = P.root.scale.x)); shoeReset(P); } }; }

// ======================================================================= SURGERY (DR): nurse, mums and babies, the smell jars, the X-ray lightbox
export const DRX = {
  nurse: mk.nurse(), mum: CAST.mum(), dad: mk.dad(), baby: mk.baby(), other: mk.otherBaby(), otherMum: mk.otherMum(), kid: CAST.you(),
  jars: [], lightbox: new THREE.Group(), syringe: new THREE.Group(), letter: PR.envelope('CONSULTANT'),
};
{ const glass = new THREE.MeshStandardMaterial({ color: '#eaf4f8', transparent: true, opacity: 0.32, roughness: 0.05 });
  const fills = [
    (g) => g.add(at(cyl(0.05, 0.05, 0.07, mat('#4a2c1a', 0.9), 18), 0, 0.04, 0)),                                     // coffee
    (g) => g.add(at(sph(0.05, mat('#f08a24', 0.6), 18, 14), 0, 0.055, 0)),                                           // an orange
    (g) => { const t = box(0.08, 0.075, 0.012, mat('#2a1a12', 0.95), 0.01); t.position.y = 0.05; t.rotation.z = 0.2; g.add(t); },  // burnt toast
  ];
  fills.forEach((f, i) => { const g = new THREE.Group(); g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.13, 20), glass), 0, 0.065, 0)); g.add(at(cyl(0.066, 0.066, 0.02, mat(['#C9473A', '#E0A93A', '#4F86C6'][i], 0.5), 20), 0, 0.14, 0)); f(g); DRX.jars.push(g); DR.scene.add(g); });
  // the lightbox on the back wall, right of the eye chart
  const L = PR.liveTex(640, 800); DRX.xrayTex = L;
  DRX.lightbox.add(at(box(0.62, 0.76, 0.04, mat('#d9dde0', 0.4), 0.01), 0, 0, 0));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.7), new THREE.MeshBasicMaterial({ map: L.tex, color: new THREE.Color(1.5, 1.5, 1.6), toneMapped: false })); scr.position.z = 0.021; DRX.lightbox.add(scr);
  DRX.lightbox.position.set(-0.15, 1.55, -2.08); DR.scene.add(DRX.lightbox);
  DRX.setXray = (key, fn) => L.draw(key, (x, w, h) => { x.fillStyle = '#0d1620'; x.fillRect(0, 0, w, h); fn(x, w, h); });
  DRX.syringe.add(at(cyl(0.008, 0.008, 0.07, mat('#eef6ff', 0.2), 10), 0, 0, 0)); DRX.syringe.add(at(cyl(0.0015, 0.0015, 0.03, mat('#c9ccd1', 0.2, { metalness: 0.9 }), 6), 0, -0.05, 0));
  DRX.syringe.add(at(cyl(0.012, 0.012, 0.006, mat('#5E9CCB', 0.4), 10), 0, 0.037, 0));
  DR.scene.add(DRX.syringe, DRX.letter);
}
augment(DR, { nurse: DRX.nurse, mum2: DRX.mum, dad: DRX.dad, baby: DRX.baby, other: DRX.other, otherMum: DRX.otherMum, kid: DRX.kid }, [...DRX.jars, DRX.lightbox, DRX.syringe, DRX.letter]);

// ======================================================================= LAB: the blood spot cards in a rack, the gene test
export const LBX = { cards: new THREE.Group(), tray: new THREE.Group() };
{ for (let i = 0; i < 12; i++) { const c = spotCard(); c.setFill(1); c.position.set(-0.36 + (i % 6) * 0.15, 0, Math.floor(i / 6) * 0.11); c.rotation.x = -Math.PI / 2; LBX.cards.add(c); }
  LBX.cards.position.set(0, 0.79, 0.0); LBX.card = LBX.cards.children[8];
  LB.scene.add(LBX.cards); LBX.cards.position.set(1.9 - 0.1, 0.8, 0.05); }
augment(LB, {}, [LBX.cards]);

// ======================================================================= BEDROOM: the night checks (Mum and Dad with the torch)
export const BRX = { dad: mk.dad() };
augment(BR, { dad: BRX.dad }, []);

// ======================================================================= FIELD: the park (no school) and the school field; teammates
FI.chart.visible = false;
{ const fr = FI.reset; FI.reset = () => { fr(); FI.school.visible = true; FI.chart.visible = false; for (const P of Object.values(FI.people)) { shoeReset(P); P.body.rotation.set(0, 0, 0); } }; }
// the sky cylinder follows the camera so its far side never falls past the camera's far plane
FI.sky = FI.scene.children.find(m => m.isMesh && m.geometry.type === 'CylinderGeometry' && m.geometry.parameters.radiusTop === 52);
FI.onCam = (c) => { FI.sky.position.x = c.pos[0]; FI.sky.position.z = c.pos[2]; };

// ======================================================================= SHOP at Christmas: fairy lights, a card machine on the counter
export const SHX = { lights: new THREE.Group(), machine: new THREE.Group() };
{ const fc = ['#ffcf6a', '#ff8a6a', '#ffe9a0', '#8ad0ff'];
  for (let i = 0; i < 34; i++) { const x = -2.6 + i * 0.16, y = 2.55 - Math.abs(Math.sin(i * 0.55)) * 0.14; const b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), basic(fc[i % 4], 3)); b.position.set(x, y, -2.2); SHX.lights.add(b); }
  SH.scene.add(SHX.lights);
  const L = PR.liveTex(320, 400); SHX.mTex = L;
  SHX.machine.add(at(shadowy(box(0.085, 0.17, 0.03, mat('#2a2d33', 0.35), 0.012)), 0, 0, 0));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.06), new THREE.MeshBasicMaterial({ map: L.tex, color: new THREE.Color(1.6, 1.6, 1.6), toneMapped: false })); scr.position.set(0, 0.038, 0.0155); SHX.machine.add(scr);
  for (let i = 0; i < 9; i++) SHX.machine.add(at(box(0.016, 0.01, 0.004, mat('#d8d4cc', 0.5), 0.002), -0.022 + (i % 3) * 0.022, -0.02 - Math.floor(i / 3) * 0.018, 0.016));
  SHX.setScreen = (state) => L.draw(state, (x, w, h) => {
    x.fillStyle = state === 'declined' ? '#3a0f12' : '#0f2a1f'; x.fillRect(0, 0, w, h);
    x.fillStyle = state === 'declined' ? '#ff6a5a' : '#7dff9a'; x.textAlign = 'center'; x.font = '900 60px Montserrat';
    if (state === 'declined') { x.fillText('DECLINED', w / 2, h * 0.58); } else { x.font = '800 44px Montserrat'; x.fillText('TAP', w / 2, h * 0.42); x.fillText('CARD', w / 2, h * 0.62); }
  });
  SHX.setScreen('tap');
  SH.scene.add(SHX.machine); place(SH.scene, SHX.machine, [1.42, 0.98, -0.2], [-0.5, -Math.PI / 2, 0, 'YXZ']);
  const sr = SH.reset; SH.reset = () => { sr(); SHX.setScreen('tap'); };
}
export const WHO = { LVX, DRX, LBX, BRX, SHX };
