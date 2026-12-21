/* Kai macht Karriere – Pixel-Rasterung für die isometrische Karte.
 * Alles wird pixelgenau ohne Kantenglättung gezeichnet (2:1-Linien, flache Farbflächen, Pixelschrift 3×5). */
(function (root) {
  'use strict';
  const FA = root.FA;

  /* Pixelschrift 3×5 (Zeilen von oben, je 3 Bit) */
  const FONT = {
    A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
    F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010',
    K: '101101110101101', L: '100100100100111', M: '1000111011101011000110001', N: '10011101101110011001', O: '010101101101010',
    P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
    U: '101101101101111', V: '101101101101010', W: '1000110001101011101110001', X: '101101010101101', Y: '101101010010010',
    Z: '111001010100111', 'Ä': '101010101111101', 'Ö': '101010101101010', 'Ü': '101000101101111',
    0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001',
    5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001110',
    '-': '000000111000000', '.': '000000000000010', ',': '000000000010100', ':': '000010000010000', '(': '001010010010001',
    ')': '100010010010100', '/': '001001010100100', '&': '010101010101011', '+': '000010111010000', '>': '100010001010100',
    '·': '000000010000000', '!': '010010010000010', '?': '110001010000010'
  };

  /* Feldsymbole 7×7 ('#' = Pixel) */
  const GLYPHS = {
    wissen:    ['..###..', '.#####.', '.#####.', '.#####.', '..###..', '...#...', '..###..'],
    strategie: ['..###..', '.#...#.', '#..#..#', '#.###.#', '#..#..#', '.#...#.', '..###..'],
    szenario:  ['...#...', '#######', '#..#..#', '#..#..#', '##.#.##', '...#...', '.#####.'],
    praxis:    ['#######', '#.....#', '#.....#', '#######', '.......', '#######', '#.#.#.#'],
    ereignis:  ['#######', '#.....#', '#.#.#.#', '#.....#', '#.#.#.#', '#.....#', '#######'],
    projekt:   ['..###..', '.##.##.', '.#####.', '#######', '#######', '.......', '.......'],
    zahltag:   ['..####.', '.#.....', '####...', '.#.....', '####...', '.#.....', '..####.'],
    start:     ['...#...', '.#####.', '#######', '.#####.', '..#.#..', '..#.#..', '..###..']
  };

  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(f >= 1 ? v + (255 - v) * (f - 1) : v * f))));
    return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  }
  /** Drei-Ton-Schattierung: Licht von links oben. */
  const pal = base => ({ top: shade(base, 1.2), left: base, right: shade(base, 0.76), line: shade(base, 1.45), out: shade(base, 0.45) });

  function create(ctx) {
    ctx.imageSmoothingEnabled = false;
    const R = Math.round;

    function rect(x, y, w, h, c) { if (w <= 0 || h <= 0) return; ctx.fillStyle = c; ctx.fillRect(R(x), R(y), R(w), R(h)); }
    function px(x, y, c) { ctx.fillStyle = c; ctx.fillRect(R(x), R(y), 1, 1); }

    function line(x0, y0, x1, y1, c) {
      x0 = R(x0); y0 = R(y0); x1 = R(x1); y1 = R(y1);
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      let err = dx + dy;
      ctx.fillStyle = c;
      for (;;) {
        ctx.fillRect(x0, y0, 1, 1);
        if (x0 === x1 && y0 === y1) break;
        const e2 = 2 * err;
        if (e2 >= dy) { err += dy; x0 += sx; }
        if (e2 <= dx) { err += dx; y0 += sy; }
      }
    }

    /** Scanline-Füllung ohne Kantenglättung. */
    function poly(pts, c) {
      ctx.fillStyle = c;
      let y0 = Infinity, y1 = -Infinity;
      pts.forEach(p => { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
      for (let y = Math.floor(y0); y < Math.ceil(y1); y++) {
        const yc = y + 0.5, xs = [];
        for (let i = 0; i < pts.length; i++) {
          const a = pts[i], b = pts[(i + 1) % pts.length];
          if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
        xs.sort((p, q) => p - q);
        for (let i = 0; i + 1 < xs.length; i += 2) { const a = R(xs[i]), b = R(xs[i + 1]); if (b > a) ctx.fillRect(a, y, b - a, 1); }
      }
    }

    /** Raute im 2:1-Raster; w muss durch 4 teilbar sein. */
    function diamond(cx, cy, w, c) {
      const h = w / 2, top = R(cy - h / 2);
      cx = R(cx);
      ctx.fillStyle = c;
      for (let r = 0; r < h; r++) { const hw = 2 * Math.min(r, h - 1 - r) + 2; ctx.fillRect(cx - hw, top + r, hw * 2, 1); }
    }
    function diamondRing(cx, cy, w, c) {
      const h = w / 2, top = R(cy - h / 2);
      cx = R(cx);
      ctx.fillStyle = c;
      for (let r = 0; r < h; r++) {
        const hw = 2 * Math.min(r, h - 1 - r) + 2;
        if (r === 0 || r === h - 1) ctx.fillRect(cx - hw, top + r, hw * 2, 1);
        else { ctx.fillRect(cx - hw, top + r, 2, 1); ctx.fillRect(cx + hw - 2, top + r, 2, 1); }
      }
    }

    /**
     * Quader. (bx, by) = hintere Bodenecke auf dem Bildschirm, A = Länge entlang Boden-x, B = entlang Boden-y
     * (je in 2:1-Schritten), H = Höhe in Pixeln. Liefert die Eckpunkte der Oberseite.
     */
    function box(bx, by, A, B, H, p, o) {
      o = o || {};
      bx = R(bx); by = R(by);
      const t = [bx, by - H], r = [bx + 2 * A, by - H + A], f = [bx + 2 * A - 2 * B, by - H + A + B], l = [bx - 2 * B, by - H + B];
      if (H > 0) {
        poly([l, f, [f[0], f[1] + H], [l[0], l[1] + H]], p.left);
        poly([f, r, [r[0], r[1] + H], [f[0], f[1] + H]], p.right);
      }
      poly([t, r, f, l], p.top);
      if (!o.flat) {
        line(l[0], l[1], f[0] - 1, f[1], p.line);
        line(f[0], f[1], r[0] - 1, r[1] + 1, p.line);
        if (H > 1) line(f[0], f[1] + 1, f[0], f[1] + H - 1, p.line);
      }
      if (o.outline !== false && H > 0) {
        const c = p.out;
        line(t[0], t[1], r[0] - 1, r[1], c); line(t[0], t[1], l[0], l[1], c);
        line(l[0], l[1], l[0], l[1] + H, c); line(r[0] - 1, r[1], r[0] - 1, r[1] + H, c);
        line(l[0], l[1] + H, f[0], f[1] + H, c); line(f[0], f[1] + H, r[0] - 1, r[1] + H, c);
      }
      return { t, r, f, l, H };
    }

    /** Satteldach auf einem Quader (First entlang Boden-x). */
    function roof(b, rh, cRoof, cGable) {
      const m1 = [(b.t[0] + b.l[0]) / 2, (b.t[1] + b.l[1]) / 2 - rh], m2 = [(b.r[0] + b.f[0]) / 2, (b.r[1] + b.f[1]) / 2 - rh];
      poly([b.t, b.r, m2, m1], shade(cRoof, 0.75));
      poly([b.r, b.f, m2], cGable);
      poly([m1, m2, b.f, b.l], cRoof);
      line(m1[0], m1[1], m2[0] - 1, m2[1], shade(cRoof, 1.4));
      line(b.l[0], b.l[1], b.f[0] - 1, b.f[1], shade(cRoof, 0.5));
    }

    function disc(cx, cy, r, c) {
      ctx.fillStyle = c;
      for (let dy = -r; dy <= r; dy++) { const hw = R(Math.sqrt(r * r - dy * dy) + 0.2); ctx.fillRect(R(cx) - hw, R(cy) + dy, 2 * hw + 1, 1); }
    }
    function ellipse(cx, cy, rx, ry, c) {
      ctx.fillStyle = c;
      for (let dy = -ry; dy <= ry; dy++) { const hw = R(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry)))); ctx.fillRect(R(cx) - hw, R(cy) + dy, 2 * hw + 1, 1); }
    }

    /** Stehender Zylinder (Tank). (cx, by) = Bodenmitte. */
    function cylinder(cx, by, r, H, base, o) {
      o = o || {};
      const ry = Math.max(1, R(r / 2)), p = pal(base);
      ellipse(cx, by, r + 1, ry + 1, p.out);
      for (let x = -r; x <= r; x++) {
        const c = x < -r / 3 ? p.top : x < r / 3 ? p.left : p.right;
        const yb = by + R(ry * Math.sqrt(Math.max(0, 1 - (x * x) / (r * r))));
        rect(cx + x, by - H, 1, yb - (by - H) + 1, c);
      }
      rect(cx - r - 1, by - H, 1, H, p.out); rect(cx + r + 1, by - H, 1, H, p.out);
      if (o.band) rect(cx - r, by - H + o.band, 2 * r + 1, 2, o.bandColor || '#c0392b');
      ellipse(cx, by - H, r, ry, p.line);
      ellipse(cx, by - H, r - 1, Math.max(1, ry - 1), p.top);
    }

    /** Baum; season: fruehling | sommer | herbst | winter (Standard: sommer). */
    function tree(x, y, s, v, season) {
      rect(x - 1, y - 4, 2, 5, '#6b4a2b');
      const cy = y - 4 - s, win = season === 'winter';
      if (v > 0.66) {   // Nadelbaum
        for (let i = 0; i < 3; i++) {
          const w = s + 2 - i * 2, yy = cy + 3 - i * 4;
          poly([[x - w - 1, yy + 4], [x, yy - 4], [x + w + 1, yy + 4]], '#1f4d2b');
          poly([[x - w, yy + 3], [x, yy - 3], [x + w, yy + 3]], '#2f6e3c');
          poly([[x - w, yy + 3], [x, yy - 3], [x, yy + 3]], '#3f8a4a');
          if (win) { line(x - w + 1, yy + 2, x - 1, yy - 2, '#f3f7fa'); line(x, yy - 3, x + w - 2, yy + 1, '#dfe8ee'); }
        }
        if (win) px(x, cy - 9, '#ffffff');
        return;
      }
      if (win) {   // kahler Laubbaum mit Schnee
        line(x, y - 4, x, cy - 2, '#5a3d24'); line(x, cy + 1, x - s, cy - 2, '#5a3d24'); line(x, cy, x + s, cy - 3, '#5a3d24');
        line(x - 1, cy - 1, x - 2, cy - s, '#5a3d24'); line(x + 1, cy - 1, x + 2, cy - s - 1, '#5a3d24');
        px(x - s, cy - 3, '#ffffff'); px(x + s, cy - 4, '#ffffff'); px(x - 2, cy - s - 1, '#ffffff'); px(x + 2, cy - s - 2, '#ffffff'); px(x, cy - 3, '#eef3f7');
        rect(x - 2, y, 5, 1, '#ffffff');
        return;
      }
      const C = season === 'herbst'
        ? [['#7a3d12', '#c0621f', '#e0893a', '#f4b860'], ['#6e2a1a', '#b23a26', '#d6553a', '#f08a6a'], ['#7a5a12', '#c49a24', '#e3be3c', '#f6dc78']][Math.floor(v * 4.5) % 3]
        : season === 'fruehling' ? ['#2b5a30', '#4a9a44', '#62b552', '#9edb7a'] : ['#24502c', '#3d8a3c', '#55a548', '#82c96a'];
      disc(x, cy, s + 1, C[0]);
      disc(x, cy, s, C[1]);
      disc(x - 1, cy - 1, Math.max(1, s - 2), C[2]);
      px(x - 2, cy - 2, C[3]); px(x + 1, cy - s + 1, C[3]);
      if (season === 'fruehling') { px(x + 1, cy - 1, '#ffd6e7'); px(x - s + 1, cy, '#ffffff'); px(x + s - 1, cy + 1, '#ffb7d0'); px(x - 1, cy + s - 1, '#ffd6e7'); }
      if (season === 'herbst') { px(x - 3, y + 1, C[2]); px(x + 2, y, C[1]); }
    }

    const gw = ch => (FONT[ch] ? FONT[ch].length / 5 : 3);
  function textWidth(str, s) { s = s || 1; let w = 0; for (const ch of norm(str)) w += (gw(ch) + 1) * s; return Math.max(0, w - s); }
    function norm(str) { return String(str).toUpperCase().replace(/ß/g, 'SS').replace(/₂/g, '2').replace(/→/g, '>').replace(/[–—]/g, '-'); }
    function text(x, y, str, c, s) {
      s = s || 1; let cx = R(x);
      for (const ch of norm(str)) {
        const g = FONT[ch], w = gw(ch);
        if (g) for (let i = 0; i < g.length; i++) if (g[i] === '1') rect(cx + (i % w) * s, R(y) + Math.floor(i / w) * s, s, s, c);
        cx += (w + 1) * s;
      }
      return cx - x - s;
    }
    /** Beschriftungsschild; liefert seine Box. */
    function plate(cx, y, str, o) {
      o = o || {};
      const s = o.scale || 1, pad = 2 * s, tw = textWidth(str, s), w = tw + 2 * pad + 2, h = 5 * s + 2 * pad + 2, x0 = R(cx - w / 2), y0 = R(y);
      rect(x0 + 1, y0 + h, w, 1, 'rgba(0,0,0,.35)');
      rect(x0, y0, w, h, o.border || '#0d1b2a');
      rect(x0 + 1, y0 + 1, w - 2, h - 2, o.bg || '#1f3447');
      text(x0 + 1 + pad, y0 + 1 + pad, str, o.color || '#f4f1e6', s);
      return [x0, y0, x0 + w, y0 + h];
    }
    function badge(x, y, n) {
      rect(x - 4, y - 5, 9, 11, '#fff8e1');
      rect(x - 3, y - 4, 7, 9, '#6d4c41');
      text(x - 1, y - 2, String(n), '#fff', 1);
    }
    function glyph(name, cx, cy, c, out) {
      const g = GLYPHS[name]; if (!g) return;
      const h = g.length, w = g[0].length, x0 = R(cx - w / 2), y0 = R(cy - h / 2);
      const on = (x, y) => y >= 0 && y < h && x >= 0 && x < w && g[y][x] === '#';
      for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) px(x0 + x, y0 + y, out || '#13202c');
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y)) px(x0 + x, y0 + y, c || '#fff');
    }
    /** Mehrfarbiges Sprite: Zeichen → Farbe, '.' = transparent. */
    function sprite(x, y, rows, colors) {
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = colors[row[i]]; if (c) px(x + i, y + j, c); } });
    }

    return { ctx, rect, px, line, poly, diamond, diamondRing, box, roof, disc, ellipse, cylinder, tree, text, textWidth, plate, badge, glyph, sprite };
  }

  FA.pixel = { create, shade, pal, GLYPHS };
})(globalThis);
