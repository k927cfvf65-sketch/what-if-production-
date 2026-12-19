// BACK TO THE CHIMNEY: too many mince pies; you grab his boots, count to three and pull; soot; the front door; the night of doors; flying over the town.
// CHRISTMAS DAY: asleep in his armchair in his boots, the blanket, Nana eats his breakfast, the present labelled Dad, the theme line, Boxing Day.
// Then the question, and the silent end card for Wednesday's video (the take ends at "Tell me in the comments").
import { W3, THREE, V, C, CK, shot, WHIP, DISS, FADE, sfx, at, tagIn, toScreen, worldOf, walk } from '../common.js';
import { LV, SN, TW, GD } from './world.js';
import { LVX, SNX, FP, chimneyDad, pose, D, KID, SEAT, headTop, headAt, handAt, scr, openDoor } from './sx.js';
import * as F from './fx2d.js';
import { stageCard } from './pfx.js';
import { sparkles } from './zfx.js';
import { zzz, soot, darkBg, label, board, counter, worldMap, machine2d, snowfall, DOO, INK, RED, GREEN, GOLD, CREAM } from './sd2d.js';
import { multi, rewind, kidStairs } from './s1_open.js';
const { mat, cyl, sph } = W3;

const night = () => LV.mood('night');
// a mince pie for the kid's hand on the street
const PIE = new THREE.Group(); PIE.add(W3.at(cyl(0.045, 0.038, 0.025, mat('#c98a4a', 0.8), 16), 0, 0.012, 0)); PIE.add(W3.at(cyl(0.04, 0.04, 0.006, mat('#e0b27a', 0.7), 16), 0, 0.027, 0)); SN.scene.add(PIE); PIE.visible = false;
{ const base = SN.reset; SN.reset = () => { base(); PIE.visible = false; }; }
SN.extras.push(PIE);
const FIRE_FRONT = [FP[0] - 1.0, 0, FP[2]];        // the rug in front of the fireplace

// ======================================================================= k_back: which brings us back to two minutes to midnight, and a dad stuck in a chimney
shot('k_back', LV, (S, t) => {
  const ch = S.c('chimney', 3.06);
  night(); chimneyDad(S.T, t > ch ? 1 : 0.4);
  kidStairs(S, 3, { pose: 'cheeks', face: 'shocked', headYaw: 0.55, look: { x: -0.4, y: 0.1 } });
  return C(S, { p: [-0.3, 1.35, -0.85], p2: [-0.05, 1.3, -0.65], l: [2.55, 0.85, -0.05], f: 44, dof: [0.004, 0.008] });
}, { trans: DISS(0.3), vig: 0.45, over: (ctx, S, t) => {
  rewind(ctx, clamp(1 - t / 0.6), S.T, 'FORWARD');
  tag(ctx, 380, 760, '11:58 pm', 'time', tagIn(t, 0.6), { rot: -0.04 });
} });
sfx('whoosh', at('k_back', null, 0.0), -26, { a: { d: 0.6, lo: 300, hi: 3000, peak: 0.5 } }); sfx('thump', at('k_back', 'chimney', 0.0), -25, { a: { f0: 110, f1: 55, d: 0.12 } }); sfx('rustle', at('k_back', 'chimney', 0.1), -29, { seed: 701 });

