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
# Kleinbuchstaben (nur Webfont): Zeilen von oben, x-Höhe 3, 6. Zeile = Unterlänge
LOWER = {
    'a': ['000', '000', '011', '101', '011'], 'b': ['100', '100', '110', '101', '110'], 'c': ['000', '000', '011', '100', '011'],
    'd': ['001', '001', '011', '101', '011'], 'e': ['000', '010', '101', '110', '011'], 'f': ['011', '010', '111', '010', '010'],
    'g': ['000', '000', '011', '101', '011', '110'], 'h': ['100', '100', '110', '101', '101'], 'i': ['010', '000', '010', '010', '010'],
    'j': ['001', '000', '001', '001', '001', '110'], 'k': ['100', '100', '101', '110', '101'], 'l': ['110', '010', '010', '010', '011'],
    'm': ['000', '000', '111', '111', '101'], 'n': ['000', '000', '110', '101', '101'], 'o': ['000', '000', '010', '101', '010'],
    'p': ['000', '000', '110', '101', '110', '100'], 'q': ['000', '000', '011', '101', '011', '001'], 'r': ['000', '000', '011', '100', '100'],
    's': ['000', '000', '011', '010', '110'], 't': ['010', '111', '010', '010', '011'], 'u': ['000', '000', '101', '101', '011'],
    'v': ['000', '000', '101', '101', '010'], 'w': ['000', '000', '101', '111', '111'], 'x': ['000', '000', '101', '010', '101'],
    'y': ['000', '000', '101', '101', '011', '110'], 'z': ['000', '000', '111', '010', '111'],
    'ä': ['101', '000', '011', '101', '011'], 'ö': ['101', '000', '010', '101', '010'], 'ü': ['101', '000', '101', '101', '011'],
    'ß': ['110', '101', '110', '101', '110']
}
U, PX, ADV = 700, 100, 400
order, cmap, glyphs, metrics = ['.notdef', 'space'], {32: 'space', 160: 'space'}, {}, {}
for name in ('.notdef', 'space'):
    glyphs[name] = TTGlyphPen(None).glyph(); metrics[name] = (ADV, 0)
def add_glyph(gname, rows):
    W = len(rows[0])
    pen = TTGlyphPen(None)
    for r, row in enumerate(rows):
        x = 0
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
    lsb = min([c for c in range(W) if any(row[c] == '1' for row in rows)] or [0]) * PX
    metrics[gname] = ((W + 1) * PX, lsb)

for i, (ch, bits) in enumerate(sorted(font.items())):
    W = len(bits) // 5
    gname = 'g%03d' % i
    add_glyph(gname, [bits[r * W:r * W + W] for r in range(5)])
    for c in {ch, ch.lower()}:
        if len(c) == 1: cmap[ord(c)] = gname
USE_LOWER = False   # 3x5-Kleinbuchstaben sind schlecht lesbar; Kleinschreibung wird per Kapitälchen (CSS/JS) gelöst
for i, (ch, rows) in enumerate(sorted(LOWER.items()) if USE_LOWER else []):
    gname = 'l%03d' % i
    add_glyph(gname, rows)
    cmap[ord(ch)] = gname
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
