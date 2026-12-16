// Episode scene index: the TIME LEFT / ZEROS plate, time-skip strips, speakers, then every section's shots.
SPEAKERS.nana = { label: 'NANA', col: '#5E8A6C' };
SPEAKERS.theo = { label: 'THEO', col: '#3a64a8' };
SPEAKERS.mum = { label: 'MUM', col: '#B0502E' };
SPEAKERS.teacher = { label: 'TEACHER', col: '#7a6040' };
SPEAKERS.you = { label: 'YOU', col: '#C23A28', thinkLabel: 'YOU THINK' };
const S0 = (id, off = 0) => START(id) + off, CU = (id, c, off = 0) => CUE(id, c, START(id)) + off;

// time left on the power (24:00 minus the clock) at story points
const LEFT = [[CU('o_24', 'slept', 0.5), '17:00'], [S0('w_walk', 0.3), '15:40'], [S0('c_test', 0.3), '15:00'], [S0('c_break', 0.3), '13:20'],
  [S0('l_chips', 0.3), '11:30'], [S0('p_pe', 0.3), '10:45'], [S0('m_still', 0.3), '08:30'], [S0('e_home', 0.3), '05:00'], [S0('n_cards', 0.3), '03:40'],
  [S0('n_where', 0.1), '02:00'], [S0('z_bed', 0.3), '00:01'], [S0('z_click', 0.35), '00:00']];
// every zero added (the tally only goes up; taking one off is not a new zero)
const ZEROS = [[CU('o_note', 'zero', 0.15), 1], [CU('h_thirty', 'now', 0.1), 2], [S0('h_add', 0.5), 3], [CU('h_phone', 'not', 0.3), 4],
  [CU('w_cold', 'twenty', 0.1), 5], [CU('w_watch', 'fifty', 0.1), 6], [CU('w_sweets', 'twenty', 0.1), 7], [CU('c_sixty', 'sixty', -0.2), 8],
  [CU('c_board', 'add', 0.3), 9], [CU('l_chips', 'hundred', 0.1), 10], [CU('l_chips', 'thousand', 0.1), 11], [CU('p_15', 'fifteen', -0.2), 12],
  [S0('m_more', 0.1), 13], [CU('m_more', 'thousand', 0.05), 14], [CU('m_more', 'fifty', 0.05), 15], [CU('m_all', 'whole', 0.2), 315],
  [CU('n_clock', 'hundred', 0.1), 316]];
const keys = []; let left = '17:00', zs = 0;
const ev = [...LEFT.map(([t, v]) => ({ t, left: v })), ...ZEROS.map(([t, v]) => ({ t, z: v }))].sort((a, b) => a.t - b.t);
keys.push({ t: 0, vals: [left, String(zs)] });
for (const e of ev) { if (e.left) left = e.left; if (e.z !== undefined) zs = e.z; keys.push({ t: e.t, vals: [left, String(zs)] }); }
window.ZERO_COUNT = (T) => { let n = 0; for (const [t, v] of ZEROS) if (T >= t) n = v; return n; };

// when the plate is up: each time-of-day change, and a moment round every new zero (merged so windows never overlap)
let show = [[CU('o_24', 'slept', 0.2), S0('o_tease', 0.4)], [S0('w_walk', 0.1), S0('w_walk', 3.4)], [S0('c_test', 0.1), S0('c_test', 3.4)],
  [S0('c_break', 0.1), S0('c_break', 2.6)], [S0('l_chips', 0.1), CU('l_slide', 'table', 0)], [S0('p_pe', 0.1), S0('p_pe', 3.4)], [S0('m_still', 0.1), S0('m_still', 3.2)],
  [S0('m_more', 0.0), CU('m_long', 'wallet', 0)], [S0('m_all', 0.1), S0('m_shop', 0.5)],
  [S0('e_home', 0.1), S0('e_home', 3.4)], [S0('n_cards', 0.1), S0('n_cards', 3.0)], [S0('n_clock', 0.6), S0('n_snow', 1.0)], [S0('n_where', 0.0), S0('n_keep', 0.6)],
  [S0('z_bed', 0.2), S0('z_gone', 1.2)]];
for (const [t] of ZEROS) show.push([t - 0.5, t + 1.9]);
show.sort((a, b) => a[0] - b[0]);
const merged = [];
for (const w of show) { const m = merged[merged.length - 1]; if (m && w[0] <= m[1] + 0.6) m[1] = Math.max(m[1], w[1]); else merged.push([...w]); }
window.PLATE = { labels: ['TIME LEFT', 'ZEROS ADDED'], keys, show: merged };

window.SKIPS = [
  { t: S0('w_walk', 0.1), d: 1.8, labels: ['FRI 07:30', 'FRI 08:20'] },
  { t: S0('c_test', 0.1), d: 1.7, labels: ['FRI 08:22', 'FRI 09:00'] },
  { t: S0('c_break', 0.1), d: 1.7, labels: ['FRI 09:40', 'FRI 10:40'] },
  { t: S0('l_chips', 0.1), d: 1.8, labels: ['FRI 10:40', 'FRI 12:30'] },
  { t: S0('p_pe', 0.1), d: 1.8, labels: ['FRI 12:30', 'FRI 13:15'] },
  { t: S0('m_still', 0.1), d: 1.8, labels: ['FRI 14:20', 'FRI 15:30'] },
  { t: S0('e_home', 0.1), d: 1.8, labels: ['FRI 16:10', 'FRI 19:00'] },
  { t: S0('n_cards', 0.1), d: 1.7, labels: ['FRI 19:10', 'FRI 20:20'] },
  { t: S0('z_bed', 0.2), d: 1.8, labels: ['FRI 22:00', 'FRI 23:59'] },
];
window.FACTS = [];

const mods = ['s1_open', 's2_walk', 's3_school', 's4_pe', 's5_money', 's6_evening', 's7_end'];
for (const m of mods) { try { await import('./' + m + '.js'); } catch (e) { if (!/Failed to fetch|Importing a module script failed|404/.test(String(e))) throw e; console.warn('missing scene module', m); } }
// every shot records the frame time first (sets use it)
for (const d of Object.values(SHOTS)) { const f = d.draw; d.draw = (ctx, S) => { window.__T = S.T; f(ctx, S); }; }
window.__scenesResolve();
