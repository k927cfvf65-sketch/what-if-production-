"""3D style-test mix: ambience + effects + music around Nana's line, mastered to -14 LUFS / -1 dBTP.

Run from the repo root:  .venv/bin/python episodes/_styletest/audio/build_mix.py
Writes episodes/_styletest/build/mix.wav (48 kHz, 24-bit stereo).
"""
import os
import sys

import numpy as np
import pyloudnorm as pyln
import soundfile as sf

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'engine', 'audio'))
import dsp  # noqa: E402
from dsp import place, hz  # noqa: E402

DUR = 12.6
OUT = os.path.join(ROOT, 'episodes', '_styletest3d', 'build', 'mix.wav')

# ---------------------------------------------------------------- voice (Nana's clip, as recorded)
v, sr = sf.read(os.path.join(ROOT, 'episodes', 'back-20-years', 'vo', 'characters', '01_nana_crying.wav'), always_2d=False)
assert sr == dsp.SR
VOICE = dsp.bus(DUR)
meter = pyln.Meter(dsp.SR)
v = v * dsp.db(-18 - meter.integrated_loudness(v))          # voice stem at -18 LUFS before master
place(VOICE, v, 8.45, 0, 0.0)

# ---------------------------------------------------------------- ambience
AMB = dsp.bus(DUR)
bed_room = dsp.room_tone(5.2, seed=1, warm=420)
place(AMB, dsp.fade(bed_room, 0.3, 0.05), 0.0, -40)
place(AMB, dsp.fade(dsp.birds(5.2, seed=2, density=0.9), 0.3, 0.05), 0.0, -30)
kit = dsp.room_tone(DUR - 5.1, seed=3, warm=330)
place(AMB, dsp.fade(kit, 0.02, 0.8), 5.1, -39)
place(AMB, dsp.fade(dsp.birds(DUR - 5.1, seed=4, density=0.5), 0.02, 0.8), 5.1, -38)
place(AMB, dsp.fade(dsp.hum(DUR - 5.1, 50, 0.02), 0.05, 0.8), 5.1, -26, 0.6)         # fridge
# wall clock ticking in the kitchen
for k in range(int((DUR - 5.2) / 1.0)):
    place(AMB, dsp.click(4200, 0.01, seed=200 + k, noise=0.5), 5.3 + k * 1.0, -34, -0.7)

# ---------------------------------------------------------------- effects
SFX = dsp.bus(DUR)
for k, at in enumerate([0.05, 0.19, 0.33]):                                       # alarm clock (bedside, right)
    place(SFX, dsp.beep(2600, 0.08), at, -24, 0.55)
place(SFX, dsp.rustle(0.55, seed=21), 0.3, -14, -0.05)                               # duvet as they sit up
place(SFX, dsp.whoosh(0.32, 400, 3500, seed=22, peak=0.6), 0.28, -16)
place(SFX, dsp.thump(110, 55, 0.3, seed=23), 0.52, -12)                              # camera kick
place(SFX, dsp.pop(600, 1000), 0.36, -22, 0.75)                                      # plate pops on
for at, g in [(1.30, -24), (1.377, -24), (1.461, -21), (1.538, -21), (1.621, -16), (1.699, -16)]:
    place(SFX, dsp.flap(seed=int(at * 1000)), at, g, 0.8)                            # flip digits
place(SFX, dsp.whoosh(0.18, 800, 6000, seed=24, peak=0.7), 2.86, -22)               # cut to close-up
place(SFX, dsp.pop(700, 1200, 0.06), 4.4, -20, 0.4)                                  # AGE 12 AGAIN tag
place(SFX, dsp.paper(0.22, seed=25), 4.42, -16, 0.4)
place(SFX, dsp.whoosh(0.45, 250, 5000, seed=26, peak=0.45), 5.0, -9)                # whip pan
for n in range(1, 6):                                                                # running feet on tile, left to centre
    place(SFX, dsp.footstep('tile', seed=30 + n), 5.1 + 0.209 * n, -13 - (5 - n) * 0.6, -0.8 + n * 0.12)
place(SFX, dsp.footstep('tile', seed=40), 6.22, -14, -0.25)                          # stop
place(SFX, dsp.whoosh(0.3, 900, 7000, seed=27, peak=0.6), 5.57, -19, 0.6)          # fact card slides in
place(SFX, dsp.paper(0.25, seed=28), 5.65, -20, 0.6)
place(SFX, dsp.thump(140, 70, 0.22, seed=29, click_amt=0.5), 5.82, -14, 0.6)       # REAL stamp
place(SFX, dsp.click(1500, 0.03, seed=30), 5.93, -22, 0.6)                          # pin
place(SFX, dsp.whoosh(0.3, 900, 6000, seed=31, peak=0.3), 6.56, -21, 0.7)          # card slides away
place(SFX, dsp.click(3200, 0.012, seed=34, noise=0.6), 6.9, -26, 0.1)              # cut to the paper
for i in range(5):                                                                   # pen writes P E A R L
    place(SFX, dsp.scribble(0.17, seed=40 + i), 7.0 + i * 0.2, -15, 0.15)
