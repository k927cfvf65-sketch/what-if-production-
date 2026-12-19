// New sets and props for "a pound of muscle every day": the front hall and door (inside and out), the swimming pool
// (cutaway), the shopping centre lift, a farm field with cattle; and props: bathroom scales, office chair, mattresses,
// a pull-up bar, bottles, food, knitting. Units are metres. Every set has reset() and mood().
import { CAST, W3, THREE } from './common.js';
import * as PR from './props.js';
const { mat, glossBlack, tex, T2, box, cyl, sph, plane, at, shadowy, lightRig, skyTex } = W3;
const basic = (col, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), toneMapped: k <= 1 });
const C3 = (c) => new THREE.Color(c);
const people = (scene, defs) => { const P = {}; for (const [k, fn] of Object.entries(defs)) { P[k] = fn(); scene.add(P[k].root); } return P; };
function swapSky(m, to) { if (m.material.map !== to) { m.material.map = to; m.material.needsUpdate = true; } }

const brickTex = (key, base = '#9a5a44') => tex('brick-' + key, 512, 512, (x, w, h) => {
  x.fillStyle = '#cfc6b8'; x.fillRect(0, 0, w, h); const r = mulberry(5);
  for (let row = 0; row < 16; row++) for (let i = -1; i < 9; i++) {
    const bx = i * 64 + (row % 2) * 32, by = row * 32; x.fillStyle = shade(base, (r() - 0.5) * 0.22); x.fillRect(bx + 2, by + 2, 60, 28);
  }
}, { repeat: [3, 3] });
const snowM = () => mat('#f4f7fb', 0.75);

