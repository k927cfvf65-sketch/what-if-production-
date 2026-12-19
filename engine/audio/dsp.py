"""Procedural sound kit for v2 episodes: ambience, foley-style effects and a small felt-piano / pizzicato synth.

Everything is 48 kHz float. Mono generators return 1-D arrays; place() adds them into a stereo bus.
All randomness is seeded, so a mix rebuilds bit-identically.
"""
import numpy as np
from scipy import signal

SR = 48000


def secs(d):
    return int(round(d * SR))


def t_(d):
    return np.arange(secs(d)) / SR


def rng(seed):
    return np.random.default_rng(seed)


# ---------------------------------------------------------------- filters
def _sos(kind, f, order=2):
    return signal.butter(order, f, btype=kind, fs=SR, output='sos')


def lp(x, f, order=2):
    return signal.sosfilt(_sos('lowpass', f, order), x, axis=-1)


def hp(x, f, order=2):
    return signal.sosfilt(_sos('highpass', f, order), x, axis=-1)


def bp(x, lo, hi, order=2):
    return signal.sosfilt(_sos('bandpass', [lo, hi], order), x, axis=-1)


def pink(n, r):
    """1/f noise by spectral shaping, unit RMS."""
    X = np.fft.rfft(r.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    f[0] = f[1]
    y = np.fft.irfft(X / np.sqrt(f), n)
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-12)


def env(n, a=0.005, r=0.05, shape=1.0):
    """Attack/exponential-decay envelope of n samples."""
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / max(r, 1e-4))
    return e ** shape


def fade(x, fi=0.01, fo=0.01):
    x = x.copy()
    a, b = secs(fi), secs(fo)
    if a:
        x[..., :a] *= np.linspace(0, 1, a)
    if b:
        x[..., -b:] *= np.linspace(1, 0, b)
    return x


def db(g):
    return 10 ** (g / 20)


# ---------------------------------------------------------------- bus helpers
def bus(dur):
    return np.zeros((2, secs(dur)))


def place(B, x, at, gain_db=0.0, pan=0.0):
    """Add mono (or stereo) x into stereo bus B at time `at` with constant-power pan (-1 left .. 1 right)."""
    i = secs(at)
    if i >= B.shape[1]:
        return
    if x.ndim == 1:
        th = (pan + 1) * np.pi / 4
        x = np.vstack([x * np.cos(th), x * np.sin(th)]) * np.sqrt(2)
    j = min(B.shape[1], i + x.shape[1])
    if i < 0:
        x, i = x[:, -i:], 0
    B[:, i:j] += x[:, :j - i] * db(gain_db)


def reverb(x, size=1.4, damp=4500, wet=0.18, seed=1):
    """Small-room stereo reverb: decaying filtered noise impulse response."""
    r = rng(seed)
    n = secs(size)
    t = np.arange(n) / SR
    decay = np.exp(-t * 6.9 / size)
    ir = np.vstack([lp(r.standard_normal(n), damp) * decay, lp(r.standard_normal(n), damp) * decay])
    ir[:, :secs(0.012)] = 0
    ir /= np.sqrt(np.sum(ir ** 2, axis=1, keepdims=True))
    if x.ndim == 1:
        x = np.vstack([x, x])
    wetsig = np.vstack([signal.fftconvolve(x[c], ir[c])[:x.shape[1]] for c in range(2)])
    return x * (1 - wet) + wetsig * wet * 1.6


# ---------------------------------------------------------------- ambience
def room_tone(dur, seed=1, warm=380):
    r = rng(seed)
    n = secs(dur)
    L = hp(lp(pink(n, r), warm, 2), 35)
    R = hp(lp(pink(n, r), warm, 2), 35)
    wob = 1 + 0.15 * np.sin(2 * np.pi * 0.07 * np.arange(n) / SR + 1.3)
    return np.vstack([L, R]) * wob * 0.1


def hum(dur, f=50, level=0.02):
    t = t_(dur)
    return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2 * f * t) + 0.2 * np.sin(2 * np.pi * 3 * f * t)) * level


