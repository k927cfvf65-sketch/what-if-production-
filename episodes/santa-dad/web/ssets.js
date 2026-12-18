// "What if Santa was your dad?": Dad (Santa) with his outfits, reindeer, the sleigh, envelopes and sacks, toys, and the new sets:
// the back garden (stable, washing line, roses, next door, the garage), the North Pole (sea ice, the workshop) and the town from the sky.
// Every set has reset() and mood(name). Units are metres.
import { CAST, W3, THREE } from './common.js';
import * as PR from './props.js';
import * as CP from './cprops.js';
const { mat, glossBlack, tex, T2, box, cyl, sph, plane, at, shadowy, roomShell, lightRig, skyTex } = W3;
const C3 = (c) => new THREE.Color(c);
const basic = (col, k = 1) => new THREE.MeshBasicMaterial({ color: C3(col).multiplyScalar(k), toneMapped: k <= 1 });
const add = (scene, P) => { scene.add(P.root); return P; };
export const RED = '#C9473A', WHITE = '#f6f2ea';

// ================================================================ DAD (Santa). setOutfit('suit' | 'jumper' | 'pyjamas' | 'summer')
const suitTex = tex('santasuit', 512, 256, (x, w, h) => {
  x.fillStyle = '#C42F2A'; x.fillRect(0, 0, w, h); speckle(x, 0, 0, w, h, 5000, '#000', 0.06, 8, 2);
  x.fillStyle = WHITE; x.fillRect(w / 2 - 22, 0, 44, h); speckle(x, w / 2 - 22, 0, 44, h, 600, '#c9c0b0', 0.4, 3, 2);
  x.fillRect(0, h - 40, w, 40);
  x.fillStyle = '#1a1a1e'; x.fillRect(0, h * 0.62, w, 34); x.fillStyle = '#e0b23a'; x.fillRect(w / 2 - 34, h * 0.62 - 4, 68, 42); x.fillStyle = '#1a1a1e'; x.fillRect(w / 2 - 20, h * 0.62 + 8, 40, 18);
});
const jumperTex = tex('dadjumper', 512, 256, (x, w, h) => {
  x.fillStyle = '#B03A2E'; x.fillRect(0, 0, w, h); speckle(x, 0, 0, w, h, 5000, '#000', 0.06, 8, 2);
  x.fillStyle = '#f4f0e6'; for (let i = 0; i < 32; i++) { x.fillRect(i * 16, 30, 8, 8); x.fillRect(i * 16 + 8, 38, 8, 8); }
  for (let k = 0; k < 5; k++) { const cx = 50 + k * 104, cy = 130; x.save(); x.translate(cx, cy); x.fillStyle = '#f4f0e6'; for (let a = 0; a < 6; a++) { x.rotate(Math.PI / 3); x.fillRect(-3, 0, 6, 26); x.fillRect(-9, 14, 18, 4); } x.restore(); }
  x.fillStyle = '#8a2a20'; for (let k = 0; k < w; k += 10) x.fillRect(k, h - 26, 5, 26);
});
const summerTex = tex('dadsummer', 512, 256, (x, w, h) => { x.fillStyle = '#e9d6a8'; x.fillRect(0, 0, w, h); x.fillStyle = '#4F86C6'; for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse(30 + i * 60, 80 + (i % 2) * 90, 22, 12, 0.6, 0, TAU); x.fill(); } x.fillStyle = '#E0A93A'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(60 + i * 60, 140 - (i % 2) * 70, 9, 0, TAU); x.fill(); } });
const pjTex = tex('dadpj', 512, 256, (x, w, h) => { x.fillStyle = '#5a7ab8'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8eef8'; for (let i = 0; i < 16; i++) x.fillRect(i * 32, 0, 10, h); });
export function santaDad() {
  const P = W3.makePerson({ col: '#C42F2A', kind: 'coat', legCol: '#C42F2A', shoeCol: '#151517', iris: '#5a7a9a', seed: 77, s: 1.34 });
  P.torso.material = P.torso.material.clone(); P.torso.scale.set(1.28, 1, 0.8 * 1.38);              // the belly
  P.arms.forEach(a => (a.sh.position.x = a.side * 0.27));
  const R = P.R, white = mat(WHITE, 0.95);
  // white beard (big, round), moustache and hair at the back
  const beard = shadowy(new THREE.Mesh(new THREE.SphereGeometry(R * 1.07, 40, 24, Math.PI * 0.06, Math.PI * 0.88, Math.PI * 0.6, Math.PI * 0.4), white)); P.headG.add(beard);
  const chin = shadowy(sph(R * 0.62, white, 24, 18)); chin.scale.set(1.15, 1.05, 0.8); chin.position.set(0, -R * 0.86, R * 0.36); P.headG.add(chin);
  for (const sx of [-1, 1]) { const m = shadowy(new THREE.Mesh(new THREE.CapsuleGeometry(R * 0.11, R * 0.32, 6, 12), white)); m.position.set(sx * R * 0.2, -R * 0.2, R * 0.94); m.rotation.z = sx * 1.25; P.headG.add(m); }
  const hair = shadowy(new THREE.Mesh(new THREE.SphereGeometry(R * 1.05, 36, 18, Math.PI * 1.25, Math.PI * 0.5, Math.PI * 0.35, Math.PI * 0.4), white)); P.headG.add(hair);
  // the hat
  const hat = new THREE.Group(); hat.position.set(0, R * 0.62, -R * 0.05); hat.rotation.x = -0.25; P.headG.add(hat); P.hat = hat;
  const cone = shadowy(new THREE.Mesh(new THREE.ConeGeometry(R * 0.92, R * 1.5, 28, 1, true), mat('#C42F2A', 0.85))); cone.position.y = R * 0.7; cone.rotation.z = 0.35; cone.position.x = -R * 0.18; hat.add(cone);
  hat.add(at(shadowy(new THREE.Mesh(new THREE.TorusGeometry(R * 0.92, R * 0.16, 12, 32), white)), 0, 0, 0)).children.at(-1).rotation.x = Math.PI / 2;
  hat.add(at(sph(R * 0.2, white, 16, 12), -R * 0.62, R * 1.3, 0));
  // cuffs: white fur at the wrists (shown with the suit)
  P.cuffs = P.arms.map(a => { const c = shadowy(new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.025, 8, 18), white)); c.rotation.x = Math.PI / 2; c.position.y = -0.135; a.el.add(c); return c; });
  // small reading glasses (on the end of the nose), a summer cap and sunglasses
  const gm = new THREE.MeshStandardMaterial({ color: '#d8b36a', roughness: 0.3, metalness: 0.9 });
  P.reading = new THREE.Group(); P.headG.add(P.reading);
  for (const sx of [-1, 1]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.006, 8, 24), gm); rim.position.set(sx * 0.052, -0.085, R * 1.0); rim.rotation.y = sx * 0.3; P.reading.add(rim); }
  P.cap = new THREE.Group(); P.headG.add(P.cap);
  { const cm = mat('#4F86C6', 0.7); const c = shadowy(new THREE.Mesh(new THREE.SphereGeometry(R * 1.05, 32, 16, 0, TAU, 0, 1.25), cm)); c.rotation.x = 0.1; P.cap.add(c); const pk = box(R * 1.1, 0.02, R * 0.85, cm, 0.01); pk.position.set(0, R * 0.42, R * 1.05); pk.rotation.x = -0.25; P.cap.add(pk); }
  P.shades = new THREE.Group(); P.headG.add(P.shades);
  for (const sx of [-1, 1]) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.075, 20), mat('#111316', 0.1, { metalness: 0.6 })); l.position.set(sx * 0.093, 0.0, R * 0.985); l.rotation.y = sx * 0.33; P.shades.add(l); }
  const legMs = P.legs.map(L => [L.hip.children[0], L.knee.children[0]]).flat();
  P.legMat = mat('#C42F2A', 0.85); legMs.forEach(m => (m.material = P.legMat));
  for (const L of P.legs) { L.shoe.scale.set(1.15, 1.6, 1.2); }
  P.setOutfit = (k) => {
    P.torso.material.map = k === 'suit' ? suitTex : k === 'jumper' ? jumperTex : k === 'summer' ? summerTex : pjTex; P.torso.material.needsUpdate = true;
    const sl = k === 'suit' ? '#C42F2A' : k === 'jumper' ? '#B03A2E' : k === 'summer' ? '#e9d6a8' : '#5a7ab8';
    P.arms.forEach(a => { a.sh.children[0].material.color.set(sl); });
    P.legMat.color.set(k === 'suit' ? '#C42F2A' : k === 'summer' ? '#c9b48a' : k === 'pyjamas' ? '#5a7ab8' : '#3a3f55');
    hat.visible = k === 'suit'; P.cuffs.forEach(c => (c.visible = k === 'suit')); P.reading.visible = false; P.cap.visible = k === 'summer'; P.shades.visible = k === 'summer';
    for (const L of P.legs) L.shoe.material.color.set(k === 'suit' ? '#151517' : k === 'pyjamas' ? '#8a5a3a' : '#2a2d33');
  };
  P.arms.forEach(a => { a.sh.children[0].material = a.sh.children[0].material.clone(); a.el.children[0].material = a.sh.children[0].material; });
  P.setOutfit('jumper');
  return P;
}
// YOU in striped pyjamas (same face as the red hoodie kid)
export function youPJ() {
  const P = CAST.you({ kind: 'jumper', legCol: '#D8432F' });
  P.torso.material = P.torso.material.clone(); P.torso.material.map = tex('youpj', 512, 256, (x, w, h) => { x.fillStyle = '#D8432F'; x.fillRect(0, 0, w, h); x.fillStyle = '#f6efe2'; for (let i = 0; i < 16; i++) x.fillRect(i * 32, 0, 12, h); });
  return P;
}

