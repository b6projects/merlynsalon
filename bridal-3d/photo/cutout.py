# One recipe for a bride: outline -> cut-out photo, height points -> depth, jewel outlines -> gold glint.
# All points are in 1/500 of the photo's width. Her pixels are cut out and at most lightly sharpened, never repainted.
import sys, pathlib
import cv2, numpy as np
import relief
from relief import blur, clean_edge, ease, extend, se, spline
K = 3; W = 500

# Rounds the hand-drawn line, then slides each point to the strongest edge within 3 units
def snap(line, im, n=8):
    p = np.array(line, float); a, b, c, d = (np.roll(p, r, 0)[:, None] for r in (1, 0, -1, -2)); q = np.arange(n)[None, :, None] / n
    p = (.5 * (2 * b + (c - a) * q + (2 * a - 5 * b + 4 * c - d) * q ** 2 + (3 * b - a - 3 * c + d) * q ** 3)).reshape(-1, 2)
    t = np.roll(p, -2, 0) - np.roll(p, 2, 0); nrm = np.c_[t[:, 1], -t[:, 0]] / np.maximum(np.linalg.norm(t, axis=1), 1e-6)[:, None]
    lab = blur(cv2.cvtColor(im, cv2.COLOR_BGR2LAB), .8); grad = sum(np.hypot(cv2.Sobel(lab[..., i], 5, 1, 0), cv2.Sobel(lab[..., i], 5, 0, 1)) for i in range(3))
    reach = np.linspace(-3, 3, 19); s = np.stack([cv2.remap(grad, *(p + nrm * r).astype(np.float32).T[:, :, None], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)[:, 0] for r in reach], 1)
    w = (s * np.exp(-(reach / 2.2) ** 2)) ** 3 + 1e-3; off = (w * reach).sum(1) / w.sum(1); g = np.exp(-(np.arange(-6, 7) / 2.5) ** 2)
    return p + nrm * np.convolve(np.pad(off, 6, mode='wrap'), g / g.sum(), 'valid')[:, None]