def chirp(r, f0=None):
    """One bird chirp: fast pitch sweep with a little warble."""
    d = r.uniform(0.04, 0.12)
    t = t_(d)
    f0 = f0 or r.uniform(3000, 5200)
    sweep = f0 * (1 + r.uniform(-0.35, 0.35) * t / d) * (1 + 0.04 * np.sin(2 * np.pi * r.uniform(30, 60) * t))
    ph = 2 * np.pi * np.cumsum(sweep) / SR
    return np.sin(ph) * np.sin(np.pi * t / d) ** 2


def birds(dur, seed=2, density=0.8):
    """Distant garden birds: little phrases of 2-6 chirps, panned."""
    r = rng(seed)
    B = bus(dur)
    t = r.uniform(0, 0.6)
    while t < dur:
        f0 = r.uniform(2800, 5000)
        pan = r.uniform(-0.7, 0.7)
        tt = t
        for _ in range(r.integers(2, 7)):
            place(B, chirp(r, f0 * r.uniform(0.9, 1.15)), tt, -6 + r.uniform(-4, 2), pan)
            tt += r.uniform(0.07, 0.16)
        t = tt + r.uniform(0.6, 1.8) / density
    return lp(B, 7000) * 0.5


# ---------------------------------------------------------------- effects
def whoosh(d=0.4, lo=300, hi=4000, seed=3, peak=0.55):
    """Air whoosh: noise through a band that sweeps up then down, envelope peaking at `peak` (0..1)."""
    r = rng(seed)
    n = secs(d)
    x = pink(n, r)
    bands = np.geomspace(min(lo, hi), max(lo, hi), 8)                 # lo > hi sweeps downwards
    tt = np.linspace(0, 1, n)
    centre = np.exp(np.interp(tt, [0, peak, 1], [np.log(lo * 1.5), np.log(hi), np.log(lo * 2)]))
    y = np.zeros(n)
    for k in range(len(bands) - 1):
        c = np.sqrt(bands[k] * bands[k + 1])
        w = np.exp(-0.5 * (np.log(centre / c) / 0.45) ** 2)
        y += bp(x, bands[k], bands[k + 1]) * w
    e = np.interp(tt, [0, peak, 1], [0, 1, 0]) ** 1.6
    return y * e * 0.6


def click(f=2800, d=0.018, seed=4, noise=0.4):
    r = rng(seed)
    t = t_(d)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / (d / 4)) + noise * hp(r.standard_normal(len(t)), 2000) * np.exp(-t / (d / 6))
    return x * 0.5


def flap(seed=5):
    """Mechanical flip-digit flap: a crisp tick with a small body thud."""
    r = rng(seed)
    d = 0.045
    t = t_(d)
    tick = hp(r.standard_normal(len(t)), 1800) * np.exp(-t / 0.004)
    body = np.sin(2 * np.pi * 210 * t) * np.exp(-t / 0.012)
    return (0.55 * tick + 0.45 * body) * 0.6


def thump(f0=95, f1=48, d=0.28, seed=6, click_amt=0.25):
    """Soft low thump (stamp, landing, camera kick)."""
    r = rng(seed)
    t = t_(d)
    f = f1 + (f0 - f1) * np.exp(-t / 0.04)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (d / 4))
    x += click_amt * lp(r.standard_normal(len(t)), 3000) * np.exp(-t / 0.006)
    return x * 0.8


def paper(d=0.25, seed=7):
    """Paper flick / card handling: grainy band noise."""
    r = rng(seed)
    n = secs(d)
    grains = (r.random(n) < 0.004).astype(float)
    g = signal.lfilter([1], [1, -0.995], grains)
    x = bp(r.standard_normal(n), 900, 7000) * (0.25 + np.minimum(1, g))
    return fade(x * env(n, 0.01, d / 2.5), 0.002, 0.02) * 0.35


def pop(f0=520, f1=980, d=0.07):
    t = t_(d)
    f = np.interp(t, [0, d], [f0, f1])
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 1.5 * 0.45


def footstep(surface='tile', seed=8):
    r = rng(seed)
    d = 0.11
    t = t_(d)
    heel = np.sin(2 * np.pi * r.uniform(80, 110) * t) * np.exp(-t / 0.018)
    if surface == 'tile':
        tap = bp(r.standard_normal(len(t)), 600, 5000) * np.exp(-t / 0.01)
        x = 0.5 * heel + 0.6 * tap
    else:
        tap = bp(r.standard_normal(len(t)), 200, 1800) * np.exp(-t / 0.02)
        x = 0.7 * heel + 0.4 * tap
    return x * r.uniform(0.7, 1.0) * 0.6