// ======================================================================= k_pies: too many mince pies; going for hours; not even halfway round the world
function progress(ctx, x, y, p, k, txt) {
  if (!board(ctx, x, y, 760, 200, p, { rot: 0.02 })) return; const e = E.outBack(clamp(p / 0.4));
  ctx.save(); ctx.translate(x, y); ctx.scale(e, e); label(ctx, 0, -40, txt, 46, INK, 'center', 'Montserrat', 900);
  ctx.fillStyle = '#e9e2d6'; rr(ctx, -320, 0, 640, 52, 26); ctx.fill(); ctx.fillStyle = RED; rr(ctx, -320, 0, Math.max(52, 640 * k), 52, 26); ctx.fill();
  label(ctx, 0, 92, Math.round(k * 100) + '%', 40, RED, 'center', 'Montserrat', 900); ctx.restore();
}
shot('k_pies', LV, (S, t) => {
  night(); chimneyDad(S.T, 0.7);
  return C(S, { p: [0.75, 1.5, 1.1], p2: [0.85, 1.48, 0.95], l: [2.6, 1.3, -0.8], f: 46, dof: [0.003, 0.006] });
}, { trans: WHIP(1), vig: 0.45, over: (ctx, S, t) => {
  const hr = S.c('hours', 1.96), hf = S.c('half', 3.68);
  // the x-ray of the chimney, with the belly full of mince pies
  LVX.fire.updateMatrixWorld(true);
  const a = toScreen(LVX.fire.localToWorld(V([-0.75, 2.6, 0.72]))), b = toScreen(LVX.fire.localToWorld(V([0.75, 1.1, 0.72])));
  const x0 = Math.min(a.x, b.x), w = Math.abs(b.x - a.x), y0 = a.y, h = b.y - a.y, cx = x0 + w / 2, by = y0 + h * 0.72;
  ctx.save(); ctx.globalAlpha = clamp(t / 0.3); ctx.fillStyle = 'rgba(14,22,40,0.82)'; rr(ctx, x0, y0, w, h, 10); ctx.fill();
  ctx.fillStyle = '#C42F2A'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(cx + Math.sin(S.T * 9) * 3, by, w * 0.27, h * 0.21, 0, 0, TAU); ctx.fill(); ctx.stroke();
  const n = Math.min(14, Math.floor(t * 4)); for (let i = 0; i < n; i++) { ctx.save(); ctx.translate(cx - w * 0.17 + (i % 5) * w * 0.085, by - h * 0.1 + Math.floor(i / 5) * h * 0.07); DOO.pie(ctx, w * 0.09); ctx.restore(); }
  ctx.restore();
  tag(ctx, 380, 250, 'Too many mince pies', 'problem', tagIn(t, 0.3), { rot: -0.04 });
  if (t > hr && t < hf) tag(ctx, 380, 360, 'Hours', 'time', tagIn(t, hr), { rot: 0.03 });
  if (t > hf) progress(ctx, 1380, 820, (t - hf) / 0.4, 0.42 * E.out3(clamp((t - hf - 0.2) / 1.0)), 'Round the world');
} });
for (let i = 0; i < 8; i++) sfx('pop', at('k_pies', null, 0.25 + i * 0.25), -36, { a: { f0: 500 + i * 50, f1: 900, d: 0.04 } }); sfx('whoosh', at('k_pies', 'half', 0.0), -30, { a: { d: 0.8, lo: 400, hi: 1200, peak: 0.4 } });

// ======================================================================= k_pull: you grab his boots, count to three, and pull
shot('k_pull', LV, (S, t) => {
  const gr = S.c('grab', 2.62), ct = S.c('count', 4.05), pl = S.c('pull', 5.3);
  night(); chimneyDad(S.T, t < gr ? 0.6 : 0.15);
  const w = walk(t, 0.2, gr - 0.1, [2.4, 0, 0.6], [2.2, 0, -0.45], 7);
  const pulling = t > pl - 0.05;
  pose(LV.kid, KID, { pos: w.pos, ry: t < gr - 0.1 ? w.ry : 2.14, walk: w.walk, T: S.T, pose: t > gr - 0.2 ? { l: [0.25, -1.45, -0.25], r: [0.25, -1.45, -0.25] } : 'relax', face: pulling ? 'determined' : t > gr ? 'determined' : 'neutral',
    lean: 0, leanZ: 0, headPitch: t > gr ? -0.05 : 0 });
  if (pulling) LV.kid.body.rotation.z = 0.22 * Math.min(1, (t - pl + 0.05) / 0.25) + Math.sin(S.T * 18) * 0.02;
  if (t < gr - 0.15) return C(S, { p: [0.4, 1.45, 1.3], p2: [0.6, 1.4, 1.0], l: [2.3, 0.85, -0.4], f: 42, dof: [0.003, 0.006] });
  LVX.chair.visible = false;
  return C(S, { p: [0.95, 0.95, -1.85], p2: [1.05, 0.92, -1.75], l: [2.6, 0.85, -0.8], f: 32, t0: gr, dof: [0.005, 0.008], kick: [pl, 6, 0.5] });
}, { trans: DISS(0.3), vig: 0.45, over: (ctx, S, t) => {
  const gr = S.c('grab', 2.62), ct = S.c('count', 4.05), pl = S.c('pull', 5.3);
  if (t > gr) tag(ctx, 380, 250, 'Grab', 'fact', tagIn(t, gr), { rot: -0.04 });
  if (t > ct && t < pl) { const n = 1 + Math.min(2, Math.floor((t - ct) / ((pl - ct) / 3))); const k = ((t - ct) / ((pl - ct) / 3)) % 1; ctx.save(); ctx.globalAlpha = 1 - k * 0.6; ctx.translate(960, 420); ctx.scale(1 + k * 0.3, 1 + k * 0.3); ctx.font = '900 260px Rubik, Montserrat'; ctx.textAlign = 'center'; ctx.lineWidth = 34; ctx.strokeStyle = '#120c08'; ctx.lineJoin = 'round'; ctx.strokeText(String(n), 0, 0); ctx.fillStyle = GOLD; ctx.fillText(String(n), 0, 0); ctx.restore(); }
  if (t > pl) { stamp(ctx, 960, 420, 'PULL', (t - pl) / 0.3, RED, -0.1, 1.8); }
} });
sfx('footstep', at('k_pull', null, 0.4), -34, { a: { surface: 'wood' }, seed: 711 }); sfx('footstep', at('k_pull', null, 0.9), -34, { a: { surface: 'wood' }, seed: 712 }); sfx('footstep', at('k_pull', null, 1.5), -34, { a: { surface: 'wood' }, seed: 713 });
sfx('rustle', at('k_pull', 'grab', 0.0), -28, { seed: 714 }); for (let i = 0; i < 3; i++) sfx('click', at('k_pull', 'count', i * 0.4), -28, { a: { f: 1100 - i * 100, d: 0.04 } });
sfx('whoosh', at('k_pull', 'pull', 0.0), -26, { a: { d: 0.4, lo: 300, hi: 2000 } });

