/* Kai macht Karriere – isometrische Pixelwelt „Ingelheimer Aue“.
 * Projektion: Brettkoordinaten (1600×1000) → 2:1-Isometrie, Bodenkacheln 32×16 px (40 Brett-Einheiten).
 * Schematisch, nicht maßstäblich. Anlagen nach öffentlichen Angaben (kmw-ag.de, Wikipedia, Stand 12/2026). */
(function (root) {
  'use strict';
  const FA = root.FA, B = FA.board, PX = FA.pixel;

  const K = 0.4, G = 40, NX = B.W / G, NY = B.H / G, SLAB = 14;
  /* Sanfte Anhöhe in der hinteren Ecke: der Ruhestand liegt oben, mit Blick über die Aue */
  const HMAX = 46, HS = 250;
  const elev = (x, y) => HMAX * Math.exp(-((x - 40) ** 2 + (y - 40) ** 2) / (2 * HS * HS));
  const OX = Math.round(B.H * K) + 16, OY = 78 + HMAX;
  const CW = Math.round((B.W + B.H) * K) + 32;
  const CH = OY + Math.round((B.W + B.H) * K / 2) + SLAB + 14;
  const projFlat = (x, y, e) => [Math.round(OX + (x - y) * K), Math.round(OY + (x + y) * K / 2 - e)];
  const proj = (x, y) => projFlat(x, y, elev(x, y));
  /** Fester Bildschirm-Versatz für eine Verschiebung auf dem Brett (ohne Höhe) – für mehrteilige bewegte Objekte. */
  const soff = (dx, dy) => [Math.round((dx - dy) * K), Math.round((dx + dy) * K / 2)];

  /* ---------- Jahreszeit und Baufortschritt folgen der Karriere ---------- */
  const SEASON_OF = { start: 'fruehling', ausbildung: 'fruehling', studium: 'fruehling', festanstellung: 'sommer', experte: 'sommer', fuehrung: 'sommer',
    weiterbildung: 'herbst', projekt: 'herbst', geschaeftsleitung: 'herbst', ruhestand: 'winter' };
  const SEASON_LABEL = { fruehling: 'Frühling', sommer: 'Sommer', herbst: 'Herbst', winter: 'Winter' };
  let SEASON = 'fruehling', BUILD = 0;
  const stageOf = p => p >= 0.85 ? 2 : p >= 0.45 ? 1 : 0;
  /** Setzt Jahreszeit (aus der Lebensphase) und Bauabschnitt (aus dem Fortschritt). true = statische Ebene neu zeichnen. */
  function setEra(phase, progress) {
    const s = SEASON_OF[phase] || SEASON, b = stageOf(progress || 0), changed = s !== SEASON || b !== BUILD;
    SEASON = s; BUILD = b;
    return changed;
  }
  const GRASS = {
    fruehling: { base: ['#76bb4c', '#7cc04f', '#70b548'], dots: ['#63a33f', '#9ad36b'], flower: ['#ffd6e7', '#fff6a0', '#ffffff', '#ffb7d0'], fp: 0.16 },
    sommer:    { base: ['#6cae48', '#71b34b', '#67a944'], dots: ['#5b9a3b', '#88c65e'], flower: ['#fff6a0', '#ffffff'], fp: 0.07 },
    herbst:    { base: ['#93a548', '#8a9e44', '#9caf4e'], dots: ['#77883a', '#bcb45c'], flower: ['#d9822b', '#c0392b', '#e0b03a', '#a0522d'], fp: 0.24 },
    winter:    { base: ['#e9eef2', '#e2e9ee', '#eef3f6'], dots: ['#cdd8e0', '#ffffff'], flower: ['#93ad8b', '#b9c7cf'], fp: 0.08 }
  };

  const COL = { wissen: '#2f6fdd', strategie: '#00897b', szenario: '#c76a12', praxis: '#7b45c9', ereignis: '#c2245f', projekt: '#7a5446', zahltag: '#2e8b3a', gate: '#ffb703', start: '#4a6882', ziel: '#ffd166', weg: '#efe0b4' };
  const PROJECTS = { bhkw: 1, motorenkraftwerk: 2, batteriespeicher: 3, 'green-rocks': 4, grosswaermepumpe: 5, campus: 6 };
  const PROJECT_NAMES = { bhkw: 'Blockheizkraftwerk (BHKW)', motorenkraftwerk: 'Motorenkraftwerk', batteriespeicher: 'Batteriespeicher', 'green-rocks': 'Rechenzentrum Green Rocks', grosswaermepumpe: 'Großwärmepumpe', campus: 'KMW Campus' };
  /* Phasenschilder: [Text, Lane, Phase] – stehen am Anfang des jeweiligen Abschnitts */
  const ZONES = [['Ausbildung', 'A', 'ausbildung', 0.6], ['Studium', 'S', 'studium', 0.6], ['Festanstellung', 'F', 'festanstellung', 0.72], ['Fachlaufbahn', 'X', 'experte', 0.5],
    ['Teamleitung', 'L', 'fuehrung', 0.15, 60], ['Weiterbildung', 'W', 'weiterbildung', 0.5], ['Projekte', 'C', 'projekt', 0.6], ['Geschäftsleitung', 'R', 'geschaeftsleitung', 0.4]];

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
  /* Rhein entlang der Vorderkante (Gaßnerallee-Ufer), Hafenbecken hinter dem Werksgelände */
  const riverPts = resample([[560, 1120], [900, 1035], [1200, 1010], [1660, 1000]], 20);
  const inBasin = (x, y) => x >= 1150 && y >= 478 && y < 600;
  function distRiver(x, y) { let d = Infinity; for (let i = 0; i + 1 < riverPts.length; i++) d = Math.min(d, segDist(x, y, riverPts[i], riverPts[i + 1])); return d; }

  const roadPts = [];
  B.roads.forEach(d => {
    const n = (d.match(/-?\d+(?:\.\d+)?/g) || []).map(Number), pts = [];
    for (let i = 0; i + 1 < n.length; i += 2) pts.push([n[i], n[i + 1]]);
    resample(pts, 4).forEach(p => roadPts.push(p));
  });
  const nearRoad = (x, y, d) => roadPts.some(p => Math.abs(p[0] - x) < d && Math.abs(p[1] - y) < d && Math.hypot(p[0] - x, p[1] - y) < d);

  const SITES = [[925, 600, 1600, 920], [760, 850, 925, 935]];
  const CITY = [0, 640, 250, 790];
  const inSite = (x, y) => SITES.some(r => x >= r[0] && x < r[2] && y >= r[1] && y < r[3]);
  const TER = [];
  for (let j = 0; j < NY; j++) {
    TER.push([]);
    for (let i = 0; i < NX; i++) {
      const x = i * G + G / 2, y = j * G + G / 2, d = distRiver(x, y);
      TER[j].push(d < 70 || inBasin(x, y) ? 'water' : inSite(x, y) ? 'concrete' : x >= CITY[0] && x < CITY[2] && y >= CITY[1] && y < CITY[3] ? 'city' : d < 92 ? 'sand' : 'grass');
    }
  }
  const terrain = (x, y) => { const i = Math.floor(x / G), j = Math.floor(y / G); return i >= 0 && j >= 0 && i < NX && j < NY ? TER[j][i] : 'out'; };

  /* ---------- Sammellisten für Animation, Tooltips, Beschriftung ---------- */
  let NOSIGN = [], HOT, STACKS, TURBINES, WATER, LABELS, OCC, SHIP_PATH, BADGES = [], COWS = [], HIKERS = [], KONTAKT_POS = [], SMOKE = [], FLUTTER = [];

  /* ---------- Boden ---------- */
  /** Bodenkachel als Viereck mit Eckhöhen; Hänge zur linken Seite hell, zur rechten dunkler. */
  function tileBase(P, i, j, color) {
    const x0 = i * G, y0 = j * G, x1 = x0 + G, y1 = y0 + G;
    const eT = elev(x0, y0), eR = elev(x1, y0), eF = elev(x1, y1), eL = elev(x0, y1);
    const sh = Math.max(0.78, Math.min(1.22, 1 + (eL - eR) * 0.022 + (eT - eF) * 0.005));
    P.poly([projFlat(x0, y0, eT), projFlat(x1, y0, eR), projFlat(x1, y1, eF), projFlat(x0, y1, eL)], PX.shade(color, sh));
  }
  function ground(P) {
    const order = [];
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) order.push([i, j]);
    order.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]));
    for (const [i, j] of order) {
      const [cx, cy] = proj(i * G + G / 2, j * G + G / 2), t = TER[j][i], h = hash(i, j);
      const win = SEASON === 'winter';
      if (t === 'water') {
        tileBase(P, i, j, win ? (h < 0.5 ? '#4b87b1' : '#4783ad') : (h < 0.5 ? '#3a88c0' : '#3784bc'));
        if (h > 0.6) P.rect(cx - 6 + ((h * 40) | 0) % 8, cy - 1 + ((h * 70) | 0) % 3, 4, 1, '#4f9dd1');
        WATER.push([cx, cy, h]);
      } else if (t === 'concrete') {
        tileBase(P, i, j, win ? (h < 0.5 ? '#dcdcd6' : '#d6d6cf') : (h < 0.5 ? '#c3c0b0' : '#bebbaa'));
        P.line(cx - 15, cy - 1, cx - 1, cy - 8, '#acaa98');
        if (h > 0.8) P.px(cx + 4, cy + 1, '#a8a594');
      } else if (t === 'city') {
        tileBase(P, i, j, win ? (h < 0.5 ? '#e4e2dc' : '#dedbd4') : (h < 0.5 ? '#d3c9b6' : '#cdc3af'));
        P.line(cx - 15, cy - 1, cx - 1, cy - 8, '#bdb29c'); P.line(cx + 1, cy - 8, cx + 15, cy - 1, '#bdb29c');
      } else if (t === 'sand') {
        tileBase(P, i, j, win ? '#e8e4d8' : '#dcc890');
        for (let k = 0; k < 4; k++) P.px(cx + Math.round((hash(i * 5 + k, j) - 0.5) * 18), cy + Math.round((hash(i, j * 5 + k) - 0.5) * 6), '#c8b37a');
      } else {
        const g = GRASS[SEASON];
        tileBase(P, i, j, g.base[Math.floor(h * 3)]);
        for (let k = 0; k < 5; k++) P.px(cx + Math.round((hash(i * 7 + k, j * 3) - 0.5) * 18), cy + Math.round((hash(i * 3, j * 7 + k) - 0.5) * 6), g.dots[k % 2]);
        if (hash(i + 99, j) < g.fp) { const fx = cx + Math.round((hash(i, j + 5) - 0.5) * 14), fy = cy + Math.round((hash(i + 5, j) - 0.5) * 4), fc = g.flower[Math.floor(hash(i + 7, j + 3) * g.flower.length)]; P.px(fx, fy, fc); P.px(fx + 1, fy + 1, SEASON === 'herbst' ? PX.shade(fc, 0.8) : '#fff'); }
      }
    }
  }
  function slab(P) {
    const face = (a, b, water, left) => {
      a = [a[0], a[1] + 1]; b = [b[0], b[1] + 1];
      P.poly([a, b, [b[0], b[1] + SLAB], [a[0], a[1] + SLAB]], water ? (left ? '#2f72a6' : '#285f8c') : (left ? '#8d6b45' : '#6c5034'));
      if (water) { P.line(a[0], a[1], b[0], b[1], '#6fb3de'); return; }
      const RIM = { fruehling: ['#58993a', '#467f33'], sommer: ['#4f8f36', '#3e7430'], herbst: ['#7d8e3a', '#6a7a32'], winter: ['#e3eaee', '#c9d4db'] }[SEASON];
      const rim = left ? RIM[0] : RIM[1], strat = left ? '#7a5a38' : '#5b4229';
      P.line(a[0], a[1], b[0], b[1], rim); P.line(a[0], a[1] + 1, b[0], b[1] + 1, rim);
      [5, 9, 12].forEach(k => P.line(a[0], a[1] + k, b[0], b[1] + k, strat));
    };
    for (let i = 0; i < NX; i++) { const j = NY - 1, [cx, cy] = proj(i * G + 20, j * G + 20); face([cx - 16, cy], [cx, cy + 8], TER[j][i] === 'water', true); }
    for (let j = 0; j < NY; j++) { const i = NX - 1, [cx, cy] = proj(i * G + 20, j * G + 20); face([cx, cy + 8], [cx + 16, cy], TER[j][i] === 'water', false); }
  }
  function roads(P) {
    // Spielweg: eigene Ebene in Phasenfarben, halbtransparent aufgelegt, damit die Wiese durchscheint
    const lay = document.createElement('canvas'); lay.width = CW; lay.height = CH;
    const Q = PX.create(lay.getContext('2d'));
    const PH = B.list.filter(n => n.phase && B.PHASES[n.phase]);
    const colAt = p => { let best = PH[0], bd = Infinity; PH.forEach(n => { const d = (n.x - p[0]) ** 2 + (n.y - p[1]) ** 2; if (d < bd) { bd = d; best = n; } }); return B.PHASES[best.phase].color; };
    const S = roadPts.map(p => [proj(p[0], p[1]), colAt(p)]);
    S.forEach(([[x, y], c]) => Q.diamond(x, y, 24, PX.shade(c, 0.6)));
    S.forEach(([[x, y], c]) => Q.diamond(x, y, 16, PX.shade(c, 1.35)));
    P.ctx.save(); P.ctx.globalAlpha = 0.45; P.ctx.drawImage(lay, 0, 0); P.ctx.restore();
    // Straßen der Aue (Asphalt): Gaßnerallee am Ufer, Kraftwerkallee, Mühlenstraße am Hafenbecken
    [[[925, 912], [1600, 912]], [[1048, 612], [1048, 912]], [[925, 612], [1600, 612]]].forEach(line => {
      const A = resample(line, 4).map(p => proj(p[0], p[1]));
      A.forEach(([x, y]) => P.diamond(x, y, 24, '#5f6469'));
      A.forEach(([x, y]) => P.diamond(x, y, 16, '#80858a'));
      A.forEach(([x, y], i) => { if (i % 6 < 2) P.px(x, y, '#f4f1e6'); });
    });
  }

  /* ---------- Bauteile ---------- */
  function bld(P, add, x, y, fw, fd, h, base, o) {
    o = o || {};
    const A = Math.max(1, Math.round(fw * K / 2)), Bb = Math.max(1, Math.round(fd * K / 2)), [bx, by] = proj(x, y);
    if (!o.noOcc) OCC.push([x - 14, y - 14, x + fw + 14, y + fd + 14]);
    add(x + fw + y + fd + (o.dz || 0), () => {
      const res = P.box(bx, by - (o.lift || 0), A, Bb, h, PX.pal(base), o);
      const snow = SEASON === 'winter' && !o.flat && !o.noSnow && h > 1;
      if (snow && !o.roof) { P.poly([res.t, res.r, res.f, res.l], '#f3f7fa'); P.line(res.l[0], res.l[1], res.f[0] - 1, res.f[1], '#cfdbe3'); P.line(res.f[0], res.f[1], res.r[0] - 1, res.r[1] + 1, '#b9c8d2'); }
      if (o.win) windows(P, res, o.win);
      if (o.roof) P.roof(res, o.roof[0], snow ? '#eef3f7' : o.roof[1], o.roof[2] || PX.shade(base, 0.85));
      if (o.after) o.after(res);
    }, [x, y, x + fw, y + fd]);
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
        if (o.stripes) bands(P, b, [8, 22, 40, 60, 80].filter(k => k < h - 4), o.stripes);
        if (o.top) bands(P, b, [0, 2, 4], o.top);
        P.rect(b.l[0] + 1, b.t[1] + 1, b.r[0] - b.l[0] - 2, 1, '#555');
        if (h > 40) { const k = 10; P.rect(b.l[0] - 1, b.l[1] + k, b.r[0] - b.l[0] + 2, 1, '#5f6469'); P.rect(b.l[0] - 1, b.l[1] + k + 1, 1, 2, '#5f6469'); P.rect(b.r[0], b.r[1] + k + 1, 1, 2, '#5f6469'); P.px((b.t[0] + b.f[0]) / 2, b.t[1] - 1, '#ff3b30'); }
        for (let k = 14; k < h - 4 && h > 40; k += 8) P.px(b.f[0] + 1, b.f[1] + k, '#8c979f');
        if (o.steam !== false) STACKS.push([(b.t[0] + b.f[0]) / 2, b.t[1], hash(x, y)]);
      }
    });
  }
  /* ---------- Detail-Bausteine ---------- */
  /** Aufbau auf einem Dach oder Bauteil in Höhe lift. */
  const onTop = (P, add, x, y, fw, fd, h, base, lift, o) => bld(P, add, x, y, fw, fd, h, base, Object.assign({}, o || {}, { lift, dz: 160 + (o && o.dz || 0), noOcc: true }));
  /** Rohrleitung auf Stützen: Punkte in Brettkoordinaten, Höhe h (px). */
  function pipe(P, add, pts, h, c, o) {
    o = o || {};
    const S = pts.map(q => proj(q[0], q[1])), d = Math.max(...pts.map(q => q[0] + q[1])) + (o.dz || 1);
    add(d, () => {
      for (let i = 0; i + 1 < S.length; i++) {
        const [x0, y0] = S[i], [x1, y1] = S[i + 1];
        if (o.supports !== false) { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 10)); for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; P.rect(x, y - h, 1, h, '#6b747c'); } }
        P.line(x0, y0 - h - 1, x1, y1 - h - 1, PX.shade(c, 1.3)); P.line(x0, y0 - h, x1, y1 - h, c);
        if (o.c2) { P.line(x0, y0 - h + 2, x1, y1 - h + 2, o.c2); }
      }
    }, o.fp);
  }
  /** Bauzaun / Werkszaun als Linie mit Pfosten. */
  function fenceLine(P, add, a, b, c) {
    const A = proj(a[0], a[1]), Bp = proj(b[0], b[1]), n = Math.max(1, Math.round(Math.abs(Bp[0] - A[0]) / 4));
    add(Math.max(a[0] + a[1], b[0] + b[1]) + 2, () => {
      P.line(A[0], A[1] - 4, Bp[0], Bp[1] - 4, c || '#9aa5ad'); P.line(A[0], A[1] - 2, Bp[0], Bp[1] - 2, PX.shade(c || '#9aa5ad', 0.85));
      for (let k = 0; k <= n; k++) { const x = A[0] + (Bp[0] - A[0]) * k / n, y = A[1] + (Bp[1] - A[1]) * k / n; P.rect(x, y - 5, 1, 5, '#6b747c'); }
    });
  }
  function lamp(P, add, x, y) { const [sx, sy] = proj(x, y); add(x + y, () => { P.rect(sx, sy - 12, 1, 12, '#5f6469'); P.rect(sx, sy - 13, 3, 1, '#5f6469'); P.px(sx + 2, sy - 12, '#ffe8a0'); }); }
  const CARS = ['#c0392b', '#2e86c1', '#ecf0f1', '#34495e', '#7f8c8d', '#d4ac0d', '#16a085'];
  function cars(P, add, x0, y0, n, dx, dy) {
    for (let i = 0; i < n; i++) { if (hash(x0 + i, y0) < 0.25) continue; const x = x0 + i * (dx || 12), y = y0 + i * (dy || 0); bld(P, add, x, y, 9, 5, 3, CARS[Math.floor(hash(i, x0) * CARS.length)], { noOcc: true, after: b => P.px(b.f[0] - 1, b.f[1] - 1, '#bfe6ff') }); }
  }
  /** Ventilatoren (Rückkühler) auf einer Dachfläche. */
  function fans(P, add, x, y, cols, rows, step, lift, base) {
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) onTop(P, add, x + c * step, y + r * step, step - 3, step - 3, 3, base || '#8c979f', lift, {
      after: b => { const cx = (b.t[0] + b.f[0]) / 2, cy = (b.t[1] + b.f[1]) / 2; P.ellipse(cx, cy, 2, 1, '#3d464d'); P.px(cx, cy, '#c9d1d6'); }
    });
  }
  /** Projektnummer als kleines Schild über dem Gebäude (Verbindung zum Projektfeld). */
  function projBadge(x, y, h, n) { const [sx, sy] = proj(x, y); BADGES.push([sx, sy - h - 8, n]); }
  function excavator(P, add, x, y) {
    const [sx, sy] = proj(x, y);
    add(x + y + 5, () => {
      P.rect(sx - 6, sy - 2, 11, 2, '#2c3e50'); P.rect(sx - 5, sy - 7, 8, 5, '#f1c40f'); P.rect(sx - 4, sy - 6, 3, 2, '#bfe6ff');
      P.line(sx + 2, sy - 7, sx + 8, sy - 13, '#d4a20b'); P.line(sx + 8, sy - 13, sx + 12, sy - 6, '#d4a20b'); P.rect(sx + 10, sy - 6, 4, 2, '#5f6469');
    });
  }
  function pile(P, add, x, y, c) { const [sx, sy] = proj(x, y); add(x + y, () => { P.ellipse(sx, sy - 1, 6, 3, PX.shade(c, 0.8)); P.ellipse(sx - 1, sy - 2, 4, 2, c); }); }
  function towerCrane(P, add, x, y, h, jib) {
    bld(P, add, x, y, 6, 6, h, '#f1c40f', { noOcc: true, after: b => {
      const tx = b.t[0], ty = b.t[1];
      for (let k = 2; k < h - 2; k += 5) P.line(b.l[0] + 1, b.l[1] + k, b.f[0], b.f[1] + k + 2, '#b38f09');
      P.rect(tx - jib, ty - 2, jib + 14, 2, '#d4a20b'); P.rect(tx + 8, ty - 1, 6, 4, '#7f8c8d'); P.rect(tx - 2, ty - 6, 3, 4, '#2c3e50');
      P.line(tx - 2, ty - 6, tx - jib, ty - 2, '#b38f09'); const hx = tx - Math.round(jib * 0.7); P.line(hx, ty, hx, ty + 16, '#2c3e50'); P.rect(hx - 1, ty + 16, 3, 2, '#2c3e50');
    } });
  }
  function transformer(P, add, x, y) { bld(P, add, x, y, 10, 8, 6, '#6f7d84', { noOcc: true, after: b => { for (let k = 0; k < 3; k++) { P.rect(b.t[0] - 3 + k * 3, b.t[1] - 3, 1, 3, '#d9dde0'); P.px(b.t[0] - 3 + k * 3, b.t[1] - 4, '#8c6b3e'); } for (let k = 1; k < 6; k += 2) P.line(b.l[0] + 1, b.l[1] + k, b.f[0] - 1, b.f[1] + k, '#55626a'); } }); }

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

  /* ---------- Kulisse (Anordnung nach dem KMW-Video zur Dekarbonisierung, Stand 12/2026) ---------- */
  function scenery(P, add) {
    /* Werksgelände nach dem KMW-Video zur Dekarbonisierung (Stand 12/2026):
       vorne am Rhein MHKW, Park, Campus und Rechenzentrum 1–3; dahinter MuFu, Großwärmepumpe, GuD und Westside;
       hinten am Hafenbecken Tanklager, Motorenkraftwerk, GuD-Kessel, BHKW und Batteriespeicher. Schematisch, nicht maßstäblich. */

    /* Hafen (Containerterminal) – links vom Werksgelände am Rhein */
    const cc = ['#c0392b', '#2e86c1', '#d4ac0d', '#27ae60', '#8e44ad', '#e67e22', '#7f8c8d', '#e84393'];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const x = 770 + c * 26, y = 880 + r * 16;
      if (nearRoad(x + 11, y + 6, 28) || hash(c + 3, r + 70) < 0.1) continue;
      const lv = 1 + Math.floor(hash(c + 19, r) * 3);
      for (let k = 0; k < lv; k++) bld(P, add, x, y, 22, 12, 5, cc[Math.floor(hash(c * 7 + k, r * 3) * 8)], { lift: k * 5, dz: k, noOcc: k > 0 });
    }
    bld(P, add, 792, 866, 6, 6, 30, '#e0a100', { noOcc: true });
    bld(P, add, 866, 866, 6, 6, 30, '#e0a100', { noOcc: true });
    bld(P, add, 792, 866, 80, 6, 4, '#f1b400', { lift: 30, dz: 80, noOcc: true });
    hot(765, 855, 890, 935, 30, 'Hafen / Containerterminal', 'Containerhafen auf der Ingelheimer Aue, seit 2011 in Betrieb (Frankenbach).');
    [[880, 860], [880, 930]].forEach(([x, y]) => { const [sx, sy] = proj(x, y); add(x + y, () => { P.rect(sx, sy - 26, 1, 26, '#5f6469'); P.rect(sx - 2, sy - 28, 5, 2, '#dfe4e8'); }); });

    /* Tanklager – hinten links am Hafenbecken */
    const TANKS = [[958, 650, 11, 26], [1004, 642, 11, 26], [962, 698, 11, 26], [1008, 692, 11, 26]];
    TANKS.forEach(([x, y, r, hh]) => {
      const [cx, cy] = proj(x, y);
      OCC.push([x - 26, y - 26, x + 26, y + 26]);
      add(x + y + 25, () => {
        P.cylinder(cx, cy, r, hh, '#e2ded0', { band: 8, bandColor: '#b8bf9c' });
        P.rect(cx + r - 3, cy - hh, 1, hh, '#8c8f80'); for (let k = 2; k < hh; k += 3) P.px(cx + r - 2, cy - hh + k, '#8c8f80');
        P.rect(cx - 4, cy - hh - Math.round(r / 2) - 1, 8, 1, '#c9c5b6');
      });
    });
    pipe(P, add, [[940, 720], [1030, 720], [1040, 640]], 3, '#8c8f80', { dz: 20 });
    hot(935, 620, 1035, 725, 34, 'Tanklager', 'Große Öltanks am Hafenbecken der Ingelheimer Aue.');

    /* Müllheizkraftwerk (grüne Fassade) – vorne links */
    bld(P, add, 940, 770, 58, 100, 24, '#8fbf9a', { win: { rows: 2, color: '#5f8f6a', step: 5, gap: 9 } });
    bld(P, add, 998, 786, 32, 66, 32, '#a7cfa8', { win: { rows: 3, color: '#5f8f6a', gap: 9 } });
    bld(P, add, 946, 800, 32, 40, 5, '#c9d8cc', { lift: 24, dz: 2, noOcc: true });
    onTop(P, add, 1001, 792, 26, 54, 4, '#88a890', 32, { win: { rows: 1, color: '#5f8f6a', step: 2 } });
    bld(P, add, 940, 770, 58, 100, 0, '#8fbf9a', { lift: 6, dz: 1, noOcc: true, outline: false, flat: true, after: b => { P.line(b.l[0], b.l[1] + 1, b.f[0] - 1, b.f[1] + 1, '#2e86c1'); P.line(b.f[0], b.f[1] + 1, b.r[0] - 1, b.r[1] + 1, '#236b9c'); } });
    chimney(P, add, 1028, 768, 9, 80, { color: '#dfe8ee' });
    // Anlieferhalle mit Toren Richtung Gaßnerallee, Rauchgasreinigung
    bld(P, add, 944, 874, 46, 24, 12, '#7fae8a', { win: { rows: 1, color: '#3e5c45', step: 6 }, after: b => { for (let k = 0; k < 4; k++) { const x = b.f[0] + 3 + k * 5, y = b.f[1] + 3 - k * 2.5; P.rect(x, y, 3, 7, '#3e4a44'); } } });
    [[1022, 862], [1030, 848]].forEach(([x, y]) => { const [cx, cy] = proj(x, y); add(x + y + 6, () => P.cylinder(cx, cy, 3, 22, '#cfd8d2', { band: 5, bandColor: '#9fb5a8' })); });
    pipe(P, add, [[1030, 848], [1032, 772]], 20, '#a8b3ad', { supports: false, dz: 30 });
    hot(935, 760, 1045, 905, 84, 'Müllheizkraftwerk (MHKW)', 'Drei Verbrennungslinien, rund 350.000 t Abfall pro Jahr. Liefert Dampf ins Mainzer Fernwärmenetz. Perspektive: Emissionsabscheidung bis spätestens 2045.');

    /* MuFu */
    bld(P, add, 1062, 770, 58, 58, 16, '#b9c0c6', { win: { rows: 3, color: '#6c7a86', step: 4, gap: 7 }, after: b => P.poly([b.t, b.r, b.f, b.l], '#7fae6e') });
    hot(1047, 760, 1127, 840, 26, 'MuFu – Multifunktionsgebäude', 'Multifunktionsgebäude mit Hochregallager, Büros und dem großen Besprechungsraum.');
    // MuFu: Hochregallager (hoher Block), Laderampen, Dachbegrünung, Lichtbänder
    bld(P, add, 1064, 772, 22, 54, 30, '#8fa3b3', { dz: 5, noOcc: true, after: b => { for (let q = 2; q < 22; q += 3) { const x = b.l[0] + q, y = b.l[1] + q / 2; P.rect(x, y + 2, 1, b.H - 4, '#7a8e9e'); } } });
    bld(P, add, 1067, 830, 50, 6, 4, '#5f6469', { noOcc: true, after: b => { for (let k = 0; k < 4; k++) { const x = b.l[0] + 3 + k * 6, y = b.l[1] + 1 + k * 3; P.rect(x, y, 3, 3, '#2c3e50'); } } });
    onTop(P, add, 1097, 790, 18, 18, 3, '#d6dde2', 16);


    /* Park vor MuFu und Campus */
    bld(P, add, 1060, 860, 52, 46, 1, '#7cc25a', { flat: true, outline: false, noOcc: true, dz: -60 });
    [[1068, 872, 4], [1092, 866, 5], [1078, 892, 4], [1102, 896, 3], [1064, 900, 3]].forEach(([x, y, s], i) => { const [tx, ty] = proj(x, y); add(x + y, () => P.tree(tx, ty, s, hash(x, y) * 0.6, SEASON)); });
    { const [bx, by] = proj(1088, 884); add(1088 + 884, () => { P.rect(bx - 3, by - 2, 7, 1, '#8d5a3b'); P.rect(bx - 3, by - 1, 1, 2, '#5a3d1e'); P.rect(bx + 3, by - 1, 1, 2, '#5a3d1e'); }); }

    /* KMW Campus – Projekt ⑥: langer Riegel quer zum Rhein, Werkstatt hinten, Verwaltung vorne */
    bld(P, add, 1120, 758, 30, 88, 22, '#c9a77a', { win: { rows: 2, color: '#7a6a4a', step: 4, gap: 7 }, after: b => { for (let k = 0; k < 4; k++) { const x = b.f[0] + 3 + k * 7, y = b.f[1] + 2 - k * 3.5; P.rect(x, y - 1, 5, 8, '#6b5a3c'); P.rect(x, y - 1, 5, 1, '#4d402a'); } } });
    for (let k = 0; k < 6; k++) onTop(P, add, 1123, 762 + k * 14, 24, 10, 1, '#2b4d7a', 22, { noSnow: true, win: { rows: 1, color: '#7fa6d6', step: 2 } });
    bld(P, add, 1120, 848, 30, 58, 30, '#e4ebf0', { win: { rows: 4, color: '#5aa0cf', step: 3, gap: 5 }, after: b => P.rect(b.l[0] + 1, b.l[1] + 2, Math.abs(b.f[0] - b.l[0]) - 2, 1, '#e30613') });
    hot(1115, 750, 1158, 910, 30, '⑥ KMW Campus', BUILD < 2 ? 'Neuer Standort mit rund 16.000 m², davon 2.500 m² Werkstatt und 1.500 m² Verwaltung, erwartet 2029.' : 'Neuer Standort mit rund 16.000 m², davon 2.500 m² Werkstatt und 1.500 m² Verwaltung – eröffnet.');
    if (BUILD < 2) {   // Verwaltungskopf eingerüstet, Kran
      add(1150 + 906 + 6, () => { const C = [proj(1118, 846), proj(1152, 846), proj(1152, 908)]; C.forEach(([x, y]) => P.line(x, y - 1, x, y - 34, '#e67e22')); [6, 12, 18, 24, 30].forEach(k => { P.line(C[0][0], C[0][1] - k, C[1][0], C[1][1] - k, '#e67e22'); P.line(C[1][0], C[1][1] - k, C[2][0], C[2][1] - k, '#e67e22'); }); });
      towerCrane(P, add, 1110, 836, 64, 30);
    } else {   // eröffnet: Fahnen am Eingang
      [[1154, 870], [1154, 882]].forEach(([x, y]) => { const [fx, fy] = proj(x, y); add(x + y + 2, () => { P.rect(fx, fy - 18, 1, 18, '#9aa5ad'); P.rect(fx + 1, fy - 18, 6, 4, '#ffffff'); P.rect(fx + 1, fy - 18, 2, 4, '#e30613'); }); });
    }
    projBadge(1135, 790, 30, 6);

    /* Motorenkraftwerk – Projekt ② (Baufeld am Hafenbecken, zwischen Tanklager und GuD): wächst mit der Karriere – Baugrube, Rohbau, Betrieb */
    bld(P, add, 1062, 628, 100, 92, 2, BUILD < 2 ? '#cdb98a' : '#c3c0b0', { flat: true, outline: false });
    const motorCrane = () => bld(P, add, 1164, 693, 7, 7, 66, '#f1c40f', {
      noOcc: true, noSnow: true, after: b => {
        const x = b.t[0], y = b.t[1];
        P.rect(x - 46, y - 2, 58, 2, '#d4a20b'); P.rect(x - 2, y - 6, 3, 4, '#2c3e50');
        P.line(x - 34, y, x - 34, y + 20, '#2c3e50'); P.rect(x - 36, y + 20, 5, 3, '#2c3e50');
        for (let k = 0; k < 68; k += 6) P.line(b.l[0] + 1, b.l[1] + k, b.f[0], b.f[1] + k + 2, '#b38f09');
      }
    });
    if (BUILD === 0) {
      bld(P, add, 1080, 648, 46, 40, 10, '#cfd6db', { lift: 2, dz: 2, noOcc: true });
      add(1062 + 100 + 628 + 92 + 3, () => {
        const C = [proj(1074, 640), proj(1152, 640), proj(1152, 710), proj(1074, 710)], H = 20, c = '#e67e22';
        C.forEach(([x, y]) => P.line(x, y - 2, x, y - 2 - H, c));
        [H, H / 2].forEach(k => C.forEach((p, i) => { const q = C[(i + 1) % 4]; P.line(p[0], p[1] - 2 - k, q[0], q[1] - 2 - k, c); }));
        for (let k = 0; k < 6; k++) { const [x, y] = proj(1142 + (k % 3) * 8, 688 + Math.floor(k / 3) * 12); P.px(x, y, '#a8925f'); }
      });
      motorCrane();
      hot(1047, 618, 1172, 728, 70, '② Motorenkraftwerk (Baugrube)', 'Rund 54 MW aus 12 wasserstofffähigen Gasmotoren, sichert auch das Rechenzentrum ab (bis 2045 mit Wasserstoff), geplant für 2027.');
      // Motorenkraftwerk-Baustelle: Fundamente, 12 Kaminstutzen, Bagger, Bürocontainer, Material, Bauzaun
      for (let k = 0; k < 12; k++) bld(P, add, 1092 + (k % 6) * 9, 696 + Math.floor(k / 6) * 9, 3, 3, 6 + (k % 3) * 3, '#9aa5ad', { lift: 2, dz: 4, noOcc: true });
      excavator(P, add, 1134, 656); excavator(P, add, 1074, 706);
      [[1138, 700, 0], [1138, 700, 1], [1152, 678, 0]].forEach(([x, y, lv]) => bld(P, add, x, y, 14, 7, 5, lv ? '#f4f6f7' : '#dfe4e8', { lift: lv * 5, dz: lv + 1, noOcc: true, win: { rows: 1, color: '#5aa0cf', step: 3 } }));
      pile(P, add, 1107, 638, '#c2a36b'); pile(P, add, 1154, 648, '#9a9a90');
      bld(P, add, 1072, 633, 24, 6, 2, '#7a5232', { noOcc: true, after: b => { for (let k = 0; k < 5; k++) P.line(b.l[0] + k, b.l[1] - 1 + k / 2, b.r[0] - 4 + k, b.r[1] - 1 + k / 2 - 2, '#a0522d'); } });
      fenceLine(P, add, [1060, 626], [1164, 626]); fenceLine(P, add, [1060, 626], [1060, 722]); fenceLine(P, add, [1060, 722], [1164, 722]);
    } else if (BUILD === 1) {
      // Rohbau: Hallenwände stehen, eingerüstet, Kran und Material
      bld(P, add, 1080, 648, 64, 48, 16, '#b9c0c6', { lift: 2, dz: 60, noOcc: true, after: b => {
        for (let k = 3; k < b.H; k += 5) { P.line(b.l[0], b.l[1] + k, b.f[0], b.f[1] + k, '#e67e22'); P.line(b.f[0], b.f[1] + k, b.r[0], b.r[1] + k, '#e67e22'); }
        for (let q = 0; q < 6; q++) { const x = b.l[0] + Math.round((b.f[0] - b.l[0]) * q / 5), y = b.l[1] + Math.round((b.f[1] - b.l[1]) * q / 5); P.line(x, y, x, y + b.H, '#c639a'); }
        P.rect(b.t[0] - 8, b.t[1] + 2, 16, 1, '#8d969c');
      } });
      motorCrane();
      excavator(P, add, 1074, 706);
      [[1138, 702, 0], [1152, 712, 0]].forEach(([x, y]) => bld(P, add, x, y, 14, 7, 5, '#dfe4e8', { noOcc: true, win: { rows: 1, color: '#5aa0cf', step: 3 } }));
      pile(P, add, 1154, 648, '#9a9a90');
      fenceLine(P, add, [1060, 626], [1164, 626]); fenceLine(P, add, [1060, 626], [1060, 722]); fenceLine(P, add, [1060, 722], [1164, 722]);
      hot(1047, 618, 1172, 728, 70, '② Motorenkraftwerk (Rohbau)', 'Rund 54 MW aus 12 wasserstofffähigen Gasmotoren, sichert auch das Rechenzentrum ab (bis 2045 mit Wasserstoff). Die Halle steht, jetzt kommen die Motoren.');
    } else {
      // In Betrieb: Motorenhalle mit 12 Abgaskaminen, Trafos und Gasleitung
      bld(P, add, 1080, 648, 64, 48, 18, '#d4dbe0', { lift: 2, dz: 60, noOcc: true, win: { rows: 2, color: '#7fa6c0', step: 3, gap: 7 },
        after: b => { P.rect(b.l[0] + 2, b.l[1] + b.H - 6, Math.abs(b.f[0] - b.l[0]) - 3, 1, '#e30613'); } });
      for (let k = 0; k < 12; k++) onTop(P, add, 1088 + (k % 6) * 9, 656 + Math.floor(k / 6) * 22, 3, 3, 9, '#9aa5ad', 20, { after: c => P.px((c.t[0] + c.f[0]) / 2, c.t[1], '#3d464d') });
      transformer(P, add, 1150, 678); transformer(P, add, 1150, 694);
      pipe(P, add, [[1064, 688], [1080, 688]], 6, '#f1c40f');
      lamp(P, add, 1154, 712);
      hot(1047, 618, 1172, 728, 70, '② Motorenkraftwerk (in Betrieb)', 'Rund 54 MW aus 12 wasserstofffähigen Gasmotoren, sichert auch das Rechenzentrum ab (bis 2045 mit Wasserstoff) – fertig gebaut und am Netz.');
    }
    projBadge(1117, 678, 40, 2);

    /* Kraftwerk 3 (GuD) in der Mitte, Kessel zum Hafenbecken hin */
    bld(P, add, 1255, 665, 72, 64, 30, '#d7dde2', { win: { rows: 3, color: '#8796a3', step: 5, gap: 10 } });
    bld(P, add, 1245, 740, 92, 44, 17, '#c2cad1', { win: { rows: 2, color: '#7d8c99', step: 4, gap: 9 } });
    bld(P, add, 1268, 675, 40, 32, 5, '#b4bcc3', { lift: 30, dz: 2, noOcc: true });
    chimney(P, add, 1218, 710, 11, 100, { color: '#e4e9ec', stripes: '#b8c3ca' });
    chimney(P, add, 1292, 639, 9, 86, { color: '#e9eee5', top: '#7cb342' });
    hot(1200, 625, 1350, 784, 118, 'Kraftwerk 3 (GuD)', 'Gas-und-Dampfturbinen-Anlage mit rund 400 MW, seit 2001 auf der Ingelheimer Aue in Betrieb. Stilllegung frühestens 2039 geplant.');
    // Kraftwerk 3: Abhitzekessel mit Rauchgaskanal, Treppenturm, Trafos, Dachlüfter, Rohrbrücke
    bld(P, add, 1228, 695, 22, 30, 38, '#cdd3d8', { dz: 4, noOcc: true, win: { rows: 3, color: '#8796a3', step: 4, gap: 10 }, after: b => { for (let k = 0; k < b.H - 4; k += 4) P.line(b.f[0] + 1, b.f[1] + k, b.r[0] - 2, b.r[1] + k + 2, '#a7b1b9'); } });
    pipe(P, add, [[1228, 710], [1220, 713]], 34, '#9aa5ad', { supports: false, dz: 60 });
    bld(P, add, 1252, 695, 6, 6, 40, '#e67e22', { dz: 5, noOcc: true, after: b => { for (let k = 2; k < 40; k += 4) P.line(b.l[0], b.l[1] + k, b.f[0], b.f[1] + k + 2, '#b85c12'); } });
    for (let k = 0; k < 4; k++) onTop(P, add, 1262 + k * 14, 677, 8, 8, 4, '#9aa5ad', 30, { after: b => P.ellipse((b.t[0] + b.f[0]) / 2, (b.t[1] + b.f[1]) / 2, 2, 1, '#3d464d') });
    transformer(P, add, 1338, 745); transformer(P, add, 1338, 760);
    pipe(P, add, [[1240, 630], [1360, 630]], 8, '#c0392b', { c2: '#2e86c1' });
    

    // GuD: Reihe der Kühlzellen und Wärmespeicher-Silos
    for (let k = 0; k < 6; k++) bld(P, add, 1248 + k * 15, 790, 13, 13, 8, '#9aa5ad', { win: null, after: b => { const cx = (b.t[0] + b.f[0]) / 2, cy = (b.t[1] + b.f[1]) / 2; P.ellipse(cx, cy, 4, 2, '#3d464d'); P.ellipse(cx, cy - 1, 3, 1, '#5f6a72'); P.px(cx, cy - 1, '#c9d1d6'); } });
    [[1262, 822], [1282, 826], [1302, 822]].forEach(([x, y]) => { const [cx, cy] = proj(x, y); OCC.push([x - 12, y - 12, x + 12, y + 12]); add(x + y + 12, () => { P.cylinder(cx, cy, 5, 30, '#d6dde2', { band: 9, bandColor: '#aeb8c0' }); P.rect(cx + 3, cy - 30, 1, 30, '#8c979f'); }); });
    hot(1245, 785, 1335, 838, 34, 'Wärmespeicher und Kühlzellen', 'Die Silos puffern die Wärme der KWK-Anlagen über mehrere Stunden; die Kühlzellen führen überschüssige Wärme ab.');

    /* Großwärmepumpe – Projekt ⑤ */
    bld(P, add, 1172, 754, 48, 36, 18, '#d5e3db', {
      after: b => [0.3, 0.55, 0.8].forEach(q => {
        const x = b.l[0] + (b.r[0] - b.l[0]) * q, y = (b.t[1] + b.f[1]) / 2 + (q - 0.55) * 3;
        P.ellipse(x, y, 4, 2, '#5f8a77'); P.ellipse(x, y, 3, 1, '#cfe3d9'); P.px(x, y, '#3b5c4d');
      })
    });
    hot(1162, 748, 1224, 794, 18, '⑤ Großwärmepumpe', 'In Planung: 30 MW Wärme, hebt Wasser von rund 30 °C auf 125 °C – mit der Abwärme des Rechenzentrums direkt nebenan.');
    // Großwärmepumpe: Wärmetauscher (liegende Behälter), Verdichterhaus, Leitungen
    [[1162, 792], [1180, 796]].forEach(([x, y]) => bld(P, add, x, y, 16, 5, 5, '#c9d0d6', { noOcc: true, after: b => { P.rect(b.l[0] - 1, b.l[1], 2, 5, '#9aa5ad'); } }));
    onTop(P, add, 1192, 762, 16, 14, 5, '#a9c1b6', 18, { win: { rows: 1, color: '#5f8a77', step: 3 } });
    pipe(P, add, [[1220, 766], [1236, 760], [1246, 756]], 7, '#c0392b', { c2: '#2e86c1', dz: 20 });   // zum Fernwärmenetz am GuD
    pipe(P, add, [[1190, 794], [1196, 850]], 6, '#4cc9f0', { c2: '#ef6c57', dz: 20 });                // Abwärme vom Rechenzentrum
    projBadge(1196, 772, 22, 5);


    /* Rechenzentrum Green Rocks – Projekt ④: drei Gebäude am Rheinufer, wachsen mit der Karriere */
    const fac = ['#ef6c57', '#ffb703', '#4cc9f0', '#95e06c', '#b392f0'];
    const facade = (o) => b => [[b.l, b.f], [b.f, b.r]].forEach(([a, z], side) => {
      const len = Math.abs(z[0] - a[0]);
      for (let q = 1, k = 0; q < len - 1; q += 3, k++) { const x = a[0] + Math.sign(z[0] - a[0]) * q, y = a[1] + (z[1] - a[1]) * q / len; P.rect(x, y + 3, 2, b.H - 6, side ? PX.shade(fac[(k + o) % 5], 0.8) : fac[(k + o) % 5]); }
    });
    const RZ = [1164, 1250, 1336];
    RZ.forEach((x, i) => {
      const j = RZ.length - 1 - i;   // Bauabschnitt: zuerst das rechte Gebäude (RZ 3 im Plan ist der erste Bau), dann nach links
      const y = 852, w = 76, d = 54, done = j === 0 || (j === 1 && BUILD >= 1) || BUILD >= 2;
      if (done) {
        bld(P, add, x, y, w, d, 26, '#eef2f5', { after: facade(j * 2) });
        fans(P, add, x + 4, y + 4, 6, 4, 12, 26, '#9aa5ad');
      } else if (j === 1 || BUILD === 1) {   // Rohbau mit Gerüst
        bld(P, add, x, y, w, d, 14, '#c9ced2', { after: b => { for (let k = 2; k < b.H; k += 4) { P.line(b.l[0], b.l[1] + k, b.f[0], b.f[1] + k, '#e67e22'); P.line(b.f[0], b.f[1] + k, b.r[0], b.r[1] + k, '#e67e22'); } } });
        towerCrane(P, add, x + w + 2, y + 10, 60, 34);
      } else {   // Baufeld mit Bauzaun
        bld(P, add, x, y, w, d, 2, '#b8b2a4', { flat: true });
        fenceLine(P, add, [x, y + d + 2], [x + w, y + d + 2]); fenceLine(P, add, [x + w, y], [x + w, y + d + 2]);
        excavator(P, add, x + 30, y + 26); pile(P, add, x + 56, y + 16, '#c2a36b');
      }
    });
    hot(1160, 840, 1415, 910, 46, '④ Rechenzentrum Green Rocks', 'Gemeinsam mit Green Mountain: drei Gebäude mit je 18 MW IT-Leistung, das erste ist fertig. Gekühlt mit Rheinwasser, die Abwärme geht über die Großwärmepumpe in die Fernwärme.');
    projBadge(1376, 885, 34, 4);

    /* BHKW (Kraftwerk 5) – Projekt ① */
    bld(P, add, 1388, 642, 58, 58, 22, '#d4e3ec', { win: { rows: 3, color: '#7fa6c0', step: 3, gap: 7 } });
    chimney(P, add, 1464, 652, 12, 76, { color: '#dfe7ec', stripes: '#c4d0d8' });
    hot(1370, 630, 1475, 715, 96, '① Blockheizkraftwerk (BHKW)', 'Kraftwerk 5: zehn Gasmotoren, 100 MW Strom und 90 MW Fernwärme. Die Abgase werden über einen Sammelkamin abgeführt. Spätestens ab 2045 mit Biomethan.');
    // BHKW: Rückkühler auf dem Dach, Abgasleitungen zum Sammelkamin, Gasdruckregelstation
    fans(P, add, 1394, 646, 4, 4, 12, 22, '#9aa5ad');
    for (let k = 0; k < 3; k++) pipe(P, add, [[1446, 660 + k * 12], [1464, 658 + k * 4]], 12 + k * 3, '#b3bec6', { supports: false, dz: 50 });
    bld(P, add, 1390, 704, 14, 8, 6, '#ecf0f1', { noOcc: true, after: b => { P.line(b.l[0] - 4, b.l[1] + 4, b.l[0], b.l[1] + 2, '#f1c40f'); P.rect(b.t[0] - 1, b.t[1] - 3, 2, 3, '#f1c40f'); } });
    projBadge(1417, 672, 30, 1);

    /* Batteriespeicher – Projekt ③ (hinten rechts neben dem BHKW) */
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      bld(P, add, 1482 + c * 27, 640 + r * 24, 22, 12, 7, '#4f95c4', { win: { rows: 1, color: '#2f6a91', step: 2 } });
      onTop(P, add, 1486 + c * 27, 642 + r * 24, 6, 5, 2, '#dfe4e8', 7);
    }
    [[1482, 714], [1510, 714]].forEach(([x, y]) => transformer(P, add, x, y));
    fenceLine(P, add, [1476, 632], [1596, 632]); fenceLine(P, add, [1476, 632], [1476, 728]); fenceLine(P, add, [1476, 728], [1596, 728]);
    hot(1475, 630, 1598, 730, 12, '③ Batteriespeicher', '22 MW Leistung, 60 MWh Kapazität in 12 Containern: speichert erneuerbaren Strom, geplant für 2027.');
    projBadge(1535, 675, 16, 3);

    /* Westside – Gewerbe rechts vom GuD */
    [[1440, 760, 46, 60, 12, '#c3c9ce'], [1440, 840, 58, 62, 9, '#d3d7da'], [1500, 845, 34, 56, 14, '#b9c0c6']].forEach(([x, y, w, d, h, c]) => bld(P, add, x, y, w, d, h, c, { win: { rows: 1, color: '#7d8c99', step: 4 }, after: b => { for (let q = 4; q < Math.abs(b.r[0] - b.f[0]) - 2; q += 6) P.rect(b.f[0] + q, b.f[1] - q / 2 + 2, 2, 4, '#6b747c'); } }));
    hot(1435, 755, 1540, 905, 20, 'Westside', 'Auf dem ehemaligen Gelände von Polycasa ist noch viel Fläche für neue Ideen.');

    /* Umspannwerk */
    [[1556, 770], [1556, 800]].forEach(([x, y]) => bld(P, add, x, y, 18, 16, 8, '#7f8c8d', { win: { rows: 1, color: '#c0c6c8', step: 2 } }));
    add(1580 + 780 + 30, () => mast(P, ...proj(1580, 780)));
    add(1580 + 850 + 30, () => mast(P, ...proj(1580, 850)));
    hot(1545, 755, 1600, 860, 34, 'Umspannwerk', 'Hier geht der Strom der Aue ins Netz von Mainz und Wiesbaden.');
    // Umspannwerk: Trafos und Portale
    transformer(P, add, 1585, 808); transformer(P, add, 1585, 822);
    add(1600 + 840, () => { const A = proj(1548, 812), Bq = proj(1548, 842); [A, Bq].forEach(([x, y]) => P.rect(x, y - 18, 1, 18, '#6b747c')); P.line(A[0], A[1] - 18, Bq[0], Bq[1] - 18, '#6b747c'); for (let k = 0; k < 3; k++) { const x = A[0] + (Bq[0] - A[0]) * (k + 1) / 4, y = A[1] + (Bq[1] - A[1]) * (k + 1) / 4 - 18; P.rect(x, y, 1, 3, '#d9dde0'); } });
    // Straßenlaternen entlang Gaßnerallee und Kraftwerkallee
    for (let x = 940; x < 1590; x += 70) lamp(P, add, x, 924);
    for (let y = 650; y < 880; y += 60) lamp(P, add, 1058, y);

    /* Baseballfeld der Mainz Athletics in der rechten oberen Ecke (Grün-Gelb), Außenfeld zur Ecke hin */
    {
      const H = [1496, 104], R = 92, at = (dx, dy) => proj(H[0] + dx, H[1] + dy);
      OCC.push([H[0] - 34, H[1] - R - 6, H[0] + R + 6, H[1] + 22]);
      const arc = []; for (let k = 0; k <= 12; k++) { const a = -Math.PI / 2 + k * Math.PI / 24; arc.push([Math.cos(a) * R, Math.sin(a) * R]); }
      add(H[0] + H[1] - 200, () => {
        // Außenfeld mit Mähstreifen, Innenfeld aus Sand, Gras im Diamanten
        P.poly([at(0, 0)].concat(arc.map(([x, y]) => at(x, y))), SEASON === 'winter' ? '#e4ece6' : '#5fae45');
        if (SEASON !== 'winter') for (let r = 20; r < R; r += 16) { const ring = []; for (let k = 0; k <= 12; k++) { const a = -Math.PI / 2 + k * Math.PI / 24; ring.push(at(Math.cos(a) * r, Math.sin(a) * r)); } for (let k = 0; k < 12; k++) { P.line(ring[k][0], ring[k][1], ring[k + 1][0], ring[k + 1][1], '#86d064'); P.line(ring[k][0], ring[k][1] + 1, ring[k + 1][0], ring[k + 1][1] + 1, '#7cc75a'); } }
        const dirt = []; for (let k = 0; k <= 12; k++) { const a = -Math.PI / 2 + k * Math.PI / 24; dirt.push(at(Math.cos(a) * 40, Math.sin(a) * 40)); }
        P.poly([at(0, 0)].concat(dirt), SEASON === 'winter' ? '#dcd2c2' : '#c98d55');
        P.poly([at(4, -4), at(26, -4), at(26, -26), at(4, -26)], SEASON === 'winter' ? '#e4ece6' : '#5fae45');
        const mound = at(14, -14); P.ellipse(mound[0], mound[1], 3, 1, '#c98d55'); P.px(mound[0], mound[1], '#ffffff');
        [[0, 0], [28, 0], [28, -28], [0, -28]].forEach(([x, y]) => { const [bx, by] = at(x, y); P.rect(bx - 1, by - 1, 3, 2, '#ffffff'); });
        // Foul-Linien
        const f1 = at(R, 0), f2 = at(0, -R), h0 = at(0, 0); P.line(h0[0], h0[1], f1[0], f1[1], '#ffffff'); P.line(h0[0], h0[1], f2[0], f2[1], '#ffffff');
        // Spieler in Weiß-Grün: Pitcher, Batter, Feldspieler
        if (SEASON !== 'winter') [[14, -14], [-2, 2], [30, -4], [30, -32], [60, -60], [70, -20], [20, -66]].forEach(([dx, dy], i) => { const [px, py] = at(dx, dy); P.rect(px, py - 4, 2, 3, '#ffffff'); P.rect(px, py - 5, 2, 1, '#1f6b3a'); P.px(px, py - 1, '#1f6b3a'); if (i === 1) P.line(px + 2, py - 5, px + 4, py - 7, '#8d5a3b'); });
      });
      // Zaun ums Außenfeld (grün mit gelber Kante)
      add(H[0] + H[1] + R, () => { for (let k = 0; k < 12; k++) { const [x0, y0] = at(...arc[k]), [x1, y1] = at(...arc[k + 1]); P.poly([[x0, y0], [x1, y1], [x1, y1 - 4], [x0, y0 - 4]], '#1f6b3a'); P.line(x0, y0 - 4, x1, y1 - 4, '#ffd23f'); } });
      // Backstop und kleine Tribüne hinter Home Plate, zwei Flutlichtmasten, Anzeigetafel
      bld(P, add, H[0] - 28, H[1] - 6, 18, 24, 8, '#d9dde0', { noOcc: true, roof: [4, '#1f6b3a'], win: { rows: 1, color: '#ffd23f', step: 3 } });
      add(H[0] + H[1] + 2, () => { const a1 = at(-6, 6), a2 = at(6, 6), a3 = at(-6, -6); P.line(a3[0], a3[1] - 10, a1[0], a1[1] - 10, '#8c979f'); P.line(a1[0], a1[1] - 10, a2[0], a2[1] - 10, '#8c979f'); [a1, a2, a3].forEach(([x, y]) => P.rect(x, y - 10, 1, 10, '#8c979f')); });
      [[-24, 26], [-40, -24]].forEach(([dx, dy]) => { const [x, y] = at(dx, dy); add(H[0] + dx + H[1] + dy + 4, () => { P.rect(x, y - 40, 1, 40, '#8c979f'); P.rect(x - 3, y - 43, 7, 3, '#5f6469'); for (let k = 0; k < 3; k++) P.px(x - 2 + k * 2, y - 42, '#fff6c4'); }); });
      { const [x, y] = at(68, -68); add(H[0] + H[1] + R + 2, () => { P.rect(x - 1, y - 18, 1, 8, '#5f6469'); P.rect(x + 9, y - 18, 1, 8, '#5f6469'); P.rect(x - 3, y - 26, 15, 9, '#13202c'); P.rect(x - 2, y - 25, 13, 7, '#1f6b3a'); P.rect(x, y - 23, 3, 3, '#ffd23f'); P.rect(x + 5, y - 23, 3, 3, '#ffd23f'); }); }
      hot(H[0] - 30, H[1] - R, H[0] + R, H[1] + 20, 40, 'Ballpark der Mainz Athletics', 'Baseball in Mainz: Die Athletics wurden 1988 gegründet, waren 2007 und 2016 Deutscher Meister und spielen seit 2011 im Ballpark am Hartmühlenweg.');
    }

    /* Teich mit Steg und Angler am Hang (Boot und Pose im dynamischen Layer); im Winter zugefroren */
    {
      const C = [POND.x, POND.y], at = (dx, dy) => proj(C[0] + dx, C[1] + dy), ice = SEASON === 'winter';
      OCC.push([C[0] - POND.rx - 14, C[1] - POND.ry - 14, C[0] + POND.rx + 14, C[1] + POND.ry + 14]);
      const ring = (rx, ry) => { const pts = []; for (let k = 0; k < 28; k++) { const a = k / 28 * 2 * Math.PI, w = 1 + Math.sin(a * 3 + 0.7) * 0.07; pts.push(at(Math.cos(a) * rx * w, Math.sin(a) * ry * w)); } return pts; };
      add(C[0] + C[1] - 200, () => {
        P.poly(ring(POND.rx + 6, POND.ry + 6), ice ? '#d9d2c4' : '#9a7a52');                   // Ufer aus Kies und Erde
        P.poly(ring(POND.rx + 2, POND.ry + 2), ice ? '#b9d6e6' : '#2f6f9e');                   // tiefe Uferkante
        P.poly(ring(POND.rx, POND.ry), ice ? '#cfe6f2' : '#3f88c0');
        P.poly(ring(POND.rx - 14, POND.ry - 11), ice ? '#e4f2f9' : '#4c97cc');
        if (ice) [[-20, -6], [14, 8], [24, -14]].forEach(([dx, dy]) => { const [x, y] = at(dx, dy); P.line(x, y, x + 7, y + 2, '#ffffff'); P.px(x + 2, y + 2, '#a9cde0'); });
        else [[-22, -10], [8, 10], [26, -16], [-6, 18]].forEach(([dx, dy]) => { const [x, y] = at(dx, dy); P.rect(x, y, 4, 1, '#bfe3f7'); });
        if (SEASON === 'fruehling' || SEASON === 'sommer') [[-34, 16], [-28, 22], [-38, 24], [30, 22]].forEach(([dx, dy], i) => { const [x, y] = at(dx, dy); P.ellipse(x, y, 2, 1, '#4f9a3a'); if (i % 2 === 0) { P.px(x, y - 1, '#f7b6d2'); P.px(x + 1, y - 1, '#ffffff'); } });
        // Schilf mit Rohrkolben
        if (!ice) [[-POND.rx + 2, -12], [-POND.rx + 6, 10], [POND.rx - 10, -24], [16, POND.ry - 2], [-10, -POND.ry + 2]].forEach(([dx, dy]) => {
          const [x, y] = at(dx, dy), c = SEASON === 'herbst' ? '#b08a3a' : '#4f8a2e';
          for (let k = 0; k < 5; k++) { const hh = 5 + (k % 3) * 2; P.rect(x + k * 2 - 4, y - hh, 1, hh, c); if (k % 2) P.rect(x + k * 2 - 4, y - hh - 2, 1, 3, '#7a4a2a'); }
        });
        else [[-POND.rx + 6, 10], [POND.rx - 10, -24]].forEach(([dx, dy]) => { const [x, y] = at(dx, dy); for (let k = 0; k < 4; k++) P.rect(x + k * 2 - 3, y - 4, 1, 4, '#c9b98a'); });
      });
      // Steg aus Holzbohlen und Angler am Stegende
      bld(P, add, C[0] + POND.rx - 26, C[1] + 4, 30, 8, 1, '#a57a4c', { noOcc: true, noSnow: true, after: b => { for (let q = 3; q < 28; q += 3) { const u = q / 30, x = b.l[0] + (b.f[0] - b.l[0]) * u, y = b.l[1] + (b.f[1] - b.l[1]) * u; P.line(x, y - 1, x + 6, y + 2, '#7a5634'); } } });
      { const [ax, ay] = at(POND.rx - 22, 8); add(C[0] + C[1] + 40, () => {
        // sitzender Angler mit Hut, Eimer daneben; im Winter mit Mütze am Eisloch
        const y0 = ay - 3;
        P.rect(ax - 1, y0 - 2, 4, 2, '#3b4a6b'); P.rect(ax + 2, y0, 1, 2, '#3b4a6b');                       // Beine
        P.rect(ax - 1, y0 - 6, 3, 4, ice ? '#c0392b' : '#4f7a3a'); P.px(ax + 1, y0 - 5, ice ? '#a93226' : '#3f6a2e');   // Jacke
        P.rect(ax - 1, y0 - 9, 3, 3, '#f0c8a0'); P.rect(ax - 2, y0 - 10, 5, 1, ice ? '#2e6fb5' : '#c9a96a'); P.rect(ax - 1, y0 - 11, 3, 1, ice ? '#2e6fb5' : '#c9a96a');   // Hut bzw. Mütze
        P.rect(ax - 5, y0 - 2, 3, 3, '#8a96a0'); P.rect(ax - 5, y0 - 2, 3, 1, '#b8c2ca');                   // Eimer
        P.line(ax + 2, y0 - 5, ax - 10, y0 - 15, '#5a3d24');                                                // Angelrute
      }); }
    }

    /* Westside: Weihnachtsbaum auf der freien Fläche (nur im Winter; Lichter blinken im dynamischen Layer) */
    if (SEASON === 'winter') {
      const [tx, ty] = proj(XMAS.x, XMAS.y);
      OCC.push([XMAS.x - 10, XMAS.y - 10, XMAS.x + 10, XMAS.y + 10]);
      add(XMAS.x + XMAS.y, () => {
        P.ellipse(tx + 2, ty, 9, 3, 'rgba(0,0,0,.15)');
        P.rect(tx - 2, ty - 5, 4, 5, '#6b4a2b'); P.rect(tx - 5, ty - 2, 10, 3, '#c0392b'); P.rect(tx - 5, ty - 2, 10, 1, '#e74c3c');   // Stamm und Kübel
        for (let i = 0; i < 4; i++) {
          const w = 13 - i * 3, y = ty - 6 - i * 8;
          P.poly([[tx - w - 1, y + 1], [tx, y - 11], [tx + w + 1, y + 1]], '#1c4a2a');
          P.poly([[tx - w, y], [tx, y - 10], [tx + w, y]], '#2f6e3c'); P.poly([[tx - w, y], [tx, y - 10], [tx, y]], '#3f8a4a');
          P.line(tx - w + 1, y - 1, tx - 2, y - 8, '#f3f7fa'); P.rect(tx - w + 1, y, w * 2 - 1, 1, '#eef3f7');   // Schnee auf den Zweigen
        }
        [[-8, -9, '#e30613'], [6, -11, '#ffd166'], [-4, -19, '#4cc9f0'], [5, -22, '#e30613'], [-2, -29, '#ffd166'], [3, -34, '#e30613'], [-6, -13, '#9b59b6'], [9, -7, '#4cc9f0']].forEach(([dx, dy, c]) => { P.rect(tx + dx, ty + dy, 2, 2, c); P.px(tx + dx, ty + dy, '#ffffff'); });
        for (let k = -9; k <= 9; k++) P.px(tx + k, ty - 14 + Math.round(Math.abs(k) * 0.55), '#c9a227');   // Lametta-Girlande
        for (let k = -6; k <= 6; k++) P.px(tx + k, ty - 26 + Math.round(Math.abs(k) * 0.6), '#c9a227');
        P.poly([[tx, ty - 48], [tx + 2, ty - 44], [tx - 2, ty - 44]], '#ffd166'); P.poly([[tx - 3, ty - 45], [tx + 3, ty - 45], [tx, ty - 42]], '#ffd166'); P.px(tx, ty - 45, '#fff6c4');   // Stern
        // Geschenke
        [[-11, '#2e6fb5', '#ffd166'], [8, '#27ae60', '#e30613'], [12, '#e30613', '#ffffff']].forEach(([dx, c, r], i) => { const x = tx + dx, y = ty - 3 + (i === 2 ? 2 : 0); P.rect(x, y - 4, 5, 4, c); P.rect(x + 2, y - 4, 1, 4, r); P.rect(x, y - 2, 5, 1, r); P.px(x + 1, y - 5, r); P.px(x + 3, y - 5, r); });
      });
      hot(XMAS.x - 14, XMAS.y - 14, XMAS.x + 14, XMAS.y + 14, 40, 'Weihnachtsbaum', 'Frohe Weihnachten von der Ingelheimer Aue!');
    }

    /* Hafenbrücke über das Becken */
    bld(P, add, 1168, 470, 16, 140, 3, '#6b737b', {
      lift: 10, dz: 40, noOcc: true, after: b => {
        for (let i = 0; i <= 40; i++) { const q = i / 40, x = b.l[0] + (b.f[0] - b.l[0]) * q, y = b.l[1] + (b.f[1] - b.l[1]) * q; P.px(x, y - 3, '#3d444b'); }
      }
    });
    [505, 545].forEach(y => bld(P, add, 1172, y, 8, 8, 10, '#8b8f94', { noOcc: true }));

    /* Rhein und Uferbäume entlang der Gaßnerallee */
    for (let x = 885; x < 1600; x += 16) {
      const y = 928 + Math.round(hash(x, 3) * 6);
      if (terrain(x, y) === 'water') continue;
      const [sx, sy] = proj(x, y);
      add(x + y, () => P.tree(sx, sy, 3 + Math.floor(hash(x, 4) * 2), hash(x, 5) * 0.6, SEASON));
    }

    /* Mainz am linken Rand neben dem Start: Dom St. Martin (rote Sandsteinbasilika mit sechs Türmen) und Altstadt */
    {
      const SAND = '#b5603f', SAND2 = '#c9764f', ROOF = '#55616b', COPPER = '#5f9e8f';
      const arches = (n, c) => b => { [[b.l, b.f], [b.f, b.r]].forEach(([a, z]) => { const len = Math.abs(z[0] - a[0]); for (let q = 3; q < len - 2; q += n) { const x = a[0] + Math.sign(z[0] - a[0]) * q, y = a[1] + (z[1] - a[1]) * q / len; P.rect(x, y + 4, 2, Math.max(2, b.H - 8), c || '#4a2418'); P.px(x, y + 3, SAND2); } P.line(a[0], a[1] + 2, z[0], z[1] + 2, SAND2); }); };
      // Langhaus mit Seitenschiffen
      bld(P, add, 72, 690, 56, 30, 9, SAND, { roof: [4, ROOF], after: arches(5) });
      bld(P, add, 76, 696, 48, 18, 15, SAND, { roof: [6, ROOF], dz: 1, noOcc: true, after: arches(6) });
      // Westquerhaus und Westchor (Dreikonchenanlage, hier als gestufte Blöcke)
      bld(P, add, 56, 684, 16, 42, 16, SAND, { roof: [6, ROOF], after: arches(6) });
      bld(P, add, 46, 694, 10, 22, 13, SAND, { roof: [5, ROOF], after: arches(5) });
      // Westvierungsturm: Sandsteinsockel, zwei Galerie-Geschosse, gestufter Helm mit Laterne
      bld(P, add, 58, 697, 12, 16, 10, SAND, { lift: 16, dz: 6, noOcc: true, after: arches(4, '#3a1a12') });
      bld(P, add, 60, 699, 8, 12, 8, SAND2, { lift: 26, dz: 7, noOcc: true, after: arches(3, '#3a1a12') });
      bld(P, add, 61, 701, 6, 8, 6, SAND, { lift: 34, dz: 8, noOcc: true, after: b => {
        const x = (b.t[0] + b.f[0]) / 2, y = b.t[1] + 1;
        P.poly([[x - 5, y + 3], [x - 3, y - 3], [x + 3, y - 3], [x + 5, y + 3]], '#4a565f');        // geschwungene Haube
        P.rect(x - 2, y - 7, 4, 4, SAND2); P.rect(x - 1, y - 6, 1, 2, '#3a1a12');                  // Laterne
        P.poly([[x - 3, y - 7], [x, y - 13], [x + 3, y - 7]], '#4a565f'); P.rect(x, y - 16, 1, 3, '#d4ac0d'); P.rect(x - 1, y - 15, 3, 1, '#d4ac0d');
      } });
      // Ostchor mit achteckigem Ostturm (spitzer Helm)
      bld(P, add, 128, 694, 12, 22, 14, SAND, { roof: [5, ROOF], after: arches(5) });
      bld(P, add, 129, 699, 9, 12, 9, SAND2, { lift: 14, dz: 6, noOcc: true, after: b => {
        arches(3, '#3a1a12')(b);
        const x = (b.t[0] + b.f[0]) / 2, y = b.t[1] + 1;
        P.poly([[x - 5, y + 3], [x, y - 13], [x + 5, y + 3]], '#4a565f'); P.poly([[x, y - 13], [x + 5, y + 3], [x, y + 5]], '#3c474f'); P.px(x, y - 14, '#d4ac0d');
      } });
      // Vier runde Treppentürme mit Kegeldächern
      [[50, 688], [50, 726], [136, 690], [136, 722]].forEach(([x, y], i) => {
        const [cx, cy] = proj(x, y), hh = i < 2 ? 26 : 24;
        add(x + y + 30, () => { P.cylinder(cx, cy, 3, hh, SAND, { band: 7, bandColor: SAND2 }); P.rect(cx, cy - hh + 6, 1, 2, '#3a1a12'); P.rect(cx, cy - hh + 13, 1, 2, '#3a1a12'); P.poly([[cx - 4, cy - hh - 1], [cx, cy - hh - 9], [cx + 4, cy - hh - 1]], i < 2 ? '#4a565f' : COPPER); });
      });
      // Marktplatz mit Heunensäule vor dem Ostchor
      bld(P, add, 146, 700, 24, 20, 1, '#d8cfc0', { flat: true, outline: false, noOcc: true, dz: -20 });
      { const [cx, cy] = proj(158, 710); add(158 + 710 + 4, () => { P.rect(cx, cy - 10, 2, 10, '#c9a37a'); P.rect(cx - 1, cy - 11, 4, 1, '#a07a52'); P.rect(cx - 1, cy, 4, 1, '#8f7b66'); }); }
      hot(40, 680, 172, 740, 46, 'Mainzer Dom St. Martin', 'Über 1000 Jahre alt: Die romanische Basilika aus rotem Sandstein mit sechs Türmen ist das Wahrzeichen von Mainz. Davor der Marktplatz mit der Heunensäule.');
    }
    /* Johannes Gutenberg-Universität rechts vom Dom: Forum mit Durchgang, Studierende */
    {
      // Forum universitatis: langer Bau mit hellem Mittelrisalit und Durchgang (Haupteingang der JGU)
      bld(P, add, 204, 694, 20, 64, 14, '#e6dcc8', { roof: [6, '#8c3b2a'], win: { rows: 2, color: '#6d8ca3', step: 3 }, after: b => {
        const len = Math.abs(b.r[0] - b.f[0]), pt = (q, dy) => [Math.round(b.f[0] + (b.r[0] - b.f[0]) * q / len), Math.round(b.f[1] + (b.r[1] - b.f[1]) * q / len) + dy];
        const m = len / 2;
        for (let q = m - 5; q <= m + 5; q++) { const [x, y] = pt(q, 0); P.rect(x, y + 1, 1, b.H - 1, '#f3ece0'); }            // Risalit
        for (let q = m - 3; q <= m + 3; q++) { const [x, y] = pt(q, 0), arch = Math.abs(q - m) >= 3 ? 9 : Math.abs(q - m) >= 2 ? 7 : 6; P.rect(x, y + arch, 1, b.H - arch, '#2b2620'); }   // Durchgang mit Rundbogen
        for (let q = m - 2; q <= m + 2; q++) { const [x, y] = pt(q, 0); P.px(x, y + b.H - 1, '#c9a37a'); }                       // Licht vom Innenhof
        const [gx, gy] = pt(m, 0); P.poly([[gx - 6, gy + 1], [gx, gy - 4], [gx + 6, gy + 1]], '#8c3b2a'); P.line(gx - 6, gy + 1, gx + 6, gy + 1, '#f3ece0');   // Giebel
      } });
      { const [fx, fy] = proj(228, 700); add(228 + 700 + 4, () => { P.rect(fx, fy - 20, 1, 20, '#9aa5ad'); P.rect(fx + 1, fy - 20, 6, 4, '#c00a2e'); P.rect(fx + 1, fy - 18, 6, 1, '#ffffff'); }); }
      [[232, 722, '#2e6fb5'], [236, 734, '#e67e22'], [230, 760, '#27ae60']].forEach(([x, y, c]) => { const [px, py] = proj(x, y); add(x + y, () => { P.rect(px, py - 4, 2, 3, c); P.rect(px, py - 6, 2, 2, '#f2c9a0'); P.px(px, py - 1, '#2b3140'); }); });
      [[200, 690, 250, 762, 30], [40, 680, 172, 740, 50]].forEach(([x0, y0, x1, y1, hh]) => { const c = [proj(x0, y0), proj(x1, y0), proj(x1, y1), proj(x0, y1)]; NOSIGN.push([Math.min(...c.map(q => q[0])), Math.min(...c.map(q => q[1])) - hh, Math.max(...c.map(q => q[0])), Math.max(...c.map(q => q[1]))]); });   // keine Schilder über Dom und Uni
      hot(200, 690, 250, 762, 26, 'Johannes Gutenberg-Universität Mainz', 'Benannt nach dem Erfinder des Buchdrucks mit beweglichen Lettern: Hier beginnt der Weg über das Studium.');
    }
    const HOUSES = [[15, 760, '#f3e6cf', '#b5543c'], [50, 770, '#e9d8bd', '#8c3b2a'], [15, 795, '#f0dccd', '#b5543c'], [15, 630, '#e9d8bd', '#b5543c'], [50, 640, '#f0dccd', '#8c3b2a'], [15, 600, '#efe1c6', '#b5543c'], [90, 765, '#f3e6cf', '#7a4a3a'], [15, 830, '#e9d8bd', '#8c3b2a']];
    /** Fachwerk: Schwellen und Rähm, Ständer im 6-px-Raster, Streben im Erdgeschoss, Fenster in den Gefachen. */
    const fachwerk = b => [[b.l, b.f], [b.f, b.r]].forEach(([a, z], side) => {
      const len = Math.abs(z[0] - a[0]), sg = Math.sign(z[0] - a[0]), H = b.H, mid = Math.round(H / 2), beam = side ? '#4a2e1f' : '#5c3a26';
      const pt = (q, dy) => [a[0] + sg * q, Math.round(a[1] + (z[1] - a[1]) * q / len) + dy];
      [1, mid, H - 1].forEach(dy => { const p0 = pt(0, dy), p1 = pt(len, dy); P.line(p0[0], p0[1], p1[0], p1[1], beam); });
      for (let q = 0; q <= len; q += 6) { const p0 = pt(q, 1), p1 = pt(q, H - 1); P.line(p0[0], p0[1], p1[0], p1[1], beam); }
      for (let q = 0, k = 0; q + 6 <= len; q += 6, k++) {
        const w1 = pt(q + 3, 3); P.rect(w1[0] - 1, w1[1], 2, Math.max(2, mid - 4), side ? '#6f8ea6' : '#86a9c2');                    // Obergeschoss-Fenster
        if (k % 2 === 0) { const p0 = pt(q, H - 1), p1 = pt(q + 6, mid); P.line(p0[0], p0[1], p1[0], p1[1], beam); }                // Strebe
        else { const w2 = pt(q + 3, mid + 2); P.rect(w2[0] - 1, w2[1], 2, Math.max(2, H - mid - 4), side ? '#6f8ea6' : '#86a9c2'); }
      }
    });
    HOUSES.forEach(([x, y, w, r], i) => { if (!nearRoad(x + 14, y + 12, 36)) bld(P, add, x, y, 28, 24, 14 + (i % 3) * 4, '#f4ead8', { roof: [7, r], after: b => { fachwerk(b); if (i % 2 === 0) { const cx = b.t[0] + 4, cy = b.t[1] + 2; P.rect(cx, cy - 4, 2, 5, '#7a4a3a'); P.rect(cx, cy - 4, 2, 1, '#5a3428'); SMOKE.push([cx + 1, cy - 5, i]); } } }); });

    /* Schrebergarten am Ruhestand */
    const GX0 = 8, GY0 = 12, GX1 = 98, GY1 = 78;
    bld(P, add, GX0, GY0, GX1 - GX0, GY1 - GY0, 1, '#7cc25a', { flat: true, outline: false, dz: -400 });
    const fence = (x0, y0, x1, y1) => {
      const [a0, b0] = proj(x0, y0), [a1, b1] = proj(x1, y1), n = Math.max(Math.abs(a1 - a0), 1);
      P.line(a0, b0 - 4, a1, b1 - 4, '#f4efe2'); P.line(a0, b0 - 2, a1, b1 - 2, '#d9d2c0');
      for (let k = 0; k <= n; k += 4) { const x = a0 + (a1 - a0) * k / n, y = b0 + (b1 - b0) * k / n; P.rect(x, y - 5, 1, 5, '#f4efe2'); }
    };
    add(GX0 + GY0 - 1, () => { fence(GX0, GY0, GX1, GY0); fence(GX0, GY0, GX0, GY1); });
    // Beete mit Gemüse
    [0, 1, 2].forEach(r => bld(P, add, 46, 22 + r * 16, 44, 9, 2, '#7a5232', {
      noOcc: true, outline: false, after: b => {
        for (let k = 0; k < 7; k++) { const x = b.l[0] + 3 + k * 3, y = b.l[1] + 1 - k * 1.5 + (b.f[1] - b.l[1]) * 0.5; P.px(x, y - 1, '#3f8a3c'); P.px(x, y - 2, k % 3 === 1 ? '#e74c3c' : '#5fb84a'); }
      }
    }));
    // Gartenlaube
    bld(P, add, 14, 18, 26, 22, 10, '#c98d4f', { roof: [6, '#b5543c'], win: { rows: 1, color: '#f6e7c1', step: 5 }, after: b => P.rect(b.f[0] - 3, b.f[1] + 2, 2, 6, '#6b4a2b') });
    // Apfelbaum, Blumen, Gartenzwerg
    { const [tx, ty] = proj(24, 62); add(24 + 62 + 5, () => { P.tree(tx, ty, 5, 0.1, SEASON); if (SEASON !== 'winter') [[-3, -11], [2, -13], [1, -8], [-1, -14]].forEach(([dx, dy]) => P.px(tx + dx, ty + dy, SEASON === 'fruehling' ? '#ffd1e0' : '#e53935')); }); }   // Blüten im Frühling, Äpfel im Sommer und Herbst
    { const [fx, fy] = proj(38, 70); add(38 + 70, () => [[0, 0, '#ffd166'], [3, 1, '#f78fb3'], [6, 0, '#ffffff'], [9, 1, '#b392f0'], [12, 0, '#ffd166']].forEach(([dx, dy, c]) => { P.px(fx + dx - 6, fy + dy - 3, '#3f8a3c'); P.px(fx + dx - 6, fy + dy - 4, c); })); }
    { const [zx, zy] = proj(40, 46); add(40 + 46 + 2, () => P.sprite(zx - 2, zy - 7, ['..r..', '.rrr.', 'rrrrr', '.sss.', '.www.', 'bbbbb', '.b.b.'], { r: '#e53935', s: '#f2c9a0', w: '#ffffff', b: '#2e6fb5' })); }
    add(GX1 + GY1 + 1, () => { fence(GX1, GY0, GX1, GY1); fence(GX0, GY1, 60, GY1); fence(78, GY1, GX1, GY1); });
    // Wegweiser „Rheinhessen“ links vom Schrebergarten
    {
      const [wx, wy] = [30, 128], [sx, sy] = proj(wx, wy);
      OCC.push([wx - 22, wy - 22, wx + 22, wy + 22]);
      add(wx + wy + 4, () => {
        P.rect(sx, sy - 26, 2, 26, '#6b4a2b'); P.rect(sx + 1, sy - 26, 1, 26, '#8a6136'); P.rect(sx - 1, sy - 1, 4, 2, '#5a3d1e');
        const tw = P.textWidth('RHEINHESSEN'), x0 = sx - tw - 6, y0 = sy - 24;
        P.poly([[x0 - 4, y0 + 4], [x0, y0 - 1], [sx + 4, y0 - 1], [sx + 4, y0 + 9], [x0, y0 + 9]], '#3d2a18');
        P.poly([[x0 - 3, y0 + 4], [x0 + 1, y0], [sx + 3, y0], [sx + 3, y0 + 8], [x0 + 1, y0 + 8]], '#f4ecd8');
        P.text(x0 + 2, y0 + 2, 'RHEINHESSEN', '#7a2e3a');
        // kleine Weintraube auf der Spitze
        [[0, 0], [2, 0], [1, 2], [-1, 2], [3, 2], [0, 4], [2, 4], [1, 6]].forEach(([dx, dy]) => P.rect(sx + dx - 1, sy - 34 + dy, 2, 2, SEASON === 'winter' ? '#8e6f9e' : '#6b2f5a'));
        P.px(sx + 1, sy - 35, '#4f8f36'); P.px(sx + 2, sy - 36, '#4f8f36');
      });
      HOT.push({ box: [sx - 56, sy - 38, sx + 6, sy + 2], title: 'Wegweiser Rheinhessen', text: 'Gleich hinter Mainz beginnt Rheinhessen, das größte Weinbaugebiet Deutschlands – ein schönes Ziel für den Ruhestand.' });
    }
    label(45, 20, 22, 'Feierabend im Schrebergarten', { bg: '#8a5a00', border: '#3d2800', color: '#ffe8a8' });
    hot(GX0, GY0, GX1, GY1, 16, 'Schrebergarten', 'Ruhestand: Gemüse, Gartenlaube und Zeit für die Familie – der verdiente Feierabend.');
  }

  /* ---------- Spielfelder ---------- */
  function fields(P, add) {
    B.list.forEach(n => {
      const [sx, sy] = proj(n.x, n.y), d = n.x + n.y;
      if (n.key === 'weg') { add(d, () => P.box(sx, sy - 3, 3, 3, 2, PX.pal(COL.weg))); return; }
      if (n.key === 'start') {
        // Schule: zweigeschossiger Bau mit Uhrtürmchen, Schulhof mit Basketballkorb, Fahnenmast und Schulbus
        bld(P, add, 8, 940, 46, 36, 16, '#f0d9a8', { roof: [7, '#b5543c'], win: { rows: 2, color: '#6d8ca3', step: 3, gap: 7 }, after: b => { const x = (b.l[0] + b.f[0]) / 2, y = (b.l[1] + b.f[1]) / 2; P.rect(x - 2, y + 9, 5, 7, '#7a4a2b'); P.rect(x - 3, y + 8, 7, 1, '#5a3a22'); } });
        bld(P, add, 24, 950, 10, 12, 6, '#f6e7c1', { lift: 23, dz: 4, noOcc: true, after: b => { const x = (b.t[0] + b.f[0]) / 2, y = b.t[1] + 3; P.disc(x, y + 4, 2, '#ffffff'); P.px(x, y + 3, '#13202c'); P.px(x + 1, y + 4, '#13202c'); P.poly([[x - 5, y + 1], [x, y - 5], [x + 5, y + 1]], '#b5543c'); P.rect(x, y - 8, 1, 3, '#d4ac0d'); } });
        bld(P, add, 56, 952, 18, 22, 1, '#c9c0b0', { flat: true, outline: false, noOcc: true, dz: -30 });
        { const [hx, hy] = proj(70, 958); add(70 + 958 + 2, () => { P.rect(hx, hy - 12, 1, 12, '#5f6469'); P.rect(hx - 3, hy - 13, 4, 3, '#ffffff'); P.rect(hx - 2, hy - 11, 2, 1, '#e67e22'); }); }
        { const [fx, fy] = proj(60, 944); add(60 + 944 + 2, () => { P.rect(fx, fy - 20, 1, 20, '#9aa5ad'); P.rect(fx + 1, fy - 20, 6, 4, '#2e6fb5'); }); }
        { const [bx2, by2] = proj(62, 978); add(62 + 978 + 3, () => { P.box(bx2, by2, 6, 3, 5, PX.pal('#f4c430')); P.rect(bx2 - 5, by2 - 5, 3, 1, '#13202c'); }); }
        HOT.push((() => { const [sx2, sy2] = proj(30, 958); return { box: [sx2 - 28, sy2 - 34, sx2 + 28, sy2 + 8], title: 'Schule', text: 'Hier beginnt alles: Mit dem Schulabschluss startet dein Weg – Ausbildung oder Studium?' }; })());
        add(d, () => P.box(sx, sy - 6, 6, 6, 4, PX.pal(COL.start)));
        { const [lx, ly] = proj(31, 958); LABELS.push([lx, ly - 52, 'Start', { bg: '#4a6882', up: true }]); }
        return;
      }
      if (n.key === 'ziel') {
        add(d, () => P.box(sx, sy - 6, 6, 6, 4, PX.pal(COL.ziel)));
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
        if (n.projektId) P.text(sx - 1, sy - 7, String(PROJECTS[n.projektId]), '#fff8e1');
      });
      if (n.fork) add(d + 1, () => P.sprite(sx - 22, sy - 22, ['ooooooo.', 'oyyyyyyo', 'ooooooo.', '...b....', '.ooooooo', 'oyyyyyyo', '.ooooooo', '...b....', '...b....', '...b....', '..bbb...'], { o: '#3d2a14', y: '#ffd166', b: '#6b4a2b' }));
    });
  }

  /* ---------- Statisten: Kollegen-Netzwerk, Windräder am oberen Rand, Kuhweiden, Wanderwege ---------- */
  function extras(P, add) {
    const nodeS = B.list.map(n => proj(n.x, n.y));
    const freeAt = (x, y, r) => terrain(x, y) === 'grass' && !nearRoad(x, y, r) && !OCC.some(o => x > o[0] - 10 && x < o[2] + 10 && y > o[1] - 10 && y < o[3] + 10)
      && !nodeS.some(([nx, ny]) => { const [sx, sy] = proj(x, y); return Math.abs(nx - sx) < 18 && sy - ny > -8 && sy - ny < 40; });
    // Wenige abschnittstypische Orte auf den Freiflächen (bewusst sparsam)
    const spot = (cx, cy, w, d) => {
      for (let r = 30; r <= 260; r += 10) for (let a = 0; a < 24; a++) {
        const x = cx + Math.cos(a * Math.PI / 12) * r - w / 2, y = cy + Math.sin(a * Math.PI / 12) * r - d / 2;
        if ([[x, y], [x + w, y], [x, y + d], [x + w, y + d], [x + w / 2, y + d / 2]].every(([qx, qy]) => freeAt(qx, qy, 18))) return [Math.round(x), Math.round(y)];
      }
      return null;
    };
    const LM = [
      ['A', 0.3, 50, 34, (x, y) => {    // Lehrwerkstatt bei der Ausbildung
        bld(P, add, x, y, 50, 34, 11, '#b5603f', { roof: [7, '#4f5a63'], win: { rows: 1, color: '#f6e7c1', step: 5 }, after: b => { for (let k = 0; k < 2; k++) { const qx = b.f[0] + 4 + k * 8, qy = b.f[1] + 2 - k * 4; P.rect(qx, qy, 5, 7, '#5a3a2a'); } } });
        pile(P, add, x + 58, y + 14, '#9aa5ad');
        return ['Lehrwerkstatt', 'Hier lernen Azubis Feilen, Schweißen und Schalten – und bald auch, wie Sensordaten bei der Wartung helfen.'];
      }],
      ['P2', 0.5, 70, 46, (x, y) => {   // Solarpark bei den Projekten
        for (let r = 0; r < 4; r++) bld(P, add, x, y + r * 12, 70, 6, 3, '#2b4d7a', { noOcc: r > 0, noSnow: true, win: { rows: 1, color: '#7fa6d6', step: 3 } });
        transformer(P, add, x + 74, y + 20);
        return ['Solarpark', 'Freiflächen-Photovoltaik: Ausbau der Erneuerbaren gehört zu den Zukunftsplänen der KMW.'];
      }],
      ['R', 0.6, 60, 44, (x, y) => {    // Weinberg vor dem Ruhestand
        for (let r = 0; r < 5; r++) {
          const [ax, ay] = proj(x, y + r * 9), [bx, by] = proj(x + 60, y + r * 9);
          add(x + 60 + y + r * 9, () => { P.line(ax, ay - 2, bx, by - 2, '#6b4a2b'); for (let k = 0; k <= 12; k++) { const qx = ax + (bx - ax) * k / 12, qy = ay + (by - ay) * k / 12; P.rect(qx, qy - 5, 1, 4, '#6b4a2b'); if (SEASON !== 'winter') { P.px(qx - 1, qy - 6, SEASON === 'herbst' ? '#c9882a' : '#4f8f36'); P.px(qx + 1, qy - 5, SEASON === 'herbst' ? '#a0522d' : '#5fb84a'); if (SEASON === 'herbst' && k % 3 === 1) P.px(qx, qy - 4, '#6b2f5a'); } } });
        }
        OCC.push([x - 10, y - 10, x + 70, y + 56]);
        return ['Weinberg', 'Rheinhessen lässt grüßen: Hier wird die Weinlese zum Feierabend-Programm.'];
      }]
    ];
    LM.forEach(([lane, fr, w, d, draw]) => {
      const ids = B.lanes[lane]; if (!ids) return;
      const n = B.nodes[ids[Math.floor((ids.length - 1) * fr)]], at = spot(n.x, n.y, w, d);
      if (!at) return;
      const [title, text] = draw(at[0], at[1]);
      OCC.push([at[0] - 12, at[1] - 12, at[0] + w + 12, at[1] + d + 12]);
      hot(at[0], at[1], at[0] + w, at[1] + d, 16, title, text);
    });
    // Schmetterlinge/Bienen: ein paar Wiesenstellen abseits der Wege
    for (let k = 0; k < 60 && FLUTTER.length < 9; k++) { const x = 120 + hash(k, 91) * 1300, y = 60 + hash(k, 92) * 850; if (freeAt(x, y, 30)) FLUTTER.push(proj(x, y)); }
    // Kollegen-Netzwerk: jede Person steht neben dem Weg in ihrem Abschnitt
    Object.entries(FA.KONTAKTE || {}).forEach(([id, k]) => {
      const ids = k.ort && B.lanes[k.ort.lane];
      if (!ids) return;
      const n = B.nodes[ids[Math.floor((ids.length - 1) * k.ort.fr)]];
      let best = null;
      for (let r = 18; r <= 120 && !best; r += 6) for (let a = 0; a < 16 && !best; a++) {
        const x = n.x + Math.cos(a * Math.PI / 8) * r, y = n.y + Math.sin(a * Math.PI / 8) * r;
        if (freeAt(x, y, 16) && !KONTAKT_POS.some(c => Math.hypot(c.x - x, c.y - y) < 40)) best = [x, y];
      }
      if (!best) return;
      const [x, y] = best, [sx, sy] = proj(x, y);
      OCC.push([x - 14, y - 14, x + 14, y + 14]);
      KONTAKT_POS.push({ id, x, y });
      HOT.push({ box: [sx - 8, sy - 26, sx + 8, sy + 2], title: k.icon + ' ' + k.name + ' – ' + k.rolle, text: 'Abschnitt: ' + k.treff + '. Gute Antworten hier, besonders zu ihren Themen, bringen dich mit ' + k.name + ' in Kontakt.' });
    });
    // Windräder entlang der hinteren Kante (oben)
    let placed = 0;
    for (let x = 240; x <= 1480 && placed < 5; x += 20) {
      const y = 28;
      if (!freeAt(x, y, 46) || TURBINES.some(([tx]) => Math.abs(tx - proj(x, y)[0]) < 40)) continue;
      const [sx, sy] = proj(x, y);
      OCC.push([x - 30, y - 30, x + 30, y + 30]);
      const hgt = 44 + (placed % 3) * 6;
      add(x + y + 10, () => { P.rect(sx - 1, sy - hgt, 3, hgt, '#f4f6f7'); P.rect(sx + 1, sy - hgt, 1, hgt, '#c9d1d6'); P.rect(sx - 2, sy - hgt - 2, 6, 3, '#dfe4e8'); P.ellipse(sx, sy, 4, 2, '#5b9a3b'); });
      TURBINES.push([sx, sy - hgt - 1]);
      HOT.push({ box: [sx - 14, sy - hgt - 14, sx + 14, sy + 2], title: 'Windrad', text: 'Die KMW erzeugt Strom auch in Wind- und Solarparks in der Region.' });
      placed++; x += 120;
    }
    // Kuhweiden: freie Wiesenstücke, auf denen 3–4 Kühe Platz haben
    const herds = [];
    for (let i = 0; i < 4000 && herds.length < 4; i++) {
      const x = 40 + hash(i, 71) * (B.W - 80), y = 40 + hash(i, 72) * (B.H - 80);
      if (![[0, 0], [30, 0], [0, 25], [30, 25]].every(([dx, dy]) => freeAt(x + dx, y + dy, 40))) continue;
      if (herds.some(([hx, hy]) => Math.hypot(hx - x, hy - y) < 260)) continue;
      herds.push([x, y]);
      OCC.push([x - 15, y - 15, x + 45, y + 40]);
      const n = 3 + (herds.length % 2);
      for (let k = 0; k < n; k++) COWS.push({ x: x + (k % 2) * 26 + hash(k, i) * 8, y: y + Math.floor(k / 2) * 20 + hash(i, k) * 6, s: hash(k + 3, i), flip: hash(k, i + 9) < 0.5 });
      // Weidezaun
      const C = [proj(x - 10, y - 10), proj(x + 42, y - 10), proj(x + 42, y + 38), proj(x - 10, y + 38)];
      add(x + y - 20, () => { [[0, 1], [0, 3]].forEach(([a, b]) => { P.line(C[a][0], C[a][1] - 3, C[b][0], C[b][1] - 3, '#8b6a44'); }); for (let k = 0; k < 4; k++) P.rect(C[k][0], C[k][1] - 5, 1, 5, '#6b4a2b'); });
      add(x + y + 70, () => { [[1, 2], [3, 2]].forEach(([a, b]) => P.line(C[a][0], C[a][1] - 3, C[b][0], C[b][1] - 3, '#8b6a44')); [1, 2, 3].forEach(k => P.rect(C[k][0], C[k][1] - 5, 1, 5, '#6b4a2b')); });
      HOT.push({ box: [C[3][0] - 4, C[0][1] - 14, C[1][0] + 4, C[2][1] + 2], title: 'Kuhweide', text: 'Auf den Rheinwiesen grasen Kühe – ganz ohne KI.' });
    }
    // Wanderwege: zwischen zwei freien Wiesenpunkten
    for (let i = 0, n = 0; i < 4000 && n < 3; i++) {
      const a = [60 + hash(i, 81) * (B.W - 120), 60 + hash(i, 82) * (B.H - 120)];
      const b = [a[0] + (hash(i, 83) - 0.5) * 360, a[1] + (hash(i, 84) - 0.5) * 220];
      if (!freeAt(a[0], a[1], 30) || !freeAt(b[0], b[1], 30) || Math.hypot(b[0] - a[0], b[1] - a[1]) < 160) continue;
      let ok = true;
      for (let k = 1; k < 10 && ok; k++) { const x = a[0] + (b[0] - a[0]) * k / 10, y = a[1] + (b[1] - a[1]) * k / 10; if (terrain(x, y) === 'water' || terrain(x, y) === 'concrete') ok = false; }
      if (!ok) continue;
      HIKERS.push({ a, b, sp: 0.012 + hash(i, 85) * 0.01, o: hash(i, 86) });
      n++;
    }
  }

  function trees(P, add) {
    const nodeS = B.list.map(n => proj(n.x, n.y));
    for (let i = 0, n = 0; i < 3000 && n < 190; i++) {
      const x = 15 + hash(i, 1) * (B.W - 30), y = 15 + hash(i, 2) * (B.H - 30);
      if (terrain(x, y) !== 'grass' || nearRoad(x, y, 34) || OCC.some(r => x > r[0] && x < r[2] && y > r[1] && y < r[3])) continue;
      const [sx, sy] = proj(x, y);
      if (nodeS.some(([nx, ny]) => Math.abs(nx - sx) < 13 && sy - ny > -4 && sy - ny < 28)) continue;
      if (LABELS.some(([lx, ly]) => Math.abs(lx - sx) < 40 && sy - ly > 0 && sy - ly < 40)) continue;
      const v = hash(i, 3), s = 3 + Math.floor(hash(i, 4) * 3);
      add(x + y, () => P.tree(sx, sy, s, v, SEASON));
      n++;
    }
  }

  /* ---------- Verdeckung: pro Pixel das statische Objekt, das dort zuletzt gezeichnet wurde ---------- */
  let IDBUF = null, OBJS = [], curObj = -1;
  /** Zeichenkontext, der beim Füllen das aktuelle Objekt pro Pixel vermerkt (halbtransparente Schatten nicht). */
  function markingCtx(ctx) {
    let mark = true;
    return {
      get fillStyle() { return ctx.fillStyle; },
      set fillStyle(v) { ctx.fillStyle = v; mark = !(typeof v === 'string' && v.startsWith('rgba')); },
      set imageSmoothingEnabled(v) { ctx.imageSmoothingEnabled = v; },
      set globalAlpha(v) { ctx.globalAlpha = v; },
      save: () => ctx.save(), restore: () => ctx.restore(), drawImage: (...a) => ctx.drawImage(...a), clearRect: (...a) => ctx.clearRect(...a),
      fillRect(x, y, w, h) {
        ctx.fillRect(x, y, w, h);
        if (curObj < 0 || !mark) return;
        const x0 = Math.max(0, x | 0), x1 = Math.min(CW, (x + w) | 0), y0 = Math.max(0, y | 0), y1 = Math.min(CH, (y + h) | 0);
        for (let yy = y0; yy < y1; yy++) IDBUF.fill(curObj, yy * CW + x0, yy * CW + Math.max(x0, x1));
      }
    };
  }
  /** Steht ein Objekt vor einem Statisten am Bodenpunkt (ax, ay)? */
  function inFront(o, ax, ay) {
    if (o.top) return true;
    if (o.fp) return ax < o.fp[2] && ay < o.fp[3];
    return o.d > ax + ay;
  }
  /** Zeichenkontext für Statisten: lässt Pixel aus, vor denen ein Objekt steht. */
  function maskedCtx(ctx) {
    const st = { ax: 0, ay: 0 };
    const vis = idx => { const id = IDBUF[idx]; return id < 0 || !inFront(OBJS[id], st.ax, st.ay); };
    return {
      st,
      get fillStyle() { return ctx.fillStyle; }, set fillStyle(v) { ctx.fillStyle = v; },
      set imageSmoothingEnabled(v) { ctx.imageSmoothingEnabled = v; },
      fillRect(x, y, w, h) {
        if (!IDBUF) return ctx.fillRect(x, y, w, h);
        const x0 = Math.max(0, Math.round(x)), x1 = Math.min(CW, Math.round(x + w)), y0 = Math.max(0, Math.round(y)), y1 = Math.min(CH, Math.round(y + h));
        for (let yy = y0; yy < y1; yy++) {
          let run = -1;
          for (let xx = x0; xx <= x1; xx++) {
            const ok = xx < x1 && vis(yy * CW + xx);
            if (ok && run < 0) run = xx;
            else if (!ok && run >= 0) { ctx.fillRect(run, yy, xx - run, 1); run = -1; }
          }
        }
      }
    };
  }

  /* ---------- Statische Ebene ---------- */
  function drawStatic(ctx) {
    NOSIGN = []; HOT = []; STACKS = []; TURBINES = []; WATER = []; LABELS = []; OCC = []; BADGES = []; COWS = []; HIKERS = []; KONTAKT_POS = []; SMOKE = []; FLUTTER = [];
    IDBUF = new Int32Array(CW * CH).fill(-1); OBJS = []; curObj = -1;
    const P = PX.create(markingCtx(ctx));
    ctx.clearRect(0, 0, CW, CH);
    ground(P); slab(P); roads(P);
    const objs = [], add = (d, f, fp) => objs.push({ d, f, fp, i: objs.length });
    scenery(P, add);
    fields(P, add);
    extras(P, add);
    trees(P, add);
    objs.sort((a, b) => a.d - b.d || a.i - b.i).forEach(o => { curObj = OBJS.push({ d: o.d, fp: o.fp }) - 1; o.f(); });
    curObj = OBJS.push({ top: true }) - 1;
    placeLabels(P);
    BADGES.forEach(([x, y, n]) => P.badge(x, y, n));
    curObj = -1;
    SHIP_PATH = resample([[880, 985], [1600, 975]], 20).filter(p => terrain(p[0], p[1]) === 'water');
  }

  /** Schilder so verschieben, dass sie weder Spielfelder noch einander verdecken. */
  function placeLabels(P) {
    const NB = B.list.map(n => { const [x, y] = proj(n.x, n.y), big = n.gate || n.key === 'start' || n.key === 'ziel'; return [x - 14, y - (big ? 34 : 24), x + 14, y + 7]; });
    const placed = [];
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
    const hb = HOT.map(o => o.box);
    placed.push(...hb);
    const ring = [];
    for (let r = 0; r <= 150; r += 5) for (let a = 0; a < 24; a++) ring.push([Math.round(Math.cos(a * Math.PI / 12) * r * 1.5), Math.round(Math.sin(a * Math.PI / 12) * r * 0.8), r]);
    const RB = roadPts.filter((p, i) => i % 2 === 0).map(p => { const [x, y] = proj(p[0], p[1]); return [x - 14, y - 7, x + 14, y + 7]; });
    /* Schild in Bodennähe einer Lane: Kandidaten nach Abstand, Prüfung am Bildschirm */
    const drawSign = (t, r, color) => {
      placed.push(r);
      const [, h] = size(t, 1), cx = (r[0] + r[2]) / 2, top = r[1];
      P.rect(cx, top + h, 1, 5, '#5a3d1e'); P.rect(cx + 1, top + h, 1, 5, '#3d2a14');
      const b = P.plate(cx, top, ' ' + t, { bg: '#8a6136', border: '#3d2a14', color: '#ffeccc' });
      P.rect(b[0] + 1, b[1] + 1, 3, b[3] - b[1] - 2, color);
    };
    const signNear = (t, x0, y0, color, maxStrict) => {
      maxStrict = maxStrict == null ? 110 : maxStrict;
      const [w, h] = size(' ' + t, 1), fw = w + 4, fh = h + 5, cands = [];
      for (let y = y0 - 240; y <= y0 + 240; y += 8) for (let x = x0 - 240; x <= x0 + 240; x += 8) {
        if (x < 15 || y < 15 || x > B.W - 15 || y > B.H - 15) continue;
        const tt = terrain(x, y);
        if (tt !== 'grass' && tt !== 'city' && tt !== 'sand') continue;
        cands.push([Math.hypot(x - x0, y - y0), x, y]);
      }
      cands.sort((p, q) => p[0] - q[0]);
      for (const strict of [true, false]) for (const [dist, x, y] of cands) {
        if (strict && dist > maxStrict) break;
        const [sx, sy] = proj(x, y), x1 = Math.round(sx - fw / 2), y1 = Math.round(sy - fh), r = [x1, y1, x1 + fw, y1 + fh];
        if (!onMap(r[0] + 4, r[3]) || !onMap(r[2] - 4, r[3])) continue;
        if (NB.some(b => hit(r, b)) || NOSIGN.some(b => hit(r, b)) || placed.slice(hb.length).some(b => hit(r, b))) continue;
        if (strict && (RB.some(b => hit(r, b)) || OCC.some(o => x > o[0] && x < o[2] && y > o[1] && y < o[3]))) continue;
        return drawSign(t, r, color);
      }
    };
    ZONES.forEach(([t, lane, ph, fr, ms]) => { const ids = B.lanes[lane], n = B.nodes[ids[Math.floor((ids.length - 1) * fr)]]; signNear(t, n.x, n.y, B.PHASES[ph].color, ms); });
    { const n = B.nodes.g4; signNear('Ruhestand', n.x + 20, n.y + 40, B.PHASES.ruhestand.color); }
    placed.splice(0, hb.length);
    const down = [];
    for (let dy = 0; dy <= 64; dy += 4) [0, -18, 18, -36, 36].forEach(dx => down.push([dx, dy]));
    for (let dy = -4; dy >= -40; dy -= 4) [0, -18, 18].forEach(dx => down.push([dx, dy]));
    const up = [];
    for (let dy = 0; dy >= -40; dy -= 4) [0, -18, 18].forEach(dx => up.push([dx, dy]));
    LABELS.forEach(([x, y, t, o]) => put(x, y, t, o, (o.cands || []).concat(o.up ? up.concat(down) : down)));
  }

  /* ---------- Bewegte Ebene ---------- */
  const ARROW = ['ooooooo', 'oyyyyyo', '.oyyyo.', '..oyo..', '...o...'];
  const OFF = [[-5, -1], [5, -1], [-5, 4], [5, 4]];

  /* ---------- Spielfigur nach Laufbahn ---------- */
  const BODY = ['..ooo..', '.ohhho.', '.ossso.', '.ossso.', '..ooo..', '.occco.', 'occccco', 'odcccdo', 'odcccdo', '.oLoLo.', '.oLoLo.', '.oo.oo.'];
  const HATS = {
    helmet: { rows: ['..ooo..', '.oHHHo.', 'oHHHHHo'], dx: 0, dy: -2 },
    cap:    { rows: ['ooooooooo', 'oKKKKKKKo', '..oKKKo..'], dx: -1, dy: -2 },
    straw:  { rows: ['...ooo...', '..oYYYo..', 'ooYYYYYoo'], dx: -1, dy: -2 }
  };
  const ITEMS = {
    laptop:  { rows: ['ooo', 'oGo', 'ooo'], dx: 6, dy: 6, c: { G: '#9fb3c4' } },
    folder:  { rows: ['oo', 'oF', 'oF', 'oo'], dx: 6, dy: 6, c: { F: '#8d6e63' } },
    book:    { rows: ['ooo', 'oBo', 'ooo'], dx: 6, dy: 6, c: { B: '#2e86c1' } },
    can:     { rows: ['.oo.', 'oWWo', 'oWWo', '.oo.'], dx: 6, dy: 6, c: { W: '#4caf50' } },
    pack:    { rows: ['oo', 'oP', 'oP', 'oo'], dx: -2, dy: 5, c: { P: '#34495e' } }
  };
  /* Die Figur altert sichtbar: Haarfarbe, Brille und Bart je Lebensphase */
  const AGE = { start: 0, ausbildung: 0, studium: 0, festanstellung: 0, experte: 1, fuehrung: 1, weiterbildung: 2, projekt: 2, geschaeftsleitung: 3, ruhestand: 4 };
  const HAIR = ['#5a3a22', '#6b5040', '#8f8a86', '#c9ccd0', '#f1f3f4'];
  function outfit(tk) {
    const age = AGE[tk.phase] || 0;
    const tr = tk.tracks || {}, f = { hair: HAIR[age], age, body: tk.color, hat: null, hatColor: null, item: null, tie: false, vest: false };
    if (tr.karriere === 'fuehrung') { f.body = '#34495e'; f.tie = true; f.item = 'folder'; }
    if (tr.karriere === 'experte') { f.hat = 'helmet'; f.hatColor = '#f4f6f7'; f.item = 'laptop'; }
    switch (tk.phase) {
      case 'ausbildung': f.hat = 'helmet'; f.hatColor = '#ffd166'; f.body = '#2e6fb5'; break;
      case 'studium': f.hat = 'cap'; f.item = 'pack'; break;
      case 'festanstellung': f.hat = 'helmet'; f.hatColor = '#f4f6f7'; break;
      case 'weiterbildung': f.item = 'book'; break;
      case 'projekt': f.hat = 'helmet'; f.hatColor = '#e67e22'; f.vest = true; break;
      case 'geschaeftsleitung': f.body = '#263238'; f.tie = true; f.item = 'folder'; f.hat = null; break;
      case 'ruhestand': f.hat = 'straw'; f.body = '#e67e22'; f.item = 'can'; f.tie = false; f.vest = false; break;
      default: break;
    }
    return f;
  }
  function drawFigure(P, x, y, tk) {
    const f = outfit(tk), X = x - 3, Y = y - 12, O = '#13202c';
    P.sprite(X, Y, BODY, { o: O, h: f.hair, s: '#f2c9a0', c: f.body, d: PX.shade(f.body, 0.7), L: '#2c3e50' });
    if (f.age >= 2) { P.px(X + 2, Y + 1, PX.shade(f.hair, 1.15)); P.px(X + 4, Y + 1, PX.shade(f.hair, 1.15)); }
    if (f.age >= 3) { P.px(X + 2, Y + 2, O); P.px(X + 4, Y + 2, O); P.px(X + 3, Y + 2, '#7f8c8d'); }   // Brille
    if (f.age >= 4) P.rect(X + 2, Y + 3, 3, 1, f.hair);                                                  // Bart
    if (f.vest) { P.rect(X + 1, Y + 7, 5, 1, '#ffd166'); P.rect(X + 1, Y + 8, 5, 1, '#e67e22'); }
    if (f.tie) { P.px(X + 3, Y + 5, '#c0392b'); P.px(X + 3, Y + 6, '#c0392b'); P.px(X + 3, Y + 7, '#a93226'); }
    if (f.hat) { const hh = HATS[f.hat]; P.sprite(X + hh.dx, Y + hh.dy, hh.rows, { o: O, H: f.hatColor || '#fff', K: '#1d1d1d', Y: '#f4d35e' }); if (f.hat === 'cap') P.px(X + 7, Y + 1, '#ffd166'); }
    if (f.item) { const it = ITEMS[f.item]; P.sprite(X + it.dx, Y + it.dy, it.rows, Object.assign({ o: O }, it.c)); }
  }

  /* ---------- Emotes über der Spielfigur ---------- */
  const EMO = {
    star:  { rows: ['..y..', '.yyy.', 'yyyyy', '.yyy.', '.y.y.'], c: { y: '#ffd166' } },
    heart: { rows: ['.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..'], c: { r: '#ef476f' } },
    sweat: { rows: ['..b..', '.bbb.', 'bbwbb', 'bbbbb', '.bbb.'], c: { b: '#4cc9f0', w: '#e8f8ff' } }
  };
  function emote(P, x, y, em) {
    const e = EMO[em.kind]; if (!e) return;
    const pop = em.age < 0.12 ? 1 : 0, rise = Math.round(Math.min(em.age, 1.2) * 5), fade = em.age > 1.4;
    if (fade && Math.floor(em.age * 12) % 2) return;
    const by = y - 13 - rise;
    P.rect(x - 5 - pop, by - 1 - pop, 11 + 2 * pop, 9 + 2 * pop, '#13202c'); P.rect(x - 4 - pop, by - pop, 9 + 2 * pop, 7 + 2 * pop, '#ffffff');
    P.px(x - 1, by + 8, '#13202c'); P.px(x, by + 8, '#13202c'); P.px(x, by + 9, '#13202c');
    P.sprite(x - 2, by + 1, e.rows, e.c);
    if (em.label) { const w = P.textWidth(em.label); P.rect(x + 7, by, w + 4, 7, '#13202c'); P.text(x + 9, by + 1, em.label, '#ff6b5e'); }
  }

  /* ---------- Feuerwerk ---------- */
  const FW = ['#ffd166', '#ef476f', '#4cc9f0', '#95e06c', '#ffffff', '#b392f0'];
  function fireworks(P, cx, cy, age) {
    [[0, -18, -38], [0.35, 16, -46], [0.7, 0, -58]].forEach(([d, ox, oy], k) => {
      const a = age - d; if (a < 0) return;
      const bx = cx + ox, by = cy + oy;
      if (a < 0.3) { const yy = cy - 6 + (oy + 6) * (a / 0.3); P.rect(bx, yy, 1, 3, '#fff3c4'); P.px(bx, yy + 3, '#ffb703'); return; }
      const b = a - 0.3; if (b > 1.3) return;
      const r = Math.round(26 * (1 - Math.pow(1 - Math.min(1, b / 0.9), 2))), drop = Math.round(b * b * 8);
      for (let i = 0; i < 16; i++) {
        const ang = i * Math.PI / 8 + k, px = bx + Math.round(Math.cos(ang) * r), py = by + Math.round(Math.sin(ang) * r * 0.85) + drop;
        const c = FW[(i + k * 2) % FW.length];
        if (b < 0.9 || (i + Math.floor(b * 20)) % 2) { P.rect(px, py, 2, 2, c); if (b < 0.5) P.px(px - Math.round(Math.cos(ang) * 3), py - Math.round(Math.sin(ang) * 2), PX.shade(c, 0.8)); }
      }
      if (b < 0.15) P.disc(bx, by, 3, '#fffbe6');
    });
  }

  /* ---------- Tageslauf (Fortschritt der Karriere) ---------- */
  const STAGE = { start: 0, ausbildung: 0.1, studium: 0.1, festanstellung: 0.28, experte: 0.45, fuehrung: 0.45, weiterbildung: 0.58, projekt: 0.7, geschaeftsleitung: 0.85, ruhestand: 1 };
  function progressOf(id) { const n = B.nodes[id]; return n && n.phase && STAGE[n.phase] != null ? (id === 'ziel' ? 1 : STAGE[n.phase]) : null; }
  const SKY = [[0, '#a9d8f0', '#fde9cf'], [0.45, '#6fc3ef', '#d8f1fb'], [0.75, '#86bde0', '#fbe3b6'], [0.9, '#f0a868', '#fde0b0'], [1, '#d9735a', '#fbc98a']];
  const TINT = [[0, [255, 214, 170, 0.07]], [0.3, [255, 255, 255, 0]], [0.6, [255, 255, 255, 0]], [0.85, [255, 170, 80, 0.11]], [1, [255, 150, 110, 0.1]]];
  const mix = (a, b, f) => a + (b - a) * f;
  function lerpHex(a, b, f) { const A = parseInt(a.slice(1), 16), Bb = parseInt(b.slice(1), 16); return '#' + [16, 8, 0].map(sh => Math.round(mix((A >> sh) & 255, (Bb >> sh) & 255, f)).toString(16).padStart(2, '0')).join(''); }
  function keyed(list, p) { let i = 0; while (i < list.length - 2 && p > list[i + 1][0]) i++; const a = list[i], b = list[i + 1]; return [a, b, Math.max(0, Math.min(1, (p - a[0]) / (b[0] - a[0] || 1)))]; }
  function skyColors(p) { const [a, b, f] = keyed(SKY, p || 0); return [lerpHex(a[1], b[1], f), lerpHex(a[2], b[2], f)]; }
  function tint(p) { const [a, b, f] = keyed(TINT, p || 0); const c = a[1].map((v, i) => mix(v, b[1][i], f)); return c[3] > 0.005 ? 'rgba(' + c.slice(0, 3).map(Math.round).join(',') + ',' + c[3].toFixed(3) + ')' : null; }

  /* ---------- Leben auf der Aue ---------- */
  function life(P, t, PM, at) {
    // Wolken am Himmel
    for (let i = 0; i < 4; i++) {
      const x = ((t * (4 + i) + i * 290) % (CW + 160)) - 80, y = 14 + i * 13;
      [[0, 0, 7], [8, -3, 8], [17, 0, 6], [-8, 2, 5]].forEach(([dx, dy, r]) => P.disc(x + dx, y + dy + 1, r, '#dfe9f0'));
      [[0, 0, 7], [8, -3, 8], [17, 0, 6], [-8, 2, 5]].forEach(([dx, dy, r]) => P.disc(x + dx, y + dy, r - 1, '#ffffff'));
    }
    // Vögel
    for (let i = 0; i < 3; i++) {
      const x = ((t * 18 + i * 14) % (CW + 100)) - 50, y = 40 + i * 5 + Math.round(Math.sin(t * 2 + i) * 2), up = Math.floor(t * 6 + i) % 2;
      P.px(x - 2, y - up, '#2c3e50'); P.px(x - 1, y + 1 - up, '#2c3e50'); P.px(x, y, '#2c3e50'); P.px(x + 1, y + 1 - up, '#2c3e50'); P.px(x + 2, y - up, '#2c3e50');
    }
    // Lkw auf der Gaßnerallee (hin und zurück)
    let u = (t * 0.03) % 2; if (u > 1) u = 2 - u;
    // Position nur einmal runden, Teile mit festem Versatz – sonst „wobbeln“ Aufbau und Führerhaus gegeneinander
    const tx = 930 + u * 650, [lx, ly] = proj(tx, 906), [o1x, o1y] = soff(-18, 0), [o2x, o2y] = soff(6, 0);
    at(tx + 8, 910); PM.box(lx + o1x, ly + o1y, 5, 2, 7, PX.pal('#c0392b'));
    PM.box(lx + o2x, ly + o2y, 2, 2, 5, PX.pal('#ecf0f1'));
    // Hubschrauber auf großer Runde, mit Schatten am Boden
    {
      const a = t * 0.07, hx = CW / 2 + Math.cos(a) * 380, hy = CH / 2 - 30 + Math.sin(a) * 150, dir = -Math.sin(a) >= 0 ? 1 : -1;
      P.ellipse(hx, hy + 70, 6, 2, 'rgba(0,0,0,.18)');
      const X = Math.round(hx), Y = Math.round(hy);
      const body = ['....ooooo.', '...orrrrro', 'ooorrrwwro', 'oorrrrrrro', '...ooooo..', '...o...o..', '..ooooooo.'];
      const rows = dir > 0 ? body : body.map(r => r.split('').reverse().join(''));
      P.sprite(X - 5, Y - 3, rows, { o: '#13202c', r: '#c0392b', w: '#bfe6ff' });
      const L = Math.floor(t * 20) % 2 ? 9 : 5;
      P.rect(X - L, Y - 5, 2 * L, 1, '#2c3e50'); P.rect(X, Y - 4, 1, 1, '#2c3e50');
      const tx = X - dir * 6; P.rect(tx - (Math.floor(t * 20) % 2), Y - 2, 1, 3, '#2c3e50');
    }
    // Überwachungsdrohne kreist über dem Betriebsgelände (Schatten verdeckbar, Drohne darüber)
    {
      const a = -t * 0.35, gx = 1240 + Math.cos(a) * 230, gy = 760 + Math.sin(a) * 120, [sx, sy] = proj(gx, gy), alt = 46 + Math.round(Math.sin(t * 1.3) * 2);
      at(gx, gy); PM.ellipse(sx, sy, 3, 1, 'rgba(0,0,0,.22)');
      const X = sx - 4, Y = sy - alt, spin = Math.floor(t * 24) % 2;
      P.sprite(X, Y, ['p.....p', '.o...o.', '..ooo..', '..oLo..', '..ooo..', '.o...o.', 'p.....p'].map(r => spin ? r.replace(/p/g, '-') : r), { o: '#2c3e50', L: Math.floor(t * 2) % 2 ? '#ff3b30' : '#7a1a14', p: '#c9d1d6', '-': '#9aa5ad' });
      if (Math.floor(t * 2) % 2) P.px(X + 3, Y + 7, '#ff3b30');
    }
    // Radfahrer auf Gaßnerallee und Mühlenstraße
    [[[890, 918], [1590, 918], 0.05, '#27ae60'], [[1590, 606], [900, 606], 0.04, '#8e44ad'], [[900, 924], [1590, 924], 0.06, '#e67e22']].forEach(([a, b, sp, c], i) => {
      let v = (t * sp + i * 0.31) % 2; if (v > 1) v = 2 - v;
      const fwd = ((t * sp + i * 0.31) % 2) <= 1, gx = a[0] + (b[0] - a[0]) * v, gy = a[1] + (b[1] - a[1]) * v, [px, py] = proj(gx, gy), pd = Math.floor(t * 8 + i) % 2;
      at(gx, gy);
      const goingRight = (b[0] - a[0]) * (fwd ? 1 : -1) > 0;
      const rows = ['..s..', '..c..', '.cc.h', 'o.c.o', 'ooooo'.replace(/./g, (ch, k) => (k === 1 || k === 3) ? '.' : ch)];
      PM.sprite(px - 2, py - 5, goingRight ? rows : rows.map(r => r.split('').reverse().join('')), { s: '#f2c9a0', c, h: '#6b747c', o: '#2c3e50' });
      PM.px(px - 1 + pd, py - 1, '#2c3e50');
    });
    // Wanderer mit Rucksack und Stock
    HIKERS.forEach((w, i) => {
      let v = (t * w.sp + w.o) % 2; if (v > 1) v = 2 - v;
      const x = w.a[0] + (w.b[0] - w.a[0]) * v, y = w.a[1] + (w.b[1] - w.a[1]) * v, [px, py] = proj(x, y), step = Math.floor(t * 4 + i) % 2;
      at(x, y);
      PM.ellipse(px, py, 2, 1, 'rgba(0,0,0,.25)');
      PM.rect(px, py - 7, 2, 1, '#2e7d32'); P.rect(px, py - 6, 2, 1, '#f2c9a0');
      PM.rect(px, py - 5, 2, 3, ['#c0392b', '#2e86c1', '#d4ac0d'][i % 3]); P.rect(px - 1, py - 5, 1, 2, '#6b4a2b');
      PM.px(px + step, py - 2, '#2c3e50'); P.px(px + 1 - step, py - 2, '#2c3e50'); P.line(px + 2, py - 5, px + 3, py - 1, '#8b6a44');
    });
    // Kühe (grasen: Kopf geht auf und ab)
    COWS.forEach((c, i) => {
      const [px, py] = proj(c.x, c.y), down = Math.floor(t * 0.8 + c.s * 7) % 3 === 0 ? 1 : 0;
      at(c.x, c.y);
      PM.ellipse(px, py + 1, 4, 1, 'rgba(0,0,0,.2)');
      const rows = ['.wwkww.', 'wwwwkwH', 'wkwwwww', '.l.l.l.'];
      const r = c.flip ? rows.map(x => x.split('').reverse().join('')) : rows;
      PM.sprite(px - 3, py - 4, r, { w: '#f4f1e6', k: '#2b2b2b', l: '#4a3b2a', H: '#e8b4a0' });
      const hx = c.flip ? px - 4 : px + 3; PM.rect(hx, py - 4 + down, 1, 2, '#f4f1e6'); PM.px(hx, py - 2 + down, '#e8b4a0');
    });
    // Fußgänger auf dem Gelände
    [[[1056, 640], [1056, 880]], [[1160, 918], [1430, 918]], [[1060, 730], [1240, 730]]].forEach(([a, b], i) => {
      let v = (t * 0.05 + i * 0.37) % 2; if (v > 1) v = 2 - v;
      const gx = a[0] + (b[0] - a[0]) * v, gy = a[1] + (b[1] - a[1]) * v, [px, py] = proj(gx, gy), step = Math.floor(t * 5 + i) % 2;
      at(gx, gy);
      PM.rect(px, py - 5, 1, 1, '#f2c9a0'); PM.rect(px, py - 4, 1, 2, ['#e67e22', '#2e86c1', '#8e44ad'][i]); PM.px(px - step, py - 2, '#2c3e50'); PM.px(px + 1 - step, py - 2, '#2c3e50');
    });
  }

  function drawDynamic(ctx, t, tokens, curNode, extra) {
    extra = extra || {};
    const P = PX.create(ctx), MC = maskedCtx(ctx), PM = PX.create(MC), at = (x, y) => { MC.st.ax = x; MC.st.ay = y; };
    ctx.clearRect(0, 0, CW, CH);
    WATER.forEach(([x, y, h]) => {
      const ph = (t * 0.35 + h * 5) % 1;
      if (ph < 0.16) P.rect(x - 7 + ((h * 97) | 0) % 14, y - 2 + ((h * 57) | 0) % 5, ph < 0.08 ? 3 : 2, 1, '#d6eef9');
    });
    if (SHIP_PATH.length > 2) [0, 0.55].forEach((o, k) => {
      let u = (t * 0.01 + o) % 2; if (u > 1) u = 2 - u;
      const f = u * (SHIP_PATH.length - 1), i = Math.min(SHIP_PATH.length - 2, Math.floor(f)), a = SHIP_PATH[i], b = SHIP_PATH[i + 1], r = f - i;
      const x = a[0] + (b[0] - a[0]) * r, y = a[1] + (b[1] - a[1]) * r, [sx0, sy0] = proj(x, y);   // einmal gerundet, Teile mit festem Versatz
      const [hx, hy] = soff(-25, -7);
      at(x + 25, y + 7);
      PM.box(sx0 + hx, sy0 + hy + 2, 10, 3, 3, PX.pal('#34495e'));
      if (k === 0) [0, 1, 2].forEach(c => { const [cx, cy] = soff(-18 + c * 13, -5); PM.box(sx0 + cx, sy0 + cy - 1, 2, 2, 4, PX.pal(['#c0392b', '#2e86c1', '#27ae60'][c])); });
      else { const [cx, cy] = soff(12, -5); PM.box(sx0 + cx, sy0 + cy - 1, 2, 2, 6, PX.pal('#ecf0f1')); }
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
    cloudShadows(ctx, t);
    life(P, t, PM, at);
    seasonLife(P, PM, at, t);
    contactFigures(P, PM, at, t, extra.contacts || []);
    if (SEASON === 'fruehling' || SEASON === 'sommer') hotAirBalloon(P, t);
    if (SEASON !== 'winter') glider(P, t);
    pondLife(P, t);
    if (SEASON === 'winter') { xmasLights(P, t); santa(P, t); }
    seasonFx(P, t);
    tokens.forEach(tk => {
      const n = B.nodes[tk.node], off = tk.count > 1 ? OFF[tk.idx % 4] : [0, 0], hop = tk.hop == null ? 9 : tk.hop;
      let [sx, sy] = proj(n.x, n.y);
      const f = tk.from && hop < 1 && B.nodes[tk.from], back = tk.mode === 'back';
      if (f) {   // zwischen zwei Feldern gleiten (Ease-in-out)
        const [fx, fy] = proj(f.x, f.y), e = hop < 0.5 ? 2 * hop * hop : 1 - 2 * (1 - hop) * (1 - hop);
        sx = Math.round(fx + (sx - fx) * e); sy = Math.round(fy + (sy - fy) * e);
      }
      const lift = hop < 1 && !back ? Math.round(Math.sin(hop * Math.PI) * 8) : 0;
      const squat = !back && hop >= 1 && hop < 1.2 ? 1 : 0;                       // kurzes Einfedern bei der Landung
      const wob = back && hop < 1 ? Math.round(Math.sin(hop * Math.PI * 4) * 2) : 0;   // Rückschritt: Wackeln statt Hüpfen
      const x = sx + off[0] + wob, y = sy - 3 + off[1] - lift + squat;
      P.ellipse(sx + off[0], sy - 2 + off[1], lift > 4 ? 3 : 4, 1, lift > 4 ? 'rgba(0,0,0,.2)' : 'rgba(0,0,0,.35)');
      // Staubwölkchen: bei der Landung oder beim Rückwärtsrutschen
      const da = back ? (hop < 1 ? hop % 0.5 : 9) : hop - 0.95;
      if (da >= 0 && da < 0.7) [-1, 1].forEach(d => { const r = da < 0.35 ? 2 : 1; P.disc(sx + off[0] + d * Math.round(3 + da * 9), sy - 2 + off[1] - Math.round(da * 3), r, da < 0.4 ? '#efe6d2' : '#ddd3bd'); });
      drawFigure(P, x, y, tk);
      if (back && hop < 1.6) { const k = Math.floor(hop * 6) % 3; P.px(x + 4, y - 10 + k, '#7fd0ff'); P.px(x + 4, y - 9 + k, '#4cc9f0'); P.px(x - 3, y - 11 + (k + 1) % 3, '#7fd0ff'); }
      if (tk.current && !tk.emote) P.sprite(x - 3, y - 22 - Math.round(Math.abs(Math.sin(t * 4)) * 3), ARROW, { o: '#13202c', y: '#ffd166' });
      if (tk.emote) emote(P, x, y - 14, tk.emote);
    });
    (extra.fx || []).forEach(f => { const n = B.nodes[f.node]; if (!n) return; const [sx, sy] = proj(n.x, n.y); fireworks(P, sx, sy - 10, f.age); });
    const tc = tint(extra.progress);
    if (tc) { ctx.fillStyle = tc; ctx.fillRect(0, 0, CW, CH); }
  }

  /** Personen aus dem Kollegen-Netzwerk: Figur in Hemdfarbe, darüber eine Sprechblase (? = noch unbekannt, Häkchen = kennengelernt). */
  const BUBBLE = ['.oooooo.', 'owwwwwwo', 'owwwwwwo', 'owwwwwwo', 'owwwwwwo', '.oooooo.', '..oo....', '..o.....'];
  const QMARK = ['.cc.', '...c', '..c.', '....', '..c.'], CHECK = ['....c', '...c.', 'c.c..', '.c...', '.....'];
  function contactFigures(P, PM, at, t, known) {
    KONTAKT_POS.forEach((c, i) => {
      const k = FA.KONTAKTE[c.id], [px, py] = proj(c.x, c.y), isKnown = known.includes(c.id), wave = Math.floor(t * 1.5 + i) % 4 === 0;
      at(c.x, c.y);
      PM.ellipse(px, py, 3, 1, 'rgba(0,0,0,.3)');
      PM.rect(px - 1, py - 3, 1, 3, '#2b3140'); PM.rect(px + 1, py - 3, 1, 3, '#2b3140');
      PM.rect(px - 2, py - 7, 5, 4, k.shirt); PM.rect(px - 2, py - 7, 1, 4, PX.shade(k.shirt, 1.2));
      PM.rect(px - 3, py - 7, 1, 3, k.shirt); PM.rect(px + 3, py - (wave ? 10 : 7), 1, 3, k.shirt); PM.px(px + 3, py - (wave ? 11 : 4), '#f2c9a0');
      PM.rect(px - 1, py - 10, 3, 3, '#f2c9a0'); PM.rect(px - 1, py - 11, 3, 1, k.hair); if (k.long) PM.rect(px - 2, py - 10, 1, 3, k.hair);
      if (k.glasses) PM.px(px, py - 9, '#2c3e50');
      const by = py - 21 - (Math.floor(t * 2 + i) % 2);
      P.sprite(px - 2, by, BUBBLE, { o: '#13202c', w: isKnown ? '#d6f5c9' : '#ffffff' });
      P.sprite(px, by + 1, isKnown ? CHECK : QMARK, { c: isKnown ? '#2e8b3a' : '#c0392b' });
    });
  }

  /** Blütenblätter im Frühling, Laub im Herbst, Schneefall im Winter. */
  function seasonFx(P, t) {
    if (SEASON === 'sommer') return;
    const winter = SEASON === 'winter', n = winter ? 150 : 50;
    for (let i = 0; i < n; i++) {
      const sp = winter ? 12 + hash(i, 7) * 10 : 8 + hash(i, 7) * 6, drift = winter ? 3 : 11;
      const x = Math.round(((hash(i, 3) * CW + Math.sin(t * 0.9 + i) * 7 + t * drift) % CW + CW) % CW), y = Math.round((hash(i, 5) * CH + t * sp) % CH);
      if (winter) P.rect(x, y, i % 6 ? 1 : 2, i % 6 ? 1 : 2, i % 3 ? '#ffffff' : '#dfe8ef');
      else if (SEASON === 'herbst') { const c = ['#d9822b', '#c0392b', '#e0b03a', '#a0522d'][i % 4]; P.rect(x, y, 2, 1, c); if (Math.floor(t * 3 + i) % 2) P.px(x + 1, y + 1, PX.shade(c, 0.8)); }
      else { P.px(x, y, i % 2 ? '#ffd6e7' : '#ffffff'); if (i % 3 === 0) P.px(x + 1, y, '#ffb7d0'); }
    }
  }

  /* ---------- Wolkenschatten: weiche Flecken ziehen schräg über Wiese, Wege und Werk ---------- */
  let SHADOW_IMG = null;
  function shadowSprite() {
    if (SHADOW_IMG) return SHADOW_IMG;
    const c = document.createElement('canvas'); c.width = 140; c.height = 60;
    const Q = PX.create(c.getContext('2d'));
    [[40, 32, 22], [66, 26, 26], [94, 30, 22], [56, 40, 18], [82, 40, 18], [112, 34, 14], [24, 36, 13]].forEach(([x, y, r]) => Q.ellipse(x, y, r, Math.round(r * 0.55), '#0b2230'));
    return (SHADOW_IMG = c);
  }
  function cloudShadows(ctx, t) {
    const img = shadowSprite();
    ctx.save(); ctx.globalAlpha = SEASON === 'winter' ? 0.07 : 0.1;
    for (let i = 0; i < 4; i++) {
      const span = CW + 300, x = Math.round(((t * (5 + i * 1.5) + i * 410) % span) - 200), y = Math.round(CH * (0.18 + i * 0.2) + ((x + 200) / span) * 60 - 40);
      ctx.drawImage(img, x, y, i % 2 ? 140 : 180, i % 2 ? 60 : 76);
    }
    ctx.restore();
  }

  /* ---------- Heißluftballon: zieht langsam über den oberen Teil der Karte ---------- */
  /* Teich am Hang (statt des früheren Baseballfelds) und Weihnachtsbaum auf der Westside */
  const POND = { x: 165, y: 285, rx: 56, ry: 40 }, XMAS = { x: 1515, y: 768 };
  /* Heißluftballon in Blau mit weißem Band und buntem „M“ – angelehnt an die Mainzer Stadtwerke */
  const BALLOON = [
    '......oooooooo......',
    '....olbbbbbbbBBo....',
    '...olbbbbbbbbbBBo...',
    '..olbbbbbbbbbbbBBo..',
    '.olbbbbbbbbbbbbbBBo.',
    'owwwwwwwwwwwwwwwwggo',
    'owwwww1wwwww5wwwwggo',
    'owwwww12www45wwwwggo',
    'owwwww1w2w4w5wwwwggo',
    'owwwww1ww3ww5wwwwggo',
    'owwwww1wwwww5wwwwggo',
    'owwwwwwwwwwwwwwwwggo',
    '.olbbbbbbbbbbbbbBBo.',
    '..olbbbbbbbbbbbBBo..',
    '...olbbbbbbbbbBBo...',
    '....olbbbbbbbBBo....',
    '.....olbbbbbBBo.....',
    '......olbbbBBo......',
    '.......oooooo.......',
    '.......o....o.......',
    '.......o....o.......',
    '......okkkkkko......',
    '......okKkkKko......',
    '.......oooooo.......'
  ];
  function hotAirBalloon(P, t) {
    // Flugbahn über die obere Kartenhälfte (Brettkoordinaten), ca. 80 px über dem Boden; Schatten am Boden darunter
    const u = (t * 0.004) % 1, bx = -150 + u * 1850, by = 720 - u * 720;
    const [gx, gy] = proj(bx, by), x = Math.round(gx - 10), y = Math.round(gy - 100 + Math.sin(t * 0.35) * 5);
    if (bx > 0 && bx < B.W && by > 0 && by < B.H) P.ellipse(gx, gy - 2, 5, 2, 'rgba(0,0,0,.14)');
    P.sprite(x, y, BALLOON, { o: '#13202c', b: '#0a5aa0', B: '#063f73', l: '#3f8fd6', w: '#ffffff', g: '#cfd8e2',
      1: '#e30613', 2: '#f39200', 3: '#ffcc00', 4: '#3aaa35', 5: '#009fe3', k: '#a0703f', K: '#7a5230' });
    P.px(x + 5, y + 2, 'rgba(255,255,255,.7)'); P.px(x + 4, y + 3, 'rgba(255,255,255,.7)'); P.px(x + 3, y + 4, 'rgba(255,255,255,.5)');
    if (Math.floor(t * 3) % 5 === 0) { P.px(x + 9, y + 19, '#ff9f1c'); P.px(x + 10, y + 19, '#ffd166'); P.px(x + 10, y + 18, '#ff9f1c'); }   // Brenner faucht
  }

  /* ---------- Teich: Ruderboot treibt, Pose des Anglers wippt (Frühling bis Herbst) ---------- */
  function pondLife(P, t) {
    if (SEASON === 'winter') {   // Eisloch mit Angelschnur, Ruderboot kieloben am Ufer
      const [hx, hy] = proj(POND.x + POND.rx - 32, POND.y + 2); P.ellipse(hx, hy, 2, 1, '#2f6f9e'); P.line(hx - 4, hy - 9, hx, hy, '#8a8f96');
      const [bx, by] = proj(POND.x - POND.rx - 4, POND.y - 18); P.ellipse(bx, by - 1, 6, 2, '#8d5a3b'); P.rect(bx - 5, by - 2, 10, 1, '#a8774a'); P.rect(bx - 4, by - 3, 8, 1, '#f3f7fa');
      return;
    }
    const a = t * 0.05, bx0 = POND.x - 24 + Math.cos(a) * 10, by0 = POND.y - 8 + Math.sin(a) * 8, [bx, by] = proj(bx0, by0), bob = Math.round(Math.sin(t * 1.6));
    const row = Math.floor(t * 2) % 2;
    P.ellipse(bx, by + 1, 8, 2, 'rgba(0,0,0,.18)');
    P.poly([[bx - 7, by - 2 + bob], [bx + 7, by - 2 + bob], [bx + 5, by + 1 + bob], [bx - 5, by + 1 + bob]], '#8d5a3b');      // Rumpf
    P.rect(bx - 6, by - 3 + bob, 12, 1, '#c08a4e'); P.rect(bx - 1, by - 3 + bob, 2, 1, '#6b4a2b');
    P.rect(bx - 1, by - 7 + bob, 3, 4, '#e74c3c'); P.rect(bx - 1, by - 10 + bob, 3, 3, '#f0c8a0'); P.rect(bx - 2, by - 11 + bob, 5, 1, '#2e6fb5');   // Ruderer mit Kappe
    P.line(bx - 2, by - 5 + bob, bx - 9, by + (row ? -1 : 2) + bob, '#c9a96a'); P.line(bx + 3, by - 5 + bob, bx + 10, by + (row ? -1 : 2) + bob, '#c9a96a');   // Ruder
    if (row) { P.px(bx - 10, by + 1 + bob, '#d6eef9'); P.px(bx + 11, by + 1 + bob, '#d6eef9'); }
    // Pose und Schnur des Anglers
    const [px, py] = proj(POND.x + POND.rx - 36, POND.y - 6), [ax, ay] = proj(POND.x + POND.rx - 22, POND.y + 8), dip = Math.floor(t * 0.7) % 6 === 0 ? 1 : 0;
    P.line(ax - 10, ay - 18, px, py - 1 + dip, 'rgba(230,230,230,.7)'); P.px(px, py - 1 + dip, '#e30613'); P.px(px, py + dip, '#ffffff');
    if (dip) { P.px(px - 2, py + 1, '#d6eef9'); P.px(px + 2, py + 1, '#d6eef9'); }
  }

  /* ---------- Winter: Lichter am Weihnachtsbaum, Weihnachtsmann mit Schlitten und Rentieren ---------- */
  function xmasLights(P, t) {
    const [tx, ty] = proj(XMAS.x, XMAS.y);
    [[-10, -7], [-3, -11], [7, -9], [-7, -17], [2, -20], [8, -16], [-4, -27], [4, -29], [0, -36], [-2, -38]].forEach(([dx, dy], i) => {
      const on = (Math.floor(t * 3) + i) % 3 !== 0; P.px(tx + dx, ty + dy, on ? ['#fff3b0', '#ff6b6b', '#7fd8ff'][i % 3] : '#2f6e3c');
    });
    if (Math.floor(t * 2) % 2) { P.px(tx - 2, ty - 46, '#fff6c4'); P.px(tx + 2, ty - 46, '#fff6c4'); P.px(tx, ty - 49, '#fff6c4'); }
  }
  function santa(P, t) {
    const u = (t * 0.012) % 1, x = Math.round(CW + 80 - u * (CW + 220)), y = Math.round(130 + u * 170 + Math.sin(t * 1.3) * 6);
    // Funkelspur hinter dem Schlitten
    for (let k = 0; k < 10; k++) { const sx = x + 16 + k * 5, sy = y - 2 + Math.round(Math.sin(t * 3 + k) * 2); if ((Math.floor(t * 6) + k) % 3) P.px(sx, sy, k < 4 ? '#fff6c4' : '#ffe08a'); }
    // Rentiere (nach links fliegend), vorne Rudolph mit roter Nase
    for (let i = 0; i < 4; i++) {
      const rx = x - 14 - i * 10, ry = y - 2 + Math.round(Math.sin(t * 6 + i) * 1), g = (Math.floor(t * 6) + i) % 2;
      P.rect(rx - 3, ry - 4, 7, 3, '#8d5a3b'); P.rect(rx - 3, ry - 2, 7, 1, '#6b4228'); P.px(rx + 3, ry - 5, '#d8c0a0');   // Körper, Stummelschwanz
      P.rect(rx - 5, ry - 7, 2, 3, '#8d5a3b'); P.rect(rx - 7, ry - 7, 2, 2, '#a06a42');                                   // Hals und Kopf
      P.px(rx - 6, ry - 9, '#c9a227'); P.px(rx - 5, ry - 10, '#c9a227'); P.px(rx - 4, ry - 9, '#c9a227'); P.px(rx - 7, ry - 10, '#c9a227');   // Geweih
      P.px(rx - 6, ry - 7, '#13202c');
      if (i === 3) P.px(rx - 8, ry - 6, Math.floor(t * 4) % 2 ? '#ff3b30' : '#c0392b'); else P.px(rx - 8, ry - 6, '#3b2a24');
      if (g) { P.line(rx - 2, ry - 1, rx - 4, ry + 2, '#6b4228'); P.line(rx + 2, ry - 1, rx + 4, ry + 2, '#6b4228'); }
      else { P.line(rx - 2, ry - 1, rx - 1, ry + 2, '#6b4228'); P.line(rx + 2, ry - 1, rx + 1, ry + 2, '#6b4228'); }
      P.rect(rx - 2, ry - 4, 1, 3, '#c0392b');                                                                            // Geschirr
    }
    P.line(x - 2, y - 5, x - 47, y - 5, '#c9a227');                                                                        // Zügel
    // Schlitten mit goldener Kufe, Geschenkesack, Weihnachtsmann
    P.rect(x + 6, y - 12, 7, 7, '#8d5a3b'); P.rect(x + 7, y - 13, 5, 1, '#a8774a'); P.px(x + 9, y - 14, '#c9a227');       // Sack
    P.rect(x - 1, y - 6, 15, 5, '#c0392b'); P.rect(x - 1, y - 6, 15, 1, '#e74c3c'); P.rect(x + 11, y - 9, 3, 4, '#c0392b'); // Schlittenkasten
    P.rect(x, y - 5, 13, 1, '#ffd166');
    P.line(x - 3, y + 1, x + 14, y + 1, '#c9a227'); P.px(x - 4, y, '#c9a227'); P.px(x - 4, y - 1, '#c9a227'); P.px(x - 3, y - 2, '#c9a227');   // Kufe
    P.line(x + 2, y - 1, x + 2, y + 1, '#c9a227'); P.line(x + 10, y - 1, x + 10, y + 1, '#c9a227');
    P.rect(x + 2, y - 11, 6, 6, '#c0392b'); P.rect(x + 2, y - 7, 6, 1, '#ffffff');                                        // Mantel mit Pelzbesatz
    P.rect(x + 3, y - 14, 4, 3, '#f0c8a0'); P.rect(x + 3, y - 12, 4, 2, '#ffffff'); P.px(x + 4, y - 13, '#13202c');       // Gesicht, Bart
    P.rect(x + 3, y - 16, 4, 2, '#c0392b'); P.rect(x + 2, y - 15, 6, 1, '#ffffff'); P.px(x + 7, y - 17, '#c0392b'); P.px(x + 8, y - 17, '#ffffff');   // Mütze
    if (Math.floor(t * 1.5) % 2) { P.px(x + 1, y - 13, '#f0c8a0'); P.px(x, y - 14, '#f0c8a0'); }                          // winkt
  }

  /* ---------- Segelflieger: kreist in der Thermik über der Karte (Frühling bis Herbst) ---------- */
  function glider(P, t) {
    const [gx, gy] = proj(880, 330), a = t * 0.22, cx = gx + Math.cos(a) * 80, cy = gy - 120 + Math.sin(a) * 26 + Math.sin(t * 0.05) * 8;
    let hx = -Math.sin(a) * 80, hy = Math.cos(a) * 26; const hl = Math.hypot(hx, hy) || 1; hx /= hl; hy /= hl;   // Flugrichtung im Bild
    const px = -hy, py = hx * 0.55;                                                                              // Flügel quer dazu, perspektivisch gestaucht
    const L = (x0, y0, x1, y1, c) => P.line(Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1), c);
    P.ellipse(gx + Math.cos(a) * 80, gy + Math.sin(a) * 26, 4, 1, 'rgba(0,0,0,.10)');                             // Schatten am Boden
    L(cx - hx * 7, cy - hy * 7 + 1, cx + hx * 6, cy + hy * 6 + 1, '#6f7a84');                                       // Rumpf-Unterseite
    L(cx + hx * 2 - px * 15, cy + hy * 2 - py * 15, cx + hx * 2 + px * 15, cy + hy * 2 + py * 15, '#ffffff');      // lange Tragflächen
    L(cx + hx * 2 - px * 15, cy + hy * 2 - py * 15 + 1, cx + hx * 2 + px * 15, cy + hy * 2 + py * 15 + 1, '#6f7a84');
    L(cx - hx * 7, cy - hy * 7, cx + hx * 6, cy + hy * 6, '#ffffff');                                               // Rumpf
    L(cx - hx * 7 - px * 4, cy - hy * 7 - py * 4, cx - hx * 7 + px * 4, cy - hy * 7 + py * 4, '#ffffff');          // Höhenleitwerk
    P.px(Math.round(cx + hx * 4), Math.round(cy + hy * 4), '#4cc9f0');                                              // Haube
    P.px(Math.round(cx - px * 14 + hx * 2), Math.round(cy - py * 14 + hy * 2), '#e30613'); P.px(Math.round(cx + px * 14 + hx * 2), Math.round(cy + py * 14 + hy * 2), '#e30613');   // rote Flügelspitzen
  }

  /* ---------- Leben je Jahreszeit ---------- */
  function seasonLife(P, PM, at, t) {
    if (SEASON === 'fruehling' || SEASON === 'sommer') {
      // Schmetterlinge (Frühling) bzw. Bienen (Sommer) über den Wiesen
      FLUTTER.forEach(([fx, fy], i) => {
        const a = t * (0.9 + i * 0.07) + i, x = Math.round(fx + Math.cos(a) * 9 + Math.sin(a * 2.3) * 3), y = Math.round(fy - 9 + Math.sin(a * 1.7) * 4), up = Math.floor(t * 9 + i) % 2;
        if (SEASON === 'fruehling') { const c = ['#ffd166', '#f78fb3', '#ffffff', '#b392f0'][i % 4]; P.px(x, y, '#3d2b1f'); P.px(x - 1, y - up, c); P.px(x + 1, y - up, c); }
        else { P.px(x, y, '#f4d35e'); P.px(x + 1, y, '#2b2b2b'); if (up) P.px(x, y - 1, '#ffffff'); }
      });
    }
    if (SEASON === 'sommer') {
      // Schwalben im Tiefflug über die Wiesen
      for (let i = 0; i < 4; i++) {
        const u = (t * (0.09 + i * 0.012) + i * 0.27) % 1, x = Math.round(u * (CW + 80) - 40), y = Math.round(CH * (0.3 + i * 0.1) + Math.sin(u * 18 + i) * 14), up = Math.floor(t * 10 + i) % 2;
        P.px(x, y, '#1d2733'); P.px(x + 1, y, '#1d2733'); P.px(x - 1, y - up, '#1d2733'); P.px(x - 2, y - 1 - up, '#1d2733'); P.px(x + 2, y - up, '#1d2733'); P.px(x + 3, y - 1 - up, '#1d2733'); P.px(x - 1, y + 1, '#c0392b');
      }
    }
    if (SEASON === 'herbst') {
      // Zugvögel in V-Formation
      const u = (t * 0.03) % 1.3, bx = Math.round(CW + 60 - u * (CW + 260)), by = 52 + Math.round(Math.sin(t * 0.4) * 4);
      for (let k = -3; k <= 3; k++) { const x = bx + Math.abs(k) * 7, y = by + k * 4, up = Math.floor(t * 4 + k) % 2; P.px(x - 1, y - up, '#3a3f45'); P.px(x, y, '#3a3f45'); P.px(x + 1, y - up, '#3a3f45'); }
    }
    if (SEASON === 'winter' || SEASON === 'herbst') {
      // Rauch aus den Kaminen der Altstadt
      SMOKE.forEach(([x, y, i]) => { for (let k = 0; k < 4; k++) { const ph = (t * 0.5 + k / 4 + i * 0.13) % 1; P.disc(x + Math.round(ph * 8 + Math.sin(t + k) * 1.5), y - Math.round(ph * 16), 1 + Math.round(ph * 2), ph < 0.5 ? 'rgba(235,238,242,.85)' : 'rgba(220,225,230,.55)'); } });
    }
  }

  /* ---------- Tooltips ---------- */
  /** Feld unter einem Punkt der Karte (oder null). */
  function nodeAt(x, y) {
    let best = null, bd = 12;
    B.list.forEach(n => { const [sx, sy] = proj(n.x, n.y), d = Math.hypot(sx - x, sy - 5 - y); if (d < bd) { bd = d; best = n; } });
    return best ? best.id : null;
  }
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

  FA.iso = { CW, CH, proj, drawStatic, drawDynamic, hit, nodeAt, PROJECTS, COL, progressOf, skyColors, setEra, SEASON_OF, SEASON_LABEL, season: () => SEASON, build: () => BUILD, extras: () => ({ cows: COWS, hikers: HIKERS, kontakte: KONTAKT_POS }) };
})(globalThis);