// ============================================================== FRONT HALL + FRONT DOOR (one set: inside is z > 0, outside z < 0)
// The door opening is 0.84 m wide (a typical English front door) and 2.0 m tall, centred on x = 0 in the wall at z = 0.
export const DOOR_W = 0.84, DOOR_H = 2.0;
export function hallSet() {
  const scene = new THREE.Scene(); scene.background = C3('#0d1430');
  const o = { scene };
  const wallM = mat('#ffffff', 0.95, { map: T2.wallpaper('#E6D8BE', '#CDB48C') }), trim = mat('#f6f1e8', 0.5);
  const brick = mat('#ffffff', 0.92, { map: brickTex('front') });
  // inside: floor, side walls, ceiling
  scene.add(at(box(3.4, 0.1, 4.6, mat('#ffffff', 0.7, { map: T2.wood('#9a6a44', 9) }), 0), 0, -0.05, 2.2));
  scene.add(at(box(0.12, 2.6, 4.6, wallM, 0), -1.66, 1.3, 2.2)); scene.add(at(box(0.12, 2.6, 4.6, wallM, 0), 1.66, 1.3, 2.2));
  o.ceil = at(box(3.4, 0.08, 4.6, mat('#f3eee4', 0.9), 0), 0, 2.64, 2.2); scene.add(o.ceil);
  const runner = plane(0.9, 2.6, mat('#ffffff', 0.95, { map: tex('hallrug', 256, 512, (x, w, h) => { x.fillStyle = '#8a3a34'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e0b870'; x.lineWidth = 10; x.strokeRect(14, 14, w - 28, h - 28); }) }));
  runner.rotation.x = -Math.PI / 2; runner.position.set(-0.3, 0.006, 1.6); scene.add(runner);
  // the door wall: inside skin (wallpaper) and outside skin (brick, a two-storey front)
  const hw = DOOR_W / 2;
  const skin = (z, th, x0, x1, y1, m) => { scene.add(at(box(-hw - x0, y1, th, m, 0), (x0 - hw) / 2, y1 / 2, z)); scene.add(at(box(x1 - hw, y1, th, m, 0), (x1 + hw) / 2, y1 / 2, z)); scene.add(at(box(DOOR_W, y1 - DOOR_H, th, m, 0), 0, (DOOR_H + y1) / 2, z)); };
  skin(0.06, 0.12, -1.6, 1.6, 2.6, wallM);
  skin(-0.07, 0.14, -4.6, 4.6, 5.6, brick);
  // roof and the upstairs windows; the front room window (lit in the evening)
  scene.add(at(box(9.6, 0.3, 1.2, mat('#4a3a36', 0.8), 0.02), 0, 5.75, -0.4));
  const roof = box(9.8, 0.16, 3.4, mat('#5a4038', 0.85, { map: tex('tiles', 256, 256, (x, w, h) => { x.fillStyle = '#5a4038'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = 0; y < h; y += 24) x.fillRect(0, y, w, 3); }, { repeat: [6, 3] }) }), 0.02);
  roof.position.set(0, 6.6, 0.9); roof.rotation.x = 0.55; scene.add(roof);
  o.snowRoof = box(9.9, 0.1, 3.4, snowM(), 0.04); o.snowRoof.position.set(0, 6.7, 0.86); o.snowRoof.rotation.x = 0.55; scene.add(o.snowRoof);
  o.winMat = basic('#ffd48a', 1.6);
  for (const [x, y, w, h] of [[-2.5, 1.45, 1.5, 1.25], [-2.2, 3.9, 1.1, 1.1], [0, 3.9, 0.7, 1.0], [2.3, 3.9, 1.1, 1.1], [2.5, 1.45, 1.2, 1.25]]) {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.winMat); g.position.set(x, y, -0.15); g.rotation.y = Math.PI; scene.add(g);
    const fr = new THREE.Group(); fr.position.set(x, y, -0.16); scene.add(fr);
    fr.add(at(box(w + 0.1, 0.06, 0.05, trim, 0.01), 0, h / 2, 0)); fr.add(at(box(w + 0.1, 0.06, 0.05, trim, 0.01), 0, -h / 2, 0));
    fr.add(at(box(0.06, h, 0.05, trim, 0.01), -w / 2, 0, 0)); fr.add(at(box(0.06, h, 0.05, trim, 0.01), w / 2, 0, 0)); fr.add(at(box(0.04, h, 0.04, trim, 0.01), 0, 0, 0));
    fr.add(at(box(w + 0.2, 0.06, 0.16, mat('#d9d2c4', 0.7), 0.01), 0, -h / 2 - 0.05, -0.06));
  }
  // door frame (outside) + step + porch light
  for (const [w, h, x, y] of [[0.1, DOOR_H + 0.1, -hw - 0.05, DOOR_H / 2], [0.1, DOOR_H + 0.1, hw + 0.05, DOOR_H / 2], [DOOR_W + 0.2, 0.1, 0, DOOR_H + 0.05]]) scene.add(at(box(w, h, 0.18, trim, 0.01), x, y, -0.12));
  scene.add(at(box(1.5, 0.14, 0.6, mat('#a8a39a', 0.85), 0.02), 0, 0.07, -0.42));
  o.porch = new THREE.PointLight('#ffcf8a', 0, 5, 2); o.porch.position.set(0, 2.45, -0.6); scene.add(o.porch);
  const lampG = new THREE.Group(); lampG.position.set(0.75, 2.2, -0.2); scene.add(lampG);
  lampG.add(at(box(0.16, 0.24, 0.16, mat('#2a2a2e', 0.4), 0.01), 0, 0, 0)); o.lampGlow = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.12), basic('#ffd890', 2.2)); lampG.add(o.lampGlow);
  // the door: hinged on the left (seen from outside), swings inwards
  o.door = new THREE.Group(); o.door.position.set(-hw, 0, 0.02); scene.add(o.door);
  const dm = mat('#B03A2E', 0.4), brass = mat('#d8b36a', 0.3, { metalness: 0.85 });
  o.door.add(at(box(DOOR_W - 0.02, DOOR_H - 0.02, 0.05, dm, 0.01), hw, DOOR_H / 2, 0));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.36), basic('#f6dca0', 1.1)); glass.position.set(hw, 1.66, -0.03); glass.rotation.y = Math.PI; o.door.add(glass);
  const glassIn = glass.clone(); glassIn.position.z = 0.03; glassIn.rotation.y = 0; o.door.add(glassIn);
  o.door.add(at(box(0.26, 0.05, 0.02, brass, 0.005), hw, 1.05, -0.035)); o.door.add(at(sph(0.035, brass, 12, 10), DOOR_W - 0.1, 1.0, -0.05)); o.door.add(at(sph(0.035, brass, 12, 10), DOOR_W - 0.1, 1.0, 0.05));
  const num = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.14), mat('#ffffff', 0.4, { map: tex('door7', 128, 112, (q, w, h) => { q.fillStyle = '#d8b36a'; q.fillRect(0, 0, w, h); q.fillStyle = '#2a1d14'; q.font = '900 84px Montserrat'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('7', w / 2, h / 2 + 6); }) }));
  num.position.set(hw, 1.34, -0.03); num.rotation.y = Math.PI; o.door.add(num);
  o.wreath = new THREE.Group(); o.wreath.position.set(hw, 1.66, -0.06); o.door.add(o.wreath);
  o.wreath.add(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.055, 10, 24), mat('#2f6b3e', 0.8)));
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.02, 6, 12), mat('#C9473A', 0.5)); bow.position.set(0, -0.16, -0.02); o.wreath.add(bow);
  o.setDoor = (k) => { o.door.rotation.y = -k * 1.75; };
  // Christmas lights along the front
  o.lights = new THREE.Group(); scene.add(o.lights);
  for (let i = 0; i <= 34; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), basic(['#ffcf6a', '#ff8a6a', '#ffe9a0', '#8ad0ff'][i % 4], 3)); b.position.set(lerp(-4.3, 4.3, i / 34), 5.35 - Math.abs(Math.sin(i * 0.6)) * 0.12, -0.2); o.lights.add(b); }
  // stairs inside, along the right wall, rising away from the door (bottom step at z = 1.0, 12 steps of 0.205 x 0.25)
  o.STEP = { x: 1.16, z0: 1.0, rise: 0.205, go: 0.25, n: 12 };
  const carpet = mat('#7a4a5a', 0.95), wood = mat('#f2ece0', 0.6);
  for (let i = 0; i < 12; i++) { const hgt = (i + 1) * 0.205; scene.add(at(box(0.86, hgt, 0.25, carpet, 0.01), 1.16, hgt / 2, 1.0 + i * 0.25 + 0.125)); scene.add(at(box(0.88, 0.02, 0.27, wood, 0.005), 1.16, hgt + 0.01, 1.0 + i * 0.25 + 0.125)); }
  const rail = cyl(0.025, 0.025, 3.35, mat('#8a5a3a', 0.5), 10); rail.position.set(0.7, 0.95 + 1.23, 2.5); rail.rotation.x = -Math.atan2(2.46, 3.0) + Math.PI / 2; scene.add(rail);
  scene.add(at(box(0.09, 1.1, 0.09, mat('#8a5a3a', 0.5), 0.01), 0.7, 0.55, 0.95));
  for (let i = 1; i < 12; i++) scene.add(at(cyl(0.012, 0.012, 0.9, wood, 6), 0.7, (i + 1) * 0.205 + 0.45, 1.0 + i * 0.25 + 0.125));
  // coats on hooks (left wall), a radiator, a little table with a lamp and the post
  for (let i = 0; i < 3; i++) { const c = box(0.12, 0.7, 0.36, mat(['#3a4a6a', '#6a4a3a', '#C8643C'][i], 0.9), 0.06); c.position.set(-1.54, 1.32, 1.1 + i * 0.42); scene.add(c); }
  scene.add(at(box(0.5, 0.04, 0.06, mat('#8a5a3a', 0.6), 0.01), -1.58, 1.7, 1.5, Math.PI / 2));
  scene.add(at(box(0.08, 0.6, 1.0, mat('#f2f0ea', 0.5), 0.01), -1.56, 0.45, 2.9));
  const tbl = new THREE.Group(); tbl.position.set(-1.38, 0, 3.7); scene.add(tbl); tbl.add(at(box(0.36, 0.03, 0.6, mat('#9a6a47', 0.5), 0.01), 0, 0.8, 0)); for (const dz of [-0.26, 0.26]) tbl.add(at(box(0.03, 0.8, 0.03, mat('#7c5034', 0.6), 0.005), 0.12, 0.4, dz));
  o.hallLight = new THREE.PointLight('#ffd9a8', 2.2, 7, 2); o.hallLight.position.set(0, 2.35, 2.0); scene.add(o.hallLight);
  const shade_ = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 10, 0, TAU, 0, Math.PI / 2), mat('#f4e6c8', 0.7, { side: THREE.DoubleSide })); shade_.position.set(0, 2.38, 2.0); shade_.rotation.x = Math.PI; scene.add(shade_);
  // outside: snowy front garden, path, low wall, pavement, road, the houses across the street, sky
  scene.add(at(box(14, 0.1, 9, snowM(), 0), 0, -0.04, -4.6));
  scene.add(at(box(1.0, 0.03, 4.4, mat('#9a948a', 0.85), 0.005), 0, 0.02, -2.6));
  for (const x0 of [-4.6, 0.9]) scene.add(at(box(3.7, 0.55, 0.28, brick, 0.02), x0 + 1.85, 0.27, -4.9));
  for (const x0 of [-4.6, 0.9]) scene.add(at(box(3.72, 0.1, 0.32, snowM(), 0.04), x0 + 1.85, 0.58, -4.9));
  scene.add(at(box(30, 0.12, 2.0, mat('#c8ccd2', 0.85), 0.01), 0, 0.06, -6.2));
  scene.add(at(box(30, 0.05, 8, mat('#3a3d44', 0.9), 0), 0, -0.02, -11));
  const hs = mulberry(41);
  for (let i = -3; i <= 3; i++) {
    const x = i * 5.2, hh = 5.2 + hs() * 0.8, col = ['#8a5a48', '#a8765a', '#9a6e58', '#b48a68'][(i + 3) % 4];
    scene.add(at(box(5.0, hh, 1.6, mat('#ffffff', 0.9, { map: brickTex('st' + ((i + 3) % 4), col) }), 0.01), x, hh / 2, -16));
    scene.add(at(box(5.2, 0.14, 1.8, snowM(), 0.03), x, hh + 0.08, -16));
    for (const [dx, y] of [[-1.3, 1.4], [1.3, 1.4], [-1.3, 3.8], [1.3, 3.8]]) { const g = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), hs() < 0.7 ? o.winMat : basic('#3a4a6a', 1)); g.position.set(x + dx, y, -15.19); scene.add(g); }
    const d = box(0.9, 1.9, 0.05, mat(['#2E5A9A', '#4E9A62', '#E0A93A', '#7a5aa8'][(i + 3) % 4], 0.5), 0.01); d.position.set(x, 0.95, -15.18); scene.add(d);
  }
  o.sky = new THREE.Mesh(new THREE.PlaneGeometry(90, 34), new THREE.MeshBasicMaterial({ map: skyTex('dusk') })); o.sky.position.set(0, 10, -30); scene.add(o.sky);
  o.rig = lightRig(scene, { sun: { dir: [0.6, 0.9, -1.0], col: '#cfe0ff', int: 1.6, target: [0, 0, -1], area: 7 }, sky: ['#cfdcff', '#6a6a70', 0.6],
    fill: [{ pos: [0, 1.6, -3.5], col: '#cfdcff', int: 1.2, dist: 8 }] });
  // people: you (several copies are not needed: one kid), Mum, Nana, a neighbour
  o.people = people(scene, { you: () => CAST.you(), mum: () => CAST.mum(), nana: () => CAST.nana({ kind: 'coat', col: '#7A4E6E' }) });
  o.you = o.people.you;
  const day = skyTex('day'), dusk = skyTex('dusk'), night = skyTex('night');
  o.mood = (m) => {
    const ev = m === 'evening', dy = m === 'day';
    swapSky(o.sky, ev ? dusk : dy ? day : night);
    o.rig.sun.color.set(dy ? '#fff2dc' : '#9fb4ff'); o.rig.sun.intensity = dy ? 3.2 : 1.0;
    o.rig.hemi.color.set(dy ? '#eaf2ff' : '#9fb0e8'); o.rig.hemi.intensity = dy ? 1.1 : 0.45;
    o.rig.fills[0].intensity = dy ? 0.8 : 1.4; o.porch.intensity = dy ? 0 : 7.0; o.lampGlow.visible = !dy;
    o.winMat.color.copy(C3('#ffd48a').multiplyScalar(dy ? 0.75 : 1.7)); o.lights.visible = true; o.hallLight.intensity = dy ? 4.0 : 9.0;
    scene.environmentIntensity = dy ? 0.35 : 0.12; o.grade = dy ? 'day' : 'night';
  };
  o.reset = () => { o.mood('evening'); o.setDoor(0); o.ceil.visible = true; for (const P of Object.values(o.people)) P.root.visible = false; };
  return o;
}

