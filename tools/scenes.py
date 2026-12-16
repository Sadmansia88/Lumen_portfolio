"""Procedural 'film still' placeholders. Real photos replace these later.
Usage: python3 scenes.py OUTDIR"""
import sys, math, random, os
import numpy as np, cairocffi as cairo, cv2

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)

def hexc(h, a=1.0):
    h = h.lstrip('#'); return (int(h[0:2],16)/255, int(h[2:4],16)/255, int(h[4:6],16)/255, a)

def surface(w, h):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h); return s, cairo.Context(s)

def vgrad(c, w, h, stops):
    g = cairo.LinearGradient(0, 0, 0, h)
    for p, col in stops: g.add_color_stop_rgba(p, *hexc(col))
    c.set_source(g); c.rectangle(0, 0, w, h); c.fill()

def glow(c, x, y, r, col, a=1.0):
    g = cairo.RadialGradient(x, y, 0, x, y, r)
    g.add_color_stop_rgba(0, *hexc(col, a)); g.add_color_stop_rgba(0.35, *hexc(col, a*0.45)); g.add_color_stop_rgba(1, *hexc(col, 0))
    c.set_source(g); c.arc(x, y, r, 0, 2*math.pi); c.fill()

def ridge(c, w, h, base, amp, col, rnd, rough=6):
    c.move_to(0, h); pts = []
    n = 60
    ph = [rnd.random()*6 for _ in range(rough)]
    for i in range(n+1):
        x = w*i/n
        y = base - sum(amp/(k+1)*math.sin(x/w*math.pi*(k+1.3)*1.7+ph[k]) for k in range(rough))
        pts.append((x, y))
    for x, y in pts: c.line_to(x, y)
    c.line_to(w, h); c.close_path(); c.set_source_rgba(*hexc(col)); c.fill()

def bust(c, x, y, s, col='#050505', rim=None, turn=0.0):
    """head & shoulders silhouette; (x,y)=chin point; s=head height"""
    def head():
        c.new_path(); c.save(); c.translate(x + turn*s*0.15, y - s*0.55); c.scale(s*0.33, s*0.47); c.arc(0, 0, 1, 0, 2*math.pi); c.restore()
    def body():
        c.new_path()
        c.move_to(x-s*0.15, y-s*0.2); c.curve_to(x-s*0.17, y+s*0.1, x-s*0.2, y+s*0.3, x-s*0.45, y+s*0.42)
        c.curve_to(x-s*1.0, y+s*0.55, x-s*1.4, y+s*0.75, x-s*1.6, y+s*1.4); c.line_to(x-s*1.75, y+s*3)
        c.line_to(x+s*1.75, y+s*3); c.line_to(x+s*1.6, y+s*1.4)
        c.curve_to(x+s*1.4, y+s*0.75, x+s*1.0, y+s*0.55, x+s*0.45, y+s*0.42)
        c.curve_to(x+s*0.2, y+s*0.3, x+s*0.17, y+s*0.1, x+s*0.15, y-s*0.2); c.close_path()
    if rim:
        c.save(); c.translate(rim[1]*s*0.04, -s*0.02); c.set_source_rgba(*hexc(rim[0], 0.95))
        head(); c.fill(); body(); c.fill(); c.restore()
    c.set_source_rgba(*hexc(col)); head(); c.fill(); body(); c.fill()

def figure(c, x, y, hgt, col='#050505', stance=0.0, coat=False, rnd=None):
    """standing figure, feet at (x,y), height hgt"""
    s = hgt/8.0
    c.set_source_rgba(*hexc(col))
    c.save(); c.translate(x+stance*s*0.3, y-hgt+s*0.55); c.scale(s*0.42, s*0.55); c.arc(0,0,1,0,2*math.pi); c.restore(); c.fill()
    c.move_to(x-s*0.15, y-hgt+s*1.0); c.line_to(x-s*0.95, y-hgt+s*1.45)
    w2 = s*(1.6 if coat else 0.75)
    c.curve_to(x-s*1.05, y-hgt+s*3, x-w2, y-hgt+s*4.6, x-w2*0.9, y-s*(2.2 if coat else 0.0))
    c.line_to(x-s*0.35, y); c.line_to(x-s*0.1, y); c.line_to(x, y-s*3.6); c.line_to(x+s*0.1, y)
    c.line_to(x+s*0.35+stance*s, y); c.line_to(x+w2*0.9, y-s*(2.2 if coat else 0.0))
    c.curve_to(x+w2, y-hgt+s*4.6, x+s*1.05, y-hgt+s*3, x+s*0.95, y-hgt+s*1.45)
    c.line_to(x+s*0.15, y-hgt+s*1.0); c.close_path(); c.fill()

