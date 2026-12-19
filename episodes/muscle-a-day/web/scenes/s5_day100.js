// DAY 100 (early April): you weigh about as much as the average man in England; nearly three-quarters muscle. Keeping it
// alive: about 13 kcal per kilo a day at rest; 100 lb of it is about 600 kcal a day on the sofa. The heart isn't growing.
// The doctor and the ache in your heel: tendons adapt more slowly than muscle (teen athletes). Muscles 100 days ahead.
import { W3, THREE, C, CK, shot, WHIP, DISS, FADE, sfx, at, tagIn, walk, toScreen, worldOf } from '../common.js';
import { SN, BR, LV, DR } from './world.js';
import { pose, kid, M, TOPS, POSE, dress, strain, lbPop, headTop, headAt, handAt, inHand, darkBg, pie, F, label, board, INK, RED, GREEN, AMBER, BLUE, CREAM, SNX } from './mx.js';
import { bodyOutline } from './pfx.js';
import { SC, raceBoard } from './s1_open.js';
const { mat, box, sph, cyl, tex } = W3;

// ---------------------------------------------------------------- the doctor's room: you (a kid copy) and the doctor
{
  DR.kid = W3.makePerson({ col: '#D8432F', iris: '#6b4a2b', kind: 'hoodie', seed: 3 }); DR.scene.add(DR.kid.root);
  DR.doc = W3.makePerson({ col: '#f2f2ef', kind: 'labcoat', acc: ['glasses', 'ponytail'], tieCol: '#4F86C6', legCol: '#3a3f55', shoeCol: '#3a3a3a', iris: '#4f8a4a', seed: 83, s: 1.16 }); DR.scene.add(DR.doc.root);
  DR.people = { ...DR.people, kid: DR.kid, doc: DR.doc };
  const r0 = DR.reset; DR.reset = () => { r0(); for (const P of Object.values(DR.people)) P.root.visible = false; };
}
const spring = () => { SN.mood('day'); SNX.snow.visible = false; SNX.lights.visible = false; SNX.wreaths.visible = false; };
const sofa = (S, o = {}) => { LV.mood('day'); LV.tree.visible = false; LV.presents.visible = false;
  kid(LV.you, { pos: o.pos || [1.0, 0.11, -0.1], ry: -Math.PI / 2, T: S.T, seated: !o.lie, lean: o.lie ? -1.45 : 0, face: o.face || 'neutral', pose: o.pose || 'relax', headPitch: o.lie ? 0.5 : 0 }, M[100]); };

// ======================================================================= d_label: Day one hundred. Early April.
shot('d_label', SN, (S, t) => {
  spring();
  const w = walk(t, 0, S.dur + 1.5, [-2.2, 0.14, -1.0], [0.2, 0.14, -0.95], 7);
  kid(SN.you, { ...w, T: S.T, face: 'happy', pose: 'relax' }, M[100]);
  return C(S, { p: [1.2, 1.25, 2.4], p2: [1.5, 1.2, 2.2], l: [-1.0, 0.95, -0.9], f: 40, dof: [0.002, 0.004] });
}, { trans: FADE(0.5), over: (ctx, S, t) => { tag(ctx, 120, 210, 'Early April', 'time', tagIn(t, S.c('april', 1.0)), { rot: -0.03 }); } });
sfx('birds', at('d_label', null, 0), -32, { a: { d: 3 } }); for (let i = 0; i < 4; i++) sfx('thump', at('d_label', null, 0.3 + i * 0.62), -30, { a: { f0: 70, f1: 40, d: 0.2 } });

