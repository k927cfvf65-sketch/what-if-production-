// NANA (March 2015): page one, the silent risk, the sneaky birthday present, the day nothing happens.
// Nana's story is fiction and not medical advice; the 44% figure is the WHO's estimate.
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, angTo, yawTo, talking, walk } from '../common.js';
import { KI, TB, DR } from './world.js';
import { NANA, KSEAT, KSEAT_RY, nanaSit, crosswordInsert } from './s1_open.js';
import * as F from './fx2d.js';
import * as PR from '../props.js';

const ADULT = [0.95, 0.11, 0.35];        // you, grown up, at your old seat
function you21(S, o = {}) { KI.adult.root.visible = true; KI.adult.set({ pos: o.pos || ADULT, ry: o.ry ?? KSEAT_RY, seated: o.seated ?? true, T: S.T, pose: o.pose || 'table', face: o.face || 'tender', headYaw: o.yaw || 0, look: o.look || { x: 0, y: 0 }, talk: !!o.talk }); }

shot('j_money', KI, (S, t) => {
  KI.mood('eve'); KI.paper.draw(3);
  nanaSit(S.T, { face: 'neutral', look: { x: 0.1, y: 0.7 }, headPitch: 0.35 });
  you21(S, { pos: [1.2, 0, -1.45], ry: angTo([1.2, 0, -1.45], NANA), seated: false, pose: 'relax', face: 'tender' });
  return C(S, { p: [2.2, 1.65, 2.2], p2: [1.9, 1.55, 1.8], l: [0.2, 1.0, -0.5], f: 38, dof: [0.006, 0.008] });
}, { trans: FADE(0.6), grade: 'payoff', gamt: 0.25 });

shot('j_date', TB, (S, t) => {
  const oc = S.c('one', 3.66);
  TB.book.visible = true; TB.book.page('p1'); TB.book.open(E.io2(clamp((t - 0.3) / 0.7)));
  const Y = TB.Y;
  return C(S, { p: [0.12, Y + 0.6, 0.45], p2: [0.11, Y + 0.38, 0.22], l: [0.1, Y, 0.0], f: 36, dof: [0.006, 0.008] });
}, { trans: DISS(0.4), vig: 0.5, over: (ctx, S, t) => {
  const n = toScreen(TB.book.localToWorld(V([0.109, 0.017, -0.033])));
  ring(ctx, n.x, n.y, 230, 100, (t - S.c('one', 3.66)) / 0.5);
  tag(ctx, 380, 250, 'Since you were 12', 'time', tagIn(t, S.c('since', 1.6)), { rot: -0.05 });
} });
sfx('flap', at('j_date', null, 0.4), -24, { seed: 21 });

shot('j_march', KI, (S, t) => {
  KI.mood('day'); KI.paper.draw(1);
  nanaSit(S.T, { face: 'happy', look: { x: 0.1, y: 0.7 }, headPitch: 0.3 });
  return C(S, { p: [1.3, 1.45, 1.6], p2: [1.15, 1.42, 1.4], l: [0.15, 1.05, -0.6], f: 36, dof: [0.006, 0.008] });
}, { trans: FADE(0.4), over: (ctx, S, t) => F.calendar(ctx, 1460, 520, (t - 0.6) / 0.5, 'MARCH', '2015', 0, 0, { first: 6, days: 31, rot: 0.05, w: 360 }) });

// first life (memory): the empty chair
shot('j_old', KI, (S, t) => {
  KI.mood('eve'); KI.paper.draw(2); KI.pen.visible = false;
  return C(S, { p: [0.9, 1.3, 1.2], p2: [0.75, 1.25, 1.0], l: [0.15, 0.85, -0.6], f: 34, dof: [0.008, 0.01] });
}, { trans: FADE(0.5), grade: 'memory', gamt: 0.55, vig: 0.55, over: (ctx, S, t) => tag(ctx, 380, 250, 'First life', 'time', tagIn(t, 0.5), { rot: -0.05 }) });

