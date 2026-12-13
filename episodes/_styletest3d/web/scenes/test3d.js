// 3D style test — same 12.6 s beats as the v2 test, restaged in real 3D with new camera angles.
import { bedroom, kitchen } from '/engine/web/sets3d.js';
const W3 = window.W3D, { THREE } = W3;
SPEAKERS.nana = { label: 'NANA', col: '#5E8A6C' };
window.PLATE = { labels: ['YEAR', 'AGE'], keys: [{ t: 0, vals: ['2026', '32'] }, { t: 1.3, vals: ['2006', '12'] }], show: [[0.35, 5.0]] };
window.FACTS = [{ s: 5.6, e: 6.4, big: 'YOU', line: "Time's Person of the Year, 2006", src: 'Time magazine, 25 Dec 2006', x: 1520, y: 300, w: 560, h: 320 }];

const BR = bedroom(), KI = kitchen();
const anyWord = (S, t) => S.words.some(w => t >= w.s - 0.02 && t <= w.e);
const V = (a) => new THREE.Vector3(...a);
// camera helper: keyframed position/look + handheld drift
function camAt(T, pos, look, fov, amp = 1, seed = 0) {
  const d = drift(T, amp, seed);
  return { pos: [pos[0] + d.x * 0.004, pos[1] + d.y * 0.004, pos[2]], look, fov, roll: d.r * 2 };
}
function blit(ctx, glc, gradeAmt = 0.35) { ctx.drawImage(glc, 0, 0); grade(ctx, 'day', gradeAmt); }

// ---------------------------------------------------------------- bedroom
const BED = { x: -0.95, z: -1.35 };
function bedPose(t, T) {
  const up = KF(t, [[0.32, 0], [0.62, 1, E.outBack]]);
  const recl = lerp(1.38, 0, clamp(up, 0, 1.08));
  const sq = KF(t, [[0.3, 1], [0.42, 0.88], [0.6, 1.12], [0.78, 0.97], [0.95, 1]]);
  const face = t < 0.42 ? 'asleep' : t < 1.55 ? 'shocked' : t < 2.3 ? 'confused' : 'surprised';
  const yaw = KF(t, [[1.5, 0], [1.75, 0.75], [2.25, 0.75], [2.5, -0.15]]);
  BR.you.set({ pos: [BED.x, 0.19 + 0.13 * (1 - clamp(up)), BED.z], inBed: true, recline: recl, sq, face, T, headYaw: yaw, headPitch: t < 0.4 ? 0.2 : 0,
    look: t > 1.6 && t < 2.3 ? { x: 0.4, y: 0.2 } : { x: 0, y: 0 }, pose: up > 0.6 ? 'shrug' : 'down', mix: 1 });
  BR.duvet.position.z = lerp(0.12, 0.34, clamp(up)); BR.duvet.position.y = 0.6 + 0.02 * Math.sin(clamp(up) * Math.PI);
}
SHOTS.t1_bed = {
  vignette: 0.35,
  draw(ctx, S) {
    const t = S.t; bedPose(t, S.T);
    const k = kick(t, 0.52, 6, 0.35);
    const p = E.io2(clamp(t / 3));
    const c = camAt(S.T, [lerp(1.75, 1.35, p) + k.x * 0.002, lerp(1.2, 1.12, p) + k.y * 0.002, lerp(1.9, 1.35, p)], [-0.55, 0.72, -1.45], 40, 1, 1);
    blit(ctx, W3.render(BR.scene, c));
  },
};
SHOTS.t2_close = {
  vignette: 0.4,
  draw(ctx, S) {
    const t = S.t; bedPose(1.0 + t * 0, S.T);
    const yaw = KF(t, [[0, -0.55], [0.5, -0.55], [0.75, 0.55], [1.15, 0.55], [1.4, 0]]);
    BR.you.set({ pos: [BED.x, 0.19, BED.z], inBed: true, recline: 0, T: S.T, headYaw: yaw, headPitch: -0.05, face: t < 1.35 ? 'surprised' : 'happy', look: { x: yaw > 0.2 ? 0.5 : yaw < -0.2 ? -0.5 : 0, y: 0 }, pose: 'shrug', sq: KF(t, [[1.3, 1], [1.4, 1.06], [1.6, 1]]) });
    const p = E.io2(clamp(t / 2.1));
    const c = camAt(S.T, [BED.x + 0.32, lerp(1.08, 1.12, p), BED.z + lerp(1.05, 0.9, p)], [BED.x, 1.26, BED.z], 32, 1.3, 2);
    c.dof = { focus: 'look', aperture: 0.012, maxblur: 0.012 };
    blit(ctx, W3.render(BR.scene, c));
    tag(ctx, 1330, 250, 'Age 12 again', 'time', (t - 1.4) / 0.6, { rot: 0.05 });
  },
};

