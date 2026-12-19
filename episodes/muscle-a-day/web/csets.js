// New sets for the Christmas Eve cards episode: the supermarket (inside), the high street with the cash machine and the bakery,
// the retail park (supermarket front, car park and barrier, petrol station, taxi rank, the all-night pay window), Nana's bedroom,
// and a 1970 pub. Every set has reset() (hides optional people/props) and mood(name). Units are metres.
import { plant, poster, lampSmall } from '/engine/web/sets3d.js';
import { CAST, W3, THREE } from './common.js';
import * as PR from './props.js';
import * as CP from './cprops.js';
const { mat, glossBlack, tex, T2, box, cyl, sph, plane, at, shadowy, roomShell, lightRig, skyTex } = W3;

const C3 = (c) => new THREE.Color(c);
const basic = (col, k = 1) => new THREE.MeshBasicMaterial({ color: C3(col).multiplyScalar(k), toneMapped: k <= 1 });
const hideAll = (o, keys) => { for (const k of keys) if (o[k]) o[k].visible = false; };
const add = (scene, P) => { scene.add(P.root); return P; };
const SHOPPER_COLS = ['#6d7a8c', '#8a6a5a', '#5a6a4a', '#7a5a7a', '#4a5a7a', '#9a7a4a', '#b8506a', '#3f9a8a', '#d98a3a', '#5a8ad0', '#6f8f5a', '#a8763e'];
// a shopper in a winter coat, maybe a hat and scarf
export function shopper(i, o = {}) {
  const r = mulberry(100 + i);
  const P = W3.makePerson({ col: SHOPPER_COLS[i % SHOPPER_COLS.length], iris: ['#6b4a2b', '#4f8a4a', '#5a7a9a'][i % 3], kind: ['coat', 'jumper', 'coat', 'hoodie', 'cardigan'][i % 5],
    acc: [[], ['ponytail'], ['beard'], ['glasses'], ['bun'], [], ['ponytail', 'glasses'], ['beard', 'glasses']][i % 8], legCol: ['#2f3440', '#3a3f55', '#4a4038'][i % 3], seed: 200 + i, s: o.kid ? 0.92 + r() * 0.08 : 1.1 + r() * 0.14, ...o });
  if (o.hat ?? r() < 0.35) { const h = CP.beanie(['#C9473A', '#2E4A7A', '#E0A93A', '#4E9A62', '#7a5aa8'][i % 5]); P.headG.add(h); P.hat = h; }
  if (o.scarf ?? r() < 0.45) { const s = CP.scarf(['#E0A93A', '#C9473A', '#f4f0e6', '#4F86C6'][i % 4]); s.position.y = 0.49; P.hips.add(s); P.scarfM = s; }
  return P;
}