// ================================================================ reindeer. R.set({ pos, ry, T, walk (phase), eat 0..1, fly 0..1, nose 0..1 })
export function reindeer(seed = 1, o = {}) {
  const g = new THREE.Group(), r = mulberry(seed);
  const fur = mat(o.col || ['#8a6a4a', '#7a5a3a', '#9a7a58'][seed % 3], 0.9), pale = mat('#e9dcc6', 0.9), dark = mat('#3a2a1e', 0.7);
  const body = new THREE.Group(); body.position.y = 0.95; g.add(body);
  const torso = shadowy(new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.75, 8, 16), fur)); torso.rotation.z = Math.PI / 2; body.add(torso);
  const belly = shadowy(new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.6, 6, 12), pale)); belly.rotation.z = Math.PI / 2; belly.position.y = -0.1; belly.scale.set(1, 1, 0.9); body.add(belly);
  const neck = new THREE.Group(); neck.position.set(0.55, 0.15, 0); body.add(neck);
  neck.add(at(shadowy(new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.38, 6, 12), fur)), 0.12, 0.2, 0)).children.at(-1).rotation.z = -0.7;
  const ruff = shadowy(sph(0.2, pale, 14, 10)); ruff.position.set(0.12, 0.0, 0); ruff.scale.set(1, 1.2, 1.1); neck.add(ruff);
  const head = new THREE.Group(); head.position.set(0.32, 0.48, 0); neck.add(head);
  head.add(at(shadowy(new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.22, 6, 12), fur)), 0.12, 0, 0)).children.at(-1).rotation.z = Math.PI / 2 + 0.25;
  const noseM = new THREE.MeshStandardMaterial({ color: '#2a1a14', roughness: 0.4, emissive: '#ff2a1a', emissiveIntensity: 0 });
  const nose = shadowy(sph(0.075, noseM, 16, 12)); nose.position.set(0.3, -0.05, 0); head.add(nose);
  for (const sz of [-1, 1]) { const e = sph(0.03, glossBlack, 10, 8); e.position.set(0.12, 0.07, sz * 0.1); head.add(e); const ear = shadowy(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 8), fur)); ear.position.set(-0.04, 0.1, sz * 0.13); ear.rotation.x = sz * 1.0; head.add(ear); }
  // antlers (girls keep theirs in winter): branching tines
  const antlers = new THREE.Group(); antlers.position.set(-0.02, 0.12, 0); head.add(antlers); g.antlers = antlers;
  const am = mat('#d8c8a8', 0.6);
  for (const sz of [-1, 1]) {
    const a = new THREE.Group(); a.position.z = sz * 0.07; a.rotation.x = sz * 0.35; antlers.add(a);
    const beam = cyl(0.016, 0.022, 0.55, am, 8); beam.position.set(-0.08, 0.26, 0); beam.rotation.z = 0.35; a.add(beam);
    for (const [y, l, ang] of [[0.12, 0.2, -0.9], [0.28, 0.18, -0.7], [0.42, 0.16, -0.5], [0.5, 0.14, 0.6]]) { const t = cyl(0.009, 0.012, l, am, 6); t.position.set(-0.08 - Math.sin(0.35) * y + Math.sin(-ang) * l / 2 * 0.0 + 0.05, y + 0.02, 0); t.rotation.z = ang; a.add(t); }
  }
  // legs
  g.legs = [[0.42, 0.2], [0.42, -0.2], [-0.42, 0.2], [-0.42, -0.2]].map(([x, z], i) => {
    const hip = new THREE.Group(); hip.position.set(x, -0.15, z); body.add(hip);
    hip.add(at(shadowy(new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.45, 6, 10), fur)), 0, -0.3, 0));
    const hoof = shadowy(box(0.09, 0.07, 0.1, dark, 0.02)); hoof.position.set(0.02, -0.6, 0); hip.add(hoof);
    return hip;
  });
  const tail = shadowy(sph(0.08, pale, 10, 8)); tail.position.set(-0.68, 0.12, 0); body.add(tail);
  // harness (for the sleigh): a red band with a gold bell
  g.harness = new THREE.Group(); body.add(g.harness);
  { const b = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.03, 8, 24), mat(RED, 0.5)); b.rotation.y = Math.PI / 2; b.position.x = 0.25; g.harness.add(b); const bell = sph(0.045, mat('#e0b23a', 0.25, { metalness: 0.9 }), 12, 10); bell.position.set(0.3, -0.36, 0); g.harness.add(bell); }
  g.harness.visible = false;
  g.set = (st = {}) => {
    const T = st.T || 0; if (st.pos) g.position.set(...st.pos); g.rotation.y = st.ry || 0;
    const w = st.walk, fly = st.fly || 0;
    g.legs.forEach((L, i) => { const ph = (w ?? 0) + (i === 0 || i === 3 ? 0 : Math.PI); L.rotation.z = w !== undefined ? Math.sin(ph) * 0.45 : fly ? (i < 2 ? -0.9 : 0.8) * fly + Math.sin(T * 9 + i) * 0.15 * fly : 0; });
    body.position.y = 0.95 + (w !== undefined ? Math.abs(Math.sin(w)) * 0.04 : 0) + Math.sin(T * 1.7 + seed) * 0.01;
    const eat = st.eat || 0; neck.rotation.z = -1.25 * eat + Math.sin(T * 2 + seed) * 0.03 + (fly ? 0.25 * fly : 0); head.rotation.z = eat * 0.4;
    noseM.emissiveIntensity = (st.nose || 0) * 2.5; noseM.color.set((st.nose || 0) > 0.05 ? '#a8201a' : '#2a1a14');
    g.harness.visible = !!st.harness;
  };
  g.set({});
  return g;
}
// ================================================================ the sleigh (front = +x)
export function sleigh() {
  const g = new THREE.Group(), red = mat('#B8282A', 0.35, { metalness: 0.2 }), gold = mat('#e0b23a', 0.25, { metalness: 0.85 });
  const sh = new THREE.Shape(); sh.moveTo(-1.1, 0); sh.lineTo(0.9, 0); sh.quadraticCurveTo(1.4, 0.05, 1.3, 0.6); sh.lineTo(1.0, 0.5); sh.lineTo(0.6, 0.55); sh.lineTo(0.4, 0.9); sh.lineTo(-0.9, 1.1); sh.quadraticCurveTo(-1.3, 1.1, -1.2, 0.6); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 1.1, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 }); geo.translate(0, 0, -0.55);
  const b = shadowy(new THREE.Mesh(geo, red)); b.position.y = 0.3; g.add(b);
  g.add(at(box(1.2, 0.1, 0.9, mat('#5a1a1a', 0.8), 0.04), -0.3, 0.85, 0));
  for (const z of [-0.6, 0.6]) { const run = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.03, 8, 20, Math.PI), gold); run.position.set(1.15, 0.38, z); run.rotation.z = -Math.PI / 2; g.add(run); g.add(at(box(2.4, 0.05, 0.06, gold, 0.02), -0.05, 0.03, z)); for (const x of [-0.8, 0.5]) g.add(at(cyl(0.025, 0.025, 0.3, gold, 8), x, 0.18, z)); }
  g.sack = new THREE.Group(); g.add(g.sack); g.sack.position.set(-0.75, 1.0, 0);
  { const s = shadowy(sph(0.5, mat('#8a6a3a', 0.95), 20, 16)); s.scale.set(0.9, 1.1, 0.9); s.position.y = 0.25; g.sack.add(s); [[RED, 0.1, 0.25], ['#4E9A62', -0.12, 0.2], ['#E0A93A', 0.05, -0.2], ['#4F86C6', -0.05, -0.05]].forEach(([c, x, z], i) => { const p = PR.present(0.2, 0.18, 0.2, c); p.position.set(x, 0.62 + (i % 2) * 0.05, z); p.rotation.y = i; g.sack.add(p); }); }
  return g;
}
// a team: sleigh + reindeer in pairs in front. setT(T, fly 0..1)
export function team(n = 9) {
  const g = new THREE.Group(), sl = sleigh(); g.add(sl); g.sleigh = sl; g.deer = [];
  for (let i = 0; i < n; i++) { const d = reindeer(i + 1); d.scale.setScalar(0.85); const row = Math.floor(i / 2), side = i % 2 ? 0.45 : -0.45; d.position.set(2.4 + row * 1.6, 0, i === n - 1 && n % 2 ? 0 : side); g.add(d); g.deer.push(d); }
  const rein = mat('#5a3a1e', 0.6); g.reins = []; for (const z of [-0.3, 0.3]) { const r = cyl(0.01, 0.01, 1.6 * Math.ceil(n / 2) + 1.2, rein, 4); r.rotation.z = Math.PI / 2; r.position.set(1.3 + (1.6 * Math.ceil(n / 2) + 1.2) / 2, 1.0, z); g.add(r); g.reins.push(r); }
  g.setT = (T, fly = 1, nose = 0) => g.deer.forEach((d, i) => { const base = d.position.clone(); d.set({ T: T + i * 0.3, fly, harness: true, nose: i === n - 1 ? nose : 0 }); d.position.copy(base); });
  return g;
}

