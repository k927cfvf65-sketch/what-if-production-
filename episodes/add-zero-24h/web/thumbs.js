// YouTube thumbnails for this episode, drawn with the episode's own sets and cast (open thumbs.html?render=1, call renderThumb(id)).
// Style (same as the last two episodes): one big expressive character, saturated colour and glow, 2-3 huge outlined words. No brands, logos or real people.
await window.SCENES_READY;
import { W3, THREE, V, C, shot, place, toScreen, worldOf, angTo } from './common.js';
import { FI, SN, KI } from './scenes/world.js';
import * as PR from './props.js';
import { PANCAKES, PAN_T, KSEAT, KSEAT_RY, handsAt } from './scenes/s1_open.js';
import { zero, sparkles, headAt, GOLD } from './scenes/zfx.js';

const S0 = (id) => ({ id, t: 1.0, T: 3.0, dur: 2.0, c: (c, fb) => fb, w: (w, n, fb) => fb, words: [] });
const lightsFor = (set) => { const g = new THREE.Group(); set.scene.add(g); g.visible = false; return g; };
const pt = (g, col, I, p, d = 4) => { const l = new THREE.PointLight(col, I, d, 2); l.position.set(...p); g.add(l); return l; };

// ---------------------------------------------------------------- text and 2D finishing
function bigWords(ctx, x, y, lines, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.05); ctx.transform(1, 0, -0.12, 1, 0, 0);
  ctx.textAlign = o.align || 'left'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  let yy = 0;
  for (const L of lines) {
    yy += L.size * 0.86;
    ctx.font = `900 ${L.size}px Montserrat`;
    ctx.fillStyle = '#07060a'; ctx.strokeStyle = '#07060a'; ctx.lineWidth = L.size * 0.2;
    ctx.strokeText(L.t, L.size * 0.05, yy + L.size * 0.07); ctx.fillText(L.t, L.size * 0.05, yy + L.size * 0.07);
    ctx.lineWidth = L.size * 0.17; ctx.strokeText(L.t, 0, yy);
    if (L.col === 'gold') { const g = ctx.createLinearGradient(0, yy - L.size * 0.75, 0, yy); g.addColorStop(0, '#FFF27A'); g.addColorStop(0.55, '#FFD21A'); g.addColorStop(1, '#FFA800'); ctx.fillStyle = g; }
    else ctx.fillStyle = L.col || '#ffffff';
    ctx.fillText(L.t, 0, yy);
    yy += L.gap ?? L.size * 0.12;
  }
  ctx.restore();
}
function glow(ctx, x, y, r, col, a = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
function vignette(ctx, a = 0.55) {
  const g = ctx.createRadialGradient(960, 540, 420, 960, 540, 1150); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080);
}
function punch(ctx, sat = 1.3, con = 1.08, bri = 1.0) {
  const c = document.createElement('canvas'); c.width = 1920; c.height = 1080; c.getContext('2d').drawImage(ctx.canvas, 0, 0);
  ctx.save(); ctx.filter = `saturate(${sat}) contrast(${con}) brightness(${bri})`; ctx.drawImage(c, 0, 0); ctx.restore();
}
// a big glowing gold zero with sparkles
function goldZero(ctx, x, y, s, seed = 1) { glow(ctx, x, y, s * 1.6, 'rgba(255,200,80,0.55)', 0.8); zero(ctx, x, y, s, 1, { glow: 1, spark: true, seed, T: 3 }); sparkles(ctx, x, y, s * 1.6, 0.5, seed, 12); }

// ---------------------------------------------------------------- A: 15 METRES TALL?! (giant on the field, tiny kids looking up)
const LA = lightsFor(FI);
pt(LA, '#ffb04f', 40, [2.5, 9, 2], 20); pt(LA, '#6fa8ff', 30, [-4, 10, -1], 20);
shot('thumb_a', FI, (S) => {
  LA.visible = true; FI.shadowArea(32, [0, 0, -6]);
  const P = FI.you; P.root.visible = true; P.root.scale.setScalar(P.baseScale * 10);
  P.set({ pos: [0, 0, -3], ry: 0.25, T: S.T, pose: 'cheeks', face: 'shocked', headPitch: 0.4, headRoll: 0.06, look: { x: 0, y: 0.45 } });
  FI.kids.forEach((k, i) => { k.root.visible = i < 4; const p = [[3.4, 0, 9.2], [4.3, 0, 8.6], [2.6, 0, 9.9], [5.0, 0, 9.6]][i] || [0, 0, 0];
    k.set({ pos: p, ry: angTo(p, [0, 0, -3]), T: S.T + i, pose: i % 2 ? 'point' : 'cheeks', face: 'shocked', headPitch: -0.6, look: { x: 0, y: -0.6 } }); });
  return C(S, { p: [5.5, 0.7, 15.5], l: [-6.8, 6.4, -3], f: 48 });
}, { vig: 0 });

