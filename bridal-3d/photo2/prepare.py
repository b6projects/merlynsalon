# python prepare.py photo6.jpg   -> src/bride.webp (the photo, cut out), src/depth.png, src/gold.png
# The photo's own pixels are only enlarged and cut out. Nothing on her is repainted.
import sys, pathlib
import cv2, numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).parents[1] / 'photo'))
import relief
from relief import K, blur, clean_edge, ease, extend, se, sharpen, spline
out = pathlib.Path(__file__).with_name('src'); im = cv2.imread(sys.argv[1]); H, W = im.shape[:2]
poly = lambda pts, k=1: relief.poly(im.shape, pts, k)
soft = lambda pts, s: blur(poly(pts), s) / 255

face = [(160,85),(190,70),(215,52),(245,55),(278,50),(286,62),(286,105),(274,130),(264,155),(235,169),(200,166),(175,146),(158,110)]
nath = [(232,97),(244,97),(252,112),(248,126),(237,121)]
big = sharpen(im, face, nath, .5)

# ---- cut-out: traced by hand, then each point slides to the strongest edge within 3 px ----
# Pale skin on a pale wall defeats colour-based cut-outs, so the line has to come from the eye.
outline = [(124,-6),(119,8),(117,20),(119,36),(126,50),(126,62),(124,71),(130,83),(133,96),(139,109),(142,122),(140,133),(136,147),(131,165),(127,182),(122,199),(114,215),(109,224),(106,233),(100,243),(92,251),(86,260),(85,270),(86,281),(76,297),(67,313),(61,332),(58,350),(63,364),(73,372),(84,384),(100,391),(118,391),(138,386),(152,378),(160,374),(164,386),(167,398),(166,414),(163,434),(160,456),(155,478),(144,491),(139,506),(122,518),(105,535),(90,553),(72,575),(55,596),(40,620),(28,648),
 (515,648),(515,584),(502,570),(492,557),(482,548),(494,540),(501,525),(500,505),(492,483),(478,469),(458,459),(455,452),(463,430),(472,405),(480,380),(480,356),(474,334),(468,322),(462,306),(455,285),(448,262),(440,240),(432,225),(420,205),(405,185),(390,171),(375,161),(358,156),(340,157),(322,160),(300,157),(282,155),(271,152),(267,147),(273,143),(275,135),(271,131),(276,121),(281,110),(284,100),(283,89),(280,79),(279,70),(283,62),(280,56),(278,44),(281,24),(276,8),(268,-6)]
def smooth_line(pts, n=14):
    p = np.array(pts, float); a, b, c, d = np.roll(p, 1, 0), p, np.roll(p, -1, 0), np.roll(p, -2, 0); q = np.arange(n)[None, :, None] / n
    a, b, c, d = (v[:, None] for v in (a, b, c, d))
    return (.5 * (2 * b + (c - a) * q + (2 * a - 5 * b + 4 * c - d) * q ** 2 + (3 * b - a - 3 * c + d) * q ** 3)).reshape(-1, 2)
line = smooth_line(outline); t = np.roll(line, -3, 0) - np.roll(line, 3, 0); nrm = np.c_[t[:, 1], -t[:, 0]] / np.maximum(np.linalg.norm(t, axis=1), 1e-6)[:, None]
lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32); grad = sum(np.hypot(cv2.Sobel(blur(lab[..., i], .8), 5, 1, 0), cv2.Sobel(blur(lab[..., i], .8), 5, 0, 1)) for i in range(3))
reach = np.linspace(-3, 3, 25); sample = np.stack([cv2.remap(grad, *(line + nrm * r).astype(np.float32).T[:, :, None], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)[:, 0] for r in reach], 1)
weight = (sample * np.exp(-(reach / 2.2) ** 2)) ** 3 + 1e-3; off = (weight * reach).sum(1) / weight.sum(1)
g9 = np.exp(-(np.arange(-12, 13) / 5) ** 2); off = np.convolve(np.pad(off, 12, mode='wrap'), g9 / g9.sum(), 'valid')
line += nrm * off[:, None]
a = blur(poly(line, K), .35 * K) / 255
gaps = [[(164,167),(170,163.5),(180,164.5),(181,172),(178,177.5),(170,177.5),(165,173)], [(178,186),(181,187),(179,197),(176,197)], [(157.5,208),(163,206.5),(160,212),(157,213)]]   # wall seen through the earring and by the wrist
inner = np.maximum.reduce([poly(p, K) for p in gaps]); a *= 1 - blur(inner, .3 * K) / 255
inside_edge = np.clip((a - .5) / .5, 0, 1)                    # half a pixel in, clear of the wall's glow
# Loose hairs: dark on a pale wall, so darkness is the mask
L = blur(cv2.cvtColor(big, cv2.COLOR_BGR2GRAY), .6); wall = blur(cv2.morphologyEx(L, cv2.MORPH_CLOSE, se(61)), 9)
hairs = lambda p: blur(poly(p, K), 5) / 255
zone = np.maximum(hairs([(108,-4),(130,-4),(128,50),(134,85),(142,118),(134,118),(118,85),(108,50)]), hairs([(268,-4),(290,-4),(292,30),(283,30)]))
lash = hairs([(278,50),(292,54),(290,74),(280,76)])
a = np.maximum(inside_edge, np.clip((wall - L - 45) / 70, 0, 1) * np.maximum(zone, lash))
core_in = (a > .97).astype(np.uint8); solid = (np.where(zone > .3, cv2.erode(core_in, se(19)), cv2.erode(core_in, se(11))) > 0).astype(np.float32)[..., None]
rgb = clean_edge(big, a, solid)
cv2.imwrite(str(out / 'bride.webp'), np.dstack([rgb, a * 255]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 95])
hard = np.where(cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA) > .5, 255, 0).astype(np.uint8)

