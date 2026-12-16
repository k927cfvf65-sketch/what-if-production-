// Sets for "add a zero to anything for 24 hours" (copied from read-minds-24h and extended): bedroom, kitchen, canteen, classroom,
// street (bus stop, front lawn, school gate), tabletop, lab, and new: the school field (PE, the giant) and the corner shop inside.
// Every set has reset() (called before each frame: hides optional props and people, restores the default mood) and
// mood(name) for its lighting. Units are metres; rooms are open towards +z.
import { bedroom, kitchen, plant, lampSmall, poster, mugMesh, digitalClock } from '/engine/web/sets3d.js';
import { CAST, W3, THREE } from './common.js';
import * as PR from './props.js';
const { mat, glossBlack, tex, T2, box, cyl, sph, plane, at, shadowy, roomShell, lightRig, skyTex } = W3;

const basic = (col, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), toneMapped: k <= 1 });
const C3 = (c) => new THREE.Color(c);
function swapSky(scene, from, to) { scene.traverse(m => { if (m.isMesh && m.material && m.material.map && (m.material.map === from || m.material.map === to)) m.material.map = to; }); }
export function chair(col = '#a3714c', legCol = '#7c5034') {
  const c = new THREE.Group();
  c.add(at(box(0.44, 0.05, 0.42, mat(col, 0.6), 0.015), 0, 0.46, 0));
  for (const [dx, dz] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) c.add(at(cyl(0.02, 0.018, 0.46, mat(legCol, 0.6), 10), dx, 0.23, dz));
  c.add(at(box(0.44, 0.32, 0.04, mat(col, 0.6), 0.02), 0, 0.74, -0.2));
  return c;
}
function hideAll(o, keys) { for (const k of keys) if (o[k]) o[k].visible = false; }
const people = (scene, defs) => { const P = {}; for (const [k, fn] of Object.entries(defs)) { P[k] = fn(); scene.add(P[k].root); } return P; };

// ============================================================== BEDROOM (2006, plus the 2026 night)
export function bedroomSet() {
  const B = bedroom(), scene = B.scene, o = B;
  const morning = skyTex('morning'), night = skyTex('night');
  // ceiling with glow-in-the-dark stars (only drawn for the ceiling shot)
  const ceil = plane(5.4, 4.6, mat('#ffffff', 0.95, { map: T2.paint('#e9e2d2') })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 2.7, 0); ceil.castShadow = false; scene.add(ceil); o.ceil = ceil;
  const starM = new THREE.MeshBasicMaterial({ color: C3('#d8ffb0').multiplyScalar(1.2), toneMapped: false });
  const shp = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? 0.045 : 0.11; i ? shp.lineTo(Math.cos(a) * r, Math.sin(a) * r) : shp.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const sg = new THREE.ShapeGeometry(shp), rr_ = mulberry(31); o.stars = new THREE.Group(); scene.add(o.stars);
  for (let i = 0; i < 34; i++) { const s = new THREE.Mesh(sg, starM); s.rotation.set(Math.PI / 2, 0, rr_() * TAU); const k = 0.5 + rr_() * 0.8; s.scale.set(k, k, k); s.position.set(-2.2 + rr_() * 3.6, 2.69, -2 + rr_() * 3.4); o.stars.add(s); }
  const moonM = basic('#fff6d8', 1);
  o.starM = starM;
  // extra people and props
  o.adult = CAST.youAdult(); scene.add(o.adult.root);
  o.mum = CAST.mum(); scene.add(o.mum.root);
  o.book = PR.futureBook({ open: 1, page: 'p1' }); scene.add(o.book);
  o.torch = PR.torch(); scene.add(o.torch);
  o.torchLight = new THREE.PointLight('#fff0c8', 0, 2.2, 2); scene.add(o.torchLight);
  o.modernPhone = box(0.075, 0.008, 0.15, glossBlack, 0.006); o.modernPhone.position.set(0.17, 0.555, -1.76); o.modernPhone.rotation.y = 0.3; scene.add(o.modernPhone);
  o.phoneGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.064, 0.135), basic('#9fc4ff', 2.0)); o.phoneGlow.rotation.x = -Math.PI / 2; o.phoneGlow.position.set(0.17, 0.5605, -1.76); o.phoneGlow.rotation.z = -0.3; scene.add(o.phoneGlow);
  o.clock26 = digitalClock('23:59'); o.clock26.position.set(0.15, 0.55, -1.87); o.clock26.rotation.y = -0.3; scene.add(o.clock26);
  o.clocks = {}; for (const s of ['6:59', '7:00', '5:30', '23:59', '0:00']) { const c = digitalClock(s); c.position.copy(o.clock.position); c.rotation.copy(o.clock.rotation); o.clock.parent.add(c); c.visible = false; o.clocks[s] = c; }
  o.laptop = PR.laptop(); scene.add(o.laptop);
  o.people = { you: o.you, adult: o.adult, mum: o.mum };
  const rig = o.rig;
  o.mood = (m) => {
    const n = m === 'night';
    rig.sun.color.set(n ? '#7f95d6' : '#ffc98a'); rig.sun.intensity = n ? 0.7 : 5.5;
    rig.hemi.intensity = n ? 0.1 : 0.85; rig.fills[0].intensity = n ? 0.15 : 1.2; rig.fills[1].intensity = n ? 2.6 : 0.8;
    scene.environmentIntensity = n ? 0.06 : 0.3; swapSky(scene, n ? morning : night, n ? night : morning);
    starM.color.copy(C3('#d8ffb0').multiplyScalar(n ? 3.2 : 1.1));
    o.grade = n ? 'night' : 'day';
  };
  o.reset = () => {
    o.mood('day'); ceil.visible = false; o.stars.visible = false;
    hideAll(o, ['book', 'torch', 'modernPhone', 'phoneGlow', 'clock26', 'laptop']); o.clock.visible = true; o.torchLight.intensity = 0; for (const c of Object.values(o.clocks)) c.visible = false;
    for (const P of Object.values(o.people)) P.root.visible = false;
    o.duvet.position.set(0, 0.6, 0.28);
  };
  return o;
}

// ============================================================== KITCHEN (Nana's)
export function kitchenSet() {
  const K = kitchen(), scene = K.scene, o = K;
  const morning = skyTex('morning'), night = skyTex('night'), dusk = skyTex('dusk');
  o.mum = CAST.mum(); scene.add(o.mum.root);
  o.adult = CAST.youAdult(); scene.add(o.adult.root);
  o.theoA = CAST.theoAdult(); scene.add(o.theoA.root);
  o.people = { you: o.you, nana: o.nana, mum: o.mum, adult: o.adult, theoA: o.theoA };
  const tb = o.table;
  o.mag = PR.magazine(); scene.add(o.mag);
  o.fanN = PR.cardFan(5); o.fanY = PR.cardFan(4);
  o.nana.hold(o.fanN, -1); o.fanN.rotation.set(-1.6, 0, 0); o.fanN.position.set(0, -0.03, 0.05);
  o.you.hold(o.fanY, 1); o.fanY.rotation.set(-1.6, 0, 0); o.fanY.position.set(0, -0.03, 0.05);
  o.tableCards = PR.cardsOnTable(6, 5); o.tableCards.position.set(0.12, 0.782, 0.05); tb.add(o.tableCards);
  o.tin = PR.biscuitTin(); scene.add(o.tin);
  o.bowl = PR.fruitBowl(); o.bowl.position.set(-0.05, 0.78, 0.25); tb.add(o.bowl);
  o.cake = PR.cake(); o.cake.position.set(0.0, 0.78, 0.1); tb.add(o.cake);
  o.env = PR.envelope('CHECK-UP'); scene.add(o.env);
  o.pills = PR.pillBox(); o.pills.position.set(-0.2, 0.78, 0.18); o.pills.rotation.y = 0.4; tb.add(o.pills);
  o.laptop = PR.laptop(); o.laptop.position.set(0.25, 0.78, 0.15); o.laptop.rotation.y = -1.9; tb.add(o.laptop);
  o.bankCard = box(0.085, 0.002, 0.054, mat('#E0A93A', 0.3, { metalness: 0.4 }), 0.004); scene.add(o.bankCard);
  o.book = PR.futureBook({ open: 0, page: 'p1tick' }); scene.add(o.book);
  o.phone = PR.flipPhone(); scene.add(o.phone);
  o.bags = new THREE.Group(); scene.add(o.bags);
  o.bread = breadBag(); o.bread.position.set(-0.55, 0.91, -1.92); o.bread.rotation.y = 0.25; scene.add(o.bread);
  o.toast = toastSlice(); scene.add(o.toast);
  o.plates = new THREE.Group(); tb.add(o.plates);
  for (const [x, z] of [[-0.32, 0.12], [0.36, 0.22]]) { const pl = dinnerPlate(); pl.position.set(x, 0.78, z); o.plates.add(pl); }
  // fairy lights along the back wall for the ending
  o.fairy = new THREE.Group(); scene.add(o.fairy);
  const fcols = ['#ffcf6a', '#ff8a6a', '#ffe9a0'];
  for (let i = 0; i < 26; i++) { const x = -2.5 + i * 0.19, y = 2.3 - Math.abs(Math.sin(i * 0.6)) * 0.12; const b = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), basic(fcols[i % 3], 3)); b.position.set(x, y, -2.15); o.fairy.add(b); }
  const rig = o.rig;
  o.mood = (m) => {
    const n = m === 'night', e = m === 'eve';
    rig.sun.color.set(n ? '#7f95d6' : e ? '#ff9a5a' : '#ffd6a0'); rig.sun.intensity = n ? 0.25 : e ? 3.2 : 4.0;
    rig.hemi.intensity = n ? 0.12 : e ? 0.6 : 1.0; rig.fills[0].intensity = n ? 3.6 : e ? 2.6 : 2.2; rig.fills[1].intensity = n ? 0.5 : 1.2;
    scene.environmentIntensity = n ? 0.1 : 0.35;
    const sk = n ? night : e ? dusk : morning; scene.traverse(x => { if (x.isMesh && x.material && x.material.map && (x.material.map === morning || x.material.map === night || x.material.map === dusk)) x.material.map = sk; });
    o.grade = n ? 'night' : e ? 'payoff' : 'day';
  };
  o.reset = () => {
    o.mood('day');
    hideAll(o, ['mag', 'fanN', 'fanY', 'tableCards', 'tin', 'bowl', 'cake', 'env', 'pills', 'laptop', 'bankCard', 'book', 'phone', 'bags', 'fairy', 'toast', 'plates']); o.bread.visible = true;
    o.paper.mesh.visible = true; o.mug.visible = true; o.pen.visible = true;
    for (const P of Object.values(o.people)) P.root.visible = false;
  };
  return o;
}

