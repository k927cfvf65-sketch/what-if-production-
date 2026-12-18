// Christmas Eve cards: helpers shared by every section (posing, a shot that changes set part-way, the thumbnail words,
// the DECLINED pop, 2D card machines, the plate, simple diagrams) and this episode's extra dressing for the reused sets.
import { W3, THREE, CAST, C, toScreen, worldOf, place, sfx, at } from '../common.js';
import * as PR from '../props.js';
import * as CP from '../cprops.js';
import { SM, HS, RP, NR, PB, KI, LV, SN, SH, BR, shopper } from './world.js';
import * as F from './fx2d.js';
import { label, board, INK, RED, GREEN, AMBER, BLUE, CREAM } from './pfx.js';
const { mat, box, cyl, sph, tex, at: at3, shadowy } = W3;
const basic = (col, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), toneMapped: k <= 1 });

// ---------------------------------------------------------------- posing
export function pose(P, st, s) { P.root.visible = true; if (s) P.root.scale.setScalar(s); P.set(st); return P; }
export const headTop = (P, up = 0.36) => { P.root.updateMatrixWorld(true); return toScreen(worldOf(P.headG, [0, up, 0])); };
export const headAt = (P, off = [0, 0, 0]) => { P.root.updateMatrixWorld(true); return toScreen(worldOf(P.headG, off)); };
export const handAt = (P, side = 1) => { P.root.updateMatrixWorld(true); return toScreen(worldOf(P.arms[side].hand)); };
// hold a prop in a hand (tip of the forearm). off/rot in the hand's frame
export function inHand(P, obj, side = 1, off = [0, -0.02, 0.03], rot = [0, 0, 0]) {
  const tip = P.arms[side].tip; if (obj.parent !== tip) tip.add(obj);
  obj.visible = true; obj.position.set(...off); obj.rotation.set(...rot); return obj;
}
// a shot that cuts between two sets part-way: multi(first).use(set) inside the shot function
export function multi(first) {
  const M = { scene: first.scene, grade: first.grade, reset() {}, use(st) { if (st.reset) st.reset(); M.scene = st.scene; M.grade = st.grade; M.onCam = st.onCam; return st; } };
  return M;
}
export const pick = (t, list) => { let k = 0; for (let i = 0; i < list.length; i++) if (t >= list[i]) k = i; return k; };

