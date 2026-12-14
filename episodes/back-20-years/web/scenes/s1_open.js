// COLD OPEN (bedroom, 2026 -> 2006) and THE KITCHEN (Nana June).
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, toScreen, worldOf, yawTo, angTo, talking, walk } from '../common.js';
import { BR, KI } from './world.js';
import { carMesh } from '../sets.js';
import * as F from './fx2d.js';
import * as PR from '../props.js';

export const BED = { x: -0.95, z: -1.35 };
export const kidBed = (up, T, o = {}) => { BR.you.root.visible = true; BR.you.set({ pos: [BED.x, 0.19 + 0.13 * (1 - up), BED.z], inBed: true, recline: lerp(1.38, 0, up), T, ...o }); };
const tagIn = (t, t0) => (t - t0) / 0.6;
W3.mat('#e2ab62', 0.9).color.set('#3e2616');          // Nana's toast is burnt

// toy car for "before you can even drive"
const toy = carMesh('#E0A93A'); toy.scale.setScalar(0.065); BR.you.hold(toy, 1); toy.rotation.set(-1.4, 0.2, 0); toy.position.set(0, -0.03, 0.04);
const brReset = BR.reset; BR.reset = () => { brReset(); toy.visible = false; };
// a card that falls out of Nana's sleeve
const dropCard = new THREE.Mesh(new THREE.PlaneGeometry(0.063, 0.088), new THREE.MeshStandardMaterial({ color: '#fbf8f1', roughness: 0.5, side: THREE.DoubleSide,
  map: W3.tex('cardA', 128, 180, (x, w, h) => { x.fillStyle = '#fbf8f1'; x.fillRect(0, 0, w, h); x.fillStyle = '#C9473A'; x.font = '800 44px Montserrat'; x.fillText('A', 12, 46); x.beginPath(); x.moveTo(w / 2, h * 0.72); x.bezierCurveTo(w * 0.1, h * 0.45, w * 0.3, h * 0.25, w / 2, h * 0.42); x.bezierCurveTo(w * 0.7, h * 0.25, w * 0.9, h * 0.45, w / 2, h * 0.72); x.fill(); }) }));
dropCard.castShadow = true; KI.scene.add(dropCard);
const kiReset = KI.reset; KI.reset = () => { kiReset(); dropCard.visible = false; };

// ======================================================================= COLD OPEN
shot('o_sleep', BR, (S, t) => {
  BR.mood('night'); BR.clock.visible = false; BR.clock26.visible = true; BR.modernPhone.visible = true; BR.phoneGlow.visible = true;
  BR.adult.root.visible = true; BR.adult.set({ pos: [BED.x, 0.16, -1.22], inBed: true, recline: 1.38, T: S.T, face: 'asleep', headRoll: 0.25, headPitch: -0.2, pose: 'relax' }); BR.duvet.position.set(0, 0.72, 0.2);
  return C(S, { p: [0.55, 1.75, -0.35], p2: [0.25, 1.62, -0.75], l: [-0.9, 0.72, -1.85], f: 42, f2: 38, dof: [0.006, 0.008] });
}, { vig: 0.5, over: (ctx, S, t) => tag(ctx, 330, 210, 'Dec 2026', 'time', tagIn(t, 0.5), { rot: -0.05 }) });

shot('o_32', BR, (S, t) => {
  BR.mood('night'); BR.clock.visible = false; BR.clock26.visible = true; BR.modernPhone.visible = true; BR.phoneGlow.visible = true;
  BR.adult.root.visible = true; BR.adult.set({ pos: [BED.x, 0.16, -1.22], inBed: true, recline: 1.38, T: S.T, face: 'asleep', headRoll: 0.25, headPitch: -0.2, pose: 'relax' }); BR.duvet.position.set(0, 0.72, 0.2);
  return C(S, { p: [-0.55, 1.75, -1.25], p2: [-0.62, 1.62, -1.4], l: [-0.97, 0.8, -2.0], f: 34, f2: 31, dof: [0.012, 0.012] });
}, { vig: 0.55 });

