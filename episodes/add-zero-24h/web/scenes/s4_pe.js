// PE: the growth chart, fifteen metres tall (the view from up there, the pigeon), wobbly knees, Galileo's square-cube law, the tallest person.
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, atW, place, tagIn, toScreen, worldOf, angTo, yawTo, talking, walk } from '../common.js';
import { FI } from './world.js';
import * as F from './fx2d.js';
import { GOLD, headTop, headAt, think, thinkZero, zero, zNum, zsfx, zoffsfx, sparkles, DOODLE, doodle } from './zfx.js';
const grey = { fill: '#d5d9de', ink: '#5a6470' };

const GP = [1.25, 0, 1.45];                                  // where YOU stands at the chart (and grows)
const EYE = [1.25, 13.0, 1.35];                              // the giant's eye (camera for the view from up there)
// your house: the one in the middle row nearest the field (a clear view from up there); its door is the red one
{ const doorOf = (hg) => hg.children[hg.children.length - 1];
  const red = doorOf(FI.houses.children[4]).material, grey = doorOf(FI.houses.children[1]).material;
  doorOf(FI.houses.children[1]).material = red; doorOf(FI.houses.children[4]).material = grey; FI.yourHouse = FI.houses.children[1]; }
const fiReset = FI.reset; FI.reset = () => { fiReset(); FI.you.root.rotation.z = 0; FI.you.root.rotation.x = 0; };
const kidsLine = (S, far = false, o = {}) => FI.kids.forEach((k, i) => { k.root.visible = true;
  const p = far ? [-5.2 + i * 0.7, 0, 3.1 + (i % 2) * 0.12] : [-3.2 + i * 0.62, 0, 0.9 + (i % 2) * 0.08];
  k.set({ pos: p, ry: far ? 0.55 : 0.25, T: S.T + i, pose: o.pose ? o.pose(i) : i % 3 ? 'down' : 'relax', face: o.face || (i % 2 ? 'happy' : 'neutral'), headPitch: o.up ? -0.55 : 0, look: o.up ? { x: 0, y: -0.5 } : { x: 0, y: 0 } }); });
const PEP = [4.0, 0, 3.6];
const pe = (S, o = {}) => { FI.pe.root.visible = true; FI.pe.set({ pos: PEP, ry: angTo(PEP, GP), T: S.T, pose: 'hips', face: 'neutral', ...o }); };
const theoF = (S, pos = [0.35, 0, 1.75], o = {}) => { FI.theo.root.visible = true; FI.theo.set({ pos, ry: angTo(pos, GP), T: S.T, pose: 'point', face: 'smug', ...o }); };
// YOU at scale k (1 = normal, 10 = fifteen metres)
function you(S, k, o = {}) {
  const P = FI.you; P.root.visible = true; P.root.scale.setScalar(P.baseScale * k);
  P.set({ pos: GP, ry: 0.35, T: S.T, pose: 'down', face: 'neutral', ...o });
  FI.shadowArea(k > 2 ? 30 : 14, [GP[0], 0, GP[2] - 4]);
}
const chartTo = (k = 1) => { FI.you.root.updateMatrixWorld(true); const top = worldOf(FI.you.headG, [0, FI.you.R, 0]).y; FI.setChart(top / 1.5); FI.marker.position.y = Math.min(2.05, top); };

