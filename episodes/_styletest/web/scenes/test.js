// v2 style test — 12.6 s: bedroom wake-up, close-up, kitchen with Nana, Nana medium, Nana close-up.
SPEAKERS.nana = { label: 'NANA', col: '#5E8A6C' };
window.PLATE = { labels: ['YEAR', 'AGE'], keys: [{ t: 0, vals: ['2026', '32'] }, { t: 1.3, vals: ['2006', '12'] }], show: [[0.35, 5.0]] };
window.FACTS = [{ s: 5.75, e: 7.15, big: 'YOU', line: "Time's Person of the Year, 2006", src: 'Time magazine, 25 Dec 2006', x: 1560, y: 330, w: 560, h: 320 }];
window.PRELOAD = async () => { bakeRoom(ROOMS.bedroom); bakeRoom(ROOMS.kitchen); };

const YOU = { col: PAL.you, iris: '#6b4a2b', acc: ['drawstrings'], seed: 3 };
const NANA = { col: PAL.nana, iris: '#5a7a9a', acc: ['bun', 'glasses', 'buttons'], seed: 7 };
const STARS = [[520, 110, 1], [640, 62, 0.8], [770, 130, 1.1], [890, 84, 0.7], [1010, 120, 0.9], [1150, 72, 1], [1300, 112, 0.8], [1430, 58, 0.9]];
const anyWord = (S, t) => S.words.some(w => t >= w.s - 0.02 && t <= w.e);