shot('o_wake', BR, (S, t) => {
  const yc = S.c('year', 1.25), w0 = yc - 0.2;
  BR.mood(t < w0 ? 'night' : 'day');
  const up = KF(t, [[w0 + 0.05, 0, E.outBack], [w0 + 0.4, 1]]);
  const sq = KF(t, [[w0, 1], [w0 + 0.12, 0.86], [w0 + 0.32, 1.12], [w0 + 0.5, 0.97], [w0 + 0.7, 1]]);
  kidBed(clamp(up, 0, 1.08), S.T, { sq, face: t < w0 ? 'asleep' : t < w0 + 1.2 ? 'shocked' : 'confused', headYaw: KF(t, [[w0 + 1.2, 0], [w0 + 1.5, 0.7], [w0 + 2.1, 0.7], [w0 + 2.4, -0.2]]),
    look: t > w0 + 1.3 && t < w0 + 2.1 ? { x: 0.5, y: 0.1 } : { x: 0, y: 0 }, pose: up > 0.6 ? 'shrug' : 'down', mix: 1 });
  BR.duvet.position.z = lerp(0.12, 0.34, clamp(up));
  const p = E.io2(clamp(t / S.dur));
  return C(S, { p: [lerp(1.75, 1.35, p), lerp(1.2, 1.12, p), lerp(1.9, 1.35, p)], l: [-0.55, 0.72, -1.45], f: 40, kick: [w0 + 0.12, 7, 0.4] });
}, { over: (ctx, S, t) => { const w0 = S.c('year', 1.25) - 0.2; F.flash(ctx, 1 - (t - w0) / 0.35); tag(ctx, 1450, 250, 'Dec 2006', 'time', tagIn(t, w0 + 0.5), { rot: 0.04 }); } });
sfx('whoosh', at('o_wake', 'year', -0.45), -16, { a: { d: 0.5, lo: 200, hi: 6000 } });
sfx('thump', at('o_wake', 'year', -0.05), -20);

shot('o_mirror', BR, (S, t) => {
  const pos = [-0.8, 0, 0.62], cam = [-1.95, 1.12, 0.98];
  BR.you.root.visible = true;
  BR.you.set({ pos, ry: angTo(pos, cam), T: S.T, pose: 'cheeks', pose2: 'down', mix: 1 - E.out2(clamp((t - 0.1) / 0.3)), face: t < 0.9 ? 'shocked' : 'surprised', look: { x: 0, y: -0.05 },
    sq: KF(t, [[0.1, 1], [0.2, 0.9], [0.4, 1.06], [0.6, 1]]) });
  return C(S, { p: cam, p2: [-1.93, 1.1, 0.9], l: [-0.8, 1.02, 0.62], f: 40, f2: 36, dof: [0.012, 0.01] });
}, { trans: WHIP(1), vig: 0.2, over: (ctx, S, t) => { F.mirrorFrame(ctx); tag(ctx, 1290, 250, 'Age 12 again', 'time', tagIn(t, S.c('twelve', 0.3)), { rot: 0.05 }); } });

shot('o_stars', BR, (S, t) => {
  BR.ceil.visible = true; BR.stars.visible = true; BR.starM.color.copy(new THREE.Color('#d8ffb0').multiplyScalar(2.3));
  kidBed(0, S.T, { face: t > 2.6 ? 'happy' : 'surprised', look: { x: 0, y: -0.6 }, headPitch: -0.15 });
  return CK(S, [[0, { p: [-0.95, 1.15, -0.95], l: [-0.55, 2.7, -0.2], f: 62 }], [2.1, { p: [-0.92, 1.2, -0.95], l: [-0.85, 2.7, -0.45], f: 60 }], [3.4, { p: [-0.95, 1.95, -0.95], l: [-0.95, 0.8, -1.72], f: 44 }]]);
}, { trans: DISS(0.4), over: (ctx, S, t) => tag(ctx, 1380, 230, 'Stuck there age 9', 'time', tagIn(t, S.c('stuck', 2.2)), { rot: 0.04 }) });

shot('o_knees', BR, (S, t) => {
  const bk = S.c('back', 1.6), pos = [-0.15, 0, -0.55];
  const bend = t < bk ? 0.5 + 0.5 * Math.cos(t * 7.5) : 1;
  BR.you.root.visible = true;
  BR.you.set({ pos, ry: 0.45, T: S.T, sq: t < bk ? lerp(0.84, 1.04, bend) : KF(t, [[bk, 1], [bk + 0.3, 1.08], [bk + 0.8, 1]]), bob: t < bk ? -0.06 * (1 - bend) : 0,
    pose: t < bk ? 'hips' : 'stretch', pose2: 'stretch', mix: 0, lean: t < bk ? 0.06 * (1 - bend) : KF(t, [[bk, 0], [bk + 0.4, -0.22], [bk + 1.2, -0.05]]),
    face: t < bk ? 'happy' : 'laugh', headPitch: t < bk ? 0 : -0.2 });
  return C(S, { p: [1.25, 0.62, 1.55], p2: [1.05, 0.7, 1.3], l: [-0.15, 0.72, -0.55], f: 42 });
}, { trans: WHIP(-1), over: (ctx, S, t) => { tag(ctx, 300, 230, 'Knees: fine', 'time', tagIn(t, 0.3), { rot: -0.05 }); tag(ctx, 1420, 300, 'Back: no click', 'time', tagIn(t, S.c('back', 1.6) + 0.1), { rot: 0.05 }); } });

