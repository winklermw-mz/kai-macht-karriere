/* Kai macht Karriere – Themen-Vignetten für Fragen und Szenarien (Pixelart, 200×84).
 * Jede Karte bekommt über ihre Tags eines von sechs Motiven: Leitwarte, Datenschutz, Informationssicherheit,
 * KI-Arbeitsplatz, Werkstatt und Besprechung. Mit etwas Augenzwinkern und kleinen Easter-Eggs. */
(function (root) {
  'use strict';
  const FA = root.FA;
  const S = FA.ui.scenes, K = S.kit;
  const { room, plant, lite, dark, logo, logoPlate, dither, mug, table, MW_GREY, live,
    W, FLOOR, FEET, OUT, KMW_RED, MEISTER, HR, CHEF, ME, AZUBI, A } = K;
  const blink = (t, f) => Math.floor((t || 0) * (f || 2)) % 2;
  const phase = (t, period, on) => ((t || 0) % period) < on;

  /** Bildschirm mit Rahmen; inhalt(x, y, w, h) zeichnet hinein. */
  function screen(P, x, y, w, h, bg, inhalt) {
    P.rect(x - 2, y - 2, w + 4, h + 4, OUT); P.rect(x - 1, y - 1, w + 2, h + 2, '#3d4450'); P.rect(x, y, w, h, bg);
    if (inhalt) inhalt(x, y, w, h);
    P.rect(x, y, w, 1, 'rgba(255,255,255,.25)');
  }
  function monitor(P, x, y, w, h, bg, inhalt) {
    screen(P, x, y, w, h, bg, inhalt);
    P.rect(x + w / 2 - 2, y + h + 2, 4, 4, '#3d4450'); P.rect(x + w / 2 - 6, y + h + 6, 12, 2, '#2b3140');
  }
  function desk(P, x, y, w) {
    P.rect(x - 1, y - 1, w + 2, 4, OUT); P.rect(x, y, w, 2, '#c9b28f'); P.rect(x, y, w, 1, '#ddc8a6');
    P.rect(x + 2, y + 3, 3, FLOOR - y - 2, '#6b5a48'); P.rect(x + w - 5, y + 3, 3, FLOOR - y - 2, '#6b5a48');
  }
  function curve(P, x, y, w, amp, c, t, spike) {
    for (let i = 0; i < w; i++) {
      const v = Math.sin((i + (t || 0) * 6) / 4) * amp * 0.6 + Math.sin((i + (t || 0) * 3) / 9) * amp * 0.4;
      const sp = spike != null && Math.abs(i - spike) < 2 ? -amp * 1.6 : 0;
      P.px(x + i, Math.round(y + v + sp), sp ? '#ff5a4e' : c);
    }
  }
  /** Dampf über einer Tasse. */
  function steam(P, x, y, t) { for (let k = 0; k < 3; k++) { const ph = ((t || 0) * 0.8 + k / 3) % 1; P.px(x + Math.round(Math.sin(ph * 6 + k) * 1.5), y - Math.round(ph * 8), ph < 0.6 ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.4)'); } }
  /** Haftnotiz; inhalt(x, y) zeichnet ein Symbol hinein. */
  function note(P, x, y, w, h, c, inhalt) {
    P.rect(x + 1, y + 1, w, h, 'rgba(0,0,0,.25)'); P.rect(x, y, w, h, c || '#fff6a0'); P.rect(x, y, w, 2, FA.pixel.shade(c || '#fff6a0', 0.9));
    if (inhalt) inhalt(x, y);
  }
  /** Wanduhr; zeigt immer kurz vor Feierabend. */
  function clock(P, x, y, t) {
    P.disc(x, y, 7, OUT); P.disc(x, y, 6, '#ffffff'); P.px(x, y - 5, OUT); P.px(x + 5, y, OUT); P.px(x, y + 5, OUT); P.px(x - 5, y, OUT);
    P.line(x, y, x - 3, y + 2, OUT);
    const a = -Math.PI / 2 + ((t || 0) * 0.5 % (Math.PI * 2)); P.line(x, y, x + Math.round(Math.cos(a) * 5), y + Math.round(Math.sin(a) * 5), KMW_RED);
  }
  function duck(P, x, y) { P.rect(x, y - 3, 6, 3, '#ffd23f'); P.rect(x + 3, y - 6, 3, 3, '#ffd23f'); P.px(x + 6, y - 5, '#f08a24'); P.px(x + 4, y - 5, OUT); P.rect(x, y, 6, 1, 'rgba(0,0,0,.2)'); }
  function cat(P, x, y, t, c) {
    c = c || '#e8a35a';
    P.rect(x, y - 4, 10, 4, c); P.rect(x - 3, y - 6, 4, 4, c); P.px(x - 3, y - 7, c); P.px(x, y - 7, c); P.px(x - 2, y - 5, OUT); P.px(x, y - 5, OUT);
    for (let k = 2; k < 10; k += 3) P.px(x + k, y - 4, dark(c));
    const sw = blink(t, 1.2); P.rect(x + 10, y - 3 - sw, 1, 2, c); P.rect(x + 11, y - 5 - sw, 1, 3, c);
  }
  function zzz(P, x, y, t) { const k = Math.floor((t || 0) * 2) % 3; for (let i = 0; i <= k; i++) P.text(x + i * 4, y - i * 5, 'Z', '#6c7a96'); }

  /* ---------- Symbole (statt Text) ---------- */
  const ICON = {
    q: (P, x, y, c) => P.text(x, y, '?', c || '#2e6fb5', 2),
    bang: (P, x, y, c) => P.text(x, y, '!', c || KMW_RED, 2),
    check: (P, x, y, c) => { c = c || '#27ae60'; P.line(x, y + 4, x + 3, y + 7, c); P.line(x + 1, y + 4, x + 3, y + 6, c); P.line(x + 3, y + 7, x + 9, y, c); P.line(x + 3, y + 6, x + 8, y, c); },
    cross: (P, x, y, c) => { c = c || KMW_RED; P.line(x, y, x + 7, y + 7, c); P.line(x + 1, y, x + 7, y + 6, c); P.line(x + 7, y, x, y + 7, c); P.line(x + 6, y, x, y + 6, c); },
    doc: (P, x, y) => { P.rect(x, y, 8, 10, OUT); P.rect(x + 1, y + 1, 6, 8, '#ffffff'); P.rect(x + 5, y + 1, 2, 2, '#c9ced6'); for (let k = 3; k < 8; k += 2) P.rect(x + 2, y + k, 4, 1, '#9aa3ad'); },
    phone: (P, x, y) => { P.rect(x, y, 5, 9, OUT); P.rect(x + 1, y + 1, 3, 6, '#4cc9f0'); P.px(x + 2, y + 8, '#9aa3ad'); },
    palm: (P, x, y) => { P.rect(x + 4, y + 3, 2, 8, '#8d5a3b'); P.line(x + 5, y + 3, x, y + 5, '#27ae60'); P.line(x + 5, y + 3, x + 10, y + 5, '#27ae60'); P.line(x + 5, y + 3, x + 2, y, '#4f8f36'); P.line(x + 5, y + 3, x + 9, y, '#4f8f36'); P.rect(x, y + 11, 11, 1, '#f4d35e'); },
    bulb: (P, x, y, on) => { P.disc(x + 4, y + 4, 4, on ? '#ffd166' : '#e3e8ee'); P.rect(x + 2, y + 8, 5, 3, '#9aa3ad'); if (on) { P.px(x - 2, y + 4, '#ffd166'); P.px(x + 10, y + 4, '#ffd166'); P.px(x + 4, y - 2, '#ffd166'); } },
    coffee: (P, x, y) => { P.rect(x - 1, y + 1, 9, 8, OUT); P.rect(x + 7, y + 2, 3, 5, OUT); P.rect(x, y + 2, 7, 6, '#ffffff'); P.rect(x, y + 2, 7, 1, '#6d4430'); P.rect(x + 7, y + 3, 2, 3, '#ffffff'); P.rect(x - 1, y + 8, 9, 1, '#c9ced6'); P.px(x + 2, y, '#c9ced6'); P.px(x + 4, y - 1, '#c9ced6'); },
    robot: (P, x, y) => { P.rect(x, y + 2, 10, 8, '#95e06c'); P.rect(x + 2, y + 4, 2, 2, OUT); P.rect(x + 6, y + 4, 2, 2, OUT); P.rect(x + 3, y + 8, 4, 1, OUT); P.rect(x + 4, y, 2, 2, '#95e06c'); },
    lock: (P, x, y) => { P.rect(x + 2, y, 6, 1, '#9aa3ad'); P.rect(x + 1, y + 1, 1, 4, '#9aa3ad'); P.rect(x + 8, y + 1, 1, 4, '#9aa3ad'); P.rect(x, y + 5, 10, 7, '#f4b400'); P.rect(x + 4, y + 7, 2, 3, OUT); },
    key: (P, x, y) => { P.disc(x + 3, y + 3, 3, '#f4b400'); P.disc(x + 3, y + 3, 1, '#fff6a0'); P.rect(x + 6, y + 2, 7, 2, '#f4b400'); P.rect(x + 10, y + 4, 1, 2, '#f4b400'); P.rect(x + 12, y + 4, 1, 2, '#f4b400'); },
    gift: (P, x, y) => { P.rect(x, y + 4, 14, 10, '#e84393'); P.rect(x - 1, y + 2, 16, 3, '#ff6fb1'); P.rect(x + 6, y + 2, 2, 12, '#ffd166'); P.px(x + 4, y, '#ffd166'); P.px(x + 5, y + 1, '#ffd166'); P.px(x + 9, y, '#ffd166'); P.px(x + 8, y + 1, '#ffd166'); },
    coins: (P, x, y) => { for (let k = 0; k < 3; k++) { P.ellipse(x + 4, y + 10 - k * 3, 4, 2, '#d4a20b'); P.ellipse(x + 4, y + 9 - k * 3, 4, 2, '#ffd166'); } },
    warn: (P, x, y, s) => { s = s || 1; const w = 12 * s; P.poly([[x + w / 2, y], [x + w, y + w - 1], [x, y + w - 1]], OUT); P.poly([[x + w / 2, y + 2 * s], [x + w - 2 * s, y + w - 2], [x + 2 * s, y + w - 2]], '#f4d35e'); P.rect(x + w / 2 - s / 2 - 0.5, y + 4 * s, s + 1, 4 * s, OUT); P.rect(x + w / 2 - s / 2 - 0.5, y + 9 * s, s + 1, s, OUT); },
    lens: (P, x, y) => { P.disc(x + 4, y + 4, 4, OUT); P.disc(x + 4, y + 4, 3, '#bfe6ff'); P.px(x + 3, y + 3, '#ffffff'); P.line(x + 7, y + 7, x + 10, y + 10, OUT); P.line(x + 8, y + 7, x + 11, y + 10, OUT); },
    gear: (P, x, y, c) => { c = c || '#7d858f'; P.disc(x + 5, y + 5, 4, c); for (let a = 0; a < 8; a++) P.rect(x + 5 + Math.round(Math.cos(a * Math.PI / 4) * 5) - 1, y + 5 + Math.round(Math.sin(a * Math.PI / 4) * 5) - 1, 2, 2, c); P.disc(x + 5, y + 5, 1, '#ffffff'); },
    flask: (P, x, y) => { P.rect(x + 3, y, 4, 4, '#dfe6ee'); P.poly([[x + 3, y + 4], [x + 7, y + 4], [x + 10, y + 11], [x, y + 11]], '#dfe6ee'); P.poly([[x + 2, y + 8], [x + 8, y + 8], [x + 10, y + 11], [x, y + 11]], '#95e06c'); },
    graph: (P, x, y, c) => { P.rect(x, y, 1, 10, OUT); P.rect(x, y + 9, 12, 1, OUT); [[1, 7], [4, 5], [7, 6], [10, 1]].reduce((a, b) => { P.line(x + a[0], y + a[1], x + b[0], y + b[1], c || KMW_RED); return b; }); },
    thumb: (P, x, y) => { P.rect(x, y + 4, 3, 6, '#2e6fb5'); P.rect(x + 3, y + 4, 6, 6, '#f0b38f'); P.rect(x + 4, y, 2, 4, '#f0b38f'); P.rect(x + 3, y + 6, 6, 1, '#c98468'); },
    eu: (P, x, y) => { P.rect(x, y, 22, 15, OUT); P.rect(x + 1, y + 1, 20, 13, '#1f4aa8'); for (let a = 0; a < 12; a++) P.px(x + 11 + Math.round(Math.cos(a * Math.PI / 6) * 5), y + 7 + Math.round(Math.sin(a * Math.PI / 6) * 4), '#ffd166'); },
    pizza: (P, x, y) => { P.poly([[x, y], [x + 10, y], [x + 5, y + 8]], '#f4c26b'); P.rect(x, y, 10, 2, '#c9882a'); [[3, 2], [6, 3], [5, 5]].forEach(([a, b]) => P.px(x + a, y + b, '#c0392b')); },
    heart: (P, x, y) => { P.rect(x + 1, y, 2, 1, KMW_RED); P.rect(x + 5, y, 2, 1, KMW_RED); P.rect(x, y + 1, 8, 2, KMW_RED); P.rect(x + 1, y + 3, 6, 1, KMW_RED); P.rect(x + 2, y + 4, 4, 1, KMW_RED); P.rect(x + 3, y + 5, 2, 1, KMW_RED); },
    dots: (P, x, y, t) => { for (let k = 0; k < 3; k++) P.rect(x + k * 4, y + (Math.floor((t || 0) * 4) % 3 === k ? -1 : 0), 2, 2, '#5a6470'); },
    burst: (P, x, y, c) => { c = c || '#f4d35e'; for (let a = 0; a < 8; a++) P.line(x, y, x + Math.round(Math.cos(a * Math.PI / 4) * (a % 2 ? 4 : 7)), y + Math.round(Math.sin(a * Math.PI / 4) * (a % 2 ? 4 : 7)), c); P.disc(x, y, 2, '#ffffff'); }
  };
  /** Sprechblase mit Symbolen statt Worten: draw(x, y) zeichnet den Inhalt; dir = Seite des Zipfels; think = Gedankenblase. */
  function ibubble(P, x, y, w, h, dir, think, draw) {
    P.rect(x - 1, y - 1, w + 2, h + 2, OUT); P.rect(x, y, w, h, '#ffffff'); P.rect(x, y + h - 1, w, 1, '#e3e8ee');
    const tx = dir < 0 ? x + 4 : x + w - 7;
    if (think) { P.rect(tx, y + h + 2, 3, 3, OUT); P.px(tx + 1, y + h + 3, '#ffffff'); P.rect(tx + (dir < 0 ? -3 : 4), y + h + 6, 2, 2, OUT); }
    else { P.poly([[tx, y + h - 1], [tx + 5, y + h - 1], [tx + (dir < 0 ? -2 : 7), y + h + 5]], OUT); P.poly([[tx + 1, y + h - 1], [tx + 4, y + h - 1], [tx + (dir < 0 ? -1 : 6), y + h + 3]], '#ffffff'); }
    draw(x, y);
  }

  /* 1 – Leitwarte: Netzschema, Lastkurve, Anomalie blinkt; Gummiente, Pizza der Nachtschicht */
  S.register('thema-leitwarte', (ctx, P, t) => {
    room(P, '#2f3b4c', { lamps: [40, 160], outlet: false, floor: '#3a4352' });
    screen(P, 10, 6, 150, 34, '#0f1b26', (x, y) => {
      // Netzschema: Kraftwerk – Umspannwerke – Stadt
      P.rect(x + 6, y + 10, 8, 8, '#4cc9f0'); P.rect(x + 9, y + 5, 2, 5, '#4cc9f0');
      for (let k = 0; k < 4; k++) { const nx = x + 30 + k * 26, ny = y + 8 + (k % 2) * 12; P.line(k ? x + 30 + (k - 1) * 26 : x + 14, k ? y + 8 + ((k - 1) % 2) * 12 : y + 14, nx, ny, '#3c8dbc'); P.rect(nx - 2, ny - 2, 5, 5, k === 2 && blink(t, 3) ? '#ff5a4e' : '#95e06c'); }
      for (let k = 0; k < 4; k++) P.rect(x + 118 + k * 6, y + 14 - (k % 2) * 4, 4, 8 + (k % 2) * 4, '#7fb3d5');
      curve(P, x + 4, y + 28, 142, 2, '#f4d35e', t, 92);
      logo(P, x + 130, y + 2);
    });
    note(P, 166, 26, 16, 14, '#ffb3c7', (x, y) => { P.disc(x + 8, y + 8, 4, KMW_RED); P.disc(x + 8, y + 8, 3, '#ffb3c7'); P.rect(x + 7, y + 3, 2, 5, KMW_RED); ICON.cross(P, x + 4, y + 4, OUT); });   // Bitte nicht ausschalten
    clock(P, 178, 12, t);
    P.rect(2, 63, 28, 8, OUT); P.rect(3, 64, 26, 6, '#c9a06a'); P.rect(3, 64, 26, 1, '#ddb984'); ICON.pizza(P, 11, 65);
    desk(P, 30, 56, 140);
    monitor(P, 44, 42, 24, 12, '#13202c', (x, y) => curve(P, x + 1, y + 6, 22, 3, '#4cc9f0', t));
    monitor(P, 88, 42, 24, 12, '#13202c', (x, y) => { if (blink(t, 2)) ICON.warn(P, x + 7, y + 1); else curve(P, x + 2, y + 7, 20, 2, '#95e06c', t, 10); });
    monitor(P, 132, 42, 24, 12, '#13202c', (x, y) => { for (let k = 0; k < 5; k++) P.rect(x + 3 + k * 4, y + 10 - (k * 3 % 7), 2, 2 + (k * 3 % 7), '#b392f0'); });
    duck(P, 72, 55); mug(P, 120, 50); steam(P, 122, 48, t);
    const alarm = phase(t, 4, 2);
    live(ctx, 100, FEET + 8, A(ME, { body: '#2e6fb5', arms: { r: alarm ? 'point' : 'down' }, wow: alarm }), true, t, 0);
    ibubble(P, 108, 22, 26, 16, -1, false, (x, y) => { if (alarm) { ICON.robot(P, x + 3, y + 3); ICON.q(P, x + 16, y + 3); } else { duck(P, x + 5, y + 12); ICON.thumb(P, x + 14, y + 3); } });
  }, 'In der Leitwarte schlägt eine Lastkurve aus; der Kollege fragt den KI-Assistenten – oder war es doch nur die Gummiente?');

  /* 2 – Datenschutz: EU-Flagge, Personalakte mit Schloss, Aktenvernichter, Keksdose */
  S.register('thema-datenschutz', (ctx, P, t) => {
    room(P, '#dfe6e9', { lamps: [60, 150], floor: '#8d6e63' });
    ICON.eu(P, 106, 8);
    P.rect(8, 10, 40, 46, OUT); P.rect(9, 11, 38, 44, '#a0724e');
    [14, 28, 42].forEach(y => { P.rect(9, y + 12, 38, 2, '#7a5232'); for (let k = 0; k < 7; k++) P.rect(11 + k * 5, y, 4, 12, ['#2e6fb5', KMW_RED, '#f4d35e', '#27ae60', MW_GREY][k % 5]); });
    ICON.lock(P, 30, 28);                                                            // ein Ordner ist abgeschlossen
    desk(P, 62, 52, 90);
    monitor(P, 72, 34, 30, 15, '#eef4f8', (x, y) => ICON.lock(P, x + 10, y + 2));
    note(P, 100, 32, 16, 10, '#fff6a0', (x, y) => ICON.key(P, x + 1, y + 3));          // Schlüssel am Monitor – sehr sicher …
    // Keksdose: nur notwendige Cookies
    P.rect(62, 42, 17, 10, OUT); P.rect(63, 43, 15, 9, '#c9a06a'); P.rect(63, 43, 15, 2, '#8a5a2a'); P.disc(70, 48, 3, '#e3b77a'); P.px(69, 47, '#6d4430'); P.px(71, 49, '#6d4430');
    P.rect(112, 47, 22, 5, OUT); P.rect(113, 47, 20, 4, '#f6e7c1'); P.rect(113, 49, 20, 1, KMW_RED);
    P.rect(168, 48, 18, 22, OUT); P.rect(169, 49, 16, 21, '#5f6670'); P.rect(169, 49, 16, 3, '#7d858f');
    const eat = ((t || 0) * 0.6) % 1;
    P.rect(171, 34 + Math.round(eat * 14), 12, Math.max(0, 14 - Math.round(eat * 14)), '#ffffff');
    for (let k = 0; k < 4; k++) P.rect(170 + k * 4, 70, 2, 2 + ((Math.floor((t || 0) * 4) + k) % 3), '#ffffff');
    const ask = phase(t, 5, 2.5);
    live(ctx, 150, FEET, A(HR, { arms: { r: ask ? 'give' : 'down' }, talk: ask && blink(t, 4) }), true, t, 1);
    ibubble(P, 124, 18, 26, 16, 1, false, (x, y) => { ICON.doc(P, x + 3, y + 3); if (ask) ICON.q(P, x + 15, y + 3); else ICON.cross(P, x + 15, y + 5); });
    plant(P, 52, FLOOR);
  }, 'Im Datenschutz-Büro fragt die Kollegin: Brauchen wir diese Daten wirklich? – Nein. Der Aktenvernichter frisst genüsslich, in der Keksdose liegt nur ein notwendiger Keks.');

  /* 3 – Informationssicherheit: Phishing wörtlich genommen – eine Angel mit Mail hängt von der Decke */
  S.register('thema-sicherheit', (ctx, P, t) => {
    room(P, '#e8e0d4', { lamps: [40, 160], floor: '#6d5a4a' });
    // Poster: Warndreieck, Lupe, Schild
    P.rect(134, 8, 48, 30, OUT); P.rect(135, 9, 46, 28, '#fff8e6'); P.rect(135, 9, 46, 4, KMW_RED);
    ICON.warn(P, 139, 16); ICON.lens(P, 154, 17);
    P.poly([[167, 16], [179, 16], [179, 23], [173, 30], [167, 23]], OUT); P.poly([[168, 17], [178, 17], [178, 23], [173, 29], [168, 23]], '#2e6fb5'); P.line(170, 22, 172, 25, '#ffffff'); P.line(172, 25, 176, 19, '#ffffff');
    desk(P, 20, 54, 110);
    monitor(P, 46, 24, 56, 26, '#f7f9fb', (x, y) => {   // „Gewinn“-Mail: Geschenk, Münzen, Warnung
      P.rect(x, y, 56, 4, '#2b3140'); P.rect(x + 2, y + 1, 3, 2, KMW_RED); P.rect(x + 7, y + 1, 3, 2, '#f4d35e');
      ICON.gift(P, x + 4, y + 7); ICON.coins(P, x + 22, y + 8);
      P.rect(x + 4, y + 21, 26, 3, KMW_RED);
      if (blink(t, 2)) ICON.warn(P, x + 38, y + 8);
    });
    const bob = Math.round(Math.sin((t || 0) * 2) * 3), hx = 116;
    P.rect(hx, 0, 1, 22 + bob, '#5a5a5a');
    P.rect(hx - 6, 22 + bob, 13, 9, OUT); P.rect(hx - 5, 23 + bob, 11, 7, '#ffffff'); P.line(hx - 5, 23 + bob, hx, 27 + bob, '#9aa3ad'); P.line(hx + 5, 23 + bob, hx, 27 + bob, '#9aa3ad');
    P.rect(hx - 1, 31 + bob, 1, 3, '#5a5a5a'); P.px(hx, 34 + bob, '#5a5a5a');
    // fremder USB-Stick mit Fragezeichen-Anhänger
    P.rect(98, 50, 10, 4, OUT); P.rect(99, 51, 6, 2, '#9aa3ad'); P.rect(105, 51, 2, 2, '#d9dde0');
    P.line(96, 51, 92, 47, '#9aa3ad'); P.rect(87, 42, 7, 7, '#ffe0a0'); P.text(89, 43, '?', KMW_RED);
    const call = phase(t, 5, 3);
    live(ctx, 30, FEET, A(ME, { arms: { r: 'phone' }, wow: !call, sweat: !call }), false, t, 2);
    ibubble(P, 4, 4, 32, 16, 1, false, (x, y) => { if (call) { ICON.phone(P, x + 4, y + 3); ICON.palm(P, x + 15, y + 2); } else { ICON.phone(P, x + 6, y + 3); ICON.cross(P, x + 17, y + 4); } });
  }, 'Phishing wörtlich: Eine Angel mit Köder-Mail hängt von der Decke, die Mail verspricht Geschenke und Geld, ein fremder USB-Stick liegt bereit – und am Telefon meldet sich angeblich der Chef vom Strand.');

  /* 4 – KI-Arbeitsplatz: Chat mit KAI, Quellen aus dem Regal, Bürokatze */
  S.register('thema-ki', (ctx, P, t) => {
    room(P, '#dfe8ee', { lamps: [70, 160], floor: '#8d6e63' });
    P.rect(150, 14, 40, 42, OUT); P.rect(151, 15, 38, 40, '#c9b28f');
    [18, 32, 46].forEach(y => { P.rect(151, y + 8, 38, 2, '#8d6e4a'); for (let k = 0; k < 6; k++) P.rect(153 + k * 6, y, 5, 8, k % 2 ? '#ffffff' : '#e9eef2'); });
    cat(P, 164, 14, t, '#5b5b5b');
    for (let k = 0; k < 3; k++) if ((Math.floor((t || 0) * 3) + k) % 3 === 0) P.rect(140 - k * 6, 30, 4, 5, '#ffffff');
    desk(P, 30, 54, 110);
    const stage = Math.floor((t || 0) / 2.2) % 3;
    monitor(P, 56, 12, 70, 38, '#f7f9fb', (x, y) => {
      P.rect(x, y, 70, 5, '#2e6fb5'); ICON.robot(P, x + 2, y - 4);
      P.rect(x + 40, y + 8, 28, 8, '#d6eaf8'); ICON.doc(P, x + 42, y + 7); P.text(x + 54, y + 9, '?', '#2e6fb5');           // Frage: Quelle?
      if (stage >= 1) { P.rect(x + 2, y + 18, 40, 8, '#eafaf1'); if (stage === 1) ICON.dots(P, x + 6, y + 21, t); else { ICON.doc(P, x + 4, y + 17); for (let k = 0; k < 3; k++) P.rect(x + 15, y + 19 + k * 2, 22 - k * 5, 1, '#5a8a6a'); } }
      if (stage === 2) { P.rect(x + 40, y + 28, 28, 8, '#d6eaf8'); ICON.thumb(P, x + 50, y + 27); }
    });
    note(P, 130, 44, 12, 10, '#fff6a0', (x, y) => ICON.lens(P, x, y));                 // Erinnerung: Antworten prüfen
    P.rect(108, 47, 9, 7, OUT); P.rect(109, 48, 7, 6, '#ffffff'); ICON.heart(P, 109, 49); steam(P, 112, 46, t);
    live(ctx, 40, FEET, A(ME, { arms: { r: 'give' }, wow: stage === 1, happy: stage === 2 }), false, t, 3);
    if (stage === 1) ibubble(P, 4, 6, 20, 12, 1, true, (x, y) => ICON.dots(P, x + 4, y + 5, t));
    if (stage === 2) ibubble(P, 4, 6, 16, 14, 1, false, (x, y) => ICON.bulb(P, x + 3, y + 2, true));
  }, 'Am Arbeitsplatz fragt jemand den KI-Assistenten nach Quellen – und bekommt sie aus dem Dokumentenregal. Auf dem Regal döst die Bürokatze.');

  /* 5 – Werkstatt: Meister mit Tablet, Azubi unter der Pumpe, Panzerband, Radio */
  S.register('thema-werkstatt', (ctx, P, t) => {
    room(P, '#c9cdd1', { lamps: [60, 150], outlet: false, floor: '#7d8489' });
    dither(P, 0, FLOOR, W, 1, '#f4d35e');
    P.rect(8, 10, 46, 30, OUT); P.rect(9, 11, 44, 28, '#a0724e');
    [[14, 14, 2, 14], [20, 14, 4, 10], [28, 16, 10, 2], [42, 14, 2, 16], [30, 26, 12, 3]].forEach(([x, y, w, h]) => P.rect(x, y, w, h, '#5f6670'));
    P.disc(48, 34, 3, '#9aa3ad'); P.disc(48, 34, 1, '#a0724e');
    P.rect(160, 22, 20, 12, OUT); P.rect(161, 23, 18, 10, KMW_RED); P.disc(166, 28, 3, OUT); P.disc(166, 28, 2, '#5f6670'); P.rect(171, 25, 6, 2, '#ffd166'); P.line(172, 22, 178, 14, '#9aa3ad');
    for (let k = 0; k < 2; k++) { const ph = ((t || 0) * 0.6 + k * 0.5) % 1; const nx = 182 + Math.round(ph * 6), ny = 22 - Math.round(ph * 14), nc = ph < 0.7 ? '#2b3140' : '#7d858f'; P.rect(nx, ny + 3, 2, 2, nc); P.rect(nx + 1, ny - 1, 1, 4, nc); P.px(nx + 2, ny - 1, nc); }
    P.rect(98, 40, 60, 30, OUT); P.rect(99, 41, 58, 28, '#2e6fb5'); P.rect(99, 41, 58, 3, '#4f8fd0');
    for (let k = 0; k < 8; k++) P.rect(104 + k * 6, 47, 2, 18, '#24548a');
    P.rect(158, 50, 34, 8, OUT); P.rect(158, 51, 34, 6, '#9aa3ad');
    P.rect(118, 33, 10, 8, OUT); P.rect(119, 34, 8, 6, '#ecf0f1'); P.rect(121, 36, 3, 3, blink(t, 3) ? '#95e06c' : '#2e8b3a');
    logoPlate(P, 140, 44, 1);
    P.rect(150, 70, 24, 6, OUT); P.rect(151, 71, 18, 4, '#24548a'); P.rect(169, 70, 6, 6, '#3b2a24'); P.rect(169, 76, 6, 1, OUT);
    const kl = blink(t, 3); P.rect(146, 66 - kl, 3, 8, '#9aa3ad'); P.rect(145, 65 - kl, 5, 2, '#9aa3ad');
    if (kl) ICON.burst(P, 182, 64);
    const look = phase(t, 4, 2.4);
    live(ctx, 74, FEET, A(MEISTER, { arms: { r: 'give' } }), false, t, 4);
    P.rect(83, 36, 18, 13, OUT); P.rect(84, 37, 16, 11, '#13202c'); curve(P, 85, 42, 14, 2, '#4cc9f0', t, 10);
    ibubble(P, 58, 8, 30, 16, 1, false, (x, y) => { if (look) { ICON.gear(P, x + 3, y + 3); ICON.warn(P, x + 16, y + 2); } else { ICON.thumb(P, x + 4, y + 3); ICON.check(P, x + 16, y + 4); } });
  }, 'In der Werkstatt zeigt das Tablet: Das Lager der Pumpe wird müde. Der Meister nickt, während der Azubi darunter liegt und schraubt; im Radio läuft Musik.');

  /* Weggabelung: Kai steht an der Abzweigung, links Ziel A, rechts Ziel B.
   * Die Ziele sind kleine, detaillierte Gebäude mit Licht- und Schattenseite, Fenstern, Türen und Leben davor. */
  function mini(P, x, y, c, hair, o) {
    o = o || {};
    P.rect(x - 2, y - 1, 2, 1, '#2b2b33'); P.rect(x + 1, y - 1, 2, 1, '#2b2b33');                     // Schuhe
    P.rect(x - 2, y - 4, 2, 3, o.pants || '#3b4252'); P.rect(x + 1, y - 4, 2, 3, o.pants || '#3b4252');   // Beine
    P.rect(x - 2, y - 8, 5, 4, c); P.rect(x + 2, y - 8, 1, 4, dark(c));                               // Oberkörper
    P.rect(x - 3, y - 8, 1, 3, c); P.rect(x + 3, y - (o.wave ? 11 : 8), 1, 3, c);                       // Arme
    if (o.wave) P.px(x + 3, y - 12, '#f0b38f');
    P.rect(x - 1, y - 11, 3, 3, '#f0b38f'); P.rect(x - 1, y - 12, 3, 1, hair || '#5a3a24'); P.px(x - 1, y - 11, hair || '#5a3a24');
    if (o.helmet) P.rect(x - 2, y - 12, 5, 1, o.helmet);
  }
  function win(P, x, y, w, hh, o) {
    o = o || {};
    P.rect(x - 1, y - 1, w + 2, hh + 2, o.frame || '#5d6670');
    P.rect(x, y, w, hh, o.lit ? '#ffe9a8' : (o.glass || '#9fd3f0'));
    P.px(x, y, o.lit ? '#fff6d8' : '#e6f6ff'); if (w > 2) P.px(x + 1, y, o.lit ? '#fff6d8' : '#e6f6ff');
    if (!o.lit) P.px(x + w - 1, y + hh - 1, '#6fa8c8');
    if (o.cross && w > 3) { P.rect(x + (w >> 1), y, 1, hh, o.frame || '#5d6670'); if (hh > 3) P.rect(x, y + (hh >> 1), w, 1, o.frame || '#5d6670'); }
  }
  function bush(P, x, y, c) { c = c || '#3f8f3a'; P.disc(x, y - 2, 3, dark(c)); P.disc(x - 2, y - 2, 2, c); P.disc(x + 1, y - 3, 2, c); P.px(x - 2, y - 4, lite(c)); P.px(x + 1, y - 5, lite(c)); }
  function tree(P, x, y) { P.rect(x, y - 6, 2, 6, '#6b4a2b'); P.disc(x + 1, y - 10, 5, '#2f7d32'); P.disc(x - 1, y - 11, 3, '#3f9a3f'); P.disc(x + 3, y - 8, 3, '#2a6b2c'); P.px(x - 2, y - 13, '#7cc96f'); P.px(x, y - 14, '#7cc96f'); }
  /** Quader in Frontalansicht mit Licht- und Schattenkante. */
  function block(P, x, y, w, hh, c) { P.rect(x - 1, y - 1, w + 2, hh + 2, dark(dark(c))); P.rect(x, y, w, hh, c); P.rect(x, y, w, 1, lite(c)); P.rect(x, y, 1, hh, lite(c)); P.rect(x + w - 2, y + 1, 2, hh - 1, dark(c)); }
  const ZIELE = {
    start: [
      (P, t) => {   // Lehrwerkstatt der KMW: Halle mit Sheddach, Rolltor, Werkbank und Azubi
        const x0 = 6, y0 = 64, w = 50, h = 18;
        // Sheddach: vier Zähne, steile Seite verglast
        for (let k = 0; k < 4; k++) {
          const sx = x0 + k * 12 + 1;
          P.poly([[sx - 1, y0 - h], [sx + 12, y0 - h], [sx + 12, y0 - h - 8]], '#4a5058');
          P.poly([[sx, y0 - h], [sx + 11, y0 - h], [sx + 11, y0 - h - 7]], '#7b838d');
          P.rect(sx + 11, y0 - h - 7, 1, 7, '#bfe6ff'); P.rect(sx + 10, y0 - h - 5, 1, 5, '#9fd3f0');
          P.line(sx + 1, y0 - h - 1, sx + 10, y0 - h - 6, '#9aa3ad');
        }
        block(P, x0, y0 - h, w, h, '#d4d9de');
        for (let x = x0 + 3; x < x0 + w - 2; x += 3) P.rect(x, y0 - h + 2, 1, h - 3, '#c3c9cf');   // Trapezblech
        P.rect(x0, y0 - h + 1, w, 1, '#e30613');                                                     // rote KMW-Linie
        // Rolltor halb offen, drinnen Funken an der Werkbank
        P.rect(x0 + 18, y0 - 13, 15, 13, '#3d4249'); P.rect(x0 + 19, y0 - 12, 13, 6, '#9aa3ad');
        for (let y = y0 - 12; y < y0 - 6; y += 2) P.rect(x0 + 19, y, 13, 1, '#7d858f');
        P.rect(x0 + 19, y0 - 6, 13, 6, '#2a2e33'); P.rect(x0 + 21, y0 - 3, 9, 1, '#6d4c41');
        if (blink(t, 4)) { P.px(x0 + 25, y0 - 5, '#ffd166'); P.px(x0 + 27, y0 - 6, '#ff9f1c'); P.px(x0 + 24, y0 - 6, '#fff3b0'); }
        P.rect(x0 + 17, y0 - 14, 17, 1, '#f4d35e');                                                  // Warnstreifen
        for (let x = x0 + 17; x < x0 + 34; x += 4) P.rect(x, y0 - 14, 2, 1, '#2b2b2b');
        win(P, x0 + 4, y0 - 11, 9, 5, { cross: true }); win(P, x0 + 38, y0 - 11, 8, 5, { cross: true });
        // Zahnrad-Emblem links, KMW-Schild rechts
        const g = Math.floor((t || 0) * 3) % 2;
        P.disc(x0 + 8, y0 - h + 5, 3, '#f08a24'); P.disc(x0 + 8, y0 - h + 5, 1, '#ffffff');
        for (let a = 0; a < 4; a++) { const ang = a * Math.PI / 2 + g * Math.PI / 4; P.px(x0 + 8 + Math.round(Math.cos(ang) * 4), y0 - h + 5 + Math.round(Math.sin(ang) * 4), '#f08a24'); }
        { const lw = P.textWidth('KMW') + 1; P.rect(x0 + 34, y0 - h + 2, lw + 4, 8, '#9aa3ad'); P.rect(x0 + 35, y0 - h + 3, lw + 2, 6, '#ffffff'); logo(P, x0 + 36, y0 - h + 3); }
        // Palette mit Kisten, Werkzeugkiste, Azubi winkt
        P.rect(x0 + 37, y0 - 1, 9, 1, '#8d6e4a'); P.rect(x0 + 38, y0 - 5, 4, 4, '#c08a4e'); P.rect(x0 + 38, y0 - 5, 4, 1, '#d9a46a'); P.rect(x0 + 42, y0 - 4, 3, 3, '#a8743e');
        P.rect(x0 + 2, y0 - 3, 6, 3, '#c0392b'); P.rect(x0 + 2, y0 - 3, 6, 1, '#e74c3c'); P.rect(x0 + 4, y0 - 4, 2, 1, '#2b2b2b');
        mini(P, x0 + 15, y0 + 1, '#2e6fb5', '#7a4a28', { helmet: '#f4d35e', pants: '#24548a', wave: blink(t, 1.5) });
        bush(P, x0 + 52, y0 + 1);
      },
      (P, t) => {   // Hochschule: Säulenportal mit Giebel, Treppe, Fahne, Studierende
        const x0 = 142, y0 = 64;
        tree(P, x0 - 2, y0); tree(P, x0 + 52, y0);
        block(P, x0 + 2, y0 - 20, 48, 20, '#efe3cc');
        P.rect(x0 + 1, y0 - 21, 50, 2, '#d8c9ac'); P.rect(x0 + 1, y0 - 21, 50, 1, '#f7efdf');               // Gesims
        for (let k = 0; k < 2; k++) { win(P, x0 + 5, y0 - 17 + k * 8, 4, 5, { cross: true, frame: '#8a7a60' }); win(P, x0 + 43, y0 - 17 + k * 8, 4, 5, { cross: true, frame: '#8a7a60' }); }
        // Portikus: Giebel, Gebälk, Säulen
        P.poly([[x0 + 11, y0 - 21], [x0 + 26, y0 - 30], [x0 + 41, y0 - 21]], '#8a7a60');
        P.poly([[x0 + 13, y0 - 22], [x0 + 26, y0 - 29], [x0 + 39, y0 - 22]], '#f7efdf');
        P.disc(x0 + 26, y0 - 25, 2, '#c9a64a'); P.px(x0 + 26, y0 - 25, '#fff3b0');                         // Emblem
        P.rect(x0 + 11, y0 - 22, 31, 2, '#d8c9ac');
        for (let k = 0; k < 5; k++) { const cx = x0 + 13 + k * 6; P.rect(cx, y0 - 20, 3, 15, '#f7efdf'); P.rect(cx + 2, y0 - 20, 1, 15, '#d8c9ac'); P.rect(cx - 1, y0 - 20, 5, 1, '#d8c9ac'); P.rect(cx - 1, y0 - 6, 5, 1, '#d8c9ac'); }
        P.rect(x0 + 15, y0 - 19, 23, 13, 'rgba(90,70,50,.18)');                                              // Schatten hinter den Säulen
        P.rect(x0 + 24, y0 - 15, 5, 9, '#7a4a2b'); P.rect(x0 + 24, y0 - 15, 5, 1, '#5a3a24'); P.px(x0 + 27, y0 - 10, '#ffd166');
        for (let k = 0; k < 3; k++) P.rect(x0 + 10 - k * 2, y0 - 5 + k * 2, 33 + k * 4, 2, k % 2 ? '#d8cdb8' : '#e8decb');   // Treppe
        // Fahne auf dem Dach
        P.rect(x0 + 26, y0 - 40, 1, 11, '#5f6670');
        const fw = blink(t, 2); P.rect(x0 + 27, y0 - 40, 7, 4, '#2e6fb5'); P.rect(x0 + 27 + 6, y0 - 40 + fw, 1, 4 - fw, '#24548a'); P.rect(x0 + 27, y0 - 40, 7, 1, '#4d8ad1');
        // Studierende mit Buch
        mini(P, x0 + 8, y0 + 2, '#8e44ad', '#c9a36a'); P.rect(x0 + 10, y0 - 6, 2, 3, '#e74c3c');
        mini(P, x0 + 46, y0 + 2, '#16a085', '#2b1d14', { wave: blink(t, 1.2) });
      }],
    karriere: [
      (P, t) => {   // Fachlaufbahn: Kompetenzzentrum mit Glasfassade und KI-Chip auf dem Dach
        const x0 = 8, y0 = 64;
        block(P, x0, y0 - 24, 44, 24, '#5d6d7e');
        for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) win(P, x0 + 3 + c * 8, y0 - 21 + r * 7, 6, 5, { frame: '#3d4a57', glass: '#8cc7e8', lit: (r * 5 + c) % 4 === 1 });
        P.line(x0 + 6, y0 - 21, x0 + 14, y0 - 6, 'rgba(255,255,255,.35)');                                  // Spiegelung
        P.rect(x0 + 17, y0 - 7, 9, 7, '#2b3640'); P.rect(x0 + 18, y0 - 6, 3, 6, '#8cc7e8'); P.rect(x0 + 22, y0 - 6, 3, 6, '#8cc7e8');   // Glastür
        P.rect(x0 - 1, y0 - 25, 46, 2, '#3d4a57');
        // KI-Chip als Dachschild
        P.rect(x0 + 21, y0 - 29, 2, 4, '#3d4a57');
        K.kiChip(P, x0 + 22, y0 - 37, t);
        // Fachexpertin mit Laptop, Bank, Fahrradständer
        mini(P, x0 + 36, y0 + 2, '#c0392b', '#3a2418'); P.rect(x0 + 37, y0 - 6, 4, 3, '#9aa3ad'); P.rect(x0 + 38, y0 - 6, 2, 2, '#4cc9f0');
        P.rect(x0 + 2, y0 - 3, 10, 1, '#8d6e4a'); P.rect(x0 + 3, y0 - 2, 1, 2, '#5d4037'); P.rect(x0 + 10, y0 - 2, 1, 2, '#5d4037');
        bush(P, x0 + 48, y0 + 1, '#4a9a44');
      },
      (P, t) => {   // Teamleitung: Bürogebäude mit Besprechungsraum, davor das Team beim Abklatschen
        const x0 = 146, y0 = 64;
        tree(P, x0 + 48, y0);
        block(P, x0, y0 - 22, 42, 22, '#e8d9c0');
        P.rect(x0 - 2, y0 - 24, 46, 3, '#b0523a'); P.rect(x0 - 2, y0 - 24, 46, 1, '#d0705a');            // Dachkante
        // großes Fenster: Besprechungsraum mit Tisch, Flipchart und Köpfen
        P.rect(x0 + 4, y0 - 19, 34, 10, '#5d4b3a'); P.rect(x0 + 5, y0 - 18, 32, 8, '#ffe9a8');
        P.rect(x0 + 9, y0 - 13, 22, 2, '#8d6e4a');
        [[12, '#2e6fb5'], [18, '#c0392b'], [24, '#27ae60'], [30, '#8e44ad']].forEach(([dx, c], i) => { P.rect(x0 + dx, y0 - 16 + (i === 1 && blink(t, 2) ? -1 : 0), 3, 3, '#f0b38f'); P.rect(x0 + dx - 1, y0 - 13, 5, 2, c); });
        P.rect(x0 + 34, y0 - 18, 3, 5, '#ffffff'); P.px(x0 + 35, y0 - 16, KMW_RED);
        win(P, x0 + 4, y0 - 7, 6, 5, { cross: true, frame: '#8a7a60' }); win(P, x0 + 32, y0 - 7, 6, 5, { cross: true, frame: '#8a7a60' });
        P.rect(x0 + 17, y0 - 8, 8, 8, '#7a4a2b'); P.rect(x0 + 17, y0 - 8, 8, 1, '#5a3a24'); P.px(x0 + 23, y0 - 4, '#ffd166');
        // Team: Leitung in der Mitte auf der Stufe, Abklatschen
        P.rect(x0 + 16, y0 + 1, 10, 2, '#c9b28f'); P.rect(x0 + 16, y0 + 1, 10, 1, '#ddc8a6');
        const j = blink(t, 2);
        mini(P, x0 + 10, y0 + 2, '#2e6fb5', '#7a4a28', { wave: j });
        mini(P, x0 + 21, y0 + 1 - j, '#34495e', '#8a8f96', { wave: true });
        mini(P, x0 + 32, y0 + 2, '#27ae60', '#2b2b2b', { wave: !j });
        if (j) { P.px(x0 + 17, y0 - 13, '#fff3b0'); P.px(x0 + 16, y0 - 14, '#fff3b0'); P.px(x0 + 18, y0 - 14, '#fff3b0'); }
      }],
    projekt: [
      (P, t) => {   // Infrastruktur: Kraftwerksblock mit Schornstein, Trafo, Strommast und Batteriespeicher
        const x0 = 4, y0 = 64;
        // Schornstein rot-weiß mit Rauch
        P.rect(x0 + 21, y0 - 40, 6, 22, '#d9dde1'); P.rect(x0 + 25, y0 - 40, 2, 22, '#b9bfc5');
        for (let y = y0 - 40; y < y0 - 18; y += 6) P.rect(x0 + 21, y, 6, 3, '#d64535');
        P.rect(x0 + 20, y0 - 41, 8, 1, '#5f6670');
        for (let k = 0; k < 3; k++) { const ph = ((t || 0) * 0.45 + k / 3) % 1; P.disc(x0 + 24 + Math.round(ph * 7), y0 - 44 - Math.round(ph * 12), 2 + Math.round(ph * 2), 'rgba(255,255,255,' + (0.85 - ph * 0.65).toFixed(2) + ')'); }
        // Kesselhaus und Maschinenhalle
        block(P, x0 + 2, y0 - 20, 20, 20, '#9aa6b2'); block(P, x0 + 22, y0 - 14, 18, 14, '#b4bec8');
        for (let c = 0; c < 3; c++) win(P, x0 + 5 + c * 5, y0 - 17, 3, 7, { frame: '#5d6670', glass: '#7fb8d8' });
        win(P, x0 + 25, y0 - 11, 12, 3, { frame: '#5d6670' });
        P.rect(x0 + 6, y0 - 7, 7, 7, '#5d6670'); P.rect(x0 + 7, y0 - 6, 5, 6, '#7d858f');
        P.rect(x0 + 24, y0 - 6, 13, 1, KMW_RED);
        // Rohrbrücke
        P.rect(x0 + 2, y0 - 22, 38, 1, '#7d858f'); P.rect(x0 + 2, y0 - 23, 38, 1, '#c3cbd3');
        // Strommast mit Leitung
        const px = x0 + 50;
        P.line(px - 4, y0, px, y0 - 30, '#5f6670'); P.line(px + 4, y0, px, y0 - 30, '#5f6670');
        P.rect(px - 7, y0 - 24, 15, 1, '#5f6670'); P.rect(px - 5, y0 - 17, 11, 1, '#5f6670');
        P.line(px - 3, y0 - 6, px + 3, y0 - 13, '#5f6670'); P.line(px + 3, y0 - 6, px - 3, y0 - 13, '#5f6670');
        [-7, 7].forEach(dx => P.px(px + dx, y0 - 23, '#c3cbd3'));
        for (let x = px - 7; x > x0 + 40; x--) P.px(x, y0 - 22 + Math.round(Math.pow((x - (px - 7)) / 6, 2) * 0.4), '#3d4249');
        // Batteriespeicher-Container mit Ladeanzeige
        const lvl = Math.floor((t || 0) * 2) % 4;
        { const bx = x0 + 58, by = y0 - 8;
          block(P, bx, by, 14, 8, '#ecf0f1');
          for (let i = 0; i < 4; i++) P.rect(bx + 2 + i * 3, by + 2, 2, 4, i <= lvl ? '#27ae60' : '#c9d2d8');
          P.rect(bx, by, 14, 1, KMW_RED);
        }
      },
      (P, t) => {   // Digital & Wärme: Rechenzentrum mit Rückkühlern auf dem Dach und Großwärmepumpe mit Rohren
        const x0 = 138, y0 = 64;
        block(P, x0, y0 - 22, 32, 22, '#3f4652');
        for (let x = x0 + 2; x < x0 + 30; x += 2) P.rect(x, y0 - 19, 1, 6, '#353b45');                      // Lüftungsgitter
        P.rect(x0 + 2, y0 - 12, 28, 6, '#1f242b');
        for (let c = 0; c < 9; c++) P.px(x0 + 4 + c * 3, y0 - 10, (c + Math.floor((t || 0) * 4)) % 3 ? '#4cc9f0' : '#95e06c');
        for (let c = 0; c < 9; c++) P.px(x0 + 4 + c * 3, y0 - 8, (c * 2 + Math.floor((t || 0) * 5)) % 4 ? '#4cc9f0' : '#ffd166');
        P.rect(x0 + 13, y0 - 5, 6, 5, '#2b3036'); P.px(x0 + 17, y0 - 3, '#95e06c');
        // Rückkühler mit drehenden Lüftern
        for (let k = 0; k < 3; k++) {
          const fx = x0 + 5 + k * 10;
          P.rect(fx - 4, y0 - 27, 9, 5, '#9aa3ad'); P.rect(fx - 4, y0 - 27, 9, 1, '#c3cbd3');
          P.disc(fx, y0 - 25, 2, '#5d6670'); const a = (t || 0) * 8 + k;
          P.line(fx - Math.round(Math.cos(a) * 2), y0 - 25 - Math.round(Math.sin(a) * 2), fx + Math.round(Math.cos(a) * 2), y0 - 25 + Math.round(Math.sin(a) * 2), '#c3cbd3');
        }
        // Wärmepumpe: Gehäuse mit großem Ventilator, Rohre rot (warm) und blau (kalt) ins Erdreich
        const hx = x0 + 37;
        block(P, hx, y0 - 16, 20, 16, '#ecf0f1');
        P.disc(hx + 10, y0 - 9, 5, '#5d6670'); P.disc(hx + 10, y0 - 9, 4, '#9aa3ad');
        const a = (t || 0) * 6;
        for (let k = 0; k < 3; k++) { const b = a + k * 2.09; P.line(hx + 10, y0 - 9, hx + 10 + Math.round(Math.cos(b) * 4), y0 - 9 + Math.round(Math.sin(b) * 4), '#5d6670'); }
        P.disc(hx + 10, y0 - 9, 1, '#2b3036');
        P.rect(hx + 2, y0 - 15, 6, 2, KMW_RED); P.rect(hx + 13, y0 - 15, 5, 1, '#95e06c');
        P.rect(hx - 4, y0 - 6, 4, 2, '#d64535'); P.rect(hx - 4, y0 - 3, 4, 2, '#2e6fb5'); P.rect(hx - 5, y0 - 6, 2, 6, '#d64535'); P.rect(hx - 3, y0 - 3, 1, 3, '#2e6fb5');
        // Wärmewellen
        for (let k = 0; k < 3; k++) { const ph = ((t || 0) * 0.7 + k / 3) % 1, yy = y0 - 18 - Math.round(ph * 12), c = ph < 0.6 ? '#ff8a5c' : '#ffc4a8'; P.px(hx + 5 + k * 5 + Math.round(Math.sin(ph * 9) * 1.5), yy, c); P.px(hx + 5 + k * 5 + Math.round(Math.sin(ph * 9 + 1) * 1.5), yy - 1, c); }
      }]
  };
  S.register('weggabelung', (ctx, P, t, data) => {
    const motiv = (data && data.motiv) || 'start';
    K.outdoor(P, null, null, { t });
    K.cloud(P, 70, 12, 22); K.cloud(P, 118 + Math.round(((t || 0) * 2) % 20), 20, 16);
    // Weg: von unten, teilt sich nach links und rechts
    const sand = '#d9c49a', rand = '#b8a175';
    P.poly([[86, 84], [114, 84], [106, 72], [94, 72]], rand); P.poly([[88, 84], [112, 84], [105, 72], [95, 72]], sand);
    P.poly([[95, 73], [60, 64], [40, 66], [40, 69], [94, 77]], rand); P.poly([[95, 74], [60, 65], [41, 67], [41, 68], [94, 76]], sand);
    P.poly([[105, 73], [140, 64], [160, 66], [160, 69], [106, 77]], rand); P.poly([[105, 74], [140, 65], [159, 67], [159, 68], [106, 76]], sand);
    ZIELE[motiv][0](P, t); ZIELE[motiv][1](P, t);
    // Wegweiser mit A (links) und B (rechts)
    P.rect(121, 34, 3, 40, OUT); P.rect(122, 34, 1, 40, '#8d5a3b');
    P.poly([[106, 41], [111, 36], [121, 36], [121, 46], [111, 46]], OUT); P.rect(111, 37, 10, 8, '#ffd166'); P.poly([[107, 41], [111, 37], [111, 45]], '#ffd166'); P.rect(111, 37, 10, 1, '#fff3b0'); P.text(114, 39, 'A', OUT);
    P.poly([[124, 49], [134, 49], [139, 54], [134, 59], [124, 59]], OUT); P.rect(124, 50, 10, 8, '#ffd166'); P.poly([[134, 50], [138, 54], [134, 58]], '#ffd166'); P.rect(124, 50, 10, 1, '#fff3b0'); P.text(127, 52, 'B', OUT);
    // Kai schaut abwechselnd nach links und rechts
    const look = Math.floor((t || 0) * 0.7) % 2 === 1;
    K.shadow(P, 90, 9);
    live(ctx, 90, FEET, A(motiv === 'start' ? AZUBI : ME, { arms: { r: 'phone' }, nophone: true }), look, t, 2);
    ibubble(P, 58, 10, 16, 15, 1, true, (x, y) => ICON.q(P, x + 5, y + 2));
  }, 'Kai steht an einer Weggabelung mit Wegweiser A und B und überlegt, welcher Weg der richtige ist.');

  /* 6 – Besprechung: Roadmap mit Symbolen, Buzzword-Bingo, ein Schläfer */
  S.register('thema-besprechung', (ctx, P, t) => {
    room(P, '#ece6dc', { lamps: [50, 150], floor: '#8d6e63' });
    P.rect(20, 6, 120, 38, OUT); P.rect(21, 7, 118, 36, '#ffffff'); P.rect(21, 43, 118, 2, '#9aa3ad');
    // Roadmap: Pilot (Kolben) → Test (Lupe) → Betrieb (Zahnrad), Risiko als Warndreieck
    [[26, 12, '#95e06c', 'flask'], [62, 12, '#f4d35e', 'lens'], [98, 12, '#4cc9f0', 'gear']].forEach(([x, y, c, ic], i) => {
      P.rect(x, y, 32, 18, c); ICON[ic](P, x + 10, y + 3, '#2b3140');
      if (i < 2) { P.line(x + 32, y + 9, x + 36, y + 9, '#2b3140'); P.px(x + 35, y + 8, '#2b3140'); P.px(x + 35, y + 10, '#2b3140'); }
    });
    ICON.warn(P, 120, 31); P.rect(26, 36, 90, 1, '#c9ced6');
    for (let k = 0; k < 14; k++) P.px(26 + k * 6, 40, k === 0 ? KMW_RED : '#c9ced6');                         // Folie 1 von vielen …
    logo(P, 160, 10);
    table(P, 70, 58, 90);
    // Bingo-Karte als Raster mit Kreuzen
    P.rect(126, 50, 16, 9, OUT); P.rect(127, 51, 14, 7, '#ffffff'); for (let k = 0; k < 6; k++) { const bx = 128 + (k % 3) * 4, by = 52 + Math.floor(k / 3) * 3; P.px(bx, by, k % 2 ? KMW_RED : '#c9ced6'); P.px(bx + 1, by + 1, k % 2 ? KMW_RED : '#c9ced6'); }
    P.rect(154, 48, 8, 10, OUT); P.rect(155, 49, 6, 9, '#3d4450'); P.rect(161, 51, 2, 4, OUT); P.px(158, 46, '#c9ced6');
    mug(P, 84, 53);
    const talk = blink(t, 3);
    live(ctx, 30, FEET, A(CHEF, { arms: { r: 'point' }, talk }), false, t, 5);
    live(ctx, 186, FEET, A(HR, { arms: { r: phase(t, 3, 0.5) ? 'up' : 'down' } }), true, t, 6);
    live(ctx, 108, FEET + 10, A(ME, { body: '#27ae60', sleep: true, happy: false }), false, t, 7);
    zzz(P, 116, 42, t);
    ibubble(P, 46, 50, 18, 14, -1, false, (x, y) => phase(t, 6, 3) ? ICON.bulb(P, x + 5, y + 2, true) : ICON.graph(P, x + 3, y + 2, '#27ae60'));
  }, 'In der Besprechung zeigt die Leitung die KI-Roadmap von Pilot über Test bis Betrieb – Folie 1 von vielen. Einer schläft, eine meldet sich, auf dem Tisch liegt eine Bingo-Karte.');

  /* 7 – Der letzte Arbeitstag: Umzugskarton, Abschiedskuchen, Übergabe an den Nachfolger */
  S.register('thema-abschied', (ctx, P, t) => {
    room(P, '#e6ded2', { lamps: [60, 150], floor: '#8d6e63' });
    for (let x = 8; x < 192; x += 8) { P.line(x, 6 + (x % 16 ? 2 : 0), x + 8, 6 + ((x + 8) % 16 ? 2 : 0), '#9aa3ad'); P.poly([[x + 2, 7], [x + 6, 7], [x + 4, 11]], [KMW_RED, '#ffd166', '#4cc9f0', '#95e06c'][(x / 8) % 4]); }
    // Abschiedskarte mit Herz und Unterschriften
    P.rect(80, 14, 30, 18, OUT); P.rect(81, 15, 28, 16, '#ffffff'); ICON.heart(P, 91, 17);
    [[84, 26, '#2e6fb5'], [92, 28, KMW_RED], [100, 25, '#27ae60']].forEach(([x, y, c]) => { P.line(x, y, x + 3, y - 1, c); P.line(x + 3, y - 1, x + 6, y, c); });
    logo(P, 160, 16);
    P.rect(14, 16, 22, 22, OUT); P.rect(15, 17, 20, 20, '#ffffff'); P.rect(15, 17, 20, 5, KMW_RED);
    for (let k = 0; k < 12; k++) P.rect(17 + (k % 4) * 4, 24 + Math.floor(k / 4) * 4, 2, 2, '#c9ced6');
    P.rect(28, 31, 5, 5, KMW_RED); P.rect(29, 32, 3, 3, '#ffffff');
    desk(P, 58, 54, 82);
    P.rect(64, 46, 18, 8, OUT); P.rect(65, 47, 16, 7, '#f4d9b0'); P.rect(65, 47, 16, 2, '#ffffff'); P.rect(68, 49, 2, 1, KMW_RED); P.rect(75, 49, 2, 1, KMW_RED);
    P.rect(73, 41, 1, 5, '#ffffff'); if (blink(t, 4)) P.px(73, 40, '#ffb703'); else { P.px(73, 40, '#ff6b2c'); P.px(73, 39, '#ffd166'); }
    P.rect(150, 52, 30, 18, OUT); P.rect(151, 53, 28, 17, '#c9a06a'); P.rect(151, 53, 28, 3, '#b08550'); P.rect(164, 53, 3, 17, '#d9c39a');   // Karton mit Klebeband
    P.rect(156, 44, 6, 9, '#4f8f36'); P.px(155, 46, '#4f8f36'); P.px(162, 47, '#4f8f36'); P.rect(155, 52, 8, 2, '#b5543c');
    P.rect(168, 46, 9, 7, OUT); P.rect(169, 47, 7, 5, '#a9d8f0'); P.rect(169, 50, 7, 2, '#6fbf4f');
    live(ctx, 104, FEET, A(MEISTER, { helmet: null, top: 'shirt', body: '#c0703a', arms: { r: 'give' }, happy: true }), false, t, 8);
    P.rect(114, 40, 12, 9, OUT); P.rect(115, 41, 10, 7, '#2e6fb5'); P.rect(115, 43, 10, 2, '#ffffff');
    live(ctx, 136, FEET, A(AZUBI, { helmet: null, arms: { r: 'give' }, wow: phase(t, 4, 1.5) }), true, t, 9);
    ibubble(P, 4, 42, 30, 16, 1, false, (x, y) => { if (phase(t, 6, 3)) { ICON.robot(P, x + 3, y + 3); ICON.coffee(P, x + 17, y + 4); } else { ICON.doc(P, x + 4, y + 3); ICON.check(P, x + 15, y + 4); } });
  }, 'Am letzten Arbeitstag übergibt der Ruheständler den Ordner mit seinen Prompts an seinen jungen Nachfolger; auf dem Tisch steht ein Abschiedskuchen, der Umzugskarton ist schon gepackt.');

  /* 8 – Sicherheitsprüfung: Prüferin mit Lupe und Checkliste, Kollege schwitzt */
  S.register('pruefung', (ctx, P, t) => {
    room(P, '#dde3e8', { lamps: [50, 150], floor: '#6d5a4a' });
    // Schild-Poster und Aktenschrank
    P.rect(150, 8, 34, 30, OUT); P.rect(151, 9, 32, 28, '#ffffff');
    P.poly([[160, 13], [174, 13], [174, 22], [167, 31], [160, 22]], OUT); P.poly([[161, 14], [173, 14], [173, 22], [167, 30], [161, 22]], '#2e6fb5'); ICON.lens(P, 162, 16);
    P.rect(8, 22, 26, 48, OUT); P.rect(9, 23, 24, 47, '#9aa3ad'); for (let k = 0; k < 3; k++) { P.rect(10, 25 + k * 15, 22, 13, '#b8c0c8'); P.rect(18, 30 + k * 15, 6, 2, '#5f6670'); }
    desk(P, 50, 54, 92);
    // Laptop mit Prüfliste: Haken und rote Kreuze erscheinen nacheinander
    monitor(P, 72, 30, 40, 20, '#f7f9fb', (x, y) => {
      const n = Math.floor((t || 0) * 1.2) % 6;
      for (let k = 0; k < 4; k++) { P.rect(x + 12, y + 3 + k * 4, 24, 2, '#c9ced6'); if (k < n) { if (k === 1 || k === 3) { P.line(x + 3, y + 2 + k * 4, x + 6, y + 5 + k * 4, KMW_RED); P.line(x + 6, y + 2 + k * 4, x + 3, y + 5 + k * 4, KMW_RED); } else { P.line(x + 3, y + 4 + k * 4, x + 4, y + 5 + k * 4, '#27ae60'); P.line(x + 4, y + 5 + k * 4, x + 7, y + 2 + k * 4, '#27ae60'); } } }
    });
    // Klemmbrett auf dem Tisch
    P.rect(118, 46, 12, 8, OUT); P.rect(119, 47, 10, 7, '#c9a06a'); P.rect(121, 46, 6, 2, '#9aa3ad'); P.rect(120, 49, 8, 4, '#ffffff');
    // Prüferin mit Lupe (wandert über den Bildschirm), Kollege schwitzt
    const lx = 120 + Math.round(Math.sin((t || 0) * 1.4) * 3);
    live(ctx, 150, FEET, A(HR, { glasses: true, arms: { r: 'give' }, body: '#3d4a5c' }), true, t, 2);
    P.line(lx + 4, 41, lx + 11, 45, OUT); P.line(lx + 4, 42, lx + 11, 46, OUT); P.disc(lx, 38, 5, OUT); P.disc(lx, 38, 4, 'rgba(191,230,255,.6)'); P.px(lx - 2, 36, '#ffffff');
    live(ctx, 40, FEET, A(ME, { wow: true, sweat: true, arms: { r: 'phone' }, nophone: true }), false, t, 3);
  }, 'Sicherheitsprüfung: Eine Prüferin geht mit der Lupe die Checkliste auf dem Laptop durch, rote Kreuze und grüne Haken erscheinen; der Kollege daneben schwitzt.');

  /** Ordnet eine Frage- oder Szenariokarte einem Motiv zu (erster passender Tag gewinnt). */
  const MAP = [
    ['thema-datenschutz', ['datenschutz', 'personal', 'recht']],
    ['thema-sicherheit', ['sicherheit', 'shadow-ai', 'beschaffung', 'regeln']],
    ['thema-leitwarte', ['energie', 'ml', 'predictive-maintenance', 'anwendung']],
    ['thema-werkstatt', ['qualitaet', 'human-in-the-loop', 'prozess']],
    ['thema-besprechung', ['strategie', 'governance', 'innovation', 'organisation', 'fuehrung']],
    ['thema-ki', ['llm', 'rag', 'grundlagen', 'wissen', 'dokumente', 'lernen', 'tools', 'entwicklung', 'architektur']]
  ];
  S.topicOf = card => {
    if (card && card.szene && S.has(card.szene)) return card.szene;
    const tags = (card && card.tags) || [];
    for (const [key, list] of MAP) if (tags.some(g => list.includes(g))) return key;
    return card && card.thema === 'strategie' ? 'thema-besprechung' : 'thema-ki';
  };
})(globalThis);
