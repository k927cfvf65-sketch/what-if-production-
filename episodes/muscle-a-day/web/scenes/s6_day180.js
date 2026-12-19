// DAY 180 (midsummer): nearly thirteen stone gained; four balls of wool for one sleeve. The desk chair (tested to 110 kg)
// slowly sinks to the floor. The lift plate counts 75 kg a person: you're more than one and a half people. You sink in the pool
// and walk along the bottom. Bones get stronger only slowly (most of the skeleton replaced about every ten years).
import { W3, THREE, C, CK, shot, WHIP, DISS, FADE, sfx, at, tagIn, walk } from '../common.js';
import { SN, NR, BR, LF, PL, MS } from './world.js';
import { pose, kid, M, TOPS, POSE, dress, strain, lbPop, headTop, headAt, handAt, inHand, darkBg, F, label, board, INK, RED, GREEN, AMBER, BLUE, CREAM, SNX } from './mx.js';
import { OCH, raceBoard } from './s1_open.js';
const { mat, box, sph, cyl, tex } = W3;

// ---------------------------------------------------------------- extras: a kid in Nana's room, wool and a giant sleeve; swimwear
const D180 = {};
{
  NR.kid = W3.makePerson({ col: '#D8432F', iris: '#6b4a2b', kind: 'hoodie', seed: 3 }); NR.scene.add(NR.kid.root); NR.people = { ...NR.people, kid: NR.kid };
  D180.balls = []; for (let i = 0; i < 4; i++) { const b = W3.sph(0.075, mat('#3f7a4e', 0.95), 16, 12); NR.scene.add(b); D180.balls.push(b); }
  D180.sleeve = new THREE.Group(); NR.scene.add(D180.sleeve);
  const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.9, 20, 1, true), mat('#3f7a4e', 0.95, { side: THREE.DoubleSide, map: tex('sleeveknit', 128, 256, (x, w, h) => { x.fillStyle = '#3f7a4e'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(0,0,0,0.12)'; x.lineWidth = 1.4; for (let yy = 4; yy < h; yy += 8) for (let xx = 0; xx < w; xx += 8) { x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + 4, yy + 5); x.lineTo(xx + 8, yy); x.stroke(); } x.fillStyle = '#f2d36a'; x.fillRect(0, h * 0.5, w, 10); }) }));
  sl.rotation.z = Math.PI / 2; D180.sleeve.add(sl);
  TOPS.swim = { col: '#2E7AB8', tex: tex('swimtop', 512, 256, (x, w, h) => { x.fillStyle = '#2E7AB8'; x.fillRect(0, 0, w, h); x.fillStyle = '#FFD23F'; x.fillRect(0, h * 0.42, w, 14); }) };
  const rN = NR.reset; NR.reset = () => { rN(); D180.balls.forEach(b => (b.visible = false)); D180.sleeve.visible = false; };
}
const summer = () => { SN.mood('day'); SNX.snow.visible = false; SNX.lights.visible = false; SNX.wreaths.visible = false; };

// ======================================================================= e_label: Day one hundred and eighty. Midsummer.
shot('e_label', SN, (S, t) => {
  summer();
  const w = walk(t, 0, S.dur + 2, [-2.4, 0.14, -0.9], [0.0, 0.14, -0.9], 5);
  kid(SN.you, { ...w, T: S.T, face: 'happy', pose: 'relax' }, M[180]);
  return C(S, { p: [1.4, 1.35, 2.8], p2: [1.6, 1.3, 2.6], l: [-1.1, 1.0, -0.9], f: 40, dof: [0.002, 0.004] });
}, { trans: FADE(0.5), over: (ctx, S, t) => { tag(ctx, 120, 210, 'Midsummer', 'time', tagIn(t, S.c('summer', 1.6)), { rot: -0.03 }); } });
sfx('birds', at('e_label', null, 0), -30, { a: { d: 3.5 } }); for (let i = 0; i < 4; i++) sfx('thump', at('e_label', null, 0.3 + i * 0.75), -27, { a: { f0: 60, f1: 35, d: 0.24 } });

// ======================================================================= e_size: You've gained nearly thirteen stone. Nana June's new jumper took four balls of wool... for one sleeve.
shot('e_size', NR, (S, t) => {
  const wl = S.c('wool', 2.6), sv = S.c('sleeve', 5.6);
  pose(NR.nana, { pos: [1.09, 0.1, -0.74], ry: -0.6, seated: true, T: S.T, face: t > sv ? 'smug' : 'tender', pose: 'hold', headPitch: -0.3 });
  kid(NR.kid, { pos: [-0.45, 0, -0.35], ry: 0.25, T: S.T, face: t > sv ? 'surprised' : 'happy', pose: 'relax', headYaw: 0.3 }, M[180]);
  D180.balls.forEach((b, i) => { b.visible = t > wl + i * 0.3; b.position.set(0.55 + i * 0.16, 0.075, -0.2 + (i % 2) * 0.12); });
  D180.sleeve.visible = t > sv - 0.3; D180.sleeve.position.set(0.75, 0.55, -0.45); D180.sleeve.rotation.y = 0.6;
  return C(S, { p: [0.2, 1.35, 2.3], p2: [0.25, 1.3, 2.1], l: [0.35, 0.8, -0.5], f: 44, dof: [0.002, 0.004] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const wl = S.c('wool', 2.6), sv = S.c('sleeve', 5.6);
  const h = headTop(NR.kid, 0.4); lbPop(ctx, h.x, h.y - 40, (t - 0.3) / 0.4, '+180 lb: nearly 13 stone', { size: 44, fade: wl + 0.2 });
  for (let i = 0; i < 4; i++) if (t > wl + i * 0.3) label(ctx, 1240 + i * 90, 820, String(i + 1), 64, '#fffdf7', 'center', 'Rubik', 900);
  if (t > sv) tag(ctx, 1150, 300, 'One sleeve', 'fact', tagIn(t, sv + 0.1), { rot: 0.03 });
} });
sfx('pop', at('e_size', null, 0.35), -24); for (let i = 0; i < 4; i++) sfx('pop', at('e_size', 'wool', i * 0.3), -26, { a: { f0: 500 + i * 80 } }); sfx('knit', at('e_size', null, 0.2), -30, { a: { d: 6 } });

// ======================================================================= e_chair: And something finally breaks. Your desk chair. Office chairs in Europe are tested for people up to 110 kg. You're past that.
const chairAt = (k) => { OCH.visible = true; OCH.position.set(1.7, 0, -0.4); OCH.rotation.y = Math.PI / 2 + 0.25; OCH.userData.sink(k); };
shot('e_chair', BR, (S, t) => {
  const ch = S.c('chair', 2.0), te = S.c('tested', 3.4), pa = S.c('past', 8.6);
  chairAt(0.04 * Math.sin(S.T * 3));
  kid(BR.you, { pos: [1.65, 0.6, -0.35], ry: -Math.PI / 2 + 0.25, seated: true, T: S.T, face: t > pa ? 'worried' : 'neutral', pose: 'type' }, M[180]);
  if (t < te) return C(S, { p: [0.0, 1.3, 1.5], p2: [0.15, 1.25, 1.35], l: [1.6, 0.7, -0.4], f: 40, t1: te, dof: [0.002, 0.004] });
  return C(S, { p: [0.6, 0.55, 0.8], p2: [0.7, 0.5, 0.7], l: [1.7, 0.42, -0.4], f: 38, t0: te, dof: [0.002, 0.005] });
}, { trans: DISS(0.35), over: (ctx, S, t) => {
  const ch = S.c('chair', 2.0), te = S.c('tested', 3.4), pa = S.c('past', 8.6);
  if (t < ch) tag(ctx, 120, 210, 'Something breaks', 'problem', tagIn(t, 0.3), { rot: -0.03 });
  else if (t < te) tag(ctx, 120, 210, 'Your desk chair', 'problem', tagIn(t, ch + 0.1), { rot: -0.03 });
  if (t > te + 0.6) { lbPop(ctx, 1380, 300, (t - te - 0.6) / 0.4, 'Tested up to 110 kg', { size: 48, bg: '#fbf8f1' }); }
  if (t > pa) { lbPop(ctx, 1380, 430, (t - pa) / 0.4, 'You: about 120 kg', { size: 48, bg: '#ff8a6a' }); }
} });
sfx('creak', at('e_chair', null, 0.6), -26, { a: { f: 160 } }); sfx('creak', at('e_chair', 'chair', 0.2), -22, { a: { f: 120 } }); sfx('pop', at('e_chair', 'tested', 0.65), -24); sfx('pop', at('e_chair', 'past', 0.05), -22);

// ======================================================================= e_sink: It doesn't snap. It just slowly sinks... until you're sitting on the floor.
shot('e_sink', BR, (S, t) => {
  const sl = S.c('slow', 1.2), fl = S.c('floor', 3.6);
  const k = E.io2(clamp((t - sl + 0.3) / (fl - sl + 0.6)));
  chairAt(k);
  kid(BR.you, { pos: [1.65, 0.6 - 0.42 * k, -0.35], ry: -Math.PI / 2 + 0.25, seated: true, T: S.T, face: k > 0.15 ? (k > 0.9 ? 'sad' : 'shocked') : 'neutral', pose: k > 0.1 ? 'shrug' : 'type' }, M[180]);
  return C(S, { p: [-0.35, 1.25, 1.75], p2: [-0.2, 1.1, 1.6], l: [1.6, 1.0, -0.35], l2: [1.6, 0.78, -0.35], f: 42, dof: [0.002, 0.004] });
}, { trans: WHIP(-1), over: (ctx, S, t) => {
  const fl = S.c('floor', 3.6);
  if (t > 0.2 && t < 1.6) tag(ctx, 120, 210, 'No snap', 'fact', tagIn(t, 0.2), { rot: -0.03 });
  if (t > fl + 0.2) tag(ctx, 120, 210, 'On the floor', 'problem', tagIn(t, fl + 0.2), { rot: -0.03 });
} });
sfx('hiss', at('e_sink', 'slow', -0.2), -20, { a: { d: 2.6 } }); sfx('thump', at('e_sink', 'floor', 0.15), -20, { a: { f0: 70, f1: 38, d: 0.3 } });

// ======================================================================= e_lift: At the shopping centre, the lift sign assumes every person weighs 75 kg. As far as the lift is concerned... you're more than one and a half people.
shot('e_lift', LF, (S, t) => {
  const hf = S.c('half', 6.4), pp = S.c('people', 8.6);
  LF.setDoors(E.io2(clamp((t - 0.8) / 1.2)));
  kid(LF.you, { pos: [-0.55, 0, -0.9], ry: t > pp ? lerp(Math.PI + 0.2, 0.3, E.io2(clamp((t - pp) / 0.5))) : Math.PI + 0.2, T: S.T, face: t > pp ? 'confused' : 'neutral', pose: 'relax', headYaw: t > 2 && t < hf ? -0.6 : 0, headPitch: t > 2 && t < hf ? 0.15 : 0 }, M[180]);
  pose(LF.people.mum, { pos: [-1.5, 0, -0.35], ry: Math.PI - 0.3, T: S.T, face: 'neutral', pose: 'relax' });
  pose(LF.people.a0, { pos: [-3.4, 0, 0.8], ry: 0.9, T: S.T, walk: S.T * 8, face: 'neutral', pose: 'relax' });
  // first the load plate (camera to the right, clear of you and Mum), then you beside the lift with the board on the left
  if (t < hf) return C(S, { p: [1.4, 1.5, 1.4], p2: [1.45, 1.5, 0.4], l: [0.8, 1.3, -2.4], l2: [1.58, 1.45, -2.5], f: 40, t1: hf, dof: [0.002, 0.004] });
  return C(S, { p: [-0.6, 1.4, 2.9], p2: [-0.65, 1.35, 2.7], l: [-1.3, 1.05, -1.0], f: 40, t0: hf, dof: [0.002, 0.004] });
}, { trans: DISS(0.35), over: (ctx, S, t) => {
  const hf = S.c('half', 6.4), pp = S.c('people', 8.6);
  if (t < hf) { tag(ctx, 120, 210, 'Shopping centre', 'time', tagIn(t, 0.3), { rot: -0.03 }); if (t > 2.6) label(ctx, 960, 800, '600 kg ÷ 8 = 75 kg each', 62, INK, 'center', 'Caveat', 700); }
  else {
    // you, as the lift sees you: one person and a bit
    const k = clamp((t - pp) / 0.8);
    if (board(ctx, 470, 640, 640, 420, (t - hf) / 0.45, { rot: -0.02 })) {
      const fig = (x, f, a) => { ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.rect(x - 70, -150, 140 * f, 320); ctx.clip(); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x, -100, 40, 0, TAU); ctx.fill(); rr(ctx, x - 55, -50, 110, 140, 30); ctx.fill(); ctx.fillRect(x - 45, 80, 32, 90); ctx.fillRect(x + 13, 80, 32, 90); ctx.restore(); };
      fig(-120, 1, 1); fig(60, 0.6, clamp(k * 2)); if (k > 0.5) label(ctx, 0, 200, '= 1.6 people', 60, RED, 'center', 'Montserrat', 900);
      ctx.restore();
    }
  }
} });
sfx('ding', at('e_lift', null, 0.6), -22); sfx('slide', at('e_lift', null, 0.8), -26); sfx('mall', at('e_lift', null, 0), -36, { a: { d: 11 } }); sfx('pop', at('e_lift', 'people', 0.1), -22);

// ======================================================================= e_pool: A hot June weekend, so you go swimming... and you sink. Fat floats. Muscle is denser than water, so it doesn't. You walk along the bottom of the pool like it's the pavement.
shot('e_pool', PL, (S, t) => {
  const sk = S.c('sink', 2.4), ft = S.c('fat', 4.0), mu = S.c('muscle', 5.4), wk = S.c('walk', 9.0);
  PL.ripple(S.T);
  dress(PL.you, TOPS.swim);
  // jump in, drop to the floor (y -2.1), then walk along the bottom
  let pos, face = 'happy', st = 'relax', walkPh;
  const jt = sk - 1.0;
  if (t < jt) pos = [-2.2, 0, -2.1];
  else if (t < jt + 0.5) { const k = (t - jt) / 0.5; pos = [-2.2 + k * 0.4, Math.sin(k * Math.PI) * 0.4 - k * 0.4, lerp(-2.1, -0.3, k)]; st = 'cheer'; }
  else { const k = E.out3(clamp((t - jt - 0.5) / 1.6)); pos = [-1.8, lerp(-0.4, -2.1, k), -0.3]; face = k > 0.3 ? 'surprised' : 'happy'; st = 'cheer'; }
  if (t > wk - 0.3) { const k = clamp((t - wk + 0.3) / (S.dur - wk + 0.3)); pos = [lerp(-1.8, 2.4, k), -2.1, -0.3]; walkPh = t * 6; face = 'smug'; st = 'relax'; }
  kid(PL.you, { pos, ry: t > wk - 0.3 ? Math.PI / 2 : 0.3, T: S.T, walk: walkPh, face, pose: st, leanZ: 0 }, M[180]);
  // a friend floating on the surface
  pose(PL.people.friend, { pos: [0.6, -0.26, -0.5], ry: Math.PI / 2, lean: -1.5, T: S.T, face: 'happy', pose: 'stretch' });
  PL.people.friend.root.position.y = -0.27 + Math.sin(S.T * 1.4) * 0.02;
  if (t < sk) return C(S, { p: [-1.0, 0.4, 3.6], p2: [-1.3, 0.1, 3.4], l: [-2.0, -0.3, -1.0], f: 42, t1: sk, dof: [0.0015, 0.003] });
  return C(S, { p: [-0.2, -0.8, 4.2], p2: [0.6, -0.9, 4.0], l: [-0.4, -1.0, -0.4], l2: [1.0, -1.2, -0.4], f: 46, t0: sk, dof: [0.0015, 0.003] });
}, { trans: WHIP(1), vig: 0.4, over: (ctx, S, t) => {
  const sk = S.c('sink', 2.4), ft = S.c('fat', 4.0), mu = S.c('muscle', 5.4), wk = S.c('walk', 9.0);
  if (t < sk - 1) tag(ctx, 120, 210, 'A hot June weekend', 'time', tagIn(t, 0.3), { rot: -0.03 });
  if (t > ft) { const h = headTop(PL.people.friend, 0.25); tag(ctx, Math.min(h.x + 40, 1150), Math.max(h.y - 120, 120), 'Fat floats', 'fact', tagIn(t, ft + 0.05), { rot: 0.03 }); }
  if (t > mu) tag(ctx, 120, 760, 'Muscle sinks', 'problem', tagIn(t, mu + 0.05), { rot: -0.03 });
  // bubbles from the kid
  if (t > sk - 0.4) { const h = headAt(PL.you, [0.1, 0.1, 0.2]), r = mulberry(9); ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3; for (let i = 0; i < 10; i++) { const ph = (S.T * 0.6 + r()) % 1; const bx = h.x + Math.sin(S.T * 3 + i) * 14 + (r() - 0.5) * 30, by = h.y - ph * 320; if (by < 180) continue; ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.arc(bx, by, 5 + r() * 8, 0, TAU); ctx.stroke(); } ctx.restore(); }
  // a blue underwater wash
  ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = '#4ab0d8'; ctx.fillRect(0, 0, W, H); ctx.restore();
} });
sfx('pool', at('e_pool', null, 0), -32, { a: { d: 14 } }); sfx('splash', at('e_pool', 'sink', -0.55), -16); sfx('underwater', at('e_pool', 'sink', -0.3), -24, { a: { d: 11 } });
sfx('bubbles', at('e_pool', 'sink', 0.2), -26, { a: { d: 3 } }); sfx('pop', at('e_pool', 'fat', 0.05), -26); sfx('pop', at('e_pool', 'muscle', 0.05), -26); for (let i = 0; i < 6; i++) sfx('thump', at('e_pool', 'walk', i * 0.55), -32, { a: { f0: 55, f1: 32, d: 0.25 } });

// ======================================================================= e_bones: Under all that muscle, your bones are being pulled harder than ever. Bones do get stronger when you load them... but slowly. Most of an adult skeleton is only replaced about once every ten years.
export function armXray(ctx, x, y, s, p, T, o = {}) {
  if (p <= 0) return;
  const k = E.outBack(clamp(p / 0.45));
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.02); ctx.scale(k * s, k * s);
  ctx.fillStyle = '#0f2236'; rr(ctx, -330, -250, 660, 500, 24); ctx.fill(); ctx.strokeStyle = '#fbf8f1'; ctx.lineWidth = 10; ctx.stroke();
  // muscle haze (huge) and the bone (thin), with pull arrows at both ends
  ctx.fillStyle = 'rgba(160,200,230,0.28)'; ctx.beginPath(); ctx.ellipse(0, 0, 250, 150, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#eef6ff'; rr(ctx, -270, -24, 540, 48, 24); ctx.fill(); for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * 270, -18, 34, 0, TAU); ctx.arc(sx * 270, 18, 34, 0, TAU); ctx.fill(); }
  if (o.pull) { const j = Math.sin(T * 12) * 6 * o.pull; ctx.strokeStyle = '#ff6a4a'; ctx.fillStyle = '#ff6a4a'; for (const sx of [-1, 1]) F.arrow(ctx, sx * 150, -110, sx * (300 + j), -110, clamp(o.pull), '#ff6a4a', 9); }
  label(ctx, 0, 220, o.cap || 'bone under strain', 46, '#fbf8f1', 'center', 'Caveat', 700);
  ctx.restore();
}
shot('e_bones', SN, (S, t) => {
  summer();
  kid(SN.you, { pos: [0.8, 0.14, -1.0], ry: 0.3, T: S.T, face: 'worried', pose: 'relax' }, M[180]);
  return C(S, { p: [1.4, 1.3, 2.0], l: [0.8, 1.0, -1.0], f: 40, dof: [0.005, 0.014] });
}, { trans: DISS(0.35), vig: 0.5, over: (ctx, S, t) => {
  const sg = S.c('stronger', 4.6), sl = S.c('slowly', 7.2), tn = S.c('ten', 9.0);
  darkBg(ctx, 0.5 * clamp(t / 0.3));
  armXray(ctx, t > tn - 0.3 ? 620 : 960, 520, t > tn - 0.3 ? 0.85 : 1.1, t / 0.4, S.T, { pull: clamp((t - 1.2) / 0.6), cap: t > sl ? 'stronger... slowly' : 'pulled harder than ever' });
  if (t > tn - 0.3) {
    if (board(ctx, 1420, 520, 620, 520, (t - tn + 0.3) / 0.45, { rot: 0.02 })) {
      label(ctx, 0, -150, 'A whole skeleton:', 52, INK, 'center', 'Caveat', 700);
      // ten little calendars filling in
      for (let i = 0; i < 10; i++) { const on = (t - tn) > i * 0.25; const cx = -220 + (i % 5) * 110, cy = -40 + Math.floor(i / 5) * 120; ctx.fillStyle = on ? RED : 'rgba(42,29,20,0.15)'; rr(ctx, cx - 40, cy - 40, 80, 80, 10); ctx.fill(); }
      label(ctx, 0, 220, 'about 10 years', 64, RED, 'center', 'Montserrat', 900);
      ctx.restore();
    }
  }
} });
sfx('whoosh', at('e_bones', null, 0.05), -26); sfx('creak', at('e_bones', null, 1.3), -26, { a: { f: 80 } }); for (let i = 0; i < 10; i++) sfx('tick', at('e_bones', 'ten', i * 0.25), -30, { seed: 20 + i });

// ======================================================================= e_race: Your muscles are winning the race... against everything that holds them together.
shot('e_race', SN, (S, t) => {
  summer();
  kid(SN.you, { pos: [0.8, 0.14, -1.0], ry: 0.3, T: S.T, face: 'worried', pose: 'relax' }, M[180]);
  return C(S, { p: [1.4, 1.3, 2.0], l: [0.8, 1.0, -1.0], f: 40, dof: [0.005, 0.014] });
}, { trans: DISS(0.3), vig: 0.5, over: (ctx, S, t) => {
  darkBg(ctx, 0.35 * clamp(t / 0.3));
  raceBoard(ctx, 960, 560, 1400, 720, t / 0.45, S.T, 0.95, { lanes: ['MUSCLE', 'TENDONS', 'BONES', 'KNEES', 'CLOTHES'], speeds: [1, 0.42, 0.3, 0.36, 0.2], finish: 'DAY 180' });
} });
sfx('whoosh', at('e_race', null, 0.05), -26); sfx('run', at('e_race', null, 0.3), -30, { a: { d: 5 } });