// ======================================================================= d_weight: You started the year at about six stone. Now you weigh about the same as the average grown man in England.
shot('d_weight', BR, (S, t) => {
  const nw = S.c('now', 3.0);
  SC.visible = true; SC.position.set(0.35, 0, 0.45); SC.rotation.y = 0.2; SC.userData.setTurn(lerp(0.31, 0.68, E.io2(clamp((t - nw) / 1.2))));
  kid(BR.you, { pos: [0.35, 0.05, 0.47], ry: 0.25, T: S.T, face: t > nw ? 'surprised' : 'neutral', pose: 'relax', headPitch: -0.45 }, M[100] * E.io2(clamp((t - nw) / 0.9)));
  return C(S, { p: [1.3, 1.35, 2.5], p2: [1.2, 1.3, 2.3], l: [0.3, 0.75, 0.4], f: 40, dof: [0.002, 0.004] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const nw = S.c('now', 3.0);
  tag(ctx, 120, 210, t < nw ? 'New Year: about 6 stone' : 'Day 100: about 13 stone', 'fact', tagIn(t, t < nw ? 0.3 : nw + 0.1), { rot: -0.03 });
  if (t > nw + 0.6 && board(ctx, 1470, 690, 560, 480, (t - nw - 0.6) / 0.45, { rot: 0.02 })) {
    ctx.scale(0.84, 0.84);
    // you and the average man, the same height on a balance
    const tilt = 0.12 * (1 - E.outBack(clamp((t - nw - 1.0) / 0.8)));
    ctx.save(); ctx.translate(0, 120); ctx.rotate(tilt); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-220, 0); ctx.lineTo(220, 0); ctx.stroke();
    bodyOutline(ctx, -150, -110, 0.32, 1, { fill: '#D8432F' }); bodyOutline(ctx, 150, -110, 0.32, 1, { fill: '#6d7a8c' }); ctx.restore();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(-30, 200); ctx.lineTo(30, 200); ctx.lineTo(0, 124); ctx.closePath(); ctx.fill();
    label(ctx, -150, 250, 'you', 44, RED); label(ctx, 150, 250, 'average man', 44, INK);
    ctx.restore();
  }
} });
sfx('creak', at('d_weight', null, 0.4), -26, { a: { f: 200 } }); sfx('spring', at('d_weight', 'now', 0.1), -22); sfx('ding', at('d_weight', 'now', 1.6), -26);

// ======================================================================= d_share: Most adults are about forty percent muscle. You're now nearly three-quarters muscle.
shot('d_share', BR, (S, t) => {
  kid(BR.you, { pos: [0.35, 0, 0.47], ry: 0.25, T: S.T, face: 'smug', pose: POSE.flex }, M[100]);
  return C(S, { p: [1.3, 1.35, 2.5], l: [0.3, 0.9, 0.4], f: 40, dof: [0.005, 0.014] });
}, { trans: DISS(0.3), vig: 0.5, over: (ctx, S, t) => {
  const th = S.c('three', 2.8);
  darkBg(ctx, 0.45 * clamp(t / 0.3));
  if (board(ctx, 960, 560, 1300, 640, t / 0.45, { rot: -0.01 })) {
    pie(ctx, -320, -20, 200, 0.4, clamp((t - 0.3) / 0.8), RED); label(ctx, -320, 260, 'most adults: 40%', 52, INK);
    if (t > th - 0.2) { pie(ctx, 320, -20, 200, 0.73, clamp((t - th) / 0.9), RED); label(ctx, 320, 260, 'you: nearly 3/4', 52, RED); }
    ctx.restore();
  }
} });
sfx('pop', at('d_share', null, 0.3), -24); sfx('pop', at('d_share', 'three', 0.0), -22);