// ---------------------------------------------------------------- 2D
// the big outlined words of the thumbnail
export function bigWords(ctx, lines, p, x = 90, y = 230) {
  if (p <= 0) return;
  ctx.save(); ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  lines.forEach(([txt, col, size], i) => {
    const e = E.outBack(clamp(p * 1.4 - i * 0.2)); if (e <= 0) return;
    ctx.save(); ctx.translate(x, y + i * size * 1.02); ctx.rotate(-0.04); ctx.scale(e, e);
    ctx.font = `900 ${size}px Rubik, Montserrat`; ctx.lineWidth = size * 0.16; ctx.strokeStyle = '#120c08'; ctx.strokeText(txt, 0, 0);
    ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore();
  });
  ctx.restore();
}
// the rewind look (scan bands, a slight colour wash and the two triangles)
export function rewind(ctx, k, T) {
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = 0.18 * k; ctx.fillStyle = '#2a3a5a'; ctx.fillRect(0, 0, W, H); ctx.restore();
  F.noise(ctx, T, k, 7);
  ctx.save(); const r = mulberry(Math.floor(T * 30));
  for (let i = 0; i < 5; i++) { const y = ((T * 900 + i * 260) % (H + 80)) - 40; ctx.globalAlpha = 0.22 * k; ctx.fillStyle = '#fffdf7'; ctx.fillRect(0, y, W, 6 + r() * 10); }
  ctx.globalAlpha = k; ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  for (let j = 0; j < 2; j++) { ctx.beginPath(); ctx.moveTo(150 + j * 58, 140); ctx.lineTo(210 + j * 58, 105); ctx.lineTo(210 + j * 58, 175); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.font = '900 44px Montserrat'; ctx.textAlign = 'left'; ctx.lineWidth = 8; ctx.strokeText('REWIND', 340, 157); ctx.fillText('REWIND', 340, 157);
  ctx.restore();
}
// a red "DECLINED" badge that pops up at a screen point (above a till), with a little X
export function declinedPop(ctx, x, y, p, s = 1, o = {}) {
  if (p <= 0) return;
  const e = E.outBack(clamp(p / 0.3)) * s, col = o.ok ? '#2f9a5a' : '#d8342a', txt = o.text || (o.ok ? 'APPROVED' : 'DECLINED');
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.04); ctx.scale(e, e);
  ctx.font = '900 40px Montserrat'; const w = ctx.measureText(txt).width + 96, h = 66;
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
  ctx.fillStyle = col; rr(ctx, -w / 2, -h / 2, w, h, 16); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.beginPath(); ctx.moveTo(-12, h / 2 - 1); ctx.lineTo(0, h / 2 + 16); ctx.lineTo(12, h / 2 - 1); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-w / 2 + 34, 0, 18, 0, TAU); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath();
  if (o.ok) { ctx.moveTo(-w / 2 + 25, 0); ctx.lineTo(-w / 2 + 32, 8); ctx.lineTo(-w / 2 + 44, -8); } else { ctx.moveTo(-w / 2 + 27, -7); ctx.lineTo(-w / 2 + 41, 7); ctx.moveTo(-w / 2 + 41, -7); ctx.lineTo(-w / 2 + 27, 7); } ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(txt, -w / 2 + 64, 2);
  ctx.restore();
}
// a 2D card machine icon (for montages): state 'tap' | 'declined' | 'approved'
export function machine2d(ctx, x, y, s, state, p) {
  if (p <= 0) return; const k = E.outBack(clamp(p / 0.35));
  ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k);
  ctx.fillStyle = '#2a2d33'; rr(ctx, -60, -110, 120, 220, 20); ctx.fill();
  const bg = state === 'declined' ? '#a0151c' : state === 'approved' ? '#1a7a3a' : '#10243a';
  ctx.fillStyle = bg; rr(ctx, -46, -94, 92, 76, 8); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = `900 ${state === 'tap' ? 22 : 16}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(state === 'declined' ? 'DECLINED' : state === 'approved' ? 'APPROVED' : 'TAP', 0, -56);
  ctx.fillStyle = '#d8d4cc'; for (let i = 0; i < 12; i++) { rr(ctx, -38 + (i % 3) * 28, -4 + Math.floor(i / 3) * 26, 20, 16, 4); ctx.fill(); }
  ctx.restore();
}
// darken the whole frame (behind a 2D diagram)
export function darkBg(ctx, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = '#0d0a08'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
// a cold breath puff at a screen point (k: 0..1 over its life)
export function breath(ctx, x, y, k, s = 1) {
  if (k <= 0 || k >= 1) return;
  ctx.save(); ctx.globalAlpha = 0.45 * Math.sin(k * Math.PI); ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x + k * 50 * s + i * 12 * s, y - k * 24 * s - i * 5 * s, (10 + k * 26 + i * 6) * s, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// falling snow over the frame (screen space, deterministic in T). a: alpha
export function snow(ctx, T, a = 1, n = 90) {
  if (a <= 0) return;
  ctx.save(); ctx.fillStyle = '#ffffff'; const r = mulberry(77);
  for (let i = 0; i < n; i++) { const sp = 40 + r() * 70, x0 = r() * W, ph = r() * 50, s = 1.5 + r() * 3.5; const y = ((T * sp + ph * 40) % (H + 40)) - 20, x = x0 + Math.sin(T * 0.8 + ph) * 30;
    ctx.globalAlpha = a * (0.45 + r() * 0.5); ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// a counter that rolls up: draws `fmt(v)` big at (x, y)
export function counter(ctx, x, y, v, fmt, size = 120, col = '#fffdf7', o = {}) {
  ctx.save(); ctx.font = `900 ${size}px Montserrat`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = size * 0.14; ctx.strokeStyle = o.stroke || '#120c08'; ctx.strokeText(fmt(v), x, y); ctx.fillStyle = col; ctx.fillText(fmt(v), x, y); ctx.restore();
}
export const comma = (v) => Math.round(v).toLocaleString('en-GB');
// a simple bar: x, y (bottom-left), w, h max; k: fill 0..1; label under
export function bar(ctx, x, y, w, h, k, col, lab, val) {
  ctx.save(); ctx.fillStyle = 'rgba(42,29,20,0.12)'; rr(ctx, x, y - h, w, h, 10); ctx.fill();
  const hh = h * clamp(k); ctx.fillStyle = col; rr(ctx, x, y - hh, w, Math.max(hh, 1), 10); ctx.fill();
  label(ctx, x + w / 2, y + 52, lab, 44, INK); if (val && k > 0.05) label(ctx, x + w / 2, y - hh - 18, val, 54, col, 'center', 'Montserrat', 900);
  ctx.restore();
}
// a pie: fraction f of the circle filled with col, drawn to progress p
export function pie(ctx, x, y, R, f, p, col, rest = 'rgba(42,29,20,0.15)') {
  ctx.save(); ctx.fillStyle = rest; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, R, -Math.PI / 2, -Math.PI / 2 + TAU * f * clamp(p)); ctx.closePath(); ctx.fill(); ctx.restore();
}

// ================================================================ dressing for the reused sets
// ---------- the street (SN): winter, wreaths on doors, the corner shop's CASH ONLY sign, neighbours' doors with numbers
export const SNX = {};
{
  const sc = SN.scene, snowM = mat('#f6f8fb', 0.8);
  SNX.snow = new THREE.Group(); sc.add(SNX.snow);
  for (let i = 0; i < 46; i++) { const r = mulberry(i + 31); const s = sph(0.3 + r() * 0.45, snowM, 12, 8); s.scale.y = 0.16; s.position.set(-16 + i * 0.75 + r() * 0.4, 0.14, -2.6 + r() * 2.2); SNX.snow.add(s); }
  for (const [x, w, h] of [[0, 4.4, 4.2], [-5, 5.2, 5.0], [5.4, 4.2, 4.6], [9.8, 4.4, 4.4], [-10, 4.8, 4.8]]) SNX.snow.add(at3(box(w + 0.1, 0.12, 1.7, snowM, 0.03), x, h + 0.3, -3.8));
  // neighbours' doors: number 10 (x = 4.2), number 12 (x = 9.0), number 14 (x = -6.8) and a wreath on every door
  SNX.doors = {};
  const door = (x, col, num) => { const g = new THREE.Group(); g.position.set(x, 0, -2.98); sc.add(g); g.add(at3(box(1.0, 2.05, 0.06, mat(col, 0.4), 0.02), 0, 1.13, 0)); g.add(at3(sph(0.035, mat('#d8b36a', 0.3, { metalness: 0.8 }), 10, 8), 0.35, 1.1, 0.05)); g.add(at3(box(1.4, 0.14, 0.5, mat('#9a978f', 0.8), 0.01), 0, 0.14, 0.2));
    if (num) { const n = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.16), mat('#ffffff', 0.4, { map: tex('doornum' + num, 128, 96, (q, w, h) => { q.fillStyle = '#d8b36a'; q.fillRect(0, 0, w, h); q.fillStyle = '#2a1d14'; q.font = '900 64px Montserrat'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(num, w / 2, h / 2 + 4); }) })); n.position.set(0, 1.78, 0.04); g.add(n); }
    return g; };
  SNX.doors[10] = door(4.2, '#2E5A9A', '10'); SNX.doors[12] = door(9.0, '#4E9A62', '12'); SNX.doors[14] = door(-6.8, '#E0A93A', '14');
  SNX.wreaths = new THREE.Group(); sc.add(SNX.wreaths);
  for (const x of [4.2, 9.0, -6.8, 6.6]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.06, 10, 24), mat('#2f6b3e', 0.8)); w.position.set(x, 1.45, -2.9); SNX.wreaths.add(w); const b = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.02, 6, 12), mat('#C9473A', 0.5)); b.position.set(x, 1.27, -2.86); SNX.wreaths.add(b); }
  // the CASH ONLY sign in the corner shop window (shop window centre x = 0, y = 1.25, z = -2.99)
  SNX.cashSign = CP.paperSign(['CASH', 'ONLY'], 0.62, 0.48, { underline: true }); SNX.cashSign.position.set(0.7, 1.2, -2.97); sc.add(SNX.cashSign);
  SNX.tabSign = CP.paperSign(['ASK ABOUT', 'A TAB'], 0.56, 0.42, { col: '#1a2a6a' }); SNX.tabSign.position.set(-0.75, 1.15, -2.97); sc.add(SNX.tabSign);
  // street Christmas lights on the houses
  SNX.lights = new THREE.Group(); sc.add(SNX.lights);
  for (const [x0, x1, y] of [[-7.4, -2.6, 4.9], [3.4, 7.4, 4.5], [7.8, 11.8, 4.3]]) for (let i = 0; i <= 20; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), basic(['#ffcf6a', '#ff8a6a', '#ffe9a0', '#8ad0ff'][i % 4], 3)); b.position.set(lerp(x0, x1, i / 20), y - Math.abs(Math.sin(i * 0.7)) * 0.08, -2.95); SNX.lights.add(b); }
  // neighbours, Christmas Day swaps: plates and jugs carried in hands
  SNX.nb = [0, 1, 2, 3, 4].map(i => { const P = shopper(150 + i, { hat: false, scarf: false, kind: ['jumper', 'cardigan', 'jumper', 'coat', 'jumper'][i] }); sc.add(P.root); return P; });
  SNX.nana = CAST.nana(); sc.add(SNX.nana.root);
  SNX.grandad = W3.makePerson({ col: '#6a7a5a', kind: 'cardigan', acc: ['glasses', 'beard'], legCol: '#4a4038', iris: '#5a7a9a', seed: 171, s: 1.18 }); sc.add(SNX.grandad.root);
  SN.people = { ...SN.people, nana: SNX.nana, grandad: SNX.grandad }; SNX.nb.forEach((p, i) => (SN.people['nb' + i] = p));
  SNX.sprouts = CP.bowlOf('#5f9a3a', 16); SNX.gravy = CP.gravyBoat(); SNX.custard = CP.jug(); SNX.pudding = CP.pudding(); SNX.tin = PR.biscuitTin();
  SNX.card = CP.heldCard('#2E5A9A', 'debit'); SNX.coins = new THREE.Group(); for (let i = 0; i < 4; i++) { const c = cyl(0.012, 0.012, 0.003, mat('#d9a83a', 0.25, { metalness: 0.9 }), 16); c.position.set(i * 0.02, 0, (i % 2) * 0.01); SNX.coins.add(c); }
  for (const k of ['sprouts', 'gravy', 'custard', 'pudding', 'tin', 'card', 'coins']) sc.add(SNX[k]);
  const r0 = SN.reset;
  SN.reset = () => { r0(); for (const k of ['sprouts', 'gravy', 'custard', 'pudding', 'tin', 'card', 'coins']) { if (SNX[k].parent !== sc) sc.add(SNX[k]); SNX[k].visible = false; } SNX.cashSign.visible = false; SNX.tabSign.visible = false; SNX.snow.visible = true; SNX.lights.visible = true; SNX.wreaths.visible = true; for (const P of Object.values(SN.people)) P.root.visible = false; };
}
// ---------- the corner shop (SH): Christmas lights, a female shopkeeper, bare shelves, cranberry jars, mince pies, the tab book, a card machine
export const SHX = {};
{
  const sc = SH.scene;
  SHX.lights = new THREE.Group(); sc.add(SHX.lights);
  { const fc = ['#ffcf6a', '#ff8a6a', '#ffe9a0', '#8ad0ff']; for (let i = 0; i < 34; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), basic(fc[i % 4], 3)); b.position.set(-2.6 + i * 0.16, 2.55 - Math.abs(Math.sin(i * 0.55)) * 0.14, -2.2); SHX.lights.add(b); } }
  // the sweets on the shelves: SH's shelf groups are the scene's children with many sweet bags; collect the bags so we can empty the shelves
  SHX.bags = sc.children.filter(m => m.isGroup && m.children.length > 40);          // the two shelf units
  SHX.keeper = W3.makePerson({ col: '#b8506a', kind: 'cardigan', acc: ['bun', 'glasses'], legCol: '#3a3f55', shoeCol: '#4a3a30', iris: '#6b4a2b', seed: 181, s: 1.14 }); sc.add(SHX.keeper.root);
  { const apron = shadowy(box(0.3, 0.34, 0.02, mat('#e9e2d0', 0.8), 0.01)); apron.position.set(0, 0.2, 0.17); SHX.keeper.hips.add(apron); }
  SHX.mum = CAST.mum(); sc.add(SHX.mum.root);
  SHX.q = [0, 1, 2, 3, 4, 5].map(i => { const P = shopper(160 + i, { hat: i % 2 === 0 }); sc.add(P.root); return P; });
  SH.people = { ...SH.people, keeperF: SHX.keeper, mum: SHX.mum }; SHX.q.forEach((p, i) => (SH.people['sq' + i] = p));
  SH.keeper.root.visible = false;
  SHX.cran = [CP.cranberryJar(), CP.cranberryJar()]; SHX.mince = CP.minceBox(); SHX.cran.forEach(j => sc.add(j)); sc.add(SHX.mince);
  SHX.cm = CP.cardMachine({ stand: true, glowInt: 0.7, amt: '£5.00' }); sc.add(SHX.cm); place(sc, SHX.cm, [1.42, 0.87, -0.15], [0, -Math.PI / 2 + 0.25, 0]);
  SHX.tab = CP.notebook({ col: '#C9473A' }); sc.add(SHX.tab); place(sc, SHX.tab, [1.55, 0.875, 0.35], [0, -Math.PI / 2, 0]);
  SHX.pen = new THREE.Group(); { const b = cyl(0.007, 0.007, 0.14, mat('#1f3f8a', 0.35), 10); b.rotation.z = Math.PI / 2; SHX.pen.add(b); } sc.add(SHX.pen);
  SHX.drawer = new THREE.Group(); SH.till.add(SHX.drawer); SHX.drawer.position.set(0, 0.02, 0.2);
  SHX.drawer.add(at3(shadowy(box(0.34, 0.06, 0.22, mat('#2a2d33', 0.4), 0.01)), 0, 0, 0));
  SHX.coinsIn = []; for (let i = 0; i < 6; i++) { const c = cyl(0.014, 0.014, 0.004, mat(i < 3 ? '#d9a83a' : '#c9ced6', 0.25, { metalness: 0.9 }), 16); c.position.set(-0.12 + i * 0.048, 0.032, 0.05); SHX.drawer.add(c); SHX.coinsIn.push(c); }
  SHX.notesIn = new THREE.Group(); SHX.drawer.add(SHX.notesIn); for (let i = 0; i < 3; i++) { const n = PR.note(i); n.rotation.x = -Math.PI / 2; n.scale.setScalar(0.8); n.position.set(-0.07 + i * 0.07, 0.033, -0.05); SHX.notesIn.add(n); }
  SHX.cashSign = CP.paperSign(['CASH', 'ONLY'], 0.62, 0.48, { underline: true }); SHX.cashSign.position.set(-2.96, 1.4, 0.2); SHX.cashSign.rotation.y = Math.PI / 2; sc.add(SHX.cashSign);
  SHX.held = { note: PR.note(3), coins: new THREE.Group(), card: CP.heldCard('#2E5A9A', 'debit'), mince: CP.minceBox(), phone: PR.screenPhone() };
  for (let i = 0; i < 3; i++) { const c = cyl(0.012, 0.012, 0.003, mat('#d9a83a', 0.25, { metalness: 0.9 }), 16); c.position.set(i * 0.02, 0, 0); SHX.held.coins.add(c); }
  for (const v of Object.values(SHX.held)) sc.add(v);
  SH.setPrice('£5');
  const r0 = SH.reset;
  SH.reset = () => { r0(); SH.keeper.root.visible = false; for (const P of Object.values(SH.people)) P.root.visible = false; SHX.lights.visible = true; SHX.bare(0);
    SHX.cran.forEach(j => (j.visible = false)); SHX.mince.visible = false; SHX.cm.setState('tap', '£5.00'); SHX.cm.visible = true; SHX.tab.visible = false; SHX.pen.visible = false; SHX.cashSign.visible = false; SHX.drawer.visible = false;
    SHX.coinsIn.forEach(c => (c.visible = true)); SHX.notesIn.visible = true; for (const v of Object.values(SHX.held)) { if (v.parent !== sc) sc.add(v); v.visible = false; } SH.bag.visible = false; SH.note.visible = false; };
  // bare(k): k 0 = full shelves .. 1 = nearly bare (most bags hidden)
  SHX.bare = (k) => { const r = mulberry(5); SHX.bags.forEach(g => g.children.forEach((b) => { if (!b.isGroup) return; b.visible = r() > k * 0.94; })); };
}
// ---------- Nana's kitchen (KI): Christmas lunch, the diary, notes on the table
export const KIX = {};
{
  const sc = KI.scene, tb = KI.table;
  KIX.lunch = new THREE.Group(); tb.add(KIX.lunch);
  { const p = CP.roastPlatter(); p.position.set(0, 0.78, 0.05); KIX.lunch.add(p); const s = CP.bowlOf('#5f9a3a', 18); s.position.set(-0.4, 0.78, 0.0); KIX.lunch.add(s); const g = CP.gravyBoat(); g.position.set(0.38, 0.78, -0.05); KIX.lunch.add(g); const c = CP.jug(); c.position.set(0.45, 0.78, 0.25); KIX.lunch.add(c);
    for (const [x, z, r] of [[-0.3, 0.35, 0.4], [0.25, 0.4, -0.3], [-0.1, -0.3, 2.4]]) { const k = CP.cracker(['#C9473A', '#2f6b3e', '#E0A93A'][Math.abs(Math.round(x * 10)) % 3]); k.position.set(x, 0.8, z); k.rotation.y = r; KIX.lunch.add(k); } }
  KIX.crowns = ['#E0A93A', '#C9473A', '#4F86C6', '#4E9A62'].map(c => CP.paperCrown(c));
  KIX.diary = CP.notebook({ col: '#4E9A62' }); sc.add(KIX.diary);
  KIX.notes = new THREE.Group(); for (let i = 0; i < 5; i++) { const n = PR.note(i); n.rotation.set(-Math.PI / 2, 0, (i - 2) * 0.12); n.position.set(i * 0.03, i * 0.0015, 0); KIX.notes.add(n); } sc.add(KIX.notes);
  KIX.tinOpen = PR.biscuitTin(); sc.add(KIX.tinOpen);
  KIX.cheque = CP.chequebook(); sc.add(KIX.cheque);
  KIX.handNote = PR.note(2); sc.add(KIX.handNote);
  KIX.grandad = W3.makePerson({ col: '#6a7a5a', kind: 'cardigan', acc: ['glasses', 'beard'], legCol: '#4a4038', iris: '#5a7a9a', seed: 171, s: 1.18 }); sc.add(KIX.grandad.root);
  KIX.nb = [0, 1, 2].map(i => { const P = shopper(190 + i, { hat: true, scarf: true }); sc.add(P.root); return P; });
  KI.people = { ...KI.people, grandad: KIX.grandad }; KIX.nb.forEach((p, i) => (KI.people['knb' + i] = p));
  const r0 = KI.reset;
  KI.reset = () => { r0(); KIX.lunch.visible = false; KIX.crowns.forEach(c => { if (c.parent) c.parent.remove(c); }); for (const k of ['diary', 'notes', 'tinOpen', 'cheque', 'handNote']) { if (KIX[k].parent !== sc) sc.add(KIX[k]); KIX[k].visible = false; } for (const P of Object.values(KI.people)) P.root.visible = false; };
  KIX.crown = (P, i) => { const c = KIX.crowns[i % 4]; P.headG.add(c); c.position.set(0, 0.2, 0); c.rotation.x = -0.12; c.visible = true; };
}
// ---------- the living room (LV): the tree and presents always up; a laptop with a spinner
export const LVX = {};
{
  LVX.spin = (k) => LV.laptop.screen ? LV.laptop.screen('spin' + Math.floor(k * 24), CP.SCR.spinner(k)) : null;
  const r0 = LV.reset; LV.reset = () => { r0(); LV.tree.visible = true; LV.presents.visible = true; };
}
export { F, label, board, INK, RED, GREEN, AMBER, BLUE, CREAM, CP, PR };