// ============================================================== SUPERMARKET (inside): four checkouts along x at z = 0 (customers stand at z > 0,
// cashiers at z < 0 facing +z), aisles behind them (z -3 .. -10), the entrance doors on the right wall, Christmas everywhere.
export const TILL_X = [-4.2, -1.4, 1.4, 4.2];
export function supermarketSet() {
  const scene = new THREE.Scene(); scene.background = C3('#20242a');
  const o = { scene };
  scene.add(roomShell({ w: 16, d: 16, h: 4.4, wall: mat('#ffffff', 0.9, { map: T2.paint('#e8e4da') }), floor: mat('#ffffff', 0.35, { map: T2.tile('#eceae4', '#dcd8ce') }),
    walls: ['back', 'left', 'right'], windows: [], skirting: '#c9c4b8' }));
  const ceil = plane(16, 16, mat('#f4f2ec', 0.95)); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 4.4, 0); scene.add(ceil);
  // light panels in the ceiling
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 2; j++) scene.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.04, 0.35), basic('#fffaf0', 2.2)), i * 2.2, 4.37, j * 2.3));
  o.rig = lightRig(scene, { sun: { dir: [0.3, 1.6, 0.6], col: '#fff6e8', int: 2.6, target: [0, 0, -1], area: 9 }, sky: ['#fffaf0', '#9a948a', 1.5],
    fill: [{ pos: [0, 3.6, 2.5], col: '#fff2e0', int: 5, dist: 10 }, { pos: [-4, 3.6, -3], col: '#fff2e0', int: 3.5, dist: 9 }, { pos: [4, 3.6, -3], col: '#fff2e0', int: 3.5, dist: 9 }], envInt: 0.45 });
  // ---------- the checkouts
  o.tills = [];
  TILL_X.forEach((x, i) => {
    const g = new THREE.Group(); g.position.set(x, 0, 0); scene.add(g);
    g.add(at(shadowy(box(0.75, 0.82, 2.2, mat('#3a4a5a', 0.45), 0.02)), 0, 0.41, 0.1));                       // the counter, customers at +x side? no: belt runs along z
    const belt = box(0.6, 0.02, 1.4, mat('#1a1c20', 0.6), 0.01); belt.position.set(0, 0.83, 0.5); g.add(belt);
    g.add(at(box(0.75, 0.06, 0.7, mat('#c9ced6', 0.3, { metalness: 0.7 }), 0.01), 0, 0.85, -0.72));          // packing end (steel)
    g.add(at(box(0.02, 0.06, 1.4, mat('#c9ced6', 0.3, { metalness: 0.7 }), 0.005), 0.32, 0.87, 0.5));
    // cashier's side: screen + scanner glass, the cashier sits at -x of the counter facing +x
    g.add(at(box(0.3, 0.01, 0.3, mat('#1f3a2f', 0.1, { metalness: 0.3 }), 0.004), 0, 0.845, -0.15));
    const mon = new THREE.Group(); mon.position.set(-0.32, 0.86, -0.15); g.add(mon);
    mon.add(at(cyl(0.02, 0.02, 0.3, mat('#2a2d33', 0.5), 8), 0, 0.15, 0)); mon.add(at(box(0.04, 0.22, 0.3, mat('#2a2d33', 0.4), 0.01), 0, 0.36, 0));
    // the card machine on its stand at the customer's side, facing +x (towards the customer lane)
    const cm = CP.cardMachine({ glowInt: 0.8, glowDist: 2.2 }); cm.position.set(0.3, 0.86, -0.3); cm.rotation.y = Math.PI / 2 - 0.3; g.add(cm);
    // the lane number on a pole
    const num = CP.litSign(String(i + 1), 0.28, 0.28, '#C9473A', '#ffffff', 1.4); num.position.set(-0.2, 2.25, 0.6); num.rotation.y = Math.PI / 2; g.add(num);
    g.add(at(cyl(0.02, 0.02, 1.4, mat('#9aa0a8', 0.3, { metalness: 0.7 }), 8), -0.2, 1.55, 0.6));
    o.tills.push({ g, cm, x });
  });
  o.cm = o.tills[1].cm;                                         // YOUR till is lane 2 (x = -1.4)
  // ---------- aisles behind the tills: shelves with colourful packs, end caps, aisle signs
  const r = mulberry(51), packCols = ['#C9473A', '#E0A93A', '#4E9A62', '#4F86C6', '#b8506a', '#7a5aa8', '#f4f0e6', '#d98a3a', '#2E4A7A'];
  const shelfRun = (x, z0, z1) => {
    const g = new THREE.Group(); g.position.set(x, 0, (z0 + z1) / 2); scene.add(g); const L = Math.abs(z1 - z0);
    g.add(at(shadowy(box(0.5, 1.9, L, mat('#dcdfe4', 0.5), 0.01)), 0, 0.95, 0));
    for (const sx of [-1, 1]) for (let k = 0; k < 5; k++) {
      const y = 0.15 + k * 0.38; g.add(at(box(0.32, 0.03, L, mat('#c9ced6', 0.4), 0.005), sx * 0.4, y, 0));
      for (let z = -L / 2 + 0.1; z < L / 2 - 0.08; z += 0.12 + r() * 0.06) { const h = 0.16 + r() * 0.16; const c = packCols[Math.floor(r() * packCols.length)];
        const b = box(0.2, h, 0.1 + r() * 0.04, mat(c, 0.55), 0.008); b.position.set(sx * 0.38, y + 0.015 + h / 2, z); g.add(b); }
    }
    // tinsel along the top
    const ts = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.03, 6, 10), mat('#e0b23a', 0.3, { metalness: 0.8 }));
    for (let z = -L / 2; z <= L / 2; z += 0.2) { const t = ts.clone(); t.position.set(0, 1.95, z); t.rotation.y = Math.PI / 2; g.add(t); }
    return g;
  };
  for (const x of [-6, -3.6, -1.2, 1.2, 3.6, 6]) shelfRun(x, -3.2, -9.5);
  // hanging aisle signs
  ['BAKERY', 'FRESH', 'XMAS', 'DRINKS', 'FROZEN'].forEach((t, i) => { const s = CP.litSign(t, 1.2, 0.3, ['#4E9A62', '#4F86C6', '#C9473A', '#7a5aa8', '#2E4A7A'][i], '#ffffff', 1.2); s.position.set(-4.8 + i * 2.4, 3.0, -3.4); scene.add(s); s.add(at(cyl(0.006, 0.006, 1.1, mat('#9aa0a8', 0.3), 6), -0.4, 0.7, 0)); s.add(at(cyl(0.006, 0.006, 1.1, mat('#9aa0a8', 0.3), 6), 0.4, 0.7, 0)); });
  // Christmas: a big tree by the doors, garlands of lights across the ceiling, a sign over the tills
  o.tree = PR.xmasTree(); o.tree.scale.setScalar(1.6); o.tree.position.set(6.6, 0, 3.6); scene.add(o.tree);
  const fcols = ['#ffcf6a', '#ff8a6a', '#ffe9a0', '#8ad0ff', '#7aff8a'];
  o.fairy = new THREE.Group(); scene.add(o.fairy);
  for (let k = 0; k < 4; k++) for (let i = 0; i < 60; i++) { const x = -7.5 + i * 0.25, z = -2.5 + k * 1.8; const y = 3.9 - Math.abs(Math.sin(i * 0.4)) * 0.35; const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), basic(fcols[(i + k) % 5], 3)); b.position.set(x, y, z); o.fairy.add(b); }
  const hang = CP.litSign('MERRY CHRISTMAS', 3.2, 0.42, '#2f6b3e', '#ffe9a0', 1.3); hang.position.set(0, 3.3, -1.2); scene.add(hang);
  // the doors (right wall), daylight outside
  const door = new THREE.Group(); door.position.set(7.97, 0, 2.6); door.rotation.y = -Math.PI / 2; scene.add(door);
  door.add(at(new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.6), basic('#dfeaf6', 1.5)), 0, 1.3, -0.01));
  for (const dx of [-1.5, 0, 1.5]) door.add(at(box(0.08, 2.7, 0.1, mat('#5a5f68', 0.4, { metalness: 0.5 }), 0.01), dx, 1.35, 0));
  door.add(at(box(3.1, 0.12, 0.12, mat('#5a5f68', 0.4, { metalness: 0.5 }), 0.01), 0, 2.66, 0));
  door.add(at(new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.3), basic('#ffffff', 1)), 0, 2.95, 0.01)).children.at(-1).material.map = tex('exitsign', 256, 64, (x, w, h) => { x.fillStyle = '#2E7A4E'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '900 40px Montserrat'; x.textAlign = 'center'; x.fillText('WAY OUT', w / 2, 46); });
  const doorL = new THREE.PointLight('#e8f2ff', 3, 7, 2); doorL.position.set(6.8, 2.0, 2.6); scene.add(doorL);
  // ---------- people
  o.you = add(scene, CAST.you()); o.cashier = add(scene, W3.makePerson({ col: '#2f6b5a', kind: 'jumper', acc: ['ponytail'], tieCol: '#E0A93A', legCol: '#2f3440', iris: '#6b4a2b', seed: 61, s: 1.14 }));
  { const badge = box(0.06, 0.035, 0.005, mat('#f4f0e6', 0.6), 0.003); badge.position.set(0.1, 0.38, 0.19); o.cashier.hips.add(badge); }
  o.turkeyMan = add(scene, shopper(2, { acc: ['beard'], kind: 'coat', col: '#4a5a7a', hat: false, scarf: true }));
  o.deer = add(scene, shopper(5, { kind: 'jumper', col: '#B03A2E', acc: ['glasses'], hat: false, scarf: false })); CP.reindeerJumper(o.deer); o.deer.headG.add(CP.antlers());
  o.cashiers = [0, 2, 3].map(i => add(scene, W3.makePerson({ col: '#2f6b5a', kind: 'jumper', acc: [['bun'], ['beard'], ['glasses']][i % 3], legCol: '#2f3440', iris: '#4f8a4a', seed: 62 + i, s: 1.12 })));
  o.crowd = []; for (let i = 0; i < 26; i++) o.crowd.push(add(scene, shopper(i + 10, { kid: i % 6 === 3 })));
  o.people = { you: o.you, cashier: o.cashier, turkeyMan: o.turkeyMan, deer: o.deer }; o.cashiers.forEach((p, i) => (o.people['cashier' + i] = p)); o.crowd.forEach((p, i) => (o.people['c' + i] = p));
  // ---------- props
  o.trolleys = []; for (let i = 0; i < 10; i++) { const t = CP.trolley(); const f = CP.christmasShop(i + 3, i % 3 !== 2); t.fill.add(f); scene.add(t); o.trolleys.push(t); }
  o.myTrolley = o.trolleys[0];
  o.held = { turkey: CP.turkey(0.9), card: CP.heldCard('#2E5A9A', 'debit'), card2: CP.heldCard('#b8862a', 'credit'), card3: CP.heldCard('#4E9A62', 'debit'), phone: PR.screenPhone(), watch: CP.watch(), wallet: CP.wallet() };
  o.held.phone.setScreen('pay', CP.SCR.pay);
  for (const v of Object.values(o.held)) scene.add(v);
  // the four things on the counter for "debit cards, credit cards, phones and watches"
  o.lineup = new THREE.Group(); scene.add(o.lineup);
  { const a = CP.bankCard('#2E5A9A', 'debit'), b = CP.bankCard('#b8862a', 'credit'), c = PR.screenPhone(), d = CP.watch(); c.setScreen('pay', CP.SCR.pay); c.rotation.x = -Math.PI / 2;
    [a, b, c, d].forEach((m, i) => { m.position.set(0, 0, -0.3 + i * 0.2); o.lineup.add(m); }); o.lineup.items = [a, b, c, d]; }
  const rig = o.rig;
  o.mood = (m) => { const red = m === 'red'; rig.fills[0].color.set(red ? '#ffd8d0' : '#fff2e0'); o.grade = 'day'; };
  o.grade = 'day';
  o.reset = () => {
    for (const P of Object.values(o.people)) P.root.visible = false;
    for (const t of o.trolleys) { t.visible = false; t.rotation.set(0, 0, 0); }
    for (const v of Object.values(o.held)) { if (v.parent !== scene) scene.add(v); v.visible = false; v.rotation.set(0, 0, 0); v.scale.setScalar(1); }
    o.lineup.visible = false;
    for (const T of o.tills) T.cm.setState('tap');
  };
  return o;
}

