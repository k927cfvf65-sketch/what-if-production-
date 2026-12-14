// ============================================================================
//  sets3d — 3D sets and props for v3 (uses window.W3D from world3d.js). No brands or real products.
//  Units are metres. Each set returns { scene, ...named objects } and its own characters.
// ============================================================================
const W3 = await window.W3D_LOADED;
const { THREE, mat, glossBlack, tex, T2, box, cyl, sph, plane, at, group, shadowy, roomShell, lightRig, makePerson } = W3;

// ---------------------------------------------------------------- small props
export function plant(s = 1) {
  const g = new THREE.Group();
  const pot = cyl(0.16, 0.12, 0.28, mat('#c8643c', 0.7)); pot.position.y = 0.14; g.add(pot);
  const soil = cyl(0.15, 0.15, 0.02, mat('#4a3020', 1)); soil.position.y = 0.27; g.add(soil);
  const lm = mat('#3f8a4e', 0.6), lm2 = mat('#2f7040', 0.6), r = mulberry(5);
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * TAU + r(), L = sph(0.12 + r() * 0.05, i % 2 ? lm : lm2, 16, 12);
    L.scale.set(1, 1.6, 0.45); L.position.set(Math.cos(a) * 0.13, 0.42 + r() * 0.2, Math.sin(a) * 0.13); L.rotation.set(Math.sin(a) * 0.6, a, Math.cos(a) * 0.6); g.add(L);
  }
  g.scale.setScalar(s); return g;
}
export function digitalClock(text = '7:02') {
  const g = new THREE.Group();
  const body = box(0.24, 0.12, 0.1, mat('#3a3e47', 0.5), 0.02); body.position.y = 0.06; g.add(body);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.075), new THREE.MeshBasicMaterial({
    map: tex('clock|' + text, 256, 100, (x, w, h) => { x.fillStyle = '#1a0606'; x.fillRect(0, 0, w, h); x.font = '700 70px "Courier Prime"'; x.fillStyle = '#ff4a3a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 4); }),
    toneMapped: false, color: new THREE.Color(3.5, 3.5, 3.5),
  }));
  face.position.set(0, 0.065, 0.051); g.add(face);
  return g;
}
export function lampSmall(on = true) {
  const g = new THREE.Group();
  const base = cyl(0.08, 0.1, 0.04, mat('#8A5A3A', 0.5)); base.position.y = 0.02; g.add(base);
  const stem = cyl(0.012, 0.012, 0.3, mat('#d8b36a', 0.3, { metalness: 0.8 })); stem.position.y = 0.19; g.add(stem);
  const shadeM = new THREE.MeshStandardMaterial({ color: '#f3e3c3', roughness: 0.9, emissive: on ? '#ffcf8a' : '#000', emissiveIntensity: on ? 3.0 : 0, side: THREE.DoubleSide });
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.15, 0.17, 24, 1, true), shadeM); sh.position.y = 0.4; sh.castShadow = true; g.add(sh);
  return g;
}
export function poster(w, h, draw, key) {
  const m = new THREE.MeshStandardMaterial({ map: tex('poster|' + key, Math.round(w * 600), Math.round(h * 600), draw), roughness: 0.7 });
  return shadowy(new THREE.Mesh(new THREE.PlaneGeometry(w, h), m), false, true);
}
export function mugMesh(col = '#C8643C') {
  const g = new THREE.Group(), m = mat(col, 0.35);
  const body = cyl(0.045, 0.042, 0.1, m, 24); body.position.y = 0.05; g.add(body);
  const tea = cyl(0.04, 0.04, 0.005, mat('#6b3d22', 0.2)); tea.position.y = 0.092; g.add(tea);
  const h = shadowy(new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.009, 8, 16), m)); h.position.set(0.05, 0.05, 0); g.add(h);
  return g;
}
export function toastPlate() {
  const g = new THREE.Group();
  const p = cyl(0.13, 0.1, 0.018, mat('#f6f2ea', 0.3), 32); p.position.y = 0.009; g.add(p);
  for (const [dx, rot] of [[-0.03, 0.2], [0.04, -0.3]]) {
    const t = box(0.1, 0.018, 0.1, mat('#e2ab62', 0.9), 0.02); t.position.set(dx, 0.03 + (dx > 0 ? 0.012 : 0), 0); t.rotation.set(dx > 0 ? 0.12 : 0, rot, 0); g.add(t);
  }
  return g;
}
export function penMesh() {
  const g = new THREE.Group();
  const b = cyl(0.007, 0.007, 0.14, mat('#1f3f8a', 0.35), 10); b.position.y = 0.07; g.add(b);
  const c = cyl(0.0075, 0.0075, 0.02, mat('#d8b36a', 0.3, { metalness: 0.7 }), 10); c.position.y = 0.135; g.add(c);
  const t = shadowy(new THREE.Mesh(new THREE.ConeGeometry(0.007, 0.018, 10), mat('#c9c4b8', 0.3, { metalness: 0.6 }))); t.rotation.x = Math.PI; t.position.y = -0.009; g.add(t);
  return g;
}
// crossword newspaper with letters written so far (n letters of `word`), redrawn only when n changes
export function newspaper() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 720;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  let lastN = -1;
  const draw = (n) => {
    if (n === lastN) return; lastN = n;
    const x = c.getContext('2d'), w = c.width, h = c.height;
    x.fillStyle = '#efe9db'; x.fillRect(0, 0, w, h);
    speckle(x, 0, 0, w, h, 5000, '#7a6a50', 0.06, 2, 1.5);
    x.fillStyle = 'rgba(50,40,30,0.75)'; x.font = '800 44px Montserrat'; x.fillText('THE DAILY', 40, 70);
    x.fillStyle = 'rgba(60,50,40,0.35)'; for (let i = 0; i < 16; i++) x.fillRect(40, 110 + i * 30, 330 - (i % 4) * 30, 12);
    const gx = 430, gy = 100, cs = 72, N = 7, r = mulberry(12);
    x.fillStyle = '#fff'; x.fillRect(gx, gy, cs * N, cs * N);
    const blk = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) blk.push(r() < 0.22 && !(j === 2 && i < 4));
    x.fillStyle = '#222'; blk.forEach((b, k) => { if (b) x.fillRect(gx + (k % N) * cs, gy + Math.floor(k / N) * cs, cs, cs); });
    x.strokeStyle = '#555'; x.lineWidth = 2; for (let i = 0; i <= N; i++) { x.beginPath(); x.moveTo(gx + i * cs, gy); x.lineTo(gx + i * cs, gy + N * cs); x.moveTo(gx, gy + i * cs); x.lineTo(gx + N * cs, gy + i * cs); x.stroke(); }
    x.fillStyle = '#1f3f8a'; x.font = '700 56px Caveat'; x.textAlign = 'center';
    const word = 'PEARL'; for (let i = 0; i < Math.min(n, word.length); i++) x.fillText(word[i], gx + i * cs + cs / 2, gy + 2 * cs + cs * 0.72);
    x.textAlign = 'left'; x.fillStyle = 'rgba(60,50,40,0.5)'; x.font = '600 24px Inter'; x.fillText('3 Across: Gem made by an oyster (5)', 430, 640);
    t.needsUpdate = true;
  };
  draw(0);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.35), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true;
  // grid cell centre in local paper coordinates (for the pen)
  const cell = (i) => { const u = (430 + i * 72 + 36) / 1024, v = (100 + 2 * 72 + 50) / 720; return [(u - 0.5) * 0.5, (v - 0.5) * 0.35]; };
  return { mesh: m, draw, cell };
}

