// Santa Was Your Dad: the cast on every set and the house dressing (fireplace and chimney, stairs, armchair, letters, sacks, presents).
import { W3, THREE, CAST, place, worldOf, toScreen } from '../common.js';
import * as PR from '../props.js';
import * as CP from '../cprops.js';
import * as SS from '../ssets.js';
import { lampSmall, mugMesh, toastPlate, penMesh } from '/engine/web/sets3d.js';
import { BR, KI, LV, CL, SN, FI, GD, NP, TW } from './world.js';
const { mat, box, cyl, sph, tex, at, shadowy } = W3;
const basic = (col, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), toneMapped: k <= 1 });

export const KID = 0.98;
export const SEAT = (k) => [-0.15, 0.1, -0.1 + k * 0.45];      // on the sofa (k -1..1), facing -x
// add people and props to a set; reset hides them and puts scales back
export function augment(set, people = {}, props = []) {
  for (const [k, P] of Object.entries(people)) { set[k] = P; set.scene.add(P.root); }
  set.people = { ...(set.people || {}), ...people };
  for (const P of Object.values(set.people)) P.baseScale = P.root.scale.x;
  const base = set.reset;
  set.extras = props;
  set.reset = () => {
    base();
    for (const P of Object.values(set.people)) { P.root.visible = false; P.root.scale.setScalar(P.baseScale); P.root.rotation.set(0, 0, 0); P.body.rotation.set(0, 0, 0); for (const L of P.legs) L.hip.rotation.set(0, 0, 0); }
    for (const o of set.extras) o.visible = false;
    if (set.after) set.after();
  };
  return set;
}
export function pose(P, s, st) { P.root.visible = true; P.root.scale.setScalar(s ?? P.baseScale); P.set(st); return P; }
export const D = (P, st) => pose(P, P.baseScale, st);           // a grown-up at their own size

// a hand-written label on a little card (for presents, letters)
const cardTex = (key, lines, o = {}) => tex('card|' + key, o.w || 320, o.h || 200, (x, w, h) => {
  x.fillStyle = o.bg || '#fbf6ea'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(80,60,40,0.25)'; x.lineWidth = 2; x.strokeRect(6, 6, w - 12, h - 12);
  x.fillStyle = o.ink || '#2a3a6a'; x.textAlign = 'center'; x.textBaseline = 'middle';
  lines.forEach(([t, sz, y]) => { x.font = `700 ${sz}px Caveat`; x.fillText(t, w / 2, y * h); });
});
export const card = (key, lines, w, h, o = {}) => { const m = mat('#ffffff', 0.8, { map: cardTex(key, lines, o), side: THREE.DoubleSide }); return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); };