def rustle(d=0.5, seed=9):
    """Duvet / clothes rustle."""
    r = rng(seed)
    n = secs(d)
    am = lp(np.abs(r.standard_normal(n)), 18) * 3
    x = bp(r.standard_normal(n), 400, 5000) * am
    return fade(x * np.sin(np.pi * np.arange(n) / n) ** 0.7, 0.01, 0.05) * 0.35


def beep(f=2600, d=0.09):
    t = t_(d)
    return np.sign(np.sin(2 * np.pi * f * t)) * 0.12 * fade(np.ones(len(t)), 0.003, 0.01)



def twinkle(seed=13, down=0):
    """Small sparkle: a quick run of soft bell pings, rising (or falling with down=1). The gold zero sound."""
    r = rng(seed)
    n_p = int(r.integers(5, 8))
    base = np.geomspace(1700, 4200, n_p) * r.uniform(0.94, 1.06)
    if down:
        base = base[::-1]
    gap = r.uniform(0.026, 0.038)
    out = np.zeros(secs(gap * n_p + 0.3))
    for i, f in enumerate(base):
        t = t_(r.uniform(0.09, 0.16))
        ping = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.02)) * np.exp(-t / 0.045)
        a = secs(i * gap)
        out[a:a + len(ping)] += ping * (0.55 + 0.45 * (i / max(1, n_p - 1) if not down else 1 - i / max(1, n_p - 1)))
    return fade(out, 0.002, 0.03) * 0.22