// ======================================================================= PE
shot('p_pe', FI, (S, t) => {
  const ms = S.c('measure', 2.7);
  kidsLine(S); pe(S, { pose: t < ms ? 'hips' : 'point', talk: t > ms && t < ms + 1.4 });
  you(S, 1, { pos: [0.6, 0, 1.9], ry: 0.4, face: 'happy' }); theoF(S, [-0.1, 0, 2.2], { pose: 'down', face: 'happy' });
  FI.setChart(1); FI.marker.position.y = 1.5;
  if (t < ms) return C(S, { p: [5.5, 2.4, 10.5], p2: [4.8, 2.0, 9.0], l: [0.2, 1.0, -2.0], f: 38, t1: ms });
  return C(S, { p: [2.2, 1.5, 5.0], p2: [1.9, 1.45, 4.5], l: [1.0, 1.0, 1.2], f: 36, t0: ms, dof: [0.004, 0.006] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  tag(ctx, 360, 260, 'PE on the field', 'time', tagIn(t, 0.4), { rot: -0.05 });
  const ms = S.c('measure', 2.7); if (t > ms) tag(ctx, 1460, 300, 'Growth chart', 'fact', tagIn(t, ms + 0.2), { rot: 0.05 });
} });
sfx('beep', at('p_pe', null, 0.4), -30, { a: { f: 2900, d: 0.25 } });

shot('p_150', FI, (S, t) => {
  const dr = S.c('dare', 1.6);
  you(S, 1, { face: t < dr ? 'happy' : 'determined', headPitch: -0.05 }); chartTo();
  theoF(S, [0.35, 0, 1.75], { pose: t < dr ? 'down' : 'point', face: t < dr ? 'happy' : 'smug', talk: t > dr && t < dr + 1 });
  kidsLine(S);
  return C(S, { p: [0.9, 1.3, 4.2], p2: [0.95, 1.28, 3.9], l: [1.0, 1.05, 1.2], f: 34, dof: [0.006, 0.008] });
}, { trans: DISS(0.25), over: (ctx, S, t) => {
  const dr = S.c('dare', 1.6);
  zNum(ctx, 1480, 300, '150', 0, (t - 0.2) / 0.4, { suffix: ' cm', size: 100, width: 1, rot: 0.04, under: 'ONE METRE FIFTY' });
  if (t > dr) tag(ctx, 380, 300, 'Theo dares you', 'problem', tagIn(t, dr + 0.1), { rot: -0.05 });
} });
sfx('pop', at('p_150', 'dare', 0.1), -28, { seed: 800 });

shot('p_15', FI, (S, t) => {
  const ff = S.c('fifteen', 1.0), g = E.io2(clamp((t - ff + 0.2) / 1.1));
  you(S, lerp(1, 10, g), { face: t < ff ? 'determined' : 'shocked', pose: g > 0.3 ? 'relax' : 'down', headPitch: lerp(-0.05, 0.35, g) });
  if (g < 0.05) chartTo(); else { FI.setChart(1); FI.marker.position.y = 2.04; }
  kidsLine(S, g > 0.2, { up: g > 0.4, face: g > 0.4 ? 'shocked' : 'happy' }); pe(S, { pose: g > 0.4 ? 'cheeks' : 'hips', face: g > 0.4 ? 'shocked' : 'neutral', headPitch: g > 0.4 ? -0.6 : 0 });
  theoF(S, [-0.6, 0, 3.6], { pose: g > 0.4 ? 'cheer' : 'point', face: g > 0.4 ? 'laugh' : 'smug', headPitch: g > 0.4 ? -0.5 : 0 });
  return C(S, { p: [0.9, 1.3, 4.2], p2: [6.5, 1.2, 15.5], l: [1.0, 1.05, 1.2], l2: [1.25, 7.5, 0.5], f: 34, f2: 40, t0: ff - 0.1, t1: ff + 1.4 });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const ff = S.c('fifteen', 1.0);
  zNum(ctx, 1480, 300, '150', 1, 1, { suffix: ' cm', size: 100, width: 1, rot: 0.04, pNew: (t - ff + 0.4) / 0.5, under: t > ff ? '= 15 METRES' : '' });
} });
zsfx(at('p_15', 'fifteen', -0.4), -22, 810); sfx('whoosh', at('p_15', 'fifteen', -0.15), -20, { a: { d: 1.2, lo: 80, hi: 1500 } });
sfx('thump', at('p_15', 'fifteen', 0.9), -18, { a: { f0: 60, f1: 32, d: 0.6 } });