// ================================================================ LIVING ROOM: fireplace + chimney (back wall, x = 1.7), stairs (right wall, rising to the front), armchair
export const FP = [3.0, 0, -0.9];                 // the fireplace is on the right wall, facing -x
export const LVX = {};
{
  const sc = LV.scene;
  // the desk corner goes; the lamp moves to the back corner; sofa and coffee table shift left to make room by the fire
  LV.desk.visible = false;
  sc.children.filter(c => Math.abs(c.position.x - 2.55) < 0.01 && Math.abs(c.position.z + 0.9) < 0.01).forEach(c => (c.position.z = -2.2));
  LV.sofa.position.x = -0.15; LV.coffee.position.x = -1.45; LV.laptop.position.x = -1.45; LV.chart.position.x = -1.45;
  const g = new THREE.Group(); g.position.set(...FP); g.rotation.y = -Math.PI / 2; sc.add(g); LVX.fire = g;
  const brick = mat('#ffffff', 0.85, { map: W3.T2.tile('#b8735a', '#a8634a') }), stone = mat('#e9e2d6', 0.7), soot = mat('#141012', 0.95);
  g.add(at(shadowy(box(1.5, 1.5, 0.72, brick, 0.01)), 0, 1.85, 0.36));                  // the chimney breast above the opening
  for (const sx of [-1, 1]) g.add(at(shadowy(box(0.34, 1.1, 0.72, brick, 0.01)), sx * 0.58, 0.55, 0.36));
  g.add(at(box(0.84, 1.1, 0.04, soot, 0.0), 0, 0.55, 0.03));                             // inside: sooty back
  g.add(at(box(0.82, 0.02, 0.66, soot, 0.0), 0, 1.095, 0.36));                             // the underside you look up into
  g.add(at(shadowy(box(1.8, 0.08, 0.36, stone, 0.01)), 0, 1.14, 0.8));                   // mantel
  g.add(at(shadowy(box(1.7, 0.06, 0.55, stone, 0.01)), 0, 0.03, 0.96));                    // hearth
  // the grate with a few logs (unlit)
  g.add(at(box(0.5, 0.04, 0.25, mat('#2a2a2e', 0.4, { metalness: 0.6 }), 0.01), 0, 0.1, 0.3));
  for (let i = 0; i < 3; i++) { const l = cyl(0.045, 0.045, 0.45, mat('#5a3a22', 0.9), 10); l.rotation.z = Math.PI / 2; l.rotation.y = (i - 1) * 0.25; l.position.set(0, 0.17 + (i === 1 ? 0.07 : 0), 0.3 + (i - 1) * 0.05); g.add(l); }
  LVX.embers = new THREE.PointLight('#ff7a3a', 0, 2.5, 2); LVX.embers.position.set(0, 0.3, 0.6); g.add(LVX.embers);
  // stockings on the mantel (three), cards, a clock
  LVX.stockings = [-0.62, -0.36, 0.62].map((x, i) => { const s = new THREE.Group(); s.position.set(x, 1.08, 0.94); g.add(s);
    s.add(at(shadowy(box(0.13, 0.26, 0.05, mat(['#C9473A', '#4E9A62', '#4F86C6'][i], 0.9), 0.03)), 0, -0.13, 0)); s.add(at(shadowy(box(0.2, 0.09, 0.05, mat(['#C9473A', '#4E9A62', '#4F86C6'][i], 0.9), 0.03)), 0.04, -0.27, 0));
    s.add(at(box(0.15, 0.06, 0.055, mat('#f6f2ea', 0.9), 0.02), 0, 0.0, 0)); return s; });
  [[-0.65, 0.2, '#C9473A'], [-0.45, 0.18, '#4E9A62'], [0.62, 0.2, '#E0A93A']].forEach(([x, h, c], i) => { const cd = box(0.12, h, 0.01, mat(c, 0.6), 0.003); cd.position.set(x, 1.18 + h / 2, 0.74); cd.rotation.y = (i - 1) * 0.3; g.add(cd); });
  // mince pie and milk left out on the hearth
  LVX.treat = new THREE.Group(); LVX.treat.position.set(0.45, 0.06, 1.06); g.add(LVX.treat);
  LVX.treat.add(at(cyl(0.11, 0.09, 0.015, mat('#f6f2ea', 0.3), 24), 0, 0.008, 0));
  LVX.pie = new THREE.Group(); LVX.pie.add(at(cyl(0.045, 0.038, 0.025, mat('#c98a4a', 0.8), 16), 0, 0.03, 0)); LVX.pie.add(at(cyl(0.04, 0.04, 0.006, mat('#e0b27a', 0.7), 16), 0, 0.045, 0)); LVX.treat.add(LVX.pie);
  const glass = cyl(0.035, 0.03, 0.12, mat('#f6f6f2', 0.2, { transparent: true, opacity: 0.85 }), 16); glass.position.set(0.12, 0.06, -0.04); LVX.treat.add(glass);
  // stairs along the right wall, rising towards the front of the room (+z); banister on the room side
  const st = new THREE.Group(); st.position.set(2.5, 0, 0.75); sc.add(st); LVX.stairs = st;
  const tread = mat('#ffffff', 0.9, { map: W3.T2.carpet('#7a4a4a') }), wood = mat('#8A5A3A', 0.55), white = mat('#efe6d6', 0.7);
  LVX.STEP = 0.19; LVX.RUN = 0.24;
  for (let i = 0; i < 10; i++) { const h = LVX.STEP * (i + 1); st.add(at(shadowy(box(0.95, h, LVX.RUN, i % 2 ? tread : tread, 0.005)), 0, h / 2, i * LVX.RUN + LVX.RUN / 2)); st.add(at(box(0.95, 0.02, 0.02, wood, 0.003), 0, h + 0.01, i * LVX.RUN + 0.01)); }
  for (let i = 0; i < 10; i++) st.add(at(cyl(0.015, 0.015, 0.8, white, 8), -0.45, LVX.STEP * (i + 1) + 0.4, i * LVX.RUN + LVX.RUN / 2));
  { const len = Math.hypot(10 * LVX.RUN, 10 * LVX.STEP); const rail = box(0.06, 0.05, len, wood, 0.01); rail.position.set(-0.45, LVX.STEP * 5 + 0.82, 5 * LVX.RUN); rail.rotation.x = -Math.atan2(LVX.STEP, LVX.RUN); st.add(rail); }
  st.add(at(shadowy(box(0.1, 1.1, 0.1, wood, 0.01)), -0.45, 0.55, 0.0));
  LVX.stepPos = (i) => [2.5, LVX.STEP * i, 0.75 + (i - 0.5) * LVX.RUN];            // standing on step i (0 = floor in front of the stairs)
  // armchair (left of the fireplace, facing into the room)
  const ac = new THREE.Group(); ac.position.set(2.15, 0, -2.0); ac.rotation.y = -0.8; sc.add(ac); LVX.chair = ac;
  const cm = mat('#8a4a3a', 0.9);
  ac.add(at(shadowy(box(0.95, 0.42, 0.85, cm, 0.08)), 0, 0.21, 0)); ac.add(at(shadowy(box(0.95, 0.65, 0.22, cm, 0.1)), 0, 0.75, -0.33)); for (const sx of [-1, 1]) ac.add(at(shadowy(box(0.18, 0.62, 0.85, cm, 0.08)), sx * 0.45, 0.31, 0));
  ac.add(at(box(0.62, 0.12, 0.6, mat('#9a5a48', 0.9), 0.05), 0, 0.47, 0.05));
  LVX.seat = () => { ac.updateMatrixWorld(true); const p = ac.localToWorld(new THREE.Vector3(0, 0.13, 0.02)); return [p.x, p.y, p.z]; };
  LVX.blanket = shadowy(box(0.9, 0.05, 0.95, mat('#ffffff', 0.95, { map: W3.T2.gingham ? W3.T2.gingham('#4E9A62', '#f4f0e6') : W3.T2.stripes('#4E9A62', '#f4f0e6', 8) }), 0.03)); sc.add(LVX.blanket);
  LVX.plate = toastPlate(); sc.add(LVX.plate);
  // the one present with a label that says Dad
  LVX.dadGift = new THREE.Group(); sc.add(LVX.dadGift);
  { const p = PR.present(0.34, 0.22, 0.3, '#4F86C6'); LVX.dadGift.add(p); const lb = card('dadlabel', [['Dad', 120, 0.52], ['x', 60, 0.85]], 0.14, 0.09); lb.position.set(0.1, 0.225, 0.04); lb.rotation.set(-Math.PI / 2 + 0.25, 0, 0.3); LVX.dadGift.add(lb); LVX.dadLabel = lb; }
  // Mum's wrapping: a roll, sheets, tape, a pile of wrapped presents
  LVX.wrap = new THREE.Group(); sc.add(LVX.wrap);
  { const r = cyl(0.04, 0.04, 0.7, mat('#C9473A', 0.6), 14); r.rotation.z = Math.PI / 2; r.position.set(0, 0.04, 0.3); LVX.wrap.add(r);
    const sh = box(0.7, 0.003, 0.5, mat('#ffffff', 0.7, { map: W3.T2.stripes('#C9473A', '#f4f0e6', 10) }), 0.001); sh.position.set(0.1, 0.003, 0); LVX.wrap.add(sh);
    for (let i = 0; i < 9; i++) { const p = PR.present(0.2 + (i % 3) * 0.06, 0.14 + (i % 2) * 0.08, 0.2, ['#C9473A', '#4E9A62', '#E0A93A', '#4F86C6', '#7a5aa8'][i % 5]); p.position.set(-0.7 + (i % 3) * 0.26, Math.floor(i / 3) * 0.17, -0.45); p.rotation.y = i * 0.6; LVX.wrap.add(p); } }
  LVX.tape = box(0.12, 0.004, 0.04, mat('#e9e6d8', 0.2, { transparent: true, opacity: 0.8 }), 0.001); sc.add(LVX.tape);
  // the letter mountain (December): floor of envelopes, with a heap in the middle, and sacks by the door
  LVX.letters = SS.letterPile(1800, 5.6, 4.6, 0.75, 3); sc.add(LVX.letters);
  LVX.sacks = [0, 1, 2, 3, 4].map(i => { const s = SS.postSack(['#a88a5a', '#9a7a4a', '#b8966a', '#a88a5a', '#8a6a3a'][i]); sc.add(s); return s; });
  LVX.list = SS.envelope(0); sc.add(LVX.list);
}
const youPJ = SS.youPJ(), dadLV = SS.santaDad();
augment(LV, { dad: dadLV, kid: youPJ }, [LVX.blanket, LVX.plate, LVX.dadGift, LVX.wrap, LVX.tape, LVX.letters, ...LVX.sacks, LVX.list]);
LV.after = () => { dadLV.reading.visible = false; LV.desk.visible = false; LV.laptop.visible = false; LV.chart.visible = false; LVX.embers.intensity = 0; LVX.treat.visible = true; LVX.pie.visible = true; dadLV.setOutfit('suit'); dadLV.hat.visible = true; LVX.chair.visible = true; };
// Dad stuck in the chimney: only his legs and boots hang out of the opening. w = how hard he wriggles (0..1)
export function chimneyDad(T, w = 1, drop = 0) {
  const P = LV.dad; P.root.visible = true; P.root.scale.setScalar(P.baseScale);
  P.set({ pos: [FP[0] - 0.3, 0.62 - drop, FP[2]], ry: -Math.PI / 2, T, pose: 'cheer', face: 'shocked' }); LVX.embers.intensity = 0.7;
  P.legs.forEach((L, i) => { const ph = T * 7 + i * Math.PI; L.hip.rotation.set(-0.15 + Math.sin(ph) * 0.45 * w, 0, (i ? 1 : -1) * (0.06 + 0.08 * w * Math.max(0, Math.sin(ph * 0.5)))); L.knee.rotation.set(Math.max(0, Math.sin(ph + 1)) * 0.8 * w, 0, 0); });
  return P;
}