// ---------------------------------------------------------------- BEDROOM (2006)
export function bedroom() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#1a1410');
  const W = 5.2, D = 4.4, Hh = 2.7;
  scene.add(roomShell({ w: W, d: D, h: Hh, wall: mat('#ffffff', 0.95, { map: T2.paint('#A9C2B0') }), floor: mat('#ffffff', 0.7, { map: T2.wood('#a8704a') }),
    walls: ['back', 'left', 'right'], windows: [{ wall: 'back', c: 1.0, y0: 0.95, w: 1.5, h: 1.3 }], sky: 'morning', skirting: '#f2eadc' }));
  const o = {};
  o.rig = lightRig(scene, { sun: { dir: [0.8, 0.5, -0.55], col: '#ffc98a', int: 5.5, target: [-0.6, 0.5, -1.0], area: 5 }, sky: ['#eef0f2', '#8a6a50', 0.85],
    fill: [{ pos: [0.6, 1.4, 1.6], col: '#ffe2b8', int: 1.2, dist: 7 }, { pos: [-0.2, 0.9, -1.7], col: '#ffc27a', int: 0.8, dist: 2.5 }], envInt: 0.3 });
  // bed against the back wall, left of centre
  const bx = -0.95, wood = mat('#8A5A3A', 0.6), woodD = mat('#704529', 0.6);
  const bed = new THREE.Group(); bed.position.set(bx, 0, -1.15); scene.add(bed);
  bed.add(at(box(1.34, 0.28, 2.1, wood, 0.04), 0, 0.2, 0));
  bed.add(at(box(1.4, 1.05, 0.09, woodD, 0.04), 0, 0.55, -1.04));
  bed.add(at(box(1.4, 0.5, 0.07, woodD, 0.03), 0, 0.3, 1.04));
  bed.add(at(box(1.24, 0.2, 1.98, mat('#f3efe6', 0.9), 0.08), 0, 0.44, 0));
  o.pillow = at(box(0.8, 0.14, 0.38, mat('#fbf8f1', 0.95), 0.07, 4), 0, 0.6, -0.78); bed.add(o.pillow);
  o.duvet = box(1.32, 0.14, 1.35, mat('#ffffff', 0.92, { map: T2.stripes('#4F7FC9', '#6f98d8', 12) }), 0.07, 4); o.duvet.position.set(0, 0.6, 0.28); bed.add(o.duvet);
  o.bed = bed;
  // bedside table, lamp, clock, flip phone
  const nt = new THREE.Group(); nt.position.set(0.05, 0, -1.92); scene.add(nt);
  nt.add(at(box(0.5, 0.55, 0.42, mat('#9a6a47', 0.6), 0.03), 0, 0.275, 0));
  nt.add(at(box(0.36, 0.14, 0.02, mat('#7c5034', 0.6), 0.01), 0, 0.33, 0.215));
  o.clock = digitalClock('7:02'); o.clock.position.set(0.1, 0.55, 0.05); o.clock.rotation.y = -0.3; nt.add(o.clock);
  const lamp = lampSmall(true); lamp.position.set(-0.13, 0.55, -0.05); nt.add(lamp); o.lamp = lamp;
  const phone = box(0.06, 0.02, 0.1, mat('#8d96a6', 0.35, { metalness: 0.4 }), 0.008); phone.position.set(0.12, 0.56, 0.17); phone.rotation.y = 0.4; nt.add(phone);
  // desk with a chunky 2006 monitor on the right wall
  const desk = new THREE.Group(); desk.position.set(2.2, 0, -0.4); desk.rotation.y = -Math.PI / 2; scene.add(desk);
  desk.add(at(box(1.3, 0.05, 0.6, mat('#b98a5e', 0.55), 0.01), 0, 0.74, 0));
  for (const [dx, dz] of [[-0.6, -0.25], [0.6, -0.25], [-0.6, 0.25], [0.6, 0.25]]) desk.add(at(box(0.05, 0.72, 0.05, mat('#8A5A3A', 0.6), 0.01), dx, 0.36, dz));
  desk.add(at(box(0.44, 0.38, 0.42, mat('#d9d4c8', 0.5), 0.05), 0, 0.96, -0.08));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.26), new THREE.MeshBasicMaterial({ color: '#263a52', toneMapped: true })); scr.position.set(0, 0.97, 0.131); desk.add(scr); o.desk = desk; o.screen = scr;
  desk.add(at(box(0.4, 0.02, 0.14, mat('#e8e4da', 0.6), 0.008), 0, 0.775, 0.2));
  // posters (our own designs)
  const p1 = poster(0.62, 0.85, (x, w, h) => {
    x.fillStyle = '#26324f'; x.fillRect(0, 0, w, h);
    const cols = ['#f2c14e', '#e8a87c', '#7fb3e3', '#c96f53', '#e2d6b5', '#d9a441', '#7aa6c2', '#9ec6e0', '#b8b0a0'];
    cols.forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(w * 0.12 + i * w * 0.095, h * 0.48 + Math.sin(i) * h * 0.08, (i === 4 || i === 5 ? 20 : i === 8 ? 6 : 11) * w / 372, 0, TAU); x.fill(); });
    x.font = `800 ${Math.round(w * 0.085)}px Montserrat`; x.fillStyle = '#F3E6CF'; x.textAlign = 'center'; x.fillText('9 PLANETS', w / 2, h * 0.86);
  }, 'planets');
  p1.position.set(-1.9, 1.75, -2.19); p1.rotation.z = -0.03; scene.add(p1);
  const p2 = poster(0.5, 0.38, (x, w, h) => { x.fillStyle = '#C8643C'; x.fillRect(0, 0, w, h); x.fillStyle = '#F3E6CF'; x.textAlign = 'center'; x.font = `900 ${Math.round(w * 0.2)}px Montserrat`; x.fillText('ROCK', w / 2, h * 0.5); x.font = `800 ${Math.round(w * 0.12)}px Montserrat`; x.fillText('LIVE 06', w / 2, h * 0.78); }, 'rock');
  p2.position.set(-0.15, 1.62, -2.19); p2.rotation.z = 0.04; scene.add(p2);
  // shelf with trophies under the window side
  const shelf = box(0.9, 0.04, 0.22, mat('#8A5A3A', 0.6), 0.01); shelf.position.set(-2.45, 1.5, -0.9); shelf.rotation.y = Math.PI / 2; scene.add(shelf);
  [['#e0b84a', 0.16], ['#4F7FC9', 0.22], ['#C8643C', 0.18], ['#8FB39A', 0.24]].forEach(([c, h], i) => scene.add(at(box(0.05, h, 0.16, mat(c, 0.6), 0.01), -2.45, 1.52 + h / 2, -1.25 + i * 0.12)));
  // rug + plant + wardrobe
  const rug = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.012, 48), mat('#ffffff', 0.98, { map: tex('rug', 512, 512, (x, w, h) => { x.fillStyle = '#C8643C'; x.fillRect(0, 0, w, h); x.strokeStyle = '#F3E6CF'; x.lineWidth = 22; x.beginPath(); x.arc(w / 2, h / 2, w * 0.4, 0, TAU); x.stroke(); x.lineWidth = 8; x.beginPath(); x.arc(w / 2, h / 2, w * 0.32, 0, TAU); x.stroke(); speckle(x, 0, 0, w, h, 8000, '#000', 0.08, 3, 2); }) })), false, true);
  rug.position.set(0.3, 0.006, 0.4); rug.scale.z = 0.7; scene.add(rug);
  const pl = plant(1.1); pl.position.set(2.25, 0, -1.85); scene.add(pl);
  const wardrobe = box(0.6, 2.0, 1.2, mat('#9a6a47', 0.55), 0.03); wardrobe.position.set(-2.28, 1.0, 1.0); scene.add(wardrobe);
  // kid in bed
  o.you = makePerson({ col: '#D8432F', iris: '#6b4a2b', kind: 'hoodie', seed: 3 }); scene.add(o.you.root);
  return { scene, ...o };
}

