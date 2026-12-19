// Props for "What breaks first if every card payment stopped on Christmas Eve?". Generic designs only: no brands, logos or real products.
// Card machine, bank cards, cash machine, trolley and Christmas food, signs, car park barrier, petrol pump, cheques, notebooks, winter wear.
const W3 = await window.W3D_LOADED;
const { THREE, mat, glossBlack, tex, box, cyl, sph, at, shadowy } = W3;
import { liveTex, note, coinStack } from './props.js';

const C3 = (c) => new THREE.Color(c);
const basic = (col, k = 1) => new THREE.MeshBasicMaterial({ color: C3(col).multiplyScalar(k), toneMapped: k <= 1 });
const planeM = (w, h, m) => shadowy(new THREE.Mesh(new THREE.PlaneGeometry(w, h), m), false, true);
const glowPlane = (w, h, map, k = 1.6) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, color: C3('#ffffff').multiplyScalar(k), toneMapped: false }));
export const RED = '#C9473A', GREEN = '#4E9A62', INK = '#2A1D14';

// ---------------------------------------------------------------- screens (shared by the card machine, the ATM and the pumps)
function contactless(x, cx, cy, s, col) {
  x.strokeStyle = col; x.lineCap = 'round'; x.lineWidth = s * 0.12;
  for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(cx - s * 0.5, cy, s * (0.25 + i * 0.25), -0.75, 0.75); x.stroke(); }
}
export function tick(x, cx, cy, s, col) { x.strokeStyle = col; x.lineWidth = s * 0.2; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(cx - s * 0.5, cy); x.lineTo(cx - s * 0.12, cy + s * 0.4); x.lineTo(cx + s * 0.55, cy - s * 0.42); x.stroke(); }
export function cross(x, cx, cy, s, col) { x.strokeStyle = col; x.lineWidth = s * 0.2; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - s * 0.45, cy - s * 0.45); x.lineTo(cx + s * 0.45, cy + s * 0.45); x.moveTo(cx + s * 0.45, cy - s * 0.45); x.lineTo(cx - s * 0.45, cy + s * 0.45); x.stroke(); }
// card machine screen (w x h canvas). state: tap | wait | declined | approved | off ; amt: '£86.40'
export function machineScreen(x, w, h, state, amt = '£86.40', k = 0) {
  const bg = { tap: '#10243a', wait: '#10243a', declined: '#7a0f14', approved: '#0f5a2a', off: '#0b0d10' }[state] || '#10243a';
  x.fillStyle = bg; x.fillRect(0, 0, w, h);
  if (state === 'off') return;
  x.textAlign = 'center'; x.textBaseline = 'middle';
  if (state === 'declined' || state === 'approved') {
    const g = x.createRadialGradient(w / 2, h * 0.38, 4, w / 2, h * 0.38, w * 0.6); g.addColorStop(0, 'rgba(255,255,255,0.18)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#ffffff'; x.beginPath(); x.arc(w / 2, h * 0.36, h * 0.2, 0, TAU); x.fill();
    (state === 'declined' ? cross : tick)(x, w / 2, h * 0.36, h * 0.2, bg);
    x.fillStyle = '#ffffff'; x.font = `900 ${Math.round(h * 0.17)}px Montserrat`; x.fillText(state === 'declined' ? 'DECLINED' : 'APPROVED', w / 2, h * 0.75, w * 0.92);
    return;
  }
  x.fillStyle = '#e8f0fa'; x.font = `900 ${Math.round(h * 0.2)}px Montserrat`; x.fillText(amt, w / 2, h * 0.24);
  if (state === 'tap') { contactless(x, w / 2 + h * 0.08, h * 0.56, h * 0.16, '#7fd0ff'); x.fillStyle = '#9fb8d0'; x.font = `800 ${Math.round(h * 0.1)}px Montserrat`; x.fillText('TAP CARD', w / 2, h * 0.86); }
  else { x.fillStyle = '#9fb8d0'; x.font = `800 ${Math.round(h * 0.1)}px Montserrat`; x.fillText('PLEASE WAIT', w / 2, h * 0.84); for (let i = 0; i < 3; i++) { x.globalAlpha = 0.35 + 0.65 * ((Math.floor(k * 3) % 3) === i ? 1 : 0); x.fillStyle = '#e8f0fa'; x.beginPath(); x.arc(w / 2 + (i - 1) * h * 0.12, h * 0.56, h * 0.04, 0, TAU); x.fill(); } x.globalAlpha = 1; }
}

// ---------------------------------------------------------------- the card machine (handheld terminal on a swivel stand). setState(state, amt)
export function cardMachine(o = {}) {
  const g = new THREE.Group(), L = liveTex(320, 300);
  const head = new THREE.Group(); g.add(head); g.head = head;
  if (o.stand !== false) {
    g.add(at(shadowy(cyl(0.05, 0.06, 0.012, mat('#2a2d33', 0.4), 20)), 0, 0.006, 0));
    g.add(at(shadowy(cyl(0.012, 0.012, 0.12, mat('#3a3e47', 0.35, { metalness: 0.5 }), 10)), 0, 0.066, 0));
    head.position.set(0, 0.2, 0); head.rotation.x = -0.45;
  }
  head.add(at(shadowy(box(0.082, 0.165, 0.03, mat('#24272d', 0.35), 0.012)), 0, 0, 0));
  head.add(at(box(0.07, 0.07, 0.004, mat('#111316', 0.2), 0.004), 0, 0.037, 0.0145));
  const scr = glowPlane(0.064, 0.06, L.tex, 1.7); scr.position.set(0, 0.037, 0.0168); head.add(scr);
  const keyM = mat('#d8d4cc', 0.5), grnM = mat('#3fae5a', 0.5), redM = mat('#d04a3a', 0.5), ylwM = mat('#e0b23a', 0.5);
  for (let i = 0; i < 12; i++) head.add(at(box(0.016, 0.011, 0.005, keyM, 0.002), -0.022 + (i % 3) * 0.022, -0.012 - Math.floor(i / 3) * 0.015, 0.016));
  [[-0.022, redM], [0, ylwM], [0.022, grnM]].forEach(([dx, m]) => head.add(at(box(0.016, 0.011, 0.005, m, 0.002), dx, -0.072, 0.016)));
  head.add(at(box(0.05, 0.008, 0.022, mat('#3a3e47', 0.4), 0.003), 0, 0.083, 0));                            // the slot at the top
  const glow = new THREE.PointLight('#ff3a2a', 0, o.glowDist ?? 1.6, 2); glow.position.set(0, 0.04, 0.15); head.add(glow); g.glow = glow;
  g.state = 'tap';
  g.setState = (state, amt = o.amt || '£86.40', k = 0) => {
    g.state = state; L.draw(state + amt + (state === 'wait' ? Math.floor(k * 3) % 3 : ''), (x, w, h) => machineScreen(x, w, h, state, amt, k));
    glow.color.set(state === 'approved' ? '#3aff7a' : '#ff3a2a'); glow.intensity = state === 'declined' ? (o.glowInt ?? 0.6) : state === 'approved' ? (o.glowInt ?? 0.6) * 0.8 : 0;
  };
  g.setState('tap');
  return g;
}

// ---------------------------------------------------------------- bank cards (no brand): chip, contactless mark, raised number dots
export function bankCard(col = '#2E5A9A', kind = 'debit') {
  const m = mat('#ffffff', 0.3, { metalness: 0.2, map: tex('card|' + col + kind, 340, 214, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, col); g.addColorStop(1, shade(col, -0.25)); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,0.12)'; x.beginPath(); x.arc(w * 0.95, h * 0.1, h * 0.8, 0, TAU); x.fill();
    x.fillStyle = '#e8c86a'; x.beginPath(); x.roundRect(34, 70, 52, 40, 7); x.fill(); x.strokeStyle = '#b8963a'; x.lineWidth = 2; x.strokeRect(46, 78, 28, 24);
    contactless(x, 120, 90, 22, 'rgba(255,255,255,0.8)');
    x.fillStyle = 'rgba(255,255,255,0.85)'; for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(36 + k * 70 + i * 13, 150, 3.5, 0, TAU); x.fill(); }
    x.font = '800 18px Montserrat'; x.fillText(kind.toUpperCase(), 34, 196);
  }) });
  const c = shadowy(box(0.0856, 0.0008, 0.054, mat(col, 0.3), 0.003));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.0856, 0.054), m); face.rotation.x = -Math.PI / 2; face.position.y = 0.00045; c.add(face);
  return c;
}
// an upright card held in a hand: face towards +z
export function heldCard(col, kind) { const g = new THREE.Group(), c = bankCard(col, kind); c.rotation.x = Math.PI / 2; g.add(c); return g; }