// ============================================================== HIGH STREET (outdoors, winter): shop fronts along z = -3 facing +z; the cash machine
// is set into the bank-ish building at x = 0; the bakery at x = -4.5; the street turns a corner at x = -9 (side street along -z).
export const ATM_POS = [0, 0, -2.85];
export function highStreetSet() {
  const scene = new THREE.Scene(); scene.background = C3('#c9d2dc');
  const o = { scene };
  scene.fog = new THREE.Fog('#c9d2dc', 18, 46);
  const day = skyTex('day'), dusk = skyTex('dusk');
  scene.add(at(box(80, 0.1, 60, mat('#3a3d42', 0.9), 0), 0, -0.05, 0));                                        // road
  const pave = mat('#ffffff', 0.85, { map: T2.tile('#a9a6a0', '#9a978f') });
  scene.add(at(box(60, 0.14, 3.0, pave, 0.01), 4, 0.07, -1.5));                                                 // pavement in front of the shops
  scene.add(at(box(3.0, 0.14, 30, pave, 0.01), -10.5, 0.07, -15));                                             // side street pavement
  for (let i = -6; i <= 10; i++) scene.add(at(box(1.2, 0.012, 0.12, mat('#e9e2c8', 0.6), 0), i * 2.4, 0.006, 2.4));
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(90, 30), new THREE.MeshBasicMaterial({ map: day, fog: false })); sky.position.set(0, 10, -24); scene.add(sky); o.sky = sky;
  // snow patches on the pavement edge and roofs
  const snowM = mat('#f6f8fb', 0.8);
  for (let i = 0; i < 40; i++) { const r = mulberry(i + 7); const s = sph(0.25 + r() * 0.4, snowM, 12, 8); s.scale.y = 0.18; s.position.set(-20 + i * 1.2 + r(), 0.14, -0.15 + r() * 0.2); scene.add(s); }
  const bld = (x, w, h, col, front) => {
    const g = new THREE.Group(); g.position.set(x, 0, -3.8); scene.add(g);
    g.add(at(shadowy(box(w, h, 1.6, mat(col, 0.85), 0.01)), 0, h / 2, 0));
    g.add(at(box(w + 0.2, 0.25, 1.8, mat('#5a4a40', 0.8), 0.02), 0, h + 0.1, 0));
    g.add(at(box(w + 0.1, 0.12, 1.7, snowM, 0.03), 0, h + 0.28, 0));
    for (let k = 0; k < Math.floor(w / 1.4); k++) g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), mat('#9fb8cc', 0.15, { metalness: 0.3 })), -w / 2 + 0.9 + k * 1.4, h - 1.3, 0.81));
    if (front) front(g, w);
    return g;
  };
  // the bank-ish building with the cash machine
  bld(0, 4.6, 5.2, '#b9b2a4', (g, w) => {
    g.add(at(box(w, 0.5, 0.1, mat('#2E4A7A', 0.5), 0.01), 0, 3.3, 0.85));
    g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.2), mat('#1d2a38', 0.15, { metalness: 0.4 })), 1.4, 1.1, 0.81));
  });
  o.atm = CP.cashMachine(); o.atm.position.set(ATM_POS[0] - 0.6, 0, -2.98); scene.add(o.atm);
  o.atm.add(at(box(1.05, 2.2, 0.06, mat('#2a2d33', 0.4), 0.01), 0, 1.2, -0.04));
  // the bakery: window full of loaves and cakes, striped awning, sign
  bld(-4.6, 4.4, 4.6, '#e9d6b6', (g, w) => {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.5), new THREE.MeshBasicMaterial({ toneMapped: false, color: C3('#ffffff').multiplyScalar(1.4), map: tex('bakerywin', 640, 320, (x, W2, H2) => {
      x.fillStyle = '#f6dca8'; x.fillRect(0, 0, W2, H2); const r = mulberry(22);
      for (let s = 0; s < 2; s++) { x.fillStyle = '#b8966a'; x.fillRect(0, 140 + s * 150, W2, 8); for (let i = 0; i < 8; i++) { const cx = 40 + i * 78, cy = 120 + s * 150; x.fillStyle = ['#c8843a', '#e0a95a', '#a8642a', '#f4e6c8'][Math.floor(r() * 4)]; x.beginPath(); x.ellipse(cx, cy, 30, 20, 0, 0, TAU); x.fill(); x.strokeStyle = 'rgba(80,40,10,0.4)'; x.lineWidth = 3; for (let k = -1; k <= 1; k++) { x.beginPath(); x.moveTo(cx + k * 10 - 6, cy - 12); x.lineTo(cx + k * 10 + 6, cy + 10); x.stroke(); } } }
    }) }));
    win.position.set(-0.3, 1.15, 0.81); g.add(win);
    const aw = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.9), mat('#ffffff', 0.7, { side: THREE.DoubleSide, map: T2.stripes('#f4f0e6', '#C9473A', 12) })); aw.position.set(-0.3, 2.25, 1.15); aw.rotation.x = -1.0; g.add(aw);
    const sg = CP.litSign('BAKERY', 2.0, 0.42, '#8a4a2a', '#ffe9c8', 1.0); sg.position.set(-0.3, 2.95, 0.86); g.add(sg);
    g.add(at(box(0.9, 2.0, 0.05, mat('#4E9A62', 0.5), 0.01), 1.6, 1.0, 0.82));
  });
  // more shops along the street (charity shop, café, a closed unit) and the corner building
  bld(5.0, 4.8, 4.4, '#a8765a', (g) => { const s = CP.litSign('CAFE', 1.4, 0.36, '#2f6b3e', '#ffe9a0', 1.0); s.position.set(0, 2.9, 0.86); g.add(s); g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), basic('#ffe2b0', 1.2)), 0, 1.2, 0.81)); });
  bld(9.8, 4.4, 4.8, '#c9a27a', (g) => { const s = CP.litSign('BOOKS', 1.4, 0.36, '#2E4A7A', '#F3E6CF', 1.0); s.position.set(0, 2.9, 0.86); g.add(s); g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.6), basic('#f6e2c0', 1.1)), 0, 1.2, 0.81)); });
  bld(-8.4, 2.8, 5.0, '#9a6e58');
  // the corner: building along the side street
  const side = new THREE.Group(); scene.add(side);
  side.add(at(shadowy(box(1.6, 4.6, 12, mat('#b48a68', 0.85), 0.01)), -12.4, 2.3, -10));
  side.add(at(box(1.8, 0.12, 12.2, snowM, 0.03), -12.4, 4.7, -10));
  for (let k = 0; k < 7; k++) side.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), mat('#9fb8cc', 0.15, { metalness: 0.3 })), -11.59, 3.0, -5 - k * 1.5)).children.at(-1).rotation.y = Math.PI / 2;
  // lamp posts + Christmas lights across the street
  o.lamps = [];
  for (const x of [-7, 2.6, 12]) { scene.add(at(cyl(0.06, 0.08, 4.2, mat('#2a2d33', 0.5, { metalness: 0.5 }), 10), x, 2.1, -0.2)); const b = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 10), basic('#ffd9a0', 1)); b.position.set(x, 4.25, -0.2); scene.add(b); o.lamps.push(b); }
  o.xl = new THREE.Group(); scene.add(o.xl);
  for (let k = 0; k < 3; k++) for (let i = 0; i < 36; i++) { const x = -12 + k * 9 + i * 0.25; const y = 4.0 - Math.sin(i / 35 * Math.PI) * 0.6; const b = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), basic(['#ffcf6a', '#ff8a6a', '#ffe9a0', '#8ad0ff'][i % 4], 3)); b.position.set(x, y, -0.2 + Math.sin(i / 35 * Math.PI) * 0.0); o.xl.add(b); }
  o.rig = lightRig(scene, { sun: { dir: [0.5, 1.1, 0.9], col: '#eef2f8', int: 2.2, target: [-2, 0, -2], area: 14 }, sky: ['#dfe6ee', '#7a7a80', 1.3], envInt: 0.35 });
  // ---------- people: you, Mum, the queue (made of shoppers)
  o.you = add(scene, CAST.you()); o.mum = add(scene, CAST.mum());
  { const s = CP.scarf('#E0A93A'); s.position.y = 0.49; o.you.hips.add(s); }
  o.q = []; for (let i = 0; i < 40; i++) o.q.push(add(scene, shopper(i + 40, { kid: i % 7 === 4 })));
  o.people = { you: o.you, mum: o.mum }; o.q.forEach((p, i) => (o.people['q' + i] = p));
  o.held = { card: CP.heldCard('#2E5A9A', 'debit'), notes: new THREE.Group() };
  for (let i = 0; i < 3; i++) { const n = PR.note(i); n.position.set(i * 0.01, i * 0.004, 0); o.held.notes.add(n); }
  for (const v of Object.values(o.held)) scene.add(v);
  const rig = o.rig;
  o.mood = (m) => {
    const d = m === 'dusk';
    rig.sun.color.set(d ? '#ffb48a' : '#eef2f8'); rig.sun.intensity = d ? 1.2 : 2.2; rig.hemi.intensity = d ? 0.55 : 1.3;
    scene.background.set(d ? '#5c5d9c' : '#c9d2dc'); scene.fog.color.set(d ? '#6a6a9a' : '#c9d2dc'); sky.material.map = d ? dusk : day;
    o.lamps.forEach(b => b.material.color.copy(C3('#ffd9a0').multiplyScalar(d ? 4 : 1.2)));
    o.grade = d ? 'payoff' : 'day'; o.gamt = d ? 0.25 : 0.3;
  };
  o.reset = () => { o.mood('day'); for (const P of Object.values(o.people)) P.root.visible = false; for (const v of Object.values(o.held)) { if (v.parent !== scene) scene.add(v); v.visible = false; } o.atm.setScreen('welcome'); o.atm.cash.visible = false; o.atm.slotLight.visible = true; };
  return o;
}
// the queue along the pavement from the cash machine, past the bakery and round the corner: slot n -> [x, z, ry]
export function queueSlot(n) {
  const x0 = ATM_POS[0] - 0.75, gap = 0.62;
  const along = n * gap;                                  // distance from the machine
  const straight = 10.9;                                  // from the machine to the corner (x = -11.6)
  if (along < straight) return [x0 - along, -2.05 + (n % 2) * 0.06, Math.PI / 2];
  const s = along - straight; return [-11.05 + (n % 2) * 0.05, -2.6 - s, 0];
}

