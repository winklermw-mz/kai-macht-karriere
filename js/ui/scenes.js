/* Kai macht Karriere – kleine Pixelszenen für die Meilenstein-Popups (200×84 px, 3× skaliert).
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
    if (o.skirt) { R(-9, -19, 18, 9, o.skirt); R(-11, -10, 22, 7, o.skirt); }
    if (arms.l === 'up') { R(-11, -45, 3, 13, sleeve); R(-11, -48, 3, 3, S); }
    else { R(-11, -33, 3, 14, sleeve); R(-11, -19, 3, 3, S); }
    if (arms.r === 'give') { R(8, -33, 3, 5, sleeve); R(8, -30, 9, 3, sleeve); R(17, -30, 3, 3, S); }
    else if (arms.r === 'up') { R(8, -45, 3, 13, sleeve); R(8, -48, 3, 3, S); }
    else if (arms.r === 'phone') { R(8, -33, 3, 6, sleeve); R(7, -40, 3, 8, sleeve); R(5, -42, 3, 4, S); }
    else if (arms.r === 'point') { R(8, -33, 3, 5, sleeve); R(10, -36, 3, 3, sleeve); R(12, -39, 3, 3, sleeve); R(14, -42, 3, 3, sleeve); R(16, -45, 3, 3, S); R(18, -47, 1, 2, S); }
    else { R(8, -33, 3, 14, sleeve); R(8, -19, 3, 3, S); }
    R(-2, -35, 4, 2, Sd); R(-5, -41, 1, 3, S); R(5, -41, 1, 3, S);
    if (o.veil) { R(-8, -46, 5, 22, '#f4f6f7'); }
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

    // Schattierung: linke Körperseite, unter dem Kopf, Arm und Hose
    P.rect(x - 8, y - 33, 2, 15, 'rgba(20,10,40,.22)'); P.rect(x - 3, y - 33, 7, 1, 'rgba(20,10,40,.3)');
    P.rect(x - 6, y - 17, 1, 13, 'rgba(20,10,40,.2)');
    if (arms.l !== 'up') P.rect(x - 11, y - 33, 1, 13, 'rgba(20,10,40,.22)');
    if (o.badge) {   // Werksausweis am roten Band
      P.line(x - 3, y - 33, x - 1, y - 26, KMW_RED); P.line(x + 3, y - 33, x + 1, y - 26, KMW_RED);
      P.rect(x - 2, y - 26, 5, 6, OUT); P.rect(x - 1, y - 25, 3, 4, '#ffffff'); P.px(x - 1, y - 25, KMW_RED); P.px(x + 1, y - 23, '#c98468');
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
    if (o.skirt) { P.rect(x + 8, y - 18, 1, 8, lite(o.skirt)); P.rect(x + 10, y - 9, 1, 6, lite(o.skirt)); for (let k = -8; k < 10; k += 4) P.px(x + k, y - 4, dark(o.skirt)); }
    if (o.veil) { P.rect(x - 7, y - 45, 1, 20, '#dfe6ee'); P.rect(x - 3, y - 47, 7, 1, '#f4d35e'); P.px(x, y - 48, '#ff6b9a'); }
    if (o.cap) {   // Doktorhut
      P.rect(x - 5, y - 47, 11, 3, '#1b1f2a'); P.rect(x - 9, y - 49, 19, 2, OUT); P.rect(x - 8, y - 49, 17, 1, '#2c3444');
      P.rect(x + 7, y - 48, 1, 6, '#f1c40f'); P.rect(x + 6, y - 42, 3, 2, '#f1c40f');
    }
    // Mimik: Blinzeln, Sprechen, Staunen, Schlafen
    if ((o.blink || o.sleep) && !o.glasses) { P.rect(x - 2, y - 39, 2, 1, Sd); P.rect(x + 2, y - 39, 2, 1, Sd); P.px(x - 1, y - 39, OUT); P.px(x + 3, y - 39, OUT); P.px(x - 2, y - 39, Sd); P.px(x + 2, y - 39, Sd); }
    if (o.talk && !o.beard) { P.rect(x - 1, y - 36, 4, 2, '#7a2e22'); P.rect(x, y - 35, 2, 1, '#e8857a'); }
    if (o.wow && !o.beard) { P.rect(x - 1, y - 36, 3, 1, S); P.rect(x, y - 36, 2, 2, '#7a2e22'); P.rect(x - 3, y - 42, 3, 1, dark(o.hair || '#5a3a22')); P.rect(x + 2, y - 42, 3, 1, dark(o.hair || '#5a3a22')); }
    if (o.sweat) { P.px(x + 6, y - 43, '#bfe6ff'); P.rect(x + 6, y - 42, 2, 2, '#4cc9f0'); }
    if (arms.r === 'phone' && !o.nophone) { P.rect(x + 4, y - 44, 3, 7, '#2c3e50'); P.px(x + 5, y - 43, '#4cc9f0'); }
    if (o.helmet) {
      P.rect(x, y - 49, 1, 4, dark(o.helmet)); P.rect(x + 2, y - 48, 2, 2, '#ffffff');
      P.rect(x - 7, y - 44, 15, 1, dark(o.helmet)); P.rect(x - 4, y - 47, 2, 2, KMW_RED);
    } else if (o.hair) { P.rect(x + 1, y - 46, 3, 1, lite(o.hair)); }
  }
  /** Zeichnet eine Figur; flip = schaut nach links. */
  let NOW = 0;   // Zeit der gerade gezeichneten Szene: Figuren atmen und blinzeln von selbst
  /** Figur als Sprite mit weichem Außenumriss: Statt Schwarz bekommt jede Randkante eine dunkle Variante
   *  der angrenzenden Farbe (Selective Outline). Innenlinien wie Augen und Mund bleiben unverändert. */
  const FIG_CACHE = new Map();
  function figSprite(o) {
    const key = JSON.stringify(o);
    let oc = FIG_CACHE.get(key);
    if (oc) return oc;
    oc = document.createElement('canvas'); oc.width = 48; oc.height = 62;
    const c = oc.getContext('2d');
    figure(PX.create(c), 24, 60, o);
    softOutline(c, 48, 62);
    if (FIG_CACHE.size > 400) FIG_CACHE.clear();
    FIG_CACHE.set(key, oc);
    return oc;
  }
  function softOutline(c, w, hh) {
    let img; try { img = c.getImageData(0, 0, w, hh); } catch (e) { return; }
    const d = img.data, src = new Uint8ClampedArray(d), O = [0x1d, 0x10, 0x30];
    const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= hh) ? -1 : (y * w + x) * 4;
    const clear = i => i < 0 || src[i + 3] < 20;
    const isOut = i => i >= 0 && src[i + 3] > 200 && Math.abs(src[i] - O[0]) + Math.abs(src[i + 1] - O[1]) + Math.abs(src[i + 2] - O[2]) < 24;
    const N4 = [[0, -1], [1, 0], [0, 1], [-1, 0]], N8 = N4.concat([[1, -1], [1, 1], [-1, 1], [-1, -1]]);
    for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
      const i = at(x, y);
      if (!isOut(i) || !N4.some(([dx, dy]) => clear(at(x + dx, y + dy)))) continue;
      let n = -1;
      for (const [dx, dy] of N8) { const j = at(x + dx, y + dy); if (j >= 0 && src[j + 3] > 200 && !isOut(j)) { n = j; break; } }
      if (n < 0) continue;
      // dunkle Variante der Nachbarfarbe, leicht ins Violett des alten Umrisses gezogen
      for (let k = 0; k < 3; k++) d[i + k] = Math.round(src[n + k] * 0.5 + O[k] * 0.35);
    }
    c.putImageData(img, 0, 0);
  }

  function fig(ctx, x, y, o, flip) {
    const ph = (x * 0.37) % 3.4, bob = o.still || NOW <= 0 ? 0 : Math.floor((NOW + ph) * 1.3) % 2, blinkNow = !o.still && NOW > 0 && ((NOW + ph) % 3.4) < 0.16;
    if (blinkNow) o = Object.assign({}, o, { blink: true });
    const oc = figSprite(o);
    // Atmen: Oberkörper hebt sich um 1 px, Beine und Füße bleiben stehen
    const cut = 44;   // Zeile im Figurenbild: darunter Hüfte, Beine, Schuhe
    ctx.save(); ctx.imageSmoothingEnabled = false;
    if (flip) { ctx.translate(x, 0); ctx.scale(-1, 1); x = 0; }
    ctx.drawImage(oc, 0, cut, 48, 62 - cut, x - 24, y - 60 + cut, 48, 62 - cut);
    ctx.drawImage(oc, 0, 0, 48, cut, x - 24, y - 60 - bob, 48, cut);
    if (bob) ctx.drawImage(oc, 0, cut - 1, 48, 1, x - 24, y - 60 + cut - 1, 48, 1);   // Lücke an der Hüfte schließen
    ctx.restore();
  }

  /** Lebendige Figur: atmet (wippt), blinzelt zeitversetzt; o.alt = abwechselnde Zusatz-Pose (z. B. Gestik beim Reden). */
  function live(ctx, x, y, o, flip, t, ph) {
    t = t || 0; ph = ph || 0;
    const tt = t + ph * 1.7;
    const alt = o.alt && Math.floor(tt * (o.altRate || 0.8)) % 2 ? o.alt : null;
    fig(ctx, x, y, Object.assign({}, o, alt || {}, { alt: null }), flip);
  }
  /** Sprechblase mit Pixeltext; dir = Seite des Zipfels (-1 links, 1 rechts). */
  function bubble(P, x, y, str, dir, think) {
    const lines = String(str).split('|'), w = Math.max(...lines.map(l => P.textWidth(l))) + 6, h = lines.length * 7 + 4;
    P.rect(x - 1, y - 1, w + 2, h + 2, OUT); P.rect(x, y, w, h, '#ffffff'); P.rect(x, y + h - 1, w, 1, '#e3e8ee');
    lines.forEach((l, i) => P.text(x + 3, y + 3 + i * 7, l, '#2b3140'));
    const tx = dir < 0 ? x + 4 : x + w - 6;
    if (think) { P.rect(tx, y + h + 2, 2, 2, OUT); P.px(tx + (dir < 0 ? -2 : 3), y + h + 5, OUT); }
    else { P.rect(tx, y + h, 3, 2, '#ffffff'); P.px(tx + (dir < 0 ? -1 : 3), y + h + 1, OUT); P.px(tx + 1, y + h + 2, OUT); P.px(tx + (dir < 0 ? 0 : 2), y + h + 2, OUT); P.rect(tx - (dir < 0 ? 0 : 0), y + h + 1, 1, 1, OUT); }
  }

  /* ---------- Besetzung ---------- */
  const AZUBI = { helmet: '#f4d35e', body: '#2e6fb5', pants: '#24548a', hair: '#7a4a28', top: 'overall', freckles: true, happy: true };
  const MEISTER = { helmet: '#f4f6f7', body: '#3b4252', pants: '#2b3140', top: 'vest', vest: '#f08a24', beard: true, beardColor: '#d9d9d9' };
  const HR = { body: '#2c3e66', pants: '#2c3e66', hair: '#3a2418', long: true, top: 'blouse', shoes: '#1a1014', happy: true };
  const CHEF = { body: '#34495e', pants: '#2c3a4a', hair: '#8a8f96', top: 'suit', shoes: '#1a1014', glasses: true, happy: true };
  const ME = { body: '#4f7cac', pants: '#2b3140', hair: '#7a4a28', top: 'shirt', happy: true };

  /* ---------- Kulissen und Requisiten ---------- */
  const MW_GREY = '#4d4d4d';
  const blinkT = (t, f) => Math.floor((t || 0) * (f || 2)) % 2;
  /** Schachbrett-Dithering für weiche Übergänge und Licht. */
  function dither(P, x, y, w, hh, c, ph) { for (let j = 0; j < hh; j++) for (let i = (j + (ph || 0)) % 2; i < w; i += 2) P.px(x + i, y + j, c); }
  /** KMW-Logo: K rot, M und W dunkelgrau. Liefert die Breite. */
  function logo(P, x, y, s) {
    s = s || 1;
    P.text(x, y, 'K', KMW_RED, s);
    P.text(x + P.textWidth('K', s) + s, y, 'MW', MW_GREY, s);
    return P.textWidth('KMW', s);
  }
  /** Einfaches KI-Symbol: Chip mit Anschlusspins und „KI“, optional pulsierend. Mitte cx/cy, Kantenlänge 16. */
  function kiChip(P, cx, cy, t) {
    const x = cx - 8, y = cy - 8, glow = t != null && Math.floor(t * 2) % 2;
    for (let k = 0; k < 3; k++) { const o = 3 + k * 4; P.rect(x + o, y - 3, 2, 3, '#9aa3ad'); P.rect(x + o, y + 16, 2, 3, '#9aa3ad'); P.rect(x - 3, y + o, 3, 2, '#9aa3ad'); P.rect(x + 16, y + o, 3, 2, '#9aa3ad'); }
    P.rect(x - 1, y - 1, 18, 18, OUT); P.rect(x, y, 16, 16, '#2e4a7a'); P.rect(x, y, 16, 1, '#4d6fa8'); P.rect(x, y, 1, 16, '#4d6fa8'); P.rect(x + 15, y + 1, 1, 15, '#22375c');
    P.rect(x + 2, y + 2, 12, 12, glow ? '#3d63a0' : '#34548a');
    P.text(x + 4, y + 6, 'KI', '#ffffff');
    P.px(x + 2, y + 2, '#8fd3ff');
  }
  /** Kleiner Pfeil nach rechts. */
  function arrowR(P, x, y, c) { P.rect(x, y, 8, 2, c); P.px(x + 7, y - 2, c); P.rect(x + 7, y - 1, 2, 1, c); P.rect(x + 8, y, 2, 2, c); P.rect(x + 7, y + 2, 2, 1, c); P.px(x + 7, y + 3, c); }
  /** Weißes Logo-Schild mit rotem Unterstrich. */
  function logoPlate(P, cx, y, s) {
    s = s || 1;
    const w = P.textWidth('KMW', s) + 6 * s, hh = 9 * s, x = Math.round(cx - w / 2);
    P.rect(x + 1, y + hh + 1, w, 1, 'rgba(0,0,0,.3)');
    P.rect(x - 1, y - 1, w + 2, hh + 2, OUT); P.rect(x, y, w, hh, '#ffffff'); P.rect(x, y, w, 1, '#f1ece4');
    logo(P, x + 3 * s, y + 2 * s, s);
    P.rect(x, y + hh - s, w, s, KMW_RED);
  }
  function lamp(P, x, wall) {
    P.rect(x, 0, 1, 4, '#2a2a2a'); P.rect(x - 4, 4, 9, 3, '#3b3f48'); P.rect(x - 4, 4, 9, 1, '#5d6370'); P.rect(x - 3, 7, 7, 1, '#fff3b0');
    const hl = PX.shade(wall, 1.13);
    for (let y = 8; y < 36; y++) { const half = 3 + (y - 8) * 0.6; for (let i = Math.round(x - half); i <= x + half; i++) if ((i + y) % 2 === 0 && (y < 26 || (i + y) % 4 === 0)) P.px(i, y, hl); }
  }
  function room(P, wall, opts) {
    opts = opts || {};
    P.rect(0, 0, W, FLOOR, wall);
    for (let x = 0; x < W; x += 20) { P.rect(x, 0, 1, FLOOR - 4, dark(wall)); P.rect(x + 1, 0, 1, FLOOR - 4, PX.shade(wall, 1.08)); }
    (opts.lamps || [50, 150]).forEach(lx => lamp(P, lx, wall));
    P.rect(0, 0, W, 2, dark(dark(wall))); dither(P, 0, 2, W, 3, dark(wall));             // Deckenschatten
    P.rect(0, FLOOR - 4, W, 1, lite(wall)); P.rect(0, FLOOR - 3, W, 3, dark(wall));      // Sockelleiste
    if (opts.outlet !== false) { const ox = opts.outlet || 6; P.rect(ox - 1, FLOOR - 11, 6, 6, OUT); P.rect(ox, FLOOR - 10, 4, 4, '#e9e4dc'); P.px(ox + 1, FLOOR - 9, '#9aa3ad'); P.px(ox + 2, FLOOR - 8, '#9aa3ad'); }
    const fl = opts.floor || '#8d6e63';
    P.rect(0, FLOOR, W, H - FLOOR, fl);
    for (let y = FLOOR + 4, r = 0; y < H; y += 4, r++) { P.rect(0, y - 1, W, 1, dark(fl)); P.rect(0, y, W, 1, PX.shade(fl, 1.08)); for (let x = (r * 23) % 31; x < W; x += 31) P.rect(x, y - 4, 1, 3, dark(fl)); }
    dither(P, 0, FLOOR, W, 2, dark(fl));                                                  // Schatten an der Wand
    if (opts.window) window_(P, opts.window[0], opts.window[1], opts.t);
  }
  /** Fenster mit Blick auf das KMW-Kraftwerk und ein Windrad im Abendlicht (oder bei Nacht). */
  function window_(P, x, y, t, night) {
    const w = 34, hh = 26;
    P.rect(x - 2, y - 2, w + 4, hh + 4, OUT); P.rect(x - 1, y - 1, w + 2, hh + 2, '#e9e4dc');
    const sky = night ? ['#0e1330', '#141a3e', '#1c2450', '#26305e'] : ['#4a2860', '#6b2f6a', '#923a69', '#d95e55', '#f59a4a', '#ffd77d'];
    const band = hh / sky.length;
    for (let i = 0; i < hh; i++) { const k = Math.min(sky.length - 1, Math.floor(i / band)); P.rect(x, y + i, w, 1, sky[k]); if (k + 1 < sky.length && Math.floor((i + 1) / band) > k) dither(P, x, y + i, w, 1, sky[k + 1]); }
    if (night) { for (let i = 0; i < 9; i++) P.px(x + 2 + (i * 11) % 30, y + 2 + (i * 7) % 10, '#fff3b0'); P.disc(x + 26, y + 6, 3, '#f4f1c9'); P.disc(x + 27, y + 5, 2, sky[0]); }
    else { P.disc(x + 25, y + hh - 6, 5, '#ffe38f'); P.disc(x + 24, y + hh - 7, 2, '#fff3c4'); }
    const a = (t || 0) * 2.2, tc = night ? '#5d6688' : '#f4f6f7';                          // Windrad
    P.rect(x + 3, y + 8, 1, hh - 8, tc);
    for (let k = 0; k < 3; k++) { const an = a + k * 2.094; P.line(x + 3, y + 8, Math.round(x + 3 + Math.cos(an) * 5), Math.round(y + 8 + Math.sin(an) * 5), tc); }
    const C = night ? '#06081a' : '#3a2050';                                              // Kraftwerk
    P.rect(x + 8, y + 5, 2, hh - 5, C); P.rect(x + 15, y + 10, 2, hh - 10, C); P.rect(x + 6, y + 16, 18, hh - 16, C); P.rect(x + 18, y + 13, 6, 3, C);
    P.px(x + 8, y + 4, blinkT(t) ? '#ff3b30' : '#8a1a14'); P.px(x + 15, y + 9, blinkT(t) ? '#8a1a14' : '#ff3b30');
    [[9, 19], [13, 19], [19, 19], [11, 22], [21, 22]].forEach(([dx, dy]) => P.px(x + dx, y + dy, '#ffd27a'));
    P.rect(x, y + hh - 3, w, 3, night ? '#151a3a' : '#5a2e64'); P.rect(x, y + hh - 3, w, 1, night ? '#2a3260' : '#86406a');   // Rhein
    P.line(x + 22, y + 2, x + 30, y + 10, 'rgba(255,255,255,.3)'); P.line(x + 25, y + 2, x + 32, y + 9, 'rgba(255,255,255,.18)');
    P.rect(x + w / 2, y, 1, hh, '#e9e4dc'); P.rect(x, y + hh / 2, w, 1, '#e9e4dc');
    P.rect(x - 3, y + hh + 2, w + 6, 2, '#d8d2c6'); P.rect(x - 3, y + hh + 4, w + 6, 1, 'rgba(0,0,0,.25)');   // Fensterbank
  }
  function sign(P, cx, y, str) {
    const b = P.plate(cx, y, str, { bg: '#fbf3ec', border: OUT, color: KMW_RED });
    P.rect(b[0] + 1, b[3] - 2, b[2] - b[0] - 2, 1, '#e8dccd');
    P.px(b[0] + 1, b[1] + 1, '#9aa3ad'); P.px(b[2] - 2, b[1] + 1, '#9aa3ad');
    return b;
  }
  function garland(P, t) {
    const cols = [KMW_RED, '#ffffff', MW_GREY, '#f4d35e'];
    for (let x = 0; x < W; x++) { const y = 4 + Math.round(Math.sin(x / W * Math.PI * 3) ** 2 * 5); P.px(x, y, '#3a2a20');
      if (x % 10 === 0) { const sw = blinkT(t + x / 37, 1.5); P.poly([[x, y], [x + 6, y], [x + 3 + sw, y + 6]], cols[(x / 10) % 4]); P.px(x + 1, y + 1, 'rgba(255,255,255,.35)'); } }
  }
  function confetti(P, t) {
    const cols = [KMW_RED, '#f4d35e', '#4cc9f0', '#95e06c', '#f78fb3', '#ffffff'];
    for (let i = 0; i < 28; i++) {
      const x = (i * 53 % W + Math.sin(t * 2 + i) * 3) | 0, y = ((i * 29 + t * 14) % (FLOOR - 10) + 10) | 0;
      P.rect(x, y, (i + Math.floor(t * 4)) % 2 ? 2 : 1, (i + Math.floor(t * 4)) % 2 ? 1 : 2, cols[i % cols.length]);
    }
  }
  function shadow(P, x, w) { P.ellipse(x, FEET, w || 10, 2, 'rgba(40,20,30,.35)'); P.ellipse(x, FEET, (w || 10) - 4, 1, 'rgba(30,10,20,.25)'); }
  function plant(P, x, y) {
    P.ellipse(x, y, 6, 1, 'rgba(30,10,20,.3)');
    P.rect(x - 5, y - 8, 11, 2, '#d4833a'); P.rect(x - 4, y - 6, 9, 6, '#b5651d'); P.rect(x - 4, y - 6, 2, 6, '#9a541a'); P.rect(x + 3, y - 6, 1, 6, '#d4833a');
    P.rect(x - 3, y - 8, 7, 1, '#4a3020');
    P.line(x, y - 8, x, y - 17, '#2f6b3a');
    [[-5, -14, 0], [0, -19, 1], [4, -14, 0], [-2, -11, 1], [3, -10, 0], [-6, -9, 1]].forEach(([dx, dy, k]) => { P.ellipse(x + dx, y + dy, 3, 2, k ? '#3f8f4f' : '#357a43'); P.px(x + dx + 1, y + dy - 1, '#6fc27a'); });
  }
  /** Bilderrahmen; kind 'old' = Sepia-Foto vom alten Kraftwerk, sonst Foto vom Kraftwerk heute. */
  function photo(P, x, y, w, hh, kind) {
    P.rect(x + 1, y + hh + 1, w, 1, 'rgba(0,0,0,.3)');
    P.rect(x - 1, y - 1, w + 2, hh + 2, OUT); P.rect(x, y, w, hh, '#c9a36a'); P.rect(x + 1, y + 1, w - 2, hh - 2, '#fbf3ec');
    const ix = x + 2, iy = y + 2, iw = w - 4, ih = hh - 4;
    if (kind === 'old') { P.rect(ix, iy, iw, ih, '#d9c7a0'); P.rect(ix + 2, iy + 1, 2, ih - 1, '#6b5a40'); P.rect(ix + 6, iy + 3, 2, ih - 3, '#6b5a40'); P.rect(ix + 1, iy + ih - 4, iw - 2, 4, '#6b5a40'); P.px(ix + 3, iy, '#a08a66'); }
    else { P.rect(ix, iy, iw, ih, '#8fd3ff'); P.rect(ix, iy + ih - 2, iw, 2, '#6fbf4f'); P.rect(ix + 2, iy + 1, 2, ih - 3, '#efc9a8'); P.rect(ix + 1, iy + ih - 5, iw - 3, 4, '#c99a86'); P.px(ix + 2, iy, KMW_RED); P.rect(ix + iw - 2, iy + 2, 1, ih - 4, '#f4f6f7'); }
  }
  /** KMW-Kaffeebecher. */
  function mug(P, x, y) {
    P.rect(x - 1, y - 1, 7, 7, OUT); P.rect(x, y, 5, 5, '#ffffff'); P.rect(x, y, 5, 1, '#6d4430'); P.rect(x + 5, y + 1, 2, 3, OUT); P.px(x + 5, y + 2, '#ffffff');
    P.px(x + 1, y + 2, KMW_RED); P.px(x + 3, y + 2, MW_GREY); P.rect(x, y + 4, 5, 1, '#e4ddcf');
  }
  /** Windrad, Fuß bei (x, y). */
  function turbine(P, x, y, hgt, t, c) {
    c = c || '#f4f6f7';
    P.rect(x, y - hgt, 1, hgt, c); P.rect(x - 1, y - Math.round(hgt * 0.45), 1, Math.round(hgt * 0.45), dark(c)); P.rect(x + 1, y - Math.round(hgt * 0.3), 1, Math.round(hgt * 0.3), c);
    const hx = x, hy = y - hgt, L = Math.round(hgt * 0.5), a = (t || 0) * 2.4;
    for (let k = 0; k < 3; k++) { const an = a + k * 2.094; P.line(hx, hy, Math.round(hx + Math.cos(an) * L), Math.round(hy + Math.sin(an) * L), c); }
    P.rect(hx - 1, hy - 1, 3, 2, c); P.px(hx + 1, hy - 1, KMW_RED);
  }
  /** Kraftwerk der KMW als ferne Silhouette am Horizont (Fuß bei y). */
  function skyline(P, x, y, c, t) {
    P.rect(x, y - 9, 30, 9, c); P.rect(x + 4, y - 26, 3, 17, c); P.rect(x + 17, y - 20, 2, 11, c); P.rect(x + 30, y - 5, 12, 5, c); P.rect(x + 22, y - 13, 7, 4, c);
    P.px(x + 5, y - 27, blinkT(t) ? '#ff3b30' : c); P.px(x + 17, y - 21, blinkT(t) ? c : '#ff3b30');
    for (let k = 0; k < 3; k++) { const ph = ((t || 0) * 0.3 + k / 3) % 1; P.disc(Math.round(x + 5 - ph * 8), Math.round(y - 29 - ph * 10), 1 + Math.round(ph * 2), 'rgba(255,255,255,.55)'); }
  }
  function balloon(P, x, y, c, t) {
    const b = Math.round(Math.sin((t || 0) * 2 + x) * 1);
    P.line(x, y + 7 + b, x + (x % 3) - 1, FLOOR - 10, '#9aa3ad');
    P.disc(x, y + b, 5, OUT); P.disc(x, y + b, 4, c); P.rect(x - 2, y - 2 + b, 2, 2, 'rgba(255,255,255,.6)'); P.rect(x - 1, y + 5 + b, 3, 2, c);
  }
  /** Draußen: geditherter Himmel, Hügel, Wiese mit Grasbüscheln und Blumen. opts: hills, skyline:[x,c], turbines:[[x,h]], t */
  function outdoor(P, sky, grass, opts) {
    opts = opts || {};
    sky = sky || ['#4aa8eb', '#5ab8f5', '#6ec6ff', '#8fd3ff', '#b5e3ff', '#d7f0ff'];
    const band = (FLOOR - 4) / sky.length;
    for (let i = 0; i < sky.length; i++) { const y0 = Math.round(i * band), y1 = Math.round((i + 1) * band); P.rect(0, y0, W, y1 - y0, sky[i]); if (i + 1 < sky.length) dither(P, 0, y1 - 1, W, 1, sky[i + 1]); }
    grass = grass || '#6fbf4f';
    if (opts.hills !== false) {
      const hc = opts.hillColor || '#9cc9a6';
      for (let x = 0; x < W; x++) { const hh = 7 + Math.round(Math.sin(x / 23) * 3 + Math.sin(x / 9 + 1) * 1.5); P.rect(x, FLOOR - 4 - hh, 1, hh, hc); P.px(x, FLOOR - 4 - hh, lite(hc)); }
    }
    if (opts.skyline) skyline(P, opts.skyline[0], FLOOR - 6, opts.skyline[1] || '#8aa3b8', opts.t);
    (opts.turbines || []).forEach(([tx, th]) => turbine(P, tx, FLOOR - 8, th, (opts.t || 0) + tx / 50, '#eef3f7'));
    P.rect(0, FLOOR - 4, W, H - FLOOR + 4, grass); P.rect(0, FLOOR - 4, W, 1, lite(grass)); dither(P, 0, FLOOR - 3, W, 1, lite(grass));
    for (let i = 0; i < 46; i++) { const x = (i * 47) % W, y = FLOOR - 1 + (i * 13) % (H - FLOOR); P.px(x, y, dark(grass)); P.px(x + 1, y - 1, dark(grass)); if (i % 7 === 0) P.px(x + 3, y, ['#ffffff', '#f4d35e', '#ff8fb1', KMW_RED][i % 4]); }
    dither(P, 0, H - 3, W, 3, dark(grass));
  }
  function cloud(P, x, y, w) {
    P.rect(x, y, w, 4, '#ffffff'); P.rect(x + 3, y - 3, w - 8, 3, '#ffffff'); P.rect(x + 6, y - 5, w - 16, 2, '#ffffff');
    P.rect(x + 1, y + 4, w - 2, 1, '#dfeefa'); dither(P, x + 2, y + 3, w - 4, 1, '#e8f3fb');
  }
  function sun(P, x, y) { dither(P, x - 10, y - 10, 21, 21, 'rgba(255,240,170,.35)'); P.disc(x, y, 7, '#ffe066'); P.disc(x - 2, y - 2, 4, '#fff3b0'); }
  /** Leichte Vignette am Bildrand. */
  function vignette(P) {
    [.26, .15, .07].forEach((a, i) => { const c = 'rgba(15,8,25,' + a + ')'; P.rect(i, i, W - 2 * i, 1, c); P.rect(i, H - 1 - i, W - 2 * i, 1, c); P.rect(i, i + 1, 1, H - 2 - 2 * i, c); P.rect(W - 1 - i, i + 1, 1, H - 2 - 2 * i, c); });
  }
  function table(P, x, y, w, cloth) {
    P.rect(x + 1, FLOOR + 1, w, 2, 'rgba(30,10,20,.25)');
    P.rect(x - 1, y - 1, w + 2, 4, OUT); P.rect(x, y, w, 2, '#8d5a3b'); P.rect(x, y, w, 1, '#a0694a');
    P.rect(x + 1, y + 3, 2, FLOOR - y - 2, '#5d4037'); P.rect(x + w - 3, y + 3, 2, FLOOR - y - 2, '#5d4037');
    if (cloth) { P.rect(x - 1, y, w + 2, 6, '#fbf8f1'); P.rect(x - 1, y + 5, w + 2, 1, KMW_RED); for (let k = x; k < x + w; k += 4) P.px(k, y + 6, '#fbf8f1'); P.rect(x - 1, y, w + 2, 1, '#ffffff'); }
  }

  /* ---------- Szenen ---------- */
  const A = (...o) => Object.assign({}, ...o);
  const SCENES = {
    /* Abschlussprüfung: Übergabe der Urkunde */
    m1(ctx, P, t) {
      room(P, '#3d4f73', { lamps: [44, 156] });
      garland(P, t);
      sign(P, 100, 13, 'ABSCHLUSS GESCHAFFT');
      logoPlate(P, 26, 24, 2);
      photo(P, 160, 22, 18, 14);
      // Tisch mit Tischdecke, Pokal, Geschenk, Sektgläsern
      table(P, 146, 52, 40, true);
      P.rect(158, 43, 9, 7, '#f1c40f'); P.rect(160, 50, 5, 2, '#d4ac0d'); P.rect(159, 52, 7, 1, '#b7950b'); P.rect(157, 44, 1, 3, '#f1c40f'); P.rect(167, 44, 1, 3, '#f1c40f');
      P.rect(159, 44, 2, 5, '#fff3b0'); P.rect(165, 44, 1, 6, '#c29d0b'); P.px(162, 46, KMW_RED);
      P.rect(171, 45, 9, 7, OUT); P.rect(172, 46, 7, 6, KMW_RED); P.rect(175, 46, 1, 6, '#f4f6f7'); P.rect(172, 48, 7, 1, '#f4f6f7'); P.px(174, 44, '#f4f6f7'); P.px(176, 44, '#f4f6f7');
      [150, 154].forEach(x => { P.rect(x, 46, 2, 3, 'rgba(255,240,170,.85)'); P.px(x, 46, '#ffffff'); P.rect(x + 0, 49, 1, 2, '#e9e4dc'); P.rect(x - 1, 51, 3, 1, '#e9e4dc'); });
      plant(P, 14, FLOOR);
      shadow(P, 70); shadow(P, 112);
      fig(ctx, 70, FEET, A(MEISTER, { badge: true, arms: { r: 'give' } }));
      fig(ctx, 112, FEET, A(AZUBI, { arms: { r: 'give' } }), true);
      // Urkunde mit Logo und Siegel
      P.rect(83, 40, 16, 13, OUT); P.rect(84, 41, 14, 11, '#fbf3ec'); P.rect(84, 41, 14, 1, '#ffffff'); P.rect(85, 42, 12, 9, 'rgba(201,163,106,.18)');
      P.px(86, 43, KMW_RED); P.px(87, 43, MW_GREY); P.px(88, 43, MW_GREY);
      P.rect(86, 45, 9, 1, '#7f8c8d'); P.rect(86, 47, 6, 1, '#b0b8c0'); P.rect(86, 49, 4, 1, '#b0b8c0');
      P.disc(95, 49, 2, '#d4ac0d'); P.px(95, 49, '#fff3b0'); P.px(94, 52, KMW_RED); P.px(96, 52, KMW_RED); P.px(94, 53, KMW_RED);
      if (blinkT(t, 3)) { P.px(80, 38, '#fff3b0'); P.px(101, 37, '#fff3b0'); }
      confetti(P, t);
    },
    /* Festanstellung: Handschlag über dem Vertrag */
    m2(ctx, P, t) {
      room(P, '#4a5d52', { window: [150, 12], t, lamps: [40, 120] });
      sign(P, 62, 8, 'WILLKOMMEN IM TEAM');
      // Poster „95 Jahre KMW“
      P.rect(15, 20, 24, 32, OUT); P.rect(16, 21, 22, 30, '#ffffff'); P.rect(16, 21, 22, 3, KMW_RED);
      P.text(20, 26, '95', KMW_RED, 2); P.text(18, 37, 'JAHRE', MW_GREY); logo(P, 20, 44);
      P.rect(16, 50, 22, 1, '#e4ddcf'); P.px(26, 19, '#9aa3ad');
      plant(P, 192, FLOOR);
      shadow(P, 81); shadow(P, 119);
      fig(ctx, 81, FEET, A(HR, { badge: true, arms: { r: 'give' } }));
      fig(ctx, 119, FEET, A(ME, { badge: true, arms: { r: 'give' } }), true);
      // Schreibtisch mit Schubladen
      P.rect(78, 57, 44, 3, OUT); P.rect(79, 57, 42, 2, '#8d5a3b'); P.rect(79, 57, 42, 1, '#a0694a');
      P.rect(80, 60, 40, 11, '#6d4430'); P.rect(80, 60, 40, 1, '#4f3022'); P.rect(80, 60, 1, 11, '#5a3826'); P.rect(119, 60, 1, 11, '#87563c');
      P.rect(82, 62, 16, 4, '#7a4c35'); P.rect(102, 62, 16, 4, '#7a4c35'); P.rect(89, 63, 3, 1, '#d4ac0d'); P.rect(109, 63, 3, 1, '#d4ac0d');
      P.rect(80, 71, 40, 1, 'rgba(30,10,20,.35)');
      // Vertrag, Füller, Werksausweis, KMW-Tasse
      P.rect(85, 52, 13, 5, OUT); P.rect(86, 53, 11, 4, '#fbf3ec'); P.rect(87, 54, 6, 1, '#7f8c8d'); P.line(88, 56, 94, 55, '#2e6fb5'); P.px(95, 54, KMW_RED);
      P.line(97, 51, 101, 55, OUT); P.px(101, 55, '#d4ac0d'); P.px(97, 51, '#d4ac0d');
      P.rect(103, 52, 9, 6, OUT); P.rect(104, 53, 7, 4, '#f4f6f7'); P.rect(104, 53, 7, 1, KMW_RED); P.rect(105, 54, 2, 2, '#c98468'); P.rect(108, 55, 2, 1, '#7f8c8d');
      mug(P, 114, 51);
      const b = blinkT(t);
      P.rect(97, 28 - b, 2, 1, KMW_RED); P.rect(101, 28 - b, 2, 1, KMW_RED); P.rect(96, 29 - b, 8, 2, KMW_RED); P.rect(97, 31 - b, 6, 1, KMW_RED); P.rect(98, 32 - b, 4, 1, KMW_RED); P.rect(99, 33 - b, 2, 1, KMW_RED); P.px(97, 29 - b, '#ff8a8a');
    },
    /* Fachexpertin/Fachexperte: Vortrag mit KI-Architektur am Board, Publikum von hinten */
    m3x(ctx, P, t) {
      room(P, '#2f3e5c', { lamps: [26, 120] });
      const bx = 74, by = 8, bw = 90, bh = 46;
      P.rect(bx + 2, by + bh + 3, bw, 1, 'rgba(0,0,0,.3)');
      P.rect(bx - 2, by - 2, bw + 4, bh + 4, OUT); P.rect(bx - 1, by - 1, bw + 2, bh + 2, '#b0b8c0'); P.rect(bx, by, bw, bh, '#f4f6f7');
      P.rect(bx, by, bw, 1, '#ffffff'); P.line(bx + 50, by + 2, bx + 62, by + 14, 'rgba(255,255,255,.9)');
      // KI-Chip → Pfeil → Lernkurve: bewusst einfach, damit es in der kleinen Darstellung lesbar bleibt
      kiChip(P, bx + 20, by + 24, t);
      arrowR(P, bx + 36, by + 23, blinkT(t, 2) ? '#e30613' : '#9aa3ad');
      P.rect(bx + 54, by + 8, 1, 32, '#7f8c8d'); P.rect(bx + 54, by + 40, 30, 1, '#7f8c8d');
      for (let k = 0; k < 28; k++) { const yy = by + 38 - Math.round(28 * (1 - Math.exp(-k / 8))); P.rect(bx + 56 + k, yy, 1, 2, KMW_RED); }
      P.rect(bx + 82, by + 9, 3, 3, '#ffd166');
      logo(P, bx + bw - 15, by + 2);
      P.rect(bx + 2, by + bh, bw - 4, 2, '#9aa3ad'); P.rect(bx + 10, by + bh - 1, 4, 1, KMW_RED); P.rect(bx + 16, by + bh - 1, 4, 1, '#2e6fb5');   // Stiftablage
      P.rect(bx + bw / 2 - 1, by + bh + 2, 2, FLOOR - by - bh - 2, '#4a3a5c');
      shadow(P, 52);
      fig(ctx, 52, FEET, A(ME, { glasses: true, hair: '#2b1d14', badge: true, arms: { r: 'point' } }));
      // Stehtisch mit Laptop (KMW-Aufkleber) und Wasserflasche
      P.rect(10, 43, 26, 3, OUT); P.rect(11, 43, 24, 2, '#6d4c41'); P.rect(11, 43, 24, 1, '#8d6e63'); P.rect(21, 46, 3, 24, '#5d4037'); P.rect(15, 69, 15, 1, '#5d4037');
      P.rect(14, 35, 15, 9, OUT); P.rect(15, 36, 13, 7, '#4cc9f0'); P.rect(17, 38, 7, 1, '#e6fbff'); P.rect(17, 40, 5, 1, '#e6fbff'); P.rect(13, 43, 17, 1, '#9aa3ad');
      P.rect(31, 36, 3, 7, '#8fd3ff'); P.rect(31, 35, 3, 1, '#2e6fb5'); P.px(31, 38, '#ffffff');
      // Glühbirne
      const glow = blinkT(t) ? '#fff3b0' : '#ffd166';
      dither(P, 32, 12, 13, 13, 'rgba(255,240,170,.35)');
      P.disc(38, 18, 5, OUT); P.disc(38, 18, 4, glow); P.rect(36, 23, 5, 3, '#9aa3ad'); P.rect(36, 24, 5, 1, '#6d7580'); P.px(37, 16, '#ffffff');
      P.px(31, 11, glow); P.px(45, 11, glow); P.px(29, 18, glow); P.px(47, 18, glow);
      // Publikum von hinten
      [[104, '#7a4a28', '#27ae60'], [134, '#1e1410', '#8e44ad'], [164, '#c0703a', KMW_RED]].forEach(([x, hair, body]) => {
        P.rect(x - 10, 74, 20, 10, OUT); P.rect(x - 9, 75, 18, 9, body); P.rect(x - 9, 75, 18, 1, lite(body)); P.rect(x - 9, 76, 3, 8, dark(body));
        P.disc(x, 70, 5, OUT); P.disc(x, 70, 4, hair); P.rect(x - 2, 67, 3, 1, lite(hair));
      });
    },
    /* Teamleitung: neue Führungskraft mit jubelndem Team */
    m3l(ctx, P, t) {
      room(P, '#5a4a6e', { lamps: [60, 140] });
      garland(P, t);
      sign(P, 100, 13, 'NEUE TEAMLEITUNG');
      // Flipchart mit steigendem Pfeil
      P.rect(164, 26, 26, 30, OUT); P.rect(165, 27, 24, 28, '#fbf3ec'); P.rect(165, 27, 24, 2, '#9aa3ad');
      P.rect(176, 56, 2, 14, '#4a3a5c'); P.line(168, 70, 176, 56, '#4a3a5c'); P.line(186, 70, 178, 56, '#4a3a5c');
      [[168, 48, 4], [174, 42, 10], [180, 36, 16]].forEach(([x, y, hh], i) => { P.rect(x, y + 4, 4, hh, ['#4cc9f0', '#95e06c', '#f4d35e'][i]); P.rect(x + 3, y + 4, 1, hh, 'rgba(0,0,0,.15)'); });
      P.line(167, 46, 187, 31, KMW_RED); P.rect(185, 29, 3, 2, KMW_RED); P.rect(186, 31, 2, 2, KMW_RED);
      logo(P, 167, 31 - 0);
      // Luftballons in KMW-Farben
      balloon(P, 14, 26, KMW_RED, t); balloon(P, 24, 22, '#ffffff', t); balloon(P, 20, 34, MW_GREY, t);
      const jump = blinkT(t, 3);
      shadow(P, 98, 13);
      fig(ctx, 98, FEET - 5, A(CHEF, { badge: false, arms: { r: 'up' } }));
      // Podest mit Logo
      P.rect(81, FEET - 5, 34, 10, OUT); P.rect(82, FEET - 4, 32, 9, '#6d4c41'); P.rect(82, FEET - 4, 32, 1, '#a0694a'); P.rect(82, FEET - 4, 2, 9, '#5a3d33');
      { const lw = P.textWidth('KMW') + 1, lx = Math.round(98 - (lw + 4) / 2); P.rect(lx - 1, FEET - 3, lw + 6, 8, '#3e2a22'); P.rect(lx, FEET - 2, lw + 4, 7, '#ffffff'); logo(P, lx + 2, FEET - 1); }
      shadow(P, 40); shadow(P, 64); shadow(P, 136);
      fig(ctx, 40, FEET - jump, A(AZUBI, { helmet: null, arms: { l: 'up', r: 'up' } }));
      fig(ctx, 64, FEET - (1 - jump), A(HR, { body: '#8e44ad', pants: '#2c3e50', hair: '#c0703a', badge: true, arms: { r: 'up' } }));
      fig(ctx, 136, FEET - jump, A(ME, { body: '#27ae60', hair: '#1e1410', arms: { l: 'up', r: 'up' } }), true);
      confetti(P, t);
    },
    /* Wissensübergabe: Ordner „KI“ an die nächste Generation */
    m4(ctx, P, t) {
      room(P, '#4d5b6a', { window: [154, 12], t, lamps: [64, 130], outlet: 48 });
      sign(P, 96, 8, 'WISSEN WEITERGEBEN');
      // Regal mit beschrifteten Ordnern, Helm obenauf
      P.rect(9, 23, 34, 48, 'rgba(0,0,0,.25)');
      P.rect(7, 21, 34, 49, OUT); P.rect(8, 22, 32, 47, '#8d6e63'); P.rect(8, 22, 2, 47, '#6d5047');
      [35, 51].forEach(y => { P.rect(8, y, 32, 2, '#6d4c41'); P.rect(8, y, 32, 1, '#a1887f'); });
      const fc = ['#2e6fb5', KMW_RED, '#27ae60', '#f39c12', '#8e44ad', MW_GREY, '#f4d35e'];
      for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { const c = fc[(k + r * 2) % 7], x = 10 + k * 5, y = 24 + r * 16, tilt = (r === 2 && k === 5);
        if (tilt) { P.poly([[x, y + 11], [x + 4, y + 11], [x + 7, y + 1], [x + 3, y + 1]], c); continue; }
        P.rect(x, y, 4, 11, c); P.rect(x + 3, y, 1, 11, dark(c)); P.rect(x + 1, y + 3, 2, 3, '#f4f1e6'); P.disc(x + 2, y + 8, 1, '#f4f1e6'); }
      P.rect(10, 17, 14, 3, '#f4f6f7'); P.rect(11, 15, 10, 2, '#f4f6f7'); P.rect(8, 19, 18, 1, '#dfe6ee'); P.rect(13, 16, 2, 2, KMW_RED); P.rect(18, 15, 2, 1, '#ffffff'); P.rect(8, 20, 18, 1, 'rgba(0,0,0,.25)');   // Helm
      photo(P, 50, 20, 16, 14, 'old'); P.text(51, 37, '1931', '#e9e4dc');
      // Abschiedstisch mit Torte
      table(P, 122, 54, 28, true);
      P.rect(127, 46, 16, 8, OUT); P.rect(128, 47, 14, 7, '#fbf3ec'); P.rect(128, 50, 14, 1, KMW_RED); P.rect(128, 47, 14, 1, '#ffffff');
      P.rect(134, 42, 1, 5, '#f4d35e'); P.px(134, 41 - blinkT(t, 4), '#ff8c42'); P.px(134, 40, blinkT(t, 4) ? '#fff3b0' : '#ff8c42');
      shadow(P, 76); shadow(P, 112);
      fig(ctx, 76, FEET, A(MEISTER, { helmet: null, badge: true, arms: { r: 'give' } }));
      fig(ctx, 112, FEET, A(AZUBI, { helmet: null, badge: true, arms: { r: 'give' } }), true);
      // dicker Ordner „KI“
      P.rect(87, 36, 15, 18, OUT); P.rect(88, 37, 13, 16, '#2e6fb5'); P.rect(88, 37, 2, 16, '#1f4f86'); P.rect(100, 37, 1, 16, '#5a9be0');
      P.rect(90, 39, 9, 7, '#f4f1e6'); P.text(91, 40, 'KI', '#2e6fb5'); P.disc(95, 49, 1, '#f4f1e6');
      // Glühbirne
      const glow = blinkT(t) ? '#fff3b0' : '#ffd166';
      dither(P, 88, 20, 15, 14, 'rgba(255,240,170,.35)');
      P.disc(95, 26, 4, OUT); P.disc(95, 26, 3, glow); P.rect(93, 30, 5, 3, '#9aa3ad'); P.px(94, 24, '#ffffff');
      P.px(89, 21, glow); P.px(101, 21, glow); P.px(88, 27, glow); P.px(102, 27, glow);
      // Gießkanne und Gartenzwerg: Der Schrebergarten wartet
      P.rect(178, 62, 11, 8, OUT); P.rect(179, 63, 9, 7, '#27ae60'); P.rect(179, 63, 9, 1, '#58d68d'); P.line(189, 65, 194, 60, '#27ae60'); P.rect(193, 58, 3, 3, '#27ae60'); P.rect(182, 60, 4, 1, '#1e8449');
      P.poly([[164, 61], [168, 52], [172, 61]], KMW_RED); P.rect(165, 61, 7, 3, '#f0b38f'); P.rect(165, 63, 7, 3, '#f4f6f7'); P.rect(165, 66, 7, 4, '#2e6fb5'); P.px(166, 62, OUT); P.px(170, 62, OUT);
    }
  };

  /** Liefert ein Canvas-Element mit animierter Szene für den Meilenstein. key: m1, m2, m3x, m3l, m4 */
  function canvas(key, opts) {
    opts = opts || {};
    const draw = SCENES[key]; if (!draw) return null;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'scene-canvas';
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', LABELS[key]);
    const ctx = cv.getContext('2d'), P = PX.create(ctx);
    const paint = tt => { NOW = tt; ctx.clearRect(0, 0, W, H); draw(ctx, P, tt, opts.data); vignette(P); NOW = 0; };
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
    m3x: 'Vortrag vor einem Board: ein KI-Chip und eine steil ansteigende Lernkurve.',
    m3l: 'Die neue Teamleitung auf einem Podest, das Team jubelt.',
    m4: 'Der erfahrene Kollege übergibt einem jungen Kollegen einen dicken Wissensordner.'
  };

  const CAPTIONS = { m1: 'Abschluss geschafft', m2: 'Festanstellung', m3x: 'Fachexpertin/-experte', m3l: 'Teamleitung', m4: 'Wissen übergeben' };

  /** Kind (ca. 26 px), Füße bei (x, y). */
  function kid(P, x, y, o) {
    const parts = [], R = (dx, dy, w, hh, c) => parts.push([x + dx, y + dy, w, hh, c]);
    R(-4, -3, 3, 3, '#3b2a24'); R(1, -3, 3, 3, '#3b2a24');
    R(-4, -10, 3, 7, o.pants); R(1, -10, 3, 7, o.pants);
    R(-5, -19, 10, 10, o.body);
    if (o.up) { R(-7, -27, 2, 9, o.body); R(5, -27, 2, 9, o.body); R(-7, -29, 2, 2, S); R(5, -29, 2, 2, S); }
    else { R(-7, -18, 2, 7, o.body); R(5, -18, 2, 7, o.body); R(-7, -11, 2, 2, S); R(5, -11, 2, 2, S); }
    R(-4, -27, 8, 8, S); R(-4, -28, 8, 2, o.hair);
    parts.forEach(([px, py, w, hh]) => P.rect(px - 1, py - 1, w + 2, hh + 2, OUT));
    parts.forEach(([px, py, w, hh, c]) => P.rect(px, py, w, hh, c));
    P.rect(x - 4, y - 27, 1, 3, o.hair); if (o.pigtails) { P.rect(x - 6, y - 26, 2, 3, o.hair); P.rect(x + 4, y - 26, 2, 3, o.hair); }
    P.px(x - 2, y - 23, OUT); P.px(x + 2, y - 23, OUT); P.rect(x - 1, y - 21, 3, 1, '#a0523d'); P.px(x - 3, y - 22, '#f08a8a'); P.px(x + 3, y - 22, '#f08a8a');
    P.rect(x + 4, y - 18, 1, 8, lite(o.body));
  }
  function heart(P, x, y, c) { c = c || KMW_RED; P.rect(x + 1, y, 2, 1, c); P.rect(x + 5, y, 2, 1, c); P.rect(x, y + 1, 8, 2, c); P.rect(x + 1, y + 3, 6, 1, c); P.rect(x + 2, y + 4, 4, 1, c); P.rect(x + 3, y + 5, 2, 1, c); }

  /** Weitere Szenen registrieren, z. B. für Lebensereignisse (Schlüssel = Karten-ID). */
  function register(key, draw, label) { SCENES[key] = draw; LABELS[key] = label; }
  /** Zeichnet eine Szene zu einem festen Zeitpunkt (für Export und Prüfungen). */
  function paintAt(key, ctx, t, data) { const P = PX.create(ctx); NOW = t || 0; ctx.clearRect(0, 0, W, H); SCENES[key](ctx, P, t, data); vignette(P); NOW = 0; }
  const has = key => !!SCENES[key];
  const kit = { figure, fig, kid, room, outdoor, cloud, sun, heart, window_, sign, garland, confetti, shadow, plant, lite, dark,
    logo, logoPlate, kiChip, arrowR, dither, lamp, photo, mug, turbine, skyline, balloon, table, MW_GREY, A, live, bubble,
    W, H, FLOOR, FEET, OUT, S, KMW_RED, AZUBI, MEISTER, HR, CHEF, ME };

  FA.ui.scenes = { canvas, register, paintAt, has, kit, W, H, CAPTIONS, LABELS, keys: Object.keys(SCENES), list: () => Object.keys(SCENES) };
})(globalThis);