// ============================================================== CANTEEN (school lunch)
export function canteenSet() {
  const scene = new THREE.Scene(); scene.background = C3('#1a1410');
  const o = { scene };
  scene.add(roomShell({ w: 8, d: 6.4, h: 3.0, wall: mat('#ffffff', 0.95, { map: T2.paint('#cfe0d6') }), floor: mat('#ffffff', 0.35, { map: T2.tile('#e6dfcc', '#a9bfae') }),
    walls: ['back', 'left', 'right'], windows: [{ wall: 'back', c: -2.3, y0: 1.0, w: 1.6, h: 1.5 }, { wall: 'back', c: 0.2, y0: 1.0, w: 1.6, h: 1.5 }, { wall: 'back', c: 2.7, y0: 1.0, w: 1.6, h: 1.5 }], sky: 'day', skirting: '#b9c9bd' }));
  o.rig = lightRig(scene, { sun: { dir: [0.5, 0.9, -1.0], col: '#ffe2b8', int: 3.6, target: [0, 0, 0.5], area: 6 }, sky: ['#f4f7f6', '#9a8a70', 1.35],
    fill: [{ pos: [0, 2.6, 1.0], col: '#f2f6ff', int: 2.4, dist: 7 }, { pos: [-2.5, 2.6, 0], col: '#f2f6ff', int: 1.4, dist: 6 }] });
  const fw = box(8.24, 3.0, 0.12, mat('#ffffff', 0.95, { map: T2.paint('#cfe0d6') }), 0); fw.position.set(0, 1.5, 3.26); scene.add(fw);
  scene.add(at(box(1.0, 2.1, 0.06, mat('#8A5A3A', 0.5), 0.01), -2.6, 1.05, 3.19));
  // ceiling strip lights (emissive)
  for (const x of [-2.4, 0, 2.4]) scene.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.04, 0.22), basic('#f4f8ff', 2.4)), x, 2.95, 0.4));
  const tabM = mat('#d8c9a8', 0.45), legM = mat('#7e868f', 0.35, { metalness: 0.6 }), benchM = mat('#4F7FC9', 0.5);
  const table = (x, z) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    g.add(at(box(2.4, 0.05, 0.8, tabM, 0.015), 0, 0.72, 0));
    for (const dx of [-1.05, 1.05]) g.add(at(box(0.06, 0.7, 0.6, legM, 0.01), dx, 0.35, 0));
    for (const dz of [-0.62, 0.62]) g.add(at(box(2.3, 0.05, 0.3, benchM, 0.02), 0, 0.44, dz)), g.add(at(box(0.05, 0.42, 0.22, legM, 0.01), -0.95, 0.21, dz)), g.add(at(box(0.05, 0.42, 0.22, legM, 0.01), 0.95, 0.21, dz));
    return g;
  };
  o.t1 = table(0, 0.2); table(-0.2, -1.9).rotation.y = 0.05;
  const tray = (x, z, col = '#E0A93A', ry = 0) => {
    const g = new THREE.Group(); g.position.set(x, 0.745, z); g.rotation.y = ry; o.t1.parent.add(g);
    g.add(at(box(0.42, 0.02, 0.3, mat(col, 0.5), 0.01), 0, 0.01, 0));
    g.add(at(cyl(0.1, 0.09, 0.015, mat('#f6f2ea', 0.3), 24), -0.07, 0.028, 0));
    g.add(at(box(0.1, 0.03, 0.06, mat('#e2ab62', 0.8), 0.012), -0.08, 0.05, 0.01));
    g.add(at(box(0.05, 0.1, 0.05, mat('#ffffff', 0.5, { map: tex('carton', 64, 128, (x, w, h) => { x.fillStyle = '#f6f2ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#4F86C6'; x.fillRect(0, h * 0.4, w, h * 0.3); }) }), 0.006), 0.12, 0.07, -0.05));
    return g;
  };
  tray(-0.4, 0.05, '#E0A93A'); tray(0.4, 0.05, '#C8643C', 0.1); tray(-0.3, -2.05, '#8FB39A');
  // serving counter on the left, posters, wall clock
  scene.add(at(box(0.7, 0.95, 3.2, mat('#b9c3c9', 0.4, { metalness: 0.3 }), 0.02), -3.6, 0.475, 0.2));
  scene.add(at(box(0.6, 0.03, 3.0, mat('#dfe4e8', 0.25, { metalness: 0.6 }), 0.01), -3.55, 1.25, 0.2));
  const p1 = poster(0.7, 0.95, (x, w, h) => { x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#4E9A62'; x.font = `900 ${w * 0.13}px Montserrat`; x.textAlign = 'center'; x.fillText('EAT YOUR', w / 2, h * 0.18); x.fillText('GREENS', w / 2, h * 0.32); x.fillStyle = '#e07a2a'; x.beginPath(); x.moveTo(w * 0.35, h * 0.45); x.lineTo(w * 0.65, h * 0.45); x.lineTo(w * 0.5, h * 0.92); x.fill(); x.fillStyle = '#4E9A62'; x.fillRect(w * 0.44, h * 0.38, w * 0.12, h * 0.08); }, 'greens');
  p1.position.set(1.4, 1.35, -3.19); scene.add(p1);
  const p2 = poster(0.9, 0.6, (x, w, h) => { x.fillStyle = '#C8643C'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = `900 ${w * 0.1}px Montserrat`; x.textAlign = 'center'; x.fillText('SCHOOL DISCO', w / 2, h * 0.4); x.font = `800 ${w * 0.07}px Montserrat`; x.fillText('FRIDAY 7PM', w / 2, h * 0.7); }, 'disco');
  p2.position.set(3.99, 1.5, 0.3); p2.rotation.y = -Math.PI / 2; scene.add(p2);
  o.you = CAST.you(); o.theo = CAST.theo();
  o.k1 = CAST.kid(0); o.k2 = CAST.kid(1); o.k3 = CAST.kid(2); o.k4 = CAST.kid(3); o.k5 = CAST.kid(4);
  o.people = { you: o.you, theo: o.theo, k1: o.k1, k2: o.k2, k3: o.k3, k4: o.k4, k5: o.k5 };
  for (let i = 6; i <= 16; i++) o.people['k' + i] = o['k' + i] = CAST.kid(i + 3, { acc: i % 4 === 0 ? ['ponytail'] : i % 5 === 0 ? ['glasses'] : [] });
  o.lady = CAST.adult(2, { kind: 'coat', col: '#ece6da', s: 1.12, seed: 77, legCol: '#3a3f55' }); o.people.lady = o.lady;
  { const net = shadowy(new THREE.Mesh(new THREE.SphereGeometry(o.lady.R * 1.06, 32, 16, 0, TAU, 0, 1.15), mat('#bcd3e6', 0.9))); net.rotation.x = -0.25; o.lady.headG.add(net); }
  for (const P of Object.values(o.people)) scene.add(P.root);
  o.pud = puddingCup(); scene.add(o.pud);
  // a third table in the back and a second serving tray rail for the crowd shots
  table(2.6, -1.2).rotation.y = -0.08;
  o.flip = PR.flipPhone(); scene.add(o.flip);
  o.glass = PR.glassPhone(); scene.add(o.glass);
  o.sweets = new THREE.Group(); scene.add(o.sweets);
  const sc = ['#C9473A', '#E0A93A', '#4E9A62', '#4F86C6', '#b8506a', '#f2f2f2'], r = mulberry(12);
  for (let i = 0; i < 22; i++) { const s = sph(0.022, mat(sc[i % 6], 0.25), 12, 10); s.scale.set(1.4, 0.8, 1); s.position.set(-0.55 + r() * 0.35, 0.765 + Math.floor(i / 8) * 0.03, 0.05 + r() * 0.3); o.sweets.add(s); }
  o.mood = () => {}; o.grade = 'day';
  o.reset = () => { for (const P of Object.values(o.people)) P.root.visible = false; o.flip.visible = false; o.glass.visible = false; o.sweets.visible = false; o.pud.visible = false; };
  return o;
}
// seated at the canteen table (far bench, facing +z): x along the bench
export const CANTEEN_SEAT = (x) => [x, 0.06, -0.42];

// ============================================================== CLASSROOM
export function classroomSet() {
  const scene = new THREE.Scene(); scene.background = C3('#1a1410');
  const o = { scene };
  scene.add(roomShell({ w: 7.4, d: 6.6, h: 3.0, wall: mat('#ffffff', 0.95, { map: T2.paint('#efe1bf') }), floor: mat('#ffffff', 0.6, { map: T2.wood('#b98a5e', 9) }),
    walls: ['back', 'left', 'right'], windows: [{ wall: 'left', c: -1.6, y0: 1.0, w: 1.4, h: 1.5 }, { wall: 'left', c: 0.6, y0: 1.0, w: 1.4, h: 1.5 }], sky: 'day', skirting: '#d8c9a8' }));
  o.rig = lightRig(scene, { sun: { dir: [-1.0, 0.8, 0.25], col: '#ffe0b0', int: 4.0, target: [0, 0, 0], area: 6 }, sky: ['#fbf6ee', '#9a8a70', 1.2],
    fill: [{ pos: [0, 2.6, 0.5], col: '#fff2dc', int: 2.0, dist: 7 }, { pos: [1.5, 2.2, -2.2], col: '#fff2dc', int: 1.2, dist: 5 }] });
  const fw = box(7.64, 3.0, 0.12, mat('#ffffff', 0.95, { map: T2.paint('#efe1bf') }), 0); fw.position.set(0, 1.5, 3.36); scene.add(fw);
  scene.add(at(box(1.0, 2.1, 0.06, mat('#8A5A3A', 0.5), 0.01), 2.6, 1.05, 3.29));
  const pegs = poster(2.2, 0.9, (x, w, h) => { x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, w, h); const cols = ['#C8643C', '#4F86C6', '#8FB39A', '#E0A93A', '#7a5aa8', '#C9473A']; for (let i = 0; i < 12; i++) { x.fillStyle = cols[i % 6]; x.fillRect(20 + (i % 6) * (w - 40) / 6, 20 + Math.floor(i / 6) * h / 2, (w - 40) / 6 - 16, h / 2 - 30); } }, 'artwall');
  pegs.position.set(-1.0, 1.7, 3.29); pegs.rotation.y = Math.PI; scene.add(pegs);
  // blackboard (chalk text redrawn per shot)
  const bd = new THREE.Group(); bd.position.set(0.3, 1.55, -3.25); scene.add(bd);
  bd.add(at(box(3.0, 1.25, 0.05, mat('#8A5A3A', 0.6), 0.01), 0, 0, 0));
  o.board = PR.liveTex(1024, 420);
  const bm = new THREE.Mesh(new THREE.PlaneGeometry(2.85, 1.12), new THREE.MeshStandardMaterial({ map: o.board.tex, roughness: 0.9 })); bm.position.z = 0.03; bd.add(bm);
  bd.add(at(box(3.0, 0.04, 0.12, mat('#8A5A3A', 0.6), 0.01), 0, -0.64, 0.06));
  o.chalk = (key, lines) => o.board.draw(key, (x, w, h) => {
    x.fillStyle = '#2f4a3c'; x.fillRect(0, 0, w, h); speckle(x, 0, 0, w, h, 8000, '#ffffff', 0.05, 3, 3);
    x.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 6; i++) x.fillRect(80 + i * 150, 60 + (i % 3) * 90, 160, 30);
    x.fillStyle = '#f4f1e6'; x.textAlign = 'center'; lines.forEach(([s, size, y]) => { x.font = `700 ${size}px Caveat`; x.fillText(s, w / 2, y); });
  });
  o.chalk('frac', [['1/3  +  1/4  =  ?', 150, 220]]);
  // teacher's desk, clock, posters
  scene.add(at(box(1.4, 0.06, 0.7, mat('#9a6a47', 0.55), 0.015), -2.0, 0.76, -2.3)); scene.add(at(box(1.3, 0.7, 0.6, mat('#7c5034', 0.6), 0.02), -2.0, 0.37, -2.3));
  scene.add(at(PR.schoolBook('REGISTER', '#C9473A'), -2.2, 0.8, -2.3));
  const clk = new THREE.Group(); clk.position.set(2.3, 2.45, -3.27); scene.add(clk);
  const ring = cyl(0.2, 0.2, 0.05, mat('#222', 0.5), 40); ring.rotation.x = Math.PI / 2; clk.add(ring);
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.17, 40), mat('#fbf5e8', 0.6)); dial.position.z = 0.027; clk.add(dial);
  const ps = poster(1.0, 0.7, (x, w, h) => { x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#4F86C6'; x.font = `900 ${w * 0.09}px Montserrat`; x.textAlign = 'center'; x.fillText('TIMES TABLES', w / 2, h * 0.16); x.fillStyle = '#2a1d14'; x.font = `700 ${w * 0.05}px Inter`; for (let i = 1; i <= 6; i++) x.fillText(`${i} x 7 = ${i * 7}`, w * (i <= 3 ? 0.3 : 0.7), h * (0.35 + ((i - 1) % 3) * 0.2)); }, 'times');
  ps.position.set(3.69, 1.6, -0.8); ps.rotation.y = -Math.PI / 2; scene.add(ps);
  // desks in rows, facing the board (-z)
  o.desks = [];
  const deskM = mat('#c9a77a', 0.55), metal = mat('#6d7480', 0.4, { metalness: 0.5 });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const g = new THREE.Group(); g.position.set(-1.6 + c * 1.6, 0, -1.2 + r * 1.3); scene.add(g);
    g.add(at(box(0.9, 0.04, 0.55, deskM, 0.01), 0, 0.68, 0)); for (const dx of [-0.4, 0.4]) g.add(at(box(0.04, 0.66, 0.5, metal, 0.01), dx, 0.33, 0));
    const ch = chair('#4F7FC9', '#6d7480'); ch.position.set(0, 0, 0.42); ch.rotation.y = Math.PI; ch.scale.setScalar(0.9); g.add(ch);
    o.desks.push(g);
  }
  // YOU at the middle desk (row 1, col 1)
  o.you = CAST.you(); o.teacher = CAST.adult(0, { acc: ['glasses'], kind: 'coat', col: '#8a7458', seed: 61, s: 1.18, legCol: '#3a3426', shoeCol: '#3a2a1e' });
  { const tie = box(0.055, 0.17, 0.014, mat('#8a2f2a', 0.6), 0.006); tie.position.set(0, 0.36, 0.188); tie.rotation.x = -0.22; o.teacher.hips.add(tie);
    const knot = box(0.04, 0.035, 0.02, mat('#7a2622', 0.6), 0.008); knot.position.set(0, 0.452, 0.165); knot.rotation.x = -0.4; o.teacher.hips.add(knot); }
  o.k1 = CAST.kid(0); o.k2 = CAST.kid(1); o.k3 = CAST.kid(2); o.k4 = CAST.kid(5); o.k5 = CAST.kid(6);
  o.k6 = CAST.kid(3, { acc: ['ponytail'] }); o.k7 = CAST.kid(9); o.k8 = CAST.kid(7, { acc: ['glasses', 'ponytail'], tieCol: '#4F86C6' });
  o.people = { you: o.you, teacher: o.teacher, k1: o.k1, k2: o.k2, k3: o.k3, k4: o.k4, k5: o.k5, k6: o.k6, k7: o.k7, k8: o.k8 };
  o.papers = o.desks.map((g, i) => { const pp = testPaper(i); pp.position.set(0.05, 0.703, 0.02); pp.rotation.y = (i % 3 - 1) * 0.08; g.add(pp); return pp; });
  o.pencilB = new THREE.Group(); { const b = cyl(0.006, 0.006, 0.16, mat('#E0A93A', 0.5), 6); b.rotation.z = Math.PI / 2; o.pencilB.add(b); const tp = shadowy(new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.02, 6), mat('#e2c8a0', 0.6))); tp.rotation.z = -Math.PI / 2; tp.position.x = 0.09; o.pencilB.add(tp); } scene.add(o.pencilB);
  for (const P of Object.values(o.people)) scene.add(P.root);
  o.mood = () => {}; o.grade = 'day';
  o.reset = () => { for (const P of Object.values(o.people)) P.root.visible = false; o.papers.forEach(pp => (pp.visible = false)); o.pencilB.visible = false; };
  return o;
}
export const DESK_SEAT = (r, c) => [-1.6 + c * 1.6, 0.05, -1.2 + r * 1.3 + 0.42];

