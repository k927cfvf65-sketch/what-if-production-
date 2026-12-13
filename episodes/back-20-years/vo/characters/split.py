"""Cut the vidIQ dialogue file (dialogue_v1.mp3) into one clip per character line, at the measured silent gaps."""
import numpy as np, soundfile as sf, json
x, sr = sf.read('dialogue_v1.wav')
spans = [('01_nana_crying',0.00,3.44),('02_theo_snake',3.90,6.07),('03_theo_howknew',6.68,7.85),('04_nana_computer',8.17,13.56),
         ('05_theo_scary',13.84,15.89),('06_theo_photo',16.31,18.63),('07_mum_tip',18.95,20.97),('08_mum_gone',21.44,21.95),
         ('09_mum_mathsbook',22.32,24.26),('10_nana_always',24.66,26.82)]
text = {'01_nana_crying':'Goodness, chicken. Are you crying?','02_theo_snake':'So how do you play Snake on it?','03_theo_howknew':'How did you know that?',
        '04_nana_computer':'The computer people? All right, chicken. Five hundred dollars. For your birthday.','05_theo_scary':"That's how scary films start.",
        '06_theo_photo':"My phone can't even take a proper photo.",'07_mum_tip':'I took all your old junk to the tip!','08_mum_gone':'Gone.',
        '09_mum_mathsbook':'Oh, the maths book went too.','10_nana_always':'This was always yours, chicken.'}
meta = []
for n, a, b in spans:
    i0 = max(0, int((a - 0.04) * sr)); i1 = min(len(x), int((b + 0.08) * sr))
    y = x[i0:i1].copy(); f = int(0.01 * sr)
    y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    sf.write(n + '.wav', y, sr, subtype='PCM_24')
    meta.append({'file': n + '.wav', 'speaker': n.split('_')[1], 'text': text[n], 'dur': round(len(y) / sr, 3), 'src': [a, b]})
    print(f'{n:18s} {len(y)/sr:5.2f}s  {text[n]}')
json.dump({'source': 'dialogue_v1.mp3 (vidIQ dialogue voiceover, premade voices: Nana=Lily, Theo=Liam, Mum=Alice)', 'lines': meta},
          open('lines.json', 'w'), indent=1)
