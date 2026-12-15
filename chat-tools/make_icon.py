from PIL import Image, ImageDraw, ImageFilter, ImageFont
import math
S = 720
img = Image.new("RGB", (S, S), (6, 9, 16))
c = S // 2
# soft background vignette
bg = Image.new("RGB", (S, S), (6, 9, 16))
glow = Image.new("RGB", (S, S), (0, 0, 0))
g = ImageDraw.Draw(glow)
g.ellipse([c-300, c-300, c+300, c+300], fill=(10, 60, 110))
glow = glow.filter(ImageFilter.GaussianBlur(110))
img = Image.blend(bg, Image.composite(glow, bg, glow.convert("L")), 1.0)
img = Image.eval(img, lambda v: v)
from PIL import ImageChops
img = ImageChops.add(bg, glow)

layer = Image.new("RGB", (S, S), (0, 0, 0))
d = ImageDraw.Draw(layer)
blue = (80, 200, 255)
# rings
for r, w in ((300, 10), (250, 6), (190, 14)):
    d.ellipse([c-r, c-r, c+r, c+r], outline=blue, width=w)
# arc-reactor segments between r=110..170
for i in range(10):
    a0 = i * 36 + 6
    a1 = a0 + 24
    d.pieslice([c-170, c-170, c+170, c+170], a0, a1, fill=blue)
d.ellipse([c-112, c-112, c+112, c+112], fill=(0, 0, 0))
d.ellipse([c-104, c-104, c+104, c+104], outline=blue, width=5)
blur = layer.filter(ImageFilter.GaussianBlur(14))
img = ImageChops.add(img, blur)
img = ImageChops.add(img, layer)

# letter J
d2 = ImageDraw.Draw(img)
font = None
for p in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
          "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf",
          "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"):
    try:
        font = ImageFont.truetype(p, 190); break
    except Exception:
        pass
if font is None:
    font = ImageFont.load_default()
l2 = Image.new("RGB", (S, S), (0, 0, 0))
ImageDraw.Draw(l2).text((c, c-4), "J", font=font, fill=(235, 250, 255), anchor="mm")
img = ImageChops.add(img, l2.filter(ImageFilter.GaussianBlur(8)))
img = ImageChops.add(img, l2)
img.resize((180, 180), Image.LANCZOS).save("apple-touch-icon.png")
img.resize((512, 512), Image.LANCZOS).save("icon-512.png")
img.resize((64, 64), Image.LANCZOS).save("favicon.png")
