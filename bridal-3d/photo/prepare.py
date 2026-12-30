# python prepare.py photo5.jpg   -> src/bride.webp (the photo, cut out), src/depth.png, src/gold.png
# The photo's own pixels are only enlarged and cut out. Nothing on her is repainted.
import sys, pathlib
import cv2, numpy as np
import relief
from relief import K, blur, clean_edge, ease, extend, se, sharpen, spline
out = pathlib.Path(__file__).with_name('src'); im = cv2.imread(sys.argv[1]); H, W = im.shape[:2]
poly = lambda pts, k=1: relief.poly(im.shape, pts, k)

face = [(180,206),(200,196),(232,192),(247,170),(262,176),(285,192),(312,203),(352,208),(366,250),(362,322),(330,350),(262,366),(236,362),(214,336),(180,290),(172,230)]
ring = [(196,262),(216,262),(222,284),(214,308),(198,310)]
big = sharpen(im, face, ring)

# ---- cut-out: a hand-drawn outline, refined by colour in a narrow band ----
outline = [(181,205),(181,150),(187,118),(197,92),(215,74),(240,60),(265,52),(285,48),(305,48),(330,53),(352,60),(370,76),(383,98),(394,122),(399,140),(410,137),(420,152),(432,166),(446,172),(456,205),(447,226),(441,255),(432,268),(416,284),(402,300),(397,314),(394,330),(386,345),(402,361),(418,372),(438,383),(456,391),(470,396),(500,409),(500,840),(155,840),(152,770),(146,700),(147,662),(135,600),(125,540),(120,490),(116,455),(128,421),(170,408),(205,393),(232,387),(242,391),(250,382),(259,373),(259,362),(240,358),(226,350),(219,333),(209,316),(203,304),(196,292),(188,281),(186,262),(186,242),(177,229),(181,220)]
m = poly(outline)
gc = np.where(cv2.erode(m, se(11)) > 0, cv2.GC_FGD, np.where(cv2.dilate(m, se(9)) == 0, cv2.GC_BGD, np.where(m > 0, cv2.GC_PR_FGD, cv2.GC_PR_BGD))).astype(np.uint8)
flowers = poly([(392,125),(470,125),(470,310),(398,310)]) > 0
gc[flowers] = np.where(m > 0, cv2.GC_FGD, cv2.GC_BGD)[flowers]   # white petals on a white wall: trust the outline
gc[:, -8:][m[:, -8:] > 0] = cv2.GC_FGD; gc[-8:][m[-8:] > 0] = cv2.GC_FGD
cv2.grabCut(im, gc, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
hard = np.where((gc == 1) | (gc == 3), 255, 0).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(hard); hard = np.where(lab == 1 + st[1:, 4].argmax(), 255, 0).astype(np.uint8)
a = blur(cv2.resize(hard, None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC), .73 * K) / 255
a = np.clip((a - .42) / .36, 0, 1)
# Loose hairs: dark on a pale wall, so darkness is the mask
L = blur(cv2.cvtColor(big, cv2.COLOR_BGR2GRAY), .6); wall = cv2.morphologyEx(L, cv2.MORPH_CLOSE, se(61)); wall = blur(wall, 9)
zone = blur(poly([(172,128),(185,60),(250,36),(330,36),(385,70),(408,132),(396,135),(372,82),(300,60),(210,84)], K), 5) / 255
wisps = np.clip((wall - L - 14) / 75, 0, 1) * zone
a = np.maximum(a, wisps)
# Petals are cream, the wall behind them is a cooler grey: colour cuts the scalloped edge
lab_b = blur(cv2.cvtColor(big, cv2.COLOR_BGR2LAB)[..., 2], 2.0); petal = np.clip((lab_b - 130) / 3, 0, 1)
ring = blur(poly([(399,136),(410,130),(424,142),(436,158),(452,166),(464,206),(454,230),(448,260),(438,274),(420,290),(405,304),(399,300)], K), 2) / 255
core = blur(poly([(396,142),(408,146),(418,162),(430,176),(438,184),(444,205),(436,226),(430,252),(422,264),(408,276),(396,290)], K), 5) / 255
side = cv2.resize(flowers.astype(np.float32), None, fx=K, fy=K) > .5
dark = np.clip((135 - L) / 40, 0, 1); hairside = np.clip((404 * K - np.arange(W * K)[None]) / (5 * K), 0, 1)
a = np.where(side, np.maximum.reduce([core, ring * petal, ring * dark, a * hairside]), a)
# Her profile, cheek to chin, traced from the photo as one smooth curve
prof = np.array([(189,236),(189.5,243),(187.6,252),(186.6,264),(189,277),(196,290),(204,300),(211,313),(217,326),(221.5,339),(227.5,350),(234,355.5),(242,359),(251,361.5),(259,362.5)], float) + (1.1, -.4)   # just inside the edge, clear of the wall's glow
P = np.vstack([2 * prof[0] - prof[1], prof, 2 * prof[-1] - prof[-2]]); q = np.linspace(0, 1, 16)[:, None]
curve = np.vstack([.5 * (2 * P[i] + (P[i + 1] - P[i - 1]) * q + (2 * P[i - 1] - 5 * P[i] + 4 * P[i + 1] - P[i + 2]) * q ** 2 + (3 * P[i] - P[i - 1] - 3 * P[i + 1] + P[i + 2]) * q ** 3) for i in range(1, len(P) - 2)])
trace = blur(poly([*curve, (290, 362), (290, 236)], K), .3 * K) / 255; near = blur(poly([(160,240),(215,240),(222,300),(245,345),(256,352),(256,372),(225,372),(160,300)], K), K) / 255
a = a * (1 - near) + trace * near
core_in = (a > .97).astype(np.uint8)
solid = np.where(zone > .3, cv2.erode(core_in, se(19)), cv2.erode(core_in, se(13)))
solid = (solid > 0).astype(np.float32)[..., None]
rgb = clean_edge(big, a, solid)
cv2.imwrite(str(out / 'bride.webp'), np.dstack([rgb, a * 255]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 95])

# ---- depth: anatomical heights in photo pixels, joined by thin-plate splines ----
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
head = spline(im.shape, [(186,262,42),(184,230,46),(222,215,88),(222,238,94),(219,262,106),(203,234,72),(200,275,68),(280,227,78),(258,234,80),(290,200,83),(235,188,95),(300,170,78),(345,210,44),(285,268,88),(322,280,64),(340,320,38),(236,308,104),(280,304,86),(216,306,90),(246,340,100),(226,345,88),(262,360,86),(310,355,55),(360,322,20),(378,265,6),(290,52,5),(290,90,50),(240,90,55),(205,100,35),(183,170,48),(350,75,0),(392,128,-20),(340,130,48),(217,148,93),(397,220,-14),(395,300,-6),(380,330,4)])
for x, y, sx, sy, h in [(219,272,9,9,9),(221,250,7,20,5),(248,276,9,7,3),(240,306,20,8,4),(275,228,20,12,4),(204,234,12,10,3),(246,344,16,12,3)]:
    head += h * np.exp(-((xx - x) / sx) ** 2 / 2 - ((yy - y) / sy) ** 2 / 2)
body = spline(im.shape, [(300,385,8),(345,375,4),(262,380,-4),(420,382,-22),(485,402,-32),(130,428,-28),(172,411,-22),(160,470,18),(120,500,-14),(180,560,44),(136,615,8),(158,700,22),(200,740,46),(340,500,34),(300,480,36),(260,620,72),(370,640,70),(310,600,66),(440,520,30),(440,620,44),(486,560,2),(480,430,-14),(300,740,62),(400,760,50),(300,828,52),(486,800,8),(250,425,20),(300,466,42),(300,425,30),(392,402,-6)])
arm = spline(im.shape, [(146,670,-26),(160,720,-14),(185,770,-6),(150,800,-24),(190,820,-4),(220,815,-10)])
neckline = [(256,364),(262,361),(290,360),(318,352),(345,338),(364,322),(372,345),(385,347),(500,385),(500,840),(100,840),(100,400),(240,385)]
soft = lambda pts, s: blur(poly(pts), s) / 255
z = head = ease(head, face); t = soft(neckline, 2.2); z = z * (1 - t) + body * t
t = soft([(140,655),(149,668),(166,722),(190,752),(215,775),(228,840),(140,840)], 2.5); z = z * (1 - t) + arm * t
petals = soft([(400,134),(465,134),(465,310),(398,310),(404,270),(412,220),(406,170)], 2.5); z = z * (1 - petals) + (-62 - .012 * (xx - 420) ** 2) * petals
# Jewellery stands off the surface; fine relief comes from the photo's own light and shade
g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32); hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
jew = [
 [(183,208),(183,150),(205,118),(232,108),(245,82),(250,88),(243,112),(270,126),(300,146),(335,160),(365,158),(384,146),(396,180),(388,192),(350,203),(320,200),(280,184),(245,160),(232,182),(212,192),(195,182)],
 [(376,272),(386,272),(398,300),(396,342),(362,342),(368,318)],
 [(250,380),(262,398),(300,402),(350,382),(380,350),(394,370),(396,410),(370,440),(330,466),(296,474),(262,458),(242,440)],
 [(262,450),(272,455),(284,522),(296,534),(312,520),(340,458),(352,462),(322,530),(326,575),(318,612),(292,630),(266,610),(260,560),(272,520)],
 [(240,440),(254,450),(250,600),(262,648),(290,674),(330,676),(356,650),(366,600),(370,440),(394,390),(396,420),(388,640),(376,700),(340,736),(305,744),(262,722),(238,680),(230,600)]]
jm = np.maximum.reduce([soft(p, 1.4) for p in jew])
detail = np.clip((blur(g, 1) - blur(g, 7)) / 40, -1, 1)
z += jm * (5 + 3.5 * detail)
cloth = soft([(100,400),(240,385),(500,560),(500,840),(100,840)], 6) * (1 - jm)
z += cloth * np.clip((blur(g, 4) - blur(g, 16)) / 40, -1, 1) * 5
z += petals * detail * 7
z = extend(z, hard)
print('depth', z.min(), z.max())
cv2.imwrite(str(out / 'depth.png'), np.clip(z + 110, 0, 255).astype(np.uint8))
shine = jm * np.clip((g - 95) / 110, 0, 1) * ((hsv[..., 1] > 60) | (g > 170))
cv2.imwrite(str(out / 'gold.png'), (blur(shine, .7) * 255).astype(np.uint8))