// ================================================================ BEDROOM: Dad asleep for nine days (scaled to fit the bed)
export const BED = { x: -0.95, z: -1.35 };
const dadBR = SS.santaDad(); augment(BR, { dad: dadBR });
BR.after = () => { dadBR.setOutfit('pyjamas'); BR.duvet.scale.set(1, 1, 1); };
export const calendarCard = new THREE.Group();

// ================================================================ KITCHEN: Dad at the table, letters, breakfasts, tea, glasses, notebook, flask
export const KIX = {};
{
  const sc = KI.scene, tb = KI.table;
  KIX.letters = SS.letterPile(260, 1.1, 0.7, 0.18, 9); KIX.letters.position.set(0.05, 0.78, -0.05); tb.add(KIX.letters);
  KIX.plates = new THREE.Group(); tb.add(KIX.plates);
  for (let i = 0; i < 4; i++) { const p = toastPlate(); p.position.set(-0.35 + (i % 2) * 0.1, 0.78 + i * 0.03, 0.18 - (i % 2) * 0.05); KIX.plates.add(p); }
  KIX.tea = mugMesh('#f4f0e6'); KIX.tea.position.set(0.42, 0.78, 0.2); tb.add(KIX.tea);
  KIX.letter = card('letter_easy', [['Dear Santa,', 40, 0.18], ['please can I have', 34, 0.42], ['a bike', 46, 0.66], ['from Amy  x', 32, 0.88]], 0.21, 0.29, { bg: '#fbf8f1', ink: '#2a3a8a', w: 300, h: 420 }); sc.add(KIX.letter);
  KIX.letterHard = card('letter_hard', [['Dear Santa,', 40, 0.16], ['please can my', 36, 0.38], ['grandad get', 36, 0.56], ['better', 44, 0.74], ['love Mia', 32, 0.9]], 0.21, 0.29, { bg: '#fbf8f1', ink: '#2a3a8a', w: 300, h: 420 }); sc.add(KIX.letterHard);
  KIX.note = CP.notebook({ col: '#2a2a2e' }); sc.add(KIX.note);
  KIX.note.setPage('names', (x, w, h) => { x.fillStyle = '#2a3a6a'; x.font = '700 34px Caveat'; ['Amy - nice', 'Josh - nice', 'Leo - hmm', 'Sam - nice', 'Mia - nice', 'You - homework?'].forEach((t, i) => x.fillText(t, i < 3 ? 24 : w / 2 + 20, 56 + (i % 3) * 68)); });
  KIX.pen = penMesh(); sc.add(KIX.pen);
  KIX.flask = new THREE.Group(); KIX.flask.add(at(shadowy(cyl(0.05, 0.05, 0.28, mat('#4E9A62', 0.4), 18)), 0, 0.14, 0)); KIX.flask.add(at(cyl(0.052, 0.052, 0.06, mat('#c9ccd1', 0.25, { metalness: 0.8 }), 18), 0, 0.31, 0)); sc.add(KIX.flask);
  KIX.sarnies = new THREE.Group(); for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.035, 3), mat(i % 2 ? '#e9d3a8' : '#f1e2c0', 0.85)); s.rotation.y = i * 0.3; s.position.set(i * 0.05, 0.02 + i * 0.036, 0); KIX.sarnies.add(s); } sc.add(KIX.sarnies);
  KIX.scales = new THREE.Group(); KIX.scales.add(at(shadowy(box(0.32, 0.05, 0.36, mat('#f4f0e6', 0.4), 0.02)), 0, 0.025, 0)); KIX.scales.add(at(new THREE.Mesh(new THREE.CircleGeometry(0.06, 24), basic('#1a1a1e', 1)), 0, 0.051, 0.08)).children.at(-1).rotation.x = -Math.PI / 2; sc.add(KIX.scales);
  KIX.pies = new THREE.Group(); for (let i = 0; i < 6; i++) { const p = new THREE.Group(); p.add(at(cyl(0.04, 0.034, 0.022, mat('#c98a4a', 0.8), 14), 0, 0.011, 0)); p.add(at(cyl(0.036, 0.036, 0.005, mat('#e0b27a', 0.7), 14), 0, 0.024, 0)); p.position.set((i % 3) * 0.1 - 0.1, 0.012, Math.floor(i / 3) * 0.1); KIX.pies.add(p); }
  KIX.pies.add(at(cyl(0.18, 0.15, 0.012, mat('#f6f2ea', 0.3), 24), 0, 0.006, 0.05)); sc.add(KIX.pies);
}
const dadKI = SS.santaDad();
augment(KI, { dad: dadKI }, [KIX.letters, KIX.plates, KIX.tea, KIX.letter, KIX.letterHard, KIX.note, KIX.pen, KIX.flask, KIX.sarnies, KIX.scales, KIX.pies]);
KI.after = () => { dadKI.setOutfit('jumper'); dadKI.reading.visible = false; KIX.pies.children[0].position.set(-0.1, 0.012, 0); KIX.letters.scale.setScalar(1); };