// ---------------------------------------------------------------- KITCHEN (Nana's, 2006)
export function kitchen() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#1a1410');
  const W = 5.6, D = 4.6, Hh = 2.7;
  scene.add(roomShell({ w: W, d: D, h: Hh, wall: mat('#ffffff', 0.95, { map: T2.wallpaper('#EEDFC4', '#D2B48A') }), floor: mat('#ffffff', 0.45, { map: T2.tile('#EDE2CB', '#B98F66') }),
    walls: ['back', 'left', 'right'], windows: [{ wall: 'back', c: 0.55, y0: 1.05, w: 1.35, h: 1.1 }, { wall: 'left', c: -0.4, y0: 1.0, w: 1.1, h: 1.15 }], sky: 'morning', skirting: '#e9dcc4' }));
  const o = {};
  o.rig = lightRig(scene, { sun: { dir: [-1.0, 0.85, -0.45], col: '#ffd6a0', int: 4.0, target: [0, 0, 0], area: 5 }, sky: ['#fff2de', '#9a7a5a', 1.0],
    fill: [{ pos: [0.2, 2.0, 0.3], col: '#ffd59a', int: 2.2, dist: 4.5 }, { pos: [0.8, 1.2, 2.2], col: '#ffe8c8', int: 1.2, dist: 6 }] });
  const cab = mat('#9a6a47', 0.55), cabD = mat('#7c5034', 0.6), top = mat('#E4CFAE', 0.4), brass = mat('#d8b36a', 0.3, { metalness: 0.8 });
  // lower cabinets + counter along the back wall, sink under the window
  for (let i = 0; i < 6; i++) {
    const x0 = -2.5 + i * 0.66; if (x0 > 1.5) break;
    scene.add(at(box(0.64, 0.86, 0.58, cab, 0.02), x0, 0.43, -2.0));
    scene.add(at(box(0.16, 0.025, 0.025, brass, 0.008), x0, 0.74, -1.7));
  }
  scene.add(at(box(4.2, 0.05, 0.64, top, 0.01), -0.45, 0.885, -1.99));
  scene.add(at(box(0.6, 0.02, 0.4, mat('#c9ccd1', 0.25, { metalness: 0.6 }), 0.02), 0.55, 0.9, -2.0));
  const tap = new THREE.Group(); tap.position.set(0.55, 0.91, -2.2); scene.add(tap);
  tap.add(at(cyl(0.015, 0.015, 0.25, mat('#b8bec6', 0.2, { metalness: 0.9 }), 12), 0, 0.12, 0));
  const spout = cyl(0.013, 0.013, 0.16, mat('#b8bec6', 0.2, { metalness: 0.9 }), 12); spout.rotation.x = Math.PI / 2; spout.position.set(0, 0.24, 0.07); tap.add(spout);
  // upper cabinets on the left of the window
  for (let i = 0; i < 3; i++) { const x0 = -2.45 + i * 0.62; scene.add(at(box(0.6, 0.72, 0.34, cab, 0.02), x0, 1.85, -2.12)); scene.add(at(box(0.025, 0.14, 0.025, brass, 0.008), x0 + 0.22, 1.6, -1.94)); }
  // kettle, bread bin, lavender on the sill
  const kettle = new THREE.Group(); kettle.position.set(-1.3, 0.91, -1.95); scene.add(kettle);
  kettle.add(at(sph(0.12, mat('#d9d4c8', 0.25, { metalness: 0.5 }), 24, 18), 0, 0.11, 0)); kettle.add(at(cyl(0.03, 0.03, 0.04, mat('#2a1d14', 0.5)), 0, 0.23, 0));
  scene.add(at(box(0.36, 0.22, 0.26, mat('#C8643C', 0.5), 0.05), -2.0, 1.02, -1.98));
  const lav = new THREE.Group(); lav.position.set(0.05, 1.07, -2.18); scene.add(lav);
  lav.add(at(cyl(0.07, 0.055, 0.12, mat('#c8643c', 0.7)), 0, 0.06, 0));
  const lm = mat('#9b84c9', 0.8), stem = mat('#6f8f5a', 0.8);
  for (let i = 0; i < 9; i++) { const a = -0.5 + i * 0.12; const st = cyl(0.004, 0.004, 0.25, stem, 6); st.position.set(Math.sin(a) * 0.08, 0.24, 0); st.rotation.z = -a * 0.6; lav.add(st); const fl = sph(0.016, lm, 8, 6); fl.scale.y = 2.6; fl.position.set(Math.sin(a) * 0.15, 0.36, 0); fl.rotation.z = -a * 0.6; lav.add(fl); }
  // retro fridge on the right
  const fr = new THREE.Group(); fr.position.set(2.2, 0, -1.85); scene.add(fr);
  fr.add(at(box(0.8, 1.75, 0.72, mat('#f3ecdc', 0.35), 0.1, 4), 0, 0.875, 0));
  fr.add(at(box(0.78, 0.015, 0.02, mat('#cfc6b4', 0.5), 0.005), 0, 1.15, 0.365));
  fr.add(at(box(0.04, 0.32, 0.04, mat('#b9b2a2', 0.3, { metalness: 0.6 }), 0.015), -0.3, 1.38, 0.38));
  const draw = poster(0.22, 0.26, (x, w, h) => {
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#9fd0ff'; x.fillRect(0, 0, w, h * 0.45); x.fillStyle = '#8fc47a'; x.fillRect(0, h * 0.8, w, h * 0.2);
    x.fillStyle = '#f2c14e'; x.beginPath(); x.arc(w * 0.78, h * 0.18, w * 0.1, 0, TAU); x.fill();
    x.fillStyle = '#C8643C'; x.fillRect(w * 0.15, h * 0.45, w * 0.38, h * 0.35); x.fillStyle = '#8A5A3A'; x.beginPath(); x.moveTo(w * 0.1, h * 0.46); x.lineTo(w * 0.34, h * 0.28); x.lineTo(w * 0.58, h * 0.46); x.fill();
    x.strokeStyle = '#222'; x.lineWidth = 3; x.beginPath(); x.arc(w * 0.75, h * 0.52, w * 0.05, 0, TAU); x.moveTo(w * 0.75, h * 0.57); x.lineTo(w * 0.75, h * 0.7); x.moveTo(w * 0.68, h * 0.62); x.lineTo(w * 0.82, h * 0.62); x.moveTo(w * 0.75, h * 0.7); x.lineTo(w * 0.7, h * 0.8); x.moveTo(w * 0.75, h * 0.7); x.lineTo(w * 0.8, h * 0.8); x.stroke();
  }, 'fridge-drawing');
  draw.position.set(0.1, 1.42, 0.366); draw.rotation.z = 0.05; fr.add(draw);
  fr.add(at(sph(0.018, mat('#E0A93A', 0.4), 10, 8), 0.1, 1.56, 0.37));
  // calendar + wall clock
  const cal = poster(0.32, 0.42, (x, w, h) => { x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#C9473A'; x.fillRect(0, 0, w, h * 0.22); x.fillStyle = '#fff'; x.font = `800 ${Math.round(w * 0.14)}px Montserrat`; x.textAlign = 'center'; x.fillText('DEC 2006', w / 2, h * 0.15); x.fillStyle = '#6b5a4a'; for (let i = 0; i < 28; i++) x.fillRect(w * 0.08 + (i % 7) * w * 0.125, h * 0.3 + Math.floor(i / 7) * h * 0.16, w * 0.08, h * 0.08); }, 'cal2006');
  cal.position.set(1.55, 1.75, -2.19); scene.add(cal);
  const clk = new THREE.Group(); clk.position.set(-2.74, 1.95, 0.9); clk.rotation.y = Math.PI / 2; scene.add(clk);
  const ring = cyl(0.2, 0.2, 0.05, mat('#8A5A3A', 0.5), 40); ring.rotation.x = Math.PI / 2; clk.add(ring);
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.17, 40), mat('#fbf5e8', 0.6)); dial.position.z = 0.027; clk.add(dial);
  o.clockHands = [0.11, 0.15].map((L, i) => { const hnd = box(0.012, L, 0.006, mat('#2a1d14', 0.5), 0.003); hnd.geometry.translate(0, L / 2, 0); hnd.position.z = 0.034 + i * 0.004; clk.add(hnd); return hnd; });
  // round table with a gingham cloth, two chairs
  const tb = new THREE.Group(); tb.position.set(0.15, 0, 0.0); scene.add(tb); o.table = tb;
  tb.add(at(cyl(0.62, 0.62, 0.04, mat('#ffffff', 0.9, { map: T2.gingham('#d9623c') }), 48), 0, 0.76, 0));
  const cloth = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(0.625, 0.66, 0.16, 48, 1, true), mat('#ffffff', 0.92, { map: T2.gingham('#d9623c'), side: THREE.DoubleSide })));
  cloth.position.y = 0.68; tb.add(cloth);
  tb.add(at(cyl(0.06, 0.08, 0.66, mat('#7c5034', 0.6)), 0, 0.33, 0)); tb.add(at(cyl(0.32, 0.34, 0.04, mat('#7c5034', 0.6)), 0, 0.02, 0));
  const chair = (x, z, ry) => {
    const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; scene.add(c);
    c.add(at(box(0.46, 0.05, 0.44, mat('#a3714c', 0.6), 0.015), 0, 0.46, 0));
    for (const [dx, dz] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) c.add(at(cyl(0.022, 0.02, 0.46, mat('#7c5034', 0.6), 10), dx, 0.23, dz));
    for (const dx of [-0.19, 0.19]) c.add(at(cyl(0.022, 0.022, 0.52, mat('#7c5034', 0.6), 10), dx, 0.72, -0.2));
    c.add(at(box(0.46, 0.12, 0.04, mat('#a3714c', 0.6), 0.02), 0, 0.92, -0.2));
    for (const dx of [-0.08, 0, 0.08]) c.add(at(cyl(0.012, 0.012, 0.3, mat('#8A5A3A', 0.6), 8), dx, 0.71, -0.2));
    return c;
  };
  o.chairNana = chair(0.15, -0.72, 0);
  chair(0.95, 0.35, -Math.PI / 2 - 0.3);
  // pendant lamp over the table
  const pend = new THREE.Group(); pend.position.set(0.15, 2.7, 0); scene.add(pend);
  pend.add(at(cyl(0.006, 0.006, 0.7, mat('#2a1d14', 0.5), 6), 0, -0.35, 0));
  const shadeM = new THREE.MeshStandardMaterial({ color: '#C8643C', roughness: 0.5, side: THREE.DoubleSide });
  pend.add(at(shadowy(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.2, 32, 1, true), shadeM), false, false), 0, -0.78, 0));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff1c8').multiplyScalar(10), toneMapped: false })); bulb.position.y = -0.86; pend.add(bulb); o.bulb = bulb;
  // table things
  const np = newspaper(); np.mesh.position.set(0.18, 0.782, -0.12); np.mesh.rotation.z = 0.08; tb.add(np.mesh); o.paper = np;
  const mg = mugMesh('#C8643C'); mg.position.set(-0.28, 0.78, -0.12); tb.add(mg); o.mug = mg;
  const tp = toastPlate(); tp.position.set(-0.22, 0.78, 0.2); tb.add(tp);
  const teapot = new THREE.Group(); teapot.position.set(0.42, 0.78, 0.18); tb.add(teapot);
  teapot.add(at(sph(0.1, mat('#8FB39A', 0.3), 24, 16), 0, 0.09, 0)); teapot.add(at(cyl(0.035, 0.04, 0.03, mat('#8FB39A', 0.3)), 0, 0.18, 0));
  const sp = cyl(0.012, 0.02, 0.12, mat('#8FB39A', 0.3), 10); sp.rotation.z = -1.0; sp.position.set(0.12, 0.11, 0); teapot.add(sp);
  // people
  o.nana = makePerson({ col: '#8FB39A', iris: '#5a7a9a', kind: 'cardigan', acc: ['bun', 'glasses'], legCol: '#6b5a74', shoeCol: '#4a3a30', seed: 7, s: 1.06 }); scene.add(o.nana.root);
  o.pen = penMesh(); o.nana.hold(o.pen, 1); o.pen.rotation.set(1.9, 0, 0.3); o.pen.position.set(0, -0.02, 0.03);
  o.you = makePerson({ col: '#D8432F', iris: '#6b4a2b', kind: 'hoodie', seed: 3 }); scene.add(o.you.root);
  return { scene, ...o };
}
