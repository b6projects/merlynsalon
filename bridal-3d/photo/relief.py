# Shared by both portraits: sharpening, edge clean-up and depth from a handful of known heights.
import cv2, numpy as np
K = 4                                                        # enlargement of the photo
blur = lambda a, s: cv2.GaussianBlur(a.astype(np.float32), (0, 0), s)
se = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
poly = lambda shape, pts, k=1: cv2.fillPoly(np.zeros((shape[0] * k, shape[1] * k), np.uint8), [np.int32(np.array(pts) * k)], 255)

# Only brightness that is already in the photo is steepened, no detail is invented
def along_edges(a, reach):
    # Averages along each edge, never across it: takes out the pixel steps and keeps the edge
    gx, gy = cv2.Sobel(blur(a, K * .4), 5, 1, 0), cv2.Sobel(blur(a, K * .4), 5, 0, 1); s = K * .9
    A, B, C = blur(gx * gx, s), blur(gx * gy, s), blur(gy * gy, s); t = .5 * np.arctan2(2 * B, A - C) + np.pi / 2
    tx, ty = np.cos(t).astype(np.float32), np.sin(t).astype(np.float32); v, u = np.mgrid[0:a.shape[0], 0:a.shape[1]].astype(np.float32)
    n = int(K * reach); steps = [(i, np.exp(-(i / n) ** 2 * 2)) for i in range(-n, n + 1)]
    out = sum(w * cv2.remap(a, u + tx * i, v + ty * i, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) for i, w in steps) / sum(w for _, w in steps)
    sure = np.sqrt((A - C) ** 2 + 4 * B * B) / (A + C + 1); return a + (out - a) * np.clip(sure * 1.4, 0, 1)
# face, ring: outlines of her face and of the nose jewel on it
def sharpen(im, face, ring, amount=1):
    ycc = cv2.cvtColor(im, cv2.COLOR_BGR2YCrCb).astype(np.float32); y = ycc[..., 0] + 1; est = y.copy()
    for _ in range(6): est *= blur(y / np.maximum(blur(est, .85), 1), .85)       # Richardson-Lucy: undoes the soft focus
    edge = blur(np.abs(y - blur(y, 2)), 2); w = amount * np.clip((edge - 1.2) / 5, .25, 1)  # smooth skin gets little, so no blotches
    face = blur(poly(im.shape, face), 3) / 255
    ycc[..., 0] = y - 1 + (est - y) * w * (1 - .8 * face)                         # the deblur rings on skin, so her face barely gets it
    big = cv2.resize(ycc, None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC); Y = big[..., 0]
    F, W4 = (cv2.resize(v, None, fx=K, fy=K) for v in (face, w))
    n = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * K - 1, 2 * K - 1)); lo, hi = blur(cv2.erode(Y, n), 1), blur(cv2.dilate(Y, n), 1)
    steep = Y + W4 * (1.6 * (Y - blur(Y, K * .55)) + .35 * (Y - blur(Y, K * 2.2)))
    # Face: steepen lashes, brows, lids, lips and nose edges in small steps; faint blotches under the threshold are left alone
    f = along_edges(Y, 1)
    for _ in range(4):
        d = f - blur(f, K * .8); f = np.clip(f + .8 * np.sign(d) * np.maximum(np.abs(d) - .5, 0), lo, hi); f = along_edges(f, .75)
    natural = np.clip(Y + 1.0 * (Y - blur(Y, K * .55)), lo, hi)                   # keep the photo's own texture in the mix, or it looks painted
    jewel = blur(poly(im.shape, ring), 2) / 255; mixin = cv2.resize(.4 + .5 * jewel, None, fx=K, fy=K); f = f * (1 - mixin) + natural * mixin
    c = Y - blur(Y, K * 5); f += .16 * c * np.exp(-(c / 30) ** 2)                 # a little depth in the modelling
    grain = blur(np.random.default_rng(5).normal(0, 1, Y.shape), .9); f += grain / grain.std() * 1.5   # fine photographic grain, so skin is not waxy
    big[..., 0] = np.clip(steep, lo - 3, hi + 3) * (1 - F) + f * F                # held to its neighbours: crisp edge, no halo
    return cv2.cvtColor(np.clip(big, 0, 255).astype(np.uint8), cv2.COLOR_YCrCb2BGR)

# Replaces the wall colour mixed into her edge by the nearest colour inside her
def clean_edge(big, a, solid):
    num, den = big * solid, solid.copy(); fill = np.zeros_like(num); got = np.zeros_like(den)
    for s in (2, 5, 12, 30):
        d = blur(den[..., 0], s)[..., None]; c = blur(num, s) / np.maximum(d, 1e-5); t = np.clip(d * 40, 0, 1) * (1 - got); fill += c * t; got += t
    e = np.maximum(solid, np.clip((a[..., None] - .55) / .45, 0, 1) ** 2)
    rgb = np.clip(big * e + fill * (1 - e), 0, 255)
    return rgb

# Thin-plate spline through (x, y, height) points, in photo pixels
def spline(shape, pts, lam=.6):
    yy, xx = np.mgrid[0:shape[0], 0:shape[1]].astype(np.float32)
    p = np.array(pts, float); P = p[:, :2] / 100; n = len(p)
    k = lambda r2: np.where(r2 > 0, r2 * np.log(np.maximum(r2, 1e-12)) / 2, 0)
    A = np.zeros((n + 3, n + 3)); A[:n, :n] = k(((P[:, None] - P[None]) ** 2).sum(-1)) + lam * .05 * np.eye(n); A[:n, n] = 1; A[:n, n + 1:] = P; A[n:, :n] = A[:n, n:].T
    w = np.linalg.solve(A, np.r_[p[:, 2], 0, 0, 0]); x, y = xx / 100, yy / 100; z = w[n] + w[n + 1] * x + w[n + 2] * y
    for (px, py), c in zip(P, w): z = z + c * k((x - px) ** 2 + (y - py) ** 2)
    return z.astype(np.float32)

# Outside her the depth just continues, so the edge never stretches
def extend(z, hard):
    inside = (cv2.erode(hard, se(5)) > 0).astype(np.float32); f = np.zeros_like(z); got = np.zeros_like(z)
    for s in (2, 6, 20, 80):
        d = blur(inside, s); c = blur(z * inside, s) / np.maximum(d, 1e-6); t = np.clip(d * 30, 0, 1) * (1 - got); f += c * t; got += t
    z = np.where(inside > 0, z, f); z = blur(z, 1.1)
    return z

# Keeps only part of the depth inside the head, so it moves as one piece and her features hold their shape
def ease(head, face, keep=.35):
    mid = head[poly(head.shape, face) > 0].mean(); return mid + (head - mid) * keep