// ======================================================================= d_burn: All that muscle has to be kept alive. Even sitting still, a kilo of muscle burns about thirteen calories a day. That sounds like nothing...
export function flame(ctx, x, y, s, T, a = 1) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
  const f = (w, h, col, ph) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-w, -h * 0.3, -w * 0.5 + Math.sin(T * 7 + ph) * 8, -h * 0.75, Math.sin(T * 5 + ph) * 10, -h); ctx.bezierCurveTo(w * 0.5 + Math.sin(T * 6 + ph) * 8, -h * 0.75, w, -h * 0.3, 0, 0); ctx.fill(); };
  f(70, 200, '#E0A93A', 0); f(48, 150, '#ff8a4a', 1); f(28, 96, '#FFD23F', 2);
  ctx.restore();
}
shot('d_burn', LV, (S, t) => {
  sofa(S, { face: 'neutral', pose: 'table' });
  return C(S, { p: [-1.2, 1.25, 1.6], p2: [-1.0, 1.2, 1.4], l: [1.0, 0.8, -0.1], f: 40, dof: [0.002, 0.005] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const rs = S.c('rest', 2.6), nt = S.c('nothing', 7.6);
  if (t < rs) tag(ctx, 120, 210, 'Keeping it alive', 'fact', tagIn(t, 0.3), { rot: -0.03 });
  if (t > rs - 0.2 && board(ctx, 1460, 520, 600, 640, (t - rs + 0.2) / 0.45, { rot: 0.015 })) {
    ctx.fillStyle = '#c8504a'; rr(ctx, -80, 150, 160, 110, 18); ctx.fill(); label(ctx, 0, 220, '1 kg', 50, '#fffdf7', 'center', 'Montserrat', 900);
    flame(ctx, 0, 140, 0.8, S.T, clamp((t - rs) / 0.5));
    label(ctx, 0, -200, '≈ 13 kcal a day', 58, INK, 'center', 'Montserrat', 900);
    if (t > nt) label(ctx, 0, -130, 'that\'s nothing...', 52, RED, 'center', 'Caveat', 700);
    ctx.restore();
  }
} });
sfx('whoosh', at('d_burn', 'rest', -0.2), -26); sfx('fire', at('d_burn', 'rest', 0.2), -32, { a: { d: 5 } });

// ======================================================================= d_hundred: but a hundred pounds of it burns about six hundred calories a day... just lying on the sofa.
shot('d_hundred', LV, (S, t) => {
  const sf = S.c('sofa', 4.4);
  sofa(S, { lie: t > sf - 0.6, pos: [1.0, 0.52, -0.15], face: t > sf ? 'sleepy' : 'neutral', pose: 'relax' });
  if (t < sf - 0.6) kid(LV.you, { pos: [1.0, 0.11, -0.1], ry: -Math.PI / 2, T: S.T, seated: true, face: 'neutral', pose: 'relax' }, M[100]);
  return C(S, { p: [-1.6, 1.4, 1.8], p2: [-1.3, 1.3, 1.5], l: [1.0, 0.7, -0.1], f: 40, dof: [0.002, 0.005] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const sf = S.c('sofa', 4.4);
  flame(ctx, 1460, 820, lerp(0.6, 2.2, E.out3(clamp((t - 0.3) / 1.4))), S.T, clamp(t / 0.4));
  lbPop(ctx, 1460, 300, (t - 1.2) / 0.4, '≈ 600 kcal a day', { size: 56, bg: '#ff8a6a' });
  if (t > sf) tag(ctx, 120, 210, 'Just lying on the sofa', 'fact', tagIn(t, sf + 0.1), { rot: -0.03 });
} });
sfx('fire', at('d_hundred', null, 0.2), -26, { a: { d: 6 } }); sfx('whoosh', at('d_hundred', null, 0.5), -24); sfx('pop', at('d_hundred', null, 1.25), -22); sfx('sofa', at('d_hundred', 'sofa', -0.5), -26);

// ======================================================================= d_heart: Your heart is a muscle too, but it isn't the one that's growing. It just has to push blood around every new pound.
shot('d_heart', LV, (S, t) => {
  sofa(S, { face: 'worried', pose: 'relax' });
  return C(S, { p: [-1.2, 1.25, 1.6], l: [1.0, 0.8, -0.1], f: 40, dof: [0.005, 0.014] });
}, { trans: DISS(0.3), vig: 0.5, over: (ctx, S, t) => {
  const nt = S.c('not', 2.0), pu = S.c('pump', 4.6);
  darkBg(ctx, 0.5 * clamp(t / 0.3));
  // a body outline with big arms; a small heart that beats, and blood running out to every new pound
  const x = 960, y = 560, s = 1.25;
  bodyOutline(ctx, x, y, s, t / 0.4, { fill: '#f3e6cf' });
  const big = clamp((t - nt) / 0.8);
  if (big > 0) { ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = '#c8504a'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + sx * 205 * s, y - 120 * s, 70 * s * big, 110 * s * big, sx * 0.2, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + sx * 70 * s, y + 160 * s, 60 * s * big, 120 * s * big, 0, 0, TAU); ctx.fill(); } ctx.restore(); }
  const beat = 1 + 0.12 * Math.max(0, Math.sin(S.T * 7.5));
  ctx.save(); ctx.translate(x + 30 * s, y - 150 * s); ctx.scale(beat * s, beat * s); ctx.fillStyle = '#d8342a'; ctx.beginPath(); ctx.moveTo(0, 26); ctx.bezierCurveTo(-60, -10, -30, -60, 0, -30); ctx.bezierCurveTo(30, -60, 60, -10, 0, 26); ctx.fill(); ctx.restore();
  if (t > pu) { const k = (S.T * 1.6) % 1; ctx.save(); ctx.strokeStyle = '#d8342a'; ctx.lineWidth = 8; ctx.setLineDash([24, 18]); ctx.lineDashOffset = -k * 42 * 4;
    for (const [ex, ey] of [[-205, -120], [205, -120], [-70, 160], [70, 160]]) { ctx.beginPath(); ctx.moveTo(x + 30 * s, y - 150 * s); ctx.quadraticCurveTo(x + ex * 0.4 * s, y + (ey - 60) * 0.5 * s, x + ex * s, y + ey * s); ctx.stroke(); } ctx.restore(); }
  label(ctx, x + 330, y - 230, t > nt ? 'heart: not growing' : 'heart: a muscle too', 52, '#fffdf7', 'left', 'Caveat', 700);
} });
for (let i = 0; i < 10; i++) sfx('heartbeat', at('d_heart', null, 0.25 + i * 0.84), -24);

