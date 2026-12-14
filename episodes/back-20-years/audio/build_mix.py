"""Episode mix: the narrator take and character clips (placed by audio/edl.json), room sound per location,
underscore per story beat, effects from the scenes (audio/sfx.json), ducking and mastering.

Run from the repo root:  .venv/bin/python episodes/back-20-years/audio/build_mix.py
Writes episodes/back-20-years/build/mix.wav (48 kHz, 24-bit stereo) and prints the QA numbers
(loudness, true peak, voice-over-bed margin per word, tonal balance).
"""
import json
import os
import sys

import numpy as np
import pyloudnorm as pyln
import soundfile as sf
from scipy.signal import resample_poly

EP = 'back-20-years'
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
E = os.path.join(ROOT, 'episodes', EP)
sys.path.insert(0, os.path.join(ROOT, 'engine', 'audio'))
import dsp  # noqa: E402
import score  # noqa: E402
from dsp import place  # noqa: E402

OUT = os.path.join(E, 'build', 'mix.wav')
edl = json.load(open(os.path.join(E, 'audio', 'edl.json')))
tl = json.loads(open(os.path.join(E, 'web', 'timeline.js')).read().split('=', 1)[1].strip().rstrip(';'))
DUR = edl['duration']
meter = pyln.Meter(dsp.SR)
shots = tl['shots']
SHOT = {s['id']: s['start'] for s in shots}