// ============================================================== RETAIL PARK: the supermarket front (doors at x = 0, z = -6), its car park (z -4 .. 8),
// the barrier at the car park exit (x = 9), the petrol station (pumps at x 15..18, z 2) with the all-night pay window, and the taxi rank (x = -7)
export const RP = { doors: [0, 0, -5.9], barrier: [9, 0, 4], pumps: [16, 0, 1.5], kiosk: [16.5, 0, -3.2], taxi: [-7.5, 0, -3.4] };
export function retailParkSet() {
  const scene = new THREE.Scene(); scene.background = C3('#c9d2dc');
  const o = { scene };
  scene.fog = new THREE.Fog('#c9d2dc', 24, 70);
  const day = skyTex('day'), dusk = skyTex('dusk'), night = skyTex('night');
  scene.add(at(box(120, 0.1, 90, mat('#ffffff', 0.9, { map: T2.carpet('#45484e') }), 0), 0, -0.05, 0));
  for (let i = -6; i <= 6; i++) for (const z of [0, 5]) scene.add(at(box(0.1, 0.012, 2.4, mat('#e9e2c8', 0.6), 0), i * 2.6, 0.006, z));
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(140, 40), new THREE.MeshBasicMaterial({ map: day, fog: false })); sky.position.set(0, 12, -40); scene.add(sky); o.sky = sky;
  // the supermarket building
  const sm = new THREE.Group(); sm.position.set(0, 0, -9); scene.add(sm);
  sm.add(at(shadowy(box(26, 6.5, 6, mat('#dcd8ce', 0.8), 0.02)), 0, 3.25, 0));
  sm.add(at(box(26.2, 0.6, 6.2, mat('#2f6b3e', 0.6), 0.02), 0, 6.5, 0));
  sm.add(at(new THREE.Mesh(new THREE.PlaneGeometry(10, 2.8), basic('#ffe8c0', 1.2)), 0, 1.4, 3.01));        // glass front, lit inside
  for (let k = -5; k <= 5; k++) sm.add(at(box(0.08, 2.9, 0.1, mat('#5a5f68', 0.4, { metalness: 0.5 }), 0.01), k, 1.45, 3.05));
  const smSign = CP.litSign('SUPERMARKET', 7, 1.1, '#2f6b3e', '#f6f2e0', 1.2); smSign.position.set(0, 4.6, 3.05); sm.add(smSign);
  o.smShutter = at(box(10, 2.8, 0.06, mat('#ffffff', 0.5, { map: T2.stripes('#9aa0a8', '#8a9098', 40) }), 0.005), 0, 1.4, 3.08); sm.add(o.smShutter);
  // the door signs (CASH ONLY / TWO LOAVES EACH) and the CLOSED sign for Christmas Day
  o.doorSign = CP.paperSign(['CASH ONLY', 'TWO LOAVES EACH'], 1.2, 0.8, { underline: true }); o.doorSign.position.set(-2.2, 1.6, 3.11); sm.add(o.doorSign);
  o.closedSign = CP.paperSign(['CLOSED', 'CHRISTMAS DAY'], 1.4, 0.8, { col: RED_ }); o.closedSign.position.set(0, 1.7, 3.12); sm.add(o.closedSign);
  // trolley bay, lamp posts, a few parked cars
  o.cars = [];
  [[-9, 1.2, '#4F86C6'], [-5, 1.2, '#C9473A'], [-1, 6.2, '#e9e4da'], [3.5, 1.2, '#2a2d33'], [6.2, 6.2, '#4E9A62'], [-6.5, 6.2, '#E0A93A']].forEach(([x, z, c]) => { const car = carMesh(c); car.position.set(x, 0, z); car.rotation.y = Math.PI / 2; scene.add(car); o.cars.push(car); });
  o.mumCar = carMesh('#7a5aa8'); scene.add(o.mumCar);
  o.lamps = [];
  for (const [x, z] of [[-10, 3], [0, 3], [10, 3], [16, 4.5], [-10, 8], [10, 8]]) { scene.add(at(cyl(0.08, 0.1, 6, mat('#5a5f68', 0.5, { metalness: 0.5 }), 10), x, 3, z)); const b = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.12, 0.3), basic('#fff0d0', 1)); b.position.set(x + 0.3, 6, z); scene.add(b); o.lamps.push(b); }
  // the barrier at the exit
  o.barrier = CP.barrier(); o.barrier.position.set(...RP.barrier); o.barrier.rotation.y = -Math.PI / 2; scene.add(o.barrier);
  // petrol station: canopy, pumps, kiosk with the night pay window
  const ps = new THREE.Group(); scene.add(ps);
  ps.add(at(box(9, 0.5, 6, mat('#f2f2ef', 0.5), 0.02), 16.5, 4.6, 1.5));
  ps.add(at(box(9.04, 0.3, 6.04, mat('#2E7A4E', 0.5), 0.02), 16.5, 4.5, 1.5));
  for (const [x, z] of [[13.5, 0], [19.5, 0], [13.5, 3], [19.5, 3]]) ps.add(at(cyl(0.15, 0.15, 4.4, mat('#e9ecef', 0.4), 12), x, 2.2, z));
  o.canopyLights = []; for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.03, 0.3), basic('#ffffff', 1)); l.position.set(13 + (i % 3) * 3.4, 4.34, 0.5 + Math.floor(i / 3) * 2); ps.add(l); o.canopyLights.push(l); }
  o.pumps = []; for (const x of [15, 18]) { const p = CP.petrolPump(); p.position.set(x, 0, 1.5); ps.add(p); o.pumps.push(p); }
  o.pump = o.pumps[0];
  const kiosk = new THREE.Group(); kiosk.position.set(...RP.kiosk); ps.add(kiosk); o.kiosk = kiosk;
  kiosk.add(at(shadowy(box(6, 3.2, 3, mat('#e9ecef', 0.6), 0.02)), 0, 1.6, -1.5));
  kiosk.add(at(new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.0), basic('#ffe8c0', 1.3)), 0, 1.4, 0.01));
  const kw = new THREE.Group(); kw.position.set(-2.4, 0, 0.05); kiosk.add(kw); o.payWin = kw;              // the night pay window (left end)
  kw.add(at(box(0.9, 0.7, 0.04, mat('#1d2a38', 0.1, { metalness: 0.4 }), 0.01), 0, 1.35, 0));
  kw.add(at(box(0.8, 0.05, 0.35, mat('#c9ced6', 0.3, { metalness: 0.7 }), 0.01), 0, 1.0, 0.17));
  o.kioskCM = CP.cardMachine({ glowInt: 1.2, glowDist: 2.5, amt: '£1.20' }); o.kioskCM.position.set(0.1, 1.02, 0.18); kw.add(o.kioskCM);
  o.crisps = new THREE.Group(); { const b = box(0.16, 0.22, 0.06, mat('#E0A93A', 0.3), 0.03); b.position.y = 0.11; o.crisps.add(b); const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.1), mat('#ffffff', 0.5, { map: tex('crisps', 128, 100, (x, w, h) => { x.fillStyle = '#C9473A'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '900 26px Montserrat'; x.textAlign = 'center'; x.fillText('CRISPS', w / 2, 60); }) })); lab.position.set(0, 0.12, 0.031); o.crisps.add(lab); } kw.add(o.crisps); o.crisps.position.set(-0.22, 1.03, 0.2);
  o.kioskKeeper = add(scene, W3.makePerson({ col: '#2E7A4E', kind: 'jumper', acc: ['beard'], legCol: '#2f3440', iris: '#6b4a2b', seed: 81, s: 1.16 }));
  const ksign = CP.litSign('OPEN 24 HOURS', 2.2, 0.36, '#2E7A4E', '#ffffff', 1.3); ksign.position.set(0, 2.85, 0.05); kiosk.add(ksign);
  // the taxi rank sign with its sticker
  o.taxi = CP.poleSign(['TAXI RANK', 'CARD ONLY'], '#1a1a1a', '#ffd23f', 0.9, 0.6); o.taxi.position.set(...RP.taxi); scene.add(o.taxi);
  o.taxiCar = carMesh('#1a1a1a'); o.taxiCar.position.set(-9.5, 0, -1.6); scene.add(o.taxiCar);
  { const t = CP.litSign('TAXI', 0.5, 0.16, '#ffd23f', '#1a1a1a', 1.3); t.position.set(0, 1.42, 0); t.rotation.y = Math.PI / 2; o.taxiCar.add(t); }
  o.rig = lightRig(scene, { sun: { dir: [0.5, 1.1, 0.9], col: '#eef2f8', int: 2.2, target: [4, 0, 0], area: 22 }, sky: ['#dfe6ee', '#7a7a80', 1.3], envInt: 0.35 });
  o.nightLights = []; for (const [x, y, z, c, I] of [[16.5, 4.0, 1.5, '#ffffff', 22], [0, 5, 3, '#fff0d0', 14], [14.1, 1.8, -2.6, '#ffe8c0', 6], [10, 5, 3, '#fff0d0', 10]]) { const L = new THREE.PointLight(c, 0, 16, 2); L.position.set(x, y, z); L.userData.I = I; scene.add(L); o.nightLights.push(L); }
  // people
  o.you = add(scene, CAST.you()); o.mum = add(scene, CAST.mum());
  o.q = []; for (let i = 0; i < 44; i++) o.q.push(add(scene, shopper(i + 90, { kid: i % 7 === 2 })));
  o.people = { you: o.you, mum: o.mum, kioskKeeper: o.kioskKeeper }; o.q.forEach((p, i) => (o.people['q' + i] = p));
  o.held = { card: CP.heldCard('#2E5A9A', 'debit'), crisps: o.crisps.clone() };
  for (const v of Object.values(o.held)) scene.add(v);
  const rig = o.rig;
  o.mood = (m) => {
    const d = m === 'dusk', n = m === 'night';
    rig.sun.color.set(n ? '#7f95d6' : d ? '#ff9a6a' : '#eef2f8'); rig.sun.intensity = n ? 0.35 : d ? 1.1 : 2.2; rig.hemi.intensity = n ? 0.2 : d ? 0.5 : 1.3; rig.hemi.color.set(n ? '#3a4a7a' : '#dfeaf6');
    scene.environmentIntensity = n ? 0.06 : 0.35;
    const bg = n ? '#0e1430' : d ? '#5c5d9c' : '#c9d2dc'; scene.background.set(bg); scene.fog.color.set(n ? '#141a38' : d ? '#6a6a9a' : '#c9d2dc'); sky.material.map = n ? night : d ? dusk : day;
    const on = n || d; o.lamps.forEach(b => b.material.color.copy(C3('#fff0d0').multiplyScalar(on ? 4 : 1))); o.canopyLights.forEach(b => b.material.color.copy(C3('#ffffff').multiplyScalar(on ? 4 : 1.2)));
    o.nightLights.forEach(L => (L.intensity = n ? L.userData.I : d ? L.userData.I * 0.4 : 0));
    o.grade = n ? 'night' : d ? 'payoff' : 'day'; o.gamt = n ? 0.22 : 0.3;
  };
  o.reset = () => {
    o.mood('day'); for (const P of Object.values(o.people)) P.root.visible = false; for (const v of Object.values(o.held)) { if (v.parent !== scene) scene.add(v); v.visible = false; }
    o.smShutter.visible = false; o.doorSign.visible = false; o.closedSign.visible = false; o.mumCar.visible = false; o.barrier.setArm(0); o.barrier.setScreen('INSERT CARD', '#e8f0fa'); o.pump.setScreen(['CARD ONLY']); o.kioskCM.setState('tap', '£1.20');
  };
  return o;
}
const RED_ = '#C9473A';
export function carMesh(col = '#4F86C6') {
  const g = new THREE.Group(), body = mat(col, 0.3, { metalness: 0.3 }), glass = mat('#1d2a38', 0.1, { metalness: 0.4 });
  g.add(at(shadowy(box(3.4, 0.6, 1.6, body, 0.18)), 0, 0.55, 0));
  g.add(at(shadowy(box(2.0, 0.5, 1.45, glass, 0.14)), -0.2, 1.05, 0));
  g.add(at(box(1.9, 0.06, 1.4, body, 0.03), -0.2, 1.3, 0));
  for (const [x, z] of [[-1.1, 0.75], [1.1, 0.75], [-1.1, -0.75], [1.1, -0.75]]) { const w = cyl(0.32, 0.32, 0.22, mat('#1a1a1e', 0.7), 20); w.rotation.x = Math.PI / 2; w.position.set(x, 0.32, z); g.add(w); const hub = cyl(0.16, 0.16, 0.23, mat('#b9bec6', 0.3, { metalness: 0.8 }), 16); hub.rotation.x = Math.PI / 2; hub.position.set(x, 0.32, z); g.add(hub); }
  for (const z of [-0.55, 0.55]) { const hl = new THREE.Mesh(new THREE.CircleGeometry(0.1, 14), basic('#fff6d8', 2.5)); hl.rotation.y = Math.PI / 2; hl.position.set(1.71, 0.62, z); g.add(hl); }
  return g;
}