const polCrash = (c, w, h) => { c.fillStyle = '#f2ece0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#C9473A'; c.lineWidth = 10; c.lineJoin = 'round'; c.beginPath(); c.moveTo(20, 60); c.lineTo(90, 80); c.lineTo(130, 70); c.lineTo(170, 170); c.lineTo(230, 230); c.lineTo(w - 20, h - 30); c.stroke(); c.fillStyle = '#C9473A'; c.font = '800 34px Montserrat'; c.fillText('-57%', 150, 70); };
const polPhone = (c, w, h) => { c.fillStyle = '#26324f'; c.fillRect(0, 0, w, h); c.fillStyle = '#c4c8ce'; rr(c, w / 2 - 55, 30, 110, 200, 18); c.fill(); c.fillStyle = '#0b0b0e'; rr(c, w / 2 - 50, 35, 100, 190, 14); c.fill(); c.fillStyle = '#4F86C6'; c.fillRect(w / 2 - 42, 52, 84, 140); c.fillStyle = '#2a2a2e'; c.beginPath(); c.arc(w / 2, 210, 8, 0, TAU); c.fill(); };
const polNum = (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f3f8a'; c.font = '700 56px Caveat'; c.fillText('$1 = 1,309', 20, 100); c.fillText('9 Jan 07', 30, 180); c.fillStyle = '#C9473A'; c.fillText('15 Sep 08', 30, 250); };
shot('o_head', BR, (S, t) => {
  const pos = [-0.15, 0, -0.55];
  BR.you.root.visible = true;
  BR.you.set({ pos, ry: 0.5, T: S.T, face: t < 2.8 ? 'determined' : t < 5.2 ? 'surprised' : 'smug', look: { x: Math.sin(t * 0.9) * 0.3, y: -0.05 }, headYaw: 0.05 + Math.sin(t * 0.6) * 0.12, pose: 'down' });
  const a = lerp(0.3, 0.75, E.io2(clamp(t / S.dur)));
  return C(S, { p: [pos[0] + Math.sin(a) * 1.0, 1.16, pos[2] + Math.cos(a) * 1.0], l: [pos[0], 1.12, pos[2]], f: 34, f2: 30, dof: [0.012, 0.012], t0: 0, t1: 1, amp: 1.2 });
}, { over: (ctx, S, t) => {
  const c1 = S.c('crash', 3.1), c2 = S.c('invent', 4.2), c3 = S.c('number', 5.5);
  const pp = (t0) => E.outBack(clamp((t - t0) / 0.45));
  if (t > c1) { ctx.save(); ctx.translate(410, 420); ctx.scale(pp(c1), pp(c1)); polaroid(ctx, 0, 0, 300, -0.12, polCrash, 'every crash', 'p1'); ctx.restore(); }
  if (t > c2) { ctx.save(); ctx.translate(1500, 360); ctx.scale(pp(c2), pp(c2)); polaroid(ctx, 0, 0, 290, 0.1, polPhone, 'every invention', 'p2'); ctx.restore(); }
  if (t > c3) { ctx.save(); ctx.translate(1450, 760); ctx.scale(pp(c3) * 0.85, pp(c3) * 0.85); polaroid(ctx, 0, -60, 290, -0.06, polNum, 'every number', 'p3'); ctx.restore(); }
} });
sfx('flap', at('o_head', 'crash'), -22); sfx('flap', at('o_head', 'invent'), -22, { seed: 9 }); sfx('flap', at('o_head', 'number'), -22, { seed: 13 });

shot('o_future', BR, (S, t) => {
  const pos = [-0.15, 0, -0.55], hc = S.c('head', 2.3);
  BR.you.root.visible = true;
  BR.you.set({ pos, ry: 0.35, T: S.T, face: t < hc ? 'smug' : 'happy', pose: 'think', armsAdd: t > hc - 0.1 ? { r: [0, -0.25, -0.25] } : undefined, headRoll: -0.06, look: { x: 0.3, y: -0.1 } });
  return C(S, { p: [0.75, 1.35, 0.55], p2: [0.45, 1.25, 0.2], l: [-0.15, 1.05, -0.55], f: 40, f2: 36, dof: [0.008, 0.01] });
}, { trans: DISS(0.35), over: (ctx, S, t) => { F.thought(ctx, 1560, 280, '2006 → 2026', (t - 0.3) / 0.8, { r: 150, size: 54, tail: [[-150, 120, 20], [-200, 170, 12]] }); } });

shot('o_q', BR, (S, t) => {
  const dc = S.c('drive', 2.0);
  BR.you.root.visible = true; toy.visible = true;
  BR.you.set({ pos: [-0.55, 0.18, -0.55], ry: 0.5, seated: true, T: S.T, pose: 'phone', face: t < dc ? 'smug' : 'confused', look: { x: 0.1, y: 0.35 }, headPitch: 0.22, headRoll: t > dc ? 0.12 : 0 });
  return C(S, { p: [0.7, 1.15, 0.75], p2: [0.5, 1.05, 0.45], l: [-0.5, 0.82, -0.6], f: 38, dof: [0.008, 0.01] });
}, { trans: WHIP(1), over: (ctx, S, t) => { F.bigNum(ctx, 1500, 300, '$1,000,000,000', (t - 0.3) / 0.6, '#B8862A', 70, 0.03); tag(ctx, 1460, 470, 'Before age 17?', 'problem', tagIn(t, S.c('drive', 2.0)), { rot: -0.04 }); } });

shot('o_voice', BR, (S, t) => {
  const sc = S.c('sing', 2.5);
  kidBed(1, S.T, { face: t < 1.0 ? 'neutral' : t < sc + 0.3 ? 'surprised' : 'tender', pose: t > 0.9 ? 'ear' : 'down', pose2: 'down', mix: 1 - E.io2(clamp((t - 0.9) / 0.4)),
    headYaw: KF(t, [[0.8, 0], [1.3, 0.65]]), look: { x: 0.6, y: 0 } });
  return C(S, { p: [0.15, 1.15, -0.25], p2: [-0.05, 1.12, -0.5], l: [-0.95, 1.12, -1.4], f: 38, dof: [0.012, 0.012] });
}, { trans: DISS(0.35), over: (ctx, S, t) => { F.notes(ctx, t, 1900, 560, 4, 3, clamp((t - 0.6) / 0.5), -1); tag(ctx, 1420, 220, 'Wrong words', 'problem', tagIn(t, S.c('sing', 2.5) + 0.2), { rot: 0.05 }); } });

// ======================================================================= NANA + KITCHEN
export const NANA = [0.15, 0.11, -0.66], KSEAT = [0.95, 0.11, 0.35], KSEAT_RY = -Math.PI / 2 - 0.3;
export const nanaSit = (T, o = {}) => { KI.nana.root.visible = true; KI.nana.set({ pos: NANA, seated: true, T, pose: 'write', ...o }); };
shot('o_nana', KI, (S, t) => {
  nanaSit(S.T, { face: 'happy', talk: Math.sin(S.T * 2.2) > -0.3, headRoll: Math.sin(S.T * 3.0) * 0.12, headPitch: 0.1, look: { x: 0.1, y: 0.4 }, armsAdd: { r: [Math.sin(S.T * 9) * 0.05, 0, 0] } });
  KI.paper.draw(3);
  return C(S, { p: [-1.9, 1.55, 1.9], p2: [-1.45, 1.45, 1.35], l: [0.1, 1.0, -0.6], f: 34, f2: 30, dof: [0.006, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => { const p = toScreen([0.15, 1.45, -0.66]); F.notes(ctx, t, p.x + 40, p.y - 40, 5, 7, 1, 1); } });

shot('o_years', BR, (S, t) => {
  const ec = S.c('eleven', 1.3);
  kidBed(1, S.T, { face: t < 0.6 ? 'surprised' : 'sad', look: { x: 0.35, y: 0.05 }, headYaw: 0.35, headPitch: 0.05, lids: t > 0.6 ? 0.3 : undefined });
  return C(S, { p: [-0.2, 1.2, -0.15], p2: [-0.35, 1.18, -0.42], l: [-0.95, 1.15, -1.38], f: 32, f2: 30, dof: [0.014, 0.014] });
}, { trans: FADE(0.5), grade: 'memory', gamt: 0.3, over: (ctx, S, t) => {
  const p = toScreen([-0.95, 1.1, -1.12]); F.tears(ctx, t, p.x, p.y + 10, clamp((t - 2.0) / 0.5));
  tag(ctx, 1450, 250, '11 years', 'time', tagIn(t, S.c('eleven', 1.3)), { rot: 0.04 });
} });

// the run in (style test move): YOU runs in from the left, nearly falls, stops
function kitchenRun(lt, T, o = {}) {
  const looked = clamp((lt - 1.45) / 0.35);
  nanaSit(T, { armsAdd: { r: [lt < 1.5 ? Math.sin(T * 9) * 0.05 : 0, 0, 0] }, headPitch: lerp(0.38, 0.02, E.io2(looked)), headYaw: lerp(0.05, -0.55, E.io2(looked)),
    face: o.nanaFace || (lt < 1.6 ? 'neutral' : lt < 2.1 ? 'surprised' : 'tender'), look: lt < 1.5 ? { x: 0.1, y: 0.7 } : { x: -0.5, y: 0 }, talk: !!o.nanaTalk });
  const run = clamp((lt - 0.1) / 1.05), moving = run > 0 && run < 1;
  const x = lerp(-3.4, -0.78, E.out2(run)), z = lerp(0.6, 0.3, E.out2(run));
  const trip = KF(lt, [[0.55, 0], [0.7, 0.55, E.out2], [1.0, 0.1], [1.2, 0]]);
  KI.you.root.visible = true;
  KI.you.set({ pos: [x, 0, z], ry: moving ? Math.PI / 2 - 0.2 : lerp(Math.PI / 2 - 0.2, 2.2, E.io2(clamp((lt - 1.15) / 0.4))), T, walk: moving ? lt * 15 : undefined,
    lean: moving ? 0.12 + trip : 0, sq: KF(lt, [[1.15, 1], [1.24, 0.88], [1.4, 1.06], [1.6, 1]]), face: lt < 0.6 ? 'happy' : lt < 1.0 ? 'shocked' : 'tender',
    pose: moving ? (trip > 0.2 ? 'cheer' : 'down') : 'down', look: { x: 0.2, y: -0.1 } });
}
shot('k_run', KI, (S, t) => {
  kitchenRun(t, S.T); KI.paper.draw(2);
  const p = E.io2(clamp(t / 1.8));
  return C(S, { p: [lerp(2.35, 2.2, p), lerp(2.05, 1.95, p), lerp(2.75, 2.55, p)], l: [lerp(-0.6, -0.25, p), 0.72, -0.35], f: 42, kick: [0.68, 5, 0.3] });
}, { trans: WHIP(1) });
for (const k of [0.25, 0.45, 0.62, 0.85, 1.02]) sfx('footstep', at('k_run', null, k), -24, { a: { surface: 'tile' } });

shot('k_smell', KI, (S, t) => {
  nanaSit(S.T, { face: 'neutral', look: { x: 0.1, y: 0.7 }, headPitch: 0.35 }); KI.paper.draw(2);
  const lc = S.c('lav', 2.07);
  return CK(S, [[0, { p: [0.35, 1.02, 0.62], l: [-0.07, 0.8, 0.2], f: 30 }], [lc - 0.3, { p: [0.3, 1.04, 0.56], l: [-0.07, 0.8, 0.2], f: 29 }], [lc + 0.5, { p: [-0.65, 1.3, 0.25], l: [0.05, 1.33, -2.18], f: 26 }]], { dof: [0.014, 0.014] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const lc = S.c('lav', 2.07);
  if (t < lc + 0.3) { const p = toScreen([-0.07, 0.83, 0.2]); F.smoke(ctx, S.T, p.x, p.y - 20, clamp(1 - (t - lc) / 0.3)); }
  tag(ctx, 420, 280, 'Burnt toast', 'problem', tagIn(t, 0.4), { rot: -0.05 }); tag(ctx, 1420, 250, 'Lavender', 'fact', tagIn(t, lc + 0.2), { rot: 0.05 });
} });

const insertHand = (() => {
  const g = new THREE.Group(), d = new THREE.Vector3(0.3, 0.75, -0.6).normalize();
  const pen = new THREE.Group(); const b = W3.cyl(0.0065, 0.0065, 0.14, W3.mat('#1f3f8a', 0.35), 10); b.position.y = 0.075; pen.add(b);
  const nib = W3.shadowy(new THREE.Mesh(new THREE.ConeGeometry(0.0065, 0.012, 10), W3.mat('#c9c4b8', 0.3, { metalness: 0.6 }))); nib.rotation.x = Math.PI; nib.position.y = 0.004; pen.add(nib);
  pen.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); g.add(pen);
  const hand = W3.sph(0.055, W3.glossBlack, 24, 18); hand.position.copy(d.clone().multiplyScalar(0.105)).add(new THREE.Vector3(0.05, 0.0, -0.01)); g.add(hand);
  const sleeve = W3.shadowy(new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.32, 6, 14), W3.mat('#8FB39A', 0.88)));
  const sd = new THREE.Vector3(0.35, 0.25, -1).normalize(); sleeve.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), sd);
  sleeve.position.copy(hand.position).add(sd.clone().multiplyScalar(0.22)); g.add(sleeve);
  g.visible = false; KI.scene.add(g); return g;
})();
const kr2 = KI.reset; KI.reset = () => { kr2(); insertHand.visible = false; };
// overhead insert: the crossword filled in, in pen (lt: local time of writing, n0: letters already written)
export function crosswordInsert(S, t, t0 = 0.1, rate = 0.22, n0 = 0) {
  nanaSit(S.T, { face: 'neutral', look: { x: 0.1, y: 0.7 }, headPitch: 0.38 }); KI.nana.arms[1].sh.visible = false;
  const n = Math.min(5, n0 + Math.max(0, Math.floor((t - t0) / rate) + 1));
  KI.paper.draw(n);
  const i = clamp(n0 + (t - t0) / rate, 0, 4.99), ci = Math.floor(i), f = i - ci;
  const u = (430 + Math.min(4, ci + f * (ci < 4 ? 1 : 0)) * 72 + 36) / 1024, v = (100 + 2 * 72 + 50) / 720;
  const tipLocal = new THREE.Vector3((u - 0.5) * 0.5 + Math.sin(t * 40) * 0.006, (0.5 - v) * 0.35 + Math.cos(t * 33) * 0.004, 0.0);
  const tip = KI.paper.mesh.localToWorld(tipLocal);
  insertHand.visible = true; insertHand.position.set(tip.x, tip.y + 0.002 + Math.abs(Math.sin(t * 20)) * 0.004, tip.z);
  const pc = KI.paper.mesh.localToWorld(new THREE.Vector3(0.06, 0.0, 0));
  return { pc };
}
shot('k_pen', KI, (S, t) => {
  const { pc } = crosswordInsert(S, t, 0.2, 0.55);
  const c = C(S, { p: [pc.x - 0.04, pc.y + 0.62, pc.z + 0.32], p2: [pc.x - 0.02, pc.y + 0.5, pc.z + 0.24], l: [pc.x, pc.y, pc.z - 0.01], f: 30, dof: [0.008, 0.006] });
  c.exposure = 0.8; return c;
}, { trans: DISS(0.3), vig: 0.4, over: (ctx, S, t) => { tag(ctx, 260, 210, 'In pen', 'fact', tagIn(t, S.c('pen', 1.85)), { rot: -0.04 }); tag(ctx, 1500, 260, 'Always', 'time', tagIn(t, S.c('always', 3.0) + 0.2), { rot: 0.05 }); } });
for (let k = 0; k < 5; k++) sfx('scribble', at('k_pen', null, 0.2 + k * 0.55), -26, { seed: 30 + k });

