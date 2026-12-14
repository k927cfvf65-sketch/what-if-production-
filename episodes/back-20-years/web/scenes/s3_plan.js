// THE PLAN: the Future Book at night, the problems, the one date you remember.
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, angTo } from '../common.js';
import { BR, LV, TB, SOFA_SEAT } from './world.js';
import { BED, kidBed } from './s1_open.js';
import { penMesh } from '/engine/web/sets3d.js';
import * as F from './fx2d.js';

// writing hand for the inserts: pen + hand + red sleeve (no head in the way)
const BOOKP = [BED.x, 0.69, -0.93];
const hand = (() => {
  const g = new THREE.Group(), d = new THREE.Vector3(-0.25, 0.75, -0.6).normalize();
  const pen = penMesh(); pen.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); g.add(pen);
  const h = W3.sph(0.05, W3.glossBlack, 24, 18); h.position.copy(d.clone().multiplyScalar(0.1)).add(new THREE.Vector3(-0.04, 0, -0.01)); g.add(h);
  const sd = new THREE.Vector3(-0.3, 0.3, -1).normalize(), sl = W3.shadowy(new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.3, 6, 14), W3.mat('#D8432F', 0.88)));
  sl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), sd); sl.position.copy(h.position).add(sd.clone().multiplyScalar(0.2)); g.add(sl);
  g.visible = false; BR.scene.add(g); return g;
})();
const pen = penMesh(); BR.you.hold(pen, 1); pen.rotation.set(1.9, 0, 0.3); pen.position.set(0, -0.02, 0.03);
const brReset = BR.reset; BR.reset = () => { brReset(); hand.visible = false; pen.visible = false; };

// night in bed with the torch on the book
function bedNight(S, o = {}) {
  BR.mood('night');
  kidBed(1, S.T, { face: o.face || 'neutral', pose: o.pose || 'write', headPitch: o.pitch ?? 0.45, look: o.look || { x: 0, y: 0.6 }, sq: o.sq, headYaw: o.yaw, lids: o.lids });
  BR.book.visible = o.book !== false; BR.book.position.set(...BOOKP); BR.book.rotation.set(0, Math.PI, 0); BR.book.open(o.open ?? 1); BR.book.page(o.page || 'money');
  place(BR.scene, BR.torch, [BED.x + 0.3, 0.705, -0.72]); BR.torch.lookAt(BOOKP[0], BOOKP[1], BOOKP[2]);
  BR.torchLight.intensity = 0.7; BR.torchLight.position.set(BED.x + 0.18, 0.82, -0.8);
  pen.visible = o.pen !== false;
}
// the writing hand on the page (local page coords u, v in 0..1 on the right page)
function handOnPage(t, u, v, wob = 1) {
  const p = BR.book.localToWorld(V([0.105 + (u - 0.5) * 0.2 + Math.sin(t * 31) * 0.004 * wob, 0.02, (v - 0.5) * 0.28 + Math.cos(t * 23) * 0.003 * wob]));
  hand.visible = true; hand.position.set(p.x, p.y + Math.abs(Math.sin(t * 17)) * 0.004 * wob, p.z);
}

shot('p_plan', BR, (S, t) => {
  bedNight(S, { face: t < 0.5 ? 'neutral' : 'determined', pose: t < 0.6 ? 'down' : 'cheer', pitch: 0, look: { x: 0, y: 0 }, book: false, pen: false, sq: KF(t, [[0.5, 1], [0.62, 0.9], [0.8, 1.06], [1.0, 1]]) });
  BR.torch.visible = false; BR.torchLight.intensity = 0;
  return C(S, { p: [-0.58, 1.24, -0.42], p2: [-0.64, 1.22, -0.55], l: [BED.x, 1.1, -1.35], f: 38, f2: 34, dof: [0.01, 0.012] });
}, { trans: FADE(0.4), over: (ctx, S, t) => stamp(ctx, 1450, 300, 'THE PLAN', (t - 0.7) / 0.5, PAL.green, -0.12, 0.9) });
sfx('thump', at('p_plan', null, 0.72), -22, { a: { f0: 150, f1: 70, d: 0.12 } });

shot('p_book', BR, (S, t) => {
  const nm = S.c('name', 2.84), k = 1 - E.io2(clamp((t - nm + 0.35) / 0.4));
  bedNight(S, { face: t < nm ? 'determined' : 'smug', open: k, page: 'money', pose: t < nm - 0.3 ? 'write' : 'table' });
  return CK(S, [[0, { p: [-0.3, 1.28, -0.3], l: [BED.x, 0.82, -1.05], f: 40 }], [nm - 0.2, { p: [-0.42, 1.22, -0.45], l: [BED.x, 0.8, -1.05], f: 38 }], [nm + 0.5, { p: [-0.86, 1.08, -0.62], l: [BED.x, 0.7, -0.93], f: 32 }]], { dof: [0.008, 0.012] });
}, { trans: DISS(0.4), over: (ctx, S, t) => tag(ctx, 380, 240, 'That night', 'time', tagIn(t, 0.3), { rot: -0.05 }) });
for (let i = 0; i < 6; i++) sfx('scribble', at('p_book', null, 0.3 + i * 0.36), -27, { seed: 110 + i });
sfx('thump', at('p_book', 'name', -0.05), -24, { a: { f0: 120, f1: 60, d: 0.14 } });

