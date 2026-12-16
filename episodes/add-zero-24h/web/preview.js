// Set and prop previews for this episode, before the narration is timed (open preview.html?render=1, call renderThumb(id)).
// node engine/render/thumbs.cjs add-zero-24h <outdir> <ids...>  with PAGE=preview.html
import { W3, THREE, V, C, shot, place, toScreen, worldOf, angTo } from './common.js';
import { KI, CA, CL, FI, SH } from './scenes/world.js';
import * as PR from './props.js';

const S0 = (id) => ({ id, t: 1.0, T: 3.0, dur: 2.0, c: (c, fb) => fb, w: (w, n, fb) => fb, words: [] });

// ---------------------------------------------------------------- school field
const lineUp = (n = 7) => FI.kids.slice(0, n).forEach((k, i) => { k.root.visible = true; k.set({ pos: [-3.2 + i * 0.62, 0, 0.9 + (i % 2) * 0.08], ry: 0.25, T: 3 + i, pose: i % 3 ? 'down' : 'relax', face: i % 2 ? 'happy' : 'neutral' }); });
shot('pv_field', FI, (S) => {
  lineUp();
  FI.pe.root.visible = true; FI.pe.set({ pos: [2.3, 0, 1.6], ry: -1.9, T: 3, pose: 'hips', face: 'neutral' });
  FI.you.root.visible = true; FI.you.set({ pos: [1.4, 0, 1.45], ry: 0.6, T: 3, pose: 'down', face: 'happy' });
  FI.theo.root.visible = true; FI.theo.set({ pos: [0.5, 0, 1.9], ry: 0.9, T: 3, pose: 'point', face: 'laugh' });
  return C(S, { p: [3.6, 1.55, 7.5], l: [0.2, 1.0, -1.5], f: 36 });
});
const GIANT = [0, 0, -3];
const giant = (S, o = {}) => { const P = FI.you; P.root.visible = true; P.root.scale.setScalar(P.baseScale * 10); P.set({ pos: GIANT, ry: 0.15, T: S.T, pose: 'relax', face: 'shocked', ...o }); };
shot('pv_giant', FI, (S) => {
  FI.shadowArea(32, [0, 0, -6]); giant(S);
  lineUp(); FI.pe.root.visible = true; FI.pe.set({ pos: [2.6, 0, 1.4], ry: -2.6, T: 3, pose: 'cheeks', face: 'shocked', headPitch: -0.5 });
  return C(S, { p: [8.5, 1.3, 17], l: [0, 6.8, -4], f: 40 });
});
shot('pv_view', FI, (S) => {
  FI.shadowArea(32, [0, 0, -12]); giant(S);
  place(FI.scene, FI.pigeon, [1.0, 12.7, -4.6], [0, -1.9, 0]); FI.pigeon.flap(S.T); FI.pigeon.scale.setScalar(1.3);
  return C(S, { p: [0.3, 12.9, -2.2], l: [3, 7.6, -26], f: 46 });
});
shot('pv_chart', FI, (S) => {
  FI.you.root.visible = true; FI.you.set({ pos: [1.25, 0, 1.45], ry: 0.2, T: 3, pose: 'down', face: 'determined' });
  FI.you.root.updateMatrixWorld(true); const top = worldOf(FI.you.headG, [0, FI.you.R, 0]).y; FI.setChart(top / 1.5); FI.marker.position.y = top;
  FI.theo.root.visible = true; FI.theo.set({ pos: [0.35, 0, 1.75], ry: 1.1, T: 3, pose: 'point', face: 'smug' });
  return C(S, { p: [0.9, 1.3, 4.2], l: [1.0, 1.05, 1.2], f: 34, dof: [0.006, 0.008] });
});