def deflate(d=1.2, seed=14):
    """A balloon going down: a reedy squeal falling in pitch with a wobble, plus a breath of air."""
    r = rng(seed)
    t = t_(d)
    f = np.interp(t, [0, d], [560, 170]) * (1 + 0.06 * np.sin(2 * np.pi * 7.5 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    reed = sum(np.sin(k * ph) / k for k in range(1, 7))
    air = bp(r.standard_normal(len(t)), 800, 4000) * 0.25
    e = np.interp(t, [0, 0.04, d * 0.75, d], [0, 1, 0.7, 0]) ** 1.2
    return lp(reed * 0.6 + air, 3500) * e * 0.35

# ---------------------------------------------------------------- music
NOTE = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}


def hz(name):
    """'A4' -> 440.0"""
    n, o = name[:-1], int(name[-1])
    return 440.0 * 2 ** ((NOTE[n] + 12 * (o + 1) - 69) / 12)


def _memo(fn):
    """cache a note generator by its arguments; returns a fresh copy each call (callers may modify it)"""
    cache = {}

    def wrap(*a, **k):
        key = (a, tuple(sorted(k.items())))
        if key not in cache:
            cache[key] = fn(*a, **k)
        return cache[key].copy()
    wrap.__name__, wrap.__doc__ = fn.__name__, fn.__doc__
    return wrap


@_memo
def felt_piano(f, d=2.5, vel=0.7, seed=10):
    """Soft felt piano: inharmonic partials with per-partial decay, felt hammer thump, warm low-pass."""
    r = rng(seed + int(f))
    t = t_(d)
    B = 0.00035
    x = np.zeros(len(t))
    for k in range(1, 10):
        fk = f * k * np.sqrt(1 + B * k * k)
        if fk > 9000:
            break
        amp = (1 / k ** 1.25) * (0.6 + 0.4 * vel) ** (k * 0.5)
        dec = (1.8 + 2.2 * (200 / f) ** 0.3) / (1 + 0.45 * (k - 1))
        x += amp * np.sin(2 * np.pi * fk * t + r.uniform(0, 6.28)) * np.exp(-t / dec)
    x *= np.minimum(1, t / 0.006)
    hammer = lp(r.standard_normal(len(t)), 900) * np.exp(-t / 0.012) * 0.08
    y = lp(x + hammer, 1800 + 2200 * vel)
    return fade(y * vel * 0.32, 0, 0.08)


@_memo
def pizz(f, d=0.7, vel=0.7, seed=11):
    """Plucked string (Karplus-Strong) with a woody body."""
    r = rng(seed + int(f))
    n = secs(d)
    p = max(2, int(round(SR / f)))
    buf = r.uniform(-1, 1, p)
    buf = lp(buf, min(8000, f * 6))
    y = np.zeros(n)
    loss = 0.996 - 0.0006 * (f / 200)
    for i in range(n):
        y[i] = buf[i % p]
        buf[i % p] = loss * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    body = bp(y, 180, 3200)
    return fade((0.6 * y + 0.5 * body) * vel * 0.3 * np.exp(-np.arange(n) / SR / (d / 2.2)), 0.001, 0.05)


def chord(names, at, d, B, vel=0.5, spread=0.03, inst=felt_piano, gain_db=0.0, pan=0.0):
    for i, nm in enumerate(names):
        place(B, inst(hz(nm), d, vel), at + i * spread, gain_db, pan + (i - len(names) / 2) * 0.12)


# ---------------------------------------------------------------- mix helpers
def envelope_follow(x, att=0.04, rel=0.3):
    """Smoothed amplitude envelope (mono) for ducking. Runs at a 1 kHz control rate, then interpolates."""
    a = np.abs(x if x.ndim == 1 else x.mean(axis=0))
    blk = 48
    nb = int(np.ceil(len(a) / blk))
    pk = np.pad(a, (0, nb * blk - len(a))).reshape(nb, blk).max(axis=1)
    cr = SR / blk
    ga, gr = np.exp(-1 / (att * cr)), np.exp(-1 / (rel * cr))
    out = np.empty(nb)
    v = 0.0
    for i, s_ in enumerate(pk.tolist()):
        g = ga if s_ > v else gr
        v = g * v + (1 - g) * s_
        out[i] = v
    return np.interp(np.arange(len(a)), np.arange(nb) * blk + blk / 2, out)


def duck_gain(voice, depth_db=8.0, thresh=0.01, att=0.05, rel=0.35):
    """Gain curve that dips `depth_db` while the voice is present."""
    e = envelope_follow(voice, att, rel)
    k = np.clip(e / thresh, 0, 1)
    return db(-depth_db * k)


def true_peak_db(x):
    up = signal.resample_poly(x, 4, 1, axis=-1)
    return 20 * np.log10(np.max(np.abs(up)) + 1e-12)


def limit(x, ceiling_db=-1.2, release=0.08, look=0.003):
    """Look-ahead peak limiter on 4x-oversampled peaks (keeps true peak under ceiling_db).
    Gain runs per 16-sample block (look-ahead covers the block), then is interpolated sample-accurately."""
    from scipy.ndimage import minimum_filter1d
    c = db(ceiling_db)
    n = x.shape[1]
    up = np.abs(signal.resample_poly(x, 4, 1, axis=-1)).max(axis=0)[:4 * n]
    pk = np.pad(up, (0, 4 * n - len(up))).reshape(n, 4).max(axis=1)
    need = minimum_filter1d(np.minimum(1, c / np.maximum(pk, 1e-9)), size=2 * secs(look) + 1, mode='nearest')
    blk = 16
    nb = int(np.ceil(n / blk))
    nb_need = np.pad(need, (0, nb * blk - n), constant_values=1).reshape(nb, blk).min(axis=1)
    nb_need = np.minimum(nb_need, np.concatenate([nb_need[1:], [1.0]]))      # reach the next block's level in time
    g = np.empty(nb)
    v = 1.0
    r = np.exp(-blk / (release * SR))
    for i, s_ in enumerate(nb_need.tolist()):
        v = s_ if s_ < v else r * v + (1 - r) * s_
        g[i] = v
    gs = np.interp(np.arange(n), np.arange(nb) * blk, g)
    gs = np.minimum(gs, need)                                                   # never above what each sample needs
    return x * gs


def scribble(d=0.16, seed=12):
    """Ballpoint pen writing one letter: scratchy band noise with quick stroke bursts."""
    r = rng(seed)
    n = secs(d)
    strokes = np.zeros(n)
    t = 0
    while t < n:
        ln = int(r.uniform(0.02, 0.05) * SR)
        strokes[t:t + ln] = np.sin(np.linspace(0, np.pi, len(strokes[t:t + ln]))) * r.uniform(0.6, 1)
        t += ln + int(r.uniform(0.005, 0.02) * SR)
    x = bp(r.standard_normal(n), 2200, 7500) * strokes + 0.3 * bp(r.standard_normal(n), 500, 1500) * strokes
    return fade(x * 0.3, 0.003, 0.01)


# ---------------------------------------------------------------- more ambience (v3 episodes)
def murmur(dur, seed=20, density=1.0, warm=2600):
    """Room full of people talking, far off: band-passed noise with syllable-rate wobble, a few 'voices' panned."""
    r = rng(seed)
    n = secs(dur)
    out = np.zeros((2, n))
    t = np.arange(n) / SR
    for k in range(int(4 + 4 * density)):
        src = bp(r.standard_normal(n), r.uniform(250, 500), r.uniform(1400, warm))
        syl = 0.5 + 0.5 * np.sin(2 * np.pi * r.uniform(3.0, 5.5) * t + r.uniform(0, 6.3))
        phrase = np.clip(np.sin(2 * np.pi * r.uniform(0.15, 0.35) * t + r.uniform(0, 6.3)) * 1.6, 0, 1)
        v = src * syl * phrase
        pan = r.uniform(-0.8, 0.8)
        th = (pan + 1) * np.pi / 4
        out += np.vstack([v * np.cos(th), v * np.sin(th)])
    return lp(out, 3200) * 0.06 / np.sqrt(4 + 4 * density) * 3


def traffic(dur, seed=21):
    """Distant road: low rumble with slow swells of passing cars."""
    r = rng(seed)
    n = secs(dur)
    base = np.vstack([lp(pink(n, r), 300), lp(pink(n, r), 300)]) * 0.12
    t = np.arange(n) / SR
    sw = np.zeros(n)
    tt = r.uniform(0, 3)
    while tt < dur:
        c, w = tt, r.uniform(2.5, 5)
        sw += np.exp(-((t - c) / (w / 2.5)) ** 2) * r.uniform(0.4, 1)
        tt += r.uniform(3, 8)
    car = np.vstack([lp(pink(n, r), 900), lp(pink(n, r), 900)]) * sw * 0.18
    return hp(base + car, 30)


def wind(dur, seed=22, strength=1.0):
    """Outdoor wind: slowly gusting low-mid noise."""
    r = rng(seed)
    n = secs(dur)
    t = np.arange(n) / SR
    gust = 0.55 + 0.45 * np.sin(2 * np.pi * 0.11 * t + 1) * np.sin(2 * np.pi * 0.037 * t + 2)
    L = bp(pink(n, r), 120, 1200) * gust
    R = bp(pink(n, r), 120, 1200) * gust[::-1]
    return np.vstack([L, R]) * 0.22 * strength


def gull(r):
    """One seagull call: falling 'kee-ow' with a rough edge."""
    d = r.uniform(0.35, 0.6)
    t = t_(d)
    f = r.uniform(1300, 1700) * (1 - 0.35 * (t / d) ** 1.5)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)
    x *= np.sin(np.pi * t / d) ** 0.8 * (1 + 0.3 * np.sin(2 * np.pi * 35 * t))
    return bp(x, 700, 5000) * 0.25


