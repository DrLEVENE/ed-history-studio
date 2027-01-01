# Draws two made-up ECG printouts (no real patient) in the two layouts used at the hospital, for the tests.
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import math, sys
def font(n, s): return ImageFont.truetype('/usr/share/fonts/truetype/' + n, s)
def page(grid_from, grid):
    im = Image.new('RGB', (2200, 1300), (236, 238, 234)); d = ImageDraw.Draw(im)
    for i in range(0, 2200, 11): d.line([(i, grid_from), (i, 1300)], fill=grid[1 if i % 55 else 0], width=1)
    for j in range(grid_from, 1300, 11): d.line([(0, j), (2200, j)], fill=grid[1 if (j - grid_from) % 55 else 0], width=1)
    for r in range(4):
        y0 = 480 + r * 210; pts = []
        for x in range(60, 2140):
            p = (x - 60) % 150; y = -14 * math.exp(-((p - 30) / 8) ** 2) - 95 * math.exp(-((p - 60) / 3) ** 2) + 22 * math.exp(-((p - 67) / 3) ** 2) - 24 * math.exp(-((p - 105) / 13) ** 2)
            pts.append((x, y0 + y))
        d.line(pts, fill=(30, 30, 30), width=2)
    return im, d
def finish(im, name, tilt, side):
    im = im.rotate(tilt, expand=True, fillcolor=(90, 70, 60), resample=Image.BICUBIC).filter(ImageFilter.GaussianBlur(0.7))
    if side: im = im.rotate(-90, expand=True)
    im.save(name, quality=82)
a, d = page(330, [(214, 160, 160), (236, 205, 205)]); f = font('dejavu/DejaVuSansMono-Bold.ttf', 20)
rows = [('Vent rate:', '96 BPM'), ('PR int:', '156 ms'), ('QRS dur:', '92 ms'), ('QT/QTc:', '352/402 ms'), ('P-R-T axes:', '48 -41 37'), ('Avg RR:', '625 ms'), ('QTcB:', '445 ms'), ('QTcF:', '412 ms')]
d.text((110, 50), 'Test Fictional', font=f, fill=(25, 25, 25)); d.text((700, 50), '5-Mar-2026 14:22:09', font=f, fill=(25, 25, 25))
for i, (l, v) in enumerate(rows): y = 100 + i * 26; d.text((700, y), l, font=f, fill=(25, 25, 25)); d.text((1040 - 12 * len(v.split(' ')[0]) if i != 4 else 900, y), v, font=f, fill=(25, 25, 25))
for i, t in enumerate(['SINUS RHYTHM', 'NONSPECIFIC T-WAVE ABNORMALITY', '***ACUTE MI***']): d.text((1180, 76 + i * 26), t, font=f, fill=(25, 25, 25))
finish(a, sys.argv[1] + '/ecg-mortara-fictional.jpg', 1.2, True)
b, d = page(0, [(150, 128, 128), (196, 180, 180)]); f = font('liberation/LiberationSans-Regular.ttf', 23)
rows = [('Vent. Rate', '108 bpm'), ('PR Interval', '148 ms'), ('QRS Duration', '94 ms'), ('QT/QTc Interval', '336/420 ms'), ('P/QRS/T Axes', '52/37/41 deg')]
d.text((120, 60), 'Name:', font=f, fill=(20, 20, 20)); d.text((280, 60), 'TEST, FICTIONAL', font=f, fill=(20, 20, 20)); d.text((860, 40), '2026-02-11 04:05:37 PM', font=f, fill=(20, 20, 20))
for i, (l, v) in enumerate(rows): y = 84 + i * 27; d.text((910, y), l, font=f, fill=(20, 20, 20)); n, u = v.split(' '); d.text((1240 - d.textlength(n, font=f), y), n, font=f, fill=(20, 20, 20)); d.text((1250, y), u, font=f, fill=(20, 20, 20))
d.text((910, 232), 'QTc:Hodges', font=f, fill=(20, 20, 20)); d.line([(890, 80), (890, 255)], fill=(20, 20, 20), width=3); d.line([(1320, 80), (1320, 255)], fill=(20, 20, 20), width=3)
d.text((1350, 84), 'Sinus tachycardia', font=f, fill=(20, 20, 20))
finish(b, sys.argv[1] + '/ecg-edan-fictional.jpg', -1, False)