// ---------------------------------------------------------------- corner shop
const queue = () => SH.queue.forEach((k, i) => { k.root.visible = true; const z = -0.55 + i * 0.5, x = 0.85 - Math.max(0, i - 4) * 0.42; k.set({ pos: [x, 0, i > 4 ? 1.55 + (i - 5) * 0.05 : z], ry: i > 4 ? Math.PI / 2 - 0.4 : Math.PI / 2 + 0.25, T: 3 + i, pose: i % 3 === 0 ? 'hold' : 'down', face: i % 2 ? 'happy' : 'talk' }); });
shot('pv_shop', SH, (S) => {
  queue();
  SH.keeper.root.visible = true; SH.keeper.set({ pos: [2.35, 0, -0.5], ry: -Math.PI / 2, T: 3, pose: 'table', face: 'confused' });
  SH.setPrice('£10'); SH.tillScreen.setText('£10.00');
  return C(S, { p: [-1.9, 2.2, 3.1], l: [1.0, 0.85, -0.7], f: 40 });
});
shot('pv_counter', SH, (S) => {
  SH.keeper.root.visible = true; SH.keeper.set({ pos: [2.35, 0, -0.5], ry: -Math.PI / 2 + 0.2, T: 3, pose: 'cross', face: 'smug' });
  SH.setPrice('£10'); SH.tillScreen.setText('£10.00');
  SH.queue[0].root.visible = true; SH.queue[0].set({ pos: [0.85, 0, -0.35], ry: Math.PI / 2 + 0.2, T: 3, pose: 'hold', face: 'shocked' });
  return C(S, { p: [0.15, 1.45, 1.2], l: [2.4, 1.45, -0.6], f: 40, dof: [0.006, 0.008] });
});

// ---------------------------------------------------------------- props on the kitchen table
const pan = PR.pancakeStack(); KI.scene.add(pan);
const note = PR.banknote(); KI.scene.add(note);
const steps = PR.readout({ w: 0.08, text: '10,000', small: 'STEPS' }); KI.scene.add(steps);
const phone = PR.screenPhone(); KI.scene.add(phone);
const timer = PR.readout({ w: 0.09, bg: '#1d2430', ink: '#ff8a5a', body: '#e9e2d0', text: '100:00' }); KI.scene.add(timer);
shot('pv_kitchen', KI, (S) => {
  place(KI.scene, pan, [0.02, 0.78, 0.05], [0, 0, 0]); pan.setCount(30);
  place(KI.scene, note, [0.38, 0.79, 0.28], [-Math.PI / 2, 0, 0.25]); note.setZeros(4);
  place(KI.scene, steps, [-0.32, 0.8, 0.26], [-1.1, 0.3, 0]); steps.setText('10,000', 'STEPS');
  place(KI.scene, phone, [-0.15, 0.79, 0.4], [-Math.PI / 2, 0, -0.3]); phone.setScreen('b100', PR.PHONE.battery(100));
  place(KI.scene, timer, [0.45, 0.81, -0.05], [-0.9, -0.5, 0]); timer.setText('100:00', 'MINUTES');
  return C(S, { p: [0.05, 1.45, 1.05], l: [0.08, 0.8, 0.12], f: 40 });
});
// ---------------------------------------------------------------- canteen chips, classroom countdown, the test paper
const chips = PR.chipsPile(); CA.scene.add(chips);
shot('pv_chips', CA, (S) => {
  place(CA.scene, chips, [-0.35, 0.745, 0.2], [0, 0, 0]); chips.setCount(1000, 1);
  return C(S, { p: [-0.2, 1.5, 1.3], l: [-0.35, 0.75, 0.1], f: 40 });
});
const board = PR.countdownBoard(); CL.scene.add(board);
const paper = PR.scorePaper(); CL.scene.add(paper);
shot('pv_class', CL, (S) => {
  place(CL.scene, board, [2.2, 1.7, -3.24], [0, 0, 0]); board.setDays(400);
  place(CL.scene, paper, [0.0, 0.79, -0.75], [-Math.PI / 2, 0, 0.1]); paper.setScore('60/10');
  return C(S, { p: [0.9, 1.6, 0.6], l: [1.6, 1.4, -3.2], f: 40 });
});

window.renderThumb = (id) => {
  const ctx = document.getElementById('c').getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1920, 1080);
  SHOTS[id].draw(ctx, S0(id)); ctx.setTransform(1, 0, 0, 1, 0, 0);
};
window.THUMBS_READY = true;
if (window.__scenesResolve) window.__scenesResolve();