// ============================================================== SWIMMING POOL (a cutaway: the front of the pool is glass)
// Water from y = -0.1 down to the floor at y = -2.1 (the deep end), x -4.5..4.5, z -1.6..1.0. The deck is at y = 0.
export function poolSet() {
  const scene = new THREE.Scene(); scene.background = C3('#16242e');
  const o = { scene };
  const tile = (k, a, b) => mat('#ffffff', 0.35, { map: tex('pooltile' + k, 256, 256, (x, w, h) => { x.fillStyle = a; x.fillRect(0, 0, w, h); x.strokeStyle = b; x.lineWidth = 3; for (let i = 0; i <= w; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } }, { repeat: [8, 3] }) });
  const tm = tile('a', '#9fd2e2', '#78b6ca');
  const floor = box(9.2, 0.1, 2.8, mat('#ffffff', 0.35, { map: tex('poolfloor', 512, 256, (x, w, h) => { x.fillStyle = '#9fd2e2'; x.fillRect(0, 0, w, h); x.strokeStyle = '#78b6ca'; x.lineWidth = 2; for (let i = 0; i <= w; i += 24) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let i = 0; i <= h; i += 24) { x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); }
    x.fillStyle = '#2a4a7a'; x.fillRect(0, h * 0.45, w, 14); x.fillRect(w - 20, h * 0.3, 14, h * 0.4); }) }), 0);
  floor.position.set(0, -2.15, -0.3); scene.add(floor);
  scene.add(at(box(9.2, 2.2, 0.1, tm, 0), 0, -1.05, -1.65)); scene.add(at(box(0.1, 2.2, 2.8, tm, 0), -4.55, -1.05, -0.3)); scene.add(at(box(0.1, 2.2, 2.8, tm, 0), 4.55, -1.05, -0.3));
  // deck behind and the pool hall wall with high windows
  scene.add(at(box(12, 0.1, 3.5, mat('#ffffff', 0.5, { map: T2.tile('#e8e4dc', '#cfc8bc') }), 0), 0, -0.05, -3.45));
  scene.add(at(box(12, 0.12, 0.4, mat('#f2f0ea', 0.4), 0.02), 0, -0.04, -1.75));
  scene.add(at(box(14, 6, 0.2, mat('#ffffff', 0.9, { map: T2.paint('#dfe9ec') }), 0), 0, 3.0, -5.2));
  o.winMat = basic('#eaf6ff', 1.15);
  for (let i = -3; i <= 3; i++) { const g = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.8), o.winMat); g.position.set(i * 1.9, 3.6, -5.09); scene.add(g); }
  // a sign on the wall (depths)
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.5), mat('#ffffff', 0.5, { map: tex('deepsign', 512, 160, (x, w, h) => { x.fillStyle = '#1f4f8a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '900 84px Montserrat'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('DEEP END 2 m', w / 2, h / 2 + 4); }) }));
  sign.position.set(2.6, 1.6, -5.08); scene.add(sign);
  // lane rope floats at the surface
  const fl = [mat('#C9473A', 0.5), mat('#f4f4f4', 0.5)];
  for (let i = 0; i < 44; i++) { const f = cyl(0.05, 0.05, 0.12, fl[Math.floor(i / 4) % 2], 12); f.rotation.z = Math.PI / 2; f.position.set(-4.4 + i * 0.2, -0.1, -0.9); scene.add(f); }
  // water: a translucent block with a bright surface
  o.water = new THREE.Mesh(new THREE.BoxGeometry(9.0, 2.0, 2.6), new THREE.MeshPhysicalMaterial({ color: '#2f8fc0', transparent: true, opacity: 0.42, roughness: 0.1, metalness: 0, depthWrite: false }));
  o.water.position.set(0, -1.1, -0.3); o.water.renderOrder = 5; scene.add(o.water);
  o.surf = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 2.6, 60, 18), new THREE.MeshPhysicalMaterial({ color: '#6cc4e4', transparent: true, opacity: 0.45, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false }));
  o.surf.rotation.x = -Math.PI / 2; o.surf.position.set(0, -0.1, -0.3); o.surf.renderOrder = 6; scene.add(o.surf);
  const sp = o.surf.geometry.attributes.position, base = sp.array.slice();
  o.ripple = (T) => { for (let i = 0; i < sp.count; i++) { const x = base[i * 3], y = base[i * 3 + 1]; sp.array[i * 3 + 2] = Math.sin(x * 2.1 + T * 1.6) * 0.02 + Math.sin(y * 3.3 - T * 1.2) * 0.015; } sp.needsUpdate = true; };
  // the glass front edge
  const rim = box(9.2, 0.06, 0.06, mat('#cfd8dc', 0.3, { metalness: 0.6 }), 0.01); rim.position.set(0, -0.05, 1.02); scene.add(rim);
  const rimB = rim.clone(); rimB.position.y = -2.15; scene.add(rimB);
  o.rig = lightRig(scene, { sun: { dir: [0.2, 1.0, 0.4], col: '#ffffff', int: 1.9, target: [0, -1, -0.3], area: 6 }, sky: ['#eaf6ff', '#3a6a7a', 0.85],
    fill: [{ pos: [0, 1.5, 2.5], col: '#e8f6ff', int: 1.5, dist: 8 }, { pos: [0, -1.2, 0.6], col: '#5fc0e8', int: 1.1, dist: 5 }] });
  o.people = people(scene, { you: () => CAST.you(), friend: () => CAST.kid(1), swim2: () => CAST.kid(4) });
  o.you = o.people.you;
  o.mood = () => {}; o.grade = 'day';
  o.reset = () => { for (const P of Object.values(o.people)) P.root.visible = false; };
  return o;
}

// ============================================================== SHOPPING CENTRE LIFT (lobby with steel doors and the load plate)
export function liftSet() {
  const scene = new THREE.Scene(); scene.background = C3('#1a1c22');
  const o = { scene };
  scene.add(at(box(16, 0.1, 10, mat('#ffffff', 0.25, { map: T2.tile('#efece6', '#d8d2c8') }), 0), 0, -0.05, 1));
  scene.add(at(box(16, 4.2, 0.2, mat('#ffffff', 0.85, { map: T2.paint('#e6e2da') }), 0), 0, 2.1, -2.6));
  // the lift: brushed steel frame and two doors (they slide apart)
  const steel = mat('#c9ced4', 0.28, { metalness: 0.85 }), steelD = mat('#aeb4bb', 0.3, { metalness: 0.85 });
  scene.add(at(box(1.7, 2.5, 0.12, steel, 0.01), 0, 1.25, -2.46));
  o.doors = [-1, 1].map(s => { const d = box(0.6, 2.1, 0.04, steelD, 0.005); d.position.set(s * 0.3, 1.05, -2.38); scene.add(d); return d; });
  const gap = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.1), basic('#cfc7b4', 0.9)); gap.position.set(0, 1.05, -2.41); scene.add(gap);
  o.setDoors = (k) => { o.doors.forEach((d, i) => { d.position.x = (i ? 1 : -1) * (0.3 + k * 0.58); }); };
  // floor display + the load plate beside the doors + call buttons
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.16), basic('#1a1a1a', 1)); disp.position.set(0, 2.62, -2.39); scene.add(disp);
  o.dispNum = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.12), basic('#ff6a3a', 2.2)); o.dispNum.material.map = tex('liftdisp', 128, 48, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '700 40px Montserrat'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('▲ 0', w / 2, h / 2 + 2); }); o.dispNum.position.set(0, 2.62, -2.385); scene.add(o.dispNum);
  o.plate = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.3), mat('#ffffff', 0.3, { metalness: 0.3, map: tex('liftplate', 460, 300, (x, w, h) => {
    x.fillStyle = '#d9dde2'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7a8088'; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12);
    x.fillStyle = '#1a1d22'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 92px Montserrat'; x.fillText('600 kg', w / 2, h * 0.36); x.font = '800 64px Montserrat'; x.fillText('8 PERSONS', w / 2, h * 0.72);
  }) }));
  o.plate.position.set(1.58, 1.5, -2.49); scene.add(o.plate);   // clear of the open doors (they reach x 1.18)
  const btn = box(0.12, 0.26, 0.03, steel, 0.01); btn.position.set(1.58, 1.08, -2.48); scene.add(btn);
  for (const y of [1.14, 1.02]) { const b = new THREE.Mesh(new THREE.CircleGeometry(0.03, 16), basic('#ffd36a', 1.6)); b.position.set(1.58, y, -2.46); scene.add(b); }
  // planters, a bench, shop fronts either side (plain colours, no names)
  for (const x of [-2.6, 2.6]) { scene.add(at(cyl(0.32, 0.26, 0.6, mat('#e0dad0', 0.6), 20), x, 0.3, -1.9)); const pl = W3.at(new THREE.Group(), x, 0.6, -1.9); for (let i = 0; i < 9; i++) { const l = sph(0.2, mat('#4f8a4a', 0.8), 10, 8); l.position.set(Math.cos(i) * 0.18, 0.2 + (i % 3) * 0.16, Math.sin(i) * 0.18); pl.add(l); } scene.add(pl); }
  for (const [x, col] of [[-6.2, '#E0A93A'], [-4.4, '#4F86C6'], [4.6, '#C9473A'], [6.4, '#4E9A62']]) {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.4), basic('#f4ecd8', 1.25)); f.position.set(x, 1.3, -2.49); scene.add(f);
    scene.add(at(box(1.8, 0.4, 0.1, mat(col, 0.5), 0.02), x, 2.75, -2.44));
  }
  scene.add(at(box(1.4, 0.08, 0.45, mat('#8a6a4a', 0.5), 0.01), -1.6, 0.45, 0.6)); for (const dx of [-0.6, 0.6]) scene.add(at(box(0.06, 0.45, 0.4, mat('#4a4a4e', 0.4), 0.01), -1.6 + dx, 0.22, 0.6));
  o.rig = lightRig(scene, { sun: { dir: [0.2, 1.0, 0.6], col: '#ffffff', int: 2.2, target: [0, 0, -1], area: 6 }, sky: ['#f4f6fa', '#8a8478', 1.2],
    fill: [{ pos: [0, 3.0, 1.5], col: '#fff4e4', int: 2.2, dist: 9 }] });
  o.people = people(scene, { you: () => CAST.you(), mum: () => CAST.mum(), a0: () => CAST.adult(0), a1: () => CAST.adult(3), k0: () => CAST.kid(2) });
  o.you = o.people.you;
  o.mood = () => {}; o.grade = 'day';
  o.reset = () => { o.setDoors(0); for (const P of Object.values(o.people)) P.root.visible = false; };
  return o;
}

