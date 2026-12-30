# python calm.py [ids...]   -> public/assets/bridal/N-depth.png
# At the full sway a head or a raised hand would slide over the body behind it, so the person moves as one:
# everything shares one depth, with only a gentle, smooth share of the original relief left inside it.
import re, sys, pathlib
import cv2, numpy as np
here = pathlib.Path(__file__).parent; OUT = here.parent / 'public/assets/bridal'
SOFA = (2, 4, 7)                                             # stills.py joins these to the sofa first, then calls calm
DRAG = .34                                                   # LIMIT.yaw in portrait.js
SLOPE = .45                                                  # steepest change of depth per unit

def gentle(z):                                               # what lies behind rises to meet the near part
    for d in (1, -1):
        z = z[::d, ::d].copy(); ramp = np.arange(z.shape[1]) * SLOPE
        for y in range(len(z)):
            if y: z[y] = np.maximum(z[y], z[y - 1] - SLOPE)
            z[y] = np.maximum.accumulate(z[y] + ramp) - ramp
        z = z[::d, ::d]
    return z

def calm(n, whole=.35, part=.3, base=60):
    source = OUT / f'{n}-depth.png' if n in SOFA else here / f"photo{'' if n == 1 else n}/src/depth.png"
    z = cv2.imread(str(source), 0).astype(np.float32) - 110; h, w = z.shape
    a = cv2.resize(cv2.imread(str(OUT / f'{n}-photo.webp'), -1)[..., 3], (w, h), interpolation=cv2.INTER_AREA); m = (a > 128).astype(np.float32)
    mean = lambda q, s: cv2.GaussianBlur(q * m, (0, 0), s) / np.maximum(cv2.GaussianBlur(m, (0, 0), s), 1e-3)
    b = np.where(cv2.dilate(m, np.ones((61, 61))) > 0, mean(z, 45), 0); z = max(base, np.median(z[m > 0])) + whole * (b - np.median(z[m > 0])) + part * (z - b)
    z = cv2.GaussianBlur(gentle(z), (0, 0), 10)
    # what runs past the arch at the side must still do so at the end of the sway
    view = re.search(r'\{ id: %d,.*?view: \{(.*?)\}' % n, (here.parent / 'src/data.js').read_text(encoding='utf8'))[1]
    cx, zoom = (float(re.search(k + r': ([\d.]+)', view)[1]) for k in ('CX', 'zoom')); x = np.arange(w); spans = np.flatnonzero(m.any(0))
    for room, far in ((cx - 250 / zoom - spans[0], x - spans[0]), (spans[-1] + 1 - cx - 250 / zoom, spans[-1] - x)):
        if room > -3: z = np.minimum(z, max(0, room - 2) / DRAG + SLOPE * np.maximum(far, 0))
    cv2.imwrite(str(OUT / f'{n}-depth.png'), np.clip(np.round(z + 110), 0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 9])

if __name__ == '__main__':
    for n in map(int, sys.argv[1:] or [n for n in range(3, 24) if n not in SOFA + (21,)]): calm(n)
