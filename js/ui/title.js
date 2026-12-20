/* Kai unterwegs – Titelbild: Sonnenuntergang über der Ingelheimer Aue, Mainzer Silhouette,
   Kraftwerk und zwei Arbeiter (Azubi und erfahrener Kollege). Pixelart, 384×216 px, ganzzahlig skaliert. */
(function (root) {
  'use strict';
  const FA = root.FA;
  const { h, reducedMotion } = FA.ui;
  const PX = FA.pixel;
  const W = 384, H = 216, HZ = 132;   // Horizont

  const SKY = ['#241640', '#33204f', '#4a2860', '#6b2f6a', '#923a69', '#b94a62', '#d95e55', '#ec7a4c', '#f59a4a', '#fbbd5c', '#ffd77d'];
  function hash(a, b) { let x = (a * 374761393 + b * 668265263) | 0; x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; }

  /* Licht von rechts hinten: rechte Flächen warm, linke kühl-violett */
  const lit = (top, left, right, out) => ({ top, left, right, line: right, out: out || '#1d1030' });
  const P_HALL = lit('#c99a86', '#6d5a7c', '#e9a77d');
  const P_HALL2 = lit('#b68b80', '#5f4f70', '#d8956f');
  const P_BOIL = lit('#d7aa8f', '#75607f', '#f2b385');
  const P_STACK = lit('#efc9a8', '#8a7290', '#ffd2a1');
  const P_GROUND = lit('#a8746a', '#5a3f5c', '#7d5560');

  function sky(P) {
    const band = HZ / SKY.length;
    for (let i = 0; i < SKY.length; i++) {
      const y0 = Math.round(i * band), y1 = Math.round((i + 1) * band);
      P.rect(0, y0, W, y1 - y0, SKY[i]);
      if (i + 1 < SKY.length) for (let x = 0; x < W; x++) if ((x + y1) % 2 === 0) P.px(x, y1 - 1, SKY[i + 1]);   // Dithering
    }
    // Sterne im Violett
    for (let i = 0; i < 40; i++) { const x = Math.floor(hash(i, 1) * W), y = Math.floor(hash(i, 2) * 30); P.px(x, y, i % 5 ? '#6d5a8c' : '#e9dcff'); }
  }
  function sun(P) {
    const cx = 292, cy = HZ - 4, r = 28;
    P.disc(cx, cy, r + 3, '#ffb560');
    P.disc(cx, cy, r, '#ffe38f');
    P.disc(cx - 6, cy - 8, r - 12, '#fff1b8');
    // Retro-Streifen im unteren Sonnenteil
    [8, 13, 17, 21, 24].forEach((k, i) => P.rect(cx - r, cy + k - 4, 2 * r + 1, 1 + (i > 2 ? 1 : 0), SKY[Math.min(SKY.length - 1, 8 + (i % 3))]));
  }
  function clouds(P, t) {
    [[40, 54, 70, '#c2557a'], [160, 70, 90, '#d86a6a'], [250, 44, 60, '#a74a78'], [330, 88, 50, '#ef8a5a']].forEach(([x, y, w, c], i) => {
      const xx = Math.round((x + t * (1.5 + i * 0.5)) % (W + 120)) - 60;
      P.rect(xx, y, w, 2, c); P.rect(xx + 8, y - 2, w - 24, 2, c); P.rect(xx + 4, y + 2, w - 12, 1, PX.shade(c, 0.85));
      P.rect(xx + 10, y - 2, w - 34, 1, '#ffc08a');
    });
  }

  /* Mainzer Silhouette am Horizont (links): Theodor-Heuss-Brücke, Dom, Christuskirche, St. Stephan */
  function mainz(P) {
    const C = '#4a2a5c', D = '#3a2050', base = HZ;
    // Dächer
    for (let x = 0; x < 236; x += 7) { const hgt = 3 + Math.floor(hash(x, 7) * 7); P.rect(x, base - hgt, 6 + Math.floor(hash(x, 8) * 3), hgt, hash(x, 9) < 0.5 ? C : D); if (hash(x, 4) < 0.35) P.px(x + 2, base - hgt + 2, '#ffcf6a'); }
    // Christuskirche: Kuppel mit Laterne
    P.rect(46, base - 14, 18, 14, C); P.rect(50, base - 19, 10, 5, C); P.disc(55, base - 21, 7, C); P.rect(54, base - 32, 3, 5, C); P.px(55, base - 34, C);
    P.rect(42, base - 18, 3, 18, C); P.rect(65, base - 18, 3, 18, C);
    // Dom St. Martin: Langhaus, Westturm mit Stufen und Spitze, Osttürme
    P.rect(98, base - 14, 46, 14, D); P.poly([[98, base - 14], [121, base - 22], [144, base - 14]], D);
    P.rect(100, base - 30, 12, 30, D); P.rect(102, base - 38, 8, 8, D); P.rect(103, base - 43, 6, 5, D); P.poly([[102, base - 43], [106, base - 56], [110, base - 43]], D); P.px(106, base - 57, '#ffcf6a');
    P.rect(121, base - 24, 8, 10, D); P.poly([[120, base - 24], [125, base - 31], [130, base - 24]], D);
    [136, 146].forEach(x => { P.rect(x, base - 26, 5, 26, D); P.poly([[x - 1, base - 26], [x + 2, base - 36], [x + 6, base - 26]], D); });
    // St. Stephan
    P.rect(188, base - 26, 7, 26, C); P.poly([[187, base - 26], [191, base - 36], [196, base - 26]], C);
    // Theodor-Heuss-Brücke über den Rhein (Bögen)
    P.rect(0, base + 3, 96, 2, D);
    for (let i = 0; i < 4; i++) { const x0 = i * 24; for (let k = 0; k <= 24; k++) { const yy = Math.round(Math.sin(Math.PI * k / 24) * 5); P.px(x0 + k, base + 3 - yy, D); } P.rect(x0, base + 3, 2, 5, D); }
  }
  function water(P, t) {
    const cols = ['#5a2e64', '#6e3768', '#86406a', '#9b4a68'];
    for (let y = HZ; y < 182; y++) P.rect(0, y, W, 1, cols[Math.min(3, Math.floor((y - HZ) / 7))]);
    // Sonnenspiegelung
    for (let y = HZ + 2; y < 158; y += 2) {
      const w = 6 + Math.round((y - HZ) * 0.9), ph = Math.sin(t * 2 + y) * 3;
      for (let k = 0; k < 3; k++) { const x = 292 - w / 2 + k * w / 3 + ph + hash(y, k) * 6; P.rect(x, y, Math.max(2, w / 5), 1, k === 1 ? '#ffe38f' : '#f5a35a'); }
    }
    for (let i = 0; i < 30; i++) { const x = (hash(i, 3) * W + t * 6) % W, y = HZ + 3 + Math.floor(hash(i, 5) * 24); P.rect(x, y, 3, 1, '#b35d72'); }
  }

  /* Kraftwerk im Mittelgrund (rechts), Frontalansicht; Licht von rechts */
  const GY = 176, OUTC = '#1d1030', KMW_RED = '#e30613', KMW_GREY = '#4d4d4d';   // Markenrot laut kmw-ag.de
  /* KMW-Logo in höherer Pixelauflösung: Buchstaben als Bitmaps, K rot, MW dunkelgrau.
   * 'X' = Vollfarbe, 'x' = Kantenglättung (halbe Deckkraft), '.' = leer. */
  const LOGO_GLYPHS = {
    K: ['XX....XX', 'XX...XXx', 'XX..XXx.', 'XX.XXx..', 'XXXXx...', 'XXXXX...', 'XXx.XX..', 'XX..xXX.', 'XX...xXX', 'XX....XX'],
    M: ['XX......XX', 'XXX....XXX', 'XXXX..XXXX', 'XXxXXXXxXX', 'XX.xXXx.XX', 'XX..xx..XX', 'XX......XX', 'XX......XX', 'XX......XX', 'XX......XX'],
    W: ['XX........XX', 'XX........XX', 'XX........XX', 'XX...xx...XX', 'XX..xXXx..XX', 'XX..XXXX..XX', 'XXxXXxxXXxXX', 'XXXXx..xXXXX', 'XXXx....xXXX', 'XXx......xXX']
  };
  function logoHD(P, x, y, measureOnly) {
    let cx = x;
    ['K', 'M', 'W'].forEach((ch, i) => {
      const g = LOGO_GLYPHS[ch], col = i === 0 ? KMW_RED : KMW_GREY, soft = i === 0 ? 'rgba(227,6,19,.45)' : 'rgba(77,77,77,.45)';
      if (!measureOnly) g.forEach((row, r) => [...row].forEach((c, k) => { if (c === 'X') P.px(cx + k, y + r, col); else if (c === 'x') P.px(cx + k, y + r, soft); }));
      cx += g[0].length + 2;
    });
    return cx - x - 2;
  }

  function bld(P, x, top, w, c) {
    const hh = GY - top;
    P.rect(x - 1, top - 1, w + 2, hh + 1, OUTC);
    P.rect(x, top, w, hh, c);
    P.rect(x, top, w, 2, PX.shade(c, 1.18));                       // Attika
    P.rect(x, top + 2, 1, hh - 2, PX.shade(c, 0.78));              // Schattenkante
    P.rect(x + w - 2, top + 2, 2, hh - 2, PX.shade(c, 1.22));      // Sonnenkante
    P.rect(x, GY - 3, w, 3, PX.shade(c, 0.7));                     // Sockel
    return { x, top, w };
  }
  function stack(P, cx, top, w0, w1, c, t) {
    for (let y = top; y < GY; y++) {
      const w = Math.round(w0 + (y - top) / (GY - top) * (w1 - w0)), x = Math.round(cx - w / 2);
      P.rect(x - 1, y, w + 2, 1, OUTC); P.rect(x, y, w, 1, c);
      P.px(x, y, PX.shade(c, 0.75)); P.rect(x + w - 2, y, 2, 1, PX.shade(c, 1.15));
      if ((y - top) % 12 === 10) P.rect(x, y, w, 2, '#9a7a8e');
    }
    P.rect(Math.round(cx - w0 / 2) - 1, top - 1, w0 + 2, 1, OUTC);
    [top + 6, top + 34].forEach(y => { const w = Math.round(w0 + (y - top) / (GY - top) * (w1 - w0)) + 4, x = Math.round(cx - w / 2);   // Bühnen mit Geländer
      P.rect(x, y, w, 1, '#4a3550'); for (let k = 0; k < w; k += 2) P.px(x + k, y - 1, '#4a3550'); P.rect(x, y - 2, w, 1, '#4a3550'); });
    P.px(Math.round(cx), top - 2, (Math.floor(t * 1.5) % 2) ? '#ff3b30' : '#7a1a14');
    return [Math.round(cx), top - 1];
  }
  function plant(P, t, steamAt) {
    // Kaimauer und Werksfläche
    P.poly([[136, GY + 6], [150, GY], [384, GY], [384, 216], [136, 216]], '#6a4458');
    P.rect(150, GY, 234, 1, '#8a5a6a');
    // Strommast (hinten)
    const mx = 368, my = GY; P.line(mx - 6, my, mx - 1, my - 46, '#3a2850'); P.line(mx + 6, my, mx + 1, my - 46, '#3a2850');
    [-38, -30, -22].forEach(k => P.line(mx - 9 + (k + 46) / 6, my + k, mx + 9 - (k + 46) / 6, my + k, '#3a2850'));
    for (let k = -46; k < -4; k += 6) { P.line(mx - 5, my + k + 6, mx + 1, my + k, '#3a2850'); }
    // Schornsteine (hinten)
    steamAt.push(stack(P, 286, 62, 8, 12, '#efc9a8', t));
    const s2 = stack(P, 350, 86, 6, 9, '#efc9a8', t);
    P.rect(s2[0] - 3, 86, 7, 4, '#8fbf6a'); steamAt.push(s2);
    // Tanks
    [[198, 146], [217, 150]].forEach(([x, top]) => {
      bld(P, x, top, 16, '#c79486');
      P.ellipse(x + 8, top, 8, 2, '#d9a99a'); P.rect(x + 2, top + 8, 12, 1, '#a86a6a'); P.rect(x + 2, top + 18, 12, 1, '#a86a6a');
      for (let y = top + 2; y < GY - 3; y += 2) P.px(x + 13, y, '#6d4a5c');   // Steigleiter
    });
    // Treppenturm
    const st = bld(P, 300, 116, 9, '#f08a3c');
    for (let y = st.top + 4; y < GY - 6; y += 6) { P.line(st.x + 1, y + 5, st.x + 7, y, '#7a3a1d'); P.px(st.x + 4, y + 2, '#ffd27a'); }
    // Kesselhaus mit Fensterraster und Lisenen
    const bo = bld(P, 309, 106, 30, '#d7aa8f');
    for (let r = 0; r < 9; r++) for (let q = 0; q < 4; q++) P.rect(bo.x + 3 + q * 7, bo.top + 6 + r * 7, 3, 3, hash(r, q) < 0.4 ? '#ffd27a' : '#8a6070');
    [bo.x + 8, bo.x + 15, bo.x + 22].forEach(x => P.rect(x, bo.top + 3, 1, GY - bo.top - 6, '#c4977f'));
    P.rect(bo.x + 4, bo.top - 4, 8, 3, '#9a8a98'); P.rect(bo.x + 18, bo.top - 3, 6, 2, '#9a8a98');   // Dachaufbauten
    // Maschinenhaus mit KMW-Schriftzug
    const ha = bld(P, 230, 136, 70, '#c99a86');
    P.poly([[229, 136], [265, 130], [301, 136]], OUTC); P.poly([[231, 135], [265, 131], [299, 135]], '#b08478');   // flaches Satteldach
    for (let k = 0; k < 12; k++) P.rect(ha.x + 3 + k * 5.5, 140, 4, 3, hash(k, 9) < 0.55 ? '#ffd27a' : '#8a6070');   // Lichtband
    P.rect(ha.x + 2, 145, ha.w - 4, 1, '#a57868');
    [[238, 128], [252, 127], [278, 127]].forEach(([x, y]) => { P.rect(x - 1, y - 1, 7, 4, OUTC); P.rect(x, y, 5, 3, '#9a8a98'); P.rect(x + 3, y, 2, 3, '#c9a090'); });   // Dachlüfter
    // KMW-Logo als eigene Pixelgrafik (10 px hoch, 2 px Strichstärke) statt der 3×5-Schrift
    const sw = logoHD(P, 0, 0, true), sx = ha.x + 40 - Math.round(sw / 2);
    P.rect(sx - 4, 147, sw + 8, 17, OUTC); P.rect(sx - 3, 148, sw + 6, 15, '#fbf3ec'); P.rect(sx - 3, 148, sw + 6, 1, '#ffffff'); P.rect(sx + sw + 1, 149, 2, 13, '#efe4d8');
    logoHD(P, sx, 150);
    P.rect(sx - 3, 161, sw + 6, 2, KMW_RED);
    P.rect(ha.x + 5, 151, 14, GY - 154, '#8a6a70');                         // Rolltor
    for (let y = 153; y < GY - 3; y += 2) P.rect(ha.x + 5, y, 14, 1, '#7a5a62');
    P.rect(ha.x + 5, 151, 14, 1, '#d4ac0d'); P.rect(ha.x + 61, 158, 5, GY - 161, '#5f4f70'); P.px(ha.x + 64, 166, '#d4ac0d');   // Tür
    P.rect(ha.x + 61, 155, 5, 1, '#ffd27a');
    // zweite Halle
    const h2 = bld(P, 339, 150, 38, '#b68b80');
    for (let k = 0; k < 6; k++) P.rect(h2.x + 3 + k * 6, 155, 3, 3, hash(k, 4) < 0.5 ? '#ffd27a' : '#7a5468');
    P.rect(h2.x + 4, 162, 10, GY - 165, '#7a5a62'); for (let y = 164; y < GY - 3; y += 2) P.rect(h2.x + 4, y, 10, 1, '#6a4a56');
    // Rohrbrücke (Fernwärme Vorlauf/Rücklauf) zum Maschinenhaus
    P.rect(206, 158, 24, 2, '#e74c3c'); P.rect(206, 161, 24, 2, '#3498db');
    P.rect(206, 158, 24, 1, '#ff7a6a'); P.rect(206, 161, 24, 1, '#6fb8ea');
    P.rect(213, 157, 2, 7, '#4a3550'); P.rect(225, 157, 2, 7, '#4a3550');   // Flansche
  }
  function steam(P, t, pts) {
    pts.forEach(([x, y], j) => {
      for (let k = 0; k < 5; k++) {
        const ph = (t * 0.18 + k / 5 + j * 0.37) % 1, r = 2 + Math.round(ph * 6), yy = y - 4 - ph * 46, xx = x - ph * 26 + Math.sin(ph * 6 + j) * 2;
        P.disc(xx, yy, r + 1, '#c86d84'); P.disc(xx - 1, yy - 1, r, ph < 0.5 ? '#ffd0b0' : '#f0a7a0');
      }
    });
  }

  /* Vordergrund: Werksboden mit Betonplatten, Fugen laufen zur Sonne */
  function foreground(P) {
    P.rect(0, 180, W, H - 180, '#7b4f5a');
    P.rect(0, 180, W, 1, '#a46f6c');
    [184, 189, 196, 205].forEach((y, i) => P.rect(0, y, W, 1, i % 2 ? '#6e4550' : '#8c5d63'));
    const vx = 292, vy = HZ - 4;
    for (let bx = -400; bx < W + 400; bx += 46) {
      const f0 = (180 - vy) / (H - vy);
      P.line(Math.round(vx + (bx - vx) * f0), 181, bx, H - 1, '#6e4550');
    }
    for (let x = 0; x < W; x += 12) P.rect(x, 210, 7, 2, '#e0a63a');   // gelbe Markierung
  }

  /* Arbeiter (ca. 49 px hoch): erst Grundformen mit dunkler Kontur, dann Details und Lichtkante von rechts */
  function worker(P, x, y, o) {
    const OUT = '#2a1530', S = '#f0b38f', Sd = '#c98468', RIM = '#ffd9a8';
    const lite = c => PX.shade(c, 1.35), dark = c => PX.shade(c, 0.75);
    P.poly([[x - 3, y], [x - 50, y + 4], [x - 48, y + 8], [x + 7, y + 2]], 'rgba(40,10,40,.35)');   // langer Schatten
    const parts = [], R = (dx, dy, w, hh, c) => parts.push([x + dx, y + dy, w, hh, c]);
    const sleeve = o.sleeve || o.body;
    R(-7, -4, 6, 4, '#3b2a24'); R(1, -4, 6, 4, '#3b2a24');               // Stiefel
    R(-6, -18, 6, 14, o.pants); R(0, -18, 6, 14, o.pants);               // Beine
    R(-8, -34, 16, 17, o.body);                                          // Rumpf
    if (o.item === 'wrench') {                                           // Gabelschlüssel, nach oben gehalten
      R(-10, -16, 2, 3, '#b8c2cc');
      for (let i = 0; i < 6; i++) R(-12 - i, -20 - i * 2, 2, 3, '#b8c2cc');
      R(-21, -36, 2, 4, '#b8c2cc'); R(-17, -36, 2, 4, '#b8c2cc'); R(-21, -32, 6, 2, '#b8c2cc');
    }
    R(-11, -33, 3, 14, sleeve); R(-11, -19, 3, 3, S);                    // linker Arm
    if (o.point) { R(8, -33, 3, 5, sleeve); R(10, -36, 3, 3, sleeve); R(12, -39, 3, 3, sleeve); R(14, -42, 3, 3, sleeve); R(16, -45, 3, 3, S); R(18, -47, 1, 2, S); }
    else { R(8, -33, 3, 14, sleeve); R(8, -19, 3, 3, S); }
    R(-2, -35, 4, 2, Sd);                                                // Hals
    R(-5, -41, 1, 3, S); R(5, -41, 1, 3, S);                             // Ohren
    R(-4, -44, 9, 10, S);                                                // Kopf
    R(-4, -49, 9, 1, o.helmet); R(-5, -48, 11, 3, o.helmet); R(-7, -45, 15, 2, o.helmet);   // Helm
    if (o.item === 'clipboard') R(-17, -27, 8, 11, '#8d6e63');
    parts.forEach(([px, py, w, hh]) => P.rect(px - 1, py - 1, w + 2, hh + 2, OUT));
    parts.forEach(([px, py, w, hh, c]) => P.rect(px, py, w, hh, c));

    // Stiefel: Sohle, Schutzkappe, Schnürung
    [-7, 1].forEach(dx => { P.rect(x + dx, y - 1, 6, 1, '#1a1014'); P.rect(x + dx + 4, y - 3, 2, 1, '#7a5a48'); P.px(x + dx + 2, y - 4, '#c9b79a'); });
    // Hose: Mittelnaht, Knie, Taschen, Lichtkante
    P.rect(x - 1, y - 17, 1, 12, dark(o.pants)); P.rect(x + 5, y - 17, 1, 13, lite(o.pants));
    if (o.knee) { P.rect(x - 6, y - 11, 5, 3, dark(o.pants)); P.rect(x, y - 11, 5, 3, dark(o.pants)); P.rect(x - 6, y - 11, 5, 1, '#5b6b7c'); P.rect(x, y - 11, 5, 1, '#5b6b7c'); }
    else { P.rect(x - 6, y - 14, 3, 4, dark(o.pants)); P.rect(x - 6, y - 14, 3, 1, lite(o.pants)); }
    if (o.stripe) { P.rect(x - 6, y - 7, 5, 1, '#f39c12'); P.rect(x, y - 7, 5, 1, '#f39c12'); P.rect(x - 6, y - 6, 5, 1, '#e8eef2'); P.rect(x, y - 6, 5, 1, '#e8eef2'); }
    // Gürtel
    P.rect(x - 8, y - 19, 16, 2, '#3a2a20'); P.rect(x - 1, y - 19, 2, 2, '#d4ac0d');
    if (o.vest) { P.rect(x - 11, y - 21, 4, 5, '#7a4a2a'); P.rect(x - 11, y - 21, 4, 1, '#9b6a40'); P.rect(x - 10, y - 24, 1, 3, '#b0b8c0'); }   // Werkzeugtasche
    else { P.rect(x + 5, y - 20, 3, 3, '#f1c40f'); P.px(x + 6, y - 19, '#2a1530'); }   // Maßband

    // Oberkörper
    P.rect(x + 7, y - 33, 1, 14, lite(o.body));
    if (o.vest) {
      P.rect(x - 8, y - 34, 16, 15, o.vest); P.rect(x - 1, y - 34, 3, 15, o.body);
      P.px(x, y - 32, '#9aa3ad'); P.px(x, y - 29, '#9aa3ad'); P.px(x, y - 26, '#9aa3ad');   // Hemdknöpfe
      P.rect(x - 3, y - 34, 2, 2, '#5d6778'); P.rect(x + 2, y - 34, 2, 2, '#5d6778');       // Kragen
      [-27, -23].forEach(dy => { P.rect(x - 8, y + dy, 7, 1, '#e8eef2'); P.rect(x + 2, y + dy, 6, 1, '#e8eef2'); });
      P.rect(x + 7, y - 34, 1, 15, '#ffc07a');
      P.rect(x + 3, y - 32, 4, 3, '#f4f1e6'); P.rect(x + 3, y - 32, 4, 1, '#2e6fb5');           // Namensschild
      P.rect(x - 7, y - 31, 3, 3, dark(o.vest)); P.px(x - 6, y - 33, '#c0392b'); P.px(x - 6, y - 32, '#c0392b');   // Tasche mit Stift
    } else {
      P.rect(x - 3, y - 34, 6, 1, '#d0d6de');                                       // T-Shirt-Kragen
      P.rect(x - 6, y - 34, 2, 10, lite(o.body)); P.rect(x + 4, y - 34, 2, 10, lite(o.body));   // Latzträger
      P.px(x - 5, y - 26, '#d4ac0d'); P.px(x + 5, y - 26, '#d4ac0d');
      P.rect(x - 3, y - 30, 6, 4, dark(o.body)); P.rect(x - 3, y - 30, 6, 1, lite(o.body));    // Brusttasche
      P.rect(x - 2, y - 29, 2, 2, KMW_RED); P.px(x + 1, y - 31, '#ecf0f1');                  // KMW-Patch, Stift
      P.rect(x - 8, y - 23, 16, 1, '#f39c12'); P.rect(x - 8, y - 22, 16, 1, '#e8eef2');
    }
    // Ärmel: Bündchen und Lichtkante
    P.rect(x - 11, y - 20, 3, 1, dark(sleeve));
    if (o.point) { P.rect(x + 15, y - 42, 1, 3, lite(sleeve)); P.rect(x + 13, y - 39, 1, 3, lite(sleeve)); P.px(x + 18, y - 45, RIM); }
    else { P.rect(x + 10, y - 33, 1, 13, lite(sleeve)); P.rect(x + 8, y - 20, 3, 1, dark(sleeve)); P.px(x + 10, y - 18, RIM); }

    // Gesicht
    P.rect(x - 4, y - 44, 1, 10, Sd); P.rect(x + 4, y - 43, 1, 8, '#ffd2b0'); P.px(x + 5, y - 40, RIM);
    P.px(x - 5, y - 40, Sd);
    if (o.beard) {
      P.rect(x - 3, y - 41, 3, 1, o.hair); P.rect(x + 1, y - 41, 3, 1, o.hair);               // buschige Brauen
      P.px(x - 2, y - 39, '#2a1530'); P.px(x + 2, y - 39, '#2a1530');
      P.px(x - 3, y - 39, '#e8eef2'); P.px(x + 3, y - 39, '#e8eef2');
      P.rect(x - 2, y - 43, 5, 1, Sd); P.px(x - 4, y - 38, Sd); P.px(x + 4, y - 38, Sd);       // Falten
      P.px(x, y - 38, Sd); P.px(x, y - 37, Sd);
      P.rect(x - 3, y - 36, 7, 1, o.hair); P.rect(x - 4, y - 35, 9, 2, o.hair); P.rect(x - 2, y - 34, 5, 1, o.hair);
      P.rect(x - 1, y - 35, 3, 1, '#8a5a4a'); P.px(x + 3, y - 35, '#ffffff');
      P.rect(x - 5, y - 44, 2, 4, o.hair); P.rect(x + 4, y - 44, 2, 3, o.hair);
    } else {
      P.rect(x - 4, y - 44, 9, 1, o.hair); P.rect(x - 4, y - 43, 3, 1, o.hair); P.rect(x - 5, y - 43, 1, 3, o.hair);
      P.rect(x - 2, y - 41, 2, 1, dark(o.hair)); P.rect(x + 2, y - 41, 2, 1, dark(o.hair));
      P.px(x - 1, y - 39, '#2a1530'); P.px(x + 3, y - 39, '#2a1530'); P.px(x - 2, y - 39, '#ffffff'); P.px(x + 2, y - 39, '#ffffff');
      P.px(x + 1, y - 37, Sd);
      P.px(x - 3, y - 37, '#d98a6a'); P.px(x + 4, y - 37, '#d98a6a');                       // Sommersprossen
      P.rect(x - 1, y - 35, 4, 1, '#a0523d'); P.px(x - 2, y - 36, '#a0523d'); P.px(x + 3, y - 36, '#a0523d');   // Lächeln
      P.px(x - 5, y - 39, o.helmet); P.px(x - 5, y - 38, '#2a1530'); P.px(x + 5, y - 39, o.helmet);            // Kinnriemen
    }

    // Helm: Grat, Glanz, Krempe, KMW-Logo
    P.rect(x, y - 49, 1, 4, dark(o.helmet)); P.rect(x + 2, y - 48, 2, 2, '#ffffff'); P.px(x + 4, y - 47, lite(o.helmet));
    P.rect(x - 7, y - 44, 15, 1, dark(o.helmet)); P.rect(x + 6, y - 45, 2, 1, lite(o.helmet));
    P.rect(x - 4, y - 47, 2, 2, KMW_RED);
    if (o.goggles) { P.rect(x - 4, y - 46, 8, 1, '#2a1530'); P.rect(x - 3, y - 47, 3, 1, '#7fd3ff'); P.rect(x + 1, y - 47, 3, 1, '#7fd3ff'); }

    // Gegenstände
    if (o.item === 'wrench') {   // Glanz, Maulöffnung
      for (let i = 0; i < 6; i++) P.px(x - 11 - i, y - 20 - i * 2, '#eef3f7');
      P.px(x - 20, y - 36, '#eef3f7'); P.px(x - 16, y - 36, '#eef3f7'); P.rect(x - 21, y - 31, 6, 1, '#8a96a3');
      P.px(x - 9, y - 14, '#eef3f7');
    }
    if (o.item === 'clipboard') {
      P.rect(x - 16, y - 25, 6, 8, '#f4f1e6'); P.rect(x - 15, y - 27, 4, 2, '#b0b8c0');
      [-23, -21, -19].forEach(dy => P.rect(x - 15, y + dy, 4, 1, '#7f8c8d')); P.px(x - 15, y - 23, '#27ae60');
      P.rect(x - 11, y - 20, 3, 3, S);
    }
  }
  function people(P) {
    worker(P, 150, 200, { helmet: '#f4d35e', body: '#2e6fb5', pants: '#24548a', hair: '#7a4a28', stripe: true, knee: true, goggles: true, item: 'wrench' });   // Azubi
    worker(P, 186, 202, { helmet: '#f4f6f7', body: '#3b4252', pants: '#2b3140', vest: '#f08a24', beard: true, hair: '#d9d9d9', item: 'clipboard', point: true });   // erfahrener Kollege
  }
  function birds(P, t) {
    for (let i = 0; i < 4; i++) {
      const x = (60 + i * 18 + t * 10) % (W + 40) - 20, y = 60 + i * 4 + Math.round(Math.sin(t * 2 + i) * 2), up = Math.floor(t * 5 + i) % 2;
      P.px(x - 2, y - up, '#2a1638'); P.px(x - 1, y + 1 - up, '#2a1638'); P.px(x, y, '#2a1638'); P.px(x + 1, y + 1 - up, '#2a1638'); P.px(x + 2, y - up, '#2a1638');
    }
  }

  /* Windrad links im Vordergrund, Licht von rechts */
  function windTurbine(P, t) {
    const x = 28, base = 183, hub = 82;
    P.poly([[x - 2, base], [x - 34, base + 5], [x - 30, base + 7], [x + 3, base + 1]], 'rgba(40,10,40,.3)');
    for (let y = hub; y < base; y++) {
      const w = 3 + Math.round((y - hub) / (base - hub) * 3), x0 = x - Math.floor(w / 2);
      P.px(x0 - 1, y, '#1d1030'); P.px(x0 + w, y, '#1d1030');
      P.rect(x0, y, w, 1, '#e6c9c0'); P.px(x0, y, '#8a7290'); P.px(x0 + w - 1, y, '#ffd2a1');
    }
    P.rect(x - 3, base - 3, 7, 3, '#5a3f5c'); P.rect(x - 3, base - 3, 7, 1, '#7d5560');
    // Gondel
    P.rect(x - 4, hub - 3, 11, 5, '#1d1030'); P.rect(x - 3, hub - 2, 9, 3, '#e6c9c0'); P.rect(x - 3, hub - 2, 9, 1, '#ffd2a1'); P.rect(x - 3, hub, 3, 1, '#8a7290');
    P.px(x + 3, hub - 4, (Math.floor(t * 1.2) % 2) ? '#ff3b30' : '#7a1a14');
    // Rotorblätter
    const a = t * 0.9, L = 33;
    for (let k = 0; k < 3; k++) {
      const an = a + k * 2.0944, ex = x + Math.cos(an) * L, ey = hub + Math.sin(an) * L;
      const nx = -Math.sin(an), ny = Math.cos(an);
      P.poly([[x + nx * 2.5, hub + ny * 2.5], [ex + nx * 0.8, ey + ny * 0.8], [ex - nx * 0.6, ey - ny * 0.6], [x - nx * 1.5, hub - ny * 1.5]], '#1d1030');
      P.poly([[x + nx * 1.8, hub + ny * 1.8], [ex + nx * 0.3, ey + ny * 0.3], [ex, ey], [x - nx * 0.8, hub - ny * 0.8]], '#f2ddd2');
      P.line(Math.round(x), hub, Math.round(ex), Math.round(ey), '#fbeee6');
      P.px(Math.round(x + Math.cos(an) * (L - 3)), Math.round(hub + Math.sin(an) * (L - 3)), KMW_RED);
    }
    P.disc(x, hub, 3, '#1d1030'); P.disc(x, hub, 2, '#fbeee6'); P.px(x + 1, hub - 1, '#ffd2a1');
  }
  /* Überwachungsdrohne kreist über dem Kraftwerk */
  function drone(P, t) {
    const x = Math.round(302 + Math.sin(t * 0.55) * 38), y = Math.round(46 + Math.sin(t * 1.1) * 6), spin = Math.floor(t * 12) % 2;
    // Arme und Rotoren
    [[-7, -1], [6, -1]].forEach(([dx, dy]) => {
      P.rect(x + (dx < 0 ? dx + 1 : 2), y + dy + 1, 4, 1, '#2a2f3a');
      const rx = x + dx; P.rect(rx - 1, y + dy - 1, 3, 2, '#2a2f3a');
      if (spin) P.rect(rx - 4, y + dy - 2, 9, 1, 'rgba(240,230,230,.75)'); else { P.rect(rx - 2, y + dy - 2, 5, 1, 'rgba(240,230,230,.85)'); P.px(rx - 4, y + dy - 2, 'rgba(240,230,230,.4)'); P.px(rx + 4, y + dy - 2, 'rgba(240,230,230,.4)'); }
    });
    // Rumpf mit Lichtkante, Kamera, LEDs
    P.rect(x - 4, y - 1, 9, 4, '#1d1030'); P.rect(x - 3, y, 7, 2, '#4a505e'); P.rect(x - 3, y, 7, 1, '#6d7585'); P.px(x + 3, y, '#ffb07a');
    P.rect(x - 1, y + 3, 3, 2, '#1d1030'); P.px(x, y + 4, '#4cc9f0');
    P.px(x - 4, y + 2, (Math.floor(t * 3) % 2) ? '#ff3b30' : '#5a1010'); P.px(x + 4, y + 2, (Math.floor(t * 3) % 2) ? '#3be06b' : '#104a20');
    P.rect(x - 2, y + 5, 1, 2, '#2a2f3a'); P.rect(x + 2, y + 5, 1, 2, '#2a2f3a');   // Kufen
  }

  function render(ctx, t) {
    const P = PX.create(ctx);
    ctx.clearRect(0, 0, W, H);
    sky(P); sun(P); clouds(P, t); birds(P, t); mainz(P); water(P, t);
    const steamAt = [];
    plant(P, t, steamAt); steam(P, t, steamAt);
    drone(P, t);
    foreground(P); windTurbine(P, t); people(P);
    // warmes Licht über allem
    ctx.fillStyle = 'rgba(255,140,80,.06)'; ctx.fillRect(0, 0, W, H);
  }

  /** Zeigt das Titelbild, bis gestartet wird. */
  function show() {
    return new Promise(resolve => {
      const cv = h('canvas', { width: W, height: H, class: 'title-canvas', role: 'img', 'aria-label': 'Titelbild: Ein Auszubildender mit Schraubenschlüssel und ein erfahrener Kollege vor einem Kraftwerk der KMW im Sonnenuntergang, im Hintergrund die Mainzer Silhouette mit Dom' });
      const btn = h('button', { class: 'btn primary title-start', type: 'button' }, 'Los geht\u2019s');
      const box = h('div', { class: 'title-screen' }, cv,
        h('div', { class: 'title-text' },
          h('h1', { class: 'title-name' }, 'Kai unterwegs'),
          h('p', { class: 'title-sub' }, 'Das KI-Lernspiel der Kraftwerke Mainz-Wiesbaden'),
          btn,
          h('p', { class: 'title-hint' }, 'Klick, Enter oder Leertaste')));
      document.body.append(box);
      const ctx = cv.getContext('2d');
      let raf = 0, last = 0; const t0 = performance.now();
      const loop = now => { if (now - last > 90) { last = now; render(ctx, reducedMotion() ? 0 : Math.max(0, now - t0) / 1000); } raf = requestAnimationFrame(loop); };
      render(ctx, 0);
      if (!reducedMotion()) raf = requestAnimationFrame(loop);
      const go = () => {
        cancelAnimationFrame(raf); document.removeEventListener('keydown', onKey);
        box.classList.add('leaving');
        setTimeout(() => { box.remove(); resolve(); }, reducedMotion() ? 0 : 350);
      };
      const onKey = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
      btn.addEventListener('click', go);
      document.addEventListener('keydown', onKey);
      setTimeout(() => btn.focus(), 50);
    });
  }

  FA.ui.title = { show, render, W, H };
})(globalThis);