// ============================================================== LIVING ROOM (Mum's house)
export function livingSet() {
  const scene = new THREE.Scene(); scene.background = C3('#1a1410');
  const o = { scene };
  scene.add(roomShell({ w: 6.0, d: 5.2, h: 2.6, wall: mat('#ffffff', 0.95, { map: T2.wallpaper('#E9D6B6', '#C9A97A') }), floor: mat('#ffffff', 0.95, { map: T2.carpet('#b39a7c') }),
    walls: ['back', 'left', 'right'], windows: [{ wall: 'back', c: -0.4, y0: 0.9, w: 1.6, h: 1.3 }], sky: 'day', skirting: '#efe6d6' }));
  o.rig = lightRig(scene, { sun: { dir: [-0.4, 0.8, -1.0], col: '#ffd6a0', int: 3.6, target: [0, 0, 0], area: 5 }, sky: ['#fff2de', '#9a7a5a', 0.95],
    fill: [{ pos: [0.5, 2.1, 0.8], col: '#ffd9a8', int: 1.6, dist: 6 }, { pos: [2.4, 1.2, -1.9], col: '#ffc27a', int: 0.6, dist: 3 }, { pos: [-2.4, 1.4, -2.0], col: '#ffb070', int: 0, dist: 3 }] });
  const day = skyTex('day'), night = skyTex('night'), dusk = skyTex('dusk');
  // TV on a stand against the left wall, facing +x
  o.tv = PR.crtTV(); o.tv.position.set(-2.6, 0.45, -0.2); o.tv.rotation.y = Math.PI / 2; scene.add(o.tv);
  scene.add(at(box(0.55, 0.45, 1.1, mat('#7c5034', 0.6), 0.02), -2.62, 0.225, -0.2));
  o.tvLight = new THREE.PointLight('#bcd6ff', 0, 3.5, 2); o.tvLight.position.set(-2.0, 0.8, -0.2); scene.add(o.tvLight);
  // sofa facing the TV (-x)
  const sofa = new THREE.Group(); sofa.position.set(1.0, 0, -0.1); sofa.rotation.y = -Math.PI / 2; scene.add(sofa);
  const sm = mat('#6f8f7a', 0.9);
  sofa.add(at(box(2.0, 0.42, 0.9, sm, 0.08), 0, 0.21, 0)); sofa.add(at(box(2.0, 0.55, 0.25, sm, 0.1), 0, 0.62, -0.36));
  for (const dx of [-0.95, 0.95]) sofa.add(at(box(0.2, 0.62, 0.9, sm, 0.08), dx, 0.31, 0));
  for (const dx of [-0.45, 0.45]) sofa.add(at(box(0.85, 0.14, 0.7, mat('#7d9e88', 0.9), 0.06), dx, 0.47, 0.05));
  sofa.add(at(box(0.36, 0.3, 0.12, mat('#E0A93A', 0.9), 0.06), -0.7, 0.62, -0.2));
  o.sofa = sofa;
  // coffee table + rug
  o.coffee = new THREE.Group(); o.coffee.position.set(-0.4, 0, -0.1); scene.add(o.coffee);
  o.coffee.add(at(box(0.6, 0.04, 1.0, mat('#9a6a47', 0.5), 0.015), 0, 0.42, 0)); for (const [dx, dz] of [[-0.25, -0.45], [0.25, -0.45], [-0.25, 0.45], [0.25, 0.45]]) o.coffee.add(at(box(0.04, 0.4, 0.04, mat('#7c5034', 0.6), 0.01), dx, 0.2, dz));
  const rug = shadowy(new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), mat('#ffffff', 0.98, { map: tex('lrug', 512, 384, (x, w, h) => { x.fillStyle = '#9a4a3a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e9c98a'; x.lineWidth = 14; x.strokeRect(24, 24, w - 48, h - 48); x.lineWidth = 5; x.strokeRect(50, 50, w - 100, h - 100); speckle(x, 0, 0, w, h, 6000, '#000', 0.1, 4, 2); }) })), false, true);
  rug.rotation.x = -Math.PI / 2; rug.position.set(-0.3, 0.006, -0.1); scene.add(rug);
  // family PC in the back-right corner (screen faces +z)
  const desk = new THREE.Group(); desk.position.set(2.1, 0, -2.15); scene.add(desk);
  desk.add(at(box(1.2, 0.04, 0.6, mat('#b98a5e', 0.55), 0.01), 0, 0.74, 0)); for (const dx of [-0.55, 0.55]) desk.add(at(box(0.04, 0.72, 0.55, mat('#8A5A3A', 0.6), 0.01), dx, 0.36, 0));
  o.monitor = PR.crtMonitor(); o.monitor.position.set(0, 0.76, -0.05); desk.add(o.monitor);
  o.tower = PR.pcTower(); o.tower.position.set(0.38, 0, 0.02); desk.add(o.tower);
  desk.add(at(box(0.42, 0.02, 0.14, mat('#e8e4da', 0.6), 0.008), 0, 0.77, 0.18));
  o.pcLight = new THREE.PointLight('#bcd6ff', 0, 2.2, 2); o.pcLight.position.set(2.1, 1.1, -1.7); scene.add(o.pcLight);
  const dch = chair('#a3714c'); dch.position.set(2.1, 0, -1.6); dch.rotation.y = Math.PI; scene.add(dch);
  o.desk = desk;
  // Christmas tree + presents (back-left corner)
  o.tree = PR.xmasTree(); o.tree.position.set(-2.3, 0, -1.9); scene.add(o.tree);
  o.presents = new THREE.Group(); scene.add(o.presents);
  [[-1.85, -1.55, 0.3, 0.2, 0.25, '#C9473A'], [-2.0, -1.25, 0.22, 0.16, 0.22, '#4F86C6'], [-1.6, -1.85, 0.26, 0.3, 0.2, '#4E9A62'], [-1.55, -1.35, 0.18, 0.14, 0.18, '#E0A93A'], [-2.35, -1.35, 0.2, 0.24, 0.2, '#7a5aa8']].forEach(([x, z, w, h, d, c], i) => { const p = PR.present(w, h, d, c); p.position.set(x, 0, z); p.rotation.y = i * 0.7; o.presents.add(p); });
  // lamp, shelf, plant, photos
  const lamp = lampSmall(true); lamp.position.set(2.55, 0.6, -0.9); lamp.scale.setScalar(1.3); scene.add(lamp); scene.add(at(box(0.4, 0.6, 0.4, mat('#9a6a47', 0.6), 0.02), 2.55, 0.3, -0.9));
  const pl = plant(1.0); pl.position.set(-1.3, 0, -2.2); scene.add(pl);
  [[0.7, 1.75, '#C8643C'], [1.05, 1.62, '#4F86C6'], [1.35, 1.8, '#8FB39A']].forEach(([x, y, c], i) => { const f = poster(0.24, 0.3, (q, w, h) => { q.fillStyle = '#efe6d6'; q.fillRect(0, 0, w, h); q.fillStyle = c; q.fillRect(w * 0.12, h * 0.1, w * 0.76, h * 0.8); q.fillStyle = '#111'; q.beginPath(); q.arc(w / 2, h * 0.45, w * 0.18, 0, TAU); q.fill(); }, 'photo' + i); f.position.set(x, y, -2.59); scene.add(f); });
  // extras
  o.laptop = PR.laptop(); o.laptop.position.set(-0.4, 0.44, 0.1); o.laptop.rotation.y = Math.PI / 2; scene.add(o.laptop);
  o.chart = PR.chartPaper(); o.chart.rotation.x = -Math.PI / 2; o.chart.position.set(-0.4, 0.442, -0.2); o.chart.rotation.z = Math.PI / 2; scene.add(o.chart);
  o.cam = PR.camcorder(); scene.add(o.cam);
  o.phone = PR.flipPhone(); scene.add(o.phone);
  o.book = PR.futureBook({ open: 0 }); scene.add(o.book);
  o.bags = new THREE.Group(); scene.add(o.bags);
  const bagM = mat('#1c1f22', 0.3, { metalness: 0.1 }), r = mulberry(17);
  for (let i = 0; i < 7; i++) { const b = sph(0.28, bagM, 18, 14); b.scale.set(1, 1.1 + r() * 0.3, 0.9); b.position.set(-1.2 + (i % 4) * 0.5 + r() * 0.1, 0.3, 0.6 + Math.floor(i / 4) * 0.45); const tie = cyl(0.04, 0.02, 0.1, bagM, 8); tie.position.set(b.position.x, 0.66, b.position.z); o.bags.add(b, tie); }
  o.you = CAST.you(); o.mum = CAST.mum(); o.nana = CAST.nana(); o.theo = CAST.theo();
  o.people = { you: o.you, mum: o.mum, nana: o.nana, theo: o.theo };
  for (const P of Object.values(o.people)) scene.add(P.root);
  const rig = o.rig;
  o.mood = (m) => {
    const n = m === 'night', e = m === 'eve';
    rig.sun.color.set(n ? '#7f95d6' : e ? '#ff9a5a' : '#ffd6a0'); rig.sun.intensity = n ? 0.2 : e ? 3.0 : 3.6;
    rig.hemi.intensity = n ? 0.1 : e ? 0.6 : 0.95; rig.fills[0].intensity = n ? 0.4 : 1.6; rig.fills[1].intensity = n ? 2.2 : 0.6;
    scene.environmentIntensity = n ? 0.08 : 0.35;
    const sk = n ? night : e ? dusk : day; scene.traverse(x => { if (x.isMesh && x.material && x.material.map && (x.material.map === day || x.material.map === night || x.material.map === dusk)) x.material.map = sk; });
    o.grade = n ? 'night' : e ? 'payoff' : 'day';
  };
  o.reset = () => {
    o.mood('day'); o.tvLight.intensity = 0; o.pcLight.intensity = 0; rig.fills[2].intensity = 0;
    hideAll(o, ['tree', 'presents', 'laptop', 'chart', 'cam', 'phone', 'book', 'bags']);
    o.tv.screen('off', (x, w, h) => { x.fillStyle = '#1d2226'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,0.06)'; x.fillRect(0, 0, w, h * 0.4); });
    o.monitor.screen('off', (x, w, h) => { x.fillStyle = '#1d2226'; x.fillRect(0, 0, w, h); });
    for (const P of Object.values(o.people)) P.root.visible = false;
  };
  return o;
}
export const SOFA_SEAT = (k) => [1.0, 0.1, -0.1 + k * 0.45];      // k = -1 .. 1 along the sofa; facing -x

// ============================================================== STAGE (the phone reveal; anonymous silhouette)
export function stageSet() {
  const scene = new THREE.Scene(); scene.background = C3('#05060a');
  const o = { scene };
  scene.add(at(box(14, 0.1, 14, mat('#121318', 0.6), 0), 0, -0.05, 0));
  scene.add(at(box(9, 0.5, 3.2, mat('#1b1c22', 0.35), 0.02), 0, 0.25, -2.6));
  o.screen = PR.liveTex(1280, 720);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.05), new THREE.MeshBasicMaterial({ map: o.screen.tex, color: C3('#ffffff').multiplyScalar(1.15), toneMapped: false })); scr.position.set(0, 2.85, -4.1); scene.add(scr);
  o.screen.draw('glow', (x, w, h) => {
    x.fillStyle = rg(x, w / 2, h / 2, 0, w * 0.6, [[0, '#3a4e78'], [1, '#05070d']]); x.fillRect(0, 0, w, h);
    x.save(); x.translate(w / 2, h / 2); x.fillStyle = '#c4c8ce'; rr(x, -78, -150, 156, 300, 26); x.fill(); x.fillStyle = '#0b0b0e'; rr(x, -72, -144, 144, 288, 22); x.fill();
    const g = x.createLinearGradient(0, -110, 0, 110); g.addColorStop(0, '#2a5fa8'); g.addColorStop(1, '#7a3fa8'); x.fillStyle = g; rr(x, -62, -112, 124, 212, 6); x.fill();
    const cols = ['#E0A93A', '#4E9A62', '#C9473A', '#4F86C6', '#f2f2f2', '#8FB39A', '#d98a3a', '#7aa6c2', '#b8506a', '#E9B949', '#5aa0a0', '#a87ac8'];
    cols.forEach((c, i) => { x.fillStyle = c; rr(x, -52 + (i % 4) * 27, -100 + Math.floor(i / 4) * 32, 20, 20, 5); x.fill(); });
    x.fillStyle = '#2a2a2e'; x.beginPath(); x.arc(0, 124, 11, 0, TAU); x.fill(); x.restore();
  });
  o.rig = lightRig(scene, { sun: { dir: [0, 1.2, -1.0], col: '#cfe0ff', int: 2.0, target: [0, 0.5, -2.2], area: 6 }, sky: ['#3a4a6a', '#05060a', 0.25],
    fill: [{ pos: [0, 2.5, -3.6], col: '#9fb8ff', int: 6, dist: 6 }, { pos: [0, 3.5, 1.5], col: '#ffffff', int: 0.6, dist: 8 }], envInt: 0.05 });
  // spot cone (fake volumetric)
  const cone = new THREE.Mesh(new THREE.ConeGeometry(1.2, 4.2, 32, 1, true), new THREE.MeshBasicMaterial({ color: C3('#cfe0ff'), transparent: true, opacity: 0.06, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  cone.position.set(0, 2.6, -2.4); scene.add(cone);
  o.man = W3.makePerson({ col: '#111111', kind: 'jumper', silhouette: true, s: 1.25, seed: 91 }); scene.add(o.man.root);
  o.slab = PR.glassPhone(); o.man.hold(o.slab, 1); o.slab.rotation.set(-1.45, 0, 0); o.slab.position.set(0, -0.06, 0.05); o.slab.scale.setScalar(1.6);
  o.slabLight = new THREE.PointLight('#bcd6ff', 0, 2, 2); scene.add(o.slabLight);
  // audience: simple dark figures (heads + shoulders), some raising cameras
  o.flashes = [];
  const am = mat('#16171c', 0.7), hm = mat('#0b0b0e', 0.4), r = mulberry(55);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 12; i++) {
    const x = -4.2 + i * 0.75 + (row % 2) * 0.35 + (r() - 0.5) * 0.1, z = 0.6 + row * 0.75, y = 0.62 + row * 0.12;
    const b = shadowy(new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.3, 4, 10), am)); b.position.set(x, y, z); scene.add(b);
    const h = sph(0.16, hm, 14, 10); h.position.set(x, y + 0.42, z); scene.add(h);
    if (r() < 0.22) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.07), basic('#ffffff', 6)); f.position.set(x + 0.1, y + 0.62, z - 0.12); f.userData.ph = r() * 3; scene.add(f); o.flashes.push(f); }
  }
  o.mood = () => {}; o.grade = 'none';
  o.reset = () => {};
  return o;
}

