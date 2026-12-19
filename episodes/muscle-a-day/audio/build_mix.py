"""Episode mix: the narrator take and character clips (placed by audio/edl.json), room sound per location,
underscore per story beat, effects from the scenes (audio/sfx.json), ducking and mastering.

Run from the repo root:  .venv/bin/python episodes/muscle-a-day/audio/build_mix.py
(VO_DIR=<dir> runs it on test signals in another folder and writes build/mix_dryrun.wav instead.)
Writes episodes/muscle-a-day/build/mix.wav (48 kHz, 24-bit stereo) and prints the QA numbers
(loudness, true peak, voice-over-bed margin per word, tonal balance).
"""
import json
import os
import sys

import numpy as np
import pyloudnorm as pyln
import soundfile as sf
from scipy.signal import resample_poly

EP = 'muscle-a-day'
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
E = os.path.join(ROOT, 'episodes', EP)
sys.path.insert(0, os.path.join(ROOT, 'engine', 'audio'))
import dsp  # noqa: E402
import score  # noqa: E402
from dsp import place  # noqa: E402

VO = os.environ.get('VO_DIR', 'vo')            # VO_DIR only for dry runs of the mix before the recordings exist
OUT = os.path.join(E, 'build', 'mix.wav' if VO == 'vo' else 'mix_dryrun.wav')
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
        x = load48(os.path.join(E, VO, p['file']))
        x = dsp.hp(x, 70)
        x = x - 0.5 * dsp.hp(x, 7000, 2)                                   # soften the take's crisp top a little
        # this narrator's pitch sits near 95 Hz, so the chest is heavy: a gentle 3 dB shelf below 130 Hz (Linkwitz-Riley split, flat sum)
        x = 0.71 * dsp.lp(dsp.lp(x, 130, 2), 130, 2) + dsp.hp(dsp.hp(x, 130, 2), 130, 2)
        if first_take is None:
            first_take = x
        else:                                                              # later takes: match the first take's tone
            x, corr = match_eq(x, first_take)
            print(f'{p["file"]}: tone matched to the first take (EQ {corr.min():+.1f}..{corr.max():+.1f} dB)')
        takes[p['file']] = x * dsp.db(-18 - meter.integrated_loudness(x))      # each take to -18 LUFS
    x = takes[p['file']][dsp.secs(p['src0']):dsp.secs(p['src1'])].copy()
    place(VOICE, dsp.fade(x, 0.008, 0.012), p['at'], 0, 0.0)
for c in edl['chars']:
    if c.get('kind') == 'bubble':                                      # shown as a speech bubble: no recording, silent slot
        continue
    x = load48(os.path.join(E, VO, 'characters', c['file']))
    x = dsp.hp(x, 80)
    x = x * dsp.db(-18.5 - meter.integrated_loudness(x))
    x = x[dsp.secs(c['src0']):dsp.secs(c['src1'])].copy()
    pan = {'nana': 0.12, 'theo': -0.12, 'mum': 0.1, 'teacher': -0.08}.get(c['speaker'], 0)
    if c.get('kind') == 'think':                                       # inner voice: a touch thinner and closer, a short soft room
        x = dsp.hp(x, 140)
        x = x - 0.35 * dsp.hp(x, 6500, 2)
        wet = dsp.reverb(np.vstack([x, x]) * 0.5, size=0.45, damp=3800, wet=1.0, seed=31)
        y = np.vstack([x * (1 - pan) , x * (1 + pan)]) * 0.5 ** 0.5 + 0.16 * wet[:, :x.size]
        place(VOICE, dsp.fade(y, 0.01, 0.03), c['at'], 0, 0.0)
    else:
        place(VOICE, dsp.fade(x, 0.01, 0.03), c['at'], 0, pan)

