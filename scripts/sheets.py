"""Shoot every section at 1280 and 390 and tile the shots into one contact sheet per section and width."""
import sys, os, subprocess, glob
from PIL import Image
html = sys.argv[1]; out = sys.argv[2]
ids = sys.argv[3].split(',')
for i in ids:
    d = f'{out}/{i}'; subprocess.run(['python3', 'scripts/shots.py', html, i, d], check=True)
    for w in (1280, 390):
        fs = sorted(glob.glob(f'{d}/{w}-step*.png'), key=lambda f: int(f.split('step')[1].split('.')[0])) or glob.glob(f'{d}/{w}-full.png')
        ims = [Image.open(f) for f in fs]
        if not ims: continue
        if len(ims) == 1 and ims[0].height > 2400: ims = [ims[0].crop((0, y, ims[0].width, min(y + 2400, ims[0].height))) for y in range(0, ims[0].height, 2400)]
        cols = 3 if w == 1280 else 6
        sc = 0.5 if w == 1280 else 0.6
        ims = [im.resize((int(im.width * sc), int(im.height * sc))) for im in ims]
        cw = max(im.width for im in ims); ch = max(im.height for im in ims)
        rows = -(-len(ims) // cols)
        sheet = Image.new('RGB', (cols * cw + (cols - 1) * 6, rows * ch + (rows - 1) * 6), '#888')
        for k, im in enumerate(ims): sheet.paste(im, ((k % cols) * (cw + 6), (k // cols) * (ch + 6)))
        sheet.save(f'{out}/{i}-{w}.png')