// ---------------------------------------------------------------- phone and watch screens
export const SCR = {
  pay: (x, w, h) => { x.fillStyle = '#0d1420'; x.fillRect(0, 0, w, h); x.save(); x.translate(w / 2, h * 0.4); x.rotate(-0.06); x.fillStyle = '#2E5A9A'; x.beginPath(); x.roundRect(-110, -70, 220, 140, 14); x.fill(); x.fillStyle = '#e8c86a'; x.fillRect(-90, -24, 40, 30); x.restore(); contactless(x, w / 2 + 24, h * 0.72, 34, '#7fd0ff'); x.fillStyle = '#c8d8ea'; x.font = '800 30px Montserrat'; x.textAlign = 'center'; x.fillText('HOLD NEAR READER', w / 2, h * 0.9); },
  declined: (x, w, h) => machineScreen(x, w, h, 'declined'),
  approved: (x, w, h) => machineScreen(x, w, h, 'approved'),
  spinner: (k) => (x, w, h) => { x.fillStyle = '#f4f6f8'; x.fillRect(0, 0, w, h); x.fillStyle = '#dfe4ea'; x.fillRect(0, 0, w, h * 0.12); x.strokeStyle = '#4F86C6'; x.lineWidth = 14; x.lineCap = 'round'; x.beginPath(); x.arc(w / 2, h / 2, Math.min(w, h) * 0.12, k * TAU, k * TAU + 4.4); x.stroke(); x.fillStyle = '#8a96a6'; x.font = `800 ${Math.round(h * 0.06)}px Montserrat`; x.textAlign = 'center'; x.fillText('PROCESSING...', w / 2, h * 0.75); },
  sent: (amt = '£4.20') => (x, w, h) => { x.fillStyle = '#f4f6f8'; x.fillRect(0, 0, w, h); x.fillStyle = GREEN; x.beginPath(); x.arc(w / 2, h * 0.36, 70, 0, TAU); x.fill(); tick(x, w / 2, h * 0.36, 70, '#fff'); x.fillStyle = INK; x.textAlign = 'center'; x.font = '900 54px Montserrat'; x.fillText(amt, w / 2, h * 0.6); x.font = '800 30px Montserrat'; x.fillStyle = '#5a6a7a'; x.fillText('TRANSFER SENT', w / 2, h * 0.7); x.font = '600 24px Inter'; x.fillText('to: corner shop', w / 2, h * 0.78); },
};
export function watch(col = '#2a2d33') {
  const g = new THREE.Group(), L = liveTex(200, 220);
  g.add(at(shadowy(box(0.042, 0.012, 0.048, mat(col, 0.3, { metalness: 0.5 }), 0.01)), 0, 0, 0));
  const s = glowPlane(0.036, 0.04, L.tex, 1.6); s.rotation.x = -Math.PI / 2; s.position.y = 0.0065; g.add(s);
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.009, 8, 24), mat('#3a3e47', 0.6)); strap.rotation.y = Math.PI / 2; strap.position.y = -0.04; strap.scale.set(1, 1, 0.7); g.add(strap);
  g.setScreen = (k, fn) => L.draw(k, fn);
  g.setScreen('pay', (x, w, h) => { x.fillStyle = '#0d1420'; x.fillRect(0, 0, w, h); contactless(x, w / 2 + 20, h / 2, 40, '#7fd0ff'); });
  return g;
}