// ================================================================ CLASSROOM: parents' evening (Dad and you at the teacher's desk) and the 'not real' moment
const dadCL = SS.santaDad(); augment(CL, { dad: dadCL });
CL.after = () => { dadCL.setOutfit('jumper'); };
export const CLX = { pen: penMesh() }; CL.scene.add(CLX.pen);

// ================================================================ STREET: Halloween (kids in costumes) and the night of the doors
export const SNX = {};
{
  const sc = SN.scene;
  SNX.kids = [0, 1, 2, 3, 4].map(i => CAST.kid(i + 2, { acc: [] }));
  SNX.costume = [SS.witchHat(), SS.ghostSheet(), SS.witchHat(), null, SS.ghostSheet()];
  SNX.kids.forEach((K, i) => { const c = SNX.costume[i]; if (!c) return; if (i % 3 === 1 || i === 4) { c.position.y = 0.0; K.root.add(c); K.ghost = c; K.arms.forEach(a => (a.sh.visible = false)); } else { c.position.y = 0.05; K.headG.add(c); } });
  SNX.pumpkins = [-5.6, -4.2, 5.0, 7.6, 9.6].map((x, i) => { const p = new THREE.Group(); p.add(at(shadowy(sph(0.2, mat('#e07a2a', 0.7), 16, 12)), 0, 0.2, 0)); p.children[0].scale.set(1.2, 0.9, 1.2); p.add(at(new THREE.Mesh(new THREE.CircleGeometry(0.05, 3), basic('#ffd27a', 3)), -0.06, 0.24, 0.2)); p.add(at(new THREE.Mesh(new THREE.CircleGeometry(0.05, 3), basic('#ffd27a', 3)), 0.06, 0.24, 0.2)); p.position.set(x, 0.14, -2.6); sc.add(p); return p; });
  SNX.snow = new THREE.Group(); sc.add(SNX.snow); SNX.snow.add(at(box(40, 0.02, 3.2, mat('#f2f5f8', 0.8), 0), 0, 0.15, -1.4)); SNX.snow.add(at(box(40, 0.02, 30, mat('#eef2f6', 0.8), 0), 0, 0.005, 6));
  SNX.sack = SS.postSack('#8a2a2a'); sc.add(SNX.sack);
  SNX.list = card('list', [['THE LIST', 46, 0.1], ['Amy  — nice', 30, 0.3], ['Mia  — nice', 30, 0.45], ['Josh — nice', 30, 0.6], ['Sam  — nice', 30, 0.75], ['...', 40, 0.9]], 0.26, 0.42, { w: 300, h: 480 }); sc.add(SNX.list);
  SNX.doorOpen = 0;
}
const dadSN = SS.santaDad();
augment(SN, { dad: dadSN, ...Object.fromEntries(SNX.kids.map((k, i) => ['hk' + i, k])) }, [...SNX.pumpkins, SNX.snow, SNX.sack, SNX.list]);
SN.after = () => { dadSN.setOutfit('suit'); SN.door.children[0].rotation.y = 0; SN.door.children[0].position.set(0, 1.13, 0); };
// your front door swings open (k 0..1), hinged on its left edge
export function openDoor(k) { const d = SN.door.children[0]; d.rotation.y = -1.6 * k; d.position.set(-0.5 + 0.5 * Math.cos(1.6 * k), 1.13, 0.5 * Math.sin(1.6 * k)); }

