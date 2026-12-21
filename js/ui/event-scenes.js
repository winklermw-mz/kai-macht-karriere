/* Kai macht Karriere – Pixelszenen für persönliche Lebensereignisse (Schlüssel = Karten-ID). */
(function (root) {
  'use strict';
  const FA = root.FA;
  const S = FA.ui.scenes, K = S.kit;
  const { fig, kid, room, outdoor, cloud, sun, heart, window_, sign, garland, confetti, shadow, plant, lite, dark,
    logo, logoPlate, dither, photo, mug, turbine, skyline, balloon, table, MW_GREY,
    W, H, FLOOR, FEET, OUT, KMW_RED, AZUBI, MEISTER, CHEF, ME, A } = K;
  const blink = (t, f) => Math.floor((t || 0) * (f || 2)) % 2;

  /* Hochzeit: Brautpaar unter dem Blumenbogen, Kollege im Warnweste gratuliert, Torte */
  S.register('KE-004', (ctx, P, t) => {
    outdoor(P, null, null, { t, skyline: [4, '#9fb8cc'], turbines: [[52, 20], [150, 16]] });
    sun(P, 178, 14); cloud(P, 22, 14, 22); cloud(P, 118, 9, 18);
    // Blumenbogen
    for (let a = 0; a <= 40; a++) { const ang = Math.PI * a / 40, x = Math.round(100 - Math.cos(ang) * 34), y = Math.round(60 - Math.sin(ang) * 46); P.rect(x - 1, y, 3, 3, '#7a5a3a'); P.px(x, y, '#9a7a52'); }
    [66, 134].forEach(x => { P.rect(x - 1, 60, 3, FLOOR - 60, '#7a5a3a'); P.rect(x, 60, 1, FLOOR - 60, '#9a7a52'); });
    for (let a = 0; a <= 40; a += 2) { const ang = Math.PI * a / 40, x = Math.round(100 - Math.cos(ang) * 34), y = Math.round(60 - Math.sin(ang) * 46);
      P.px(x - 2, y + 2, '#3f8f4f'); P.px(x + 2, y + 3, '#357a43');
      P.disc(x + (a % 4 ? 1 : -1), y + 1, 2, ['#ff8fb1', '#ffffff', '#ffd166', KMW_RED][a % 4]); P.px(x + (a % 4 ? 1 : -1) - 1, y, '#ffffff'); }
    // Stuhlreihe mit Schleifen
    [18, 34].forEach(x => { P.rect(x - 4, 62, 9, 2, '#fbf3ec'); P.rect(x - 4, 64, 1, 8, '#e4ddcf'); P.rect(x + 4, 64, 1, 8, '#e4ddcf'); P.rect(x + 4, 52, 1, 10, '#fbf3ec'); P.rect(x + 3, 55, 3, 3, KMW_RED); P.px(x + 4, 58, KMW_RED); });
    // Hochzeitstorte
    table(P, 150, 56, 22, true);
    P.rect(154, 44, 14, 12, OUT); P.rect(155, 50, 12, 6, '#fbf8f1'); P.rect(157, 45, 8, 5, '#fbf8f1'); P.rect(155, 52, 12, 1, KMW_RED); P.rect(157, 47, 8, 1, '#ff8fb1');
    P.rect(155, 50, 2, 6, '#e4ddcf'); P.px(160, 43, '#ff8fb1'); P.px(162, 43, '#ff8fb1');
    shadow(P, 88); shadow(P, 112); shadow(P, 184, 8);
    fig(ctx, 88, FEET, A(CHEF, { body: '#22262e', pants: '#22262e', hair: '#5a3a22', glasses: false, tie: '#8e44ad', arms: { r: 'give' } }));
    fig(ctx, 112, FEET, A(ME, { body: '#fbf8f1', sleeve: '#fbf8f1', pants: '#fbf8f1', skirt: '#fbf8f1', hair: '#c0703a', long: true, veil: true, top: 'blouse', shoes: '#fbf8f1', arms: { r: 'give' } }), true);
    fig(ctx, 184, FEET, A(MEISTER, { helmet: null, arms: { l: 'up', r: 'up' } }), true);
    // Brautstrauß, Ansteckblume
    P.disc(122, 61, 3, OUT); P.disc(122, 61, 2, '#ff6b9a'); P.px(121, 60, '#ffffff'); P.px(123, 62, '#ffd166'); P.rect(122, 64, 1, 3, '#3f8f4f');
    P.px(90, 52, '#ffffff'); P.px(91, 52, KMW_RED);
    heart(P, 96, 22 - blink(t)); heart(P, 80, 12 + blink(t), '#ff8fb1'); heart(P, 112, 12 + blink(t), '#ff8fb1');
    confetti(P, t);
  }, 'Ein Brautpaar steht Hand in Hand unter einem Blumenbogen, ein Kollege jubelt, daneben die Hochzeitstorte.');

  /* Eigenheim: Haus mit Gerüst, Fernwärme-Anschluss der KMW */
  S.register('KE-005', (ctx, P, t) => {
    outdoor(P, null, null, { t, turbines: [[176, 22], [190, 16]] });
    sun(P, 22, 14); cloud(P, 140, 10, 24);
    // Haus mit Schatten und Dachziegeln
    P.rect(95, 70, 64, 2, 'rgba(30,40,20,.3)');
    P.rect(92, 30, 62, 40, OUT); P.rect(93, 31, 60, 39, '#f2e2c4'); P.rect(148, 31, 5, 39, '#e0cba6');
    P.poly([[86, 31], [123, 8], [160, 31]], OUT); P.poly([[89, 30], [123, 10], [157, 30]], '#c0392b');
    for (let y = 14; y < 30; y += 3) { const half = (y - 10) * 1.45; P.rect(Math.round(123 - half), y, Math.round(half * 2), 1, '#a93226'); for (let x = Math.round(123 - half) + (y % 2) * 3; x < 123 + half; x += 6) P.px(x, y - 1, '#a93226'); }
    P.line(123, 10, 157, 30, '#e74c3c');
    P.rect(139, 11, 7, 11, OUT); P.rect(140, 12, 5, 10, '#8d5a3b'); P.rect(139, 11, 7, 2, '#6d4430');
    const win = (x, y) => { P.rect(x, y, 12, 10, OUT); P.rect(x + 1, y + 1, 10, 8, '#8fd3ff'); P.line(x + 2, y + 2, x + 6, y + 6, '#d7f0ff'); P.rect(x + 5, y + 1, 1, 8, '#fbf3ec'); P.rect(x + 1, y + 4, 10, 1, '#fbf3ec'); P.rect(x - 1, y + 10, 14, 1, '#d8d2c6'); };
    win(136, 38);
    P.rect(117, 49, 12, 21, OUT); P.rect(118, 50, 10, 20, '#2e6fb5'); P.rect(118, 50, 2, 20, '#245a94'); P.px(126, 60, '#f1c40f'); P.rect(120, 53, 6, 4, '#1f4f86');
    P.rect(115, 70, 16, 1, '#b0b6bd');
    // halb gestrichene Fassade
    P.rect(93, 31, 22, 39, '#9fd8c6'); P.rect(93, 31, 2, 39, '#86c4b0'); dither(P, 113, 31, 3, 39, '#f2e2c4');
    win(98, 38);
    // Gerüst
    [88, 112].forEach(x => { P.rect(x, 26, 1, 44, '#7f8c8d'); P.rect(x + 1, 26, 1, 44, '#b0b6bd'); });
    [36, 52].forEach(y => { P.rect(86, y, 30, 2, '#b07a3a'); P.rect(86, y, 30, 1, '#d09a5a'); });
    P.line(88, 52, 112, 36, '#7f8c8d');
    // Leiter
    P.rect(160, 34, 1, 36, '#b07a3a'); P.rect(168, 34, 1, 36, '#b07a3a'); for (let y = 37; y < 70; y += 5) P.rect(160, y, 9, 1, '#d09a5a');
    // Fernwärme-Übergabestation mit Vor- und Rücklauf
    P.rect(171, 55, 20, 15, OUT); P.rect(172, 56, 18, 14, '#d0d6de'); P.rect(172, 56, 18, 1, '#eef1f4'); P.rect(172, 56, 1, 14, '#b0b6bd'); logo(P, 174, 58);
    P.rect(175, 66, 2, 4, KMW_RED); P.rect(183, 66, 2, 4, '#2e6fb5'); P.rect(159, 69, 32, 1, '#7f8c8d');
    // Briefkasten
    P.rect(70, 58, 1, 12, '#5d6778'); P.rect(66, 54, 9, 6, OUT); P.rect(67, 55, 7, 4, '#f4d35e'); P.rect(67, 56, 7, 1, '#2a2a2a');
    shadow(P, 50);
    fig(ctx, 50, FEET, A(ME, { top: 'overall', body: '#f4f6f7', pants: '#dfe6ee', hair: '#7a4a28', arms: { r: 'up' } }));
    const yy = blink(t, 3) ? 0 : 2;
    P.rect(58, 18 + yy, 2, 13, '#7f8c8d'); P.rect(54, 12 + yy, 10, 6, OUT); P.rect(55, 13 + yy, 8, 4, '#9fd8c6'); P.rect(55, 13 + yy, 8, 1, '#c6eee0');
    P.rect(42, 46, 2, 2, '#9fd8c6'); P.rect(55, 52, 2, 1, '#9fd8c6'); P.px(47, 40, '#9fd8c6');
    P.rect(22, 63, 11, 8, OUT); P.rect(23, 64, 9, 7, '#d0d6de'); P.rect(23, 64, 9, 2, '#9fd8c6'); P.rect(23, 66, 2, 5, '#b0b6bd'); P.line(23, 62, 27, 59, OUT); P.line(32, 62, 27, 59, OUT);
  }, 'Vor dem neuen Haus mit Gerüst streicht jemand die Fassade, daneben die Fernwärme-Station der KMW.');

  /* Nachwuchs / Elternzeit: Storch, Kinderwagen, Übergabe-Mappe auf der Bank */
  S.register('KE-006', (ctx, P, t) => {
    outdoor(P, ['#ffc8de', '#ffd6e7', '#ffe3ee', '#fff0f5', '#fff7fa'], '#7fcf6a', { t, hillColor: '#b9dcb0', turbines: [[30, 18], [170, 14]] });
    sun(P, 182, 14); cloud(P, 62, 10, 20);
    // Storch mit Bündel
    const sx = 20 + ((t * 8) % 60), sy = 16 + blink(t) * 2, wing = blink(t) * 3;
    P.rect(sx - 1, sy - 1, 16, 6, 'rgba(0,0,0,.1)');
    P.rect(sx, sy, 14, 4, '#ffffff'); P.rect(sx, sy + 3, 14, 1, '#e4e8ee'); P.rect(sx + 14, sy - 3, 3, 4, '#ffffff'); P.rect(sx + 17, sy - 2, 6, 1, '#ff8c42'); P.px(sx + 15, sy - 2, OUT);
    P.rect(sx + 2, sy - 3 - wing, 9, 3, '#f4f6f7'); P.rect(sx + 8, sy - 3 - wing, 4, 2, OUT); P.rect(sx - 3, sy + 1, 3, 1, OUT);
    P.line(sx + 19, sy, sx + 19, sy + 6, '#ff8c42'); P.disc(sx + 19, sy + 9, 3, OUT); P.disc(sx + 19, sy + 9, 2, '#ffffff'); P.px(sx + 19, sy + 8, '#f0b38f'); P.px(sx + 20, sy + 10, KMW_RED);
    // Bank mit Übergabe-Mappe
    P.rect(146, 50, 34, 2, '#b07a3a'); P.rect(146, 53, 34, 2, '#b07a3a'); P.rect(146, 56, 34, 3, '#c98a4a'); P.rect(146, 56, 34, 1, '#e0a868');
    P.rect(148, 59, 2, 11, '#5d4037'); P.rect(176, 59, 2, 11, '#5d4037'); P.rect(148, 50, 2, 6, '#5d4037'); P.rect(176, 50, 2, 6, '#5d4037');
    P.rect(152, 52, 12, 4, OUT); P.rect(153, 52, 10, 3, '#2e6fb5'); P.px(154, 53, KMW_RED); P.px(155, 53, MW_GREY); P.rect(153, 52, 10, 1, '#5a9be0');
    plant(P, 194, FLOOR);
    shadow(P, 72); shadow(P, 106, 14);
    fig(ctx, 72, FEET, A(ME, { body: '#95e06c', hair: '#3a2418', arms: { r: 'give' } }));
    // Kinderwagen mit Baby im KMW-roten Strampler
    P.rect(91, 49, 2, 4, OUT); P.line(91, 49, 96, 52, OUT);
    P.rect(94, 52, 26, 13, OUT); P.rect(95, 53, 24, 11, '#4cc9f0'); P.rect(95, 53, 24, 2, '#8fe0f7'); P.rect(95, 61, 24, 3, '#3aa8cc');
    for (let x = 97; x < 118; x += 4) P.px(x, 58, '#ffffff');
    P.poly([[106, 52], [120, 52], [120, 43]], OUT); P.poly([[108, 51], [119, 51], [119, 45]], '#2e6fb5'); P.line(110, 51, 119, 46, '#5a9be0');
    P.rect(98, 54, 8, 3, KMW_RED); P.disc(102, 53, 3, '#f0b38f'); P.px(101, 52, OUT); P.px(103, 52, OUT); P.px(102, 54, '#d98a6a'); P.rect(99, 50, 7, 2, '#ffd6e7');
    [98, 116].forEach(x => { P.disc(x, 70, 4, OUT); P.disc(x, 70, 3, '#5d6778'); P.disc(x, 70, 1, '#d0d6de'); P.px(x - 1, 68, '#9aa3ad'); });
    // Teddy mit Helm
    P.disc(132, 66, 3, '#b07a3a'); P.disc(132, 61, 3, '#b07a3a'); P.px(130, 58, '#b07a3a'); P.px(134, 58, '#b07a3a'); P.px(131, 61, OUT); P.px(133, 61, OUT);
    P.rect(129, 57, 7, 2, '#f4d35e'); P.px(131, 57, KMW_RED);
    balloon(P, 88, 26, KMW_RED, t);
    heart(P, 104, 34 - blink(t));
  }, 'Ein Storch bringt ein Baby, ein Elternteil schiebt den Kinderwagen durch den Park, die Übergabe-Mappe liegt auf der Bank.');

  /* Enkelkind: Großvater mit Enkelin im Schrebergarten, Kinder-Windrad, Kraftwerk am Horizont */
  S.register('KE-010', (ctx, P, t) => {
    outdoor(P, null, null, { t, skyline: [60, '#a9bfd1'] });
    sun(P, 28, 14); cloud(P, 138, 10, 26);
    // Gartenzaun
    for (let x = 0; x < W; x += 8) { P.rect(x, 54, 5, 16, OUT); P.rect(x + 1, 54, 3, 16, '#fbf3ec'); P.px(x + 2, 52, OUT); P.px(x + 2, 53, '#fbf3ec'); P.rect(x + 3, 55, 1, 15, '#e4dccb'); }
    P.rect(0, 58, W, 2, '#d8cdb8'); P.rect(0, 58, W, 1, '#efe6d6');
    // Laube
    P.rect(152, 26, 40, 46, 'rgba(0,0,0,.2)');
    P.rect(149, 24, 42, 46, OUT); P.rect(150, 25, 40, 45, '#c79a6a'); for (let x = 152; x < 190; x += 5) P.rect(x, 25, 1, 45, '#b0855a');
    P.poly([[144, 25], [170, 9], [196, 25]], OUT); P.poly([[147, 24], [170, 11], [193, 24]], '#2e8b57'); P.line(170, 11, 193, 24, '#3fa06a');
    P.rect(164, 44, 12, 26, OUT); P.rect(165, 45, 10, 25, '#7a5a3a'); P.px(173, 57, '#f1c40f');
    [[153, 32], [178, 32]].forEach(([x, y]) => { P.rect(x, y, 9, 8, OUT); P.rect(x + 1, y + 1, 7, 6, '#8fd3ff'); P.px(x + 2, y + 2, '#d7f0ff'); P.rect(x - 1, y + 8, 11, 2, '#e74c3c'); P.px(x + 1, y + 7, '#ff8fb1'); P.px(x + 6, y + 7, '#f4d35e'); });
    // Sonnenblumen
    [[14, 40], [26, 36], [132, 38]].forEach(([x, y]) => { P.rect(x, y, 1, FLOOR - y, '#3f8f4f'); P.rect(x + 1, y + 10, 3, 2, '#3f8f4f'); P.rect(x - 3, y + 16, 3, 2, '#357a43');
      P.disc(x, y, 4, OUT); P.disc(x, y, 4, '#f1c40f'); P.disc(x, y, 2, '#7a4a28'); P.px(x - 1, y - 1, '#a0693a'); P.px(x + 2, y - 3, '#ffe066'); });
    // Gartentisch mit KMW-Tasse
    P.rect(36, 58, 20, 2, '#b07a3a'); P.rect(45, 60, 2, 10, '#5d4037'); mug(P, 40, 51);
    shadow(P, 72); shadow(P, 98, 7);
    fig(ctx, 72, FEET, A(MEISTER, { helmet: null, top: 'shirt', body: '#c0703a', arms: { r: 'give' } }));
    kid(P, 98, FEET - blink(t, 3), { body: '#ff8fb1', pants: '#2e6fb5', hair: '#c0703a', pigtails: true, up: true });
    // Kinder-Windrad in KMW-Farben
    const a = t * 6; P.rect(105, 38, 1, 14, '#9aa3ad');
    for (let k = 0; k < 4; k++) { const an = a + k * Math.PI / 2, ex = Math.round(105 + Math.cos(an) * 5), ey = Math.round(38 + Math.sin(an) * 5); P.line(105, 38, ex, ey, [KMW_RED, '#ffffff', MW_GREY, '#f4d35e'][k]); P.px(ex, ey, [KMW_RED, '#ffffff', MW_GREY, '#f4d35e'][k]); }
    P.px(105, 38, OUT);
    // Gießkanne
    P.rect(116, 63, 11, 8, OUT); P.rect(117, 64, 9, 7, '#27ae60'); P.rect(117, 64, 9, 1, '#58d68d'); P.line(127, 66, 132, 61, '#27ae60'); P.rect(131, 59, 3, 3, '#27ae60');
    heart(P, 82, 24 - blink(t));
  }, 'Der Großvater spielt mit seiner Enkelin im Schrebergarten, sie hält ein Kinder-Windrad, am Horizont das Kraftwerk.');

  /* Auslandssemester: Flughafen, Flugzeug, Koffer mit KMW-Aufkleber */
  S.register('KE-003', (ctx, P, t) => {
    outdoor(P, ['#2f6fc4', '#3a7bd5', '#4a8bdd', '#5a9be0', '#7fb6ea', '#a9d0f2'], '#8a9099', { t, hillColor: '#8fb0c8', skyline: [6, '#7f9bb4'] });
    P.rect(0, FLOOR - 4, W, 1, '#b0b6bd'); for (let x = 0; x < W; x += 14) P.rect(x, FLOOR + 6, 8, 1, '#f4f6f7'); dither(P, 0, FLOOR + 1, W, 2, '#7a8089');
    cloud(P, 40, 18, 24); cloud(P, 150, 26, 20);
    // Flugzeug mit Kondensstreifen
    const px = ((120 - t * 22) % 260 + 260) % 260 - 50;
    dither(P, px + 34, 20, 40, 1, 'rgba(255,255,255,.7)'); dither(P, px + 34, 22, 30, 1, 'rgba(255,255,255,.5)');
    P.rect(px - 1, 17, 36, 8, OUT); P.rect(px, 18, 34, 6, '#f4f6f7'); P.rect(px, 22, 34, 2, '#d0d6de'); P.rect(px - 3, 20, 4, 3, '#f4f6f7');
    P.poly([[px + 12, 23], [px + 22, 23], [px + 28, 33]], '#b0b8c0'); P.poly([[px + 26, 18], [px + 33, 18], [px + 37, 9]], KMW_RED);
    for (let k = 0; k < 6; k++) P.px(px + 4 + k * 4, 20, '#4cc9f0');
    // Abflugtafel
    P.rect(128, 12, 46, 28, OUT); P.rect(129, 13, 44, 26, '#1b2230'); P.text(131, 15, 'ABFLUG', '#f4d35e');
    [['MZ', 'GATE 1'], ['NEW', 'GATE 4'], ['LIS', 'GATE 7']].forEach(([a, b], i) => { P.text(131, 22 + i * 6, a, '#f4f6f7'); P.text(151, 22 + i * 6, b, i === 1 && blink(t) ? '#95e06c' : '#9aa3ad'); });
    P.rect(150, 40, 2, 26, '#5d6778');
    shadow(P, 72);
    fig(ctx, 72, FEET, A(ME, { body: '#f39c12', hair: '#1e1410', arms: { r: 'up' } }));
    // Rucksack und Koffer
    P.rect(53, 45, 8, 14, OUT); P.rect(54, 46, 6, 12, '#c0392b'); P.rect(54, 46, 6, 1, '#e05a4b'); P.rect(55, 51, 4, 3, '#a93226');
    P.rect(90, 53, 18, 18, OUT); P.rect(91, 54, 16, 16, '#8e44ad'); P.rect(91, 54, 16, 1, '#a569bd'); P.rect(91, 54, 2, 16, '#6c3483'); P.rect(91, 61, 16, 1, '#6c3483');
    P.rect(96, 48, 6, 6, OUT); P.rect(97, 49, 4, 5, '#d0d6de');
    P.rect(91, 63, 17, 7, '#ffffff'); logo(P, 92, 64); P.rect(91, 69, 17, 1, KMW_RED); P.rect(103, 56, 4, 3, '#4cc9f0'); P.rect(94, 56, 4, 3, '#f1c40f');
    P.disc(94, 71, 1, OUT); P.disc(104, 71, 1, OUT);
  }, 'Mit Koffer und Rucksack geht es zum Flughafen ins Auslandssemester, auf dem Koffer klebt ein KMW-Aufkleber.');

  /* Berufsschulfahrt: Reisebus der KMW-Azubis vor Bergen mit Windrädern */
  S.register('KE-002', (ctx, P, t) => {
    outdoor(P, ['#6ab8f0', '#7fc8f8', '#a3d8fa', '#c6e8fc', '#e2f4fd'], '#8a9099', { t, hills: false });
    P.poly([[0, 52], [30, 22], [56, 46], [84, 16], [120, 52]], '#7d8ea8'); P.poly([[30, 22], [56, 46], [44, 52], [30, 30]], '#6a7a94'); P.poly([[24, 28], [30, 22], [36, 28]], '#ffffff'); P.poly([[78, 22], [84, 16], [90, 22]], '#ffffff');
    P.poly([[100, 52], [140, 20], [176, 46], [200, 30], [200, 52]], '#93a5bd'); P.poly([[140, 20], [176, 46], [160, 52]], '#8296b0'); P.poly([[134, 26], [140, 20], [146, 26]], '#ffffff');
    [[176, 46, 12], [188, 40, 10], [196, 34, 8]].forEach(([x, y, h]) => turbine(P, x, y, h, t + x / 40, '#eef3f7'));
    P.rect(0, 52, W, 14, '#6fbf4f'); dither(P, 0, 52, W, 1, '#8fd36f');
    for (let x = 6; x < W; x += 22) { P.rect(x, 46, 4, 8, '#2f6b3a'); P.rect(x + 1, 44, 2, 2, '#357a43'); P.rect(x + 1, 54, 2, 2, '#5d4037'); }
    // Straße mit Leitplanke und Verkehrsschild
    P.rect(0, FLOOR - 4, W, H, '#5d6778'); P.rect(0, FLOOR - 4, W, 1, '#7f8c8d'); for (let x = (t * 30) % 20 - 20; x < W; x += 20) P.rect(x, FLOOR + 6, 10, 1, '#f4f6f7');
    P.rect(0, 58, W, 2, '#c3cbd3'); P.rect(0, 58, W, 1, '#e6ecf1'); for (let x = ((t * 30) % 16) - 16; x < W; x += 16) P.rect(Math.round(x), 60, 1, 6, '#8a939c');
    { const sx = Math.round(((t * 30) % 260) - 40); P.rect(sx, 40, 1, 22, '#8a939c'); P.rect(sx - 6, 34, 13, 8, '#ffffff'); P.rect(sx - 5, 35, 11, 6, '#2e7d32'); P.text(sx - 3, 36, 'A60', '#ffffff'); }
    sun(P, 176, 12);
    // Reisebus (fährt nach rechts)
    const bx = 30, by = 30 + blink(t, 4), bw = 126, bh = 34;
    P.rect(bx + 4, FLOOR + 3, bw - 4, 2, 'rgba(0,0,0,.3)');
    // Abgaswolke hinten
    for (let k = 0; k < 3; k++) { const ph = ((t || 0) * 1.2 + k / 3) % 1; P.disc(bx - 3 - Math.round(ph * 14), by + bh - 3 - Math.round(ph * 4), 1 + Math.round(ph * 2), 'rgba(220,224,230,' + (0.7 - ph * 0.6).toFixed(2) + ')'); }
    // Dach: Gepäckträger mit Koffern und Rucksack, Klimaanlage
    P.rect(bx + 10, by - 3, 54, 1, '#5d6670'); for (let x = bx + 12; x < bx + 64; x += 8) P.rect(x, by - 3, 1, 3, '#5d6670');
    P.rect(bx + 14, by - 8, 10, 5, '#c0392b'); P.rect(bx + 14, by - 8, 10, 1, '#e74c3c'); P.rect(bx + 18, by - 9, 2, 1, '#2b2b2b');
    P.rect(bx + 26, by - 7, 8, 4, '#2e6fb5'); P.rect(bx + 26, by - 7, 8, 1, '#4d8ad1');
    P.rect(bx + 36, by - 9, 7, 6, '#27ae60'); P.rect(bx + 37, by - 10, 5, 1, '#1e8449'); P.rect(bx + 38, by - 7, 3, 2, '#1e8449');
    P.rect(bx + 46, by - 6, 12, 3, '#8e44ad'); P.rect(bx + 46, by - 6, 12, 1, '#a569bd');
    P.rect(bx + 78, by - 3, 22, 3, '#d0d6de'); P.rect(bx + 78, by - 3, 22, 1, '#eef2f5'); for (let x = bx + 80; x < bx + 98; x += 3) P.px(x, by - 2, '#9aa3ad');
    // Karosserie mit gerundeter Front
    P.rect(bx - 1, by - 1, bw + 1, bh + 2, OUT);
    P.poly([[bx + bw - 1, by - 1], [bx + bw + 3, by + 3], [bx + bw + 4, by + bh + 1], [bx + bw - 1, by + bh + 1]], OUT);
    P.rect(bx, by, bw, bh, '#f4d35e'); P.poly([[bx + bw - 1, by], [bx + bw + 2, by + 3], [bx + bw + 3, by + bh], [bx + bw - 1, by + bh]], '#f4d35e');
    P.rect(bx, by, bw, 2, '#fff1a8'); P.rect(bx, by + bh - 5, bw + 3, 5, '#d4ac0d');
    P.rect(bx, by + 22, bw + 2, 5, '#ffffff'); P.rect(bx, by + 23, bw + 2, 3, KMW_RED);
    // Fensterband mit Holmen und Köpfen
    P.rect(bx + 3, by + 4, 98, 14, '#2b3a4a');
    for (let k = 0; k < 7; k++) {
      const wx = bx + 4 + k * 14; P.rect(wx, by + 5, 12, 12, '#8fd3ff'); P.rect(wx, by + 5, 12, 1, '#5d6778'); P.rect(wx, by + 13, 12, 4, '#6fb6e0');
      P.rect(wx + 1, by + 12, 4, 3, '#2e4a7a');                                                      // Kopfstütze
      const c = ['#f0b38f', '#c98468', '#e0a87a'][k % 3], wav = (k + Math.floor(t * 3)) % 3 === 0, hair = ['#7a4a28', '#1e1410', '#c0703a', '#3a2418'][k % 4];
      P.rect(wx + 4, by + 8, 6, 6, c); P.rect(wx + 4, by + 7, 6, 2, hair); P.px(wx + 5, by + 10, OUT); P.px(wx + 8, by + 10, OUT); P.rect(wx + 6, by + 12, 2, 1, '#b5543c');
      if (k === 2 || k === 5) P.rect(wx + 3, by + 6, 8, 2, '#f4d35e');                                   // Helm im Fenster
      if (wav) { P.rect(wx + 10, by + 6, 2, 5, c); P.px(wx + 10, by + 5, c); }
      P.line(wx + 8, by + 5, wx + 11, by + 8, 'rgba(255,255,255,.5)');
    }
    // Mitteltür
    P.rect(bx + 102, by + 8, 9, 19, '#2b3a4a'); P.rect(bx + 103, by + 9, 3, 17, '#8fd3ff'); P.rect(bx + 107, by + 9, 3, 17, '#8fd3ff'); P.rect(bx + 103, by + 17, 7, 1, '#2b3a4a');
    // Frontscheibe mit Fahrer und Zielanzeige
    P.rect(bx + 103, by + 1, 24, 7, '#1f242b'); P.text(bx + 105, by + 2, 'AZUBI', blink(t, 2) ? '#ffb347' : '#ff9f1c');
    P.poly([[bx + 112, by + 8], [bx + bw, by + 8], [bx + bw + 2, by + 10], [bx + bw + 2, by + 20], [bx + 112, by + 20]], '#2b3a4a');
    P.poly([[bx + 113, by + 9], [bx + bw - 1, by + 9], [bx + bw + 1, by + 11], [bx + bw + 1, by + 19], [bx + 113, by + 19]], '#8fd3ff');
    P.rect(bx + 116, by + 11, 5, 5, '#f0b38f'); P.rect(bx + 116, by + 10, 5, 2, '#5a3a24'); P.px(bx + 120, by + 13, OUT); P.rect(bx + 115, by + 16, 7, 3, '#34495e');   // Fahrer
    P.rect(bx + 118, by + 17, 6, 1, '#2b2b2b');                                                         // Lenkrad
    P.line(bx + 114, by + 10, bx + 119, by + 15, 'rgba(255,255,255,.6)');
    P.rect(bx + bw + 3, by + 7, 3, 1, OUT); P.rect(bx + bw + 5, by + 7, 2, 5, OUT); P.rect(bx + bw + 5, by + 8, 1, 3, '#5d6670');   // Spiegel
    // Scheinwerfer, Blinker, Stoßstange
    P.rect(bx + bw, by + 27, 3, 3, '#fff3b0'); P.px(bx + bw + 1, by + 26, '#ffffff'); P.rect(bx + bw, by + 25, 3, 1, '#ff9f1c');
    if (blink(t, 2)) P.rect(bx + bw + 3, by + 27, 6, 2, 'rgba(255,243,176,.5)');
    P.rect(bx - 1, by + bh - 1, bw + 5, 2, '#5d6670');
    P.rect(bx, by + 27, 3, 3, '#c0392b');                                                               // Rücklicht
    // Radkästen und Räder mit Felgen
    [bx + 22, bx + 96].forEach(x => {
      P.disc(x, by + bh, 7, '#2b2b33');
      P.disc(x, by + bh + 1, 5, OUT); P.disc(x, by + bh + 1, 4, '#3b3f48'); P.disc(x, by + bh + 1, 2, '#c3cbd3'); P.px(x, by + bh + 1, '#5d6670');
      const a = (t || 0) * 10; P.px(x + Math.round(Math.cos(a) * 3), by + bh + 1 + Math.round(Math.sin(a) * 3), '#8a939c');
    });
    P.rect(bx + 34, by + 22, 50, 5, '#ffffff'); logo(P, bx + 52, by + 22);
  }, 'Ein gelber Reisebus voller winkender KMW-Azubis fährt mit Gepäck auf dem Dach über die Autobahn, im Hintergrund Berge mit Windrädern.');

  /* Bestnote in der Zwischenprüfung */
  S.register('KE-001', (ctx, P, t) => {
    room(P, '#4a6a5a', { lamps: [56, 150], outlet: 178 });
    // Tafel mit Schaltplan-Skizze und Windrad
    P.rect(16, 8, 78, 44, OUT); P.rect(17, 9, 76, 42, '#6d4c41'); P.rect(19, 11, 72, 37, '#2f4f3f'); dither(P, 19, 11, 72, 2, '#3a5c4a');
    P.rect(22, 23, 26, 1, '#b0c4b8'); P.rect(22, 23, 1, 14, '#b0c4b8'); P.rect(47, 23, 1, 14, '#b0c4b8'); P.rect(22, 37, 26, 1, '#b0c4b8');
    P.rect(30, 21, 8, 5, '#2f4f3f'); P.rect(30, 21, 8, 1, '#b0c4b8'); P.rect(30, 25, 8, 1, '#b0c4b8'); P.disc(47, 30, 2, '#f4d35e');
    P.text(24, 40, '230 V', '#f4d35e');
    P.rect(72, 22, 1, 22, '#e8eef2'); [0, 2.09, 4.18].forEach(a => P.line(72, 22, Math.round(72 + Math.cos(a + t) * 9), Math.round(22 + Math.sin(a + t) * 9), '#e8eef2'));
    P.rect(19, 48, 72, 3, '#a0896a'); P.rect(30, 47, 6, 1, '#f4f6f7'); P.rect(40, 47, 3, 1, '#ff8fb1');
    logoPlate(P, 116, 18, 2);
    plant(P, 186, FLOOR);
    // Schulbank
    P.rect(98, 56, 26, 3, OUT); P.rect(99, 56, 24, 2, '#c98a4a'); P.rect(100, 59, 2, 11, '#5d4037'); P.rect(120, 59, 2, 11, '#5d4037');
    P.rect(102, 52, 8, 4, '#2e6fb5'); P.rect(104, 51, 8, 4, KMW_RED); P.rect(113, 54, 6, 1, '#f4d35e');
    shadow(P, 140);
    fig(ctx, 140, FEET, A(AZUBI, { helmet: null, arms: { r: 'up' } }));
    // Prüfungsbogen mit „1“
    P.rect(144, 11, 20, 24, OUT); P.rect(145, 12, 18, 22, '#fbf3ec'); P.rect(145, 12, 18, 1, '#ffffff');
    P.rect(147, 15, 8, 1, '#7f8c8d'); P.rect(147, 18, 10, 1, '#b0b8c0'); P.rect(147, 21, 9, 1, '#b0b8c0'); P.rect(147, 24, 6, 1, '#b0b8c0');
    P.disc(157, 28, 4, OUT); P.disc(157, 28, 4, KMW_RED); P.text(156, 26, '1', '#ffffff');
    const g = blink(t) ? '#fff3b0' : '#f1c40f';
    [[172, 12], [176, 26], [134, 10]].forEach(([x, y]) => { P.rect(x - 2, y, 5, 1, g); P.rect(x, y - 2, 1, 5, g); });
    confetti(P, t);
  }, 'Jubelnd hält die oder der Auszubildende die Zwischenprüfung mit der Note 1 hoch, an der Tafel ein Windrad.');

  /* Weiterbildung bestanden */
  S.register('KE-012', (ctx, P, t) => {
    room(P, '#4b3f6b', { lamps: [40, 160] });
    garland(P, t);
    // Doktorhut und Urkunde statt Schriftzug
    P.rect(90, 14, 21, 3, OUT); P.rect(91, 15, 19, 1, '#2c3444'); P.rect(95, 17, 11, 4, '#1b1f2a'); P.rect(108, 16, 1, 7, '#f1c40f'); P.rect(107, 23, 3, 2, '#f1c40f');
    P.rect(114, 14, 16, 11, OUT); P.rect(115, 15, 14, 9, '#fbf3ec'); P.rect(117, 17, 10, 1, '#9aa3ad'); P.rect(117, 19, 7, 1, '#9aa3ad'); P.disc(126, 22, 2, KMW_RED);
    logoPlate(P, 24, 26, 2); photo(P, 166, 24, 20, 14);
    plant(P, 14, FLOOR); plant(P, 188, FLOOR);
    // Rednerpult
    P.rect(138, 44, 22, 26, OUT); P.rect(139, 45, 20, 25, '#6d4c41'); P.rect(139, 45, 20, 2, '#8d6e63'); P.rect(139, 45, 2, 25, '#5a3d33');
    P.rect(141, 51, 17, 8, '#ffffff'); logo(P, 142, 52); P.rect(141, 58, 17, 1, KMW_RED);
    P.rect(146, 40, 2, 4, '#3b3f48'); P.rect(145, 39, 4, 2, '#5d6370');
    shadow(P, 82); shadow(P, 118);
    fig(ctx, 82, FEET, A(ME, { body: '#1b1f2a', sleeve: '#1b1f2a', hair: '#7a4a28', cap: true, badge: true, arms: { r: 'give' } }));
    fig(ctx, 118, FEET, A(ME, { body: '#1b1f2a', sleeve: '#1b1f2a', hair: '#c0703a', long: true, arms: { l: 'up', r: 'up' } }), true);
    const hy = 30 - Math.abs(Math.sin(t * 2.2)) * 12;
    P.rect(124, hy, 14, 2, OUT); P.rect(125, hy, 12, 1, '#2c3444'); P.rect(127, hy + 2, 8, 3, '#1b1f2a'); P.rect(136, hy + 1, 1, 5, '#f1c40f'); P.px(136, hy + 6, '#f1c40f');
    // Zeugnisrolle mit Schleife
    P.rect(99, 46, 14, 5, OUT); P.rect(100, 47, 12, 3, '#fbf3ec'); P.rect(100, 47, 12, 1, '#ffffff'); P.rect(105, 46, 2, 5, KMW_RED); P.px(104, 51, KMW_RED); P.px(107, 51, KMW_RED);
    confetti(P, t);
  }, 'Abschlussfeier der Weiterbildung mit Zeugnisrolle, KMW-Rednerpult und einem fliegenden Doktorhut.');

  /* Prüfungsstress: Schreibtisch am späten Abend */
  S.register('KE-013', (ctx, P, t) => {
    room(P, '#2b2f4a', { lamps: [], outlet: 186 });
    window_(P, 148, 10, t, true);
    dither(P, 0, 0, W, FLOOR, 'rgba(10,10,30,.25)');
    // Uhr kurz vor Mitternacht, Kalender, Haftnotizen
    P.disc(26, 20, 8, OUT); P.disc(26, 20, 7, '#fbf3ec'); P.rect(26, 14, 1, 6, OUT); P.line(26, 20, 23, 17, OUT); P.px(26, 13, KMW_RED);
    P.rect(40, 12, 18, 18, OUT); P.rect(41, 13, 16, 16, '#ffffff'); P.rect(41, 13, 16, 4, KMW_RED); P.text(43, 13, 'MAI', '#ffffff');
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) P.px(43 + c * 4, 19 + r * 3, '#9aa3ad');
    P.disc(51, 25, 2, KMW_RED); P.disc(51, 25, 1, '#ffffff');
    [[64, 16, '#f4d35e'], [72, 20, '#ff8fb1'], [66, 26, '#95e06c']].forEach(([x, y, c]) => { P.rect(x, y, 7, 7, c); P.rect(x + 1, y + 2, 5, 1, dark(c)); P.rect(x + 1, y + 4, 3, 1, dark(c)); });
    shadow(P, 92);
    fig(ctx, 92, FEET, A(ME, { body: '#7f8c8d', hair: '#3a2418', glasses: true, happy: false, badge: true, arms: { r: 'phone', l: 'down' }, nophone: true }));
    // Schreibtisch, Bücher, Lampe, KMW-Tassen, Laptop
    P.rect(56, 54, 92, 3, OUT); P.rect(57, 54, 90, 2, '#8d5a3b'); P.rect(57, 54, 90, 1, '#a0694a'); P.rect(58, 57, 4, 13, '#6d4430'); P.rect(142, 57, 4, 13, '#6d4430');
    [['#c0392b', 0], ['#2e6fb5', 4], ['#27ae60', 8], ['#f39c12', 12], ['#8e44ad', 16]].forEach(([c, k]) => { const x = 60 + (k % 8) / 2, w = 18 - (k % 3); P.rect(x, 50 - k, w, 4, c); P.rect(x, 50 - k, w, 1, lite(c)); P.rect(x + w - 2, 51 - k, 2, 3, '#fbf3ec'); });
    P.rect(124, 40, 2, 14, '#5d6778'); P.poly([[118, 40], [132, 40], [128, 34], [122, 34]], '#f1c40f'); P.rect(122, 34, 6, 1, '#ffe066');
    P.poly([[118, 41], [132, 41], [144, 54], [106, 54]], 'rgba(255,230,120,.25)');
    mug(P, 104, 48); mug(P, 112, 49);
    P.rect(83, 45, 18, 10, OUT); P.rect(84, 46, 16, 7, '#4cc9f0'); P.rect(86, 48, 10, 1, '#e6fbff'); P.rect(86, 50, 7, 1, '#e6fbff'); P.rect(82, 53, 20, 1, '#9aa3ad');
    if (blink(t)) { P.px(86, 30, '#8fd3ff'); P.px(86, 31, '#8fd3ff'); P.px(85, 32, '#8fd3ff'); }
    P.text(102, 22 - blink(t), 'Z', '#b0b8c0'); P.text(108, 16 - blink(t), 'Z', '#d0d6de');
  }, 'Spät abends am Schreibtisch: Bücherstapel, zwei KMW-Kaffeebecher, Kalender mit Prüfungstermin und Prüfungsstress.');

  /* Headhunter am Telefon */
  S.register('KE-015', (ctx, P, t) => {
    room(P, '#3d5566', { window: [12, 12], t, lamps: [70, 170], outlet: 60 });
    logoPlate(P, 174, 4, 2);
    photo(P, 58, 18, 18, 14);
    shadow(P, 84);
    fig(ctx, 84, FEET, A(ME, { body: '#4f7cac', hair: '#5a3a22', badge: true, arms: { r: 'phone' } }));
    // Sprechblase mit Hochhaus und Lockangebot
    const b = blink(t);
    P.rect(100, 18, 70, 30, 'rgba(0,0,0,.25)');
    P.rect(98, 16, 70, 30, OUT); P.rect(99, 17, 68, 28, '#fbf3ec'); P.rect(99, 17, 68, 1, '#ffffff');
    P.poly([[102, 44], [94, 51 + b], [110, 44]], OUT); P.poly([[103, 44], [97, 49 + b], [108, 44]], '#fbf3ec');
    P.rect(104, 22, 11, 20, '#5d6778'); P.rect(104, 22, 2, 20, '#4a5160'); for (let y = 24; y < 40; y += 3) { P.px(108, y, '#ffd166'); P.px(112, y, '#ffd166'); }
    P.rect(117, 29, 7, 13, '#7f8c8d'); P.rect(109, 19, 1, 3, '#5d6778'); P.px(109, 18, KMW_RED);
    // Lockangebot als Bild: Münzstapel mit Pfeil nach oben, Tür mit Pfeil hinaus
    for (let k = 0; k < 3; k++) { P.ellipse(134, 40 - k * 4, 5, 2, '#d4a20b'); P.ellipse(134, 39 - k * 4, 5, 2, '#ffd166'); }
    P.rect(133, 20, 2, 9, '#27ae60'); P.poly([[129, 23], [134, 18], [139, 23]], '#27ae60');
    P.rect(148, 22, 10, 18, OUT); P.rect(149, 23, 8, 17, '#8d5a3b'); P.px(155, 32, '#ffd166');
    P.rect(158, 30, 6, 2, KMW_RED); P.poly([[163, 27], [167, 31], [163, 35]], KMW_RED);
    P.text(66, 40 - b, '?', '#f1c40f'); P.text(72, 36 + b, '?', '#f39c12');
    // Schreibtisch mit Namensschild, Bildschirm und KMW-Tasse
    P.rect(144, 57, 52, 3, OUT); P.rect(145, 57, 50, 2, '#8d5a3b'); P.rect(145, 57, 50, 1, '#a0694a'); P.rect(147, 60, 3, 10, '#6d4430'); P.rect(189, 60, 3, 10, '#6d4430');
    P.rect(171, 44, 22, 13, OUT); P.rect(172, 45, 20, 10, '#2e6fb5'); P.rect(174, 47, 10, 1, '#8fd3ff'); P.rect(174, 49, 14, 1, '#8fd3ff'); logo(P, 174, 51); P.rect(180, 56, 4, 1, '#5d6778');
    P.rect(150, 53, 14, 4, OUT); P.rect(151, 54, 12, 2, '#f4d35e'); mug(P, 164, 50);
  }, 'Ein Headhunter ruft an und lockt mit Geld und Hochhaus-Büro, doch im Büro hängt das Herz an der KMW.');
})(globalThis);