# ---------------------------------------------------------------- story beats: (first shot, music mood, key)
BEATS = [
    ('o_wake', 'light', 'D'), ('o_scale', 'playful', 'D'), ('o_again', 'tension', 'A'), ('o_rule', 'build', 'D'),
    ('o_catch', 'tension', 'A'), ('o_promise', 'build', 'F'), ('o_start', 'stop', 'F'),
    ('a_label', 'light', 'C'), ('a_baby', 'tender', 'C'), ('a_fact', 'wonder', 'C'), ('a_you', 'playful', 'G'),
    ('a_brake', 'wonder', 'D'), ('a_cattle', 'playful', 'G'), ('a_boy', 'wonder', 'D'), ('a_story', 'tender', 'D'),
    ('b_label', 'light', 'G'), ('b_hoodie', 'playful', 'G'), ('b_hungry', 'sneaky', 'A'), ('b_fact', 'wonder', 'G'),
    ('b_cal', 'build', 'D'), ('b_meals', 'playful', 'D'), ('b_shop', 'playful', 'F'),
    ('c_label', 'light', 'Bb'), ('c_blazer', 'playful', 'Bb'), ('c_strong', 'build', 'D'), ('c_creak', 'sneaky', 'A'),
    ('c_knees', 'tension', 'A'), ('c_thirty', 'wonder', 'G'), ('c_fine', 'tender', 'G'),
    ('d_label', 'light', 'C'), ('d_weight', 'playful', 'C'), ('d_share', 'wonder', 'C'), ('d_burn', 'build', 'D'),
    ('d_hundred', 'tension', 'A'), ('d_doctor', 'sneaky', 'D'), ('d_tendon', 'wonder', 'G'), ('d_teens', 'tender', 'G'),
    ('d_yours', 'playful', 'F'),
    ('e_label', 'light', 'G'), ('e_size', 'playful', 'G'), ('e_chair', 'sneaky', 'D'), ('e_sink', 'playful', 'D'),
    ('e_lift', 'tension', 'A'), ('e_pool', 'wonder', 'C'), ('e_bones', 'tension', 'A'), ('e_race', 'playful', 'F'),
    ('f_label', 'tension', 'A'), ('f_total', 'build', 'A'), ('f_gorilla', 'wonder', 'D'), ('f_food', 'playful', 'D'),
    ('f_water', 'sneaky', 'A'), ('f_bed', 'tender', 'F'), ('f_door', 'tension', 'A'), ('f_stuck', 'playful', 'F'),
    ('g_what', 'tension', 'A'), ('g_not', 'build', 'A'), ('g_first', 'tender', 'C'), ('g_point', 'build', 'D'),
    ('g_end', 'tender', 'G'), ('z_q', 'wonder', 'C'), ('z_next', 'playful', 'G'),
]
missing = [b[0] for b in BEATS if b[0] not in SHOT]
assert not missing, missing
starts = [SHOT[b[0]] for b in BEATS] + [DUR]


# ---------------------------------------------------------------- room sound per location
def room(loc, d, seed):
    s = seed
    if loc == 'hall_day':
        return [(dsp.room_tone(d, s, 360), -40), (dsp.clock(s + 1, n=max(1, int(d))), -44), (dsp.birds(d, s + 2, 0.2), -46)]
    if loc == 'hall_eve':                                         # front door open on a December evening
        return [(dsp.room_tone(d, s, 300), -41), (dsp.wind(d, s + 3, 0.7), -37), (dsp.traffic(d, s + 4), -47)]
    if loc == 'bed_day':
        return [(dsp.room_tone(d, s, 380), -41), (dsp.birds(d, s + 5, 0.3), -43)]
    if loc == 'bed_night':
        return [(dsp.room_tone(d, s, 280), -42), (dsp.wind(d, s + 6, 0.4), -45)]
    if loc == 'living_day':
        return [(dsp.room_tone(d, s, 380), -40), (dsp.birds(d, s + 7, 0.3), -43)]
    if loc == 'living_xmas':                                      # tree up, fire going
        return [(dsp.room_tone(d, s, 320), -41), (dsp.crackle(d, s + 8), -33)]
    if loc == 'kitchen_night':
        return [(dsp.room_tone(d, s, 300), -41), (dsp.hum(d, 50, 0.02), -29)]
    if loc == 'kitchen_day':
        return [(dsp.room_tone(d, s, 330), -39), (dsp.hum(d, 50, 0.02), -29), (dsp.birds(d, s + 9, 0.3), -42)]
    if loc == 'street_winter':
        return [(dsp.wind(d, s + 10, 0.8), -36), (dsp.traffic(d, s + 11), -46)]
    if loc == 'street_spring':
        return [(dsp.wind(d, s + 12, 0.4), -41), (dsp.birds(d, s + 13, 0.8), -35), (dsp.traffic(d, s + 14), -45)]
    if loc == 'street_summer':
        return [(dsp.wind(d, s + 15, 0.3), -42), (dsp.birds(d, s + 16, 1.0), -34), (dsp.murmur(d, s + 17, 0.4, 3000), -44)]
    if loc == 'class':
        return [(dsp.room_tone(d, s, 500), -40), (dsp.murmur(d, s + 18, 0.6), -37), (dsp.fluoro(d), -36)]
    if loc == 'field':
        return [(dsp.wind(d, s + 19, 0.7), -36), (dsp.birds(d, s + 20, 0.6), -38), (dsp.murmur(d, s + 21, 0.5, 3000), -42)]
    if loc == 'farm':
        return [(dsp.wind(d, s + 22, 0.6), -37), (dsp.birds(d, s + 23, 0.9), -35)]
    if loc == 'doctor':
        return [(dsp.room_tone(d, s, 450), -40), (dsp.fluoro(d), -35), (dsp.murmur(d, s + 24, 0.3, 2400), -46)]
    if loc == 'nana':
        return [(dsp.room_tone(d, s, 300), -41), (dsp.clock(s + 25, n=max(1, int(d))), -42)]
    if loc == 'mall':
        return [(dsp.room_tone(d, s, 520), -40), (dsp.fluoro(d), -38)]
    if loc == 'pool':                                             # tiled hall: big wet room
        x = dsp.room_tone(d, s, 650)
        return [(x, -38), (dsp.wind(d, s + 26, 0.25), -44)]
    return [(dsp.room_tone(d, s, 400), -41)]


