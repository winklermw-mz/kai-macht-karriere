/* Kai unterwegs – Themen-Vignetten für Fragen und Szenarien (Pixelart, 200×84).
 * Jede Karte bekommt über ihre Tags eines von sechs Motiven: Leitwarte, Datenschutz, Informationssicherheit,
 * KI-Arbeitsplatz, Werkstatt und Besprechung. Mit etwas Augenzwinkern und kleinen Easter-Eggs. */
(function (root) {
  'use strict';
  const FA = root.FA;
  const S = FA.ui.scenes, K = S.kit;
  const { room, sign, plant, lite, dark, logo, logoPlate, dither, mug, table, MW_GREY, live, bubble,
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
  /** Haftnotiz mit Text (Zeilen mit | trennen). */
  function note(P, x, y, str, c, tilt) {
    const lines = str.split('|'), w = Math.max(...lines.map(l => P.textWidth(l))) + 4, h = lines.length * 6 + 3;
    P.rect(x - 1, y - 1, w + 2, h + 2, 'rgba(0,0,0,.25)'); P.rect(x, y, w, h, c || '#fff6a0'); P.rect(x, y, w, 1, PX().shade(c || '#fff6a0', 0.9));
    lines.forEach((l, i) => P.text(x + 2, y + 2 + i * 6, l, '#5a4630'));
    if (tilt) P.px(x + w - 1, y + h - 1, 'rgba(0,0,0,.25)');
  }
  const PX = () => FA.pixel;
  /** Wanduhr; zeigt immer kurz vor Feierabend. */
  function clock(P, x, y, t) {
    P.disc(x, y, 7, OUT); P.disc(x, y, 6, '#ffffff'); P.px(x, y - 5, OUT); P.px(x + 5, y, OUT); P.px(x, y + 5, OUT); P.px(x - 5, y, OUT);
    P.line(x, y, x - 3, y + 2, OUT);                                       // Stundenzeiger kurz vor 4
    const a = -Math.PI / 2 + ((t || 0) * 0.5 % (Math.PI * 2)); P.line(x, y, x + Math.round(Math.cos(a) * 5), y + Math.round(Math.sin(a) * 5), KMW_RED);
  }
  /** Gummiente (Rubber-Duck-Debugging). */
  function duck(P, x, y) { P.rect(x, y - 3, 6, 3, '#ffd23f'); P.rect(x + 3, y - 6, 3, 3, '#ffd23f'); P.px(x + 6, y - 5, '#f08a24'); P.px(x + 4, y - 5, OUT); P.rect(x, y, 6, 1, 'rgba(0,0,0,.2)'); }
  /** Katze; schläft (Schwanz wedelt) oder schaut. */
  function cat(P, x, y, t, c) {
    c = c || '#e8a35a';
    P.rect(x, y - 4, 10, 4, c); P.rect(x - 3, y - 6, 4, 4, c); P.px(x - 3, y - 7, c); P.px(x, y - 7, c); P.px(x - 2, y - 5, OUT); P.px(x, y - 5, OUT);
    for (let k = 2; k < 10; k += 3) P.px(x + k, y - 4, dark(c));
    const sw = blink(t, 1.2); P.rect(x + 10, y - 3 - sw, 1, 2, c); P.rect(x + 11, y - 5 - sw, 1, 3, c);
  }
  /** Zzz über einem Schläfer. */
  function zzz(P, x, y, t) { const k = Math.floor((t || 0) * 2) % 3; for (let i = 0; i <= k; i++) P.text(x + i * 4, y - i * 5, 'Z', '#6c7a96'); }

  /* 1 – Leitwarte: Netzschema, Lastkurve, Anomalie blinkt; Gummiente und Pizza-Nachtschicht */
  S.register('thema-leitwarte', (ctx, P, t) => {
    room(P, '#2f3b4c', { lamps: [40, 160], outlet: false, floor: '#3a4352' });
    screen(P, 10, 6, 150, 34, '#0f1b26', (x, y) => {
      for (let k = 0; k < 5; k++) { const nx = x + 12 + k * 30, ny = y + 10 + (k % 2) * 10; if (k < 4) P.line(nx, ny, nx + 30, y + 10 + ((k + 1) % 2) * 10, '#3c8dbc'); P.rect(nx - 2, ny - 2, 5, 5, k === 3 && blink(t, 3) ? '#ff5a4e' : '#95e06c'); }
      P.text(x + 4, y + 26, 'NETZ AUE', '#7fb3d5');
      curve(P, x + 70, y + 28, 76, 3, '#f4d35e', t, 54);
      logo(P, x + 130, y + 2);
    });
    note(P, 166, 26, 'NICHT|AUS-|MACHEN', '#ffb3c7');
    clock(P, 178, 12, t);
    // Pult: Monitore, Gummiente, Pizzakarton, Tasse mit Dampf
    P.rect(2, 63, 30, 8, OUT); P.rect(3, 64, 28, 6, '#c9a06a'); P.rect(3, 64, 28, 1, '#ddb984'); P.text(7, 65, 'PIZZA', '#8a3a1a');   // Nachtschicht-Karton am Boden
    desk(P, 30, 56, 140);
    monitor(P, 44, 42, 24, 12, '#13202c', (x, y) => curve(P, x + 1, y + 6, 22, 3, '#4cc9f0', t));
    monitor(P, 88, 42, 24, 12, '#13202c', (x, y) => { if (blink(t, 2)) P.text(x + 2, y + 3, '!', '#ff5a4e'); curve(P, x + 6, y + 7, 16, 2, '#95e06c', t, 8); });
    monitor(P, 132, 42, 24, 12, '#13202c', (x, y) => P.text(x + 7, y + 3, '42', '#b392f0'));        // die Antwort auf alles
    duck(P, 72, 55); mug(P, 120, 50); steam(P, 122, 48, t);
    const alarm = phase(t, 4, 2);
    live(ctx, 100, FEET + 8, A(ME, { body: '#2e6fb5', arms: { r: alarm ? 'point' : 'down' }, wow: alarm }), true, t, 0);
    if (alarm) bubble(P, 108, 20, 'KAI|WAS IST DAS?', -1);
    else bubble(P, 108, 20, 'NUR DIE|ENTE.', -1);
  }, 'In der Leitwarte schlägt eine Lastkurve aus; der Kollege fragt KAI, was das ist – oder war es doch nur die Gummiente? Auf dem Monitor steht 42.');

  /* 2 – Datenschutz: Personalakte, Aktenvernichter frisst Papier, Keksdose „Nur notwendige“ */
  S.register('thema-datenschutz', (ctx, P, t) => {
    room(P, '#dfe6e9', { lamps: [60, 150], floor: '#8d6e63' });
    sign(P, 118, 6, 'DSGVO');
    // Regal mit Ordnern, einer heißt „Geheim“ – mit großem Etikett
    P.rect(8, 10, 40, 46, OUT); P.rect(9, 11, 38, 44, '#a0724e');
    [14, 28, 42].forEach(y => { P.rect(9, y + 12, 38, 2, '#7a5232'); for (let k = 0; k < 7; k++) P.rect(11 + k * 5, y, 4, 12, ['#2e6fb5', KMW_RED, '#f4d35e', '#27ae60', MW_GREY][k % 5]); });
    P.rect(26, 27, 15, 7, '#ffffff'); P.text(27, 28, 'TOP', KMW_RED);
    desk(P, 62, 52, 90);
    monitor(P, 72, 34, 30, 15, '#eef4f8', (x, y) => {
      P.rect(x + 11, y + 6, 8, 7, '#f4b400'); P.rect(x + 12, y + 2, 1, 4, '#9aa3ad'); P.rect(x + 17, y + 2, 1, 4, '#9aa3ad'); P.rect(x + 12, y + 2, 6, 1, '#9aa3ad'); P.px(x + 15, y + 9, OUT);
    });
    note(P, 100, 32, 'PW|GEHEIM', '#fff6a0');                                         // Passwort am Monitor – sehr geheim
    // Keksdose: nur notwendige Cookies
    P.rect(62, 42, 17, 10, OUT); P.rect(63, 43, 15, 9, '#c9a06a'); P.rect(63, 43, 15, 2, '#8a5a2a'); P.text(65, 46, 'NUR', '#ffffff');
    P.rect(112, 47, 22, 5, OUT); P.rect(113, 47, 20, 4, '#f6e7c1'); P.rect(113, 49, 20, 1, KMW_RED);
    // Aktenvernichter frisst ein Blatt
    P.rect(168, 48, 18, 22, OUT); P.rect(169, 49, 16, 21, '#5f6670'); P.rect(169, 49, 16, 3, '#7d858f');
    const eat = ((t || 0) * 0.6) % 1;
    P.rect(171, 34 + Math.round(eat * 14), 12, Math.max(0, 14 - Math.round(eat * 14)), '#ffffff');
    for (let k = 0; k < 4; k++) P.rect(170 + k * 4, 70, 2, 2 + ((Math.floor((t || 0) * 4) + k) % 3), '#ffffff');
    P.text(166, 26, 'MJAM', '#9aa3ad');
    const ask = phase(t, 5, 2.5);
    live(ctx, 150, FEET, A(HR, { arms: { r: ask ? 'give' : 'down' }, talk: ask && blink(t, 4) }), true, t, 1);
    bubble(P, 120, 14, ask ? 'BRAUCHEN|WIR DAS?' : 'NEIN.', 1);
    plant(P, 52, FLOOR);
  }, 'Im Datenschutz-Büro fragt die Kollegin: Brauchen wir das? – Nein. Der Aktenvernichter frisst genüsslich, die Keksdose enthält nur notwendige Cookies.');

  /* 3 – Informationssicherheit: Phishing wörtlich genommen – eine Angel mit Mail hängt von der Decke */
  S.register('thema-sicherheit', (ctx, P, t) => {
    room(P, '#e8e0d4', { lamps: [40, 160], floor: '#6d5a4a' });
    P.rect(130, 8, 54, 30, OUT); P.rect(131, 9, 52, 28, '#fff8e6'); P.rect(131, 9, 52, 7, KMW_RED);
    P.text(134, 10, 'ACHTUNG', '#ffffff'); P.text(134, 20, 'ERST', MW_GREY); P.text(134, 28, 'PRÜFEN', MW_GREY);
    P.poly([[165, 19], [179, 19], [179, 27], [172, 34], [165, 27]], OUT); P.poly([[166, 20], [178, 20], [178, 27], [172, 33], [166, 27]], '#2e6fb5');
    P.line(168, 26, 171, 29, '#ffffff'); P.line(171, 29, 176, 23, '#ffffff');
    desk(P, 20, 54, 110);
    monitor(P, 46, 24, 56, 26, '#f7f9fb', (x, y) => {
      P.rect(x, y, 56, 5, '#2b3140'); P.text(x + 2, y, 'MAIL', '#ffffff');
      P.text(x + 3, y + 8, 'SIE HABEN', '#2b3140'); P.text(x + 3, y + 15, 'GEWONNEN', '#c0392b');
      P.rect(x + 3, y + 21, 20, 4, '#2e6fb5');
      if (blink(t, 2)) { P.rect(x + 40, y + 10, 12, 12, '#f4b400'); P.rect(x + 45, y + 12, 2, 5, OUT); P.rect(x + 45, y + 19, 2, 2, OUT); }
    });
    // Angelschnur von oben mit Köder-Mail (Phishing!)
    const bob = Math.round(Math.sin((t || 0) * 2) * 3), hx = 116;
    P.rect(hx, 0, 1, 22 + bob, '#5a5a5a');
    P.rect(hx - 6, 22 + bob, 13, 9, OUT); P.rect(hx - 5, 23 + bob, 11, 7, '#ffffff'); P.line(hx - 5, 23 + bob, hx, 27 + bob, '#9aa3ad'); P.line(hx + 5, 23 + bob, hx, 27 + bob, '#9aa3ad');
    P.rect(hx - 1, 31 + bob, 1, 3, '#5a5a5a'); P.px(hx, 34 + bob, '#5a5a5a');
    // fremder USB-Stick mit Etikett „GEHALTSLISTE“-Köder
    P.rect(106, 50, 10, 4, OUT); P.rect(107, 51, 6, 2, '#9aa3ad'); P.rect(113, 51, 2, 2, '#d9dde0');
    P.line(104, 45, 116, 49, '#e30613'); P.line(104, 49, 116, 45, '#e30613');
    note(P, 82, 56, 'GEFUNDEN', '#ffe0a0');
    const call = phase(t, 5, 3);
    live(ctx, 30, FEET, A(ME, { arms: { r: 'phone' }, wow: !call, sweat: !call }), false, t, 2);
    bubble(P, 4, 2, call ? 'CHEF?|HAWAII?' : 'AUFGELEGT!', 1);
  }, 'Phishing wörtlich: Eine Angel mit Köder-Mail hängt von der Decke, auf dem Tisch liegt ein gefundener USB-Stick – und am Telefon meldet sich angeblich der Chef aus Hawaii.');

  /* 4 – KI-Arbeitsplatz: Chat mit KAI, Katze auf dem Regal, Tasse 42 */
  S.register('thema-ki', (ctx, P, t) => {
    room(P, '#dfe8ee', { lamps: [70, 160], floor: '#8d6e63' });
    P.rect(150, 14, 40, 42, OUT); P.rect(151, 15, 38, 40, '#c9b28f');
    [18, 32, 46].forEach(y => { P.rect(151, y + 8, 38, 2, '#8d6e4a'); for (let k = 0; k < 6; k++) P.rect(153 + k * 6, y, 5, 8, k % 2 ? '#ffffff' : '#e9eef2'); });
    cat(P, 164, 14, t, '#5b5b5b');                                                   // Bürokatze döst auf dem Regal
    for (let k = 0; k < 3; k++) if ((Math.floor((t || 0) * 3) + k) % 3 === 0) P.rect(140 - k * 6, 30, 4, 5, '#ffffff');
    desk(P, 30, 54, 110);
    const stage = Math.floor((t || 0) / 2.2) % 3;                                    // Chatverlauf läuft weiter
    monitor(P, 56, 12, 70, 38, '#f7f9fb', (x, y) => {
      P.rect(x, y, 70, 5, '#2e6fb5'); P.text(x + 2, y, 'KAI CHAT', '#ffffff');
      P.rect(x + 22, y + 7, 46, 8, '#d6eaf8'); P.text(x + 24, y + 9, 'QUELLEN?', '#2b3140');
      if (stage >= 1) { P.rect(x + 2, y + 17, 50, 8, '#eafaf1'); P.text(x + 4, y + 19, stage === 1 ? 'MOMENT...' : 'SEITE 3', '#2b3140'); }
      if (stage === 2) { P.rect(x + 22, y + 27, 46, 8, '#d6eaf8'); P.text(x + 24, y + 29, 'DANKE!', '#2b3140'); }
      P.rect(x + 2, y + 28, 8, 7, '#95e06c'); P.px(x + 4, y + 30, OUT); P.px(x + 7, y + 30, OUT); if (!blink(t, 0.7)) P.rect(x + 4, y + 33, 4, 1, OUT);
    });
    P.rect(130, 44, 12, 10, OUT); P.rect(131, 45, 10, 8, '#fff6a0'); P.text(134, 46, '?', '#c0392b');
    // Tasse 42
    P.rect(108, 47, 9, 7, OUT); P.rect(109, 48, 7, 6, '#ffffff'); P.text(109, 49, '42', '#2e6fb5'); steam(P, 112, 46, t);
    live(ctx, 40, FEET, A(ME, { arms: { r: 'give' }, wow: stage === 1, happy: stage === 2 }), false, t, 3);
    if (stage === 1) bubble(P, 4, 6, 'HMM...', 1, true);
  }, 'Am Arbeitsplatz fragt jemand den KI-Assistenten KAI nach Quellen – und bekommt sie. Auf dem Regal döst die Bürokatze, die Tasse trägt die 42.');

  /* 5 – Werkstatt: Meister mit Tablet, Azubi unter der Pumpe, Panzerband „Plan B“, Radio */
  S.register('thema-werkstatt', (ctx, P, t) => {
    room(P, '#c9cdd1', { lamps: [60, 150], outlet: false, floor: '#7d8489' });
    dither(P, 0, FLOOR, W, 1, '#f4d35e');
    P.rect(8, 10, 46, 30, OUT); P.rect(9, 11, 44, 28, '#a0724e');
    [[14, 14, 2, 14], [20, 14, 4, 10], [28, 16, 10, 2], [42, 14, 2, 16], [30, 26, 12, 3]].forEach(([x, y, w, h]) => P.rect(x, y, w, h, '#5f6670'));
    P.disc(48, 34, 3, '#9aa3ad'); P.disc(48, 34, 1, '#a0724e'); P.text(36, 35, 'B', '#5a3a22');   // Panzerband: Plan B
    // Radio mit Noten
    P.rect(160, 22, 20, 12, OUT); P.rect(161, 23, 18, 10, KMW_RED); P.disc(166, 28, 3, OUT); P.disc(166, 28, 2, '#5f6670'); P.rect(171, 25, 6, 2, '#ffd166'); P.line(172, 22, 178, 14, '#9aa3ad');
    for (let k = 0; k < 2; k++) { const ph = ((t || 0) * 0.6 + k * 0.5) % 1; const nx = 182 + Math.round(ph * 6), ny = 22 - Math.round(ph * 14), nc = ph < 0.7 ? '#2b3140' : '#7d858f'; P.rect(nx, ny + 3, 2, 2, nc); P.rect(nx + 1, ny - 1, 1, 4, nc); P.px(nx + 2, ny - 1, nc); }
    // Pumpe mit Sensor
    P.rect(98, 40, 60, 30, OUT); P.rect(99, 41, 58, 28, '#2e6fb5'); P.rect(99, 41, 58, 3, '#4f8fd0');
    for (let k = 0; k < 8; k++) P.rect(104 + k * 6, 47, 2, 18, '#24548a');
    P.rect(158, 50, 34, 8, OUT); P.rect(158, 51, 34, 6, '#9aa3ad');
    P.rect(118, 33, 10, 8, OUT); P.rect(119, 34, 8, 6, '#ecf0f1'); P.rect(121, 36, 3, 3, blink(t, 3) ? '#95e06c' : '#2e8b3a');
    logoPlate(P, 140, 44, 1);
    // Azubi liegt unter der Pumpe – nur Beine und Schraubenschlüssel schauen raus
    P.rect(150, 70, 24, 6, OUT); P.rect(151, 71, 18, 4, '#24548a'); P.rect(169, 70, 6, 6, '#3b2a24'); P.rect(169, 76, 6, 1, OUT);
    const kl = blink(t, 3); P.rect(146, 66 - kl, 3, 8, '#9aa3ad'); P.rect(145, 65 - kl, 5, 2, '#9aa3ad');
    if (kl) P.text(176, 62, 'KLONK', '#2b3140');
    const look = phase(t, 4, 2.4);
    live(ctx, 74, FEET, A(MEISTER, { arms: { r: 'give' } }), false, t, 4);
    P.rect(83, 36, 18, 13, OUT); P.rect(84, 37, 16, 11, '#13202c'); curve(P, 85, 42, 14, 2, '#4cc9f0', t, 10);
    bubble(P, 56, 6, look ? 'SENSOR SAGT|LAGER MÜDE' : 'HAB ICH|GEHÖRT.', 1);
  }, 'In der Werkstatt liest der Meister die Sensordaten der Pumpe auf dem Tablet, während der Azubi darunter liegt und schraubt; im Radio läuft Musik, das Panzerband heißt Plan B.');

  /* 6 – Besprechung: Roadmap, Buzzword-Bingo, Folie 1 von 87, ein Schläfer */
  S.register('thema-besprechung', (ctx, P, t) => {
    room(P, '#ece6dc', { lamps: [50, 150], floor: '#8d6e63' });
    P.rect(20, 6, 120, 38, OUT); P.rect(21, 7, 118, 36, '#ffffff'); P.rect(21, 43, 118, 2, '#9aa3ad');
    P.text(25, 9, 'KI-ROADMAP', '#2b3140'); P.text(106, 9, '1/87', '#9aa3ad');
    [[26, 20, '#95e06c', 'PILOT'], [62, 20, '#f4d35e', 'TEST'], [98, 20, '#4cc9f0', 'BETRIEB']].forEach(([x, y, c, s], i) => {
      P.rect(x, y, 32, 10, c); P.text(x + 2, y + 3, s, '#2b3140');
      if (i < 2) { P.line(x + 32, y + 5, x + 36, y + 5, '#2b3140'); P.px(x + 35, y + 4, '#2b3140'); P.px(x + 35, y + 6, '#2b3140'); }
    });
    P.text(98, 34, 'RISIKO?', '#c0392b'); P.rect(62, 36, 32, 1, '#9aa3ad');
    logo(P, 160, 10);
    table(P, 70, 58, 90);
    // Bingo-Karte, leere Kaffeekanne
    P.rect(126, 51, 23, 7, OUT); P.rect(127, 52, 21, 5, '#ffffff'); P.text(128, 52, 'BINGO', '#c0392b');
    P.rect(154, 48, 8, 10, OUT); P.rect(155, 49, 6, 9, '#3d4450'); P.rect(161, 51, 2, 4, OUT); P.text(150, 41, 'LEER', '#9aa3ad');
    mug(P, 84, 53);
    const talk = blink(t, 3);
    live(ctx, 30, FEET, A(CHEF, { arms: { r: 'point' }, talk }), false, t, 5);
    live(ctx, 186, FEET, A(HR, { arms: { r: phase(t, 3, 0.5) ? 'up' : 'down' } }), true, t, 6);   // meldet sich gelegentlich
    live(ctx, 108, FEET + 10, A(ME, { body: '#27ae60', sleep: true, happy: false }), false, t, 7);
    zzz(P, 116, 42, t);
    bubble(P, 46, 52, phase(t, 6, 3) ? 'SYNERGIE!' : 'AGIL!', -1);
  }, 'In der Besprechung zeigt die Leitung die KI-Roadmap – Folie 1 von 87. Einer schläft, eine meldet sich, auf dem Tisch liegt eine Bingo-Karte für Buzzwords.');

  /* 7 – Der letzte Arbeitstag: Umzugskarton, Abschiedskuchen, Übergabe an den Nachfolger */
  S.register('thema-abschied', (ctx, P, t) => {
    room(P, '#e6ded2', { lamps: [60, 150], floor: '#8d6e63' });
    // Girlande „Danke!“ und Abschiedskarte
    for (let x = 8; x < 192; x += 8) { P.line(x, 6 + (x % 16 ? 2 : 0), x + 8, 6 + ((x + 8) % 16 ? 2 : 0), '#9aa3ad'); P.poly([[x + 2, 7], [x + 6, 7], [x + 4, 11]], [KMW_RED, '#ffd166', '#4cc9f0', '#95e06c'][(x / 8) % 4]); }
    P.rect(70, 14, 50, 14, OUT); P.rect(71, 15, 48, 12, '#ffffff'); P.text(78, 18, 'DANKE!', KMW_RED);
    logo(P, 160, 16);
    // Kalender: letzter Tag eingekreist
    P.rect(14, 16, 22, 22, OUT); P.rect(15, 17, 20, 20, '#ffffff'); P.rect(15, 17, 20, 5, KMW_RED);
    for (let k = 0; k < 12; k++) P.rect(17 + (k % 4) * 4, 24 + Math.floor(k / 4) * 4, 2, 2, '#c9ced6');
    P.rect(28, 31, 5, 5, KMW_RED); P.rect(29, 32, 3, 3, '#ffffff');
    // Schreibtisch: Kuchen mit Kerze, Laptop wird übergeben
    desk(P, 58, 54, 82);
    P.rect(64, 46, 18, 8, OUT); P.rect(65, 47, 16, 7, '#f4d9b0'); P.rect(65, 47, 16, 2, '#ffffff'); P.rect(68, 49, 2, 1, KMW_RED); P.rect(75, 49, 2, 1, KMW_RED);
    P.rect(73, 41, 1, 5, '#ffffff'); if (blink(t, 4)) P.px(73, 40, '#ffb703'); else { P.px(73, 40, '#ff6b2c'); P.px(73, 39, '#ffd166'); }
    // Umzugskarton mit Kaktus, Tasse und Foto
    P.rect(150, 52, 30, 18, OUT); P.rect(151, 53, 28, 17, '#c9a06a'); P.rect(151, 53, 28, 3, '#b08550'); P.text(155, 60, 'PRIVAT', '#7a5232');
    P.rect(156, 44, 6, 9, '#4f8f36'); P.px(155, 46, '#4f8f36'); P.px(162, 47, '#4f8f36'); P.rect(155, 52, 8, 2, '#b5543c');   // Kaktus
    P.rect(166, 46, 9, 7, OUT); P.rect(167, 47, 7, 5, '#a9d8f0'); P.rect(167, 50, 7, 2, '#6fbf4f');                       // Foto vom Urlaub
    // Übergabe: Ruheständler reicht dem Nachfolger den Ordner mit den Prompts
    live(ctx, 104, FEET, A(MEISTER, { helmet: null, top: 'shirt', body: '#c0703a', arms: { r: 'give' }, happy: true }), false, t, 8);
    P.rect(114, 40, 12, 9, OUT); P.rect(115, 41, 10, 7, '#2e6fb5'); P.rect(115, 43, 10, 2, '#ffffff');
    live(ctx, 136, FEET, A(AZUBI, { helmet: null, arms: { r: 'give' }, wow: phase(t, 4, 1.5) }), true, t, 9);
    bubble(P, 2, 41, phase(t, 6, 3) ? 'DER AGENT|BRAUCHT|KAFFEE.' : 'ALLES|DOKUMENTIERT.', 1);
  }, 'Am letzten Arbeitstag übergibt der Ruheständler den Ordner mit seinen Prompts an seinen jungen Nachfolger; auf dem Tisch steht ein Abschiedskuchen, der Umzugskarton ist schon gepackt.');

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
