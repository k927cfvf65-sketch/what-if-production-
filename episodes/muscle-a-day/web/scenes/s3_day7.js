// DAY 7 (New Year's Eve): half a stone. The hoodie splits during the countdown; Nana June will knit a bigger jumper.
// Properly hungry: muscle is 3/4 water and 1/5 protein (90 g of protein a pound, nearly twice an adult's daily amount);
// 1,500 to 2,000 calories for every new pound. Six meals a day; the big shop is gone by the second of January.
import { W3, THREE, C, CK, shot, WHIP, DISS, FADE, sfx, at, tagIn, walk } from '../common.js';
import { LV, KI, MS } from './world.js';
import { pose, kid, M, TOPS, POSE, dress, strain, lbPop, headTop, headAt, handAt, inHand, darkBg, pie, F, label, board, INK, RED, GREEN, AMBER, BLUE, CREAM } from './mx.js';
const { mat, box, sph, cyl, tex } = W3;

// ---------------------------------------------------------------- extras: party hats, Nana's knitting, plates of food, shopping bags
const B7 = {};
{
  const hat = (col) => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 16), mat(col, 0.6)); c.position.y = 0.12; g.add(c); const b = sph(0.025, mat('#f4efe6', 0.8), 8, 6); b.position.y = 0.25; g.add(b); return g; };
  B7.hats = [hat('#C9473A'), hat('#4F86C6'), hat('#E0A93A')];
  B7.knit = MS.knitting('#3f7a4e'); LV.scene.add(B7.knit);
  B7.plates = []; for (let i = 0; i < 6; i++) { const p = MS.plateOf(['breakfast', 'pasta', 'roast'][i % 3]); KI.scene.add(p); B7.plates.push(p); }
  B7.bags = []; for (let i = 0; i < 6; i++) { const b = MS.bag(['#d8b88a', '#c9a878', '#e0c49a'][i % 3]); KI.scene.add(b); B7.bags.push(b); }
  B7.emptyBags = []; for (let i = 0; i < 4; i++) { const b = new THREE.Group(); const m = box(0.26, 0.12, 0.14, mat('#d8b88a', 0.9), 0.01); m.rotation.z = 0.3 * (i % 2 ? 1 : -1); m.position.y = 0.06; b.add(m); KI.scene.add(b); B7.emptyBags.push(b); }
  const rL = LV.reset; LV.reset = () => { rL(); B7.knit.visible = false; B7.hats.forEach(h => { if (h.parent) h.parent.remove(h); }); };
  const rK = KI.reset; KI.reset = () => { rK(); [...B7.plates, ...B7.bags, ...B7.emptyBags].forEach(p => (p.visible = false)); };
}
const hatOn = (P, i) => { const h = B7.hats[i]; P.headG.add(h); h.position.set(0.04, 0.24, 0); h.rotation.z = -0.25; h.visible = true; };
// the TV countdown to midnight (n: number shown, or 'HAPPY NEW YEAR')
const countdown = (n) => LV.tv.screen('cd' + n, (x, w, h) => { x.fillStyle = '#10182e'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd36a'; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (typeof n === 'number') { x.font = '900 220px Montserrat'; x.fillText(String(n), w / 2, h / 2 + 10); } else { x.font = '900 64px Montserrat'; x.fillText('HAPPY', w / 2, h * 0.38); x.fillText('NEW YEAR', w / 2, h * 0.62); } });
// New Year's Eve in the living room: the family by the TV, party hats on
function nye(S, o = {}) {
  LV.mood('night'); LV.tvLight.intensity = 1.6; LV.tree.visible = true; LV.presents.visible = false;
  kid(LV.you, { pos: o.youPos || [-0.9, 0, 0.6], ry: o.youRy ?? -1.2, T: S.T, face: o.face || 'happy', pose: o.pose || 'relax', headYaw: o.yaw || 0 }, o.m ?? M[7]);
  pose(LV.people.mum, { pos: [-0.2, 0, 1.15], ry: -1.6, T: S.T, face: o.mumFace || 'happy', pose: o.mumPose || 'relax' });
  pose(LV.people.nana, { pos: [1.0, 0.11, -0.4], ry: -1.57, T: S.T, seated: true, face: o.nanaFace || 'happy', pose: o.nanaPose || 'table', headYaw: o.nanaYaw ?? 0 });
  hatOn(LV.you, 0); hatOn(LV.people.mum, 1); hatOn(LV.people.nana, 2);
}

// ======================================================================= b_label: Day seven. New Year's Eve. You've put on half a stone.
shot('b_label', LV, (S, t) => {
  countdown(60);
  nye(S, { face: 'happy', pose: 'hips' });
  return C(S, { p: [-2.0, 1.35, 1.9], p2: [-1.85, 1.3, 1.75], l: [0.0, 0.95, 0.3], f: 40, dof: [0.002, 0.004] });
}, { trans: FADE(0.5), over: (ctx, S, t) => {
  const hf = S.c('half', 2.4);
  tag(ctx, 120, 210, 'New Year\'s Eve', 'time', tagIn(t, 0.6), { rot: -0.03 });
  if (t > hf) { const h = headTop(LV.you, 0.45); lbPop(ctx, h.x, h.y - 40, (t - hf) / 0.4, '+7 lb = half a stone', { size: 46 }); }
} });
sfx('crowd', at('b_label', null, 0), -36, { a: { d: 5 } }); sfx('pop', at('b_label', 'half', 0.05), -22);

// ======================================================================= b_hoodie: Your favourite hoodie splits down the back during the countdown. Nana June says she'll knit you a new jumper. A bigger one.
shot('b_hoodie', LV, (S, t) => {
  const nn = S.c('nana', 4.4), bg = S.c('bigger', 7.6);
  const rip = nn - 1.6, n = clamp(10 - Math.floor((t - 0.4) / 0.4), 1, 10);
  countdown(t > rip + 0.4 ? 'new' : n);
  const cheer = t > rip - 0.5 && t < nn;
  nye(S, { youRy: Math.PI - 0.3 + (t > rip ? 0.0 : 0), face: t > rip ? 'shocked' : 'happy', pose: cheer ? 'cheer' : 'relax', yaw: t > rip ? 0.9 : 0, nanaFace: t > nn ? 'smug' : 'laugh', nanaPose: t > nn ? (t > bg ? POSE.wide : 'hold') : 'cheer', mumPose: cheer ? 'cheer' : 'relax' });
  if (t > nn) { inHand(LV.people.nana, B7.knit, 1, [0.02, -0.05, 0.08], [0.3, 0, 0]); B7.knit.visible = t < bg; }
  if (t < nn) return C(S, { p: [-0.6, 1.25, 2.4], p2: [-0.7, 1.2, 2.2], l: [-0.9, 0.95, 0.6], f: 40, t1: nn, dof: [0.002, 0.004] });
  return C(S, { p: [-0.7, 1.3, 1.7], p2: [-0.6, 1.25, 1.55], l: [1.0, 0.8, -0.4], f: 40, t0: nn, dof: [0.002, 0.004] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const nn = S.c('nana', 4.4), bg = S.c('bigger', 7.6), rip = nn - 1.6;
  if (t > rip && t < nn) {
    // the split up the back of the hoodie
    const h = headAt(LV.you, [0, -0.38, -0.02]), k = E.out3(clamp((t - rip) / 0.25));
    ctx.save(); ctx.strokeStyle = '#120c08'; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.beginPath();
    for (let i = 0; i <= 10 * k; i++) { const yy = h.y + i * 22, xx = h.x + (i % 2 ? 12 : -12); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
    ctx.font = '900 110px Rubik'; ctx.textAlign = 'center'; ctx.lineWidth = 16; ctx.strokeText('RRRIP!', h.x + 380, h.y + 40); ctx.fillStyle = '#FFD23F'; ctx.fillText('RRRIP!', h.x + 380, h.y + 40); ctx.restore();
  }
  if (t > nn) tag(ctx, 120, 210, 'Nana June', 'fact', tagIn(t, nn + 0.2), { rot: -0.03 });
  if (t > bg) { const h = headTop(LV.people.nana, 0.3); F.thought(ctx, h.x - 260, h.y - 80, 'BIGGER', (t - bg) / 0.4, { r: 110 }); }
} });
sfx('crowd', at('b_hoodie', null, 0), -34, { a: { d: 4 } });
for (let i = 0; i < 6; i++) sfx('tick', at('b_hoodie', null, 0.4 + i * 0.4), -28, { seed: i });
sfx('rip', at('b_hoodie', 'nana', -1.6), -16); sfx('party', at('b_hoodie', 'nana', -1.1), -26); sfx('laugh', at('b_hoodie', 'nana', -0.6), -30, { seed: 2 }); sfx('pop', at('b_hoodie', 'bigger', 0.1), -22);

// ======================================================================= b_hungry: And you are hungry. Properly hungry.
shot('b_hungry', KI, (S, t) => {
  KI.mood('night');
  kid(KI.you, { pos: [1.2, 0, 0.5], ry: -0.7, T: S.T, face: t > S.c('properly', 1.5) ? 'sad' : 'worried', pose: 'cheeks', headPitch: -0.15 }, M[7]);
  return C(S, { p: [-0.4, 1.2, 2.4], p2: [-0.2, 1.1, 2.0], l: [1.1, 0.9, 0.4], f: 36, dof: [0.002, 0.005] });
}, { trans: DISS(0.35), over: (ctx, S, t) => {
  const h = headAt(KI.you, [0, -0.62, 0.15]);
  // tummy rumble lines
  ctx.save(); ctx.strokeStyle = '#FFD23F'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const ph = S.T * 9 + i; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(ph); ctx.beginPath(); for (let k = 0; k <= 12; k++) { const xx = h.x + 120 + k * 10, yy = h.y - 30 + i * 32 + Math.sin(k * 1.2 + ph) * 8; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
  ctx.restore();
  if (t > S.c('properly', 1.5)) stamp(ctx, h.x + 260, h.y - 220, 'PROPERLY HUNGRY', (t - S.c('properly', 1.5)) / 0.4, RED, -0.08, 0.8);
} });
sfx('rumble', at('b_hungry', null, 0.3), -22); sfx('rumble', at('b_hungry', 'properly', 0.1), -18);

// ======================================================================= b_fact: Muscle is about three-quarters water and one-fifth protein. So every pound you grow needs about 90 g of protein. That's nearly twice what an adult is meant to eat in a whole day... on top of everything else you eat.
shot('b_fact', KI, (S, t) => {
  KI.mood('night');
  kid(KI.you, { pos: [0.15, 0.11, -0.72], ry: 0, T: S.T, seated: true, face: 'neutral', pose: POSE.eat }, M[7]);
  return C(S, { p: [-1.4, 1.4, 2.2], l: [0.15, 0.85, 0.2], f: 40, dof: [0.005, 0.014] });
}, { trans: WHIP(-1), vig: 0.5, over: (ctx, S, t) => {
  const pr = S.c('protein', 4.6), ri = S.c('ri', 8.6), tp = S.c('top', 12.8);
  darkBg(ctx, 0.45 * clamp(t / 0.4));
  // left: what muscle is made of
  if (board(ctx, 560, 540, 760, 700, (t - 0.1) / 0.5, { rot: -0.015 })) {
    const k = clamp((t - 0.5) / 1.2);
    ctx.save(); ctx.translate(0, -40); pie(ctx, 0, 0, 220, 0.75 * k, 1, BLUE); ctx.rotate(TAU * 0.75); pie(ctx, 0, 0, 220, 0.2 * clamp((t - 1.6) / 0.8), 1, RED, 'rgba(0,0,0,0)'); ctx.restore();
    label(ctx, -150, 280, '3/4 water', 54, BLUE); if (t > 1.8) label(ctx, 170, 280, '1/5 protein', 54, RED);
    ctx.restore();
  }
  // right: 90 g in every pound vs the 50 g an adult needs in a day
  if (t > pr - 0.2 && board(ctx, 1380, 540, 760, 700, (t - pr + 0.2) / 0.5, { rot: 0.015 })) {
    const k1 = E.out3(clamp((t - pr) / 0.8)), k2 = E.out3(clamp((t - ri) / 0.8));
    const col = (x, v, k, c, l1, l2) => { ctx.fillStyle = 'rgba(42,29,20,0.12)'; rr(ctx, x - 90, 220 - 400, 180, 400, 12); ctx.fill(); const hh = 400 * v / 90 * k; ctx.fillStyle = c; rr(ctx, x - 90, 220 - hh, 180, Math.max(1, hh), 12); ctx.fill(); if (k > 0.1) label(ctx, x, 220 - hh - 20, v + ' g', 54, c, 'center', 'Montserrat', 900); label(ctx, x, 274, l1, 40, INK); label(ctx, x, 316, l2, 40, INK); };
    col(-160, 90, k1, RED, 'every pound', 'of you');
    if (t > ri - 0.2) col(160, 50, k2, GREEN, 'an adult\'s', 'whole day');
    if (t > ri + 1.0) label(ctx, 0, -250, 'Nearly twice', 60, RED, 'center', 'Caveat', 700);
    ctx.restore();
  }
  if (t > tp) tag(ctx, 1160, 960, 'On top of everything else', 'problem', tagIn(t, tp + 0.1), { rot: -0.02 });
} });
sfx('pop', at('b_fact', null, 0.5), -24); sfx('pop', at('b_fact', null, 1.7), -24); sfx('whoosh', at('b_fact', 'protein', -0.2), -26); sfx('pop', at('b_fact', 'ri', 0.1), -24);

// ======================================================================= b_cal: And building it takes energy. Nobody knows the exact number, but the best estimates come out somewhere around 1,500 to 2,000 calories for every new pound.
shot('b_cal', KI, (S, t) => {
  KI.mood('night');
  kid(KI.you, { pos: [0.15, 0.11, -0.72], ry: 0, T: S.T, seated: true, face: 'happy', pose: POSE.eat, armsAdd: { r: [0, Math.sin(S.T * 6) * 0.25, 0] } }, M[7]);
  B7.plates.slice(0, 3).forEach((p, i) => { p.visible = true; p.position.set(-0.1 + i * 0.25, 0.78, 0.2 + (i % 2) * 0.12); });
  return C(S, { p: [-1.4, 1.4, 2.2], l: [0.15, 0.85, 0.2], f: 40, dof: [0.005, 0.014] });
}, { trans: DISS(0.35), vig: 0.5, over: (ctx, S, t) => {
  const nb = S.c('nobody', 2.2), es = S.c('est', 4.4);
  darkBg(ctx, 0.4 * clamp(t / 0.4));
  if (board(ctx, 960, 540, 1300, 600, (t - 0.1) / 0.5, { rot: -0.01 })) {
    label(ctx, 0, -190, 'Energy to build one pound', 60, INK, 'center', 'Caveat', 700);
    // a scale from 0 to 3,000 kcal with a fuzzy range
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-520, 60); ctx.lineTo(520, 60); ctx.stroke();
    for (let v = 0; v <= 3000; v += 500) { const x = -520 + v / 3000 * 1040; ctx.beginPath(); ctx.moveTo(x, 44); ctx.lineTo(x, 76); ctx.stroke(); label(ctx, x, 124, v.toLocaleString('en-GB'), 36, INK, 'center', 'Montserrat', 700); }
    if (t > nb && t < es) label(ctx, 0, -40, '?', 160, RED, 'center', 'Rubik', 900);
    if (t > es) { const k = E.out3(clamp((t - es) / 0.8)), x0 = -520 + 1500 / 3000 * 1040, x1 = -520 + 2000 / 3000 * 1040, xm = (x0 + x1) / 2; ctx.fillStyle = 'rgba(201,71,58,0.85)'; rr(ctx, lerp(xm, x0, k), 20, (x1 - x0) * k, 80, 14); ctx.fill(); if (k > 0.6) label(ctx, xm, -10, '1,500 – 2,000 kcal', 62, RED, 'center', 'Montserrat', 900); }
    label(ctx, 0, 220, 'per pound of new muscle', 44, INK, 'center', 'Caveat', 700);
    ctx.restore();
  }
} });
sfx('whoosh', at('b_cal', null, 0.1), -26); sfx('chew', at('b_cal', null, 0.6), -32, { a: { d: 5 } }); sfx('pop', at('b_cal', 'est', 0.1), -22);

// ======================================================================= b_meals: So you eat breakfast, lunch and dinner... and then all three again.
shot('b_meals', KI, (S, t) => {
  const ag = S.c('again', 2.6);
  KI.mood('day');
  const n = t < 0.6 ? 1 : t < 1.2 ? 2 : t < ag ? 3 : t < ag + 0.4 ? 4 : t < ag + 0.8 ? 5 : 6;
  B7.plates.forEach((p, i) => { p.visible = i < n; const a = -0.9 + i * 0.36; p.position.set(0.15 + Math.sin(a) * 0.36, 0.78, 0.0 + Math.cos(a) * 0.36); });
  kid(KI.you, { pos: [0.15, 0.11, -0.72], ry: 0, T: S.T, seated: true, face: 'happy', pose: POSE.eat, armsAdd: { r: [0, Math.sin(S.T * 7) * 0.3, 0] } }, M[7]);
  pose(KI.nana, { pos: [-0.8, 0, -0.95], ry: 0.8, T: S.T, face: t > ag ? 'shocked' : 'surprised', pose: 'cheeks' });
  pose(KI.mum, { pos: [1.0, 0, -0.95], ry: -0.8, T: S.T, face: t > ag ? 'shocked' : 'surprised', pose: t > ag ? 'facepalm' : 'cross' });
  return C(S, { p: [0.2, 1.75, 2.1], p2: [0.2, 1.7, 1.9], l: [0.15, 0.8, -0.3], f: 42, dof: [0.002, 0.005] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const ag = S.c('again', 2.6);
  ['Breakfast', 'Lunch', 'Dinner'].forEach((w, i) => { if (t > i * 0.6) tag(ctx, 110 + i * 360, 200 + (i % 2) * 30, w, 'time', tagIn(t, i * 0.6), { rot: -0.03 + i * 0.02 }); });
  if (t > ag) stamp(ctx, 1420, 860, 'AND AGAIN', (t - ag) / 0.4, RED, -0.1, 1.0);
} });
for (let i = 0; i < 3; i++) sfx('clink', at('b_meals', null, 0.05 + i * 0.6), -26, { seed: i }); for (let i = 0; i < 3; i++) sfx('clink', at('b_meals', 'again', 0.05 + i * 0.4), -25, { seed: i + 4 }); sfx('stamp', at('b_meals', 'again', 0.1), -20);

// ======================================================================= b_shop: Mum does the big shop on New Year's Day. By the second of January, it's gone.
shot('b_shop', KI, (S, t) => {
  const g = S.c('gone', 3.0);
  KI.mood('day');
  if (t < g) {
    B7.bags.forEach((b, i) => { b.visible = true; b.position.set(-1.35 + (i % 3) * 0.32, 0.92, -1.75 + Math.floor(i / 3) * 0.05); b.rotation.y = (i % 2) * 0.3; });
    pose(KI.mum, { pos: [-0.7, 0, -0.9], ry: Math.PI - 0.4, T: S.T, face: 'happy', pose: 'hold' });
    kid(KI.you, { pos: [0.7, 0, -0.6], ry: -1.2, T: S.T, face: 'happy', pose: 'relax', headYaw: 0.3 }, M[7]);
    return C(S, { p: [0.9, 1.4, 1.9], p2: [0.85, 1.35, 1.75], l: [-0.4, 1.0, -1.1], f: 42, t1: g, dof: [0.002, 0.004] });
  }
  B7.emptyBags.forEach((b, i) => { b.visible = true; b.position.set(-1.35 + i * 0.32, 0.92, -1.72); b.rotation.y = i * 0.4; });
  pose(KI.mum, { pos: [-0.7, 0, -0.9], ry: 0.4, T: S.T, face: 'shocked', pose: 'cheeks' });
  kid(KI.you, { pos: [0.6, 0, -0.9], ry: -0.9, T: S.T, face: 'smug', pose: 'shrug' }, M[7] + 0.01);
  return C(S, { p: [0.9, 1.4, 1.9], p2: [0.85, 1.35, 1.75], l: [-0.3, 1.0, -1.0], f: 40, t0: g, dof: [0.002, 0.004] });
}, { trans: DISS(0.35), over: (ctx, S, t) => {
  const g = S.c('gone', 3.0);
  if (t < g) tag(ctx, 120, 210, 'New Year\'s Day', 'time', tagIn(t, 0.3), { rot: -0.03 });
  else { F.calendar(ctx, 1560, 330, (t - g) / 0.4, 'JAN', 2027, 2, (t - g - 0.3) / 0.6, { w: 330, first: 4 }); }
} });
sfx('rustle', at('b_shop', null, 0.4), -26, { a: { d: 1.5 } }); sfx('whoosh', at('b_shop', 'gone', -0.15), -24); sfx('rustle', at('b_shop', 'gone', 0.3), -30, { a: { d: 0.6 } });
