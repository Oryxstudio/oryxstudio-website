"""Baut die Kalligrafie-Texturen für assets/ink.js.
Jedes Wort wird mit Aref Ruqaa Bold gesetzt. Ausgabe je Wort: ein Graustufenbild,
oben der Abstand zur Kante, unten der Zeitpunkt, zu dem die Feder die Stelle erreicht.
Aufruf: python3 tools/make_ink.py ArefRuqaa-Bold.ttf
"""
import sys, io, json, os
import numpy as np, uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
from skimage.graph import MCP_Geometric

WORDS = {'maha':'المها','huwiya':'هوية','mawqi':'موقع','tatbiq':'تطبيق','taswir':'تصوير',
         'mashhad':'مشهد','taswiq':'تسويق','ilan':'إعلان','tibaa':'طباعة','amal':'أعمال','dhaka':'ذكاء'}
W, PAD, SPREAD = 1100, 60, 40
font = sys.argv[1]; out = os.path.join(os.path.dirname(__file__), '..', 'assets', 'ink')
tt = TTFont(font); gs = tt.getGlyphSet(); order = tt.getGlyphOrder()
face = hb.Face(hb.Blob.from_file_path(font)); hf = hb.Font(face)
meta = {}
for key, word in WORDS.items():
    buf = hb.Buffer(); buf.add_str(word); buf.guess_segment_properties(); hb.shape(hf, buf)
    pen = SVGPathPen(gs); x = 0
    for i, p in zip(buf.glyph_infos, buf.glyph_positions):
        gs[order[i.codepoint]].draw(TransformPen(pen, (1,0,0,-1, x+p.x_offset, -p.y_offset))); x += p.x_advance
    f = ImageFont.truetype(font, 1000, layout_engine=ImageFont.Layout.RAQM)
    l,t,r,b = f.getbbox(word, direction='rtl', language='ar')
    size = 1000*(W-2*PAD)*2/(r-l)
    f = ImageFont.truetype(font, int(size), layout_engine=ImageFont.Layout.RAQM)
    l,t,r,b = f.getbbox(word, direction='rtl', language='ar')
    H = (b-t)//2 + 2*PAD; H += H % 2
    im = Image.new('L', (W*2, H*2)); ImageDraw.Draw(im).text((PAD*2-l, PAD*2-t), word, font=f, fill=255, direction='rtl', language='ar')
    m2 = np.array(im) > 127
    sdf = (ndi.distance_transform_edt(m2) - ndi.distance_transform_edt(~m2))/2
    sdf = sdf.reshape(H,2,W,2).mean((1,3)); m = sdf > 0
    lab, n = ndi.label(m, np.ones((3,3)))
    comps = []
    for c in range(1, n+1):
        ys, xs = np.nonzero(lab == c)
        if len(ys) < 30: continue
        s = np.argmax(xs - .9*ys)
        # innen günstiger als am Rand: die Welle läuft quer zum Strich
        cost = np.where(lab == c, 1/(0.35+np.clip(sdf,0,20)/20), -1)
        d,_ = MCP_Geometric(cost).find_costs([(ys[s], xs[s])])
        d = np.where(np.isfinite(d), d, 0)*(lab==c); comps.append(dict(c=c, d=d, L=d.max(), x0=xs.min(), x1=xs.max(), cx=xs.mean(), a=len(ys)))
    big = max(c['a'] for c in comps)
    bodies = sorted([c for c in comps if c['a'] > .16*big], key=lambda c:-c['x1']); dots = [c for c in comps if c['a'] <= .16*big]
    seq = []
    for k,bd in enumerate(bodies):
        seq.append(bd)
        near = [q for q in dots if min(bodies, key=lambda o: 0 if o['x0']-8<=q['cx']<=o['x1']+8 else min(abs(q['cx']-o['x0']),abs(q['cx']-o['x1']))) is bd]
        seq += sorted(near, key=lambda q:-q['cx'])
    T = np.zeros((H,W)); tot = sum(c['L']**.8 + 12 for c in seq); t0 = 0
    for c in seq:
        dur = c['L']**.8/tot; T += (lab==c['c'])*(t0 + dur*c['d']/max(c['L'],1)); t0 += dur + 12/tot
    valid = T > 0
    idx = ndi.distance_transform_edt(~valid, return_distances=False, return_indices=True)
    T = ndi.gaussian_filter(T[tuple(idx)], 1.2)
    a = np.clip(sdf/SPREAD*.5+.5, 0, 1)
    img = np.concatenate([a, T/T.max()*.98+.01])
    Image.fromarray((img*255).round().astype('uint8')).convert('RGB').save(f'{out}/{key}.webp', quality=88, method=6)
    # Vektorfassung für Browser ohne WebGL
    from fontTools.pens.boundsPen import BoundsPen
    import re
    p = pen.getCommands(); em = tt['head'].unitsPerEm; k = em/int(size)
    vb = f"{(l-PAD*2)*k:.0f} {(t-PAD*2)*k - f.getmetrics()[0]*k:.0f} {W*2*k:.0f} {H*2*k:.0f}"
    open(f'{out}/{key}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"><path fill="#CFAC7F" d="{p}"/></svg>')
    meta[key] = [W, H]; print(key, W, H, len(seq), os.path.getsize(f'{out}/{key}.webp'))
print(json.dumps(meta))
