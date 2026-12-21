/* Kai macht Karriere – Pixelszenen für Ruhestands-Enden, Spätfolgen, Kollegen-Netzwerk und Kapitelkarten. */
(function (root) {
  'use strict';
  const FA = root.FA;
  const S = FA.ui.scenes, K = S.kit;
  const { fig, kid, room, outdoor, cloud, sun, heart, window_, sign, confetti, shadow, plant, lite, dark,
    logo, logoPlate, kiChip, arrowR, dither, photo, mug, turbine, skyline, balloon, table, MW_GREY,
    W, H, FLOOR, FEET, OUT, KMW_RED, AZUBI, MEISTER, CHEF, ME, A } = K;
  const blink = (t, f) => Math.floor((t || 0) * (f || 2)) % 2;
  const SENIOR = A(MEISTER, { helmet: null, top: 'shirt', body: '#c0703a' });

  /* ---------- Ruhestands-Enden ---------- */
  S.register('end-garten', (ctx, P, t) => {
    outdoor(P, ['#5aa8e0', '#6eb8ec', '#8fcbf2', '#b0dcf6', '#d2ecfa'], '#6fbf4f', { t, skyline: [118, '#a9bfd1'], turbines: [[168, 20], [184, 16]] });
    sun(P, 92, 12); cloud(P, 128, 10, 24);
    // Gartenzaun im Hintergrund
    P.rect(58, 52, W - 58, 1, '#e9e2d0'); P.rect(58, 56, W - 58, 1, '#e9e2d0');
    for (let x = 60; x < W; x += 5) { P.rect(x, 49, 2, 11, '#f4efe2'); P.px(x, 48, '#f4efe2'); P.rect(x + 1, 50, 1, 10, '#d8d0bc'); }
    // Laube: Holzhaus mit Satteldach, Veranda, Fenster mit Blumenkasten und Gardine
    const lx = 6, ly = 30, lw = 42, lh = 38;
    P.rect(lx + 3, ly + lh, lw + 4, 2, 'rgba(0,0,0,.2)');
    P.rect(lx - 1, ly - 1, lw + 2, lh + 2, '#5a3d24'); P.rect(lx, ly, lw, lh, '#c4925c');
    for (let y = ly + 3; y < ly + lh; y += 4) { P.rect(lx, y, lw, 1, '#a8774a'); P.rect(lx, y + 1, lw, 1, '#d4a46e'); }   // Stülpschalung
    P.rect(lx + lw - 4, ly, 4, lh, 'rgba(70,40,20,.22)');
    // Dach mit Schindeln und Ortgang
    P.poly([[lx - 6, ly + 1], [lx + lw / 2, ly - 18], [lx + lw + 6, ly + 1]], '#2b4a35');
    P.poly([[lx - 4, ly], [lx + lw / 2, ly - 16], [lx + lw + 4, ly]], '#3a7a4f');
    for (let r = 0; r < 4; r++) { const yy = ly - 13 + r * 4, half = Math.round((yy - (ly - 16)) * (lw / 2 + 4) / 16); for (let x = lx + lw / 2 - half + (r % 2) * 2; x < lx + lw / 2 + half; x += 4) P.rect(x, yy, 3, 1, '#2f6a42'); }
    P.line(lx + lw / 2, ly - 16, lx + lw + 4, ly, '#5aa070');
    P.poly([[lx + lw / 2 - 5, ly - 4], [lx + lw / 2, ly - 9], [lx + lw / 2 + 5, ly - 4]], '#a8774a'); P.disc(lx + lw / 2, ly - 5, 1, '#5a3d24');   // Giebelluke
    // KMW-Wimpel auf dem First
    P.rect(lx + lw / 2, ly - 26, 1, 10, '#5a3d24');
    { const f = blink(t, 2); P.poly([[lx + lw / 2 + 1, ly - 26], [lx + lw / 2 + 9, ly - 24 + f], [lx + lw / 2 + 1, ly - 22]], KMW_RED); P.px(lx + lw / 2 + 2, ly - 25, '#ff6b5b'); }
    // Tür mit Fensterchen und Klinke, Fenster mit Gardine und Blumenkasten
    P.rect(lx + 7, ly + 14, 12, 24, '#5a3d24'); P.rect(lx + 8, ly + 15, 10, 23, '#7a5234'); P.rect(lx + 8, ly + 15, 1, 23, '#8e6440');
    P.rect(lx + 10, ly + 17, 6, 5, '#8fd3ff'); P.px(lx + 10, ly + 17, '#e6f6ff'); P.rect(lx + 13, ly + 17, 1, 5, '#5a3d24');
    P.rect(lx + 16, ly + 27, 2, 1, '#f1c40f');
    P.rect(lx + 24, ly + 12, 14, 11, '#5a3d24'); P.rect(lx + 25, ly + 13, 12, 9, '#8fd3ff'); P.rect(lx + 30, ly + 13, 1, 9, '#5a3d24'); P.rect(lx + 25, ly + 17, 12, 1, '#5a3d24');
    P.rect(lx + 25, ly + 13, 3, 9, '#fdf3e0'); P.rect(lx + 34, ly + 13, 3, 9, '#fdf3e0'); P.px(lx + 26, ly + 14, '#e3d2b2');
    P.rect(lx + 23, ly + 23, 16, 3, '#8d5a3b'); [25, 28, 31, 34, 37].forEach((dx, i) => { P.px(lx + dx, ly + 22, '#3f8f3a'); P.px(lx + dx, ly + 21, ['#e74c3c', '#f1c40f', '#ff7ab6', '#e74c3c', '#ffffff'][i]); });
    // Regentonne und Gießkanne
    P.rect(lx + lw + 2, ly + 28, 7, 10, '#2e6b8a'); P.rect(lx + lw + 2, ly + 28, 7, 1, '#4d8db0'); P.rect(lx + lw + 2, ly + 32, 7, 1, '#245570');
    P.rect(lx + lw + 12, ly + 33, 6, 5, '#27ae60'); P.rect(lx + lw + 12, ly + 33, 6, 1, '#3fcf7c'); P.line(lx + lw + 18, ly + 35, lx + lw + 22, ly + 31, '#27ae60'); P.rect(lx + lw + 13, ly + 31, 4, 1, '#1e8449');
    // Plattenweg zur Laube
    [[20, 72], [26, 76], [34, 79], [44, 81]].forEach(([x, y]) => { P.rect(x, y, 6, 3, '#b9b3a8'); P.rect(x, y, 6, 1, '#d4cfc5'); });
    // Hochbeet mit Holzrand: Tomaten an Stäben, Salat, Möhren
    const bx = 66, by = 62;
    P.rect(bx - 1, by, 50, 8, '#5a3d24'); P.rect(bx, by + 1, 48, 6, '#8d5a3b'); P.rect(bx, by + 1, 48, 1, '#a8774a'); for (let x = bx + 12; x < bx + 48; x += 12) P.rect(x, by + 1, 1, 6, '#6d4428');
    P.rect(bx, by - 1, 48, 2, '#4a3426'); for (let x = bx + 1; x < bx + 48; x += 3) P.px(x, by - 1, '#5e4434');
    for (let k = 0; k < 4; k++) {   // Tomaten
      const x = bx + 4 + k * 7; P.rect(x, by - 18, 1, 17, '#a8774a');
      P.disc(x - 1, by - 13, 2, '#2f7d32'); P.disc(x + 2, by - 9, 2, '#3f9a3f'); P.disc(x, by - 5, 2, '#2f7d32');
      P.px(x - 2, by - 11, '#e53935'); P.rect(x + 2, by - 7, 2, 2, '#e53935'); P.px(x + 3, by - 7, '#ff8a80'); P.px(x - 1, by - 4, k % 2 ? '#f1c40f' : '#e53935');
    }
    for (let x = bx + 33; x < bx + 47; x += 4) { P.rect(x, by - 3, 3, 2, '#7cc96f'); P.px(x + 1, by - 4, '#a5e08f'); }   // Salat
    // Sonnenblumen
    [[124, 30], [132, 26]].forEach(([x, y], i) => {
      P.rect(x, y + 4, 1, FLOOR - y - 2, '#3f8f4f'); P.rect(x - 3, y + 14 + i * 3, 3, 2, '#3f9a3f'); P.rect(x + 1, y + 18, 3, 2, '#3f9a3f');
      for (let a = 0; a < 8; a++) P.rect(x + Math.round(Math.cos(a * 0.785 + t * 0.2) * 4) - 1, y + Math.round(Math.sin(a * 0.785 + t * 0.2) * 4) - 1, 2, 2, '#f1c40f');
      P.disc(x, y, 2, '#6b3e1e'); P.px(x - 1, y - 1, '#8a5a30');
    });
    // Hängematte zwischen zwei Pfosten, Ruheständler mit Strohhut und Buch
    const h0 = 146, h1 = 186;
    [h0, h1].forEach(x => { P.rect(x - 1, 36, 3, 36, '#5a3d24'); P.rect(x, 36, 1, 36, '#8a6040'); P.rect(x - 2, 35, 5, 1, '#4a3020'); });
    P.line(h0 + 1, 40, h0 + 5, 50, '#d8c9a8'); P.line(h1 - 1, 40, h1 - 5, 50, '#d8c9a8');
    const sway = Math.round(Math.sin(t * 1.5));
    for (let x = h0 + 5; x <= h1 - 5; x++) {
      const k = (x - h0 - 5) / (h1 - h0 - 10), y = 50 + Math.round(Math.sin(k * Math.PI) * 7) + sway;
      P.rect(x, y, 1, 4, Math.floor((x - h0) / 3) % 2 ? '#e74c3c' : '#f4f6f7'); P.px(x, y + 4, '#b03a2e');
    }
    for (let x = h0 + 7; x < h1 - 6; x += 3) P.px(x, 55 + Math.round(Math.sin(((x - h0 - 5) / (h1 - h0 - 10)) * Math.PI) * 7) + sway, '#f4f6f7');   // Fransen
    { const y = 52 + sway;
      P.rect(156, y, 20, 4, '#2e6fb5'); P.rect(156, y, 20, 1, '#4d8ad1');                     // Körper im Hemd
      P.rect(170, y + 2, 9, 3, '#2b3140');                                                   // Beine
      P.rect(150, y - 2, 6, 5, '#f0b38f'); P.px(152, y, OUT);                                 // Kopf
      P.rect(148, y - 4, 9, 2, '#f4d35e'); P.rect(150, y - 6, 5, 2, '#e3c16f'); P.rect(149, y - 3, 8, 1, '#c9a53a');   // Strohhut
      P.rect(160, y - 3, 6, 3, '#c0392b'); P.rect(162, y - 3, 1, 3, '#ffffff');                // Buch auf dem Bauch
    }
    P.text(162, 34 - blink(t), 'Z', '#ffffff'); P.text(168, 28 - blink(t), 'Z', '#ffffff');
    // Beistelltisch mit Kaffee, Gartenzwerg, Blumen im Vordergrund
    P.rect(132, 64, 8, 1, '#8d5a3b'); P.rect(135, 65, 2, 6, '#6d4428'); mug(P, 133, 59);
    P.poly([[190, 66], [193, 58], [196, 66]], KMW_RED); P.rect(190, 66, 7, 3, '#f0b38f'); P.rect(191, 68, 5, 2, '#f4f6f7'); P.rect(190, 70, 7, 4, '#2e6fb5'); P.rect(190, 74, 3, 1, '#5a3d24'); P.rect(194, 74, 3, 1, '#5a3d24');
    [[58, 78, '#e74c3c'], [64, 81, '#f1c40f'], [120, 80, '#ff7ab6'], [128, 78, '#ffffff'], [178, 80, '#e74c3c'], [4, 80, '#f1c40f']].forEach(([x, y, c]) => { P.rect(x, y, 1, 3, '#3f8f3a'); P.px(x - 1, y - 1, c); P.px(x + 1, y - 1, c); P.px(x, y - 2, c); P.px(x, y - 1, '#ffd166'); });
    for (let i = 0; i < 18; i++) P.px((i * 53) % W, 74 + (i * 7) % 10, '#5aa84a');
  }, 'Ruhestand im Schrebergarten: Holzlaube mit KMW-Wimpel und Blumenkasten, Hochbeet mit Tomaten und Salat, Sonnenblumen und ein Nickerchen mit Strohhut und Buch in der Hängematte.');

  /** Studentin/Student von hinten: Kopf, Schultern, Laptopdeckel. */
  function student(P, x, y, s, hair, body, o) {
    o = o || {};
    const r = s;
    P.rect(x - 3 * r - 1, y - 1, 6 * r + 2, 5 * r + 2, OUT); P.rect(x - 3 * r, y, 6 * r, 5 * r, body); P.rect(x - 3 * r, y, 1, 5 * r, lite(body)); P.rect(x + 3 * r - 1, y, 1, 5 * r, dark(body));
    if (o.up) { P.rect(x + 3 * r - 1, y - 9 * r, 2 * r + 2, 9 * r + 1, OUT); P.rect(x + 3 * r, y - 8 * r, 2 * r, 8 * r, body); P.rect(x + 3 * r, y - 9 * r, 2 * r, r + 1, '#f0b38f'); }
    P.disc(x, y - 2 * r, 2 * r + 1, OUT); P.disc(x, y - 2 * r, 2 * r, hair); P.rect(x - r, y - 4 * r, r, r, lite(hair));
    if (o.long) { P.rect(x - 2 * r, y - 2 * r, 4 * r, 3 * r, hair); }
    if (o.lid) { P.rect(x - 2 * r - 6, y - r - 2, 2 * r + 2, 3 * r, OUT); P.rect(x - 2 * r - 5, y - r - 1, 2 * r, 3 * r - 2, '#b8c0c8'); P.px(x - r - 4, y, '#e8eef2'); }
  }
  S.register('end-dozent', (ctx, P, t) => {
    room(P, '#5f4a3a', { lamps: [96, 172], outlet: 186, floor: '#6d5a4a' });
    for (let x = 0; x < W; x += 6) P.rect(x, 50, 1, FLOOR - 54, '#54402f');             // Holzvertäfelung
    P.rect(0, 49, W, 1, '#7a604a');
    sign(P, 172, 10, 'HÖRSAAL 1');
    // Leinwand mit Vortragsfolie: KI-Chip → Lastprognose (bewusst einfach gehalten)
    const sx = 60, sy = 6, sw = 84, sh = 42;
    P.rect(sx - 2, sy - 2, sw + 4, 2, '#2b2b2b'); P.rect(sx - 1, sy, sw + 2, sh + 1, OUT); P.rect(sx, sy, sw, sh, '#f7f9fb'); P.rect(sx, sy, sw, 1, '#ffffff');
    P.rect(sx, sy + sh - 3, sw, 3, KMW_RED); logo(P, sx + sw - 15, sy + 2);
    kiChip(P, sx + 16, sy + 21, t);
    arrowR(P, sx + 31, sy + 20, '#9aa3ad');
    // Lastkurve: blau gemessen, rot die Prognose
    P.rect(sx + 46, sy + 10, 1, 23, '#9aa3ad'); P.rect(sx + 46, sy + 32, 32, 1, '#9aa3ad');
    for (let x = 0; x < 30; x++) { const y = sy + 24 - Math.round(Math.sin(x / 4) * 6); P.rect(sx + 48 + x, y, 1, 2, x < 18 ? '#2e6fb5' : KMW_RED); }
    if (blink(t, 3)) { const y = sy + 24 - Math.round(Math.sin(26 / 4) * 6); P.px(sx + 74, y - 2, '#ff3b30'); P.px(sx + 75, y - 2, 'rgba(255,59,48,.5)'); }   // Laserpointer
    // Rednerpult mit KMW-Plakette und Laptop
    P.rect(6, 50, 26, 3, OUT); P.rect(7, 50, 24, 2, '#a0724e');
    P.poly([[8, 53], [30, 53], [28, FLOOR + 6], [10, FLOOR + 6]], OUT); P.poly([[9, 53], [29, 53], [27, FLOOR + 5], [11, FLOOR + 5]], '#8d5a3b'); P.rect(9, 53, 2, 22, '#a0724e');
    logoPlate(P, 19, 58, 1);
    P.rect(13, 45, 12, 5, OUT); P.rect(14, 46, 10, 3, '#4cc9f0'); P.rect(12, 49, 14, 1, '#9aa3ad');
    mug(P, 27, 44);
    shadow(P, 44);
    fig(ctx, 44, FEET, A(SENIOR, { top: 'suit', body: '#4a3f5e', pants: '#2b2b3a', glasses: true, arms: { r: 'point' } }));
    // Studierende von hinten in zwei Reihen
    P.rect(70, 62, W - 70, 2, OUT); P.rect(70, 62, W - 70, 1, '#a0724e');
    [[84, '#2b1d14', '#27ae60'], [106, '#c9a36a', '#8e44ad', { long: true }], [128, '#7a4a28', '#2e6fb5', { up: blink(t, 0.7) }], [150, '#1e1410', '#e67e22'], [172, '#a0522d', '#16a085', { long: true }], [192, '#3a2418', '#c0392b']]
      .forEach(([x, hair, body, o]) => student(P, x, 58, 2, hair, body, Object.assign({ lid: true }, o || {})));
    [[96, '#5a3a22', '#34495e'], [130, '#d9b380', MW_GREY, { long: true }], [164, '#2b1d14', '#b03a2e']].forEach(([x, hair, body, o]) => student(P, x, 74, 3, hair, body, o));
  }, 'Als Gastdozent erklärt der Ruheständler im Hörsaal mit einem KI-Chip und einer Lastkurve, wie KI die Last im Kraftwerk vorhersagt; eine Studentin meldet sich.');

  S.register('end-zeitzeuge', (ctx, P, t) => {
    outdoor(P, null, '#6fbf4f', { t, hills: false, turbines: [[190, 26]] });
    sun(P, 176, 12); cloud(P, 110, 12, 26);
    // Kraftwerk der KMW frontal: Maschinenhaus, Schornstein, Logo
    P.rect(46, 2, 8, 60, OUT); P.rect(47, 3, 6, 59, '#d6dbe0'); P.rect(51, 3, 2, 59, '#b5bcc4');
    [6, 14].forEach(y => P.rect(47, y, 6, 3, KMW_RED));
    for (let k = 0; k < 3; k++) { const ph = (t * 0.25 + k / 3) % 1; P.disc(50 + Math.round(ph * 8), 1 - Math.round(ph * 4), 2 + Math.round(ph * 2), 'rgba(255,255,255,.7)'); }
    P.rect(2, 24, 62, FLOOR - 26, OUT); P.rect(3, 25, 60, FLOOR - 28, '#c9ced6'); P.rect(3, 25, 60, 2, '#e3e7eb'); P.rect(60, 27, 3, FLOOR - 30, '#aab2bb');
    for (let x = 7; x < 58; x += 8) { P.rect(x, 36, 5, 14, '#5d7a96'); P.rect(x, 36, 5, 1, '#8fb3d1'); P.px(x + 1, 38, '#cfe6f7'); }
    logoPlate(P, 32, 27, 1);
    P.rect(24, 54, 14, 14, OUT); P.rect(25, 55, 12, 13, '#5d6370'); for (let y = 57; y < 67; y += 2) P.rect(25, y, 12, 1, '#4b5059');   // Rolltor
    P.rect(66, 44, 12, 22, OUT); P.rect(67, 45, 10, 21, '#9aa3ad'); P.rect(67, 45, 10, 2, '#c3cbd3');      // Trafo
    for (let x = 68; x < 77; x += 2) P.rect(x, 47, 1, 17, '#7e8892');
    // Infotafel: damals und heute
    P.rect(84, 50, 2, FLOOR - 46, '#6b4a2b'); P.rect(110, 50, 2, FLOOR - 46, '#6b4a2b');
    P.rect(81, 32, 34, 20, OUT); P.rect(82, 33, 32, 18, '#8a6136'); P.rect(83, 34, 30, 16, '#fbf3ec');
    photo(P, 85, 37, 11, 11, 'old'); photo(P, 100, 37, 11, 11);
    P.rect(97, 42, 2, 1, KMW_RED); P.px(98, 41, KMW_RED); P.px(98, 43, KMW_RED);
    // Kraftwerksführer: alter Hase mit Helm, Warnweste und KMW-Fähnchen
    shadow(P, 128);
    fig(ctx, 128, FEET, A(MEISTER, { beardColor: '#e6e6e6', arms: { r: 'point', l: 'up' } }), true);
    const fy = 30 + (blink(t, 1.2) ? 0 : 1);
    P.rect(137, fy - 12, 1, 14, '#5a3d1e'); P.poly([[138, fy - 12], [148, fy - 9], [138, fy - 6]], KMW_RED); P.px(139, fy - 10, '#ffffff');
    // Schulklasse mit Besucherhelmen
    [[150, '#7a4a28', '#27ae60'], [162, '#1e1410', '#8e44ad', 1], [174, '#c0703a', '#2e6fb5'], [186, '#3a2418', KMW_RED, 1], [196, '#d9b380', '#f39c12']].forEach(([x, hair, body, pig], i) => {
      const y = FEET - (i % 2 ? 1 : 3);
      kid(P, x, y, { body, pants: '#2b3140', hair, pigtails: !!pig, up: i === 1 && blink(t, 0.8) });
      P.rect(x - 5, y - 31, 10, 3, OUT); P.rect(x - 4, y - 31, 8, 2, '#f4d35e'); P.rect(x - 6, y - 28, 12, 1, '#c9a83a'); P.px(x - 2, y - 31, '#fff3b0');
    });
    if (blink(t)) { P.text(158, 40, '?', '#ffffff'); }
  }, 'Als Zeitzeuge führt der Ruheständler mit Helm und KMW-Fähnchen eine Schulklasse über die Ingelheimer Aue und zeigt auf der Infotafel, wie das Kraftwerk früher aussah.');

  S.register('end-reise', (ctx, P, t) => {
    outdoor(P, ['#ff9a5a', '#ffb06a', '#ffc47e', '#ffd696', '#ffe6b2'], '#d9c48a', { t, hills: false });
    // Meer, Sonne, Glitzern
    P.rect(0, 34, W, 24, '#3a88c0'); P.rect(0, 34, W, 1, '#6fb3de'); dither(P, 0, 35, W, 2, '#4f9dd1');
    P.disc(160, 34, 11, '#ffe066'); P.rect(140, 34, 40, 12, '#3a88c0');
    for (let y = 36; y < 56; y += 3) P.rect(150 + Math.round(Math.sin(t * 2 + y) * 2), y, 20 - (y - 36) / 2, 1, '#ffd27a');
    for (let i = 0; i < 6; i++) P.rect((i * 37 + t * 6) % W, 42 + (i * 7) % 12, 6, 1, '#d7f0ff');
    // Segelboot am Horizont
    { const sx = Math.round(110 + Math.sin(t * 0.3) * 6); P.rect(sx, 34, 9, 2, '#ffffff'); P.rect(sx + 4, 24, 1, 10, '#5d4037'); P.poly([[sx + 5, 24], [sx + 10, 32], [sx + 5, 32]], '#ffffff'); P.poly([[sx + 3, 26], [sx + 3, 32], [sx - 1, 32]], '#f4d35e'); }
    // Leuchtturm auf Felsen
    P.poly([[10, 40], [16, 33], [38, 33], [44, 40]], '#7d746a'); P.poly([[16, 33], [26, 31], [38, 33]], '#968c80');
    P.rect(21, 10, 9, 24, OUT); P.rect(22, 11, 7, 23, '#ffffff'); P.rect(27, 11, 2, 23, '#d8dde2'); [15, 23, 31].forEach(y => { P.rect(22, y, 7, 3, KMW_RED); P.rect(27, y, 2, 3, '#b3050f'); });
    P.rect(20, 7, 11, 4, OUT); P.rect(21, 8, 9, 2, blink(t) ? '#fff3b0' : '#ffd166'); P.rect(22, 5, 7, 2, OUT); P.rect(19, 11, 13, 1, OUT);
    if (blink(t)) { P.poly([[30, 8], [52, 4], [52, 12]], 'rgba(255,243,176,.35)'); }
    // Strand
    P.rect(0, 56, W, H - 56, '#e8d39a'); dither(P, 0, 56, W, 1, '#f4e4b4');
    for (let i = 0; i < 26; i++) P.px((i * 47) % W, 60 + (i * 13) % 22, i % 3 ? '#d8c085' : '#f6e7bd');
    // Wohnmobil (Alkoven) in KMW-Weiß-Rot mit Markise
    const vx = 52 + Math.round(Math.sin(t * 0.8) * 0.5), vy = 32, vw = 74, vh = 32;
    P.rect(vx + 2, vy + vh + 5, vw + 8, 2, 'rgba(120,90,40,.35)');
    // Solarpanel und Dachbox mit Surfbrett
    P.rect(vx + 8, vy - 3, 22, 3, '#2e4a7a'); for (let x = vx + 9; x < vx + 30; x += 4) P.rect(x, vy - 3, 1, 3, '#4d6fa8');
    P.rect(vx + 34, vy - 6, 26, 2, '#c0703a'); P.rect(vx + 34, vy - 6, 26, 1, '#e08a4a'); P.rect(vx + 36, vy - 4, 20, 4, '#3d4450');
    // Aufbau mit Alkoven über dem Fahrerhaus
    P.rect(vx - 1, vy - 1, 60, vh + 2, OUT);
    P.poly([[vx + 58, vy - 1], [vx + vw + 1, vy - 1], [vx + vw + 4, vy + 8], [vx + 58, vy + 10]], OUT);
    P.rect(vx, vy, 58, vh, '#fbf8f1'); P.poly([[vx + 58, vy], [vx + vw, vy], [vx + vw + 2, vy + 8], [vx + 58, vy + 9]], '#fbf8f1');
    P.rect(vx, vy, 58, 1, '#ffffff'); P.rect(vx + 56, vy + 1, 2, vh - 1, '#e6e0d3');
    // Fahrerhaus
    P.poly([[vx + 57, vy + 10], [vx + 70, vy + 10], [vx + vw + 6, vy + 20], [vx + vw + 7, vy + vh + 1], [vx + 57, vy + vh + 1]], OUT);
    P.poly([[vx + 58, vy + 11], [vx + 69, vy + 11], [vx + vw + 5, vy + 20], [vx + vw + 6, vy + vh], [vx + 58, vy + vh]], '#f4f1ea');
    P.poly([[vx + 62, vy + 12], [vx + 69, vy + 12], [vx + vw + 3, vy + 20], [vx + 62, vy + 20]], '#2b3a4a');
    P.poly([[vx + 63, vy + 13], [vx + 69, vy + 13], [vx + vw + 1, vy + 19], [vx + 63, vy + 19]], '#8fd3ff');
    P.line(vx + 65, vy + 13, vx + 69, vy + 18, 'rgba(255,255,255,.6)');
    P.rect(vx + vw + 4, vy + 24, 3, 3, '#fff3b0'); P.rect(vx + vw + 3, vy + vh - 3, 5, 2, '#9aa3ad');
    P.rect(vx + 60, vy + 22, 1, 6, '#c9c3b6'); P.rect(vx + 66, vy + 24, 3, 1, '#9aa3ad');
    // Streifen, Fenster mit Rollos, Tür mit Fenster und Trittstufe
    P.rect(vx, vy + 22, vw + 6, 3, KMW_RED); P.rect(vx, vy + 25, vw + 6, 1, '#b3050f'); P.rect(vx, vy + 26, 58, 2, MW_GREY);
    [[vx + 4, 14], [vx + 44, 10]].forEach(([wx, ww]) => { P.rect(wx - 1, vy + 7, ww + 2, 10, '#3d4450'); P.rect(wx, vy + 8, ww, 8, '#6fb6e0'); P.rect(wx, vy + 8, ww, 3, '#efe6d2'); P.rect(wx, vy + 11, ww, 1, '#c9bfa8'); P.px(wx + 1, vy + 12, '#e6f6ff'); });
    P.rect(vx + 60, vy + 3, 10, 4, '#3d4450'); P.rect(vx + 61, vy + 4, 8, 2, '#6fb6e0');                // Alkovenfenster
    P.rect(vx + 22, vy + 5, 13, 23, '#c9c3b6'); P.rect(vx + 23, vy + 6, 11, 21, '#f1ece2'); P.rect(vx + 25, vy + 8, 7, 6, '#6fb6e0'); P.px(vx + 32, vy + 17, '#5d6670');
    P.rect(vx + 21, vy + vh, 15, 2, '#7d858f'); P.rect(vx + 21, vy + vh, 15, 1, '#a0a8b0');
    P.rect(vx + 3, vy + 14, 17, 7, '#fbf8f1'); logo(P, vx + 4, vy + 15);
    // Räder
    [vx + 14, vx + 64].forEach(x => { P.disc(x, vy + vh + 1, 6, '#2b2b33'); P.disc(x, vy + vh + 2, 5, OUT); P.disc(x, vy + vh + 2, 3, '#3b3f48'); P.disc(x, vy + vh + 2, 1, '#d0d6de'); });
    // Markise mit Streifen, darunter Campingtisch und Stühle mit Ruheständler
    const mx = vx - 2, my = vy + 1;
    P.rect(mx - 28, my, 30, 2, OUT);
    for (let x = mx - 27; x < mx + 2; x++) P.rect(x, my + 1, 1, 3, Math.floor((x - mx) / 3) % 2 ? '#2e6fb5' : '#ffffff');
    P.rect(mx - 27, my + 4, 29, 1, '#24548a');
    for (let x = mx - 27; x < mx + 2; x += 3) P.px(x, my + 5, '#2e6fb5');
    P.line(mx - 27, my + 4, mx - 33, vy + vh + 3, '#7d858f');
    // Campingstuhl mit Senior
    const cx = vx - 22, cy = vy + vh + 3;
    P.line(cx - 4, cy, cx + 3, cy - 7, '#5d6670'); P.line(cx + 3, cy, cx - 4, cy - 7, '#5d6670');
    P.rect(cx - 5, cy - 10, 10, 3, '#27ae60'); P.rect(cx - 6, cy - 16, 3, 9, '#27ae60');
    P.rect(cx - 3, cy - 15, 7, 6, '#c0703a'); P.rect(cx + 2, cy - 11, 6, 2, '#2b3140'); P.rect(cx + 7, cy - 11, 2, 6, '#2b3140'); P.rect(cx + 7, cy - 5, 3, 2, '#3b2a24');
    P.rect(cx - 2, cy - 21, 5, 6, '#f0b38f'); P.rect(cx - 3, cy - 22, 7, 2, '#f4d35e'); P.rect(cx - 4, cy - 21, 9, 1, '#e3c16f');   // Strohhut
    P.px(cx + 1, cy - 18, OUT); P.rect(cx + 3, cy - 13, 3, 1, '#f0b38f'); P.rect(cx + 5, cy - 16, 2, 3, '#ff9f1c'); P.px(cx + 5, cy - 17, '#ffffff');   // Glas
    // Tisch mit Thermoskanne
    P.rect(cx + 11, cy - 7, 10, 1, '#c3cbd3'); P.rect(cx + 15, cy - 6, 1, 6, '#7d858f'); P.rect(cx + 13, cy - 11, 3, 4, KMW_RED); P.rect(cx + 17, cy - 9, 2, 2, '#ffffff');
    // Vordergrund: Badetuch, Sandburg mit Fähnchen, Eimer und Schaufel, Muscheln, Spuren
    P.rect(4, 70, 26, 9, '#e74c3c'); for (let y = 70; y < 79; y += 3) P.rect(4, y, 26, 1, '#ffffff'); P.rect(4, 70, 26, 1, '#ff7a6a');
    P.rect(142, 72, 16, 6, '#d6bd7e'); P.rect(144, 68, 12, 4, '#dcc386'); P.rect(147, 64, 6, 4, '#e2c98e'); P.rect(144, 67, 2, 1, '#c9ad6e');
    P.rect(150, 57, 1, 7, '#5d4037'); P.rect(151, 57, 4, 3, KMW_RED);
    P.rect(161, 72, 5, 6, '#2e6fb5'); P.rect(160, 72, 7, 1, '#4d8ad1'); P.line(162, 71, 165, 68, '#9aa3ad'); P.line(168, 77, 172, 70, '#f4d35e'); P.rect(171, 68, 3, 3, '#f4d35e');
    [[36, 76], [118, 79], [184, 74], [100, 81]].forEach(([x, y], i) => { P.rect(x, y, 3, 2, i % 2 ? '#f7c6c0' : '#fff1e0'); P.px(x + 1, y, '#e3a39a'); });
    for (let k = 0; k < 6; k++) { const fx = 120 + k * 9, fy = 82 - k * 2; P.rect(fx, fy, 2, 1, '#cdb275'); P.rect(fx + 3, fy + 1, 2, 1, '#cdb275'); }
    // Postkarte, an den Tisch gelehnt
    P.rect(176, 60, 20, 14, OUT); P.rect(177, 61, 18, 12, '#fbf3ec'); P.rect(178, 62, 8, 6, '#8fd3ff'); P.rect(178, 66, 8, 2, '#e8d39a'); P.rect(190, 62, 4, 3, KMW_RED); P.rect(188, 67, 6, 1, '#b0b8c0'); P.rect(188, 69, 5, 1, '#b0b8c0');
    // Möwen
    for (let i = 0; i < 3; i++) { const x = (40 + i * 30 + t * 12) % (W + 20), y = 14 + i * 5, u = blink(t * 3 + i); P.px(x - 2, y - u, '#2a2a2a'); P.px(x - 1, y + 1 - u, '#2a2a2a'); P.px(x, y, '#2a2a2a'); P.px(x + 1, y + 1 - u, '#2a2a2a'); P.px(x + 2, y - u, '#2a2a2a'); }
  }, 'Im KMW-roten Wohnmobil an der Küste: unter der Markise sitzt der Ruheständler mit Strohhut im Campingstuhl, davor Badetuch, Sandburg und eine Postkarte ans alte Team; im Hintergrund Leuchtturm und Sonnenuntergang.');

  S.register('end-botschafter', (ctx, P, t) => {
    room(P, '#1f2a44', { lamps: [], outlet: false, floor: '#3b3f48' });
    // Bühne, Leinwand mit Vortrag, Scheinwerfer
    P.rect(0, 60, W, 10, '#2c3444'); P.rect(0, 60, W, 1, '#4a5570');
    P.rect(70, 6, 104, 46, OUT); P.rect(71, 7, 102, 44, '#f4f6f7'); P.rect(71, 7, 102, 7, '#1f2a44');
    P.poly([[78, 8], [75, 11], [77, 11], [75, 14], [80, 10], [78, 10], [80, 8]], '#f4d35e');   // Blitz
    P.rect(84, 8, 8, 5, '#95e06c'); P.px(86, 10, OUT); P.px(89, 10, OUT);                         // KI-Kopf
    logo(P, 75, 17); P.rect(75, 47, 70, 1, '#9aa3ad');
    for (let k = 0; k < 5; k++) { const hh = [8, 12, 10, 16, 20][k]; P.rect(82 + k * 13, 47 - hh, 8, hh, [KMW_RED, '#4cc9f0', '#95e06c', '#f4d35e', KMW_RED][k]); P.rect(88 + k * 13, 47 - hh, 2, hh, 'rgba(0,0,0,.15)'); }
    turbine(P, 160, 46, 16, t, '#9aa5ad');
    [[30, 0], [180, 0]].forEach(([x]) => { P.rect(x - 3, 0, 6, 4, '#3b3f48'); P.poly([[x - 2, 4], [x + 2, 4], [x + 22 * (x < 100 ? 1 : -1) + 10, 60], [x + 22 * (x < 100 ? 1 : -1) - 10, 60]], 'rgba(255,240,180,.12)'); });
    // Rednerpult mit Logo
    P.rect(28, 44, 22, 26, OUT); P.rect(29, 45, 20, 25, '#6d4c41'); P.rect(29, 45, 20, 2, '#8d6e63'); P.rect(31, 52, 16, 7, '#ffffff'); logo(P, 32, 53); P.rect(31, 58, 16, 1, KMW_RED);
    P.rect(36, 40, 2, 5, '#3b3f48'); P.rect(35, 39, 4, 2, '#5d6370');
    shadow(P, 56);
    fig(ctx, 56, FEET - 8, A(SENIOR, { body: '#22262e', sleeve: '#22262e', pants: '#22262e', top: 'suit', tie: KMW_RED, badge: false, arms: { r: 'point' } }));
    // Publikum (Köpfe von hinten) mit Applaus
    for (let i = 0; i < 9; i++) {
      const x = 14 + i * 22, hair = ['#7a4a28', '#1e1410', '#c0703a', '#8a8f96', '#3a2418'][i % 5], body = ['#27ae60', '#8e44ad', '#2e6fb5', KMW_RED, '#f39c12'][i % 5];
      P.rect(x - 9, 76, 18, 8, OUT); P.rect(x - 8, 77, 16, 7, body); P.rect(x - 8, 77, 16, 1, lite(body));
      P.disc(x, 72, 4, OUT); P.disc(x, 72, 3, hair);
      if ((i + Math.floor(t * 4)) % 3 === 0) { P.rect(x + 6, 68, 2, 4, '#f0b38f'); P.rect(x + 9, 68, 2, 4, '#f0b38f'); }
    }
  }, 'Als KI-Botschafter auf der Bühne: Vortrag über KI in der Energiewirtschaft, das Publikum applaudiert.');

  /* ---------- Spätfolgen: zwei Stimmungen ---------- */
  S.register('folge-minus', (ctx, P, t) => {
    room(P, '#3a2b3f', { lamps: [], outlet: 186 });
    const alarm = blink(t, 3);
    dither(P, 0, 0, W, FLOOR, alarm ? 'rgba(227,6,19,.18)' : 'rgba(0,0,0,.15)');
    // Warnleuchte
    P.rect(96, 0, 8, 3, '#3b3f48'); P.disc(100, 6, 4, OUT); P.disc(100, 6, 3, alarm ? '#ff3b30' : '#7a1a14'); if (alarm) { P.line(88, 4, 82, 2, '#ff6b6b'); P.line(112, 4, 118, 2, '#ff6b6b'); }
    // Bildschirmwand mit Warnungen
    [[22, 16], [52, 16], [130, 16], [160, 16]].forEach(([x, y], i) => {
      P.rect(x - 1, y - 1, 26, 20, OUT); P.rect(x, y, 24, 18, '#1b2230');
      if (i % 2 === 0) { P.poly([[x + 12, y + 3], [x + 19, y + 15], [x + 5, y + 15]], (alarm || i) ? '#f4d35e' : '#b38f09'); P.rect(x + 11, y + 7, 2, 4, OUT); P.px(x + 12, y + 13, OUT); }
      else { for (let k = 0; k < 4; k++) P.rect(x + 3, y + 3 + k * 3, 12 + (k * 5) % 7, 1, k === 1 ? KMW_RED : '#9aa3ad'); }
    });
    P.rect(18, 37, 172, 2, '#2c3444');
    shadow(P, 100);
    fig(ctx, 100, FEET, A(ME, { body: '#7f8c8d', hair: '#3a2418', happy: false, badge: true, arms: { r: 'phone' }, nophone: true }));
    if (blink(t)) { P.px(96, 30, '#8fd3ff'); P.px(96, 31, '#8fd3ff'); }
    P.text(112, 26, '!', KMW_RED); P.text(118, 22 + alarm, '!', KMW_RED);
    // Kalender mit „Termin bei der Revision“ und Papierstapel
    P.rect(150, 52, 30, 3, OUT); P.rect(151, 52, 28, 2, '#8d5a3b'); P.rect(152, 55, 2, 15, '#6d4430'); P.rect(176, 55, 2, 15, '#6d4430');
    for (let k = 0; k < 5; k++) P.rect(154, 50 - k * 2, 12, 2, k % 2 ? '#e4ddcf' : '#fbf3ec');
    mug(P, 170, 46);
  }, 'Die Spätfolge: rote Warnleuchte, Warnmeldungen auf den Bildschirmen und ein besorgter Blick.');

  S.register('folge-plus', (ctx, P, t) => {
    room(P, '#3f5e4f', { lamps: [60, 140], window: [154, 10], t });
    logoPlate(P, 26, 18, 2);
    sign(P, 100, 8, 'DANKE!');
    shadow(P, 82); shadow(P, 118);
    fig(ctx, 82, FEET, A(CHEF, { badge: true, arms: { r: 'give' } }));
    fig(ctx, 118, FEET, A(ME, { badge: true, arms: { r: 'give' } }), true);
    // Urkunde/Pokal zur Anerkennung
    P.rect(92, 38, 16, 12, OUT); P.rect(93, 39, 14, 10, '#fbf3ec'); P.px(95, 41, KMW_RED); P.px(96, 41, MW_GREY); P.px(97, 41, MW_GREY); P.rect(95, 43, 9, 1, '#7f8c8d'); P.disc(104, 46, 2, '#d4ac0d');
    const g = blink(t) ? '#fff3b0' : '#f1c40f';
    [[76, 22], [124, 20], [100, 26]].forEach(([x, y]) => { P.rect(x - 2, y, 5, 1, g); P.rect(x, y - 2, 1, 5, g); });
    plant(P, 14, FLOOR);
    confetti(P, t);
  }, 'Die positive Spätfolge: Anerkennung mit Handschlag und Urkunde, Konfetti fliegt.');

  /** Panoramafenster des Penthouse: Blick über den Rhein nach Wiesbaden (Schloss Biebrich, Marktkirche, Neroberg, Taunus). */
  function panorama(P, x, y, t) {
    const w = 88, hh = 46;
    P.rect(x - 2, y - 2, w + 4, hh + 4, OUT); P.rect(x - 1, y - 1, w + 2, hh + 2, '#d8d2c6');
    ['#7cc4f0', '#8fcff3', '#a6dbf6', '#c0e6f9'].forEach((c, i) => { P.rect(x, y + i * 5, w, 5, c); if (i) dither(P, x, y + i * 5, w, 1, c); });
    cloud(P, x + 8, y + 7, 16); cloud(P, x + 56, y + 4, 12);
    // Taunus
    for (let i = 0; i < w; i++) { const hgt = 9 + Math.round(Math.sin(i / 11) * 3 + Math.sin(i / 5 + 2) * 1.5); P.rect(x + i, y + 26 - hgt, 1, hgt, '#6f8f8a'); P.px(x + i, y + 26 - hgt, '#86a59f'); }
    for (let i = 0; i < w; i++) { const hgt = 4 + Math.round(Math.sin(i / 7 + 1) * 2); P.rect(x + i, y + 28 - hgt, 1, hgt, '#4f7a5e'); }
    // Neroberg mit der Russischen Kirche (goldene Kuppeln)
    P.rect(x + 14, y + 17, 6, 4, '#f1ece4'); P.px(x + 15, y + 16, '#e0b03a'); P.px(x + 17, y + 15, '#f1c40f'); P.px(x + 17, y + 14, '#f1c40f'); P.px(x + 19, y + 16, '#e0b03a');
    // Wiesbaden: Dächer, Kurhaus, Marktkirche (roter Backstein, Haupt- und Nebentürme)
    for (let i = 0; i < w; i += 4) { const hgt = 3 + Math.floor((Math.sin(i * 1.7) + 1) * 2); P.rect(x + i, y + 33 - hgt, 4, hgt, (i / 4) % 2 ? '#d9cbb0' : '#c9b99c'); if (i % 8 === 0) P.px(x + i + 1, y + 33 - hgt + 1, '#8a7a5c'); }
    P.rect(x + 30, y + 26, 12, 5, '#e8dcc4'); P.rect(x + 34, y + 24, 4, 2, '#7fa6a0');                      // Kurhaus mit Kuppeldach
    P.rect(x + 56, y + 20, 3, 11, '#a0462d'); P.poly([[x + 55, y + 20], [x + 57, y + 13], [x + 59, y + 20]], '#7a3020');   // Marktkirche
    [[52, 24], [61, 24], [64, 25]].forEach(([dx, dy]) => { P.rect(x + dx, y + dy, 2, 31 - dy, '#a0462d'); P.poly([[x + dx - 1, y + dy], [x + dx + 1, y + dy - 4], [x + dx + 2, y + dy]], '#7a3020'); });
    P.rect(x + 51, y + 26, 16, 5, '#b4553a');
    // Schloss Biebrich am Ufer mit Rotunde
    P.rect(x + 8, y + 31, 30, 4, '#e8b8a0'); P.rect(x + 8, y + 31, 30, 1, '#f4d0bc'); P.rect(x + 20, y + 28, 7, 7, '#efc4ac'); P.rect(x + 21, y + 26, 5, 2, '#7fa6a0'); P.px(x + 23, y + 25, '#f1c40f');
    for (let k = 0; k < 7; k++) P.px(x + 10 + k * 4, y + 33, '#a8705a');
    // Rheinufer und Rhein mit Schiff
    P.rect(x, y + 35, w, 1, '#6fbf4f');
    P.rect(x, y + 36, w, hh - 36, '#3a88c0'); P.rect(x, y + 36, w, 1, '#6fb3de');
    for (let i = 0; i < 6; i++) P.rect(x + (i * 17 + Math.floor(t * 6)) % (w - 4), y + 39 + (i % 3) * 2, 4, 1, '#d6eef9');
    const sx = x + Math.round(((t * 4) % (w + 20)) - 10);
    if (sx > x && sx < x + w - 14) { P.rect(sx, y + 38, 14, 2, '#34495e'); P.rect(sx + 2, y + 36, 3, 2, KMW_RED); P.rect(sx + 6, y + 36, 3, 2, '#2e86c1'); P.rect(sx + 11, y + 35, 2, 3, '#ecf0f1'); }
    // Sprossen, Spiegelung, Fensterbrüstung (bodentief)
    [22, 44, 66].forEach(dx => P.rect(x + dx, y, 1, hh, '#d8d2c6'));
    P.line(x + 70, y + 2, x + 80, y + 12, 'rgba(255,255,255,.35)'); P.line(x + 74, y + 2, x + 84, y + 12, 'rgba(255,255,255,.2)');
    P.rect(x - 3, y + hh + 2, w + 6, 2, '#d8d2c6'); P.rect(x - 3, y + hh + 4, w + 6, 1, 'rgba(0,0,0,.25)');
  }

  /* ---------- Kollegen-Netzwerk: Porträts ---------- */
  Object.entries(FA.KONTAKTE || {}).forEach(([id, k]) => {
    S.register('kontakt-' + id, (ctx, P, t) => {
      const pent = id === 'kemal';   // Business-IT: Penthouse mit Blick auf Rhein und Wiesbaden
      room(P, pent ? '#4d5d6b' : '#455a64', { lamps: [pent ? 70 : 100], outlet: pent ? 10 : 186 });
      logoPlate(P, 30, 14, 2);
      if (pent) panorama(P, 110, 5, t);
      // Türschild der Abteilung
      const label = k.rolle.toUpperCase(), lw = P.textWidth(label), sx = pent ? 78 : 126;
      P.rect(sx - lw / 2 - 4, 16, lw + 8, 11, OUT); P.rect(sx - lw / 2 - 3, 17, lw + 6, 9, '#fbf3ec'); P.rect(sx - lw / 2 - 3, 25, lw + 6, 1, KMW_RED); P.text(Math.round(sx - lw / 2), 19, label, MW_GREY);
      if (pent) { const pw = P.textWidth('PENTHOUSE'), px0 = 30; P.rect(px0 - pw / 2 - 3, 37, pw + 6, 9, OUT); P.rect(px0 - pw / 2 - 2, 38, pw + 4, 7, '#c9a227'); P.rect(px0 - pw / 2 - 2, 38, pw + 4, 1, '#f1d36a'); P.text(Math.round(px0 - pw / 2), 39, 'PENTHOUSE', '#4a3a10'); }
      // Schreibtisch, Bildschirm, Tasse
      P.rect(132, 54, 54, 3, OUT); P.rect(133, 54, 52, 2, '#8d5a3b'); P.rect(135, 57, 3, 13, '#6d4430'); P.rect(180, 57, 3, 13, '#6d4430');
      P.rect(150, 40, 22, 14, OUT); P.rect(151, 41, 20, 11, k.shirt); P.rect(153, 44, 12, 1, '#ffffff'); P.rect(153, 47, 9, 1, '#ffffff'); P.rect(159, 53, 4, 1, '#5d6778');
      mug(P, 138, 47);
      plant(P, 16, FLOOR);
      shadow(P, 98);
      fig(ctx, 98, FEET, { body: k.shirt, pants: '#2b3140', hair: k.hair, long: k.long, glasses: k.glasses, top: k.long ? 'blouse' : 'shirt', badge: true, happy: true, arms: { r: blink(t, 1) ? 'up' : 'give' } });
      // Sprechblase mit Icon-Zeichen
      P.rect(108, 30, 16, 12, OUT); P.rect(109, 31, 14, 10, '#ffffff'); P.poly([[110, 41], [106, 46], [114, 41]], '#ffffff');
      P.text(113, 33, 'HI', KMW_RED);
    }, k.name + ' aus dem Bereich ' + k.rolle + ' winkt freundlich am Schreibtisch.');
  });

  /* ---------- Kapitelkarten: Jahreszeiten-Landschaft der Aue ---------- */
  const SEASON_LOOK = {
    fruehling: { sky: ['#8fd0f4', '#a8dcf6', '#c2e7f9', '#dcf1fb', '#f0f9fd'], grass: '#7cc04f', hill: '#a8d69a', tree: ['#62b552', '#ffd6e7'], fx: 'blueten' },
    sommer:    { sky: ['#3f9fe6', '#56b0ef', '#70c0f4', '#93d1f7', '#bde3fa'], grass: '#6cae48', hill: '#9cc9a6', tree: ['#3d8a3c', '#55a548'], fx: null },
    herbst:    { sky: ['#f0a868', '#f4b87e', '#f6c894', '#f8d7ac', '#fbe6c6'], grass: '#93a548', hill: '#c4b47a', tree: ['#d9822b', '#c0392b'], fx: 'laub' },
    winter:    { sky: ['#8aa7c4', '#9fb8d0', '#b5c8db', '#cbd8e5', '#e0e8f0'], grass: '#e9eef2', hill: '#d6e0e8', tree: [null, null], fx: 'schnee' }
  };
  function chapterScene(season) {
    const L = SEASON_LOOK[season] || SEASON_LOOK.sommer;
    return (ctx, P, t) => {
      outdoor(P, L.sky, L.grass, { t, hillColor: L.hill, skyline: [118, season === 'winter' ? '#8a9cb0' : '#7f97ad'], turbines: [[30, 24], [48, 18], [182, 20]] });
      if (season !== 'winter') sun(P, season === 'herbst' ? 170 : 84, season === 'herbst' ? 22 : 14);
      cloud(P, 20, 14, 22); cloud(P, 140, 10, 18);
      // Rhein
      P.rect(0, FLOOR + 2, W, 6, season === 'winter' ? '#5a87ad' : '#3a88c0'); P.rect(0, FLOOR + 2, W, 1, '#8fc4e6');
      for (let i = 0; i < 8; i++) P.rect((i * 29 + t * 8) % W, FLOOR + 4 + (i % 2), 5, 1, '#d6eef9');
      // Bäume
      [[70, 4], [86, 3], [100, 5], [150, 4], [166, 3]].forEach(([x, s], i) => {
        const y = FLOOR - 4;
        P.rect(x, y - 6, 1, 6, '#6b4a2b');
        if (season === 'winter') { P.line(x, y - 6, x - 3, y - 10, '#6b4a2b'); P.line(x, y - 7, x + 3, y - 11, '#6b4a2b'); P.px(x - 3, y - 11, '#ffffff'); P.px(x + 3, y - 12, '#ffffff'); return; }
        P.disc(x, y - 6 - s, s + 1, dark(L.tree[0])); P.disc(x, y - 6 - s, s, L.tree[0]); P.px(x - 1, y - 8 - s, L.tree[1]); P.px(x + 1, y - 5 - s, L.tree[1]);
      });
      // Jahreszeiten-Partikel
      for (let i = 0; i < 40; i++) {
        const x = Math.round(((i * 53 + t * (L.fx === 'schnee' ? 4 : 12)) % W + W) % W), y = Math.round((i * 17 + t * (L.fx === 'schnee' ? 10 : 7)) % FLOOR);
        if (L.fx === 'schnee') P.rect(x, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2, '#ffffff');
        else if (L.fx === 'laub') P.rect(x, y, 2, 1, ['#d9822b', '#c0392b', '#e0b03a'][i % 3]);
        else if (L.fx === 'blueten' && i % 2) P.px(x, y, i % 4 ? '#ffd6e7' : '#ffffff');
      }
    };
  }
  ['fruehling', 'sommer', 'herbst', 'winter'].forEach(s => S.register('kapitel-' + s, chapterScene(s), 'Die Ingelheimer Aue im ' + ({ fruehling: 'Frühling', sommer: 'Sommer', herbst: 'Herbst', winter: 'Winter' })[s] + ' mit Kraftwerk, Windrädern und Rhein.'));

  /** Kleines Pixel-Porträt (12×14) eines Kontakts; unbekannt = graue Silhouette. */
  S.portrait = (id, known) => {
    const k = (FA.KONTAKTE || {})[id] || {}, c = document.createElement('canvas'); c.width = 12; c.height = 14; c.className = 'portrait';
    const P = FA.pixel.create(c.getContext('2d'));
    if (!known) { P.disc(6, 5, 3, '#5d6b78'); P.rect(2, 9, 8, 5, '#5d6b78'); P.text(5, 3, '?', '#c9d1d6'); return c; }
    P.rect(2, 10, 8, 4, k.shirt); P.rect(5, 10, 2, 2, '#f4f6f7'); P.px(5, 12, KMW_RED);
    P.rect(4, 8, 4, 2, '#c98468');
    P.rect(3, 3, 6, 6, '#f0b38f'); P.rect(3, 3, 1, 6, '#c98468');
    P.rect(2, 1, 8, 3, k.hair); if (k.long) { P.rect(2, 3, 1, 6, k.hair); P.rect(9, 3, 1, 5, k.hair); }
    if (k.glasses) { P.rect(3, 5, 2, 1, OUT); P.rect(6, 5, 2, 1, OUT); } else { P.px(4, 5, OUT); P.px(7, 5, OUT); }
    P.rect(5, 7, 2, 1, '#a0523d');
    return c;
  };

  /* ---------- Party: zwei Personen treffen sich ---------- */
  const glass = (P, x, y, c) => { P.rect(x - 1, y - 1, 5, 6, OUT); P.rect(x, y, 3, 4, '#e8f4fb'); P.rect(x, y + 1, 3, 3, c); P.px(x, y, '#ffffff'); };
  function partyPeople(ctx, P, t, d, drink) {
    d = d || {};
    const A1 = (d.a && d.a.color) || '#ffd166', B1 = (d.b && d.b.color) || '#4cc9f0', j = blink(t, 3);
    shadow(P, 82); shadow(P, 118);
    fig(ctx, 82, FEET - j, A(ME, { body: A1, hair: '#7a4a28', badge: true, arms: { r: 'up' } }));
    fig(ctx, 118, FEET - (1 - j), A(ME, { body: B1, hair: '#c0703a', long: true, top: 'blouse', badge: true, arms: { r: 'up' } }), true);
    glass(P, 90, 29 - j, drink); glass(P, 107, 29 - (1 - j), drink);
    if (blink(t, 1.5)) { P.px(99, 26, '#fff3b0'); P.px(98, 25, '#fff3b0'); P.px(100, 25, '#fff3b0'); P.px(99, 24, '#ffffff'); }   // Anstoßen
  }
  function lightString(P, t, y0) {
    const cols = [KMW_RED, '#f4d35e', '#4cc9f0', '#95e06c', '#ffffff'];
    for (let x = 0; x < W; x++) { const y = y0 + Math.round(Math.sin(x / W * Math.PI * 4) ** 2 * 4); P.px(x, y, '#3a2a20'); if (x % 8 === 4) { const on = (x / 8 + Math.floor(t * 3)) % 2; P.rect(x - 1, y + 1, 3, 2, on ? cols[(x / 8 | 0) % 5] : PX_dim(cols[(x / 8 | 0) % 5])); } }
  }
  const PX_dim = c => FA.pixel.shade(c, 0.55);

  /** Gast im Hintergrund: kleine Figur (ca. 17 px), optional sitzend, mit Getränk oder winkend. */
  function guest(P, x, y, body, hair, o) {
    o = o || {};
    const skin = o.skin || '#f0b38f', pants = o.pants || '#3b4252';
    if (!o.sit) { P.rect(x - 2, y - 6, 2, 5, pants); P.rect(x + 1, y - 6, 2, 5, pants); P.rect(x - 2, y - 1, 2, 1, '#2b2b33'); P.rect(x + 1, y - 1, 2, 1, '#2b2b33'); }
    else { P.rect(x - 2, y - 7, 6, 2, pants); P.rect(x + 3, y - 5, 2, 4, pants); P.rect(x + 3, y - 1, 2, 1, '#2b2b33'); }
    const top = o.sit ? y - 14 : y - 13;
    P.rect(x - 3, top, 7, 7, body); P.rect(x + 3, top + 1, 1, 6, dark(body)); P.rect(x - 3, top, 1, 6, lite(body));
    if (o.drink) { P.rect(x + 4, top + 1, 1, 4, body); P.rect(x + 4, top - 1, 2, 3, o.drink); P.px(x + 4, top - 2, '#ffffff'); }
    else if (o.wave) { P.rect(x + 4, top - 4 + (o.wave === 2 ? 1 : 0), 1, 5, body); P.px(x + 4, top - 5 + (o.wave === 2 ? 1 : 0), skin); }
    else P.rect(x + 4, top + 1, 1, 5, body);
    P.rect(x - 4, top + 1, 1, 5, body);
    P.rect(x - 2, top - 5, 5, 5, skin); P.rect(x - 2, top - 6, 5, 2, hair); P.px(x - 2, top - 4, hair);
    if (o.long) P.rect(x - 3, top - 5, 1, 6, hair);
    P.px(x - 1, top - 3, OUT); P.px(x + 1, top - 3, OUT);
    if (o.hat) { P.rect(x - 3, top - 7, 7, 2, o.hat); if (o.hat === '#c0392b') { P.px(x + 3, top - 8, '#c0392b'); P.px(x + 4, top - 8, '#ffffff'); P.rect(x - 3, top - 6, 7, 1, '#ffffff'); } }
  }
  /** Wimpelkette quer über das Bild. */
  function bunting(P, t, y0, cols) {
    for (let x = 0; x < W; x++) P.px(x, y0 + Math.round(Math.sin(x / W * Math.PI * 3) ** 2 * 3), '#6b5a4a');
    for (let x = 3, i = 0; x < W; x += 9, i++) { const y = y0 + Math.round(Math.sin(x / W * Math.PI * 3) ** 2 * 3) + 1, sw = Math.round(Math.sin(t * 2 + i) * 0.6); P.poly([[x - 3, y], [x + 3, y], [x + sw, y + 5]], cols[i % cols.length]); }
  }
  function flower(P, x, y, c) { P.rect(x, y, 1, 3, '#3f8f3a'); P.px(x - 1, y - 1, c); P.px(x + 1, y - 1, c); P.px(x, y - 2, c); P.px(x, y, c); P.px(x, y - 1, '#ffd166'); }
  /** Biertischgarnitur in Seitenansicht mit Tischdecke. */
  function beerTable(P, x, y, w, cloth) {
    P.rect(x + 2, FLOOR + 6, w, 2, 'rgba(30,20,10,.25)');
    P.rect(x, y, w, 2, '#b07a3a'); P.rect(x, y, w, 1, '#c99050'); if (cloth) { P.rect(x + 2, y - 1, w - 4, 2, cloth); for (let k = x + 3; k < x + w - 3; k += 4) P.px(k, y + 1, cloth); }
    P.line(x + 4, y + 2, x + 8, FLOOR + 6, '#6b4a2b'); P.line(x + 8, y + 2, x + 4, FLOOR + 6, '#6b4a2b');
    P.line(x + w - 4, y + 2, x + w - 8, FLOOR + 6, '#6b4a2b'); P.line(x + w - 8, y + 2, x + w - 4, FLOOR + 6, '#6b4a2b');
  }

  S.register('party-fruehling', (ctx, P, t, d) => {
    outdoor(P, ['#8fd0f4', '#a8dcf6', '#c2e7f9', '#dcf1fb', '#f0f9fd'], '#7cc04f', { t, hillColor: '#a8d69a', skyline: [150, '#9fb4c6'] });
    sun(P, 24, 14); cloud(P, 120, 10, 18); cloud(P, 160, 18, 14);
    // Campus-Gebäude im Hintergrund mit Bäumen
    P.rect(128, 46, 40, 20, '#d8d2c4'); P.rect(128, 46, 40, 1, '#ece6d8'); for (let k = 0; k < 6; k++) P.rect(131 + k * 6, 50, 4, 4, '#9fc6de'); for (let k = 0; k < 6; k++) P.rect(131 + k * 6, 57, 4, 4, '#9fc6de');
    [[124, 60], [170, 58], [184, 62]].forEach(([x, y]) => { P.rect(x, y, 2, 8, '#6b4a2b'); P.disc(x + 1, y - 3, 5, '#5aa04a'); P.disc(x - 1, y - 4, 3, '#7cc05f'); P.disc(x + 3, y - 1, 3, '#4a8a3c'); for (let k = 0; k < 4; k++) P.px(x - 2 + k * 2, y - 6 + (k % 2) * 3, '#ffd1e0'); });
    bunting(P, t, 2, [KMW_RED, '#ffffff', '#f4d35e', '#4cc9f0', '#95e06c']);
    // Maibaum: Birkenstamm mit Spirale, Kranz, Zunftschilder, grüne Spitze, Bänder
    P.rect(99, 10, 3, FLOOR + 4 - 10, '#f2ead8'); P.rect(101, 10, 1, FLOOR - 6, '#d8ccb4');
    for (let y = 12; y < FLOOR + 2; y += 5) { P.px(99, y, '#2e6fb5'); P.px(100, y + 1, '#2e6fb5'); P.px(101, y + 2, '#2e6fb5'); }
    P.disc(100, 6, 4, '#3f9a3f'); P.disc(98, 5, 2, '#5ab85a'); P.disc(102, 4, 2, '#5ab85a'); P.px(100, 1, '#7cd36f');
    P.ellipse(100, 16, 10, 3, '#2f7d32'); P.ellipse(100, 15, 9, 2, '#3f9a3f'); [91, 95, 100, 105, 109].forEach((x, i) => P.px(x, 15 + (i % 2), [KMW_RED, '#ffffff', '#f4d35e', KMW_RED, '#ffffff'][i]));
    [[KMW_RED, -1], ['#ffffff', 1], ['#4cc9f0', -1], ['#f4d35e', 1], ['#95e06c', -1], ['#ff8fb1', 1]].forEach(([c, sgn], i) => { for (let k = 0; k < 18; k++) P.px(100 + sgn * (k + 2), 18 + (i >> 1) * 2 + k + Math.round(Math.sin(t * 4 + k / 2 + i) * 1.5), c); });
    [[93, 26, '#2e6fb5'], [106, 30, KMW_RED], [93, 36, '#f4d35e']].forEach(([x, y, c]) => { P.rect(x - 1, y - 1, 5, 5, '#6b4a2b'); P.rect(x, y, 3, 3, c); });
    // Links: Biertisch mit Tischdecke, Brezeln, Maibowle, zwei Gäste
    beerTable(P, 6, 64, 50, '#4cc9f0');
    guest(P, 14, 72, '#e67e22', '#3a2418', { sit: true, drink: '#f4d35e' });
    guest(P, 46, 72, '#8e44ad', '#c9a36a', { sit: true, long: true, wave: blink(t, 1.5) ? 1 : 2 });
    // Brezeln und Bowle
    [[24, 60], [32, 61]].forEach(([x, y]) => { P.disc(x, y, 2, '#a8662a'); P.px(x, y, '#e6c18a'); P.px(x - 1, y - 1, '#ffffff'); });
    P.rect(38, 57, 7, 6, '#c7ecff'); P.rect(38, 59, 7, 4, '#ffb3c7'); P.rect(37, 56, 9, 1, '#9aa3ad'); P.px(40, 60, '#e53935'); P.px(43, 61, '#3f9a3f');
    // Rechts: Grill mit Grillmeister, Würstchen, Rauch
    P.rect(150, 58, 20, 5, OUT); P.rect(151, 58, 18, 4, '#3b3f48'); P.rect(151, 58, 18, 1, '#5d6370'); P.line(153, 63, 151, FLOOR + 6, '#2b2b2b'); P.line(167, 63, 169, FLOOR + 6, '#2b2b2b');
    for (let k = 0; k < 4; k++) P.rect(153 + k * 4, 56, 3, 2, k % 2 ? '#b5651d' : '#c0392b');
    for (let k = 0; k < 2; k++) P.rect(167 - k * 2, 55, 1, 1, blink(t, 4) ? '#ff9f1c' : '#ffd166');
    for (let k = 0; k < 4; k++) { const ph = (t * 0.5 + k / 4) % 1; P.disc(160 + Math.round(ph * 8), 50 - Math.round(ph * 22), 1 + Math.round(ph * 3), 'rgba(255,255,255,' + (0.7 - ph * 0.5).toFixed(2) + ')'); }
    guest(P, 180, 74, '#ffffff', '#5a3a24', { hat: '#ffffff', wave: blink(t, 2) ? 1 : 2 }); P.rect(176, 65, 7, 5, KMW_RED);   // Grillschürze
    P.rect(186, 62, 6, 8, '#2e6fb5'); P.rect(186, 62, 6, 1, '#4d8ad1'); P.rect(187, 60, 4, 2, '#ffffff');   // Kühlbox
    sign(P, 40, 8, 'MAIFEST');
    [[60, 80], [66, 78], [134, 80], [140, 79], [196, 80], [4, 81]].forEach(([x, y], i) => flower(P, x, y, ['#ff8fb1', '#f4d35e', '#ffffff', KMW_RED][i % 4]));
    partyPeople(ctx, P, t, d, '#f4d35e');
  }, 'Maifest im Campus-Garten: Maibaum mit Kranz und bunten Bändern, Biertisch mit Brezeln und Maibowle, ein Grillmeister am Grill, zwei anstoßende Kollegen.');

  S.register('party-sommer', (ctx, P, t, d) => {
    outdoor(P, ['#3f9fe6', '#56b0ef', '#70c0f4', '#93d1f7', '#bde3fa'], '#6cae48', { t, hills: false, skyline: [8, '#8aa3b8'], turbines: [[60, 18]] });
    // Rhein mit Ausflugsschiff
    P.rect(0, 50, W, 12, '#3a88c0'); P.rect(0, 50, W, 1, '#6fb3de'); for (let i = 0; i < 8; i++) P.rect((i * 31 + t * 8) % W, 53 + (i % 3) * 2, 5, 1, '#d6eef9');
    { const sx = Math.round(((t * 4) % 260) - 50); P.rect(sx, 47, 30, 5, '#ffffff'); P.rect(sx, 50, 30, 2, '#2e6fb5'); P.rect(sx + 4, 43, 20, 4, '#f4f6f7'); for (let k = 0; k < 5; k++) P.rect(sx + 6 + k * 4, 44, 2, 2, '#6fb6e0'); P.rect(sx + 14, 39, 3, 4, KMW_RED); }
    P.rect(0, 62, W, 3, '#d9c48a'); P.rect(0, 62, W, 1, '#ead8a4');
    sun(P, 176, 12);
    lightString(P, t, 4);
    // Sonnenschirm und Bierbank mit Gästen
    P.rect(30, 30, 1, 34, '#9aa3ad');
    P.poly([[12, 34], [30, 24], [49, 34]], '#ffffff'); for (let k = 0; k < 4; k++) P.poly([[12 + k * 9.5, 34], [30, 24], [17 + k * 9.5, 34]], k % 2 ? '#ffffff' : KMW_RED);
    P.rect(12, 34, 38, 1, '#b3050f');
    beerTable(P, 8, 64, 46, null);
    guest(P, 14, 72, '#16a085', '#2b1d14', { sit: true, drink: '#f4d35e' });
    guest(P, 47, 72, '#f78fb3', '#7a4a28', { sit: true, long: true, drink: '#ff7a59' });
    glass(P, 24, 59, '#f4d35e'); glass(P, 36, 59, '#ff7a59'); P.rect(29, 61, 4, 2, '#e8b04a');   // Pommes
    // Foodtruck: Kastenwagen mit Fahrerhaus, Verkaufsklappe mit Markise, Tafel, Koch
    const fx = 134, fy = 30, fw = 50, fh = 34;
    P.rect(fx + 3, FLOOR + 5, fw + 12, 2, 'rgba(30,20,10,.3)');
    // Dachschild mit Wurst-Symbol
    P.rect(fx + 8, fy - 7, 24, 7, OUT); P.rect(fx + 9, fy - 6, 22, 5, '#f4d35e'); P.rect(fx + 12, fy - 5, 12, 3, '#b5543c'); P.rect(fx + 13, fy - 5, 10, 1, '#d06a4a'); P.rect(fx + 25, fy - 5, 4, 3, '#f1c40f'); P.rect(fx + 18, fy - 1, 2, 1, OUT);
    // Kofferaufbau
    P.rect(fx - 1, fy - 1, fw + 2, fh + 2, OUT); P.rect(fx, fy, fw, fh, '#fbf8f1'); P.rect(fx, fy, fw, 1, '#ffffff'); P.rect(fx + fw - 2, fy + 1, 2, fh - 1, '#e2ddd2');
    P.rect(fx, fy + fh - 8, fw, 3, KMW_RED); P.rect(fx, fy + fh - 5, fw, 2, MW_GREY);
    // Fahrerhaus rechts
    P.poly([[fx + fw, fy + 6], [fx + fw + 9, fy + 6], [fx + fw + 14, fy + 16], [fx + fw + 14, fy + fh], [fx + fw, fy + fh]], OUT);
    P.poly([[fx + fw, fy + 7], [fx + fw + 8, fy + 7], [fx + fw + 13, fy + 16], [fx + fw + 13, fy + fh - 1], [fx + fw, fy + fh - 1]], '#f4f1ea');
    P.poly([[fx + fw + 1, fy + 8], [fx + fw + 8, fy + 8], [fx + fw + 12, fy + 16], [fx + fw + 1, fy + 16]], '#8fd3ff'); P.line(fx + fw + 3, fy + 9, fx + fw + 6, fy + 14, '#d7f0ff');
    P.rect(fx + fw, fy + fh - 8, 14, 3, KMW_RED); P.rect(fx + fw + 11, fy + fh - 4, 3, 2, '#fff3b0');
    // Verkaufsklappe: Markise hochgeklappt, Innenraum mit Koch, Regal, Theke mit Ketchup und Senf
    P.rect(fx + 3, fy + 3, 38, 2, OUT); for (let x = fx + 2; x < fx + 43; x++) P.rect(x, fy + 1, 1, 2, Math.floor((x - fx) / 3) % 2 ? '#ffffff' : KMW_RED);
    P.rect(fx + 4, fy + 5, 36, 14, '#4a3a34'); P.rect(fx + 5, fy + 6, 34, 12, '#6b5a50');
    P.rect(fx + 6, fy + 7, 12, 1, '#8d7a6e'); [8, 11, 14].forEach(dx => P.rect(fx + dx, fy + 5 + 0, 2, 2, ['#e53935', '#f4d35e', '#95e06c'][dx % 3]));   // Regal
    const cook = blink(t, 1.2);
    P.rect(fx + 21, fy + 9, 6, 5, '#f0b38f'); P.rect(fx + 20, fy + 6 - cook, 8, 3, '#ffffff'); P.rect(fx + 21, fy + 5 - cook, 6, 1, '#ffffff'); P.px(fx + 22, fy + 11, OUT); P.px(fx + 25, fy + 11, OUT); P.rect(fx + 19, fy + 14, 10, 4, '#ffffff');
    P.rect(fx + 29, fy + 13 - cook, 1, 3, '#9aa3ad'); P.rect(fx + 28, fy + 12 - cook, 3, 1, '#9aa3ad');   // Wender
    for (let k = 0; k < 2; k++) { const ph = (t * 0.8 + k / 2) % 1; P.px(fx + 34 + k * 2, fy + 14 - Math.round(ph * 8), 'rgba(255,255,255,' + (0.8 - ph * 0.7).toFixed(2) + ')'); }
    P.rect(fx + 2, fy + 18, 40, 3, '#c3cbd3'); P.rect(fx + 2, fy + 18, 40, 1, '#e6ecf1'); P.rect(fx + 4, fy + 21, 1, 2, '#9aa3ad'); P.rect(fx + 39, fy + 21, 1, 2, '#9aa3ad');
    P.rect(fx + 6, fy + 14, 2, 4, '#e53935'); P.px(fx + 6, fy + 13, '#ffffff'); P.rect(fx + 9, fy + 14, 2, 4, '#f1c40f'); P.px(fx + 9, fy + 13, '#ffffff');
    P.rect(fx + 13, fy + 16, 4, 2, '#e8b04a'); P.rect(fx + 34, fy + 16, 5, 2, '#b5543c');
    // Tafel und Logo
    P.rect(fx + 27, fy + 22, 15, 4, '#2b3a2f'); for (let k = 0; k < 3; k++) P.rect(fx + 29 + k * 4, fy + 23 + (k % 2), 3, 1, '#e6ecf1');
    P.rect(fx + 3, fy + 21, 17, 6, '#ffffff'); logo(P, fx + 4, fy + 22);
    // Räder und Trittstufe
    P.rect(fx + 8, fy + fh + 1, 12, 1, '#7d858f');
    [fx + 12, fx + fw + 6].forEach(x => { P.disc(x, fy + fh + 1, 5, '#2b2b33'); P.disc(x, fy + fh + 2, 4, OUT); P.disc(x, fy + fh + 2, 2, '#c3cbd3'); P.px(x, fy + fh + 2, '#5d6670'); });
    // Gast in der Schlange
    guest(P, fx + 30, 74, '#2e6fb5', '#1e1410', { wave: blink(t, 1.5) ? 1 : 2 });
    sign(P, 66, 14, 'SOMMERFEST');
    partyPeople(ctx, P, t, d, '#f4d35e');
  }, 'Sommerfest am Rheinufer: Lichterkette, Ausflugsschiff auf dem Rhein, ein KMW-Foodtruck mit Markise, Koch und Würstchen, Sonnenschirm und Bierbank mit Gästen.');

  S.register('party-herbst', (ctx, P, t, d) => {
    outdoor(P, ['#f0a868', '#f4b87e', '#f6c894', '#f8d7ac', '#fbe6c6'], '#93a548', { t, hillColor: '#b89a5a' });
    // Weinberg mit Rebzeilen am Hang
    P.poly([[0, 66], [0, 36], [60, 30], [130, 40], [200, 34], [200, 66]], '#a58c4a'); P.poly([[0, 36], [60, 30], [130, 40], [200, 34], [200, 37], [130, 43], [60, 33], [0, 39]], '#b89c58');
    for (let r = 0; r < 6; r++) {
      const y = 36 + r * 5;
      for (let x = 2 + (r % 2) * 3; x < W; x += 6) { P.rect(x, y, 1, 3, '#6b4a2b'); P.px(x - 1, y - 1, ['#7a8a3a', '#c0621f', '#e0b03a', '#9a4a20'][(x + r) % 4]); P.px(x + 1, y - 1, ['#c0621f', '#7a8a3a', '#e0b03a'][(x + r) % 3]); if ((x + r) % 5 === 0) P.px(x, y + 1, '#6c3483'); }
    }
    // fallende Blätter
    for (let i = 0; i < 6; i++) { const x = (i * 41 + t * 10) % W, y = (i * 17 + t * 14) % 60; P.px(Math.round(x), Math.round(y), ['#c0621f', '#e0b03a', '#9a4a20'][i % 3]); }
    lightString(P, t, 4);
    // Weinstand: steht mit Pfosten auf dem Boden, Theke, Regal mit Flaschen, Winzerin, Traubengirlande
    const wx = 134, wy = 22, ww = 60, gy = FLOOR + 4;
    P.rect(wx + 2, gy, ww, 2, 'rgba(40,20,10,.3)');
    P.poly([[wx - 4, wy + 6], [wx + ww / 2, wy - 6], [wx + ww + 4, wy + 6]], OUT); P.poly([[wx - 2, wy + 5], [wx + ww / 2, wy - 4], [wx + ww + 2, wy + 5]], '#a94a35');
    for (let r = 0; r < 3; r++) { const y = wy - 1 + r * 2, half = Math.round((y - (wy - 4)) * (ww / 2 + 2) / 9); for (let x = wx + ww / 2 - half + r; x < wx + ww / 2 + half; x += 3) P.px(x, y, '#8e3b2b'); }
    P.rect(wx - 3, wy + 5, ww + 6, 3, '#7a3a28');
    P.rect(wx, wy + 8, ww, gy - wy - 8, '#3e2a1e');                                   // Rückwand innen
    for (let k = 0; k < 3; k++) { P.rect(wx + 4, wy + 13 + k * 6, 30, 1, '#7a5a3a'); for (let b = 0; b < 7; b++) { const bx = wx + 5 + b * 4; P.rect(bx, wy + 9 + k * 6, 2, 4, ['#2f5a2f', '#7a1f2b', '#e8d8a0'][(b + k) % 3]); P.px(bx, wy + 8 + k * 6, '#2b2b2b'); } }
    // Winzerin hinter der Theke
    const wv = blink(t, 1.4);
    P.rect(wx + 43, wy + 18, 9, 8, '#7a1f2b'); P.rect(wx + 44, wy + 12, 7, 6, '#f0b38f'); P.rect(wx + 43, wy + 10, 9, 3, '#3a2418'); P.rect(wx + 43, wy + 12, 2, 6, '#3a2418');
    P.px(wx + 46, wy + 14, OUT); P.px(wx + 49, wy + 14, OUT); P.rect(wx + 47, wy + 16, 2, 1, '#b5543c');
    P.rect(wx + 52, wy + 17 - wv * 3, 2, 6, '#7a1f2b'); P.rect(wx + 52, wy + 14 - wv * 3, 3, 4, '#e8d8a0'); P.px(wx + 53, wy + 13 - wv * 3, '#ffffff');   // Glas Federweißer
    // Pfosten bis zum Boden, Theke mit Schild
    [wx - 1, wx + ww - 2].forEach(x => { P.rect(x, wy + 5, 3, gy - wy - 5, '#5a3a24'); P.rect(x, wy + 5, 1, gy - wy - 5, '#7a5234'); });
    P.rect(wx, wy + 26, ww, 3, '#a0724e'); P.rect(wx, wy + 26, ww, 1, '#c08a5e');
    P.rect(wx + 2, wy + 29, ww - 4, gy - wy - 29, '#7a5a3a'); for (let x = wx + 4; x < wx + ww - 2; x += 5) P.rect(x, wy + 29, 1, gy - wy - 29, '#6b4a2b');
    P.rect(wx + 9, wy + 32, 40, 9, '#f4e8cf'); P.rect(wx + 9, wy + 32, 40, 1, '#ffffff'); P.text(wx + 14, wy + 34, 'WEINFEST', '#7a1f2b');
    for (let x = wx; x < wx + ww; x += 8) { P.disc(x + 3, wy + 9, 1, '#6c3483'); P.disc(x + 2, wy + 8, 1, '#8e44ad'); P.disc(x + 4, wy + 8, 1, '#8e44ad'); P.px(x + 3, wy + 7, '#3f8f4f'); P.px(x + 7, wy + 7, '#7a8a3a'); }
    // Fass als Stehtisch mit Zwiebelkuchen und Gläsern, Gast
    const bx = 34, by = 66;
    P.ellipse(bx, by, 9, 11, OUT); P.ellipse(bx, by, 8, 10, '#8d5a3b'); P.ellipse(bx - 3, by, 3, 9, '#a0724e');
    [by - 6, by + 5].forEach(y => P.rect(bx - 8, y, 17, 1, '#5d6778')); P.ellipse(bx, by - 10, 8, 2, '#a0724e'); P.ellipse(bx, by - 10, 6, 1, '#7a5234');
    P.rect(bx - 6, by - 13, 7, 2, '#e8c070'); P.rect(bx - 6, by - 13, 7, 1, '#f4d890'); P.px(bx - 4, by - 13, '#8a6030');
    glass(P, bx + 2, by - 16, '#e8d8a0'); P.rect(bx + 6, by - 20, 2, 7, '#2f5a2f'); P.rect(bx + 6, by - 22, 1, 2, '#2f5a2f'); P.rect(bx + 6, by - 17, 2, 2, '#f4f1e6');
    guest(P, 16, 76, '#7a8a3a', '#8a8f96', { drink: '#e8d8a0', hat: '#5a3a24' });
    guest(P, 54, 76, '#c0621f', '#3a2418', { long: true, wave: blink(t, 1.5) ? 1 : 2 });
    // Fässer vor dem Stand, Kürbisse
    [[142, 74], [158, 74]].forEach(([x, y]) => { P.ellipse(x, y, 6, 7, OUT); P.ellipse(x, y, 5, 6, '#8d5a3b'); P.ellipse(x - 2, y, 2, 5, '#a0724e'); P.rect(x - 5, y - 4, 11, 1, '#5d6778'); P.rect(x - 5, y + 3, 11, 1, '#5d6778'); });
    [[178, 79], [186, 80]].forEach(([x, y], i) => { P.ellipse(x, y, 4 - i, 3 - i, '#e67e22'); P.px(x - 1, y - 1, '#f5a65b'); P.rect(x, y - 4 + i, 1, 2, '#5a6a2a'); });
    partyPeople(ctx, P, t, d, '#e8c95a');
  }, 'Weinfest auf der Aue: Weinstand mit Flaschenregal und Winzerin, Traubengirlande, Fass als Stehtisch mit Zwiebelkuchen und Federweißer, Weinberg im Herbstlaub.');

  S.register('party-winter', (ctx, P, t, d) => {
    room(P, '#3b2f4a', { lamps: [], outlet: false, floor: '#7a5a48' });
    // Teppich
    P.rect(40, FLOOR + 2, 120, 10, '#8e2b2b'); P.rect(42, FLOOR + 3, 116, 8, '#a83a32'); for (let x = 44; x < 156; x += 6) P.px(x, FLOOR + 7, '#e8c070');
    // Fenster mit Schnee und Straßenlaterne
    window_(P, 14, 10, t, true);
    for (let i = 0; i < 14; i++) P.px(16 + (i * 7) % 32, 12 + ((i * 5 + Math.floor(t * 6)) % 22), '#ffffff');
    P.rect(40, 14, 1, 20, '#4d5566'); P.rect(38, 12, 5, 3, '#ffe9a8');
    P.rect(14, 34, 34, 2, '#ffffff');                                                     // Schnee auf der Fensterbank
    // Kerzen auf der Fensterbank
    [20, 28].forEach(x => { P.rect(x, 30, 2, 4, '#fbf3ec'); P.px(x, 29 - blink(t * 2, 3), '#ffd166'); P.px(x + 1, 28, 'rgba(255,209,102,.5)'); });
    lightString(P, t, 3);
    // Tannengirlande mit Sternen an der Wand
    for (let x = 60; x < 140; x++) { const y = 20 + Math.round(Math.sin((x - 60) / 80 * Math.PI) * 4); P.px(x, y, '#2f6e3c'); P.px(x, y + 1, '#3f8a4a'); if (x % 10 === 5) { P.px(x, y + 2, '#f1c40f'); P.px(x - 1, y + 3, '#f1c40f'); P.px(x + 1, y + 3, '#f1c40f'); P.px(x, y + 4, '#f1c40f'); } }
    logoPlate(P, 138, 32, 1);
    // Weihnachtsbaum mit Kugeln, Lichtern, Stern
    for (let i = 0; i < 4; i++) { const w = 6 + i * 4, y = 18 + i * 10; P.poly([[164 - w - 1, y + 12], [164, y - 2], [164 + w + 1, y + 12]], OUT); P.poly([[164 - w, y + 11], [164, y], [164 + w, y + 11]], i % 2 ? '#2f6e3c' : '#3f8a4a'); P.line(164 - w + 2, y + 10, 164, y + 1, '#4f9a5a'); }
    P.rect(162, 62, 4, 6, '#6b4a2b'); P.rect(158, 66, 12, 4, KMW_RED); P.rect(158, 66, 12, 1, '#ff5a4a');
    [[160, 28, KMW_RED], [168, 34, '#f1c40f'], [156, 42, '#4cc9f0'], [171, 47, KMW_RED], [160, 52, '#ffffff'], [150, 58, '#f1c40f'], [176, 58, '#4cc9f0']].forEach(([x, y, c]) => { P.disc(x, y, 1, c); P.px(x - 1, y - 1, '#ffffff'); });
    for (let i = 0; i < 12; i++) { const y = 24 + (i * 7) % 38, w = 3 + (y - 18) / 3.2, x = 164 + Math.round(((i * 37) % 10 / 10 - 0.5) * 2 * w); P.px(x, y, (i + Math.floor(t * 3)) % 3 ? '#fff3b0' : '#2f6e3c'); }
    P.poly([[164, 9], [166, 14], [162, 14]], '#f1c40f'); P.poly([[160, 12], [168, 12], [164, 16]], '#f1c40f'); P.px(164, 8, '#fff3b0');
    // Geschenke mit Schleifen
    [[146, 64, KMW_RED, '#f1c40f'], [178, 65, '#2e6fb5', '#ffffff'], [186, 62, '#f4d35e', KMW_RED], [138, 67, '#27ae60', '#ffffff']].forEach(([x, y, c, r]) => { P.rect(x, y, 8, FLOOR + 2 - y, OUT); P.rect(x + 1, y + 1, 6, FLOOR + 1 - y, c); P.rect(x + 3, y, 2, FLOOR + 2 - y, r); P.rect(x + 1, y + 3, 6, 1, r); P.px(x + 2, y - 1, r); P.px(x + 5, y - 1, r); });
    // Buffet: Glühweintopf mit Dampf, Plätzchenteller, Tassen
    P.rect(46, 56, 30, 3, '#f4f1e6'); P.rect(46, 59, 30, 5, '#e8e0cc'); for (let x = 47; x < 76; x += 3) P.px(x, 63, '#d64535'); P.rect(48, 64, 2, 6, '#6d4430'); P.rect(72, 64, 2, 6, '#6d4430');
    P.rect(49, 48, 11, 8, OUT); P.rect(50, 49, 9, 7, '#7d858f'); P.rect(50, 49, 9, 1, '#a0a8b0'); P.rect(51, 50, 7, 2, '#8e1f2b'); P.rect(48, 51, 1, 2, OUT); P.rect(60, 51, 1, 2, OUT);
    for (let k = 0; k < 3; k++) { const ph = (t * 0.6 + k / 3) % 1; P.px(52 + k * 2 + Math.round(Math.sin(ph * 6)), 46 - Math.round(ph * 10), 'rgba(255,255,255,' + (0.7 - ph * 0.6).toFixed(2) + ')'); }
    P.ellipse(67, 55, 5, 1, '#ffffff'); [[64, 54, '#e8b04a'], [67, 53, '#a8662a'], [70, 54, '#f4d890'], [66, 55, '#e8b04a']].forEach(([x, y, c]) => { P.rect(x, y, 2, 1, c); });
    mug(P, 70, 49);
    // Gäste im Hintergrund: einer mit Weihnachtsmütze
    guest(P, 36, 74, '#2c3e66', '#3a2418', { drink: '#8e1f2b', hat: '#c0392b' });
    guest(P, 192, 75, '#7a1f2b', '#c9a36a', { long: true, wave: blink(t, 1.5) ? 1 : 2 });
    sign(P, 100, 8, 'WEIHNACHTSFEIER');
    partyPeople(ctx, P, t, d, '#a93226');
  }, 'Weihnachtsfeier: Lichterbaum mit Kugeln und Stern, Geschenke mit Schleifen, Buffet mit Glühweintopf und Plätzchen, Kerzen am verschneiten Fenster, Gäste mit Weihnachtsmütze.');


  Object.assign(S.CAPTIONS, { 'end-garten': 'Ruhestand im Garten', 'end-dozent': 'Gastdozent an der Hochschule', 'end-zeitzeuge': 'Zeitzeuge auf der Aue', 'end-reise': 'Im Wohnmobil unterwegs', 'end-botschafter': 'KI-Botschafter' });
})(globalThis);
