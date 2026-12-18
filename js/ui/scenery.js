/* Feierabend 4.0 – Kulisse: schematische Ingelheimer Aue mit den realen KMW-Anlagen (nur Dekoration).
 * Nicht maßstäblich. Anordnung der Anlagen frei angelehnt an die Wirklichkeit; Quellen: kmw-ag.de, Wikipedia (Stand 12/2026). */
(function (root) {
  'use strict';
  const FA = root.FA;
  const { s } = FA.ui;
  const B = FA.board;

  /** Nummern der Projektfelder – erscheinen auch an den Gebäuden der Kulisse. */
  const PROJECTS = { bhkw: 1, motorenkraftwerk: 2, batteriespeicher: 3, 'green-rocks': 4, grosswaermepumpe: 5, campus: 6 };

  /* ---------- Hilfen ---------- */
  const T = (x, y, k) => 'translate(' + x + ',' + y + ')' + (k ? ' scale(' + k + ')' : '');
  const rect = (x, y, w, h, fill, extra) => s('rect', Object.assign({ x, y, width: w, height: h, fill }, extra));
  function rng(seed) { let a = seed; return () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296); }
  const bez = (p, t) => { const u = 1 - t; return [u * u * u * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t * t * t * p[3][0], u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1]]; };

  /** Beschriftung als helle Plakette. */
  function tag(x, y, text, o) {
    o = o || {};
    const fs = o.size || 14, w = text.length * fs * 0.54 + 14;
    return s('g', { transform: T(x, y) },
      s('rect', { x: -w / 2, y: -fs, width: w, height: fs + 7, rx: 5, fill: o.fill || '#fffdf6', opacity: '.92', stroke: o.stroke || '#9aa79a', 'stroke-width': 1 }),
      s('text', { y: 0, 'text-anchor': 'middle', 'font-size': fs, 'font-weight': 700, fill: o.color || '#27455c', 'font-style': o.italic ? 'italic' : 'normal' }, text));
  }
  function badge(x, y, n) {
    return s('g', { transform: T(x, y) }, s('circle', { r: 11, fill: '#6d4c41', stroke: '#fff', 'stroke-width': 2 }), s('text', { y: 4.5, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#fff' }, n));
  }
  function steam(x, y, n, delay) {
    return s('g', { class: 'puff', style: 'animation-delay:' + (delay || 0) + 's', transform: T(x, y) },
      s('circle', { r: 9 * (n || 1), fill: '#fff', opacity: '.75' }), s('circle', { cx: 9, cy: -14, r: 12 * (n || 1), fill: '#fff', opacity: '.6' }), s('circle', { cx: 2, cy: -30, r: 14 * (n || 1), fill: '#fff', opacity: '.45' }));
  }
  /** Schornstein mit optionalen rot-weißen Bändern. */
  function stack(x, y, w, h, bands) {
    const g = s('g', { transform: T(x, y) }, rect(-w / 2, -h, w, h, '#d9dee2', { stroke: '#9aa4ab', 'stroke-width': 1 }));
    if (bands) for (let i = 0; i < 3; i++) g.append(rect(-w / 2, -h + 4 + i * 16, w, 8, '#c0392b'));
    return g;
  }

  /* ---------- Fluss ---------- */
  const RIVER = [[[1700, 690], [1500, 715], [1390, 815], [1250, 895]], [[1250, 895], [1110, 975], [1000, 1010], [860, 1070]]];
  const RIVER_D = 'M' + RIVER[0][0] + ' C' + RIVER[0][1] + ' ' + RIVER[0][2] + ' ' + RIVER[0][3] + ' C' + RIVER[1][1] + ' ' + RIVER[1][2] + ' ' + RIVER[1][3];
  const riverPts = [];
  RIVER.forEach(seg => { for (let t = 0; t <= 1; t += 0.05) riverPts.push(bez(seg, t)); });
  const nearRiver = (x, y, d) => riverPts.some(p => Math.hypot(p[0] - x, p[1] - y) < d);

  /* ---------- Anlagen ---------- */
  function gud(x, y) {   // Kraftwerk 3, GuD 400 MW (seit 2001)
    return s('g', { transform: T(x, y) },
      rect(-70, -34, 140, 48, '#c3ccd3', { stroke: '#8995a0', 'stroke-width': 1.5 }),
      rect(-70, -40, 140, 8, '#8e9aa5'),
      [-45, -10].map(dx => rect(dx, -76, 26, 42, '#d6dce1', { stroke: '#9aa4ab' })),
      stack(52, -30, 12, 70, true), stack(32, -30, 9, 50, false),
      [-60, -45, -30, -15, 0, 15, 30].map(dx => rect(dx, -22, 8, 14, '#6e8aa0', { opacity: '.7' })),
      steam(52, -104, 1, 0), steam(32, -86, .8, 1.3));
  }
  function mhkw(x, y) {   // Müllheizkraftwerk der EGM, drei Linien
    return s('g', { transform: T(x, y) },
      rect(-52, -52, 104, 66, '#b9a995', { stroke: '#8c7d6b', 'stroke-width': 1.5 }),
      s('polygon', { points: '-52,-52 -20,-84 52,-84 52,-52', fill: '#a69783', stroke: '#8c7d6b' }),
      [-38, -12, 14].map(dx => rect(dx, -78, 16, 26, '#c9bba8', { stroke: '#8c7d6b' })),
      stack(70, -26, 12, 82, true),
      rect(-42, -14, 84, 10, '#7a6e60', { opacity: '.5' }),
      steam(70, -112, 1.1, .6));
  }
  function bhkw(x, y) {   // Kraftwerk 5: 10 Wärtsilä-Gasmotoren, 10 Abgaskamine
    const g = s('g', { transform: T(x, y) }, rect(-80, -26, 160, 36, '#aebdc9', { stroke: '#6f8394', 'stroke-width': 1.5 }), rect(-80, -30, 160, 6, '#7c93a6'));
    for (let i = 0; i < 10; i++) g.append(rect(-76 + i * 16.5, -58, 6, 30, '#cfd6db', { stroke: '#8f9aa3', 'stroke-width': .8 }));
    g.append(steam(-76 + 4.5 * 16.5, -66, .55, .3));
    return g;
  }
  function tanks(x, y) {   // drei Wärmespeicher
    const g = s('g', { transform: T(x, y) });
    [0, 40, 80].forEach(dx => g.append(rect(dx - 17, -74, 34, 74, '#e4ebf1', { stroke: '#8fa3b3', 'stroke-width': 1.5 }), s('ellipse', { cx: dx, cy: -74, rx: 17, ry: 6, fill: '#f6f9fb', stroke: '#8fa3b3' }), rect(dx - 17, -40, 34, 3, '#c0392b', { opacity: '.6' })));
    return g;
  }
  function greenRocks(x, y) {   // Rechenzentrum, drei Gebäude, das erste bunt gestaltet
    const cols = ['#ef6c57', '#ffb703', '#4cc9f0', '#95e06c', '#b392f0'];
    const g = s('g', { transform: T(x, y) });
    [[-86, 76, 90], [-22, 66, 76], [38, 66, 64]].forEach(([dx, w, h], i) => {
      g.append(rect(dx, -h, w, h, i === 0 ? '#e8edf1' : '#cfd8de', { stroke: '#7d8e9b', 'stroke-width': 1.5 }));
      if (i === 0) for (let k = 0; k < 10; k++) g.append(rect(dx + 4 + (k % 5) * 14, -h + 6 + Math.floor(k / 5) * 40, 12, 36, cols[k % 5], { opacity: '.9' }));
      else for (let k = 0; k < 4; k++) g.append(rect(dx + 6, -h + 8 + k * 16, w - 12, 8, '#9fb2c0', { opacity: '.6' }));
    });
    return g;
  }
  function heatPump(x, y) {
    return s('g', { transform: T(x, y) }, rect(-38, -34, 76, 40, '#dfe9e4', { stroke: '#7fa393', 'stroke-width': 1.5 }),
      [-22, 0, 22].map(dx => s('g', { transform: T(dx, -38) }, s('circle', { r: 8, fill: '#fff', stroke: '#7fa393' }), s('path', { d: 'M-6 0H6M0 -6V6', stroke: '#7fa393', 'stroke-width': 2 }))));
  }
  function battery(x, y) {   // 12 Container
    const g = s('g', { transform: T(x, y) });
    for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) g.append(rect(-45 + c * 16, -26 + r * 16, 14, 13, '#5fa3cc', { stroke: '#356f96' }), rect(-45 + c * 16, -26 + r * 16, 14, 3, '#3d86b3'));
    return g;
  }
  function engines(x, y) {   // geplantes Motorenkraftwerk: gestrichelt
    const g = s('g', { transform: T(x, y) }, rect(-58, -26, 116, 34, '#e9edf0', { stroke: '#6f8394', 'stroke-width': 1.8, 'stroke-dasharray': '6 4', opacity: '.95' }));
    for (let i = 0; i < 12; i++) g.append(rect(-52 + i * 9.4, -44, 3.5, 18, '#cfd6db', { stroke: '#8f9aa3', 'stroke-width': .6, opacity: '.9' }));
    return g;
  }
  function campus(x, y) {
    return s('g', { transform: T(x, y) }, rect(-60, -22, 64, 28, '#d9c9a3', { stroke: '#a38c55', 'stroke-width': 1.5 }), s('polygon', { points: '-60,-22 -28,-34 4,-22', fill: '#b9a06a' }),
      rect(10, -40, 44, 46, '#ece3cc', { stroke: '#a38c55', 'stroke-width': 1.5 }), [0, 1, 2].map(i => rect(16, -34 + i * 13, 32, 7, '#7fb2d3', { opacity: '.8' })));
  }
  function wepa(x, y) {   // Papierfabrik (Nachbar), Sheddach
    const g = s('g', { transform: T(x, y) }, rect(-60, -26, 120, 34, '#cdbfb2', { stroke: '#9c8d7f' }));
    for (let i = 0; i < 4; i++) g.append(s('polygon', { points: (-60 + i * 30) + ',-26 ' + (-60 + i * 30) + ',-44 ' + (-30 + i * 30) + ',-26', fill: '#b5a597', stroke: '#9c8d7f' }));
    return g;
  }
  function containerTerminal(x, y) {   // Frankenbach, ca. 30 ha
    const cols = ['#c0392b', '#2e86c1', '#d4ac0d', '#27ae60', '#8e44ad', '#e67e22', '#7f8c8d'];
    const r = rng(3);
    const g = s('g', { transform: T(x, y) }, rect(-96, -52, 192, 78, '#c9ccc0'));
    for (let row = 0; row < 4; row++) for (let c = 0; c < 12; c++) { if (r() < .12) continue; g.append(rect(-90 + c * 15, -46 + row * 17, 13, 7, cols[Math.floor(r() * 7)], { stroke: '#00000022' }), rect(-90 + c * 15, -38 + row * 17, 13, 7, cols[Math.floor(r() * 7)], { stroke: '#00000022' })); }
    [-60, 40].forEach(dx => g.append(s('path', { d: 'M' + dx + ' 26 L' + (dx + 6) + ' -66 H' + (dx + 40) + ' L' + (dx + 46) + ' 26 M' + (dx + 6) + ' -66 L' + (dx + 56) + ' -86', fill: 'none', stroke: '#e0a100', 'stroke-width': 4 })));
    return g;
  }
  function ship(x, y, rot, cont) {
    const g = s('g', { transform: T(x, y) + ' rotate(' + rot + ') scale(.55)' }, s('path', { d: 'M-60 0 L60 0 L72 -8 L60 12 L-60 12 Z', fill: '#34495e' }), rect(-60, -4, 120, 6, '#2c3e50'));
    if (cont) ['#c0392b', '#2e86c1', '#d4ac0d', '#27ae60'].forEach((c, i) => g.append(rect(-50 + i * 24, -16, 22, 12, c), rect(-50 + i * 24, -28, 22, 12, cont[i % cont.length])));
    else g.append(rect(30, -14, 18, 14, '#ecf0f1'));
    return g;
  }
  function kaiserbruecke(x, y, rot) {
    const g = s('g', { transform: T(x, y) + ' rotate(' + rot + ')' }, rect(-100, -6, 200, 10, '#59616a'));
    [-60, 0, 60].forEach(dx => g.append(s('path', { d: 'M' + (dx - 30) + ' -6 Q' + dx + ' -42 ' + (dx + 30) + ' -6', fill: 'none', stroke: '#6b7580', 'stroke-width': 4 })));
    [-90, 90].forEach(dx => g.append(rect(dx - 6, 4, 12, 26, '#8b8f94')));
    return g;
  }
  function schloss(x, y) {   // Biebrich als Kulisse am Gegenufer
    return s('g', { transform: T(x, y) }, rect(-52, -20, 104, 26, '#f1e6c9', { stroke: '#b8a77a' }), rect(-70, -26, 24, 32, '#f1e6c9', { stroke: '#b8a77a' }), rect(46, -26, 24, 32, '#f1e6c9', { stroke: '#b8a77a' }),
      s('path', { d: 'M-20 -20 Q0 -52 20 -20Z', fill: '#6aa58a' }), [-40, -24, 24, 40].map(dx => rect(dx - 3, -12, 6, 10, '#8aa7bd')));
  }
  function house(x, y, c) { return s('g', { transform: T(x, y) }, rect(-14, -10, 28, 20, '#f3e6cf', { stroke: '#cdb99a' }), s('polygon', { points: '-18,-10 0,-26 18,-10', fill: c || '#b5543c' })); }
  function tree(x, y, k) { return s('g', { transform: T(x, y, k) }, rect(-2, 4, 4, 9, '#6b4a2b'), s('circle', { r: 10, fill: '#2f7d46' }), s('circle', { cx: -4, cy: 3, r: 6, fill: '#3b9a58' })); }
  function mast(x, y) { return s('g', { transform: T(x, y) }, s('path', { d: 'M-8 0 L0 -44 L8 0 M-14 -34 H14 M-10 -24 H10 M-6 -14 H6', fill: 'none', stroke: '#6b747c', 'stroke-width': 2 })); }
  function boat(x, y) { return s('g', { transform: T(x, y) }, s('path', { d: 'M-12 0 L12 0 L8 6 L-8 6Z', fill: '#fff', stroke: '#6b8fa5' }), s('path', { d: 'M0 -2 V-26 L12 -4Z', fill: '#ffb703' })); }

  /* ---------- Zusammenbau ---------- */
  const KEEPOUT = [   // Rechtecke ohne Bäume (x0, y0, x1, y1)
    [930, 335, 1600, 800], [760, 780, 1200, 1000]
  ];

  function build() {
    const g = s('g', { 'aria-hidden': 'true' });
    g.append(s('rect', { width: B.W, height: B.H, fill: 'url(#grass)' }));

    /* Gegenufer: Wiesbaden-Biebrich */
    g.append(s('path', { d: 'M1700 690 C1500 715 1390 815 1250 895 C1110 975 1000 1010 860 1070 L1700 1070 Z', fill: '#b4d49c' }));

    /* Gewerbeflächen (unter dem Fluss gezeichnet) */
    g.append(s('rect', { x: 950, y: 440, width: 640, height: 340, rx: 26, fill: '#cfd1c0', stroke: '#9a9d86', 'stroke-width': 2, 'stroke-dasharray': '10 6' }));
    g.append(s('rect', { x: 772, y: 796, width: 420, height: 190, rx: 20, fill: '#cfd1c0' }));
    g.append(s('rect', { x: 1380, y: 335, width: 215, height: 130, rx: 20, fill: '#cfd1c0', stroke: '#9a9d86', 'stroke-width': 2, 'stroke-dasharray': '10 6' }));

    /* Rhein */
    g.append(s('path', { d: RIVER_D, fill: 'none', stroke: '#4f9ac6', 'stroke-width': 96, 'stroke-linecap': 'round' }));
    g.append(s('path', { d: RIVER_D, fill: 'none', stroke: '#86c2e6', 'stroke-width': 76, 'stroke-linecap': 'round' }));
    g.append(s('path', { d: RIVER_D, fill: 'none', stroke: '#fff', 'stroke-width': 2, 'stroke-dasharray': '2 30', 'stroke-linecap': 'round', opacity: '.55', transform: 'translate(0,-12)' }));
    g.append(tag(1300, 868, 'Rhein', { italic: true, color: '#2d6a92', fill: '#e9f4fb', stroke: '#86c2e6' }));
    g.append(s('g', { class: 'drift' }, ship(1085, 958, -22, ['#c0392b', '#2e86c1', '#27ae60']), ship(1380, 815, -40, null)));
    g.append(tag(1010, 440, 'Ingelheimer Aue – KMW-Betriebsgelände (schematisch)', { size: 13, fill: '#27455c', color: '#fff', stroke: '#27455c' }));

    /* Straße (Kraftwerkallee) und Hafenbahn */
    const ROAD = 'M772 800 C950 784 1100 806 1190 792 S1390 742 1456 664';
    g.append(s('path', { d: ROAD, fill: 'none', stroke: '#8a8f94', 'stroke-width': 18, 'stroke-linecap': 'round' }));
    g.append(s('path', { d: ROAD, fill: 'none', stroke: '#fff', 'stroke-width': 1.6, 'stroke-dasharray': '8 9', opacity: '.7' }));
    g.append(tag(1260, 818, 'Kraftwerkallee', { size: 12, italic: true, fill: '#eef0f1' }));
    g.append(s('path', { d: 'M790 872 H1000', stroke: '#6f6a60', 'stroke-width': 5, opacity: '.5', 'stroke-dasharray': '3 7' }));
    g.append(s('path', { d: 'M790 880 H1000', stroke: '#6f6a60', 'stroke-width': 2, opacity: '.6' }));

    /* Reihe 1: Gas, Müll, Wärme, Strom */
    g.append(gud(1030, 585), tag(1025, 609, 'GuD-Kraftwerk 400 MW', { size: 12 }));
    g.append(mhkw(1170, 585), tag(1182, 609, 'Müllheizkraftwerk', { size: 12 }));
    g.append(heatPump(1322, 585), tag(1322, 609, 'Großwärmepumpe', { size: 12 }), badge(1285, 552, PROJECTS.grosswaermepumpe));
    g.append(engines(1450, 585), tag(1450, 609, 'Motorenkraftwerk', { size: 12 }), badge(1391, 548, PROJECTS.motorenkraftwerk));
    /* Reihe 2 */
    g.append(bhkw(1050, 705), tag(1050, 729, 'BHKW · 10 Gasmotoren', { size: 12 }), badge(968, 680, PROJECTS.bhkw));
    g.append(tanks(1170, 705), tag(1210, 729, '3 Wärmespeicher', { size: 12 }));
    g.append(battery(1335, 700), tag(1335, 729, 'Batteriespeicher', { size: 12 }), badge(1282, 668, PROJECTS.batteriespeicher));
    g.append(s('path', { d: 'M985 713 H1020 M1135 713 H1152', stroke: '#c0392b', 'stroke-width': 3, opacity: '.8' }));
    g.append(s('path', { d: 'M968 723 H940', stroke: '#c0392b', 'stroke-width': 4, 'stroke-dasharray': '8 4', opacity: '.9' }), s('polygon', { points: '942,716 930,723 942,730', fill: '#c0392b' }));
    g.append(tag(1035, 757, 'Fernwärme → Mainz', { size: 12, fill: '#fde9e5', stroke: '#c0392b', color: '#8a2a1c' }));

    /* Nordost: Rechenzentrum, Strom */
    g.append(greenRocks(1474, 442), tag(1474, 462, 'Rechenzentrum Green Rocks', { size: 12 }), badge(1386, 362, PROJECTS['green-rocks']));
    g.append(s('path', { d: 'M1560 446 C1585 530 1585 600 1568 672', fill: 'none', stroke: '#4cc9f0', 'stroke-width': 4, 'stroke-dasharray': '2 6', 'stroke-linecap': 'round' }));
    g.append(tag(1500, 520, 'Rheinwasser-Kühlung', { size: 11, italic: true, fill: '#e1f3fb', stroke: '#86c2e6' }));
    [1230, 1300].forEach((x, i) => g.append(mast(x, 438 + i * 2)));
    g.append(s('path', { d: 'M1230 404 L1300 408 L1360 404', fill: 'none', stroke: '#6b747c', 'stroke-width': 1.5 }));
    g.append(tag(1300, 392, 'Umspannwerk → Stromnetz', { size: 11 }));

    /* Hafen, Campus, Wassersport */
    g.append(containerTerminal(880, 912), tag(880, 974, 'Containerterminal (Frankenbach)', { size: 12 }));
    g.append(campus(1050, 856), tag(1050, 880, 'KMW Campus', { size: 13 }), badge(990, 822, PROJECTS.campus));
    g.append(s('g', { transform: T(1150, 842) }, rect(-22, -16, 44, 26, '#f1e6c9', { stroke: '#b8a77a' }), s('polygon', { points: '-26,-16 0,-32 26,-16', fill: '#2e86c1' })), tag(1150, 868, 'Wassersport', { size: 11 }));
    g.append(boat(1215, 905), boat(1178, 928));
    /* Kaiserbrücke */
    g.append(kaiserbruecke(1519, 739, 54), tag(1458, 800, 'Kaiserbrücke', { size: 12, italic: true }));
    /* Gegenufer */
    g.append(schloss(1530, 985), tag(1530, 1016, 'Wiesbaden-Biebrich', { size: 12, italic: true }));
    [[1420, 985], [1450, 1010], [1620, 940], [1300, 1020]].forEach(([x, y]) => g.append(house(x, y)));

    /* Mainzer Seite links: Häuser als Kulisse */
    [[60, 722], [150, 706]].forEach(([x, y]) => g.append(house(x, y)));
    g.append(tag(100, 748, 'Mainz', { size: 12, italic: true }));

    /* Bäume dort, wo Platz ist */
    const r = rng(11);
    const AVOID = [[100, 730, 70], [420, 882, 190], [440, 722, 190], [360, 262, 190], [1100, 178, 170], [300, 32, 190]];
    for (let i = 0, n = 0; i < 600 && n < 60; i++) {
      const x = 30 + r() * (B.W - 60), y = 30 + r() * (B.H - 60);
      if (B.list.some(nd => Math.hypot(nd.x - x, nd.y - y) < 62)) continue;
      if (AVOID.some(a => Math.hypot(a[0] - x, a[1] - y) < a[2])) continue;
      if (KEEPOUT.some(k => x > k[0] && x < k[2] && y > k[1] && y < k[3])) continue;
      if (nearRiver(x, y, 100) || x > 1100 && y > 880) continue;
      g.append(tree(x, y, 0.8 + r() * 0.7)); n++;
    }
    g.append(s('text', { x: 20, y: B.H - 12, 'font-size': 12, fill: '#1d4a2a', opacity: '.55' }, 'Schematische Darstellung der Ingelheimer Aue – nicht maßstäblich'));
    return g;
  }

  FA.scenery = { build, PROJECTS };
})(globalThis);
