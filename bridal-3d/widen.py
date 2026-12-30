# Portrait 8: the photo cuts both of her shoulders, so a wider view needs more cloth at each side. It runs past the arch, so her arms read as continuing out of view.
# Left: the saree border is eased out to the arch. Right: the sleeve is eased out, then finished with silk and stitched flowers from the same blouse. Face, hair and jewels are not touched.
import cv2, numpy as np
L, R = 50, 80                                                # units (1/500 of the photo's width) added left and right

def widen(im):
    h, w = im.shape[:2]; f = w / 500; yy, xx = np.mgrid[0:h, 0:round(w + (L + R) * f)].astype(np.float32); u, y = xx / f - L, yy / f
    edge = np.interp(y, [0, 880, 900, 922, 940, 957, 1000], [0, 0, 6, 14, 22, 30, 45])   # where the cloth ends in the photo
    left = np.where(u < 110, edge + (u + L) * (110 - edge) / (110 + L), u)
    right = np.where(u > 440, 440 + (u - 440) / 1.35, u); right = np.where(right > 499.5, 999 - right, right)
    t = np.clip((y - 575) / 60, 0, 1); x = np.where(u < 250, left, u + (right - u) * t)
    out = cv2.remap(im, (x * f).astype(np.float32), yy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    silk = cv2.remap(im, ((452 - (u - 500) * .4) * f).astype(np.float32), ((np.clip(y, 640, 1000) * .35 + 510) * f).astype(np.float32), cv2.INTER_CUBIC).astype(np.float32)
    a = np.clip((u - 511) / 12, 0, 1) * np.clip((y - 575) / 30, 0, 1) * np.clip((1030 - y) / 25, 0, 1); a = (a * a * (3 - 2 * a))[..., None]
    # silk takes the brightness of the real sleeve next to it, row by row, so no join shows
    band = lambda q: cv2.GaussianBlur(np.percentile(q[:, round((502 + L) * f):round((518 + L) * f)].max(2), 40, axis=1).astype(np.float32)[:, None], (1, 0), sigmaX=1, sigmaY=9 * f)
    silk *= 1 + (np.clip(band(out) / band(silk), .4, 1.5) - 1)[..., None] * np.clip((580 - u) / 65, 0, 1)[..., None]
    v = cv2.remap(im, ((499 - (u - 518) * 1.0) * f).astype(np.float32), ((y + 34 - (u - 518) * .5) * f).astype(np.float32), cv2.INTER_CUBIC).astype(np.float32)   # the sleeve's vine, carried round lower down
    stitch = np.clip((v[..., 1] - 62) / 45, 0, 1) * np.clip((u - 511) / 6, 0, 1) * np.clip((y - 722) / 8, 0, 1) * np.clip((888 - y) / 8, 0, 1)
    silk += (v - silk) * stitch[..., None]; out += (silk - out) * a
    shade = 1 + (.14 * np.exp(-((u - 532) / 14) ** 2) - .5 * np.clip((u - 535) / 45, 0, 1) ** 1.4) * t    # the sleeve turns away from the light
    return np.clip(out * shade[..., None], 0, 255).astype(np.uint8)

# A recipe drawn on the original photo, moved to the widened one
def shifted(recipe):
    k = 500 / (500 + L + R); at = lambda p: ((p[0] + L) * k, p[1] * k); line = lambda q: [at(p) for p in q]
    out = dict(recipe, outline=line(recipe['outline']), H=round(recipe['H'] * k))
    out['parts'] = [([(*at(p), p[2] * k) for p in pts], area and line(area), soft, [(*at(b), *(v * k for v in b[2:])) for b in bumps]) for pts, area, soft, bumps in recipe['parts']]
    for name in ('jewels', 'trust', 'petals'): out[name] = [line(q) for q in recipe[name]]
    return out
