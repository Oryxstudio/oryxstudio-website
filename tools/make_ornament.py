"""Baut die Ornament-Texturen für assets/ink.js und assets/cloth.js.
Jedes Ornament ist ein Flechtwerk aus geschlossenen Linien (Sternvielecke und Bögen),
die abwechselnd über- und untereinander laufen. Ausgabe ist ein Graustufenbild:
oben der Abstand zur Kante, unten der Zeitpunkt, zu dem die Linie die Stelle erreicht.
Aufruf: python3 tools/make_ornament.py
"""
import os, sys
from math import gcd
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

W, SS, SPREAD = 1100, 2, 40
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'ornament')
P2 = 2*np.pi

def zack(n, r0, r1, form='l', w=16, rot=0):
    """geschlossene Linie mit n Spitzen zwischen r0 und r1.
    l: gerade Kanten, p: Blütenblatt (außen rund), s: Lanzette (innen rund)"""
    q = 1 if form == 'l' else 14; x = np.arange(n*2*q)/(2*q); f = np.abs((x % 1)*2-1)
    f = f if form == 'l' else np.cos(f*np.pi/2-np.pi/2)**1.0 if form == 'p' else 1-np.cos(f*np.pi/2)
    r = r0+(r1-r0)*f; t = -np.pi/2+P2*(x+rot)/n; return [(np.stack([r*np.cos(t), r*np.sin(t)], 1), n, w)]
def paar(n, r0, r1, form='l', w=16, rot=0): return zack(n, r0, r1, form, w, rot)+zack(n, r0, r1, form, w, rot+.5)
def ring(r, n=8, w=16):
    t = np.arange(n*20)*P2/(n*20)-np.pi/2; return [(np.stack([r*np.cos(t), r*np.sin(t)], 1), n, w)]

O = {
 'maha':   paar(12,.64,1,'p',17)+paar(12,.36,.74,'l',15)+paar(6,.10,.45,'p',13),
 'amal':   paar(10,.60,1,'l',18)+paar(10,.30,.70,'p',16)+paar(5,.10,.38,'l',14),
 'taswir': paar(8,.46,1,'p',19)+ring(.80,8,16)+paar(8,.20,.56,'l',15),
 'huwiya': paar(4,.707,1,'l',26)+paar(8,.38,.78,'l',19)+paar(4,.16,.46,'p',17),
 'mawqi':  paar(8,.62,1,'l',21)+paar(8,.30,.72,'l',18)+paar(4,.12,.40,'l',16),
 'tatbiq': paar(6,.52,1,'p',22)+paar(6,.24,.66,'l',19)+ring(.40,6,15),
 'dhaka':  paar(12,.70,1,'l',16)+paar(12,.46,.78,'l',15)+paar(12,.24,.54,'l',12),
 'mashhad':paar(9,.56,1,'s',17)+paar(9,.32,.72,'p',16)+ring(.44,9,14),
 'taswiq': paar(5,.50,1,'l',22)+paar(10,.46,.80,'p',16)+paar(5,.18,.56,'l',17),
 'ilan':   paar(12,.58,1,'s',16)+paar(12,.38,.76,'l',15)+paar(6,.12,.50,'p',14),
 'tibaa':  paar(8,.66,1,'p',20)+paar(8,.42,.76,'p',18)+paar(8,.16,.52,'p',15),
}

