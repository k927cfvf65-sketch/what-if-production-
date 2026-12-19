// COLD OPEN: Christmas morning. Down the stairs in new pyjamas that are already tight. Everyone puts on a pound at Christmas;
// yours is muscle. Every morning, another one, for a year. A race between your muscles and everything else. The promise
// (the blazer, the chair, the front door) and the question: what breaks first? Day one.
import { W3, THREE, C, CK, shot, WHIP, DISS, FADE, sfx, at, tagIn, walk } from '../common.js';
import { HL, BR, LV, CL, MS } from './world.js';
import { pose, kid, M, TOPS, POSE, dress, strain, lbPop, headTop, headAt, handAt, multi, bigWords, darkBg, F, label, board, INK, RED, GREEN, AMBER, BLUE } from './mx.js';

// ---------------------------------------------------------------- props added to the reused sets (hidden by default)
export const SC = MS.scales(); BR.scene.add(SC);
export const OCH = MS.officeChair(); BR.scene.add(OCH);
{ const r0 = BR.reset; BR.reset = () => { r0(); SC.visible = false; OCH.visible = false; OCH.userData.sink(0); }; }
// a stair position: u = 1 at step 5 (y 1.03), 0 at the floor by the bottom step
export const stairAt = (u) => { const s = HL.STEP, n = u * 5; return [s.x, Math.max(0, n) * s.rise, s.z0 + Math.max(0, n) * s.go - 0.25 * (1 - clamp(n))]; };

// ======================================================================= o_wake: Christmas morning. You come downstairs in your new Christmas pyjamas... and they're already tight.
shot('o_wake', HL, (S, t) => {
  HL.mood('day');
  const st = S.c('stairs', 1.5), ti = S.c('tight', 4.6);
  const u = 1 - clamp((t - st + 0.4) / (ti - st - 0.2));
  const p = stairAt(u), moving = u > 0 && u < 1;
  const look = t > ti ? 1 : 0;
  dress(HL.you, TOPS.pyjamas);
  kid(HL.you, { pos: p, ry: Math.PI - (1 - u) * 0.35, T: S.T, walk: moving ? t * 9 : undefined, face: t > ti + 0.3 ? 'worried' : t > st ? 'happy' : 'sleepy', pose: t > ti ? { l: [0.35, -0.2, -0.9], r: [0.35, -0.2, -0.9] } : 'relax',
    headPitch: look ? -0.45 : 0, headYaw: look ? 0.2 : 0 }, 0.05);
  if (t < ti) return C(S, { p: [0.25, 1.2, 0.1], p2: [0.3, 1.1, 0.15], l: [1.16, 1.6, 2.4], l2: [1.1, 1.0, 1.0], f: 50, t1: ti, dof: [0.002, 0.004] });
  return C(S, { p: [-0.6, 1.25, 0.25], p2: [-0.5, 1.2, 0.3], l: [1.0, 0.95, 0.85], f: 36, t0: ti, dof: [0.002, 0.006] });
}, { trans: undefined, vig: 0.38, over: (ctx, S, t) => {
  const ti = S.c('tight', 4.6);
  tag(ctx, 120, 210, 'Christmas morning', 'time', tagIn(t, 0.3), { rot: -0.03 });
  if (t > ti + 0.2) { const h = headAt(HL.you, [0, -0.42, 0]); strain(ctx, h.x - 110, h.y + 20, 1.2, (t - ti - 0.2) / 0.4, S.T); strain(ctx, h.x + 110, h.y + 20, -1.2, (t - ti - 0.3) / 0.4, S.T); }
} });
sfx('creak', at('o_wake', 'stairs', 0.1), -26, { a: { f: 180 } }); for (let i = 0; i < 5; i++) sfx('step', at('o_wake', 'stairs', 0.2 + i * 0.55), -28, { seed: i });
sfx('stretch', at('o_wake', 'tight', 0.2), -22);

