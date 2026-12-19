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

  S.register('end-mentor', (ctx, P, t) => {
    room(P, '#3d5566', { window: [154, 10], t, lamps: [60, 130] });
    sign(P, 82, 8, 'KI-PATEN');
    logoPlate(P, 26, 22, 2);
    // Tafel mit „Prompt“
    P.rect(56, 22, 60, 30, OUT); P.rect(57, 23, 58, 28, '#2f4f3f'); dither(P, 57, 23, 58, 2, '#3a5c4a');
    P.text(60, 26, 'GUTER PROMPT:', '#e8eef2'); P.text(60, 34, '1 ROLLE', '#f4d35e'); P.text(60, 40, '2 KONTEXT', '#f4d35e'); P.text(60, 46 - 0, '3 PRÜFEN!', KMW_RED);
    shadow(P, 40);
    fig(ctx, 40, FEET, A(SENIOR, { body: '#4f7cac', badge: true, arms: { r: 'point' } }));
    // Azubis an Tischen mit Laptops
    [[110, '#7a4a28', '#27ae60'], [140, '#1e1410', '#8e44ad'], [170, '#c0703a', KMW_RED]].forEach(([x, hair, body], i) => {
      kid(P, x, FEET - 6, { body, pants: '#2b3140', hair, pigtails: i === 2, up: i === 1 && blink(t, 1.5) });
      P.rect(x - 12, 62, 24, 3, OUT); P.rect(x - 11, 62, 22, 2, '#8d5a3b'); P.rect(x - 10, 65, 2, 7, '#6d4430'); P.rect(x + 8, 65, 2, 7, '#6d4430');
      P.rect(x - 5, 56, 10, 6, OUT); P.rect(x - 4, 57, 8, 4, '#4cc9f0');
    });
    if (blink(t)) P.text(137, 28, '?', '#f1c40f');
  }, 'Als ehrenamtlicher KI-Pate erklärt der Ruheständler Azubis an der Tafel, wie ein guter Prompt aussieht.');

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
    P.text(74, 8, 'KI IN DER ENERGIEWIRTSCHAFT', '#ffffff');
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

  Object.assign(S.CAPTIONS, { 'end-garten': 'Ruhestand im Garten', 'end-mentor': 'KI-Pate im Ehrenamt', 'end-reise': 'Im Wohnmobil unterwegs', 'end-botschafter': 'KI-Botschafter' });
})(globalThis);