# parts: [(height points, outline or None for the body, softness of the join, [(x, y, sx, sy, height) bumps])], back to front
# The part after the body is always the head.
# trust: areas where colour cannot tell her from the background and the line decides. wisps: loose dark hair on a plain wall.
# rings: thin bangles, [(line, width)], which the clean-up would otherwise break.
def make(folder, H, outline, parts, jewels, trust=(), holes=(), wisps=(), petals=(), sharp=0, left_cut=False, teal_wall=False, rings=()):
    src = cv2.imread(sys.argv[1]); h = round(src.shape[1] * H / W); src = src[:h]
    big = cv2.resize(src, (W * K, H * K), interpolation=cv2.INTER_CUBIC)
    if sharp:   # small photos only; held to the neighbouring brightness, so no halo
        ycc = cv2.cvtColor(big, cv2.COLOR_BGR2YCrCb).astype(np.float32); Y = ycc[..., 0]; s = W * K / src.shape[1]; n = se(2 * round(s) + 1)
        ycc[..., 0] = np.clip(Y + sharp * (Y - blur(Y, s * .75)), blur(cv2.erode(Y, n), 1) - 2, blur(cv2.dilate(Y, n), 1) + 2)
        big = cv2.cvtColor(np.clip(ycc, 0, 255).astype(np.uint8), cv2.COLOR_YCrCb2BGR)
    im = cv2.resize(big, (W, H), interpolation=cv2.INTER_AREA)
    poly = lambda pts, k=1: relief.poly(im.shape, pts, k)
    soft = lambda pts, s: blur(poly(pts), s) / 255
    most = lambda polys, s: np.maximum.reduce([soft(p, s) for p in polys]) if len(polys) else np.zeros((H, W), np.float32)

    # cut-out: the line, refined by colour in a narrow band
    m = poly(snap(outline, im), 2)
    for q in holes: m[poly(snap(q, im), 2) > 0] = 0
    gc = np.where(cv2.erode(m, se(13)) > 0, cv2.GC_FGD, np.where(cv2.dilate(m, se(11)) == 0, cv2.GC_BGD, np.where(m > 0, cv2.GC_PR_FGD, cv2.GC_PR_BGD))).astype(np.uint8)
    edge = np.zeros_like(m); edge[:, :14] = edge[:, -14:] = 1; edge[:14] = edge[-14:] = 1
    for q in trust: edge |= (poly(q, 2) > 0).astype(np.uint8)
    gc = np.where(edge > 0, np.where(m > 0, cv2.GC_FGD, cv2.GC_BGD), gc).astype(np.uint8)
    cv2.grabCut(cv2.resize(big, (W * 2, H * 2), interpolation=cv2.INTER_AREA), gc, None, np.zeros((1, 65)), np.zeros((1, 65)), 3, cv2.GC_INIT_WITH_MASK)
    hard = np.where((gc == 1) | (gc == 3), 255, 0).astype(np.uint8); hard = cv2.morphologyEx(cv2.morphologyEx(hard, cv2.MORPH_OPEN, se(7)), cv2.MORPH_CLOSE, se(7))
    _, lab, st, _ = cv2.connectedComponentsWithStats(hard); hard = np.where(lab == 1 + st[1:, 4].argmax(), 255, 0).astype(np.uint8)
    a = blur(cv2.resize(hard, (W * K, H * K), interpolation=cv2.INTER_CUBIC), 2.4) / 255; a = np.clip((a - .48) / .42, 0, 1)
    if wisps:
        L = blur(cv2.cvtColor(big, cv2.COLOR_BGR2GRAY), .6); wall = blur(cv2.morphologyEx(L, cv2.MORPH_CLOSE, se(45)), 7)
        a = np.maximum(a, np.clip((wall - L - 28) / 70, 0, 1) * np.maximum.reduce([blur(poly(q, K), 5) / 255 for q in wisps]))
    for q, t in rings: a = np.maximum(a, blur(cv2.polylines(np.zeros(a.shape, np.uint8), [np.int32(np.array(q) * K)], False, 255, round(t * K), cv2.LINE_AA), 1) / 255)
    solid = (cv2.erode((a > .97).astype(np.uint8), se(9)) > 0).astype(np.float32)[..., None]
    rgb = clean_edge(big.astype(np.float32), a, solid)
    if teal_wall:   # the wall's reflected colour, taken off a narrow rim only
        rim = 1 - np.clip(cv2.distanceTransform((a > .5).astype(np.uint8), cv2.DIST_L2, 5) / (9 * K), 0, 1); over = np.maximum(0, np.minimum(rgb[..., 0], rgb[..., 1]) - rgb[..., 2]) * np.clip(rim * 2, 0, 1); rgb[..., 0] -= over; rgb[..., 1] -= over
    out = pathlib.Path(folder, 'src')
    cv2.imwrite(str(out / 'bride.webp'), np.dstack([rgb, a * 255]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 93])
    hard = np.where(cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA) > .5, 255, 0).astype(np.uint8)

    # depth: one smooth spline per part, then the fine relief of jewellery, petals and folds from the photo's own light and shade
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); z = None
    for i, (pts, area, s, bumps) in enumerate(parts):
        p = spline(im.shape, pts)
        for x, y, sx, sy, up in bumps: p += up * np.exp(-((xx - x) / sx) ** 2 / 2 - ((yy - y) / sy) ** 2 / 2)
        if i == 1: p = ease(p, area)
        z = p if area is None else z + (p - z) * soft(area, s)
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32); hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); hue, sat = hsv[..., 0], hsv[..., 1].astype(np.float32)
    fine = lambda lo, hi, k: np.clip((blur(g, lo) - blur(g, hi)) / k, -1, 1)
    jm = most(jewels, 1.2); z += jm * (4.5 + 3.5 * fine(1, 6, 40)) + most(petals, 3) * 5 * fine(1.2, 7, 35)
    skin = most([q for _, q, _, _ in parts if q is not None], 2)
    z += blur(np.clip((sat - 110) / 50, 0, 1) * ((hue > 100) | (hue < 5) | ((hue > 34) & (hue < 95))), 4) * (1 - jm) * (1 - skin) * fine(4, 16, 40) * 5
    z = extend(z, hard)
    if left_cut: t = np.clip(xx / 55, 0, 1); z *= t * t * (3 - 2 * t)          # level with the frame where the photo ends
    z = blur(z, 1.1); print(pathlib.Path(folder).name, 'depth', round(float(z.min())), round(float(z.max())))
    cv2.imwrite(str(out / 'depth.png'), np.clip(z + 110, 0, 255).astype(np.uint8))
    shine = jm * np.clip((g - 95) / 110, 0, 1) * (((hue > 11) & (hue < 36) & (sat > 60)) | (g > 185))
    cv2.imwrite(str(out / 'gold.png'), (blur(shine, .7) * 255).astype(np.uint8))