// ======================================================================= k_pop: he pops out in a cloud of soot; he looks at you; you look at him; then you open the front door
const M_POP = multi(LV);
shot('k_pop', M_POP, (S, t) => {
  const lk = S.c('look', 2.91), bk = S.c('back', 4.51), dr = S.c('door', 6.03);
  if (t < dr - 0.1) {
    M_POP.use(LV); night();
    const pp = clamp((t - 0.15) / 0.35);
    if (t < 0.15) chimneyDad(S.T, 1);
    else { const P = LV.dad; P.root.visible = true; P.root.scale.setScalar(P.baseScale);
      P.set({ pos: [lerp(FP[0] - 0.3, FP[0] - 1.25, E.out3(pp)), 0.6 * (1 - E.out3(pp)) + Math.sin(pp * Math.PI) * 0.25, FP[2] + 0.05], ry: -Math.PI / 2, seated: pp >= 1, T: S.T, pose: t > lk ? 'shrug' : 'cheer', face: t > lk ? 'smug' : 'surprised', headYaw: t > lk ? -0.3 : 0 }); }
    pose(LV.kid, KID, { pos: [1.35, 0, -0.35], ry: Math.PI / 2 + 0.3, seated: true, T: S.T, pose: 'relax', face: t > bk ? 'happy' : 'surprised', headYaw: 0, look: { x: 0, y: 0 } });
    if (t < lk - 0.1) return C(S, { p: [0.2, 1.3, 0.9], p2: [0.3, 1.25, 0.75], l: [2.0, 0.7, -0.7], f: 40, dof: [0.003, 0.006], kick: [0.2, 9, 0.5] });
    LV.dad.root.updateMatrixWorld(true); LV.kid.root.updateMatrixWorld(true);
    if (t < bk - 0.1) { const h = worldOf(LV.dad.headG); return C(S, { p: [h.x - 1.15, h.y + 0.05, h.z + 0.55], l: [h.x, h.y - 0.05, h.z], f: 32, t0: lk, dof: [0.01, 0.014] }); }
    const h = worldOf(LV.kid.headG); return C(S, { p: [h.x + 0.95, h.y + 0.1, h.z + 0.3], l: [h.x, h.y - 0.03, h.z], f: 32, t0: bk, dof: [0.01, 0.014] });
  }
  M_POP.use(SN); SN.mood('night'); SNX.snow.visible = true;
  const op = E.io2(clamp((t - dr) / 0.7)); openDoor(op);
  D(SN.dad, { pos: [6.6, 0.14, -2.75 + 0.45 * op], ry: 0.1, T: S.T, pose: 'relax', face: 'happy' });
  pose(SN.you, KID, { pos: [7.15, 0.14, -2.55 + 0.4 * op], ry: -0.2, T: S.T, pose: 'relax', face: 'happy', headYaw: -0.5 });
  return C(S, { p: [5.2, 1.5, 2.2], p2: [5.4, 1.45, 1.8], l: [6.7, 1.2, -2.6], f: 38, t0: dr, dof: [0.003, 0.006] });
}, { trans: DISS(0.2), vig: 0.45, over: (ctx, S, t) => {
  const lk = S.c('look', 2.91), bk = S.c('back', 4.51), dr = S.c('door', 6.03);
  if (t < dr) { const c = { x: 1040, y: 560 }; soot(ctx, c.x, c.y, (t - 0.12) / 2.2, 1.6, 9); if (t < 0.6) F.flash(ctx, clamp(1 - (t - 0.15) / 0.3) * (t > 0.15 ? 0.3 : 0), '#ffffff'); if (t > 0.5 && t < lk) tag(ctx, 380, 250, 'POP', 'problem', tagIn(t, 0.5), { rot: -0.04 }); }
  if (t > dr) { snowfall(ctx, S.T, 0.8); tag(ctx, 1460, 250, 'The front door', 'fact', tagIn(t, dr + 0.2), { rot: 0.03 }); }
} });
sfx('pop', at('k_pop', null, 0.15), -20, { a: { f0: 200, f1: 600, d: 0.12 } }); sfx('thump', at('k_pop', null, 0.5), -21, { a: { f0: 80, f1: 40, d: 0.35, click_amt: 0.5 } }); sfx('whoosh', at('k_pop', null, 0.2), -27, { a: { d: 1.4, lo: 300, hi: 1200, peak: 0.3 } });
sfx('click', at('k_pop', 'door', 0.0), -27, { a: { f: 900, d: 0.05, noise: 0.6 } }); sfx('whoosh', at('k_pop', 'door', 0.2), -31, { a: { d: 1.0, lo: 300, hi: 900 } });

