/* Feierabend 4.0 – isometrische Pixelwelt „Ingelheimer Aue“.
 * Projektion: Brettkoordinaten (1600×1000) → 2:1-Isometrie, Bodenkacheln 32×16 px (40 Brett-Einheiten).
 * Schematisch, nicht maßstäblich. Anlagen nach öffentlichen Angaben (kmw-ag.de, Wikipedia, Stand 12/2026). */
(function (root) {
  'use strict';
  const FA = root.FA, B = FA.board, PX = FA.pixel;

  const K = 0.4, G = 40, NX = B.W / G, NY = B.H / G, SLAB = 14;
  const OX = Math.round(B.H * K) + 16, OY = 78;
  const CW = Math.round((B.W + B.H) * K) + 32;
  const CH = OY + Math.round((B.W + B.H) * K / 2) + SLAB + 14;
  const proj = (x, y) => [Math.round(OX + (x - y) * K), Math.round(OY + (x + y) * K / 2)];

  const COL = { wissen: '#2f6fdd', strategie: '#00897b', szenario: '#c76a12', praxis: '#7b45c9', ereignis: '#c2245f', projekt: '#7a5446', zahltag: '#2e8b3a', gate: '#ffb703', start: '#4a6882', ziel: '#ffd166', weg: '#efe0b4' };
  const PROJECTS = { bhkw: 1, motorenkraftwerk: 2, batteriespeicher: 3, 'green-rocks': 4, grosswaermepumpe: 5, campus: 6 };
  const PROJECT_NAMES = { bhkw: 'Blockheizkraftwerk (BHKW)', motorenkraftwerk: 'Motorenkraftwerk', batteriespeicher: 'Batteriespeicher', 'green-rocks': 'Rechenzentrum Green Rocks', grosswaermepumpe: 'Großwärmepumpe', campus: 'KMW Campus' };
  const ZONES = [['Ausbildung & Studium', 420, 882], ['Festanstellung', 440, 722], ['Karrieresprung', 360, 262], ['Projekte', 1290, 95], ['Ruhestand', 300, 40]];

  /* ---------- Hilfen ---------- */
  function hash(a, b) { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  const bez = (p, t) => { const u = 1 - t; return [0, 1].map(k => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]); };
  function segDist(x, y, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
    const t = L ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)) : 0;
    return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy);
  }
  function resample(pts, step) {
    const out = [pts[0]]; let rest = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      let t = step - rest;
      while (t <= L) { out.push([a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L]); t += step; }
      rest = L - (t - step);
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  /* ---------- Rhein, Spielweg, Gelände ---------- */
  const RIVER = [[[1700, 690], [1500, 715], [1390, 815], [1250, 895]], [[1250, 895], [1110, 975], [1000, 1010], [860, 1070]]];
  const riverPts = [];
  RIVER.forEach(seg => { for (let i = 0; i <= 30; i++) riverPts.push(bez(seg, i / 30)); });
  function distRiver(x, y) { let d = Infinity; for (let i = 0; i + 1 < riverPts.length; i++) d = Math.min(d, segDist(x, y, riverPts[i], riverPts[i + 1])); return d; }

  const roadPts = [];
  B.roads.forEach(d => {
    const n = (d.match(/-?\d+(?:\.\d+)?/g) || []).map(Number), pts = [];
    for (let i = 0; i + 1 < n.length; i += 2) pts.push([n[i], n[i + 1]]);
    resample(pts, 4).forEach(p => roadPts.push(p));
  });
  const nearRoad = (x, y, d) => roadPts.some(p => Math.abs(p[0] - x) < d && Math.abs(p[1] - y) < d && Math.hypot(p[0] - x, p[1] - y) < d);

  const SITES = [[940, 440, 1600, 800], [1340, 350, 1600, 440], [760, 800, 1240, 1000]];
  const inSite = (x, y) => SITES.some(r => x >= r[0] && x < r[2] && y >= r[1] && y < r[3]);
  const TER = [];
  for (let j = 0; j < NY; j++) {
    TER.push([]);
    for (let i = 0; i < NX; i++) {
      const x = i * G + G / 2, y = j * G + G / 2, d = distRiver(x, y);
      TER[j].push(d < 72 ? 'water' : inSite(x, y) ? 'concrete' : d < 94 ? 'sand' : 'grass');
    }
  }
  const terrain = (x, y) => { const i = Math.floor(x / G), j = Math.floor(y / G); return i >= 0 && j >= 0 && i < NX && j < NY ? TER[j][i] : 'out'; };

  /* ---------- Sammellisten für Animation, Tooltips, Beschriftung ---------- */
  let HOT, STACKS, TURBINES, WATER, LABELS, OCC, SHIP_PATH;

  /* ---------- Boden ---------- */
  function ground(P) {
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const [cx, cy] = proj(i * G + G / 2, j * G + G / 2), t = TER[j][i], h = hash(i, j);
      if (t === 'water') {
        P.diamond(cx, cy, 32, h < 0.5 ? '#3a88c0' : '#3784bc');
        if (h > 0.6) P.rect(cx - 6 + ((h * 40) | 0) % 8, cy - 1 + ((h * 70) | 0) % 3, 4, 1, '#4f9dd1');
        WATER.push([cx, cy, h]);
      } else if (t === 'concrete') {
        P.diamond(cx, cy, 32, h < 0.5 ? '#c3c0b0' : '#bebbaa');
        P.line(cx - 15, cy - 1, cx - 1, cy - 8, '#acaa98');
        if (h > 0.8) P.px(cx + 4, cy + 1, '#a8a594');
      } else if (t === 'sand') {
        P.diamond(cx, cy, 32, '#dcc890');
        for (let k = 0; k < 4; k++) P.px(cx + Math.round((hash(i * 5 + k, j) - 0.5) * 18), cy + Math.round((hash(i, j * 5 + k) - 0.5) * 6), '#c8b37a');
      } else {
        P.diamond(cx, cy, 32, ['#6cae48', '#71b34b', '#67a944'][Math.floor(h * 3)]);
        for (let k = 0; k < 5; k++) P.px(cx + Math.round((hash(i * 7 + k, j * 3) - 0.5) * 18), cy + Math.round((hash(i * 3, j * 7 + k) - 0.5) * 6), k % 2 ? '#5b9a3b' : '#88c65e');
        if (hash(i + 99, j) < 0.07) { const fx = cx + Math.round((hash(i, j + 5) - 0.5) * 14), fy = cy + Math.round((hash(i + 5, j) - 0.5) * 4); P.px(fx, fy, '#fff6a0'); P.px(fx + 1, fy + 1, '#fff'); }
      }
    }
  }
  function slab(P) {
    const face = (a, b, water, left) => {
      a = [a[0], a[1] + 1]; b = [b[0], b[1] + 1];
      P.poly([a, b, [b[0], b[1] + SLAB], [a[0], a[1] + SLAB]], water ? (left ? '#2f72a6' : '#285f8c') : (left ? '#8d6b45' : '#6c5034'));
      if (water) { P.line(a[0], a[1], b[0], b[1], '#6fb3de'); return; }
      const rim = left ? '#4f8f36' : '#3e7430', strat = left ? '#7a5a38' : '#5b4229';
      P.line(a[0], a[1], b[0], b[1], rim); P.line(a[0], a[1] + 1, b[0], b[1] + 1, rim);
      [5, 9, 12].forEach(k => P.line(a[0], a[1] + k, b[0], b[1] + k, strat));
    };
    for (let i = 0; i < NX; i++) { const j = NY - 1, [cx, cy] = proj(i * G + 20, j * G + 20); face([cx - 16, cy], [cx, cy + 8], TER[j][i] === 'water', true); }
    for (let j = 0; j < NY; j++) { const i = NX - 1, [cx, cy] = proj(i * G + 20, j * G + 20); face([cx, cy + 8], [cx + 16, cy], TER[j][i] === 'water', false); }
  }
  function roads(P) {
    const S = roadPts.map(p => proj(p[0], p[1]));
    S.forEach(([x, y]) => P.diamond(x, y, 28, '#6b5236'));
    S.forEach(([x, y]) => P.diamond(x, y, 20, '#e2cf9c'));
    S.forEach(([x, y], i) => { const h = hash(i, 7); if (h < 0.18) P.px(x - 4 + ((h * 50) | 0) % 9, y - 2 + ((h * 90) | 0) % 4, '#cdb985'); });
    // Kraftwerkallee (Asphalt)
    const A = resample([[770, 800], [980, 790], [1200, 796], [1380, 772]], 4).map(p => proj(p[0], p[1]));
    A.forEach(([x, y]) => P.diamond(x, y, 24, '#5f6469'));
    A.forEach(([x, y]) => P.diamond(x, y, 16, '#80858a'));
    A.forEach(([x, y], i) => { if (i % 6 < 2) P.px(x, y, '#f4f1e6'); });
  }

  /* ---------- Bauteile ---------- */
  function bld(P, add, x, y, fw, fd, h, base, o) {
    o = o || {};
    const A = Math.max(1, Math.round(fw * K / 2)), Bb = Math.max(1, Math.round(fd * K / 2)), [bx, by] = proj(x, y);
    if (!o.noOcc) OCC.push([x - 14, y - 14, x + fw + 14, y + fd + 14]);
    add(x + fw + y + fd + (o.dz || 0), () => {
      const res = P.box(bx, by - (o.lift || 0), A, Bb, h, PX.pal(base), o);
      if (o.win) windows(P, res, o.win);
      if (o.roof) P.roof(res, o.roof[0], o.roof[1], o.roof[2] || PX.shade(base, 0.85));
      if (o.after) o.after(res);
    });
  }
  /** Fensterreihen auf beiden sichtbaren Seiten. */
  function windows(P, b, w) {
    const rows = w.rows || 1, c = w.color || '#5d7f99', step = w.step || 4;
    for (let r = 0; r < rows; r++) {
      const dy = 3 + r * (w.gap || 5);
      if (dy + 2 >= b.H) break;
      for (const [a, z] of [[b.l, b.f], [b.f, b.r]]) {
        const len = Math.abs(z[0] - a[0]);
        for (let s = 2; s < len - 1; s += step) { const x = a[0] + Math.sign(z[0] - a[0]) * s, y = a[1] + (z[1] - a[1]) * s / len + dy; P.rect(x, y, 1, 2, c); }
      }
    }
  }
  function bands(P, b, ks, c) {
    ks.forEach(k => {
      P.poly([[b.l[0], b.l[1] + k], [b.f[0], b.f[1] + k], [b.f[0], b.f[1] + k + 2], [b.l[0], b.l[1] + k + 2]], c);
      P.poly([[b.f[0], b.f[1] + k], [b.r[0], b.r[1] + k], [b.r[0], b.r[1] + k + 2], [b.f[0], b.f[1] + k + 2]], PX.shade(c, 0.78));
    });
  }
  function chimney(P, add, x, y, w, h, o) {
    o = o || {};
    bld(P, add, x, y, w, w, h, o.color || '#dfe4e8', {
      dz: o.dz || 0, noOcc: o.noOcc, after: b => {
        if (o.bands) bands(P, b, [3, 9], '#c0392b');
        P.rect(b.l[0] + 1, b.t[1] + 1, b.r[0] - b.l[0] - 2, 1, '#555');
        if (o.steam !== false) STACKS.push([(b.t[0] + b.f[0]) / 2, b.t[1], hash(x, y)]);
      }
    });
  }
  function label(x, y, h, text, o) { const [cx, cy] = proj(x, y); LABELS.push([cx, cy - h - 14, text, o || {}]); }
  function hot(x0, y0, x1, y1, h, title, text) {
    const t = proj(x0, y0), l = proj(x0, y1), r = proj(x1, y0), f = proj(x1, y1);
    HOT.push({ box: [l[0], t[1] - h - 16, r[0], f[1]], title, text });
  }
  function mast(P, x, y) {
    const c = '#6b747c';
    P.line(x - 5, y, x - 1, y - 34, c); P.line(x + 5, y, x + 1, y - 34, c);
    [-26, -18, -10].forEach(k => P.line(x - 9 + (k + 34) / 8, y + k, x + 9 - (k + 34) / 8, y + k, c));
    P.line(x - 4, y - 4, x + 3, y - 12, c); P.line(x + 4, y - 4, x - 3, y - 12, c);
  }

  /* ---------- Kulisse ---------- */
  function scenery(P, add) {
    /* GuD-Kraftwerk (Kraftwerk 3) */
    bld(P, add, 960, 460, 150, 80, 22, '#9fb0bf', { win: { rows: 2, color: '#4f6b82', step: 5 } });
    bld(P, add, 1000, 475, 60, 40, 6, '#b8c6d1', { lift: 22, dz: 2, noOcc: true });
    bld(P, add, 1120, 462, 44, 64, 40, '#c9d1d8', { win: { rows: 1, color: '#6c8296' } });
    chimney(P, add, 1175, 478, 10, 66, { bands: true });
    chimney(P, add, 1178, 512, 8, 48, { steam: false });
    label(1060, 500, 66, 'GuD-Kraftwerk');
    hot(960, 460, 1190, 540, 66, 'GuD-Kraftwerk (Kraftwerk 3)', 'Gas-und-Dampfturbinen-Anlage mit rund 400 MW, seit 2001 auf der Ingelheimer Aue in Betrieb.');

    /* Müllheizkraftwerk */
    bld(P, add, 960, 570, 90, 70, 30, '#b3a18a', { win: { rows: 1, color: '#7a6a57', step: 6 } });
    bld(P, add, 1050, 575, 55, 60, 44, '#c4b49e', { win: { rows: 3, color: '#7a6a57', gap: 8 } });
    chimney(P, add, 1118, 592, 10, 82, { bands: true });
    label(1035, 605, 82, 'Müllheizkraftwerk');
    hot(960, 570, 1130, 640, 80, 'Müllheizkraftwerk', 'Drei Verbrennungslinien, rund 350.000 t Abfall pro Jahr. An das GuD-Kraftwerk gekoppelt, liefert Dampf ins Mainzer Fernwärmenetz.');

    /* BHKW (Kraftwerk 5) – Projekt ① */
    bld(P, add, 960, 690, 160, 52, 14, '#8aa3b8', { win: { rows: 1, color: '#4f6b82', step: 3 } });
    for (let i = 0; i < 10; i++) chimney(P, add, 966 + i * 15, 696, 5, 30, { dz: 400, noOcc: true, steam: i % 3 === 0, color: '#d3d9de' });
    label(1040, 716, 34, '1 BHKW');
    hot(960, 690, 1120, 742, 30, '① Blockheizkraftwerk (BHKW)', 'Kraftwerk 5: zehn Gasmotoren, 100 MW Strom und 90 MW Fernwärme. Einzelne Motoren lassen sich in wenigen Minuten starten.');

    /* Wärmespeicher */
    [[1165, 745], [1200, 710], [1235, 675]].forEach(([x, y]) => {
      const [cx, cy] = proj(x, y);
      OCC.push([x - 30, y - 30, x + 30, y + 30]);
      add(x + y + 20, () => P.cylinder(cx, cy, 8, 46, '#e3eaf0', { band: 12 }));
    });
    label(1200, 710, 50, '3 Wärmespeicher');
    hot(1140, 650, 1260, 770, 50, 'Drei Wärmespeicher', 'Puffern die Wärme der KWK-Anlagen auf der Aue über mehrere Stunden.');

    /* Großwärmepumpe – Projekt ⑤ */
    bld(P, add, 1220, 465, 70, 55, 16, '#d5e3db', {
      after: b => [0.3, 0.55, 0.8].forEach(s => {
        const x = b.l[0] + (b.r[0] - b.l[0]) * s, y = (b.t[1] + b.f[1]) / 2 + (s - 0.55) * 3;
        P.ellipse(x, y, 4, 2, '#5f8a77'); P.ellipse(x, y, 3, 1, '#cfe3d9'); P.px(x, y, '#3b5c4d');
      })
    });
    label(1255, 492, 18, '5 Wärmepumpe');
    hot(1220, 465, 1290, 520, 18, '⑤ Großwärmepumpe', 'In Planung: 30 MW Wärme, hebt Wasser von rund 30 °C auf 125 °C – u. a. mit Abwärme des Rechenzentrums.');

    /* Motorenkraftwerk (Baustelle) – Projekt ② */
    bld(P, add, 1320, 460, 115, 70, 3, '#a8a294', { flat: true });
    bld(P, add, 1335, 470, 50, 50, 12, '#cfd6db', { lift: 3, dz: 2, noOcc: true });
    add(1320 + 115 + 460 + 70 + 3, () => {
      const C = [proj(1325, 465), proj(1430, 465), proj(1430, 525), proj(1325, 525)], H = 22, c = '#e67e22';
      C.forEach(([x, y]) => P.line(x, y - 3, x, y - 3 - H, c));
      [H, H / 2].forEach(k => C.forEach((p, i) => { const q = C[(i + 1) % 4]; P.line(p[0], p[1] - 3 - k, q[0], q[1] - 3 - k, c); }));
    });
    bld(P, add, 1452, 470, 8, 8, 70, '#f1c40f', {
      after: b => {
        const x = b.t[0], y = b.t[1];
        P.rect(x - 40, y - 2, 52, 2, '#d4a20b'); P.rect(x - 2, y - 6, 3, 4, '#2c3e50');
        P.line(x - 30, y, x - 30, y + 18, '#2c3e50'); P.rect(x - 32, y + 18, 5, 3, '#2c3e50');
        for (let k = 0; k < 66; k += 6) P.line(b.l[0] + 1, b.l[1] + k, b.f[0], b.f[1] + k + 2, '#b38f09');
      }
    });
    label(1380, 495, 28, '2 Motorenkraftwerk');
    hot(1320, 460, 1460, 530, 70, '② Motorenkraftwerk (im Bau)', 'Rund 54 MW Strom aus 12 wasserstofffähigen Gasmotoren, geplant für 2027.');

    /* Umspannwerk */
    [[1488, 462], [1488, 492], [1520, 470]].forEach(([x, y]) => bld(P, add, x, y, 22, 18, 9, '#7f8c8d', { win: { rows: 1, color: '#c0c6c8', step: 2 } }));
    add(1585 + 470 + 30, () => mast(P, ...proj(1585, 470)));
    add(1585 + 530 + 30, () => mast(P, ...proj(1585, 530)));
    hot(1480, 455, 1600, 540, 30, 'Umspannwerk', 'Hier geht der Strom der Aue ins Netz von Mainz und Wiesbaden.');

    /* Batteriespeicher – Projekt ③ */
    for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) bld(P, add, 1200 + c * 32, 585 + r * 22, 28, 14, 8, '#4f95c4', { win: { rows: 1, color: '#2f6a91', step: 2 } });
    label(1290, 610, 10, '3 Batteriespeicher');
    hot(1200, 585, 1390, 622, 10, '③ Batteriespeicher', '22 MW Leistung, 60 MWh Kapazität in 12 Containern, geplant für 2027.');

    /* KMW Campus – Projekt ⑥ */
    bld(P, add, 1400, 558, 70, 60, 16, '#d8c59a', { roof: [8, '#b5543c'], win: { rows: 1, color: '#7a6a4a', step: 4 } });
    bld(P, add, 1480, 562, 45, 45, 30, '#e4ebf0', { win: { rows: 4, color: '#5aa0cf', step: 3, gap: 6 } });
    label(1460, 590, 34, '6 KMW Campus');
    hot(1400, 558, 1525, 618, 34, '⑥ KMW Campus', 'Neuer Standort mit rund 16.000 m², davon 2.500 m² Werkstatt und 1.500 m² Verwaltung, erwartet 2027.');

    /* Rechenzentrum Green Rocks – Projekt ④ */
    const fac = ['#ef6c57', '#ffb703', '#4cc9f0', '#95e06c', '#b392f0'];
    bld(P, add, 1370, 365, 70, 70, 48, '#eef2f5', {
      after: b => [[b.l, b.f], [b.f, b.r]].forEach(([a, z], side) => {
        const len = Math.abs(z[0] - a[0]);
        for (let s = 1, k = 0; s < len - 1; s += 3, k++) {
          const x = a[0] + Math.sign(z[0] - a[0]) * s, y = a[1] + (z[1] - a[1]) * s / len;
          P.rect(x, y + 3, 2, b.H - 6, side ? PX.shade(fac[k % 5], 0.8) : fac[k % 5]);
        }
      })
    });
    bld(P, add, 1450, 370, 60, 65, 40, '#cfd8de', { win: { rows: 6, color: '#8aa0b0', step: 2, gap: 5 } });
    bld(P, add, 1520, 375, 60, 60, 34, '#cfd8de', { win: { rows: 5, color: '#8aa0b0', step: 2, gap: 5 } });
    label(1470, 400, 52, '4 Green Rocks');
    hot(1370, 365, 1580, 435, 50, '④ Rechenzentrum Green Rocks', 'Gemeinsam mit Green Mountain: 80 MW Anschlussleistung. Gekühlt mit Rheinwasser, die Abwärme geht in die Fernwärme.');

    /* Containerterminal */
    const cc = ['#c0392b', '#2e86c1', '#d4ac0d', '#27ae60', '#8e44ad', '#e67e22', '#7f8c8d'];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) {
      const x = 900 + c * 28, y = 820 + r * 18, hsh = hash(c, r + 40);
      if (hsh < 0.15) continue;
      const lv = 1 + Math.floor(hash(c + 9, r) * 3);
      for (let k = 0; k < lv; k++) bld(P, add, x, y, 24, 12, 5, cc[Math.floor(hash(c * 3 + k, r * 5) * 7)], { lift: k * 5, dz: k, noOcc: k > 0, outline: true });
    }
    bld(P, add, 1135, 815, 6, 6, 40, '#e0a100', { noOcc: true });
    bld(P, add, 1135, 868, 6, 6, 40, '#e0a100', { noOcc: true });
    bld(P, add, 1135, 815, 6, 59, 4, '#f1b400', { lift: 40, dz: 80, noOcc: true });
    label(1010, 860, 22, 'Containerterminal');
    hot(890, 810, 1150, 900, 40, 'Containerterminal', 'Containerhafen auf der Ingelheimer Aue (Frankenbach), seit 2011 in Betrieb.');

    /* Wassersport */
    bld(P, add, 790, 935, 44, 30, 10, '#ecdfc2', { roof: [7, '#2e86c1'] });
    hot(790, 935, 834, 965, 16, 'Wassersport', 'Auf der Aue haben auch Wassersportvereine ihre Bootshäuser.');

    /* Kaiserbrücke */
    [655, 705, 755].forEach(y => bld(P, add, 1552, y, 10, 10, 12, '#8b8f94', { noOcc: true }));
    bld(P, add, 1548, 610, 18, 220, 3, '#59616a', {
      lift: 12, dz: 40, noOcc: true, after: b => {
        const n = 90;
        for (let i = 0; i <= n; i++) {
          const s = i / n, x = b.l[0] + (b.f[0] - b.l[0]) * s, y = b.l[1] + (b.f[1] - b.l[1]) * s, a = Math.round(11 * Math.abs(Math.sin(Math.PI * 3 * s)));
          P.px(x, y - a, '#3d444b'); P.px(x, y - a - 1, '#6b7580');
          if (i % 6 === 0) P.line(x, y - a, x, y, '#4a525b');
        }
      }
    });
    label(1560, 840, 14, 'Kaiserbrücke');
    hot(1540, 610, 1570, 830, 26, 'Kaiserbrücke', 'Die Eisenbahnbrücke über den Rhein; ihre Pfeiler stehen auf der Anlandung.');

    /* Wiesbaden-Biebrich am Gegenufer */
    bld(P, add, 1400, 925, 110, 40, 18, '#efe3c4', {
      win: { rows: 2, color: '#8aa7bd', step: 4, gap: 6 }, after: b => {
        const x = (b.t[0] + b.f[0]) / 2, y = (b.t[1] + b.f[1]) / 2;
        P.ellipse(x, y - 2, 7, 5, '#3f7d62'); P.ellipse(x - 1, y - 3, 4, 3, '#6aa58a'); P.px(x, y - 9, '#d4ac0d');
      }
    });
    [[1530, 870], [1575, 925], [1300, 960], [1560, 975]].forEach(([x, y]) => { if (terrain(x + 15, y + 15) === 'grass' || terrain(x + 15, y + 15) === 'sand') bld(P, add, x, y, 30, 26, 10, '#f3e6cf', { roof: [7, '#b5543c'], win: { rows: 1, color: '#8aa7bd' } }); });
    label(1455, 945, 24, 'Wiesbaden-Biebrich');
    hot(1290, 860, 1600, 1000, 24, 'Wiesbaden-Biebrich', 'Gegenüber der Aue auf der hessischen Rheinseite; Schloss Biebrich am Ufer.');

    /* Rhein */
    label(1180, 930, -4, 'Rhein', { bg: '#1f5f8c', border: '#0e3550' });

    /* Mainz (linke Ecke) */
    let first = null;
    [[20, 600], [20, 660], [70, 640], [20, 720], [75, 700], [20, 790], [130, 640], [20, 520], [70, 560]].forEach(([x, y], i) => {
      if (nearRoad(x + 15, y + 13, 48)) return;
      bld(P, add, x, y, 32, 26, 10 + (i % 3) * 5, ['#f3e6cf', '#e9d8bd', '#f0dccd'][i % 3], { roof: [7, i % 2 ? '#b5543c' : '#8c3b2a'], win: { rows: 2, color: '#7f9db3' } });
      first = first || [x, y];
    });
    if (first) label(first[0] + 16, first[1] + 13, 22, 'Mainz');

    /* Windkraft und Solar auf freien Flächen */
    const free = (w, h, x0, y0, x1, y1) => {
      for (let y = y0; y <= y1 - h; y += 20) for (let x = x0; x <= x1 - w; x += 20) {
        let ok = true;
        for (let yy = y; yy <= y + h && ok; yy += 20) for (let xx = x; xx <= x + w && ok; xx += 20) if (terrain(xx, yy) !== 'grass' || nearRoad(xx, yy, 40) || OCC.some(r => xx > r[0] && xx < r[2] && yy > r[1] && yy < r[3])) ok = false;
        if (ok) return [x, y];
      }
      return null;
    };
    const wind = [];
    for (let k = 0; k < 3; k++) {
      const p = free(40, 40, 1150, 0, 1600, 330);
      if (!p) break;
      wind.push(p);
      OCC.push([p[0] - 30, p[1] - 30, p[0] + 70, p[1] + 70]);
      const [sx, sy] = proj(p[0] + 20, p[1] + 20);
      add(p[0] + p[1] + 40, () => { P.rect(sx - 1, sy - 44, 3, 44, '#f4f6f7'); P.rect(sx + 1, sy - 44, 1, 44, '#c9d1d6'); P.rect(sx - 2, sy - 46, 5, 3, '#dfe4e8'); });
      TURBINES.push([sx, sy - 45]);
    }
    if (wind.length) { label(wind[0][0] + 20, wind[0][1] + 20, 52, 'Windkraft'); hot(wind[0][0], wind[0][1], wind[0][0] + 40, wind[0][1] + 40, 52, 'Windkraft', 'KMW betreibt Wind- und Solarparks in der Region – hier symbolisch auf der Karte.'); }
    const sol = free(140, 70, 0, 300, 1000, 1000);
    if (sol) {
      for (let r = 0; r < 3; r++) bld(P, add, sol[0], sol[1] + r * 24, 140, 12, 3, '#2b4d7a', { win: { rows: 1, color: '#7fa6d6', step: 3 } });
      label(sol[0] + 70, sol[1] + 30, 8, 'Solar');
      hot(sol[0], sol[1], sol[0] + 140, sol[1] + 70, 8, 'Solarpark', 'Photovoltaik – Teil des erneuerbaren Erzeugungsmix der KMW.');
    }
  }

  /* ---------- Spielfelder ---------- */
  function fields(P, add) {
    B.list.forEach(n => {
      const [sx, sy] = proj(n.x, n.y), d = n.x + n.y;
      if (n.key === 'weg') { add(d, () => P.box(sx, sy - 3, 3, 3, 2, PX.pal(COL.weg))); return; }
      if (n.key === 'start') {
        bld(P, add, 10, 935, 52, 46, 14, '#e8d9b8', { roof: [9, '#2e86c1'], win: { rows: 1, color: '#6d8ca3' } });
        add(d, () => { P.box(sx, sy - 6, 6, 6, 4, PX.pal(COL.start)); P.glyph('start', sx, sy - 13); });
        LABELS.push([sx, sy - 44, 'Start', { bg: '#4a6882', up: true }]);
        return;
      }
      if (n.key === 'ziel') {
        bld(P, add, 14, 22, 54, 44, 14, '#f6ead0', { roof: [10, '#c0392b'], win: { rows: 1, color: '#6d8ca3' } });
        add(d, () => {
          P.box(sx, sy - 6, 6, 6, 4, PX.pal(COL.ziel));
          P.sprite(sx - 4, sy - 22, ['..rrr..', '.rrrrr.', 'rrwrwrr', '...b...', '...b...', '...b...', '...b...', '...b...', '..bbb..'], { r: '#e74c3c', w: '#fff', b: '#6b4a2b' });
        });
        LABELS.push([sx, sy - 48, 'Feierabend', { bg: '#8a5a00', border: '#3d2800', color: '#ffe8a8', up: true }]);
        return;
      }
      add(d, () => {
        if (n.gate) {
          P.box(sx, sy - 6, 6, 6, 3, PX.pal(COL.gate));
          [-12, 9].forEach(dx => { P.rect(sx + dx - 1, sy - 24, 5, 21, '#13202c'); P.rect(sx + dx, sy - 23, 3, 19, '#c8ccd0'); P.rect(sx + dx, sy - 23, 1, 19, '#eef0f2'); });
          P.rect(sx - 14, sy - 31, 29, 10, '#13202c'); P.rect(sx - 13, sy - 30, 27, 8, COL.gate);
          P.text(sx - 3, sy - 28, 'M' + n.gate.id.charAt(1), '#13202c');
          return;
        }
        P.box(sx, sy - 5, 5, 5, 3, PX.pal(COL[n.key] || '#888'));
        P.glyph(n.key, sx, sy - 11);
        if (n.projektId) P.badge(sx + 9, sy - 15, PROJECTS[n.projektId]);
      });
      if (n.fork) add(d + 1, () => P.sprite(sx - 22, sy - 22, ['ooooooo.', 'oyyyyyyo', 'ooooooo.', '...b....', '.ooooooo', 'oyyyyyyo', '.ooooooo', '...b....', '...b....', '...b....', '..bbb...'], { o: '#3d2a14', y: '#ffd166', b: '#6b4a2b' }));
    });
  }

  function trees(P, add) {
    const nodeS = B.list.map(n => proj(n.x, n.y));
    for (let i = 0, n = 0; i < 3000 && n < 190; i++) {
      const x = 15 + hash(i, 1) * (B.W - 30), y = 15 + hash(i, 2) * (B.H - 30);
      if (terrain(x, y) !== 'grass' || nearRoad(x, y, 34) || OCC.some(r => x > r[0] && x < r[2] && y > r[1] && y < r[3])) continue;
      const [sx, sy] = proj(x, y);
      if (nodeS.some(([nx, ny]) => Math.abs(nx - sx) < 13 && sy - ny > -4 && sy - ny < 28)) continue;
      if (LABELS.some(([lx, ly]) => Math.abs(lx - sx) < 40 && sy - ly > 0 && sy - ly < 40)) continue;
      if (ZONES.some(([t, zx, zy]) => { const [px, py] = proj(zx, zy); return Math.abs(px - sx) < t.length * 4 + 8 && sy - py > -14 && sy - py < 34; })) continue;
      const v = hash(i, 3), s = 3 + Math.floor(hash(i, 4) * 3);
      add(x + y, () => P.tree(sx, sy, s, v));
      n++;
    }
  }

  /* ---------- Statische Ebene ---------- */
  function drawStatic(ctx) {
    HOT = []; STACKS = []; TURBINES = []; WATER = []; LABELS = []; OCC = [];
    const P = PX.create(ctx);
    ctx.clearRect(0, 0, CW, CH);
    ground(P); slab(P); roads(P);
    const objs = [], add = (d, f) => objs.push({ d, f, i: objs.length });
    scenery(P, add);
    fields(P, add);
    trees(P, add);
    objs.sort((a, b) => a.d - b.d || a.i - b.i).forEach(o => o.f());
    placeLabels(P);
    SHIP_PATH = riverPts.filter(p => p[0] < 1470 && p[1] < 985 && terrain(p[0], p[1]) === 'water');
  }

  /** Schilder so verschieben, dass sie weder Spielfelder noch einander verdecken. */
  function placeLabels(P) {
    const NB = B.list.map(n => { const [x, y] = proj(n.x, n.y), big = n.gate || n.key === 'start' || n.key === 'ziel'; return [x - 14, y - (big ? 34 : 24), x + 14, y + 7]; });
    const placed = TURBINES.map(([x, y]) => [x - 14, y - 14, x + 14, y + 48]);
    const onMap = (sx, sy) => { const d = (sx - OX) / K, u = (sy - OY) * 2 / K, x = (u + d) / 2, y = (u - d) / 2; return x > 10 && y > 10 && x < B.W - 10 && y < B.H - 10; };
    const hit = (a, b) => a[0] < b[2] + 2 && a[2] > b[0] - 2 && a[1] < b[3] + 2 && a[3] > b[1] - 2;
    const size = (t, sc) => [P.textWidth(t, sc) + 4 * sc + 2, 9 * sc + 2];
    function put(x, y, t, o, cands) {
      const [w, h] = size(t, o.scale || 1);
      let best = null;
      for (const [dx, dy] of cands) {
        const r = [Math.round(x + dx - w / 2), Math.round(y + dy), Math.round(x + dx - w / 2) + w, Math.round(y + dy) + h];
        if (r[0] < 2 || r[2] > CW - 2 || r[1] < 2 || !onMap(r[0] + 4, r[3]) || !onMap(r[2] - 4, r[3])) continue;
        if (!NB.some(b => hit(r, b)) && !placed.some(b => hit(r, b))) { best = [x + dx, y + dy, r]; break; }
      }
      if (!best) best = [x, y, [x - w / 2, y, x + w / 2, y + h]];
      placed.push(best[2]);
      P.plate(best[0], best[1], t, o);
    }
    const spiral = [[0, 0]];
    for (let r = 8; r <= 160; r += 8) for (let a = 0; a < 16; a++) spiral.push([Math.round(Math.cos(a * Math.PI / 8) * r * 1.6), Math.round(Math.sin(a * Math.PI / 8) * r * 0.7)]);
    ZONES.forEach(([t, x, y]) => { const [sx, sy] = proj(x, y); put(sx, sy - 8, t, { scale: 2, bg: '#8a6136', border: '#3d2a14', color: '#ffeccc' }, spiral); });
    const down = [];
    for (let dy = 0; dy <= 64; dy += 4) [0, -18, 18, -36, 36].forEach(dx => down.push([dx, dy]));
    for (let dy = -4; dy >= -40; dy -= 4) [0, -18, 18].forEach(dx => down.push([dx, dy]));
    const up = [];
    for (let dy = 0; dy >= -40; dy -= 4) [0, -18, 18].forEach(dx => up.push([dx, dy]));
    LABELS.forEach(([x, y, t, o]) => put(x, y, t, o, o.up ? up.concat(down) : down));
  }

  /* ---------- Bewegte Ebene ---------- */
  const MAN = ['..ooo..', '.ohhho.', '.ossso.', '.ossso.', '..ooo..', '.occco.', 'occccco', 'odcccdo', 'odcccdo', '.oLoLo.', '.oLoLo.', '.oo.oo.'];
  const ARROW = ['ooooooo', 'oyyyyyo', '.oyyyo.', '..oyo..', '...o...'];
  const OFF = [[-5, -1], [5, -1], [-5, 4], [5, 4]];

  function drawDynamic(ctx, t, tokens, curNode) {
    const P = PX.create(ctx);
    ctx.clearRect(0, 0, CW, CH);
    WATER.forEach(([x, y, h]) => {
      const ph = (t * 0.35 + h * 5) % 1;
      if (ph < 0.16) P.rect(x - 7 + ((h * 97) | 0) % 14, y - 2 + ((h * 57) | 0) % 5, ph < 0.08 ? 3 : 2, 1, '#d6eef9');
    });
    if (SHIP_PATH.length > 2) [0, 0.55].forEach((o, k) => {
      let u = (t * 0.01 + o) % 2; if (u > 1) u = 2 - u;
      const f = u * (SHIP_PATH.length - 1), i = Math.min(SHIP_PATH.length - 2, Math.floor(f)), a = SHIP_PATH[i], b = SHIP_PATH[i + 1], r = f - i;
      const x = a[0] + (b[0] - a[0]) * r, y = a[1] + (b[1] - a[1]) * r, [bx, by] = proj(x - 25, y - 7);
      P.box(bx, by + 2, 10, 3, 3, PX.pal('#34495e'));
      if (k === 0) [0, 1, 2].forEach(c => { const [cx, cy] = proj(x - 18 + c * 13, y - 5); P.box(cx, cy - 1, 2, 2, 4, PX.pal(['#c0392b', '#2e86c1', '#27ae60'][c])); });
      else { const [cx, cy] = proj(x + 12, y - 5); P.box(cx, cy - 1, 2, 2, 6, PX.pal('#ecf0f1')); }
    });
    STACKS.forEach(([x, y, s]) => {
      for (let k = 0; k < 4; k++) {
        const ph = (t * 0.22 + k / 4 + s) % 1, r = 1 + Math.round(ph * 3), yy = y - 3 - ph * 26, xx = x + ph * 9 + Math.sin(ph * 6 + s * 9) * 1.5;
        P.disc(xx, yy, r + 1, '#c3ced6'); P.disc(xx - 0.5, yy - 0.5, r, '#f3f6f8');
      }
    });
    TURBINES.forEach(([x, y], k) => {
      for (let b = 0; b < 3; b++) { const a = t * 1.6 + k + b * 2.094; P.line(x, y, x + Math.cos(a) * 12, y + Math.sin(a) * 12, '#fdfdfd'); P.line(x + 1, y + 1, x + 1 + Math.cos(a) * 10, y + 1 + Math.sin(a) * 10, '#b8c2c9'); }
      P.rect(x - 1, y - 1, 3, 3, '#9aa5ad');
    });
    if (curNode) {
      const n = B.nodes[curNode], [sx, sy] = proj(n.x, n.y);
      P.diamondRing(sx, sy - 3, n.gate || n.key === 'start' || n.key === 'ziel' ? 32 : 28, (t * 2) % 1 < 0.55 ? '#ffffff' : '#ffd166');
    }
    tokens.forEach(tk => {
      const n = B.nodes[tk.node], [sx, sy] = proj(n.x, n.y), off = tk.count > 1 ? OFF[tk.idx % 4] : [0, 0];
      const x = sx + off[0], y = sy - 3 + off[1] - Math.round(Math.sin(Math.min(1, tk.hop) * Math.PI) * 6 * (tk.hop < 1 ? 1 : 0));
      P.ellipse(x, sy - 2 + off[1], 4, 1, 'rgba(0,0,0,.35)');
      P.sprite(x - 3, y - 12, MAN, { o: '#13202c', h: '#5a3a22', s: '#f2c9a0', c: tk.color, d: PX.shade(tk.color, 0.7), L: '#2c3e50' });
      if (tk.current) P.sprite(x - 3, y - 21 - Math.round(Math.abs(Math.sin(t * 4)) * 3), ARROW, { o: '#13202c', y: '#ffd166' });
    });
  }

  /* ---------- Tooltips ---------- */
  function hit(x, y) {
    let best = null, bd = 11;
    B.list.forEach(n => { const [sx, sy] = proj(n.x, n.y), d = Math.hypot(sx - x, sy - 5 - y); if (d < bd) { bd = d; best = n; } });
    if (best) {
      const n = best;
      if (n.gate) return { title: '🚩 ' + n.gate.titel, text: n.gate.untertitel + ' – 2 Fragen, mindestens 1 richtig.' };
      const T = B.TYPES[n.key] || {}, ph = n.phase && B.PHASES[n.phase] ? B.PHASES[n.phase].label : '';
      if (n.projektId) return { title: 'Projekt ' + PROJECTS[n.projektId] + ': ' + PROJECT_NAMES[n.projektId], text: 'Projektfeld – das Gebäude mit derselben Nummer steht auf der Aue.' };
      return { title: (T.icon ? T.icon + ' ' : '') + (T.label || n.key), text: (ph ? 'Lebensphase: ' + ph : '') + (n.fork ? ' · Abzweigung: hier wählst du deinen Weg.' : '') };
    }
    const area = b => (b[2] - b[0]) * (b[3] - b[1]);
    return HOT.filter(o => x >= o.box[0] && x <= o.box[2] && y >= o.box[1] && y <= o.box[3]).sort((a, b) => area(a.box) - area(b.box))[0] || null;
  }

  FA.iso = { CW, CH, proj, drawStatic, drawDynamic, hit, PROJECTS };
})(globalThis);
