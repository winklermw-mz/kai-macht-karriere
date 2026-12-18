"""Erzeugt die Pixelschrift 'FeierabendPixel' (TTF, base64 in css/pixel-font.css) aus der 3x5-Schrift in js/ui/pixel.js.
Aufruf: python3 tools/build-pixel-font.py   (benötigt: pip install fonttools)"""
import re, base64, io, pathlib
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

ROOT = pathlib.Path(__file__).resolve().parent.parent
src = (ROOT / 'js/ui/pixel.js').read_text(encoding='utf-8')
block = src[src.index('const FONT = {'):src.index('};', src.index('const FONT = {'))]
font = {}
for a, b, bits in re.findall(r"(?:'([^']+)'|(\w))\s*:\s*'([01]{15,25})'", block):
    font[a or b] = bits
# Ergänzungen nur für die Webfont
font.update({'"': '101101000000000', '„': '000000000101101', '“': '101101000000000', "'": '010010000000000', ';': '000010000010100',
             '=': '000111000111000', '€': '011100110100011', 'ß': '110101110101110', '%': '101001010100101', '#': '101111101111101', '*': '101010101000000'})
U, PX, ADV = 700, 100, 400
order, cmap, glyphs, metrics = ['.notdef', 'space'], {32: 'space', 160: 'space'}, {}, {}
for name in ('.notdef', 'space'):
    glyphs[name] = TTGlyphPen(None).glyph(); metrics[name] = (ADV, 0)
for i, (ch, bits) in enumerate(sorted(font.items())):
    gname = 'g%03d' % i
    pen = TTGlyphPen(None)
    W = len(bits) // 5
    for r in range(5):
        row = bits[r * W:r * W + W]; x = 0
        while x < W:
            if row[x] == '1':
                x1 = x
                while x1 < W and row[x1] == '1': x1 += 1
                y0, y1 = (4 - r) * PX, (5 - r) * PX
                pen.moveTo((x * PX, y0)); pen.lineTo((x * PX, y1)); pen.lineTo((x1 * PX, y1)); pen.lineTo((x1 * PX, y0)); pen.closePath()
                x = x1
            else:
                x += 1
    glyphs[gname] = pen.glyph(); order.append(gname)
    lsb = min([c for c in range(W) if any(bits[r * W + c] == '1' for r in range(5))] or [0]) * PX
    metrics[gname] = ((W + 1) * PX, lsb)
    for c in {ch, ch.lower()}:
        if len(c) == 1: cmap[ord(c)] = gname
cmap[ord('–')] = cmap[ord('-')]
fb = FontBuilder(U, isTTF=True)
fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs); fb.setupHorizontalMetrics(metrics)
fb.setupHorizontalHeader(ascent=600, descent=-100)
fb.setupNameTable({'familyName': 'FeierabendPixel', 'styleName': 'Regular'})
fb.setupOS2(sTypoAscender=600, sTypoDescender=-100, usWinAscent=600, usWinDescent=100, sxHeight=500, sCapHeight=500)
fb.setupPost()
buf = io.BytesIO(); fb.save(buf)
b64 = base64.b64encode(buf.getvalue()).decode()
(ROOT / 'css/pixel-font.css').write_text(
    "/* Pixelschrift 'FeierabendPixel' (3x5, nur Großbuchstaben) – erzeugt von tools/build-pixel-font.py */\n"
    "@font-face { font-family: 'FeierabendPixel'; src: url(data:font/ttf;base64," + b64 + ") format('truetype'); font-display: block; }\n", encoding='utf-8')
print('Glyphen:', len(order), 'Bytes:', len(buf.getvalue()))