// ======================================================================= d_doctor: The doctor measures you, frowns, and measures you again. Then she asks about the ache in the back of your heel.
shot('d_doctor', DR, (S, t) => {
  const fr = S.c('frown', 1.6), ag = S.c('again', 2.6), hl = S.c('heel', 4.4);
  kid(DR.kid, { pos: [1.9, 0.3, 0.55], ry: -Math.PI / 2, T: S.T, seated: true, face: t > hl ? 'worried' : 'neutral', pose: t > hl ? 'point' : 'relax', headPitch: t > hl ? -0.4 : 0 }, M[100]);
  pose(DR.doc, { pos: [1.15, 0, 0.75], ry: Math.PI / 2 - 0.2, T: S.T, face: t > fr && t < hl ? 'confused' : 'neutral', pose: t < hl ? 'hold' : 'think', headPitch: t > hl ? -0.35 : 0 });
  if (t < hl) return C(S, { p: [0.2, 1.4, 2.4], p2: [0.35, 1.35, 2.2], l: [1.6, 1.0, 0.6], f: 40, t1: hl, dof: [0.002, 0.004] });
  return C(S, { p: [0.7, 0.95, 2.3], p2: [0.8, 0.9, 2.15], l: [1.8, 0.45, 0.6], f: 38, t0: hl, dof: [0.002, 0.005] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const fr = S.c('frown', 1.6), ag = S.c('again', 2.6), hl = S.c('heel', 4.4);
  if (t < hl) {
    // a tape measure stretched across the kid's chest
    const a = headAt(DR.kid, [-0.55, -0.45, 0.1]), b = headAt(DR.kid, [0.55, -0.45, 0.1]), k = clamp((t - 0.4) / 0.6) * (t > ag ? clamp((t - ag) / 0.5) : 1);
    ctx.save(); ctx.strokeStyle = '#E0A93A'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(lerp(a.x, b.x, k), lerp(a.y, b.y, k)); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 2; for (let i = 0; i < 24 * k; i++) { const x = lerp(a.x, b.x, i / 24), y = lerp(a.y, b.y, i / 24); ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x, y + 2); ctx.stroke(); } ctx.restore();
    if (t > fr) { const h = headTop(DR.doc, 0.3); label(ctx, h.x, h.y - 20, '?', 110, RED, 'center', 'Rubik', 900); }
  } else {
    DR.kid.root.updateMatrixWorld(true); const h = toScreen(worldOf(DR.kid.legs[1].shoe, [0, 0.02, -0.09])); ctx.save(); const p = 0.5 + 0.5 * Math.sin(S.T * 8); ctx.globalAlpha = 0.5 + 0.4 * p; ctx.fillStyle = '#ff5a3a'; ctx.beginPath(); ctx.arc(h.x, h.y, 30 + p * 12, 0, TAU); ctx.fill(); ctx.restore();
    tag(ctx, 1150, 300, 'The back of your heel', 'problem', tagIn(t, hl + 0.3), { rot: 0.03 });
  }
} });
sfx('tape', at('d_doctor', null, 0.4), -26); sfx('tape', at('d_doctor', 'again', 0.0), -26); sfx('hmm', at('d_doctor', 'frown', 0.1), -34); sfx('ache', at('d_doctor', 'heel', 0.3), -26);