// ======================================================================= k_doors: for the rest of the night, your dad uses doors; for the first time, you go with him
shot('k_doors', SN, (S, t) => {
  const go = S.c('go', 3.56);
  SN.mood('night'); SNX.snow.visible = true; SNX.sack.visible = true;
  const w = walk(t, 0.0, S.dur, [3.4, 0.14, -1.2], [-3.4, 0.14, -1.2], 8);
  D(SN.dad, { pos: w.pos, ry: -Math.PI / 2, walk: w.walk, T: S.T, pose: 'hold', face: 'happy' });
  SN.dad.root.updateMatrixWorld(true); const sp = worldOf(SN.dad.arms[1].tip); SNX.sack.position.set(sp.x, sp.y - 0.75, sp.z - 0.15); SNX.sack.rotation.set(0, 0, 0.2);
  if (t > go - 0.4) pose(SN.you, KID, { pos: [w.pos[0] + 0.85, 0.14, w.pos[2] + 0.35], ry: -Math.PI / 2, walk: w.walk + 1, T: S.T, pose: 'relax', face: 'laugh', headYaw: -0.4 });
  return C(S, { p: [w.pos[0] - 0.5, 1.5, 3.5], l: [w.pos[0] - 0.3, 1.05, -1.6], f: 40, dof: [0.003, 0.006] });
}, { trans: WHIP(-1), grade: 'night', gamt: 0.22, over: (ctx, S, t) => {
  const go = S.c('go', 3.56); snowfall(ctx, S.T, 0.8);
  tag(ctx, 380, 250, 'Doors', 'fact', tagIn(t, 0.5), { rot: -0.04 });
  if (t > go) tag(ctx, 1460, 250, 'You go too', 'fact', tagIn(t, go), { rot: 0.03 });
} });
for (let i = 0; i < 10; i++) sfx('footstep', at('k_doors', null, 0.3 + i * 0.55), -35, { a: { surface: 'snow' }, seed: 721 + i }); sfx('twinkle', at('k_doors', 'go', 0.1), -30, { seed: 731 });

// ======================================================================= k_help: you hold the list; you read the map; you eat the mince pies
function mapCard(ctx, x, y, p) {
  if (!board(ctx, x, y, 520, 400, p, { rot: 0.04, bg: '#f3ead2' })) return; const e = E.outBack(clamp(p / 0.4));
  ctx.save(); ctx.translate(x, y); ctx.scale(e, e); ctx.rotate(0.04); ctx.strokeStyle = '#c9b48a'; ctx.lineWidth = 10;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(-230, i * 70); ctx.lineTo(230, i * 70 + 20); ctx.stroke(); ctx.beginPath(); ctx.moveTo(i * 90, -180); ctx.lineTo(i * 90 - 20, 180); ctx.stroke(); }
  ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.moveTo(-200, 150); ctx.bezierCurveTo(-120, 0, 40, 120, 180, -130); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(180, -130, 16, 0, TAU); ctx.fill(); ctx.restore();
}
shot('k_help', SN, (S, t) => {
  const mp = S.c('map', 1.7), ea = S.c('eat', 3.08);
  SN.mood('night'); SNX.snow.visible = true;
  pose(SN.you, KID, { pos: [2.0, 0.14, -1.3], ry: 0.25, T: S.T, pose: t > ea ? { l: [0.2, 0, -0.1], r: [0.3, -1.7, -1.5] } : 'hold', face: t > ea ? 'laugh' : 'determined', headPitch: t < ea ? 0.35 : 0, look: { x: 0, y: t < ea ? 0.5 : 0 } });
  SN.you.root.updateMatrixWorld(true); const hp = worldOf(SN.you.arms[1].tip);
  if (t < mp) { SNX.list.visible = true; SNX.list.position.set(hp.x - 0.05, hp.y + 0.1, hp.z + 0.12); SNX.list.rotation.set(-0.5, 0.25, 0); }
  if (t > ea) { PIE.visible = true; PIE.position.set(hp.x, hp.y + 0.02, hp.z + 0.05); }
  const h = worldOf(SN.you.headG);
  return C(S, { p: [h.x + 0.35, h.y + 0.05, h.z + 1.5], p2: [h.x + 0.28, h.y + 0.02, h.z + 1.3], l: [h.x, h.y - 0.2, h.z], f: 34, dof: [0.008, 0.012] });
}, { trans: DISS(0.25), grade: 'night', gamt: 0.22, over: (ctx, S, t) => {
  const mp = S.c('map', 1.7), ea = S.c('eat', 3.08); snowfall(ctx, S.T, 0.7);
  tag(ctx, 380, 250, 'The list', 'fact', tagIn(t, 0.2), { rot: -0.04 });
  if (t > mp && t < ea) { mapCard(ctx, 1400, 480, (t - mp) / 0.4); tag(ctx, 380, 360, 'The map', 'fact', tagIn(t, mp), { rot: 0.03 }); }
  if (t > ea) tag(ctx, 1460, 250, 'The mince pies', 'problem', tagIn(t, ea), { rot: 0.03 });
} });
sfx('paper', at('k_help', null, 0.2), -30, { seed: 741 }); sfx('paper', at('k_help', 'map', 0.0), -28, { seed: 742 }); sfx('pop', at('k_help', 'eat', 0.1), -30, { a: { f0: 300, f1: 600, d: 0.06 } });