def gulls(dur, seed=23, density=0.5):
    r = rng(seed)
    B = bus(dur)
    t = r.uniform(0.5, 2)
    while t < dur:
        for k in range(r.integers(1, 4)):
            place(B, gull(r), t + k * r.uniform(0.4, 0.7), r.uniform(-10, -2), r.uniform(-0.8, 0.8))
        t += r.uniform(2.5, 6) / density
    return B


def fluoro(dur, level=0.012):
    """Fluorescent-light buzz (100 Hz and its harmonics) for offices and classrooms."""
    t = t_(dur)
    x = sum(np.sin(2 * np.pi * 100 * k * t + k) / k ** 1.3 for k in range(1, 8))
    return x * level


def applause(d=3.0, seed=24, size=1.0):
    """A crowd clapping: dense random claps with a swell and a fade."""
    r = rng(seed)
    n = secs(d)
    x = np.zeros((2, n))
    k = int(220 * size * d)
    for _ in range(k):
        i = int(r.uniform(0, n - secs(0.03)))
        c = bp(r.standard_normal(secs(0.02)), r.uniform(800, 1800), r.uniform(3000, 6000)) * np.exp(-np.arange(secs(0.02)) / SR / 0.004)
        pan = r.uniform(-1, 1)
        x[0, i:i + len(c)] += c * (1 - pan) / 2
        x[1, i:i + len(c)] += c * (1 + pan) / 2
    e = np.minimum(1, np.arange(n) / secs(0.4)) * np.minimum(1, (n - np.arange(n)) / secs(1.2))
    return x * e * 0.25