// ======================================================================= d_tendon: Tendons are the tough cords that tie your muscles to your bones. And tendons adapt much more slowly than muscle.
export function legDiagram(ctx, x, y, s, p, T, o = {}) {
  if (!board(ctx, x, y, 1200 * s, 680 * s, p, { rot: o.rot ?? 0.01 })) return;
  ctx.scale(s, s); ctx.globalAlpha = clamp(p * 2 - 0.6);
  // lower leg from the side: shin bone, calf muscle, the Achilles tendon, heel bone
  ctx.fillStyle = '#f4efe6'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  rr(ctx, -330, -260, 46, 440, 20); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-300, 205, 80, 44, 0.1, 0, TAU); ctx.fill(); ctx.stroke();
  const grow = 1 + (o.grow || 0) * 0.4;
  ctx.fillStyle = '#c8504a'; ctx.beginPath(); ctx.ellipse(-258, -120, 60 * grow, 150, 0.08, 0, TAU); ctx.fill(); ctx.stroke();
  const pull = o.strain ? Math.sin(T * 10) * 3 : 0;
  ctx.strokeStyle = '#efe2c2'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-242, 20); ctx.lineTo(-236 + pull, 180); ctx.stroke();
  ctx.strokeStyle = o.strain ? RED : INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-252, 20); ctx.lineTo(-246 + pull, 180); ctx.moveTo(-232, 20); ctx.lineTo(-226 + pull, 180); ctx.stroke();
  label(ctx, -120, -150, 'muscle', 50, RED, 'left', 'Caveat', 700); label(ctx, -120, 110, 'tendon', 50, '#a07a3a', 'left', 'Caveat', 700); label(ctx, -120, 230, 'bone', 50, INK, 'left', 'Caveat', 700);
  if (o.speed) {
    // a hare and a snail: muscle fast, tendon slow
    const sk = clamp(o.speed);
    ctx.globalAlpha *= sk;
    label(ctx, 300, -150, 'muscle: fast', 56, RED, 'center', 'Caveat', 700); label(ctx, 300, 110, 'tendon: slow', 56, '#a07a3a', 'center', 'Caveat', 700);
    ctx.fillStyle = '#c8504a'; const hx = 160 + ((T * 220) % 300); ctx.beginPath(); ctx.ellipse(hx, -80, 40, 24, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(hx + 34, -100, 16, 14, 0, 0, TAU); ctx.fill(); ctx.fillRect(hx + 36, -132, 8, 24);
    ctx.fillStyle = '#efe2c2'; ctx.strokeStyle = INK; ctx.lineWidth = 4; const sx = 200 + ((T * 18) % 200); ctx.beginPath(); ctx.arc(sx, 170, 30, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(sx + 20, 196, 46, 10, 0, 0, TAU); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
shot('d_tendon', DR, (S, t) => {
  kid(DR.kid, { pos: [1.9, 0.3, 0.55], ry: -Math.PI / 2, T: S.T, seated: true, face: 'worried', pose: 'relax' }, M[100]);
  pose(DR.doc, { pos: [1.15, 0, 0.75], ry: Math.PI / 2 - 0.2, T: S.T, face: 'neutral', pose: 'think' });
  return C(S, { p: [0.2, 1.4, 2.4], l: [1.6, 1.0, 0.6], f: 40, dof: [0.005, 0.014] });
}, { trans: DISS(0.3), vig: 0.5, over: (ctx, S, t) => {
  const sl = S.c('slow', 4.2);
  darkBg(ctx, 0.45 * clamp(t / 0.3));
  legDiagram(ctx, 960, 560, 1.15, t / 0.5, S.T, { speed: (t - sl) / 0.5 });
} });
sfx('whoosh', at('d_tendon', null, 0.05), -26); sfx('pop', at('d_tendon', 'slow', 0.05), -24);

// ======================================================================= d_teens: Scientists have measured this in teenage athletes. Their muscles got stronger faster than their tendons... so the tendons were taking more and more of the strain.
shot('d_teens', DR, (S, t) => {
  kid(DR.kid, { pos: [1.9, 0.3, 0.55], ry: -Math.PI / 2, T: S.T, seated: true, face: 'worried', pose: 'relax' }, M[100]);
  return C(S, { p: [0.2, 1.4, 2.4], l: [1.6, 1.0, 0.6], f: 40, dof: [0.005, 0.014] });
}, { trans: DISS(0.3), vig: 0.5, over: (ctx, S, t) => {
  const ah = S.c('ahead', 3.4), sn = S.c('strain', 7.4);
  darkBg(ctx, 0.5 * clamp(t / 0.3));
  if (board(ctx, 960, 560, 1320, 720, t / 0.45, { rot: -0.01 })) {
    label(ctx, 0, -290, 'Teenage athletes, over two years', 54, INK, 'center', 'Caveat', 700);
    const x0 = -480, x1 = 480, yb = 220, yt = -200;
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0, yt); ctx.lineTo(x0, yb); ctx.lineTo(x1, yb); ctx.stroke();
    label(ctx, x1, yb + 50, 'time', 40, INK, 'right', 'Caveat', 700);
    const k = clamp((t - ah + 0.4) / 2.2);
    const line = (f, col, nm) => { ctx.strokeStyle = col; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i <= 40 * k; i++) { const u = i / 40, xx = lerp(x0, x1, u), yy = lerp(yb, yt, f(u)); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); if (k > 0.9) label(ctx, x1 + 10, lerp(yb, yt, f(1)) + 14, nm, 44, col, 'left', 'Caveat', 700); };
    if (t > sn) { ctx.fillStyle = 'rgba(201,71,58,0.18)'; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40; ctx.lineTo(lerp(x0, x1, u), lerp(yb, yt, 0.95 * Math.pow(u, 0.7))); } for (let i = 40; i >= 0; i--) { const u = i / 40; ctx.lineTo(lerp(x0, x1, u), lerp(yb, yt, 0.5 * u)); } ctx.fill(); label(ctx, 180, -30, 'strain', 60, RED, 'center', 'Caveat', 700); }
    line(u => 0.95 * Math.pow(u, 0.7), RED, 'muscle'); line(u => 0.5 * u, '#a07a3a', 'tendon');
    ctx.restore();
  }
} });
sfx('whoosh', at('d_teens', null, 0.05), -26); sfx('scribble', at('d_teens', 'ahead', -0.2), -28, { a: { d: 2 } }); sfx('pop', at('d_teens', 'strain', 0.1), -24);

