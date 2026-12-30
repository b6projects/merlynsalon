# Saves the front view of each portrait as public/assets/bridal/N.webp. The brides in SOFA are first seated on the golden sofa,
# which also writes their photo, depth and gold files.
# Usage (site running on 5178): python bridal-3d/stills.py [OUT folder] [ids...]      The sofa's photo.png and depth.png come from bridal-3d/sofa/shot.py
import base64, io, sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageFilter
from playwright.sync_api import sync_playwright
from calm import calm

HERE = Path(__file__).parent
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parent / 'public/assets/bridal'
ONLY = [int(a) for a in sys.argv[2:]] or [n for n in range(2, 24) if n != 21]
PPU, LEFT, TOP = 3, -370, 325                    # how sofa.js frames the sofa: pixels per unit, left and top edge
PAD = 40                                         # the joined picture is this much wider than the photo on each side, so the sofa has room to sway
# Photo width; where the middle of the seat sits in the photo; size; side where the photo cuts the bride off
SOFA = {7: (500, 356, 562, 1.0, 0), 4: (500, 121, 540, .92, 0), 2: (507, 369, 548, 1.05, 1)}

def source(n, name): return HERE / f"photo{'' if n == 1 else n}" / 'src' / name

def seat(n):
    """Joins the cut-out bride and the sofa into one picture with one smooth depth, so the two sway as a single piece."""
    W, x, y, size, cut = SOFA[n]
    bride = Image.open(source(n, 'bride.webp')).convert('RGBA'); k = 1000 / W
    H = bride.height * W / bride.width; box = (round((W + 2 * PAD) * k), round(H * k)); at = (round(PAD * k), 0)
    def spread(img, mode, fill=0): c = Image.new(mode, box, fill); c.paste(img.resize((round(W * k), box[1]), Image.LANCZOS), at); return c
    def furnish(name, mode):
        s = Image.open(HERE / 'sofa' / name).convert('RGBa'); z = k * size / PPU; c = Image.new('RGBA', box)
        c.paste(s.resize((round(s.width * z), round(s.height * z)), Image.LANCZOS).convert('RGBA'), (round((x + PAD + LEFT * size) * k), round((y - TOP * size) * k))); return c
    bride = spread(bride, 'RGBA', (0, 0, 0, 0)); a = bride.getchannel('A'); sofa = furnish('photo.png', 'RGBA')
    shade = np.ones(box[::-1], np.float32)
    for blur, dx, dy, dark in ((4, 2, 3, .40), (18, 11, 8, .42)):
        moved = Image.new('L', box); moved.paste(a, (round(dx * k), round(dy * k)))
        shade *= 1 - dark * np.asarray(moved.filter(ImageFilter.GaussianBlur(blur * k)), np.float32) / 255
    u = np.asarray(sofa, np.float32).copy(); u[..., :3] *= shade[..., None] ** np.array([1, 1.08, 1.18])
    u[..., :3] += np.random.default_rng(1).normal(0, 2.2, box[::-1])[..., None]                     # the same fine grain as the phone photos
    whole = Image.fromarray(np.uint8(u.clip(0, 255))); whole.alpha_composite(bride)

    # Depth, 110 = level with the frame. The sofa sits a little in front of that and the bride in front of the sofa.
    w, h = W + 2 * PAD, round(H); small = lambda i: np.asarray(i.resize((w, h), Image.BILINEAR), np.float32)
    body = small(spread(Image.open(source(n, 'depth.png')).convert('L'), 'L')); mask = small(a) / 255
    s = np.asarray(furnish('depth.png', 'RGBA').resize((w, h), Image.BILINEAR), np.float32); there = s[..., 3] / 255
    seat_z = 150 + (s[..., 0] / 255 * 300 - 130) * .16                                             # its own relief, kept shallow
    seat_z = seat_z * there + 150 * (1 - there)
    solid = mask > .5; body = 178 + (body - body[solid].mean()) * .62
    z = np.where(solid, body, seat_z); edge = cv2.GaussianBlur(z, (0, 0), 9)
    d = np.minimum(cv2.distanceTransform(np.uint8(solid), cv2.DIST_L2, 5), 16) + np.minimum(cv2.distanceTransform(np.uint8(~solid), cv2.DIST_L2, 5), 16)
    keep = np.clip(d / 16, 0, 1); keep = keep * keep * (3 - 2 * keep); z = z * keep + edge * (1 - keep); z = cv2.GaussianBlur(z, (0, 0), 2.5)
    if cut:                                                                                        # where the photo cuts her off she stays level with the frame
        t = np.clip((W + PAD - np.arange(w)) / 60, 0, 1); t = t * t * (3 - 2 * t); z = 110 + (z - 110) * t
        whole.paste((0, 0, 0, 0), (round((W + PAD) * k), 0, box[0], box[1]))
    whole.save(OUT / f'{n}-photo.webp', quality=88, method=6); Image.fromarray(np.uint8(z.clip(0, 255))).save(OUT / f'{n}-depth.png', optimize=True)
    spread(Image.open(source(n, 'gold.png')).convert('L'), 'L').resize((w, h)).save(OUT / f'{n}-gold.png', optimize=True); calm(n); print(n, 'joined', w, h)

for n in ONLY:
    if n in SOFA: seat(n)

with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--use-angle=d3d11'])
    g = b.new_context(viewport={'width': 900, 'height': 900}, device_scale_factor=2, reduced_motion='reduce').new_page()
    g.on('console', lambda m: print(m.text[:600]) if m.type in ('error', 'warning') and '404' not in m.text else None)
    if len(sys.argv) > 1: g.route('**/assets/bridal/*-*', lambda r: r.fulfill(path=str(f)) if (f := OUT / r.request.url.split('/')[-1]).exists() else r.continue_())
    g.goto('http://localhost:5178/bridal')
    for n in ONLY:
        size, png = g.evaluate('''async n=>{const {brides}=await import('/src/data.js'),{hangPortrait}=await import('/src/effects/portrait.js'),b=brides.find(b=>b.id===n);
          const c=document.createElement('canvas'),h=1020;c.style=`position:fixed;left:0;top:0;z-index:99;width:360px;height:${h/2}px`;document.body.append(c);
          const off=hangPortrait(c,b);while(!c.classList.contains('live'))await new Promise(r=>setTimeout(r,50));const x=c.getContext('2d');while(!x.getImageData(c.width>>1,c.height>>1,1,1).data[3])await new Promise(r=>setTimeout(r,50));const u=c.toDataURL();off();c.remove();return [h,u]}''', n)
        Image.open(io.BytesIO(base64.b64decode(png.split(',')[1]))).save(OUT / f'{n}.webp', quality=86, method=6); print(n, 'height', size)
    b.close()
