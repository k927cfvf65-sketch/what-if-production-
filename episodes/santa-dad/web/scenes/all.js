// Episode scene index: the MONTH plate, fact cards, then every section's shots.
const S0 = (id, off = 0) => START(id) + off, CU = (id, c, off = 0) => CUE(id, c, START(id)) + off;

// the MONTH plate: it flips on each new stage and stays up for a few seconds
const STAGES = [[CU('o_start', 'jan', 0.1), 'JANUARY'], [S0('m_label', 0.2), 'MARCH'], [S0('s_label', 0.2), 'JULY'], [S0('l_label', 0.2), 'OCTOBER'],
  [S0('d_label', 0.2), '1 DECEMBER'], [S0('e_label', 0.2), 'CHRISTMAS EVE'], [S0('x_label', 0.2), 'CHRISTMAS DAY']];
const keys = [{ t: 0, vals: ['JANUARY'] }]; for (const [t, v] of STAGES) keys.push({ t, vals: [v] });
const show = STAGES.map(([t], i) => [t - 0.2, i === 0 ? S0('j_sleep', 2.5) : t + 4.4]);
window.PLATE = { labels: ['MONTH'], keys, show };
window.SKIPS = [];

// one real fact per stage, on a paper card (text matches script/SOURCES.txt)
const fact = (s, e, big, line, src, o = {}) => ({ s, e, big, line, src, ...o });
window.FACTS = [
  fact(CU('j_fact', 'every', 0.1), S0('j_read', 0.6), 'Hundreds of thousands', 'of children write to Santa in Britain every year', 'Royal Mail letters to Santa, 2025'),
  fact(CU('m_nose', 'quarter', 0.0), S0('m_eat', 0.4), 'About 25% more', 'blood vessels in a reindeer nose than a human nose', 'Ince et al., BMJ 2012;345:e8311'),
  fact(CU('s_ice', 'ocean', 0.6), S0('s_drift', 0.8), 'About 4 km', 'of ocean under the ice at the North Pole', 'National Geographic Education; Mir dives, 2007'),
  fact(CU('e_sweep', 'fifty', 0.5), S0('e_rate', 0.6), 'About 50 hours', 'from the first time zone (UTC+14) to the last (UTC-12)', 'Kiribati time zone change, 1995'),
  fact(CU('e_pies', 'families', 0.6), CU('e_pies', 'cal', -0.2), 'About 8.3 million', 'UK families with dependent children', 'ONS, Families and households 2024'),
  fact(CU('e_colonel', 'now', 0.4), S0('e_ready', 0.6), 'About 380,000', 'calls answered on Christmas Eve', 'Military Times, 24 Dec 2025'),
];

const mods = ['s1_open', 's2_jan', 's3_summer', 's4_dec', 's5_night'];
for (const m of mods) { try { await import('./' + m + '.js'); } catch (e) { if (!/Failed to fetch|Importing a module script failed|404/.test(String(e))) throw e; console.warn('missing scene module', m); } }
// every shot records the frame time first (sets use it)
for (const d of Object.values(SHOTS)) { const f = d.draw; d.draw = (ctx, S) => { window.__T = S.T; f(ctx, S); }; }
window.__scenesResolve();
