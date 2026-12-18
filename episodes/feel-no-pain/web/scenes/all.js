// Episode scene index: the AGE plate, fact cards, then every section's shots.
const S0 = (id, off = 0) => START(id) + off, CU = (id, c, off = 0) => CUE(id, c, START(id)) + off;

// the AGE plate: it flips on each new stage and stays up for a few seconds
const AGES = [[CU('o_start', 'day5', -0.1), 'DAY 5'], [S0('m_label', 0.2), 'MONTH 6'], [S0('k_label', 0.2), 'AGE 2'], [S0('g_label', 0.2), 'AGE 3'],
  [S0('c_label', 0.2), 'AGE 7'], [S0('e_label', 0.2), 'AGE 10'], [S0('j_label', 0.2), 'AGE 15']];
const keys = [{ t: 0, vals: ['DAY 5'] }]; for (const [t, v] of AGES) keys.push({ t, vals: [v] });
const show = AGES.map(([t], i) => [t - 0.2, i === 0 ? S0('d_every', 3.5) : t + 4.2]);
window.PLATE = { labels: ['AGE'], keys, show };
window.SKIPS = [];

// one real fact per stage, on a paper card (text matches script/SOURCES.txt)
const fact = (s, e, big, line, src, o = {}) => ({ s, e, big, line, src, ...o });
window.FACTS = [
  fact(CU('d_lab', 'ten', -0.2), S0('d_list', 1.6), 'About 10', 'rare conditions checked on the blood spot card', 'NHS newborn blood spot screening'),
  fact(S0('k_falls', 1.0), CU('k_falls', 'land', 0.2), '17 falls an hour', 'for toddlers learning to walk', 'Adolph et al., Psychological Science, 2012'),
  fact(CU('g_test', 'gene', 0.1), S0('g_gate', 1.0), '1 in 20,000', 'one gene out of about twenty thousand', 'Human genome, protein-coding genes'),
  fact(S0('g_rare', 0.2), S0('g_2006', 0.4), '1 in a million', 'roughly how rare it is thought to be', 'MedlinePlus Genetics; GeneReviews'),
  fact(S0('s_2011', 0.4), S0('s_nogate', 0.6), 'Nature, 2011', 'the same broken gate stops the sense of smell', 'Weiss et al., Nature 472, 2011'),
  fact(S0('j_mid', 0.2), S0('j_park', 0.4), 'Mid-teens', 'at least one Charcot joint is expected by then', 'GeneReviews: SCN9A pain insensitivity'),
];

const mods = ['s1_open', 's2_baby', 's3_kitchen', 's4_gene', 's5_school', 's6_hidden', 's7_end'];
for (const m of mods) { try { await import('./' + m + '.js'); } catch (e) { if (!/Failed to fetch|Importing a module script failed|404/.test(String(e))) throw e; console.warn('missing scene module', m); } }
// every shot records the frame time first (sets use it)
for (const d of Object.values(SHOTS)) { const f = d.draw; d.draw = (ctx, S) => { window.__T = S.T; f(ctx, S); }; }
window.__scenesResolve();