// ---------------------------------------------------------------- t1: bedroom wide, YOU sits bolt upright
SHOTS.t1_bed = {
  draw(ctx, S) {
    const t = S.t, d = drift(S.T, 1, 1), k = kick(t, 0.52, 7, 0.35);
    const cam = { x: 960 + d.x + k.x, y: 540 + d.y + k.y, z: KF(t, [[0, 1.0], [3.0, 1.07]], E.io2), r: d.r };
    drawRoom(ctx, ROOMS.bedroom, cam);
    withCam(ctx, cam, (c) => {
      glowStars(c, STARS, S.T, 0.35);
      bed(c, 960, 965, 1.1);
      const up = KF(t, [[0.32, 0], [0.62, 1, E.outBack]]);
      const sq = KF(t, [[0.3, 1], [0.42, 0.86], [0.6, 1.14], [0.78, 0.96], [0.95, 1]]);
      const face = t < 0.42 ? 'asleep' : t < 1.55 ? 'shocked' : t < 2.3 ? 'confused' : 'surprised';
      const look = t < 1.55 ? { x: 0, y: 0 } : t < 2.3 ? { x: 0.9, y: 0.3 } : { x: -0.2, y: -0.4 };
      c.save(); c.beginPath(); c.rect(0, 0, W, 900); c.clip();
      person(c, { ...YOU, x: 960, y: lerp(1050, 872, up), s: 0.95, sq, face, look, T: S.T, headTilt: lerp(0.45, 0, up),
        arms: up > 0.5 ? 'shrug' : 'down', noShadow: true, seated: true, noHands: up < 0.5 });
      c.restore();
      duvet(c, 960, 965, 1.1, '#4F7FC9', up);
      bedsideTable(c, 1440, 975, 1);
      alarmClock(c, 1440, 818, 1, '7:02');
    });
    grade(ctx, 'day', 1);
  },
};
// ---------------------------------------------------------------- t2: wide-lens close-up over the blurred bedroom
SHOTS.t2_close = {
  draw(ctx, S) {
    const t = S.t, d = drift(S.T, 1.4, 2);
    drawRoom(ctx, ROOMS.bedroom, { x: 900 + d.x, y: 420 + d.y, z: 1.5, r: d.r }, 14);
    const z = KF(t, [[0, 3.1], [2.1, 3.3]], E.io2);
    const look = KF(t, [[0, [-0.8, -0.2]], [0.5, [-0.8, -0.2]], [0.7, [0.8, -0.1]], [1.2, [0.8, -0.1]], [1.35, [0, 0]]]);
    const face = t < 1.3 ? 'surprised' : 'happy';
    closeUp(ctx, { ...YOU, x: 960 + d.x * 2, y: 600, s: z, face, look: { x: look[0], y: look[1] }, T: S.T });
    tag(ctx, 1330, 250, 'Age 12 again', 'time', (t - 1.4) / 0.6, { rot: 0.05 });
    grade(ctx, 'day', 1);
  },
};
// ---------------------------------------------------------------- kitchen world (shared by t3 and t4)
function kitchenWorld(c, T, lt, o = {}) {
  // Nana at the table, behind it
  const nanaLook = lt < 1.6 ? { x: 0.1, y: 0.75 } : { x: -0.9, y: 0.05 };
  const nanaFace = o.nanaFace || (lt < 1.6 ? 'neutral' : lt < 2.2 ? 'surprised' : 'tender');
  chairBack(c, 1180, 700, 0.9);
  person(c, { ...NANA, x: 1180, y: 800, s: 0.92, seated: true, face: nanaFace, look: o.nanaLook || nanaLook, T, arms: 'down', noHands: true,
    talk: o.nanaTalk, headTilt: o.nanaTilt || 0, noShadow: true });
  kitchenTable(c, 1060, 800);
  toastPlate(c, 860, 846, 0.8);
  mug(c, 965, 778, 0.72, '#C8643C', 1, T);
  newspaper(c, 1165, 785, 0.95);
  hand(c, 1112, 768, 20); hand(c, 1236, 772, 20);
  pen(c, 1244, 768, -0.5, 0.9);
  // YOU runs in from the left and stops
  if (o.you !== false) {
    const run = clamp((lt - 0.15) / 0.95), x = lerp(-180, 600, E.out2(run));
    const moving = run > 0 && run < 1;
    const sq = KF(lt, [[1.05, 1], [1.14, 0.88], [1.32, 1.06], [1.5, 1]]);
    person(c, { ...YOU, x, y: 960 - (moving ? Math.abs(Math.sin(lt * 15)) * 14 : 0), s: 0.98, sq, walk: moving ? lt * 15 : undefined,
      face: lt < 1.2 ? 'happy' : 'tender', look: { x: 1, y: 0.1 }, T, arms: moving ? 'down' : 'hug', lean: moving ? 0.06 : 0 });
  }
}
// ---------------------------------------------------------------- t3: kitchen wide
SHOTS.t3_kitchen = {
  trans: { type: 'whip', d: 0.32, dir: 1 },
  draw(ctx, S) {
    const t = S.t, d = drift(S.T, 1, 3);
    const cam = { x: KF(t, [[0, 900], [1.2, 960]], E.io2) + d.x, y: 560 + d.y, z: 1.0, r: d.r };
    drawRoom(ctx, ROOMS.kitchen, cam);
    withCam(ctx, cam, (c) => {
      kitchenWorld(c, S.T, t);
      tag(c, 1430, 640, 'In pen', 'fact', (t - 2.15) / 0.6, { to: { x: 1250, y: 776 }, rot: 0.06 });
    });
    grade(ctx, 'day', 1);
  },
};
// ---------------------------------------------------------------- t4: Nana medium shot, she speaks
SHOTS.t4_nana = {
  draw(ctx, S) {
    const t = S.t, d = drift(S.T, 1.2, 4);
    const cam = { x: 1150 + d.x, y: 590 + d.y, z: KF(t, [[0, 1.75], [2.4, 1.86]], E.io2), r: d.r };
    drawRoom(ctx, ROOMS.kitchen, cam, 3);
    withCam(ctx, cam, (c) => kitchenWorld(c, S.T, 3.1 + t, { nanaFace: t < 0.9 ? 'surprised' : 'tender', nanaLook: { x: -0.9, y: 0 }, nanaTalk: anyWord(S, t), nanaTilt: -0.05, you: false }));
    grade(ctx, 'day', 1);
  },
};
// ---------------------------------------------------------------- t5: punch-in on Nana, tender close-up
SHOTS.t5_punch = {
  draw(ctx, S) {
    const t = S.t, d = drift(S.T, 1.2, 5);
    drawRoom(ctx, ROOMS.kitchen, { x: 1180 + d.x, y: 420 + d.y, z: 1.6, r: d.r }, 14);
    closeUp(ctx, { ...NANA, x: 980 + d.x * 2, y: 590, s: KF(t, [[0, 2.9], [2.0, 3.05]], E.io2), face: 'worried', look: { x: -0.7, y: 0.05 }, T: S.T,
      talk: anyWord(S, t), headTilt: 0.05 });
    grade(ctx, 'day', 1);
  },
};
