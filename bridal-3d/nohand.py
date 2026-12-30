# Portrait 11: takes out the helper's hand and tissue. What it hid is rebuilt from the same photo:
# the necklace from its own links lower down, the blouse from its visible silk, border and gold flowers.
import cv2, numpy as np
from relief import blur, spline
F = 1.92                                                     # photo pixels per unit (1/500 of its width)

def remove_hand(im):
    out = im.astype(np.float32); h, w = im.shape[:2]; src = out.copy(); yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); X, Y = xx / F, yy / F
    mask = lambda pts, s: blur(cv2.fillPoly(np.zeros((h, w), np.uint8), [np.int32(np.array(pts) * F)], 255), s) / 255
    def put(img, a): out[:] = out * (1 - a[..., None]) + img * a[..., None]
    def moved(dx, dy, sx=1, sy=1, cx=0, cy=0):               # the photo shifted by dx, dy units, scaled or flipped about its own point cx, cy
        return cv2.remap(src, (((X - cx - dx) / sx + cx) * F).astype(np.float32), (((Y - cy - dy) / sy + cy) * F).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    hole = [(136,366),(118,376),(100,388),(80,404),(60,422),(30,450),(0,470),(8,500),(40,509),(62,513),(90,519),(117,523),(119.5,505),(124.5,490),(130,472),(134,457),(158,455),(164,446),(163,430),(161.5,418),(154,403),(146,390),(136,375)]
    H = mask(hole, 1.2)
    # silk: colours measured on her blouse and saree, brighter on top of the shoulder
    P = [(130,385,1),(100,395,.9),(70,420,.8),(30,460,.66),(130,430,.95),(105,440,.88),(75,470,.72),(120,480,.78),(95,500,.6),(65,512,.62),(88,517,.5),(110,521,.42),(20,500,.6)]
    tone = spline((h, w), [(x * F, y * F, t * 100) for x, y, t in P]) / 100
    for a, b, c, s, k in ((1, .55, 330, 5, .10), (1, .5, 312, 4, -.09), (1, .62, 385, 6, .07), (1, .6, 368, 4, -.08)):   # soft folds
        tone += k * np.exp(-((a * X + b * Y - c) / s) ** 2)
    tone += .035 * blur(np.random.default_rng(4).normal(0, 1, (h, w)), 7) * 20
    silk = np.stack([10 + 46 * tone ** 2, 12 + 62 * tone ** 2, 218 * tone], -1) + blur(np.random.default_rng(3).normal(0, 1, (h, w)), .8)[..., None] * 5
    put(silk, H)
    # gold work: only the gold of the source patch is taken, with a soft shadow under it
    def gold(cx, cy, r, x, y, k=1.0, light=1.0):
        p = moved(x - cx, y - cy, k, k, cx, cy)
        ratio = blur(p[..., 1] / np.maximum(p[..., 2], 1), .5)
        a = np.clip((ratio - .38) / .22, 0, 1); a = blur(cv2.morphologyEx(a.astype(np.float32), cv2.MORPH_OPEN, np.ones((2, 2))), .5) * np.clip((r * k - np.hypot(X - x, Y - y)) / 2, 0, 1) * H
        s = blur(np.roll(a, (2, 2), (0, 1)), 1.6) * H; out[:] *= 1 - .45 * s[..., None]; put(np.clip(p * light, 0, 255), a)
    for x, y, k in ((66, 462, 1), (98, 424, .8), (20, 490, .9)): gold(37, 531, 22, x, y, k, 1.25)
    for x, y in ((118, 398), (84, 432), (122, 436), (108, 458), (92, 486), (112, 494), (78, 505), (126, 416)): gold(97, 525, 6, x, y, 1, 1.35)
    # blouse border: its visible rows carry on under where the finger was
    for i in range(5):
        y0 = 384 + i * 10; a = mask([(134 + i * .8, y0 - 1), (157 + i * .6, y0 - 1), (158 + i * .6, y0 + 11), (135 + i * .8, y0 + 11)], 1.2) * np.clip(H * 6, 0, 1)
        put(moved(i * .8, y0 - 375, 1, 1) if i % 2 else moved(i * .8, y0 + 10 - 375, 1, -1, 0, 375), a)
    # necklace: the links 63 units further down
    n = [(142,431),(150,427),(160,427),(165,440),(161,456),(157,463),(131,463),(134.5,455),(138.5,443)]
    s = blur(np.roll(mask(n, 1), (3, -4), (0, 1)), 4) * H; out[:] *= 1 - .5 * s[..., None]
    put(moved(19, -63), mask(n, 1))
    return np.clip(out, 0, 255).astype(np.uint8)
