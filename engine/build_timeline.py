#!/usr/bin/env python3
"""Build an episode timeline from the marked script and the measured narration.

    .venv/bin/python engine/build_timeline.py <ep>

Reads   episodes/<ep>/script/script.txt                     marked script ([shot] <cue> |pause| {SHOWN|spoken} <say_x>)
        episodes/<ep>/vo/align/narrator_*_words.json        narrator word timings (align_vo.py), in take order
        episodes/<ep>/vo/characters/lines.json + vo/align/char_*.json   character clips and their word timings
Writes  episodes/<ep>/web/timeline.js                       window.TIMELINE = {duration, shots, cues, words, captions, bubbles}
        episodes/<ep>/audio/edl.json                        where every piece of voice audio goes, for the mix

The narration is used whole, at its own speed and in its own order. It is only cut in the gaps between words, where a
character's line or a scripted beat of silence (|n|) is inserted. If the narration stops before the end of the script,
the timeline stops at the last shot it fully covers (and says so).
A character line with kind 'bubble' in lines.json has no recording: it gets a silent slot of reading time (its char_*.json
holds estimated word times), no captions and no mouth movement, and is listed in TIMELINE.bubbles {shot, sp, text, s, e}
for the scene to draw as a speech bubble. The mix leaves its slot silent.
"""
import glob, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEAD_IN = 0.6           # seconds before the first word
CLIP_PRE, CLIP_POST = 0.12, 0.30   # keep this much of a character clip around its words
AFTER_CLIP = 0.15       # extra air after a character line before the narrator carries on
CUT_LEAD = 0.22         # cut to a new shot this long before its first word (at most)


def norm(w):
    w = w.lower().replace('’', "'")
    return [x.strip("'") for x in re.findall(r"[a-z0-9']+", w) if x.strip("'")]


# ---------------------------------------------------------------- script parsing
TOK = re.compile(r'\[(\w+)\]|<(\w+)>|\|([\d.]+)\||\{([^|}]*)\|([^}]*)\}(\S*)|(\S+)')


def parse(path):
    """-> list of events: ('shot', id) ('cue', name) ('pause', s) ('say', who, kind) ('word', shown, spoken_norm_list, who, kind)
    kind is 'say' (a line said out loud, <say_x>) or 'think' (a thought, <think_x>); None for narration"""
    ev, who, open_q, kind = [], None, False, None
    for line in open(path):
        if line.lstrip().startswith('#') or not line.strip():
            continue
        line = re.sub(r'\^[a-z-]+', ' ', line)          # Fish Audio delivery tags (^calm -> [calm] in the paste file) are not words
        for m in TOK.finditer(line):
            shot, cue, pause, shown, spoken, tail, word = m.groups()
            if shot:
                ev.append(('shot', shot))
                if who and not open_q:
                    who, kind = None, None
            elif cue and (cue.startswith('say_') or cue.startswith('think_')):
                kind, who = cue.split('_', 1)
                open_q = False
                ev.append(('say', who, kind))
            elif cue:
                ev.append(('cue', cue))
            elif pause:
                ev.append(('pause', float(pause)))
            elif shown is not None:
                sp = norm(spoken)
                ev.append(('word', shown + (tail or ''), sp, who, kind))
            else:
                if who and word.startswith('"'):
                    open_q = True
                ev.append(('word', word, norm(word), who, kind))
                if who and re.search(r'"\W*$', word) and not (word.startswith('"') and len(word) <= 1):
                    if word.count('"') >= (2 if word.startswith('"') else 1):
                        who, open_q, kind = None, False, None
    return ev