def skyline(c, w, h, base, rnd, col='#07080b', win='#e9b86a', dens=0.12, tall=0.55):
    x = -20
    while x < w:
        bw = rnd.randint(int(w*0.04), int(w*0.11)); bh = rnd.uniform(0.15, tall)*h
        c.set_source_rgba(*hexc(col)); c.rectangle(x, base-bh, bw, bh+h); c.fill()
        for wy in range(int(base-bh+12), int(base-8), 14):
            for wx in range(int(x+6), int(x+bw-8), 11):
                if rnd.random() < dens:
                    c.set_source_rgba(*hexc(win, rnd.uniform(0.35, 0.95))); c.rectangle(wx, wy, 5, 7); c.fill()
        x += bw + rnd.randint(0, 6)

def beams(c, x, y, w, h, n, col, rnd, spread=1.0, a=0.18):
    for i in range(n):
        ang = math.pi/2 + rnd.uniform(-0.6, 0.6)*spread
        L = h*1.4; wd = rnd.uniform(0.05, 0.12)
        g = cairo.LinearGradient(x, y, x+math.cos(ang)*L, y+math.sin(ang)*L)
        g.add_color_stop_rgba(0, *hexc(col, a*2)); g.add_color_stop_rgba(1, *hexc(col, 0))
        c.set_source(g); c.move_to(x, y)
        c.line_to(x+math.cos(ang-wd)*L, y+math.sin(ang-wd)*L); c.line_to(x+math.cos(ang+wd)*L, y+math.sin(ang+wd)*L)
        c.close_path(); c.fill()

def bokeh(c, w, h, n, cols, rnd, ymin=0.0, ymax=1.0, rmin=8, rmax=60, a=(0.15, 0.55)):
    for _ in range(n):
        x = rnd.uniform(0, w); y = rnd.uniform(ymin*h, ymax*h); r = rnd.uniform(rmin, rmax)
        col = rnd.choice(cols); al = rnd.uniform(*a)
        g = cairo.RadialGradient(x, y, 0, x, y, r)
        g.add_color_stop_rgba(0, *hexc(col, al*0.7)); g.add_color_stop_rgba(0.85, *hexc(col, al)); g.add_color_stop_rgba(1, *hexc(col, 0))
        c.set_source(g); c.arc(x, y, r, 0, 2*math.pi); c.fill()

def to_np(s):
    w, h = s.get_width(), s.get_height()
    a = np.ndarray((h, w, 4), np.uint8, buffer=s.get_data()).copy()
    return a[:, :, :3]  # BGR order in ARGB32 little endian