// ---------------------------------------------------------------- the wallet (open, with an empty note pocket)
export function wallet(col = '#5a3a2a') {
  const g = new THREE.Group(), m = mat(col, 0.55);
  const L = new THREE.Group(), R = new THREE.Group(); g.add(L, R); g.L = L; g.R = R;
  L.add(at(shadowy(box(0.1, 0.008, 0.085, m, 0.004)), -0.05, 0, 0)); R.add(at(shadowy(box(0.1, 0.008, 0.085, m, 0.004)), 0.05, 0, 0));
  for (let i = 0; i < 3; i++) R.add(at(box(0.086, 0.002, 0.02, mat(shade(col, 0.12), 0.6), 0.002), 0.05, 0.005 + i * 0.001, -0.026 + i * 0.022));
  const c = bankCard('#2E5A9A'); c.position.set(0.05, 0.007, -0.03); R.add(c);
  g.open = (k) => { L.rotation.z = (1 - k) * Math.PI * 0.95; };
  g.open(1);
  return g;
}

// ---------------------------------------------------------------- Christmas food
export function turkey(s = 1) {
  const g = new THREE.Group(), skin = mat('#d79a4e', 0.35), wrap = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.05, transparent: true, opacity: 0.22, depthWrite: false });
  const b = shadowy(sph(0.13, skin, 28, 20)); b.scale.set(1.25, 0.82, 1); b.position.y = 0.1; g.add(b);
  for (const sx of [-1, 1]) { const d = shadowy(new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.09, 6, 12), skin)); d.position.set(0.12, 0.13, sx * 0.07); d.rotation.z = -1.1; g.add(d); g.add(at(sph(0.022, mat('#f4f0e6', 0.8), 10, 8), 0.2, 0.18, sx * 0.07)); }
  const w = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), wrap); w.scale.set(1.3, 0.75, 0.95); w.position.y = 0.1; g.add(w);
  const lab = planeM(0.09, 0.05, mat('#ffffff', 0.6, { map: tex('turkeylabel', 180, 100, (x, w2, h) => { x.fillStyle = '#f4efe2'; x.fillRect(0, 0, w2, h); x.fillStyle = RED; x.fillRect(0, 0, w2, 26); x.fillStyle = '#fff'; x.font = '900 20px Montserrat'; x.textAlign = 'center'; x.fillText('TURKEY', w2 / 2, 20); x.fillStyle = INK; x.font = '800 30px Montserrat'; x.fillText('5.2 kg', w2 / 2, 72); }) }));
  lab.position.set(0, 0.2, 0.13); lab.rotation.x = -0.6; g.add(lab);
  g.scale.setScalar(s); return g;
}
export function sproutsNet() {
  const g = new THREE.Group(), r = mulberry(12), gm = [mat('#5f9a3a', 0.6), mat('#78b04a', 0.6)];
  for (let i = 0; i < 16; i++) g.add(at(sph(0.022, gm[i % 2], 10, 8), (r() - 0.5) * 0.08, 0.02 + r() * 0.07, (r() - 0.5) * 0.08));
  const net = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), new THREE.MeshBasicMaterial({ color: '#d84a2a', wireframe: true })); net.position.y = 0.05; net.scale.y = 1.1; g.add(net);
  return g;
}
export function cracker(col = RED) {
  const g = new THREE.Group(), m = mat(col, 0.35, { metalness: 0.3 }), gold = mat('#e0b23a', 0.3, { metalness: 0.6 });
  const mid = cyl(0.022, 0.022, 0.12, m, 16); mid.rotation.z = Math.PI / 2; g.add(mid);
  for (const sx of [-1, 1]) { const n = cyl(0.012, 0.022, 0.025, gold, 14); n.rotation.z = sx * Math.PI / 2; n.position.x = sx * 0.072; g.add(n); const e = cyl(0.024, 0.012, 0.05, m, 14); e.rotation.z = sx * Math.PI / 2; e.position.x = sx * 0.11; g.add(e); }
  return g;
}
export function pudding() {
  const g = new THREE.Group();
  g.add(at(shadowy(cyl(0.07, 0.075, 0.01, mat('#f4f0e6', 0.3), 24)), 0, 0.005, 0));
  const p = shadowy(new THREE.Mesh(new THREE.SphereGeometry(0.06, 24, 14, 0, TAU, 0, Math.PI / 2), mat('#4a2a1a', 0.7))); p.position.y = 0.01; g.add(p);
  const ic = new THREE.Mesh(new THREE.SphereGeometry(0.0605, 24, 8, 0, TAU, 0, 0.6), mat('#f6f2ea', 0.4)); ic.position.y = 0.01; g.add(ic);
  for (const a of [0, 2.1, 4.2]) g.add(at(sph(0.008, mat('#c8282a', 0.3), 8, 6), Math.cos(a) * 0.008, 0.074, Math.sin(a) * 0.008));
  for (const a of [0.6, 2.4]) { const l = box(0.03, 0.002, 0.012, mat('#2f6b3e', 0.5), 0.002); l.position.set(Math.cos(a) * 0.016, 0.071, Math.sin(a) * 0.016); l.rotation.y = a; g.add(l); }
  return g;
}
export function minceBox(o = {}) {
  const g = new THREE.Group();
  const lid = mat('#ffffff', 0.6, { map: tex('mincebox', 300, 220, (x, w, h) => { x.fillStyle = '#8a1f22'; x.fillRect(0, 0, w, h); x.fillStyle = '#e0b23a'; x.fillRect(0, 22, w, 6); x.fillRect(0, h - 28, w, 6); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { x.fillStyle = '#d99a5a'; x.beginPath(); x.arc(60 + i * 90, 80 + j * 66, 30, 0, TAU); x.fill(); x.fillStyle = '#f4e6c8'; x.beginPath(); x.arc(60 + i * 90, 80 + j * 66, 10, 0, TAU); x.fill(); } x.fillStyle = '#fff'; x.font = '900 26px Montserrat'; x.textAlign = 'center'; x.fillText('MINCE PIES', w / 2, 196); }) });
  g.add(at(shadowy(box(0.22, 0.045, 0.16, mat('#8a1f22', 0.6), 0.004)), 0, 0.0225, 0));
  const t = new THREE.Mesh(new THREE.PlaneGeometry(0.215, 0.155), lid); t.rotation.x = -Math.PI / 2; t.position.y = 0.0455; g.add(t);
  if (o.upright) { g.rotation.x = -Math.PI / 2 + 0.1; }
  return g;
}
export function cranberryJar() {
  const g = new THREE.Group();
  g.add(at(shadowy(cyl(0.032, 0.032, 0.085, mat('#7a0f1a', 0.15), 18)), 0, 0.0425, 0));
  g.add(at(cyl(0.034, 0.034, 0.018, mat(RED, 0.4, { metalness: 0.4 }), 18), 0, 0.094, 0));
  const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.0325, 0.0325, 0.04, 18, 1, true, -0.9, 1.8), mat('#ffffff', 0.6, { map: tex('cranlab', 128, 48, (x, w, h) => { x.fillStyle = '#f4efe2'; x.fillRect(0, 0, w, h); x.fillStyle = '#7a0f1a'; x.font = '900 15px Montserrat'; x.textAlign = 'center'; x.fillText('CRANBERRY', w / 2, 30); }) }));
  lb.position.y = 0.045; g.add(lb);
  return g;
}
export function gravyBoat() {
  const g = new THREE.Group(), m = mat('#f4f0e6', 0.25);
  const b = shadowy(new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 12, 0, TAU, Math.PI / 2, Math.PI / 2), m)); b.scale.set(1.5, 0.8, 1); b.rotation.x = Math.PI; b.position.y = 0.05; g.add(b);
  g.add(at(cyl(0.085, 0.085, 0.004, mat('#6a3a1a', 0.2), 20), 0, 0.048, 0)).children.at(-1).scale.set(1.05, 1, 0.68);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.007, 8, 14, Math.PI), m); h.position.set(-0.09, 0.05, 0); h.rotation.z = Math.PI / 2; g.add(h);
  g.add(at(cyl(0.05, 0.04, 0.012, m, 20), 0, 0.006, 0));
  return g;
}
export function jug(col = '#f2d36a', fill = '#f6dc7a') {
  const g = new THREE.Group(), m = mat('#f4f0e6', 0.25);
  g.add(at(shadowy(cyl(0.045, 0.05, 0.12, m, 20)), 0, 0.06, 0));
  g.add(at(cyl(0.042, 0.042, 0.004, mat(fill, 0.3), 20), 0, 0.115, 0));
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 8, 14, Math.PI), m); h.position.set(0.05, 0.065, 0); h.rotation.z = -Math.PI / 2; g.add(h);
  g.add(at(box(0.03, 0.01, 0.02, m, 0.004), -0.05, 0.12, 0));
  return g;
}
export function bowlOf(col = '#5f9a3a', n = 14, r0 = 0.02) {
  const g = new THREE.Group(), r = mulberry(n), m = [mat(col, 0.6), mat(shade(col, 0.15), 0.6)];
  g.add(at(shadowy(new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 12, 0, TAU, Math.PI / 2, Math.PI / 2), mat('#f4f0e6', 0.3))), 0, 0.09, 0)).children.at(-1).rotation.x = 0;
  for (let i = 0; i < n; i++) g.add(at(sph(r0, m[i % 2], 10, 8), (r() - 0.5) * 0.12, 0.08 + r() * 0.03, (r() - 0.5) * 0.12));
  return g;
}
export function roastPlatter() {
  const g = new THREE.Group();
  g.add(at(shadowy(cyl(0.2, 0.18, 0.015, mat('#f4f0e6', 0.3), 32)), 0, 0.0075, 0)).children.at(-1).scale.set(1.3, 1, 1);
  const t = turkey(1); t.position.y = 0.012; t.children.filter(m => m.material && m.material.transparent).forEach(m => (m.visible = false)); t.children.filter(m => m.geometry && m.geometry.type === 'PlaneGeometry').forEach(m => (m.visible = false)); g.add(t);
  const r = mulberry(8);
  for (let i = 0; i < 10; i++) { const a = r() * TAU; g.add(at(sph(0.022, mat(i % 2 ? '#e8a23a' : '#c8782a', 0.5), 10, 8), Math.cos(a) * 0.2, 0.03, Math.sin(a) * 0.15)); }
  return g;
}
export function paperCrown(col = '#E0A93A') {
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8, alphaTest: 0.5, map: tex('crown|' + col, 512, 64, (x, w, h) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 16; i++) x.lineTo(i * w / 16, i % 2 ? 4 : h * 0.45); x.lineTo(w, h); x.closePath(); x.fill(); }) });
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.09, 32, 1, true), m); return c;
}

