/* Kai unterwegs – kleine Pixelszenen für die Meilenstein-Popups (200×84 px, 3× skaliert).
   m1 Urkunde · m2 Handschlag und Vertrag · m3x Fachvortrag · m3l Team · m4 Wissensübergabe */
(function (root) {
  'use strict';
  const FA = root.FA;
  const PX = FA.pixel;
  const W = 200, H = 84, FLOOR = 70, FEET = 79;
  const OUT = '#1d1030', S = '#f0b38f', Sd = '#c98468', KMW_RED = '#e30613';
  const lite = c => PX.shade(c, 1.3), dark = c => PX.shade(c, 0.75);

  /* ---------- Figur (nach rechts schauend), Füße bei (x, y) ---------- */
  function figure(P, x, y, o) {
    const parts = [], R = (dx, dy, w, hh, c) => parts.push([x + dx, y + dy, w, hh, c]);
    const sleeve = o.sleeve || o.body, arms = Object.assign({ l: 'down', r: 'down' }, o.arms);
    R(-7, -4, 6, 4, o.shoes || '#3b2a24'); R(1, -4, 6, 4, o.shoes || '#3b2a24');
    R(-6, -18, 6, 14, o.pants); R(0, -18, 6, 14, o.pants);
    R(-8, -34, 16, 17, o.body);
    if (arms.l === 'up') { R(-11, -45, 3, 13, sleeve); R(-11, -48, 3, 3, S); }
    else { R(-11, -33, 3, 14, sleeve); R(-11, -19, 3, 3, S); }
    if (arms.r === 'give') { R(8, -33, 3, 5, sleeve); R(8, -30, 9, 3, sleeve); R(17, -30, 3, 3, S); }
    else if (arms.r === 'up') { R(8, -45, 3, 13, sleeve); R(8, -48, 3, 3, S); }
    else if (arms.r === 'point') { R(8, -33, 3, 5, sleeve); R(10, -36, 3, 3, sleeve); R(12, -39, 3, 3, sleeve); R(14, -42, 3, 3, sleeve); R(16, -45, 3, 3, S); R(18, -47, 1, 2, S); }
    else { R(8, -33, 3, 14, sleeve); R(8, -19, 3, 3, S); }
    R(-2, -35, 4, 2, Sd); R(-5, -41, 1, 3, S); R(5, -41, 1, 3, S);
    R(-4, -44, 9, 10, S);
    if (o.helmet) { R(-4, -49, 9, 1, o.helmet); R(-5, -48, 11, 3, o.helmet); R(-7, -45, 15, 2, o.helmet); }
    else if (o.hair) { R(-5, -46, 11, 3, o.hair); if (o.long) R(-6, -44, 3, 9, o.hair); }
    parts.forEach(([px, py, w, hh]) => P.rect(px - 1, py - 1, w + 2, hh + 2, OUT));
    parts.forEach(([px, py, w, hh, c]) => P.rect(px, py, w, hh, c));

    // Schuhe, Hose, Gürtel
    [-7, 1].forEach(dx => { P.rect(x + dx, y - 1, 6, 1, '#1a1014'); P.rect(x + dx + 4, y - 3, 2, 1, lite(o.shoes || '#3b2a24')); });
    P.rect(x - 1, y - 17, 1, 12, dark(o.pants)); P.rect(x + 5, y - 17, 1, 13, lite(o.pants));
    if (o.top === 'overall') { P.rect(x - 6, y - 11, 5, 3, dark(o.pants)); P.rect(x, y - 11, 5, 3, dark(o.pants)); P.rect(x - 6, y - 7, 5, 1, '#f39c12'); P.rect(x, y - 7, 5, 1, '#f39c12'); }
    if (o.top !== 'suit' && o.top !== 'blouse') { P.rect(x - 8, y - 19, 16, 2, '#3a2a20'); P.rect(x - 1, y - 19, 2, 2, '#d4ac0d'); }

    // Oberkörper
    P.rect(x + 7, y - 33, 1, 14, lite(o.body));
    if (o.top === 'overall') {
      P.rect(x - 3, y - 34, 6, 1, '#d0d6de');
      P.rect(x - 6, y - 34, 2, 10, lite(o.body)); P.rect(x + 4, y - 34, 2, 10, lite(o.body));
      P.rect(x - 3, y - 30, 6, 4, dark(o.body)); P.rect(x - 2, y - 29, 2, 2, KMW_RED);
      P.rect(x - 8, y - 23, 16, 1, '#f39c12'); P.rect(x - 8, y - 22, 16, 1, '#e8eef2');
    } else if (o.top === 'vest') {
      P.rect(x - 8, y - 34, 16, 15, o.vest); P.rect(x - 1, y - 34, 3, 15, o.body);
      P.rect(x - 3, y - 34, 2, 2, '#5d6778'); P.rect(x + 2, y - 34, 2, 2, '#5d6778');
      [-27, -23].forEach(dy => { P.rect(x - 8, y + dy, 7, 1, '#e8eef2'); P.rect(x + 2, y + dy, 6, 1, '#e8eef2'); });
      P.rect(x + 3, y - 32, 4, 3, '#f4f1e6'); P.rect(x + 3, y - 32, 4, 1, '#2e6fb5');
    } else if (o.top === 'suit') {
      P.poly([[x - 3, y - 34], [x + 3, y - 34], [x, y - 26]], '#f4f6f7');                  // Hemd
      P.rect(x, y - 33, 1, 8, o.tie || KMW_RED); P.px(x - 1, y - 33, o.tie || KMW_RED);    // Krawatte
      P.line(x - 4, y - 34, x - 1, y - 24, dark(o.body)); P.line(x + 4, y - 34, x + 1, y - 24, dark(o.body));   // Revers
      P.px(x + 1, y - 22, '#d4ac0d'); P.px(x + 1, y - 19, '#d4ac0d');
      P.rect(x + 3, y - 30, 3, 1, '#f4f6f7');                                              // Einstecktuch
    } else if (o.top === 'blouse') {
      P.rect(x - 3, y - 34, 6, 2, '#f4f6f7'); P.px(x, y - 32, '#f4f6f7');
      P.rect(x - 8, y - 19, 16, 1, dark(o.body)); P.rect(x + 2, y - 31, 3, 3, '#f4f1e6'); P.rect(x + 2, y - 31, 3, 1, KMW_RED);   // Namensschild
    } else {
      P.rect(x - 3, y - 34, 2, 2, lite(o.body)); P.rect(x + 2, y - 34, 2, 2, lite(o.body));
      P.rect(x - 6, y - 31, 4, 3, dark(o.body)); P.px(x - 5, y - 32, '#2e6fb5');
      for (let k = -32; k < -19; k += 3) P.px(x, y + k, dark(o.body));
    }

    // Gesicht
    P.rect(x - 4, y - 44, 1, 10, Sd); P.rect(x + 4, y - 43, 1, 8, '#ffd2b0'); P.px(x - 5, y - 40, Sd);
    if (o.beard) {
      P.rect(x - 3, y - 41, 3, 1, o.beardColor); P.rect(x + 1, y - 41, 3, 1, o.beardColor);
      P.px(x - 2, y - 39, OUT); P.px(x + 2, y - 39, OUT); P.px(x - 3, y - 39, '#e8eef2'); P.px(x + 3, y - 39, '#e8eef2');
      P.px(x, y - 38, Sd); P.px(x, y - 37, Sd);
      P.rect(x - 3, y - 36, 7, 1, o.beardColor); P.rect(x - 4, y - 35, 9, 2, o.beardColor); P.rect(x - 2, y - 34, 5, 1, o.beardColor);
      P.rect(x - 1, y - 35, 3, 1, '#8a5a4a');
      if (!o.helmet) { P.rect(x - 5, y - 46, 11, 2, o.beardColor); P.rect(x - 5, y - 44, 2, 4, o.beardColor); }
      else { P.rect(x - 5, y - 44, 2, 4, o.beardColor); }
    } else {
      if (o.hair) { P.rect(x - 4, y - 44, 9, 1, o.hair); P.rect(x - 4, y - 43, 3, 1, o.hair); P.rect(x - 5, y - 43, 1, 3, o.hair); }
      P.rect(x - 2, y - 41, 2, 1, dark(o.hair || '#5a3a22')); P.rect(x + 2, y - 41, 2, 1, dark(o.hair || '#5a3a22'));
      P.px(x - 1, y - 39, OUT); P.px(x + 3, y - 39, OUT); P.px(x - 2, y - 39, '#ffffff'); P.px(x + 2, y - 39, '#ffffff');
      P.px(x + 1, y - 37, Sd);
      if (o.happy) { P.rect(x - 1, y - 35, 4, 1, '#a0523d'); P.px(x - 2, y - 36, '#a0523d'); P.px(x + 3, y - 36, '#a0523d'); }
      else P.rect(x, y - 35, 3, 1, '#a0523d');
      if (o.freckles) { P.px(x - 3, y - 37, '#d98a6a'); P.px(x + 4, y - 37, '#d98a6a'); }
      if (o.glasses) { P.rect(x - 3, y - 40, 3, 2, '#2c3e50'); P.rect(x + 1, y - 40, 3, 2, '#2c3e50'); P.px(x - 2, y - 39, '#bfe6ff'); P.px(x + 2, y - 39, '#bfe6ff'); }
    }
    if (o.helmet) {
      P.rect(x, y - 49, 1, 4, dark(o.helmet)); P.rect(x + 2, y - 48, 2, 2, '#ffffff');
      P.rect(x - 7, y - 44, 15, 1, dark(o.helmet)); P.rect(x - 4, y - 47, 2, 2, KMW_RED);
    } else if (o.hair) { P.rect(x + 1, y - 46, 3, 1, lite(o.hair)); }
  }
  /** Zeichnet eine Figur; flip = schaut nach links. */
  function fig(ctx, x, y, o, flip) {
    const oc = document.createElement('canvas'); oc.width = 48; oc.height = 62;
    figure(PX.create(oc.getContext('2d')), 24, 60, o);
    ctx.save(); ctx.imageSmoothingEnabled = false;
    if (flip) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.drawImage(oc, -24, y - 60); }
    else ctx.drawImage(oc, x - 24, y - 60);
    ctx.restore();
  }

  /* ---------- Besetzung ---------- */
  const AZUBI = { helmet: '#f4d35e', body: '#2e6fb5', pants: '#24548a', hair: '#7a4a28', top: 'overall', freckles: true, happy: true };
  const MEISTER = { helmet: '#f4f6f7', body: '#3b4252', pants: '#2b3140', top: 'vest', vest: '#f08a24', beard: true, beardColor: '#d9d9d9' };
  const HR = { body: '#2c3e66', pants: '#2c3e66', hair: '#3a2418', long: true, top: 'blouse', shoes: '#1a1014', happy: true };
  const CHEF = { body: '#34495e', pants: '#2c3a4a', hair: '#8a8f96', top: 'suit', shoes: '#1a1014', glasses: true, happy: true };
  const ME = { body: '#4f7cac', pants: '#2b3140', hair: '#7a4a28', top: 'shirt', happy: true };

  /* ---------- Kulissen ---------- */
  function room(P, wall, opts) {
    opts = opts || {};
    P.rect(0, 0, W, FLOOR, wall);
    for (let x = 0; x < W; x += 20) P.rect(x, 0, 1, FLOOR, dark(wall));             // Wandpaneele
    P.rect(0, FLOOR - 3, W, 3, dark(wall));                                           // Sockelleiste
    P.rect(0, FLOOR, W, H - FLOOR, '#8d6e63');
    for (let y = FLOOR + 3; y < H; y += 4) P.rect(0, y, W, 1, '#7a5c52');
    for (let i = 0; i < 12; i++) P.rect((i * 37 + (i % 3) * 11) % W, FLOOR + 1 + (i % 3) * 4, 1, 3, '#6d5047');
    if (opts.window) window_(P, opts.window[0], opts.window[1]);
  }
  /** Fenster mit Blick auf Kraftwerk im Abendlicht. */
  function window_(P, x, y) {
    const w = 34, hh = 26;
    P.rect(x - 2, y - 2, w + 4, hh + 4, OUT); P.rect(x - 1, y - 1, w + 2, hh + 2, '#e9e4dc');
    const sky = ['#4a2860', '#923a69', '#d95e55', '#f59a4a', '#ffd77d'];
    for (let i = 0; i < hh; i++) P.rect(x, y + i, w, 1, sky[Math.min(4, Math.floor(i / hh * 5))]);
    P.disc(x + 24, y + hh - 6, 5, '#ffe38f');
    P.rect(x + 6, y + 6, 3, hh - 6, '#4a2a5c'); P.rect(x + 13, y + 12, 3, hh - 12, '#4a2a5c'); P.rect(x + 4, y + 16, 16, hh - 16, '#4a2a5c');
    P.px(x + 7, y + 5, '#ff3b30'); P.rect(x, y + hh - 3, w, 3, '#3a2050');
    P.rect(x + w / 2, y, 1, hh, '#e9e4dc'); P.rect(x, y + hh / 2, w, 1, '#e9e4dc');
  }
  function sign(P, cx, y, str) { P.plate(cx, y, str, { bg: '#fbf3ec', border: OUT, color: KMW_RED }); }
  function garland(P, t) {
    const cols = [KMW_RED, '#f4f1e6', '#f4d35e', '#2e6fb5'];
    for (let x = 0; x < W; x++) { const y = 4 + Math.round(Math.sin(x / W * Math.PI * 3) ** 2 * 5); P.px(x, y, '#3a2a20'); if (x % 10 === 0) P.poly([[x, y], [x + 6, y], [x + 3, y + 6]], cols[(x / 10) % 4]); }
  }
  function confetti(P, t) {
    const cols = [KMW_RED, '#f4d35e', '#4cc9f0', '#95e06c', '#f78fb3'];
    for (let i = 0; i < 26; i++) {
      const x = (i * 53 % W + Math.sin(t * 2 + i) * 3) | 0, y = ((i * 29 + t * 14) % (FLOOR - 10) + 10) | 0;
      P.rect(x, y, (i + Math.floor(t * 4)) % 2 ? 2 : 1, (i + Math.floor(t * 4)) % 2 ? 1 : 2, cols[i % 5]);
    }
  }
  function shadow(P, x) { P.ellipse(x, FEET, 10, 2, 'rgba(40,20,30,.35)'); }
  function plant(P, x, y) {   // Zimmerpflanze
    P.rect(x - 4, y - 7, 9, 7, '#b5651d'); P.rect(x - 4, y - 7, 9, 1, '#d4833a');
    [[-5, -14], [0, -18], [4, -13], [-2, -11], [3, -9]].forEach(([dx, dy]) => P.ellipse(x + dx, y + dy, 3, 2, '#3f8f4f'));
    P.px(x + 1, y - 18, '#6fc27a');
  }

  /* ---------- Szenen ---------- */
  const SCENES = {
    /* Abschlussprüfung: Übergabe der Urkunde */
    m1(ctx, P, t) {
      room(P, '#3d4f73');
      garland(P, t);
      sign(P, 100, 13, 'ABSCHLUSS GESCHAFFT');
      // Tisch mit Pokal
      P.rect(150, 52, 34, 3, '#6d4c41'); P.rect(152, 55, 2, 15, '#5d4037'); P.rect(180, 55, 2, 15, '#5d4037');
      P.rect(160, 44, 8, 6, '#f1c40f'); P.rect(162, 50, 4, 2, '#d4ac0d'); P.rect(159, 45, 1, 3, '#f1c40f'); P.rect(168, 45, 1, 3, '#f1c40f'); P.rect(161, 44, 2, 5, '#fff3b0');
      P.rect(172, 47, 7, 5, '#c0392b'); P.rect(175, 47, 1, 5, '#f1c40f');   // Geschenk
      plant(P, 16, FLOOR);
      shadow(P, 70); shadow(P, 112);
      fig(ctx, 70, FEET, Object.assign({}, MEISTER, { arms: { r: 'give' } }));
      fig(ctx, 112, FEET, Object.assign({}, AZUBI, { arms: { r: 'give' } }), true);
      // Urkunde mit Siegel
      P.rect(84, 41, 14, 11, OUT); P.rect(85, 42, 12, 9, '#fbf3ec');
      P.rect(87, 44, 8, 1, '#7f8c8d'); P.rect(87, 46, 6, 1, '#b0b8c0'); P.rect(87, 48, 5, 1, '#b0b8c0');
      P.disc(94, 49, 2, KMW_RED); P.px(93, 52, KMW_RED); P.px(95, 52, KMW_RED);
      confetti(P, t);
    },
    /* Festanstellung: Handschlag über dem Vertrag */
    m2(ctx, P, t) {
      room(P, '#4a5d52', { window: [148, 12] });
      sign(P, 62, 10, 'WILLKOMMEN IM TEAM');
      plant(P, 192, FLOOR);
      shadow(P, 81); shadow(P, 119);
      fig(ctx, 81, FEET, Object.assign({}, HR, { arms: { r: 'give' } }));
      fig(ctx, 119, FEET, Object.assign({}, ME, { arms: { r: 'give' } }), true);
      // Schreibtisch vor den Figuren
      P.rect(78, 57, 44, 3, OUT); P.rect(79, 57, 42, 2, '#8d5a3b'); P.rect(80, 60, 40, 12, '#6d4430'); P.rect(80, 60, 40, 1, '#a0694a');
      P.rect(98, 63, 4, 2, '#d4ac0d');
      // Vertrag mit Unterschrift, Stift, Werksausweis
      P.rect(86, 53, 12, 4, '#fbf3ec'); P.rect(87, 54, 7, 1, '#7f8c8d'); P.line(88, 56, 94, 55, '#2e6fb5');
      P.line(96, 52, 100, 56, OUT); P.px(100, 56, '#d4ac0d');
      P.rect(104, 53, 8, 5, '#f4f6f7'); P.rect(104, 53, 8, 1, KMW_RED); P.rect(105, 55, 2, 2, '#c98468'); P.rect(108, 55, 3, 1, '#7f8c8d');
      // Herz über dem Handschlag
      const b = Math.floor(t * 2) % 2;
      P.rect(97, 30 - b, 2, 1, KMW_RED); P.rect(101, 30 - b, 2, 1, KMW_RED); P.rect(96, 31 - b, 8, 2, KMW_RED); P.rect(97, 33 - b, 6, 1, KMW_RED); P.rect(98, 34 - b, 4, 1, KMW_RED); P.rect(99, 35 - b, 2, 1, KMW_RED);
    },
    /* Fachexpertin/Fachexperte: Vortrag mit KI-Architektur am Board */
    m3x(ctx, P, t) {
      room(P, '#2f3e5c');
      // Präsentationsboard mit neuronalem Netz und Kurve
      const bx = 74, by = 8, bw = 90, bh = 46;
      P.rect(bx - 2, by - 2, bw + 4, bh + 4, OUT); P.rect(bx - 1, by - 1, bw + 2, bh + 2, '#b0b8c0'); P.rect(bx, by, bw, bh, '#f4f6f7');
      const layers = [[bx + 10, [14, 26, 38]], [bx + 28, [10, 20, 30, 40]], [bx + 46, [18, 32]]];
      for (let i = 0; i < 2; i++) layers[i][1].forEach(a => layers[i + 1][1].forEach(b2 => P.line(layers[i][0], by + a, layers[i + 1][0], by + b2, '#b9c7d6')));
      layers.forEach(([lx, ys], i) => ys.forEach(yy => { P.disc(lx, by + yy, 2, ['#4cc9f0', '#f78fb3', '#95e06c'][i]); P.px(lx, by + yy, '#ffffff'); }));
      const pulse = Math.floor(t * 3) % 4; P.disc(layers[1][0], by + layers[1][1][pulse], 3, '#ffd166');
      P.rect(bx + 58, by + 6, 1, 34, '#7f8c8d'); P.rect(bx + 58, by + 40, 26, 1, '#7f8c8d');
      for (let k = 0; k < 24; k++) P.px(bx + 60 + k, by + 38 - Math.round(30 * (1 - Math.exp(-k / 7))), KMW_RED);
      P.rect(bx + 4, by + bh - 6, 30, 1, '#7f8c8d'); P.text(bx + 4, by + 2, 'RAG', '#2e6fb5');
      P.rect(bx + bw / 2 - 1, by + bh + 2, 2, FLOOR - by - bh - 2, '#4a3a5c');
      // Rednerin/Redner und Zuhörer von hinten
      shadow(P, 52);
      fig(ctx, 52, FEET, Object.assign({}, ME, { glasses: true, hair: '#2b1d14', arms: { r: 'point' } }));
      P.rect(12, 44, 22, 3, '#6d4c41'); P.rect(14, 47, 2, 23, '#5d4037'); P.rect(30, 47, 2, 23, '#5d4037');
      P.rect(16, 36, 14, 8, '#2c3e50'); P.rect(17, 37, 12, 6, '#4cc9f0'); P.rect(15, 44, 16, 1, '#7f8c8d');   // Laptop
      P.rect(19, 39, 6, 1, '#e6fbff');
      // Glühbirne
      const glow = Math.floor(t * 2) % 2 ? '#fff3b0' : '#ffd166';
      P.disc(38, 18, 5, glow); P.rect(36, 23, 5, 3, '#9aa3ad'); P.px(38, 13, '#ffffff'); P.px(31, 12, glow); P.px(45, 12, glow); P.px(30, 19, glow); P.px(46, 19, glow);
    },
    /* Teamleitung: neue Führungskraft mit jubelndem Team */
    m3l(ctx, P, t) {
      room(P, '#5a4a6e');
      garland(P, t);
      sign(P, 100, 13, 'NEUE TEAMLEITUNG');
      // Flipchart mit steigendem Pfeil
      P.rect(164, 26, 26, 30, OUT); P.rect(165, 27, 24, 28, '#fbf3ec'); P.rect(176, 56, 2, 14, '#4a3a5c'); P.line(168, 70, 176, 56, '#4a3a5c'); P.line(186, 70, 178, 56, '#4a3a5c');
      [[168, 48, 4], [174, 42, 10], [180, 36, 16]].forEach(([x, y, hh]) => P.rect(x, y + 4, 4, hh - 4 + 4, ['#4cc9f0', '#95e06c', '#f4d35e'][(x - 168) / 6]));
      P.line(167, 46, 187, 30, KMW_RED); P.rect(185, 29, 3, 2, KMW_RED); P.rect(186, 31, 2, 2, KMW_RED);
      const jump = Math.floor(t * 3) % 2;
      shadow(P, 98);
      fig(ctx, 98, FEET - 2, Object.assign({}, CHEF, { arms: { r: 'up' } }));
      P.rect(86, FEET - 2, 24, 3, '#6d4c41'); P.rect(86, FEET - 2, 24, 1, '#a0694a');   // Podest
      shadow(P, 40); shadow(P, 64); shadow(P, 136);
      fig(ctx, 40, FEET - jump, Object.assign({}, AZUBI, { helmet: null, arms: { l: 'up', r: 'up' } }));
      fig(ctx, 64, FEET - (1 - jump), Object.assign({}, HR, { body: '#8e44ad', pants: '#2c3e50', hair: '#c0703a', arms: { r: 'up' } }));
      fig(ctx, 136, FEET - jump, Object.assign({}, ME, { body: '#27ae60', hair: '#1e1410', arms: { l: 'up', r: 'up' } }), true);
      confetti(P, t);
    },
    /* Wissensübergabe: Ordner und Schlüssel an die nächste Generation */
    m4(ctx, P, t) {
      room(P, '#4d5b6a', { window: [150, 12] });
      sign(P, 96, 10, 'WISSEN WEITERGEBEN');
      // Regal mit Ordnern
      P.rect(8, 22, 34, 48, OUT); P.rect(9, 23, 32, 46, '#8d6e63');
      [36, 52].forEach(y => P.rect(9, y, 32, 2, '#6d4c41'));
      const fc = ['#2e6fb5', KMW_RED, '#27ae60', '#f39c12', '#8e44ad', '#2e6fb5', '#f4d35e'];
      for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { const c = fc[(k + r * 2) % 7]; P.rect(11 + k * 5, 25 + r * 16 - (r === 0 ? 0 : 0), 4, 11, c); P.rect(12 + k * 5, 28 + r * 16, 2, 2, '#f4f1e6'); }
      shadow(P, 76); shadow(P, 122);
      fig(ctx, 76, FEET, Object.assign({}, MEISTER, { helmet: null, arms: { r: 'give' } }));
      fig(ctx, 122, FEET, Object.assign({}, AZUBI, { helmet: null, arms: { r: 'give' } }), true);
      // dicker Ordner „KI“
      P.rect(89, 37, 14, 17, OUT); P.rect(90, 38, 12, 15, '#2e6fb5'); P.rect(90, 38, 2, 15, '#1f4f86');
      P.rect(92, 40, 9, 7, '#f4f1e6'); P.text(93, 41, 'KI', '#2e6fb5');
      P.disc(97, 50, 1, '#f4f1e6');
      // Glühbirne zwischen beiden
      const glow = Math.floor(t * 2) % 2 ? '#fff3b0' : '#ffd166';
      P.disc(97, 27, 4, glow); P.rect(95, 31, 5, 3, '#9aa3ad'); P.px(97, 24, '#ffffff');
      P.px(91, 23, glow); P.px(103, 23, glow); P.px(90, 28, glow); P.px(104, 28, glow);
      // Gießkanne als Hinweis auf den Schrebergarten
      P.rect(180, 62, 10, 8, '#27ae60'); P.rect(180, 62, 10, 1, '#58d68d'); P.line(190, 64, 195, 59, '#27ae60'); P.rect(194, 57, 3, 3, '#27ae60'); P.rect(183, 59, 4, 1, '#1e8449');
    }
  };

  /** Liefert ein Canvas-Element mit animierter Szene für den Meilenstein. key: m1, m2, m3x, m3l, m4 */
  function canvas(key, opts) {
    opts = opts || {};
    const draw = SCENES[key]; if (!draw) return null;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'scene-canvas';
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', LABELS[key]);
    const ctx = cv.getContext('2d'), P = PX.create(ctx);
    const paint = tt => { ctx.clearRect(0, 0, W, H); draw(ctx, P, tt); };
    paint(0);
    if (!opts.still && !FA.ui.reducedMotion()) {
      const t0 = performance.now(); let last = 0;
      const loop = now => { if (!cv.isConnected && now - t0 > 500) return; if (now - last > 100) { last = now; paint((now - t0) / 1000); } requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
    return cv;
  }
  const LABELS = {
    m1: 'Der Ausbilder überreicht die Abschlussurkunde, Konfetti fliegt.',
    m2: 'Handschlag über dem Schreibtisch mit unterschriebenem Arbeitsvertrag und Werksausweis.',
    m3x: 'Vortrag vor einem Board mit neuronalem Netz und Lernkurve.',
    m3l: 'Die neue Teamleitung auf einem Podest, das Team jubelt.',
    m4: 'Der erfahrene Kollege übergibt einem jungen Kollegen einen dicken Wissensordner.'
  };

  const CAPTIONS = { m1: 'Abschluss geschafft', m2: 'Festanstellung', m3x: 'Fachexpertin/-experte', m3l: 'Teamleitung', m4: 'Wissen übergeben' };

  FA.ui.scenes = { canvas, W, H, CAPTIONS, keys: Object.keys(SCENES) };
})(globalThis);
