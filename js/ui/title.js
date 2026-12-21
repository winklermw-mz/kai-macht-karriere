/* Kai macht Karriere – Titelbild: Sonnenuntergang über der Ingelheimer Aue, Mainzer Silhouette,
   Kraftwerk und zwei Arbeiter (Azubi und erfahrener Kollege).
   Pixelart in 768×432 px (doppelte Auflösung gegenüber der ersten Fassung), ganzzahlig skaliert.
   Unbewegte Ebenen werden einmal in Offscreen-Canvas gezeichnet; pro Bild kommen nur Wolken,
   Wasser, Dampf, Drohne, Vögel und Rotorblätter dazu. */
(function (root) {
  'use strict';
  const FA = root.FA;
  const { h, reducedMotion } = FA.ui;
  const PX = FA.pixel;
  const W = 768, H = 432, HZ = 264, GY = 352;   // Horizont, Werksboden
  const OUTC = '#1d1030', KMW_RED = '#e30613', KMW_GREY = '#4d4d4d';   // Markenrot laut kmw-ag.de
  const shade = PX.shade;

  const SKY = ['#241640', '#33204f', '#4a2860', '#6b2f6a', '#923a69', '#b94a62', '#d95e55', '#ec7a4c', '#f59a4a', '#fbbd5c', '#ffd77d'];
  function hash(a, b) { let x = (a * 374761393 + b * 668265263) | 0; x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; }
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const hex2 = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };

  /* ---------- Himmel, Sonne, Sterne (statisch) ---------- */
  function sky(P, ctx) {
    // Verlauf in 11 Farbstufen, Übergänge mit 4×4-Bayer-Dithering über je 8 Zeilen
    const img = ctx.getImageData(0, 0, W, HZ), d = img.data, band = HZ / (SKY.length - 1);
    const cols = SKY.map(hex2);
    for (let y = 0; y < HZ; y++) {
      const f = y / band, i = Math.min(SKY.length - 2, Math.floor(f)), frac = f - i;
      for (let x = 0; x < W; x++) {
        const c = frac * 16 > BAYER[y & 3][x & 3] + 0.5 ? cols[i + 1] : cols[i], o = (y * W + x) * 4;
        d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    for (let i = 0; i < 90; i++) {
      const x = Math.floor(hash(i, 1) * W), y = Math.floor(hash(i, 2) * 70);
      if (i % 9 === 0) { P.px(x, y, '#ffffff'); P.px(x - 1, y, '#9f8cc0'); P.px(x + 1, y, '#9f8cc0'); P.px(x, y - 1, '#9f8cc0'); P.px(x, y + 1, '#9f8cc0'); }
      else P.px(x, y, i % 4 ? '#6d5a8c' : '#c9b8f0');
    }
  }
  function sun(P) {
    const cx = 584, cy = HZ - 8, r = 56;
    // Lichthof in zwei geditherten Ringen
    for (let y = cy - r - 18; y < cy + 6; y++) for (let x = cx - r - 18; x <= cx + r + 18; x++) {
      const dd = Math.hypot(x - cx, y - cy);
      if (dd > r && dd < r + 18 && ((x + y) & 1) === 0 && dd < r + 6 + (BAYER[y & 3][x & 3] * 0.8)) P.px(x, y, 'rgba(255,200,120,.55)');
    }
    P.disc(cx, cy, r + 4, '#ffb560'); P.disc(cx, cy, r, '#ffe38f');
    P.disc(cx - 12, cy - 16, r - 22, '#fff1b8'); P.disc(cx - 18, cy - 22, r - 40, '#fffbe6');
    // Retro-Streifen im unteren Teil, nach unten breiter
    [14, 24, 32, 40, 46, 51].forEach((k, i) => P.rect(cx - r - 4, cy + k - 8, 2 * r + 9, 1 + Math.floor(i / 2), SKY[Math.min(SKY.length - 1, 8 + (i % 3))]));
  }

  /* ---------- Mainzer Silhouette (statisch) ---------- */
  function mainz(P) {
    const C = '#4a2a5c', D = '#3a2050', L = '#5a3468', base = HZ;
    // Häuserzeile mit Giebeln, Gauben und einzelnen erleuchteten Fenstern
    for (let x = 0; x < 472;) {
      const w = 10 + Math.floor(hash(x, 8) * 10), hg = 8 + Math.floor(hash(x, 7) * 14), c = hash(x, 9) < 0.5 ? C : D;
      P.rect(x, base - hg, w, hg, c);
      if (hash(x, 3) < 0.5) P.poly([[x, base - hg], [x + w / 2, base - hg - 6], [x + w, base - hg]], c);
      if (hash(x, 5) < 0.3) P.rect(x + 2, base - hg - 3, 2, 3, c);                                    // Schornstein
      for (let k = 0; k < 3; k++) if (hash(x, 10 + k) < 0.22) P.rect(x + 2 + k * 4, base - hg + 4 + (k % 2) * 4, 2, 2, hash(x, 20 + k) < 0.5 ? '#ffcf6a' : '#ff9f5a');
      x += w + (hash(x, 6) < 0.2 ? 2 : 0);
    }
    // Christuskirche: Kuppel mit Rippen, Laterne, Ecktürme
    P.rect(92, base - 28, 36, 28, C); P.rect(100, base - 38, 20, 10, C);
    P.disc(110, base - 42, 14, C); P.rect(96, base - 42, 29, 6, C);
    for (let k = -2; k <= 2; k++) P.line(110 + k * 4, base - 54 + Math.abs(k) * 2, 110 + k * 6, base - 38, L);
    P.rect(107, base - 64, 6, 10, C); P.disc(110, base - 66, 3, C); P.rect(109, base - 72, 2, 6, C); P.px(110, base - 73, '#ffcf6a');
    [84, 130].forEach(x => { P.rect(x, base - 36, 6, 36, C); P.poly([[x - 1, base - 36], [x + 3, base - 44], [x + 7, base - 36]], C); });
    for (let k = 0; k < 4; k++) P.rect(96 + k * 8, base - 20, 2, 5, '#ffcf6a');
    // Dom St. Martin: Langhaus, Westturm mit Stufen und Spitze, Vierungsturm, Osttürme
    P.rect(196, base - 28, 92, 28, D); P.poly([[196, base - 28], [242, base - 44], [288, base - 28]], D);
    for (let k = 0; k < 7; k++) { P.rect(204 + k * 11, base - 22, 3, 8, '#5a2f62'); P.px(205 + k * 11, base - 23, '#5a2f62'); }
    P.rect(200, base - 60, 24, 60, D); P.rect(204, base - 76, 16, 16, D); P.rect(206, base - 86, 12, 10, D);
    P.poly([[204, base - 86], [212, base - 112], [220, base - 86]], D); P.px(212, base - 114, '#ffcf6a'); P.px(212, base - 113, '#ffcf6a');
    [[206, base - 52], [216, base - 52], [208, base - 72], [214, base - 72]].forEach(([x, y]) => { P.rect(x, y, 2, 5, '#5a2f62'); P.px(x, y - 1, '#5a2f62'); });
    P.rect(242, base - 48, 16, 20, D); P.poly([[240, base - 48], [250, base - 62], [260, base - 48]], D);
    [272, 292].forEach(x => { P.rect(x, base - 52, 10, 52, D); P.poly([[x - 2, base - 52], [x + 5, base - 72], [x + 12, base - 52]], D); P.rect(x + 4, base - 44, 2, 5, '#5a2f62'); });
    // St. Stephan
    P.rect(376, base - 52, 14, 52, C); P.poly([[374, base - 52], [383, base - 72], [392, base - 52]], C); P.rect(382, base - 44, 2, 6, L);
    // Theodor-Heuss-Brücke mit Bögen und Pfeilern
    P.rect(0, base + 6, 192, 4, D); P.rect(0, base + 6, 192, 1, L);
    for (let i = 0; i < 4; i++) {
      const x0 = i * 48;
      for (let k = 0; k <= 48; k++) { const yy = Math.round(Math.sin(Math.PI * k / 48) * 10); P.rect(x0 + k, base + 6 - yy, 1, 2, D); if (k % 6 === 3) P.rect(x0 + k, base + 7 - yy, 1, yy, D); }
      P.rect(x0, base + 6, 4, 10, D);
    }
  }

  /* ---------- Wasser (dynamisch) ---------- */
  function water(P, t) {
    const cols = ['#5a2e64', '#6e3768', '#86406a', '#9b4a68'];
    for (let y = HZ; y < 364; y++) {
      const f = (y - HZ) / 14, i = Math.min(3, Math.floor(f)), frac = f - i;
      P.rect(0, y, W, 1, cols[i]);
      if (i < 3 && frac > 0.5) for (let x = (y & 1); x < W; x += 2) P.px(x, y, cols[i + 1]);
    }
    // Spiegelung der Brücke
    for (let x = 0; x < 192; x += 2) P.px(x, HZ + 14 + Math.round(Math.sin(t * 2 + x / 9)), '#4a2a5c');
    // Sonnenspiegelung: feine, flimmernde Streifen
    for (let y = HZ + 3; y < 318; y += 2) {
      const w = 12 + Math.round((y - HZ) * 1.8), ph = Math.sin(t * 2 + y * 0.7) * 5;
      for (let k = 0; k < 5; k++) {
        const x = 584 - w / 2 + k * w / 5 + ph + hash(y, k) * 10, ww = Math.max(2, Math.round(w / 9 * (0.6 + hash(y, k + 9))));
        P.rect(x, y, ww, 1, k === 2 ? '#fff1b8' : (k % 2 ? '#ffd77d' : '#f5a35a'));
      }
    }
    for (let i = 0; i < 60; i++) { const x = (hash(i, 3) * W + t * 10) % W, y = HZ + 6 + Math.floor(hash(i, 5) * 48); P.rect(x, y, 4 + (i % 3) * 2, 1, i % 4 ? '#b35d72' : '#cf7a80'); }
  }

  /* ---------- Wolken, Vögel (dynamisch) ---------- */
  function clouds(P, t) {
    [[80, 108, 150, '#c2557a'], [320, 140, 180, '#d86a6a'], [500, 88, 120, '#a74a78'], [660, 176, 100, '#ef8a5a']].forEach(([x, y, w, c], i) => {
      const xx = Math.round((x + t * (3 + i)) % (W + 240)) - 120;
      const dk = shade(c, 0.82), hi = '#ffc08a';
      P.rect(xx + 6, y + 2, w - 12, 4, dk);
      P.rect(xx, y - 2, w, 5, c); P.rect(xx + 14, y - 6, w - 46, 4, c); P.rect(xx + 26, y - 9, w - 80, 3, c);
      P.rect(xx + 28, y - 9, w - 84, 1, hi); P.rect(xx + 16, y - 6, 12, 1, hi); P.rect(xx + 2, y - 2, 12, 1, hi);
      for (let k = xx + 4; k < xx + w - 4; k += 2) P.px(k, y + 3, c);
    });
  }
  function birds(P, t) {
    for (let i = 0; i < 5; i++) {
      const x = Math.round((120 + i * 34 + t * 20) % (W + 80)) - 40, y = Math.round(120 + i * 8 + Math.sin(t * 2 + i) * 3), up = Math.floor(t * 5 + i) % 2;
      const c = '#2a1638';
      P.px(x, y, c); P.px(x, y + 1, c);
      if (up) { P.px(x - 1, y - 1, c); P.px(x - 2, y - 2, c); P.px(x - 3, y - 2, c); P.px(x + 1, y - 1, c); P.px(x + 2, y - 2, c); P.px(x + 3, y - 2, c); }
      else { P.px(x - 1, y, c); P.px(x - 2, y + 1, c); P.px(x - 3, y + 1, c); P.px(x + 1, y, c); P.px(x + 2, y + 1, c); P.px(x + 3, y + 1, c); }
    }
  }

  /* ---------- KMW-Logo, gerastert aus Strichen (20 px hoch, 4 px Strichstärke, geglättete Kanten) ---------- */
  const LOGO_H = 20, STROKE = 2.1;
  const STROKES = {
    K: { w: 16, segs: [[2, 0, 2, 20], [15, 0, 4, 11], [7, 7, 15, 20]] },
    M: { w: 20, segs: [[2, 0, 2, 20], [18, 0, 18, 20], [2, 1, 10, 12], [18, 1, 10, 12]] },
    W: { w: 24, segs: [[1.5, 0, 6.5, 20], [12, 6, 6.5, 20], [12, 6, 17.5, 20], [22.5, 0, 17.5, 20]] }
  };
  function segDist(px, py, [x0, y0, x1, y1]) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy, u = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / l));
    return Math.hypot(px - (x0 + u * dx), py - (y0 + u * dy));
  }
  function logo(P, x, y, measureOnly) {
    let cx = x;
    ['K', 'M', 'W'].forEach((ch, i) => {
      const g = STROKES[ch], col = i === 0 ? KMW_RED : KMW_GREY, soft = i === 0 ? 'rgba(227,6,19,.4)' : 'rgba(77,77,77,.4)';
      if (!measureOnly) for (let r = 0; r < LOGO_H; r++) for (let k = 0; k < g.w; k++) {
        const dd = Math.min(...g.segs.map(s => segDist(k + 0.5, r + 0.5, s)));
        if (dd <= STROKE) P.px(cx + k, y + r, col); else if (dd <= STROKE + 0.7) P.px(cx + k, y + r, soft);
      }
      cx += g.w + 4;
    });
    return cx - x - 4;
  }

  /* ---------- Kraftwerk (statisch) ---------- */
  function bld(P, x, top, w, c, o) {
    o = o || {};
    const hh = GY - top;
    P.rect(x - 1, top - 1, w + 2, hh + 1, OUTC);
    P.rect(x, top, w, hh, c);
    if (o.panels) for (let k = x + o.panels; k < x + w - 3; k += o.panels) P.rect(k, top + 4, 1, hh - 10, shade(c, 0.93));   // Fassadenplatten
    P.rect(x, top, w, 3, shade(c, 1.18)); P.rect(x, top + 3, w, 1, shade(c, 0.85));           // Attika mit Schattenfuge
    P.rect(x, top + 4, 2, hh - 4, shade(c, 0.78));                                             // Schattenkante
    P.rect(x + w - 3, top + 4, 3, hh - 4, shade(c, 1.2)); P.rect(x + w - 1, top + 4, 1, hh - 4, shade(c, 1.32));   // Sonnenkante
    P.rect(x, GY - 6, w, 6, shade(c, 0.7)); P.rect(x, GY - 6, w, 1, shade(c, 0.82));          // Sockel
    return { x, top, w };
  }
  function win(P, x, y, w, hh, on) {
    P.rect(x - 1, y - 1, w + 2, hh + 2, '#6a4a5c');
    P.rect(x, y, w, hh, on ? '#ffd27a' : '#8a6070');
    if (on) { P.rect(x, y, w, 1, '#fff0b8'); P.px(x, y + 1, '#fff0b8'); } else { P.px(x + w - 1, y, '#b08494'); }
    if (w >= 5) P.rect(x + (w >> 1), y, 1, hh, '#6a4a5c');
  }
  function stack(P, cx, top, w0, w1, c) {
    for (let y = top; y < GY; y++) {
      const w = Math.round(w0 + (y - top) / (GY - top) * (w1 - w0)), x = Math.round(cx - w / 2);
      P.rect(x - 1, y, w + 2, 1, OUTC); P.rect(x, y, w, 1, c);
      P.rect(x, y, 2, 1, shade(c, 0.72)); P.px(x + 2, y, shade(c, 0.86));
      P.rect(x + w - 4, y, 3, 1, shade(c, 1.12)); P.px(x + w - 1, y, shade(c, 1.25));
      if ((y - top) % 24 === 20) { P.rect(x, y, w, 3, '#9a7a8e'); P.rect(x, y, w, 1, '#b8949f'); }
      if ((y - top) % 24 === 8 && y < top + 30) P.rect(x, y, w, 4, '#c0392b');
    }
    P.rect(Math.round(cx - w0 / 2) - 1, top - 2, w0 + 2, 2, OUTC);
    [top + 12, top + 68].forEach(y => {   // Bühnen mit Geländer
      const w = Math.round(w0 + (y - top) / (GY - top) * (w1 - w0)) + 8, x = Math.round(cx - w / 2);
      P.rect(x, y, w, 2, '#4a3550'); P.rect(x, y - 5, w, 1, '#4a3550'); for (let k = 0; k <= w; k += 3) P.rect(x + k, y - 5, 1, 5, '#4a3550');
    });
    return [Math.round(cx), top - 2];
  }
  function tank(P, x, top, w) {
    const hh = GY - top;
    P.rect(x - 1, top, w + 2, hh, OUTC);
    for (let k = 0; k < w; k++) { const f = k / (w - 1), c = f < 0.25 ? '#8a6072' : f < 0.55 ? '#b8868a' : f < 0.85 ? '#d8a596' : '#f0c4a8'; P.rect(x + k, top, 1, hh - 6, c); }
    P.rect(x, GY - 6, w, 6, '#7a5262');
    P.ellipse(x + w / 2, top, w / 2 + 1, 4, OUTC); P.ellipse(x + w / 2, top, w / 2, 3, '#e6b7a2'); P.ellipse(x + w / 2 + 3, top - 1, w / 4, 1, '#f8d6c0');
    [16, 36].forEach(dy => P.rect(x, top + dy, w, 2, '#a86a6a'));
    for (let y = top + 4; y < GY - 6; y += 3) { P.rect(x + w - 6, y, 3, 1, '#6d4a5c'); }
    P.rect(x + w - 6, top + 4, 1, hh - 10, '#6d4a5c'); P.rect(x + w - 3, top + 4, 1, hh - 10, '#6d4a5c');
  }
  function plant(P) {
    const steamAt = [];
    // Kaimauer und Werksfläche
    P.poly([[272, GY + 12], [300, GY], [W, GY], [W, H], [272, H]], '#6a4458');
    P.rect(300, GY, W - 300, 2, '#8a5a6a');
    for (let x = 304; x < W; x += 16) P.rect(x, GY + 3, 1, 6, '#5a3a4c');
    // Strommast mit Fachwerk und Leitungen
    const mx = 736, my = GY;
    P.line(mx - 12, my, mx - 2, my - 92, '#3a2850'); P.line(mx + 12, my, mx + 2, my - 92, '#3a2850');
    P.line(mx - 11, my, mx - 1, my - 92, '#3a2850'); P.line(mx + 11, my, mx + 1, my - 92, '#3a2850');
    [-76, -60, -44].forEach(k => { const hw = 18 - (k + 92) / 6; P.rect(mx - hw, my + k, hw * 2 + 1, 2, '#3a2850'); P.rect(mx - hw, my + k + 2, 2, 3, '#7a6a8a'); P.rect(mx + hw - 1, my + k + 2, 2, 3, '#7a6a8a'); });
    for (let k = -92; k < -8; k += 12) { const a = 10 - (k + 92) / 10, b = 10 - (k + 104) / 10; P.line(mx - b, my + k + 12, mx + a, my + k, '#3a2850'); P.line(mx + b, my + k + 12, mx - a, my + k, '#3a2850'); }
    for (let x = mx - 18; x > 640; x -= 2) P.px(x, my - 70 + Math.round(Math.pow((x - (mx - 18)) / 30, 2) * 2), '#3a2850');
    for (let x = mx + 18; x < W; x += 2) P.px(x, my - 70 + Math.round(Math.pow((x - (mx + 18)) / 30, 2) * 2), '#3a2850');
    // Schornsteine
    steamAt.push(stack(P, 572, 124, 16, 24, '#efc9a8'));
    const s2 = stack(P, 700, 172, 12, 18, '#efc9a8');
    P.rect(s2[0] - 6, 172, 13, 7, '#8fbf6a'); P.rect(s2[0] - 6, 172, 13, 2, '#b2db8a'); steamAt.push(s2);
    // Tanks
    tank(P, 396, 292, 32); tank(P, 434, 300, 32);
    // Treppenturm
    const st = bld(P, 600, 232, 18, '#f08a3c');
    for (let y = st.top + 8; y < GY - 12; y += 12) { P.line(st.x + 2, y + 10, st.x + 15, y, '#7a3a1d'); P.line(st.x + 2, y + 11, st.x + 15, y + 1, '#c05a20'); P.rect(st.x + 7, y + 4, 3, 2, '#ffd27a'); }
    // Kesselhaus mit Fensterraster und Lisenen
    const bo = bld(P, 618, 212, 60, '#d7aa8f', { panels: 15 });
    for (let r = 0; r < 9; r++) for (let q = 0; q < 4; q++) win(P, bo.x + 6 + q * 14, bo.top + 12 + r * 14, 6, 6, hash(r, q) < 0.4);
    P.rect(bo.x + 8, bo.top - 8, 16, 6, '#9a8a98'); P.rect(bo.x + 8, bo.top - 8, 16, 1, '#c0b2bc'); P.rect(bo.x + 36, bo.top - 6, 12, 4, '#9a8a98');
    for (let k = 0; k < 4; k++) P.rect(bo.x + 10 + k * 4, bo.top - 6, 1, 4, '#7a6a78');
    // Maschinenhaus mit KMW-Schriftzug
    const ha = bld(P, 460, 272, 140, '#c99a86', { panels: 10 });
    P.poly([[458, 272], [530, 260], [602, 272]], OUTC); P.poly([[462, 271], [530, 262], [598, 271]], '#b08478'); P.line(530, 262, 598, 271, '#d0a090');
    for (let k = 0; k < 12; k++) win(P, ha.x + 7 + k * 11, 280, 8, 5, hash(k, 9) < 0.55);   // Lichtband
    P.rect(ha.x + 4, 290, ha.w - 8, 2, '#a57868');
    [[476, 256], [504, 254], [556, 254]].forEach(([x, y]) => { P.rect(x - 1, y - 1, 13, 8, OUTC); P.rect(x, y, 11, 6, '#9a8a98'); P.rect(x, y, 11, 1, '#c0b2bc'); P.rect(x + 7, y, 4, 6, '#c9a090'); for (let k = 1; k < 7; k += 2) P.rect(x + k, y + 2, 1, 3, '#7a6a78'); });
    const sw = logo(P, 0, 0, true), sx = ha.x + 80 - Math.round(sw / 2);
    P.rect(sx - 8, 294, sw + 16, 34, OUTC); P.rect(sx - 7, 295, sw + 14, 32, '#fbf3ec'); P.rect(sx - 7, 295, sw + 14, 2, '#ffffff'); P.rect(sx + sw + 3, 297, 4, 26, '#efe4d8');
    logo(P, sx, 300);
    P.rect(sx - 7, 322, sw + 14, 5, KMW_RED); P.rect(sx - 7, 322, sw + 14, 1, '#ff4a4a');
    // Rolltor mit Lamellen, Warnstreifen; Tür mit Lampe
    P.rect(ha.x + 10, 302, 28, GY - 308, '#8a6a70');
    for (let y = 304; y < GY - 6; y += 3) { P.rect(ha.x + 10, y, 28, 1, '#7a5a62'); P.rect(ha.x + 10, y + 1, 28, 1, '#9a7a80'); }
    for (let k = 0; k < 28; k += 4) { P.rect(ha.x + 10 + k, 300, 2, 2, '#d4ac0d'); P.rect(ha.x + 12 + k, 300, 2, 2, '#2a1a20'); }
    P.rect(ha.x + 122, 316, 10, GY - 322, '#5f4f70'); P.rect(ha.x + 123, 318, 8, 8, '#8a90b0'); P.rect(ha.x + 129, 334, 2, 2, '#d4ac0d');
    P.rect(ha.x + 123, 309, 8, 3, '#3a2a40'); P.rect(ha.x + 124, 312, 6, 1, '#ffd27a'); for (let k = 0; k < 6; k++) P.px(ha.x + 121 + k * 2, 313 + (k % 2), 'rgba(255,210,122,.6)');
    // zweite Halle
    const h2 = bld(P, 678, 300, 76, '#b68b80', { panels: 12 });
    for (let k = 0; k < 6; k++) win(P, h2.x + 6 + k * 12, 310, 6, 6, hash(k, 4) < 0.5);
    P.rect(h2.x + 8, 324, 20, GY - 330, '#7a5a62'); for (let y = 326; y < GY - 6; y += 3) P.rect(h2.x + 8, y, 20, 1, '#6a4a56');
    // Rohrbrücke (Fernwärme Vorlauf/Rücklauf) mit Flanschen und Stützen
    [[316, '#e74c3c', '#ff7a6a', '#a83224'], [322, '#3498db', '#6fb8ea', '#1f6a9c']].forEach(([y, c, hi, lo]) => { P.rect(412, y, 48, 4, c); P.rect(412, y, 48, 1, hi); P.rect(412, y + 3, 48, 1, lo); });
    [424, 448].forEach(x => { P.rect(x, 313, 4, 15, '#4a3550'); P.rect(x + 1, 313, 1, 15, '#6a5570'); });
    P.rect(420, 328, 2, GY - 328, '#4a3550'); P.rect(452, 328, 2, GY - 328, '#4a3550');
    return steamAt;
  }
  function steam(P, t, pts) {
    pts.forEach(([x, y], j) => {
      for (let k = 0; k < 6; k++) {
        const ph = (t * 0.18 + k / 6 + j * 0.37) % 1, r = 4 + Math.round(ph * 12), yy = y - 8 - ph * 92, xx = x - ph * 52 + Math.sin(ph * 6 + j) * 4;
        P.disc(xx, yy, r + 2, '#c86d84'); P.disc(xx - 1, yy - 1, r, ph < 0.5 ? '#ffd0b0' : '#f0a7a0'); P.disc(xx - r / 3, yy - r / 3, Math.max(1, r / 3), ph < 0.5 ? '#ffe6d0' : '#f6c0b8');
      }
    });
  }
  function stackLights(P, t, pts) { pts.forEach(([x, y]) => { const on = Math.floor(t * 1.5) % 2; P.rect(x - 1, y - 3, 3, 2, on ? '#ff3b30' : '#7a1a14'); if (on) { P.px(x - 2, y - 2, 'rgba(255,59,48,.5)'); P.px(x + 2, y - 2, 'rgba(255,59,48,.5)'); } }); }

  /* ---------- Vordergrund (statisch) ---------- */
  function foreground(P) {
    P.rect(0, 360, W, H - 360, '#7b4f5a');
    P.rect(0, 360, W, 2, '#a46f6c'); P.rect(0, 362, W, 1, '#8c5d63');
    [368, 378, 392, 410].forEach((y, i) => { P.rect(0, y, W, 1, '#6e4550'); P.rect(0, y + 1, W, 1, i % 2 ? '#86575e' : '#8c5d63'); });
    const vx = 584, vy = HZ - 8;
    for (let bx = -800; bx < W + 800; bx += 92) { const f0 = (360 - vy) / (H - vy); P.line(Math.round(vx + (bx - vx) * f0), 362, bx, H - 1, '#6e4550'); }
    // Risse, Gullydeckel
    [[60, 384], [300, 400], [520, 374], [700, 418]].forEach(([x, y], i) => { for (let k = 0; k < 8; k++) P.px(x + k * 2, y + Math.round(Math.sin(k + i) * 1.5), '#5e3a46'); });
    P.ellipse(240, 392, 12, 3, '#4a2e3a'); for (let k = -8; k <= 8; k += 4) P.rect(240 + k, 390, 2, 5, '#6e4a56');
    for (let x = 0; x < W; x += 24) { P.rect(x, 420, 14, 4, '#e0a63a'); P.rect(x, 420, 14, 1, '#f4c45a'); }   // gelbe Markierung
    // Poller links und rechts
    [[108, 372]].forEach(([x, y]) => { P.rect(x - 1, y - 18, 10, 18, OUTC); P.rect(x, y - 17, 8, 17, '#f4d35e'); P.rect(x, y - 13, 8, 3, '#2a1a20'); P.rect(x, y - 6, 8, 3, '#2a1a20'); P.rect(x + 6, y - 17, 2, 17, '#fff1a8'); P.ellipse(x + 4, y - 18, 4, 1, '#d4ac0d'); });
  }

  /* ---------- Windrad (Turm statisch, Rotor dynamisch) ---------- */
  const WX = 56, WBASE = 366, WHUB = 164;
  function windTower(P) {
    P.poly([[WX - 4, WBASE], [WX - 70, WBASE + 10], [WX - 62, WBASE + 14], [WX + 6, WBASE + 2]], 'rgba(40,10,40,.3)');
    for (let y = WHUB; y < WBASE; y++) {
      const w = 6 + Math.round((y - WHUB) / (WBASE - WHUB) * 6), x0 = WX - Math.floor(w / 2);
      P.px(x0 - 1, y, OUTC); P.px(x0 + w, y, OUTC);
      P.rect(x0, y, w, 1, '#e6c9c0'); P.rect(x0, y, 2, 1, '#8a7290'); P.px(x0 + 2, y, '#b49aa8'); P.rect(x0 + w - 2, y, 2, 1, '#ffd2a1');
      if ((y - WHUB) % 60 === 59) P.rect(x0, y, w, 1, '#c0a8a8');
    }
    P.rect(WX - 7, WBASE - 6, 15, 6, '#5a3f5c'); P.rect(WX - 7, WBASE - 6, 15, 1, '#7d5560'); P.rect(WX - 2, WBASE - 22, 5, 9, '#8a7290'); P.px(WX, WBASE - 18, '#ffd27a');
    // Gondel
    P.rect(WX - 9, WHUB - 7, 23, 11, OUTC); P.rect(WX - 8, WHUB - 6, 21, 9, '#e6c9c0'); P.rect(WX - 8, WHUB - 6, 21, 2, '#ffd2a1'); P.rect(WX - 8, WHUB + 1, 7, 2, '#8a7290');
    for (let k = 0; k < 3; k++) P.rect(WX + 2 + k * 3, WHUB - 3, 2, 1, '#b49aa8');
  }
  function windRotor(P, t) {
    P.px(WX + 6, WHUB - 9, (Math.floor(t * 1.2) % 2) ? '#ff3b30' : '#7a1a14'); P.px(WX + 6, WHUB - 8, (Math.floor(t * 1.2) % 2) ? '#ff3b30' : '#7a1a14');
    const a = t * 0.9, L = 66;
    for (let k = 0; k < 3; k++) {
      const an = a + k * 2.0944, ex = WX + Math.cos(an) * L, ey = WHUB + Math.sin(an) * L, nx = -Math.sin(an), ny = Math.cos(an);
      const mx = WX + Math.cos(an) * L * 0.25, my = WHUB + Math.sin(an) * L * 0.25;
      P.poly([[WX + nx * 4, WHUB + ny * 4], [mx + nx * 5.5, my + ny * 5.5], [ex + nx * 1.4, ey + ny * 1.4], [ex - nx * 1.2, ey - ny * 1.2], [WX - nx * 3, WHUB - ny * 3]], OUTC);
      P.poly([[WX + nx * 3, WHUB + ny * 3], [mx + nx * 4.5, my + ny * 4.5], [ex + nx * 0.6, ey + ny * 0.6], [ex - nx * 0.4, ey - ny * 0.4], [WX - nx * 2, WHUB - ny * 2]], '#f2ddd2');
      P.poly([[WX + nx * 0.5, WHUB + ny * 0.5], [mx + nx * 1.5, my + ny * 1.5], [ex, ey], [WX - nx * 1.5, WHUB - ny * 1.5]], '#d8bcb8');   // Schattenseite
      for (let s = 0.82; s < 0.96; s += 0.035) P.rect(Math.round(WX + Math.cos(an) * L * s), Math.round(WHUB + Math.sin(an) * L * s), 2, 2, KMW_RED);
    }
    P.disc(WX, WHUB, 6, OUTC); P.disc(WX, WHUB, 5, '#fbeee6'); P.disc(WX + 1, WHUB - 1, 2, '#ffffff'); P.px(WX + 2, WHUB + 2, '#d8bcb8');
  }

  /* ---------- Drohne (dynamisch) ---------- */
  function drone(P, t) {
    const x = Math.round(604 + Math.sin(t * 0.55) * 76), y = Math.round(92 + Math.sin(t * 1.1) * 12), spin = Math.floor(t * 12) % 2;
    [[-14, -2], [12, -2]].forEach(([dx, dy]) => {
      P.rect(x + (dx < 0 ? dx + 2 : 3), y + dy + 2, 9, 2, '#2a2f3a');
      const rx = x + dx; P.rect(rx - 2, y + dy - 2, 5, 4, '#2a2f3a'); P.rect(rx - 1, y + dy - 2, 3, 1, '#4a505e');
      if (spin) P.rect(rx - 9, y + dy - 4, 19, 1, 'rgba(240,230,230,.75)');
      else { P.rect(rx - 5, y + dy - 4, 11, 1, 'rgba(240,230,230,.85)'); P.rect(rx - 9, y + dy - 4, 2, 1, 'rgba(240,230,230,.4)'); P.rect(rx + 8, y + dy - 4, 2, 1, 'rgba(240,230,230,.4)'); }
    });
    P.rect(x - 8, y - 2, 18, 8, OUTC); P.rect(x - 7, y - 1, 16, 6, '#4a505e'); P.rect(x - 7, y - 1, 16, 2, '#6d7585'); P.rect(x + 5, y - 1, 3, 1, '#ffb07a');
    P.rect(x - 2, y + 6, 6, 4, OUTC); P.rect(x - 1, y + 7, 4, 2, '#2a2f3a'); P.px(x, y + 8, '#4cc9f0'); P.px(x + 1, y + 7, '#bfefff');
    const on = Math.floor(t * 3) % 2; P.rect(x - 8, y + 4, 2, 2, on ? '#ff3b30' : '#5a1010'); P.rect(x + 8, y + 4, 2, 2, on ? '#3be06b' : '#104a20');
    P.rect(x - 4, y + 10, 1, 3, '#2a2f3a'); P.rect(x + 5, y + 10, 1, 3, '#2a2f3a'); P.rect(x - 6, y + 13, 5, 1, '#2a2f3a'); P.rect(x + 3, y + 13, 5, 1, '#2a2f3a');
  }

  /* ---------- Arbeiter (ca. 100 px hoch) ----------
   * Grundformen in doppelter Größe ohne Kontur, dann feine Details in Einzelpixeln,
   * zuletzt ein 1-px-Umriss in einer dunklen Variante der angrenzenden Farbe. */
  function outline(c, w, hh) {
    const img = c.getImageData(0, 0, w, hh), d = img.data, src = new Uint8ClampedArray(d), O = [0x2a, 0x15, 0x30];
    const op = (x, y) => x >= 0 && y >= 0 && x < w && y < hh && src[(y * w + x) * 4 + 3] > 128;
    for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
      if (op(x, y)) continue;
      let n = -1;
      for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) if (op(x + dx, y + dy)) { n = ((y + dy) * w + x + dx) * 4; break; }
      if (n < 0) continue;
      const o = (y * w + x) * 4;
      for (let k = 0; k < 3; k++) d[o + k] = Math.round(src[n + k] * 0.42 + O[k] * 0.45);
      d[o + 3] = 255;
    }
    c.putImageData(img, 0, 0);
  }
  /** Gabelschlüssel als gerader Stab mit Maulöffnung am oberen Ende; Griff (gx, gy) liegt in der Hand. */
  function wrench(c, P, gx, gy, ex, ey) {
    const dx = ex - gx, dy = ey - gy, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const pt = (s, n) => [gx + ux * s + nx * n, gy + uy * s + ny * n];
    P.poly([pt(0, -2.5), pt(L - 6, -2.5), pt(L - 6, 2.5), pt(0, 2.5)], '#a8b4c0');                 // Stiel
    P.poly([pt(0, -2.5), pt(L - 6, -2.5), pt(L - 6, -1.2), pt(0, -1.2)], '#e6edf3');                // Glanzkante
    P.poly([pt(0, 1.2), pt(L - 6, 1.2), pt(L - 6, 2.5), pt(0, 2.5)], '#7a8692');                    // Schattenkante
    P.disc(Math.round(gx + ux * L), Math.round(gy + uy * L), 7, '#a8b4c0');                          // Maulkopf
    P.disc(Math.round(gx + ux * L - nx * 2), Math.round(gy + uy * L - ny * 2), 3, '#e6edf3');
    c.save(); c.globalCompositeOperation = 'destination-out';                                       // Maulöffnung ausschneiden
    P.poly([pt(L - 1, -3), pt(L + 9, -4), pt(L + 9, 4), pt(L - 1, 3)], '#000');
    c.restore();
    for (let k = 4; k < L - 8; k += 5) P.px(Math.round(gx + ux * k + nx * 0.5), Math.round(gy + uy * k + ny * 0.5), '#c3ccd5');   // Prägung
  }
  /** Gliedmaße als gerades Segment mit Breite w; liefert die beiden Seitenkanten für Licht und Schatten. */
  function limb(P, x0, y0, x1, y1, w, col) {
    const L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L * w / 2, ny = (x1 - x0) / L * w / 2;
    P.poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], col);
    P.disc(Math.round(x0), Math.round(y0), Math.floor(w / 2), col); P.disc(Math.round(x1), Math.round(y1), Math.floor(w / 2), col);
    return { a: [[x0 + nx, y0 + ny], [x1 + nx, y1 + ny]], b: [[x0 - nx, y0 - ny], [x1 - nx, y1 - ny]] };
  }
  function edge(P, seg, inset, col) {   // Linie parallel zu einer Seitenkante, um inset nach innen versetzt
    const [[ax, ay], [bx, by]] = seg; P.line(Math.round(ax), Math.round(ay), Math.round(bx), Math.round(by), col);
  }
  function worker(o) {
    const cw = 120, chh = 120, cv = document.createElement('canvas'); cv.width = cw; cv.height = chh;
    const c = cv.getContext('2d'), P = PX.create(c), x = 60, y = 112;   // Fußpunkt
    const S = '#f0b38f', Sd = '#c98468', Sl = '#ffd2b0', RIM = '#ffd9a8';
    const lite = col => shade(col, 1.3), dark = col => shade(col, 0.74), deep = col => shade(col, 0.6);
    const sleeve = o.sleeve || o.body;
    const R = (dx, dy, w, hh, col) => P.rect(x + dx * 2, y + dy * 2, w * 2, hh * 2, col);   // Raster der ersten Fassung, doppelt
    // Stiefel
    R(-7, -4, 6, 4, '#3b2a24'); R(1, -4, 6, 4, '#3b2a24');
    // Beine
    R(-6, -18, 6, 14, o.pants); R(0, -18, 6, 14, o.pants);
    // Rumpf, Arme
    R(-8, -34, 16, 17, o.body);
    let armL = null, armR = null;
    if (o.item === 'wrench') {   // Arm angewinkelt: Oberarm hängt, Unterarm vor der Brust, Faust hält den Schlüssel
      armL = { up: limb(P, x - 19, y - 63, x - 22, y - 45, 7, sleeve), lo: limb(P, x - 22, y - 45, x - 11, y - 55, 6, sleeve) };
    } else { R(-11, -33, 3, 14, sleeve); R(-11, -19, 3, 3, S); }
    if (o.point) {   // Daumen hoch: Oberarm leicht abgespreizt, Unterarm angewinkelt nach oben
      armR = { up: limb(P, x + 19, y - 63, x + 26, y - 49, 7, sleeve), lo: limb(P, x + 26, y - 49, x + 30, y - 70, 6, sleeve) };
    }
    else { R(8, -33, 3, 14, sleeve); R(8, -19, 3, 3, S); }
    // Hals, Ohren, Kopf, Helm
    R(-2, -35, 4, 2, Sd); R(-5, -41, 1, 3, S); R(5, -41, 1, 3, S); R(-4, -44, 9, 10, S);
    R(-4, -49, 9, 1, o.helmet); R(-5, -48, 11, 3, o.helmet); R(-7, -45, 15, 2, o.helmet);
    if (o.item === 'clipboard') R(-17, -27, 8, 11, '#8d6e63');
    const X = v => x + v * 2, Y = v => y + v * 2;   // Umrechnung alter Koordinaten

    // Stiefel: Sohle, Schutzkappe, Schnürung, Glanz
    [-7, 1].forEach(dx => {
      P.rect(X(dx), Y(-1), 12, 2, '#1a1014'); P.rect(X(dx) + 8, Y(-4), 4, 4, '#5a4038'); P.px(X(dx) + 10, Y(-4), '#8a6a58');
      for (let k = 0; k < 3; k++) P.rect(X(dx) + 2 + k * 2, Y(-4) + 1 + (k % 2), 1, 1, '#c9b79a');
    });
    // Hose: Naht, Falten, Lichtkante, Taschen
    P.rect(X(-1), Y(-17), 1, 24, dark(o.pants)); P.rect(X(5) + 1, Y(-17), 1, 26, lite(o.pants)); P.rect(X(-6), Y(-17), 1, 26, dark(o.pants));
    [[-5, -12], [1, -10], [-4, -7]].forEach(([dx, dy]) => { P.rect(X(dx), Y(dy), 4, 1, dark(o.pants)); P.px(X(dx) + 4, Y(dy) - 1, dark(o.pants)); });
    if (o.knee) { [-6, 0].forEach(dx => { P.rect(X(dx), Y(-11), 10, 6, dark(o.pants)); P.rect(X(dx), Y(-11), 10, 1, '#5b6b7c'); P.rect(X(dx) + 1, Y(-11) + 2, 8, 1, deep(o.pants)); }); }
    else { P.rect(X(-6), Y(-14), 6, 8, dark(o.pants)); P.rect(X(-6), Y(-14), 6, 1, lite(o.pants)); P.rect(X(-6) + 4, Y(-14) + 3, 1, 2, '#9aa3ad'); }
    if (o.stripe) [-6, 0].forEach(dx => { P.rect(X(dx), Y(-7), 10, 2, '#f39c12'); P.rect(X(dx), Y(-6), 10, 1, '#e8eef2'); P.rect(X(dx), Y(-6) + 1, 10, 1, '#c9d2d8'); });
    // Gürtel mit Schnalle und Schlaufen
    P.rect(X(-8), Y(-19), 32, 4, '#3a2a20'); P.rect(X(-8), Y(-19), 32, 1, '#5a4030'); P.rect(X(-1), Y(-19), 4, 4, '#d4ac0d'); P.rect(X(-1) + 1, Y(-19) + 1, 2, 2, '#3a2a20'); P.px(X(-1), Y(-19), '#fff1a8');
    if (o.vest) { P.rect(X(-11), Y(-21), 8, 10, '#7a4a2a'); P.rect(X(-11), Y(-21), 8, 2, '#9b6a40'); P.rect(X(-11) + 1, Y(-21) + 4, 6, 1, '#5a3a20'); P.rect(X(-10), Y(-24), 2, 6, '#b0b8c0'); P.rect(X(-8), Y(-25), 1, 7, '#c0392b'); }
    else { P.rect(X(5), Y(-20), 6, 6, '#f1c40f'); P.rect(X(5), Y(-20), 6, 1, '#fff1a8'); P.rect(X(5) + 2, Y(-20) + 2, 2, 2, '#2a1530'); }

    // Oberkörper
    P.rect(X(7), Y(-33), 2, 28, lite(o.body)); P.px(X(7) + 1, Y(-33), RIM);
    if (o.vest) {
      P.rect(X(-8), Y(-34), 32, 30, o.vest); P.rect(X(-1), Y(-34), 6, 30, o.body);
      for (let k = 0; k < 4; k++) P.rect(X(0), Y(-32) + k * 6, 2, 2, '#9aa3ad');                          // Hemdknöpfe
      P.poly([[X(-3), Y(-34)], [X(0), Y(-34)], [X(-1), Y(-31)]], '#5d6778'); P.poly([[X(2), Y(-34)], [X(5), Y(-34)], [X(3), Y(-31)]], '#5d6778');   // Kragen
      [-27, -23].forEach(dy => { P.rect(X(-8), Y(dy), 14, 2, '#e8eef2'); P.rect(X(2), Y(dy), 12, 2, '#e8eef2'); P.rect(X(-8), Y(dy) + 1, 14, 1, '#c9d2d8'); P.rect(X(2), Y(dy) + 1, 12, 1, '#c9d2d8'); });
      P.rect(X(7), Y(-34), 2, 30, '#ffc07a');
      P.rect(X(-8), Y(-34), 2, 30, dark(o.vest));
      P.rect(X(3), Y(-32), 8, 6, '#f4f1e6'); P.rect(X(3), Y(-32), 8, 2, '#2e6fb5'); P.rect(X(3) + 1, Y(-32) + 3, 6, 1, '#9aa3ad');   // Namensschild
      P.rect(X(-7), Y(-31), 6, 6, dark(o.vest)); P.rect(X(-7), Y(-31), 6, 1, lite(o.vest)); P.rect(X(-6), Y(-33), 1, 4, '#c0392b'); P.px(X(-6), Y(-33) - 1, '#ffffff');   // Tasche mit Stift
      [[-6, -20], [3, -21]].forEach(([dx, dy]) => P.rect(X(dx), Y(dy), 5, 1, dark(o.vest)));   // Falten
    } else {
      P.rect(X(-3), Y(-34), 12, 2, '#d0d6de'); P.rect(X(-3), Y(-34) + 2, 12, 1, '#a8b0b8');                 // T-Shirt-Kragen
      P.rect(X(-6), Y(-34), 4, 20, lite(o.body)); P.rect(X(4), Y(-34), 4, 20, lite(o.body)); P.rect(X(-6) + 3, Y(-34), 1, 20, dark(o.body)); P.rect(X(4) + 3, Y(-34), 1, 20, dark(o.body));   // Latzträger
      P.rect(X(-5), Y(-26), 2, 2, '#d4ac0d'); P.rect(X(5), Y(-26), 2, 2, '#d4ac0d');
      P.rect(X(-3), Y(-30), 12, 8, dark(o.body)); P.rect(X(-3), Y(-30), 12, 2, lite(o.body)); P.rect(X(-3), Y(-30) + 2, 12, 1, deep(o.body));   // Brusttasche
      P.rect(X(-2), Y(-29), 5, 5, KMW_RED); P.rect(X(-2), Y(-29), 5, 1, '#ff5a4a'); P.rect(X(1), Y(-31), 1, 4, '#ecf0f1');                  // KMW-Patch, Stift
      P.rect(X(-8), Y(-23), 32, 2, '#f39c12'); P.rect(X(-8), Y(-22), 32, 1, '#e8eef2'); P.rect(X(-8), Y(-22) + 1, 32, 1, '#c9d2d8');
      [[-7, -27], [5, -25]].forEach(([dx, dy]) => P.rect(X(dx), Y(dy), 3, 1, dark(o.body)));
    }
    // Ärmel: Falten, Bündchen, Lichtkante
    if (!armL) { P.rect(X(-11), Y(-20), 6, 2, dark(sleeve)); P.rect(X(-11), Y(-33), 1, 26, dark(sleeve)); P.rect(X(-11) + 2, Y(-27), 3, 1, dark(sleeve)); P.rect(X(-11), Y(-17), 6, 1, Sd); P.px(X(-11) + 2, Y(-16), Sd); P.px(X(-11) + 4, Y(-16), Sd); }
    if (armR) {
      edge(P, armR.lo.b, 0, lite(sleeve));
      P.line(x + 24, y - 51, x + 28, y - 50, dark(sleeve));            // Ellbogenfalte
      P.rect(x + 26, y - 72, 9, 3, dark(sleeve)); P.rect(x + 26, y - 72, 9, 1, sleeve);                   // Bündchen
      // Faust mit erhobenem Daumen (👍): Daumen kurz und kräftig an der Innenseite, Finger eingerollt als Querfalten
      const HAND = [
        '.ln.........',
        '.lSSd.......',
        '.lSSd.......',
        '.lSSd.......',
        '.SSSdSSSd...',
        'dSSSSSSSSSd.',
        'dSSSddddSSl.',
        'dSSSSSSSSSl.',
        'dSSSddddSSl.',
        'dSSSSSSSSSl.',
        'dSSSddddSSl.',
        '.dSSSSSSSd..',
        '..ddddddd...'
      ], HC = { S, d: Sd, l: Sl, n: '#f8d0b8' };
      HAND.forEach((row, r) => [...row].forEach((ch, k) => { if (HC[ch]) P.px(x + 25 + k, y - 82 + r, HC[ch]); }));
    }
    else { P.rect(X(10), Y(-33), 2, 26, lite(sleeve)); P.rect(X(8), Y(-20), 6, 2, dark(sleeve)); P.px(X(10) + 1, Y(-18), RIM); P.rect(X(8), Y(-17), 6, 1, Sd); }

    // Gesicht
    P.rect(X(-4), Y(-44), 2, 20, Sd); P.rect(X(4), Y(-43), 2, 16, Sl); P.px(X(5), Y(-40), RIM); P.px(X(5), Y(-39), RIM);
    P.rect(X(-5), Y(-40), 2, 4, Sd); P.px(X(-5), Y(-39), '#a86a58');                                          // Ohr
    if (o.beard) {
      P.rect(X(-3), Y(-41), 6, 2, o.hair); P.rect(X(1), Y(-41), 6, 2, o.hair); P.px(X(-3), Y(-41) + 2, shade(o.hair, 0.8));   // Brauen
      [[-2, -39], [2, -39]].forEach(([dx, dy]) => { P.rect(X(dx) - 1, Y(dy), 3, 2, '#ffffff'); P.rect(X(dx), Y(dy), 2, 2, '#2a1530'); P.px(X(dx) + 1, Y(dy), '#8ab0d0'); });
      P.rect(X(-2), Y(-43), 10, 1, Sd); P.rect(X(-1), Y(-42), 6, 1, Sd); P.px(X(-4), Y(-38), Sd); P.px(X(4), Y(-38), Sd); P.px(X(-4) + 1, Y(-37), Sd);   // Falten
      P.rect(X(0), Y(-38), 2, 3, Sd); P.px(X(1), Y(-37), Sl);                                                    // Nase
      P.rect(X(-3), Y(-36), 14, 2, o.hair); P.rect(X(-4), Y(-35), 18, 4, o.hair); P.rect(X(-2), Y(-34), 10, 2, o.hair);
      for (let k = 0; k < 7; k++) P.px(X(-4) + 2 + k * 2, Y(-35) + 1 + (k % 2) * 2, shade(o.hair, 0.82));          // Barttextur
      P.rect(X(-1), Y(-35), 6, 1, '#8a5a4a'); P.rect(X(-1) + 1, Y(-35) + 1, 4, 1, '#b87a6a'); P.px(X(3), Y(-35), '#ffffff');
      P.rect(X(-5), Y(-44), 4, 8, o.hair); P.rect(X(4), Y(-44), 4, 6, o.hair); P.px(X(-5), Y(-44) + 3, shade(o.hair, 0.8));
    } else {
      P.rect(X(-4), Y(-44), 18, 2, o.hair); P.rect(X(-4), Y(-43), 6, 2, o.hair); P.rect(X(-5), Y(-43), 2, 6, o.hair); P.px(X(-2), Y(-43) + 1, shade(o.hair, 1.3)); P.px(X(1), Y(-44) + 1, shade(o.hair, 1.3));
      P.rect(X(-2), Y(-41), 4, 1, dark(o.hair)); P.rect(X(2), Y(-41), 4, 1, dark(o.hair)); P.px(X(-2), Y(-41) + 1, dark(o.hair));
      [[-2, -39], [2, -39]].forEach(([dx, dy]) => { P.rect(X(dx), Y(dy), 3, 3, '#ffffff'); P.rect(X(dx) + 1, Y(dy), 2, 3, '#2a1530'); P.px(X(dx) + 1, Y(dy), '#6a90c0'); P.px(X(dx) + 2, Y(dy), '#ffffff'); });
      P.rect(X(1), Y(-37), 2, 2, Sd); P.px(X(1), Y(-37), Sl);                                                   // Nase
      [[-3, -37], [4, -37]].forEach(([dx, dy]) => { P.px(X(dx), Y(dy), '#d98a6a'); P.px(X(dx) + 1, Y(dy) + 1, '#d98a6a'); });   // Sommersprossen
      P.rect(X(-1), Y(-35), 8, 1, '#a0523d'); P.px(X(-2), Y(-36), '#a0523d'); P.px(X(3) + 1, Y(-36), '#a0523d'); P.rect(X(0), Y(-35) + 1, 5, 1, '#ffffff');   // Lächeln mit Zähnen
      P.rect(X(-3), Y(-36), 2, 1, '#f5a08a'); P.rect(X(4), Y(-36), 2, 1, '#f5a08a');                             // Wangen
      P.rect(X(-5), Y(-39), 2, 2, o.helmet); P.rect(X(-5), Y(-37), 2, 4, '#2a1530'); P.rect(X(5), Y(-39), 2, 2, o.helmet);   // Kinnriemen
    }
    // Helm: Grat, Glanz, Krempe mit Schatten, KMW-Logo
    P.rect(X(0), Y(-49), 2, 8, dark(o.helmet)); P.rect(X(0) + 2, Y(-49), 1, 7, lite(o.helmet));
    P.rect(X(2), Y(-48), 4, 3, '#ffffff'); P.rect(X(2) + 1, Y(-48) + 3, 2, 1, lite(o.helmet)); P.rect(X(4), Y(-47), 3, 2, lite(o.helmet));
    P.rect(X(-7), Y(-44), 30, 2, dark(o.helmet)); P.rect(X(6), Y(-45), 4, 2, lite(o.helmet)); P.rect(X(-4), Y(-43), 18, 1, 'rgba(120,60,40,.35)');
    P.rect(X(-5), Y(-48), 3, 6, dark(o.helmet));
    P.rect(X(-4), Y(-47), 5, 4, '#ffffff'); P.rect(X(-4) + 1, Y(-47) + 1, 1, 2, KMW_RED); P.px(X(-4) + 2, Y(-47) + 2, KMW_RED); P.px(X(-4) + 3, Y(-47) + 1, KMW_RED); P.px(X(-4) + 3, Y(-47) + 3, KMW_RED);
    if (o.goggles) { P.rect(X(-4), Y(-46), 18, 2, '#2a1530'); P.rect(X(-3), Y(-47), 6, 3, '#7fd3ff'); P.rect(X(1), Y(-47), 6, 3, '#7fd3ff'); P.px(X(-3), Y(-47), '#e0f6ff'); P.px(X(1), Y(-47), '#e0f6ff'); P.rect(X(-3), Y(-47) + 2, 6, 1, '#4fa8d8'); P.rect(X(1), Y(-47) + 2, 6, 1, '#4fa8d8'); }
    // Klemmbrett mit Formular
    if (o.item === 'clipboard') {
      P.rect(X(-17), Y(-27), 16, 1, '#a88a7a'); P.rect(X(-16), Y(-25), 12, 16, '#f4f1e6'); P.rect(X(-15), Y(-27) - 1, 8, 4, '#b0b8c0'); P.rect(X(-15), Y(-27) - 1, 8, 1, '#e0e6ea');
      for (let k = 0; k < 5; k++) { P.rect(X(-16) + 4, Y(-23) + k * 3, 7, 1, '#9aa3ad'); P.rect(X(-16) + 1, Y(-23) + k * 3 - 1, 2, 2, k < 3 ? '#27ae60' : '#d0d6de'); }
      P.rect(X(-11), Y(-20), 6, 6, S); P.rect(X(-11), Y(-20) + 5, 6, 1, Sd);
    }
    if (armL) {
      edge(P, armL.up.b, 0, dark(sleeve)); edge(P, armL.up.a, 0, lite(sleeve)); edge(P, armL.lo.a, 0, lite(sleeve));
      P.line(x - 23, y - 47, x - 19, y - 46, dark(sleeve));                                               // Ellbogenfalte
      // Schlüssel liegt über der Schulter: von der Faust schräg nach oben hinter den Kopf
      wrench(c, P, x - 6, y - 50, x - 30, y - 96);
      // Faust umschließt den Griff
      P.rect(x - 15, y - 61, 9, 8, S); P.rect(x - 15, y - 61, 2, 8, Sd); P.rect(x - 8, y - 60, 2, 6, Sl);
      for (let k = 0; k < 3; k++) P.rect(x - 14, y - 59 + k * 2, 6, 1, Sd);
      P.rect(x - 16, y - 56, 4, 3, dark(sleeve)); P.rect(x - 16, y - 56, 4, 1, sleeve);                   // Bündchen
    }
    outline(c, cw, chh);
    return cv;
  }
  function people(P, ctx) {
    [[300, 400, { helmet: '#f4d35e', body: '#2e6fb5', pants: '#24548a', hair: '#7a4a28', stripe: true, knee: true, goggles: true, item: 'wrench' }],
     [372, 404, { helmet: '#f4f6f7', body: '#3b4252', pants: '#2b3140', vest: '#f08a24', beard: true, hair: '#d9d9d9', item: 'clipboard', point: true }]]
      .forEach(([x, y, o]) => {
        P.poly([[x - 6, y], [x - 100, y + 8], [x - 96, y + 16], [x + 14, y + 4]], 'rgba(40,10,40,.35)');   // langer Schatten
        ctx.drawImage(worker(o), x - 60, y - 112);
      });
  }

  /* ---------- Zusammensetzen ---------- */
  let LAYERS = null;
  function layer(draw) { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; const r = draw(PX.create(x), x); return { c, r }; }
  function build() {
    LAYERS = {
      back: layer((P, ctx) => { sky(P, ctx); sun(P); }),
      city: layer(P => mainz(P)),
      plant: layer(P => plant(P)),
      front: layer((P, ctx) => { foreground(P); windTower(P); people(P, ctx); })
    };
  }
  function render(ctx, t) {
    if (!LAYERS) build();
    ctx.imageSmoothingEnabled = false;
    const P = PX.create(ctx);
    ctx.drawImage(LAYERS.back.c, 0, 0);
    clouds(P, t); birds(P, t);
    ctx.drawImage(LAYERS.city.c, 0, 0);
    water(P, t);
    ctx.drawImage(LAYERS.plant.c, 0, 0);
    const steamAt = LAYERS.plant.r;
    stackLights(P, t, steamAt); steam(P, t, steamAt);
    drone(P, t);
    ctx.drawImage(LAYERS.front.c, 0, 0);
    windRotor(P, t);
    ctx.fillStyle = 'rgba(255,140,80,.06)'; ctx.fillRect(0, 0, W, H);   // warmes Licht über allem
  }

  /** Zeigt das Titelbild, bis gestartet wird. */
  function show() {
    return new Promise(resolve => {
      const cv = h('canvas', { width: W, height: H, class: 'title-canvas', role: 'img', 'aria-label': 'Titelbild: Ein Auszubildender mit Schraubenschlüssel und ein erfahrener Kollege vor einem Kraftwerk der KMW im Sonnenuntergang, im Hintergrund die Mainzer Silhouette mit Dom' });
      const btn = h('button', { class: 'btn primary title-start', type: 'button' }, 'Los geht\u2019s');
      const box = h('div', { class: 'title-screen' }, cv,
        h('div', { class: 'title-text' },
          h('h1', { class: 'title-name' }, 'Kai macht Karriere'),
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