// ============================================================== STREET (night: the book queue; day: your front door)
export function streetSet() {
  const scene = new THREE.Scene(); scene.background = C3('#0e1430');
  const o = { scene };
  const day = skyTex('day'), night = skyTex('night');
  scene.add(at(box(40, 0.1, 30, mat('#2b2d33', 0.9), 0), 0, -0.05, 0));
  scene.add(at(box(40, 0.14, 3.2, mat('#8d8a84', 0.85, { map: T2.tile('#9a978f', '#8a877f') }), 0.01), 0, 0.07, -1.4));
  for (let i = -8; i <= 8; i++) scene.add(at(box(1.2, 0.012, 0.12, mat('#e9e2c8', 0.6), 0), i * 2.4, 0.006, 2.2));
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(60, 22), new THREE.MeshBasicMaterial({ map: night })); sky.position.set(0, 8, -12); scene.add(sky); o.sky = sky;
  // buildings along z = -3.2: bookshop (x -2..2), houses either side, your house + red door at x = 6.5
  const bld = (x, w, h, col, roof = '#6b4a3a') => { scene.add(at(box(w, h, 1.6, mat(col, 0.85), 0.01), x, h / 2, -3.8)); scene.add(at(box(w + 0.2, 0.25, 1.8, mat(roof, 0.8), 0.02), x, h + 0.1, -3.8)); };
  bld(0, 4.4, 4.2, '#8a5a48'); bld(-5, 5.2, 5.0, '#a8765a'); bld(5.4, 4.2, 4.6, '#c9a27a'); bld(9.8, 4.4, 4.4, '#9a6e58'); bld(-10, 4.8, 4.8, '#b48a68');
  // shop window glow + sign
  o.shopWin = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.6), new THREE.MeshBasicMaterial({ toneMapped: false, color: C3('#ffffff').multiplyScalar(1.6), map: tex('shopwin', 640, 400, (x, w, h) => {
    x.fillStyle = '#f3c97a'; x.fillRect(0, 0, w, h); const r = mulberry(6);
    for (let s = 0; s < 3; s++) for (let i = 0; i < 9; i++) { x.fillStyle = ['#7a3a5a', '#2E4A7A', '#3f6b4a', '#8a5a2a', '#5a2a3a'][Math.floor(r() * 5)]; x.fillRect(40 + i * 64, 90 + s * 110, 50, 80); x.fillStyle = 'rgba(255,230,150,0.6)'; x.fillRect(48 + i * 64, 110 + s * 110, 34, 8); }
    x.fillStyle = '#fff'; x.beginPath(); x.arc(w - 70, 60, 42, 0, TAU); x.fill(); x.strokeStyle = '#222'; x.lineWidth = 6; x.beginPath(); x.moveTo(w - 70, 60); x.lineTo(w - 70, 26); x.moveTo(w - 70, 60); x.lineTo(w - 76, 28); x.stroke();
    x.fillStyle = '#C9473A'; x.fillRect(30, 18, 360, 50); x.fillStyle = '#fff'; x.font = '900 34px Montserrat'; x.fillText('FRESH BREAD', 42, 56);
  }) }));
  o.shopWin.position.set(0, 1.25, -2.99); scene.add(o.shopWin);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.45), new THREE.MeshBasicMaterial({ toneMapped: false, color: C3('#ffffff').multiplyScalar(1.3), map: tex('booksign', 512, 96, (x, w, h) => { x.fillStyle = '#2E4A7A'; x.fillRect(0, 0, w, h); x.fillStyle = '#F3E6CF'; x.font = '900 60px Montserrat'; x.textAlign = 'center'; x.fillText('CORNER SHOP', w / 2, 70); }) }));
  sign.position.set(0, 2.5, -2.98); scene.add(sign);
  // house windows (lit at night) and your front door
  const winM = new THREE.MeshBasicMaterial({ color: C3('#ffd27a').multiplyScalar(1.4), toneMapped: false }); o.winM = winM;
  for (const [x, y] of [[-6.2, 1.6], [-3.8, 1.6], [-6.2, 3.4], [-3.8, 3.4], [4.4, 3.0], [6.4, 3.0], [4.4, 1.4], [9.0, 1.5], [10.6, 1.5], [9.8, 3.2], [-10.8, 2.0], [-9.2, 3.5]]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.9), winM); w.position.set(x, y, -2.99); scene.add(w); }
  const door = new THREE.Group(); door.position.set(6.6, 0, -2.98); scene.add(door);
  door.add(at(box(1.0, 2.05, 0.06, mat('#B03A2E', 0.4), 0.02), 0, 1.13, 0)); door.add(at(sph(0.035, mat('#d8b36a', 0.3, { metalness: 0.8 }), 10, 8), 0.35, 1.1, 0.05));
  door.add(at(box(1.4, 0.14, 0.5, mat('#9a978f', 0.8), 0.01), 0, 0.14, 0.2)); door.add(at(box(0.3, 0.06, 0.02, mat('#d8b36a', 0.3, { metalness: 0.8 }), 0.005), 0, 1.5, 0.04));
  o.door = door;
  // lamp posts
  o.lampLights = [];
  for (const x of [-3.2, 3.4, 9.0]) {
    scene.add(at(cyl(0.05, 0.07, 3.6, mat('#2a2d33', 0.5, { metalness: 0.5 }), 10), x, 1.8, -0.4));
    scene.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), basic('#ffd9a0', 4)), x, 3.65, -0.4));
    const L = new THREE.PointLight('#ffc98a', 3, 7, 2); L.position.set(x, 3.4, -0.2); scene.add(L); o.lampLights.push(L);
  }
  o.shopLight = new THREE.PointLight('#ffcf8a', 4, 6, 2); o.shopLight.position.set(0, 1.4, -2.2); scene.add(o.shopLight);
  o.rig = lightRig(scene, { sun: { dir: [-0.6, 1.0, 0.8], col: '#8fa6e8', int: 0.5, target: [0, 0, -1], area: 9 }, sky: ['#3a4a7a', '#14141c', 0.25], envInt: 0.05 });
  // queue + Theo; you; car for leaving home
  o.theo = CAST.theo(); o.you = CAST.you(); o.mum = CAST.mum(); o.adultYou = CAST.youAdult({ s: 1.16 });
  o.q = [CAST.adult(1), CAST.kid(2), CAST.adult(3), CAST.kid(4), CAST.adult(5), CAST.kid(6), CAST.adult(0, { kind: 'coat', col: '#4a5a7a' }), CAST.adult(4, { acc: ['ponytail'], kind: 'jumper' }), CAST.adult(2, { acc: ['beard'] }), CAST.adult(5, { acc: ['bun'], kind: 'cardigan', col: '#b8506a' })];
  streetExtras(scene, o);
  o.people = { theo: o.theo, you: o.you, mum: o.mum, adultYou: o.adultYou }; o.q.forEach((p, i) => (o.people['q' + i] = p));
  for (const P of Object.values(o.people)) scene.add(P.root);
  o.ball = PR.football(); scene.add(o.ball);
  o.bookTheo = box(0.16, 0.05, 0.24, mat('#5a2a3a', 0.6), 0.01); scene.add(o.bookTheo);
  o.car = carMesh('#4F86C6'); scene.add(o.car);
  o.boxes = new THREE.Group(); [[0, 0.6, 0.35, '#c9a77a'], [0.4, 0.55, 0.3, '#b8966a'], [-0.35, 0.62, 0.28, '#d0b088']].forEach(([x, y, s, c]) => o.boxes.add(at(box(s, s * 0.8, s, mat(c, 0.85), 0.01), x, y, -0.1))); o.car.add(o.boxes);
  const rig = o.rig;
  o.mood = (m) => {
    const n = m === 'night';
    rig.sun.color.set(n ? '#8fa6e8' : '#ffe2b8'); rig.sun.intensity = n ? 0.5 : 3.8; rig.hemi.intensity = n ? 0.25 : 1.15; rig.hemi.color.set(n ? '#3a4a7a' : '#dfeaf6');
    scene.environmentIntensity = n ? 0.05 : 0.35; scene.background.set(n ? '#0e1430' : '#a9cbe8'); sky.material.map = n ? night : day;
    winM.color.copy(C3(n ? '#ffd27a' : '#9fb8cc').multiplyScalar(n ? 1.4 : 0.8)); o.lampLights.forEach(L => (L.intensity = n ? 3 : 0)); o.shopLight.intensity = n ? 4 : 0;
    o.grade = n ? 'night' : 'day'; o.gamt = n ? 0.25 : 0.35;
  };
  o.reset = () => { o.mood('day'); for (const P of Object.values(o.people)) P.root.visible = false; hideAll(o, ['ball', 'bookTheo', 'car', 'bus']); o.car.position.set(0, 0, 0); };
  return o;
}
export function carMesh(col = '#4F86C6') {
  const g = new THREE.Group(), body = mat(col, 0.3, { metalness: 0.3 }), glass = mat('#1d2a38', 0.1, { metalness: 0.4 });
  g.add(at(box(3.4, 0.6, 1.6, body, 0.18), 0, 0.55, 0));
  g.add(at(box(2.0, 0.5, 1.45, glass, 0.14), -0.2, 1.05, 0));
  g.add(at(box(1.9, 0.06, 1.4, body, 0.03), -0.2, 1.3, 0));
  for (const [x, z] of [[-1.1, 0.75], [1.1, 0.75], [-1.1, -0.75], [1.1, -0.75]]) { const w = cyl(0.32, 0.32, 0.22, mat('#1a1a1e', 0.7), 20); w.rotation.x = Math.PI / 2; w.position.set(x, 0.32, z); g.add(w); const hub = cyl(0.16, 0.16, 0.23, mat('#b9bec6', 0.3, { metalness: 0.8 }), 16); hub.rotation.x = Math.PI / 2; hub.position.set(x, 0.32, z); g.add(hub); }
  for (const z of [-0.55, 0.55]) { const hl = new THREE.Mesh(new THREE.CircleGeometry(0.1, 14), basic('#fff6d8', 2.5)); hl.rotation.y = Math.PI / 2; hl.position.set(1.71, 0.62, z); g.add(hl); }
  return g;
}

// ============================================================== THE TIP (landfill and recycling centre, overcast)
export function tipSet() {
  const scene = new THREE.Scene(); scene.background = C3('#b9c1c8');
  const o = { scene };
  scene.fog = new THREE.Fog('#b9c1c8', 14, 40);
  scene.add(at(box(80, 0.1, 80, mat('#ffffff', 0.95, { map: T2.carpet('#8d8576') }), 0), 0, -0.05, 0));
  o.rig = lightRig(scene, { sun: { dir: [0.4, 1.6, 0.6], col: '#eef2f6', int: 2.0, target: [0, 0, -4], area: 12 }, sky: ['#dfe6ec', '#6f6a5e', 1.5], envInt: 0.4 });
  // the mountain of rubbish
  const hillM = mat('#5e5446', 0.95), r = mulberry(77);
  const hill = sph(1, hillM, 40, 24); hill.scale.set(9, 4.2, 6); hill.position.set(0, -0.6, -9); scene.add(hill);
  const hill2 = sph(1, hillM, 32, 20); hill2.scale.set(6, 3, 4); hill2.position.set(-8, -0.6, -12); scene.add(hill2);
  const junkCols = ['#1c1f22', '#2a2d31', '#3a5a8a', '#8a6a4a', '#c9a77a', '#9a3a2a', '#d9d4c8', '#4E9A62', '#6d7480', '#e0b84a'];
  for (let i = 0; i < 150; i++) {
    const a = r() * TAU, rad = Math.sqrt(r()), px = Math.cos(a) * rad * 8.4, pz = -9 + Math.sin(a) * rad * 5.6;
    const nx = px / 9, nz = (pz + 9) / 6, py = -0.6 + 4.2 * Math.sqrt(Math.max(0, 1 - nx * nx - nz * nz));
    const kind = r(), col = junkCols[Math.floor(r() * junkCols.length)];
    let m;
    if (kind < 0.4) { m = sph(0.25 + r() * 0.25, mat(r() < 0.7 ? '#1c1f22' : '#2d4a2d', 0.3), 12, 10); m.scale.y = 0.75; }
    else if (kind < 0.75) m = box(0.2 + r() * 0.6, 0.15 + r() * 0.4, 0.2 + r() * 0.5, mat(col, 0.8), 0.02, 1);
    else m = cyl(0.04, 0.04, 0.6 + r() * 1.0, mat(col, 0.7), 8);
    m.position.set(px, py, pz); m.rotation.set(r() * 3, r() * 3, r() * 3); scene.add(m);
  }
  o.crt = box(0.42, 0.36, 0.4, mat('#d9d4c8', 0.5), 0.05); o.crt.position.set(1.6, 2.9, -5.6); o.crt.rotation.set(0.4, -0.5, 0.2); scene.add(o.crt);
  // skips with signs
  const skip = (x, z, col, label) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    const m = mat(col, 0.55, { metalness: 0.2 });
    g.add(at(box(3.2, 0.1, 1.6, m, 0.01), 0, 0.05, 0));
    g.add(at(box(3.2, 1.3, 0.08, m, 0.01), 0, 0.7, 0.78)); g.add(at(box(3.2, 1.3, 0.08, m, 0.01), 0, 0.7, -0.78));
    const e1 = box(0.08, 1.3, 1.6, m, 0.01); e1.position.set(-1.6, 0.7, 0); e1.rotation.z = 0.25; g.add(e1); const e2 = e1.clone(); e2.position.x = 1.6; e2.rotation.z = -0.25; g.add(e2);
    for (let i = 0; i < 9; i++) g.add(at(box(0.3 + r() * 0.4, 0.2 + r() * 0.3, 0.3 + r() * 0.3, mat(junkCols[i % junkCols.length], 0.8), 0.02, 1), -1.1 + r() * 2.2, 1.1 + r() * 0.3, -0.4 + r() * 0.8));
    const s = poster(1.4, 0.4, (q, w, h) => { q.fillStyle = '#f6f2ea'; q.fillRect(0, 0, w, h); q.fillStyle = '#2a1d14'; q.font = `900 ${h * 0.45}px Montserrat`; q.textAlign = 'center'; q.fillText(label, w / 2, h * 0.68); }, 'skip' + label);
    s.position.set(0, 0.85, 0.83); g.add(s);
    return g;
  };
  skip(-4.2, -1.8, '#3f7a4a', 'GENERAL WASTE'); skip(4.6, -2.2, '#d9a83a', 'ELECTRICALS'); skip(-9.5, -3.2, '#3f6a9a', 'WOOD');
  // digger
  const dg = new THREE.Group(); dg.position.set(5.5, 0, -7.5); dg.rotation.y = -0.6; scene.add(dg); o.digger = dg;
  const ym = mat('#E0A93A', 0.45);
  dg.add(at(box(2.2, 0.5, 1.6, mat('#2a2d31', 0.8), 0.05), 0, 0.35, 0)); dg.add(at(box(1.6, 1.1, 1.4, ym, 0.08), -0.2, 1.15, 0)); dg.add(at(box(0.9, 0.9, 1.2, mat('#1d2a38', 0.1), 0.05), -0.5, 2.0, 0));
  const arm = new THREE.Group(); arm.position.set(0.6, 1.4, 0); dg.add(arm); arm.rotation.z = 0.5;
  arm.add(at(box(2.4, 0.25, 0.25, ym, 0.04), 1.2, 0, 0)); const bucket = box(0.6, 0.5, 0.8, mat('#3a3a3a', 0.6), 0.05); bucket.position.set(2.5, -0.3, 0); arm.add(bucket); o.arm = arm;
  // fence
  for (let i = 0; i < 16; i++) scene.add(at(box(0.08, 1.6, 0.08, mat('#6d7480', 0.5, { metalness: 0.5 }), 0.01), -12 + i * 1.6, 0.8, 3.5));
  // birds (simple dark Vs)
  o.gulls = [];
  for (let i = 0; i < 7; i++) { const g = new THREE.Group(); const wM = mat('#f2f2f0', 0.6); const w1 = box(0.4, 0.02, 0.1, wM, 0.01), w2 = w1.clone(); w1.position.x = -0.18; w2.position.x = 0.18; g.add(w1, w2); g.add(at(sph(0.07, wM, 8, 6), 0, 0, 0)); g.userData = { w1, w2, ph: i * 1.7, r: 3 + i * 0.8, h: 5 + (i % 3) * 1.2, cx: -2 + i * 0.7 }; scene.add(g); o.gulls.push(g); }
  o.car = carMesh('#4F86C6'); scene.add(o.car);
  o.you = CAST.youAdult({ s: 1.16 }); o.wales = W3.makePerson({ col: '#3a3d44', kind: 'coat', s: 1.2, seed: 81, legCol: '#2a2d31' });
  o.people = { you: o.you, wales: o.wales }; for (const P of Object.values(o.people)) scene.add(P.root);
  o.drive = box(0.14, 0.03, 0.1, mat('#6d7480', 0.3, { metalness: 0.7 }), 0.008); scene.add(o.drive);
  o.mathsBook = PR.schoolBook('MATHS'); scene.add(o.mathsBook);
  o.stick = PR.memoryStick(); scene.add(o.stick);
  o.mood = () => {}; o.grade = 'tension'; o.gamt = 0.35;
  o.tick = (T) => { o.gulls.forEach(g => { const u = g.userData, a = T * 0.35 + u.ph; g.position.set(u.cx + Math.cos(a) * u.r, u.h + Math.sin(T * 0.7 + u.ph) * 0.3, -6 + Math.sin(a) * u.r * 0.6); g.rotation.y = -a; const f = Math.sin(T * 7 + u.ph) * 0.4; u.w1.rotation.z = f; u.w2.rotation.z = -f; }); };
  o.reset = () => { for (const P of Object.values(o.people)) P.root.visible = false; hideAll(o, ['drive', 'mathsBook', 'stick']); o.car.visible = true; o.car.position.set(-1.5, 0, 1.2); o.car.rotation.y = 0.3; };
  return o;
}

