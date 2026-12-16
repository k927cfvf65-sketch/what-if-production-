#!/usr/bin/env python3
"""Estimated word timings from the marked script, for building scenes before the owner's narration exists.

    python3 engine/provisional_vo.py <ep>
    VO_DIR=vo/provisional .venv/bin/python engine/build_timeline.py <ep>

Writes episodes/<ep>/vo/provisional/ (align/*.json + characters/lines.json) in the same formats as align_vo.py.
About 155 words a minute with pauses after commas and sentences. These timings are NEVER used for a render: when the
real recordings arrive, the timeline is rebuilt from them (build_timeline.py without VO_DIR) and every shot follows it.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_timeline import parse, ROOT

def wdur(tok):                       # spoken length of one word
    return 0.13 + 0.042 * len(tok)

def main(ep):
    E = os.path.join(ROOT, 'episodes', ep); O = os.path.join(E, 'vo', 'provisional')
    os.makedirs(os.path.join(O, 'align'), exist_ok=True); os.makedirs(os.path.join(O, 'characters'), exist_ok=True)
    ev = parse(os.path.join(E, 'script', 'script.txt'))
    narr, t, sent = [], 0.0, 0
    lines, cur, shot = [], None, None
    for e in ev:
        if e[0] == 'shot':
            shot = e[1]; cur = None
        elif e[0] == 'say':
            cur = None if e[1] == 'you' else {'speaker': e[1], 'kind': e[2], 'shot': shot, 'words': [], 't': 0.15, 'text': []}
            if cur: lines.append(cur)
        elif e[0] == 'cue':
            pass
        elif e[0] == 'word':
            _, shown, sp, who, kind = e
            gap = 0.5 if shown.rstrip('"”').endswith(('.', '?', '!')) else 0.2 if shown.endswith(',') else 0.035
            if who in (None, 'you'):
                for i, tok in enumerate(sp):
                    d = wdur(tok); narr.append({'w': tok, 'n': tok, 'file': 'narrator_provisional.wav', 't0': round(t, 3), 't1': round(t + d, 3), 'sent': sent, 'src': 'provisional'})
                    t += d + (gap if i == len(sp) - 1 else 0.035)
                if gap >= 0.5: sent += 1
            else:
                c = lines[-1]
                for i, tok in enumerate(sp):
                    d = wdur(tok) * 1.08; c['words'].append({'w': tok, 'n': tok, 't0': round(c['t'], 3), 't1': round(c['t'] + d, 3), 'sent': 0, 'src': 'provisional'})
                    c['t'] += d + (gap if i == len(sp) - 1 else 0.04)
                c['text'].append(shown)
    dur = round(t + 0.5, 3)
    json.dump({'files': [{'file': 'narrator_provisional.wav', 'dur': dur, 'offset': 0.0}], 'words': narr}, open(os.path.join(O, 'align', 'narrator_p1_words.json'), 'w'))
    out = []
    for i, c in enumerate(lines, 1):
        f = f'{i:02d}_{c["speaker"]}_{c["shot"]}.wav'; d = round(c['t'] + 0.3, 3)
        for w in c['words']: w['file'] = f
        json.dump({'files': [{'file': f, 'dur': d, 'offset': 0.0}], 'words': c['words']}, open(os.path.join(O, 'align', 'char_' + f.replace('.wav', '.json')), 'w'))
        out.append({'file': f, 'speaker': c['speaker'], 'kind': c['kind'], 'shot': c['shot'], 'text': ' '.join(c['text']), 'dur': d, 'src': [0.0, d]})
    json.dump({'source': 'PROVISIONAL estimated timings (engine/provisional_vo.py), not a recording', 'lines': out}, open(os.path.join(O, 'characters', 'lines.json'), 'w'), indent=1)
    print(f'narrator {len(narr)} words, {dur:.1f} s; {len(out)} character lines -> {O}')

if __name__ == '__main__':
    main(sys.argv[1])
