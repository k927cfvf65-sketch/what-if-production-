#!/usr/bin/env python3
"""Word timings for a narration take: forced alignment of every script sentence.

    .venv/bin/python engine/audio/align_vo.py --script a.txt [b.txt ...] --audio take1.wav [take2.wav ...] --out words.json
    .venv/bin/python engine/audio/align_vo.py --text "Goodness, chicken. Are you crying?" --audio clip.wav --out clip_words.json

1. Recognise the take with a language model built from the script (check_vo.transcribe) and line it up with the
   script: matched words become anchors.
2. For each sentence, cut a window of audio between the neighbouring sentences' anchors and force-align the
   sentence's exact words in it (pocketsphinx set_align_text). If that fails, fall back to the anchors and
   spread the remaining words by length.
Output: {"files": [{file, dur}], "words": [{w, file, t0, t1, sent, src}], "sentences": [...]}
  w is the script word as written (with punctuation), t0/t1 are seconds in that file, src is 'align' or 'est'.
The take is never edited here; this only measures it.
"""
import argparse, difflib, json, os, re, sys, tempfile

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
import check_vo as cv
from pocketsphinx import Decoder


def full_dict(path):
    with open(path, 'w') as f:
        f.write(open(os.path.join(cv.MODEL, 'cmudict-en-us.dict')).read())
        for w, p in cv.EXTRA_PRON.items():
            f.write(f'{w} {p}\n')
    return path


def raw_words(text):
    """script words as written (keeps punctuation for captions) paired with their normalised form"""
    out = []
    for tok in text.split():
        n = cv.norm_words(tok)
        if not n:
            continue
        # a token like "twenty-six" may normalise to several words; keep the written token on the first
        for k, w in enumerate(n):
            out.append((tok if k == 0 else '', w))
    return out


def force(x, a, b, words, dic):
    """force-align normalised words in x[a:b] (seconds); returns [(t0, t1)] or None"""
    a, b = max(0.0, a), min(len(x) / 16000, b)
    if b - a < 0.15 * len(words):
        return None
    seg = (np.clip(x[int(a * 16000):int(b * 16000)], -1, 1) * 32767).astype('<i2').tobytes()
    d = Decoder(hmm=cv.HMM, dict=dic, samprate=16000, logfn=os.devnull)
    try:
        d.set_align_text(' '.join(words))
        d.start_utt(); d.process_raw(seg, full_utt=True); d.end_utt()
    except Exception:
        return None
    if d.hyp() is None:
        return None
    got = [(re.sub(r'\(\d+\)$', '', s.word), a + s.start_frame / 100, a + (s.end_frame + 1) / 100) for s in d.seg()
           if s.word not in ('<s>', '</s>', '<sil>') and not s.word.startswith('[')]
    if [g[0] for g in got] != words:
        return None
    return [(round(t0, 3), round(t1, 3)) for _, t0, t1 in got]