// ======================================================================= d_yours: Your muscles are a hundred days ahead. Your tendons are still trying to catch up.
shot('d_yours', SN, (S, t) => {
  spring();
  const w = walk(t, 0, S.dur + 1, [-1.8, 0.14, -1.0], [-0.2, 0.14, -1.0], 5);
  kid(SN.you, { ...w, T: S.T, face: 'worried', pose: 'relax', leanZ: Math.sin(t * 5) * 0.05 }, M[100]);
  return C(S, { p: [-1.0, 1.2, 2.6], l: [-1.0, 0.8, -1.0], f: 40, dof: [0.004, 0.012] });
}, { trans: DISS(0.3), vig: 0.48, over: (ctx, S, t) => {
  const ca = S.c('catch', 2.6);
  darkBg(ctx, 0.3 * clamp(t / 0.3));
  raceBoard(ctx, 960, 560, 1300, 520, t / 0.45, S.T, 0.95, { lanes: ['MUSCLE', 'TENDONS'], speeds: [1, t > ca ? 0.3 + 0.03 * Math.sin(S.T * 3) : 0.3], finish: 'DAY 100' });
} });
sfx('whoosh', at('d_yours', null, 0.05), -26); sfx('run', at('d_yours', null, 0.4), -32, { a: { d: 5 } });