// ================================================================ letters and sacks, toys
const envTex = (i) => tex('env' + (i % 6), 256, 160, (x, w, h) => {
  x.fillStyle = ['#f6f2ea', '#eef2f8', '#fbeede', '#f2f6ea', '#f8eef2', '#f6f2ea'][i % 6]; x.fillRect(0, 0, w, h);
  x.fillStyle = RED; x.fillRect(w - 52, 12, 38, 46);
  x.fillStyle = '#2a3a6a'; x.font = '700 30px Caveat'; x.fillText('Santa', 30, 80); x.font = '700 24px Caveat'; x.fillText("Santa's Grotto", 30, 108); x.fillText('Reindeerland', 30, 134);
});
export function envelope(i = 0) { const m = mat('#ffffff', 0.8, { map: envTex(i) }); return shadowy(box(0.16, 0.004, 0.1, m, 0.002)); }
// a pile of envelopes (InstancedMesh): n letters spread over a w x d area, up to height h
export function letterPile(n, w, d, h, seed = 1) {
  const g = new THREE.Group(), r = mulberry(seed), geo = new THREE.BoxGeometry(0.16, 0.004, 0.1);
  for (let k = 0; k < 6; k++) {
    const im = new THREE.InstancedMesh(geo, mat('#ffffff', 0.8, { map: envTex(k) }), Math.ceil(n / 6)); im.castShadow = true; im.receiveShadow = true;
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < im.count; i++) { const x = (r() - 0.5) * w, z = (r() - 0.5) * d, edge = 1 - Math.max(Math.abs(x) / (w / 2), Math.abs(z) / (d / 2)); const y = Math.max(0, edge) * h * r();
      e.set((r() - 0.5) * 0.5, r() * TAU, (r() - 0.5) * 0.5); q.setFromEuler(e); M.compose(new THREE.Vector3(x, y + 0.002, z), q, new THREE.Vector3(1, 1, 1)); im.setMatrixAt(i, M); }
    g.add(im);
  }
  return g;
}
export function postSack(col = '#a88a5a') { const g = new THREE.Group(); const s = shadowy(sph(0.32, mat(col, 0.95), 18, 14)); s.scale.set(1, 1.25, 0.9); s.position.y = 0.38; g.add(s); g.add(at(cyl(0.06, 0.12, 0.14, mat(col, 0.95), 10), 0, 0.8, 0)); g.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 6, 12), mat('#C9473A', 0.5)), 0, 0.76, 0)).children.at(-1).rotation.x = Math.PI / 2;
  for (let i = 0; i < 5; i++) { const e = envelope(i); e.position.set(-0.1 + i * 0.05, 0.86 + (i % 2) * 0.02, 0); e.rotation.set(1.2, i * 0.4, 0.3); g.add(e); } return g; }
