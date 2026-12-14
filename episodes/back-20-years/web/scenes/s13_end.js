// THE END (2015 to Dec 2026): caught up with yourself, Theo, the tin, the green tick, the question.
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, angTo, yawTo, talking, walk } from '../common.js';
import { BR, KI, TP, TB } from './world.js';
import { BED, NANA, KSEAT, KSEAT_RY, nanaSit } from './s1_open.js';
import * as F from './fx2d.js';
import * as PR from '../props.js';

const THEO = [-0.65, 0.11, 0.35], MUMSTAND = [0.85, 0, -1.1];
const night = () => { KI.mood('night'); KI.fairy.visible = true; };
const adultSeat = (S, o = {}) => { KI.adult.root.visible = true; KI.adult.set({ pos: KSEAT, ry: KSEAT_RY, seated: true, T: S.T, pose: o.pose || 'table', face: o.face || 'happy', headYaw: o.yaw || 0, look: o.look || { x: 0, y: 0 }, talk: !!o.talk, headPitch: o.pitch || 0 }); };
const theoSeat = (S, o = {}) => { KI.theoA.root.visible = true; KI.theoA.set({ pos: THEO, ry: Math.PI / 2 - 0.2, seated: true, T: S.T, pose: o.pose || 'table', face: o.face || 'happy', headYaw: o.yaw || 0, look: o.look || { x: 0, y: 0 }, talk: !!o.talk }); };
const mumStand = (S, o = {}) => { KI.mum.root.visible = true; KI.mum.set({ pos: MUMSTAND, ry: angTo(MUMSTAND, [0.15, 0, 0]), T: S.T, pose: o.pose || 'relax', face: o.face || 'happy', headYaw: o.yaw || 0 }); };
const cardsOn = () => { KI.fanN.visible = true; KI.tableCards.visible = true; KI.paper.mesh.visible = false; KI.pen.visible = false; };

// money left in the tin, seen when it opens
const tinNotes = new THREE.Group(); for (let i = 0; i < 3; i++) { const n = PR.note(i); n.rotation.set(-Math.PI / 2, 0, i * 0.7); n.scale.setScalar(0.6); n.position.set(0, 0.03 + i * 0.004, 0); tinNotes.add(n); } KI.tin.add(tinNotes);
const kr = KI.reset; KI.reset = () => { kr(); tinNotes.visible = false; };

// ---------------------------------------------------------------- the years roll on
shot('e_years', KI, (S, t) => {
  const ph = Math.floor(t / (S.dur / 3));
  KI.mood(['day', 'eve', 'night'][Math.min(2, ph)]); KI.paper.draw(ph * 2);
  nanaSit(S.T, { face: 'happy', look: { x: 0.1, y: 0.7 }, headPitch: 0.35 });
  return C(S, { p: [1.3, 1.45, 1.6], p2: [1.2, 1.42, 1.45], l: [0.15, 1.05, -0.6], f: 36, dof: [0.006, 0.008] });
}, { trans: FADE(0.4), over: (ctx, S, t) => tag(ctx, 380, 240, '2015 → 2026', 'time', tagIn(t, 0.2), { rot: -0.05 }) });
sfx('whoosh', at('e_years', null, 0.1), -24, { a: { d: 1.2, lo: 200, hi: 2500, peak: 0.5 } });

// ---------------------------------------------------------------- 32 again
shot('e_32', BR, (S, t) => {
  const cc = S.c('caught', 3.36);
  BR.mood('night'); BR.clock.visible = false; BR.clock26.visible = true; BR.modernPhone.visible = true; BR.phoneGlow.visible = true;
  BR.adult.root.visible = true; BR.adult.set({ pos: [BED.x, 0.16, -1.22], inBed: true, recline: 1.38, T: S.T, face: t < cc ? 'asleep' : 'tender', headRoll: 0.25, headPitch: -0.2, pose: 'relax', lids: t < cc ? undefined : 0.35 }); BR.duvet.position.set(0, 0.72, 0.2);
  return C(S, { p: [0.55, 1.75, -0.35], p2: [0.2, 1.6, -0.8], l: [-0.9, 0.72, -1.85], f: 42, f2: 36, dof: [0.006, 0.008] });
}, { trans: FADE(0.6), vig: 0.5, over: (ctx, S, t) => {
  tag(ctx, 330, 210, 'Dec 2026', 'time', tagIn(t, 0.4), { rot: -0.05 });
  tag(ctx, 1460, 250, 'Age 32. Again.', 'time', tagIn(t, S.c('again', 1.62) + 0.1), { rot: 0.05 });
  tag(ctx, 1440, 390, 'Caught up', 'fact', tagIn(t, S.c('caught', 3.36) + 0.2), { rot: -0.04 });
} });

