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
    bands = np.geomspace(lo, hi, 8)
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


# ---------------------------------------------------------------- music
NOTE = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}


def hz(name):
    """'A4' -> 440.0"""
    n, o = name[:-1], int(name[-1])
    return 440.0 * 2 ** ((NOTE[n] + 12 * (o + 1) - 69) / 12)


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
    """Smoothed amplitude envelope (mono) for ducking."""
    a = np.abs(x if x.ndim == 1 else x.mean(axis=0))
    ga, gr = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR))
    out = np.zeros_like(a)
    v = 0.0
    for i, s in enumerate(a):
        g = ga if s > v else gr
        v = g * v + (1 - g) * s
        out[i] = v
    return out


def duck_gain(voice, depth_db=8.0, thresh=0.01, att=0.05, rel=0.35):
    """Gain curve that dips `depth_db` while the voice is present."""
    e = envelope_follow(voice, att, rel)
    k = np.clip(e / thresh, 0, 1)
    return db(-depth_db * k)


def true_peak_db(x):
    up = signal.resample_poly(x, 4, 1, axis=-1)
    return 20 * np.log10(np.max(np.abs(up)) + 1e-12)


def limit(x, ceiling_db=-1.2, release=0.08, look=0.003):
    """Look-ahead peak limiter on 4x-oversampled peaks (keeps true peak under ceiling_db)."""
    from scipy.ndimage import minimum_filter1d
    c = db(ceiling_db)
    n = x.shape[1]
    up = np.abs(signal.resample_poly(x, 4, 1, axis=-1)).max(axis=0)[:4 * n]
    pk = up.reshape(n, 4).max(axis=1)
    need = minimum_filter1d(np.minimum(1, c / np.maximum(pk, 1e-9)), size=2 * secs(look) + 1, mode='nearest')
    g = np.empty_like(need)
    v = 1.0
    r = np.exp(-1 / (release * SR))
    for i, s_ in enumerate(need):
        v = s_ if s_ < v else r * v + (1 - r) * s_
        g[i] = v
    return x * g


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