export function teddy(col = '#b8864a') { const g = new THREE.Group(), m = mat(col, 0.95); g.add(at(shadowy(sph(0.12, m, 16, 12)), 0, 0.12, 0)); g.add(at(shadowy(sph(0.09, m, 16, 12)), 0, 0.3, 0)); for (const sx of [-1, 1]) { g.add(at(sph(0.035, m, 10, 8), sx * 0.07, 0.38, 0)); g.add(at(sph(0.045, m, 10, 8), sx * 0.12, 0.14, 0.04)); } g.add(at(sph(0.012, glossBlack, 8, 6), 0, 0.3, 0.09)); return g; }
export function toyStack(w, d, h, seed = 1) {
  const g = new THREE.Group(), r = mulberry(seed), cols = [RED, '#4E9A62', '#E0A93A', '#4F86C6', '#7a5aa8', '#b8506a', '#f4f0e6'];
  let y = 0; const layers = [];
  for (let x = -w / 2 + 0.25; x < w / 2; x += 0.5) for (let z = -d / 2 + 0.25; z < d / 2; z += 0.5) { let yy = 0; const top = h * (0.6 + r() * 0.4); while (yy < top) { const s = 0.3 + r() * 0.18, hh = 0.22 + r() * 0.2; const p = PR.present(s, hh, s, cols[Math.floor(r() * cols.length)]); p.position.set(x + (r() - 0.5) * 0.08, yy, z + (r() - 0.5) * 0.08); p.rotation.y = (r() - 0.5) * 0.4; g.add(p); yy += hh + 0.01; } }
  return g;
}
// cat (sitting): body, head, ears, tail. setT(T)
export function cat(col = '#3a3a3e') {
  const g = new THREE.Group(), m = mat(col, 0.85);
  g.add(at(shadowy(sph(0.11, m, 14, 10)), 0, 0.11, 0)).children.at(-1).scale.set(0.9, 1.15, 1);
  const hd = new THREE.Group(); hd.position.set(0, 0.27, 0.03); g.add(hd); g.head = hd;
  hd.add(shadowy(sph(0.075, m, 14, 10))); for (const sx of [-1, 1]) { const e = shadowy(new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.06, 6), m)); e.position.set(sx * 0.045, 0.07, 0); hd.add(e); const ey = sph(0.014, basic('#c8e85a', 1.4), 8, 6); ey.position.set(sx * 0.03, 0.01, 0.065); hd.add(ey); }
  const tail = shadowy(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 6, 14, Math.PI), m)); tail.position.set(0, 0.04, -0.1); tail.rotation.y = Math.PI / 2; g.add(tail);
  g.setT = (T, look = 0) => { hd.rotation.y = look; hd.rotation.x = Math.sin(T * 0.7) * 0.05; };
  return g;
}
// costumes for Halloween: a witch hat and a ghost sheet for a kid
export function witchHat() { const g = new THREE.Group(), m = mat('#1a1a22', 0.8); g.add(at(shadowy(cyl(0.42, 0.42, 0.02, m, 24)), 0, 0.18, 0)); const c = shadowy(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.55, 20), m)); c.position.y = 0.45; c.rotation.z = 0.15; g.add(c); g.add(at(cyl(0.225, 0.225, 0.06, mat('#7a5aa8', 0.6), 20), 0, 0.22, 0)); return g; }
export function ghostSheet() { const g = new THREE.Group(); const s = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.44, 1.12, 20, 1, true), mat('#f6f6f2', 0.9, { side: THREE.DoubleSide }))); s.position.y = 0.58; g.add(s); g.add(at(shadowy(sph(0.33, mat('#f6f6f2', 0.9), 20, 14)), 0, 1.12, 0)); for (const sx of [-1, 1]) g.add(at(new THREE.Mesh(new THREE.CircleGeometry(0.055, 12), basic('#111', 1)), sx * 0.11, 1.16, 0.315)); return g; }