// ============================================================== FARM FIELD with cattle
export function cow(o = {}) {
  const g = new THREE.Group(), big = o.big ? 1 : 0;
  const hide = mat('#ffffff', 0.85, { map: tex('cowhide' + (o.big ? 'b' : 'n'), 256, 256, (x, w, h) => {
    if (o.big) { x.fillStyle = '#e9e6df'; x.fillRect(0, 0, w, h); const r = mulberry(8); for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(90,104,124,0.55)'; x.beginPath(); x.ellipse(r() * w, r() * h, 18 + r() * 30, 12 + r() * 22, r() * 3, 0, TAU); x.fill(); } }
    else { x.fillStyle = '#f2efe8'; x.fillRect(0, 0, w, h); const r = mulberry(3); for (let i = 0; i < 7; i++) { x.fillStyle = '#1e1c1c'; x.beginPath(); x.ellipse(r() * w, r() * h, 30 + r() * 30, 22 + r() * 22, r() * 3, 0, TAU); x.fill(); } }
  }) });
  const bw = 1.5, bh = 0.62 + big * 0.12, bd = 0.58 + big * 0.2;
  // body: a rounded barrel (a capsule on its side) with a deeper chest at the front and a neck into the head, so it reads as an animal
  const br = bh / 2, body = new THREE.Mesh(new THREE.CapsuleGeometry(br, bw - 2 * br, 8, 20), hide);
  body.rotation.z = Math.PI / 2; body.scale.set(1, 1, bd / bh); body.position.set(0, 0.98, 0); body.castShadow = true; g.add(body);
  for (const [x, y, r] of [[0.42, 0.95, br * 1.04], [0.7, 1.06, br * 0.78]]) { const s = sph(r, hide, 18, 14); s.position.set(x, y, 0); s.scale.z = bd / bh; g.add(s); }
  const rump = sph(br * 0.98, hide, 18, 14); rump.position.set(-0.5, 1.02, 0); rump.scale.z = bd / bh; g.add(rump);
  // double-muscled: two firm bulges each side (rump and shoulder), not a cloud of lumps, so it still reads as a cow
  if (big) for (const [x, y, z, r] of [[-0.5, 1.0, -0.2, 0.3], [-0.5, 1.0, 0.2, 0.3], [0.42, 1.02, -0.2, 0.27], [0.42, 1.02, 0.2, 0.27]]) { const s = sph(r, hide, 18, 14); s.position.set(x, y, z); s.scale.set(1.25, 0.9, 0.8); g.add(s); }
  const leg = mat('#d9d4cc', 0.8);
  for (const [x, z] of [[-0.55, -0.2], [-0.55, 0.2], [0.55, -0.2], [0.55, 0.2]]) { g.add(at(cyl(0.1 + big * 0.04, 0.075, 0.7, leg, 12), x, 0.35, z)); g.add(at(cyl(0.085, 0.09, 0.1, mat('#2a2420', 0.6), 12), x, 0.05, z)); }
  const head = new THREE.Group(); head.position.set(0.88, 1.12, 0); g.add(head);
  head.scale.setScalar(1.25); head.position.y = 1.18;
  head.add(at(box(0.42, 0.36, 0.34, hide, 0.12), 0.1, 0, 0)); head.add(at(box(0.18, 0.22, 0.3, mat('#e8b0a8', 0.6), 0.08), 0.32, -0.08, 0));
  for (const s of [-1, 1]) { const hn = cyl(0.025, 0.04, 0.14, mat('#efe6cf', 0.5), 8); hn.position.set(0.0, 0.22, s * 0.13); hn.rotation.x = -s * 0.6; head.add(hn); }
  for (const s of [-1, 1]) { const e = box(0.08, 0.04, 0.16, hide, 0.02); e.position.set(0.02, 0.12, s * 0.24); head.add(e); const eye = sph(0.03, glossBlack, 10, 8); eye.position.set(0.24, 0.06, s * 0.15); head.add(eye); }
  const tail = cyl(0.02, 0.02, 0.6, leg, 6); tail.position.set(-0.76, 0.85, 0); tail.rotation.z = 0.2; g.add(tail);
  g.userData.head = head; return g;
}
export function farmSet() {
  const scene = new THREE.Scene(); scene.background = C3('#a9cbe8');
  const o = { scene };
  const grass = mat('#ffffff', 0.95, { map: tex('farmgrass', 512, 512, (x, w, h) => { x.fillStyle = '#7aa850'; x.fillRect(0, 0, w, h); const r = mulberry(4); for (let i = 0; i < 9000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(40,80,30,0.18)' : 'rgba(200,230,150,0.14)'; x.fillRect(r() * w, r() * h, 2, 5); } }, { repeat: [20, 20] }) });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), grass); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // fence (posts and two rails) along z = 1.6, a hedge and a barn behind, low hills
  const fw = mat('#8a6a4a', 0.8);
  for (let i = -8; i <= 8; i++) scene.add(at(box(0.1, 1.1, 0.1, fw, 0.01), i * 1.2, 0.55, 1.6));
  for (const y of [0.5, 0.95]) scene.add(at(box(19.4, 0.08, 0.05, fw, 0.01), 0, y, 1.6));
  for (let i = 0; i < 30; i++) { const r = mulberry(i + 9); const s = sph(0.8 + r() * 0.5, mat('#3f6e34', 0.9), 12, 8); s.position.set(-18 + i * 1.25, 0.6, -9 + r() * 0.6); s.scale.y = 0.9; scene.add(s); }
  const barn = new THREE.Group(); barn.position.set(6.5, 0, -12); scene.add(barn);
  barn.add(at(box(5, 3.2, 4, mat('#a8403a', 0.85), 0.02), 0, 1.6, 0)); const rf = box(5.4, 0.2, 2.6, mat('#4a4a4e', 0.7), 0.02); rf.position.set(0, 3.8, 1.0); rf.rotation.x = 0.6; barn.add(rf); const rf2 = rf.clone(); rf2.position.z = -1.0; rf2.rotation.x = -0.6; barn.add(rf2);
  barn.add(at(box(1.6, 2.2, 0.05, mat('#f2ece0', 0.7), 0.01), 0, 1.1, 2.02));
  for (let i = 0; i < 5; i++) { const h = sph(14 + i * 3, mat(['#8fbf6a', '#7fb05a', '#9ac878'][i % 3], 0.95), 24, 12); h.position.set(-40 + i * 22, -10 - i, -60); h.scale.y = 0.6; scene.add(h); }
  o.cows = [cow({ big: true }), cow({ big: true }), cow({ big: false }), cow({ big: true })];
  [[-1.4, 0, -1.2, 0.5], [1.6, 0, -2.4, 2.6], [-3.6, 0, -3.8, -0.4], [3.8, 0, -5.0, 3.4]].forEach(([x, y, z, ry], i) => { o.cows[i].position.set(x, y, z); o.cows[i].rotation.y = ry; scene.add(o.cows[i]); });
  o.rig = lightRig(scene, { sun: { dir: [-0.8, 1.0, 0.6], col: '#fff0d4', int: 3.6, target: [0, 0, -2], area: 9 }, sky: ['#eaf4ff', '#5a7a3a', 1.0] });
  o.mood = () => {}; o.grade = 'day';
  o.reset = () => { o.cows.forEach(c => (c.visible = true)); };
  return o;
}

// ============================================================== PROPS
// bathroom scales with a dial face (setKg rotates the needle); 0.32 x 0.05 x 0.3
export function scales() {
  const g = new THREE.Group();
  g.add(at(box(0.32, 0.05, 0.32, mat('#f4f2ee', 0.4), 0.02), 0, 0.025, 0));
  g.add(at(box(0.24, 0.006, 0.18, mat('#3a3d44', 0.6), 0.004), 0, 0.052, 0.04));
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.045, 32), mat('#ffffff', 0.4, { map: tex('scaledial', 128, 128, (x, w, h) => { x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2a1d14'; x.lineWidth = 3; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; x.beginPath(); x.moveTo(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50); x.lineTo(64 + Math.cos(a) * (i % 4 ? 44 : 38), 64 + Math.sin(a) * (i % 4 ? 44 : 38)); x.stroke(); } }) }));
  dial.rotation.x = -Math.PI / 2; dial.position.set(0, 0.052, -0.1); g.add(dial);
  const needle = box(0.004, 0.003, 0.04, mat('#C9473A', 0.5), 0.001); needle.geometry.translate(0, 0, -0.02); needle.position.set(0, 0.055, -0.1); g.add(needle);
  g.userData.setTurn = (k) => { needle.rotation.y = -k * TAU; };
  return g;
}
// an office chair (gas lift); sink(k) lowers the seat and tilts it, k 0..1
export function officeChair(col = '#2E4A7A') {
  const g = new THREE.Group(), m = mat(col, 0.8), dark = mat('#2a2a2e', 0.4);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, leg = box(0.3, 0.03, 0.04, dark, 0.01); leg.position.set(Math.cos(a) * 0.15, 0.06, Math.sin(a) * 0.15); leg.rotation.y = -a; g.add(leg); const w = sph(0.03, dark, 10, 8); w.position.set(Math.cos(a) * 0.29, 0.03, Math.sin(a) * 0.29); g.add(w); }
  const post = cyl(0.025, 0.025, 0.36, mat('#9aa0a8', 0.3, { metalness: 0.8 }), 12); post.position.y = 0.26; g.add(post);
  const top = new THREE.Group(); top.position.y = 0.44; g.add(top);
  top.add(at(box(0.46, 0.08, 0.44, m, 0.04), 0, 0.04, 0)); top.add(at(box(0.44, 0.5, 0.07, m, 0.04), 0, 0.36, -0.22)); top.add(at(box(0.04, 0.3, 0.04, dark, 0.01), 0, 0.12, -0.2));
  g.userData.sink = (k) => { top.position.y = 0.44 - 0.3 * k; post.scale.y = 1 - 0.8 * k; post.position.y = 0.26 - 0.15 * k; top.rotation.x = -0.25 * k; top.rotation.z = 0.12 * Math.sin(k * 3); };
  g.userData.top = top; return g;
}
export function mattress(col = '#e9eef5') {
  const g = new THREE.Group();
  g.add(at(box(0.95, 0.2, 1.95, mat('#ffffff', 0.9, { map: tex('mattress' + col, 256, 512, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(80,100,140,0.18)'; for (let yy = 16; yy < h; yy += 32) for (let xx = 16; xx < w; xx += 32) { x.beginPath(); x.arc(xx, yy, 3, 0, TAU); x.fill(); } }) }), 0.06, 4), 0, 0.1, 0));
  return g;
}
// a pull-up bar on two posts; bend(k) sags the middle (0..1)
export function pullBar() {
  const g = new THREE.Group(), post = mat('#3a5a8a', 0.5), steel = mat('#c9ced4', 0.3, { metalness: 0.8 });
  for (const x of [-0.8, 0.8]) g.add(at(cyl(0.05, 0.05, 2.3, post, 12), x, 1.15, 0));
  const N = 14, segs = [];
  for (let i = 0; i < N; i++) { const s = cyl(0.022, 0.022, 1.6 / N + 0.004, steel, 10); s.rotation.z = Math.PI / 2; g.add(s); segs.push(s); }
  g.userData.bend = (k) => {
    for (let i = 0; i < N; i++) {
      const u0 = i / N, u1 = (i + 1) / N, y = (u) => 2.2 - k * 0.22 * Math.sin(u * Math.PI), x = (u) => -0.8 + 1.6 * u;
      const s = segs[i]; s.position.set((x(u0) + x(u1)) / 2, (y(u0) + y(u1)) / 2, 0); s.rotation.z = Math.PI / 2 + Math.atan2(y(u1) - y(u0), x(u1) - x(u0));
    }
  };
  g.userData.bend(0); g.userData.barY = (k) => 2.2 - k * 0.22; return g;
}
// a small bottle of water (500 ml)
export function bottle() {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.17, 20), new THREE.MeshPhysicalMaterial({ color: '#cfeaf6', transparent: true, opacity: 0.55, roughness: 0.05, transmission: 0.3 }));
  b.position.y = 0.085; g.add(b);
  g.add(at(cyl(0.031, 0.031, 0.05, mat('#4F86C6', 0.5), 20), 0, 0.09, 0)); g.add(at(cyl(0.014, 0.014, 0.02, mat('#f2f2f2', 0.5), 12), 0, 0.18, 0));
  return g;
}
// a plate with food (kind: 'breakfast' | 'roast' | 'pasta')
export function plateOf(kind = 'roast') {
  const g = new THREE.Group();
  g.add(at(cyl(0.12, 0.1, 0.02, mat('#fbfaf6', 0.35), 24), 0, 0.01, 0));
  const r = mulberry(kind.length * 7);
  const cols = kind === 'breakfast' ? ['#f2d36a', '#c9473a', '#8a5a3a', '#f4f0e4'] : kind === 'pasta' ? ['#f0c86a', '#c9473a', '#e9b850'] : ['#b8763e', '#5f9a3a', '#e8c070', '#d8a050'];
  for (let i = 0; i < 9; i++) { const s = sph(0.025 + r() * 0.02, mat(cols[i % cols.length], 0.7), 10, 8); s.position.set((r() - 0.5) * 0.12, 0.03, (r() - 0.5) * 0.12); s.scale.y = 0.6; g.add(s); }
  return g;
}
// knitting: two needles and a ball of wool (col)
export function knitting(col = '#C9473A') {
  const g = new THREE.Group();
  const ball = sph(0.07, mat(col, 0.95), 16, 12); ball.position.set(0.12, 0.0, 0.05); g.add(ball);
  const piece = box(0.16, 0.1, 0.02, mat(col, 0.95), 0.01); piece.position.set(0, 0.0, 0); g.add(piece);
  for (const s of [-1, 1]) { const n = cyl(0.004, 0.004, 0.3, mat('#c9ced4', 0.3, { metalness: 0.8 }), 6); n.rotation.z = s * 0.7; n.position.set(s * 0.04, 0.06, 0.01); g.add(n); }
  g.userData.piece = piece; return g;
}
// a shopping bag (paper), full
export function bag(col = '#d8b88a') {
  const g = new THREE.Group();
  g.add(at(box(0.26, 0.3, 0.14, mat(col, 0.9), 0.01), 0, 0.15, 0));
  const r = mulberry(col.length);
  for (let i = 0; i < 4; i++) g.add(at(box(0.06, 0.08 + r() * 0.06, 0.06, mat(['#4E9A62', '#C9473A', '#E0A93A', '#f2f0ea'][i], 0.7), 0.01), -0.08 + i * 0.055, 0.33, 0));
  return g;
}
// a jam jar with a lid
export function jar(col = '#b8343a') {
  const g = new THREE.Group();
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.1, 18), new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.15, transparent: true, opacity: 0.85 })), 0, 0.05, 0));
  const lid = cyl(0.043, 0.043, 0.025, mat('#d8b36a', 0.35, { metalness: 0.7 }), 18); lid.position.y = 0.112; g.add(lid); g.userData.lid = lid;
  return g;
}