// the view from fifteen metres
const POV = (look, f = 44) => ({ p: EYE, l: look, f });
const HOUSE = () => worldOf(FI.yourHouse, [0, 2.2, 2.6]);
shot('p_tall', FI, (S, t) => {
  const hs = S.c('house', 3.0), rf = S.c('roof', 5.6), bl = S.c('balls', 7.0), pg = S.c('pigeon', 10.0), im = S.c('impressed', 12.6);
  you(S, 10, { face: t < hs ? 'shocked' : 'surprised', pose: 'relax', headPitch: 0.3, look: { x: 0, y: 0.3 }, ry: t < hs ? 0.35 : Math.PI + 0.2 });
  kidsLine(S, true, { up: true, face: 'shocked' }); pe(S, { pose: 'cheeks', face: 'shocked', headPitch: -0.6 });
  if (t < hs) return C(S, { p: [9.5, 1.2, 18.5], p2: [9.0, 1.1, 17.5], l: [1.25, 7.0, 0.5], f: 40, t1: hs });
  // pigeon: flies in from the left at eye level, then hovers just in front
  const PG0 = [-6, 13.0, -2.5], PG1 = [1.9, 12.9, -1.4], k = clamp((t - pg) / (im - pg)), PGP = [lerp(PG0[0], PG1[0], E.out2(k)), lerp(PG0[1], PG1[1], k) + Math.sin(t * 3) * 0.06, lerp(PG0[2], PG1[2], E.out2(k))];
  if (t > pg - 0.3) { place(FI.scene, FI.pigeon, PGP, [0, t < im ? Math.PI / 2 : 0.2, 0]); FI.pigeon.scale.setScalar(1.6); FI.pigeon.flap(S.T * (t < im ? 1 : 0.6)); }
  const ho = HOUSE(), hv = [ho.x, ho.y, ho.z];
  return CK(S, [[hs, POV(hv, 40)], [rf - 0.05, POV(hv, 38)], [rf + 0.55, POV([0.5, 7.4, -25], 46)], [pg - 0.05, POV([1.0, 7.6, -25], 44)], [pg + 0.6, POV([0.5, 12.2, -2.0], 46)], [im + 0.6, POV([1.8, 12.8, -1.4], 40)]], { amp: 1.4 });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const hs = S.c('house', 3.0), rf = S.c('roof', 5.6), bl = S.c('balls', 7.0), pg = S.c('pigeon', 10.0), im = S.c('impressed', 12.6);
  if (t < hs) {
    F.sketch(ctx, 430, 400, 380, 420, -0.05, (t - 0.4) / 0.9, (c, w, h, k) => {
      c.globalAlpha = clamp(k * 2); c.lineWidth = 5; c.strokeRect(-110, -150, 120, 300); for (let fl = 0; fl < 5; fl++) { c.beginPath(); c.moveTo(-110, -150 + fl * 60); c.lineTo(10, -150 + fl * 60); c.stroke(); for (const wx of [-85, -35]) c.strokeRect(wx, -135 + fl * 60, 26, 28); }
      c.fillStyle = '#C9473A'; c.beginPath(); c.arc(80, -128, 22, 0, TAU); c.fill(); c.strokeStyle = '#C9473A'; c.lineWidth = 12; c.beginPath(); c.moveTo(80, -105); c.lineTo(80, 40); c.moveTo(80, 40); c.lineTo(60, 150); c.moveTo(80, 40); c.lineTo(100, 150); c.moveTo(50, -60); c.lineTo(110, -60); c.stroke(); c.globalAlpha = 1;
    }, '5 storeys = you');
    tag(ctx, 1460, 300, '15 metres', 'problem', tagIn(t, 0.6), { rot: 0.05 });
    return;
  }
  if (t < rf) { const p = toScreen(HOUSE()); ring(ctx, p.x, p.y, 130, 110, (t - hs - 0.4) / 0.5); tag(ctx, Math.min(1500, p.x + 160), p.y - 170, 'Your house', 'fact', tagIn(t, hs + 0.6), { rot: 0.04 }); }
  else if (t < pg) {
    tag(ctx, 380, 260, 'School roof', 'fact', tagIn(t, rf + 0.4), { rot: -0.05 });
    if (t > bl) FI.roofBalls.forEach((b, i) => { const p = toScreen(worldOf(b)); ring(ctx, p.x, p.y, 60, 50, (t - bl - i * 0.35) / 0.4); });
    if (t > bl) tag(ctx, 1460, 300, 'Lost footballs: 3', 'money', tagIn(t, bl + 1.0), { rot: 0.04 });
  } else {
    tag(ctx, 380, 260, 'Eye level', 'fact', tagIn(t, pg + 0.6), { rot: -0.05 });
    if (t > im) { const p = toScreen(worldOf(FI.pigeon, [0, 0.12, 0])); F.bubbleAt(ctx, p, '...', (t - im - 0.2) / 0.4, { dx: 170, dy: -170, r: 80, size: 70, ...grey }); tag(ctx, 1460, 760, 'Not impressed', 'problem', tagIn(t, im + 0.6), { rot: 0.04 }); }
  }
} });
sfx('whoosh', at('p_tall', 'house', -0.1), -27, { a: { d: 0.5, lo: 200, hi: 3000 } }); sfx('whoosh', at('p_tall', 'roof', 0.0), -28, { a: { d: 0.5, lo: 200, hi: 3000 } });
for (let i = 0; i < 3; i++) sfx('pop', at('p_tall', 'balls', i * 0.35), -29, { seed: 820 + i });
for (let i = 0; i < 10; i++) sfx('flap', at('p_tall', 'pigeon', i * 0.18), -30, { seed: 830 + i });
sfx('whoosh', at('p_tall', null, 0.05), -32, { a: { d: 3.0, lo: 100, hi: 900 } });

