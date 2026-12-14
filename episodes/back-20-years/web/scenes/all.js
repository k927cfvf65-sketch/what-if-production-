// Episode scene index: overlays (counter plate, time-skip strips), speakers, then every section's shots.
SPEAKERS.nana = { label: 'NANA', col: '#5E8A6C' };
SPEAKERS.theo = { label: 'THEO', col: '#3a64a8' };
SPEAKERS.mum = { label: 'MUM', col: '#B0502E' };
SPEAKERS.you = { label: 'YOU', col: '#C23A28' };
const S0 = (id, off = 0) => START(id) + off, CU = (id, c, off = 0) => CUE(id, c, START(id)) + off;
const yearT = CU('o_wake', 'year', -0.2);
window.PLATE = {
  labels: ['YEAR', 'AGE'],
  keys: [{ t: 0, vals: ['2026', '32'] }, { t: yearT, vals: ['2006', '12'] }, { t: CU('i_stage', 'year'), vals: ['2007', '12'] },
    { t: S0('h_skip', 0.9), vals: ['2007', '13'] }, { t: CU('c_skip', 'year'), vals: ['2008', '14'] }, { t: S0('b_skip', 0.9), vals: ['2009', '15'] },
    { t: S0('v_skip', 0.9), vals: ['2012', '18'] }, { t: S0('x_skip', 0.9), vals: ['2013', '19'] }, { t: S0('j_march', 0.9), vals: ['2015', '21'] },
    { t: S0('e_years', 0.5), vals: ['2019', '25'] }, { t: S0('e_years', 1.0), vals: ['2023', '29'] }, { t: S0('e_32', 0.2), vals: ['2026', '32'] }],
  show: [[0.4, S0('o_mirror', 1.8)], [S0('i_stage', 0.3), S0('i_jobs', 0.5)], [S0('h_skip', 0.1), S0('h_book', 1.5)], [S0('c_skip', 0.2), S0('c_mum', 1.5)],
    [S0('b_skip', 0.1), S0('b_launch', 1.0)], [S0('v_skip', 0.1), S0('v_bil', 1.0)], [S0('x_skip', 0.1), S0('x_clear', 1.2)], [S0('j_march', 0.1), S0('j_old', 1.0)],
    [S0('e_years', 0.05), S0('e_not', 0.5)]],
};
window.SKIPS = [
  { t: S0('h_skip', 0.1), d: 1.9, labels: ['DEC 2006', 'JAN 2007', 'JUL 2007'] },
  { t: CU('c_skip', 'year', -0.4), d: 1.8, labels: ['JUL 2007', 'SEP 2008'] },
  { t: S0('b_skip', 0.1), d: 1.8, labels: ['SEP 2008', 'JAN 2009'] },
  { t: S0('v_skip', 0.1), d: 1.8, labels: ['FEB 2011', 'DEC 2012'] },
  { t: S0('x_skip', 0.1), d: 1.8, labels: ['DEC 2012', 'SEP 2013'] },
  { t: S0('j_march', 0.1), d: 1.8, labels: ['SEP 2013', 'MAR 2015'] },
  { t: S0('e_years', 0.05), d: 1.6, labels: ['MAR 2015', 'JAN 2019', 'JAN 2023', 'DEC 2026'] },
];
window.FACTS = [];
const mods = ['s1_open', 's2_school', 's3_plan', 's4_phone', 's5_fund', 's6_ideas', 's7_spoiler', 's8_crash', 's9_coin', 's10_channel', 's11_tip', 's12_nana', 's13_end'];
for (const m of mods) await import('./' + m + '.js');
window.__scenesResolve();