# ---------------------------------------------------------------- build
def main(ep):
    E = os.path.join(ROOT, 'episodes', ep)
    ev = parse(os.path.join(E, 'script', 'script.txt'))
    VO = os.environ.get('VO_DIR', 'vo')       # 'vo/provisional' = estimated timings (engine/provisional_vo.py) for building scenes before the take exists

    # narrator words in take order (several take files possible: main, ending, ...)
    takes = []
    for p in sorted(glob.glob(os.path.join(E, VO, 'align', 'narrator_*_words.json'))):
        takes.append(json.load(open(p)))
    order = os.path.join(E, VO, 'align', 'take_order.json')       # optional explicit order of take files
    if os.path.exists(order):
        names = json.load(open(order))
        takes.sort(key=lambda d: names.index(d['files'][0]['file']))
    NW = [dict(w) for d in takes for w in d['words']]
    nfile_dur = {f['file']: f['dur'] for d in takes for f in d['files']}

    lines = json.load(open(os.path.join(E, VO, 'characters', 'lines.json')))['lines']
    for l in lines:
        a = json.load(open(os.path.join(E, VO, 'align', 'char_' + l['file'].replace('.wav', '.json'))))
        l['words'] = a['words']
        l['dur_file'] = a['files'][0]['dur']

    # walk the script: pair narrator words with the take, character words with clips
    items, ni, li, cur_shot, cur_char, char_wi = [], 0, -1, None, None, 0
    covered = True
    for e in ev:
        if e[0] == 'word':
            _, shown, sp, who, kind = e
            if who in (None, 'you'):
                n = len(sp)
                got = [w['n'] for w in NW[ni:ni + n]]
                if got != sp:
                    if ni >= len(NW):
                        covered = False
                        break
                    sys.exit(f'script/take mismatch at narrator word {ni}: script {sp} vs take {got} (shot {cur_shot})')
                items.append({'k': 'n', 'shown': shown, 'src': NW[ni:ni + n], 'who': who, 'kind': kind, 'shot': cur_shot})
                ni += n
            else:
                if cur_char is None or char_wi >= len(lines[li]['words']):
                    li += 1
                    cur_char, char_wi = lines[li], 0
                    if cur_char['speaker'] != who:
                        sys.exit(f'character line {li} is {cur_char["speaker"]}, script expects {who}')
                    items.append({'k': 'clip', 'line': li, 'shot': cur_shot})
                n = len(sp)
                cw = cur_char['words'][char_wi:char_wi + n]
                if [w['n'] for w in cw] != sp:
                    sys.exit(f'character words mismatch in line {li}: {sp} vs {[w["n"] for w in cw]}')
                items.append({'k': 'c', 'shown': shown, 'src': cw, 'who': who, 'kind': kind, 'line': li, 'shot': cur_shot,
                              **({'bub': 1} if cur_char.get('kind') == 'bubble' else {})})
                char_wi += n
        elif e[0] == 'shot':
            cur_shot = e[1]
            items.append({'k': 'shot', 'id': e[1]})
        elif e[0] == 'cue':
            items.append({'k': 'cue', 'id': e[1], 'shot': cur_shot})
        elif e[0] == 'pause':
            items.append({'k': 'pause', 'dur': e[1], 'shot': cur_shot})
        elif e[0] == 'say':
            items.append({'k': 'cue', 'id': e[2] + '_' + e[1], 'shot': cur_shot})
            if e[1] != 'you':
                cur_char = None
    if ni < len(NW):
        sys.exit(f'take has {len(NW) - ni} more words than the script')
    if not covered:
        # drop the last, partly covered shot
        last = max(i for i, it in enumerate(items) if it['k'] == 'shot')
        dropped = items[last]['id']
        items = items[:last]
        print(f'NOTE: narration ends early; timeline stops before shot "{dropped}" (rest of the script has no take yet).')

    trailing = 0.0                     # beats of silence at the very end become the tail of the episode
    while items and items[-1]['k'] in ('pause', 'cue'):
        if items[-1]['k'] == 'pause':
            trailing += items[-1]['dur']
        items.pop()

    # ---- place audio: narrator pieces, character clips, silences
    edl = {'narr': [], 'chars': [], 'pauses': []}
    E_t = LEAD_IN
    piece = None                       # current narrator piece: {file, src0, at}

    def nmap(w):                       # episode time of a narrator source time
        return piece['at'] + (w - piece['src0'])

    def close_piece(src1):
        nonlocal piece, E_t
        if piece:
            piece['src1'] = round(src1, 3)
            edl['narr'].append(piece)
            E_t = piece['at'] + (src1 - piece['src0'])
            piece = None

    # narrator word list flattened with item index, to find the next narrator word after an insertion
    nflat = [(i, w) for i, it in enumerate(items) if it['k'] == 'n' for w in it['src']]
    nxt_after = {}
    for k in range(len(nflat)):
        nxt_after[nflat[k][0]] = nflat[k + 1][1] if k + 1 < len(nflat) else None
    last_n = None                      # last narrator source word placed
    out_words = []
    for i, it in enumerate(items):
        if it['k'] == 'n':
            w0 = it['src'][0]
            if piece is None or piece['file'] != w0['file']:
                if piece:                                       # new take file: finish the old one at its end
                    close_piece(nfile_dur[piece['file']])
                    E_t += 0.0
                if last_n is None or last_n['file'] != w0['file']:
                    start_src = max(0.0, w0['t0'] - 0.15)          # a new take file: skip its leading silence
                else:
                    start_src = last_n['cut']
                piece = {'file': w0['file'], 'src0': round(start_src, 3), 'at': round(E_t, 3)}
            for w in it['src']:
                w['E0'], w['E1'] = nmap(w['t0']), nmap(w['t1'])
                last_n = w
            it['E0'], it['E1'] = it['src'][0]['E0'], it['src'][-1]['E1']
        elif it['k'] in ('pause', 'clip'):
            # cut the narration in the gap after the last narrator word
            if piece and last_n is not None:
                nw = nxt_after.get(max(j for j in range(i) if items[j]['k'] == 'n'))
                gap = (nw['t0'] - last_n['t1']) if nw is not None and nw['file'] == last_n['file'] else 0.5
                cut = min(last_n['t1'] + min(gap * 0.5, 0.4), nfile_dur[last_n['file']])
                last_n['cut'] = cut
                close_piece(cut)
            if it['k'] == 'pause':
                edl['pauses'].append({'at': round(E_t, 3), 'dur': it['dur']})
                E_t += it['dur']
            else:
                l = lines[it['line']]
                c0 = max(0.0, l['words'][0]['t0'] - CLIP_PRE)
                c1 = min(l['dur_file'], l['words'][-1]['t1'] + CLIP_POST)
                edl['chars'].append({'file': l['file'], 'speaker': l['speaker'], 'kind': l.get('kind', 'say'), 'src0': round(c0, 3), 'src1': round(c1, 3), 'at': round(E_t, 3)})
                it['at'], it['c0'], it['end'] = E_t, c0, E_t + (c1 - c0)
                E_t += (c1 - c0) + AFTER_CLIP
        elif it['k'] == 'c':
            clip = next(x for x in items[:i][::-1] if x['k'] == 'clip')
            for w in it['src']:
                w['E0'], w['E1'] = clip['at'] + w['t0'] - clip['c0'], clip['at'] + w['t1'] - clip['c0']
            it['E0'], it['E1'] = it['src'][0]['E0'], it['src'][-1]['E1']
    if piece:
        # finish the narration a little after its last word (keep the breath/tail, at most 0.6 s)
        end_src = min(nfile_dur[piece['file']], last_n['t1'] + 0.6)
        close_piece(end_src)
    duration = round(E_t + max(trailing, 1.5), 2)

    # ---- shots, cues, words
    shots, cues, words, bubbles = [], [], [], []
    spoken = [it for it in items if it['k'] in ('n', 'c')]
    prev_end = 0.0
    for i, it in enumerate(items):
        if it['k'] == 'shot':
            first = next((x for x in items[i + 1:] if x['k'] in ('n', 'c')), None)
            if first is None:
                continue
            ws = first['E0']
            prev = [x for x in items[:i] if x['k'] in ('n', 'c')]
            pe = prev[-1]['E1'] if prev else 0.0
            start = 0.0 if not shots else max(pe + 0.05, ws - min(CUT_LEAD, (ws - pe) * 0.6))
            shots.append({'id': it['id'], 'start': round(start, 3)})
        elif it['k'] == 'cue':
            nxt = next((x for x in items[i + 1:] if x['k'] in ('n', 'c')), None)
            if nxt is not None:
                cues.append({'shot': it['shot'], 'id': it['id'], 't': round(nxt['E0'], 3)})
        elif it['k'] == 'c' and it.get('bub'):
            # a line shown as an on-screen speech bubble (no recording): no caption words, no mouth movement
            clip = next(x for x in items[:i][::-1] if x['k'] == 'clip')
            if bubbles and bubbles[-1]['line'] == it['line']:
                bubbles[-1]['text'] += ' ' + it['shown']
            else:
                bubbles.append({'line': it['line'], 'shot': it['shot'], 'sp': it['who'], 'text': it['shown'],
                                's': round(it['E0'], 3), 'e': round(clip['end'], 3)})
        elif it['k'] in ('n', 'c'):
            parts = it['shown'].split()
            if len(parts) == 1:
                words.append({'w': it['shown'], 's': round(it['E0'], 3), 'e': round(it['E1'], 3), 'shot': it['shot'], 'sp': it['who'],
                              **({'th': 1} if it.get('kind') == 'think' else {})})
            else:
                span = it['E1'] - it['E0']
                tot = sum(len(p) for p in parts)
                acc = it['E0']
                for p in parts:
                    d = span * len(p) / tot
                    words.append({'w': p, 's': round(acc, 3), 'e': round(acc + d * 0.92, 3), 'shot': it['shot'], 'sp': it['who'],
                                  **({'th': 1} if it.get('kind') == 'think' else {})})
                    acc += d

    # ---- captions: one per sentence when it fits (<= 42 characters, <= 8 words); longer sentences are split into
    # balanced pieces, preferring commas and never ending a piece on a small word ("on", "the", "a" ...).
    # Speaker changes and pauses over 0.7 s always split.
    SMALL = set('a an the of on in at to for with and or but by from my your his her our their its is are was be as that this into onto'.split())
    caps = []
    def emit(ws):
        caps.append({'s': round(ws[0]['s'] - 0.05, 3), 'e': round(ws[-1]['e'] + 0.3, 3),
                     'words': [{'w': x['w'], 's': x['s'], 'e': x['e']} for x in ws],
                     **({'speaker': ws[0]['sp']} if ws[0]['sp'] is not None else {}),
                     **({'think': 1} if ws[0].get('th') else {})})
    def L(ws):
        return len(' '.join(x['w'] for x in ws))
    def split_balanced(ws):
        if L(ws) <= 42 and len(ws) <= 8:
            return [ws]
        n = len(ws)
        best = {0: (0.0, [])}               # DP over break positions
        for j in range(1, n + 1):
            cand = []
            for i in range(max(0, j - 8), j):
                if i not in best:
                    continue
                piece = ws[i:j]
                ln = L(piece)
                if ln > 42 and j - i > 1:
                    continue
                cost = best[i][0] + (ln - 30) ** 2 / 50.0
                last = re.sub(r'[^a-z]', '', piece[-1]['w'].lower())
                if j < n:
                    if re.search(r'[,;:]$', piece[-1]['w']):
                        cost -= 6
                    if last in SMALL:
                        cost += 40
                    if len(piece) == 1:
                        cost += 25
                cand.append((cost, best[i][1] + [(i, j)]))
            if cand:
                best[j] = min(cand, key=lambda c: c[0])
        return [ws[i:j] for i, j in best[n][1]] if n in best else [ws]
    groups, cur = [], []
    for w in words:
        if cur and (w['sp'] != cur[-1]['sp'] or w.get('th') != cur[-1].get('th') or w['s'] - cur[-1]['e'] > 0.7 or re.search(r'[.!?]["”]?$', cur[-1]['w'])):
            groups.append(cur); cur = []
        cur.append(w)
    if cur:
        groups.append(cur)
    for g in groups:
        for piece in split_balanced(g):
            emit(piece)
    for a, b in zip(caps, caps[1:]):
        a['e'] = round(min(a['e'], b['s'] - 0.02), 3)

    for b in bubbles:
        b['text'] = b['text'].strip('"“”')
        del b['line']
    tl = {'duration': duration, 'shots': shots, 'cues': cues, 'words': words, 'captions': caps, 'bubbles': bubbles}
    os.makedirs(os.path.join(E, 'web'), exist_ok=True)
    open(os.path.join(E, 'web', 'timeline.js'), 'w').write('window.TIMELINE = ' + json.dumps(tl) + ';\n')
    os.makedirs(os.path.join(E, 'audio'), exist_ok=True)
    edl['duration'] = duration
    edl['lead_in'] = LEAD_IN
    edl['words'] = [{'w': w['w'], 's': w['s'], 'e': w['e'], 'sp': w['sp'], **({'th': 1} if w.get('th') else {})} for w in words]
    json.dump(edl, open(os.path.join(E, 'audio', 'edl.json'), 'w'), indent=1)
    voiced = sum(p['src1'] - p['src0'] for p in edl['narr'])
    print(f'{ep}: {len(shots)} shots, {len(words)} caption words, {len(caps)} captions, {len(cues)} cues; '
          f'duration {duration:.1f} s ({duration / 60:.2f} min); narration pieces {len(edl["narr"])} '
          f'({voiced:.1f} s of take used), {len(edl["chars"])} character lines ({len(bubbles)} as speech bubbles), {len(edl["pauses"])} beats of silence')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'back-20-years')
