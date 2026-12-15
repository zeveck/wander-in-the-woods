"""icons.py: the journal and bag icons. Takes the clay sprites made by
`claygen sprites <model> --angle three-quarter --size 128 --no-shadow` (one folder per model, <model>-still.png or
the first frame of <model>-idle.png) and writes game/assets/img/icons/<model>.webp (128 px square, transparent) and
<model>-sil.webp (its silhouette, from the alpha: the shape in soft ink, for things not yet found).
Friends (256 px sprites) go to game/assets/img/friends/<id>.webp.
Usage: python3 tools/icons.py <sprites folder> [--friends]"""
import sys, os, json, glob
from PIL import Image

src = sys.argv[1]
friends = '--friends' in sys.argv
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game', 'assets', 'img', 'friends' if friends else 'icons')
os.makedirs(root, exist_ok=True)
S = 256 if friends else 128
INK = (92, 74, 52)
for d in sorted(os.listdir(src)):
    folder = os.path.join(src, d)
    if not os.path.isdir(folder):
        continue
    js = os.path.join(folder, d + '.json')
    if not os.path.exists(js):
        print('skip', d); continue
    meta = json.load(open(js))
    pngs = sorted(glob.glob(os.path.join(folder, '*.png')))
    if not pngs:
        print('skip', d); continue
    im = Image.open(pngs[0]).convert('RGBA')
    fw, fh = meta.get('frame', [im.width, im.height])
    im = im.crop((0, 0, min(fw, im.width), min(fh, im.height)))   # the first frame of a strip
    bb = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
    if not bb:
        print('empty', d); continue
    im = im.crop(bb)
    pad = 4 if friends else 6
    k = min((S - 2 * pad) / im.width, (S - 2 * pad) / im.height)
    if not friends:
        k = min(k, 2.5)   # tiny things are not blown up past 2.5x
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    out = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    out.paste(im, ((S - im.width) // 2, S - pad - im.height if friends else (S - im.height) // 2), im)
    out.save(os.path.join(root, d + '.webp'), 'WEBP', quality=82, method=6)
    if not friends:
        a = out.getchannel('A').point(lambda v: int(v * 0.55))
        sil = Image.new('RGBA', (S, S), INK + (0,)); sil.putalpha(a)
        sil.save(os.path.join(root, d + '-sil.webp'), 'WEBP', quality=70, method=6)
    print('ok', d, out.size)