def crackle(dur, seed=25):
    """Fireplace: soft roar with random pops."""
    r = rng(seed)
    n = secs(dur)
    roar = np.vstack([lp(pink(n, r), 500), lp(pink(n, r), 500)]) * 0.08
    pops = np.zeros(n)
    for _ in range(int(dur * 7)):
        i = int(r.uniform(0, n - 400))
        pops[i:i + 300] += hp(r.standard_normal(300), 1500) * np.exp(-np.arange(300) / 40) * r.uniform(0.1, 0.6)
    return roar + np.vstack([pops, pops]) * 0.3


def pc_hum(dur, seed=26):
    """Old desktop computer: fan whir, a low hum and occasional hard-drive ticks."""
    r = rng(seed)
    n = secs(dur)
    fan = bp(pink(n, r), 300, 2500) * 0.05 + hum(dur, 60, 0.01)
    ticks = np.zeros(n)
    for _ in range(int(dur * 3)):
        i = int(r.uniform(0, n - 600))
        ticks[i:i + 500] += bp(r.standard_normal(500), 2000, 6000) * np.exp(-np.arange(500) / 60) * r.uniform(0.05, 0.25)
    return np.vstack([fan + ticks, fan + ticks * 0.7])


# ---------------------------------------------------------------- shop and street foley (v3 Christmas episodes)
def _partials(fs, amps, decays, d):
    t = t_(d)
    return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / dc) for f, a, dc in zip(fs, amps, decays))


def bell(seed=40):
    """Shop door bell on a spring: two or three small inharmonic strikes as it swings."""
    r = rng(seed)
    f = r.uniform(2100, 2500)
    out = np.zeros(secs(1.4))
    for k, (at, a) in enumerate(((0.0, 1.0), (r.uniform(0.11, 0.15), 0.55), (r.uniform(0.26, 0.32), 0.3))):
        x = _partials([f, f * 2.41, f * 4.07], [1.0, 0.45, 0.2], [0.35, 0.18, 0.07], 1.0) * a
        x += 0.25 * a * hp(r.standard_normal(secs(1.0)), 3000) * np.exp(-t_(1.0) / 0.003)
        i = secs(at)
        out[i:i + x.size] += x[:out.size - i]
    return fade(out, 0.001, 0.2) * 0.16


def chime(seed=41):
    """Soft two-note 'payment sent' chime (a fifth apart)."""
    r = rng(seed)
    f = r.uniform(1300, 1400)
    out = np.zeros(secs(0.9))
    for at, ff in ((0.0, f), (0.12, f * 1.5)):
        x = _partials([ff, ff * 2, ff * 3], [1.0, 0.25, 0.08], [0.25, 0.12, 0.05], 0.75)
        i = secs(at)
        out[i:i + x.size] += x[:out.size - i]
    return fade(out, 0.004, 0.1) * 0.14


def tick(seed=42):
    """One clock or counter tick: a crisp click with a small wooden body."""
    r = rng(seed)
    t = t_(0.04)
    x = hp(r.standard_normal(t.size), 2500) * np.exp(-t / 0.0025) + 0.5 * np.sin(2 * np.pi * r.uniform(1400, 1800) * t) * np.exp(-t / 0.006)
    return x * 0.3


def clock(seed=43, n=4):
    """A wall clock: tick, tock, tick, tock (about 2 s)."""
    out = np.zeros(secs(n * 0.5 + 0.1))
    for k in range(n):
        x = tick(seed + k)
        if k % 2:
            x = lp(x, 2400) * 1.3                           # the tock is a little darker
        i = secs(k * 0.5)
        out[i:i + x.size] += x
    return out


def coin(seed=44):
    """A coin set down on a counter: a bright metal ring and one small bounce."""
    r = rng(seed)
    f = r.uniform(4200, 5600)
    out = np.zeros(secs(0.5))
    for at, a in ((0.0, 1.0), (r.uniform(0.06, 0.09), 0.4)):
        x = _partials([f, f * 1.47, f * 2.31], [1.0, 0.6, 0.3], [0.06, 0.04, 0.02], 0.3) * a
        x += 0.4 * a * hp(r.standard_normal(x.size), 3500) * np.exp(-t_(0.3) / 0.002)
        i = secs(at)
        out[i:i + x.size] += x[:out.size - i]
    return fade(out, 0.001, 0.05) * 0.15