// ---------------------------------------------------------------- the trolley (wire basket on a chrome frame). fill: a group placed inside
export function trolley() {
  const g = new THREE.Group(), ch = mat('#c9ced6', 0.25, { metalness: 0.85 }), wire = new THREE.MeshStandardMaterial({ color: '#c9ced6', metalness: 0.8, roughness: 0.3, wireframe: true });
  const bk = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.36, 0.85, 5, 3, 8), wire); bk.position.y = 0.78; g.add(bk);
  const floor = box(0.55, 0.01, 0.85, mat('#9aa0a8', 0.4, { metalness: 0.6 }), 0.003); floor.position.y = 0.6; g.add(floor);
  for (const [x, z] of [[-0.25, -0.38], [0.25, -0.38], [-0.22, 0.38], [0.22, 0.38]]) { g.add(at(cyl(0.012, 0.012, 0.56, ch, 8), x, 0.32, z)); const w = cyl(0.045, 0.045, 0.03, mat('#2a2d33', 0.6), 14); w.rotation.z = Math.PI / 2; w.position.set(x, 0.045, z); g.add(w); }
  g.add(at(box(0.5, 0.02, 0.8, ch, 0.008), 0, 0.1, 0));
  const h = cyl(0.016, 0.016, 0.58, mat(RED, 0.4), 12); h.rotation.z = Math.PI / 2; h.position.set(0, 1.0, -0.47); g.add(h);
  for (const x of [-0.27, 0.27]) g.add(at(box(0.015, 0.06, 0.08, ch, 0.004), x, 0.98, -0.44));
  g.fill = new THREE.Group(); g.fill.position.y = 0.61; g.add(g.fill);
  return g;
}
// a full Christmas shop for the trolley (or a basket): turkey, sprouts, crackers, pudding, veg, bottles, mince pies
export function christmasShop(seed = 1, big = true) {
  const g = new THREE.Group(), r = mulberry(seed);
  if (big) { const t = turkey(0.95); t.position.set(0, 0.0, 0.12); t.rotation.y = 0.3; g.add(t); }
  const sp = sproutsNet(); sp.position.set(-0.16, 0.02, -0.18); g.add(sp);
  const cb = new THREE.Group(); for (let i = 0; i < 3; i++) { const c = cracker(['#C9473A', '#2f6b3e', '#E0A93A'][i]); c.position.set(0, 0.03 + i * 0.045, 0); cb.add(c); } cb.position.set(0.12, 0.05, -0.25); cb.rotation.y = 0.4; g.add(cb);
  const pu = pudding(); pu.position.set(0.15, 0.03, 0.32); g.add(pu);
  const mb = minceBox(); mb.position.set(-0.1, 0.12, -0.06); mb.rotation.set(0.3, 0.5, 0.15); g.add(mb);
  for (let i = 0; i < 3; i++) { const b = new THREE.Group(); b.add(at(shadowy(cyl(0.035, 0.035, 0.2, mat(['#2f5a3a', '#6a1a2a', '#e8d8a8'][i], 0.15), 14)), 0, 0.1, 0)); b.add(at(cyl(0.013, 0.02, 0.08, mat(['#2f5a3a', '#6a1a2a', '#e8d8a8'][i], 0.15), 12), 0, 0.24, 0)); b.position.set(-0.2 + i * 0.07, 0.02, 0.32); b.rotation.x = -0.35; g.add(b); }
  for (let i = 0; i < 5; i++) g.add(at(shadowy(new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.16, 10), mat('#e8822a', 0.6))), -0.2 + r() * 0.1, 0.06, 0.05 + i * 0.03)).children.at(-1).rotation.set(Math.PI / 2, 0, 0.3 + r());
  const cran = cranberryJar(); cran.position.set(0.2, 0.02, 0.05); g.add(cran);
  return g;
}