def load48(path):
    x, sr = sf.read(path, dtype='float64', always_2d=False)
    if x.ndim > 1:
        x = x.mean(axis=1)
    if sr != dsp.SR:
        from math import gcd
        g = gcd(sr, dsp.SR)
        x = resample_poly(x, dsp.SR // g, sr // g)
    return x


# ---------------------------------------------------------------- voice: the take, whole, as placed by the EDL
def ltas(x):
    """long-term average spectrum (dB) of the voiced parts, 1/3-octave smoothed, on a fixed grid"""
    from scipy.signal import welch
    f, P = welch(x, dsp.SR, nperseg=4096)
    grid = np.geomspace(60, 11000, 60)
    out = []
    for g in grid:
        m = (f >= g / 2 ** (1 / 6)) & (f < g * 2 ** (1 / 6))
        out.append(10 * np.log10(P[m].mean() + 1e-20))
    return grid, np.array(out)


def match_eq(x, ref, limit_db=4.0):
    """gentle linear-phase EQ so take x has the same overall tone as take ref (corrections within +-limit_db)"""
    from scipy.signal import firwin2, fftconvolve
    g, a = ltas(x)
    _, b = ltas(ref)
    corr = (b - b.mean()) - (a - a.mean())
    corr = np.clip(corr - np.median(corr), -limit_db, limit_db)
    freqs = np.concatenate([[0], g, [dsp.SR / 2]]) / (dsp.SR / 2)
    gains = dsp.db(np.concatenate([[corr[0]], corr, [corr[-1]]]))
    h = firwin2(1025, freqs, gains)
    return fftconvolve(x, h, mode='same'), corr


VOICE = dsp.bus(DUR)
takes, first_take = {}, None
for p in edl['narr']:
    if p['file'] not in takes:
        x = load48(os.path.join(E, 'vo', p['file']))
        x = dsp.hp(x, 70)
        x = x - 0.5 * dsp.hp(x, 7000, 2)                                   # soften the take's crisp top a little
        if first_take is None:
            first_take = x
        else:                                                              # later takes: match the first take's tone
            x, corr = match_eq(x, first_take)
            print(f'{p["file"]}: tone matched to the first take (EQ {corr.min():+.1f}..{corr.max():+.1f} dB)')
        takes[p['file']] = x * dsp.db(-18 - meter.integrated_loudness(x))      # each take to -18 LUFS
    x = takes[p['file']][dsp.secs(p['src0']):dsp.secs(p['src1'])].copy()
    place(VOICE, dsp.fade(x, 0.008, 0.012), p['at'], 0, 0.0)
for c in edl['chars']:
    x = load48(os.path.join(E, 'vo', 'characters', c['file']))
    x = dsp.hp(x, 80)
    x = x * dsp.db(-18.5 - meter.integrated_loudness(x))
    x = x[dsp.secs(c['src0']):dsp.secs(c['src1'])].copy()
    pan = {'nana': 0.12, 'theo': -0.12, 'mum': 0.1}.get(c['speaker'], 0)
    place(VOICE, dsp.fade(x, 0.01, 0.03), c['at'], 0, pan)

# ---------------------------------------------------------------- story beats: (first shot, music mood, key, location)
BEATS = [
    ('o_sleep', 'wonder', 'F', 'bed_night'),
    ('o_wake', 'wonder', 'F', 'bed_day'),
    ('o_q', 'playful', 'F', 'bed_day'),
    ('o_years', 'tender', 'F', 'bed_day'),
    ('k_run', 'playful', 'Bb', 'kitchen'),
    ('k_hug', 'tender', 'Bb', 'kitchen'),
    ('k_cards', 'playful', 'Bb', 'kitchen'),
    ('s_school', 'playful', 'C', 'class'),
    ('s_theo', 'light', 'C', 'canteen'),
    ('s_pc', 'playful', 'C', 'living_pc'),
    ('s_xmas', 'light', 'G', 'living_xmas'),
    ('p_plan', 'sneaky', 'D', 'bed_night'),
    ('p_page', 'tender', 'F', 'bed_night'),
    ('p_money', 'sneaky', 'D', 'bed_night'),
    ('i_tell', 'sneaky', 'E', 'canteen'),
    ('i_stage', 'build', 'A', 'stage'),
    ('i_watch', 'light', 'A', 'canteen'),
    ('i_word', 'playful', 'A', 'hallway'),
    ('n_bowl', 'playful', 'G', 'kitchen'),
    ('n_price', 'build', 'G', 'kitchen'),
    ('n_tin', 'tender', 'G', 'kitchen'),
    ('u_roll', 'playful', 'D', 'bed_day'),
    ('u_yours', 'stop', 'D', 'bed_day'),
    ('u_channel', 'light', 'D', 'bed_day'),
    ('h_skip', 'playful', 'Eb', 'street_night'),
    ('h_spoil', 'light', 'Eb', 'class'),
    ('h_first', 'tender', 'Eb', 'bed_day'),
    ('h_back', 'light', 'Eb', 'street_day'),
    ('c_skip', 'tension', 'A', 'kitchen_eve'),
    ('c_lehman', 'tension', 'D', 'living_tv'),
    ('c_safe', 'wonder', 'F', 'kitchen_eve'),
    ('c_asks', 'playful', 'F', 'kitchen'),
    ('b_skip', 'sneaky', 'G', 'bed_night'),
    ('b_launch', 'build', 'C', 'bed_night'),
    ('b_card', 'light', 'C', 'kitchen'),
    ('b_total', 'build', 'C', 'bed_night'),
    ('b_yours', 'wonder', 'C', 'bed_night'),
    ('v_skip', 'light', 'F', 'bed_day'),
    ('x_skip', 'playful', 'Bb', 'dorm'),
    ('x_drive', 'tension', 'G', 'landfill'),
    ('x_backup', 'build', 'Bb', 'landfill'),
    ('x_book', 'stop', 'Bb', 'landfill'),
    ('x_real', 'light', 'Bb', 'landfill'),
    ('j_money', 'tender', 'Eb', 'night_quiet'),
    ('j_sneaky', 'light', 'Eb', 'doctor'),
    ('j_day', 'tender', 'Eb', 'kitchen_quiet'),
    ('e_years', 'tender', 'F', 'kitchen_night'),
]
BEATS = [b for b in BEATS if b[0] in SHOT]
starts = [SHOT[b[0]] for b in BEATS] + [DUR]

# ---------------------------------------------------------------- room sound per location
def room(loc, d, seed):
    s = seed
    if loc in ('bed_day',):
        return [(dsp.room_tone(d, s, 420), -40), (dsp.birds(d, s + 1, 0.7), -33)]
    if loc in ('bed_night', 'night_quiet'):
        return [(dsp.room_tone(d, s, 300), -41), (dsp.traffic(d, s + 1), -44)]
    if loc in ('kitchen', 'kitchen_eve', 'kitchen_quiet'):
        out = [(dsp.room_tone(d, s, 330), -39), (dsp.hum(d, 50, 0.02), -27)]
        if loc == 'kitchen':
            out.append((dsp.birds(d, s + 2, 0.45), -38))
        return out
    if loc == 'kitchen_night':
        return [(dsp.room_tone(d, s, 300), -40), (dsp.hum(d, 50, 0.02), -28)]
    if loc == 'class':
        return [(dsp.room_tone(d, s, 500), -40), (dsp.murmur(d, s + 3, 0.6), -36), (dsp.fluoro(d), -34)]
    if loc in ('canteen', 'hallway'):
        return [(dsp.room_tone(d, s, 600), -39), (dsp.murmur(d, s + 3, 1.4), -30)]
    if loc == 'living_pc':
        return [(dsp.room_tone(d, s, 380), -40), (dsp.pc_hum(d, s + 4), -30)]
    if loc == 'living_xmas':
        return [(dsp.room_tone(d, s, 380), -40), (dsp.crackle(d, s + 5), -30)]
    if loc == 'living_tv':
        return [(dsp.room_tone(d, s, 380), -40), (dsp.murmur(d, s + 6, 0.4, 2000), -40)]
    if loc == 'stage':
        return [(dsp.murmur(d, s + 7, 2.0), -30), (dsp.room_tone(d, s, 250), -36)]
    if loc in ('street_night', 'street_day'):
        out = [(dsp.traffic(d, s + 8), -34), (dsp.wind(d, s + 9, 0.5), -42)]
        if loc == 'street_night':
            out.append((dsp.murmur(d, s + 10, 0.8, 2200), -38))
        else:
            out.append((dsp.birds(d, s + 11, 0.6), -36))
        return out
    if loc == 'dorm':
        return [(dsp.room_tone(d, s, 450), -40), (dsp.traffic(d, s + 12), -42)]
    if loc == 'landfill':
        return [(dsp.wind(d, s + 13, 1.0), -31), (dsp.gulls(d, s + 14, 0.5), -33)]
    if loc == 'doctor':
        return [(dsp.room_tone(d, s, 500), -41), (dsp.fluoro(d, 0.012), -36)]
    return [(dsp.room_tone(d, s, 400), -41)]


# room sound follows the set each shot is in (finer than the music beats)
LOCS = [
    ('o_sleep', 'bed_night'), ('o_wake', 'bed_day'), ('o_nana', 'kitchen'), ('o_years', 'bed_day'), ('k_run', 'kitchen'),
    ('s_school', 'class'), ('s_theo', 'canteen'), ('s_pc', 'living_pc'), ('s_xmas', 'living_xmas'),
    ('p_plan', 'bed_night'), ('p_twelve', 'living_pc'), ('p_pocket', 'table'), ('p_lotto', 'bed_night'),
    ('i_tell', 'canteen'), ('i_stage', 'stage'), ('i_watch', 'living_tv'), ('i_word', 'hallway'),
    ('n_bowl', 'kitchen'), ('n_price', 'table'), ('n_tin', 'kitchen'),
    ('u_roll', 'living_pc'),
    ('h_skip', 'street_night'), ('h_spoil', 'canteen'), ('h_first', 'street_day'),
    ('c_skip', 'living_tv'), ('c_mum', 'kitchen_eve'), ('c_first', 'street_day'), ('c_beg', 'living_tv'), ('c_warn', 'street_day'),
    ('c_lehman', 'living_tv'), ('c_safe', 'kitchen_eve'), ('c_found', 'bed_night'),
    ('b_skip', 'bed_night'), ('b_satoshi', 'night_quiet'), ('b_oct', 'bed_night'), ('b_rate', 'table'), ('b_card', 'kitchen'),
    ('b_total', 'living_pc'), ('b_pizza', 'table'), ('b_dollar', 'bed_night'), ('b_school', 'class'),
    ('v_skip', 'bed_day'),
    ('x_skip', 'street_day'), ('x_clear', 'table'), ('x_call', 'dorm'), ('x_drive', 'landfill'),
    ('j_money', 'kitchen_eve'), ('j_date', 'table'), ('j_march', 'kitchen'), ('j_old', 'kitchen_quiet'), ('j_silent', 'table'),
    ('j_sneaky', 'kitchen'), ('j_coat', 'doctor'), ('j_day', 'kitchen_quiet'), ('j_nothing', 'kitchen_night'),
    ('e_years', 'kitchen_night'), ('e_32', 'bed_night'), ('e_not', 'landfill'), ('e_theo', 'kitchen_night'), ('e_page', 'table'),
    ('e_used', 'kitchen_night'), ('e_q', 'table'),
]
LOCS = [l for l in LOCS if l[0] in SHOT]
merged = []
for sid, loc in LOCS:
    if not merged or merged[-1][1] != loc:
        merged.append((SHOT[sid], loc))
AMB = dsp.bus(DUR)
XF = 0.25
for i, (t0, loc) in enumerate(merged):
    t1 = merged[i + 1][0] if i + 1 < len(merged) else DUR
    d = t1 - t0 + XF
    for k, (x, g) in enumerate(room(loc, d, 100 + 7 * i)):
        if x.ndim == 1:
            x = np.vstack([x, x]) * 0.7
        place(AMB, dsp.fade(x.copy(), 0.06 if i else 0.5, XF), t0, g)

# ---------------------------------------------------------------- underscore
sections = []
for i, b in enumerate(BEATS):
    sections.append({'t0': starts[i], 't1': starts[i + 1], 'mood': b[1], 'key': b[2]})
MUS = score.render(sections, DUR)

# ---------------------------------------------------------------- effects from the scenes (engine/render/dump_sfx.cjs)
SFX = dsp.bus(DUR)
sfx_path = os.path.join(E, 'audio', 'sfx.json')
n_sfx = 0
if os.path.exists(sfx_path):
    for ev in json.load(open(sfx_path)):
        kind, at = ev['k'], ev['t']
        g, pan, seed = ev.get('g', -18), ev.get('pan', 0), ev.get('seed', int(at * 1000) % 100000)
        a = ev.get('a', {})
        fn = getattr(dsp, kind, None)
        if fn is None:
            print('unknown sfx', kind)
            continue
        try:
            x = fn(seed=seed, **a) if 'seed' in fn.__code__.co_varnames else fn(**a)
        except TypeError:
            x = fn(**a)
        place(SFX, x, at, g, pan)
        n_sfx += 1
else:
    for i in range(1, len(BEATS)):                 # until the scenes exist: a soft whoosh into each new beat
        place(SFX, dsp.whoosh(0.35, 300, 4000, seed=500 + i, peak=0.7), starts[i] - 0.28, -24)
SFX = SFX - 0.4 * dsp.hp(SFX, 5500, 2)              # soften clicks and paper a little above 6 kHz
SFX = dsp.reverb(SFX, size=0.9, wet=0.12, seed=6)

# ---------------------------------------------------------------- mix
MUS_DB, AMB_DB = 4.0, 15.0                     # stem trims (the generators run quiet)
gv = dsp.duck_gain(VOICE, depth_db=13.0, thresh=0.006, att=0.03, rel=0.45)
MUSb = MUS * dsp.db(MUS_DB) * gv
AMBb = AMB * dsp.db(AMB_DB) * dsp.duck_gain(VOICE, depth_db=6.0, thresh=0.006, att=0.03, rel=0.45)
# fader ride: on any word that would sit less than RIDE_TO dB over the bed, pull the bed down just enough
# (at most 12 dB), with 60 ms ramps. Word timings come from the alignment, so this is exact.
RIDE_TO = 13.0
rms_db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
ride_db = np.zeros(VOICE.shape[1] // 480 + 1)          # 10 ms control rate
pre = MUSb + AMBb
for w in edl['words']:
    a, b = dsp.secs(w['s']), dsp.secs(w['e'])
    if b - a < dsp.secs(0.04):
        continue
    need = RIDE_TO - (rms_db(VOICE[:, a:b]) - rms_db(pre[:, a:b]))
    if need > 0:
        i0, i1 = a // 480, b // 480 + 1
        ride_db[i0:i1] = np.maximum(ride_db[i0:i1], min(need, 12.0))
from scipy.ndimage import maximum_filter1d, uniform_filter1d
ride_db = uniform_filter1d(maximum_filter1d(ride_db, 7), 7)          # hold 60 ms either side, then smooth
ride = dsp.db(-np.interp(np.arange(VOICE.shape[1]), np.arange(len(ride_db)) * 480, ride_db))
MUSb, AMBb = MUSb * ride, AMBb * ride
bed = MUSb + AMBb
fx = SFX * dsp.duck_gain(VOICE, depth_db=5.0, thresh=0.01)
mix = VOICE + bed + fx
n = mix.shape[1]
mix[:, :dsp.secs(0.4)] *= np.linspace(0, 1, dsp.secs(0.4))
mix[:, n - dsp.secs(1.5):] *= np.linspace(1, 0, dsp.secs(1.5)) ** 1.5

# ---------------------------------------------------------------- master: gentle high shelf, -14 LUFS integrated, true peak <= -1 dBTP
lr = lambda fn, x, fc: fn(fn(x, fc, 2), fc, 2)         # Linkwitz-Riley split: low + high sums flat
mix = lr(dsp.lp, mix, 6000) + 0.7 * lr(dsp.hp, mix, 6000)   # about -3 dB above 6 kHz: tames the take's crisp top
lufs = meter.integrated_loudness(mix.T)
mix = mix * dsp.db(-14.0 - lufs)
for _ in range(5):
    mix = dsp.limit(mix, ceiling_db=-1.3)
    lufs = meter.integrated_loudness(mix.T)
    if abs(lufs + 14) < 0.1:
        break
    mix = mix * dsp.db(-14.0 - lufs)
mix = dsp.limit(mix, ceiling_db=-1.3)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
sf.write(OUT, mix.T, dsp.SR, subtype='PCM_24')

# ---------------------------------------------------------------- QA
gain = 10 ** ((meter.integrated_loudness(mix.T) - lufs) / 20)       # ~1 after the last pass
rest = (bed + fx)
marg, worst = [], []
for w in edl['words']:
    a, b = dsp.secs(w['s']), dsp.secs(w['e'])
    if b - a < dsp.secs(0.06):
        continue
    v = rms_db(VOICE[:, a:b])
    m = v - rms_db(rest[:, a:b])
    marg.append(m)
    worst.append((m, w['s'], w['w'], v, rms_db(MUSb[:, a:b]), rms_db(AMBb[:, a:b]), rms_db(fx[:, a:b])))
worst.sort()
marg = np.array(marg)
spec = np.abs(np.fft.rfft(mix.mean(axis=0) * np.hanning(n))) ** 2
f = np.fft.rfftfreq(n, 1 / dsp.SR)
tot = spec[(f >= 20) & (f <= 20000)].sum()
share = lambda lo, hi: 10 * np.log10(spec[(f >= lo) & (f < hi)].sum() / tot)
print(f'mix {DUR:.1f} s: {meter.integrated_loudness(mix.T):.2f} LUFS, true peak {dsp.true_peak_db(mix):.2f} dBTP, {n_sfx} scene effects')
print(f'word margins over {len(marg)} words: median {np.median(marg):.1f} dB, p5 {np.percentile(marg, 5):.1f}, p1 {np.percentile(marg, 1):.1f} '
      f'(bars: >= 18 / 11 / 8)')
shot_at = lambda t: [x['id'] for x in shots if x['start'] <= t][-1]
print('lowest words: ' + '; '.join(f'{m:.1f} dB "{w}" {t:.1f}s {shot_at(t)} (v {v:.0f} mus {mu:.0f} amb {am:.0f} fx {fx_:.0f})' for m, t, w, v, mu, am, fx_ in worst[:10]))
print(f'tonal balance: 30-120 Hz {share(30, 120):.1f} dB (bar -12..-16), 6-15 kHz {share(6000, 15000):.1f} dB (bar -18..-22) -> {OUT}')