shot('p_whistle', FI, (S, t) => {
  you(S, 10, { face: 'surprised', pose: 'relax', headPitch: 0.45, look: { x: 0, y: 0.5 } });
  pe(S, { pose: 'cheeks', pose2: 'down', mix: 1 - clamp(t / 0.3), face: 'shocked', headPitch: -0.65, look: { x: 0, y: -0.6 } });
  FI.pe.root.updateMatrixWorld(true); const m = worldOf(FI.pe.headG, [0, -0.12, 0.2]);
  const k = clamp((t - 0.35) / 0.55); place(FI.scene, FI.whistle, [m.x - k * 0.3, Math.max(0.03, m.y - 4.9 * Math.pow(k * 0.55, 2) * 3), m.z - k * 0.24], [k * 8, 0, Math.PI / 2], 1.6);
  return C(S, { p: [2.75, 0.95, 2.6], p2: [2.8, 0.93, 2.65], l: [4.05, 1.0, 3.65], f: 50 });
}, { trans: WHIP(1), over: (ctx, S, t) => { if (t > 0.9) { const p = toScreen(worldOf(FI.whistle)); ctx.save(); ctx.font = '900 46px Nunito'; ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = '#2A1D14'; ctx.lineWidth = 7; ctx.textAlign = 'center'; ctx.globalAlpha = clamp((t - 0.9) / 0.2) * clamp(1 - (t - 1.9) / 0.3); const ty = Math.min(p.y - 50, 880); ctx.strokeText('tink', p.x + 40, ty); ctx.fillText('tink', p.x + 40, ty); ctx.restore(); } } });
sfx('click', at('p_whistle', null, 0.95), -24, { a: { f: 3800, d: 0.03 } }); sfx('click', at('p_whistle', null, 1.1), -30, { a: { f: 3400, d: 0.02 } });

shot('p_shake', FI, (S, t) => {
  const sh = clamp((t - 0.2) / 0.5);
  you(S, 10, { face: 'worried', pose: 'relax', headPitch: 0.45, look: { x: 0, y: 0.5 }, sq: 1 + Math.sin(t * 31) * 0.01 * sh });
  FI.you.root.rotation.z = Math.sin(t * 23) * 0.025 * sh; FI.you.root.rotation.x = Math.sin(t * 17 + 1) * 0.015 * sh;
  kidsLine(S, true, { up: true, face: 'worried' });
  return C(S, { p: [6.5, 2.0, 8.5], p2: [6.3, 2.1, 8.2], l: [1.25, 4.2, 1.2], f: 40, kick: [0.2, 6, 0.4] });
}, { trans: DISS(0.2), over: (ctx, S, t) => tag(ctx, 1460, 300, 'Knees: wobbling', 'problem', tagIn(t, 0.4), { rot: 0.05 }) });
sfx('thump', at('p_shake', null, 0.2), -22, { a: { f0: 55, f1: 35, d: 0.5 } }); for (let i = 0; i < 6; i++) sfx('thump', at('p_shake', null, 0.5 + i * 0.28), -30, { seed: 840 + i, a: { f0: 70, f1: 40, d: 0.15 } });