// ---------------------------------------------------------------- kitchen
const NANA = { x: 0.15, z: -0.66 };
const YOUSTOP = [-0.78, 0.3];
function kitchenPose(lt, T, o = {}) {
  // Nana writing, then looking up at YOU
  const looked = clamp((lt - 1.45) / 0.35);
  const writing = lt < 1.5 ? Math.sin(T * 9) * 0.05 : 0;
  KI.nana.set({ pos: [NANA.x, 0.11, NANA.z], seated: true, T, pose: 'write', armsAdd: { r: [writing, writing * 0.5, 0] },
    headPitch: lerp(0.38, 0.02, E.io2(looked)), headYaw: lerp(0.05, -0.55, E.io2(looked)), headRoll: o.nanaRoll || 0,
    face: o.nanaFace || (lt < 1.6 ? 'neutral' : lt < 2.1 ? 'surprised' : 'tender'), look: lt < 1.5 ? { x: 0.1, y: 0.7 } : { x: -0.5, y: 0 }, talk: !!o.nanaTalk });
  // YOU runs in from the left and stops
  const run = clamp((lt - 0.1) / 0.95), moving = run > 0 && run < 1;
  const x = lerp(-3.4, YOUSTOP[0], E.out2(run)), z = lerp(0.6, YOUSTOP[1], E.out2(run));
  const ry = moving ? Math.PI / 2 - 0.2 : lerp(Math.PI / 2 - 0.2, 2.2, E.io2(clamp((lt - 1.05) / 0.4)));
  const sq = KF(lt, [[1.05, 1], [1.14, 0.88], [1.32, 1.06], [1.5, 1]]);
  KI.you.set({ pos: [x, 0, z], ry, T, walk: moving ? lt * 15 : undefined, lean: moving ? 0.12 : 0, sq, face: lt < 1.2 ? 'happy' : 'tender',
    pose: moving ? 'down' : lt < 1.5 ? 'down' : 'hug', pose2: moving ? undefined : 'hug', mix: clamp((lt - 1.2) / 0.4), look: { x: 0.2, y: -0.1 } });
  const hm = KI.clockHands; hm[0].rotation.z = -1.2; hm[1].rotation.z = -T * 0.4;
}
SHOTS.t3_kitchen = {
  trans: { type: 'whip', d: 0.32, dir: 1 }, vignette: 0.35,
  draw(ctx, S) {
    const t = S.t; kitchenPose(t, S.T); KI.paper.draw(0);
    KI.nana.arms[1].sh.visible = true;
    const p = E.io2(clamp(t / 1.8));
    const c = camAt(S.T, [lerp(2.35, 2.2, p), lerp(2.05, 1.95, p), lerp(2.75, 2.55, p)], [lerp(-0.6, -0.25, p), 0.72, -0.35], 42, 1, 3);
    blit(ctx, W3.render(KI.scene, c));
  },
};
// overhead insert: Nana fills in the crossword, in pen
const insertHand = (() => {
  // origin = pen tip; pen leans back towards Nana (-z) and to the right
  const g = new THREE.Group(), d = new THREE.Vector3(0.3, 0.75, -0.6).normalize();
  const pen = new THREE.Group(); const b = W3.cyl(0.0065, 0.0065, 0.14, W3.mat('#1f3f8a', 0.35), 10); b.position.y = 0.075; pen.add(b);
  const nib = W3.shadowy(new THREE.Mesh(new THREE.ConeGeometry(0.0065, 0.012, 10), W3.mat('#c9c4b8', 0.3, { metalness: 0.6 }))); nib.rotation.x = Math.PI; nib.position.y = 0.004; pen.add(nib);
  pen.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); g.add(pen);
  const hand = W3.sph(0.055, W3.glossBlack, 24, 18); hand.position.copy(d.clone().multiplyScalar(0.105)).add(new THREE.Vector3(0.05, 0.0, -0.01)); g.add(hand);
  const sleeve = W3.shadowy(new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.32, 6, 14), W3.mat('#8FB39A', 0.88)));
  const sd = new THREE.Vector3(0.35, 0.25, -1).normalize(); sleeve.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), sd);
  sleeve.position.copy(hand.position).add(sd.clone().multiplyScalar(0.22)); g.add(sleeve);
  g.visible = false; KI.scene.add(g); return g;
})();
SHOTS.t3b_insert = {
  vignette: 0.4,
  draw(ctx, S) {
    const t = S.t; kitchenPose(1.0, S.T);
    KI.nana.arms[1].sh.visible = false;
    const n = Math.max(0, Math.floor((t - 0.1) / 0.2) + 1);
    KI.paper.draw(Math.min(5, n));
    const i = clamp((t - 0.1) / 0.2, 0, 4.99), ci = Math.floor(i), f = i - ci;
    const u = (430 + Math.min(4, ci + f * (ci < 4 ? 1 : 0)) * 72 + 36) / 1024, v = (100 + 2 * 72 + 50) / 720;
    const wob = Math.sin(t * 40) * 0.006;
    const tipLocal = new THREE.Vector3((u - 0.5) * 0.5 + wob, (0.5 - v) * 0.35 + Math.cos(t * 33) * 0.004, 0.0);
    const tip = KI.paper.mesh.localToWorld(tipLocal);
    insertHand.visible = true; insertHand.position.set(tip.x, tip.y + 0.002 + Math.abs(Math.sin(t * 20)) * 0.004, tip.z);
    const pc = KI.paper.mesh.localToWorld(new THREE.Vector3(0.06, 0.0, 0));
    const c = camAt(S.T, [pc.x - 0.04, pc.y + 0.6, pc.z + 0.3], [pc.x, pc.y, pc.z - 0.01], 30, 0.6, 4);
    c.dof = { focus: 'look', aperture: 0.008, maxblur: 0.006 }; c.exposure = 0.78;
    blit(ctx, W3.render(KI.scene, c));
    insertHand.visible = false; KI.nana.arms[1].sh.visible = true;
    tag(ctx, 250, 200, 'In pen', 'fact', (t - 0.35) / 0.6, { rot: -0.04 });
  },
};
SHOTS.t4_nana = {
  vignette: 0.4,
  draw(ctx, S) {
    const t = S.t; kitchenPose(3.1 + t, S.T, { nanaFace: t < 0.9 ? 'surprised' : 'tender', nanaTalk: anyWord(S, t), nanaRoll: -0.04 }); KI.paper.draw(5);
    const p = E.io2(clamp(t / 2.4));
    const c = camAt(S.T, [lerp(-1.32, -1.25, p), 1.42, lerp(1.5, 1.4, p)], [NANA.x + 0.08, 1.2, NANA.z], lerp(27, 25.5, p), 1.2, 5);
    c.dof = { focus: 'look', aperture: 0.01, maxblur: 0.012 };
    blit(ctx, W3.render(KI.scene, c));
  },
};
SHOTS.t5_punch = {
  vignette: 0.45,
  draw(ctx, S) {
    const t = S.t; kitchenPose(5.5 + t, S.T, { nanaFace: 'worried', nanaTalk: anyWord(S, t), nanaRoll: 0.05 }); KI.paper.draw(5);
    const p = E.io2(clamp(t / 2.0));
    const c = camAt(S.T, [NANA.x - 0.42, 1.28, NANA.z + lerp(0.95, 0.85, p)], [NANA.x - 0.02, 1.24, NANA.z], lerp(30, 28.5, p), 1.2, 6);
    c.dof = { focus: 'look', aperture: 0.014, maxblur: 0.014 };
    blit(ctx, W3.render(KI.scene, c));
  },
};
window.__scenesResolve();