place(SFX, dsp.pop(650, 1100, 0.06), 7.25, -22, -0.5)                               # IN PEN tag
place(SFX, dsp.paper(0.2, seed=32), 7.28, -19, -0.5)
place(SFX, dsp.whoosh(0.22, 300, 2500, seed=33, peak=0.8), 10.42, -24)              # punch-in

# ---------------------------------------------------------------- music (F major: playful pizzicato, then tender felt piano)
MUS = dsp.bus(DUR)
for nm, at in [('F2', 0.55), ('C3', 1.05), ('F2', 1.55), ('C3', 2.05), ('D3', 2.55), ('A2', 3.05), ('Bb2', 3.55), ('C3', 4.05), ('F2', 4.55)]:
    place(MUS, dsp.pizz(hz(nm), 0.8, 0.8), at, -6, -0.2)
mel = ['A4', 'C5', 'F5', 'C5', 'A4', 'C5', 'F5', 'G5', None, 'A5', 'G5', 'F5', 'D5', 'E5', 'C5', None, None]
for i, nm in enumerate(mel):
    if nm:
        place(MUS, dsp.pizz(hz(nm), 0.5, 0.6), 0.55 + i * 0.25, -9, 0.25)
place(MUS, dsp.felt_piano(hz('F5'), 2.0, 0.55), 4.32, -10, 0.3)                     # the happy realisation
place(MUS, dsp.felt_piano(hz('A5'), 2.0, 0.45), 4.45, -12, 0.35)
# kitchen: lighter, piano enters
for nm, at in [('Bb2', 5.3), ('F2', 5.8), ('Bb2', 6.3), ('C3', 6.8), ('F2', 7.3), ('C3', 7.8)]:
    place(MUS, dsp.pizz(hz(nm), 0.8, 0.6), at, -9, -0.2)
dsp.chord(['F3', 'A3', 'C4'], 5.3, 2.5, MUS, 0.45, gain_db=-8)
dsp.chord(['Bb2', 'F3', 'D4'], 6.3, 2.5, MUS, 0.45, gain_db=-8)
dsp.chord(['A2', 'F3', 'C4'], 7.3, 2.5, MUS, 0.45, gain_db=-8)
for nm, at in [('C5', 5.3), ('D5', 5.8), ('F5', 6.3), ('E5', 6.8), ('C5', 7.3)]:
    place(MUS, dsp.felt_piano(hz(nm), 1.8, 0.5), at, -9, 0.2)
# Nana: tender, slow arpeggios
for chord_notes, at in [(['D3', 'A3', 'F4'], 8.25), (['Bb2', 'F3', 'D4'], 9.45), (['A2', 'F3', 'C4'], 10.65), (['C3', 'G3', 'E4'], 11.55)]:
    dsp.chord(chord_notes, at, 3.0, MUS, 0.4, spread=0.16, gain_db=-10)
for nm, at in [('A4', 8.65), ('F4', 9.85), ('C5', 11.05), ('G4', 11.95)]:
    place(MUS, dsp.felt_piano(hz(nm), 2.6, 0.4), at, -12, 0.15)
MUS = dsp.reverb(MUS, size=1.8, wet=0.28, seed=5)
SFX = dsp.reverb(SFX, size=0.9, wet=0.12, seed=6)

# ---------------------------------------------------------------- mix: duck the bed under the voice
g = dsp.duck_gain(VOICE, depth_db=12.0, thresh=0.006, att=0.03, rel=0.5)
bed = (MUS + AMB) * g
mix = VOICE + bed + SFX * dsp.duck_gain(VOICE, depth_db=4.0, thresh=0.01)
# end: fade the bed out over the last second
n = mix.shape[1]
mix[:, n - dsp.secs(1.2):] *= np.linspace(1, 0, dsp.secs(1.2)) ** 1.5

# ---------------------------------------------------------------- master: -14 LUFS integrated, true peak <= -1 dBTP
lufs = meter.integrated_loudness(mix.T)
mix = mix * dsp.db(-14.0 - lufs)
for _ in range(4):
    mix = dsp.limit(mix, ceiling_db=-1.3)
    lufs = meter.integrated_loudness(mix.T)
    if abs(lufs + 14) < 0.15:
        break
    mix = mix * dsp.db(-14.0 - lufs)
mix = dsp.limit(mix, ceiling_db=-1.3)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
sf.write(OUT, mix.T, dsp.SR, subtype='PCM_24')

# report: loudness, true peak, voice-over-bed margin while Nana speaks
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
words = [(9.40, 9.95), (10.05, 10.57), (11.01, 11.13), (11.13, 11.27), (11.32, 11.89)]
marg = [rms(VOICE[:, dsp.secs(a):dsp.secs(b)]) - rms((bed + SFX)[:, dsp.secs(a):dsp.secs(b)]) for a, b in words]
print(f'mix: {meter.integrated_loudness(mix.T):.2f} LUFS, true peak {dsp.true_peak_db(mix):.2f} dBTP, '
      f'word margins dB: {" ".join(f"{m:.1f}" for m in marg)} (median {np.median(marg):.1f}) -> {OUT}')