shot('p_1638', FI, (S, t) => {
  you(S, 10, { face: 'worried', pose: 'relax', headPitch: 0.3, sq: 1 + Math.sin(t * 25) * 0.006 });
  FI.you.root.rotation.z = Math.sin(t * 19) * 0.018;
  kidsLine(S, true, { up: true, face: 'worried' });
  return C(S, { p: [11, 1.6, 20], p2: [10.5, 1.6, 19], l: [1.25, 6.5, 0], f: 40 });
}, { trans: WHIP(1), vig: 0.55, over: (ctx, S, t) => {
  const tn = S.c('ten', 2.8), hu = S.c('hundred', 5.4), th = S.c('thousand', 8.6);
  ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#1a120c'; ctx.fillRect(0, 0, W, H); ctx.restore();
  F.sketch(ctx, 1300, 420, 760, 560, 0.02, (t - tn + 0.2) / 0.9, (c, w, h, k) => {
    c.globalAlpha = clamp(k * 2);
    c.save(); c.translate(-250, 30); DOODLE.cube(c, 60); c.restore(); c.save(); c.translate(-30, -10); DOODLE.cube(c, 300); c.restore();
    c.font = '700 40px Caveat'; c.fillStyle = '#2a1d14'; c.textAlign = 'center'; c.fillText('x1', -250, 90); c.fillText('10 times taller', -20, 150);
    const bar = (y, n, lab, col, p) => { if (p <= 0) return; c.fillStyle = col; c.fillRect(-320, y, 640 * n * E.out3(clamp(p)), 30); c.fillStyle = '#2a1d14'; c.textAlign = 'left'; c.font = '700 38px Caveat'; c.fillText(lab, -320, y - 8); };
    bar(-235, 0.1, 'Strength: x100', '#4E9A62', (t - hu) / 0.6);
    bar(-165, 1.0, 'Weight: x1000', '#C9473A', (t - th) / 0.9);
    c.globalAlpha = 1;
  }, 'The square-cube law');
} });
window.FACTS.push({ s: at('p_1638', null, 0.3), e: at('p_1638', 'ten', 1.5), big: '1638', line: 'Galileo works out why giants cannot exist: weight grows faster than strength.', src: 'Galileo Galilei, Two New Sciences, Leiden, 1638', x: 470, y: 600, w: 620, h: 320 });
sfx('paper', at('p_1638', 'ten', -0.1), -26, { seed: 850 }); sfx('pop', at('p_1638', 'hundred', 0.1), -27, { seed: 851 }); sfx('thump', at('p_1638', 'thousand', 0.4), -22, { a: { f0: 80, f1: 40, d: 0.4 } });

shot('p_legs', FI, (S, t) => {
  const down = E.in2(clamp((t - 0.3) / 0.7)), gi = S.c('giants', 1.9);
  you(S, 10, { face: down < 1 ? 'shocked' : 'worried', pose: down < 0.5 ? 'relax' : 'down', seated: down >= 1, pos: down < 1 ? [GP[0], -down * 4.2, GP[2]] : [GP[0], -3.6, GP[2]], headPitch: 0.25 });
  kidsLine(S, true, { up: true, face: 'shocked' });
  return C(S, { p: [9.5, 2.0, 15.5], p2: [9.2, 2.1, 15.0], l: [1.25, 4.5, 0.5], f: 40, kick: [1.0, 10, 0.6] });
}, { trans: DISS(0.2), over: (ctx, S, t) => {
  const gi = S.c('giants', 1.9);
  if (t > 0.95 && t < 2.2) for (let i = 0; i < 5; i++) { const p = toScreen([GP[0] + (i - 2) * 1.2, 0.3, GP[2] + 1.5]); sparkles(ctx, p.x, p.y, 120, (t - 0.95) / 1.0, 860 + i); }
  if (t > gi) tag(ctx, 1440, 300, "Why giants don't exist", 'fact', tagIn(t, gi + 0.1), { rot: 0.05 });
} });
sfx('thump', at('p_legs', null, 1.0), -16, { a: { f0: 50, f1: 28, d: 0.9 } });

