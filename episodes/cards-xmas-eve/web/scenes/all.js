// Episode scene index: the DATE / TIME plate, fact cards, then every section's shots.
const S0 = (id, off = 0) => START(id) + off, CU = (id, c, off = 0) => CUE(id, c, START(id)) + off;

// the plate: date and time, flipping at each new stage and staying up for a few seconds
const STAGES = [[S0('o_till', 1.6), '24 DEC', '9:00 AM'], [S0('a_label', 0.2), '24 DEC', '12:00 PM'], [S0('b_label', 0.2), '24 DEC', '3:00 PM'],
  [S0('c_label', 0.2), '24 DEC', '5:00 PM'], [S0('x_label', 0.2), '25 DEC', '8:00 AM'], [S0('t_label', 0.2), '27 DEC', '9:00 AM'],
  [S0('n_label', 0.2), '31 DEC', '5:00 PM'], [CU('f_midnight', 'beep', -0.3), '01 JAN', '12:00 AM']];
const keys = [{ t: 0, vals: ['24 DEC', '9:00 AM'] }]; for (const [t, d, h] of STAGES) keys.push({ t, vals: [d, h] });
const show = STAGES.map(([t], i) => [t - 0.2, i === 0 ? S0('o_tap', 2.0) : t + 4.4]);
window.PLATE = { labels: ['DATE', 'TIME'], keys, show };
window.SKIPS = [];

// real facts on paper cards (text matches script/SOURCES.txt)
const fact = (s, e, big, line, src, o = {}) => ({ s, e, big, line, src, ...o });
window.FACTS = [
  fact(CU('a_fact', 'busy', -3.6), S0('a_minute', 0.4), 'About £350 million', 'taken out of cash machines on Christmas Eve', 'LINK, Christmas Eve 2025'),
  fact(CU('a_hold', 'count', 0.3), CU('a_hold', 'people', 2.0), 'About 42,000', 'cash machines in the UK', 'LINK, end of 2025'),
  fact(CU('b_fact', 'tap2', -4.4), CU('b_fact', 'nothing', -0.2), 'Since July 2014', 'no cash fares on London buses', 'TfL, July 2014'),
  fact(CU('c_fact', 'yesterday', -5.8), CU('c_fact', 'today', 1.6), 'About 6 in 100', 'adults use cash for most or all of their shopping', 'FCA research note, July 2024'),
  fact(CU('x_law', '2004', -0.4), S0('x_tree', 0.4), 'Since 2004', 'big shops in England and Wales closed on Christmas Day', 'Christmas Day (Trading) Act 2004'),
  fact(CU('t_cheque', '2025', 0.6), S0('t_never', 0.8), 'About 79 million', 'cheques used in Britain in 2025', 'Pay.UK, 2025'),
  fact(CU('n_1970', 'six', -0.2), S0('n_pubs', 2.4), 'More than 6 months', 'Irish banks closed by a strike in 1970', 'Irish Times archive; Bank of England, 2016'),
];

const mods = ['s1_open', 's2_hour1', 's3_cash', 's4_home', 's5_shop', 's6_xmas', 's7_day3', 's8_end'];
for (const m of mods) { try { await import('./' + m + '.js'); } catch (e) { if (!/Failed to fetch|Importing a module script failed|404/.test(String(e))) throw e; console.warn('missing scene module', m); } }
// every shot records the frame time first (sets use it)
for (const d of Object.values(SHOTS)) { const f = d.draw; d.draw = (ctx, S) => { window.__T = S.T; f(ctx, S); }; }
window.__scenesResolve();