// ================================================================ FIELD: sports day (Dad in a cap and sunglasses), egg and spoon
const dadFI = SS.santaDad(); augment(FI, { dad: dadFI });
FI.after = () => { dadFI.setOutfit('summer'); };
export const FIX = { eggs: [0, 1, 2].map(() => { const g = new THREE.Group(); const sp = box(0.02, 0.005, 0.2, mat('#c9ccd1', 0.25, { metalness: 0.85 }), 0.002); sp.position.z = 0.08; g.add(sp); g.add(at(sph(0.035, mat('#f4ecd8', 0.5), 14, 10), 0, 0.03, 0.15)); g.children[1].scale.y = 1.25; FI.scene.add(g); return g; }) };
FI.extras.push(...FIX.eggs);

// ================================================================ GARDEN, POLE, TOWN have their own cast (ssets.js)
for (const set of [GD, NP, TW]) { for (const P of Object.values(set.people)) P.baseScale = P.root.scale.x; }

// ---------------------------------------------------------------- screen helpers
export const headTop = (P, up = 0.36) => toScreen(worldOf(P.headG, [0, up, 0]));
export const headAt = (P, off = [0, 0, 0]) => toScreen(worldOf(P.headG, off));
export const handAt = (P, side = 1) => toScreen(worldOf(P.arms[side].tip));
export const scr = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return toScreen(worldOf(obj, off)); };