// ---------------------------------------------------------------- signs
// a hand-written paper sign (marker pen on white or card), taped at the corners. lines: ['CASH', 'ONLY']
export function paperSign(lines, w = 0.42, h = 0.3, o = {}) {
  const key = 'psign|' + lines.join('/') + (o.col || '') + (o.bg || '');
  const m = mat('#ffffff', 0.85, { map: tex(key, Math.round(w * 1000), Math.round(h * 1000), (x, W2, H2) => {
    x.fillStyle = o.bg || '#fbf8f1'; x.fillRect(0, 0, W2, H2); speckle(x, 0, 0, W2, H2, 900, '#8a6a40', 0.06, 3, 1.5);
    x.fillStyle = o.col || '#1a1a1a'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const n = lines.length, lh = H2 * 0.8 / n;
    lines.forEach((l, i) => { x.save(); x.translate(W2 / 2, H2 * 0.1 + lh * (i + 0.5)); x.rotate((i % 2 ? 0.02 : -0.03)); x.font = `700 ${Math.round(lh * 0.86)}px "Permanent Marker", Caveat, Montserrat`; x.fillText(l, 0, 0, W2 * 0.9); x.restore(); });
    if (o.underline) { x.strokeStyle = o.col || '#1a1a1a'; x.lineWidth = H2 * 0.025; x.beginPath(); x.moveTo(W2 * 0.15, H2 * 0.9); x.quadraticCurveTo(W2 * 0.5, H2 * 0.86, W2 * 0.85, H2 * 0.91); x.stroke(); }
    x.fillStyle = 'rgba(230,220,180,0.7)'; for (const [cx, cy] of [[0, 0], [W2, 0], [0, H2], [W2, H2]]) { x.save(); x.translate(cx, cy); x.rotate(0.7); x.fillRect(-W2 * 0.08, -H2 * 0.04, W2 * 0.16, H2 * 0.08); x.restore(); }
  }) });
  return shadowy(new THREE.Mesh(new THREE.PlaneGeometry(w, h), m), false, true);
}
// a printed shop sign (box with lit face). text, bg, fg
export function litSign(text, w, h, bg = '#2E4A7A', fg = '#F3E6CF', k = 1.25) {
  const g = new THREE.Group();
  g.add(at(shadowy(box(w + 0.04, h + 0.04, 0.06, mat('#2a2d33', 0.5), 0.01)), 0, 0, 0));
  const face = glowPlane(w, h, tex('lit|' + text + bg + fg, Math.round(w * 400), Math.round(h * 400), (x, W2, H2) => { x.fillStyle = bg; x.fillRect(0, 0, W2, H2); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `900 ${Math.round(H2 * 0.62)}px Montserrat`; x.fillText(text, W2 / 2, H2 / 2 + 2, W2 * 0.92); }), k);
  face.position.z = 0.031; g.add(face);
  return g;
}

