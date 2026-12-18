#!/usr/bin/env python3
"""Render THE PAPER FERRY screenshots 1024x640: top-down spatial route,
red-rim cones, WARY, HEARD NOT SEEN, reed cover, thin HUD."""
import math, random
from PIL import Image, ImageDraw, ImageFont

B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
def F(s): return ImageFont.truetype(B, s)
W, H = 1024, 640

def txt(d, xy, s, size, fill="#ffffff", anchor="la", stroke=0):
    d.text(xy, s, font=F(size), fill=fill, anchor=anchor,
           stroke_width=stroke, stroke_fill="#07332e")

def sign(d, x, y, s, bg, size=21, fg="#ffffff"):
    w = d.textlength(s, font=F(size)) + 26
    d.rounded_rectangle([x-w/2, y-19, x+w/2, y+19], 9, fill=bg, outline="#ffffff", width=3)
    txt(d, (x, y), s, size, fg, "mm")

def cone(d, x, y, ang, rng, wary=False):
    pts = [(x, y)]
    for i in range(25):
        a = ang - 0.42 + 0.84*i/24
        pts.append((x+math.cos(a)*rng, y+math.sin(a)*rng))
    overlay = Image.new("RGBA", (W, H), (0,0,0,0))
    od = ImageDraw.Draw(overlay)
    od.polygon(pts, fill=(255,55,35,105 if wary else 82))
    return overlay, pts

def reeds(d, cx, cy, rx, ry, rnd):
    d.ellipse([cx-rx, cy-ry, cx+rx, cy+ry], fill="#37b24d", outline="#146c2e", width=4)
    for i in range(-4, 5):
        x = cx + i*rx/4.6
        d.line([x, cy+ry*0.55, x+5, cy-ry*0.75], fill="#1e7a34", width=4)
        d.ellipse([x+1, cy-ry*0.85, x+9, cy-ry*0.55], fill="#8a5a1d")

def keeper(d, x, y, name, wary=False):
    d.ellipse([x-27, y-27, x+27, y+27], fill="#fff3bf", outline="#7a4a12", width=4)
    d.polygon([(x-20, y-24), (x+20, y-24), (x, y-52)], fill="#c2255c", outline="#7a1030")
    txt(d, (x, y), name, 16, "#7a4a12", "mm")
    if wary:
        sign(d, x, y+64 if y<215 else y-78, "WARY", "#e03131", 24)

def boat(d, x, y, label="YOU · PAPER FERRY"):
    for i in (1, 2, 3):
        d.ellipse([x-i*22, y-i*11, x+i*22, y+i*11], outline="#ffffff", width=3)
    d.polygon([(x-44, y), (x-8, y-20), (x+46, y), (x-8, y+20)],
              fill="#fff8e6", outline="#7a4a12", width=4)
    d.ellipse([x-13, y-30, x+13, y-4], fill="#ffd43b", outline="#b8860b", width=3)
    txt(d, (x, y+34), label, 17, "#ffffff", "ma", stroke=3)