// ============================================================== DORM (university room, evening)
export function dormSet() {
  const scene = new THREE.Scene(); scene.background = C3('#1a1410');
  const o = { scene };
  scene.add(roomShell({ w: 3.8, d: 3.6, h: 2.5, wall: mat('#ffffff', 0.95, { map: T2.paint('#d8dde4') }), floor: mat('#ffffff', 0.9, { map: T2.carpet('#7a7f8a') }),
    walls: ['back', 'left', 'right'], windows: [{ wall: 'back', c: 0.6, y0: 1.0, w: 1.2, h: 1.1 }], sky: 'dusk', skirting: '#c9ced6' }));
  o.rig = lightRig(scene, { sun: { dir: [0.3, 0.6, -1.0], col: '#ff9a5a', int: 2.2, target: [0, 0, 0], area: 4 }, sky: ['#c9d2e8', '#5a5048', 0.6],
    fill: [{ pos: [-1.2, 1.3, -1.0], col: '#ffc27a', int: 2.0, dist: 3.5 }, { pos: [0.5, 2.0, 1.0], col: '#ffe2c0', int: 0.8, dist: 5 }] });
  const bed = new THREE.Group(); bed.position.set(-1.1, 0, -0.6); scene.add(bed);
  bed.add(at(box(1.0, 0.4, 2.0, mat('#6d7480', 0.6), 0.03), 0, 0.2, 0)); bed.add(at(box(0.98, 0.14, 1.9, mat('#4E9A62', 0.9), 0.06), 0, 0.47, 0.02)); bed.add(at(box(0.7, 0.12, 0.35, mat('#fbf8f1', 0.95), 0.05), 0, 0.58, -0.75));
  const desk = new THREE.Group(); desk.position.set(1.2, 0, -1.4); scene.add(desk);
  desk.add(at(box(1.2, 0.04, 0.6, mat('#b98a5e', 0.55), 0.01), 0, 0.74, 0)); for (const dx of [-0.55, 0.55]) desk.add(at(box(0.04, 0.72, 0.55, mat('#6d7480', 0.5), 0.01), dx, 0.36, 0));
  const lp = PR.laptop('#3a3e47'); lp.position.set(0, 0.76, 0); desk.add(lp); lp.screen('dorm', (x, w, h) => { x.fillStyle = '#26324f'; x.fillRect(0, 0, w, h); x.fillStyle = '#4F86C6'; x.fillRect(0, 0, w, 30); x.fillStyle = '#e8eef6'; for (let i = 0; i < 6; i++) x.fillRect(30, 60 + i * 40, 300 - (i % 3) * 60, 18); });
  const lamp = lampSmall(true); lamp.position.set(-0.45, 0.76, -0.1); desk.add(lamp);
  [[0.9, 0.2, 1.0, 0.45], [1.35, 0.17, 1.2, 0.35], [-0.2, 0.22, 0.9, 0.4]].forEach(([x, y, z, s]) => scene.add(at(box(s, s * 0.8, s, mat('#c9a77a', 0.85), 0.01), x, s * 0.4, z)));
  const ps = poster(0.7, 0.5, (x, w, h) => { x.fillStyle = '#26324f'; x.fillRect(0, 0, w, h); x.fillStyle = '#E0A93A'; x.font = `900 ${w * 0.12}px Montserrat`; x.textAlign = 'center'; x.fillText('FRESHERS', w / 2, h * 0.45); x.fillStyle = '#fff'; x.font = `700 ${w * 0.07}px Montserrat`; x.fillText('WEEK 2013', w / 2, h * 0.72); }, 'freshers');
  ps.position.set(-0.9, 1.6, -1.79); scene.add(ps);
  o.you = CAST.youAdult({ s: 1.16 }); scene.add(o.you.root);
  o.phone = PR.flipPhone(); o.you.hold(o.phone, 1); o.phone.rotation.set(-1.3, 0, 1.5); o.phone.position.set(0.02, -0.02, 0.0); o.phone.scale.setScalar(1.1);
  o.people = { you: o.you };
  o.mood = () => {}; o.grade = 'payoff'; o.gamt = 0.25;
  o.reset = () => {};
  return o;
}

// ============================================================== DOCTOR'S ROOM
export function doctorSet() {
  const scene = new THREE.Scene(); scene.background = C3('#1a1410');
  const o = { scene };
  scene.add(roomShell({ w: 4.8, d: 4.2, h: 2.6, wall: mat('#ffffff', 0.95, { map: T2.paint('#cfe3e0') }), floor: mat('#ffffff', 0.4, { map: T2.tile('#e2e6e4', '#c8d0cc') }),
    walls: ['back', 'left', 'right'], windows: [{ wall: 'left', c: -0.8, y0: 1.0, w: 1.2, h: 1.1 }], sky: 'day', skirting: '#b9c9c6' }));
  o.rig = lightRig(scene, { sun: { dir: [-1.0, 0.8, 0.3], col: '#fff0d8', int: 3.4, target: [0, 0, 0], area: 4 }, sky: ['#f6faf9', '#8a8a80', 1.25],
    fill: [{ pos: [0.3, 2.4, 0.6], col: '#f4f8ff', int: 1.8, dist: 6 }] });
  const desk = new THREE.Group(); desk.position.set(0.5, 0, -1.2); scene.add(desk);
  desk.add(at(box(1.5, 0.05, 0.75, mat('#e9e2d6', 0.4), 0.01), 0, 0.75, 0)); desk.add(at(box(0.5, 0.72, 0.7, mat('#cfd4d8', 0.5), 0.01), 0.45, 0.37, 0)); desk.add(at(box(0.05, 0.72, 0.7, mat('#cfd4d8', 0.5), 0.01), -0.7, 0.37, 0));
  o.bp = PR.bpMonitor(); o.bp.position.set(-0.25, 0.775, 0.1); o.bp.rotation.y = 0.5; desk.add(o.bp);
  const mon = box(0.5, 0.32, 0.03, mat('#2a2d31', 0.4), 0.01); mon.position.set(0.35, 1.05, -0.15); desk.add(mon);
  const ms = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.28), basic('#9fc4e8', 1)); ms.position.set(0.35, 1.05, -0.133); desk.add(ms);
  desk.add(at(box(0.06, 0.16, 0.06, mat('#2a2d31', 0.4), 0.01), 0.35, 0.86, -0.15));
  // examination couch, eye chart, cabinet
  scene.add(at(box(0.7, 0.55, 1.9, mat('#6d7480', 0.4), 0.03), 1.9, 0.3, 0.6)); scene.add(at(box(0.7, 0.1, 1.9, mat('#5a8ad0', 0.5), 0.05), 1.9, 0.6, 0.6));
  const chart = poster(0.5, 0.75, (x, w, h) => { x.fillStyle = '#fbfbf8'; x.fillRect(0, 0, w, h); x.fillStyle = '#222'; x.textAlign = 'center'; ['E', 'F P', 'T O Z', 'L P E D', 'P E C F D'].forEach((s, i) => { x.font = `700 ${w * (0.28 - i * 0.05)}px Inter`; x.fillText(s, w / 2, h * (0.18 + i * 0.17)); }); }, 'eyechart');
  chart.position.set(-1.0, 1.55, -2.09); scene.add(chart);
  scene.add(at(box(0.5, 1.8, 0.5, mat('#e9ecef', 0.4), 0.02), 2.1, 0.9, -1.7));
  const ch1 = chair('#5a8ad0', '#6d7480'); ch1.position.set(0.2, 0, -0.2); scene.add(ch1);
  const ch2 = chair('#5a8ad0', '#6d7480'); ch2.position.set(1.15, 0, -1.85); ch2.rotation.y = 0; scene.add(ch2);
  o.doctor = CAST.adult(2, { kind: 'labcoat', col: '#f2f2ef', seed: 71, s: 1.2, acc: ['glasses'], iris: '#3a5a7a' });
  o.nana = CAST.nana({ kind: 'coat', col: '#7A4E6E' });
  o.you = CAST.youAdult({ s: 1.16 });
  o.people = { doctor: o.doctor, nana: o.nana, you: o.you }; for (const P of Object.values(o.people)) scene.add(P.root);
  o.mood = () => {}; o.grade = 'day';
  o.reset = () => {};
  return o;
}