shot('j_fine', KI, (S, t) => {
  KI.mood('day'); KI.fanN.visible = true; KI.tableCards.visible = true; KI.paper.mesh.visible = false; KI.pen.visible = false;
  nanaSit(S.T, { pose: { l: [0.18, -0.85, -1.2], r: [0.18, -0.75, -1.05] }, face: t < 1.2 ? 'laugh' : 'happy', headRoll: Math.sin(S.T * 3) * 0.05 });
  return C(S, { p: [0.55, 1.38, 1.15], p2: [0.5, 1.36, 1.0], l: [0.15, 1.05, -0.66], f: 34, dof: [0.008, 0.01] });
}, { trans: DISS(0.4), grade: 'memory', gamt: 0.45, over: (ctx, S, t) => tag(ctx, 1450, 260, 'Felt fine', 'fact', tagIn(t, S.c('felt', 2.52) + 0.3), { rot: 0.05 }) });

// the silent part: a blood-pressure monitor, the WHO estimate
const Y = TB.Y;
function bpInsert(S, t, txt = ['???', '']) {
  TB.bp.visible = true; TB.bp.lcd('bp' + txt.join(), PR.bpScreen(txt[0], txt[1]));
  return C(S, { p: [0.12, Y + 0.32, 0.36], p2: [0.08, Y + 0.26, 0.28], l: [0, Y + 0.05, 0], f: 34, dof: [0.006, 0.008] });
}
shot('j_silent', TB, (S, t) => bpInsert(S, t), { trans: WHIP(1), vig: 0.5, over: (ctx, S, t) => {
  tag(ctx, 1450, 260, 'No symptoms', 'problem', tagIn(t, S.c('none', 1.87) + 0.1), { rot: 0.05 });
  tag(ctx, 380, 240, 'The scary part', 'problem', tagIn(t, 0.4), { rot: -0.05 });
} });
// 25 little people, 11 (44%) marked
function people25(ctx, x0, y0, k) {
  for (let i = 0; i < 25; i++) {
    const x = x0 + (i % 5) * 70, y = y0 + Math.floor(i / 5) * 86, on = i < 11 && k > i / 11;
    const a = clamp(k * 3 - i * 0.08); if (a <= 0) continue;
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = on ? '#C9473A' : '#d8cfc0'; ctx.beginPath(); ctx.arc(x, y, 16, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y + 38, 20, 18, 0, Math.PI, 0); ctx.fill(); ctx.restore();
  }
}
shot('j_who', TB, (S, t) => bpInsert(S, t, ['?', '']), { trans: DISS(0.3), vig: 0.55, over: (ctx, S, t) => {
  ctx.save(); ctx.globalAlpha = clamp(t / 0.4) * 0.92; ctx.fillStyle = '#FBF6EA'; ctx.shadowColor = 'rgba(30,15,5,0.4)'; ctx.shadowBlur = 20; ctx.fillRect(150, 230, 420, 520); ctx.restore();
  people25(ctx, 220, 300, clamp((t - 0.3) / 1.6));
  ctx.save(); ctx.font = '800 30px Nunito'; ctx.fillStyle = '#3a2a1c'; ctx.globalAlpha = clamp((t - 1.0) / 0.4); ctx.fillText('11 in every 25', 250, 730); ctx.restore();
} });
window.FACTS.push({ s: at('j_who', 'pct', 0.2), e: START('j_sneaky') - 0.1, big: 'ABOUT 44%', line: "of adults with high blood pressure don't know they have it.", src: 'WHO fact sheet "Hypertension", 25 Sept 2025', x: 1380, y: 520, w: 640, h: 340 });
sfx('paper', at('j_who', 'pct', 0.2), -22);