const hugPos = [-0.38, 0, -0.42];
const hugPose = (S, t, o = {}) => {
  nanaSit(S.T, { pose: 'hug', face: o.nanaFace || 'tender', headYaw: -0.6, headPitch: -0.05, look: { x: -0.5, y: -0.1 }, talk: !!o.nanaTalk });
  KI.you.root.visible = true;
  KI.you.set({ pos: hugPos, ry: angTo(hugPos, NANA) - 0.1, T: S.T, pose: 'hug', face: o.youFace || 'tender', lids: o.lids, sq: 1 + Math.sin(S.T * 1.4) * 0.01, headRoll: 0.18, headPitch: 0.1 });
  KI.paper.draw(5);
};
shot('k_hug', KI, (S, t) => {
  hugPose(S, t, { lids: 1 });
  return C(S, { p: [0.15, 1.35, 1.15], p2: [0.05, 1.3, 0.9], l: [-0.15, 1.05, -0.55], f: 36, f2: 33, dof: [0.008, 0.01] });
}, { trans: DISS(0.4), grade: 'payoff', gamt: 0.3 });

shot('k_chicken', KI, (S, t) => {
  const cr = S.c('cry', 2.9);
  hugPose(S, t, { nanaFace: t < S.c('say_nana', 1.38) ? 'laugh' : 'happy', nanaTalk: talking(S, 'nana'), youFace: t > cr ? 'sad' : 'tender' });
  return C(S, { p: [0.45, 1.32, 0.75], p2: [0.38, 1.3, 0.6], l: [-0.12, 1.12, -0.55], f: 34, f2: 31, dof: [0.01, 0.012] });
}, { over: (ctx, S, t) => { const p = toScreen([hugPos[0], 1.08, hugPos[2]]); F.tears(ctx, t, p.x, p.y + 30, clamp((t - S.c('cry', 2.9)) / 0.4)); } });