// ---------------------------------------------------------------- B: £50,000 POCKET MONEY (a note too long for the frame)
const LB = lightsFor(SN);
pt(LB, '#ff6fa8', 3.2, [11.4, 1.8, 0.2]); pt(LB, '#6fd8ff', 2.6, [13.3, 1.7, 0.0]); pt(LB, '#ffd36a', 0.8, [12.3, 1.2, 0.3]);
const BNOTE = PR.banknote(); SN.scene.add(BNOTE); BNOTE.visible = false;
const BP = [12.3, 0.14, -0.9];
shot('thumb_b', SN, (S) => {
  LB.visible = true;
  SN.you.root.visible = true; SN.you.set({ pos: BP, ry: 0.05, T: S.T, pose: 'hold', face: 'laugh', headPitch: 0.05, headRoll: -0.06, look: { x: 0, y: 0 } });
  const h = handsAt(SN.you, -1, [0, 0.02, 0.03]); place(SN.scene, BNOTE, [h.x, h.y + 0.05, h.z + 0.04], [-0.05, 0.05, 0.08, 'YXZ'], 2.4); BNOTE.setZeros(4);
  return C(S, { p: [12.1, 1.12, 0.75], l: [11.75, 1.02, -0.9], f: 40, dof: [0.006, 0.01] });
}, { vig: 0 });

// ---------------------------------------------------------------- C: 30 PANCAKES (a tower taller than you)
const LC = lightsFor(KI);
pt(LC, '#ff8a4f', 2.6, [-0.2, 1.7, 0.9]); pt(LC, '#6f8bff', 2.2, [1.4, 1.6, -0.6]); pt(LC, '#ffd36a', 0.7, [0.5, 1.2, 0.7]);
shot('thumb_c', KI, (S) => {
  KI.mood('day'); LC.visible = true; KI.pen.visible = false; KI.paper.mesh.visible = false;
  KI.you.root.visible = true; KI.you.set({ pos: KSEAT, ry: KSEAT_RY + 0.35, seated: true, T: S.T, pose: 'cheer', face: 'laugh', headPitch: -0.12, headYaw: 0.3, look: { x: 0.3, y: 0.2 } });
  place(KI.scene, PANCAKES, PAN_T, [0, 0, 0], 1.6); PANCAKES.setCount(30);
  return C(S, { p: [-0.35, 1.0, 1.45], l: [0.55, 1.05, 0.3], f: 38, dof: [0.006, 0.01] });
}, { vig: 0 });

// ---------------------------------------------------------------- finishing per thumbnail
const FIN = {
  thumb_a: (ctx) => {
    punch(ctx, 1.35, 1.12, 1.0);
    const h = headAt(FI.you); glow(ctx, h.x, h.y, 520, 'rgba(255,170,80,0.35)', 0.45);
    vignette(ctx, 0.6);
    bigWords(ctx, 70, 90, [{ t: '15 METRES', size: 170, col: '#ffffff' }, { t: 'TALL?!', size: 230, col: 'gold' }], { rot: -0.05 });
  },
  thumb_b: (ctx) => {
    punch(ctx, 1.35, 1.12, 1.02);
    BNOTE.updateMatrixWorld(true); const e = toScreen(worldOf(BNOTE, [BNOTE.len / 2 - 0.05, 0, 0]));
    glow(ctx, e.x, e.y, 360, 'rgba(255,210,90,0.6)', 0.6); sparkles(ctx, e.x, e.y, 300, 0.5, 7, 14);
    vignette(ctx, 0.6);
    bigWords(ctx, 70, 90, [{ t: '£50,000', size: 230, col: 'gold' }, { t: 'POCKET MONEY', size: 120, col: '#ffffff' }], { rot: -0.05 });
  },
  thumb_c: (ctx) => {
    punch(ctx, 1.35, 1.1, 1.03);
    PANCAKES.updateMatrixWorld(true); const p = toScreen(worldOf(PANCAKES, [0, 0.35, 0]));
    glow(ctx, p.x, p.y, 380, 'rgba(255,200,90,0.5)', 0.5);
    vignette(ctx, 0.55);
    bigWords(ctx, 70, 90, [{ t: '3', size: 300, col: '#ffffff' }], { rot: -0.05 });
    goldZero(ctx, 375, 250, 215, 3);
    bigWords(ctx, 70, 390, [{ t: 'PANCAKES', size: 160, col: '#ffffff' }], { rot: -0.05 });
  },
};
window.renderThumb = (id) => {
  for (const g of [LA, LB, LC]) g.visible = false;
  BNOTE.visible = false;
  const ctx = document.getElementById('c').getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1920, 1080);
  SHOTS[id].draw(ctx, S0(id)); ctx.setTransform(1, 0, 0, 1, 0, 0);
  FIN[id](ctx);
};
window.THUMBS_READY = true;