// ============================================================== TABLETOP (close-up inserts: the book, money, pizza, coins)
export function tableSet() {
  const scene = new THREE.Scene(); scene.background = C3('#140f0b');
  const o = { scene };
  scene.add(roomShell({ w: 5, d: 4, h: 2.6, wall: mat('#ffffff', 0.95, { map: T2.paint('#6b5a48') }), floor: mat('#ffffff', 0.8, { map: T2.wood('#7a5236') }), walls: ['back', 'left', 'right'], windows: [] }));
  o.rig = lightRig(scene, { sun: { dir: [-0.8, 1.6, 0.6], col: '#ffd6a0', int: 2.6, target: [0, 0.8, 0], area: 2.5 }, sky: ['#ffe8c8', '#4a3a2a', 0.55],
    fill: [{ pos: [-0.6, 1.5, 0.3], col: '#ffc27a', int: 2.2, dist: 3 }, { pos: [0.9, 1.2, 0.9], col: '#ffe8c8', int: 0.8, dist: 4 }], envInt: 0.3 });
  const top = box(2.2, 0.06, 1.3, mat('#ffffff', 0.5, { map: T2.wood('#a8704a', 13) }), 0.02); top.position.set(0, 0.77, 0); scene.add(top);
  for (const [x, z] of [[-1.0, -0.55], [1.0, -0.55], [-1.0, 0.55], [1.0, 0.55]]) scene.add(at(box(0.07, 0.74, 0.07, mat('#704529', 0.6), 0.01), x, 0.37, z));
  const lamp = lampSmall(true); lamp.position.set(-0.85, 0.8, -0.45); lamp.scale.setScalar(1.4); scene.add(lamp);
  // shelves behind (out of focus)
  for (let i = 0; i < 3; i++) { scene.add(at(box(2.4, 0.04, 0.3, mat('#8A5A3A', 0.6), 0.01), 0, 1.2 + i * 0.45, -1.85)); for (let k = 0; k < 10; k++) scene.add(at(box(0.06 + (k % 3) * 0.02, 0.28, 0.22, mat(['#C8643C', '#4F86C6', '#8FB39A', '#E0A93A', '#7a5aa8'][(k + i) % 5], 0.7), 0.01), -1.0 + k * 0.21, 1.36 + i * 0.45, -1.85)); }
  const Y = 0.8;
  o.Y = Y;
  o.book = PR.futureBook({ open: 1, page: 'p1' }); o.book.position.set(0, Y, 0); scene.add(o.book);
  o.coins = []; for (let i = 0; i < 5; i++) { const s = PR.coinStack(0.035); s.position.set(-0.4 + i * 0.2, Y, 0.1); scene.add(s); o.coins.push(s); }
  o.notes = new THREE.Group(); scene.add(o.notes); const rr2 = mulberry(5); for (let i = 0; i < 6; i++) { const n = PR.note(i); n.rotation.set(-Math.PI / 2, 0, (rr2() - 0.5) * 0.8); n.position.set(-0.2 + rr2() * 0.4, Y + 0.001 + i * 0.0008, -0.1 + rr2() * 0.2); o.notes.add(n); }
  o.pizzas = new THREE.Group(); scene.add(o.pizzas); [[-0.22, 0, 0.1], [0.22, 0.015, -0.15]].forEach(([x, y, r], i) => { const p = PR.pizzaBox(1); p.position.set(x, Y + y, i ? -0.05 : 0.1); p.rotation.y = r; o.pizzas.add(p); });
  o.laptop = PR.laptop(); o.laptop.position.set(0.1, Y, -0.1); o.laptop.lid.rotation.x = -0.3; scene.add(o.laptop);
  o.tin = PR.biscuitTin(); o.tin.position.set(0.1, Y, 0); scene.add(o.tin);
  o.mag = PR.magazine(); o.mag.position.set(0, Y, 0); scene.add(o.mag);
  o.chart = PR.chartPaper(); o.chart.rotation.x = -Math.PI / 2; o.chart.position.set(0, Y + 0.001, 0); scene.add(o.chart);
  o.flip = PR.flipPhone(); scene.add(o.flip);
  o.glass = PR.glassPhone(); scene.add(o.glass);
  o.stick = PR.memoryStick(); scene.add(o.stick); o.mathsBook = PR.schoolBook('MATHS'); scene.add(o.mathsBook);
  o.pills = PR.pillBox(); o.pills.position.set(0, Y, 0); scene.add(o.pills);
  o.bp = PR.bpMonitor(); o.bp.position.set(0, Y, 0); scene.add(o.bp);
  o.bowl = PR.fruitBowl(); o.bowl.position.set(0, Y, 0); scene.add(o.bowl);
  o.envl = PR.envelope('CHECK-UP'); o.envl.position.set(0, Y + 0.002, 0); scene.add(o.envl);
  o.pen = new THREE.Group(); { const b = cyl(0.007, 0.007, 0.14, mat('#1f3f8a', 0.35), 10); b.position.y = 0.07; o.pen.add(b); const t = shadowy(new THREE.Mesh(new THREE.ConeGeometry(0.007, 0.018, 10), mat('#c9c4b8', 0.3, { metalness: 0.6 }))); t.rotation.x = Math.PI; t.position.y = -0.009; o.pen.add(t); } scene.add(o.pen);
  o.feltTip = new THREE.Group(); { const b = cyl(0.009, 0.009, 0.13, mat('#4E9A62', 0.4), 10); b.position.y = 0.065; o.feltTip.add(b); const t = shadowy(new THREE.Mesh(new THREE.ConeGeometry(0.009, 0.02, 10), mat('#3f8a4e', 0.6))); t.rotation.x = Math.PI; t.position.y = -0.01; o.feltTip.add(t); } scene.add(o.feltTip);
  const handM = glossBlack; o.hand = sph(0.055, handM, 24, 18); scene.add(o.hand);
  o.mood = () => {}; o.grade = 'day';
  const all = ['book', 'notes', 'pizzas', 'laptop', 'tin', 'mag', 'chart', 'flip', 'glass', 'stick', 'mathsBook', 'pills', 'bp', 'bowl', 'envl', 'pen', 'feltTip', 'hand'];
  o.reset = () => { hideAll(o, all); o.coins.forEach(c => (c.visible = false)); o.book.position.set(0, Y, 0); o.book.rotation.set(0, 0, 0); };
  return o;
}

// ============================================================== props for this episode
function breadBag() {
  const g = new THREE.Group();
  const bag = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.22, 6, 16), new THREE.MeshStandardMaterial({ color: '#f4efe2', roughness: 0.25, transparent: true, opacity: 0.45, depthWrite: false }));
  bag.rotation.z = Math.PI / 2; bag.scale.set(1, 1, 0.85); bag.position.y = 0.08; g.add(bag);
  const slice = box(0.012, 0.11, 0.11, mat('#e9d2a2', 0.85), 0.01); slice.position.set(-0.1, 0.065, 0); g.add(slice);
  const crust = box(0.014, 0.115, 0.115, mat('#b07a3e', 0.8), 0.012); crust.position.set(-0.101, 0.065, 0); crust.scale.set(0.9, 1, 1); g.add(crust);
  const tie = box(0.01, 0.03, 0.05, mat('#E0A93A', 0.5), 0.004); tie.position.set(0.21, 0.08, 0); g.add(tie);
  g.add(at(box(0.08, 0.05, 0.07, new THREE.MeshStandardMaterial({ color: '#f4efe2', roughness: 0.3, transparent: true, opacity: 0.5, depthWrite: false }), 0.02), 0.26, 0.08, 0));
  return g;
}
function toastSlice() {
  const g = new THREE.Group();
  g.add(at(box(0.11, 0.012, 0.11, mat('#c98a42', 0.8), 0.01), 0, 0, 0));
  g.add(at(box(0.09, 0.013, 0.09, mat('#e0a95a', 0.8), 0.01), 0, 0.001, 0));
  return g;
}
function dinnerPlate() {
  const g = new THREE.Group();
  g.add(at(cyl(0.13, 0.1, 0.018, mat('#f6f2ea', 0.3), 32), 0, 0.009, 0));
  g.add(at(sph(0.045, mat('#e8d8a8', 0.7), 14, 10), -0.03, 0.03, 0.02));
  g.add(at(box(0.07, 0.025, 0.05, mat('#9a5a3a', 0.6), 0.012), 0.04, 0.03, -0.02));
  const r = mulberry(9); for (let i = 0; i < 9; i++) g.add(at(sph(0.011, mat('#5a9a4a', 0.5), 8, 6), 0.03 + r() * 0.04, 0.026, 0.03 + r() * 0.04));
  return g;
}
function puddingCup() {
  const g = new THREE.Group();
  g.add(at(cyl(0.04, 0.03, 0.06, mat('#f6f2ea', 0.4), 20), 0, 0.03, 0));
  g.add(at(cyl(0.037, 0.037, 0.004, mat('#5a3420', 0.5), 20), 0, 0.058, 0));
  const sp = box(0.008, 0.003, 0.11, mat('#c9ccd1', 0.25, { metalness: 0.7 }), 0.002); sp.position.set(0.02, 0.07, 0.03); sp.rotation.set(0.5, 0.4, 0); g.add(sp);
  return g;
}
function testPaper(i) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.8, map: tex('testpaper' + (i % 3), 256, 360, (x, w, h) => {
    x.fillStyle = '#fbf8f1'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a1d14'; x.font = '800 28px Montserrat'; x.fillText('MATHS TEST', 22, 44);
    x.font = '700 24px Inter'; ['1.', '2.', '3.', '4.'].forEach((q, k) => { x.fillText(q, 22, 100 + k * 64); x.fillStyle = 'rgba(80,120,190,0.45)'; x.fillRect(62, 104 + k * 64, w - 90, 2); x.fillStyle = '#2a1d14'; });
  }) });
  const pp = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.297), m); pp.rotation.x = -Math.PI / 2; pp.receiveShadow = true; pp.visible = false;
  return pp;
}
// bus stop, a bus, a front lawn with a mower, and the school gate further along the street
function streetExtras(scene, o) {
  const metal = mat('#3a4a5a', 0.4, { metalness: 0.5 }), glass = new THREE.MeshStandardMaterial({ color: '#cfe0ea', roughness: 0.05, transparent: true, opacity: 0.28, depthWrite: false });
  const st = new THREE.Group(); st.position.set(-6.4, 0.14, -2.3); scene.add(st); o.stop = st;
  for (const x of [-1.1, 1.1]) st.add(at(box(0.07, 2.3, 0.07, metal, 0.01), x, 1.15, -0.35));
  st.add(at(box(2.4, 1.6, 0.02, glass, 0), 0, 1.15, -0.4)); st.add(at(box(2.5, 0.08, 1.0, metal, 0.02), 0, 2.3, 0.05));
  st.add(at(box(1.8, 0.06, 0.3, mat('#8a5a3a', 0.6), 0.01), 0, 0.5, -0.2));
  const sign = poster(0.5, 0.5, (x, w, h) => { x.fillStyle = '#C9473A'; x.beginPath(); x.arc(w / 2, h / 2, w * 0.48, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.font = `900 ${w * 0.3}px Montserrat`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BUS', w / 2, h / 2 + 4); }, 'busstop');
  sign.position.set(1.45, 2.4, 0.1); st.add(sign); st.add(at(cyl(0.03, 0.03, 2.4, metal, 8), 1.45, 1.2, 0.05));
  // the bus (moves along x on the road)
  const bus = new THREE.Group(); scene.add(bus); o.bus = bus;
  const body = mat('#C9473A', 0.35, { metalness: 0.2 });
  // rear saloon (x -4.3 .. 3.1) is solid; the driver's cab (x 3.1 .. 4.3) is open behind glass so the driver shows
  bus.add(at(box(7.4, 2.2, 2.4, body, 0.18), -0.6, 1.45, 0));
  bus.add(at(box(7.42, 0.7, 2.42, mat('#1d2a38', 0.15, { metalness: 0.4 }), 0.05), -0.6, 1.95, 0));
  bus.add(at(box(1.2, 0.95, 2.4, body, 0.08), 3.7, 0.83, 0));
  bus.add(at(box(1.2, 0.3, 2.4, body, 0.08), 3.7, 2.41, 0));
  for (const z of [-1.15, 1.15]) for (const x of [3.18, 4.25]) bus.add(at(box(0.1, 1.0, 0.1, body, 0.02), x, 1.8, z));
  bus.add(at(box(1.15, 0.04, 2.3, mat('#3a3f48', 0.8), 0.01), 3.7, 1.3, 0));
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.98), glass); ws.rotation.y = Math.PI / 2; ws.position.set(4.31, 1.8, 0); bus.add(ws);
  for (const z of [-1.21, 1.21]) { const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.98), glass); sg.position.set(3.7, 1.8, z); bus.add(sg); }
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 8, 24), mat('#1a1a1e', 0.5)); wheel.position.set(4.0, 1.55, 0.45); wheel.rotation.set(0, Math.PI / 2, 0); wheel.rotation.x = -0.5; bus.add(wheel);
  bus.add(at(box(0.5, 0.5, 0.5, mat('#2a2d33', 0.7), 0.05), 3.45, 1.55, 0.45));
  for (const [x, z] of [[-2.9, 1.2], [2.9, 1.2], [-2.9, -1.2], [2.9, -1.2]]) { const w = cyl(0.48, 0.48, 0.3, mat('#1a1a1e', 0.7), 20); w.rotation.x = Math.PI / 2; w.position.set(x, 0.48, z); bus.add(w); }
  bus.add(at(box(0.04, 0.3, 1.2, basic('#ffd27a', 2), 0), 4.31, 2.62, 0));
  o.driver = CAST.adult(0, { kind: 'jumper', col: '#2E4A7A', acc: ['beard'] }); bus.add(o.driver.root); o.people && (o.people.driver = o.driver);
  // front lawn with a hedge and a mower (left of the bus stop)
  const lawn = box(3.0, 0.04, 1.7, mat('#ffffff', 0.95, { map: T2.carpet('#5f8f4a') }), 0.01); lawn.position.set(-10.6, 0.16, -2.15); scene.add(lawn);
  for (let i = 0; i < 9; i++) scene.add(at(sph(0.22, mat('#3f6b3a', 0.9), 12, 10), -11.9 + i * 0.32, 0.36, -1.32));
  const mw = new THREE.Group(); mw.position.set(-10.1, 0.18, -2.0); mw.rotation.y = 0.5; scene.add(mw); o.mower = mw;
  mw.add(at(box(0.45, 0.2, 0.55, mat('#C9473A', 0.4), 0.05), 0, 0.15, 0)); mw.add(at(box(0.22, 0.14, 0.22, mat('#2a2d33', 0.5), 0.03), 0, 0.31, 0.05));
  for (const [x, z] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]]) { const w = cyl(0.07, 0.07, 0.04, mat('#1a1a1e', 0.7), 12); w.rotation.z = Math.PI / 2; w.position.set(x, 0.07, z); mw.add(w); }
  for (const x of [-0.18, 0.18]) { const h = cyl(0.012, 0.012, 0.85, metal, 6); h.position.set(x, 0.52, -0.5); h.rotation.x = -0.75; mw.add(h); }
  mw.add(at(cyl(0.015, 0.015, 0.4, mat('#2a2d33', 0.5), 6), 0, 0.82, -0.78)).children.at(-1).rotation.z = Math.PI / 2;
  // school: brick front, railings and an open gate with a sign, at x 13.5 .. 19
  const sch = new THREE.Group(); scene.add(sch); o.school = sch;
  sch.add(at(box(7.0, 5.0, 1.6, mat('#ffffff', 0.85, { map: T2.tile('#a8563e', '#8a4a36') }), 0.01), 16.6, 2.5, -4.6));
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) sch.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.0), mat('#9fb8cc', 0.15, { metalness: 0.3 })), 13.9 + i * 1.35, 1.6 + j * 1.9, -3.79));
  const rail = mat('#2a4a3a', 0.4, { metalness: 0.5 });
  for (let x = 12.6; x <= 20.2; x += 0.16) { if (x > 15.6 && x < 17.4) continue; sch.add(at(cyl(0.012, 0.012, 1.3, rail, 6), x, 0.79, -2.95)); }
  for (const y of [0.3, 1.32]) for (const [a, b] of [[12.6, 15.6], [17.4, 20.2]]) sch.add(at(box(b - a, 0.04, 0.04, rail, 0.005), (a + b) / 2, y, -2.95));
  for (const x of [15.55, 17.45]) sch.add(at(box(0.2, 2.6, 0.2, mat('#6b4a3a', 0.8), 0.02), x, 1.44, -2.95));
  sch.add(at(cyl(0.03, 0.03, 2.0, rail, 8), 16.5, 2.75, -2.95)).children.at(-1).rotation.z = Math.PI / 2;
  const ss = poster(1.7, 0.42, (x, w, h) => { x.fillStyle = '#2E4A7A'; x.fillRect(0, 0, w, h); x.fillStyle = '#F3E6CF'; x.font = `900 ${h * 0.45}px Montserrat`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SCHOOL', w / 2, h / 2 + 4); }, 'schoolsign');
  ss.position.set(16.5, 2.45, -2.86); sch.add(ss);
  for (const sx of [-1, 1]) { const gate = new THREE.Group(); gate.position.set(16.5 + sx * 0.9, 0, -2.95); gate.rotation.y = sx * 1.25; sch.add(gate); for (let k = 0; k < 6; k++) gate.add(at(cyl(0.012, 0.012, 1.3, rail, 6), -sx * 0.14 * k, 0.79, 0)); gate.add(at(box(0.8, 0.04, 0.04, rail, 0.005), -sx * 0.38, 1.32, 0)); gate.add(at(box(0.8, 0.04, 0.04, rail, 0.005), -sx * 0.38, 0.3, 0)); }
  const wall = box(4.0, 0.55, 0.35, mat('#ffffff', 0.85, { map: T2.tile('#b8a890', '#9a8a70') }), 0.02); wall.position.set(13.2, 0.42, -1.6); sch.add(wall); o.wall = wall;
}

// ============================================================== LAB (a brain scanner, for the science part)
export function labSet() {
  const scene = new THREE.Scene(); scene.background = C3('#0f1418');
  const o = { scene };
  scene.add(roomShell({ w: 7.0, d: 6.0, h: 3.0, wall: mat('#ffffff', 0.9, { map: T2.paint('#dfe8ec') }), floor: mat('#ffffff', 0.4, { map: T2.tile('#e8ecee', '#c9d2d6') }), walls: ['back', 'left', 'right'], windows: [], skirting: '#b9c6cc' }));
  o.rig = lightRig(scene, { sun: { dir: [0.3, 1.6, 0.5], col: '#eef6ff', int: 2.2, target: [0, 0.6, -1], area: 6 }, sky: ['#f2f8ff', '#7a8a96', 1.2],
    fill: [{ pos: [0, 2.7, 0.6], col: '#e6f2ff', int: 2.6, dist: 7 }, { pos: [-2.0, 2.4, -1.5], col: '#cfe6ff', int: 1.4, dist: 5 }], envInt: 0.45 });
  for (const x of [-1.6, 1.6]) scene.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.5), basic('#f4f8ff', 2.4)), x, 2.97, -0.6));
  // scanner: a thick white ring, hole along z, with a glowing inner strip; a bed slides through it
  const sc = new THREE.Group(); sc.position.set(-0.3, 1.05, -1.6); scene.add(sc); o.scanner = sc;
  const shell = mat('#f4f6f8', 0.25, { metalness: 0.05 });
  const ringG = new THREE.LatheGeometry([[0.42, -0.45], [0.9, -0.45], [1.0, -0.35], [1.02, 0.35], [0.92, 0.45], [0.42, 0.45], [0.4, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 64);
  const ring = shadowy(new THREE.Mesh(ringG, shell)); ring.rotation.x = Math.PI / 2; sc.add(ring);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.415, 0.415, 0.06, 64, 1, true), new THREE.MeshBasicMaterial({ color: C3('#7fc4ff').multiplyScalar(2.2), toneMapped: false, side: THREE.DoubleSide }));
  inner.rotation.x = Math.PI / 2; inner.position.z = 0.3; sc.add(inner);
  sc.add(at(box(1.4, 1.05, 0.8, shell, 0.05), 0, -0.55, -0.05));
  const bed = new THREE.Group(); scene.add(bed); o.bed = bed;
  bed.add(at(box(0.62, 0.1, 2.3, mat('#f4f6f8', 0.3), 0.04), 0, 0.72, 0)); bed.add(at(box(0.5, 0.06, 2.1, mat('#8fb0d6', 0.7), 0.03), 0, 0.8, 0));
  bed.add(at(box(0.5, 0.7, 0.6, shell, 0.04), 0, 0.35, 0.6));
  // control desk and monitor (screen faces -x towards the scanner side... faces +z)
  const desk = new THREE.Group(); desk.position.set(1.9, 0, -0.2); desk.rotation.y = -0.6; scene.add(desk);
  desk.add(at(box(1.3, 0.05, 0.6, mat('#c9d2d6', 0.4), 0.01), 0, 0.76, 0)); for (const dx of [-0.6, 0.6]) desk.add(at(box(0.05, 0.74, 0.55, metalOf(), 0.01), dx, 0.37, 0));
  o.screen = PR.liveTex(1024, 640);
  const mon = new THREE.Group(); mon.position.set(0, 0.79, -0.1); desk.add(mon);
  mon.add(at(box(0.95, 0.6, 0.04, mat('#2a2d33', 0.4), 0.02), 0, 0.42, 0)); mon.add(at(box(0.08, 0.12, 0.06, mat('#2a2d33', 0.4), 0.01), 0, 0.06, 0));
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.55), new THREE.MeshBasicMaterial({ map: o.screen.tex, color: C3('#ffffff').multiplyScalar(1.25), toneMapped: false })); sm.position.set(0, 0.42, 0.021); mon.add(sm);
  o.monitor = mon; o.desk = desk;
  o.patient = CAST.adult(3, { kind: 'jumper', col: '#6f8f7a' }); scene.add(o.patient.root);
  o.scientist = CAST.adult(4, { kind: 'labcoat', col: '#f4f6f8', acc: ['glasses', 'ponytail'] }); scene.add(o.scientist.root);
  o.people = { patient: o.patient, scientist: o.scientist };
  o.mood = () => {}; o.grade = 'day';
  o.reset = () => { for (const P of Object.values(o.people)) P.root.visible = false; o.bed.position.set(-0.3, 0, 0.2); };
  return o;
}
function metalOf() { return mat('#8a949c', 0.35, { metalness: 0.6 }); }


