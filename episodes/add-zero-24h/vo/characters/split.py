"""Cut the owner's Gemini character recordings into one clip per line, in script order, and write lines.json.
Run from this folder:  ../../../../.venv/bin/python split.py

The owner's files came in mixed (one file held Nana's lines and Theo's), so each line's source file and the
stretch of it to take are listed by hand below, from the speech runs in each file (gaps of 0.6 s or more).
A clip is the spoken line plus a little room either side; the speech itself is never edited, sped up or trimmed.
Mum's two lines were not recorded: the owner chose to show them as on-screen speech bubbles. They are listed with
src 'bubble' and get a silent slot of reading time (READ_CPS characters a second, at least BUB_MIN s) and estimated
word times in vo/align, so the timeline can hold the picture while the bubble is read.
"""
import json, re
import numpy as np, soundfile as sf

# file, speaker, shot, text, (source wav, start s, end s) of the speech in that file
LINES = [
    ('01_mum_h_stare.wav', 'mum', 'h_stare', '"Did I make thirty pancakes?"', 'bubble'),
    ('02_nana_h_add.wav', 'nana', 'h_add', '"Ten thousand steps! And I\'ve only been to the kettle."', ('raw_1451_v1.wav', 0.10, 5.14)),
    ('03_theo_w_ok.wav', 'theo', 'w_ok', '"Okay. I believe you."', ('raw_1451b_v1.wav', 10.90, 12.45)),
    ('04_teacher_c_teacher.wav', 'teacher', 'c_teacher', '"Sixty... out of ten?"', ('raw_1452_v1.wav', 0.00, 2.99)),
    ('05_theo_c_break.wav', 'theo', 'c_break', '"Add a zero to the days until the holidays."', ('raw_1451b_v1.wav', 13.31, 15.20)),
    ('06_mum_e_mum.wav', 'mum', 'e_mum', '"Who are you, and what have you done with my child?"', 'bubble'),
    ('07_nana_n_where.wav', 'nana', 'n_where', '"Where did the time go?"', ('raw_1451_v1.wav', 6.64, 7.95)),
]
PRE, POST = 0.12, 0.25          # room kept before and after the speech (taken from the recording, else silence)
READ_CPS, BUB_MIN = 15.0, 2.2   # reading pace for a speech bubble, and its shortest time on screen

out = []
for f, spk, shot, text, src in LINES:
    l = {'file': f, 'speaker': spk, 'kind': 'say', 'shot': shot, 'text': text}
    if src == 'bubble':
        words = text.strip('"').split()
        read = max(BUB_MIN, len(text.strip('"')) / READ_CPS)
        tot, acc, ws = sum(len(w) for w in words), PRE, []
        for i, w in enumerate(words):                      # spread the words over the reading time, by length
            d = read * len(w) / tot
            n = re.sub(r"[^a-z0-9']", '', w.lower())
            ws.append({'w': w, 'n': n, 'file': f, 't0': round(acc, 3), 't1': round(acc + d * 0.92, 3), 'sent': 0, 'src': 'bubble'})
            acc += d
        dur = round(PRE + read + POST, 3)
        json.dump({'files': [{'file': f, 'dur': dur, 'offset': 0.0}], 'words': ws, 'sentences': [text.strip('"')]},
                  open(f'../align/char_{f.replace(".wav", ".json")}', 'w'), indent=1)
        l.update(kind='bubble', dur=dur, src='bubble')
        print(f'{f:26s}  {dur:5.2f}s  speech bubble, {read:.1f}s to read  {text}')
        out.append(l)
        continue
    wav, a, b = src
    x, sr = sf.read(wav)
    i0, i1 = int((a - PRE) * sr), int((b + POST) * sr)
    y = np.zeros(i1 - i0)
    s0, s1 = max(0, i0), min(len(x), i1)
    y[s0 - i0:s1 - i0] = x[s0:s1]
    fi = int(0.01 * sr)                                        # 10 ms fades so the cut edges never click
    y[s0 - i0:s0 - i0 + fi] *= np.linspace(0, 1, fi)
    y[s1 - i0 - fi:s1 - i0] *= np.linspace(1, 0, fi)
    sf.write(f, y, sr, subtype='PCM_24')
    l.update(dur=round(len(y) / sr, 3), src=[wav, a, b])
    print(f'{f:26s}  {l["dur"]:5.2f}s  from {wav} {a:.2f}-{b:.2f}  {text}')
    out.append(l)

json.dump({'source': "the owner's Gemini character recordings of 16 Dec (2:51 PM Nana, 2:51 PM-2 Theo, 2:52 PM teacher); Mum as speech bubbles",
           'lines': out}, open('lines.json', 'w'), indent=1)