shot('k_cards', KI, (S, t) => {
  const ch = S.c('cheat', 2.0), bd = S.c('badly', 2.9);
  KI.fanN.visible = true; KI.fanY.visible = true; KI.tableCards.visible = true; KI.paper.mesh.visible = false; KI.pen.visible = false;
  nanaSit(S.T, { pose: { l: [0.18, -0.85, -1.2], r: t > ch ? [0.35, -0.6, -1.5] : [0.18, -0.75, -1.05] }, face: t < ch ? 'smug' : t < bd + 0.4 ? 'smug' : 'surprised', headYaw: t > bd + 0.3 ? -0.3 : 0.25, look: { x: t > ch && t < bd ? 0.5 : -0.3, y: 0 } });
  KI.you.root.visible = true; KI.you.set({ pos: KSEAT, ry: KSEAT_RY, seated: true, T: S.T, pose: 'hold', face: t < bd + 0.2 ? 'neutral' : 'smug', headYaw: 0.1, look: { x: 0.2, y: 0 } });
  if (t > bd) { dropCard.visible = true; const k = clamp((t - bd) / 0.5); const a = worldOf(KI.nana.arms[1].hand); dropCard.position.set(a.x + k * 0.05, lerp(a.y, 0.784, E.in2(k)), a.z + k * 0.12); dropCard.rotation.set(-Math.PI / 2 * E.in2(k) + (1 - k) * 0.6, k * 2.0, 0.4 * (1 - k)); }
  return C(S, { p: [0.75, 1.45, 1.85], p2: [0.6, 1.4, 1.6], l: [0.4, 0.92, -0.25], f: 36, dof: [0.006, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => { tag(ctx, 560, 250, 'Cheat!', 'problem', tagIn(t, S.c('badly', 2.9) + 0.25), { rot: 0.05 }); } });
sfx('flap', at('k_cards', 'badly', 0.45), -20, { seed: 4 });

// Mum rushes in late and drops the magazine
const mumIn = (S, t) => {
  const mg = S.c('mag', 2.67), lt = S.c('late', 1.55);
  const w = walk(t, 0.0, mg - 0.35, [-3.3, 0, 1.0], [-0.42, 0, 0.42], 16);
  KI.mum.root.visible = true;
  KI.mum.set({ pos: w.pos, ry: w.moving ? w.ry : lerp(w.ry, angTo(w.pos, [0.15, 0, 0]), clamp((t - mg + 0.35) / 0.3)), walk: w.walk, lean: w.moving ? 0.15 : KF(t, [[mg - 0.1, 0], [mg, 0.25], [mg + 0.4, 0.05]]), T: S.T,
    pose: t < mg - 0.3 ? 'down' : t < mg + 0.4 ? 'reach' : 'hips', face: t < lt + 0.5 ? 'worried' : 'talk', talk: false });
  KI.mag.visible = t > mg - 0.6;
  if (t < mg) { const hp = worldOf(KI.mum.arms[1].hand); KI.mag.position.set(hp.x, hp.y - 0.02, hp.z); KI.mag.rotation.set(-1.2, 0.5, 0); }
  else { KI.mag.position.set(0.27, 0.786 + Math.max(0, 0.03 - (t - mg) * 0.3), 0.32); KI.mag.rotation.set(0, 0.4, 0); }
};
shot('k_mum', KI, (S, t) => {
  mumIn(S, t); KI.paper.draw(5);
  const mg = S.c('mag', 2.67);
  nanaSit(S.T, { face: t < mg ? 'surprised' : 'happy', headYaw: -0.7, look: { x: -0.6, y: 0 } });
  KI.you.root.visible = true; KI.you.set({ pos: KSEAT, ry: KSEAT_RY, seated: true, T: S.T, pose: 'table', face: t < mg ? 'surprised' : 'shocked', headYaw: -0.25, look: { x: 0.3, y: 0 }, sq: KF(t, [[mg, 1], [mg + 0.1, 0.9], [mg + 0.3, 1]]) });
  return C(S, { p: [1.9, 1.55, 2.2], p2: [1.7, 1.5, 1.9], l: [-0.6, 0.95, 0.0], f: 42, kick: [mg, 5, 0.3] });
}, { trans: WHIP(-1), over: (ctx, S, t) => { tag(ctx, 360, 240, 'Late as always', 'time', tagIn(t, S.c('late', 1.55)), { rot: -0.05 }); } });
for (const k of [0.3, 0.6, 0.9, 1.2, 1.5, 1.8]) sfx('footstep', at('k_mum', null, k), -25, { a: { surface: 'tile' }, seed: 50 + k * 10 });
sfx('thump', at('k_mum', 'mag'), -17, { a: { f0: 140, f1: 70, d: 0.18 } }); sfx('paper', at('k_mum', 'mag', 0.02), -20);

shot('k_cover', KI, (S, t) => {
  KI.mag.visible = true; KI.mag.position.set(0.27, 0.786, 0.32); KI.mag.rotation.set(0, 0.4, 0);
  nanaSit(S.T, { face: 'happy' }); KI.paper.draw(5);
  const m = [0.27, 0.786, 0.32];
  const c = C(S, { p: [m[0] + 0.12, m[1] + 0.55, m[2] + 0.26], p2: [m[0] + 0.05, m[1] + 0.42, m[2] + 0.17], l: m, f: 34, dof: [0.006, 0.006] });
  c.exposure = 0.9; return c;
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const pc = S.c('person', 2.26), yc = S.c('you', 4.09);
  const txt = toScreen(KI.mag.localToWorld(V([0, 0.007, 0.115]))); ring(ctx, txt.x, txt.y, 220, 60, (t - pc) / 0.5);
  const mir = toScreen(KI.mag.localToWorld(V([0, 0.007, 0.005]))); tag(ctx, mir.x + 380, mir.y - 220, 'You', 'fact', tagIn(t, yc), { rot: 0.05, size: 40, to: { x: mir.x + 120, y: mir.y - 60 } });
} });

shot('k_real', KI, (S, t) => {
  KI.mag.visible = true; KI.mag.position.set(0.27, 0.786, 0.32); KI.mag.rotation.set(0, 0.4, 0);
  nanaSit(S.T, { face: 'happy', headPitch: 0.3, look: { x: 0, y: 0.6 } }); KI.paper.draw(5);
  KI.you.root.visible = true; KI.you.set({ pos: KSEAT, ry: KSEAT_RY, seated: true, T: S.T, pose: 'table', face: 'happy', headPitch: 0.25, look: { x: 0, y: 0.5 } });
  KI.mum.root.visible = true; KI.mum.set({ pos: [-0.42, 0, 0.42], ry: angTo([-0.42, 0, 0.42], [0.15, 0, 0]), T: S.T, pose: 'hips', face: 'smug', headPitch: 0.2, look: { x: 0, y: 0.5 } });
  const a = lerp(-0.4, 0.25, E.io2(clamp(t / S.dur)));
  return C(S, { p: [0.15 + Math.sin(a) * 2.3, 1.7, Math.cos(a) * 2.3], l: [0.0, 0.95, -0.05], f: 40, dof: [0.01, 0.014] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  tag(ctx, 280, 330, 'Everyone online', 'time', tagIn(t, S.c('why', 5.1)), { rot: -0.05 });
  tag(ctx, 300, 470, 'Videos', 'fact', tagIn(t, S.c('yt', 7.2)), { rot: 0.03 }); tag(ctx, 320, 600, 'Blogs', 'fact', tagIn(t, S.c('blogs', 8.05)), { rot: -0.03 }); tag(ctx, 600, 560, 'Profiles', 'fact', tagIn(t, S.c('blogs', 8.05) + 0.5), { rot: 0.04 });
} });

shot('k_face', KI, (S, t) => {
  const br = S.c('braces', 1.9), hr = S.c('hair', 3.08);
  KI.mag.visible = true; KI.mag.position.set(0.27, 0.786, 0.32); KI.mag.rotation.set(0, 0.4, 0);
  const pos = [0.3, 0, 1.0];
  KI.you.root.visible = true;
  KI.you.set({ pos, ry: Math.PI, T: S.T, pose: 'relax', lean: 0, headPitch: -0.05, face: t < br ? 'neutral' : t < hr ? 'happy' : 'confused', braces: t >= br && t < hr + 0.2, look: { x: 0, y: 0.1 },
    headYaw: t > hr ? Math.sin((t - hr) * 6) * 0.12 * clamp(1 - (t - hr) / 1.5) : 0 });
  return C(S, { p: [0.3, 1.04, -0.2], p2: [0.3, 1.04, -0.1], l: [0.3, 1.0, 1.0], f: 36, f2: 32, dof: [0.01, 0.008] });
}, { trans: DISS(0.3), vig: 0.2, over: (ctx, S, t) => {
  F.mirrorFrame(ctx);
  tag(ctx, 1380, 640, 'Braces', 'problem', tagIn(t, S.c('braces', 1.9) + 0.1), { rot: 0.05 });
  tag(ctx, 1340, 230, 'Haircut by Mum', 'problem', tagIn(t, S.c('hair', 3.08) + 0.1), { rot: -0.04 });
} });
