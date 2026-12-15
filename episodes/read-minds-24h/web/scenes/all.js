// Episode scene index: overlays (day/time plate with the mind battery, time-skip strips), speakers, then every section's shots.
SPEAKERS.nana = { label: 'NANA', col: '#5E8A6C' };
SPEAKERS.theo = { label: 'THEO', col: '#3a64a8' };
SPEAKERS.mum = { label: 'MUM', col: '#B0502E' };
SPEAKERS.teacher = { label: 'TEACHER', col: '#7a6040' };
SPEAKERS.you = { label: 'YOU', col: '#C23A28', thinkLabel: 'YOU THINK' };
const S0 = (id, off = 0) => START(id) + off, CU = (id, c, off = 0) => CUE(id, c, START(id)) + off;
const midnight = S0('z_click', 1.35);
// clock time on the plate, and how full the mind battery is at that time
const K = [[0, 'MON', '06:59', 1], [S0('w_radios', 0.9), 'MON', '08:20', 0.92], [S0('c_test', 0.9), 'MON', '09:00', 0.88], [S0('t_look', 0.3), 'MON', '10:40', 0.78],
  [S0('l_lunch', 0.6), 'MON', '12:30', 0.66], [S0('a_long', 0.9), 'MON', '15:20', 0.5], [S0('m_strange', 0.9), 'MON', '17:30', 0.38], [S0('v_tired', 0.9), 'MON', '18:45', 0.3],
  [S0('z_bed', 0.3), 'MON', '23:59', 0.03], [midnight, 'TUE', '00:00', 0], [S0('f_gate', 0.9), 'TUE', '08:40', -1]];
window.PLATE = {
  labels: ['DAY', 'TIME'],
  keys: K.map(([t, d, h]) => ({ t, vals: [d, h] })),
  show: [[0.4, S0('o_stairs', 0.6)], [S0('w_radios', 0.1), S0('w_radios', 3.4)], [S0('c_test', 0.1), S0('c_papers', 0.6)], [S0('t_look', 0.1), S0('t_look', 2.4)],
    [S0('l_lunch', 0.05), S0('l_room', 1.6)], [S0('a_long', 0.1), S0('a_long', 3.6)], [S0('m_strange', 0.1), S0('m_strange', 3.2)], [S0('v_tired', 0.1), S0('v_cards', 0.6)],
    [S0('z_bed', 0.2), S0('z_silence', 1.8)], [S0('f_gate', 0.1), S0('f_gate', 3.4)]],
};
window.SKIPS = [
  { t: S0('w_radios', 0.1), d: 1.8, labels: ['MON 06:59', 'MON 08:20'] },
  { t: S0('c_test', 0.1), d: 1.7, labels: ['MON 08:20', 'MON 09:00'] },
  { t: S0('l_lunch', 0.05), d: 1.8, labels: ['MON 10:40', 'MON 12:30'] },
  { t: S0('a_long', 0.1), d: 1.8, labels: ['MON 12:30', 'MON 15:20'] },
  { t: S0('m_strange', 0.1), d: 1.8, labels: ['MON 15:20', 'MON 17:30'] },
  { t: S0('v_tired', 0.1), d: 1.8, labels: ['MON 17:30', 'MON 18:45'] },
  { t: S0('z_bed', 0.2), d: 1.8, labels: ['MON 18:45', 'MON 23:59'] },
  { t: S0('f_gate', 0.1), d: 1.8, labels: ['TUE 00:00', 'TUE 08:40'] },
];
window.FACTS = [];
// mind battery: drawn just left of the plate whenever the plate is up, draining through the day
const baseOverlay = window.OVERLAY;
window.BATTERY = (T) => { let lv = 1, prev = 1, t0 = 0; for (const k of K) if (T >= k[0]) { prev = lv; lv = k[3]; t0 = k[0]; } return lv < 0 ? -1 : lerp(prev, lv, clamp((T - t0) / 0.6)); };
window.OVERLAY = function (ctx, T, sh, def) {
  baseOverlay(ctx, T, sh, def);
  const PL = window.PLATE, on = PL.show.filter(([a, b]) => T >= a && T <= b);
  if (!on.length || (def && def.noBattery)) return;
  const app = clamp(Math.min(...on.map(([a, b]) => Math.min((T - a) / 0.35, (b - T) / 0.25))));
  const lv = window.BATTERY(T);
  if (lv < 0) return;
  battery2(ctx, 1440, 92, lv, app, T);
};
// small version of fx2d.battery (kept here so the overlay needs no module import)
function battery2(ctx, x, y, level, p, T) {
  if (p <= 0) return;
  const sc = E.outBack(clamp(p)) * 0.55;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.rotate(-0.04);
  ctx.shadowColor = 'rgba(20,10,0,0.45)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#F1E4C8'; rr(ctx, -90, -44, 180, 88, 16); ctx.fill(); rr(ctx, 90, -18, 16, 36, 5); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#2A1D14'; ctx.lineWidth = 7; rr(ctx, -90, -44, 180, 88, 16); ctx.stroke();
  const col = level > 0.5 ? '#4E9A62' : level > 0.2 ? '#E0A93A' : '#C9473A';
  const blink = level < 0.08 && level > 0 ? 0.5 + 0.5 * Math.sin(T * 10) : 1;
  if (level > 0) { ctx.globalAlpha = blink; ctx.fillStyle = col; rr(ctx, -78, -32, Math.max(6, 156 * clamp(level)), 64, 9); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.font = '800 26px Montserrat'; ctx.fillStyle = '#F1E4C8'; ctx.textAlign = 'center'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(42,29,20,0.8)';
  ctx.strokeText('MIND', 0, 82); ctx.fillText('MIND', 0, 82);
  ctx.restore();
}
const mods = ['s1_open', 's2_walk', 's3_school', 's4_canteen', 's5_lab', 's6_evening', 's7_end'];
for (const m of mods) { try { await import('./' + m + '.js'); } catch (e) { if (!/Failed to fetch|Importing a module script failed|404/.test(String(e))) throw e; console.warn('missing scene module', m); } }
// every shot records the frame time first (sets use it, e.g. the toothpaste blob is gone by the evening)
for (const d of Object.values(SHOTS)) { const f = d.draw; d.draw = (ctx, S) => { window.__T = S.T; f(ctx, S); }; }
window.__scenesResolve();
