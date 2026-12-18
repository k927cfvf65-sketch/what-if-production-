// Set previews for the Santa episode (open preview.html?render=1, call renderThumb(id)).
// PAGE=preview.html node engine/render/thumbs.cjs santa-dad <outdir> <ids...>
import { W3, THREE, V, C, shot } from './common.js';
import { BR, KI, LV, CL, SN, FI, GD, NP, TW, STABLE } from './scenes/world.js';
import { LVX, KIX, SNX, FP, chimneyDad, pose, D, KID, BED, openDoor } from './scenes/sx.js';

const S0 = (id) => ({ id, t: 1.0, T: 3.0, dur: 2.0, c: (c, fb) => fb, w: (w, n, fb) => fb, words: [] });

shot('pv_open', LV, (S) => {
  LV.mood('night'); chimneyDad(S.T, 1);
  pose(LV.kid, KID, { pos: LVX.stepPos(2), ry: 3.04, headYaw: 0.5, T: S.T, pose: 'cheeks', face: 'shocked', headPitch: 0.1 });
  return C(S, { p: [0.4, 1.25, -0.2], l: [2.5, 0.85, 0.1], f: 44 });
});
shot('pv_chim', LV, (S) => { LV.mood('night'); chimneyDad(S.T, 1); return C(S, { p: [1.1, 0.75, -0.6], l: [2.8, 0.8, -0.9], f: 40 }); });
shot('pv_dads', GD, (S) => {
  const P = GD.dad; P.root.visible = true; P.setOutfit('suit'); P.set({ pos: [0, 0, 0], ry: 0.3, T: S.T, face: 'happy', pose: 'hips' });
  GD.you.root.visible = true; GD.you.set({ pos: [1.0, 0, 0.3], ry: -0.4, T: S.T, face: 'happy' });
  return C(S, { p: [0.6, 1.4, 3.4], l: [0.4, 1.1, 0], f: 36 });
});
shot('pv_dadj', KI, (S) => { D(KI.dad, { pos: [0, 0, -0.9], ry: 0, T: S.T, face: 'tender', pose: 'relax' }); KI.dad.reading.visible = true; return C(S, { p: [0.3, 1.6, 1.6], l: [0, 1.5, -0.9], f: 30 }); });
shot('pv_garden', GD, (S) => { GD.deer.forEach((d, i) => { d.visible = true; d.set({ pos: [-3 + i * 0.8, 0, -5.5 + (i % 3) * 0.9], ry: i, T: S.T, eat: i % 2 }); }); return C(S, { p: [3, 2.2, 2.5], l: [0, 1, -5], f: 42 }); });
shot('pv_team', GD, (S) => { GD.mood('night'); GD.team.visible = true; GD.team.position.set(-2, 1.0, -4); GD.team.rotation.y = 0.3; GD.team.setT(S.T, 1, 1); GD.cat.visible = true; GD.cat.position.set(5, 1.72, -1); return C(S, { p: [4, 2.0, 2.4], l: [0, 1.5, -3], f: 44 }); });
shot('pv_pole', NP, (S) => { D(NP.dad, { pos: [-1, 0, -1.5], ry: 0.3, T: S.T, face: 'happy' }); pose(NP.you, KID, { pos: [0, 0, -1.2], ry: -0.3, T: S.T, face: 'happy' }); return C(S, { p: [2, 1.6, 6], l: [0, 1.4, -4], f: 40 }); });
shot('pv_town', TW, (S) => { TW.team.position.set(0, 12, 0); TW.team.rotation.y = 0.5; TW.team.setT(S.T, 1, 1); D(TW.dad, { pos: [-0.3, 0.6, 0], ry: Math.PI / 2, T: S.T, seated: true, face: 'happy' }); TW.you.root.visible = true; TW.you.set({ pos: [-0.3, 0.6, 0.4], ry: Math.PI / 2, seated: true, T: S.T }); return C(S, { p: [-8, 16, 10], l: [0, 11, 0], f: 40 }); });
shot('pv_hallo', SN, (S) => { SN.mood('night'); openDoor(1); D(SN.dad, { pos: [6.6, 0.14, -2.6], ry: 0, T: S.T, face: 'happy', pose: 'wave' }); SNX.kids.forEach((K, i) => pose(K, K.baseScale, { pos: [5.2 + i * 0.6, 0.14, -0.9 + (i % 2) * 0.3], ry: Math.PI, T: S.T, face: 'surprised' })); SNX.pumpkins.forEach(p => (p.visible = true)); return C(S, { p: [5.5, 1.5, 4], l: [6.4, 1.2, -2.5], f: 40 }); });
shot('pv_bed', BR, (S) => { BR.mood('night'); const P = BR.dad; pose(P, 1.18, { pos: [BED.x, 0.16, -1.22], inBed: true, recline: 1.38, T: S.T, face: 'asleep', headRoll: 0.25, headPitch: -0.2 }); BR.duvet.position.set(0, 0.72, 0.2); return C(S, { p: [0.8, 1.6, 1.4], l: [-0.95, 0.7, -1.4], f: 40 }); });
shot('pv_letters', LV, (S) => { LVX.letters.visible = true; LVX.sacks.forEach((s, i) => { s.visible = true; s.position.set(-1.5 + i * 0.6, 0.3, 1.2); }); return C(S, { p: [0, 1.8, 3.4], l: [0, 0.4, -1], f: 44 }); });
shot('pv_garage', GD, (S) => C(S, { p: [-8.5, 1.5, 5.5], l: [-8.5, 1.2, 0], f: 44 }));

window.renderThumb = (id) => {
  const ctx = document.getElementById('c').getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1920, 1080);
  SHOTS[id].draw(ctx, S0(id)); ctx.setTransform(1, 0, 0, 1, 0, 0);
};
window.THUMBS_READY = true;
if (window.__scenesResolve) window.__scenesResolve();
