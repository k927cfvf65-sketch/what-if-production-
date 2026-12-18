#!/usr/bin/env python3
"""Check a narration recording against the script, word by word.

    .venv/bin/python engine/audio/check_vo.py --script a.txt [b.txt ...] --audio take.wav [take2.wav ...] [--json out.json]

Transcribes each recording with pocketsphinx, using a language model built from the script itself (so the
script's own words are recognised reliably), then lines the transcript up with the script. Reports:
  - MISSING: script sentences with no matching speech (the gap in the audio is far too short for them)
  - UNCLEAR: script words not recognised although there is speech of about the right length there (listen)
  - EXTRA:   speech that matches nothing in the script (e.g. instructions read aloud, repeats)
  - which part of the script each file covers, speaking rate, and long silences.
Also writes word timings (--json) for building the episode timeline.
"""
import argparse, difflib, json, math, os, re, subprocess, sys, tempfile
from collections import Counter

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
from pocketsphinx import Decoder, get_model_path

MODEL = os.path.join(get_model_path(), 'en-us')
HMM = os.path.join(MODEL, 'en-us')
EXTRA_PRON = {'maths': 'M AE TH S', 'brahmagupta': 'B R AA M AH G UH P T AH', 'pe': 'P IY IY', 'teatime': 'T IY T AY M', 'hoodie': 'HH UH D IY', "nana's": 'N AE N AH Z', 'nana': 'N AE N AH', 'flavour': 'F L EY V ER', 'nociceptors': 'N OW S IY S EH P T ER Z', "pensioner's": 'P EH N SH AH N ER Z', 'sharko': 'SH AA R K OW', 'sleepsuit': 'S L IY P S UW T', 'chequebook': 'CH EH K B UH K', 'fiver': 'F AY V ER', 'reindeerland': 'R EY N D IH R L AE N D', 'wriggling': 'R IH G L IH NG'}


def norm_words(text):
    text = text.lower().replace('’', "'").replace('‘', "'")
    return [w.strip("'") for w in re.findall(r"[a-z0-9']+", text) if w.strip("'")]


def sentences(text):
    return [s for s in re.split(r'(?<=[.!?])\s+|\n+', text.strip()) if norm_words(s)]


# ---------------------------------------------------------------- language model + dictionary from the script
def build_lm(sents, path):
    toks = [['<s>'] + norm_words(s) + ['</s>'] for s in sents]
    c1, c2, c3 = Counter(), Counter(), Counter()
    for t in toks:
        c1.update(t)
        c2.update(zip(t, t[1:]))
        c3.update(zip(t, t[1:], t[2:]))
    N, V = sum(c1.values()), len(c1)
    L = lambda p: math.log10(max(p, 1e-9))
    bo = L(0.4)
    lines = ['\\data\\', f'ngram 1={len(c1)}', f'ngram 2={len(c2)}', f'ngram 3={len(c3)}', '', '\\1-grams:']
    for w, c in sorted(c1.items()):
        p = -99.0 if w == '<s>' else L((c + 0.5) / (N + 0.5 * V))
        lines.append(f'{p:.4f} {w} {bo:.4f}')
    lines += ['', '\\2-grams:']
    for (a, b), c in sorted(c2.items()):
        lines.append(f'{L(0.6 * c / c1[a]):.4f} {a} {b} {bo:.4f}')
    lines += ['', '\\3-grams:']
    for (a, b, d), c in sorted(c3.items()):
        lines.append(f'{L(0.6 * c / c2[(a, b)]):.4f} {a} {b} {d}')
    lines += ['', '\\end\\', '']
    open(path, 'w').write('\n'.join(lines))
    return set(c1) - {'<s>', '</s>'}


def build_dict(vocab, path):
    out, found = [], set()
    for line in open(os.path.join(MODEL, 'cmudict-en-us.dict')):
        w = line.split(' ', 1)[0]
        base = re.sub(r'\(\d+\)$', '', w)
        if base in vocab:
            out.append(line.rstrip('\n'))
            found.add(base)
    for w in vocab - found:
        if w in EXTRA_PRON:
            out.append(f'{w} {EXTRA_PRON[w]}')
        else:
            sys.exit(f'no pronunciation for "{w}": add it to EXTRA_PRON')
    open(path, 'w').write('\n'.join(out) + '\n')