shot('p_page', BR, (S, t) => {
  bedNight(S, { face: 'tender', page: 'p1', pen: false });
  BR.you.root.visible = false; handOnPage(t, 0.85, 0.85, 0.2);
  const c = BR.book.localToWorld(V([0.1, 0, 0.0]));
  const c2 = C(S, { p: [c.x + 0.02, c.y + 0.46, c.z - 0.16], p2: [c.x + 0.01, c.y + 0.36, c.z - 0.1], l: [c.x, c.y, c.z], f: 34, dof: [0.006, 0.006] });
  c2.exposure = 0.72; return c2;
}, { trans: DISS(0.4), vig: 0.5, grade: 'memory', gamt: 0.25, over: (ctx, S, t) => {
  const n = toScreen(BR.book.localToWorld(V([0.11, 0.02, 0.03])));
  ring(ctx, n.x, n.y, 190, 85, (t - S.w('nana', 0, 4.2)) / 0.5);
  tag(ctx, 360, 240, 'Page 1', 'fact', tagIn(t, 0.4), { rot: -0.05 });
} });

shot('p_money', BR, (S, t) => {
  bedNight(S, { face: 'smug', page: t < 0.35 ? 'p1' : 'money', open: t < 0.35 ? 1 - E.in2(t / 0.35) * 0.9 : 0.1 + 0.9 * E.out2(clamp((t - 0.35) / 0.3)), pen: false });
  BR.you.root.visible = false; handOnPage(t, 0.3, 0.6, 1);
  const c = BR.book.localToWorld(V([0, 0, 0]));
  const c3 = C(S, { p: [c.x + 0.05, c.y + 0.55, c.z - 0.22], p2: [c.x + 0.03, c.y + 0.5, c.z - 0.18], l: [c.x, c.y, c.z + 0.02], f: 38, dof: [0.006, 0.006] }); c3.exposure = 0.72; return c3;
}, { trans: WHIP(1), vig: 0.5, over: (ctx, S, t) => tag(ctx, 1480, 240, 'Money', 'money', tagIn(t, 0.5), { rot: 0.05 }) });
sfx('flap', at('p_money', null, 0.2), -22, { seed: 7 });

shot('p_probs', BR, (S, t) => {
  bedNight(S, { face: t < 0.4 ? 'smug' : 'worried', pose: 'think', pitch: -0.05, look: { x: 0.3, y: -0.2 }, open: 0.0, pen: false });
  return C(S, { p: [-0.45, 1.24, -0.35], p2: [-0.5, 1.23, -0.45], l: [BED.x, 1.12, -1.35], f: 36, dof: [0.01, 0.012] });
}, { trans: WHIP(-1), over: (ctx, S, t) => stamp(ctx, 1430, 320, 'PROBLEMS', (t - 0.45) / 0.45, PAL.red, -0.1, 0.9) });
sfx('thump', at('p_probs', null, 0.47), -22, { a: { f0: 150, f1: 70, d: 0.12 } });