# ---- depth: heights in photo pixels, one spline per part ----
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
head = spline(im.shape, [(235,55,94),(243,25,88),(250,78,100),(256,104,114),(240,112,104),(243,133,102),(219,131,90),(264,123,84),(267,71,78),(212,78,82),(205,62,84),(268,54,72),(274,100,66),(284,98,42),(279,50,48),(281,18,34),(240,158,98),(235,167,86),(200,160,60),(175,142,34),(205,108,85),(180,105,58),(165,85,38),(148,105,6),(122,20,-14),(126,65,-12),(160,20,34),(200,10,62),(150,60,20),(240,-5,80),(276,0,42),(160,130,16),(168,165,18)])
for x, y, sx, sy, h in [(256,104,9,9,9),(251,84,7,16,5),(243,132,20,9,4),(212,77,18,11,4),(268,71,10,10,3),(240,157,16,10,3)]: head += h * np.exp(-((xx - x) / sx) ** 2 / 2 - ((yy - y) / sy) ** 2 / 2)
body = spline(im.shape, [(225,180,20),(190,180,8),(255,165,12),(225,215,42),(180,205,8),(275,168,-6),(278,220,32),(320,165,-16),(380,165,-26),(432,220,-26),(400,225,8),(462,300,-20),(425,300,22),(300,260,48),(240,260,50),(200,310,56),(330,330,66),(270,350,66),(390,320,34),(290,440,46),(380,420,30),(225,440,28),(190,440,6),(300,500,56),(390,470,32),(200,560,80),(300,580,100),(240,630,112),(120,560,50),(60,610,38),(150,500,18),(470,500,28),(500,520,8),(460,590,78),(400,600,100),(505,630,70),(165,300,18),(165,390,2)])
raised = spline(im.shape, [(100,360,84),(110,300,78),(130,240,50),(145,185,14),(148,140,-2),(140,130,-8),(62,345,58),(157,330,62),(157,250,34),(100,250,34),(80,300,56),(120,388,62),(158,205,16)])
resting = spline(im.shape, [(445,350,30),(470,370,12),(478,370,2),(440,420,52),(425,470,78),(400,530,110),(355,570,122),(370,600,128),(345,620,118),(405,560,108),(412,345,22),(455,440,44),(400,470,72),(330,590,112)])
def over(z, part, pts, s=2.0): t = soft(pts, s); return z * (1 - t) + part * t
z = body
head = ease(head, face)
z = over(z, head, [(100,-20),(300,-20),(300,120),(274,146),(262,158),(236,169),(205,167),(184,156),(184,180),(158,180),(146,135),(130,120),(100,80)])
z = over(z, raised, [(141,124),(147,128),(158,165),(157,205),(162,232),(160,262),(159,368),(152,380),(118,396),(84,390),(50,360),(55,320),(80,280),(95,240),(118,190),(130,140)], 1.8)
z = over(z, resting, [(409,340),(468,326),(484,350),(482,384),(466,425),(455,456),(447,486),(432,520),(408,565),(388,604),(366,618),(345,634),(332,612),(320,592),(326,565),(350,535),(383,506),(400,456),(414,400)], 1.8)
# Jewellery stands off the surface; fine relief comes from the photo's own light and shade
g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32); hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
jew = [[(130,40),(160,52),(190,33),(212,4),(222,-6),(268,-6),(282,20),(280,46),(262,45),(243,53),(225,43),(203,56),(185,71),(165,83),(145,81),(130,70)],
 [(143,120),(155,120),(172,145),(182,166),(160,166),(154,145)], nath,
 [(175,186),(200,198),(240,188),(268,151),(286,165),(291,192),(276,215),(240,236),(205,240),(180,226)],
 [(245,272),(268,262),(298,282),(292,318),(275,327),(255,310)], [(204,240),(222,238),(264,268),(250,280)], [(271,200),(282,200),(280,268),(270,268)],
 [(282,165),(300,185),(345,283),(354,310),(353,350),(336,376),(310,391),(275,381),(245,352),(233,300),(198,240),(212,236),(250,300),(262,338),(290,350),(318,341),(331,320),(330,287),(288,190)],
 [(194,428),(262,494),(330,480),(404,443),(402,470),(360,500),(300,517),(262,511),(198,446)],
 [(97,246),(112,217),(130,217),(158,231),(164,263),(150,239),(125,233),(104,248)], [(396,455),(410,454),(446,485),(440,499),(422,486)], [(379,500),(388,497),(410,524),(428,529),(420,537),(395,526)], [(356,585),(372,575),(389,590),(381,611),(359,603)]]
jm = np.maximum.reduce([soft(p, 1.3) for p in jew]); detail = np.clip((blur(g, 1) - blur(g, 7)) / 40, -1, 1)
z = z + jm * (4.5 + 3.5 * detail)
cloth = np.clip((hsv[..., 1].astype(np.float32) - 90) / 60, 0, 1) * ((hsv[..., 0] > 95) & (hsv[..., 0] < 140)); cloth = blur(cloth, 5) * (1 - jm)   # blue and violet silk
z += cloth * np.clip((blur(g, 4) - blur(g, 16)) / 40, -1, 1) * 6
z = blur(extend(z, hard), 1.1)
print('depth', z.min(), z.max())
cv2.imwrite(str(out / 'depth.png'), np.clip(z + 110, 0, 255).astype(np.uint8))
shine = jm * np.clip((g - 95) / 110, 0, 1) * ((hsv[..., 1] > 60) | (g > 170))
cv2.imwrite(str(out / 'gold.png'), (blur(shine, .7) * 255).astype(np.uint8))