// ============================================================== SCHOOL FIELD (PE, the fifteen metre kid). Big: the field runs from z = +20 to -24.
export function fieldSet() {
  const scene = new THREE.Scene(); scene.background = C3('#a9cbe8');
  const o = { scene };
  const grass = mat('#ffffff', 0.95, { map: tex('grass', 512, 512, (x, w, h) => {
    x.fillStyle = '#6fa64e'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)'; x.fillRect(i * w / 4, 0, w / 4, h); }   // mowing stripes
    speckle(x, 0, 0, w, h, 14000, '#2f5a2a', 0.18, 5, 2); speckle(x, 0, 0, w, h, 9000, '#b8d88a', 0.14, 6, 2);
  }, { repeat: [14, 14] }) });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(130, 130), grass); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // white pitch lines (a football pitch across the field)
  const lineM = mat('#f4f4ee', 0.7);
  const line = (x, z, w, d) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lineM); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.006, z); m.receiveShadow = true; scene.add(m); };
  line(0, -6, 0.12, 28); line(-18, -6, 0.12, 28); line(18, -6, 0.12, 28); line(0, 8, 36, 0.12); line(0, -20, 36, 0.12);
  { const ring = new THREE.Mesh(new THREE.RingGeometry(3.0, 3.12, 64), lineM); ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.006, -6); scene.add(ring); }
  // goals at both ends of the pitch (x = +-18)
  const postM = mat('#f6f6f2', 0.4);
  for (const sx of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(sx * 18, 0, -6); scene.add(g);
    for (const dz of [-1.8, 1.8]) g.add(at(shadowy(cyl(0.06, 0.06, 2.0, postM, 12)), 0, 1.0, dz));
    const bar = shadowy(cyl(0.06, 0.06, 3.72, postM, 12)); bar.rotation.x = Math.PI / 2; bar.position.set(0, 2.0, 0); g.add(bar);
    const net = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.0), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, side: THREE.DoubleSide, map: tex('net', 128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#fff'; x.lineWidth = 3; for (let i = 0; i <= w; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } }, { repeat: [4, 2] }) }));
    net.rotation.y = Math.PI / 2; net.position.set(sx * 0.9, 1.0, 0); g.add(net);
  }
  // the school: a long two-storey brick block behind the field (z = -26), flat roof at 7.2 m, three lost footballs on the roof
  const brick = mat('#ffffff', 0.9, { map: tex('brick', 512, 512, (x, w, h) => {
    x.fillStyle = '#a5563e'; x.fillRect(0, 0, w, h); const r = mulberry(17);
    for (let j = 0; j < 16; j++) for (let i = -1; i < 9; i++) { x.fillStyle = shade('#a5563e', (r() - 0.5) * 0.18); x.fillRect(i * 64 + (j % 2) * 32 + 2, j * 32 + 2, 60, 28); }
  }, { repeat: [12, 3] }) });
  const school = new THREE.Group(); school.position.set(0, 0, -27); scene.add(school);
  school.add(at(shadowy(box(44, 7.2, 6, brick, 0.02)), 0, 3.6, 0));
  school.add(at(shadowy(box(44.4, 0.35, 6.4, mat('#6b6f78', 0.8), 0.02)), 0, 7.35, 0));
  const winM = mat('#9fc2dc', 0.15, { metalness: 0.3 }), frameM = mat('#f2efe6', 0.6);
  for (let i = -10; i <= 10; i++) for (const y of [1.9, 5.2]) { if (i === 0 && y < 3) continue; school.add(at(box(1.5, 1.5, 0.06, frameM, 0.01), i * 2.05, y, 3.02)); school.add(at(box(1.34, 1.34, 0.07, winM, 0.005), i * 2.05, y, 3.03)); }
  school.add(at(box(2.2, 2.6, 0.1, mat('#2E4A7A', 0.5), 0.02), 0, 1.3, 3.02));
  o.schoolSign = new THREE.Mesh(new THREE.PlaneGeometry(4, 0.7), new THREE.MeshStandardMaterial({ map: tex('fieldSign', 512, 96, (x, w, h) => { x.fillStyle = '#2E4A7A'; x.fillRect(0, 0, w, h); x.fillStyle = '#F3E6CF'; x.font = '900 62px Montserrat'; x.textAlign = 'center'; x.fillText('SCHOOL', w / 2, 72); }) }));
  o.schoolSign.position.set(0, 3.15, 3.06); school.add(o.schoolSign);
  for (const [x, z] of [[-14, -1.2], [-13.6, 1.6], [9, 0.4]]) { const v = shadowy(box(1.2, 0.8, 1.0, mat('#8a8e96', 0.6, { metalness: 0.3 }), 0.04)); v.position.set(x, 7.9, z); school.add(v); }
  o.roofBalls = [[-3.5, 7.7, 2.2], [1.2, 7.7, 1.4], [5.8, 7.7, 2.5]].map(([x, y, z], i) => { const b = PR.football(); b.scale.setScalar(1.7); b.position.set(x, y + 0.08, z); b.rotation.set(i, i * 2, 0); school.add(b); return b; });
  o.school = school;
  // fence along the side of the field, trees, and houses beyond (your house has the red door)
  const fenceM = mat('#3f6b4a', 0.6, { metalness: 0.4 });
  for (let x = -30; x <= 30; x += 2.5) scene.add(at(cyl(0.04, 0.04, 1.8, fenceM, 8), x, 0.9, -21.5));
  scene.add(at(box(60, 1.6, 0.02, new THREE.MeshStandardMaterial({ color: '#3f6b4a', transparent: true, opacity: 0.35, map: tex('mesh', 64, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, h); x.moveTo(w, 0); x.lineTo(0, h); x.stroke(); }, { repeat: [60, 2] }) }), 0), 0, 0.9, -21.5));
  const leaf = mat('#4f7f3e', 0.85), trunk = mat('#6b4a32', 0.9), r = mulberry(23);
  const tree = (x, z, s = 1) => { scene.add(at(shadowy(cyl(0.18 * s, 0.25 * s, 3 * s, trunk, 8)), x, 1.5 * s, z)); for (let k = 0; k < 3; k++) scene.add(at(shadowy(sph((1.6 + r() * 0.6) * s, leaf, 14, 10)), x + (r() - 0.5) * 1.4 * s, (3.6 + k * 0.7) * s, z + (r() - 0.5) * 1.2 * s)); };
  for (const [x, z, s] of [[-26, -12, 1.2], [-28, 0, 1.1], [-25, 10, 1.3], [26, -14, 1.2], [28, -2, 1.0], [27, 9, 1.3], [-22, -19, 1.0], [23, -19, 1.1]]) tree(x, z, s);
  o.houses = new THREE.Group(); scene.add(o.houses);
  const hcols = ['#c9a27a', '#b48a68', '#d8b08a', '#a8765a', '#c49a72'];
  for (let i = 0; i < 9; i++) {
    const hx = 30 + (i % 3) * 7, hz = -10 - Math.floor(i / 3) * 9 + (i % 2) * 2, H = 5 + (i % 3) * 0.6, col = hcols[i % 5];
    const hg = new THREE.Group(); hg.position.set(hx, 0, hz); hg.rotation.y = -Math.PI / 2 + 0.25; o.houses.add(hg);
    hg.add(at(shadowy(box(5.6, H, 5, mat(col, 0.85), 0.02)), 0, H / 2, 0));
    const roof = shadowy(new THREE.Mesh(new THREE.ConeGeometry(4.4, 2.4, 4), mat('#6b4a3a', 0.8))); roof.rotation.y = Math.PI / 4; roof.scale.set(1.0, 1, 0.82); roof.position.y = H + 1.2; hg.add(roof);
    for (const wx of [-1.6, 1.6]) for (const wy of [1.4, 3.4]) hg.add(at(box(1.0, 1.0, 0.06, winM, 0.005), wx, wy, 2.52));
    hg.add(at(box(1.0, 2.0, 0.08, mat(i === 4 ? '#B03A2E' : '#5a6a7a', 0.5), 0.01), 0, 1.0, 2.53));
  }
  o.yourHouse = o.houses.children[4];
  const fsky = tex('fieldSky', 1024, 512, (x, w, h) => {
    const g2 = x.createLinearGradient(0, 0, 0, h); g2.addColorStop(0, '#6fa8e0'); g2.addColorStop(0.85, '#d6e9f6'); g2.addColorStop(1, '#e6f0f4'); x.fillStyle = g2; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,0.9)'; for (const [cx, cy, k] of [[0.12, 0.25, 1], [0.38, 0.14, 1.3], [0.66, 0.3, 0.9], [0.88, 0.18, 1.1]]) { const X = cx * w, Y = cy * h, R = 30 * k; x.beginPath(); x.arc(X, Y, R, 0, TAU); x.arc(X + R, Y + 8, R * 0.8, 0, TAU); x.arc(X - R, Y + 10, R * 0.7, 0, TAU); x.fill(); }
    const r2 = mulberry(8); x.fillStyle = '#8fae86'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(i * 27 + r2() * 12, h - 6 + r2() * 4, 14 + r2() * 12, 0, TAU); x.fill(); }
  });
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(240, 80), new THREE.MeshBasicMaterial({ map: fsky })); sky.position.set(0, 39.5, -59); scene.add(sky);
  const skyL = sky.clone(); skyL.rotation.y = Math.PI / 2; skyL.position.set(-59, 39.5, 0); scene.add(skyL);
  const skyR = sky.clone(); skyR.rotation.y = -Math.PI / 2; skyR.position.set(59, 39.5, 0); scene.add(skyR);
  // the growth chart on its stand (a 2 m board, 1 cm marks), by the PE teacher
  const L = PR.liveTex(256, 1024);
  o.chart = new THREE.Group(); o.chart.position.set(1.4, 0, 1.2); o.chart.rotation.y = -0.35; scene.add(o.chart);
  o.chart.add(at(shadowy(box(0.42, 2.1, 0.05, mat('#e9e2d0', 0.6), 0.01)), 0, 1.05, 0));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 2.0), mat('#ffffff', 0.7, { map: L.tex })); face.position.set(0, 1.05, 0.027); o.chart.add(face);
  o.setChart = (k) => L.draw('chart' + k.toFixed(3), (x, w, h) => {          // board face spans world y 0.05 .. 2.05
    x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#2A1D14';
    for (let cm = 0; cm <= 260; cm++) { const wy = cm / 100 * k; if (wy < 0.05 || wy > 2.03) continue; const y = h - (wy - 0.05) / 2.0 * h; const big = cm % 10 === 0;
      x.fillRect(0, y - 1, big ? 90 : cm % 5 === 0 ? 60 : 36, 2); if (big) { x.font = '800 30px Montserrat'; x.fillText(String(cm), 100, y + 11); } }
    x.fillStyle = '#C9473A'; x.font = '900 34px Montserrat'; x.fillText('cm', 170, 40);
  });
  o.setChart(1);
  o.chart.add(at(shadowy(box(0.5, 0.04, 0.4, mat('#7e868f', 0.4, { metalness: 0.5 }), 0.01)), 0, 0.02, 0));
  o.marker = at(box(0.46, 0.02, 0.08, mat('#C9473A', 0.4), 0.005), 0, 1.5, 0.06); o.chart.add(o.marker);
  // people: you, Theo, the PE teacher (tracksuit, whistle), classmates in a line; a pigeon
  o.you = CAST.you(); o.theo = CAST.theo();
  o.pe = CAST.adult(4, { kind: 'jumper', col: '#2E4A7A', legCol: '#2E4A7A', seed: 61, s: 1.17 });
  o.whistle = at(cyl(0.012, 0.012, 0.035, mat('#c9ccd1', 0.2, { metalness: 0.9 }), 10), 0, 0, 0); o.whistle.rotation.z = Math.PI / 2; scene.add(o.whistle);
  o.kids = [0, 1, 2, 3, 4, 5, 6].map(i => CAST.kid(i + 1, { acc: i % 3 === 1 ? ['ponytail'] : [] }));
  o.people = { you: o.you, theo: o.theo, pe: o.pe }; o.kids.forEach((k, i) => (o.people['k' + i] = k));
  for (const P of Object.values(o.people)) scene.add(P.root);
  o.pigeon = PR.pigeon(); scene.add(o.pigeon);
  o.ball = PR.football(); scene.add(o.ball);
  o.rig = lightRig(scene, { sun: { dir: [-0.7, 1.1, 0.9], col: '#ffe2b8', int: 4.0, target: [0, 0, -3], area: 14 }, sky: ['#dfeaf6', '#6f8a4e', 1.2], envInt: 0.35 });
  // shadow area: normal (people at ground) or wide (the giant)
  o.shadowArea = (A, tgt = [0, 0, -3]) => { const sc = o.rig.sun.shadow.camera; Object.assign(sc, { left: -A, right: A, top: A, bottom: -A, far: Math.max(30, A * 3) }); sc.updateProjectionMatrix();
    o.rig.sun.target.position.set(...tgt); o.rig.sun.position.copy(o.rig.sun.target.position).add(new THREE.Vector3(-0.7, 1.1, 0.9).normalize().multiplyScalar(Math.max(12, A * 1.4))); };
  o.mood = () => {}; o.grade = 'day';
  o.reset = () => { for (const P of Object.values(o.people)) { P.root.visible = false; P.root.scale.setScalar(P.baseScale ?? (P.baseScale = P.root.scale.x)); }
    hideAll(o, ['pigeon', 'ball', 'whistle']); o.shadowArea(14); };
  return o;
}