// ======================================================================= o_scale: Everyone puts on a pound at Christmas. Yours is muscle.
shot('o_scale', BR, (S, t) => {
  const y = S.c('yours', 2.0);
  SC.visible = true; SC.position.set(0.35, 0, 0.45); SC.rotation.y = 0.2; SC.userData.setTurn(0.31 + 0.012 * clamp((t - 0.3) / 0.8));
  dress(BR.you, TOPS.pyjamas);
  const flex = clamp((t - y + 0.1) / 0.35);
  kid(BR.you, { pos: [0.35, 0.05, 0.47], ry: 0.25, T: S.T, face: t > y ? 'smug' : 'surprised', pose: 'relax', pose2: POSE.flex, mix: E.io2(flex), headPitch: t < y ? -0.5 : 0.05 }, 0.05);
  if (t < y) return C(S, { p: [0.75, 0.32, 1.5], p2: [0.72, 0.3, 1.38], l: [0.36, 0.2, 0.42], f: 40, t1: y, dof: [0.002, 0.004] });
  return C(S, { p: [0.95, 1.05, 2.1], p2: [0.9, 1.0, 1.95], l: [0.35, 0.95, 0.45], f: 38, t0: y, dof: [0.002, 0.004] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const y = S.c('yours', 2.0);
  if (t < y) lbPop(ctx, 1240, 300, (t - 0.6) / 0.5, '+1 lb');
  else { const h = headTop(BR.you, 0.3); lbPop(ctx, h.x + 260, h.y + 40, (t - y - 0.2) / 0.4, '+1 lb'); stamp(ctx, h.x + 260, h.y + 150, 'MUSCLE', (t - y - 0.5) / 0.5, RED, -0.12, 1.1); }
} });
sfx('creak', at('o_scale', null, 0.35), -24, { a: { f: 240 } }); sfx('pop', at('o_scale', null, 0.65), -22); sfx('whoosh', at('o_scale', 'yours', -0.1), -24); sfx('stamp', at('o_scale', 'yours', 0.55), -18);

// ======================================================================= o_again: And tomorrow morning, you'll wake up with another one. And the morning after that.
shot('o_again', BR, (S, t) => {
  const an = S.c('another', 1.6), af = S.c('after', 3.8);
  const night = (t > an - 0.9 && t < an - 0.1) || (t > af - 0.9 && t < af - 0.1);
  BR.mood(night ? 'night' : 'day');
  for (const [k, c] of Object.entries(BR.clocks)) c.visible = false; BR.clock.visible = !night; if (night) BR.clocks['0:00'].visible = true;
  const up = t < an ? 0 : t < af ? 1 : 2, sit = night ? 0 : clamp(((t - (up === 0 ? 0 : up === 1 ? an : af)) - 0.1) / 0.5);
  dress(BR.you, TOPS.pyjamas);
  // asleep: lying on top of the mattress, head on the pillow; awake: sitting up against the headboard, stretching
  if (night) kid(BR.you, { pos: [-0.95, 0.62, -0.55], ry: 0, lean: -1.5, T: S.T, face: 'asleep', pose: 'down' }, M[1] + up * 0.012);
  else kid(BR.you, { pos: [-0.95, 0.24, -1.6], ry: 0, T: S.T, seated: true, face: sit > 0.6 ? 'happy' : 'sleepy', pose: sit > 0.4 ? 'stretch' : 'down' }, M[1] + up * 0.012);
  BR.duvet.position.set(0, 0.62, 0.18);
  return C(S, { p: [0.65, 1.25, 0.9], p2: [0.5, 1.2, 0.75], l: [-0.9, 0.8, -1.4], f: 42, dof: [0.002, 0.004] });
}, { trans: DISS(0.4), over: (ctx, S, t) => {
  const an = S.c('another', 1.6), af = S.c('after', 3.8);
  const h = headTop(BR.you, 0.4);
  const py = Math.max(150, h.y - 30);   // keep the pop inside the frame when you sit up
  lbPop(ctx, h.x + 30, py, (t - 0.2) / 0.4, '+1 lb', { fade: an - 0.9 - 0.2 + 0.5, size: 44 });
  lbPop(ctx, h.x + 30, py, (t - an) / 0.4, '+2 lb', { fade: af - 0.9 - an + 0.5, size: 48 });
  lbPop(ctx, h.x + 30, py, (t - af) / 0.4, '+3 lb', { size: 52 });
  F.calendar(ctx, 1560, 300, clamp(t / 0.4), 'DEC', 2026, t < an ? 25 : t < af ? 26 : 27, 1, { w: 330 });
} });
sfx('beep', at('o_again', 'another', 0.0), -30, { a: { f: 1200, d: 0.08 } }); sfx('pop', at('o_again', 'another', 0.05), -24); sfx('beep', at('o_again', 'after', 0.0), -30, { a: { f: 1200, d: 0.08 } }); sfx('pop', at('o_again', 'after', 0.05), -23);

// ======================================================================= o_rule: One more pound of muscle, every single day, for a whole year. No gym. No protein shakes. It just happens.
shot('o_rule', LV, (S, t) => {
  const g = S.c('gym', 4.6), sh = S.c('shakes', 5.6), ha = S.c('happens', 7.0);
  dress(LV.you, TOPS.pyjamas);
  kid(LV.you, { pos: [0.2, 0, 0.6], ry: -0.15, T: S.T, face: t > ha ? 'happy' : t > g ? 'smug' : 'neutral', pose: t > ha ? 'shrug' : t > g ? 'cross' : 'relax' }, 0.05);
  return C(S, { p: [1.0, 1.05, 2.9], p2: [0.85, 1.0, 2.6], l: [0.0, 0.95, 0.4], f: 40, dof: [0.002, 0.004] });
}, { trans: WHIP(-1), vig: 0.45, over: (ctx, S, t) => {
  const g = S.c('gym', 4.6), sh = S.c('shakes', 5.6), ha = S.c('happens', 7.0);
  darkBg(ctx, 0.25 * clamp(t / 0.4));
  bigWords(ctx, [['+1 LB OF MUSCLE', '#FFD23F', 104], ['EVERY DAY.', '#fffdf7', 132]], (t - 0.2) / 0.8, 90, 220);
  // no gym, no shakes: icons crossed out
  const icon = (x, y, p, draw) => { if (p <= 0) return; const k = E.outBack(clamp(p / 0.35)); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = '#fbf8f1'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 92, 0, TAU); ctx.fill(); ctx.stroke(); draw(); ctx.restore(); };
  icon(1450, 660, (t - g) / 0.4, () => { ctx.fillStyle = INK; ctx.fillRect(-52, -8, 104, 16); for (const s of [-1, 1]) { rr(ctx, s * 52 - 12, -36, 24, 72, 6); ctx.fill(); rr(ctx, s * 70 - 8, -26, 16, 52, 5); ctx.fill(); } });
  F.cross(ctx, 1450, 660, 100, (t - g - 0.2) / 0.3);
  icon(1700, 660, (t - sh) / 0.4, () => { ctx.fillStyle = '#4F86C6'; rr(ctx, -30, -40, 60, 86, 10); ctx.fill(); ctx.fillStyle = INK; rr(ctx, -34, -58, 68, 22, 6); ctx.fill(); ctx.fillStyle = '#fbf8f1'; ctx.font = '900 20px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('PRO', 0, 10); });
  F.cross(ctx, 1700, 660, 100, (t - sh - 0.2) / 0.3);
  if (t > ha) tag(ctx, 1380, 860, 'It just happens', 'fact', tagIn(t, ha + 0.1), { rot: 0.03 });
} });
sfx('whoosh', at('o_rule', null, 0.2), -22); sfx('thump', at('o_rule', null, 0.5), -22, { a: { f0: 90, f1: 45, d: 0.3 } });
sfx('pop', at('o_rule', 'gym', 0.05), -22); sfx('scribble', at('o_rule', 'gym', 0.2), -26); sfx('pop', at('o_rule', 'shakes', 0.05), -22); sfx('scribble', at('o_rule', 'shakes', 0.2), -26); sfx('twinkle', at('o_rule', 'happens', 0.1), -26);

// ======================================================================= o_catch: It sounds like a superpower. It's actually a race... between your muscles and every other part of you that has to keep up.
// a race on paper: MUSCLE sprints off; TENDONS, BONES, KNEES, CLOTHES and the CHAIR trail behind
export function raceBoard(ctx, x, y, w, h, p, T, prog, o = {}) {
  if (!board(ctx, x, y, w, h, p, { rot: o.rot ?? -0.015 })) return;
  if (p < 0.4) { ctx.restore(); return; }
  ctx.globalAlpha = clamp((p - 0.4) / 0.3);
  const lanes = o.lanes || ['MUSCLE', 'TENDONS', 'BONES', 'KNEES', 'CLOTHES'], cols = [RED, AMBER, BLUE, GREEN, '#7a5aa8'], speeds = o.speeds || [1, 0.34, 0.22, 0.28, 0.14];
  const lx = -w / 2 + 230, lw = w - 330, lh = (h - 120) / lanes.length, top = -h / 2 + 70;
  ctx.strokeStyle = 'rgba(42,29,20,0.35)'; ctx.lineWidth = 3; ctx.setLineDash([14, 12]);
  for (let i = 0; i <= lanes.length; i++) { const yy = top + i * lh; ctx.beginPath(); ctx.moveTo(lx - 20, yy); ctx.lineTo(lx + lw + 30, yy); ctx.stroke(); }
  ctx.setLineDash([]); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(lx + lw + 30, top - 10); ctx.lineTo(lx + lw + 30, h / 2 - 40); ctx.stroke();
  label(ctx, lx + lw + 30, top - 24, o.finish || 'DAY 365', 34, INK, 'center', 'Montserrat', 900);
  lanes.forEach((nm, i) => {
    if (!nm) return;
    const yy = top + (i + 0.5) * lh, k = clamp(prog * speeds[i]), rx = lx + k * lw;
    label(ctx, lx - 40, yy + 12, nm, 34, cols[i], 'right', 'Montserrat', 900);
    const ph = T * (i ? 9 : 16) + i, bob = Math.abs(Math.sin(ph)) * 6;
    ctx.save(); ctx.translate(rx, yy - bob); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(Math.sin(ph) * 14, 30); ctx.moveTo(0, 8); ctx.lineTo(-Math.sin(ph) * 14, 30); ctx.stroke();
    ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.arc(0, -6, i ? 20 : 26, 0, TAU); ctx.fill(); ctx.stroke();
    if (!i && prog > 0.02) { ctx.strokeStyle = 'rgba(42,29,20,0.5)'; ctx.lineWidth = 4; for (let s = 0; s < 3; s++) { ctx.beginPath(); ctx.moveTo(-40 - s * 16, -14 + s * 9); ctx.lineTo(-62 - s * 16, -14 + s * 9); ctx.stroke(); } }
    ctx.restore();
  });
  ctx.restore();
}
shot('o_catch', LV, (S, t) => {
  const ra = S.c('race', 2.6);
  dress(LV.you, TOPS.pyjamas);
  kid(LV.you, { pos: [0.2, 0, 0.6], ry: 0.1, T: S.T, face: t > ra ? 'worried' : 'happy', pose: t > ra ? 'think' : POSE.flex }, 0.05);
  return C(S, { p: [0.9, 1.15, 2.4], p2: [0.8, 1.1, 2.2], l: [0.1, 1.05, 0.5], f: 42, dof: [0.003, 0.01] });
}, { trans: DISS(0.35), vig: 0.45, over: (ctx, S, t) => {
  const ra = S.c('race', 2.6), re = S.c('rest', 4.7);
  if (t < ra) tag(ctx, 160, 230, 'A superpower?', 'fact', tagIn(t, 0.4), { rot: -0.04 });
  darkBg(ctx, 0.35 * clamp((t - ra + 0.2) / 0.4));
  raceBoard(ctx, 960, 560, 1400, 720, (t - ra + 0.1) / 0.5, S.T, clamp((t - ra - 0.4) / (S.dur - ra - 0.4)) * 0.95, { lanes: t > re ? ['MUSCLE', 'TENDONS', 'BONES', 'KNEES', 'CLOTHES'] : ['MUSCLE', '', '', '', ''] });
} });
sfx('whoosh', at('o_catch', 'race', -0.1), -22); sfx('gun', at('o_catch', 'race', 0.45), -24); sfx('run', at('o_catch', 'race', 0.5), -30, { a: { d: 4 } });

// ======================================================================= o_promise: By the end of January, your school blazer won't go on. By summer, your chair gives up... and by next Christmas, you won't fit through your own front door.
const PROM = multi(CL);
shot('o_promise', PROM, (S, t) => {
  const ch = S.c('chair', 4.0), dr = S.c('door', 7.6);
  if (t < ch) {
    const st = PROM.use(CL); dress(CL.you, TOPS.blazer);
    kid(CL.you, { pos: [0.4, 0, 1.2], ry: -0.3, T: S.T, face: 'worried', pose: POSE.wide, pose2: 'relax', mix: 0.5 + 0.5 * Math.sin(S.T * 5) * 0.4, headPitch: -0.2 }, M[30] + 0.04);
    return C(S, { p: [1.4, 1.2, 3.2], p2: [1.25, 1.15, 2.95], l: [0.3, 1.0, 1.0], f: 40, t1: ch, dof: [0.002, 0.005] });
  }
  if (t < dr) {
    PROM.use(BR); OCH.visible = true; OCH.position.set(1.7, 0, -0.4); OCH.rotation.y = Math.PI / 2 + 0.4;
    const k = E.io2(clamp((t - ch - 0.6) / 1.6)); OCH.userData.sink(k);
    kid(BR.you, { pos: [1.7, 0.6 - 0.3 * k, -0.35], ry: -Math.PI / 2 + 0.4, seated: true, T: S.T, face: k > 0.2 ? 'shocked' : 'neutral', pose: 'type' }, M[180]);
    return C(S, { p: [0.2, 1.15, 1.4], p2: [0.35, 1.05, 1.25], l: [1.6, 0.6, -0.4], f: 42, t0: ch, t1: dr, dof: [0.002, 0.005] });
  }
  PROM.use(HL); HL.mood('evening'); HL.setDoor(1); dress(HL.you, TOPS.xmas);
  kid(HL.you, { pos: [0, 0, -0.1], ry: Math.PI, T: S.T, face: 'shocked', pose: POSE.wide, headYaw: Math.sin(S.T * 3) * 0.1 }, 1);
  return C(S, { p: [0.6, 1.2, -3.6], p2: [0.5, 1.25, -3.2], l: [0, 1.35, 0], f: 42, t0: dr, dof: [0.002, 0.004] });
}, { trans: WHIP(1), over: (ctx, S, t) => {
  const ch = S.c('chair', 4.0), dr = S.c('door', 7.6);
  if (t < ch) { tag(ctx, 120, 210, 'End of January', 'time', tagIn(t, 0.3), { rot: -0.03 }); const h = headAt(CL.you, [0, -0.4, 0]); strain(ctx, h.x - 130, h.y, 1.3, (t - 0.8) / 0.4, S.T); strain(ctx, h.x + 130, h.y, -1.3, (t - 0.9) / 0.4, S.T); }
  else if (t < dr) tag(ctx, 120, 210, 'Summer', 'time', tagIn(t, ch + 0.15), { rot: 0.02 });
  else { tag(ctx, 120, 210, 'Next Christmas', 'time', tagIn(t, dr + 0.15), { rot: -0.03 }); snowFx(ctx, S.T); }
} });
export const snowFx = (ctx, T, a = 0.8) => { ctx.save(); ctx.fillStyle = '#ffffff'; const r = mulberry(77); for (let i = 0; i < 80; i++) { const sp = 40 + r() * 70, x0 = r() * W, ph = r() * 50, s = 1.5 + r() * 3.5; const y = ((T * sp + ph * 40) % (H + 40)) - 20; ctx.globalAlpha = a * (0.45 + r() * 0.5); ctx.beginPath(); ctx.arc(x0 + Math.sin(T * 0.8 + ph) * 30, y, s, 0, TAU); ctx.fill(); } ctx.restore(); };
sfx('rip', at('o_promise', null, 1.2), -24); sfx('hiss', at('o_promise', 'chair', 0.6), -24, { a: { d: 1.6 } }); sfx('thump', at('o_promise', 'chair', 2.2), -22, { a: { f0: 80, f1: 40, d: 0.3 } });
sfx('whoosh', at('o_promise', 'door', -0.1), -22); sfx('thump', at('o_promise', 'door', 0.4), -20, { a: { f0: 70, f1: 38, d: 0.4 } }); sfx('creak', at('o_promise', 'door', 0.9), -24, { a: { f: 150 } });

// ======================================================================= o_start: So... what breaks first? Let's start right here. Day one.
shot('o_start', LV, (S, t) => {
  const he = S.c('here', 2.8), d1 = S.c('day1', 4.2);
  dress(LV.you, TOPS.pyjamas);
  kid(LV.you, { pos: [-1.2, 0, -1.0], ry: 0.55, T: S.T, face: 'happy', pose: t > he ? 'wave' : 'relax' }, M[1]);
  return C(S, { p: [0.9, 1.25, 2.4], p2: [0.4, 1.15, 1.6], l: [-1.4, 0.9, -1.2], f: 44, dof: [0.002, 0.005] });
}, { trans: DISS(0.4), vig: 0.4, over: (ctx, S, t) => {
  const wh = S.c('what', 0.7), he = S.c('here', 2.8);
  const a = t < he ? 1 : clamp(1 - (t - he) / 0.35);
  if (a > 0) { darkBg(ctx, 0.45 * a * clamp((t - wh + 0.3) / 0.3)); ctx.save(); ctx.globalAlpha = a; bigWords(ctx, [['WHAT BREAKS', '#fffdf7', 120], ['FIRST?', '#FFD23F', 150]], (t - wh) / 0.7, 520, 430); ctx.restore(); }
} });
sfx('whoosh', at('o_start', 'what', -0.05), -22); sfx('thump', at('o_start', 'what', 0.25), -22, { a: { f0: 90, f1: 45, d: 0.3 } }); sfx('chime', at('o_start', 'day1', 0), -24);
