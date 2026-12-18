// Shared helpers for this episode's scene modules: camera moves, shot registration, cast, screen projection, sfx cues.
const W3 = await window.W3D_LOADED;
const { THREE } = W3;

export { W3, THREE };
export const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// ---------------------------------------------------------------- characters (fixed colours, one accessory each)
export const CAST = {
  you: (o = {}) => W3.makePerson({ col: '#D8432F', iris: '#6b4a2b', kind: 'hoodie', seed: 3, ...o }),
  youAdult: (o = {}) => W3.makePerson({ col: '#D8432F', iris: '#6b4a2b', kind: 'hoodie', seed: 3, s: 1.22, legCol: '#2f3a4f', ...o }),
  nana: (o = {}) => W3.makePerson({ col: '#8FB39A', iris: '#5a7a9a', kind: 'cardigan', acc: ['bun', 'glasses'], legCol: '#6b5a74', shoeCol: '#4a3a30', seed: 7, s: 1.06, ...o }),
  mum: (o = {}) => W3.makePerson({ col: '#C8643C', iris: '#6b4a2b', kind: 'jumper', acc: ['ponytail'], legCol: '#3a3f55', shoeCol: '#5a3a2a', seed: 11, s: 1.16, ...o }),
  theo: (o = {}) => W3.makePerson({ col: '#4F7FC9', iris: '#4f8a4a', kind: 'hoodie', acc: ['cap'], capCol: '#E0A93A', seed: 5, s: 0.98, legCol: '#2f3a4f', ...o }),
  theoAdult: (o = {}) => W3.makePerson({ col: '#4F7FC9', iris: '#4f8a4a', kind: 'hoodie', acc: ['cap', 'beard'], capCol: '#E0A93A', seed: 5, s: 1.22, legCol: '#2f3a4f', ...o }),
  kid: (i, o = {}) => {
    const cols = ['#E0A93A', '#7a5aa8', '#3f9a8a', '#d98a3a', '#5a8ad0', '#b8506a', '#6f8f5a', '#a8763e'];
    const iris = ['#6b4a2b', '#4f8a4a', '#5a7a9a', '#7a5a3a'];
    return W3.makePerson({ col: cols[i % cols.length], iris: iris[i % 4], kind: i % 3 ? 'jumper' : 'hoodie', seed: 20 + i, s: 0.95 + (i % 3) * 0.03, legCol: i % 2 ? '#2f3a4f' : '#4a4038', ...o });
  },
  adult: (i, o = {}) => {
    const cols = ['#6d7a8c', '#8a6a5a', '#5a6a4a', '#7a5a7a', '#4a5a7a', '#9a7a4a'];
    return W3.makePerson({ col: cols[i % cols.length], iris: '#6b4a2b', kind: i % 2 ? 'jumper' : 'coat', seed: 40 + i, s: 1.15 + (i % 3) * 0.04, legCol: '#2f3440', ...o });
  },
};

// head turn towards a world point (yaw relative to the body), clamped
export function yawTo(pos, ry, target, max = 1.15) {
  const a = Math.atan2(target[0] - pos[0], target[2] - pos[2]);
  let d = a - ry; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
  return clamp(d, -max, max);
}
export const angTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
// walk from a to b between local times t0..t1: returns {pos, ry, walk, moving}
export function walk(t, t0, t1, a, b, speed = 14) {
  const k = clamp((t - t0) / (t1 - t0)), moving = k > 0 && k < 1;
  const e = E.io2(k), pos = L3(a, b, e);
  return { pos, ry: angTo(a, b), walk: moving ? t * speed : undefined, moving, k };
}
// is this speaker's line being spoken at local time t
export const talking = (S, sp, t = S.t) => S.words.some(w => w.sp === sp && t >= w.s - 0.03 && t <= w.e + 0.02);
export const narrating = (S, t = S.t) => S.words.some(w => !w.sp && t >= w.s - 0.02 && t <= w.e);

