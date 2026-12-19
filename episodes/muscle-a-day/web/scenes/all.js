// Episode scene index: the DAY plate (with the new-muscle counter), fact cards, then every section's shots.
const S0 = (id, off = 0) => START(id) + off, CU = (id, c, off = 0) => CUE(id, c, START(id)) + off;

// the plate: DAY n and the pounds of new muscle, flipping at each new stage and staying up for a few seconds
const STAGES = [[CU('o_start', 'day1', -0.1), '1', '+1 lb'], [S0('b_label', 0.2), '7', '+7 lb'], [S0('c_label', 0.2), '30', '+30 lb'],
  [S0('d_label', 0.2), '100', '+100 lb'], [S0('e_label', 0.2), '180', '+180 lb'], [S0('f_label', 0.2), '365', '+365 lb']];
const keys = [{ t: 0, vals: ['1', '+1 lb'] }]; for (const [t, d, w] of STAGES) keys.push({ t, vals: [d, w] });
const show = STAGES.map(([t], i) => [t - 0.2, i === 0 ? S0('a_label', 4.6) : t + 4.6]);
window.PLATE = { labels: ['DAY', 'NEW MUSCLE'], keys, show };
window.SKIPS = [];

// real facts on paper cards (text matches script/SOURCES.txt)
const fact = (s, e, big, line, src, o = {}) => ({ s, e, big, line, src, ...o });
window.FACTS = [
  fact(CU('a_baby', 'more', -4.2), CU('a_baby', 'every', 0.8), 'About 150 to 200 g', 'a week: how fast a newborn baby grows', 'HSE Ireland'),
  fact(CU('a_fact', 'avg', -0.2), S0('a_you', 0.6), 'About 1.5 kg', 'of muscle, on average, in 111 weight-training studies', 'Benito et al., 2020'),
  fact(S0('a_boy', 1.0), CU('a_boy', 'twice', 2.2), 'Berlin, 2004', 'a baby boy born with no working myostatin', 'Schuelke et al., NEJM 2004'),
  fact(S0('b_fact', 0.6), CU('b_fact', 'ri', -0.2), '75% water, 20% protein', 'what muscle is made of', 'Frontera and Ochala, 2015'),
  fact(CU('c_knees', 'four', -0.4), CU('c_knees', 'step', 1.4), 'About 4 lb', 'more force on the knee for each extra pound, every step', 'Messier et al., 2005'),
  fact(CU('d_weight', 'now', -0.2), S0('d_share', 0.4), '85.8 kg', 'the average man in England', 'Health Survey for England, 2022'),
  fact(CU('d_burn', 'rest', -0.2), CU('d_burn', 'nothing', 1.0), 'About 13 kcal', 'a day for each kilo of muscle, at rest', 'Elia, 1992'),
  fact(CU('e_chair', 'tested', -0.2), S0('e_sink', 0.3), '110 kg', 'the weight office chairs are tested for', 'EN 1335-2, 2018'),
  fact(S0('e_lift', 1.2), CU('e_lift', 'people', 1.0), '75 kg', 'per person, on a lift\'s load plate', 'EN 81-20'),
  fact(CU('e_bones', 'ten', -0.4), S0('e_race', 0.3), 'About 10 years', 'to replace most of an adult skeleton', 'US Surgeon General, 2004'),
  fact(S0('f_gorilla', 0.5), CU('f_gorilla', 'new', -0.3), 'About 169 kg', 'an average wild silverback gorilla', 'Smithsonian\'s National Zoo'),
  fact(CU('f_door', 'wide', -0.2), CU('f_door', 'shoulders', 0.2), '838 mm', 'the most common UK front door width', 'UK door size guides'),
];

const mods = ['s1_open', 's2_day1', 's3_day7', 's4_day30', 's5_day100', 's6_day180', 's7_day365', 's8_end'];
for (const m of mods) { try { await import('./' + m + '.js'); } catch (e) { if (!/Failed to fetch|Importing a module script failed|404/.test(String(e))) throw e; console.warn('missing scene module', m); } }
// every shot records the frame time first (sets use it)
for (const d of Object.values(SHOTS)) { const f = d.draw; d.draw = (ctx, S) => { window.__T = S.T; f(ctx, S); }; }
window.__scenesResolve();