# ---------------------------------------------------------------- audio
def load16k(path):
    x, sr = sf.read(path, dtype='float32', always_2d=True)
    x = x.mean(axis=1)
    if sr != 16000:
        g = math.gcd(sr, 16000)
        x = resample_poly(x, 16000 // g, sr // g).astype('float32')
    return x


def chunks(x, sr=16000, min_len=8.0, max_len=28.0):
    hop = sr // 100
    n = len(x) // hop
    rms = np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    db = 20 * np.log10(rms / (rms.max() + 1e-12))
    quiet = db < -40
    runs, i = [], 0                      # silent runs >= 0.2 s: (start_frame, end_frame)
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]:
                j += 1
            if j - i >= 20:
                runs.append((i, j))
            i = j
        else:
            i += 1
    cuts, last = [0], 0
    for a, b in runs:
        mid = (a + b) // 2
        if mid - last >= min_len * 100:
            cuts.append(mid)
            last = mid
        while mid - last > max_len * 100:          # no silence for too long: force a cut at the quietest frame
            seg = db[last + int(min_len * 100): last + int(max_len * 100)]
            q = last + int(min_len * 100) + int(np.argmin(seg))
            cuts.insert(-1 if cuts[-1] == mid else len(cuts), q)
            last = q
    cuts.append(n)
    cuts = sorted(set(cuts))
    return [(cuts[k] * hop, cuts[k + 1] * hop) for k in range(len(cuts) - 1)], runs


def transcribe(path, lm, dic):
    x = load16k(path)
    dec = Decoder(hmm=HMM, lm=lm, dict=dic, samprate=16000, logfn=os.devnull)
    words = []
    segs, runs = chunks(x)
    for a, b in segs:
        pcm = (np.clip(x[a:b], -1, 1) * 32767).astype('<i2').tobytes()
        dec.start_utt()
        dec.process_raw(pcm, full_utt=True)
        dec.end_utt()
        for s in dec.seg():
            w = re.sub(r'\(\d+\)$', '', s.word)
            if w in ('<s>', '</s>', '<sil>', '[NOISE]', 'NULL'):
                continue
            words.append({'w': w, 't0': round(a / 16000 + s.start_frame / 100, 2), 't1': round(a / 16000 + (s.end_frame + 1) / 100, 2)})
    long_sil = [(round(r[0] / 100, 2), round((r[1] - r[0]) / 100, 2)) for r in runs if r[1] - r[0] >= 150]
    return words, len(x) / 16000, long_sil


