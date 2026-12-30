# python bridal-3d/flowers.py -> public/assets/welcome/, what lies on the welcome screen: rose leaves (leaf-0..5),
#   gold and red roses with and without stems (rose-, head-), heart-shaped petals (petal-).
import math, pathlib, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

root = pathlib.Path(__file__).parent.parent
out = root / 'public/assets/welcome'
out.mkdir(exist_ok=True)
S = 640   # drawn at this size, saved at half for smooth edges

def noise(cells):
    a = Image.fromarray((np.random.rand(cells, cells) * 255).astype(np.uint8))
    return np.asarray(a.resize((S, S), Image.BICUBIC), np.float32) / 255

def fbm(cells, octaves=4):
    return sum(noise(cells * 2 ** i) / 2 ** i for i in range(octaves)) / (2 - 2 ** (1 - octaves))

def blur(a, r):
    return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255

def ragged(points, rough):
    # midpoint displacement: no edge of a dry leaf is a clean curve
    for _ in range(3):
        new = []
        for (x1, y1), (x2, y2) in zip(points, points[1:] + points[:1]):
            k = random.uniform(-rough, rough)
            new += [(x1, y1), ((x1 + x2) / 2 - (y2 - y1) * k, (y1 + y2) / 2 + (x2 - x1) * k)]
        points = new
    return points