// sneaky: the same birthday present every year
const ENVHAND = (P, side = 1) => { const h = worldOf(P.arms[side > 0 ? 1 : 0].hand); place(KI.scene, KI.env, [h.x, h.y + 0.01, h.z], [-1.2, 0.3, 0]); };
shot('j_sneaky', KI, (S, t) => {
  KI.mood('day'); KI.paper.draw(5);
  const p = [-0.4, 0, 0.75];
  you21(S, { pos: p, ry: angTo(p, [0.1, 0, 2.9]) - 0.35, seated: false, pose: 'hold', face: 'smug', yaw: 0.3, look: { x: 0.4, y: 0 } });
  ENVHAND(KI.adult);
  nanaSit(S.T, { face: 'neutral', look: { x: 0.1, y: 0.7 }, headPitch: 0.35 });
  return C(S, { p: [0.1, 1.5, 2.9], p2: [0.05, 1.48, 2.7], l: [-0.25, 1.05, 0.6], f: 36, dof: [0.006, 0.008] });
}, { trans: WHIP(1), over: (ctx, S, t) => tag(ctx, 380, 250, 'Sneaky', 'fact', tagIn(t, 0.4), { rot: -0.05 }) });

shot('j_gift', KI, (S, t) => {
  const ck = S.c('check', 3.11);
  KI.mood('day'); KI.paper.mesh.visible = false; KI.pen.visible = false;
  KI.cake.visible = true; KI.cake.scale.setScalar(1); KI.cake.flames.forEach((f, i) => f.scale.set(1, 1.8 + Math.sin(S.T * 17 + i * 2) * 0.3, 1));
  you21(S, { pose: t < ck ? 'reach' : 'table', face: 'happy', yaw: 0.2 });
  const give = clamp((t - 0.5) / 0.6);
  if (t < ck) ENVHAND(KI.adult); else ENVHAND(KI.nana, 1);
  nanaSit(S.T, { pose: t < ck ? 'table' : 'reach', face: t < ck ? 'happy' : 'smug', headYaw: 0.5, look: { x: 0.4, y: 0 } });
  return C(S, { p: [-0.9, 1.55, 1.75], p2: [-0.8, 1.52, 1.6], l: [0.45, 1.12, -0.2], f: 34, dof: [0.006, 0.008] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  ['2010', '2011', '2012', '2013', '2014'].forEach((y, i) => tag(ctx, 900 + (i % 2) * 30, 150 + i * 80, 'Birthday ' + y, 'time', tagIn(t, S.c('same', 1.62) + i * 0.22), { rot: (i % 2 ? 1 : -1) * 0.04, size: 24 }));
  stamp(ctx, 430, 660, 'CHECK-UP', (t - S.c('check', 3.11) - 0.4) / 0.45, PAL.green, -0.12, 0.9);
} });
sfx('paper', at('j_gift', 'check', 0.0), -22); sfx('thump', at('j_gift', 'check', 0.42), -22, { a: { f0: 150, f1: 70, d: 0.12 } });

shot('j_worst', KI, (S, t) => {
  KI.mood('day'); KI.paper.mesh.visible = false; KI.pen.visible = false;
  nanaSit(S.T, { pose: 'present', face: t < 0.8 ? 'smug' : 'laugh', headRoll: -0.12, look: { x: 0.3, y: 0.3 } });
  ENVHAND(KI.nana, 1);
  return C(S, { p: [0.45, 1.36, 1.0], p2: [0.4, 1.34, 0.88], l: [0.15, 1.15, -0.66], f: 34, dof: [0.008, 0.01] });
}, { trans: WHIP(1), over: (ctx, S, t) => stamp(ctx, 1420, 330, 'WORST PRESENT EVER', (t - 0.5) / 0.45, PAL.red, -0.1, 0.8) });
sfx('thump', at('j_worst', null, 0.52), -22, { a: { f0: 150, f1: 70, d: 0.12 } });

// the doctor's
const pills = PR.pillBox(); pills.position.set(0.15, 0.775, -1.0); pills.rotation.y = 0.3; DR.scene.add(pills);
const ch1 = DR.scene.children.find((c) => c.isGroup && Math.abs(c.position.x - 0.2) < 0.01 && Math.abs(c.position.z + 0.2) < 0.01); if (ch1) ch1.rotation.y = Math.PI;
const NSEAT = [0.2, 0.11, -0.2], DOC = [1.15, 0.11, -1.85];
{ const fw = new THREE.Mesh(new THREE.BoxGeometry(5.0, 2.6, 0.12), new THREE.MeshStandardMaterial({ color: '#cfe3e0', roughness: 0.95 })); fw.position.set(0, 1.3, 2.16); DR.scene.add(fw); }
const drR = DR.reset; DR.reset = () => { drR(); for (const P of Object.values(DR.people)) P.root.visible = false; };
shot('j_coat', DR, (S, t) => {
  const cc = S.c('coat', 1.13);
  const w = walk(t, 0.0, 2.2, [2.6, 0, 1.8], [0.6, 0, 0.35], 11);
  DR.nana.root.visible = true; DR.nana.set({ pos: w.pos, ry: w.moving ? w.ry : -0.6, walk: w.walk, T: S.T, pose: t > cc ? 'hips' : 'down', face: 'happy', headPitch: -0.12, sq: 1.02 });
  const w2 = walk(t, 0.4, 2.8, [3.2, 0, 2.6], [1.5, 0, 1.2], 11);
  DR.you.root.visible = true; DR.you.set({ pos: w2.pos, ry: w2.moving ? w2.ry : -0.8, walk: w2.walk, T: S.T, pose: 'down', face: 'smug' });
    return C(S, { p: [-1.5, 1.45, 1.6], p2: [-1.3, 1.42, 1.4], l: [1.0, 1.05, 0.4], f: 38, dof: [0.006, 0.008] });
}, { trans: FADE(0.4), over: (ctx, S, t) => {
  tag(ctx, 380, 250, 'Best coat', 'fact', tagIn(t, S.c('coat', 1.13) + 0.1), { rot: -0.05 });
  tag(ctx, 400, 390, 'Like a wedding', 'fact', tagIn(t, S.c('wedding', 2.3) + 0.1), { rot: -0.04 });
} });
for (let i = 0; i < 7; i++) sfx('footstep', at('j_coat', null, 0.15 + i * 0.3), -27, { a: { surface: 'tile' }, seed: 360 + i });

shot('j_number', DR, (S, t) => {
  const tb = S.c('tablets', 2.23), ht = S.c('hates', 4.16), tk = S.c('takes', 5.51);
  DR.bp.lcd('bp165', PR.bpScreen('165', '100'));
  DR.doctor.root.visible = true; DR.doctor.set({ pos: DOC, ry: t < tb ? 0.35 : -0.2, headYaw: t < tb ? -0.15 : 0.2, seated: true, T: S.T, pose: t < tb ? 'table' : 'present', face: t < tb ? 'worried' : 'talk', talk: t > tb && t < tb + 1.2, headPitch: t < tb ? 0.35 : 0, look: { x: 0, y: t < tb ? 0.5 : 0 } });
  DR.nana.root.visible = true; DR.nana.set({ pos: NSEAT, ry: t < S.c('tablets', 2.23) ? Math.PI - 0.3 : Math.PI - 0.7, seated: true, T: S.T, pose: t < ht ? 'table' : t < tk ? 'cross' : 'phone', face: t < tb ? 'neutral' : t < ht ? 'worried' : t < tk ? 'smug' : 'determined', headPitch: t > tk ? 0.15 : 0 });
  if (t < tb) return C(S, { p: [2.05, 1.52, -0.75], p2: [2.0, 1.5, -0.85], l: [1.1, 1.2, -1.8], f: 36, dof: [0.006, 0.008] });
  return C(S, { p: [1.7, 1.42, -0.95], p2: [1.6, 1.4, -0.9], l: [0.2, 1.02, -0.2], f: 30, dof: [0.008, 0.01] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  if (t < S.c('tablets', 2.23)) { tag(ctx, 380, 240, 'The doctor frowned', 'problem', tagIn(t, 0.5), { rot: -0.05 }); F.bigNum(ctx, 1500, 330, '165/100', clamp((t - 0.6) / 0.4), PAL.red, 110, 0.04); }
  tag(ctx, 1460, 250, 'Tablets', 'fact', tagIn(t, S.c('tablets', 2.23) + 0.2), { rot: 0.05 });
  tag(ctx, 1440, 390, 'Hates them', 'problem', tagIn(t, S.c('hates', 4.16) + 0.1), { rot: -0.04 });
  tag(ctx, 1460, 530, 'Takes them anyway', 'fact', tagIn(t, S.c('takes', 5.51) + 0.2), { rot: 0.04 });
} });
sfx('beep', at('j_number', null, 0.4), -26, { a: { f: 2200, d: 0.12 } });

// March 2015: you sit with her all day
shot('j_day', KI, (S, t) => {
  const wy = S.c('why', 4.47);
  KI.mood(t < 2.2 ? 'day' : t < 4.4 ? 'eve' : 'night'); KI.fanN.visible = true; KI.fanY.visible = false; KI.tableCards.visible = true; KI.paper.mesh.visible = false; KI.pen.visible = false;
  nanaSit(S.T, { pose: { l: [0.18, -0.85, -1.2], r: [0.18, -0.75, -1.05] }, face: 'smug', headYaw: 0.35, look: { x: 0.3, y: 0 } });
  you21(S, { pose: 'table', face: t < wy ? 'tender' : 'smug', yaw: 0.15, look: { x: -0.2, y: 0 } });
  return C(S, { p: [-0.75, 1.42, 1.35], p2: [-0.65, 1.4, 1.2], l: [0.55, 1.0, -0.15], f: 36, dof: [0.006, 0.008] });
}, { trans: FADE(0.4), over: (ctx, S, t) => {
  tag(ctx, 900, 180, 'All day', 'time', tagIn(t, S.c('sit', 2.55)), { rot: -0.05 });
  tag(ctx, 380, 380, "Not telling her why", 'fact', tagIn(t, S.c('why', 4.47) + 0.4), { rot: 0.04 });
} });

shot('j_nothing', KI, (S, t) => {
  KI.mood('night'); KI.paper.draw(3);
  nanaSit(S.T, { face: 'happy', look: { x: 0.1, y: 0.7 }, headPitch: 0.3 });
  return C(S, { p: [0.55, 1.35, 0.9], p2: [0.5, 1.33, 0.82], l: [0.15, 1.1, -0.66], f: 32, dof: [0.008, 0.01] });
}, { trans: DISS(0.4), grade: 'payoff', gamt: 0.3 });

shot('j_cross', KI, (S, t) => {
  KI.mood('night');
  const { pc } = crosswordInsert(S, t, 0.3, 0.4);
  const c = C(S, { p: [pc.x - 0.04, pc.y + 0.62, pc.z + 0.32], p2: [pc.x - 0.02, pc.y + 0.5, pc.z + 0.24], l: [pc.x, pc.y, pc.z - 0.01], f: 30, dof: [0.008, 0.006] });
  c.exposure = 0.85; return c;
}, { trans: DISS(0.3), vig: 0.4, grade: 'payoff', gamt: 0.3, over: (ctx, S, t) => tag(ctx, 1560, 640, 'In pen', 'fact', tagIn(t, S.c('pen', 1.63)), { rot: 0.05 }) });
for (let k = 0; k < 5; k++) sfx('scribble', at('j_cross', null, 0.3 + k * 0.4), -26, { seed: 380 + k });