def scene(cfg):
    rnd = random.Random(cfg["seed"])
    img = Image.new("RGB", (W, H), cfg["water"])
    d = ImageDraw.Draw(img, "RGBA")
    # water texture: current strokes + sparkle
    for i in range(90):
        x, y = rnd.uniform(0, W), rnd.uniform(96, 512)
        d.line([x, y, x+rnd.uniform(22, 58), y], fill=(255,255,255,52), width=3)
    # banks top/bottom with texture
    d.polygon([(0,88),(W,88),(W,120),(760,104),(430,128),(0,106)], fill="#f2d492")
    d.polygon([(0,512),(430,492),(760,518),(W,500),(W,532),(0,532)], fill="#f2d492")
    for i in range(70):
        x = rnd.uniform(0, W)
        y=rnd.uniform(92,114); d.ellipse([x,y,x+7,y+6], fill="#d9b96a")
        y=rnd.uniform(500,522); d.ellipse([x,y,x+7,y+6], fill="#d9b96a")
    # reed cover beds (route waypoints sit inside three of them)
    for (cx, cy, rx, ry) in cfg["reeds"]:
        reeds(d, cx, cy, rx, ry, rnd)
    # cones under route/boat, red rim on top of fill
    rims = []
    for (x, y, ang, rng, name, wary) in cfg["keepers"]:
        ov, pts = cone(d, x, y, ang, rng, wary)
        img.paste(Image.alpha_composite(img.convert("RGBA"), ov).convert("RGB"), (0,0))
        d = ImageDraw.Draw(img, "RGBA")
        rims.append(pts)
    for pts in rims:
        d.line(pts[1:] + [pts[0]], fill="#e03131", width=6, joint="curve")
    # dashed spatial route with numbered waypoints
    route = cfg["route"]
    for (x1,y1),(x2,y2) in zip(route, route[1:]):
        n = int(math.hypot(x2-x1, y2-y1)//18)
        for i in range(n):
            if i % 2 == 0:
                d.line([x1+(x2-x1)*i/n, y1+(y2-y1)*i/n,
                        x1+(x2-x1)*(i+1)/n, y1+(y2-y1)*(i+1)/n],
                       fill="#ffe066", width=6)
    for i, (x, y) in enumerate(route):
        d.ellipse([x-17, y-17, x+17, y+17], fill="#ffffff", outline="#07332e", width=3)
        txt(d, (x, y), "EXIT" if i == len(route)-1 else str(i+1),
            14 if i == len(route)-1 else 19, "#07332e", "mm")
    for (x, y, ang, rng, name, wary) in cfg["keepers"]:
        keeper(d, x, y, name, wary)
    boat(d, *cfg["boat"])
    for (x, y, s, bg, size) in cfg["signs"]:
        sign(d, x, y, s, bg, size)
    # header: title + headline decision/number/loss, one SEEN chip
    d.rectangle([0, 0, W, 88], fill="#07332e")
    txt(d, (18, 8), "THE PAPER FERRY", 40, "#ffe066")
    txt(d, (18, 56), cfg["sub"], 17, "#b2f2bb")
    sign(d, 775, 28, cfg["headline"], "#e03131", 17)
    d.rounded_rectangle([648, 54, 1006, 84], 8, fill="#0b4f46", outline="#ffe066", width=2)
    txt(d, (827, 69), cfg["seen"], 17, "#ffe066", "mm")
    # footer: giant counts + numbered priced options + roster timers
    d.rectangle([0, 532, W, H], fill="#07332e")
    txt(d, (18, 540), "288 CHANNELS · 1,152 KEEPERS · 864 MEDALS", 22, "#ffffff")
    txt(d, (18, 580), "MARA 3.1/4s · JOSS 3.8/7 · PIET 4.5/9 · NOOR 5.2/12", 17, "#b2f2bb")
    opts = [("1 BANK $300", "#2b8a3e"), ("2 DECOY -$40", "#1971c2"),
            ("3 WAIT TIDE -$25", "#e8590c"), ("4 CARRY $620", "#c2255c")]
    for i, (s, bg) in enumerate(opts):
        x = 662 + (i % 2)*188; y = 556 + (i//2)*44
        d.rounded_rectangle([x-88, y-19, x+88, y+19], 9, fill=bg, outline="#ffffff", width=2)
        txt(d, (x, y), s, 19, "#ffffff", "mm")
    return img

SCENES = [
 dict(seed=11, water="#0e7d86", sub="REED DELTA · CH 37/288 · reed to reed to EXIT",
   headline="BANK $300 UNSEEN · CARRY $620 = LOSE ALL",
   seen="SEEN 82% → 31% in reeds · ALARM 44%",
   route=[(105,455),(300,392),(505,330),(705,262),(905,168)],
   reeds=[(300,392,86,46),(505,330,92,50),(705,262,84,44),(150,250,74,40),(880,420,80,42),(455,455,70,36)],
   keepers=[(255,150,1.15,300,"MARA",True),(560,140,1.85,310,"JOSS",False),
            (790,455,-1.95,300,"PIET",False),(120,150,0.75,250,"NOOR",False)],
   boat=(505,330),
   signs=[(505,252,"REEDS = HIDE · SAFE","#2b8a3e",23),
          (330,300,"RIPPLE — HEARD, NOT SEEN","#1971c2",21),
          (255,232,"MARA remembers WEST CHANNEL","#e8590c",18),
          (905,112,"FAR DOCK $620","#c2255c",19)]),
 dict(seed=22, water="#0b7285", sub="LOCK STAIRS · CH 112/288 · bell stone loud",
   headline="NEAR MISS 82% — WARY, NOT BUSTED",
   seen="SEEN 82% cooling · bell -$45 · dawn -$2/s",
   route=[(95,180),(290,255),(500,320),(710,385),(910,455)],
   reeds=[(290,255,84,44),(500,320,90,48),(710,385,82,42),(860,215,76,40),(170,440,78,40)],
   keepers=[(420,140,1.35,315,"JOSS",True),(760,150,2.0,300,"NOOR",False),
            (210,470,-0.85,290,"PIET",False),(905,300,-2.6,260,"MARA",False)],
   boat=(500,320),
   signs=[(500,242,"FREEZE IN REEDS: 82% → 31%","#2b8a3e",22),
          (665,300,"LOCK BELL -$45","#e8590c",20),
          (300,365,"DECOY LANTERN -$40 → cones follow","#1971c2",19),
          (910,512,"EXIT · BANK $300","#c2255c",19)]),
 dict(seed=33, water="#1098ad", sub="TIDE FLATS · CH 201/288 · tide moves cover",
   headline="TIDE MOVES COVER — WAIT -$25 · BLIND EV -$413",
   seen="SEEN 38% · tide edge +14px · ALARM 61%",
   route=[(100,330),(305,265),(510,330),(715,255),(910,320)],
   reeds=[(305,265,88,46),(510,330,94,50),(715,255,84,44),(150,455,76,38),(875,450,80,40)],
   keepers=[(300,140,1.5,305,"PIET",False),(640,460,-1.65,310,"MARA",True),
            (880,140,2.25,280,"JOSS",False),(110,140,0.9,240,"NOOR",False)],
   boat=(385,300),
   signs=[(510,252,"COVER EDGE SLIDES 14px / 25s","#e8590c",21),
          (385,222,"POLING: HEARD 170px · DRIFT 30px","#1971c2",20),
          (715,340,"REEDS = HIDE · SAFE","#2b8a3e",21)]),
 dict(seed=44, water="#0e7d86", sub="FAR DOCK · CH 288/288 · final bend, dawn",
   headline="CARRY $620 TO FAR DOCK — CAUGHT = $0",
   seen="SEEN 67% · dawn -$2/s · medals 2/3 lit",
   route=[(100,460),(300,385),(500,315),(700,240),(905,160)],
   reeds=[(300,385,84,44),(500,315,90,48),(700,240,82,42),(165,215,72,38),(870,405,78,40)],
   keepers=[(470,140,1.7,320,"NOOR",True),(795,450,-2.05,305,"MARA",False),
            (205,145,1.05,275,"JOSS",False),(905,330,-2.8,250,"PIET",False)],
   boat=(700,240),
   signs=[(700,168,"LAST REED BEFORE THE DOCK","#2b8a3e",21),
          (455,400,"NOOR remembers EAST CHANNEL","#e8590c",19),
          (905,104,"FAR DOCK $620","#c2255c",20),
          (300,300,"HEARD, NOT SEEN","#1971c2",21)]),
]

NAMES = ["1-the-paper-ferry.jpg","2-lock-stairs.jpg","3-tide-flats.jpg","4-far-dock.jpg"]
if __name__ == "__main__":
    import os
    out = os.path.join(os.path.dirname(__file__), "..", "screenshots")
    for cfg, name in zip(SCENES, NAMES):
        img = scene(cfg)
        img.save(os.path.join(out, name), quality=88)
        print(name, os.path.getsize(os.path.join(out, name)))