// ======================================================================= k_fly: over your school, over Nana's house, over the whole country, glowing in the dark
const NANA_HOUSE = [-9.6, 1.2, 6.4];
shot('k_fly', TW, (S, t) => {
  const na = S.c('nana', 2.14), co = S.c('country', 3.7);
  const u = t / S.dur; TW.team.position.set(lerp(2, -14, u), 9 + Math.sin(S.T) * 0.3, lerp(-12, 8, u)); TW.team.rotation.y = 2.2; TW.team.setT(S.T, 1, 1);
  D(TW.dad, { pos: [-0.35, 0.62, -0.2], ry: Math.PI / 2, T: S.T, seated: true, pose: 'table', face: 'happy' });
  pose(TW.you, TW.you.baseScale * KID, { pos: [-0.35, 0.62, 0.32], ry: Math.PI / 2, T: S.T, seated: true, pose: 'cheer', face: 'laugh' });
  const tp = TW.team.position, up = E.io2(clamp((t - co) / (S.dur - co)));
  return C(S, { p: [tp.x + 6 + up * 6, tp.y + 4 + up * 40, tp.z + 7 + up * 20], l: [tp.x, tp.y - 2 - up * 8, tp.z], f: 40 + up * 6 });
}, { trans: DISS(0.3), grade: 'night', gamt: 0.15, over: (ctx, S, t) => {
  const na = S.c('nana', 2.14), co = S.c('country', 3.7);
  if (t < na) { const s = scr(TW.school, [0, 1.5, 0]); ring(ctx, s.x, s.y, 160, 90, (t - 0.3) / 0.4, GOLD); tag(ctx, 380, 250, 'Your school', 'fact', tagIn(t, 0.4), { rot: -0.04 }); }
  if (t > na && t < co) { const s = toScreen(V(NANA_HOUSE)); ring(ctx, s.x, s.y, 90, 70, (t - na) / 0.4, GOLD); tag(ctx, 380, 250, "Nana's house", 'fact', tagIn(t, na), { rot: -0.04 }); }
  if (t > co) { ctx.save(); ctx.globalAlpha = clamp((t - co) / 0.8) * 0.7; const r = mulberry(17); for (let i = 0; i < 220; i++) { ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.arc(r() * W, H * 0.25 + r() * H * 0.75, 1.5 + r() * 2.5, 0, TAU); ctx.fill(); } ctx.restore(); tag(ctx, 1460, 250, 'The whole country', 'fact', tagIn(t, co + 0.3), { rot: 0.03 }); }
} });
sfx('whoosh', at('k_fly', null, 0.1), -27, { a: { d: 2.4, lo: 200, hi: 900, peak: 0.4 } }); for (let i = 0; i < 6; i++) sfx('twinkle', at('k_fly', null, 0.5 + i * 1.0), -35, { seed: 751 + i }); sfx('whoosh', at('k_fly', 'country', 0.1), -28, { a: { d: 3.0, lo: 1200, hi: 200, peak: 0.6 } });

// ======================================================================= CHRISTMAS DAY
const dadChair = (S, st = {}) => { LV.dad.setOutfit('suit'); const s = LVX.seat(); return D(LV.dad, { pos: s, ry: LVX.chair.rotation.y, seated: true, T: S.T, pose: 'relax', face: 'asleep', headRoll: 0.3, headPitch: 0.25, sq: 1 + Math.sin(S.T * 1.4) * 0.015, ...st }); };
const chairCam = (S, o = {}) => { const s = LVX.seat(); return C(S, { p: [s[0] - 1.6, 1.4, s[2] + 1.9], p2: [s[0] - 1.4, 1.35, s[2] + 1.65], l: [s[0], 0.9, s[2]], f: 40, dof: [0.003, 0.006], ...o }); };
shot('x_label', LV, (S, t) => { LV.mood('day'); dadChair(S); return chairCam(S); }, { trans: FADE(0.4), over: (ctx, S, t) => {
  stageCard(ctx, (t - 0.1) / 0.5, 'CHRISTMAS DAY', 'morning', { out: (t - S.dur + 0.3) / 0.3 });
} });
sfx('paper', at('x_label', null, 0.1), -24, { seed: 801 }); sfx('thump', at('x_label', null, 0.2), -26, { a: { f0: 110, f1: 60, d: 0.15 } });

