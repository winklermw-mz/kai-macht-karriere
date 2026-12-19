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

  /* Kraftwerk im Mittelgrund (rechts) */
  function plant(P, t, steamAt) {
    // Ufer/Werksfläche
    P.poly([[140, 170], [250, 150], [384, 146], [384, 216], [140, 216]], '#6a4458');
    P.line(140, 170, 250, 150, '#8a5a6a'); P.line(250, 150, 384, 146, '#8a5a6a');
    // Schornsteine (hinten)
    const st1 = P.box(268, 146, 3, 3, 96, P_STACK);
    const st2 = P.box(352, 148, 2, 2, 78, P_STACK);
    // Kesselhaus mit Rauchgaskanal
    const boil = P.box(318, 140, 12, 10, 48, P_BOIL);
    for (let k = 4; k < 44; k += 6) for (let q = 0; q < 3; q++) P.rect(boil.f[0] + 3 + q * 7, boil.f[1] + k + q * 3.5, 2, 2, (k + q) % 3 ? '#a77a6e' : '#ffd27a');
    // Treppenturm
    const stair = P.box(306, 158, 3, 3, 52, lit('#f0a060', '#a0522d', '#f39c4a'));
    for (let k = 2; k < 50; k += 4) P.line(stair.l[0], stair.l[1] + k, stair.f[0], stair.f[1] + k + 2, '#7a3a1d');
    // Maschinenhaus mit Lichtband und Dachlüftern
    const hall = P.box(282, 160, 24, 12, 26, P_HALL);
    for (let k = 0; k < 8; k++) P.rect(hall.f[0] + 2 + k * 5.6, hall.f[1] + 7 + k * 2.8, 3, 2, '#ffd27a');
    for (let k = 0; k < 4; k++) P.rect(hall.l[0] + 4 + k * 5, hall.l[1] + 8 - k * 2.5, 2, 2, '#4a3a5c');
    [[290, 158], [300, 163], [310, 168]].forEach(([x, y]) => P.box(x + 6, y - 26 + 2, 2, 2, 3, lit('#9a8a98', '#5f4f70', '#c9a090')));
    // zweite Halle, Tanks
    const hall2 = P.box(340, 172, 20, 10, 16, P_HALL2);
    for (let k = 0; k < 6; k++) P.rect(hall2.f[0] + 3 + k * 5.6, hall2.f[1] + 5 + k * 2.8, 2, 2, '#ffd27a');
    [[226, 176, 9, 30], [250, 168, 9, 32]].forEach(([x, y, r, hh]) => { P.cylinder(x, y, r, hh, '#c79486', { band: 8, bandColor: '#a86a6a' }); P.rect(x + r - 3, y - hh, 1, hh, '#6d4a5c'); });
    [st1, st2].forEach((b, i) => {
      for (let k = 10; k < b.H - 4; k += 14) { P.rect(b.l[0], b.l[1] + k, b.r[0] - b.l[0], 2, '#9a7a8e'); }
      if (i === 1) P.rect(b.l[0], b.l[1], b.r[0] - b.l[0], 4, '#8fbf6a');
      P.px((b.t[0] + b.f[0]) / 2, b.t[1] - 1, (Math.floor(t * 1.5) % 2) ? '#ff3b30' : '#7a1a14');
      steamAt.push([(b.t[0] + b.f[0]) / 2, b.t[1]]);
    });
    // Rohrbrücke (Fernwärme Vorlauf/Rücklauf)
    P.line(205, 186, 300, 172, '#e74c3c'); P.line(205, 188, 300, 174, '#3498db');
    for (let x = 208; x < 300; x += 12) { const y = 186 - (x - 205) * 0.147; P.rect(x, y + 2, 1, 8, '#4a3550'); }
    // Strommast rechts
    const mx = 368, my = 172; P.line(mx - 6, my, mx - 1, my - 40, '#3a2850'); P.line(mx + 6, my, mx + 1, my - 40, '#3a2850');
    [-30, -22, -14].forEach(k => P.line(mx - 9 + (k + 40) / 6, my + k, mx + 9 - (k + 40) / 6, my + k, '#3a2850'));
  }
  function steam(P, t, pts) {
    pts.forEach(([x, y], j) => {
      for (let k = 0; k < 5; k++) {
        const ph = (t * 0.18 + k / 5 + j * 0.37) % 1, r = 2 + Math.round(ph * 6), yy = y - 4 - ph * 46, xx = x - ph * 26 + Math.sin(ph * 6 + j) * 2;
        P.disc(xx, yy, r + 1, '#c86d84'); P.disc(xx - 1, yy - 1, r, ph < 0.5 ? '#ffd0b0' : '#f0a7a0');
      }
    });
  }

  /* Vordergrund: Werksboden mit isometrischen Platten */
  function foreground(P) {
    P.poly([[0, 176], [150, 168], [384, 186], [384, 216], [0, 216]], '#7b4f5a');
    for (let j = 0; j < 4; j++) for (let i = -2; i < 16; i++) {
      const cx = i * 32 + (j % 2) * 16, cy = 186 + j * 8;
      P.diamond(cx, cy, 32, (i + j) % 2 ? '#8c5d63' : '#86585f');
      P.line(cx - 15, cy - 1, cx - 1, cy - 8, '#a46f6c');
    }
    // gelbe Markierungslinie
    for (let x = 0; x < W; x += 10) P.rect(x, 206 - Math.round(x * 0.06), 6, 1, '#e0a63a');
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
    R(-11, -33, 3, 14, sleeve); R(-11, -19, 3, 3, S);                    // linker Arm
    if (o.point) { R(8, -33, 3, 5, sleeve); R(10, -36, 3, 3, sleeve); R(12, -39, 3, 3, sleeve); R(14, -42, 3, 3, sleeve); R(16, -45, 3, 3, S); R(18, -47, 1, 2, S); }
    else { R(8, -33, 3, 14, sleeve); R(8, -19, 3, 3, S); }
    R(-2, -35, 4, 2, Sd);                                                // Hals
    R(-5, -41, 1, 3, S); R(5, -41, 1, 3, S);                             // Ohren
    R(-4, -44, 9, 10, S);                                                // Kopf
    R(-4, -49, 9, 1, o.helmet); R(-5, -48, 11, 3, o.helmet); R(-7, -45, 15, 2, o.helmet);   // Helm
    if (o.item === 'tablet') R(-18, -27, 9, 11, '#2c3e50');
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
      P.rect(x - 2, y - 29, 2, 2, '#2e8b57'); P.px(x + 1, y - 31, '#ecf0f1');                  // KMW-Patch, Stift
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
    P.rect(x - 4, y - 47, 2, 2, '#2e8b57');
    if (o.goggles) { P.rect(x - 4, y - 46, 8, 1, '#2a1530'); P.rect(x - 3, y - 47, 3, 1, '#7fd3ff'); P.rect(x + 1, y - 47, 3, 1, '#7fd3ff'); }

    // Gegenstände
    if (o.item === 'tablet') {
      P.rect(x - 17, y - 26, 7, 8, '#4cc9f0'); P.rect(x - 16, y - 25, 5, 1, '#e6fbff');
      P.rect(x - 16, y - 21, 1, 2, '#ffd166'); P.rect(x - 14, y - 22, 1, 3, '#ffd166'); P.rect(x - 12, y - 24, 1, 5, '#ffd166');
      P.px(x - 14, y - 17, '#7f8c8d'); P.rect(x - 11, y - 19, 3, 3, S);
    }
    if (o.item === 'clipboard') {
      P.rect(x - 16, y - 25, 6, 8, '#f4f1e6'); P.rect(x - 15, y - 27, 4, 2, '#b0b8c0');
      [-23, -21, -19].forEach(dy => P.rect(x - 15, y + dy, 4, 1, '#7f8c8d')); P.px(x - 15, y - 23, '#27ae60');
      P.rect(x - 11, y - 20, 3, 3, S);
    }
  }
  function people(P) {
    worker(P, 150, 200, { helmet: '#f4d35e', body: '#2e6fb5', pants: '#24548a', hair: '#7a4a28', stripe: true, knee: true, goggles: true, item: 'tablet' });   // Azubi
    worker(P, 186, 202, { helmet: '#f4f6f7', body: '#3b4252', pants: '#2b3140', vest: '#f08a24', beard: true, hair: '#d9d9d9', item: 'clipboard', point: true });   // erfahrener Kollege
  }
  function birds(P, t) {
    for (let i = 0; i < 4; i++) {
      const x = (60 + i * 18 + t * 10) % (W + 40) - 20, y = 60 + i * 4 + Math.round(Math.sin(t * 2 + i) * 2), up = Math.floor(t * 5 + i) % 2;
      P.px(x - 2, y - up, '#2a1638'); P.px(x - 1, y + 1 - up, '#2a1638'); P.px(x, y, '#2a1638'); P.px(x + 1, y + 1 - up, '#2a1638'); P.px(x + 2, y - up, '#2a1638');
    }
  }

  function render(ctx, t) {
    const P = PX.create(ctx);
    ctx.clearRect(0, 0, W, H);
    sky(P); sun(P); clouds(P, t); birds(P, t); mainz(P); water(P, t);
    const steamAt = [];
    plant(P, t, steamAt); steam(P, t, steamAt);
    foreground(P); people(P);
    // warmes Licht über allem
    ctx.fillStyle = 'rgba(255,140,80,.06)'; ctx.fillRect(0, 0, W, H);
  }

  /** Zeigt das Titelbild, bis gestartet wird. */
  function show() {
    return new Promise(resolve => {
      const cv = h('canvas', { width: W, height: H, class: 'title-canvas', role: 'img', 'aria-label': 'Titelbild: Ein Auszubildender und ein erfahrener Kollege vor einem Kraftwerk der KMW im Sonnenuntergang, im Hintergrund die Mainzer Silhouette mit Dom' });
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
