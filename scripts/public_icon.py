# b444: the public app's icon and launch screen, drawn from scratch: a lit lantern (the game's own sign for a kept day).
# No letters, so a change of name never needs a new icon.   python3 scripts/public_icon.py → assets-public/
from PIL import Image
import os, math, random
N = 64; OUT = os.path.join(os.path.dirname(__file__), '..', 'assets-public'); os.makedirs(OUT, exist_ok=True)
mix = lambda a, b, t: tuple(round(x + (y - x) * max(0, min(1, t))) for x, y in zip(a, b))
G = ["......oooooo......",".....oo....oo.....",".....o......o.....",".....o......o.....","......kkkkkk......",".....kmmmmmmk.....","....kmhmmmmmmk....","...kmmmmmmmmmmk...","..kkkkkkkkkkkkkk..","...kmk......kmk...","...kmk..ff..kmk...","...kmk..ff..kmk...","...kmk.ffff.kmk...","...kmk.fyyf.kmk...","...kmkffyyffkmk...","...kmkfyyyyfkmk...","...kmkfywwyfkmk...","...kmkfywwyfkmk...","...kmk.fyyf.kmk...","...kmk..ff..kmk...","..kkkkkkkkkkkkkk..","..kmmmmmmmmmmmmk..","..kmhhmmmmmmmmdk..","...kkkkkkkkkkkk..."]
C = {'k': (22, 10, 34), 'o': (178, 122, 58), 'm': (214, 150, 66), 'h': (255, 220, 140), 'd': (150, 92, 44), 'f': (255, 122, 48), 'y': (255, 204, 74), 'w': (255, 250, 224)}
def sky():
    im = Image.new('RGB', (N, N)); p = im.load(); cx, cy = N / 2, 35
    for y in range(N):
        for x in range(N):
            c = mix((18, 11, 40), (58, 34, 104), y / N); g = 1 - math.hypot(x - cx, (y - cy) * 1.05) / 31
            if g > 0: c = mix(c, (255, 146, 62), math.floor(g * 6 + ((x + y) % 2) * .5) / 6 * .8)   # dithered rings of light
            p[x, y] = c
    r = random.Random(4)
    for _ in range(26):
        x, y = r.randrange(N), r.randrange(N)
        if math.hypot(x - cx, y - cy) > 30: p[x, y] = r.choice([(255, 255, 255), (150, 128, 224)])
    return im
def lantern(px=2):
    w, h = len(G[0]), len(G); im = Image.new('RGBA', (w * px, h * px)); p = im.load()
    for y in range(h * px):
        for x in range(w * px):
            k = G[y // px][x // px]
            if k == '.': 
                if 9 * px <= y < 20 * px and 5 * px < x < 13 * px: p[x, y] = (96, 40, 34, 255)
                continue
            c = C[k]
            if k == 'm' and x // px >= 11: c = mix(c, C['d'], .55)
            p[x, y] = c + (255,)
    return im
up = lambda im, s: im.resize((s, s * im.height // im.width), 0)
bg, L = sky(), lantern(); at = ((N - L.width) // 2, (N - L.height) // 2 + 1)
full = bg.convert('RGBA'); full.alpha_composite(L, at); up(full.convert('RGB'), 1024).save(f'{OUT}/icon-only.png')
up(bg, 1024).save(f'{OUT}/icon-background.png'); fg = Image.new('RGBA', (N, N)); fg.alpha_composite(L, at); up(fg, 1024).save(f'{OUT}/icon-foreground.png')
s = Image.new('RGB', (2732, 2732)); big = L.resize((L.width * 12, L.height * 12), 0); s.paste(big, ((2732 - big.width) // 2, (2732 - big.height) // 2), big); s.save(f'{OUT}/splash.png'); s.save(f'{OUT}/splash-dark.png')
print('public icon and launch screen drawn')