def crowd(dur=6.0, seed=45):
    """A waiting crowd: murmur with a soft swell in and out."""
    x = murmur(dur, seed, 1.5, 2400)
    n = x.shape[1]
    e = np.minimum(1, np.minimum(np.arange(n) / secs(1.2), (n - np.arange(n)) / secs(1.5)))
    return x * e * 3.0


def door(seed=46):
    """A shop door opening: latch click, a short swish of air, a soft thud as it settles."""
    r = rng(seed)
    out = np.zeros(secs(0.8))
    c = click(1900, 0.02, seed, 0.6)
    out[:c.size] += c
    sw = bp(r.standard_normal(secs(0.35)), 300, 2500) * env(secs(0.35), 0.12, 0.2) * 0.12
    i = secs(0.06)
    out[i:i + sw.size] += sw
    th = thump(120, 60, 0.25, seed, 0.1) * 0.5
    i = secs(0.42)
    out[i:i + th.size] += th[:out.size - i]
    return out


def drawer(seed=47):
    """A till drawer sliding out: a short rumble, a stop and the little bell inside."""
    r = rng(seed)
    out = np.zeros(secs(1.0))
    sl = lp(r.standard_normal(secs(0.16)), 1200) * env(secs(0.16), 0.02, 0.06) * 0.3
    out[:sl.size] += sl
    th = thump(140, 80, 0.15, seed, 0.3) * 0.6
    i = secs(0.15)
    out[i:i + th.size] += th
    b = _partials([3100, 3100 * 2.4], [1.0, 0.3], [0.2, 0.08], 0.6) * 0.12
    out[i:i + b.size] += b[:out.size - i]
    return out


def laugh(seed=48, voices=3):
    """A small group laughing together, a little way off: voiced 'ha' syllables on an /a/ vowel."""
    r = rng(seed)
    out = np.zeros((2, secs(1.6)))
    for v in range(voices):
        f0 = r.uniform(140, 260)
        start = r.uniform(0, 0.25)
        nsyl = int(r.integers(4, 7))
        rate = r.uniform(4.5, 6.0)
        pan = r.uniform(-0.6, 0.6)
        for k in range(nsyl):
            d = r.uniform(0.07, 0.11)
            t = t_(d)
            ph = np.cumsum(f0 * (1 + 0.04 * r.standard_normal()) * (1 - 0.15 * k / nsyl) * np.ones(t.size)) / SR
            src = np.sign(np.sin(2 * np.pi * ph)) * 0.5 + 0.5 * r.standard_normal(t.size) * 0.4   # buzzy source, a little breath
            x = bp(src, 600, 950) + 0.6 * bp(src, 1100, 1400) + 0.15 * bp(src, 2400, 2900)
            x *= np.sin(np.pi * np.arange(t.size) / t.size) ** 1.5 * (1 - 0.6 * k / nsyl)
            i = secs(start + k / rate)
            th = (pan + 1) * np.pi / 4
            j = min(out.shape[1], i + x.size)
            out[:, i:j] += np.vstack([x * np.cos(th), x * np.sin(th)])[:, :j - i]
    return lp(out, 3200) * 0.35


def tape(seed=49):
    """Sticky tape pulled off the roll: a quick crackly rip."""
    r = rng(seed)
    n = secs(r.uniform(0.25, 0.35))
    imp = (r.random(n) < 0.03).astype(float) * r.uniform(0.3, 1.0, n)
    x = bp(signal.lfilter([1], [1, -0.6], imp), 1500, 7000) + 0.2 * bp(r.standard_normal(n), 2000, 6000)
    return fade(x * env(n, 0.02, 0.08), 0.002, 0.02) * 0.35


def keytap(seed=50):
    """One keyboard key: a plastic click with a soft bottom-out."""
    r = rng(seed)
    t = t_(0.05)
    x = hp(r.standard_normal(t.size), 1800) * np.exp(-t / 0.003) * 0.6 + np.sin(2 * np.pi * r.uniform(280, 360) * t) * np.exp(-t / 0.008) * 0.4
    return x * 0.35