// ---------------------------------------------------------------- the cash machine (set into a wall; front = +z). setScreen(state): welcome | cash | out
export function cashMachine() {
  const g = new THREE.Group(), L = liveTex(480, 360);
  g.add(at(shadowy(box(0.78, 1.0, 0.12, mat('#3a3f48', 0.35, { metalness: 0.4 }), 0.02)), 0, 1.25, 0));
  g.add(at(box(0.7, 0.05, 0.3, mat('#4a505a', 0.3, { metalness: 0.5 }), 0.01), 0, 1.0, 0.13));              // the shelf
  g.add(at(box(0.36, 0.28, 0.03, mat('#14171b', 0.2), 0.01), 0, 1.47, 0.065));
  const scr = glowPlane(0.32, 0.24, L.tex, 1.55); scr.position.set(0, 1.47, 0.082); g.add(scr); g.screenMesh = scr;
  for (let i = 0; i < 12; i++) g.add(at(box(0.05, 0.035, 0.02, mat('#c9ced6', 0.3, { metalness: 0.7 }), 0.006), -0.06 + (i % 3) * 0.06, 1.1 + Math.floor(i / 3) * -0.0 + (3 - Math.floor(i / 3)) * 0.045 - 0.04, 0.085)).children.at(-1).rotation.x = -0.5;
  [[0.17, '#3fae5a'], [0.17, '#e0b23a'], [0.17, '#d04a3a']].forEach(([x0, c], i) => g.add(at(box(0.06, 0.035, 0.02, mat(c, 0.4), 0.006), x0, 1.22 - i * 0.045, 0.085)));
  g.add(at(box(0.12, 0.02, 0.03, mat('#14171b', 0.3), 0.005), -0.25, 1.33, 0.075));                         // card slot
  g.slotLight = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.012), basic('#3aff7a', 2.2)); g.slotLight.position.set(-0.25, 1.35, 0.091); g.add(g.slotLight);
  g.add(at(box(0.3, 0.03, 0.04, mat('#14171b', 0.3), 0.005), 0, 1.66, 0.07));                               // cash slot
  g.cash = new THREE.Group(); g.cash.position.set(0, 1.66, 0.08); g.add(g.cash);
  for (let i = 0; i < 4; i++) { const n = note(i); n.scale.setScalar(1.25); n.rotation.x = -0.15; n.position.set(0, 0, 0.04 + i * 0.002); g.cash.add(n); }
  const sign = new THREE.Group(); sign.position.set(0, 1.92, 0.04); g.add(sign);
  const s2 = litSign('CASH MACHINE', 0.7, 0.13, '#1f5a3a', '#f3f6ea', 1.4); sign.add(s2);
  g.setScreen = (state, k = 0) => L.draw(state + (state === 'wait' ? Math.floor(k * 3) % 3 : ''), (x, w, h) => {
    const bg = state === 'out' ? '#2a0e10' : '#0f2a4a'; x.fillStyle = bg; x.fillRect(0, 0, w, h);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#e8f0fa';
    if (state === 'out') { x.fillStyle = '#ff8a7a'; x.font = '900 58px Montserrat'; x.fillText('SORRY', w / 2, h * 0.3); x.fillStyle = '#ffd8d0'; x.font = '800 32px Montserrat'; x.fillText('TEMPORARILY', w / 2, h * 0.56); x.fillText('OUT OF SERVICE', w / 2, h * 0.7); }
    else if (state === 'cash') { x.font = '900 50px Montserrat'; x.fillText('PLEASE TAKE', w / 2, h * 0.38); x.fillText('YOUR CASH', w / 2, h * 0.56); x.fillStyle = '#7dff9a'; x.font = '900 40px Montserrat'; x.fillText('£100', w / 2, h * 0.8); }
    else { x.font = '900 46px Montserrat'; x.fillText('WELCOME', w / 2, h * 0.26); x.font = '800 30px Montserrat'; x.fillStyle = '#b8d0ea'; x.fillText('PLEASE INSERT', w / 2, h * 0.5); x.fillText('YOUR CARD', w / 2, h * 0.62); x.fillStyle = '#3aff7a'; x.beginPath(); x.moveTo(w / 2 - 30, h * 0.76); x.lineTo(w / 2 + 30, h * 0.76); x.lineTo(w / 2, h * 0.9); x.closePath(); x.fill(); }
  });
  g.setScreen('welcome');
  return g;
}