# ---------------------------------------------------------------- compare
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--script', nargs='+', required=True)
    ap.add_argument('--audio', nargs='+', required=True)
    ap.add_argument('--json')
    a = ap.parse_args()

    text = '\n'.join(open(p).read().strip() for p in a.script)
    sents = sentences(text)
    sw, sidx = [], []                                   # script words and their sentence index
    for i, s in enumerate(sents):
        for w in norm_words(s):
            sw.append(w)
            sidx.append(i)

    tmp = tempfile.mkdtemp()
    lm, dic = os.path.join(tmp, 'script.arpa'), os.path.join(tmp, 'script.dict')
    build_dict(build_lm(sents, lm), dic)

    hyp, files, t_off = [], [], 0.0
    for p in a.audio:
        words, dur, sil = transcribe(p, lm, dic)
        for w in words:
            hyp.append(dict(w, file=os.path.basename(p), T0=round(w['t0'] + t_off, 2), T1=round(w['t1'] + t_off, 2)))
        files.append({'file': os.path.basename(p), 'dur': round(dur, 2), 'offset': round(t_off, 2), 'long_silences': sil, 'n': len(words)})
        t_off += dur

    hw = [h['w'] for h in hyp]
    sm = difflib.SequenceMatcher(None, sw, hw, autojunk=False)
    ops = sm.get_opcodes()
    matched = sum(i2 - i1 for tag, i1, i2, j1, j2 in ops if tag == 'equal')
    speech = sum(h['T1'] - h['T0'] for h in hyp) or 1
    spw = speech / max(len(hw), 1)                     # seconds of speech per recognised word

    s_match = [None] * len(sw)                          # script word -> hyp index
    for tag, i1, i2, j1, j2 in ops:
        if tag == 'equal':
            for k in range(i2 - i1):
                s_match[i1 + k] = j1 + k

    def hyp_time_before(i):                             # end time of the last matched hyp word before script word i
        for k in range(i - 1, -1, -1):
            if s_match[k] is not None:
                return hyp[s_match[k]]['T1'], hyp[s_match[k]]['file'], hyp[s_match[k]]['t1']
        return 0.0, files[0]['file'], 0.0

    def hyp_time_after(i):
        for k in range(i, len(sw)):
            if s_match[k] is not None:
                return hyp[s_match[k]]['T0']
        return t_off

    missing, unclear, extra = [], [], []
    for tag, i1, i2, j1, j2 in ops:
        if tag in ('delete', 'replace'):
            n = i2 - i1
            T0, f, t_local = hyp_time_before(i1)
            T1 = hyp_time_after(i2)
            expected = n * spw
            snippet = ' '.join(sw[i1:i2])
            entry = {'words': n, 'text': snippet, 'after_file': f, 'after_time': round(t_local, 2),
                     'sentences': sorted(set(sidx[i1:i2])), 'gap_s': round(T1 - T0, 2), 'expected_s': round(expected, 2)}
            if (T1 - T0) < 0.4 * expected and n >= 2:
                missing.append(entry)
            elif n >= 4:
                unclear.append(entry)
        if tag in ('insert', 'replace') and (j2 - j1) >= 6 and (j2 - j1) > 2 * (i2 - i1):
            extra.append({'file': hyp[j1]['file'], 't0': hyp[j1]['t0'], 't1': hyp[j2 - 1]['t1'],
                          'heard': ' '.join(hw[j1:j2])})

    print(f'Script: {len(sw)} words in {len(sents)} sentences.  Audio: {len(files)} file(s), {t_off:.1f} s.')
    for fi in files:
        cov = [s_match[k] for k in range(len(sw)) if s_match[k] is not None and hyp[s_match[k]]['file'] == fi['file']]
        ks = [k for k in range(len(sw)) if s_match[k] is not None and hyp[s_match[k]]['file'] == fi['file']]
        if ks:
            print(f"  {fi['file']}: {fi['dur']:.1f} s, covers script words {ks[0] + 1}-{ks[-1] + 1} "
                  f"(\"{' '.join(sw[ks[0]:ks[0] + 5])} ...\" to \"... {' '.join(sw[max(ks[-1] - 4, 0):ks[-1] + 1])}\")")
        else:
            print(f"  {fi['file']}: {fi['dur']:.1f} s, matches nothing in the script")
        for t, d in fi['long_silences']:
            print(f'    long silence {d:.1f} s at {t:.1f} s')
    print(f'Matched {matched} of {len(sw)} script words ({100 * matched / len(sw):.1f} %). '
          f'Speaking rate about {60 * len(sw) / max(t_off, 1):.0f} words per minute overall.')

    print(f'\nMISSING ({len(missing)}):' if missing else '\nMISSING: nothing')
    for m in missing:
        ss = ' / '.join(sents[i] for i in m['sentences'])
        print(f"  - {m['words']} words, should come after {m['after_time']:.1f} s in {m['after_file']}: \"{m['text']}\"")
        print(f"      sentence(s): {ss}")
    print(f'\nUNCLEAR, worth a listen ({len(unclear)}):' if unclear else '\nUNCLEAR: nothing')
    for u in unclear:
        print(f"  - at {u['after_time']:.1f} s in {u['after_file']}: script \"{u['text']}\"")
    print(f'\nEXTRA speech not in the script ({len(extra)}):' if extra else '\nEXTRA: nothing')
    for e in extra:
        print(f"  - {e['file']} {e['t0']:.1f}-{e['t1']:.1f} s, heard roughly: \"{e['heard']}\"")

    if a.json:
        json.dump({'files': files, 'script_words': sw, 'sentence_of_word': sidx, 'sentences': sents,
                   'match': s_match, 'hyp': hyp, 'missing': missing, 'unclear': unclear, 'extra': extra},
                  open(a.json, 'w'), indent=1)


if __name__ == '__main__':
    main()