def curve(a, b, bend):
    mx, my = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bend, (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend
    return [((1 - t) ** 2 * a[0] + 2 * t * (1 - t) * mx + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * my + t * t * b[1]) for t in np.linspace(0, 1, 24)]

def shape(kind):
    """Outline and main veins (start, end, width), in pixels. The stalk is at the bottom."""
    base, tip = (S / 2, S * .84), (S / 2 + random.uniform(-40, 40), S * .07)
    veins = []
    if kind == 'maple':
        c = (S / 2, S * .60)
        lobes = [(-128, .30), (-68, .44), (0, .53), (68, .44), (128, .30)]
        pts = [(c[0] - 14, c[1] + 70)]
        for i, (deg, r) in enumerate(lobes):
            deg += random.uniform(-7, 7)
            p = lambda d, k: (c[0] + math.sin(math.radians(d)) * S * k, c[1] - math.cos(math.radians(d)) * S * k)
            pts += [p(deg - 22, r * .55), p(deg - 9, r * .66), p(deg - 13, r * .76), p(deg, r * 1.04), p(deg + 13, r * .76), p(deg + 9, r * .66), p(deg + 22, r * .55)]
            if i < 4:
                pts.append(p(deg + 33, r * .34 + .03))
            veins.append((c, p(deg, r * .93), 7))
            for t in (.45, .68):
                for side in (-1, 1):
                    q = (c[0] + (p(deg, r)[0] - c[0]) * t, c[1] + (p(deg, r)[1] - c[1]) * t)
                    veins.append((q, p(deg + side * 15, r * (t + .2)), 3))
        pts.append((c[0] + 14, c[1] + 70))
        veins.append(((c[0], S * .97), c, 9))
        return ragged(pts, .05), veins
    wide = {'beech': .27, 'oak': .29, 'aspen': .37, 'willow': .15}[kind] * S
    sides = []
    for side in (-1, 1):
        edge = []
        for i in range(1, 40):
            t = i / 40
            w = math.sin(math.pi * t ** (.62 if kind == 'aspen' else .8)) ** (.75 if kind == 'aspen' else .95) * wide
            if kind == 'oak':
                w *= .72 + .36 * abs(math.sin(t * math.pi * 4.2 + side * .3))
            elif kind != 'willow':
                w *= 1 + .05 * ((i % 3) - 1)
            x = base[0] + (tip[0] - base[0]) * t + math.sin(t * math.pi) * 14 + side * w
            edge.append((x, base[1] + (tip[1] - base[1]) * t))
        sides.append(edge)
    mid = curve(base, tip, -.035)
    veins.append(((S / 2, S * .98), base, 9))
    for a, b in zip(mid, mid[1:]):
        veins.append((a, b, max(2, 9 * (1 - a[1] / S * -0.1) * (a[1] / S))))
    for n in range(2, 34, 5):
        for side, edge in zip((-1, 1), sides):
            end = edge[min(38, n + 6)]
            a = mid[int(n / 40 * 23)]
            end = (a[0] + (end[0] - a[0]) * .9, a[1] + (end[1] - a[1]) * .9)
            veins.append((a, end, 4))
    return ragged([base] + sides[0] + [tip] + sides[1][::-1], .09), veins

# a: the body colour, b: lighter patches, c: the darker rim
colours = {'green': ((46, 98, 34), (84, 132, 44), (20, 52, 18)), 'deep': ((28, 74, 34), (52, 104, 44), (12, 36, 18)),
           'gold': ((198, 146, 44), (236, 196, 92), (122, 80, 18))}

def leaf(n, kind, colour):
    pts, veins = shape(kind)
    m = Image.new('L', (S, S), 0)
    d = ImageDraw.Draw(m)
    d.polygon(pts, fill=255)
    d.line(curve((S / 2, S * .98), (S / 2, S * (.62 if kind == 'maple' else .80)), .06), fill=255, width=11, joint='curve')
    mask = np.asarray(m, np.float32) / 255

    v = Image.new('L', (S, S), 0)
    dv = ImageDraw.Draw(v)
    for a, b, w in veins:
        line = curve(a, b, random.uniform(-.09, .09))
        dv.line(line, fill=255, width=int(w), joint='curve')
        if w == 4 or w == 3:   # the fine veins that branch from the side veins
            for p in line[5::4]:
                q = (p[0] + random.uniform(-45, 45), p[1] - random.uniform(-10, 45))
                dv.line(curve(p, q, random.uniform(-.2, .2)), fill=140, width=2)
    vein = blur(np.asarray(v, np.float32) / 255, 1.4) * mask

    a, b, c = (np.array(k, np.float32) for k in colour)
    turn = np.clip((fbm(4) - .46) * 3.5, 0, 1)[..., None]
    rgb = a * (1 - turn) + b * turn
    edge = np.clip(1 - blur(mask, 26), 0, 1)
    dry = np.clip(edge * 1.3 - .2, 0, 1)[..., None]
    rgb = rgb * (1 - dry) + c * dry
    rgb *= (.86 + .28 * fbm(90, 2))[..., None]   # grain
    rgb = rgb * (1 - vein[..., None] * .55) + np.array((236, 190, 110) if colour is colours['gold'] else (168, 196, 110), np.float32) * vein[..., None] * .55

    # The surface: folded along the middle, curled at the rim, wrinkled, with the veins standing up.
    x = (np.arange(S, dtype=np.float32) - S / 2) / S
    fold = np.abs(x)[None, :].repeat(S, 0) * random.uniform(20, 80)
    height = fold + edge ** 2 * random.uniform(30, 90) + fbm(5) * 34 + fbm(22, 2) * 4 + blur(vein, 3) * 9
    gy, gx = np.gradient(height)
    normal = np.dstack((-gx, -gy, np.ones_like(gx)))
    normal /= np.linalg.norm(normal, axis=2, keepdims=True)
    sun = np.array((-.45, -.55, .7)); sun /= np.linalg.norm(sun)
    lit = normal @ sun
    half = sun + (0, 0, 1); half /= np.linalg.norm(half)
    rgb = rgb * np.clip(.42 + .78 * lit, .3, 1.25)[..., None] + (np.clip(normal @ half, 0, 1) ** 24 * 45)[..., None]
    img = Image.fromarray(np.dstack((np.clip(rgb, 0, 255), mask * 255)).astype(np.uint8))
    img.crop(img.getbbox()).resize([s // 2 for s in img.crop(img.getbbox()).size], Image.LANCZOS).save(out / f'leaf-{n}.webp', quality=86, method=6)

random.seed(11); np.random.seed(11)
for n, (kind, colour) in enumerate([('beech', 'green'), ('beech', 'deep'), ('aspen', 'green'), ('beech', 'gold'), ('aspen', 'deep'), ('beech', 'gold')]):
    leaf(n, kind, colours[colour])

# Petal colours from shadow to shine
tones = {'red': [(34, 0, 6), (96, 2, 16), (168, 8, 30), (214, 26, 44), (250, 120, 112)],
         'gold': [(78, 44, 4), (150, 98, 16), (210, 156, 44), (244, 204, 100), (255, 244, 196)]}

def tint(value, ramp):
    return np.dstack([np.interp(value, [0, .25, .5, .72, 1], [c[i] for c in ramp]) for i in range(3)])

# The golden rose: trim the white rim, and take the head off along its own outline rather than a straight cut.
rose = Image.open(root / 'public/assets/rose-gold.webp').convert('RGBA')
big = rose.resize((rose.width * 4, rose.height * 4), Image.LANCZOS)
alpha = big.split()[3].filter(ImageFilter.MinFilter(7)).filter(ImageFilter.GaussianBlur(2))
rgb = np.asarray(big.convert('RGB'), np.float32)
a = np.asarray(alpha, np.float32) / 255
rim = np.clip(1 - np.asarray(alpha.filter(ImageFilter.GaussianBlur(9)), np.float32) / 255, 0, 1) * 2
rgb *= (1 - np.clip(rim, 0, 1) * .45)[..., None]   # what is left of the rim turns into shade
cut = Image.new('L', big.size, 0)
ImageDraw.Draw(cut).polygon([(x * 4, y * 4) for x, y in [(0, 0), (198, 0), (198, 92), (176, 112), (166, 131), (150, 143), (139, 160), (126, 156), (114, 167), (102, 153), (90, 151), (74, 139), (58, 141), (42, 122), (28, 92), (0, 60)]], fill=255)
petals = np.asarray(cut.filter(ImageFilter.GaussianBlur(3)), np.float32) / 255
luma = (rgb @ (.299, .587, .114)) / 255
green = tint(np.clip(luma * 1.1, 0, 1), [(6, 20, 6), (22, 56, 20), (48, 98, 34), (100, 148, 56), (196, 220, 140)])
red = tint(np.clip(luma * 1.18 - .2, 0, 1), tones['red'])
for colour, pixels in [('gold', rgb), ('red', red * petals[..., None] + green * (1 - petals[..., None]))]:
    for name, keep in [('rose', 1), ('head', petals)]:
        img = Image.fromarray(np.dstack((pixels, a * keep * 255)).astype(np.uint8))
        if name == 'head':
            img = img.crop(img.getbbox())
        img.resize((img.width // 2, img.height // 2), Image.LANCZOS).save(out / f'{name}-{colour}.webp', quality=90, method=6)

# The small hearts of the fountain: heart-shaped rose petals, velvety, veined, cupped and curled at the lip.
def petal(n, colour):
    t = np.linspace(0, 2 * np.pi, 90)
    xs = 16 * np.sin(t) ** 3
    ys = 13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t)
    pts = [(S / 2 + x * S / 36 * random.uniform(.97, 1.03), S * .42 - y * S / 36) for x, y in zip(xs, ys)]
    m = Image.new('L', (S, S), 0)
    ImageDraw.Draw(m).polygon(pts, fill=255)
    mask = np.asarray(m, np.float32) / 255
    base = (S / 2, S * .42 + 17 * S / 36)   # where the petal grew from
    v = Image.new('L', (S, S), 0)
    for x, y in pts[::3]:
        ImageDraw.Draw(v).line(curve(base, (base[0] + (x - base[0]) * .9, base[1] + (y - base[1]) * .9), random.uniform(-.14, .14)), fill=255, width=3)
    vein = blur(np.asarray(v, np.float32) / 255, 2.5) * mask
    yy, xx = np.mgrid[0:S, 0:S].astype(np.float32)
    far = np.clip(np.hypot(xx - base[0], yy - base[1]) / (S * .85), 0, 1)
    edge = np.clip(1 - blur(mask, 30), 0, 1)
    value = .2 + .42 * far + .14 * (fbm(6) - .5) + .1 * (fbm(60, 2) - .5) - .12 * vein
    height = ((xx - S / 2) ** 2 + (yy - S * .5) ** 2) / S ** 2 * random.uniform(140, 220) - edge ** 2 * 110 + fbm(4) * 45 + vein * 5
    gy, gx = np.gradient(height)
    normal = np.dstack((-gx, -gy, np.ones_like(gx)))
    normal /= np.linalg.norm(normal, axis=2, keepdims=True)
    sun = np.array((-.45, -.55, .7)); sun /= np.linalg.norm(sun)
    half = sun + (0, 0, 1); half /= np.linalg.norm(half)
    value = value + .62 * (normal @ sun - .65) + .28 * np.clip(normal @ half, 0, 1) ** 18
    img = Image.fromarray(np.dstack((tint(np.clip(value, 0, 1), tones[colour]), mask * 255)).astype(np.uint8))
    img = img.crop(img.getbbox())
    img.resize((96, 90), Image.LANCZOS).save(out / f'petal-{colour}-{n}.webp', quality=88, method=6)

tones['brown'] = [(30, 14, 4), (68, 36, 12), (118, 68, 26), (168, 108, 50), (232, 186, 128)]
for colour in ('brown', 'gold'):
    for n in range(3):
        petal(n, colour)

# self-check: every sprite exists, has see-through corners and something in it
sprites = list(out.glob('*.webp'))
assert len(sprites) == 16, sprites
for f in sprites:
    im = Image.open(f).convert('RGBA')
    assert im.getpixel((0, 0))[3] < 16 and im.getextrema()[3][1] > 240, f
print(*(f'{n} {Image.open(out / f"leaf-{n}.webp").size}' for n in range(6)))
