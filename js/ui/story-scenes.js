/* Kai unterwegs – Pixelszenen für Ruhestands-Enden, Spätfolgen, Kollegen-Netzwerk und Kapitelkarten. */
(function (root) {
  'use strict';
  const FA = root.FA;
  const S = FA.ui.scenes, K = S.kit;
  const { fig, kid, room, outdoor, cloud, sun, heart, window_, sign, confetti, shadow, plant, lite, dark,
    logo, logoPlate, dither, photo, mug, turbine, skyline, balloon, table, MW_GREY,
    W, H, FLOOR, FEET, OUT, KMW_RED, AZUBI, MEISTER, CHEF, ME, A } = K;
  const blink = (t, f) => Math.floor((t || 0) * (f || 2)) % 2;
  const SENIOR = A(MEISTER, { helmet: null, top: 'shirt', body: '#c0703a' });

  /* ---------- Ruhestands-Enden ---------- */
  S.register('end-garten', (ctx, P, t) => {
    outdoor(P, ['#5aa8e0', '#6eb8ec', '#8fcbf2', '#b0dcf6', '#d2ecfa'], '#6fbf4f', { t, skyline: [118, '#a9bfd1'], turbines: [[168, 20], [184, 16]] });
    sun(P, 26, 14); cloud(P, 70, 12, 24);
    // Laube mit Wimpel, Beet, Tomaten, Sonnenblumen, Gartenzwerg
    P.rect(8, 28, 46, 44, 'rgba(0,0,0,.18)');
    P.rect(5, 26, 46, 44, OUT); P.rect(6, 27, 44, 43, '#c79a6a'); for (let x = 8; x < 50; x += 5) P.rect(x, 27, 1, 43, '#b0855a');
    P.poly([[0, 27], [28, 10], [56, 27]], OUT); P.poly([[3, 26], [28, 12], [53, 26]], '#2e8b57'); P.line(28, 12, 53, 26, '#3fa06a');
    P.rect(22, 46, 12, 24, OUT); P.rect(23, 47, 10, 23, '#7a5a3a'); P.px(31, 58, '#f1c40f');
    P.rect(10, 34, 9, 8, OUT); P.rect(11, 35, 7, 6, '#8fd3ff'); P.rect(38, 34, 9, 8, OUT); P.rect(39, 35, 7, 6, '#8fd3ff');
    P.line(28, 12, 28, 4, '#7a5a3a'); P.poly([[29, 4], [36, 6], [29, 8]], KMW_RED);
    for (let x = 62; x < 110; x += 8) { P.rect(x, 56, 1, 14, '#7a5a3a'); P.disc(x + 1, 52, 3, '#3f8f4f'); P.disc(x + 2, 55, 1, KMW_RED); P.px(x - 1, 50, KMW_RED); }
    P.rect(60, 68, 52, 3, '#6d4c2f');
    [[118, 38], [128, 34]].forEach(([x, y]) => { P.rect(x, y, 1, FLOOR - y, '#3f8f4f'); P.disc(x, y, 4, OUT); P.disc(x, y, 4, '#f1c40f'); P.disc(x, y, 2, '#7a4a28'); });
    P.poly([[186, 62], [190, 53], [194, 62]], KMW_RED); P.rect(187, 62, 7, 3, '#f0b38f'); P.rect(187, 64, 7, 3, '#f4f6f7'); P.rect(187, 67, 7, 4, '#2e6fb5');
    // Hängematte zwischen zwei Pfosten
    P.rect(140, 40, 2, 31, '#7a5a3a'); P.rect(176, 40, 2, 31, '#7a5a3a');
    for (let x = 142; x < 176; x++) { const y = 50 + Math.round(Math.sin((x - 142) / 34 * Math.PI) * 8 + Math.sin(t * 1.5) * 1); P.rect(x, y, 1, 3, (x % 4 < 2) ? '#e74c3c' : '#f4f6f7'); }
    P.rect(150, 51, 18, 5, '#c0703a'); P.disc(147, 52, 3, '#f0b38f'); P.rect(144, 49, 6, 2, '#f4d35e'); P.rect(166, 54, 4, 3, '#2b3140');
    P.text(160, 36 - blink(t), 'Z', '#ffffff'); P.text(166, 30 - blink(t), 'Z', '#ffffff');
    mug(P, 132, 62);
  }, 'Ruhestand im Schrebergarten: Laube mit KMW-Wimpel, Tomatenbeet, Sonnenblumen und ein Nickerchen in der Hängematte.');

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
    // Leinwand mit Vortragsfolie: kleines neuronales Netz für die Lastprognose
    const sx = 60, sy = 6, sw = 84, sh = 42;
    P.rect(sx - 2, sy - 2, sw + 4, 2, '#2b2b2b'); P.rect(sx - 1, sy, sw + 2, sh + 1, OUT); P.rect(sx, sy, sw, sh, '#f7f9fb'); P.rect(sx, sy, sw, 1, '#ffffff');
    P.rect(sx, sy + sh - 3, sw, 3, KMW_RED); logo(P, sx + sw - 15, sy + 2);
    const L = [[sx + 12, [14, 21, 28]], [sx + 30, [12, 18, 24, 30]], [sx + 48, [17, 25]]].map(([x, ys]) => ys.map(y => [x, sy + y]));
    for (let i = 0; i < 2; i++) L[i].forEach(a => L[i + 1].forEach(b => P.line(a[0], a[1], b[0], b[1], '#c3cdd6')));
    L.forEach((col, i) => col.forEach(([x, y], j) => { P.disc(x, y, 2, OUT); P.disc(x, y, 1, ['#4cc9f0', '#f4d35e', '#95e06c'][i]); }));
    // Lastkurve rechts daneben
    for (let x = 0; x < 22; x++) { const y = sy + 26 - Math.round(Math.sin(x / 3.5) * 5 + x / 5); P.px(sx + 58 + x, y, '#2e6fb5'); if (x > 15) P.px(sx + 58 + x, y + 1, KMW_RED); }
    P.rect(sx + 58, sy + 32, 22, 1, '#9aa3ad'); P.rect(sx + 58, sy + 14, 1, 19, '#9aa3ad');
    const ld = L[2][Math.floor(t * 0.8) % 2];                                               // Laserpointer
    if (blink(t, 3)) { P.px(ld[0] + 3, ld[1], '#ff3b30'); P.px(ld[0] + 4, ld[1], 'rgba(255,59,48,.5)'); }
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
  }, 'Als Gastdozent erklärt der Ruheständler im Hörsaal an einem kleinen neuronalen Netz, wie KI die Last im Kraftwerk vorhersagt; eine Studentin meldet sich.');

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
    // Meer und Sonne
    P.rect(0, 36, W, 26, '#3a88c0'); P.rect(0, 36, W, 1, '#6fb3de'); dither(P, 0, 37, W, 2, '#4f9dd1');
    P.disc(150, 36, 12, '#ffe066'); P.rect(130, 36, 40, 12, '#3a88c0');
    for (let y = 38; y < 60; y += 3) P.rect(140 + Math.round(Math.sin(t * 2 + y) * 2), y, 20 - (y - 38) / 2, 1, '#ffd27a');
    for (let i = 0; i < 6; i++) P.rect((i * 37 + t * 6) % W, 44 + (i * 7) % 14, 6, 1, '#d7f0ff');
    // Leuchtturm
    P.rect(22, 12, 8, 26, OUT); P.rect(23, 13, 6, 25, '#ffffff'); [17, 25, 33].forEach(y => P.rect(23, y, 6, 3, KMW_RED)); P.rect(21, 9, 10, 4, OUT); P.rect(22, 10, 8, 2, blink(t) ? '#fff3b0' : '#ffd166');
    P.rect(0, 60, W, 10, '#e8d39a'); dither(P, 0, 60, W, 1, '#f4e4b4');
    // Wohnmobil in KMW-Rot und Weiß
    const vx = 70 + Math.round(Math.sin(t) * 1);
    P.rect(vx + 3, FLOOR + 6, 62, 2, 'rgba(0,0,0,.25)');
    P.rect(vx - 1, 41, 64, 30, OUT); P.rect(vx, 42, 62, 28, '#fbf8f1'); P.rect(vx, 42, 62, 2, '#ffffff'); P.rect(vx, 58, 62, 4, KMW_RED); P.rect(vx, 62, 62, 2, MW_GREY);
    P.rect(vx + 46, 48, 15, 9, '#8fd3ff'); P.line(vx + 47, 49, vx + 52, 54, '#d7f0ff');
    P.rect(vx + 6, 47, 12, 8, '#8fd3ff'); P.rect(vx + 22, 47, 12, 8, '#8fd3ff'); P.rect(vx + 22, 51, 12, 4, '#f4d35e');
    P.disc(vx + 10, 50, 2, '#f0b38f'); P.rect(vx + 8, 47, 5, 2, '#d9d9d9');
    P.rect(vx + 36, 46, 8, 16, '#e4ddcf'); P.px(vx + 42, 54, '#9aa3ad');
    P.rect(vx + 8, 36, 30, 6, OUT); P.rect(vx + 9, 37, 28, 4, '#2e6fb5'); P.rect(vx + 14, 34, 18, 2, '#c0703a');   // Dachbox mit Surfbrett
    [vx + 14, vx + 50].forEach(x => { P.disc(x, 71, 5, OUT); P.disc(x, 71, 3, '#3b3f48'); P.disc(x, 71, 1, '#d0d6de'); });
    P.rect(vx + 3, 64, 17, 6, '#fbf8f1'); logo(P, vx + 4, 64);
    // Postkarte und Möwen
    P.rect(160, 62, 24, 16, OUT); P.rect(161, 63, 22, 14, '#fbf3ec'); P.rect(162, 64, 9, 7, '#8fd3ff'); P.rect(175, 64, 6, 4, KMW_RED); P.rect(173, 70, 9, 1, '#b0b8c0'); P.rect(173, 73, 7, 1, '#b0b8c0');
    for (let i = 0; i < 3; i++) { const x = (40 + i * 30 + t * 12) % (W + 20), y = 16 + i * 5, u = blink(t * 3 + i); P.px(x - 2, y - u, '#2a2a2a'); P.px(x - 1, y + 1 - u, '#2a2a2a'); P.px(x, y, '#2a2a2a'); P.px(x + 1, y + 1 - u, '#2a2a2a'); P.px(x + 2, y - u, '#2a2a2a'); }
  }, 'Im KMW-roten Wohnmobil an der Küste: Sonnenuntergang über dem Meer, Leuchtturm und eine Postkarte ans alte Team.');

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

  S.register('party-fruehling', (ctx, P, t, d) => {
    outdoor(P, ['#8fd0f4', '#a8dcf6', '#c2e7f9', '#dcf1fb', '#f0f9fd'], '#7cc04f', { t, hillColor: '#a8d69a', skyline: [150, '#9fb4c6'] });
    sun(P, 24, 14); cloud(P, 120, 10, 18);
    // Maibaum mit Kranz und flatternden Bändern
    P.rect(99, 6, 3, FLOOR - 6, '#e9d8b4'); for (let y = 8; y < FLOOR; y += 6) P.rect(99, y, 3, 2, '#2e6fb5');
    P.ellipse(100, 12, 9, 3, '#3f8f4f'); P.px(94, 11, KMW_RED); P.px(106, 12, '#ffffff'); P.px(100, 14, KMW_RED);
    [[KMW_RED, -1], ['#ffffff', 1], [MW_GREY, -1], ['#f4d35e', 1]].forEach(([c, sgn], i) => { for (let k = 0; k < 16; k++) P.px(100 + sgn * (k + 2), 15 + i * 2 + k + Math.round(Math.sin(t * 4 + k / 2 + i) * 1.5), c); });
    // Grill mit Rauch, Bank, Wimpel
    P.rect(150, 56, 18, 4, OUT); P.rect(151, 56, 16, 3, '#3b3f48'); P.rect(152, 60, 2, 10, OUT); P.rect(164, 60, 2, 10, OUT);
    for (let k = 0; k < 4; k++) P.rect(153 + k * 4, 54, 3, 2, k % 2 ? '#b5651d' : '#c0392b');
    for (let k = 0; k < 3; k++) { const ph = (t * 0.5 + k / 3) % 1; P.disc(158 + ph * 6, 50 - ph * 20, 1 + Math.round(ph * 3), 'rgba(255,255,255,.6)'); }
    P.rect(20, 60, 36, 3, '#b07a3a'); P.rect(22, 63, 2, 7, '#5d4037'); P.rect(52, 63, 2, 7, '#5d4037'); mug(P, 30, 53); mug(P, 44, 53);
    sign(P, 40, 6, 'MAIFEST');
    partyPeople(ctx, P, t, d, '#f4d35e');
  }, 'Maifest: Maibaum mit bunten Bändern, Grill und zwei anstoßende Kollegen.');

  S.register('party-sommer', (ctx, P, t, d) => {
    outdoor(P, ['#3f9fe6', '#56b0ef', '#70c0f4', '#93d1f7', '#bde3fa'], '#6cae48', { t, hills: false, skyline: [8, '#8aa3b8'], turbines: [[60, 18]] });
    P.rect(0, 52, W, 10, '#3a88c0'); P.rect(0, 52, W, 1, '#6fb3de'); for (let i = 0; i < 8; i++) P.rect((i * 31 + t * 8) % W, 55 + (i % 3) * 2, 5, 1, '#d6eef9');
    P.rect(0, 62, W, 2, '#d9c48a');
    sun(P, 176, 12);
    lightString(P, t, 6);
    // Foodtruck in KMW-Farben
    P.rect(140, 30, 50, 30, OUT); P.rect(141, 31, 48, 28, '#ffffff'); P.rect(141, 50, 48, 4, KMW_RED); P.rect(141, 54, 48, 2, MW_GREY);
    P.rect(146, 35, 30, 12, '#2c3444'); P.rect(146, 35, 30, 2, '#f4d35e'); P.rect(150, 40, 8, 6, '#f0b38f'); P.rect(150, 38, 8, 2, '#3a2418');
    logo(P, 178, 36); [148, 182].forEach(x => { P.disc(x, 60, 4, OUT); P.disc(x, 60, 2, '#9aa3ad'); });
    // Bierbank-Garnitur
    P.rect(16, 60, 44, 3, '#b07a3a'); P.rect(18, 63, 2, 7, '#5d4037'); P.rect(56, 63, 2, 7, '#5d4037'); glass(P, 26, 55, '#f4d35e'); glass(P, 44, 55, '#f78fb3');
    sign(P, 40, 12, 'SOMMERFEST');
    partyPeople(ctx, P, t, d, '#f4d35e');
  }, 'Sommerfest am Rheinufer mit Lichterkette, KMW-Foodtruck und Bierbank.');

  S.register('party-herbst', (ctx, P, t, d) => {
    outdoor(P, ['#f0a868', '#f4b87e', '#f6c894', '#f8d7ac', '#fbe6c6'], '#93a548', { t, hillColor: '#b89a5a' });
    // Weinberg-Reihen auf dem Hügel
    for (let r = 0; r < 4; r++) for (let x = 4 + r * 3; x < W; x += 9) { P.rect(x, 40 + r * 4, 1, 3, '#6b4a2b'); P.px(x + 1, 39 + r * 4, ['#7a8a3a', '#c0621f', '#e0b03a'][(x + r) % 3]); }
    lightString(P, t, 4);
    // Weinstand mit Fässern und Trauben
    P.rect(136, 24, 56, 6, OUT); P.poly([[134, 24], [164, 14], [194, 24]], '#8e3b2b'); P.poly([[138, 23], [164, 16], [190, 23]], '#a94a35');
    P.rect(138, 30, 52, 24, '#7a5a3a'); for (let x = 140; x < 190; x += 5) P.rect(x, 30, 1, 24, '#6b4a2b');
    P.rect(136, 46, 56, 4, '#5d4037'); P.text(144, 33, 'WEINFEST', '#f4d35e');
    [[146, 40], [166, 40], [180, 40]].forEach(([x, y]) => { P.disc(x, y + 2, 1, '#6c3483'); P.disc(x - 1, y, 1, '#8e44ad'); P.disc(x + 1, y, 1, '#8e44ad'); P.px(x, y - 2, '#3f8f4f'); });
    [[146, 62], [160, 62]].forEach(([x, y]) => { P.ellipse(x, y, 6, 8, OUT); P.ellipse(x, y, 5, 7, '#8d5a3b'); P.rect(x - 5, y - 4, 11, 1, '#5d6778'); P.rect(x - 5, y + 3, 11, 1, '#5d6778'); });
    // Stehtisch mit Weinflasche
    P.rect(18, 50, 24, 3, '#6d4c41'); P.rect(29, 53, 2, 17, '#5d4037'); P.rect(25, 41, 3, 9, '#2f5a2f'); P.rect(26, 39, 1, 2, '#2f5a2f'); P.rect(25, 45, 3, 2, '#f4f1e6');
    glass(P, 33, 45, '#c0392b');
    partyPeople(ctx, P, t, d, '#e8c95a');
  }, 'Weinfest im Herbst: Weinstand mit Fässern und Trauben, Weinberg im Hintergrund.');

  S.register('party-winter', (ctx, P, t, d) => {
    room(P, '#3b2f4a', { lamps: [], outlet: false, floor: '#7a5a48' });
    window_(P, 18, 10, t, true);
    for (let i = 0; i < 14; i++) P.px(20 + (i * 7) % 32, 12 + ((i * 5 + Math.floor(t * 6)) % 22), '#ffffff');
    lightString(P, t, 3);
    // Weihnachtsbaum mit Lichtern und Stern
    for (let i = 0; i < 4; i++) { const w = 6 + i * 4, y = 18 + i * 10; P.poly([[160 - w - 1, y + 12], [160, y - 2], [160 + w + 1, y + 12]], OUT); P.poly([[160 - w, y + 11], [160, y], [160 + w, y + 11]], i % 2 ? '#2f6e3c' : '#3f8a4a'); }
    P.rect(158, 62, 4, 8, '#6b4a2b');
    for (let i = 0; i < 12; i++) { const y = 24 + (i * 7) % 38, w = 3 + (y - 18) / 3.2, x = 160 + Math.round(((i * 37) % 10 / 10 - 0.5) * 2 * w); P.px(x, y, (i + Math.floor(t * 3)) % 3 ? [KMW_RED, '#f4d35e', '#4cc9f0', '#ffffff'][i % 4] : '#2f6e3c'); }
    P.poly([[160, 11], [162, 16], [158, 16]], '#f1c40f'); P.px(160, 10, '#fff3b0');
    // Geschenke und Glühwein
    [[140, 62, KMW_RED], [176, 63, '#2e6fb5'], [184, 61, '#f4d35e']].forEach(([x, y, c]) => { P.rect(x, y, 8, FLOOR - y, OUT); P.rect(x + 1, y + 1, 6, FLOOR - y - 1, c); P.rect(x + 3, y, 2, FLOOR - y, '#ffffff'); });
    P.rect(60, 58, 22, 3, '#8d5a3b'); P.rect(62, 61, 2, 9, '#6d4430'); P.rect(78, 61, 2, 9, '#6d4430'); mug(P, 64, 51); mug(P, 72, 51);
    P.disc(66, 48, 1, 'rgba(255,255,255,.6)'); P.disc(74, 47, 1, 'rgba(255,255,255,.6)');
    sign(P, 100, 13, 'WEIHNACHTSFEIER');
    partyPeople(ctx, P, t, d, '#a93226');
  }, 'Weihnachtsfeier mit Lichterbaum, Geschenken und Glühwein, draußen schneit es.');

  Object.assign(S.CAPTIONS, { 'end-garten': 'Ruhestand im Garten', 'end-dozent': 'Gastdozent an der Hochschule', 'end-zeitzeuge': 'Zeitzeuge auf der Aue', 'end-reise': 'Im Wohnmobil unterwegs', 'end-botschafter': 'KI-Botschafter' });
})(globalThis);