def align(sents, audio_paths, tmp):
    lm, sdic = os.path.join(tmp, 's.arpa'), os.path.join(tmp, 's.dict')
    cv.build_dict(cv.build_lm(sents, lm), sdic)
    dic = full_dict(os.path.join(tmp, 'full.dict'))

    # script words (written + normalised), sentence index
    W = []
    for i, s in enumerate(sents):
        for raw, n in raw_words(s):
            W.append({'raw': raw, 'n': n, 'sent': i})

    files, hyp, audio, off = [], [], [], 0.0
    for p in audio_paths:
        words, dur, _ = cv.transcribe(p, lm, sdic)
        x = cv.load16k(p)
        audio.append(x)
        for h in words:
            hyp.append(dict(h, fi=len(files), T0=h['t0'] + off, T1=h['t1'] + off))
        files.append({'file': os.path.basename(p), 'dur': round(dur, 3), 'offset': round(off, 3)})
        off += dur

    sm = difflib.SequenceMatcher(None, [w['n'] for w in W], [h['w'] for h in hyp], autojunk=False)
    match = [None] * len(W)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == 'equal':
            for k in range(i2 - i1):
                match[i1 + k] = j1 + k
    spw = sum(h['T1'] - h['T0'] for h in hyp) / max(len(hyp), 1)

    # sentence spans
    spans = {}
    for k, w in enumerate(W):
        spans.setdefault(w['sent'], [k, k])[1] = k

    def anchors(i):
        a, b = spans[i]
        m = [k for k in range(a, b + 1) if match[k] is not None]
        return m

    est = {}
    for i in sorted(spans):
        a, b = spans[i]
        m = anchors(i)
        if m:
            h0, h1 = hyp[match[m[0]]], hyp[match[m[-1]]]
            est[i] = (h0['T0'] - (m[0] - a) * spw, h1['T1'] + (b - m[-1]) * spw, h0['fi'], h1['fi'])
    out = [None] * len(W)
    order = sorted(spans)
    for idx, i in enumerate(order):
        a, b = spans[i]
        if i not in est:
            continue
        s0, s1, f0, f1 = est[i]
        if f0 != f1:                      # a sentence split across two files: leave it to the fallback
            continue
        fo = files[f0]['offset']
        prev_end = max([hyp[match[k]]['T1'] for k in range(0, a) if match[k] is not None and hyp[match[k]]['fi'] == f0] or [fo])
        nxt = [hyp[match[k]]['T0'] for k in range(b + 1, len(W)) if match[k] is not None and hyp[match[k]]['fi'] == f0]
        next_start = min(nxt) if nxt else fo + files[f0]['dur']
        lo, hi = max(s0 - 0.6, prev_end), min(s1 + 0.6, next_start)
        r = force(audio[f0], lo - fo, hi - fo, [W[k]['n'] for k in range(a, b + 1)], dic)
        if r:
            for k, (t0, t1) in zip(range(a, b + 1), r):
                out[k] = {'fi': f0, 't0': t0, 't1': t1, 'src': 'align'}
    # second pass: sentences that failed, aligned in the gap between their force-aligned neighbours
    for i in order:
        a, b = spans[i]
        if all(out[k] is not None for k in range(a, b + 1)):
            continue
        L = next((out[k] for k in range(a - 1, -1, -1) if out[k] is not None), None)
        R = next((out[k] for k in range(b + 1, len(W)) if out[k] is not None), None)
        fi = (L or R or {'fi': 0})['fi']
        lo = L['t1'] if L and L['fi'] == fi else 0.0
        hi = R['t0'] if R and R['fi'] == fi else files[fi]['dur']
        r = force(audio[fi], lo, hi, [W[k]['n'] for k in range(a, b + 1)], dic)
        if r:
            for k, (t0, t1) in zip(range(a, b + 1), r):
                out[k] = {'fi': fi, 't0': t0, 't1': t1, 'src': 'align'}
    # fallback: anchors, then spread unknown words between known neighbours by letter count
    for k in range(len(W)):
        if out[k] is None and match[k] is not None:
            h = hyp[match[k]]
            out[k] = {'fi': h['fi'], 't0': round(h['t0'], 3), 't1': round(h['t1'], 3), 'src': 'anchor'}
    k = 0
    while k < len(W):
        if out[k] is not None:
            k += 1
            continue
        j = k
        while j < len(W) and out[j] is None:
            j += 1
        L = out[k - 1] if k > 0 else None
        R = out[j] if j < len(W) else None
        fi = (L or R)['fi'] if (L or R) else 0
        t_a = L['t1'] if L and L['fi'] == fi else 0.0
        t_b = R['t0'] if R and R['fi'] == fi else files[fi]['dur']
        lens = [max(len(W[q]['n']), 2) for q in range(k, j)]
        tot, acc = sum(lens), t_a
        for q, ln in zip(range(k, j), lens):
            d = (t_b - t_a) * ln / tot
            out[q] = {'fi': fi, 't0': round(acc, 3), 't1': round(acc + d * 0.9, 3), 'src': 'est'}
            acc += d
        k = j

    words = [{'w': W[k]['raw'], 'n': W[k]['n'], 'file': files[out[k]['fi']]['file'], 't0': out[k]['t0'], 't1': out[k]['t1'],
              'sent': W[k]['sent'], 'src': out[k]['src']} for k in range(len(W))]
    return {'files': files, 'words': words, 'sentences': sents}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--script', nargs='*')
    ap.add_argument('--text')
    ap.add_argument('--audio', nargs='+', required=True)
    ap.add_argument('--out', required=True)
    a = ap.parse_args()
    text = a.text if a.text else '\n'.join(open(p).read().strip() for p in a.script)
    sents = cv.sentences(text)
    res = align(sents, a.audio, tempfile.mkdtemp())
    from collections import Counter
    c = Counter(w['src'] for w in res['words'])
    bad = [w for w in res['words'] if w['t1'] <= w['t0']]
    mono = sum(1 for p, q in zip(res['words'], res['words'][1:]) if p['file'] == q['file'] and q['t0'] < p['t0'] - 0.01)
    print(f"{len(res['words'])} words: {c.get('align', 0)} force-aligned, {c.get('anchor', 0)} from anchors, {c.get('est', 0)} estimated; "
          f"{len(bad)} zero-length, {mono} out of order")
    json.dump(res, open(a.out, 'w'), indent=0)


if __name__ == '__main__':
    main()