// ============================================================== NANA'S BEDROOM: floral wallpaper, wardrobe (tin on top) on the back wall, armchair, lamp, bed edge
export const WARD = [-1.0, 0, -2.0];
export function nanaRoomSet() {
  const scene = new THREE.Scene(); scene.background = C3('#140f0b');
  const o = { scene };
  scene.add(roomShell({ w: 5.4, d: 4.6, h: 2.6, wall: mat('#ffffff', 0.95, { map: T2.wallpaper('#E9DCC8', '#b8869a') }), floor: mat('#ffffff', 0.95, { map: T2.carpet('#8a6a7a') }),
    walls: ['back', 'left', 'right'], windows: [{ wall: 'right', c: -0.6, y0: 0.9, w: 1.3, h: 1.2 }], sky: 'night', skirting: '#efe6d6' }));
  o.rig = lightRig(scene, { sun: { dir: [1.0, 0.6, 0.3], col: '#7f95d6', int: 0.35, target: [0, 0, 0], area: 5 }, sky: ['#ffe8c8', '#4a3a2a', 0.45],
    fill: [{ pos: [0.9, 1.4, -1.2], col: '#ffc27a', int: 3.2, dist: 5 }, { pos: [-1.5, 2.2, 0.8], col: '#ffd9a8', int: 1.4, dist: 6 }], envInt: 0.2 });
  // wardrobe
  const wd = new THREE.Group(); wd.position.set(...WARD); scene.add(wd); o.wardrobe = wd;
  const wood = mat('#ffffff', 0.55, { map: T2.wood('#8a5a3a', 21) });
  wd.add(at(shadowy(box(1.3, 2.0, 0.6, wood, 0.02)), 0, 1.0, 0));
  wd.add(at(box(1.36, 0.06, 0.66, mat('#6b4428', 0.5), 0.01), 0, 2.02, 0));
  for (const dx of [-0.32, 0.32]) { wd.add(at(box(0.6, 1.8, 0.02, mat('#9a6a47', 0.5), 0.01), dx, 1.05, 0.31)); wd.add(at(sph(0.02, mat('#d8b36a', 0.3, { metalness: 0.8 }), 10, 8), dx > 0 ? 0.06 : -0.06, 1.1, 0.33)); }
  o.tin = PR.biscuitTin(); o.tin.scale.setScalar(1.6); o.tin.position.set(0.15, 2.05, 0.05); wd.add(o.tin);
  // re-label the tin (Nana's: no "chicken fund")
  { const top = o.tin.lid.children.find(m => m.geometry && m.geometry.type === 'CircleGeometry'); top.material = top.material.clone(); top.material.map = tex('nanatin', 256, 256, (x, w, h) => { x.fillStyle = '#7a1f2a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#E0B84A'; x.lineWidth = 8; x.beginPath(); x.arc(w / 2, h / 2, w * 0.42, 0, TAU); x.stroke(); x.fillStyle = '#E0B84A'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.beginPath(); x.arc(w / 2 + Math.cos(a) * 70, h / 2 + Math.sin(a) * 70, 9, 0, TAU); x.fill(); } x.fillStyle = '#f4e6c8'; x.font = '700 34px Caveat'; x.textAlign = 'center'; x.fillText('Biscuits', w / 2, h / 2 + 12); });
    const sd = o.tin.children[0]; sd.material = sd.material.clone(); sd.material.map = tex('nanatinside', 512, 128, (x, w, h) => { x.fillStyle = '#7a1f2a'; x.fillRect(0, 0, w, h); x.fillStyle = '#E0B84A'; for (let i = 0; i < 16; i++) { x.beginPath(); x.arc(i * 32 + 16, h / 2, 10, 0, TAU); x.fill(); } x.fillRect(0, 8, w, 6); x.fillRect(0, h - 14, w, 6); });
    o.tin.children.filter(m => m.geometry && m.geometry.type === 'PlaneGeometry').forEach(m => (m.visible = false)); }
  // the notes inside the tin (shown when the lid is off): bundles held by elastic bands
  o.tinNotes = new THREE.Group(); o.tin.add(o.tinNotes);
  for (let i = 0; i < 6; i++) { const b = new THREE.Group(); for (let k = 0; k < 5; k++) { const n = PR.note(i + k); n.rotation.x = -Math.PI / 2; n.position.y = k * 0.003; b.add(n); } b.add(at(box(0.02, 0.018, 0.07, mat('#C9473A', 0.5), 0.003), 0.03, 0.008, 0)); b.scale.setScalar(0.62); b.position.set(-0.05 + (i % 2) * 0.1 * 0.62 * 1.2, 0.02 + Math.floor(i / 2) * 0.012, -0.035 + (i % 3) * 0.035); b.rotation.y = (i % 2) * 0.2; o.tinNotes.add(b); }
  o.tinNotes.scale.setScalar(1 / 1.6 * 1.6); o.tinNotes.position.y = 0.01;
  // armchair, lamp on a side table, bed corner, a photo
  const ch = new THREE.Group(); ch.position.set(1.2, 0, -0.9); ch.rotation.y = -0.6; scene.add(ch); o.chair = ch;
  const cm = mat('#8FB39A', 0.95);
  ch.add(at(shadowy(box(0.8, 0.42, 0.75, cm, 0.08)), 0, 0.21, 0)); ch.add(at(shadowy(box(0.8, 0.6, 0.2, cm, 0.08)), 0, 0.7, -0.3));
  for (const dx of [-0.38, 0.38]) ch.add(at(shadowy(box(0.14, 0.62, 0.75, cm, 0.06)), dx, 0.31, 0));
  ch.add(at(box(0.6, 0.1, 0.55, mat('#a3c3aa', 0.95), 0.04), 0, 0.46, 0.04));
  const st = new THREE.Group(); st.position.set(2.0, 0, -1.6); scene.add(st);
  st.add(at(shadowy(box(0.45, 0.6, 0.45, mat('#7c5034', 0.6), 0.02)), 0, 0.3, 0));
  const lamp = lampSmall(true); lamp.position.set(0, 0.6, 0); lamp.scale.setScalar(1.3); st.add(lamp);
  const bed = new THREE.Group(); bed.position.set(-1.9, 0, 0.4); scene.add(bed);
  bed.add(at(shadowy(box(1.5, 0.5, 2.0, mat('#efe6d6', 0.9), 0.05)), 0, 0.25, 0)); bed.add(at(shadowy(box(1.52, 0.12, 2.02, mat('#b8506a', 0.95), 0.04)), 0, 0.53, 0.05));
  const ph = poster(0.3, 0.38, (q, w, h) => { q.fillStyle = '#d8b36a'; q.fillRect(0, 0, w, h); q.fillStyle = '#e9e2c8'; q.fillRect(w * 0.1, h * 0.08, w * 0.8, h * 0.84); q.fillStyle = '#8FB39A'; q.fillRect(w * 0.1, h * 0.55, w * 0.8, h * 0.37); q.fillStyle = '#111'; q.beginPath(); q.arc(w * 0.4, h * 0.42, w * 0.12, 0, TAU); q.arc(w * 0.62, h * 0.45, w * 0.1, 0, TAU); q.fill(); }, 'nanaphoto'); ph.position.set(0.3, 1.6, -2.29); scene.add(ph);
  o.nana = add(scene, CAST.nana()); CP.slippers(o.nana);
  o.people = { nana: o.nana };
  o.mood = () => {}; o.grade = 'day'; o.gamt = 0.3;
  o.reset = () => { for (const P of Object.values(o.people)) P.root.visible = false; o.tin.lid.position.set(0, 0.09, 0); o.tin.lid.rotation.set(0, 0, 0); if (o.tin.parent !== wd) { wd.add(o.tin); } o.tin.position.set(0.15, 2.05, 0.05); o.tin.rotation.set(0, 0, 0); o.tin.scale.setScalar(1.6); };
  return o;
}