// ================================================================ THE BACK GARDEN: the back of the house at z = 3 (door, kitchen window), lawn to z = -9,
// the stable at the bottom (z = -8), fences at x = +-5, next door beyond the right fence, the washing line, roses, the garage on the left
export const STABLE = [0, 0, -7.6];
export function gardenSet() {
  const scene = new THREE.Scene(); scene.background = C3('#a9cbe8');
  const o = { scene };
  const day = skyTex('day'), night = skyTex('night'), dusk = skyTex('dusk');
  o.lawnM = mat('#ffffff', 0.95, { map: T2.carpet('#5f8f4a') }); o.snowM = mat('#f2f5f8', 0.8);
  o.lawn = at(box(30, 0.1, 30, o.lawnM, 0), 0, -0.05, -3); scene.add(o.lawn);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(70, 26), new THREE.MeshBasicMaterial({ map: day })); sky.position.set(0, 9, -20); scene.add(sky); o.sky = sky;
  // the back of the house
  const hs = new THREE.Group(); hs.position.set(0, 0, 3.2); scene.add(hs); o.house = hs;
  hs.add(at(shadowy(box(10, 6, 0.4, mat('#ffffff', 0.85, { map: T2.tile('#b8735a', '#a8634a') }), 0.01)), 0, 3, 0));
  hs.add(at(box(1.0, 2.1, 0.08, mat('#4E9A62', 0.45), 0.02), 2.2, 1.05, -0.22)); hs.add(at(sph(0.035, mat('#d8b36a', 0.3, { metalness: 0.8 }), 10, 8), 1.85, 1.05, -0.28));
  o.kwin = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.1), basic('#ffe2b0', 1.0)); o.kwin.position.set(-1.0, 1.6, -0.21); o.kwin.rotation.y = Math.PI; hs.add(o.kwin);
  o.uwin = [-2.6, 0.3, 2.8].map(x => { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), basic('#9fb8cc', 0.8)); w.position.set(x, 4.2, -0.21); w.rotation.y = Math.PI; hs.add(w); return w; });
  hs.add(at(box(3, 0.15, 2.4, mat('#9a978f', 0.85), 0.01), 1.2, 0.075, -1.4));                              // patio
  // fences, hedge, next door's house beyond the right fence
  const fm = mat('#8a6440', 0.8);
  for (const x of [-5, 5]) for (let z = 3; z > -10; z -= 0.2) scene.add(at(box(0.04, 1.7, 0.18, fm, 0.005), x, 0.85, z));
  for (const x of [-5, 5]) for (const y of [0.4, 1.4]) scene.add(at(box(0.04, 0.08, 13, mat('#7a5434', 0.8), 0.005), x - Math.sign(x) * 0.05, y, -3.5));
  for (let i = 0; i < 26; i++) scene.add(at(sph(0.5, mat('#3f6b3a', 0.9), 12, 10), -5 + i * 0.4, 0.9, -10.0));
  const nd = new THREE.Group(); nd.position.set(10, 0, 0); scene.add(nd); o.nextDoor = nd;
  nd.add(at(shadowy(box(8, 6, 0.4, mat('#ffffff', 0.85, { map: T2.tile('#c9a27a', '#b8926a') }), 0.01)), 0, 3, 3.2));
  o.ndWin = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0), basic('#9fb8cc', 0.8)); o.ndWin.position.set(-2.5, 1.7, 2.99); o.ndWin.rotation.y = Math.PI; nd.add(o.ndWin);
  // the stable at the bottom of the garden: open front (faces +z), hay, a lantern
  const st = new THREE.Group(); st.position.set(...STABLE); scene.add(st); o.stable = st;
  const wood = mat('#ffffff', 0.7, { map: T2.wood('#7a4a2a', 19) });
  st.add(at(shadowy(box(8, 2.6, 0.12, wood, 0.01)), 0, 1.3, -1.4)); for (const x of [-4, 4]) st.add(at(shadowy(box(0.12, 2.6, 2.8, wood, 0.01)), x, 1.3, 0));
  const roofL = shadowy(box(8.6, 0.1, 1.9, mat('#5a3a22', 0.7), 0.01)); roofL.position.set(0, 2.95, 0.65); roofL.rotation.x = 0.45; st.add(roofL);
  const roofB = shadowy(box(8.6, 0.1, 1.9, mat('#5a3a22', 0.7), 0.01)); roofB.position.set(0, 2.95, -0.75); roofB.rotation.x = -0.45; st.add(roofB);
  for (let i = -3; i <= 3; i++) st.add(at(box(0.1, 2.4, 0.1, wood, 0.01), i * 1.15, 1.2, 1.35));
  for (let i = 0; i < 9; i++) st.add(at(shadowy(box(0.7, 0.4, 0.5, mat('#d8b85a', 0.95), 0.06)), -3.4 + i * 0.85, 0.2, -1.0));
  o.lantern = new THREE.PointLight('#ffb870', 0, 7, 2); o.lantern.position.set(0, 2.2, 0.5); st.add(o.lantern);
  st.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), basic('#ffd090', 3)), 0, 2.2, 1.0));
  const nameplate = W3.box(1.6, 0.36, 0.04, mat('#ffffff', 0.6, { map: tex('stablesign', 400, 90, (x, w, h) => { x.fillStyle = '#3a2414'; x.fillRect(0, 0, w, h); x.fillStyle = '#f0d8a8'; x.font = '700 60px Caveat'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Stable', w / 2, h / 2 + 4); }) }), 0.01); nameplate.position.set(0, 2.62, 1.42); st.add(nameplate);
  // washing line with clothes; the rose bush; the garden path
  const wl = new THREE.Group(); scene.add(wl); o.washing = wl;
  for (const x of [-4.2, 0.2]) wl.add(at(cyl(0.03, 0.03, 2.0, mat('#9aa0a8', 0.4, { metalness: 0.5 }), 8), x, 1.0, -2.2));
  wl.add(at(cyl(0.006, 0.006, 4.4, mat('#e9e2d0', 0.6), 4), -2.0, 1.9, -2.2)).children.at(-1).rotation.z = Math.PI / 2;
  o.clothes = [['#4F86C6', -3.6], ['#f4f0e6', -2.9], ['#E0A93A', -2.2], [RED, -1.4], ['#7a5aa8', -0.6]].map(([c, x], i) => { const cl = shadowy(box(0.4, 0.5 - (i % 2) * 0.1, 0.02, mat(c, 0.9), 0.01)); cl.position.set(x, 1.62, -2.2); wl.add(cl); return cl; });
  o.roses = new THREE.Group(); o.roses.position.set(-4.3, 0, 0.8); scene.add(o.roses);
  for (let i = 0; i < 7; i++) o.roses.add(at(sph(0.28, mat('#3f6b3a', 0.9), 12, 10), (i % 3) * 0.3 - 0.3, 0.3 + Math.floor(i / 3) * 0.3, (i % 2) * 0.2));
  o.roseHeads = []; for (let i = 0; i < 9; i++) { const rr_ = sph(0.06, mat('#d02a3a', 0.6), 10, 8); rr_.position.set(-0.4 + (i % 3) * 0.32, 0.6 + Math.floor(i / 3) * 0.18, 0.25); o.roses.add(rr_); o.roseHeads.push(rr_); }
  for (let z = 1; z > -7; z -= 0.7) scene.add(at(box(0.6, 0.03, 0.5, mat('#9a978f', 0.85), 0.01), 0.6, 0.015, z));
  // the garage on the left: the up-and-over door open, toys to the ceiling
  const gr = new THREE.Group(); gr.position.set(-8.5, 0, 0.5); scene.add(gr); o.garage = gr;
  const brick = mat('#ffffff', 0.85, { map: T2.tile('#b8735a', '#a8634a') });
  gr.add(at(shadowy(box(0.2, 2.6, 6, brick, 0.01)), -1.6, 1.3, 0)); gr.add(at(shadowy(box(0.2, 2.6, 6, brick, 0.01)), 1.6, 1.3, 0)); gr.add(at(shadowy(box(3.4, 0.2, 6, mat('#6b5a4a', 0.8), 0.01)), 0, 2.7, 0)); gr.add(at(shadowy(box(3.4, 2.6, 0.2, brick, 0.01)), 0, 1.3, -3));
  o.toys = toyStack(3.0, 5.4, 2.5, 4); o.toys.position.set(0, 0, -0.1); gr.add(o.toys);
  o.garageLight = new THREE.PointLight('#fff0d0', 0, 6, 2); o.garageLight.position.set(0, 2.3, 1.5); gr.add(o.garageLight);
  // the reindeer (nine), Dad, you, Mum, the neighbour, the cat on the fence, the sleigh team
  o.deer = []; for (let i = 0; i < 9; i++) { const d = reindeer(i + 1); scene.add(d); o.deer.push(d); }
  o.dad = add(scene, santaDad()); o.you = add(scene, CAST.you()); o.mum = add(scene, CAST.mum()); o.nana = add(scene, CAST.nana());
  o.nb = add(scene, W3.makePerson({ col: '#6d7a8c', kind: 'cardigan', acc: ['glasses'], legCol: '#2f3440', iris: '#4f8a4a', seed: 141, s: 1.16 }));
  o.cat = cat(); scene.add(o.cat);
  o.team = team(9); scene.add(o.team);
  o.people = { dad: o.dad, you: o.you, mum: o.mum, nana: o.nana, nb: o.nb };
  o.rig = lightRig(scene, { sun: { dir: [0.6, 1.2, 0.9], col: '#fff2dc', int: 3.4, target: [0, 0, -3], area: 14 }, sky: ['#dfeaf6', '#6f7a5a', 1.2], envInt: 0.35 });
  const rig = o.rig;
  o.mood = (m) => {
    const n = m === 'night', snow = m === 'night' || m === 'snow';
    rig.sun.color.set(n ? '#7f95d6' : m === 'summer' ? '#fff2cc' : '#fff2dc'); rig.sun.intensity = n ? 0.6 : m === 'summer' ? 4.5 : 3.2; rig.hemi.intensity = n ? 0.22 : 1.15;
    scene.environmentIntensity = n ? 0.06 : 0.35; scene.background.set(n ? '#0e1430' : '#a9cbe8'); sky.material.map = n ? night : day;
    o.lawn.material = snow ? o.snowM : o.lawnM; o.kwin.material.color.copy(C3('#ffe2b0').multiplyScalar(n ? 2.2 : 1.0)); o.lantern.intensity = n ? 4 : 0; o.garageLight.intensity = n ? 3 : 1.5;
    o.grade = n ? 'night' : 'day'; o.gamt = n ? 0.22 : 0.3;
  };
  o.reset = () => { o.mood('day'); for (const P of Object.values(o.people)) P.root.visible = false; o.deer.forEach(d => (d.visible = false)); o.cat.visible = false; o.team.visible = false; o.dad.setOutfit('jumper'); o.washing.visible = true; o.clothes.forEach(c => (c.visible = true)); o.roseHeads.forEach(r => (r.visible = true)); };
  return o;
}

// ================================================================ THE NORTH POLE: sea ice to the horizon, pressure ridges, the workshop (front +z), a marker flag
export const SHOP_POS = [0, 0, -6];
export function poleSet() {
  const scene = new THREE.Scene(); scene.background = C3('#d8e2ee');
  const o = { scene };
  scene.fog = new THREE.Fog('#dfe6ef', 20, 90);
  const ice = mat('#ffffff', 0.55, { map: tex('seaice', 512, 512, (x, w, h) => { x.fillStyle = '#eef3f8'; x.fillRect(0, 0, w, h); speckle(x, 0, 0, w, h, 9000, '#9fb2c8', 0.12, 4, 3); x.strokeStyle = 'rgba(120,150,190,0.35)'; x.lineWidth = 3; const r = mulberry(8); for (let i = 0; i < 14; i++) { x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 8; k++) { px += (r() - 0.5) * 120; py += (r() - 0.5) * 120; x.lineTo(px, py); } x.stroke(); } }, { repeat: [12, 12] }) });
  scene.add(at(box(200, 0.1, 200, ice, 0), 0, -0.05, 0));
  const r = mulberry(12);
  for (let i = 0; i < 40; i++) { const b = shadowy(new THREE.Mesh(new THREE.DodecahedronGeometry(0.6 + r() * 1.4, 0), mat('#e6eef6', 0.4))); b.position.set((r() - 0.5) * 80, 0.1, -10 - r() * 60); b.scale.set(1 + r() * 2, 0.4 + r() * 0.5, 1); b.rotation.y = r() * TAU; scene.add(b); }
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(260, 60), new THREE.MeshBasicMaterial({ fog: false, map: tex('polesky', 1024, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7fa6d8'); g.addColorStop(0.7, '#f4c8b8'); g.addColorStop(1, '#fbe6d8'); x.fillStyle = g; x.fillRect(0, 0, w, h); }) }));
  sky.position.set(0, 18, -95); scene.add(sky);
  // the workshop: a wooden cabin with a snowy roof, lit windows, a chimney with smoke puffs, a sign
  const ws = new THREE.Group(); ws.position.set(...SHOP_POS); scene.add(ws); o.workshop = ws;
  const wood = mat('#ffffff', 0.7, { map: T2.wood('#8a4a2a', 23) }), snow = mat('#f6f8fb', 0.7);
  ws.add(at(shadowy(box(6, 3, 4, wood, 0.02)), 0, 1.5, 0));
  for (const s of [-1, 1]) { const rf = shadowy(box(6.6, 0.25, 2.7, snow, 0.04)); rf.position.set(0, 3.55, s * 1.05); rf.rotation.x = s * 0.55; ws.add(rf); }
  ws.add(at(shadowy(box(0.5, 1.3, 0.5, mat('#8a4a3a', 0.8), 0.02)), 1.6, 4.1, -0.6));
  o.wins = [-1.8, 1.8].map(x => { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.9), basic('#ffd27a', 2.2)); w.position.set(x, 1.6, 2.01); ws.add(w); return w; });
  ws.add(at(box(1.1, 2.0, 0.08, mat('#B8282A', 0.5), 0.02), 0, 1.0, 2.02));
  const sign = CP.litSign('WORKSHOP', 2.4, 0.42, '#2f6b3e', '#ffe9a0', 1.1); sign.position.set(0, 3.05, 2.1); ws.add(sign);
  o.wsLight = new THREE.PointLight('#ffc27a', 4, 8, 2); o.wsLight.position.set(0, 1.8, 3.2); ws.add(o.wsLight);
  // the flag at the pole (stays put while the ice drifts)
  o.flag = new THREE.Group(); scene.add(o.flag);
  o.flag.add(at(cyl(0.04, 0.04, 2.6, mat('#c9ced6', 0.3, { metalness: 0.7 }), 8), 0, 1.3, 0));
  o.flag.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.5), mat('#ffffff', 0.7, { side: THREE.DoubleSide, map: tex('poleflag', 256, 140, (x, w, h) => { x.fillStyle = '#f4f0e6'; x.fillRect(0, 0, w, h); x.fillStyle = RED; x.font = '900 40px Montserrat'; x.textAlign = 'center'; x.fillText('NORTH', w / 2, 60); x.fillText('POLE', w / 2, 110); }) })), 0.47, 2.3, 0));
  o.dad = add(scene, santaDad()); o.you = add(scene, CAST.you());
  { const s = CP.scarf('#E0A93A'); s.position.y = 0.49; o.you.hips.add(s); const h = CP.beanie('#4F86C6'); o.you.headG.add(h); }
  o.deer = []; for (let i = 0; i < 4; i++) { const d = reindeer(i + 3); scene.add(d); o.deer.push(d); }
  o.people = { dad: o.dad, you: o.you };
  o.rig = lightRig(scene, { sun: { dir: [-0.6, 0.45, 0.8], col: '#ffe2d0', int: 3.0, target: [0, 0, -6], area: 16 }, sky: ['#dfe8f4', '#b8c8d8', 1.4], envInt: 0.5 });
  o.mood = () => {}; o.grade = 'day'; o.gamt = 0.25;
  o.reset = () => { for (const P of Object.values(o.people)) P.root.visible = false; o.deer.forEach(d => (d.visible = false)); o.dad.setOutfit('suit'); ws.position.set(...SHOP_POS); };
  return o;
}