// ---------------------------------------------------------------- the car park barrier (pay station + striped arm). setArm(0 down .. 1 up), setScreen(text)
export function barrier() {
  const g = new THREE.Group(), L = liveTex(320, 200);
  g.add(at(shadowy(box(0.4, 1.1, 0.32, mat('#e0b23a', 0.45), 0.03)), 0, 0.55, 0));
  g.add(at(box(0.3, 0.2, 0.02, mat('#14171b', 0.2), 0.01), 0, 0.92, 0.165));
  const s = glowPlane(0.26, 0.16, L.tex, 1.5); s.position.set(0, 0.92, 0.177); g.add(s);
  g.add(at(box(0.12, 0.02, 0.03, mat('#14171b', 0.3), 0.005), 0, 0.74, 0.17));
  const post = new THREE.Group(); post.position.set(0.0, 0, -0.9); g.add(post);
  post.add(at(shadowy(box(0.3, 1.0, 0.3, mat('#d8dce2', 0.4), 0.03)), 0, 0.5, 0));
  const arm = new THREE.Group(); arm.position.set(0.18, 0.88, 0); post.add(arm); g.arm = arm;
  const stripes = mat('#ffffff', 0.5, { map: tex('barrierstripe', 512, 32, (x, w, h) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#ffffff' : RED; x.fillRect(i * w / 16, 0, w / 16, h); } }) });
  arm.add(at(shadowy(box(3.0, 0.07, 0.05, stripes, 0.01)), 1.5, 0, 0));
  g.setArm = (k) => { arm.rotation.z = k * 1.45; };
  g.setScreen = (txt, col = '#ff8a7a') => L.draw(txt + col, (x, w, h) => { x.fillStyle = '#10141a'; x.fillRect(0, 0, w, h); x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; const ls = txt.split('/'); x.font = `900 ${ls.length > 1 ? 40 : 52}px Montserrat`; ls.forEach((l, i) => x.fillText(l, w / 2, h / 2 + (i - (ls.length - 1) / 2) * 50, w * 0.9)); });
  g.setScreen('INSERT CARD', '#e8f0fa'); g.setArm(0);
  return g;
}
// ---------------------------------------------------------------- petrol pump (front = +z): screen, two nozzles in holsters
export function petrolPump() {
  const g = new THREE.Group(), L = liveTex(360, 220);
  g.add(at(shadowy(box(0.8, 1.7, 0.42, mat('#e9ecef', 0.35), 0.04)), 0, 0.85, 0));
  g.add(at(box(0.82, 0.3, 0.44, mat('#2E7A4E', 0.45), 0.03), 0, 1.6, 0));
  g.add(at(box(0.5, 0.3, 0.02, mat('#14171b', 0.2), 0.01), 0, 1.22, 0.215));
  const s = glowPlane(0.44, 0.26, L.tex, 1.5); s.position.set(0, 1.22, 0.227); g.add(s);
  g.add(at(box(0.1, 0.012, 0.02, mat('#14171b', 0.3), 0.004), 0.28, 1.0, 0.215));
  for (const [x, c] of [[-0.24, '#2a2d33'], [0.24, '#2E7A4E']]) {
    g.add(at(box(0.14, 0.24, 0.1, mat(c, 0.4), 0.02), x, 0.72, 0.25));
    const n = cyl(0.02, 0.02, 0.22, mat('#2a2d33', 0.4), 10); n.position.set(x, 0.86, 0.3); n.rotation.x = 0.4; g.add(n);
    const hose = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.018, 8, 20, Math.PI * 1.2), mat('#1a1a1e', 0.6)); hose.position.set(x, 0.5, 0.32); hose.rotation.set(0, Math.PI / 2, 1.8); g.add(hose);
  }
  g.add(at(box(1.1, 0.25, 0.8, mat('#c9ced6', 0.5), 0.02), 0, 0.12, 0));
  g.setScreen = (lines, col = '#ffd27a') => L.draw(lines.join('/') + col, (x, w, h) => { x.fillStyle = '#10141a'; x.fillRect(0, 0, w, h); x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `900 ${lines.length > 1 ? 50 : 62}px Montserrat`; lines.forEach((l, i) => x.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * 62, w * 0.9)); });
  g.setScreen(['CARD ONLY']);
  return g;
}
// a sign on a pole. lines drawn as a printed panel
export function poleSign(lines, bg = '#1f3f6a', fg = '#ffffff', w = 0.7, h = 0.5) {
  const g = new THREE.Group();
  g.add(at(shadowy(cyl(0.03, 0.03, 2.4, mat('#5a5f68', 0.4, { metalness: 0.5 }), 10)), 0, 1.2, 0));
  const p = shadowy(new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat('#ffffff', 0.5, { map: tex('pole|' + lines.join('/') + bg, Math.round(w * 500), Math.round(h * 500), (x, W2, H2) => { x.fillStyle = bg; x.fillRect(0, 0, W2, H2); x.strokeStyle = fg; x.lineWidth = 8; x.strokeRect(10, 10, W2 - 20, H2 - 20); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; const n = lines.length; lines.forEach((l, i) => { x.font = `900 ${Math.round(H2 * (i ? 0.2 : 0.3))}px Montserrat`; x.fillText(l, W2 / 2, H2 * (n === 1 ? 0.5 : 0.36 + i * 0.32), W2 * 0.88); }); }) })), false, true);
  p.position.set(0, 2.2, 0.035); g.add(p);
  g.add(at(box(w + 0.02, h + 0.02, 0.03, mat('#5a5f68', 0.4), 0.005), 0, 2.2, 0.01));
  return g;
}