// ============================================================== CORNER SHOP (inside): sweets shelves, counter and till, the queue
export function shopSet() {
  const scene = new THREE.Scene(); scene.background = C3('#1a1410');
  const o = { scene };
  scene.add(roomShell({ w: 6, d: 5, h: 2.8, wall: mat('#ffffff', 0.95, { map: T2.paint('#f0e2c4') }), floor: mat('#ffffff', 0.4, { map: T2.tile('#e9e4da', '#c9d6dc') }),
    walls: ['back', 'left', 'right'], windows: [{ wall: 'left', c: 0.6, y0: 0.6, w: 1.8, h: 1.7 }], sky: 'day', skirting: '#b9a98a' }));
  o.rig = lightRig(scene, { sun: { dir: [-1.0, 0.8, 0.4], col: '#ffe2b8', int: 2.6, target: [0, 0, 0], area: 5 }, sky: ['#fff4e2', '#8a7a60', 1.1],
    fill: [{ pos: [0, 2.6, 0.8], col: '#fff2dc', int: 2.6, dist: 6 }, { pos: [1.8, 2.4, -1.2], col: '#ffe8c8', int: 1.4, dist: 5 }] });
  for (const x of [-1.5, 0.5]) scene.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.2), basic('#fff8ea', 2.0)), x, 2.77, 0.2));
  // back wall shelves full of sweet packets and jars
  const shelfM = mat('#b88a5a', 0.6), r = mulberry(41);
  const shelves = (x0, x1, z, ry = 0, rows = 4) => {
    const g = new THREE.Group(); g.position.set((x0 + x1) / 2, 0, z); g.rotation.y = ry; scene.add(g); const w = Math.abs(x1 - x0);
    g.add(at(shadowy(box(w, 2.1, 0.04, mat('#8a6440', 0.7), 0.01)), 0, 1.05, -0.2));
    for (let k = 0; k < rows; k++) {
      const y = 0.35 + k * 0.45; g.add(at(shadowy(box(w, 0.03, 0.4, shelfM, 0.01)), 0, y, 0));
      for (let px = -w / 2 + 0.08; px < w / 2 - 0.06; px += 0.1 + r() * 0.02) { const b = PR.sweetBag(Math.floor(r() * 8)); b.position.set(px, y + 0.015, -0.05 + r() * 0.08); b.rotation.y = (r() - 0.5) * 0.3; b.scale.setScalar(0.9 + r() * 0.2); g.add(b); }
    }
    return g;
  };
  shelves(-2.3, 0.6, -2.25); shelves(-1.6, 1.0, 0, Math.PI / 2, 4).position.set(-2.75, 0, -0.6);
  // jars of loose sweets on top of the counter
  const jarM = new THREE.MeshStandardMaterial({ color: '#e8f2f6', transparent: true, opacity: 0.35, roughness: 0.05 });
  // counter on the right with the till
  const counter = new THREE.Group(); counter.position.set(1.7, 0, -0.6); scene.add(counter); o.counter = counter;
  counter.add(at(shadowy(box(0.8, 1.0, 2.6, mat('#7a4f34', 0.55), 0.02)), 0, 0.5, 0));
  counter.add(at(shadowy(box(0.9, 0.05, 2.7, mat('#d9c9a8', 0.35), 0.01)), 0, 1.02, 0));
  for (let i = 0; i < 4; i++) { const j = new THREE.Group(); j.position.set(-0.22, 1.05, 0.62 + i * 0.17); counter.add(j); j.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.2, 18), jarM), 0, 0.1, 0)); for (let k = 0; k < 14; k++) j.add(at(sph(0.016, mat(['#C9473A', '#E0A93A', '#4E9A62', '#4F86C6', '#b8506a'][(k + i) % 5], 0.25), 8, 6), (r() - 0.5) * 0.1, 0.02 + r() * 0.1, (r() - 0.5) * 0.1)); j.add(at(cyl(0.08, 0.08, 0.025, mat('#C9473A', 0.5), 18), 0, 0.21, 0)); }
  o.till = new THREE.Group(); o.till.position.set(-0.05, 1.045, -0.5); o.till.rotation.y = -Math.PI / 2; counter.add(o.till);
  o.till.add(at(shadowy(box(0.36, 0.14, 0.3, mat('#3a3f48', 0.4), 0.02)), 0, 0.07, 0));
  o.till.add(at(shadowy(box(0.3, 0.04, 0.2, mat('#2a2d33', 0.5), 0.01)), 0, 0.16, 0.04));
  o.tillScreen = PR.readout({ w: 0.2, bg: '#0f2a1f', ink: '#7dff9a', body: '#2a2d33', text: '£1.00' }); o.tillScreen.position.set(0, 0.29, -0.08); o.tillScreen.rotation.x = -0.25; o.till.add(o.tillScreen);
  o.till.add(at(box(0.03, 0.12, 0.03, mat('#2a2d33', 0.5), 0.005), 0, 0.21, -0.1));
  // big price card on the wall behind the counter: setPrice('£1') -> '£10'
  const PL = PR.liveTex(512, 320);
  o.priceCard = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.47), mat('#ffffff', 0.8, { map: PL.tex })); o.priceCard.position.set(2.97, 1.85, -0.5); o.priceCard.rotation.y = -Math.PI / 2; scene.add(o.priceCard);
  o.setPrice = (p) => PL.draw(p, (x, w, h) => { x.fillStyle = '#fff6d8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#C9473A'; x.lineWidth = 14; x.strokeRect(10, 10, w - 20, h - 20);
    x.fillStyle = '#2A1D14'; x.font = '900 62px Montserrat'; x.textAlign = 'center'; x.fillText('SWEETS', w / 2, 92); x.fillStyle = '#C9473A'; x.font = '900 150px Montserrat'; x.fillText(p, w / 2, 255); });
  o.setPrice('£1');
  // a cold drinks fridge (glowing) at the back right, no labels
  const fr = new THREE.Group(); fr.position.set(1.6, 0, -2.2); scene.add(fr);
  fr.add(at(shadowy(box(0.9, 2.0, 0.6, mat('#e6e8ea', 0.4), 0.02)), 0, 1.0, 0));
  fr.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.78, 1.8), basic('#dff2ff', 1.25)), 0, 1.02, 0.305));
  for (let k = 0; k < 4; k++) for (let i = 0; i < 6; i++) fr.add(at(cyl(0.03, 0.03, 0.2, mat(['#C9473A', '#4E9A62', '#E0A93A', '#4F86C6'][k], 0.2), 10), -0.3 + i * 0.12, 0.35 + k * 0.42, 0.25));
  // door bell sign
  o.openSign = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.16), basic('#ffffff', 1)); o.openSign.material.map = tex('openSign', 256, 100, (x, w, h) => { x.fillStyle = '#C9473A'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '900 56px Montserrat'; x.textAlign = 'center'; x.fillText('OPEN', w / 2, 70); });
  o.openSign.position.set(-2.97, 2.05, 0.6); o.openSign.rotation.y = Math.PI / 2; scene.add(o.openSign);
  // people: the shopkeeper behind the counter, you, Theo, a long queue of kids
  o.keeper = CAST.adult(1, { kind: 'jumper', col: '#7a5a3a', acc: ['beard'], seed: 71, s: 1.16 });
  { const apron = shadowy(box(0.3, 0.34, 0.02, mat('#e9e2d0', 0.8), 0.01)); apron.position.set(0, 0.2, 0.17); o.keeper.hips.add(apron); }
  o.you = CAST.you(); o.theo = CAST.theo();
  o.queue = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => CAST.kid(i + 2, { acc: i % 4 === 2 ? ['ponytail'] : i % 5 === 3 ? ['glasses'] : [] }));
  o.people = { keeper: o.keeper, you: o.you, theo: o.theo }; o.queue.forEach((k, i) => (o.people['q' + i] = k));
  for (const P of Object.values(o.people)) scene.add(P.root);
  o.bag = PR.sweetBag(0); scene.add(o.bag);
  o.note = PR.banknote(); scene.add(o.note);
  o.mood = () => {}; o.grade = 'day';
  o.reset = () => { for (const P of Object.values(o.people)) P.root.visible = false; hideAll(o, ['bag', 'note']); o.setPrice('£1'); o.tillScreen.setText('£1.00'); };
  return o;
}