// ============================================================== PUB, 1970 (warm, brown; graded sepia in the scenes): the bar along x at z = -1.2
export function pubSet() {
  const scene = new THREE.Scene(); scene.background = C3('#140f0b');
  const o = { scene };
  scene.add(roomShell({ w: 7, d: 6, h: 2.7, wall: mat('#ffffff', 0.95, { map: T2.wallpaper('#7a4a2a', '#9a6a3a') }), floor: mat('#ffffff', 0.7, { map: T2.wood('#5a3a22', 31) }),
    walls: ['back', 'left', 'right'], windows: [{ wall: 'left', c: 0.6, y0: 0.9, w: 1.4, h: 1.1 }], sky: 'day', skirting: '#3a2414' }));
  o.rig = lightRig(scene, { sun: { dir: [-1.0, 0.7, 0.4], col: '#ffd6a0', int: 1.6, target: [0, 0, 0], area: 6 }, sky: ['#ffe2b8', '#3a2414', 0.6],
    fill: [{ pos: [0, 2.4, 0.2], col: '#ffc27a', int: 4, dist: 6 }, { pos: [-2, 2.2, -1.8], col: '#ffb070', int: 2, dist: 4 }, { pos: [2.2, 2.2, -1.8], col: '#ffb070', int: 2, dist: 4 }], envInt: 0.2 });
  const bar = new THREE.Group(); bar.position.set(0, 0, -1.2); scene.add(bar); o.bar = bar;
  bar.add(at(shadowy(box(5, 1.05, 0.7, mat('#ffffff', 0.5, { map: T2.wood('#6b3a1e', 9) }), 0.02)), 0, 0.525, 0));
  bar.add(at(shadowy(box(5.2, 0.06, 0.9, mat('#4a2814', 0.35), 0.02)), 0, 1.08, 0));
  for (let i = 0; i < 4; i++) { const h = new THREE.Group(); h.position.set(-1.2 + i * 0.8, 1.11, -0.15); bar.add(h); h.add(at(cyl(0.025, 0.025, 0.06, mat('#d8b36a', 0.3, { metalness: 0.8 }), 10), 0, 0.03, 0)); h.add(at(cyl(0.022, 0.03, 0.3, mat(['#7a2a1a', '#2a3a1a', '#1a2a4a', '#6a4a1a'][i], 0.4), 12), 0, 0.21, 0)); }
  // back shelves with bottles and a mirror
  const back = new THREE.Group(); back.position.set(0, 0, -2.85); scene.add(back);
  back.add(at(box(4.2, 1.0, 0.04, mat('#c9c4b8', 0.05, { metalness: 0.9 }), 0.01), 0, 1.75, 0.03));
  for (let k = 0; k < 2; k++) { back.add(at(box(4.4, 0.04, 0.25, mat('#4a2814', 0.5), 0.01), 0, 1.0 + k * 0.42, 0.13)); for (let i = 0; i < 18; i++) back.add(at(shadowy(cyl(0.035, 0.035, 0.26, mat(['#2f5a3a', '#6a1a2a', '#c8a050', '#3a4a6a', '#8a5a2a'][(i + k) % 5], 0.15), 12)), -2.0 + i * 0.235, 1.15 + k * 0.42, 0.13)); }
  // stools, a table, a dartboard-free wall (keep it generic)
  for (let i = 0; i < 4; i++) { const s = new THREE.Group(); s.position.set(-1.6 + i * 1.05, 0, -0.45); scene.add(s); s.add(at(cyl(0.18, 0.18, 0.06, mat('#7a2a1a', 0.7), 16), 0, 0.72, 0)); s.add(at(cyl(0.025, 0.03, 0.7, mat('#3a2414', 0.5), 8), 0, 0.36, 0)); }
  const tb = new THREE.Group(); tb.position.set(2.2, 0, 1.0); scene.add(tb); tb.add(at(shadowy(cyl(0.45, 0.45, 0.04, mat('#5a3a22', 0.5), 24)), 0, 0.74, 0)); tb.add(at(cyl(0.05, 0.08, 0.72, mat('#3a2414', 0.5), 10), 0, 0.36, 0));
  o.sign = poster(1.2, 0.5, (x, w, h) => { x.fillStyle = '#2a1a0e'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d8b36a'; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = '#e8d0a0'; x.font = `700 ${h * 0.34}px Caveat`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Cheques cashed here', w / 2, h / 2); }, 'pubsign');
  o.sign.position.set(2.0, 1.8, -2.98); scene.add(o.sign);
  // people in 1970 colours: landlord behind the bar, customers
  const seventies = ['#a8642a', '#7a5a2a', '#c8843a', '#5a6a3a', '#8a4a3a', '#d8a040', '#6a4a7a'];
  o.landlord = add(scene, W3.makePerson({ col: '#f2efe6', kind: 'coat', tieCol: '#7a2a1a', acc: ['beard'], legCol: '#3a2a1a', iris: '#6b4a2b', seed: 301, s: 1.2 }));
  o.pp = []; for (let i = 0; i < 7; i++) o.pp.push(add(scene, W3.makePerson({ col: seventies[i], kind: ['coat', 'jumper', 'cardigan'][i % 3], acc: [['beard'], ['ponytail'], [], ['glasses'], ['bun'], ['beard', 'glasses'], []][i], legCol: ['#3a2a1a', '#2f3440', '#5a4a3a'][i % 3], iris: '#6b4a2b', seed: 310 + i, s: 1.12 + (i % 3) * 0.04 })));
  o.people = { landlord: o.landlord }; o.pp.forEach((p, i) => (o.people['p' + i] = p));
  o.cheques = []; for (let i = 0; i < 4; i++) { const c = CP.cheque({ old: true, payee: ['The Brass Lamp', 'M. Byrne', 'P. Walsh', 'Cash'][i], amt: ['5.00', '12.00', '3.50', '20.00'][i], words: ['Five pounds', 'Twelve pounds', 'Three pounds 10s', 'Twenty pounds'][i], sig: ['T. Kelly', 'J. Doyle', 'A. Murphy', 'S. Ryan'][i] }); scene.add(c); o.cheques.push(c); }
  o.pints = []; for (let i = 0; i < 5; i++) { const g = new THREE.Group(); g.add(at(cyl(0.04, 0.035, 0.15, new THREE.MeshStandardMaterial({ color: '#3a1a0a', roughness: 0.1 }), 14), 0, 0.075, 0)); g.add(at(cyl(0.041, 0.041, 0.025, mat('#f4ecd8', 0.6), 14), 0, 0.15, 0)); scene.add(g); o.pints.push(g); }
  o.mood = () => {}; o.grade = 'memory'; o.gamt = 0.9;
  o.reset = () => { for (const P of Object.values(o.people)) P.root.visible = false; o.cheques.forEach(c => { if (c.parent !== scene) scene.add(c); c.visible = false; }); o.pints.forEach(p => (p.visible = false)); };
  return o;
}