# room sound follows the set each shot is in (finer than the music beats); shots not listed keep the room before them
LOCS = [
    ('o_wake', 'hall_day'), ('o_scale', 'bed_day'), ('o_again', 'bed_night'), ('o_rule', 'living_day'),
    ('o_promise', 'hall_eve'), ('o_start', 'living_day'),
    ('a_cattle', 'farm'), ('a_boy', 'living_day'),
    ('b_label', 'living_xmas'), ('b_hungry', 'kitchen_night'), ('b_meals', 'kitchen_day'),
    ('c_label', 'street_winter'), ('c_blazer', 'class'), ('c_strong', 'kitchen_day'), ('c_creak', 'bed_night'),
    ('c_knees', 'field'), ('c_thirty', 'street_winter'), ('c_fine', 'field'),
    ('d_label', 'street_spring'), ('d_weight', 'bed_day'), ('d_burn', 'living_day'), ('d_doctor', 'doctor'),
    ('d_yours', 'street_spring'),
    ('e_label', 'street_summer'), ('e_size', 'nana'), ('e_chair', 'bed_day'), ('e_lift', 'mall'), ('e_pool', 'pool'),
    ('e_bones', 'street_summer'),
    ('f_label', 'living_xmas'), ('f_food', 'kitchen_day'), ('f_water', 'living_xmas'), ('f_bed', 'bed_night'),
    ('f_door', 'hall_eve'), ('g_first', 'living_xmas'),
]
missing = [l[0] for l in LOCS if l[0] not in SHOT]
assert not missing, missing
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
        n = dsp.secs(d)
        if x.shape[1] < n:                                        # short generators (the clock) loop to fill the room
            x = np.tile(x, (1, n // x.shape[1] + 1))
        place(AMB, dsp.fade(x[:, :n].copy(), 0.06 if i else 0.5, XF), t0, g)

# ---------------------------------------------------------------- underscore
sections = []
for i, b in enumerate(BEATS):
    sections.append({'t0': starts[i], 't1': starts[i + 1], 'mood': b[1], 'key': b[2]})
MUS = score.render(sections, DUR)

# ---------------------------------------------------------------- effects from the scenes (engine/render/dump_sfx.cjs)
def make_fx(kind, a, seed):
    """one effect: the scene's kind and arguments -> a mono or stereo array (None if unknown)"""
    a = dict(a)
    d = a.pop('d', None)
    if kind == 'ding':
        return dsp.chime(seed=seed)
    if kind == 'stamp':                                           # rubber stamp on paper
        x = dsp.thump(f0=150, f1=70, d=0.16, seed=seed, click_amt=0.8) * 0.8
        p = dsp.paper(0.12, seed)[:x.size]
        x[:p.size] += 0.4 * p
        return x
    if kind == 'thunk':
        return dsp.thump(f0=110, f1=55, d=0.22, seed=seed, click_amt=0.35)
    if kind == 'sofa':                                            # flopping onto cushions
        x = dsp.thump(f0=70, f1=40, d=0.35, seed=seed, click_amt=0.02)
        p = dsp.rustle(0.35, seed)[:x.size]
        x[:p.size] += 0.4 * p
        return x
    if kind == 'step':
        return dsp.footstep('snow' if a.get('snow') else 'tile', seed=seed)
    if kind == 'fire':
        return dsp.crackle(d or 4.0, seed)
    if kind == 'sparkle':
        return dsp.twinkle(seed=seed)
    if kind == 'snap':
        return dsp.click(f=1900, d=0.03, seed=seed, noise=0.7)
    if kind == 'slide':
        return dsp.whoosh(0.5, 200, 2500, seed=seed, peak=0.5)
    if kind == 'rise':                                            # a riser: slow swell, cut at the top
        x = dsp.whoosh(1.0, 200, 6000, seed=seed, peak=0.6)
        return x * np.linspace(0.2, 1, x.size) ** 2
    if kind == 'party':
        return dsp.applause(d or 2.5, seed, 0.7)
    if kind == 'mall':
        return dsp.murmur(d or 8.0, seed, 1.4, 2600)
    if kind == 'pool':                                            # swimmers and splashes in a tiled hall
        x = dsp.murmur(d or 10.0, seed, 1.3, 3000)
        x = x.mean(axis=0) if x.ndim == 2 else x
        for j in range(int((d or 10.0) / 3)):
            sp = dsp.splash(seed + j) * 0.25
            i = dsp.secs(1.0 + j * 3.0 + (seed * 7 + j * 13) % 10 / 10)
            x[i:i + sp.size] += sp[:max(0, x.size - i)]
        return dsp.reverb(np.vstack([x, x]) * 0.7, size=1.8, wet=0.35, seed=seed)
    if kind in ('wind', 'crowd', 'birds', 'murmur', 'crackle'):   # these take a duration first
        return getattr(dsp, kind)(d or 3.0, seed)
    if kind == 'pen':
        kind = 'scribble'
    if kind == 'type':
        kind = 'keytap'
    fn = getattr(dsp, kind, None)
    if fn is None:
        return None
    names = fn.__code__.co_varnames[:fn.__code__.co_argcount]
    if d is not None and 'd' in names:
        a['d'] = d
    if 'seed' in names:
        a['seed'] = seed
    a = {k: v for k, v in a.items() if k in names}
    return fn(**a)


SFX = dsp.bus(DUR)
sfx_path = os.path.join(E, 'audio', 'sfx.json')
n_sfx = 0
if os.path.exists(sfx_path):
    for ev in json.load(open(sfx_path)):
        kind, at = ev['k'], ev['t']
        g, pan, seed = ev.get('g', -18), ev.get('pan', 0), ev.get('seed', int(at * 1000) % 100000)
        a = ev.get('a', {})
        x = make_fx(kind, a, seed)
        if x is None:
            print('unknown sfx', kind)
            continue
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
mix = lr(dsp.lp, mix, 6000) + 0.42 * lr(dsp.hp, mix, 6000)   # about -7.5 dB above 6 kHz: tames the take's crisp top
mix = 0.86 * lr(dsp.lp, mix, 120) + lr(dsp.hp, mix, 120)     # about -1.3 dB below 120 Hz: this take sits a little heavy in the low end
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
if os.environ.get('DIAG'):
    for name, x in (('voice', VOICE), ('music', MUSb), ('room', AMBb), ('fx', fx)):
        m = x.mean(axis=0); sp = np.abs(np.fft.rfft(m)) ** 2; ff = np.fft.rfftfreq(m.size, 1 / dsp.SR)
        tt = sp[(ff >= 20) & (ff <= 20000)].sum()
        lo = 10 * np.log10(sp[(ff >= 30) & (ff < 120)].sum() / tt)
        print(f'{name}: level {rms_db(x):.1f} dB, 30-120 Hz share {lo:.1f} dB, 30-120 Hz abs {10*np.log10(sp[(ff >= 30) & (ff < 120)].sum()+1e-20):.1f}')
