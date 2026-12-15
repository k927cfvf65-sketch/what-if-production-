"""Cut the owner's Gemini character recordings (raw_<speaker>_v1.wav, one file per character, lines separated by ~2 s
of silence) into one clip per line, in script order, and fill in lines.json. Run from this folder."""
import json
import numpy as np, soundfile as sf

meta = json.load(open('lines.json'))
by = {}
for l in meta['lines']:
    by.setdefault(l['speaker'], []).append(l)


def speech_runs(x, sr, gap=1.0):
    hop = int(sr * 0.01)
    n = len(x) // hop
    db = 20 * np.log10(np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) for i in range(n)]) + 1e-9)
    on = db > db.max() - 40
    runs, i = [], 0
    while i < n:
        if on[i]:
            j = i
            while j < n and on[j]:
                j += 1
            if j - i >= 3:
                runs.append([i / 100, j / 100])
            i = j
        else:
            i += 1
    out = []
    for r in runs:                                   # merge runs closer than `gap` s: one line per merged run
        if out and r[0] - out[-1][1] < gap:
            out[-1][1] = r[1]
        else:
            out.append(r)
    return out


for spk, ls in by.items():
    x, sr = sf.read(f'raw_{spk}_v1.wav')
    runs = speech_runs(x, sr)
    if len(runs) != len(ls):
        raise SystemExit(f'{spk}: found {len(runs)} spoken lines, expected {len(ls)}: {runs}')
    for l, (a, b) in zip(ls, runs):
        i0 = max(0, int((a - 0.12) * sr)); i1 = min(len(x), int((b + 0.25) * sr))
        y = x[i0:i1].copy(); f = int(0.01 * sr)
        y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
        sf.write(l['file'], y, sr, subtype='PCM_24')
        l['dur'] = round(len(y) / sr, 3); l['src'] = [round(a, 2), round(b, 2)]
        print(f"{l['file']:20s} {l['dur']:5.2f}s  {l['text']}")
meta['source'] = "the owner's Gemini character recordings raw_<speaker>_v1.wav (Mum=Aoede, Nana=Gacrux, Theo=Leda, teacher=Algenib)"
json.dump(meta, open('lines.json', 'w'), indent=1)