// ---------------------------------------------------------------- paper things: cheque, chequebook, diary, the tab book
export function cheque(o = {}) {
  return planeM(0.2, 0.09, mat('#ffffff', 0.85, { side: THREE.DoubleSide, map: tex('cheque' + (o.old ? 'old' : ''), 400, 180, (x, w, h) => {
    x.fillStyle = o.old ? '#efe2c2' : '#e8f0ea'; x.fillRect(0, 0, w, h); x.strokeStyle = o.old ? 'rgba(120,90,50,0.35)' : 'rgba(60,120,90,0.3)'; for (let i = 0; i < 18; i++) { x.beginPath(); x.moveTo(0, i * 10); x.bezierCurveTo(w * 0.3, i * 10 + 6, w * 0.6, i * 10 - 6, w, i * 10); x.stroke(); }
    x.fillStyle = '#2a3a4a'; x.font = '700 14px Inter'; x.fillText('Pay', 16, 60); x.fillText('Date', w - 120, 30);
    x.strokeStyle = '#4a5a6a'; x.lineWidth = 1.5; for (const [x0, y0, x1] of [[50, 62, w - 20], [16, 92, w - 140], [w - 75, 32, w - 16]]) { x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y0); x.stroke(); }
    x.strokeRect(w - 125, 74, 108, 30); x.fillText('£', w - 120, 95);
    x.fillStyle = '#1a2a6a'; x.font = '700 24px Caveat'; x.fillText(o.payee || 'The corner shop', 60, 56); x.fillText(o.words || 'Twenty pounds only', 22, 88); x.fillText(o.amt || '20.00', w - 104, 97);
    x.font = '700 26px Caveat'; x.fillText(o.sig || 'J. Smith', w - 150, 150); x.beginPath(); x.moveTo(w - 160, 156); x.lineTo(w - 20, 156); x.stroke();
    x.fillStyle = '#2a3a4a'; x.font = '600 13px "Courier Prime"'; x.fillText('⑈000123⑈ 00⑆00 12345678⑈', 16, h - 12);
  }) }));
}
// a notebook lying open (front = +z, pages up). page: { title, rows: [[name, amount, crossed]] }
export function notebook(o = {}) {
  const g = new THREE.Group(), L = liveTex(600, 400);
  const cov = mat(o.col || '#2E4A7A', 0.6);
  g.add(at(shadowy(box(0.3, 0.008, 0.2, cov, 0.004)), 0, 0.004, 0));
  const pages = new THREE.Mesh(new THREE.PlaneGeometry(0.29, 0.19), mat('#ffffff', 0.85, { map: L.tex })); pages.rotation.x = -Math.PI / 2; pages.position.y = 0.0105; g.add(pages);
  g.add(at(box(0.004, 0.006, 0.19, mat('#c9c0aa', 0.8), 0.002), 0, 0.011, 0));
  g.setPage = (key, fn) => L.draw(key, (x, w, h) => { x.fillStyle = '#fbf8f1'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(80,120,190,0.35)'; x.lineWidth = 1.5; for (let y = 60; y < h; y += 34) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); } x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(w / 2 - 3, 0, 6, h); fn(x, w, h); });
  return g;
}
// page drawers: a list of names and amounts on the left and right page; crossed: names struck through
export const PAGE = {
  tab: (rows, title = 'TAB') => (x, w, h) => {
    x.fillStyle = '#1a2a6a'; x.font = '700 44px Caveat'; x.fillText(title, 24, 46);
    rows.forEach(([n, a, cr], i) => { const col = i < 9 ? 0 : 1, row = i % 9, X = 24 + col * w / 2, Y = 92 + row * 34; x.font = '700 30px Caveat'; x.fillStyle = '#1a2a6a'; x.fillText(n, X, Y); x.textAlign = 'right'; x.fillText(a, X + w / 2 - 50, Y); x.textAlign = 'left'; if (cr) { x.strokeStyle = RED; x.lineWidth = 4; x.beginPath(); x.moveTo(X - 4, Y - 10); x.lineTo(X + w / 2 - 44, Y - 12); x.stroke(); } });
  },
};
export function chequebook() {
  const g = new THREE.Group();
  g.add(at(shadowy(box(0.21, 0.012, 0.095, mat('#1f3f6a', 0.6), 0.003)), 0, 0.006, 0));
  const c = cheque(); c.rotation.x = -Math.PI / 2; c.position.y = 0.0125; g.add(c); g.top = c;
  return g;
}

// ---------------------------------------------------------------- winter wear and costume bits for people (attach to P.headG / P.neck)
export function beanie(col = '#C9473A', bob = '#f4f0e6') {
  const g = new THREE.Group(), m = mat(col, 0.95);
  const c = shadowy(new THREE.Mesh(new THREE.SphereGeometry(0.275, 32, 16, 0, TAU, 0, 1.35), m)); c.rotation.x = -0.12; g.add(c);
  const band = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(0.272, 0.272, 0.07, 32, 1, true), mat(shade(col, -0.12), 0.95))); band.position.y = 0.07; band.rotation.x = -0.12; g.add(band);
  g.add(at(sph(0.06, mat(bob, 0.95), 14, 10), 0, 0.3, 0.03));
  return g;
}
export function scarf(col = '#E0A93A') {
  const g = new THREE.Group(), m = mat(col, 0.95);
  const t = shadowy(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.05, 10, 24), m)); t.rotation.x = Math.PI / 2; t.scale.set(1, 0.85, 1); g.add(t);
  const tail = shadowy(box(0.09, 0.22, 0.03, m, 0.015)); tail.position.set(0.07, -0.12, 0.14); tail.rotation.z = 0.12; g.add(tail);
  return g;
}
// antler headband (the reindeer jumper man)
export function antlers() {
  const g = new THREE.Group(), m = mat('#8a5a3a', 0.7);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.012, 6, 28, Math.PI), mat('#2a2d33', 0.5)); band.position.y = 0.04; band.rotation.y = Math.PI / 2; g.add(band);
  for (const sx of [-1, 1]) {
    const a = new THREE.Group(); a.position.set(sx * 0.16, 0.22, 0); a.rotation.z = -sx * 0.35; g.add(a);
    a.add(at(cyl(0.014, 0.018, 0.22, m, 8), 0, 0.11, 0));
    for (const [y, l, r] of [[0.08, 0.1, 0.9], [0.15, 0.08, -0.8], [0.2, 0.07, 0.7]]) { const b = cyl(0.01, 0.012, l, m, 6); b.position.set(Math.sin(r) * l / 2, y + Math.cos(r) * l / 2, 0); b.rotation.z = -r; a.add(b); }
  }
  return g;
}
// reindeer jumper: replaces a person's torso texture with a knitted pattern (red with white reindeer and snowflakes)
export function reindeerJumper(P, col = '#B03A2E') {
  const t = tex('reindeer|' + col, 512, 256, (x, w, h) => {
    x.fillStyle = col; x.fillRect(0, 0, w, h);
    x.fillStyle = '#f4f0e6'; for (let i = 0; i < 32; i++) { x.fillRect(i * 16, 18, 8, 8); x.fillRect(i * 16 + 8, h - 40, 8, 8); }
    for (let k = 0; k < 4; k++) { const cx = 64 + k * 128, cy = 120; x.save(); x.translate(cx, cy); x.fillStyle = '#f4f0e6';
      x.fillRect(-26, -6, 46, 22); x.fillRect(16, -26, 12, 26); x.fillRect(22, -34, 18, 12); x.fillRect(-24, 16, 8, 22); x.fillRect(10, 16, 8, 22);
      x.fillRect(22, -50, 4, 18); x.fillRect(30, -50, 4, 18); x.fillRect(16, -54, 10, 4); x.fillRect(30, -54, 10, 4); x.fillStyle = '#ff3a2a'; x.fillRect(38, -32, 6, 6); x.restore(); }
    speckle(x, 0, 0, w, h, 4000, '#000', 0.06, 8, 2);
  });
  P.torso.material = P.torso.material.clone(); P.torso.material.map = t;
}
// fluffy slippers instead of shoes (Nana)
export function slippers(P, col = '#f2a8c0') {
  const m = new THREE.MeshStandardMaterial({ color: col, roughness: 1.0, map: tex('fluff|' + col, 128, 128, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); speckle(x, 0, 0, w, h, 3000, '#fff', 0.35, 4, 2); speckle(x, 0, 0, w, h, 2000, '#000', 0.08, 5, 2); }) });
  for (const L of P.legs) { L.shoe.material = m; L.shoe.scale.set(1.25, 1.35, 1.2); const pom = sph(0.045, m, 12, 10); pom.position.set(0, 0.03, 0.09); L.shoe.add(pom); }
}
export { note, coinStack };
