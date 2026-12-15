// YouTube thumbnails for this episode, drawn with the episode's own sets and cast (open thumbs.html?render=1, call renderThumb(id)).
// Style: one big expressive character, saturated colour and glow, 2-3 huge outlined words. No brands, logos or real people.
await window.SCENES_READY;
import { W3, THREE, V, C, shot, place, toScreen, worldOf, angTo } from './common.js';
import { BR, KI } from './scenes/world.js';
import { NANA, nanaSit } from './scenes/s1_open.js';
import { BRSCREEN as scr, atDesk } from './scenes/s9_coin.js';
import * as F from './scenes/fx2d.js';

const S0 = (id) => ({ id, t: 1.0, T: 3.0, dur: 2.0, c: (c, fb) => fb, w: (w, n, fb) => fb, words: [] });
const lightsFor = (set) => { const g = new THREE.Group(); set.scene.add(g); g.visible = false; return g; };

// ---------------------------------------------------------------- text and 2D finishing
function bigWords(ctx, x, y, lines, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.05); ctx.transform(1, 0, -0.12, 1, 0, 0);
  ctx.textAlign = o.align || 'left'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  let yy = 0;
  for (const L of lines) {
    yy += L.size * 0.86;
    ctx.font = `900 ${L.size}px Montserrat`;
    // drop: a dark offset copy gives the chunky sticker depth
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
function coin2d(ctx, x, y, r, tilt, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, tilt);
  ctx.fillStyle = '#9a6a12'; ctx.beginPath(); ctx.arc(0, r * 0.16, r, 0, TAU); ctx.fill();
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r); g.addColorStop(0, '#FFF3A8'); g.addColorStop(0.5, '#F3C440'); g.addColorStop(1, '#C88A1A');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(150,95,15,0.8)'; ctx.lineWidth = r * 0.08; ctx.beginPath(); ctx.arc(0, 0, r * 0.74, 0, TAU); ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- A: BACK TO 2006 (smug kid, glowing Future Book, stars)
const LA = lightsFor(BR);
{ const key = new THREE.PointLight('#ffcf6a', 0.7, 3, 2); key.position.set(-0.2, 1.0, 0.45); LA.add(key);
  const rim = new THREE.PointLight('#ff4fd8', 3, 4, 2); rim.position.set(-0.7, 1.7, -1.2); LA.add(rim);
  const rim2 = new THREE.PointLight('#4fd8ff', 2.5, 4, 2); rim2.position.set(0.6, 1.6, -1.1); LA.add(rim2); }
const KA = [-0.12, 0, -0.25], CAMA = [-0.45, 1.02, 1.55];
shot('thumb_a', BR, (S) => {
  BR.mood('night'); BR.ceil.visible = true; BR.stars.visible = true; BR.starM.color.copy(new THREE.Color('#d8ffb0').multiplyScalar(2.6)); LA.visible = true;
  const ry = angTo(KA, CAMA) + 0.15;
  BR.you.root.visible = true; BR.you.set({ pos: KA, ry, T: 3, pose: 'hold', face: 'smug', headRoll: -0.08, headPitch: -0.05, look: { x: 0, y: 0 } });
  const a = worldOf(BR.you.arms[0].hand), b = worldOf(BR.you.arms[1].hand);
  BR.book.visible = true; BR.book.open(1); BR.book.page('money');
  place(BR.scene, BR.book, [(a.x + b.x) / 2 + Math.sin(ry) * 0.06, (a.y + b.y) / 2 + 0.04, (a.z + b.z) / 2 + Math.cos(ry) * 0.06], [Math.PI / 2 - 0.35, ry, 0, 'YXZ'], 1.25);
  return C(S, { p: CAMA, l: [-0.5, 1.0, -0.3], f: 32, dof: [0.004, 0.006] });
}, { grade: 'night', gamt: 0.15, vig: 0 });

// ---------------------------------------------------------------- B: $1 BILLION BY 17? (kid cheering at the desk, coins, Mum shocked)
const LB = lightsFor(BR);
{ const scrL = new THREE.PointLight('#ffd36a', 0.8, 3, 2); scrL.position.set(2.05, 1.15, -0.35); LB.add(scrL);
  const rim = new THREE.PointLight('#6f5bff', 3, 4, 2); rim.position.set(1.2, 1.8, -1.4); LB.add(rim); }