// ---------------------------------------------------------------- camera: from p to p2, looking l -> l2, fov f -> f2
export function C(S, o) {
  const t0 = o.t0 ?? 0, t1 = o.t1 ?? Math.max(S.dur, 0.5);
  const k = (o.e || E.io2)(clamp((S.t - t0) / (t1 - t0)));
  const p = o.p2 ? L3(o.p, o.p2, k) : o.p, l = o.l2 ? L3(o.l, o.l2, k) : o.l, f = o.f2 ? lerp(o.f, o.f2, k) : (o.f || 35);
  const d = drift(S.T, o.amp ?? 1, o.seed ?? strHash(S.id) % 97), sh = o.kick ? kick(S.t, o.kick[0], o.kick[1] ?? 8, o.kick[2] ?? 0.35) : { x: 0, y: 0 };
  const c = { pos: [p[0] + d.x * 0.004 + sh.x * 0.002, p[1] + d.y * 0.004 + sh.y * 0.002, p[2]], look: l, fov: f, roll: d.r * 2 + (o.roll || 0) };
  if (o.dof) c.dof = { focus: o.focus ?? 'look', aperture: o.dof[0], maxblur: o.dof[1] };
  if (o.exp !== undefined) c.exposure = o.exp;
  if (o.bloom !== undefined) c.bloom = o.bloom;
  return c;
}
// keyframed camera: keys [[t, {p, l, f}], ...]
export function CK(S, keys, o = {}) {
  const t = S.t; let a = keys[0], b = keys[keys.length - 1];
  for (let i = 0; i < keys.length - 1; i++) if (t >= keys[i][0] && t <= keys[i + 1][0]) { a = keys[i]; b = keys[i + 1]; break; }
  if (t < keys[0][0]) b = a;
  const k = a === b ? (t < keys[0][0] ? 0 : 1) : (o.e || E.io2)(clamp((t - a[0]) / (b[0] - a[0])));
  const A = a[1], B = a === b ? a[1] : b[1];
  return C(S, { ...o, p: L3(A.p, B.p, k), l: L3(A.l, B.l, k), f: lerp(A.f || 35, B.f || 35, k), t0: 0, t1: 1 });
}

// project a world point to screen pixels (after the frame's render)
export function toScreen(p) { const v = (p.isVector3 ? p.clone() : V(p)).project(W3.cam); return { x: (v.x + 1) / 2 * 1920, y: (1 - v.y) / 2 * 1080 }; }
export const worldOf = (obj, off = [0, 0, 0]) => obj.localToWorld(V(off));

// ---------------------------------------------------------------- shots
// shot(id, set, fn(S, t) -> camera, { trans, vig, grade, gamt, over(ctx, S, t, cam) })
export function shot(id, set, fn, o = {}) {
  SHOTS[id] = {
    trans: o.trans, vignette: o.vig ?? 0.38, capY: o.capY, grain: o.grain,
    draw(ctx, S) {
      if (set.reset) set.reset();
      const c = fn(S, S.t) || {};
      if (set.onCam && c.pos) set.onCam(c);
      ctx.drawImage(W3.render(set.scene, c), 0, 0);
      const g = c.grade || o.grade || set.grade || 'day';
      if (g !== 'none') grade(ctx, g, c.gamt ?? o.gamt ?? 0.35);
      if (o.over) o.over(ctx, S, S.t, c);
    },
  };
}
export const WHIP = (dir = 1) => ({ type: 'whip', d: 0.3, dir });
export const DISS = (d = 0.5) => ({ type: 'dissolve', d });
export const FADE = (d = 0.6) => ({ type: 'fade', d });

// ---------------------------------------------------------------- sound effect cues (collected by engine/render/dump_sfx.cjs)
window.SFX_LIST = window.SFX_LIST || [];
// sfx(kind, absolute time, gain dB, { pan, a: args, seed })
export function sfx(k, t, g = -20, o = {}) { if (t !== undefined && isFinite(t)) window.SFX_LIST.push({ k, t: +t.toFixed(3), g, ...o }); }
export const at = (shotId, cue, off = 0) => (cue ? CUE(shotId, cue, START(shotId)) : START(shotId)) + off;

// ---------------------------------------------------------------- simple helpers for people
// hide every person in set.people except the listed ones
export function only(set, names) { for (const [k, P] of Object.entries(set.people || {})) P.root.visible = names.includes(k); }

// absolute time of the n-th spoken word starting with `word` in a shot (for sfx cues)
export function atW(shotId, word, n = 0, off = 0) {
  let k = 0;
  for (const x of window.TIMELINE.words) if (x.shot === shotId && x.w.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(word)) { if (k++ === n) return x.s + off; }
  return START(shotId) + off;
}
// put an object (already in the scene) at a world point with a world rotation; re-parents it to the scene if a hand held it
export function place(scene, obj, p, rot = [0, 0, 0], s) {
  if (obj.parent !== scene) scene.add(obj);
  obj.visible = true; obj.position.set(p.x ?? p[0], p.y ?? p[1], p.z ?? p[2]); obj.rotation.set(rot[0], rot[1], rot[2], rot[3] || 'XYZ'); if (s) obj.scale.setScalar(s);
}
export const tagIn = (t, t0) => (t - t0) / 0.6;
