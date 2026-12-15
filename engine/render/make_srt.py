"""Caption file (.srt) from an episode's word timings (audio/edl.json).

    python3 engine/render/make_srt.py <ep>   -> episodes/<ep>/build/<ep>_captions_en.srt

Cues break at sentence ends, at pauses of 0.45 s or more, when a speaker changes, or at about 42 characters,
and last at most 5 s. Character lines get a speaker label the first time they start a cue.
"""
import json
import os
import sys

ep = sys.argv[1]
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
edl = json.load(open(os.path.join(root, 'episodes', ep, 'audio', 'edl.json')))
words = [w for w in edl['words'] if w['w'].strip()]
LABEL = {'you': 'YOU', 'mum': 'MUM', 'nana': 'NANA', 'theo': 'THEO', 'teacher': 'TEACHER'}

cues, cur = [], []
for i, w in enumerate(words):
    if cur:
        prev = cur[-1]
        text = ' '.join(x['w'] for x in cur)
        if (w['s'] - prev['e'] >= 0.45 or w.get('sp') != prev.get('sp') or len(text) + 1 + len(w['w']) > 42
                or w['e'] - cur[0]['s'] > 5.0 or prev['w'].rstrip('"\'').endswith(('.', '?', '!'))):
            cues.append(cur)
            cur = []
    cur.append(w)
if cur:
    cues.append(cur)


def ts(t):
    ms = int(round(t * 1000))
    return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'


out, last_sp = [], None
for n, c in enumerate(cues, 1):
    s, e = c[0]['s'], c[-1]['e'] + 0.25
    if n < len(cues):
        e = min(e, cues[n][0]['s'] - 0.02)
    text = ' '.join(x['w'] for x in c)
    sp = c[0].get('sp')
    if sp and sp != last_sp:
        think = any(ch['speaker'] == sp and ch.get('kind') == 'think' and ch['at'] - 0.1 <= s <= ch['at'] + ch['src1'] - ch['src0']
                    for ch in edl.get('chars', []))
        text = f'{LABEL.get(sp, sp.upper())}{" THINKS" if think else ""}: {text}'
    last_sp = sp
    out.append(f'{n}\n{ts(s)} --> {ts(max(e, s + 0.5))}\n{text}\n')
path = os.path.join(root, 'episodes', ep, 'build', f'{ep}_captions_en.srt')
os.makedirs(os.path.dirname(path), exist_ok=True)
open(path, 'w').write('\n'.join(out))
print(f'{len(out)} cues -> {path}')