def finish(img, rnd, grade=('#0e2a2e', '#f1c48a'), bloom=0.55, grain=9, vig=0.55, haze=0):
    h, w = img.shape[:2]
    # bloom from highlights at quarter size
    small = cv2.resize(img, (w//4, h//4), interpolation=cv2.INTER_AREA)
    _, br = cv2.threshold(small, 150, 255, cv2.THRESH_TOZERO)
    br = cv2.GaussianBlur(br, (0, 0), w/90)
    br = cv2.resize(br, (w, h), interpolation=cv2.INTER_LINEAR)
    img = cv2.addWeighted(img, 1.0, br, bloom, 0)
    if haze:
        img = cv2.addWeighted(img, 1.0, np.full_like(img, 28), haze, 0)
    # split tone via LUT per channel
    sh = hexc(grade[0]); hi = hexc(grade[1])
    x = np.arange(256)/255.0
    luts = []
    for ch in (2, 1, 0):  # B, G, R from rgb tuple
        t = x + (sh[ch]-0.08)*0.35*(1-x)**2 + (hi[ch]-0.8)*0.25*x**2
        t = np.clip(t, 0, 1)
        t = t*t*(3-2*t)*0.35 + t*0.65  # gentle S curve
        luts.append(np.clip(t*255, 0, 255).astype(np.uint8))
    img = cv2.merge([cv2.LUT(img[:, :, i], luts[i]) for i in range(3)])
    # vignette
    yy, xx = np.mgrid[0:h//8, 0:w//8]
    d = ((xx/(w/8)-0.5)**2*1.2 + (yy/(h/8)-0.5)**2*1.6)
    v = np.clip(1 - d*vig*1.9, 0.15, 1)
    v = cv2.resize((v*255).astype(np.uint8), (w, h), interpolation=cv2.INTER_LINEAR)
    img = cv2.multiply(img, cv2.merge([v, v, v]), scale=1/255)
    # grain
    n = np.random.default_rng(rnd.randint(0, 9999)).normal(0, grain, (h//2, w//2)).astype(np.float32)
    n = cv2.resize(n, (w, h), interpolation=cv2.INTER_LINEAR)
    img = cv2.add(img.astype(np.int16), cv2.merge([n, n, n]).astype(np.int16))
    return np.clip(img, 0, 255).astype(np.uint8)

SIZES = {'land': (1800, 1200), 'port': (1200, 1600), 'wide': (2100, 900), 'sq': (1400, 1400), 'tall': (1200, 1800)}

# ---------------- scenes ----------------
def sc_portrait(w, h, rnd, v):
    s, c = surface(w, h)
    bgs = [('#1a1210', '#3a2418'), ('#0d1416', '#20323a'), ('#160d10', '#3b1a22'), ('#12100c', '#4a3a26')]
    a, b = bgs[v % 4]
    vgrad(c, w, h, [(0, a), (1, b)])
    lx = w*(0.85 if v % 2 else 0.15)
    glow(c, lx, h*0.3, w*0.9, '#e7b37a' if v % 2 == 0 else '#c98a6a', 0.55)
    bust(c, w*rnd.uniform(0.42, 0.58), h*0.58, h*0.32, '#0a0807', rim=('#ffd9a8', 1 if v % 2 else -1), turn=rnd.uniform(-1, 1))
    return finish(to_np(s), rnd, ('#1c1010', '#f3c79a'), bloom=0.45)

def sc_street(w, h, rnd, v):
    s, c = surface(w, h)
    vgrad(c, w, h, [(0, '#0b0f17'), (0.55, '#1b2433'), (1, '#05070a')])
    base = h*0.66
    skyline(c, w, h, base, rnd, '#080a10', rnd.choice(['#ffb36b', '#7fd1ff', '#ff6b6b']), dens=0.18, tall=0.6)
    for _ in range(4):
        glow(c, rnd.uniform(0, w), base-rnd.uniform(0, h*0.25), rnd.uniform(60, 180), rnd.choice(['#ff4d6d', '#3ad1ff', '#ffb347']), 0.6)
    # wet street reflection band
    c.set_source_rgba(*hexc('#06080c')); c.rectangle(0, base, w, h); c.fill()
    img = to_np(s)
    top = img[int(base-h*0.34):int(base)]
    ref = cv2.GaussianBlur(cv2.flip(top, 0), (1, 31), 0)
    hh = min(ref.shape[0], h-int(base))
    img[int(base):int(base)+hh] = cv2.addWeighted(img[int(base):int(base)+hh], 0.4, ref[:hh], 0.55, 0)
    s2, c2 = surface(w, h); c2.set_source_surface(cairo.ImageSurface.create_for_data(bytearray(np.dstack([img, np.full(img.shape[:2], 255, np.uint8)]).tobytes()), cairo.FORMAT_ARGB32, w, h)); c2.paint()
    figure(c2, w*rnd.uniform(0.3, 0.7), h*0.86, h*0.42, '#030304', stance=rnd.uniform(-1, 1), coat=True)
    if v % 2:  # umbrella
        x = w*0.5
    for _ in range(int(w*0.25)):
        x = rnd.uniform(0, w); y = rnd.uniform(0, h)
        c2.set_source_rgba(0.8, 0.85, 0.95, rnd.uniform(0.05, 0.18)); c2.set_line_width(1); c2.move_to(x, y); c2.line_to(x-4, y+rnd.uniform(18, 40)); c2.stroke()
    return finish(to_np(s2), rnd, ('#0a2230', '#f4b27a'), bloom=0.8)

def sc_wedding(w, h, rnd, v):
    s, c = surface(w, h)
    vgrad(c, w, h, [(0, '#2b1d14'), (0.6, '#5a3c26'), (1, '#1a120c')])
    glow(c, w*0.5, h*0.45, w*0.7, '#ffd9a0', 0.55)
    bokeh(c, w, h, 90, ['#ffd08a', '#ffe7c2', '#f0a868'], rnd, 0, 0.7, 10, 70)
    figure(c, w*0.45, h*0.98, h*0.62, '#140c08', coat=True)
    figure(c, w*0.56, h*0.98, h*0.58, '#120a07', stance=-0.5)
    return finish(to_np(s), rnd, ('#201410', '#ffd6a0'), bloom=0.9, grain=7)

def sc_event(w, h, rnd, v):
    s, c = surface(w, h)
    vgrad(c, w, h, [(0, '#05040a'), (1, '#120a1a')])
    cols = [['#ff3d7f', '#7a5cff'], ['#ffb02e', '#ff5a36'], ['#28d7ff', '#6b5bff']][v % 3]
    for i in range(5):
        beams(c, w*(0.1+0.2*i), -10, w, h, 2, cols[i % 2], rnd, 0.6, 0.12)
    for i in range(5): glow(c, w*(0.1+0.2*i), 0, 120, cols[i % 2], 0.9)
    c.set_source_rgba(*hexc('#020203'))
    for i in range(int(w/38)):
        x = i*38 + rnd.uniform(-10, 10); y = h*rnd.uniform(0.82, 0.88)
        c.arc(x, y, rnd.uniform(14, 20), 0, 2*math.pi); c.fill()
        c.rectangle(x-28, y+10, 56, h); c.fill()
        if rnd.random() < 0.12:
            c.set_line_width(9); c.move_to(x+10, y); c.line_to(x+rnd.uniform(20, 50), y-rnd.uniform(90, 150)); c.stroke()
    return finish(to_np(s), rnd, ('#140a22', '#ffc0a0'), bloom=1.0, haze=0.3)

def sc_fashion(w, h, rnd, v):
    s, c = surface(w, h)
    bg = [('#1c1614', '#5e2b31'), ('#101212', '#3d4a4a'), ('#191512', '#8a6a46')][v % 3]
    vgrad(c, w, h, [(0, bg[1]), (1, bg[0])])
    # hard shadow slab
    c.set_source_rgba(0, 0, 0, 0.45); c.move_to(w*0.62, 0); c.line_to(w, 0); c.line_to(w, h); c.line_to(w*0.4, h); c.close_path(); c.fill()
    glow(c, w*0.3, h*0.3, w*0.6, '#ffe1c0', 0.35)
    figure(c, w*rnd.uniform(0.42, 0.55), h*0.95, h*0.82, '#0b0807', stance=rnd.uniform(-1.5, 1.5), coat=v % 2 == 0)
    return finish(to_np(s), rnd, ('#1d0e12', '#f6d3b0'), bloom=0.4, grain=8)

def sc_landscape(w, h, rnd, v):
    s, c = surface(w, h)
    pal = [['#1c2430', '#c9785a', '#f2c38a'], ['#0e1820', '#3d5a66', '#b7c7c4'], ['#1a1015', '#7a3a3a', '#f0a070'], ['#0b1012', '#2f4a44', '#d8c59a']][v % 4]
    vgrad(c, w, h, [(0, pal[0]), (0.55, pal[1]), (0.75, pal[2])])
    sx, sy = w*rnd.uniform(0.3, 0.7), h*rnd.uniform(0.45, 0.6)
    glow(c, sx, sy, w*0.35, '#ffe0b0', 0.8); c.set_source_rgba(*hexc('#fff1d6', 0.9)); c.arc(sx, sy, w*0.02, 0, 2*math.pi); c.fill()
    tones = ['#5b4a52', '#3e3439', '#2a2328', '#17131a', '#0a080b'] if v % 2 == 0 else ['#4f6066', '#36454a', '#243035', '#151d20', '#080b0c']
    for i, t in enumerate(tones):
        ridge(c, w, h, h*(0.58+0.08*i), h*(0.18-0.02*i), t, rnd)
    return finish(to_np(s), rnd, ('#101a22', '#f6cf9c'), bloom=0.7, haze=0.12)

def sc_concept(w, h, rnd, v):
    s, c = surface(w, h)
    vgrad(c, w, h, [(0, '#0d0d0f'), (0.7, '#1c1a1d'), (1, '#0a0a0b')])
    c.set_source_rgba(*hexc('#141315')); c.rectangle(0, h*0.7, w, h); c.fill()
    x, y, r = w*0.5, h*rnd.uniform(0.38, 0.48), min(w, h)*0.16
    glow(c, x, h*0.72, r*2.2, '#000000', 0.8)
    g = cairo.RadialGradient(x-r*0.4, y-r*0.4, r*0.1, x, y, r)
    col = ['#c6a56b', '#642f38', '#d9d4cc'][v % 3]
    g.add_color_stop_rgba(0, *hexc('#fff4e0')); g.add_color_stop_rgba(0.45, *hexc(col)); g.add_color_stop_rgba(1, *hexc('#0a0808'))
    c.set_source(g); c.arc(x, y, r, 0, 2*math.pi); c.fill()
    figure(c, w*0.3, h*0.78, h*0.2, '#050505')
    c.set_source_rgba(1, 1, 1, 0.06); c.set_line_width(1.5)
    for i in range(14): c.move_to(0, h*0.7+i*i*2.2); c.line_to(w, h*0.7+i*i*2.2); c.stroke()
    return finish(to_np(s), rnd, ('#121014', '#f0d6aa'), bloom=0.5)

def sc_lifestyle(w, h, rnd, v):
    s, c = surface(w, h)
    vgrad(c, w, h, [(0, '#2a1e16'), (1, '#120d0a')])
    # window light with blinds projected
    wx = w*0.1; ww = w*0.45
    for i in range(9):
        y0 = h*0.12 + i*h*0.075
        c.set_source_rgba(*hexc('#ffd7a0', 0.28)); c.move_to(wx, y0); c.line_to(wx+ww, y0+h*0.12); c.line_to(wx+ww, y0+h*0.12+h*0.035); c.line_to(wx, y0+h*0.035); c.close_path(); c.fill()
    glow(c, w*0.2, h*0.3, w*0.6, '#ffc98a', 0.35)
    # table + cup
    c.set_source_rgba(*hexc('#0d0907')); c.rectangle(0, h*0.74, w, h); c.fill()
    c.set_source_rgba(*hexc('#e8dccb')); c.rectangle(w*0.6, h*0.62, w*0.08, h*0.12); c.fill()
    c.set_source_rgba(*hexc('#c9b9a3')); c.save(); c.translate(w*0.64, h*0.62); c.scale(w*0.04, h*0.012); c.arc(0, 0, 1, 0, 2*math.pi); c.restore(); c.fill()
    bust(c, w*0.82, h*0.52, h*0.22, '#0c0806', rim=('#ffcf98', -1), turn=-0.8)
    return finish(to_np(s), rnd, ('#1e140e', '#ffd6a4'), bloom=0.6)

def sc_product(w, h, rnd, v):
    s, c = surface(w, h)
    bgcol = ['#1a1715', '#1b1012', '#121618'][v % 3]
    vgrad(c, w, h, [(0, '#0a0909'), (1, bgcol)])
    glow(c, w*0.5, h*0.2, w*0.6, '#f5e3c3', 0.3)
    # plinth
    c.set_source_rgba(*hexc('#2a2623')); c.rectangle(w*0.3, h*0.72, w*0.4, h); c.fill()
    c.set_source_rgba(*hexc('#3a3430')); c.rectangle(w*0.3, h*0.72, w*0.4, h*0.012); c.fill()
    # bottle
    bx = w*0.5; bw = w*0.09; top = h*0.38
    g = cairo.LinearGradient(bx-bw, 0, bx+bw, 0)
    tint = ['#c6a56b', '#7a2e3b', '#8fa6a0'][v % 3]
    g.add_color_stop_rgba(0, *hexc('#0b0907')); g.add_color_stop_rgba(0.3, *hexc(tint)); g.add_color_stop_rgba(0.38, *hexc('#fff3dc'))
    g.add_color_stop_rgba(0.5, *hexc(tint)); g.add_color_stop_rgba(1, *hexc('#050404'))
    c.set_source(g); c.rectangle(bx-bw, top, bw*2, h*0.72-top); c.fill()
    c.set_source_rgba(*hexc('#111111')); c.rectangle(bx-bw*0.35, top-h*0.09, bw*0.7, h*0.09); c.fill()
    c.set_source_rgba(*hexc('#d9c29a', 0.85)); c.rectangle(bx-bw*0.7, top+h*0.12, bw*1.4, h*0.09); c.fill()
    glow(c, bx-bw*0.3, top+h*0.06, bw*0.6, '#ffffff', 0.3)
    return finish(to_np(s), rnd, ('#100c0c', '#f8dcb0'), bloom=0.5, grain=6)

def sc_road(w, h, rnd, v):
    s, c = surface(w, h)
    vgrad(c, w, h, [(0, '#05070c'), (0.5, '#14202c'), (0.52, '#0a0d12'), (1, '#030405')])
    hx, hy = w*0.5, h*0.5
    for i in range(3): ridge(c, w, h, hy+2, h*0.04*(i+1), ['#0b1016', '#080b10', '#050709'][i], rnd)
    c.set_source_rgba(*hexc('#0e0f12')); c.move_to(hx-6, hy); c.line_to(hx+6, hy); c.line_to(w*0.95, h); c.line_to(w*0.05, h); c.close_path(); c.fill()
    for i in range(8):
        t = (i+0.3)/8; y = hy + (h-hy)*t**2; L = 6+50*t**2
        c.set_source_rgba(*hexc('#e8d9a0', 0.7)); c.rectangle(hx-2-3*t, y, 4+6*t, L*0.5); c.fill()
    glow(c, hx-14, hy+6, 140, '#fff0c8', 0.9); glow(c, hx+14, hy+6, 140, '#fff0c8', 0.9)
    glow(c, w*0.3, hy+30, 90, '#ff3030', 0.5)
    return finish(to_np(s), rnd, ('#081a26', '#ffd39a'), bloom=1.1, haze=0.15)

def sc_interior(w, h, rnd, v):
    s, c = surface(w, h)
    vgrad(c, w, h, [(0, '#0e1214'), (1, '#060708')])
    c.set_source_rgba(*hexc('#1f3a48', 0.9)); c.rectangle(w*0.62, h*0.15, w*0.25, h*0.5); c.fill()
    c.set_source_rgba(*hexc('#060708')); c.rectangle(w*0.74, h*0.15, w*0.012, h*0.5); c.fill(); c.rectangle(w*0.62, h*0.39, w*0.25, h*0.012); c.fill()
    glow(c, w*0.25, h*0.45, w*0.45, '#ffb86a', 0.6)
    c.set_source_rgba(*hexc('#ffe2b0')); c.move_to(w*0.22, h*0.4); c.line_to(w*0.28, h*0.4); c.line_to(w*0.3, h*0.47); c.line_to(w*0.2, h*0.47); c.close_path(); c.fill()
    c.set_source_rgba(*hexc('#050505')); c.rectangle(0, h*0.7, w, h); c.fill()
    bust(c, w*0.48, h*0.6, h*0.2, '#040404', rim=('#ffb878', -1), turn=-0.5)
    return finish(to_np(s), rnd, ('#0b2228', '#ffc88a'), bloom=0.8, haze=0.1)

def sc_music(w, h, rnd, v):
    s, c = surface(w, h)
    cols = [('#ff2d6f', '#2b0b3a'), ('#2fd3ff', '#0b1a3a'), ('#ff7a1a', '#3a0b0b')][v % 3]
    vgrad(c, w, h, [(0, cols[1]), (1, '#030305')])
    beams(c, w*0.5, -20, w, h, 7, cols[0], rnd, 1.2, 0.14)
    glow(c, w*0.5, h*0.4, w*0.5, cols[0], 0.35)
    figure(c, w*0.5, h*0.95, h*0.7, '#020203', stance=0.8)
    c.set_source_rgba(*hexc('#020203')); c.set_line_width(h*0.015); c.move_to(w*0.5, h*0.18); c.line_to(w*0.42, h*0.02); c.stroke()
    return finish(to_np(s), rnd, ('#160824', '#ffc2b0'), bloom=1.1, haze=0.35)

def sc_desert(w, h, rnd, v):
    s, c = surface(w, h)
    vgrad(c, w, h, [(0, '#3d4a52'), (0.5, '#c9a37a'), (0.62, '#e6c69a')])
    glow(c, w*0.7, h*0.48, w*0.3, '#fff0d0', 0.7)
    for i, t in enumerate(['#b88a5e', '#9a6e48', '#7a5638', '#55391f']):
        ridge(c, w, h, h*(0.6+0.1*i), h*0.07, t, rnd, 3)
    figure(c, w*0.36, h*0.78, h*0.12, '#1a0f08', coat=True)
    figure(c, w*0.39, h*0.785, h*0.1, '#1a0f08')
    return finish(to_np(s), rnd, ('#1a2024', '#ffd8a8'), bloom=0.5, haze=0.15)

def sc_streaks(w, h, rnd, v):
    s, c = surface(w, h)
    vgrad(c, w, h, [(0, '#050507'), (1, '#0c0a0e')])
    cols = ['#c6a56b', '#642f38', '#f4f0e8', '#ff4d6d', '#38b6ff']
    c.set_line_cap(cairo.LINE_CAP_ROUND)
    for _ in range(70):
        y = rnd.uniform(0.1, 0.9)*h; x = rnd.uniform(-0.2, 0.8)*w; L = rnd.uniform(0.1, 0.6)*w
        c.set_source_rgba(*hexc(rnd.choice(cols), rnd.uniform(0.15, 0.7))); c.set_line_width(rnd.uniform(1, 9))
        c.move_to(x, y); c.curve_to(x+L*0.3, y-rnd.uniform(-80, 80), x+L*0.7, y+rnd.uniform(-80, 80), x+L, y); c.stroke()
    img = to_np(s)
    img = cv2.addWeighted(img, 0.7, cv2.GaussianBlur(img, (0, 0), 6), 0.9, 0)
    return finish(img, rnd, ('#120a14', '#ffd0a0'), bloom=1.0)

def sc_model(w, h, rnd, v):
    s, c = surface(w, h)
    vgrad(c, w, h, [(0, '#2b2b2e'), (1, '#0c0c0d')])
    glow(c, w*0.5, h*0.25, w*0.5, '#f4f0e8', 0.4)
    c.set_source_rgba(0, 0, 0, 0.35); c.save(); c.translate(w*0.5, h*0.93); c.scale(w*0.22, h*0.03); c.arc(0, 0, 1, 0, 2*math.pi); c.restore(); c.fill()
    figure(c, w*0.5, h*0.93, h*0.78, '#080808', stance=rnd.uniform(-1, 1), coat=v % 2 == 1)
    return finish(to_np(s), rnd, ('#121212', '#efe2cc'), bloom=0.4, grain=10)

SCENES = {
    'portrait': sc_portrait, 'street': sc_street, 'wedding': sc_wedding, 'event': sc_event, 'fashion': sc_fashion,
    'landscape': sc_landscape, 'concept': sc_concept, 'lifestyle': sc_lifestyle, 'product': sc_product,
    'road': sc_road, 'interior': sc_interior, 'music': sc_music, 'desert': sc_desert, 'streaks': sc_streaks, 'model': sc_model,
}

PLAN = [
 # name, scene, size, variant
]
def add(scene, sizes):
    for i, sz in enumerate(sizes): PLAN.append((f'{scene}-{i+1}', scene, sz, i))
add('portrait', ['port', 'port', 'land', 'tall', 'port'])
add('street', ['land', 'port', 'wide', 'land'])
add('wedding', ['land', 'port', 'land', 'tall'])
add('event', ['land', 'wide', 'port', 'land'])
add('fashion', ['tall', 'port', 'port', 'land'])
add('landscape', ['wide', 'land', 'land', 'port', 'wide'])
add('concept', ['land', 'port', 'sq'])
add('lifestyle', ['land', 'port', 'land'])
add('product', ['port', 'sq', 'land'])
add('road', ['wide', 'land'])
add('interior', ['wide', 'land', 'port'])
add('music', ['wide', 'land', 'port'])
add('desert', ['wide', 'land'])
add('streaks', ['wide', 'land'])
add('model', ['tall', 'port'])

if __name__ == '__main__':
    only = sys.argv[2:] if len(sys.argv) > 2 else None
    for name, sc, sz, v in PLAN:
        if only and name not in only: continue
        rnd = random.Random(sum(ord(ch)*(i+1) for i, ch in enumerate(name)))
        w, h = SIZES[sz]
        img = SCENES[sc](w, h, rnd, v)
        cv2.imwrite(f'{OUT}/{name}.jpg', img, [cv2.IMWRITE_JPEG_QUALITY, 82, cv2.IMWRITE_JPEG_PROGRESSIVE, 1])
        print(name, w, h)
