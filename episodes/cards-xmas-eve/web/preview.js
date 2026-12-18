// Set previews for the Christmas Eve episode (open preview.html?render=1, call renderThumb(id)).
// PAGE=preview.html node engine/render/thumbs.cjs cards-xmas-eve <outdir> <ids...>
import { W3, THREE, V, C, shot, place } from './common.js';
import { SM, HS, RP, NR, PB, KI, LV, SN, SH, BR, TILL_X, queueSlot } from './scenes/world.js';

const S0 = (id) => ({ id, t: 1.0, T: 3.0, dur: 2.0, c: (c, fb) => fb, w: (w, n, fb) => fb, words: [] });
const show = (P, st) => { P.root.visible = true; P.set({ T: 3, ...st }); };

shot('pv_sm', SM, (S) => {
  SM.crowd.slice(0, 14).forEach((P, i) => show(P, { pos: [TILL_X[i % 4] + 0.75, 0, 1.4 + Math.floor(i / 4) * 0.8], ry: Math.PI, face: i % 2 ? 'neutral' : 'happy' }));
  SM.trolleys.slice(1, 5).forEach((t, i) => { t.visible = true; t.position.set(TILL_X[i] + 0.8, 0, 2.2); t.rotation.y = Math.PI; });
  return C(S, { p: [0, 3.2, 9.5], l: [0, 1.2, -2], f: 44 });
});
shot('pv_till', SM, (S) => {
  const x = TILL_X[1];
  show(SM.you, { pos: [x + 0.75, 0, 0.1], ry: -Math.PI / 2 + 0.2, pose: 'point', face: 'neutral' });
  show(SM.cashier, { pos: [x - 0.75, 0, -0.1], ry: Math.PI / 2, face: 'happy', seated: false });
  show(SM.turkeyMan, { pos: [x + 0.9, 0, 1.2], ry: Math.PI, pose: 'hold', face: 'neutral' });
  SM.cm.setState('declined');
  const t = SM.myTrolley; t.visible = true; t.position.set(x + 0.85, 0, 0.95); t.rotation.y = Math.PI;
  return C(S, { p: [x + 2.4, 1.5, 1.6], l: [x + 0.2, 1.0, -0.2], f: 40 });
});
shot('pv_cm', SM, (S) => {
  SM.tills.forEach(T => T.cm.setState('declined'));
  const g = SM.tills[1].g; g.updateMatrixWorld(true); const p = SM.cm.getWorldPosition(new THREE.Vector3());
  return C(S, { p: [p.x + 0.55, p.y + 0.25, p.z + 0.25], l: [p.x, p.y + 0.15, p.z], f: 34, dof: [0.01, 0.012] });
});
shot('pv_hs', HS, (S) => {
  HS.q.slice(0, 28).forEach((P, i) => { const [x, z, ry] = queueSlot(i); show(P, { pos: [x, 0.14, z], ry, face: i % 3 ? 'neutral' : 'sad' }); });
  HS.atm.setScreen('welcome');
  return C(S, { p: [4.5, 1.8, 6.5], l: [-4, 1.2, -2.5], f: 42 });
});
shot('pv_atm', HS, (S) => { HS.atm.setScreen('out'); return C(S, { p: [-0.3, 1.55, -1.6], l: [-0.6, 1.45, -2.9], f: 40 }); });
shot('pv_rp', RP, (S) => { RP.smShutter.visible = false; RP.doorSign.visible = true; return C(S, { p: [6, 3, 14], l: [3, 1.5, -3], f: 46 }); });
shot('pv_rpn', RP, (S) => { RP.mood('night'); return C(S, { p: [12, 1.7, 5], l: [15.5, 1.3, -3], f: 42 }); });
shot('pv_nr', NR, (S) => { show(NR.nana, { pos: [-0.2, 0, -1.2], ry: -0.3, pose: 'present', face: 'smug' }); return C(S, { p: [1.0, 1.5, 2.2], l: [-0.6, 1.4, -1.6], f: 40 }); });
shot('pv_pb', PB, (S) => { show(PB.landlord, { pos: [0, 0, -1.9], ry: 0, face: 'happy' }); PB.pp.slice(0, 4).forEach((P, i) => show(P, { pos: [-1.6 + i * 1.05, 0, -0.1], ry: Math.PI + 0.2, face: 'happy' })); return C(S, { p: [0.8, 1.6, 2.8], l: [0, 1.1, -1.5], f: 42 }); });

window.renderThumb = (id) => {
  const ctx = document.getElementById('c').getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1920, 1080);
  SHOTS[id].draw(ctx, S0(id)); ctx.setTransform(1, 0, 0, 1, 0, 0);
};
window.THUMBS_READY = true;
if (window.__scenesResolve) window.__scenesResolve();
