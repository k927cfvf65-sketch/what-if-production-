"""Procedural underscore for v2/v3 episodes: felt piano + pizzicato in a handful of moods.

    MUS = score.render(sections, duration)
    sections = [{'t0': 0.0, 't1': 30.5, 'mood': 'wonder', 'key': 'F', 'gain': 0}, ...]

Moods (STYLE section 6: light instruments, never over the voice):
  wonder   slow arpeggiated piano, high sparkle notes                    (72 bpm, major)
  playful  pizzicato bass on 1 and 3, off-beat pizz chords, pizz motif    (104 bpm, major)
  light    sparse pizz motif only (a quick comic beat)                   (100 bpm, major)
  sneaky   staccato walking pizz bass, minor, occasional high plucks     (96 bpm, minor)
  tension  low piano octaves and a pulsing pizz, minor, no melody         (84 bpm, minor)
  build    rising arpeggios that get denser to the end of the section     (110 bpm, major)
  tender   slow piano chords and a few melody notes                       (66 bpm, major)
  stop     silence (for a dead-air beat or a hard stop)
Every section starts on its own downbeat at t0, so music changes land exactly on the cut that starts it.
Deterministic: the same sections always give the same audio.
"""
import numpy as np

import dsp
from dsp import hz, place

KEYS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
MAJOR = [0, 2, 4, 5, 7, 9, 11]
MINOR = [0, 2, 3, 5, 7, 8, 10]
NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']

MOODS = {
    'wonder':  dict(bpm=72, scale=MAJOR, prog=[0, 5, 3, 4]),          # I vi IV V
    'playful': dict(bpm=104, scale=MAJOR, prog=[0, 3, 4, 0]),         # I IV V I
    'light':   dict(bpm=100, scale=MAJOR, prog=[0, 4]),
    'sneaky':  dict(bpm=96, scale=MINOR, prog=[0, 3, 4, 0]),          # i iv v i
    'tension': dict(bpm=84, scale=MINOR, prog=[0, 5, 3, 4]),          # i VI iv v
    'build':   dict(bpm=110, scale=MAJOR, prog=[0, 4, 5, 3]),         # I V vi IV
    'tender':  dict(bpm=66, scale=MAJOR, prog=[0, 3, 5, 4]),          # I IV vi V
}


def midi(name):
    return int(round(69 + 12 * np.log2(hz(name) / 440)))


def mname(m):
    return f'{NAMES[m % 12]}{m // 12 - 1}'


def degree_note(root_midi, scale, deg, octave=0):
    """scale degree (0-based, may exceed 6) -> midi"""
    o, d = divmod(deg, 7)
    return root_midi + scale[d] + 12 * (o + octave)


def triad(root_midi, scale, deg):
    return [degree_note(root_midi, scale, deg + k) for k in (0, 2, 4)]


def _f(m):
    return hz(mname(m))