// "Nobody lets a twelve year old buy shares": a hopeful phone call that goes nowhere
shot('p_twelve', LV, (S, t) => {
  const sh = S.c('shares', 1.39);
  const pos = SOFA_SEAT(0);
  LV.you.root.visible = true; LV.you.set({ pos, ry: -Math.PI / 2, seated: true, T: S.T, pose: 'ear', face: t < sh + 0.4 ? 'happy' : 'sad', talk: t > 0.3 && t < sh, headRoll: t > sh + 0.4 ? -0.12 : 0.08 });
  const h = worldOf(LV.you.arms[1].hand); place(LV.scene, LV.phone, [h.x, h.y + 0.02, h.z - 0.02], [0, -Math.PI / 2, -0.25]); LV.phone.open(1);
  LV.phone.screen('call', (x, w, h2) => { x.fillStyle = '#b8d0e8'; x.fillRect(0, 0, w, h2); x.fillStyle = '#26324f'; x.font = '700 22px Inter'; x.textAlign = 'center'; x.fillText('Calling...', w / 2, h2 / 2); });
  return C(S, { p: [-0.55, 1.0, 0.15], p2: [-0.35, 0.98, 0.05], l: [1.0, 0.92, -0.08], f: 34, dof: [0.008, 0.01] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  tag(ctx, 380, 240, 'Age 12', 'time', tagIn(t, 0.2), { rot: -0.05 });
  stamp(ctx, 1420, 320, 'ADULTS ONLY', (t - S.c('shares', 1.39) - 0.3) / 0.45, PAL.red, -0.12, 0.85);
} });
sfx('beep', at('p_twelve', null, 0.25), -28, { a: { f: 440, d: 0.35 } });
sfx('thump', at('p_twelve', 'shares', 0.33), -22, { a: { f0: 150, f1: 70, d: 0.12 } });

shot('p_pocket', TB, (S, t) => {
  const Y = TB.Y;
  TB.notes.visible = true; TB.notes.children.forEach((n, i) => (n.visible = i === 0));
  TB.notes.children[0].position.set(-0.05, Y + 0.001, 0.02);
  const c = TB.coins[2]; c.visible = true; c.setH(0.0035);
  const k = E.out2(clamp((t - 0.3) / 0.6)); c.position.set(lerp(0.3, 0.12, k), Y, lerp(0.15, 0.05, k));
  TB.hand.visible = t < 1.2; TB.hand.position.set(c.position.x + 0.07, Y + 0.05, c.position.z + 0.04);
  return C(S, { p: [0.05, Y + 0.42, 0.3], p2: [0.04, Y + 0.36, 0.25], l: [0.02, Y, 0.02], f: 36, dof: [0.006, 0.008] });
}, { trans: WHIP(-1), vig: 0.45, over: (ctx, S, t) => F.bigNum(ctx, 1450, 330, '$11', (t - 0.7) / 0.4, PAL.green, 120, 0.04) });
sfx('click', at('p_pocket', null, 0.85), -22, { a: { f: 4200, d: 0.03, noise: 0.2 } });

const LOTTO = ['7?', '14?', '22?', '31?', '9?', '40?', '3?', '18?'];
shot('p_lotto', BR, (S, t) => {
  bedNight(S, { face: 'confused', pose: 'think', pitch: -0.15, look: { x: 0.4, y: -0.4 }, page: 'lotto', pen: false, yaw: Math.sin(t * 2.2) * 0.15 });
  return C(S, { p: [-0.45, 1.24, -0.6], p2: [-0.53, 1.22, -0.7], l: [BED.x + 0.05, 1.1, -1.35], f: 36, f2: 32, dof: [0.01, 0.012] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  F.thought(ctx, 1420, 300, LOTTO[Math.floor(t * 3.2) % LOTTO.length], clamp((t - 0.4) / 0.4), { size: 80, r: 140 });
  tag(ctx, 380, 260, '20 years of draws', 'time', tagIn(t, S.c('twenty', 2.03)), { rot: -0.05 });
} });

shot('p_zero', BR, (S, t) => {
  bedNight(S, { face: t < 0.5 ? 'confused' : 'sad', pose: 'down', pitch: 0.1, look: { x: 0, y: 0.2 }, page: 'lotto', pen: false, sq: KF(t, [[0.5, 1], [0.7, 0.93], [1.0, 0.97]]) });
  return C(S, { p: [-0.5, 1.24, -0.35], p2: [-0.55, 1.23, -0.45], l: [BED.x, 1.12, -1.35], f: 34, dof: [0.012, 0.014] });
}, { trans: DISS(0.25), over: (ctx, S, t) => F.bigNum(ctx, 1450, 360, '0', (t - S.w('zero', 0, 0.9)) / 0.4, PAL.red, 220, 0.06) });
sfx('pop', atW('p_zero', 'zero', 0, 0.05), -22, { a: { f0: 600, f1: 220, d: 0.16 } });

shot('p_date', BR, (S, t) => {
  const jc = S.c('jan', 2.47);
  bedNight(S, { face: t < 0.6 ? 'sad' : t < jc ? 'surprised' : 'determined', pose: t < 0.6 ? 'down' : 'point', pitch: -0.05, look: { x: 0, y: 0 }, open: 0, pen: false,
    sq: KF(t, [[0.55, 1], [0.7, 1.1], [0.95, 1]]) });
  return C(S, { p: [-0.45, 1.25, -0.3], p2: [-0.52, 1.23, -0.45], l: [BED.x, 1.12, -1.35], f: 38, f2: 34, dof: [0.01, 0.012] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const jc = S.c('jan', 2.47);
  F.calendar(ctx, 1440, 520, (t - 0.9) / 0.6, 'JANUARY', '2007', 9, (t - jc) / 0.6, { first: 0, days: 31, rot: 0.05 });
} });
sfx('paper', at('p_date', null, 0.95), -22); sfx('scribble', at('p_date', 'jan', 0.05), -22, { a: { d: 0.4 } });