shot('p_1940', FI, (S, t) => {
  you(S, 1, { face: 'neutral' }); FI.you.root.visible = false;
  FI.setChart(1); FI.marker.position.y = 1.5;
  return C(S, { p: [1.0, 1.3, 3.4], p2: [1.05, 1.28, 3.1], l: [1.4, 1.1, 1.2], f: 36, dof: [0.008, 0.014] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const bk = S.c('back', 3.7), br = S.c('braces', 5.6);
  const items = [['YOU', 1.5, '#C9473A'], ['A DOOR', 2.0, '#8a6a4a'], ['TALLEST EVER', 2.72, '#4F86C6']];
  ctx.save(); ctx.shadowColor = 'rgba(20,10,0,0.4)'; ctx.shadowBlur = 16; ctx.fillStyle = '#FBF6EA'; rr(ctx, 1080, 140, 700, 640, 18); ctx.fill(); ctx.restore();
  const base = 740, sc = 200;
  items.forEach(([lab, m, col], i) => { const p = clamp((t - 0.4 - i * 0.5) / 0.6); if (p <= 0) return; const x = 1200 + i * 220, h = m * sc * E.out3(p);
    ctx.save(); ctx.fillStyle = col; rr(ctx, x - 40, base - h, 80, h, 10); ctx.fill(); ctx.fillStyle = '#2A1D14'; ctx.font = '800 22px Montserrat'; ctx.textAlign = 'center'; ctx.fillText(lab, x, base + 32);
    ctx.font = '900 30px Montserrat'; ctx.fillText(m.toFixed(2) + ' m', x, base - h - 14); ctx.restore(); });
  ctx.save(); ctx.strokeStyle = '#2A1D14'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(1110, base); ctx.lineTo(1750, base); ctx.stroke(); ctx.restore();
  if (t > br) tag(ctx, 1440, 860, 'Leg braces to walk', 'fact', tagIn(t, br + 0.1), { rot: -0.04 });
} });
window.FACTS.push({ s: at('p_1940', null, 0.4), e: START('p_off') - 0.2, big: '2.72 m', line: 'The tallest person ever measured, in 1940. He needed leg braces to walk.', src: 'Guinness World Records, measured 27 June 1940', x: 470, y: 640, w: 620, h: 320 });

shot('p_off', FI, (S, t) => {
  const fs = S.c('fast', 1.9), bs = S.c('best', 3.0), off = 0.35, k = E.out3(clamp((t - off) / 0.35));
  you(S, lerp(10, 1, k), { face: k < 1 ? 'shocked' : 'happy', pose: k < 1 ? 'relax' : 'down', headPitch: k < 1 ? 0.3 : 0 });
  kidsLine(S, k < 0.5, { up: k < 0.5, face: k < 1 ? 'shocked' : 'happy', pose: (i) => t > bs && i % 2 ? 'cheer' : 'down' });
  theoF(S, [0.2, 0, 2.6], { pose: t > bs ? 'cheer' : 'cheeks', face: t > bs ? 'laugh' : 'shocked', bob: t > bs ? Math.abs(Math.sin(t * 7)) * 0.04 : 0, talk: t > bs });
  pe(S, { pose: 'down', face: 'confused', headPitch: lerp(-0.5, 0.1, k) });
  if (t < off + 0.5) return C(S, { p: [6.5, 1.6, 12.5], l: [1.25, 5.0, 0.5], f: 40, t1: off + 0.5 });
  return C(S, { p: [2.4, 1.35, 5.3], p2: [2.2, 1.32, 5.0], l: [0.9, 1.0, 1.8], f: 36, t0: off + 0.5, dof: [0.004, 0.006] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const fs = S.c('fast', 1.9), bs = S.c('best', 3.0);
  zNum(ctx, 1480, 300, '150', t < 0.35 ? 1 : 0, (t - 0.05) / 0.3, { suffix: ' cm', size: 100, width: 1, rot: 0.04, off: (t - 0.35) / 0.35 });
  if (t > fs) tag(ctx, 380, 300, 'Fast', 'time', tagIn(t, fs), { rot: -0.05 });
  if (t > bs) tag(ctx, 1460, 470, 'Best PE lesson ever', 'fact', tagIn(t, bs + 0.3), { rot: -0.04 });
} });
zoffsfx(at('p_off', null, 0.35), -22, 870); sfx('whoosh', at('p_off', null, 0.3), -22, { a: { d: 0.6, lo: 200, hi: 1500, peak: 0.2 } });