shot('thumb_b', BR, (S) => {
  atDesk(S, { mood: 'night' }); LB.visible = true;
  BR.you.set({ pos: [1.62, 0.11, -0.4], ry: 0.4, seated: true, T: 3, pose: 'cheer', face: 'laugh', headRoll: 0.08, look: { x: 0, y: 0 } });
  scr.draw('thumbB', (x, w, h) => {
    x.fillStyle = '#0f1626'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#3ee07a'; x.lineWidth = 10; x.lineJoin = 'round'; x.beginPath(); x.moveTo(w * 0.08, h * 0.85);
    for (let i = 1; i <= 12; i++) x.lineTo(w * (0.08 + i * 0.07), h * (0.85 - Math.pow(i / 12, 2.6) * 0.72 + Math.sin(i * 2.3) * 0.02)); x.stroke();
  });
  const m = [2.05, 0, -1.55];
  BR.mum.root.visible = true; BR.mum.set({ pos: m, ry: angTo(m, [2.25, 0, 0.85]), T: 3, pose: 'cheeks', face: 'shocked', headRoll: 0.08 });
  return C(S, { p: [2.25, 1.3, 0.85], l: [1.55, 1.1, -0.55], f: 30, dof: [0.004, 0.006] });
}, { grade: 'night', gamt: 0.1, vig: 0 });

// ---------------------------------------------------------------- C: SAVE NANA (the hug, page one, March 2015)
const LC = lightsFor(KI);
{ const warm = new THREE.PointLight('#ffb36a', 0.4, 3, 2); warm.position.set(0.4, 1.4, 0.6); LC.add(warm);
  const rim = new THREE.PointLight('#ff6fa8', 2.5, 4, 2); rim.position.set(-0.9, 1.7, -1.4); LC.add(rim); }
const KID = [-0.42, 0, -0.5], CAMC = [0.05, 1.32, 1.15];
shot('thumb_c', KI, (S) => {
  KI.mood('eve'); LC.visible = true; KI.paper.draw(5);
  KI.pen.visible = false; KI.paper.mesh.visible = false;
  nanaSit(3, { pose: 'table', face: 'happy', headYaw: -0.12, headRoll: 0.1, look: { x: 0, y: 0 } });
  KI.you.root.visible = true; KI.you.set({ pos: KID, ry: angTo(KID, CAMC), T: 3, pose: 'relax', face: 'sad', headRoll: -0.22, headYaw: 0.1, look: { x: 0, y: 0 } });
  KI.book.visible = true; KI.book.open(1); KI.book.page('p1'); place(KI.scene, KI.book, [-0.12, 0.79, 0.02], [0, 0.2, 0], 1.0);
  return C(S, { p: CAMC, l: [-0.5, 1.04, -0.55], f: 30, dof: [0.004, 0.006] });
}, { grade: 'payoff', gamt: 0.3, vig: 0 });

// ---------------------------------------------------------------- finishing per thumbnail
const FIN = {
  thumb_a: (ctx) => {
    punch(ctx, 1.35, 1.1, 1.02);
    const bk = toScreen(BR.book.position); glow(ctx, bk.x, bk.y, 300, 'rgba(255,200,90,0.6)', 0.5);
    vignette(ctx, 0.5);
    bigWords(ctx, 80, 110, [{ t: 'BACK TO', size: 150, col: '#ffffff' }, { t: '2006', size: 300, col: 'gold' }], { rot: -0.06 });
  },
  thumb_b: (ctx) => {
    punch(ctx, 1.35, 1.1, 1.05);
    const r = mulberry(17);
    const hd = toScreen([1.62, 1.12, -0.4]);
    for (let i = 0; i < 30; i++) { const x = r() * 1920, y = r() * 1080; if ((x < 1150 && y < 470) || Math.hypot(x - hd.x, y - hd.y) < 330 || (x > 1480 && y < 620)) continue; coin2d(ctx, x, y, 26 + r() * 44, 0.35 + r() * 0.6, r() * 3); }
    vignette(ctx, 0.45);
    bigWords(ctx, 70, 90, [{ t: '$1 BILLION', size: 190, col: 'gold' }, { t: 'BY 17?', size: 170, col: '#ffffff' }], { rot: -0.05 });
  },
  thumb_c: (ctx) => {
    punch(ctx, 1.3, 1.08, 1.04);
    const p = toScreen([KID[0], 1.08, KID[2]]); F.tears(ctx, 2.0, p.x, p.y + 30, 1);
    const r = toScreen(KI.book.localToWorld(V([0.109, 0.017, -0.033]))); ring(ctx, r.x, r.y, 190, 70, 1);
    vignette(ctx, 0.5);
    bigWords(ctx, 80, 100, [{ t: 'SAVE', size: 190, col: '#ffffff' }, { t: 'NANA', size: 250, col: 'gold' }], { rot: -0.05 });
  },
};
window.renderThumb = (id) => {
  for (const g of [LA, LB, LC]) g.visible = false;
  const ctx = document.getElementById('c').getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1920, 1080);
  SHOTS[id].draw(ctx, S0(id)); ctx.setTransform(1, 0, 0, 1, 0, 0);
  FIN[id](ctx);
};
window.THUMBS_READY = true;