// ================================================================ THE TOWN AT NIGHT, from the sky: streets of houses with lit windows, the school, Nana's house
export function townSet() {
  const scene = new THREE.Scene(); scene.background = C3('#0b1028');
  const o = { scene };
  scene.fog = new THREE.Fog('#141a3a', 40, 160);
  scene.add(at(box(400, 0.1, 400, mat('#e8eef6', 0.8), 0), 0, -0.05, 0));
  const r = mulberry(31), hb = new THREE.BoxGeometry(1, 1, 1), roofG = new THREE.ConeGeometry(0.75, 0.6, 4);
  const N = 900, walls = new THREE.InstancedMesh(hb, mat('#c9b49a', 0.85), N), roofs = new THREE.InstancedMesh(roofG, mat('#f2f5f8', 0.7), N), wins = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.3, 0.3), basic('#ffd27a', 3.2), N * 2);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  let k = 0, kw = 0;
  for (let gx = -15; gx < 15; gx++) for (let gz = -15; gz < 15; gz++) {
    if (k >= N) break; if (gx % 5 === 0 || gz % 6 === 0) continue;                     // streets
    const x = gx * 3.2 + (r() - 0.5) * 0.4, z = gz * 3.2 + (r() - 0.5) * 0.4, h = 1.2 + r() * 0.9, w = 1.6 + r() * 0.6;
    q.setFromAxisAngle(Y, (gz % 2) * Math.PI / 2); M.compose(new THREE.Vector3(x, h / 2, z), q, new THREE.Vector3(w, h, 1.6)); walls.setMatrixAt(k, M);
    q.setFromAxisAngle(Y, Math.PI / 4 + (gz % 2) * Math.PI / 2); M.compose(new THREE.Vector3(x, h + 0.3, z), q, new THREE.Vector3(w * 0.95, 1, 1.6 * 0.95)); roofs.setMatrixAt(k, M);
    for (let j = 0; j < 2; j++) if (r() < 0.75 && kw < N * 2) { q.setFromAxisAngle(Y, 0); M.compose(new THREE.Vector3(x - w * 0.22 + j * w * 0.44, h * 0.55, z + 0.81), q, new THREE.Vector3(1, 1, 1)); wins.setMatrixAt(kw++, M); }
    k++;
  }
  walls.count = k; roofs.count = k; wins.count = kw; scene.add(walls, roofs, wins);
  const lamps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 6, 4), basic('#ffb860', 4), 400); let kl = 0;
  for (let i = -15; i < 15; i++) for (let j = -15; j < 15; j += 2) { if (kl >= 400) break; if (i % 5 === 0) { M.compose(new THREE.Vector3(i * 3.2, 1.6, j * 3.2), q, new THREE.Vector3(1, 1, 1)); lamps.setMatrixAt(kl++, M); } }
  lamps.count = kl; scene.add(lamps);
  o.school = at(shadowy(box(8, 3, 5, mat('#a8563e', 0.8), 0.02)), 8, 1.5, -12); scene.add(o.school);
  o.team = team(9); scene.add(o.team); o.team.scale.setScalar(0.5);
  o.dad = add(o.team.sleigh, santaDad()); o.you = add(o.team.sleigh, CAST.you());
  o.dad.root.scale.setScalar(o.dad.root.scale.x); o.people = { dad: o.dad, you: o.you };
  o.rig = lightRig(scene, { sun: { dir: [0.3, 1.0, 0.5], col: '#9fb2e8', int: 1.1, target: [0, 0, 0], area: 40 }, sky: ['#5a6a9a', '#202030', 0.7], envInt: 0.14 });
  o.mood = () => {}; o.grade = 'night'; o.gamt = 0.18;
  o.reset = () => { o.dad.setOutfit('suit'); };
  return o;
}