def build(key):
    N = W*SS; R = (W/2-46)*SS; curves = [(p*R+N/2, m, w*SS) for p, m, w in O[key]]
    segs = []; kin = []
    size = [np.abs(p-N/2).max() for p, _, _ in curves]; order = sorted(set(np.round(size, 0)), reverse=False)
    for (p, m, w), s in zip(curves, size):
        q = np.roll(p, -1, 0); ln = np.hypot(*(q-p).T); L = ln.sum(); s0 = np.r_[0, np.cumsum(ln)[:-1]]
        lay = order.index(round(s, 0))/max(1, len(order)); part = L/m
        n0, cnt = len(segs), len(p); kin += [(n0, cnt)]*cnt
        for a, b, l, u in zip(p, q, ln, s0): segs.append((a, b, w, (u % part)/part, l/part, lay, len(segs)))
    A = np.array([s[0] for s in segs]); B = np.array([s[1] for s in segs]); D = B-A
    mask = np.zeros((N, N), bool); tim = np.zeros((N, N), np.float32); best = np.full((N, N), 1e9, np.float32)
    span = 1/max(1, len(order))
    def patch(c0, c1, pad):
        x0, y0 = np.maximum(0, np.floor(np.minimum(c0, c1)-pad)).astype(int); x1, y1 = np.minimum(N, np.ceil(np.maximum(c0, c1)+pad)).astype(int)
        y, x = np.mgrid[y0:y1, x0:x1]; return (slice(y0, y1), slice(x0, x1)), x, y
    def dist(i, x, y, ext=0):
        a, d = A[i], D[i]; l2 = d@d; t = ((x-a[0])*d[0]+(y-a[1])*d[1])/l2; tc = np.clip(t, -ext, 1+ext)
        return np.hypot(x-a[0]-tc*d[0], y-a[1]-tc*d[1]), np.clip(t, 0, 1)
    def band(i, x, y):
        """Abstand zu einem Stück samt seinen Nachbarn auf derselben Linie"""
        n0, cnt = kin[i]; k = 7 if cnt > 40 else 1; bd, bt = dist(i, x, y); bw = when(i, bt)
        for o in range(-k, k+1):
            j = n0+(i-n0+o) % cnt
            if j == i: continue
            d, t = dist(j, x, y); m = d < bd; bd = np.where(m, d, bd); bw = np.where(m, when(j, t), bw)
        return bd, bw
    def when(i, t):
        s = segs[i]; return s[5]*.8+span*1.0*np.clip(s[3]+s[4]*t, 0, 1)*.98
    for i, s in enumerate(segs):
        sl, x, y = patch(s[0], s[1], s[2]/2+26*SS); d, t = dist(i, x, y); mask[sl] |= d < s[2]/2
        n = d < best[sl]; best[sl] = np.where(n, d, best[sl]); tim[sl] = np.where(n, when(i, t), tim[sl])
    # Kreuzungen: Schachbrett der Flächen entscheidet, wer oben liegt
    def parity(p):
        y = (A[:,1] > p[1]) != (B[:,1] > p[1]); dy = np.where(D[:,1] == 0, 1e-9, D[:,1]); return int((y & (A[:,0]+(p[1]-A[:,1])/dy*D[:,0] > p[0])).sum()) & 1
    nX = 0
    for i in range(len(segs)):
        d = D[i]; den = d[0]*D[:,1]-d[1]*D[:,0]; den = np.where(abs(den) < 1e-6, np.nan, den); r = A-A[i]
        t = (r[:,0]*D[:,1]-r[:,1]*D[:,0])/den; u = (r[:,0]*d[1]-r[:,1]*d[0])/den
        for j in np.nonzero((t >= 0) & (t < 1) & (u >= 0) & (u < 1) & (np.arange(len(segs)) > i))[0]:
            if min(np.hypot(*(A[i]-B[j])), np.hypot(*(B[i]-A[j]))) < 1e-3: continue
            c = A[i]+d*t[j]; e1 = d/np.hypot(*d); e2 = D[j]/np.hypot(*D[j])
            if e1[0]*e2[1]-e1[1]*e2[0] < 0: e2 = -e2
            m = e1+e2; m = m/np.hypot(*m); o, un = (i, j) if parity(c+m*5*SS) else (j, i)
            sin = abs(e1[0]*e2[1]-e1[1]*e2[0]); w = max(segs[i][2], segs[j][2]); gap = 6.5*SS; rad = min((w/2+gap)*1.25/max(sin, .35)+w*.3, 46*SS)
            sl, x, y = patch(c, c, rad+2); do, to = band(o, x, y); du, _ = band(un, x, y); near = np.hypot(x-c[0], y-c[1]) < rad
            # Nachbarstücke derselben Kurve gehören zum oberen Band
            top = do < segs[o][2]/2
            cut = near & (do < segs[o][2]/2+gap) & ~top & (du < segs[un][2]/2+1.5*SS); mask[sl] &= ~cut
            mask[sl] |= top & near; tim[sl] = np.where(top & near, to, tim[sl]); nX += 1
    sdf = (ndi.distance_transform_edt(mask)-ndi.distance_transform_edt(~mask))/SS
    sdf = sdf.reshape(W, SS, W, SS).mean((1, 3)); T = tim.reshape(W, SS, W, SS).mean((1, 3)); T = T/T[sdf > 0].max()
    a = np.clip(sdf/SPREAD*.5+.5, 0, 1); img = np.concatenate([a, np.clip(T, 0, 1)*.97+.015])
    os.makedirs(OUT, exist_ok=True); f = f'{OUT}/{key}'
    Image.fromarray((img*255).round().astype('uint8')).convert('RGB').save(f+'.webp', quality=84, method=6)
    # Fassung für Browser ohne WebGL
    g = Image.fromarray((np.clip(sdf+.5, 0, 1)*255).astype('uint8')).resize((700, 700), Image.LANCZOS)
    rgba = Image.new('RGBA', g.size, (207, 172, 127, 0)); rgba.putalpha(g); rgba.save(f+'-flat.webp', quality=80, method=6)
    return key, nX, os.path.getsize(f+'.webp')//1024, os.path.getsize(f+'-flat.webp')//1024

if __name__ == '__main__':
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(build, sys.argv[1:] or O): print(*r)