def render(sections, duration, seed=7):
    B = dsp.bus(duration)
    r = np.random.default_rng(seed)
    for si, s in enumerate(sections):
        mood = s['mood']
        if mood == 'stop':
            continue
        M = MOODS[mood]
        t0, t1 = s['t0'], s['t1']
        bpm = s.get('bpm', M['bpm'])
        beat = 60 / bpm
        key = s.get('key', 'C')
        root = midi(key + '3')                      # chord root around C3..B3
        scale = M['scale']
        prog = s.get('prog', M['prog'])
        g = s.get('gain', 0)
        S = dsp.bus(t1 - t0 + 3.0)                  # section bus (tails ring past t1, faded below)
        nbeats = int((t1 - t0) / beat) + 1
        motif = [int(x) for x in r.integers(0, 5, 4)]      # a 4-note motif per section, in chord tones
        for b in range(nbeats):
            t = b * beat
            if t > t1 - t0 - 0.05:
                break
            bar, pos = divmod(b, 4)
            deg = prog[bar % len(prog)]
            ch = triad(root, scale, deg)
            bass = ch[0] - 12
            last_bar = t + 4 * beat > t1 - t0
            if mood == 'wonder':
                if pos == 0:
                    dsp.chord([mname(n) for n in ch], t, 4 * beat + 1, S, 0.35, spread=0.12, gain_db=-12)
                    place(S, dsp.felt_piano(_f(bass), 4 * beat + 1, 0.4), t, -10, -0.2)
                arp = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 24]
                place(S, dsp.felt_piano(_f(arp[pos]), 2.2, 0.32), t + beat * 0.5, -15, 0.3 - 0.15 * pos)
            elif mood in ('playful', 'light'):
                if mood == 'playful':
                    if pos in (0, 2):
                        place(S, dsp.pizz(_f(bass if pos == 0 else bass + 7), 0.8, 0.8), t, -6, -0.2)
                    if pos in (1, 3):
                        for k, n in enumerate(ch):
                            place(S, dsp.pizz(_f(n + 12), 0.4, 0.5), t + k * 0.008, -15, 0.25)
                # motif: eighth notes on chord tones, two bars on, one bar of rests
                if bar % 3 != 2:
                    for h in range(2):
                        m = motif[(pos * 2 + h) % 4]
                        if (pos * 2 + h) % 3 == 2 and mood == 'light':
                            continue
                        n = degree_note(root, scale, deg + [0, 2, 4, 7, 9][m], 2)
                        place(S, dsp.pizz(_f(n), 0.45, 0.6), t + h * beat / 2, -11, 0.3)
            elif mood == 'sneaky':
                walk = [0, 2, 4, 5]
                n = degree_note(root, scale, deg + walk[pos], -1)
                place(S, dsp.pizz(_f(n), 0.35, 0.8), t, -7, -0.15)
                if pos == 3 and bar % 2 == 1:
                    place(S, dsp.pizz(_f(degree_note(root, scale, deg + 4, 2)), 0.3, 0.5), t + beat / 2, -14, 0.4)
                if pos == 0 and bar % 2 == 0:
                    dsp.chord([mname(x + 12) for x in ch], t, beat * 1.5, S, 0.25, spread=0.0, gain_db=-17)
            elif mood == 'tension':
                if pos == 0:
                    place(S, dsp.felt_piano(_f(bass - 12), 4 * beat + 1.5, 0.55), t, -6)
                    place(S, dsp.felt_piano(_f(bass), 4 * beat + 1.5, 0.45), t + 0.01, -9)
                    dsp.chord([mname(x) for x in ch[1:]], t + beat * 2, 2 * beat + 1, S, 0.25, spread=0.05, gain_db=-16)
                place(S, dsp.pizz(_f(bass), 0.3, 0.7), t, -11, 0.1)
                place(S, dsp.pizz(_f(bass), 0.25, 0.45), t + beat / 2, -16, 0.1)
            elif mood == 'build':
                prog_frac = t / max(t1 - t0, 1e-3)
                sub = 2 if prog_frac < 0.4 else 3 if prog_frac < 0.75 else 4
                if pos == 0:
                    place(S, dsp.pizz(_f(bass), 0.9, 0.85), t, -6, -0.2)
                    dsp.chord([mname(n) for n in ch], t, 4 * beat, S, 0.3, spread=0.0, gain_db=-15)
                for h in range(sub):
                    k = (b * sub + h)
                    n = ch[k % 3] + 12 * (1 + (k // 3) % 2) + int(prog_frac * 7)
                    place(S, dsp.pizz(_f(min(n, 96)), 0.35, 0.55), t + h * beat / sub, -12 + 3 * prog_frac, 0.3 if h % 2 else -0.1)
            elif mood == 'tender':
                if pos in (0, 2):
                    dsp.chord([mname(n) for n in [bass] + ch], t, 2 * beat + 1.2, S, 0.32, spread=0.09, gain_db=-11)
                if pos in (1, 3) and (bar % 2 == 0 or pos == 1):
                    m = motif[(bar + pos) % 4]
                    n = degree_note(root, scale, deg + [0, 2, 4, 5, 7][m], 1)
                    place(S, dsp.felt_piano(_f(n), 2.6, 0.38), t, -10, 0.2)
            # button: the last chord of a section lands on its root (unless the next section carries on)
        if s.get('button', True) and mood not in ('stop',):
            tb = max(0.0, t1 - t0 - 0.05)
            place(S, dsp.felt_piano(_f(root), 1.6, 0.3), tb, -14, 0.0)
        # fades: in over 0.06 s (sections start on the cut), out over `fade` s after t1
        fo = s.get('fade', 0.7)
        n = S.shape[1]
        a = dsp.secs(0.06)
        S[:, :a] *= np.linspace(0, 1, a)
        e = min(n, dsp.secs(t1 - t0))
        k = min(n - e, dsp.secs(fo))
        S[:, e:e + k] *= np.linspace(1, 0, k) ** 1.5
        S[:, e + k:] = 0
        place(B, S, t0, g)
    return dsp.reverb(B, size=1.8, wet=0.25, seed=5)
