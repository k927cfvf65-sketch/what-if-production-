#!/usr/bin/env python3
"""Add the silent end card (z_next) after the narration ends.

The take stops at "Tell me in the comments." (the last 24 words of the script, the Christmas Eve tease, were not recorded),
so the tease is shown on screen only, with music and effects and no voice. Run after engine/build_timeline.py:
    .venv/bin/python episodes/santa-dad/script/add_tail.py
"""
import json, os
E = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
TAIL = 7.0
p = os.path.join(E, 'web', 'timeline.js')
tl = json.loads(open(p).read().split('=', 1)[1].strip().rstrip(';'))
if tl['shots'][-1]['id'] != 'z_next':
    t0 = round(tl['duration'], 3)
    tl['shots'].append({'id': 'z_next', 'start': t0})
    tl['duration'] = round(t0 + TAIL, 3)
    open(p, 'w').write('window.TIMELINE = ' + json.dumps(tl) + ';')
ep = os.path.join(E, 'audio', 'edl.json')
edl = json.load(open(ep)); edl['duration'] = tl['duration']; json.dump(edl, open(ep, 'w'), indent=1)
print('timeline', tl['duration'], 's, last shot', tl['shots'][-1])
