/* Kai unterwegs – Themen-Vignetten für Fragen und Szenarien (Pixelart, 200×84).
 * Jede Karte bekommt über ihre Tags eines von sechs Motiven: Leitwarte, Datenschutz, Informationssicherheit,
 * KI-Arbeitsplatz, Werkstatt und Besprechung. */
(function (root) {
  'use strict';
  const FA = root.FA;
  const S = FA.ui.scenes, K = S.kit;
  const { fig, room, sign, plant, lite, dark, logo, logoPlate, dither, mug, table, MW_GREY,
    W, FLOOR, FEET, OUT, KMW_RED, MEISTER, HR, CHEF, ME, A } = K;
  const blink = (t, f) => Math.floor((t || 0) * (f || 2)) % 2;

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

  /* 1 – Leitwarte: Netzschema, Lastkurve, Anomalie blinkt */
  S.register('thema-leitwarte', (ctx, P, t) => {
    room(P, '#2f3b4c', { lamps: [40, 160], outlet: false, floor: '#3a4352' });
    // Videowand
    screen(P, 10, 6, 180, 34, '#0f1b26', (x, y) => {
      for (let k = 0; k < 6; k++) { const nx = x + 12 + k * 28, ny = y + 10 + (k % 2) * 10; if (k < 5) P.line(nx, ny, nx + 28, y + 10 + ((k + 1) % 2) * 10, '#3c8dbc'); P.rect(nx - 2, ny - 2, 5, 5, k === 3 && blink(t, 3) ? '#ff5a4e' : '#95e06c'); }
      P.text(x + 4, y + 26, 'NETZ AUE', '#7fb3d5');
      curve(P, x + 92, y + 28, 84, 3, '#f4d35e', t, 60);
      logo(P, x + 160, y + 2);
    });
    // Pult mit drei Monitoren
    desk(P, 30, 56, 140);
    monitor(P, 44, 42, 24, 12, '#13202c', (x, y) => curve(P, x + 1, y + 6, 22, 3, '#4cc9f0', t));
    monitor(P, 88, 42, 24, 12, '#13202c', (x, y) => { P.text(x + 2, y + 3, blink(t, 2) ? '!' : '', '#ff5a4e'); curve(P, x + 6, y + 7, 16, 2, '#95e06c', t, 8); });
    monitor(P, 132, 42, 24, 12, '#13202c', (x, y) => { for (let k = 0; k < 5; k++) P.rect(x + 2 + k * 4, y + 10 - (k * 3 % 7), 2, 2 + (k * 3 % 7), '#b392f0'); });
    mug(P, 120, 51);
    fig(ctx, 100, FEET + 8, A(ME, { body: '#2e6fb5', arms: { r: 'point' } }), true);
  }, 'In der Leitwarte zeigt die Videowand das Netz auf der Aue; eine Lastkurve schlägt aus, und die KI meldet eine Anomalie.');

  /* 2 – Datenschutz: Personalakte, Schloss, Aktenvernichter */
  S.register('thema-datenschutz', (ctx, P, t) => {
    room(P, '#dfe6e9', { lamps: [60, 150], floor: '#8d6e63' });
    sign(P, 160, 8, 'DSGVO');
    // Regal mit Ordnern
    P.rect(8, 10, 40, 46, OUT); P.rect(9, 11, 38, 44, '#a0724e');
    [14, 28, 42].forEach(y => { P.rect(9, y + 12, 38, 2, '#7a5232'); for (let k = 0; k < 7; k++) P.rect(11 + k * 5, y, 4, 12, ['#2e6fb5', KMW_RED, '#f4d35e', '#27ae60', MW_GREY][k % 5]); });
    desk(P, 62, 52, 90);
    monitor(P, 72, 34, 30, 15, '#eef4f8', (x, y) => {   // Schloss auf dem Bildschirm
      P.rect(x + 11, y + 6, 8, 7, '#f4b400'); P.rect(x + 12, y + 2, 1, 4, '#9aa3ad'); P.rect(x + 17, y + 2, 1, 4, '#9aa3ad'); P.rect(x + 12, y + 2, 6, 1, '#9aa3ad'); P.px(x + 15, y + 9, OUT);
    });
    // Personalakte mit rotem Vertraulich-Band
    P.rect(112, 47, 22, 5, OUT); P.rect(113, 47, 20, 4, '#f6e7c1'); P.rect(113, 49, 20, 1, KMW_RED);
    // Aktenvernichter mit Papierstreifen
    P.rect(168, 48, 18, 22, OUT); P.rect(169, 49, 16, 21, '#5f6670'); P.rect(169, 49, 16, 3, '#7d858f');
    for (let k = 0; k < 4; k++) P.rect(171 + k * 4, 40 + ((Math.floor((t || 0) * 4) + k) % 3), 2, 9, '#ffffff');
    fig(ctx, 150, FEET, A(HR, { arms: { r: 'give' } }), true);
    plant(P, 52, FLOOR);
  }, 'Im Büro liegt eine Personalakte mit rotem Vertraulich-Band, auf dem Bildschirm ein Schloss, daneben arbeitet der Aktenvernichter.');

  /* 3 – Informationssicherheit: Phishing-Mail, Schutzschild, fremder USB-Stick */
  S.register('thema-sicherheit', (ctx, P, t) => {
    room(P, '#e8e0d4', { lamps: [40, 160], floor: '#6d5a4a' });
    // Poster
    P.rect(130, 8, 54, 30, OUT); P.rect(131, 9, 52, 28, '#fff8e6'); P.rect(131, 9, 52, 7, KMW_RED);
    P.text(134, 10, 'ACHTUNG', '#ffffff'); P.text(134, 20, 'ERST', MW_GREY); P.text(134, 28, 'PRÜFEN', MW_GREY);
    P.poly([[165, 19], [179, 19], [179, 27], [172, 34], [165, 27]], OUT); P.poly([[166, 20], [178, 20], [178, 27], [172, 33], [166, 27]], '#2e6fb5');   // Schutzschild mit Haken
    P.line(168, 26, 171, 29, '#ffffff'); P.line(171, 29, 176, 23, '#ffffff');
    desk(P, 20, 54, 110);
    monitor(P, 46, 22, 56, 28, '#f7f9fb', (x, y) => {   // Mail mit Warnhinweis
      P.rect(x, y, 56, 5, '#2b3140'); P.text(x + 2, y, 'MAIL', '#ffffff');
      P.text(x + 3, y + 8, 'SIE HABEN', '#2b3140'); P.text(x + 3, y + 15, 'GEWONNEN', '#c0392b');
      P.rect(x + 3, y + 22, 20, 4, '#2e6fb5');
      if (blink(t, 2)) { P.rect(x + 40, y + 10, 12, 12, '#f4b400'); P.rect(x + 45, y + 12, 2, 5, OUT); P.rect(x + 45, y + 19, 2, 2, OUT); }
    });
    // fremder USB-Stick mit rotem Kreuz
    P.rect(108, 50, 10, 4, OUT); P.rect(109, 51, 6, 2, '#9aa3ad'); P.rect(115, 51, 2, 2, '#d9dde0');
    P.line(106, 45, 118, 49, '#e30613'); P.line(106, 49, 118, 45, '#e30613');
    fig(ctx, 30, FEET, A(ME, { arms: { r: 'phone' } }));
  }, 'Am Arbeitsplatz wartet eine verdächtige Gewinn-Mail, ein fremder USB-Stick liegt daneben; das Poster mahnt: erst prüfen.');

  /* 4 – KI-Arbeitsplatz: Chat mit dem Assistenten, Dokumentenregal als Wissensquelle */
  S.register('thema-ki', (ctx, P, t) => {
    room(P, '#dfe8ee', { lamps: [70, 160], floor: '#8d6e63' });
    // Regal mit Dokumenten, Pfeil zum Bildschirm (RAG)
    P.rect(150, 12, 40, 44, OUT); P.rect(151, 13, 38, 42, '#c9b28f');
    [16, 30, 44].forEach(y => { P.rect(151, y + 10, 38, 2, '#8d6e4a'); for (let k = 0; k < 6; k++) P.rect(153 + k * 6, y, 5, 10, k % 2 ? '#ffffff' : '#e9eef2'); });
    for (let k = 0; k < 3; k++) if ((Math.floor((t || 0) * 3) + k) % 3 === 0) P.rect(136 - k * 6, 30, 4, 5, '#ffffff');
    desk(P, 30, 54, 110);
    monitor(P, 56, 14, 70, 36, '#f7f9fb', (x, y) => {
      P.rect(x, y, 70, 5, '#2e6fb5'); P.text(x + 2, y, 'KAI CHAT', '#ffffff');
      P.rect(x + 30, y + 8, 36, 6, '#d6eaf8'); P.rect(x + 32, y + 10, 30, 1, '#5a7a90');
      P.rect(x + 4, y + 16, 44, 8, '#eafaf1'); P.rect(x + 6, y + 18, 38, 1, '#5a8a6a'); P.rect(x + 6, y + 21, 26, 1, '#5a8a6a');
      P.rect(x + 4, y + 26, 8, 6, '#95e06c'); P.px(x + 6, y + 28, OUT); P.px(x + 9, y + 28, OUT);   // KAI-Robotergesicht
      if (blink(t, 2)) P.rect(x + 16, y + 29, 3, 1, '#2b3140');
    });
    // Notiz mit Fragezeichen: Antwort prüfen
    P.rect(130, 44, 12, 10, OUT); P.rect(131, 45, 10, 8, '#fff6a0'); P.text(134, 46, '?', '#c0392b');
    fig(ctx, 40, FEET, A(ME, { arms: { r: 'give' } }));
    plant(P, 12, FLOOR);
  }, 'Am Bildschirm chattet jemand mit dem KI-Assistenten KAI; aus dem Dokumentenregal fließen Quellen in die Antwort, ein Zettel mahnt zum Prüfen.');

  /* 5 – Werkstatt: Pumpe mit Sensor, Meister prüft die Daten auf dem Tablet */
  S.register('thema-werkstatt', (ctx, P, t) => {
    room(P, '#c9cdd1', { lamps: [60, 150], outlet: false, floor: '#7d8489' });
    dither(P, 0, FLOOR, W, 1, '#f4d35e');
    // Werkzeugwand
    P.rect(8, 10, 46, 30, OUT); P.rect(9, 11, 44, 28, '#a0724e');
    [[14, 14, 2, 14], [20, 14, 4, 10], [28, 16, 10, 2], [42, 14, 2, 16], [30, 26, 12, 3]].forEach(([x, y, w, h]) => P.rect(x, y, w, h, '#5f6670'));
    // Pumpe/Motor mit Leitung und blinkendem Sensor
    P.rect(98, 40, 60, 30, OUT); P.rect(99, 41, 58, 28, '#2e6fb5'); P.rect(99, 41, 58, 3, '#4f8fd0');
    for (let k = 0; k < 8; k++) P.rect(104 + k * 6, 47, 2, 18, '#24548a');
    P.rect(158, 50, 34, 8, OUT); P.rect(158, 51, 34, 6, '#9aa3ad');
    P.rect(118, 33, 10, 8, OUT); P.rect(119, 34, 8, 6, '#ecf0f1'); P.rect(121, 36, 3, 3, blink(t, 3) ? '#95e06c' : '#2e8b3a');
    logoPlate(P, 140, 44, 1);
    // Meister mit Tablet: Schwingungskurve
    fig(ctx, 74, FEET, A(MEISTER, { arms: { r: 'give' } }));
    P.rect(83, 36, 18, 13, OUT); P.rect(84, 37, 16, 11, '#13202c'); curve(P, 85, 42, 14, 2, '#4cc9f0', t, 10);
  }, 'In der Werkstatt prüft der Meister auf dem Tablet die Schwingungsdaten einer Pumpe, an der ein Sensor blinkt.');

  /* 6 – Besprechung: Roadmap am Whiteboard, Team am Tisch */
  S.register('thema-besprechung', (ctx, P, t) => {
    room(P, '#ece6dc', { lamps: [50, 150], floor: '#8d6e63' });
    P.rect(20, 6, 120, 38, OUT); P.rect(21, 7, 118, 36, '#ffffff'); P.rect(21, 43, 118, 2, '#9aa3ad');
    P.text(25, 9, 'KI-ROADMAP', '#2b3140');
    [[26, 20, '#95e06c', 'PILOT'], [62, 20, '#f4d35e', 'TEST'], [98, 20, '#4cc9f0', 'BETRIEB']].forEach(([x, y, c, s], i) => {
      P.rect(x, y, 32, 10, c); P.text(x + 2, y + 3, s, '#2b3140');
      if (i < 2) { P.line(x + 32, y + 5, x + 36, y + 5, '#2b3140'); P.px(x + 35, y + 4, '#2b3140'); P.px(x + 35, y + 6, '#2b3140'); }
    });
    P.text(98, 34, 'RISIKO?', '#c0392b'); P.rect(62, 36, 32, 1, '#9aa3ad');
    logo(P, 160, 10);
    table(P, 70, 58, 90);
    mug(P, 82, 53); mug(P, 140, 53);
    fig(ctx, 30, FEET, A(CHEF, { arms: { r: 'point' } }));
    fig(ctx, 172, FEET, A(HR), true);
    fig(ctx, 112, FEET + 10, A(ME, { body: '#27ae60' }));
  }, 'Im Besprechungsraum zeigt die Leitung am Whiteboard eine KI-Roadmap von Pilot über Test bis Betrieb, das Team diskutiert die Risiken.');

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
    const tags = (card && card.tags) || [];
    for (const [key, list] of MAP) if (tags.some(g => list.includes(g))) return key;
    return card && card.thema === 'strategie' ? 'thema-besprechung' : 'thema-ki';
  };
})(globalThis);