shot('x_asleep', LV, (S, t) => {
  const yo = S.c('yours', 2.94), bt = S.c('boots', 5.28);
  LV.mood('day'); dadChair(S);
  if (t < yo - 0.1) { pose(LV.you, KID, { pos: [-1.6, 0, -1.2], ry: 0.7, T: S.T, pose: 'cheer', face: 'laugh' }); return C(S, { p: [-0.2, 1.4, 1.2], l: [-1.9, 0.8, -1.6], f: 40, dof: [0.003, 0.006] }); }
  if (t < bt - 0.1) return chairCam(S, { t0: yo });
  LV.dad.root.updateMatrixWorld(true); const b = worldOf(LV.dad.legs[0].shoe);
  return C(S, { p: [b.x - 0.9, b.y + 0.55, b.z + 0.9], p2: [b.x - 0.8, b.y + 0.5, b.z + 0.8], l: [b.x, b.y + 0.1, b.z], f: 36, t0: bt, dof: [0.008, 0.012] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const yo = S.c('yours', 2.94), bt = S.c('boots', 5.28);
  if (t < yo) tag(ctx, 1460, 250, "Everyone else's dad", 'fact', tagIn(t, 0.3), { rot: 0.03 });
  else { const h = headTop(LV.dad, 0.15); zzz(ctx, h.x + 20, h.y, S.T, clamp((t - yo) / 0.4), 1.1); tag(ctx, 380, 250, 'Asleep', 'fact', tagIn(t, yo + 0.2), { rot: -0.04 }); }
  if (t > bt) { const b = scr(LV.dad.legs[0].shoe); ring(ctx, b.x + 60, b.y, 240, 150, (t - bt) / 0.4); tag(ctx, 1460, 250, 'Still in his boots', 'problem', tagIn(t, bt + 0.1), { rot: 0.03 }); }
} });
sfx('rustle', at('x_asleep', null, 0.3), -30, { seed: 811 }); sfx('paper', at('x_asleep', null, 0.6), -30, { seed: 812 }); for (let i = 0; i < 3; i++) sfx('whoosh', at('x_asleep', 'yours', 0.3 + i * 1.3), -38, { a: { d: 0.9, lo: 200, hi: 500, peak: 0.6 } });

shot('x_blanket', LV, (S, t) => {
  const ea = S.c('eats', 2.12);
  LV.mood('day'); dadChair(S);
  const s = LVX.seat(), k = E.io2(clamp((t - 0.3) / 1.0));
  LVX.blanket.visible = true; LVX.blanket.position.set(s[0] + 0.25, lerp(1.4, 0.82, k), s[2] + 0.25); LVX.blanket.rotation.set(0.3 * k, LVX.chair.rotation.y, 0);
  D(LV.mum, { pos: [s[0] + 0.55, 0, s[2] + 0.75], ry: -2.51, T: S.T, pose: t < 1.4 ? 'reach' : 'hug', face: 'tender' });
  if (t > ea - 0.2) { D(LV.nana, { pos: SEAT(-0.9), ry: -Math.PI / 2 + 0.5, seated: true, T: S.T, pose: 'hold', face: 'smug', bob: Math.abs(Math.sin(S.T * 6)) * 0.01 });
    LV.nana.root.updateMatrixWorld(true); const hp = worldOf(LV.nana.arms[1].tip); LVX.plate.visible = true; LVX.plate.position.set(hp.x, hp.y - 0.02, hp.z); }
  if (t < ea - 0.1) return chairCam(S);
  return C(S, { p: [-1.2, 1.3, 1.6], p2: [-1.1, 1.25, 1.4], l: [0.1, 0.85, -0.9], f: 40, t0: ea, dof: [0.003, 0.006] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const ea = S.c('eats', 2.12);
  tag(ctx, 380, 250, 'A blanket', 'fact', tagIn(t, 0.4), { rot: -0.04 });
  if (t > ea) tag(ctx, 1460, 250, 'His breakfast', 'problem', tagIn(t, ea + 0.1), { rot: 0.03 });
} });
sfx('rustle', at('x_blanket', null, 0.4), -27, { seed: 821 }); sfx('click', at('x_blanket', 'eats', 0.3), -32, { a: { f: 1800, d: 0.02 } }); sfx('click', at('x_blanket', 'eats', 0.8), -33, { a: { f: 1700, d: 0.02 } });

shot('x_present', LV, (S, t) => {
  const lb = S.c('label', 4.36);
  LV.mood('day');
  const g = LVX.dadGift; g.visible = true; g.position.set(-1.75, 0, -1.0); g.rotation.set(0, 0.4, 0);
  pose(LV.you, KID, { pos: [-1.15, 0, -1.35], ry: -1.04, T: S.T, pose: t > 1.5 ? 'reach' : 'relax', face: t > lb ? 'tender' : 'surprised', headPitch: 0.35, look: { x: 0, y: 0.5 } });
  if (t < lb - 0.1) return C(S, { p: [-0.6, 1.3, 1.0], p2: [-0.8, 1.2, 0.7], l: [-1.9, 0.6, -1.3], f: 40, dof: [0.003, 0.006] });
  g.updateMatrixWorld(true); const p = LVX.dadLabel.getWorldPosition(new THREE.Vector3());
  return C(S, { p: [p.x + 0.12, p.y + 0.38, p.z + 0.32], p2: [p.x + 0.1, p.y + 0.3, p.z + 0.25], l: [p.x, p.y, p.z], f: 30, t0: lb, dof: [0.014, 0.018] });
}, { trans: DISS(0.3), over: (ctx, S, t) => {
  const lb = S.c('label', 4.36);
  if (t < lb) tag(ctx, 1460, 250, 'Not down a chimney', 'fact', tagIn(t, 1.0), { rot: 0.03 });
  else { const p = scr(LVX.dadLabel); sparkles(ctx, p.x, p.y, 1.4, (t - lb - 1.0) / 0.9, 831); }
} });
sfx('rustle', at('x_present', null, 1.6), -28, { seed: 832 }); sfx('twinkle', at('x_present', 'label', 1.8), -27, { seed: 833 });

shot('x_answer', LV, (S, t) => {
  const sh = S.c('share', 4.35);
  LV.mood('eve'); dadChair(S); LVX.blanket.visible = true; const s = LVX.seat(); LVX.blanket.position.set(s[0] + 0.25, 0.82, s[2] + 0.25); LVX.blanket.rotation.set(0.3, LVX.chair.rotation.y, 0);
  pose(LV.you, KID, { pos: [s[0] + 0.6, 0, s[2] + 0.55], ry: -2.3, T: S.T, pose: 'hug', face: 'tender', headPitch: 0.1 });
  return chairCam(S, { p: [s[0] - 1.9, 1.35, s[2] + 2.1], p2: [s[0] - 1.5, 1.3, s[2] + 1.75] });
}, { trans: DISS(0.5), grade: 'payoff', gamt: 0.45, over: (ctx, S, t) => {
  const sh = S.c('share', 4.35);
  if (t < sh) tag(ctx, 380, 250, 'Not the secret', 'fact', tagIn(t, 1.2), { rot: -0.04 });
  if (t > sh - 0.2) { darkBg(ctx, 0.5 * clamp((t - sh + 0.2) / 0.5)); worldMap(ctx, 960, 500, 1300, (t - sh + 0.2) / 0.6, { lit: clamp((t - sh) / 1.4), T: S.T }); tag(ctx, 960, 900, 'The whole world', 'fact', tagIn(t, sh + 0.4), { rot: -0.02 }); }
} });
sfx('twinkle', at('x_answer', 'share', 0.1), -28, { seed: 841, a: { down: 1 } }); for (let i = 0; i < 5; i++) sfx('twinkle', at('x_answer', 'share', 0.6 + i * 0.4), -37, { seed: 842 + i });

shot('x_boxing', LV, (S, t) => {
  const yo = S.c('yours', 4.61);
  LV.mood('day'); LV.dad.setOutfit('jumper'); LV.dad.hat.visible = false;
  D(LV.dad, { pos: SEAT(0.2), ry: -Math.PI / 2, seated: true, T: S.T, pose: t > yo - 0.2 ? 'hug' : 'relax', face: 'happy', headYaw: 0.3 });
  pose(LV.you, KID, { pos: [SEAT(0)[0] - 0.05, 0.1, SEAT(0)[2] + 0.55 + 0.3], ry: -Math.PI / 2, seated: true, T: S.T, pose: t > yo ? 'hug' : 'cheer', face: 'laugh', headYaw: -0.3 });
  return C(S, { p: [-2.2, 1.3, 1.4], p2: [-1.9, 1.25, 1.1], l: [-0.2, 0.95, 0.1], f: 40, dof: [0.003, 0.006] });
}, { trans: FADE(0.5), grade: 'payoff', gamt: 0.4, over: (ctx, S, t) => {
  const yo = S.c('yours', 4.61);
  tag(ctx, 380, 250, 'Boxing Day', 'time', tagIn(t, 0.4), { rot: -0.04 });
  if (t > yo) { const h = headTop(LV.dad, 0.3); sparkles(ctx, h.x, h.y, 1.5, (t - yo) / 0.9, 851); tag(ctx, 1460, 250, 'All yours', 'fact', tagIn(t, yo + 0.1), { rot: 0.03 }); }
} });
sfx('twinkle', at('x_boxing', 'yours', 0.1), -27, { seed: 852 });

// ======================================================================= z_q: if your dad was Santa, what's the first thing you'd ask him for? Tell me in the comments.
function questionCard(ctx, p, lines) {
  if (!board(ctx, 960, 470, 1300, 420, p, { rot: -0.02 })) return; const e = E.outBack(clamp(p / 0.4));
  ctx.save(); ctx.translate(960, 470); ctx.scale(e, e); ctx.rotate(-0.02); lines.forEach(([t, s, c], i) => label(ctx, 0, -70 + i * 110, t, s, c, 'center', i ? 'Caveat' : 'Montserrat', i ? 700 : 900)); ctx.restore();
}
shot('z_q', LV, (S, t) => {
  LV.mood('eve'); LV.dad.setOutfit('jumper'); LV.dad.hat.visible = false;
  D(LV.dad, { pos: SEAT(0.2), ry: -Math.PI / 2, seated: true, T: S.T, pose: 'relax', face: 'happy', headYaw: 0.3 });
  pose(LV.you, KID, { pos: [SEAT(0)[0] - 0.05, 0.1, SEAT(0)[2] + 0.85], ry: -Math.PI / 2, seated: true, T: S.T, pose: 'think', face: 'happy', headYaw: -0.2 });
  return C(S, { p: [-2.2, 1.3, 1.4], l: [-0.2, 0.95, 0.1], f: 40, dof: [0.02, 0.02] });
}, { trans: DISS(0.4), grade: 'payoff', gamt: 0.35, over: (ctx, S, t) => {
  const ak = S.c('ask', 1.89), cm = S.c('comments', 6.23);
  darkBg(ctx, 0.35 * clamp((t - ak + 0.3) / 0.4));
  questionCard(ctx, (t - ak + 0.2) / 0.5, [['If your dad was Santa...', 72, INK], ["what's the first thing you'd ask for?", 66, RED]]);
  if (t > cm) { ctx.save(); const k = E.outBack(clamp((t - cm) / 0.4)); ctx.translate(960, 820); ctx.scale(k, k); ctx.fillStyle = '#fffdf7'; rr(ctx, -390, -60, 780, 120, 60); ctx.fill(); label(ctx, 0, 18, 'Tell me in the comments', 52, INK, 'center', 'Montserrat', 900); ctx.restore(); }
} });
sfx('pop', at('z_q', 'ask', -0.2), -27, { a: { f0: 400, f1: 900, d: 0.08 } }); sfx('pop', at('z_q', 'comments', 0.0), -28, { a: { f0: 600, f1: 1200, d: 0.06 } });

// ======================================================================= z_next (no voice): Wednesday, Christmas Eve, every card machine says DECLINED
shot('z_next', SN, (S, t) => {
  SN.mood('night'); SNX.snow.visible = true;
  return C(S, { p: [0.8, 1.5, 4.5], p2: [0.3, 1.4, 2.8], l: [0, 1.3, -3.0], f: 40, dof: [0.002, 0.004] });
}, { trans: FADE(0.5), grade: 'night', gamt: 0.2, over: (ctx, S, t) => {
  snowfall(ctx, S.T, 0.8);
  const ev = 1.9, dc = 3.6;
  if (t < ev + 0.3) { ctx.save(); ctx.globalAlpha = 1 - clamp((t - ev + 0.2) / 0.4);
    tag(ctx, 380, 220, 'Next video: Wednesday', 'time', tagIn(t, 0.2), { rot: -0.04 });
    tag(ctx, 380, 330, 'Christmas Eve', 'time', tagIn(t, 0.7), { rot: 0.03 }); ctx.restore(); }
  if (t > ev) { darkBg(ctx, 0.5 * clamp((t - ev) / 0.4)); const r = mulberry(61), n = Math.floor(E.out2(clamp((t - ev) / 1.6)) * 30);
    for (let i = 0; i < 30; i++) { const x = 190 + (i % 10) * 172 + (r() - 0.5) * 30, y = 260 + Math.floor(i / 10) * 230 + (r() - 0.5) * 24; if (i >= n) continue; machine2d(ctx, x, y, 0.8, t > dc + i * 0.012, (t - ev - i * 0.05) / 0.3); } }
  if (t > dc) { grade(ctx, 'tension', clamp((t - dc) / 0.3) * 0.6); stamp(ctx, 960, 480, 'DECLINED', (t - dc - 0.2) / 0.35, '#ff5a4a', -0.06, 2.0); }
  if (t > dc + 1.0) { const k = clamp((t - dc - 1.0) / 0.5); ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = 'rgba(16,10,6,0.85)'; rr(ctx, 160, 800, 1600, 160, 22); ctx.fill(); ctx.restore();
    ctx.save(); ctx.globalAlpha = k; label(ctx, 960, 866, 'What if every card stopped working on Christmas Eve?', 46, '#fffdf7', 'center', 'Montserrat', 800); label(ctx, 960, 930, 'New video on Wednesday', 48, GOLD); ctx.restore(); }
  F.flash(ctx, 0, '#000');
} });
sfx('twinkle', at('z_next', null, 0.2), -30, { seed: 901 });
for (let i = 0; i < 12; i++) sfx('beep', at('z_next', null, 2.0 + i * 0.15), -34 + (i % 3), { a: { f: 1700 + (i % 4) * 90, d: 0.05 } });
sfx('thump', at('z_next', null, 3.6), -21, { a: { f0: 70, f1: 32, d: 0.6, click_amt: 0.4 } }); for (let i = 0; i < 3; i++) sfx('beep', at('z_next', null, 3.75 + i * 0.22), -26, { a: { f: 420, d: 0.16 } });