shot('e_not', TP, (S, t) => {
  const lc = S.c('landfill', 1.59);
  TP.tick(S.T); TP.car.visible = false;
  const p = [0.15, 0, 0.8];
  TP.you.root.visible = true; TP.you.set({ pos: p, ry: t < lc ? 0.15 : 0.35, T: S.T, pose: 'down', face: t < lc ? 'neutral' : 'smug', headYaw: t > lc ? KF(t, [[lc, 0], [lc + 0.5, -0.9], [lc + 1.6, -0.9], [lc + 2.1, 0]]) : 0 });
  return C(S, { p: [0.35, 1.75, 3.2], p2: [0.3, 1.72, 3.0], l: [0.1, 1.5, 0.6], f: 36, dof: [0.006, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  tag(ctx, 380, 240, 'Not a billionaire', 'money', tagIn(t, 0.3), { rot: -0.05 });
  tag(ctx, 1460, 250, 'Still under there', 'problem', tagIn(t, S.c('landfill', 1.59) + 0.3), { rot: 0.05 });
} });

// ---------------------------------------------------------------- the people
shot('e_theo', KI, (S, t) => {
  const sc = S.c('still', 1.72), bc = S.c('book', 3.12);
  night(); cardsOn();
  nanaSit(S.T, { pose: { l: [0.18, -0.85, -1.2], r: [0.18, -0.75, -1.05] }, face: 'happy', headYaw: -0.3, look: { x: -0.3, y: 0 } });
  adultSeat(S, { face: t < bc ? 'happy' : 'laugh', yaw: 0.1 });
  theoSeat(S, { pose: t < bc ? 'table' : 'cross', face: t < bc ? 'laugh' : 'smug', yaw: t < bc ? 0.2 : 0.45, look: { x: 0.3, y: 0 } });
  return C(S, { p: [0.62, 1.6, 1.65], p2: [0.55, 1.57, 1.5], l: [-0.5, 1.12, 0.05], f: 36, dof: [0.006, 0.008] });
}, { trans: DISS(0.5), grade: 'payoff', gamt: 0.3, over: (ctx, S, t) => {
  tag(ctx, 1130, 470, 'Theo', 'fact', tagIn(t, 0.3), { rot: -0.05 });
  tag(ctx, 1150, 580, 'Still best friends', 'fact', tagIn(t, S.c('still', 1.72) + 0.1), { rot: 0.04 });
  tag(ctx, 1170, 690, 'Still not over the book', 'problem', tagIn(t, S.c('book', 3.12) + 0.2), { rot: -0.03 });
} });

shot('e_tin', KI, (S, t) => {
  night();
  const tp = [0.42, 0.78, -0.3];
  place(KI.scene, KI.tin, tp, [0, 0.3, 0]); tinNotes.visible = true;
  const open = E.io2(clamp((t - 0.7) / 0.5));
  KI.tin.lid.position.set(0.0, 0.09 + open * 0.07, -open * 0.13); KI.tin.lid.rotation.set(-open * 1.0, 0, 0);
  const nt = talking(S, 'nana');
  nanaSit(S.T, { pose: 'reach', face: nt ? 'talk' : 'tender', talk: nt, headPitch: t < 1.6 ? 0.35 : 0.05, headYaw: t < 1.6 ? 0.3 : 0.55, look: { x: 0.4, y: t < 1.6 ? 0.5 : 0 } });
  return C(S, { p: [0.95, 1.3, 0.55], p2: [0.88, 1.28, 0.45], l: [0.28, 1.0, -0.5], f: 36, dof: [0.006, 0.008] });
}, { trans: WHIP(1), grade: 'payoff', gamt: 0.3, over: (ctx, S, t) => tag(ctx, 1460, 250, 'Chicken fund', 'money', tagIn(t, 0.9), { rot: 0.05 }) });
sfx('click', at('e_tin', null, 0.72), -20, { a: { f: 1600, d: 0.05, noise: 0.7 } });

shot('e_ninety', KI, (S, t) => {
  const cc = S.c('cards', 1.55), sg = S.c('sings', 3.14);
  night(); cardsOn();
  const cheat = t > cc && t < sg;
  nanaSit(S.T, { pose: { l: [0.18, -0.85, -1.2], r: cheat ? [0.35, -0.6, -1.5] : [0.18, -0.75, -1.05] }, face: t < cc ? 'happy' : t < sg ? 'smug' : 'laugh', talk: t > sg, headRoll: t > sg ? Math.sin(S.T * 3) * 0.1 : 0, headYaw: cheat ? -0.25 : 0, look: { x: cheat ? -0.5 : 0, y: 0 } });
  return C(S, { p: [0.55, 1.38, 1.15], p2: [0.5, 1.36, 1.0], l: [0.15, 1.05, -0.66], f: 34, dof: [0.008, 0.01] });
}, { trans: WHIP(-1), grade: 'payoff', gamt: 0.3, over: (ctx, S, t) => {
  tag(ctx, 380, 240, 'Age 90', 'time', tagIn(t, 0.3), { rot: -0.05 });
  tag(ctx, 1460, 250, 'Cheat!', 'problem', tagIn(t, S.c('cards', 1.55) + 0.2), { rot: 0.05 });
  tag(ctx, 1440, 390, 'Wrong words', 'problem', tagIn(t, S.c('sings', 3.14) + 0.2), { rot: -0.04 });
  const p = toScreen([0.15, 1.45, -0.66]); F.notes(ctx, t, p.x + 220, p.y + 60, 5, 9, clamp((t - S.c('sings', 3.14)) / 0.4), 1);
} });
sfx('flap', at('e_ninety', 'cards', 0.25), -22, { seed: 91 });

// ---------------------------------------------------------------- the tick
const TICK = [[110, 520], [200, 620], [420, 380]], TN = 16;
{
  const L1 = Math.hypot(90, 100), L2 = Math.hypot(220, 240), L = L1 + L2;
  for (let k = 0; k <= TN; k++) PR.PAGES['tick' + k] = { l: PR.PAGES.p1.l, r: (x, w, h) => {
    PR.PAGES.p1.r(x, w, h); const d = k / TN * L; if (d <= 0) return;
    x.strokeStyle = '#3f9a4e'; x.lineWidth = 26; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(...TICK[0]);
    if (d <= L1) { const f = d / L1; x.lineTo(lerp(TICK[0][0], TICK[1][0], f), lerp(TICK[0][1], TICK[1][1], f)); }
    else { const f = (d - L1) / L2; x.lineTo(...TICK[1]); x.lineTo(lerp(TICK[1][0], TICK[2][0], f), lerp(TICK[1][1], TICK[2][1], f)); }
    x.stroke();
  } };
}
const pageLocal = (px, py) => [0.105 + (px / 512 - 0.5) * 0.204, 0.017, (py / 720 - 0.5) * 0.282];
function tickTip(k) {
  const L1 = Math.hypot(90, 100), L2 = Math.hypot(220, 240), d = k * (L1 + L2);
  if (d <= L1) { const f = d / L1; return [lerp(TICK[0][0], TICK[1][0], f), lerp(TICK[0][1], TICK[1][1], f)]; }
  const f = (d - L1) / L2; return [lerp(TICK[1][0], TICK[2][0], f), lerp(TICK[1][1], TICK[2][1], f)];
}
shot('e_page', TB, (S, t) => {
  const tc = S.c('tick', 2.93), Y = TB.Y;
  TB.book.visible = true; TB.book.open(E.io2(clamp((t - 0.3) / 0.8)));
  const k = clamp((t - tc) / 0.7), kk = Math.round(k * TN);
  TB.book.page(t < tc ? 'p1' : 'tick' + kk);
  if (t > tc - 0.6 && t < tc + 1.3) {
    const tip = tickTip(k), lp = pageLocal(tip[0], tip[1]), w = TB.book.localToWorld(V(lp));
    const lift = clamp((tc - t) / 0.6) * 0.05 + clamp((t - tc - 0.75) / 0.5) * 0.08;
    TB.feltTip.visible = true; TB.feltTip.position.set(w.x, w.y + 0.012 + lift, w.z); TB.feltTip.rotation.set(0.3, 0, -0.8);
    TB.hand.visible = true; TB.hand.scale.setScalar(0.65); TB.hand.position.set(w.x + 0.095, w.y + 0.1 + lift, w.z + 0.04);
  }
  return C(S, { p: [0.13, Y + 0.6, 0.45], p2: [0.11, Y + 0.4, 0.25], l: [0.1, Y, 0.0], f: 36, dof: [0.006, 0.008] });
}, { trans: FADE(0.4), vig: 0.5, grade: 'payoff', gamt: 0.25, over: (ctx, S, t) => tag(ctx, 380, 250, 'One last time', 'time', tagIn(t, 0.4), { rot: -0.05 }) });
sfx('flap', at('e_page', null, 0.35), -24, { seed: 93 });
sfx('scribble', at('e_page', 'tick', 0.0), -22, { a: { d: 0.7 }, seed: 94 });
sfx('pop', at('e_page', 'tick', 0.75), -24, { a: { f0: 600, f1: 1200, d: 0.08 } });

shot('e_used', KI, (S, t) => {
  const rc = S.c('rich', 2.7);
  night(); cardsOn(); KI.fanN.visible = false;
  nanaSit(S.T, { pose: 'table', face: 'happy', headYaw: 0.4, look: { x: 0.4, y: 0 } });
  adultSeat(S, { pose: 'think', face: t < rc + 0.4 ? 'neutral' : 'tender', yaw: 0.5, look: { x: 0.3, y: 0.3 }, pitch: -0.05 });
  return C(S, { p: [-0.5, 1.45, 1.3], p2: [-0.4, 1.43, 1.2], l: [0.85, 1.15, 0.3], f: 40, dof: [0.006, 0.008] });
}, { trans: DISS(0.4), grade: 'payoff', gamt: 0.25, over: (ctx, S, t) => {
  const rc = S.c('rich', 2.7);
  F.thought(ctx, 1460, 280, '$$$', clamp((t - 0.6) / 0.4) * (1 - clamp((t - rc - 1.0) / 0.4)), { size: 70, r: 130 });
  F.cross(ctx, 1460, 280, 110, (t - rc - 0.2) / 0.4);
  tag(ctx, 380, 240, '20 years of the future', 'time', tagIn(t, 0.3), { rot: -0.05 });
} });
sfx('pop', at('e_used', null, 0.6), -24, { a: { f0: 500, f1: 900, d: 0.08 } });

shot('e_time', KI, (S, t) => {
  night(); cardsOn();
  nanaSit(S.T, { pose: { l: [0.18, -0.85, -1.2], r: [0.18, -0.75, -1.05] }, face: 'laugh', headRoll: Math.sin(S.T * 3) * 0.06 });
  adultSeat(S, { face: 'laugh', yaw: 0.1 }); theoSeat(S, { face: 'laugh', yaw: 0.15 }); mumStand(S, { face: 'happy' });
  return C(S, { p: [1.05, 2.1, 2.95], p2: [0.95, 2.02, 2.75], l: [0.05, 0.95, -0.3], f: 32, dof: [0.006, 0.008] });
}, { trans: DISS(0.5), grade: 'payoff', gamt: 0.45, over: (ctx, S, t) => tag(ctx, 1460, 250, 'More time', 'fact', tagIn(t, S.c('with', 2.45) + 0.2), { rot: 0.05 }) });

shot('e_buy', KI, (S, t) => {
  night(); cardsOn();
  nanaSit(S.T, { pose: { l: [0.18, -0.85, -1.2], r: [0.18, -0.75, -1.05] }, face: 'happy', headRoll: Math.sin(S.T * 3) * 0.06 });
  adultSeat(S, { face: 'happy', yaw: 0.1 }); theoSeat(S, { face: 'happy', yaw: 0.15, talk: true }); mumStand(S, { face: 'tender' });
  return C(S, { p: [0.95, 2.02, 2.75], p2: [1.35, 2.5, 3.7], l: [0.05, 0.95, -0.3], f: 32, f2: 28, dof: [0.004, 0.006] });
}, { grade: 'payoff', gamt: 0.5, over: (ctx, S, t) => tag(ctx, 380, 240, 'Not for sale', 'money', tagIn(t, S.c('money', 1.16) + 0.1), { rot: -0.05 }) });

// ---------------------------------------------------------------- end card
function questionCard(ctx, x, y, p) {
  if (p <= 0) return;
  const sc = E.outBack(clamp(p / 0.5)), w = 760, h = 300;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.03); ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(30,15,5,0.45)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12; ctx.fillStyle = '#fbf6ea'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(79,134,198,0.25)'; ctx.lineWidth = 2; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-w / 2 + 20, -h / 2 + i * 50); ctx.lineTo(w / 2 - 20, -h / 2 + i * 50); ctx.stroke(); }
  ctx.fillStyle = '#2a1d14'; ctx.textAlign = 'center'; ctx.font = '800 50px Montserrat'; ctx.fillText("What's the first thing", 0, -22); ctx.fillText("you'd change?", 0, 46);
  ctx.fillStyle = '#C9473A'; ctx.fillRect(-170, 78, 340, 6);
  ctx.restore();
}
function commentBubble(ctx, x, y, p) {
  if (p <= 0) return;
  const sc = E.outBack(clamp(p / 0.5)), w = 720, h = 150;
  ctx.save(); ctx.translate(x, y); ctx.rotate(0.03); ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(30,15,5,0.4)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8; ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 28); ctx.fill(); ctx.beginPath(); ctx.moveTo(-w / 2 + 70, h / 2 - 2); ctx.lineTo(-w / 2 + 50, h / 2 + 34); ctx.lineTo(-w / 2 + 120, h / 2 - 2); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#E0A93A'; ctx.beginPath(); ctx.arc(-w / 2 + 70, 0, 38, 0, TAU); ctx.fill();
  ctx.fillStyle = '#2a1d14'; ctx.beginPath(); ctx.arc(-w / 2 + 70, -8, 13, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(-w / 2 + 70, 22, 22, 13, 0, Math.PI, 0); ctx.fill();
  ctx.textAlign = 'left'; ctx.font = '800 40px Montserrat'; ctx.fillText('Tell me in the comments', -w / 2 + 130, -4);
  ctx.fillStyle = '#d8d2c6'; ctx.fillRect(-w / 2 + 130, 26, 300, 12); ctx.fillRect(-w / 2 + 130, 48, 200, 10);
  ctx.restore();
}
shot('e_q', TB, (S, t) => {
  const Y = TB.Y;
  TB.book.visible = true; TB.book.open(0); TB.book.page('cover'); TB.book.rotation.y = 0.25 + Math.PI; TB.book.position.set(-0.1, Y, 0.0);
  TB.pen.visible = true; TB.pen.position.set(0.0, Y + 0.008, 0.12); TB.pen.rotation.set(0, 0.5, Math.PI / 2);
  return C(S, { p: [-0.05, Y + 0.6, 0.62], p2: [-0.1, Y + 0.5, 0.5], l: [-0.08, Y + 0.02, 0.0], f: 34, dof: [0.006, 0.008] });
}, { trans: DISS(0.6), vig: 0.55, grade: 'payoff', gamt: 0.3, over: (ctx, S, t) => {
  questionCard(ctx, 1240, 380, (t - S.c('first', 2.16) + 1.2) / 0.6);
  commentBubble(ctx, 1260, 720, (t - S.c('comments', 4.26)) / 0.6);
  const f = clamp((t - (S.dur - 1.2)) / 1.0); if (f > 0) { ctx.save(); ctx.globalAlpha = f; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1920, 1080); ctx.restore(); }
} });
sfx('paper', at('e_q', 'first', -1.0), -24);
sfx('pop', at('e_q', 'comments', 0.0), -24, { a: { f0: 500, f1: 1000, d: 0.08 } });
